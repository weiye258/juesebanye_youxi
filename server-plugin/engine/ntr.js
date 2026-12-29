'use strict';

// NTR 情景插件（已并入主持 + 地图系统）
// 唯一数据源：当前游戏 state（角色、位置、户型感知、酒馆历史） + 本 HUD 控件的 config。
// 不再维护独立账号本 / 独立视角 / 独立历史过滤 / localStorage 状态。

const STAGE_ORDER = ['hidden', 'hinted', 'glimpse', 'suspected', 'confront'];
const STAGE_NAMES = {
    hidden: '完全隐蔽',
    hinted: '已有风声',
    glimpse: '惊鸿一瞥',
    suspected: '起疑',
    confront: '对质',
};
const STAGE_ALIASES = {
    hidden: 'hidden', '隐蔽': 'hidden', '完全隐蔽': 'hidden', '隐秘': 'hidden',
    hinted: 'hinted', '风声': 'hinted', '已有风声': 'hinted', '暗示': 'hinted',
    glimpse: 'glimpse', '惊鸿一瞥': 'glimpse', '瞥见': 'glimpse',
    suspected: 'suspected', '起疑': 'suspected', '怀疑': 'suspected',
    confront: 'confront', '对质': 'confront', '摊牌': 'confront',
};
const STAT_KEYS = ['suspicion', 'tension', 'composure'];
const STAT_LABELS = { suspicion: '起疑', tension: '忍耐', composure: '克制' };

const LEGACY_PROMPT_PREFIX = 'NTR 模拟控件：按当前视角过滤发给模型的历史';

const DEFAULT_PROMPT = 'NTR 情景规则：围绕「观察者被蒙在鼓里」的隐秘关系线来演。观察者只知道自己在场看见 / 听见的部分；隐秘双方的互动、位置与漏音按户型声学自动处理，不要替任何角色补全他不知道的真相。重点写隐秘方的紧张、克制、试探，以及观察者的怀疑、察觉与逼近；用 [ntr: stat / stage] 同步数值与阶段变化，不要把这些标签写进正文。';
const DEFAULT_TAG_GUIDE = [
    '- [ntr: stat, who=角色名, key=suspicion, delta=+8] —— 改观察者的起疑（0~100）；key 可选 suspicion / tension / composure；delta 可正可负，也可以用 value= 直接设值。',
    '- [ntr: stat, who=角色名, key=tension, delta=+5] —— 改隐秘方的忍耐 / 克制（0~100）。',
    '- [ntr: stage, name=hinted] —— 推进阶段：hidden（完全隐蔽）/ hinted（已有风声）/ glimpse（惊鸿一瞥）/ suspected（起疑）/ confront（对质）。',
    '- 位置请用 [char: who="角色名", location="房间名"]；本插件不再记录独立账本 / 独立视角。',
].join('\n');

function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }
function num(v, d = 0) { const n = Number(v); return Number.isFinite(n) ? n : d; }

function collectNames(state) {
    const out = [];
    const push = n => {
        const s = String(n == null ? '' : n).trim();
        if (s && !out.includes(s)) out.push(s);
    };
    push(state && state.playerName);
    for (const c of ((state && state.hud && state.hud.chars) || [])) push(c && c.name);
    for (const m of ((state && state.roster && state.roster.members) || [])) push(m && m.name);
    for (const n of ((state && state.world && state.world.npcs) || [])) push(n && n.name);
    for (const p of ((state && state.party) || [])) push(p && p.name);
    return out;
}

