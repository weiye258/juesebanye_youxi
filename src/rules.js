// 事件规则插件（阈值触发器）：底座是通用的「哪个值满足了条件 → 选谁 → 做什么」。
// 这里只放可编辑的默认示例；实际生效内容以设置页「事件规则插件」里保存的 JSON 为准。

import { readScheduleField } from './schedule.js';
import { widgetKindOf } from './widgets/definitions.js';
import { getWidgetType } from './widgets/registry.js';
import { resolveHostWidget } from './domains/widget-tree.js';

export const DEFAULT_RULE_CONFIG = {
    version: 1,
    rules: [
        {
            id: 'alert_peek',
            name: '警惕值/暴露风险 ≥ 70：附近角色到门口窥视',
            enabled: true,
            when: {
                widget: 'preset_risk',          // 看哪个 HUD 控件（控件 id；找不到时用下面的 widgetLabel 按标题匹配）
                widgetLabel: '警惕|风险|暴露',    // 可选：按控件标题匹配（支持 | 分隔关键词）
                field: 'value',                // value / count / seconds / stats.某项 / items.length
                op: '>=',                      // >=  >  <=  <  ==  !=
                value: 70,                     // 阈值
                mode: 'enter',                 // enter=进入条件触发一次；cross=每次跨过阈值；level=满足时每回合
                rearmBelow: 55                 // mode=enter/cross 时，回落到这个值以下重新待命
            },
            who: {
                mode: 'nearest',               // nearest=离目标最近且路能走通的角色；name=指定角色；all=全部符合的
                names: [],                     // mode=name 时填角色名，例如 ["王建国"]
                exclude: ['player', 'sameRoom', 'unknown']
            },
            actions: [
                {
                    type: 'move_to_peep',      // 移动到窥视点外侧房间（比如走廊），并标记正在窥视
                    peep: {
                        target: 'playerRoom',  // playerRoom=玩家当前房间；也可以写房间 id / 房间名
                        preferFrom: 'hall',    // 优先选择从哪个房间看的窥视点（比如走廊）
                        id: ''                 // 留空自动挑目标房间的窥视点；填 peep_parents_door 可固定
                    },
                    mark: true                 // 在户型图上标出「👁 谁在查看」
                },
                {
                    type: 'narrate',           // 把事件塞进下一次生成提示词；auto=true 触发后自动补一段短回应
                    auto: true,
                    prompt: '【事件规则 · {{ruleName}}】触发值到了 {{value}}（阈值 {{threshold}}）：{{who}} 从{{fromRoom}}走到{{toRoom}}（{{targetRoom}}门口），正透过{{peepName}}往{{targetRoom}}里查看。按这个窥视点，{{who}} 只能看到：{{visible}}（{{parts}}）；听到的漏音：{{sound}}。本回合必须优先演出这段靠近、停在门口、隔门缝查看的过程（脚步、门缝的影子/呼吸、屋里人的反应）；不能让 {{who}} 看到「{{visible}}」以外或听到清晰对话，也不能让屋里的人凭空知道门外是谁。屋里的人如果还没察觉，只写他们隐约听到门外/走廊有动静。'
                }
            ]
        }
    ]
};

export function defaultRuleConfigJson() {
    return JSON.stringify(DEFAULT_RULE_CONFIG, null, 2);
}

// 发送触发器示例规则：某个 HUD 控件值到阈值 → 让控件绑定/指定的角色主动回复玩家。
// 编辑器里可以一键追加到现有事件规则 JSON 的 rules 数组里，按实际控件 id、绑定角色、阈值和提示词修改。
export const EXAMPLE_REPLY_RULE = {
    id: 'bound_reply',
    name: '绑定控件到阈值：绑定角色主动回复',
    enabled: true,
    when: {
        widget: 'your_widget_id',
        widgetLabel: '心情|好感|欲望|怀疑|警惕|风险',
        field: 'value',
        op: '>=',
        value: 80,
        mode: 'enter',
        rearmBelow: 65,
    },
    who: {
        mode: 'bound',
        names: [],
    },
    actions: [
        {
            type: 'character_reply',
            as: 'bound',
            auto: true,
            prompt: '【发送触发器 · {{ruleName}}】{{widgetLabel}} 到了 {{value}}（阈值 {{threshold}}）。请以 {{who}} 的身份主动开口回复玩家：结合当前场景、关系和这个数值代表的情绪 / 状态，直接说一句或一小段话；用角色台词格式输出，不要替玩家说话，不要只写旁白。',
        },
    ],
};

