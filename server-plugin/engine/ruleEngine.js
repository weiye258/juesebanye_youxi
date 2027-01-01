'use strict';

// 事件规则底座（阈值触发器插件）：
// 通用流程是「触发条件 when → 目标是谁 who → 做什么 actions」。
// 不绑定任何具体控件 / 角色 / 房间 / 窥视点；这些全在设置页保存的 JSON 里配置。
// 当前内置的动作（可扩展）：move_to_peep（移到窥视点外侧房间并标记窥视）、move_to_room（移到指定房间）、
// set_widget（改另一个 HUD 控件）、send_prompt（把提示词发给模型，可自动续写一回合）、
// character_reply（绑定角色主动回复）、narrate（主持人模式专用，把事件塞进主持人下一轮提示词）。
// 扮演模式是地图驱动：
// - 事件触发（地图动作 / set_widget）只改变地图与控件状态，不直接调用模型；narrate 在扮演模式会被忽略
// - 只有「发送触发」（send_prompt / character_reply）才会把提示词塞进下一次模型请求
// 主持模式：只有一个主持人模型，只执行 narrate / set_widget / send_prompt（不移动角色、不自动续写）

const perception = require('./perception');
const hud = require('./hud');
const scheduleEngine = require('./schedule');
const { widgetKind } = require('./widgetRegistry');
const widgetTree = require('./widget-tree');

const norm = v => String(v == null ? '' : v).trim().toLowerCase();
const finiteNum = v => (v !== null && v !== '' && Number.isFinite(Number(v)) ? Number(v) : null);

function readRulesWidget(state) {
    const list = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
    return list.find(x => x && String(x.type || '').toLowerCase() === 'rules') || null;
}

function readStateRuleConfig(state) {
    const w = readRulesWidget(state);
    if (!w) return '';
    const raw = w.ruleConfig != null ? w.ruleConfig : (w.config && w.config.ruleConfig);
    if (!raw) return '';
    return typeof raw === 'string' ? raw : raw;
}

// 事件规则作用地图：只认当前会话里真实存在的 HUD 家庭户型图控件；
// 优先级：rules 控件上显式 mapWidgetId → 所属父控件链上最近的家庭户型图（parentId）→ 当前会话第一张。
// 没有户型图控件就返回 null（绝不偷偷用内置默认户型）。
function readRulesMapConfig(state, fallbackRaw) {
    const list = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
    const rulesW = readRulesWidget(state);
    if (!rulesW) return null;
    const maps = list.filter(x => x && String(x.type || '').toLowerCase() === 'homemap');
    if (!maps.length) return null;
    const parentMap = widgetTree.resolveHostWidget(list, rulesW, ['homemap']);
    const pickId = String(rulesW.mapWidgetId != null ? rulesW.mapWidgetId : ((rulesW.config && rulesW.config.mapWidgetId) || '')).trim()
        || String((parentMap && parentMap.id) || '').trim();
    const mapW = pickId ? maps.find(x => String(x.id) === pickId) : maps[0];
    if (!mapW) return null;
    let raw = mapW.homeMapConfig != null ? mapW.homeMapConfig : (mapW.config && mapW.config.homeMapConfig);
    if (!raw && fallbackRaw) raw = fallbackRaw;
    return { raw: typeof raw === 'string' ? raw : (raw ? JSON.stringify(raw) : '') };
}

function parseConfig(raw) {
    if (!raw) return { version: 1, rules: [] };
    try {
        const obj = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (!obj || !Array.isArray(obj.rules)) return { version: 1, rules: [] };
        return obj;
    } catch (_) {
        return { version: 1, rules: [] };
    }
}

function normRule(rule, i) {
    if (!rule || typeof rule !== 'object') return null;
    const id = String(rule.id || `rule_${i + 1}`).trim() || `rule_${i + 1}`;
    return {
        id,
        name: String(rule.name || id),
        enabled: rule.enabled !== false,
        when: rule.when && typeof rule.when === 'object' ? rule.when : null,
        who: rule.who && typeof rule.who === 'object' ? rule.who : { mode: 'nearest' },
        actions: Array.isArray(rule.actions) ? rule.actions.filter(a => a && typeof a === 'object') : [],
    };
}