// 观察者：配置优先 → world.npcs 里的 antagonist（反派 / 丈夫类角色）→ 除玩家外第一个角色。
// 隐秘双方：配置优先 → A 默认玩家，B 默认除观察者 / A 外第一个登场角色。
function resolveRoles(state, cfg = {}) {
    const names = collectNames(state);
    const has = n => !!n && names.includes(n);
    const player = String((state && state.playerName) || '').trim();
    const npcs = (state && state.world && Array.isArray(state.world.npcs)) ? state.world.npcs : [];
    const antagonist = ((npcs.find(n => n && n.role === 'antagonist') || {}).name || '').trim();

    let observer = has(cfg.observer) ? String(cfg.observer).trim() : '';
    if (!observer && antagonist && antagonist !== player && has(antagonist)) observer = antagonist;
    if (!observer) observer = names.find(n => n !== player) || '';

    let pairA = has(cfg.pairA) && String(cfg.pairA).trim() !== observer ? String(cfg.pairA).trim() : '';
    let pairB = has(cfg.pairB) && String(cfg.pairB).trim() !== observer && String(cfg.pairB).trim() !== pairA ? String(cfg.pairB).trim() : '';
    if (!pairA) pairA = (player && player !== observer) ? player : (names.find(n => n !== observer && n !== pairB) || '');
    if (!pairB) {
        const hudNames = ((state && state.hud && state.hud.chars) || []).map(c => c && c.name);
        pairB = hudNames.find(n => n && n !== observer && n !== pairA && n !== player)
            || ((state && state.roster && state.roster.members) || []).map(m => m && m.name).find(n => n && n !== observer && n !== pairA && n !== player)
            || names.find(n => n !== observer && n !== pairA && n !== player)
            || names.find(n => n !== observer && n !== pairA)
            || '';
    }
    return { observer, pairA, pairB, player, names };
}

function defaultStatsFor(roles) {
    const stats = {};
    if (roles.observer) stats[roles.observer] = { suspicion: 12 };
    if (roles.pairA) stats[roles.pairA] = { tension: 50, composure: 60 };
    if (roles.pairB) stats[roles.pairB] = { tension: 40, composure: 70 };
    return stats;
}

function normalizeStats(rawStats, roles) {
    const out = {};
    if (rawStats && typeof rawStats === 'object' && !Array.isArray(rawStats)) {
        for (const [who, vals] of Object.entries(rawStats).slice(0, 30)) {
            if (!who || !vals || typeof vals !== 'object') continue;
            const item = {};
            for (const key of STAT_KEYS) {
                if (vals[key] !== undefined && Number.isFinite(Number(vals[key]))) item[key] = clamp(Math.round(Number(vals[key])), 0, 100);
            }
            if (Object.keys(item).length) out[String(who).slice(0, 60)] = item;
        }
    }
    const defaults = defaultStatsFor(roles);
    for (const [who, vals] of Object.entries(defaults)) {
        out[who] = Object.assign({}, vals, out[who] || {});
    }
    return out;
}