export function replyRuleExampleJson() {
    return JSON.stringify(EXAMPLE_REPLY_RULE, null, 2);
}

// 主持模式（game）示例规则：只有一个主持人模型，阈值到点只往主持人提示词里塞事件提示（narrate），
// 由主持人自然把角色反应和剧情写进本轮/下一轮；不需要地图、绑定角色和 character_reply。
export const EXAMPLE_HOST_RULE = {
    id: 'host_threshold_hint',
    name: '阈值提示：让主持人演出事件',
    enabled: true,
    when: {
        widget: 'preset_risk',
        widgetLabel: '警惕|风险|暴露|怀疑|心情',
        field: 'value',
        op: '>=',
        value: 70,
        mode: 'enter',
        rearmBelow: 55,
    },
    who: { mode: 'all' },
    actions: [
        {
            type: 'narrate',
            auto: false,
            prompt: '【阈值事件 · {{ruleName}}】{{widgetLabel}} 已到 {{value}}（阈值 {{threshold}}）。请在本回合自然演出这个变化：让相关角色察觉并做出合理反应，推动剧情；不要替玩家决定行动。',
        },
    ],
};

export function hostRuleExampleJson() {
    return JSON.stringify(EXAMPLE_HOST_RULE, null, 2);
}

// 事件规则是 HUD 控件体系里的正式插件（type=rules）：每个会话单独一份配置，创建世界时选它才会加入。
export function rulesWidget(state) {
    const list = (state && state.hud && state.hud.widgets) || [];
    return list.find(w => w && String(w.type || '').toLowerCase() === 'rules') || null;
}

// 当前会话生效的规则配置：有 rules 控件才启用；控件里的 ruleConfig 为空时使用可编辑默认示例。
// 没选 / 没加这个控件时返回空字符串（规则不运行、不偷偷套用默认规则）。
export function resolveHudRuleConfig(state, widget) {
    const w = widget || rulesWidget(state);
    if (!w) return '';
    const raw = w.ruleConfig != null ? w.ruleConfig : (w.config && w.config.ruleConfig);
    const text = typeof raw === 'string' ? raw.trim() : (raw && typeof raw === 'object' ? JSON.stringify(raw, null, 2) : '');
    return text || defaultRuleConfigJson();
}

export function parseRuleConfig(raw) {
    if (!raw) return { version: 1, rules: [] };
    try {
        const obj = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (!obj || !Array.isArray(obj.rules)) return { version: 1, rules: [] };
        return obj;
    } catch (_) {
        return { version: 1, rules: [] };
    }
}