function findWidget(state, spec) {
    const widgets = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
    const id = String((spec && spec.widget) || '').trim();
    if (id) {
        const exact = widgets.find(w => w && String(w.id) === id);
        if (exact) return exact;
    }
    const labelLike = String((spec && spec.widgetLabel) || '').trim();
    if (labelLike) {
        let re = null;
        try { re = new RegExp(labelLike, 'i'); } catch (_) { re = null; }
        return widgets.find(w => w && (re ? re.test(String(w.label || '') + ' ' + String(w.id || '')) : String(w.label || '').includes(labelLike))) || null;
    }
    return null;
}

function readWidgetField(widget, field, state) {
    const f = String(field || 'value').trim();
    if (!widget) return null;
    if (String(widget.type || '').toLowerCase() === 'schedule') return scheduleEngine.readField(widget, f, state || {});
    if (f === 'value') return finiteNum(widget.value);
    if (f === 'count') return finiteNum(widget.count);
    if (f === 'seconds') return finiteNum(widget.seconds);
    if (f === 'items.length') return Array.isArray(widget.items) ? widget.items.length : 0;
    if (f === 'contents.length') return Array.isArray(widget.contents) ? widget.contents.length : 0;
    if (f.startsWith('stats.')) {
        const name = f.slice(6);
        const st = (widget.stats || []).find(s => s && norm(s.name) === norm(name));
        return st ? finiteNum(st.value) : null;
    }
    // 自定义控件：数值字段可以在顶层（后端 normalize 会把 config 合并上来），也可以在 widget.config 里用点路径读
    if (widget.custom) {
        const direct = widget[f] != null ? widget[f] : (widget.config && typeof widget.config === 'object' ? widget.config[f] : null);
        if (direct != null) return finiteNum(direct);
        if (f.includes('.')) {
            let cur = widget.config;
            for (const part of f.split('.')) { cur = cur && typeof cur === 'object' ? cur[part] : null; }
            if (cur != null) return finiteNum(cur);
        }
    }
    return finiteNum(widget[f]);
}

function compare(val, op, target) {
    const a = finiteNum(val);
    const b = finiteNum(target);
    const o = String(op || '>=').trim();
    if (a != null && b != null) {
        if (o === '>=') return a >= b;
        if (o === '>') return a > b;
        if (o === '<=') return a <= b;
        if (o === '<') return a < b;
        if (o === '==') return a === b;
        if (o === '!=') return a !== b;
        return false;
    }
    const sa = String(val == null ? '' : val), sb = String(target == null ? '' : target);
    if (o === '==') return sa === sb;
    if (o === '!=') return sa !== sb;
    if (o === '>=') return sa >= sb;
    if (o === '<=') return sa <= sb;
    if (o === '>') return sa > sb;
    if (o === '<') return sa < sb;
    return false;
}

function doorPath(cfg, fromId, toId) {
    if (!fromId || !toId) return null;
    if (fromId === toId) return [fromId];
    const adj = new Map();
    for (const d of (cfg.doors || [])) {
        if (!d || d.state === 'locked') continue;
        if (!adj.has(d.a)) adj.set(d.a, []);
        if (!adj.has(d.b)) adj.set(d.b, []);
        adj.get(d.a).push(d.b);
        adj.get(d.b).push(d.a);
    }
    const q = [fromId];
    const prev = new Map([[fromId, null]]);
    while (q.length) {
        const cur = q.shift();
        if (cur === toId) {
            const path = [];
            let p = cur;
            while (p != null) { path.push(p); p = prev.get(p); }
            return path.reverse();
        }
        for (const nxt of (adj.get(cur) || [])) {
            if (prev.has(nxt)) continue;
            prev.set(nxt, cur);
            q.push(nxt);
        }
    }
    return null;
}

function resolveRoom(cfg, state, spec) {
    const s = String(spec == null ? '' : spec).trim();
    if (!s || s === 'playerRoom' || s === 'player' || s === '玩家') {
        return perception.matchRoom(cfg, (state.active && (state.active.location || state.active.whereYouAre)) || '');
    }
    const byId = cfg.rooms.find(r => norm(r.id) === norm(s) || norm(r.name) === norm(s));
    if (byId) return byId;
    return perception.matchRoom(cfg, s);
}

