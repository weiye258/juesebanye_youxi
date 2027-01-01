'use strict';

const dice = require('./dice');
const hud = require('./hud');
const rulesets = require('./rulesets');
const stateUtil = require('./state');
const ntr = require('./ntr');

// 模型不可能永远按格式写标签：全角标点、漏冒号、写错标签名、参数换行、写成 /widget_xxx……
// 这里不再维护「别名表」（兼容 choices/codes 这种枚举毫无意义），而是按机器指令的形状兜底识别：
// 小写英文指令头 + 冒号/等号/key=value/竖线选项，不论名字认不认识都从正文剥离；认识的交给执行器，不认识的静默丢弃。
const TAG_RE = /[[【]\s*([a-z_][a-z0-9_-]*)\s*(?:[:：]\s*|\s+)([^\]］】]*?)\s*[\]］】]/gi;
const BRACKET_BLOCK_RE = /[[【]([^\]】］]*?)[\]】］]/g;
const DIRECTIVE_HEAD_RE = /^([a-z_][a-z0-9_-]*)\s*([\s\S]*)$/;
const PLACEHOLDER_RE = /\[\[roll\s*[:：]\s*([^\]］]+)\s*[\]］]{2}/gi;
const KNOWN_TAGS = new Set([
    'skill_check', 'dice', 'roll', 'sheet', 'inventory', 'state', 'reputation', 'party_change',
    'map_update', 'map_move', 'clock', 'choices', 'next', 'qte', 'session_end', 'bg', 'sfx', 'ambient',
    'widget', 'whisper', 'notes', 'illustrate', 'html', 'interrupt', 'emote', 'combat', 'document',
    // 色色向追踪 / 世界状态（对齐 Marinara 的 World State / Character Tracker / Relationship Tracker / Quest Tracker）
    'char', 'bond', 'presence', 'time', 'quest', 'stage',
    // NTR 情景插件：只更新该 HUD 控件 config 里的阶段 / 数值（记录与位置统一走酒馆历史与 [char]）
    'ntr',
]);

// 判断方括号里的内容是否像模型输出的机器指令（而不是正文里的 [微笑] / [注：…]）
function isDirectiveLike(inner) {
    const s = String(inner || '').trim();
    const m = DIRECTIVE_HEAD_RE.exec(s);
    if (!m) return false;
    const rest = m[2];
    if (!rest.trim()) return false;
    // 冒号 / 等号开头（[whatever: …] / [foo=…]）
    if (/^\s*[:：=]/.test(rest)) return true;
    // key="value" / key=value（包括漏冒号的 [char who="…"]、跨行参数、[time advance=]）
    if (/(?:^|\s)[a-z_][a-z0-9_-]*\s*=/.test(rest)) return true;
    // 漏冒号的选项列表：[任意词 "A"|"B"] / [任意词 A|B]
    const choices = choicesFromDirective(s);
    return Array.isArray(choices) && choices.length >= 2;
}

// 不依赖标签名，从「竖线分隔的选项负载」里提取选项（[choices: …] / [codes: …] / [随便写什么: …] 都行）
function choicesFromDirective(inner) {
    const s = String(inner || '').trim();
    const m = DIRECTIVE_HEAD_RE.exec(s);
    if (!m) return null;
    const rest = m[2].trim();
    if (!rest) return null;
    const payload = rest.replace(/^[:：]\s*/, '').trim();
    if (!payload || !/[|｜]/.test(payload)) return null;
    if (/(?:^|\s)[a-z_][a-z0-9_-]*\s*=/.test(payload)) return null;
    const parts = payload.split(/[|｜]/)
        .map(x => String(x).trim()
            .replace(/^["'“”‘’「」『』]+|["'“”‘’「」『』]+$/g, '')
            .replace(/^\s*(?:\d+\s*[.、)）:：]|[-*•])\s*/, '')
            .trim())
        .filter(Boolean);
    if (parts.length < 2) return null;
    return parts.slice(0, 8);
}

function isParamContinuation(line) {
    return /^[a-z_][a-z0-9_-]*\s*=/.test(String(line || '').trim()) || /^[\]】］]+$/.test(String(line || '').trim());
}

// 模型把指令标签写残时（漏冒号、漏闭括号、未知标签名、写成 /widget_xxx 命令行）也不能让它露进正文/记录。
function stripMalformedDirectives(text, result) {
    let rest = String(text || '');
    if (!rest) return '';
    // 行内机器指令 / 单独成行的命令（不要求认得出标签名）
    rest = rest.replace(/^[ \t]*\/widget(?:_[A-Za-z0-9_-]+|\s+)[^\n]*$/gim, '');
    rest = rest.replace(BRACKET_BLOCK_RE, (full, inner) => {
        if (!isDirectiveLike(inner)) return full;
        const choices = choicesFromDirective(inner);
        if (choices && result && !(Array.isArray(result.choices) && result.choices.length)) {
            result.choices = choices;
            if (!result.tagsSeen.includes('choices')) result.tagsSeen.push('choices');
        }
        return '';
    });
    // 漏闭括号的残指令：丢掉指令起始行，并吞掉后面的 key="value" 参数续行，直到闭括号或正文恢复
    const out = [];
    let inUnclosed = false;
    for (const line of rest.split('\n')) {
        const trimmed = line.trim();
        if (inUnclosed) {
            if (!trimmed) { inUnclosed = false; out.push(line); continue; }
            if (isParamContinuation(trimmed)) continue;
            inUnclosed = false;
        }
        const open = /^\s*[[【]\s*([\s\S]*)$/.exec(line);
        if (open && isDirectiveLike(open[1].replace(/[\]】］]\s*$/, ''))) {
            if (!/[\]】］]/.test(line)) inUnclosed = true;
            continue;
        }
        out.push(line);
    }
    return out.join('\n')
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}