// 给事件规则控件计算 HUD 显示状态：当前监控值 / 阈值 / 进度 / 是否已触发 / 谁正在窥视。
// 只做展示，不改任何状态；没有 rules 控件或配置解析失败时返回空列表。
function normText(v) { return String(v == null ? '' : v).trim().toLowerCase(); }
function numOrNull(v) { return (v !== null && v !== '' && Number.isFinite(Number(v)) ? Number(v) : null); }
function findSourceWidget(state, spec) {
    const widgets = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
    const id = String((spec && spec.widget) || '').trim();
    if (id) { const exact = widgets.find(w => w && String(w.id) === id); if (exact) return exact; }
    const labelLike = String((spec && spec.widgetLabel) || '').trim();
    if (labelLike) {
        let re = null;
        try { re = new RegExp(labelLike, 'i'); } catch (_) { re = null; }
        return widgets.find(w => w && (re ? re.test(String(w.label || '') + ' ' + String(w.id || '')) : String(w.label || '').includes(labelLike))) || null;
    }
    return null;
}
function readSourceField(widget, field, state) {
    const f = String(field || 'value').trim();
    if (!widget) return null;
    if (String(widget.type || '').toLowerCase() === 'schedule') return readScheduleField(widget, f, state || {});
    if (f === 'value') return numOrNull(widget.value);
    if (f === 'count') return numOrNull(widget.count);
    if (f === 'seconds') return numOrNull(widget.seconds);
    if (f === 'items.length') return Array.isArray(widget.items) ? widget.items.length : 0;
    if (f === 'contents.length') return Array.isArray(widget.contents) ? widget.contents.length : 0;
    if (f.startsWith('stats.')) {
        const name = f.slice(6);
        const st = (widget.stats || []).find(s => s && normText(s.name) === normText(name));
        return st ? numOrNull(st.value) : null;
    }
    if (f.startsWith('stats.')) {
        const name = f.slice(6);
        const st = (widget.stats || []).find(s => s && normText(s.name) === normText(name));
        return st ? numOrNull(st.value) : null;
    }
    if (widget.custom && widget.config && typeof widget.config === 'object') {
        const direct = widget[f] != null ? widget[f] : widget.config[f];
        if (direct != null) return numOrNull(direct);
        if (f.includes('.')) {
            let cur = widget.config;
            for (const part of f.split('.')) { cur = cur && typeof cur === 'object' ? cur[part] : null; }
            if (cur != null) return numOrNull(cur);
        }
        return null;
    }
    return numOrNull(widget[f]);
}
function ruleProgressPct(val, threshold, op) {
    const a = numOrNull(val), b = numOrNull(threshold);
    if (a == null || b == null) return 0;
    const o = String(op || '>=').trim();
    let pct = 0;
    if (o === '<=' || o === '<') pct = b > 0 ? (1 - a / b) * 100 : (a <= b ? 100 : 0);
    else pct = b > 0 ? (a / b) * 100 : (a >= b ? 100 : 0);
    return Math.max(0, Math.min(100, Math.round(pct)));
}
export function ruleWidgetStatus(state, widget) {
    const w = widget || rulesWidget(state);
    if (!w) return { rules: [], active: false, primary: null };
    const cfg = parseRuleConfig(resolveHudRuleConfig(state, w));
    const ruleState = (state && state.ruleState && typeof state.ruleState === 'object') ? state.ruleState : {};
    const peeks = (state && state.ruleEffects && Array.isArray(state.ruleEffects.peeks)) ? state.ruleEffects.peeks : [];
    const events = (state && Array.isArray(state.ruleEvents)) ? state.ruleEvents : [];
    const allWidgets = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
    const mapWidgets = allWidgets.filter(x => x && String(x.type || '').toLowerCase() === 'homemap');
    const pickedMapId = String(w.mapWidgetId != null ? w.mapWidgetId : ((w.config && w.config.mapWidgetId) || '')).trim();
    const parentMap = resolveHostWidget(allWidgets, w, ['homemap']);
    const activeMap = pickedMapId
        ? (mapWidgets.find(x => String(x.id) === pickedMapId) || null)
        : (parentMap || mapWidgets[0] || null);
    const rules = (cfg.rules || []).filter(r => r && typeof r === 'object' && r.enabled !== false && r.when).map((rule, i) => {
        const id = String(rule.id || `rule_${i + 1}`);
        const isGame = !!(state && state.mode === 'game');
        const src = findSourceWidget(state, rule.when);
        const val = src ? readSourceField(src, rule.when.field || 'value', state) : null;
        const threshold = numOrNull(rule.when.value);
        const op = String(rule.when.op || '>=');
        const allActions = Array.isArray(rule.actions) ? rule.actions : [];
        // 主持模式只有一个主持人模型：只认 narrator 类动作（narrate / set_widget），地图移动和 character_reply 不执行
        const actions = isGame ? allActions.filter(a => a && ['narrate', 'set_widget'].includes(String(a.type || '').trim())) : allActions;
        const gameIgnored = isGame && allActions.length > 0 && actions.length === 0;
        const needsMap = actions.some(a => a && ['move_to_peep', 'move_to_room'].includes(String(a.type || '')));
        const mapMissing = needsMap && !activeMap;
        const replyAction = isGame ? null : actions.find(a => a && String(a.type || '') === 'character_reply');
        const whoMode = String((rule.who && rule.who.mode) || '');
        const boundChar = src ? String(src.boundChar != null ? src.boundChar : ((src.config && src.config.boundChar) || '')).trim() : '';
        const replyTarget = boundChar || (Array.isArray(rule.who && rule.who.names) ? String(rule.who.names.find(Boolean) || '').trim() : '') || (typeof (rule.who && rule.who.name) === 'string' ? String(rule.who.name).trim() : '');
        const boundMissing = !!replyAction && (whoMode === 'bound' || replyAction.as === 'bound' || !replyTarget) && !replyTarget;
        const rt = ruleState[id] && typeof ruleState[id] === 'object' ? ruleState[id] : null;
        const activePeeks = isGame ? [] : peeks.filter(p => p && String(p.ruleId || '') === id);
        const pendingEv = events.filter(e => e && String(e.ruleId || '') === id && e.pending).slice(-1)[0];
        const replyEv = isGame ? null : events.filter(e => e && String(e.ruleId || '') === id && e.type === 'character_reply').slice(-1)[0];
        const active = !gameIgnored && !mapMissing && !boundMissing && (!!(rt && rt.active) || activePeeks.length > 0 || !!pendingEv);
        const detail = gameIgnored
            ? '主持模式不执行地图移动 / 角色主动回复：改用 narrate（事件提示）或 set_widget'
            : mapMissing
                ? (pickedMapId ? `缺地图：找不到所选户型图「${pickedMapId}」` : '缺地图：先添加 HUD 家庭户型图控件')
                : boundMissing
                    ? '未绑定角色：在监控控件里填「绑定角色」，或 who.names 指定角色'
                    : activePeeks.length
                        ? activePeeks.map(p => `👁 ${p.who || '有人'}${p.peepName ? ' · ' + p.peepName : ''}`).join(' / ')
                        : (active && replyEv ? `💬 ${replyEv.who || '角色'} 主动回复` : (active && pendingEv ? (isGame ? '事件已触发，等待主持人演出' : '事件已触发，等待演出') : ''));
        const valText = val != null ? String(val) : '—';
        const thText = threshold != null ? String(threshold) : '—';
        return {
            id,
            name: String(rule.name || id),
            enabled: rule.enabled !== false,
            op,
            value: val,
            threshold,
            valueText: `${valText}/${thText}`,
            pct: active ? 100 : (mapMissing ? 0 : ruleProgressPct(val, threshold, op)),
            active,
            gameIgnored,
            mapMissing,
            boundMissing,
            replyTarget,
            mapLabel: activeMap ? String(activeMap.label || activeMap.id || '') : '',
            detail,
            sourceLabel: src ? String(src.label || src.id || '') : '',
            sourceMissing: !src,
        };
    });
    return { rules, active: rules.some(r => r.active), mapMissing: rules.some(r => r.mapMissing), mapWidget: activeMap, primary: rules[0] || null };
}