function eligibleChars(state, cfg, who, targetRoom, peepFromId) {
    const mode = String((who && who.mode) || 'nearest');
    const exclude = new Set(Array.isArray(who && who.exclude) ? who.exclude.map(String) : ['player', 'sameRoom', 'unknown']);
    const chars = (state.hud && Array.isArray(state.hud.chars)) ? state.hud.chars : [];
    const playerName = norm((state && state.playerName) || '玩家');
    const names = Array.isArray(who && who.names) ? who.names.map(norm).filter(Boolean) : [];
    const out = [];
    for (const c of chars) {
        if (!c || !c.name || c.present === false) continue;
        const cn = norm(c.name);
        if (exclude.has('player') && (cn === playerName || cn === '__player__')) continue;
        const cRoom = perception.matchRoom(cfg, c.location || '');
        if (exclude.has('unknown') && !cRoom) continue;
        if (exclude.has('sameRoom') && targetRoom && cRoom && cRoom.id === targetRoom.id) continue;
        if (mode === 'name' && names.length && !names.some(n => n === cn || cn.includes(n) || n.includes(cn))) continue;
        let path = null;
        if (peepFromId) {
            if (!cRoom) continue;
            path = doorPath(cfg, cRoom.id, peepFromId);
            if (!path) continue;
        }
        out.push({ char: c, room: cRoom, path });
    }
    if (mode === 'name' && names.length) {
        // 按 names 顺序优先
        out.sort((a, b) => {
            const ai = names.findIndex(n => norm(a.char.name) === n || norm(a.char.name).includes(n) || n.includes(norm(a.char.name)));
            const bi = names.findIndex(n => norm(b.char.name) === n || norm(b.char.name).includes(n) || n.includes(norm(b.char.name)));
            return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
        });
    }
    return out;
}

function resolvePeepTargets(state, cfg, peepSpec, targetRoomOverride) {
    const spec = typeof peepSpec === 'string' ? { id: peepSpec } : (peepSpec && typeof peepSpec === 'object' ? peepSpec : {});
    let target = targetRoomOverride || null;
    if (!target) target = resolveRoom(cfg, state, spec.target || 'playerRoom');
    if (!target) target = perception.matchRoom(cfg, (state.active && (state.active.location || state.active.whereYouAre)) || '');
    const fixedId = String(spec.id || '').trim();
    const peeps = fixedId
        ? (cfg.peepPoints || []).filter(p => p.id === fixedId)
        : (cfg.peepPoints || []).filter(p => p && p.to === target.id && p.from !== target.id && p.level !== 'none');
    return { spec, target, peeps };
}

function pickPeepPicks(state, cfg, who, peepSpec, targetRoomOverride) {
    const { spec, target, peeps } = resolvePeepTargets(state, cfg, peepSpec, targetRoomOverride);
    if (!peeps.length) return { picks: [], target };
    const roomById = new Map(cfg.rooms.map(r => [r.id, r]));
    const preferFrom = String(spec.preferFrom || '').trim();
    const mode = String((who && who.mode) || 'nearest');
    const all = [];
    // 候选池：对每个角色 × 窥视点找最短可走路径
    const pool = [];
    for (const peep of peeps) {
        const fromRoom = roomById.get(peep.from);
        if (!fromRoom) continue;
        const chars = eligibleChars(state, cfg, who, target, peep.from);
        for (const c of chars) {
            const path = c.path || [];
            let score = path.length * 10 - (Number(peep.clarity) || 0);
            if (preferFrom && (peep.from === preferFrom || norm(fromRoom.name) === norm(preferFrom))) score -= 5;
            if (mode === 'all') all.push({ char: c.char, fromRoom, toRoom: fromRoom, peep, path, score });
            else pool.push({ char: c.char, fromRoom, toRoom: fromRoom, peep, path, score });
        }
    }
    if (mode === 'all') {
        // 每个角色只保留分数最好的一条，避免同一个人被同一规则反复挪来挪去
        const bestByChar = new Map();
        for (const p of all.sort((a, b) => a.score - b.score)) {
            const k = norm(p.char.name);
            if (!bestByChar.has(k)) bestByChar.set(k, p);
        }
        return { picks: Array.from(bestByChar.values()), target };
    }
    pool.sort((a, b) => a.score - b.score);
    return { picks: pool.length ? [pool[0]] : [], target };
}

function getPendingEvents(state) {
    return ((state && Array.isArray(state.ruleEvents)) ? state.ruleEvents : []).filter(e => e && e.pending && e.text);
}

