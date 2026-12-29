// NTR 情景插件（已并入主持 + 地图系统）· 前端数据模型
// 唯一数据源：当前游戏 state（角色、位置、主持下一拍、户型感知）+ 本 HUD 控件的 config。
// 这里只做展示归一化与文案；不再维护独立场景 / 记录账本 / 视角过滤 / localStorage 状态。

export const STAGE_ORDER = ['hidden', 'hinted', 'glimpse', 'suspected', 'confront'];
export const STAGE_NAMES = {
    hidden: '完全隐蔽',
    hinted: '已有风声',
    glimpse: '惊鸿一瞥',
    suspected: '起疑',
    confront: '对质',
};
export const STAT_KEYS = ['suspicion', 'tension', 'composure'];
export const STAT_LABELS = { suspicion: '起疑', tension: '忍耐', composure: '克制' };
export const DEFAULT_PROMPT = 'NTR 情景规则：围绕「观察者被蒙在鼓里」的隐秘关系线来演。观察者只知道自己在场看见 / 听见的部分；隐秘双方的互动、位置与漏音按户型声学自动处理，不要替任何角色补全他不知道的真相。重点写隐秘方的紧张、克制、试探，以及观察者的怀疑、察觉与逼近；用 [ntr: stat / stage] 同步数值与阶段变化，不要把这些标签写进正文。';
export const DEFAULT_TAG_GUIDE = [
    '- [ntr: stat, who=角色名, key=suspicion, delta=+8] —— 改观察者的起疑（0~100）；key 可选 suspicion / tension / composure；delta 可正可负，也可以用 value= 直接设值。',
    '- [ntr: stat, who=角色名, key=tension, delta=+5] —— 改隐秘方的忍耐 / 克制（0~100）。',
    '- [ntr: stage, name=hinted] —— 推进阶段：hidden（完全隐蔽）/ hinted（已有风声）/ glimpse（惊鸿一瞥）/ suspected（起疑）/ confront（对质）。',
    '- 位置请用 [char: who="角色名", location="房间名"]；本插件不再记录独立账本 / 独立视角。',
].join('\n');
export const LEGACY_PROMPT_PREFIX = 'NTR 模拟控件：按当前视角过滤发给模型的历史';

const STAGE_ALIASES = {
    hidden: 'hidden', 隐蔽: 'hidden', 完全隐蔽: 'hidden', 隐秘: 'hidden',
    hinted: 'hinted', 风声: 'hinted', 已有风声: 'hinted', 暗示: 'hinted',
    glimpse: 'glimpse', 惊鸿一瞥: 'glimpse', 瞥见: 'glimpse',
    suspected: 'suspected', 起疑: 'suspected', 怀疑: 'suspected',
    confront: 'confront', 对质: 'confront', 摊牌: 'confront',
};

function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }
function num(v, d = 0) { const n = Number(v); return Number.isFinite(n) ? n : d; }

export function collectNames(state) {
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

export function resolveRoles(state, cfg = {}) {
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

export function normalizeConfig(raw, state) {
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

export function stageLabel(stage) { return STAGE_NAMES[stage] || stage || '完全隐蔽'; }

export function promptTextFor(widget) {
    const p = String((widget && widget.prompt) || '').trim();
    if (!p || p.startsWith(LEGACY_PROMPT_PREFIX)) return DEFAULT_PROMPT;
    return p;
}

export function locOf(state, name) {
    const n = String(name || '').trim();
    if (!n) return '';
    const hc = ((state && state.hud && state.hud.chars) || []).find(c => c && String(c.name).trim() === n);
    if (hc && hc.location) return String(hc.location);
    const npc = ((state && state.world && state.world.npcs) || []).find(x => x && String(x.name).trim() === n);
    if (npc && npc.location) return String(npc.location);
    return '';
}

export function hostInfoNow(state) {
    const widgets = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
    const hw = widgets.find(w => w && w.type === 'host_director');
    const cfg = (hw && hw.config && typeof hw.config === 'object') ? hw.config : {};
    const main = String(cfg.mainHostName || '主主持').trim() || '主主持';
    const support = String(cfg.supportHostName || '配角主持').trim() || '配角主持';
    const next = String((state && state.active && state.active.nextSpeaker) || '').trim();
    let isSupport = false;
    if (next) {
        if (next === support) isSupport = true;
        else if (String(cfg.supportScope || '').split(/[,，、\s]+/).map(s => s.trim()).includes(next)) isSupport = true;
        else isSupport = ((cfg.charCamps && typeof cfg.charCamps === 'object') ? cfg.charCamps[next] : '') === 'support';
    }
    return { main, support, next, isSupport, hostName: isSupport ? support : main };
}

export function metricRows(cfg, state) {
    const roles = resolveRoles(state, cfg);
    const rows = [];
    const add = (who, roleLabel, keys) => {
        if (!who) return;
        const st = (cfg.stats && cfg.stats[who]) || {};
        for (const key of keys) {
            const value = clamp(Math.round(num(st[key], key === 'suspicion' ? 12 : 50)), 0, 100);
            rows.push({
                who, key, roleLabel,
                label: `${who} · ${STAT_LABELS[key]}`,
                value,
                max: 100,
                threshold: (who === roles.observer && key === 'suspicion') ? cfg.suspicionThreshold : null,
                warn: who === roles.observer && key === 'suspicion' && value >= cfg.suspicionThreshold,
            });
        }
    };
    add(roles.observer, '观察者', ['suspicion']);
    add(roles.pairA, '隐秘方 A', ['tension', 'composure']);
    add(roles.pairB, '隐秘方 B', ['tension', 'composure']);
    return rows;
}

// 控件卡片上的摘要（直接读游戏状态 + 控件 config，无独立控制器状态）
export function summaryLine(widget, state) {
    const cfg = normalizeConfig(widget && widget.config, state);
    const roles = resolveRoles(state, cfg);
    const rows = metricRows(cfg, state);
    const bits = [];
    if (roles.observer) bits.push(`观察者 ${roles.observer}（起疑 ${(cfg.stats[roles.observer] || {}).suspicion ?? 0}/${cfg.suspicionThreshold}）`);
    if (roles.pairA || roles.pairB) bits.push(`隐秘双方 ${roles.pairA || '?'} / ${roles.pairB || '?'}`);
    const next = String((state && state.active && state.active.nextSpeaker) || '').trim();
    const view = next ? `下一拍视角 ${next}` : '下一拍未锁定角色';
    return `阶段 ${stageLabel(cfg.stage)} · ${bits.join(' · ') || '等待游戏角色'}${rows.length ? '' : ' · 无角色数值'} · ${view}`;
}