function normalizeConfig(raw, state) {
    const src = (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
    const roles = resolveRoles(state, src);
    const stageKey = STAGE_ALIASES[String(src.stage || '').trim().toLowerCase()] || 'hidden';
    return {
        version: 2,
        stage: stageKey,
        observer: src.observer && roles.names.includes(String(src.observer).trim()) ? String(src.observer).trim() : '',
        pairA: src.pairA && roles.names.includes(String(src.pairA).trim()) ? String(src.pairA).trim() : '',
        pairB: src.pairB && roles.names.includes(String(src.pairB).trim()) ? String(src.pairB).trim() : '',
        suspicionThreshold: clamp(Math.round(num(src.suspicionThreshold, 45)), 1, 100),
        tagGuide: String(src.tagGuide == null || src.tagGuide === '' ? DEFAULT_TAG_GUIDE : src.tagGuide).slice(0, 4000),
        stats: normalizeStats(src.stats, roles),
    };
}

function promptTextFor(widget) {
    const p = String((widget && widget.prompt) || '').trim();
    if (!p || p.startsWith(LEGACY_PROMPT_PREFIX)) return DEFAULT_PROMPT;
    return p;
}

function locOf(state, name) {
    const n = String(name || '').trim();
    if (!n) return '';
    const hc = ((state && state.hud && state.hud.chars) || []).find(c => c && String(c.name).trim() === n);
    if (hc && hc.location) return String(hc.location);
    const npc = ((state && state.world && state.world.npcs) || []).find(x => x && String(x.name).trim() === n);
    if (npc && npc.location) return String(npc.location);
    const mem = ((state && state.roleplayMemory && state.roleplayMemory.turns) || []).slice(-1)[0];
    if (mem && mem.charRooms && mem.charRooms[n]) return String(mem.charRooms[n]);
    return '';
}

function statText(cfg, who, keys) {
    const st = (cfg.stats && cfg.stats[who]) || {};
    return keys.filter(k => st[k] != null).map(k => `${STAT_LABELS[k]} ${st[k]}/100`).join('，');
}

function nextHostViewer(state) {
    return String((state && state.active && state.active.nextSpeaker) || '').trim();
}

// 渲染进 HUD 控件提示词（只随归属主持人下发；不再走独立 beforePrompt 钩子）
function renderPrompt(widget, state) {
    const cfg = normalizeConfig(widget && widget.config, state);
    const roles = resolveRoles(state, cfg);
    const next = nextHostViewer(state);
    const lines = [];
    lines.push(`- [${widget.id}] ${widget.icon || '👁'}${widget.label || 'NTR 模拟'} (ntr_sim) = NTR 情景插件（依附主持调度、地图感知与酒馆历史；不维护独立账本 / 独立视角）`);
    const obsBits = [cfg.stats[roles.observer] && statText(cfg, roles.observer, ['suspicion']) || '起疑 0/100'];
    const obsLoc = locOf(state, roles.observer);
    lines.push(`【NTR 情景】阶段：${STAGE_NAMES[cfg.stage]}（${cfg.stage}）`);
    if (roles.observer) lines.push(`观察者：${roles.observer}（${obsBits.join('，')}，起疑阈值 ${cfg.suspicionThreshold}${obsLoc ? `，所在 ${obsLoc}` : ''}）`);
    const pairBits = [];
    if (roles.pairA) {
        const loc = locOf(state, roles.pairA);
        pairBits.push(`${roles.pairA}（${statText(cfg, roles.pairA, ['tension', 'composure']) || '忍耐 0/100，克制 0/100'}${loc ? `，所在 ${loc}` : ''}）`);
    }
    if (roles.pairB) {
        const loc = locOf(state, roles.pairB);
        pairBits.push(`${roles.pairB}（${statText(cfg, roles.pairB, ['tension', 'composure']) || '忍耐 0/100，克制 0/100'}${loc ? `，所在 ${loc}` : ''}）`);
    }
    if (pairBits.length) lines.push(`隐秘双方：${pairBits.join(' ｜ ')}`);
    if (next) {
        const nloc = locOf(state, next);
        const roleHint = next === roles.observer ? '（观察者视角：只能依据自己看到 / 听到的，不要透露隐秘方私下发生的事）'
            : (next === roles.pairA || next === roles.pairB) ? '（隐秘方视角：知道自己的秘密，但不知道观察者此刻掌握多少）' : '';
        lines.push(`本拍接话 / 视角：${next}${nloc ? `（${nloc}）` : ''}${roleHint}`);
    }
    if (state && state.active && state.active.location) lines.push(`玩家当前位置：${state.active.location}`);
    lines.push(`情景提示词：\n${promptTextFor(widget).slice(0, 3000)}`);
    lines.push(`状态同步标签（只更新本控件配置；记录 / 位置以酒馆历史和角色位置标签为准）：\n${cfg.tagGuide}`);
    return lines.join('\n');
}

function applyTag(state, raw) {
    const widgets = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
    const widget = widgets.find(w => w && w.type === 'ntr_sim' && w.enabled !== false);
    if (!widget) return { ok: false, reason: '当前会话没有 NTR 情景控件' };

    const s = String(raw || '');
    const p = {};
    const positional = [];
    // 兼容 key="value" 与 Marinara 逗号写法：stat, who=王建国, key=suspicion, delta=+8
    for (const tok of s.split(/[,，]/).map(x => x.trim()).filter(Boolean)) {
        const m = /^([A-Za-z_][\w-]*)\s*(?::|=)\s*(.*)$/.exec(tok);
        if (!m) { positional.push(tok.replace(/^["'“”]+|["'“”]+$/g, '')); continue; }
        let v = m[2].trim();
        if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
        p[m[1].toLowerCase()] = v;
    }
    const q = /([A-Za-z_][A-Za-z0-9_-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
    let qm;
    while ((qm = q.exec(s)) !== null) p[qm[1].toLowerCase()] = qm[2] !== undefined ? qm[2] : qm[3];
    if (p._raw) positional.push(String(p._raw).trim());

    const action = String(p.action || positional[0] || 'stat').toLowerCase();
    const cfg = normalizeConfig(widget.config, state);
    const roles = resolveRoles(state, cfg);
    const changes = [];

    if (action === 'stage') {
        const rawName = String(p.name || p.stage || positional[1] || '').trim();
        const key = STAGE_ALIASES[rawName.toLowerCase()] || STAGE_ALIASES[rawName];
        if (!key) return { ok: false, reason: `未知的 NTR 阶段：${rawName || '（空）'}` };
        const before = cfg.stage;
        let nextStage = key;
        const obsNow = Number((cfg.stats[roles.observer] || {}).suspicion) || 0;
        if (roles.observer && obsNow >= cfg.suspicionThreshold && STAGE_ORDER.indexOf(nextStage) < STAGE_ORDER.indexOf('suspected')) {
            nextStage = 'suspected';
        }
        cfg.stage = nextStage;
        changes.push(`阶段：${STAGE_NAMES[before] || before} → ${STAGE_NAMES[nextStage] || nextStage}`);
        widget.config = cfg;
        return { ok: true, widget, changes, text: `${widget.label || 'NTR 模拟'}：${changes.join('；')}` };
    }

    if (action === 'stat') {
        const key = String(p.key || '').trim().toLowerCase();
        if (!STAT_KEYS.includes(key)) return { ok: false, reason: `未知的 NTR 数值项：${key || '（空）'}（只支持 suspicion / tension / composure）` };
        const defaultWho = key === 'suspicion' ? roles.observer : (roles.pairA || roles.pairB);
        const who = String(p.who || p.name || positional[1] || defaultWho || '').trim();
        if (!who) return { ok: false, reason: '缺少角色名（who=角色名）' };
        if (roles.names.length && !roles.names.includes(who) && !(cfg.stats && cfg.stats[who])) {
            return { ok: false, reason: `角色「${who}」不在当前登场角色里` };
        }
        const statObj = cfg.stats[who] || (cfg.stats[who] = {});
        const prev = clamp(Math.round(num(statObj[key], 0)), 0, 100);
        let next;
        if (p.value !== undefined) next = Number(p.value);
        else if (p.delta !== undefined) next = prev + Number(String(p.delta).replace(/^＋/, '+'));
        else return { ok: false, reason: '[ntr: stat] 需要 delta= 或 value=' };
        if (!Number.isFinite(next)) return { ok: false, reason: '[ntr: stat] 的 delta / value 不是数字' };
        next = clamp(Math.round(next), 0, 100);
        statObj[key] = next;
        changes.push(`${who} ${STAT_LABELS[key]} ${prev} → ${next}`);
        if (who === roles.observer && key === 'suspicion' && next >= cfg.suspicionThreshold
            && STAGE_ORDER.indexOf(cfg.stage) < STAGE_ORDER.indexOf('suspected')) {
            cfg.stage = 'suspected';
            changes.push(`达到起疑阈值 ${cfg.suspicionThreshold}，阶段自动升为「起疑」`);
        }
        widget.config = cfg;
        return { ok: true, widget, changes, text: `${widget.label || 'NTR 模拟'}：${changes.join('；')}` };
    }

    return { ok: false, reason: 'NTR 情景插件已并入主持 / 地图系统：位置请用 [char: location="房间"]，记录由酒馆历史自动投影；[ntr] 只支持 stat / stage' };
}

function migrateNtrWidgets(state) {
    const widgets = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
    let changed = false;
    for (const w of widgets) {
        if (!w || w.type !== 'ntr_sim') continue;
        const cfg = normalizeConfig(w.config, state);
        if (!w.config || w.config.version !== 2) {
            w.config = cfg;
            changed = true;
        }
        if (!w.prompt || String(w.prompt).trim().startsWith(LEGACY_PROMPT_PREFIX)) {
            w.prompt = DEFAULT_PROMPT;
            changed = true;
        }
        if (!w.custom) { w.custom = true; w.kind = 'custom'; changed = true; }
    }
    return changed;
}

module.exports = {
    STAGE_ORDER,
    STAGE_NAMES,
    STAT_KEYS,
    STAT_LABELS,
    DEFAULT_PROMPT,
    DEFAULT_TAG_GUIDE,
    LEGACY_PROMPT_PREFIX,
    normalizeConfig,
    resolveRoles,
    defaultStatsFor,
    renderPrompt,
    applyTag,
    migrateNtrWidgets,
    locOf,
};