function buildRuleEventsBlock(state) {
    const pending = getPendingEvents(state);
    if (!pending.length) return '';
    const lines = ['<rule_event>', (state && state.mode === 'game')
        ? '事件规则已由程序触发（下列事件是主持人本回合必须优先自然演出的剧情提示，由主持人直接写进旁白与角色反应，不要让玩家再确认）：'
        : '事件规则已由程序触发（移动/标记等动作已执行；下列事件本回合必须优先演出，不要等待玩家再确认）：'];
    for (const e of pending) {
        lines.push(String(e.text || '').slice(0, 4000));
    }
    lines.push('</rule_event>');
    return lines.join('\n');
}

function markRuleEventsDelivered(state) {
    if (!state || !Array.isArray(state.ruleEvents)) return false;
    let changed = false;
    for (const e of state.ruleEvents) {
        if (e && e.pending) { e.pending = false; e.deliveredAt = Date.now(); changed = true; }
    }
    if (changed) state.ruleEvents = state.ruleEvents.slice(-20);
    return changed;
}

function clearRuleEffects(state, ruleId) {
    if (!state) return;
    if (state.ruleEffects && Array.isArray(state.ruleEffects.peeks)) {
        state.ruleEffects.peeks = state.ruleEffects.peeks.filter(p => p && p.ruleId !== ruleId);
    }
    if (Array.isArray(state.ruleEvents)) {
        state.ruleEvents = state.ruleEvents.filter(e => !(e && e.ruleId === ruleId && e.pending));
    }
}

function renderTemplate(tpl, vars) {
    return String(tpl || '').replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (m, k) => (vars[k] != null ? String(vars[k]) : ''));
}

function resolveReplyTargets(state, rule, action, sourceWidget) {
    const who = rule.who || {};
    const names = [];
    const push = v => { const s = String(v == null ? '' : v).trim(); if (s && !names.includes(s)) names.push(s); };
    const fromWidget = sourceWidget ? String(sourceWidget.boundChar != null ? sourceWidget.boundChar : ((sourceWidget.config && sourceWidget.config.boundChar) || '')).trim() : '';
    const mode = String(who.mode || '');
    if (mode === 'bound' || action.as === 'bound') push(fromWidget);
    if (mode === 'all') {
        const chars = (state && state.hud && Array.isArray(state.hud.chars)) ? state.hud.chars : [];
        for (const c of chars) if (c && c.name && c.present !== false) push(c.name);
    }
    if (Array.isArray(who.names)) who.names.forEach(push);
    if (Array.isArray(action.names)) action.names.forEach(push);
    if (typeof who.name === 'string') push(who.name);
    if (!names.length && fromWidget) push(fromWidget);
    return names;
}