// ---------- 数值控件自带的阈值触发（与 ruleEngine.collectWidgetTriggerRules 对应） ----------
// 可阈值触发的类型不再手写清单：按控件规格（src/widgets/definitions.js）的 kind 判定
const THRESHOLD_KINDS = ['meter', 'counter', 'timer', 'stat_block', 'schedule'];
export function isThresholdWidgetType(type) {
    const def = getWidgetType(type);
    if (def && def.custom) return def.thresholds !== false;
    return THRESHOLD_KINDS.includes(widgetKindOf(type));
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
export function thresholdFieldKey(widget, t) {
    const def = widget ? getWidgetType(widget.type) : null;
    if (def && def.custom) return String(t && t.field || 'value').trim() || 'value';
    const kind = widgetKindOf(widget && widget.type);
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
export function widgetTriggerStatus(state, widget) {
    const w = widget;
    const pickList = key => {
        if (w && Array.isArray(w[key]) && w[key].length) return w[key];
        if (w && w.config && Array.isArray(w.config[key]) && w.config[key].length) return w.config[key];
        return [];
    };
    const mapList = pickList('mapTriggers');
    const sendList = pickList('sendTriggers').length ? pickList('sendTriggers') : pickList('thresholds');
    const ruleState = (state && state.ruleState && typeof state.ruleState === 'object') ? state.ruleState : {};
    const events = (state && Array.isArray(state.ruleEvents)) ? state.ruleEvents : [];
    const peeks = (state && state.ruleEffects && Array.isArray(state.ruleEffects.peeks)) ? state.ruleEffects.peeks : [];
    const rows = [];
    const addRows = (list, kind) => {
        list.forEach((t, i) => {
            if (!t || typeof t !== 'object' || t.enabled === false) return;
            if (kind === 'send' && !String(t.prompt == null ? '' : t.prompt).trim()) return;
            const field = thresholdFieldKey(w, t);
            if (!field) return;
            const threshold = numOrNull(t.value);
            if (threshold == null) return;
            const op = normThrOp(t.op);
            const val = readSourceField(w, field, state);
            const tkey = String(t.id != null && t.id !== '' ? t.id : i);
            const id = `${kind === 'map' ? 'wthm' : 'wths'}_${w.id}_${tkey}`;
            const rt = ruleState[id] && typeof ruleState[id] === 'object' ? ruleState[id] : null;
            const pending = events.some(e => e && e.ruleId === id && e.pending);
            const activePeeks = kind === 'map' ? peeks.filter(p => p && p.ruleId === id) : [];
            const active = !!(rt && rt.active) || pending || activePeeks.length > 0;
            let actionText = '';
            if (kind === 'map') {
                const act = String(t.action || 'move_to_peep');
                if (act === 'move_to_room') actionText = `→ ${t.room || '房间'}`;
                else if (act === 'set_widget') actionText = `改 ${t.setWidget || '控件'}`;
                else actionText = t.room ? `→ ${t.room}窥视` : '→ 门缝窥视';
            }
            rows.push({
                id, kind,
                name: `${w.label || w.id} ${thrOpLabel(op)} ${threshold}${actionText ? ' ' + actionText : ''}`,
                op, threshold,
                value: val,
                valueText: val != null ? `${val}/${threshold}` : `—/${threshold}`,
                pct: active ? 100 : ruleProgressPct(val, threshold, op),
                active,
                prompt: kind === 'send' ? String(t.prompt || '') : '',
                peekWho: activePeeks.map(p => p.who || '').filter(Boolean).join('、'),
            });
        });
    };
    addRows(mapList, 'map');
    addRows(sendList, 'send');
    return {
        rows, configured: rows.length,
        active: rows.some(r => r.active),
        mapActive: rows.some(r => r.kind === 'map' && r.active),
        sendActive: rows.some(r => r.kind === 'send' && r.active),
        primary: rows[0] || null,
    };
}
// ─── 规则触发事件（state.ruleEvents，后端保留最近 20 条）→ 面板「剧情事件」展示行 ───
// 纯函数：最新在前；type → 中文动作名；pending = 事件还没注入给模型（已注入的显示为已注入）。
const RULE_EVENT_KINDS = {
    narrate: '旁白',
    character_reply: '角色回复',
    send_prompt: '发送提示词',
    move_to_peep: '门缝窥视',
    move_to_room: '移动',
};

export function ruleEventRows(state, limit = 8) {
    const list = (state && Array.isArray(state.ruleEvents)) ? state.ruleEvents : [];
    const rows = list.filter(e => e && typeof e === 'object').map((e, i) => ({
        idx: i,
        id: String(e.id || `rule_evt_${i}`),
        ruleId: String(e.ruleId || ''),
        ruleName: String(e.ruleName || e.ruleId || '规则'),
        // 历史数据兼容：narrate 事件旧版落盘没带 type（只有 character_reply / send_prompt 带），缺省按旁白展示
        kind: String(e.type || 'narrate'),
        kindLabel: RULE_EVENT_KINDS[String(e.type || 'narrate')] || String(e.type || 'narrate'),
        who: String(e.who || ''),
        text: String(e.text || ''),
        pending: !!e.pending,
        auto: !!e.auto,
        at: Number(e.createdAt) || 0,
    }));
    rows.sort((a, b) => (b.at - a.at) || (b.idx - a.idx));
    const n = Number(limit);
    return rows.slice(0, Number.isFinite(n) && n > 0 ? n : 8);
}