function parseParams(raw) {
    const out = {};
    const str = String(raw || '').trim();
    if (!str) return out;
    // Key="value" / key='value'
    const kv = /([A-Za-z_][A-Za-z0-9_-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
    let match;
    let rest = str;
    while ((match = kv.exec(str)) !== null) {
        out[match[1].toLowerCase()] = match[2] !== undefined ? match[2] : match[3];
        rest = rest.replace(match[0], ' ');
    }
    rest = rest.replace(/,\s*/g, ' ').trim();
    if (rest) out._raw = rest;
    return out;
}

function parseAlternatives(raw) {
    const s = String(raw || '').trim();
    if (!s) return [];
    let parts;
    if (/[|｜]/.test(s)) parts = s.split(/[|｜]/);
    else if (/\n/.test(s)) parts = s.split(/\n+/);
    else if (/["'“”]\s*[,，]\s*["'“”]/.test(s)) parts = s.split(/["'“”]\s*[,，]\s*["'“”]/);
    else parts = s.split(/[;；,，]/);
    return parts
        .map(x => String(x).trim()
            .replace(/^["'“”‘’]+|["'“”‘’]+$/g, '')
            .replace(/^\s*(?:\d+\s*[.、)）:：]|[-*•])\s*/, '')
            .trim())
        .filter(Boolean)
        .slice(0, 8);
}

// Marinara 原生指令写法是逗号分隔的 `id, value: n` / `stat: "Name", value: x`；
// 这里兼容它和 `key="value"` 两种写法。返回 { params, positional }。
function parseCommaParams(raw) {
    const tokens = [];
    let cur = '';
    let quote = null;
    const s = String(raw || '');
    for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (quote) {
            cur += ch;
            if (ch === quote) quote = null;
            continue;
        }
        if (ch === '"' || ch === "'") { quote = ch; cur += ch; continue; }
        if (ch === ',' || ch === '，') { tokens.push(cur.trim()); cur = ''; continue; }
        cur += ch;
    }
    if (cur.trim()) tokens.push(cur.trim());
    const params = {};
    const positional = [];
    for (const tok of tokens) {
        if (!tok) continue;
        const m = /^([A-Za-z_][\w-]*)\s*(?::|=)\s*(.*)$/.exec(tok);
        if (!m) {
            positional.push(tok.replace(/^["']|["']$/g, ''));
            continue;
        }
        let v = m[2].trim();
        if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
        params[m[1].toLowerCase()] = v;
    }
    return { params, positional };
}

// 合并两种写法的参数：key="v" 优先，其次逗号写法。
function looseParams(raw) {
    const comma = parseCommaParams(raw);
    const kv = parseParams(raw);
    const merged = Object.assign({}, comma.params, kv);
    merged.__comma = comma;
    return merged;
}

const CHAR_FIELD_ZH = { mood: '心情', look: '状态', outfit: '衣着', thinks: '内心', note: '备注', stage: '关系', location: '位置' };
const BOND_FIELD_ZH = { affection: '好感', desire: '欲望' };

function addLog(state, type, text, data) {
    stateUtil.addLog(state, type, text, data);
}

function makeCard(type, title, text, data = {}) {
    return { type, title, text, data };
}

// 界面显示用的中文名（状态值、条件 id、日志都还是英文存着，只在展示时翻译）。
const ACTIVE_STATE_ZH = { exploration: '探索', dialogue: '对话', combat: '战斗', travel_rest: '行进休整' };
const CONDITION_ZH = {
    poisoned: '中毒', stunned: '眩晕', prone: '倒地', blinded: '致盲',
    charmed: '魅惑', frightened: '恐惧', exhausted: '力竭', wounded: '受伤',
};
const stateLabel = v => ACTIVE_STATE_ZH[String(v || '').toLowerCase()] || String(v || '');
const conditionLabel = v => CONDITION_ZH[String(v || '').toLowerCase()] || String(v || '');

function applyInventory(state, p) {
    const action = String(p.action || '').toLowerCase();
    const item = String(p.item || '').trim().slice(0, 120);
    const who = String(p.who || state.playerName || '玩家').trim();
    const count = Math.max(1, Math.min(999, Number(p.count) || 1));
    if (!item) return { ok: false, reason: '缺少物品名' };
    if (!Array.isArray(state.inventory[who])) state.inventory[who] = [];
    const bag = state.inventory[who];
    if (action === 'add' || action === 'give') {
        const existing = bag.find(x => x.name.toLowerCase() === item.toLowerCase());
        if (existing) existing.count += count;
        else bag.push({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name: item, count, fake: false });
        return { ok: true, text: `${who} 获得了 ${item}${count > 1 ? ` ×${count}` : ''}` };
    }
    if (action === 'remove' || action === 'use' || action === 'sell') {
        const idx = bag.findIndex(x => x.name.toLowerCase() === item.toLowerCase());
        if (idx < 0) return { ok: false, reason: `${who} 没有 ${item}` };
        bag[idx].count -= count;
        let coins = 0;
        if (action === 'sell') {
            coins = count * Math.max(1, Math.min(10000, Number(p.price) || 5));
            state.coins[who] = (state.coins[who] || 0) + coins;
        }
        if (bag[idx].count <= 0) bag.splice(idx, 1);
        return { ok: true, text: `${who} ${action === 'sell' ? '卖掉了' : action === 'use' ? '使用了' : '失去了'} ${item}${count > 1 ? ` ×${count}` : ''}${coins ? `（+${coins} 金币）` : ''}` };
    }
    if (action === 'reveal') {
        const entry = bag.find(x => x.name.toLowerCase() === item.toLowerCase() || x.nickname === item);
        if (entry) entry.fake = false;
        return { ok: true, text: `${item} 已揭示` };
    }
    return { ok: false, reason: `未知的物品操作：${action}` };
}

function applyClock(state, p) {
    const name = String(p.name || '').trim().slice(0, 80);
    if (!name) return { ok: false, reason: '缺少时钟名称' };
    let clock = state.clocks.find(c => c.name.toLowerCase() === name.toLowerCase());
    if (p.clear != null) {
        if (clock) state.clocks = state.clocks.filter(c => c !== clock);
        return { ok: true, text: `时钟已清除：${name}` };
    }
    if (!clock) {
        const size = Math.max(2, Math.min(12, Number(p.size) || 6));
        clock = { name, size, now: 0 };
        state.clocks.push(clock);
    }
    if (p.tick != null) {
        const delta = Number(p.tick) || 0;
        clock.now = Math.max(0, Math.min(clock.size, clock.now + delta));
    }
    return { ok: true, text: `时钟「${clock.name}」：${clock.now}/${clock.size}`, done: clock.now >= clock.size };
}

function splitConnections(value) {
    return String(value || '').split(/[,，|｜、]/).map(s => s.trim()).filter(Boolean).slice(0, 12);
}

// 由节点的 connections 重新计算无向边表，供 HUD 地图画线用。
function syncMapEdges(map) {
    const seen = new Set();
    const edges = [];
    const nodes = Array.isArray(map.nodes) ? map.nodes : [];
    for (const node of nodes) {
        for (const other of (node.connections || [])) {
            const key = [String(node.name), String(other)].sort().join('||');
            if (seen.has(key)) continue;
            seen.add(key);
            edges.push({ from: node.name, to: other });
        }
    }
    map.edges = edges;
}

function applyMap(state, p, kind) {
    const map = state.active.map;
    if (!Array.isArray(map.nodes)) map.nodes = [];
    const loc = String(p.new_location || p.location || p.to || '').trim().slice(0, 120);
    if (!loc) return { ok: false, reason: '缺少地点名' };
    let node = map.nodes.find(n => n.name.toLowerCase() === loc.toLowerCase());
    if (!node) {
        node = {
            name: loc,
            emoji: String(p.node_emoji || p.emoji || '').slice(0, 8),
            description: String(p.description || '').slice(0, 300),
            type: String(p.type || '').slice(0, 30),
            connections: [],
        };
        map.nodes.push(node);
    } else {
        if (p.description) node.description = String(p.description).slice(0, 300);
        if (p.type) node.type = String(p.type).slice(0, 30);
        if (p.node_emoji || p.emoji) node.emoji = String(p.node_emoji || p.emoji).slice(0, 8);
    }
    if (node.discovered === false) node.discovered = true;
    const connected = splitConnections(p.connected_to || p.connected || '');
    for (const other of connected) {
        if (!node.connections.some(c => String(c).toLowerCase() === other.toLowerCase())) node.connections.push(other);
        const otherNode = map.nodes.find(n => n.name.toLowerCase() === other.toLowerCase());
        if (otherNode && !otherNode.connections.some(c => String(c).toLowerCase() === node.name.toLowerCase())) {
            otherNode.connections.push(node.name);
        }
    }
    syncMapEdges(map);
    if (kind === 'map_update') {
        if (!state.active.location) state.active.location = loc;
        state.active.map.current = map.current || loc;
        state.active.playerMoved = true;
        return { ok: true, text: `新地点：${loc}` };
    }
    state.active.location = loc;
    map.current = loc;
    state.active.playerMoved = true;
    return { ok: true, text: `移动到了：${loc}` };
}

function applyReputation(state, p) {
    const npc = stateUtil.findNpc(state, p.npc || p.name);
    if (!npc) return { ok: false, reason: `未知人物：${p.npc || p.name || ''}` };
    const delta = Number(p.by) || (p.action === 'helped' ? 5 : p.action === 'harmed' || p.action === 'betrayed' ? -5 : 0);
    npc.reputation = Math.max(-100, Math.min(100, (Number(npc.reputation) || 0) + delta));
    return { ok: true, text: `${npc.name} 的声望：${npc.reputation >= 0 ? '+' : ''}${npc.reputation}` };
}

const VALID_ACTIVE_STATES = new Set(['exploration', 'dialogue', 'combat', 'travel_rest']);

// ─── 任务清单（Marinara 的 Active Quests / Quest Tracker）──────────────────
function questList(state) {
    if (!Array.isArray(state.journal.quests)) state.journal.quests = [];
    // 兼容旧格式：字符串 / {title,text,done}
    state.journal.quests = state.journal.quests.map((q, i) => {
        if (typeof q === 'string') return { id: `q${i}`, title: q.slice(0, 120), text: '', objectives: [], done: false };
        return {
            id: String(q.id || `q${i}`),
            title: String(q.title || q.text || '未命名任务').slice(0, 120),
            text: String(q.text || '').slice(0, 1200),
            objectives: Array.isArray(q.objectives)
                ? q.objectives.map(o => (typeof o === 'string' ? { text: o.slice(0, 200), done: false } : { text: String((o && o.text) || '').slice(0, 200), done: !!(o && o.done) })).filter(o => o.text)
                : [],
            done: !!q.done,
            createdAt: q.createdAt || new Date().toISOString(),
        };
    });
    return state.journal.quests;
}

function findQuest(state, title) {
    const key = String(title || '').trim().toLowerCase();
    if (!key) return null;
    return questList(state).find(q => q.title.toLowerCase() === key) || null;
}

function applyQuest(state, p) {
    const action = String(p.action || 'add').trim().toLowerCase();
    const title = String(p.title || p.name || p._raw || '').trim().slice(0, 120);
    const text = p.text != null ? String(p.text).trim().slice(0, 1200) : '';
    const objective = p.objective != null ? String(p.objective).trim().slice(0, 200) : '';
    if (action === 'add') {
        if (!title) return { ok: false, reason: '缺少任务名' };
        let quest = findQuest(state, title);
        if (!quest) {
            quest = { id: `q${Date.now().toString(36)}`, title, text, objectives: objective ? [{ text: objective, done: false }] : [], done: false, createdAt: new Date().toISOString() };
            questList(state).push(quest);
            return { ok: true, text: `新任务：${title}${text ? ` — ${text}` : ''}` };
        }
        if (text) quest.text = text;
        if (objective && !quest.objectives.some(o => o.text.toLowerCase() === objective.toLowerCase())) quest.objectives.push({ text: objective, done: false });
        quest.done = false;
        return { ok: true, text: `任务更新：${quest.title}` };
    }
    const quest = findQuest(state, title);
    if (!quest && action !== 'clear') return { ok: false, reason: `没有这个任务：${title}` };
    if (action === 'update') {
        if (text) quest.text = text;
        if (objective && !quest.objectives.some(o => o.text.toLowerCase() === objective.toLowerCase())) quest.objectives.push({ text: objective, done: false });
        return { ok: true, text: `任务更新：${quest.title}` };
    }
    if (action === 'objective' || action === 'step') {
        if (!objective) return { ok: false, reason: '缺少目标内容' };
        let obj = quest.objectives.find(o => o.text.toLowerCase() === objective.toLowerCase());
        const done = !(String(p.done ?? p.state ?? 'yes').toLowerCase() === 'no' || String(p.done ?? p.state ?? 'yes').toLowerCase() === 'false');
        if (!obj) { obj = { text: objective, done }; quest.objectives.push(obj); }
        else obj.done = done;
        if (quest.objectives.length && quest.objectives.every(o => o.done)) quest.done = true;
        return { ok: true, text: `任务「${quest.title}」目标${done ? '完成' : '未完成'}：${objective}` };
    }
    if (action === 'complete' || action === 'done') {
        quest.done = true;
        quest.objectives.forEach(o => { o.done = true; });
        return { ok: true, text: `任务完成：${quest.title}` };
    }
    if (action === 'reopen') {
        quest.done = false;
        return { ok: true, text: `任务重新开启：${quest.title}` };
    }
    if (action === 'remove' || action === 'delete') {
        state.journal.quests = questList(state).filter(q => q !== quest);
        return { ok: true, text: `移除任务：${quest.title}` };
    }
    if (action === 'clear') {
        const scope = String(p.scope || 'done').toLowerCase();
        const before = questList(state).length;
        state.journal.quests = state.journal.quests.filter(q => (scope === 'all' ? false : !q.done));
        return { ok: true, text: `清理任务：${before - state.journal.quests.length} 条` };
    }
    return { ok: false, reason: `未知的任务操作：${action}` };
}

const EMOTE_ROOTS = new Set(['joy', 'happy', 'sad', 'anger', 'angry', 'love', 'fear', 'surprise', 'shy', 'thinking', 'neutral', 'aroused', 'blush', 'smug', 'tease', 'cry', 'smile']);

function executeTag(state, name, raw, execCtx, result) {
    const p = parseParams(raw);
    const tag = name.toLowerCase();

    switch (tag) {
        case 'skill_check':
        case 'dice':
        case 'roll': {
            const params = Object.assign({}, p);
            if (tag === 'roll' && !params.dice && p._raw) params.dice = p._raw;
            const res = rulesets.resolveCheck(state, params, execCtx);
            if (!res.ok) return { error: res.reason };
            if (res.cursor != null) execCtx.cursor = res.cursor;
            result.cards.push(makeCard('dice', res.kind === 'dice' ? '掷骰' : '技能检定', res.card, res));
            addLog(state, 'dice', res.card, res);
            return {};
        }
        case 'sheet': {
            const res = rulesets.applySheetOp(state, p);
            if (!res.ok) {
                result.errors.push(res.reason);
                addLog(state, 'refused', `[sheet] ${res.reason}`, p);
                return {};
            }
            for (const text of res.changes) {
                result.cards.push(makeCard('state', '状态变化', text, { op: res.op, who: res.who }));
                addLog(state, 'sheet', text, p);
            }
            return {};
        }
        case 'inventory': {
            const res = applyInventory(state, p);
            if (!res.ok) { result.errors.push(res.reason); return {}; }
            result.cards.push(makeCard('inventory', '物品', res.text, p));
            addLog(state, 'inventory', res.text, p);
            return {};
        }
        case 'state': {
            const next = String(p._raw || p.value || '').trim().toLowerCase();
            if (!VALID_ACTIVE_STATES.has(next) && !/^[a-z_]{1,40}$/.test(next)) return { error: '当前场景状态值无效' };
            state.active.state = VALID_ACTIVE_STATES.has(next) ? next : state.active.state;
            if (next === 'combat' && !state.active.combat) state.active.combat = { startedAt: new Date().toISOString(), round: 1, enemies: state.world.npcs.slice(0, 3).map(n => n.name) };
            if (next !== 'combat' && next !== 'exploration') state.active.combat = null;
            result.cards.push(makeCard('state', '场景状态', `状态 → ${stateLabel(next)}`));
            addLog(state, 'state', `状态 → ${stateLabel(next)}`);
            return {};
        }
        case 'reputation': {
            const res = applyReputation(state, p);
            if (!res.ok) { result.errors.push(res.reason); return {}; }
            result.cards.push(makeCard('state', '声望', res.text, p));
            addLog(state, 'reputation', res.text, p);
            return {};
        }
        case 'party_change': {
            const who = String(p.character || '').trim().slice(0, 80);
            const change = String(p.change || '').toLowerCase();
            if (!who) return { error: '缺少角色名' };
            if (change === 'add') {
                if (!stateUtil.findPartyMember(state, who)) {
                    state.party.push({ name: who, characterId: '', sheet: {}, live: {}, notes: '' });
                    result.cards.push(makeCard('party', '队伍', `${who} 加入了队伍`));
                    addLog(state, 'party', `${who} 加入了队伍`);
                }
            } else if (change === 'remove') {
                state.party = state.party.filter(x => x.name.toLowerCase() !== who.toLowerCase());
                result.cards.push(makeCard('party', '队伍', `${who} 离开了队伍`));
                addLog(state, 'party', `${who} 离开了队伍`);
            } else return { error: '队伍变动值无效' };
            return {};
        }
        case 'map_update':
        case 'map_move': {
            const res = applyMap(state, looseParams(raw), tag);
            if (!res.ok) { result.errors.push(res.reason); return {}; }
            result.cards.push(makeCard('map', '地图', res.text, p));
            addLog(state, 'map', res.text, p);
            return {};
        }
        case 'clock': {
            const res = applyClock(state, looseParams(raw));
            if (!res.ok) { result.errors.push(res.reason); return {}; }
            result.cards.push(makeCard('clock', '时钟', res.text, { done: res.done }));
            addLog(state, 'clock', res.text, p);
            return {};
        }
        case 'choices': {
            // 用原始 raw（parseParams 会把逗号换成空格，逗号写法 "A", "B", "C" 会断不开）
            const choices = parseAlternatives(raw);
            if (choices.length) {
                result.choices = choices;
                result.cards.push(makeCard('choices', '选项', choices.join(' / '), { choices }));
                addLog(state, 'choices', `提供了选项：${choices.join(' / ')}`);
            }
            return {};
        }
        case 'next': {
            const who = String(raw || '').trim().replace(/^["'“”‘’]+|["'“”‘’]+$/g, '').replace(/^(?:角色|next)\s*[:：]\s*/i, '').trim().slice(0, 60);
            if (who) {
                const absent = ((state.hud && Array.isArray(state.hud.chars)) ? state.hud.chars : [])
                    .find(c => c && String(c.name || '').trim() === who && c.present === false);
                if (absent) {
                    addLog(state, 'next', `下一拍忽略：${who} 已不在场 / 已睡着`);
                    return {};
                }
                if (state.active) state.active.nextSpeaker = who;
                const widgets = (state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
                const hw = widgets.find(w => w && w.type === 'host_director');
                if (hw) { hw.config = Object.assign({}, hw.config || {}, { lastNext: who }); }
                result.nextSpeaker = who;
                result.cards.push(makeCard('next', '下一拍', who));
                addLog(state, 'next', `下一拍接话：${who}`);
            }
            return {};
        }
        case 'qte': {
            const parts = String(p._raw || raw).split(/,\s*timer\s*:/i);
            const actions = parseAlternatives(parts[0]);
            const timer = Number(String(parts[1] || '').replace(/[^\d]/g, '')) || 6;
            if (actions.length) {
                result.qte = { actions, timer };
                result.cards.push(makeCard('qte', '限时反应', `${actions.join(' / ')}（${timer} 秒）`, result.qte));
                addLog(state, 'qte', `限时反应：${actions.join(' / ')}`);
            }
            return {};
        }
        case 'session_end': {
            result.effects.push({ type: 'session_end', reason: String(p.reason || '').slice(0, 200) });
            result.cards.push(makeCard('session', '场次结束', p.reason || '本场结束'));
            return {};
        }
        case 'ntr': {
            const res = ntr.applyTag(state, raw);
            if (!res.ok) {
                result.errors.push(res.reason);
                addLog(state, 'refused', `[ntr] ${res.reason}`);
                return {};
            }
            result.cards.push(makeCard('ntr', 'NTR 情景', res.text, { id: res.widget.id }));
            addLog(state, 'ntr', res.text);
            result.effects.push({ type: 'widget', id: res.widget.id, widget: res.widget });
            return {};
        }
        case 'widget': {
            const res = hud.applyWidgetUpdate(state, looseParams(raw), raw);
            if (!res.ok) {
                result.errors.push(res.reason);
                addLog(state, 'refused', `[widget] ${res.reason}`);
                return {};
            }
            if (res.text) {
                result.cards.push(makeCard('widget', '数值变化', res.text, { id: res.widget.id }));
                addLog(state, 'widget', res.text);
                result.effects.push({ type: 'widget', id: res.widget.id, widget: res.widget });
            }
            return {};
        }
        case 'char': {
            const lp = looseParams(raw);
            const who = String(lp.who || lp.name || (lp.__comma && lp.__comma.positional[0]) || '').trim().slice(0, 80);
            if (!who) return { error: '缺少角色名' };
            // 本拍锁定角色时，不允许顺手改其他角色的位置 / 在场状态（避免配角被模型硬拉进屋）。
            if (result.lockedSpeaker && who !== result.lockedSpeaker && who !== String(state.playerName || '').trim()) return {};
            const entry = stateUtil.ensureChar(state, who);
            const limits = { mood: 60, look: 300, outfit: 200, thinks: 300, stage: 40, note: 300, location: 60 };
            const parts = [];
            for (const [k, max] of Object.entries(limits)) {
                if (lp[k] === undefined) continue;
                entry[k] = String(lp[k]).trim().slice(0, max);
                parts.push(`${CHAR_FIELD_ZH[k]}：${entry[k]}`);
            }
            const presentRaw = lp.present;
            entry.present = presentRaw === undefined ? true : !(String(presentRaw).toLowerCase() === 'no' || String(presentRaw).toLowerCase() === 'false' || String(presentRaw) === '0');
            entry.updatedAt = new Date().toISOString();
            // 玩家自己的位置变了就同步 active.location，避免图表仍把玩家画在旧房间。
            if (String(entry.name || '').trim() === String(state.playerName || '').trim() && entry.location && state.active) {
                state.active.location = String(entry.location).trim();
            }
            const text = `${entry.name}${parts.length ? ' · ' + parts.join('｜') : ''}`;
            result.cards.push(makeCard('char', '角色状态', text, { name: entry.name }));
            addLog(state, 'char', text);
            return {};
        }
        case 'stage': {
            const lp = looseParams(raw);
            const clear = String(lp.clear || '').toLowerCase();
            if (clear === '1' || clear === 'true' || clear === 'yes') {
                state.active.stageCues = [];
                addLog(state, 'stage', '清空舞台调度');
                return {};
            }
            const who = String(lp.who || lp.name || (lp.__comma && lp.__comma.positional[0]) || '').trim().slice(0, 80);
            if (!who) return { error: '缺少角色名' };
            const cue = {
                who,
                room: String(lp.room || lp.location || '').trim().slice(0, 60),
                at: String(lp.at || lp.anchor || lp.spot || '').trim().slice(0, 40),
                pose: String(lp.pose || '').trim().slice(0, 40),
                with: String(lp.with || lp.partner || '').trim().slice(0, 80),
                cover: String(lp.cover || '').trim().slice(0, 40),
                act: String(lp.act || lp.actionText || '').trim().slice(0, 120),
                action: String(lp.action || '').trim().slice(0, 80),
                role: String(lp.role || '').trim().toLowerCase().slice(0, 8),
                face: String(lp.face || '').trim().toLowerCase().slice(0, 8),
                updatedAt: new Date().toISOString(),
            };
            const list = Array.isArray(state.active.stageCues) ? state.active.stageCues : [];
            const next = list.filter(c => c && String(c.who || '').trim().toLowerCase() !== who.toLowerCase());
            next.push(cue);
            state.active.stageCues = next.slice(-16);
            if (cue.room) {
                const entry = stateUtil.ensureChar(state, who);
                entry.location = cue.room;
                if (String(entry.name || '').trim() === String(state.playerName || '').trim() && state.active) {
                    state.active.location = String(cue.room).trim();
                }
            }
            addLog(state, 'stage', `${who} → ${cue.room || '?'}${cue.at ? '·' + cue.at : ''}${cue.pose ? ' / ' + cue.pose : ''}${cue.with ? ' × ' + cue.with : ''}`);
            return {};
        }
        case 'bond': {
            const lp = looseParams(raw);
            const who = String(lp.who || lp.name || (lp.__comma && lp.__comma.positional[0]) || '').trim().slice(0, 80);
            if (!who) return { error: '缺少角色名' };
            const entry = stateUtil.ensureChar(state, who);
            const changes = [];
            const pairs = [['affection', lp.affection], ['desire', lp.desire !== undefined ? lp.desire : (lp.arousal !== undefined ? lp.arousal : lp.heat)]];
            for (const [key, value] of pairs) {
                if (value === undefined) continue;
                const s = String(value).trim().replace(/^＋/, '+');
                const prev = Number(entry[key]) || 0;
                const next = /^[+-]/.test(s) ? prev + (Number(s) || 0) : Number(s);
                if (!Number.isFinite(next)) continue;
                entry[key] = Math.max(0, Math.min(100, Math.round(next)));
                changes.push(`${BOND_FIELD_ZH[key]} ${prev} → ${entry[key]}`);
            }
            if (lp.stage !== undefined) { entry.stage = String(lp.stage).trim().slice(0, 40); changes.push(`关系：${entry.stage}`); }
            if (lp.note !== undefined) entry.note = String(lp.note).trim().slice(0, 300);
            entry.updatedAt = new Date().toISOString();
            const text = `${entry.name}${changes.length ? ' · ' + changes.join('｜') : ''}`;
            result.cards.push(makeCard('bond', '关系变化', text, { name: entry.name }));
            addLog(state, 'bond', text);
            return {};
        }
        case 'presence': {
            const lp = looseParams(raw);
            const who = String(lp.who || lp.name || (lp.__comma && lp.__comma.positional[0]) || '').trim().slice(0, 80);
            if (!who) return { error: '缺少角色名' };
            const entry = stateUtil.ensureChar(state, who);
            const raw2 = lp.present !== undefined ? lp.present : (lp.action !== undefined ? lp.action : 'yes');
            entry.present = !(String(raw2).toLowerCase() === 'no' || String(raw2).toLowerCase() === 'false' || String(raw2).toLowerCase() === 'leave' || String(raw2).toLowerCase() === 'remove');
            entry.updatedAt = new Date().toISOString();
            if (entry.present === false && state.active && String(state.active.nextSpeaker || '').trim() === String(entry.name || '').trim()) {
                state.active.nextSpeaker = '';
                result.nextSpeaker = undefined;
                addLog(state, 'next', `下一拍改回主主持：${entry.name} 已离开 / 睡着`);
            }
            const text = `${entry.name} ${entry.present ? '在场' : '离开'}`;
            result.cards.push(makeCard('presence', '在场角色', text, { name: entry.name, present: entry.present }));
            addLog(state, 'presence', text);
            return {};
        }
        case 'time': {
            const lp = looseParams(raw);
            const changes = [];
            const advance = Number(lp.advance ?? lp.minutes ?? lp.by);
            if (Number.isFinite(advance) && advance !== 0) {
                stateUtil.advanceTime(state, Math.max(-1440 * 30, Math.min(1440 * 30, advance)));
                changes.push(`时间 → ${stateUtil.formatTime(state)}`);
            }
            if (lp.weather) { state.active.weather = String(lp.weather).slice(0, 60); changes.push(`天气：${state.active.weather}`); }
            if (lp.location) {
                const loc = String(lp.location).slice(0, 120);
                state.active.location = loc;
                if (state.active.map) state.active.map.current = loc;
                changes.push(`地点：${loc}`);
            }
            if (changes.length) {
                const text = changes.join('｜');
                result.cards.push(makeCard('time', '时间 / 天气', text));
                addLog(state, 'time', text);
            }
            return {};
        }
        case 'quest': {
            const lp = looseParams(raw);
            const res = applyQuest(state, lp);
            if (!res.ok) { result.errors.push(res.reason); addLog(state, 'refused', `[quest] ${res.reason}`); return {}; }
            result.cards.push(makeCard('quest', '任务', res.text));
            addLog(state, 'quest', res.text);
            return {};
        }
        case 'bg':
        case 'sfx':
        case 'ambient': {
            const rawText = String(p._raw != null ? p._raw : (raw || ''))
                .replace(/(?:emitter|id|source)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s,，]+)/gi, '')
                .replace(/on\s*=\s*(?:"[^"]*"|'[^']*'|[^\s,，]+)/gi, '')
                .replace(/volume\s*=\s*(?:"[^"]*"|'[^']*'|[^\s,，]+)/gi, '')
                .replace(/^[\s,，]+|[\s,，]+$/g, '');
            result.scene[tag] = String(rawText || raw || '').slice(0, 300);
            result.effects.push({ type: 'scene', channel: tag, value: result.scene[tag] });
            // 同房声源开关：[ambient: emitter="tv_living", on=true, volume=0.7]（也兼容 id= / source=、不带引号）
            const src = String(raw || '');
            const idM = /(?:emitter|id|source)\s*=\s*(?:"([^"]+)"|'([^']+)'|([A-Za-z0-9_\-]+))/i.exec(src);
            const id = String((p.emitter || p.id || p.source || (idM && (idM[1] || idM[2] || idM[3])) || '')).trim();
            if (id) {
                const onM = /on\s*=\s*(true|false|on|off|开|关)/i.exec(src);
                const volM = /volume\s*=\s*(?:"([0-9.]+)"|'([0-9.]+)'|([0-9.]+))/i.exec(src);
                if (!state.soundState || typeof state.soundState !== 'object') state.soundState = {};
                if (!state.soundState.emitters || typeof state.soundState.emitters !== 'object') state.soundState.emitters = {};
                const cur = (state.soundState.emitters[id] && typeof state.soundState.emitters[id] === 'object') ? state.soundState.emitters[id] : {};
                const onRaw = p.on || (onM && onM[1]);
                if (onRaw != null) cur.on = /^(true|on|开|1)$/i.test(String(onRaw).trim());
                const volRaw = p.volume != null ? p.volume : (volM && (volM[1] || volM[2] || volM[3]));
                if (volRaw != null && Number.isFinite(Number(volRaw))) cur.volume = Math.max(0, Math.min(1, Number(volRaw)));
                state.soundState.emitters[id] = cur;
                result.effects.push({ type: 'sound', emitter: id, on: cur.on, volume: cur.volume });
            }
            return {};
        }
        case 'whisper': {
            const target = String(p.character || p.to || '').trim().slice(0, 80);
            const text = String(p.text || '').trim().slice(0, 2000);
            if (target && text) {
                result.private.push({ type: 'whisper', target, text });
                result.cards.push(makeCard('whisper', `私语 → ${target}`, text, { target }));
                if (!Array.isArray(state.journal.whispers)) state.journal.whispers = [];
                state.journal.whispers.push({ ts: new Date().toISOString(), target, text: text.slice(0, 600) });
                if (state.journal.whispers.length > 30) state.journal.whispers.splice(0, state.journal.whispers.length - 30);
            }
            return {};
        }
        case 'notes': {
            const text = String(p.content || p.text || '').trim().slice(0, 2000);
            if (text) {
                result.private.push({ type: 'notes', text });
                state.journal.playerNotes.push({ ts: new Date().toISOString(), text });
            }
            return {};
        }
        case 'interrupt': {
            const phrase = String(p.part || '').trim();
            if (phrase.length >= 3) result.effects.push({ type: 'interrupt', phrase });
            return {};
        }
        case 'emote': {
            // 支持三种写法：[emote happy] / [emote "Name" happy] / [emote: who="Name" mood="happy"]
            const lp = looseParams(raw);
            let who = String(lp.who || lp.name || '').trim();
            let mood = String(lp.mood || lp.expression || '').trim();
            const rawText = String(lp._raw || raw || '').trim();
            if (!mood && rawText) {
                const m = /^(?:"([^"]+)"|'([^']+)'|([^\s]+))(?:\s+([^\s]+))?$/.exec(rawText);
                if (m) {
                    if (m[4]) { who = m[1] || m[2] || m[3]; mood = m[4]; }
                    else { mood = m[1] || m[2] || m[3]; }
                }
            }
            if (!mood) return {};
            setSpriteExpression(state, who, mood.slice(0, 40), result);
            return {};
        }
        case 'illustrate':
        case 'html':
        case 'combat':
        case 'document': {
            result.effects.push({ type: tag, params: p, raw });
            return {};
        }
        default:
            return {};
    }
}

// 把某个角色的舞台立绘切到指定表情（[emote: …] 与原版台词行 [Name] [main] [happy]: … 的 [happy] 共用）
function setSpriteExpression(state, who, mood, result) {
    const m = String(mood || '').trim().slice(0, 40);
    if (!m) return;
    const sprites = Array.isArray(state.stage.sprites) ? state.stage.sprites : (state.stage.sprites = []);
    let sprite = who ? sprites.find(s => String(s.name || '').toLowerCase() === String(who).toLowerCase()) : null;
    if (!sprite && !who && sprites.length) sprite = sprites[0];
    if (!sprite && (who || sprites.length === 0)) {
        const fallbackName = who
            || ((state.roster && state.roster.members && state.roster.members[0] && state.roster.members[0].name) || '')
            || ((state.party && state.party[0] && state.party[0].name) || '');
        if (fallbackName) {
            sprite = { name: fallbackName, side: sprites.length % 2 ? 'right' : 'left', expression: '', url: '', size: 60, opacity: 1 };
            sprites.push(sprite);
        }
    }
    if (sprite) {
        sprite.expression = m;
        result.effects.push({ type: 'expression', who: sprite.name, expression: m });
        addLog(state, 'stage', `${sprite.name} 表情 → ${m}`);
    }
}

// 原版 Marinara 的台词行语法（game-narration-text.ts / gm-prompts.ts 的 <output_format>）：
//   [秀兰] [main] [happy]: "台词"        主角台词（原版会按行切成一段一段的「台词段」显示）
//   [秀兰] [side] [smirk]: "插话/吐槽"
//   [秀兰] [whisper:林凡] [blushing]: "只说给一个人听的低声话"
//   [秀兰] [thought] [smirk]: 心里话
//   [秀兰] [action] [neutral]: 角色的动作描写
// 这些整行必须原样保留（先换成占位符再处理指令标签），否则 [whisper: 林凡] 会被当成 [whisper: …] 指令吃掉。
// 说话人名字也兼容不带方括号 / 包着 Markdown 粗体的写法（模型经常写成 `王秀兰 [main] [smug]: …`），
// 否则这条台词会被当成普通旁白，[main] [smug] 就会裸露到聊天正文里。
const SPEAKER_LINE_RE = /^\s*(?:[[［【]\s*([^\[\]［］【】\n]+?)\s*[\]］】]|([^\s\[\]［］【】:：]{1,24}))\s*(?:[:：]\s*)?[[［【]\s*(main|side|extra|action|thought|whisper\s*[:：][^\[\]［］【】\n]*)\s*[\]］】]\s*(?:[[［【]\s*([^\[\]［］【】\n]+?)\s*[\]］】]\s*)?[:：]\s*(\S.*)$/i;

// 聊天正文里不显示英文表情名，翻成中文放在名字后的括号里
const SPEAKER_EXPR_ZH = {
    neutral: '平静', happy: '开心', sad: '难过', angry: '生气', surprised: '惊讶', scared: '害怕',
    disgusted: '嫌弃', thinking: '思考', laughing: '笑', crying: '哭', blushing: '脸红', smirk: '坏笑',
    embarrassed: '害羞', determined: '坚定', confused: '困惑', sleepy: '困倦', shy: '羞涩', nervous: '紧张',
    smug: '得意', tender: '温柔', aroused: '动情', love: '倾心', fear: '恐惧', excited: '兴奋',
};

function speakerExprZh(expr) {
    const e = String(expr || '').trim();
    if (!e) return '';
    return SPEAKER_EXPR_ZH[e.toLowerCase()] || e;
}

function stripOuterQuotes(s) {
    const t = String(s || '').trim();
    const m = /^(["'“”「『])([\s\S]*)(["'“”」』])$/.exec(t);
    return m && m[2].trim() ? m[2].trim() : t;
}

// 模型有时会沿用聊天里的干净格式写成 `王秀兰: …` / `王秀兰（气音）: …`。
// 只在名字确实是当前角色表 / 队伍 / 群成员里的角色时，才当作台词行，避免把普通叙述误判成说话人。
const PLAIN_SPEAKER_LINE_RE = /^\s*(?:\*{1,2})?([^\s:：\[\]【】*（）()]{1,24})(?:\s*[（(]([^）)]{1,16})[）)])?\s*(?:\*{1,2})?\s*[:：]\s*(\S.*)$/;

function knownSpeakerNames(state) {
    const names = new Set();
    const add = (n) => {
        const v = String(n || '').trim();
        if (v) names.add(v);
    };
    for (const c of ((state && state.hud && state.hud.chars) || [])) add(c && c.name);
    for (const m of ((state && state.roster && state.roster.members) || [])) add(m && m.name);
    for (const p of ((state && state.party) || [])) add(p && p.name);
    add('');
    names.delete(String((state && state.playerName) || '').trim());
    for (const skip of ['旁白', '你', '我', '玩家']) names.delete(skip);
    return names;
}

function parseSpeakerLine(line, knownNames) {
    const raw = String(line || '');
    const normalized = raw.replace(/^\s*\*{1,2}\s*([^*\n]{1,24}?)\s*\*{1,2}\s*/, '$1 ');
    const m = SPEAKER_LINE_RE.exec(normalized);
    if (m) {
        const name = String(m[1] || m[2] || '').trim();
        if (!name || name.length > 40) return null;
        // 方括号里像 `widget: …` / `skill_check: …` 这样的指令标签不是说话人
        if (/^[A-Za-z_][\w-]*\s*[:：=]/.test(name)) return null;
        const typeRaw = String(m[3] || '').toLowerCase().replace(/\s+/g, '');
        const isWhisper = typeRaw.startsWith('whisper');
        let target = '';
        if (isWhisper) {
            const t = /whisper\s*[:：]\s*(.*)$/.exec(typeRaw);
            target = t ? t[1].trim() : '';
        }
        // 三个括号时第三槽是表情；两个括号时没有表情
        return {
            raw,
            name: name.slice(0, 40),
            type: isWhisper ? 'whisper' : typeRaw,
            whisperTarget: target.slice(0, 40),
            expression: String(m[4] || '').trim().slice(0, 40),
            content: m[5],
        };
    }
    const pm = PLAIN_SPEAKER_LINE_RE.exec(normalized);
    if (!pm) return null;
    const plainName = String(pm[1] || '').trim();
    if (!plainName || plainName.length > 40 || !knownNames || !knownNames.has(plainName)) return null;
    if (/^[A-Za-z_][\w-]*$/.test(plainName)) return null;
    const expr = String(pm[2] || '').trim();
    return {
        raw,
        name: plainName.slice(0, 40),
        type: 'main',
        whisperTarget: '',
        expression: expr ? expr.slice(0, 40) : '',
        content: pm[3],
    };
}

// 给前端全屏叙述界面 / 表情切换用的标准台词行源文本
function speakerLineCanonical(sp) {
    const type = sp.type === 'whisper'
        ? `whisper: ${sp.whisperTarget || ''}`
        : (sp.type === 'extra' ? 'side' : sp.type);
    const expr = sp.expression ? ` [${sp.expression}]` : '';
    return `[${sp.name}] [${type}]${expr}: ${sp.content}`;
}

// 普通聊天正文显示用的干净台词行：不出现任何 [main] / [smug] 之类标签
function speakerLineVisible(sp) {
    const who = sp.name;
    const z = speakerExprZh(sp.expression) || String(sp.expressionLabel || '').trim();
    const expr = z ? `（${z}）` : '';
    const content = String(sp.content || '').trim();
    if (sp.type === 'thought') return `${who}${expr}（心想）：${content}`;
    if (sp.type === 'action') return `${who}${expr}：${content}`;
    if (sp.type === 'whisper') return `${who}${expr}（低声对 ${sp.whisperTarget || '某人'}）：“${stripOuterQuotes(content)}”`;
    if (sp.type === 'side') return `${who}${expr}（插话）：“${stripOuterQuotes(content)}”`;
    return `${who}${expr}：“${stripOuterQuotes(content)}”`;
}

/**
 * Process one completed turn: replace inline [[roll:]] placeholders, execute every known [tag:]
 * deterministically, strip execution tags from visible prose, return cards/effects/state.
 */
function processTurn(state, text, options = {}) {
    const input = String(text || '');
    const result = {
        text: input,
        cards: [],
        effects: [],
        choices: [],
        qte: null,
        scene: {},
        private: [],
        errors: [],
        tagsSeen: [],
    };
    const before = JSON.stringify({ world: state.world, active: state.active, party: state.party, inventory: state.inventory, clocks: state.clocks, journal: state.journal, hud: state.hud });

    // 1. Inline placeholders are resolved with fresh secure dice.
    result.text = result.text.replace(PLACEHOLDER_RE, (_m, expr) => {
        const rolled = dice.rollExpression(expr.trim());
        if (!rolled) return _m;
        const card = makeCard('dice', '内联掷骰', `[[roll: ${expr.trim()}]] → **${rolled.total}**`, rolled);
        result.cards.push(card);
        addLog(state, 'dice', card.text, rolled);
        return String(rolled.total);
    });

    // 1.5 原版台词行整行保护：换成占位符，避免 [whisper: 目标] 之类的槽位被指令标签解析掉
    const speakerLines = [];
    const knownNames = knownSpeakerNames(state);
    const lockedSpeaker = String((options && options.lockedSpeaker) || '').trim();
    const playerName = String((state && state.playerName) || '').trim();
    result.lockedSpeaker = lockedSpeaker;
    result.text = result.text.split(/\r?\n/).map(line => {
        const sp = parseSpeakerLine(line, knownNames);
        if (!sp) return line;
        // 本拍锁定了唯一接话 / 行动对象时，模型硬写出来的其他角色台词行直接丢弃。
        if (lockedSpeaker && sp.name !== lockedSpeaker && sp.name !== playerName) return '';
        speakerLines.push(sp);
        return `@@MARI_SL_${speakerLines.length - 1}@@`;
    }).join('\n');

    // 2. Execute bracketed tags in order, then remove all executed tags from visible prose.
    result.text = result.text.replace(/\[emote\s+([^\]]+)\]/gi, '[emote: $1]');
    const execCtx = { seed: options.seed == null ? null : Number(options.seed), cursor: Number(options.cursor) || 0 };
    result.text = result.text.replace(TAG_RE, (full, name, raw) => {
        const tag = String(name || '').toLowerCase();
        if (!KNOWN_TAGS.has(tag)) return full;
        result.tagsSeen.push(tag);
        try {
            executeTag(state, tag, raw, execCtx, result);
        } catch (err) {
            result.errors.push(`${tag}: ${err.message}`);
        }
        return '';
    });
    result.nextCursor = execCtx.cursor;

    // 3. Clean up excessive whitespace left by removed tags.
    result.text = result.text.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
    // 3.1 模型写残的标签 / 未知标签 / 命令行（不依赖标签名，按指令形状兜底清理，并尽量把选项捞回来）
    result.text = stripMalformedDirectives(result.text, result);
    // 3.5 还原台词行：普通聊天正文用干净格式（不带 [main]/[smug] 标签），
    // 同时另存一份标准标签源文本 stageText，专供全屏叙述界面分段与舞台表情使用。
    if (speakerLines.length) {
        // stageText：标准台词行保留标签（供全屏分段/表情），其余写残的标签行也清理干净
        result.stageText = result.text.split('\n').map(line => {
            const ph = /^\s*@@MARI_SL_(\d+)@@\s*$/.exec(line);
            if (ph) {
                const sp = speakerLines[Number(ph[1])];
                return sp ? speakerLineCanonical(sp) : '';
            }
            return line
                .replace(/[[【]\s*(?:main|side|extra|action|thought|whisper\s*[:：][^\]】\n]*)\s*[\]】]\s*/gi, '')
                .replace(/[[【]\s*(?:neutral|happy|sad|angry|surprised|scared|disgusted|thinking|laughing|crying|blushing|smirk|embarrassed|determined|confused|sleepy|shy|nervous|smug|tender|aroused|love|fear|excited)\s*[\]】]\s*/gi, '');
        }).join('\n').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
        result.text = result.text.replace(/@@MARI_SL_(\d+)@@/g, (_m, i) => {
            const sp = speakerLines[Number(i)];
            if (!sp) return '';
            if (sp.expression) {
                try { setSpriteExpression(state, sp.name, sp.expression, result); } catch (err) { result.errors.push(`speaker: ${err.message}`); }
            }
            return speakerLineVisible(sp);
        });
        result.speakerLines = speakerLines.map(s => ({ name: s.name, type: s.type, whisperTarget: s.whisperTarget, expression: s.expression }));
        result.tagsSeen.push('speaker_line');
    }
    // 3.6 兜底：模型偶尔把台词行写残（例如 [main] 写在句中），也不让说话人类型/表情标签露进可见正文。
    result.text = result.text
        .replace(/[[【]\s*(?:main|side|extra|action|thought|whisper\s*[:：][^\]】\n]*)\s*[\]】]\s*/gi, '')
        .replace(/[[【]\s*(?:neutral|happy|sad|angry|surprised|scared|disgusted|thinking|laughing|crying|blushing|smirk|embarrassed|determined|confused|sleepy|shy|nervous|smug|tender|aroused|love|fear|excited)\s*[\]】]\s*/gi, '')
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    // 4. 把本回合真正掷出的骰子写进正文末尾（对齐原版「掷骰卡片」）：玩家在聊天里直接看到骰面与成败。
    const diceCards = (result.cards || []).filter(c => c && c.type === 'dice' && c.text);
    if (diceCards.length) {
        const block = diceCards.map(c => `> 🎲 ${c.text}`).join('\n');
        result.text = result.text ? `${result.text}\n\n${block}` : block;
    }
    state.active.turnNumber = (Number(state.active.turnNumber) || 0) + 1;
    state.active.playerMoved = false;
    // [next:] 只授权下一拍：本回合回复没再指定就清空，下一拍回到主主持。
    if (!result.nextSpeaker && state.active) state.active.nextSpeaker = '';
    if (state.director && state.director.pushStory) {
        state.director.pushStory = null;
        addLog(state, 'director', '已消耗一次「推动剧情」');
    }
    if (state.director && state.director.secretPlot && state.director.secretPlot.enabled) {
        state.director.secretPlot.turnsSinceUpdate = (Number(state.director.secretPlot.turnsSinceUpdate) || 0) + 1;
    }
    result.stateChanged = JSON.stringify({ world: state.world, active: state.active, party: state.party, inventory: state.inventory, clocks: state.clocks, journal: state.journal, hud: state.hud }) !== before;
    result.state = state;
    return result;
}

module.exports = {
    TAG_RE,
    PLACEHOLDER_RE,
    KNOWN_TAGS,
    parseParams,
    parseCommaParams,
    looseParams,
    parseAlternatives,
    questList,
    processTurn,
};