function fireRule(state, cfg, rule, vars, sourceWidget) {
    const summaries = [];
    const hasMap = !!(cfg && Array.isArray(cfg.rooms));
    const roomById = hasMap ? new Map(cfg.rooms.map(r => [r.id, r])) : new Map();
    const gameMode = !!(state && state.mode === 'game');
    for (const action of rule.actions) {
        const type = String(action.type || '').trim();
        if (gameMode) {
            if (type !== 'narrate' && type !== 'set_widget' && type !== 'send_prompt') continue;
        } else if (type === 'narrate') {
            // 扮演模式是地图驱动：事件触发只改地图，不直接往模型提示词里塞 narrate
            continue;
        }
        if (type === 'move_to_peep') {
            if (!hasMap) continue;
            const picks = pickPeepPicks(state, cfg, rule.who, action.peep || {}, action.targetRoom ? resolveRoom(cfg, state, action.targetRoom) : null);
            if (!picks.picks.length) continue;
            const names = [];
            for (const p of picks.picks) {
                const oldLoc = String(p.char.location || '');
                p.char.lastLocation = oldLoc;
                p.char.movedAt = Date.now();
                p.char.moveKind = 'peep';
                p.char.movePeep = p.peep.name || '';
                p.char.location = p.toRoom.name;
                p.char.updatedAt = new Date().toISOString();
                names.push(p.char.name);
                vars.who = p.char.name;
                vars.fromRoom = oldLoc || (p.fromRoom && p.fromRoom.name) || '附近';
                vars.toRoom = p.toRoom.name;
                vars.targetRoom = picks.target ? picks.target.name : '';
                vars.peepName = p.peep.name || p.peep.via || '窥视点';
                vars.peepId = p.peep.id || '';
                const visible = p.peep.visible || (p.peep.parts && p.peep.parts.length ? p.peep.parts.join('、') : (picks.target && picks.target.peek) || '');
                vars.visible = visible || '只能看到局部';
                vars.parts = (Array.isArray(p.peep.parts) && p.peep.parts.length) ? p.peep.parts.join('、') : '局部';
                const clarity = Number.isFinite(Number(p.peep.clarity)) ? Math.max(0, Math.min(1, Number(p.peep.clarity))) : 0.5;
                const soundSrc = p.peep.sound || (picks.target && picks.target.sound) || '';
                vars.sound = soundSrc ? perception.maskSound(soundSrc, clarity, cfg.hearMissingChar) : '（听不清的动静）';
                vars.clarity = String(clarity);
                if (action.mark !== false) {
                    state.ruleEffects = state.ruleEffects || { peeks: [] };
                    if (!Array.isArray(state.ruleEffects.peeks)) state.ruleEffects.peeks = [];
                    state.ruleEffects.peeks = state.ruleEffects.peeks.filter(x => !(x && x.ruleId === rule.id && norm(x.who) === norm(p.char.name)));
                    state.ruleEffects.peeks.push({
                        ruleId: rule.id, ruleName: rule.name,
                        who: p.char.name, peepId: p.peep.id, peepName: vars.peepName,
                        fromRoom: p.toRoom.id, targetRoom: picks.target ? picks.target.id : '',
                        createdAt: Date.now(),
                    });
                }
                summaries.push({
                    type: 'move_to_peep', ruleId: rule.id, ruleName: rule.name,
                    who: p.char.name, peepId: p.peep.id, peepName: vars.peepName,
                    fromRoomName: vars.fromRoom, toRoomName: p.toRoom.name, targetRoomName: vars.targetRoom,
                });
            }
            vars.who = names.join('、');
        } else if (type === 'move_to_room') {
            if (!hasMap) continue;
            const room = resolveRoom(cfg, state, action.room);
            if (!room) continue;
            const chars = eligibleChars(state, cfg, rule.who, null, null);
            if (!chars.length) continue;
            const picked = String((rule.who && rule.who.mode) || 'nearest') === 'all' ? chars : [chars[0]];
            const names = [];
            for (const c of picked) {
                const oldLoc = String(c.char.location || '');
                c.char.lastLocation = oldLoc;
                c.char.movedAt = Date.now();
                c.char.moveKind = 'move';
                c.char.location = room.name;
                c.char.updatedAt = new Date().toISOString();
                names.push(c.char.name);
                vars.who = c.char.name;
                vars.fromRoom = oldLoc || (c.room && c.room.name) || '附近';
                vars.toRoom = room.name;
                vars.targetRoom = room.name;
                summaries.push({ type: 'move_to_room', ruleId: rule.id, ruleName: rule.name, who: c.char.name, fromRoomName: vars.fromRoom, toRoomName: room.name });
            }
            vars.who = names.join('、');
        } else if (type === 'set_widget') {
            const widget = findWidget(state, { widget: action.widget, widgetLabel: action.widgetLabel });
            if (!widget) continue;
            const cur = widget.type === 'timer' ? (finiteNum(widget.seconds) || 0)
                : widget.type === 'counter' ? (finiteNum(widget.count) || 0)
                : (finiteNum(widget.value) || 0);
            const op = String(action.op || 'set');
            const amt = finiteNum(action.value) || 0;
            const next = op === 'add' ? cur + amt : op === 'sub' ? cur - amt : amt;
            if (widget.type === 'counter') hud.applyWidgetUpdate(state, { id: widget.id, count: next });
            else if (widget.type === 'timer') hud.applyWidgetUpdate(state, { id: widget.id, seconds: Math.max(0, next), running: next > 0 });
            else hud.applyWidgetUpdate(state, { id: widget.id, value: next });
            vars.widget = widget.label || widget.id;
            vars.widgetValue = String(next);
        } else if (type === 'character_reply') {
            // 发送触发器：值到阈值后让绑定/指定角色主动回复；把提示词塞进下一次模型请求，可按 auto 自动续写一回合
            const targets = resolveReplyTargets(state, rule, action, sourceWidget);
            if (!targets.length) continue;
            const basePrompt = String(action.prompt || '【发送触发器 · {{ruleName}}】{{widgetLabel}} 当前 {{value}}（阈值 {{threshold}}）。请以 {{who}} 的身份主动开口回复玩家：结合当前场景与关系直接说话，不要替玩家说话，不要只写旁白。');
            state.ruleEvents = Array.isArray(state.ruleEvents) ? state.ruleEvents : [];
            for (const name of targets) {
                vars.who = name;
                vars.character = name;
                vars.replyTarget = name;
                const text = renderTemplate(basePrompt, vars);
                const ev = {
                    id: `rule_evt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                    type: 'character_reply',
                    ruleId: rule.id, ruleName: rule.name,
                    who: name,
                    text, auto: action.auto !== false, pending: true, createdAt: Date.now(),
                };
                state.ruleEvents.push(ev);
                state.ruleEvents = state.ruleEvents.slice(-20);
                summaries.push({
                    type: 'character_reply', ruleId: rule.id, ruleName: rule.name, who: name,
                    text, auto: ev.auto,
                });
            }
            vars.who = targets.join('、');
        } else if (type === 'narrate') {
            const text = renderTemplate(action.prompt || '【事件规则 · {{ruleName}}】条件已满足：{{value}}（阈值 {{threshold}}）。', vars);
            const ev = {
                id: `rule_evt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                type: 'narrate',
                ruleId: rule.id, ruleName: rule.name,
                who: vars.who || '', peepId: vars.peepId || '', peepName: vars.peepName || '',
                fromRoomName: vars.fromRoom || '', toRoomName: vars.toRoom || '', targetRoomName: vars.targetRoom || '',
                text, auto: gameMode ? false : (action.auto !== false), pending: true, createdAt: Date.now(),
            };
            state.ruleEvents = Array.isArray(state.ruleEvents) ? state.ruleEvents : [];
            state.ruleEvents.push(ev);
            state.ruleEvents = state.ruleEvents.slice(-20);
            summaries.push({
                type: 'narrate', ruleId: rule.id, ruleName: rule.name, who: ev.who,
                peepId: ev.peepId, peepName: ev.peepName,
                fromRoomName: ev.fromRoomName, toRoomName: ev.toRoomName, targetRoomName: ev.targetRoomName,
                text, auto: ev.auto,
            });
        } else if (type === 'send_prompt') {
            const basePrompt = String(action.prompt || '【发送触发 · {{ruleName}}】{{widgetLabel}} 已到 {{value}}（阈值 {{threshold}}）。请结合当前场景继续演绎。');
            const text = renderTemplate(basePrompt, vars);
            const ev = {
                id: `rule_evt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                type: 'send_prompt',
                ruleId: rule.id, ruleName: rule.name,
                who: vars.boundChar || vars.who || '',
                text, auto: gameMode ? false : (action.auto !== false), pending: true, createdAt: Date.now(),
            };
            state.ruleEvents = Array.isArray(state.ruleEvents) ? state.ruleEvents : [];
            state.ruleEvents.push(ev);
            state.ruleEvents = state.ruleEvents.slice(-20);
            summaries.push({ type: 'send_prompt', ruleId: rule.id, ruleName: rule.name, who: ev.who, text, auto: ev.auto });
        }
    }
    return summaries;
}

function normThrOp(raw) {
    const s = String(raw == null ? '>=' : raw).trim();
    if (s === '=' || s === '==' || s === 'eq') return '==';
    if (s === '!=' || s === '≠' || s === 'ne') return '!=';
    if (s === '>=' || s === '≥' || s === 'gte') return '>=';
    if (s === '<=' || s === '≤' || s === 'lte') return '<=';
    if (s === '>' || s === 'gt') return '>';
    if (s === '<' || s === 'lt') return '<';
    return '>=';
}

function thrOpLabel(op) {
    return ({ '>': '>', '>=': '≥', '<': '<', '<=': '≤', '==': '=', '!=': '≠' })[op] || op;
}

// 数值控件自带的触发分两类，与 rules 控件共用同一套引擎与状态：
// - mapTriggers（地图事件）：条件满足只在地图上执行动作（移动 / 到门缝窥视 / 改控件），不调用模型
// - sendTriggers（发送触发）：条件满足才生成发给模型的提示词事件（扮演模式可自动续写；主持模式下一轮注入）
function thresholdField(widget, t) {
    // 自定义控件：按规则里写的字段名（留空=value）读取，数值可在顶层或 config 里
    if (widget && widget.custom) return String(t && t.field || 'value').trim() || 'value';
    // 行为类别来自控件规格（engine/widget-spec.js），不再手写控件类型清单
    const kind = widgetKind(widget && widget.type);
    if (kind === 'counter') return 'count';
    if (kind === 'timer') return 'seconds';
    if (kind === 'meter') return 'value';
    if (kind === 'schedule') return String(t && t.field || 'noise').trim() || 'noise';
    if (kind === 'stat_block') {
        let name = String(t && t.field || '').trim();
        if (name.startsWith('stats.')) name = name.slice(6);
        if (!name) {
            const first = (widget.stats || []).find(s => s && s.name);
            name = first ? String(first.name) : '';
        }
        return name ? `stats.${name}` : null;
    }
    return null;
}

function collectWidgetTriggerRules(state) {
    const widgets = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
    const out = [];
    const pushRule = (rule) => { if (out.length < 80) out.push(rule); };
    const listOf = (w, key) => {
        if (Array.isArray(w[key])) return w[key];
        if (w.config && Array.isArray(w.config[key])) return w.config[key];
        return [];
    };
    for (const w of widgets) {
        if (!w || !w.id) continue;
        const boundChar = String(w.boundChar != null ? w.boundChar : ((w.config && w.config.boundChar) || '')).trim();
        const mapList = listOf(w, 'mapTriggers');
        const sendList = listOf(w, 'sendTriggers').length ? listOf(w, 'sendTriggers') : listOf(w, 'thresholds');

        // 1) 地图事件触发：只改地图状态，不调用模型
        for (let i = 0; i < mapList.length; i++) {
            const t = mapList[i];
            if (!t || typeof t !== 'object' || t.enabled === false) continue;
            const field = thresholdField(w, t);
            if (!field) continue;
            const threshold = finiteNum(t.value);
            if (threshold == null) continue;
            const op = normThrOp(t.op);
            const whoMode = String(t.whoMode || 'nearest');
            let who = { mode: 'nearest' };
            if (whoMode === 'all') who = { mode: 'all' };
            else if (whoMode === 'bound') {
                if (!boundChar) continue;
                who = { mode: 'name', names: [boundChar] };
            } else if (whoMode === 'name') {
                const nm = String(t.whoName || '').trim();
                if (!nm) continue;
                who = { mode: 'name', names: [nm] };
            }
            const kind = String(t.action || 'move_to_peep').trim();
            const room = String(t.room || '').trim();
            let action = null;
            let actionLabel = '';
            if (kind === 'move_to_peep') {
                const target = room || 'playerRoom';
                action = { type: 'move_to_peep', targetRoom: target, peep: { target }, mark: true };
                actionLabel = '到窥视点偷看';
            } else if (kind === 'move_to_room') {
                if (!room) continue;
                action = { type: 'move_to_room', room };
                actionLabel = `前往${room}`;
            } else if (kind === 'set_widget') {
                const ref = String(t.setWidget || '').trim();
                if (!ref) continue;
                const sop = ['add', 'sub', 'set'].includes(String(t.setOp || '')) ? String(t.setOp) : 'add';
                action = { type: 'set_widget', widget: ref, op: sop, value: finiteNum(t.setValue) || 0 };
                actionLabel = `改控件 ${ref}`;
            }
            if (!action) continue;
            const tkey = String(t.id != null && t.id !== '' ? t.id : i);
            const opLabel = thrOpLabel(op);
            pushRule({
                id: `wthm_${w.id}_${tkey}`,
                name: `${w.label || w.id} ${opLabel} ${threshold} → ${actionLabel}`,
                enabled: true,
                when: { widget: w.id, field, op, value: threshold, mode: 'enter' },
                who,
                actions: [action],
                _widgetMapTrigger: true,
            });
        }

        // 2) 发送触发：条件满足才把提示词发给大模型（扮演/主持都可用；主持不自动续写）
        for (let i = 0; i < sendList.length; i++) {
            const t = sendList[i];
            if (!t || typeof t !== 'object' || t.enabled === false) continue;
            const prompt = String(t.prompt == null ? '' : t.prompt).trim();
            if (!prompt) continue;
            const field = thresholdField(w, t);
            if (!field) continue;
            const threshold = finiteNum(t.value);
            if (threshold == null) continue;
            const op = normThrOp(t.op);
            const opLabel = thrOpLabel(op);
            const tkey = String(t.id != null && t.id !== '' ? t.id : i);
            pushRule({
                id: `wths_${w.id}_${tkey}`,
                name: `${w.label || w.id} ${opLabel} ${threshold} · 发送触发`,
                enabled: true,
                when: { widget: w.id, field, op, value: threshold, mode: 'enter' },
                who: { mode: boundChar ? 'name' : 'none', names: boundChar ? [boundChar] : [] },
                actions: [{ type: 'send_prompt', auto: t.auto !== false, prompt }],
                _widgetSendTrigger: true,
            });
        }
    }
    return out;
}

function applyRuleTrigger(state, ruleConfigRaw, mapCfgRaw) {
    if (!state) return [];
    const mode = String(state.mode || '');
    if (mode !== 'roleplay' && mode !== 'game') return [];
    const gameMode = mode === 'game';
    const config = parseConfig(ruleConfigRaw);
    const rawRules = (config.rules || []).map(normRule).filter(Boolean).concat(collectWidgetTriggerRules(state));
    // 主持模式：一个主持人模型负责旁白和所有角色，只保留 narrate / set_widget / send_prompt；
    // 地图移动、门缝窥视和 character_reply 属于扮演模式的逐角色模拟，主持模式直接忽略这些动作。
    const rules = rawRules.map(r => {
        if (!gameMode) return r;
        return Object.assign({}, r, { actions: (r.actions || []).filter(a => a && ['narrate', 'set_widget', 'send_prompt'].includes(String(a.type || '').trim())) });
    }).filter(r => r && Array.isArray(r.actions) && r.actions.length);
    if (!rules.length) return [];
    const mapInfo = gameMode ? null : readRulesMapConfig(state, mapCfgRaw);
    const cfg = mapInfo ? perception.parseConfig(mapInfo.raw) : null;

    if (!state.ruleState || typeof state.ruleState !== 'object') state.ruleState = {};
    if (!state.ruleEffects || typeof state.ruleEffects !== 'object') state.ruleEffects = { peeks: [] };
    if (!Array.isArray(state.ruleEffects.peeks)) state.ruleEffects.peeks = [];

    const fired = [];
    for (const rule of rules) {
        if (!rule.enabled || !rule.when) continue;
        const widget = findWidget(state, rule.when);
        if (!widget) continue;
        const val = readWidgetField(widget, rule.when.field || 'value', state);
        if (val == null) continue;
        const threshold = finiteNum(rule.when.value);
        if (threshold == null) continue;
        const op = String(rule.when.op || '>=');
        const cond = compare(val, op, threshold);
        const mode = String(rule.when.mode || 'enter');
        const rearmBelow = finiteNum(rule.when.rearmBelow);
        const needsMap = (rule.actions || []).some(a => a && ['move_to_peep', 'move_to_room'].includes(String(a.type || '').trim()));
        if (needsMap && !cfg) continue;
        const rt = state.ruleState[rule.id] && typeof state.ruleState[rule.id] === 'object'
            ? state.ruleState[rule.id] : (state.ruleState[rule.id] = { active: false, prev: null, lastFiredAt: 0 });

        let shouldFire = false;
        if (mode === 'level') {
            shouldFire = cond;
        } else if (mode === 'cross') {
            const prevCond = rt.prev == null ? false : compare(rt.prev, op, threshold);
            shouldFire = cond && !prevCond;
            rt.prev = val;
        } else { // enter
            if (cond && !rt.active) shouldFire = true;
            if (!cond && rt.active && (rearmBelow == null || (finiteNum(val) != null && finiteNum(val) <= rearmBelow))) {
                rt.active = false;
                clearRuleEffects(state, rule.id);
            }
        }

        if (!shouldFire) continue;
        const vars = {
            ruleName: rule.name, ruleId: rule.id,
            widget: widget.label || widget.id, widgetId: widget.id,
            widgetLabel: widget.label || widget.id, widgetName: widget.label || widget.id,
            boundChar: String(widget.boundChar != null ? widget.boundChar : ((widget.config && widget.config.boundChar) || '')).trim(),
            value: String(val), threshold: String(threshold), op, opLabel: thrOpLabel(normThrOp(op)),
            field: String(rule.when.field || 'value'),
        };
        const summaries = fireRule(state, cfg, rule, vars, widget);
        if (summaries.length) {
            rt.active = true;
            rt.lastValue = val;
            rt.lastFiredAt = Date.now();
            fired.push(...summaries);
        }
    }
    return fired;
}

module.exports = {
    parseConfig,
    readStateRuleConfig,
    readRulesMapConfig,
    applyRuleTrigger,
    buildRuleEventsBlock,
    markRuleEventsDelivered,
    clearRuleEffects,
    doorPath,
};