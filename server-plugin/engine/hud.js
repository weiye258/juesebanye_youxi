'use strict';

// HUD 控件（对齐 Marinara Engine 的自定义 HUD Widget 体系）：
// progress_bar / gauge / relationship_meter / counter / stat_block / list / timer
// 数据由世界生成写入、由 AI 回复里的 [widget: ...] 指令更新、玩家也可以在面板里手改。

const scheduleEngine = require('./schedule');
const ntr = require('./ntr');
const widgetTree = require('./widget-tree');
const hudmapConfig = require('./hudmap-config.js');

const { WIDGET_TYPES, widgetKind, isMeterType } = require('./widgetRegistry');

function num(v, fallback = null) {
    if (v == null || v === '') return fallback;
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
}

function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }

// ---- 第三方 / 运行时自定义控件（P6） ----
// 约定：widget.custom === true（kind: 'custom'）时，后端不再把未知 type 猜成内置类型；
// type / config 与自定义顶层字段原样（做了 JSON 安全清洗和大小限制）保留，便于前端插件 reload 后继续渲染。
const CUSTOM_RESERVED_KEYS = new Set([
    'id', 'type', 'kind', 'custom', 'label', 'icon', 'position', 'accent', 'config',
    'value', 'max', 'startingValue', 'dangerBelow', 'milestones', 'count', 'stats',
    'items', 'seconds', 'running', 'slots', 'categories', 'contents', 'valueHints',
    'prompt', 'boundChar', 'thresholds', 'sendTriggers', 'mapTriggers', 'owner',
    'parentId', 'aggregateChildren',
    'homeMapConfig', 'ruleConfig', 'mapWidgetId', 'scheduleConfig', 'scheduleRuntime',
    'actorA', 'actorB', 'pose', 'poseLabel',
]);
const CUSTOM_DROP_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
function sanitizeCustomValue(v, depth = 0) {
    if (v == null) return null;
    if (typeof v === 'boolean') return v;
    if (typeof v === 'number') return Number.isFinite(v) ? v : null;
    if (typeof v === 'string') return v.slice(0, 4000);
    if (depth >= 6) return undefined;
    if (Array.isArray(v)) {
        return v.slice(0, 200).map(x => sanitizeCustomValue(x, depth + 1)).filter(x => x !== undefined);
    }
    if (typeof v === 'object') {
        const out = {};
        let n = 0;
        for (const [k, val] of Object.entries(v)) {
            if (n >= 100) break;
            if (CUSTOM_DROP_KEYS.has(k)) continue;
            const sv = sanitizeCustomValue(val, depth + 1);
            if (sv === undefined) continue;
            out[String(k).slice(0, 60)] = sv;
            n++;
        }
        return out;
    }
    return undefined;
}
function sanitizeCustomConfig(rawCfg) {
    if (!rawCfg || typeof rawCfg !== 'object' || Array.isArray(rawCfg)) return {};
    const cfg = sanitizeCustomValue(rawCfg, 0);
    if (!cfg || typeof cfg !== 'object') return {};
    try {
        if (JSON.stringify(cfg).length > 60000) {
            const out = {};
            if (cfg.promptLine != null) out.promptLine = String(cfg.promptLine).slice(0, 1000);
            return out;
        }
    } catch (_) { return {}; }
    return cfg;
}

function inferLegacyWidgetType(raw, label, type) {
    const t = String(type || '').toLowerCase();
    if (t && t !== 'counter') return t;
    const lab = String(label || '').trim();
    if (!lab) return t;
    // 旧版服务端不认识 rules / homemap 等新类型时会把它们退化成 counter；
    // 存档里只剩标题能证明原类型，读档 / 保存时按标题纠正回来，并把重复的空壳规则合并成一条。
    if (/家庭户型图/i.test(lab)) return 'homemap';
    if (/事件规则/.test(lab)) return 'rules';
    if (/多角色作息/.test(lab) || /动静调度台/.test(lab)) return 'schedule';
    if (/节点地图/.test(lab)) return 'nodemap';
    return t;
}

function normalizeLegacyWidgetTypes(widgets) {
    const list = Array.isArray(widgets) ? widgets : [];
    const out = [];
    const seenLegacy = new Set();
    let changed = false;
    for (const raw of list) {
        if (!raw || typeof raw !== 'object') { out.push(raw); continue; }
        const rawType = String(raw.type || '').toLowerCase();
        const legacy = !rawType || rawType === 'counter' || !WIDGET_TYPES.has(rawType);
        if (!legacy) { out.push(raw); continue; }
        const label = String(raw.label || raw.name || '').trim();
        const inferred = inferLegacyWidgetType(raw, label, rawType);
        if (!inferred || inferred === rawType || !WIDGET_TYPES.has(inferred)) { out.push(raw); continue; }
        const cfg = (raw.config && typeof raw.config === 'object') ? raw.config : {};
        const hasRule = !!(String(raw.ruleConfig || cfg.ruleConfig || '').trim() || (Array.isArray(raw.sendTriggers) && raw.sendTriggers.length) || (Array.isArray(cfg.sendTriggers) && cfg.sendTriggers.length));
        const hasMap = !!(String(raw.homeMapConfig || cfg.homeMapConfig || '').trim());
        const key = `${inferred}|${label}`;
        if (inferred === 'rules' && !hasRule && seenLegacy.has(key)) { changed = true; continue; }
        if (inferred === 'homemap' && !hasMap && seenLegacy.has(key)) { changed = true; continue; }
        seenLegacy.add(key);
        out.push(Object.assign({}, raw, { type: inferred }));
        changed = true;
    }
    return { widgets: out, changed };
}

function normalizeWidget(raw, idx = 0) {
    if (!raw || typeof raw !== 'object') return null;
    const cfg = (raw.config && typeof raw.config === 'object' && !Array.isArray(raw.config)) ? raw.config : {};
    const pick = key => (raw[key] !== undefined ? raw[key] : cfg[key]);
    const label = String(raw.label || raw.name || raw.id || `控件${idx + 1}`).slice(0, 80);
    const id = String(raw.id || label).trim().replace(/[^\w\u4e00-\u9fa5-]+/g, '_').slice(0, 60) || `widget_${idx + 1}`;
    const isCustom = raw.custom === true || raw.kind === 'custom' || cfg.custom === true || cfg.kind === 'custom';
    let preserveCustom = false;
    let type = String(raw.type || '').toLowerCase();
    if (isCustom) {
        type = type.replace(/[^\w\u4e00-\u9fa5-]+/g, '_').slice(0, 60) || 'custom_widget';
    } else {
        const inferred = inferLegacyWidgetType(raw, label, type);
        if (inferred && WIDGET_TYPES.has(inferred)) type = inferred;
        if (!WIDGET_TYPES.has(type)) {
            if (type) {
                // 来自更新版本 / 第三方、当前服务端还不认识的类型：不要静默降级成 counter 写坏数据，按自定义控件原样保留
                type = type.replace(/[^\w\u4e00-\u9fa5-]+/g, '_').slice(0, 60) || 'custom_widget';
                preserveCustom = true;
            } else if (cfg.items || raw.items) type = 'list';
            else if (cfg.stats || raw.stats) type = 'stat_block';
            else if (cfg.seconds != null || raw.seconds != null) type = 'timer';
            else if (cfg.count != null || raw.count != null) type = 'counter';
            else if (cfg.max != null || raw.max != null) type = 'progress_bar';
            else type = 'counter';
        }
    }
    const customMode = isCustom || preserveCustom;
    const w = {
        id,
        type,
        label,
        icon: String(raw.icon || '').slice(0, 8),
        position: (raw.position === 'hud_right' || raw.position === 'right') ? 'hud_right' : 'hud_left',
        accent: /^#[0-9a-fA-F]{3,8}$/.test(String(raw.accent || '')) ? String(raw.accent) : '',
        value: num(pick('value'), null),
        max: num(pick('max'), null),
        startingValue: num(pick('startingValue'), null),
        dangerBelow: num(pick('dangerBelow'), null),
        milestones: Array.isArray(pick('milestones')) ? pick('milestones').slice(0, 12).map(m => ({ at: num(m && m.at, 0), label: String((m && m.label) || '').slice(0, 60) })) : [],
        count: num(pick('count'), null),
        stats: [],
        items: [],
        seconds: num(pick('seconds'), null),
        running: pick('running') === true,
        slots: num(pick('slots'), null),
        categories: [],
        contents: [],
        valueHints: {},
        // 每个控件自己的「提示词」：会跟着控件一起进入模型提示词；控件删除后对应提示词也会一起消失
        prompt: String(raw.prompt != null ? raw.prompt : (cfg.prompt != null ? cfg.prompt : '')).slice(0, 2000),
        // 可选：这个控件的值绑定到哪个角色（发送触发器用 who.mode="bound" 读取）
        boundChar: String(raw.boundChar != null ? raw.boundChar : (cfg.boundChar != null ? cfg.boundChar : '')).slice(0, 60),
        // 控件归属主持人：该主持人发消息生成时才会带上这个控件（留空 = 主主持，父控件有归属时子控件跟随父控件）
        owner: String(raw.owner != null ? raw.owner : (cfg.owner != null ? cfg.owner : '')).slice(0, 60),
        // 所属父控件（子控件仍独立渲染/独立定位，只表示归属；父控件隐藏时子控件一起隐藏）
        parentId: String(pick('parentId') != null ? pick('parentId') : '').trim().slice(0, 60),
        // 作为父控件时：提示词是否把子控件提示词一起汇总到自己名下（可关）
        aggregateChildren: (pick('aggregateChildren') !== undefined && pick('aggregateChildren') !== null ? pick('aggregateChildren') : true) !== false,
        // 数值控件自带的阈值触发：条件为 true 时把 prompt 作为事件提示发给大模型（和 rules 控件共用同一引擎）
        thresholds: [],
    };
    const thresholdsRaw = pick('thresholds');
    const sendRaw = Array.isArray(pick('sendTriggers')) ? pick('sendTriggers') : thresholdsRaw;
    const mapRaw = Array.isArray(pick('mapTriggers')) ? pick('mapTriggers') : [];
    const normTrigger = (t, i, kind) => {
        if (!t || typeof t !== 'object') return null;
        const value = num(t.value, null);
        if (value == null) return null;
        let op = String(t.op == null ? '>=' : t.op).trim();
        if (op === '=') op = '==';
        if (!['>', '>=', '<', '<=', '==', '!='].includes(op)) op = '>=';
        const base = {
            id: String(t.id || `thr_${kind}_${i + 1}`).slice(0, 40),
            field: String(t.field || '').slice(0, 60),
            op, value, enabled: t.enabled !== false,
        };
        if (kind === 'map') {
            const action = ['move_to_peep', 'move_to_room', 'set_widget'].includes(String(t.action || '')) ? String(t.action) : 'move_to_peep';
            const whoMode = ['nearest', 'bound', 'name', 'all'].includes(String(t.whoMode || '')) ? String(t.whoMode) : 'nearest';
            const setOp = ['add', 'sub', 'set'].includes(String(t.setOp || '')) ? String(t.setOp) : 'add';
            return Object.assign(base, {
                action, whoMode,
                whoName: String(t.whoName || '').slice(0, 60),
                room: String(t.room || '').slice(0, 40),
                setWidget: String(t.setWidget || '').slice(0, 80),
                setOp, setValue: num(t.setValue, 0) || 0,
            });
        }
        return Object.assign(base, {
            prompt: String(t.prompt == null ? '' : t.prompt).slice(0, 2000),
            auto: t.auto !== false,
        });
    };
    w.mapTriggers = Array.isArray(mapRaw) ? mapRaw.slice(0, 12).map((t, i) => normTrigger(t, i, 'map')).filter(Boolean) : [];
    w.sendTriggers = Array.isArray(sendRaw) ? sendRaw.slice(0, 12).map((t, i) => normTrigger(t, i, 'send')).filter(t => t && String(t.prompt || '').trim()) : [];
    // 兼容旧字段 thresholds（现在等价于 sendTriggers）
    w.thresholds = w.sendTriggers;
    if (type === 'homemap') {
        let hm = pick('homeMapConfig');
        if (hm && typeof hm === 'object') {
            try { hm = JSON.stringify(hm); } catch (_) { hm = ''; }
        }
        // 模块化后每套房子都带房间配件/门/窥视点/遮挡/声源，多套房子可能上百 KB；上限放宽到 1.5MB 避免截断成非法 JSON
        w.homeMapConfig = String(hm || '').slice(0, 1500000);
    }
    if (type === 'rules') {
        let rc = pick('ruleConfig');
        if (rc && typeof rc === 'object') {
            try { rc = JSON.stringify(rc); } catch (_) { rc = ''; }
        }
        w.ruleConfig = String(rc || '').slice(0, 40000);
        w.mapWidgetId = String(pick('mapWidgetId') || '').slice(0, 60);
    }
    if (type === 'schedule') {
        let sc = pick('scheduleConfig');
        if (sc && typeof sc === 'object') {
            try { sc = JSON.stringify(sc); } catch (_) { sc = ''; }
        }
        w.scheduleConfig = String(sc || '').slice(0, 60000);
        w.scheduleRuntime = scheduleEngine.normalizeRuntime(raw.scheduleRuntime != null ? raw.scheduleRuntime : cfg.scheduleRuntime);
        w.icon = w.icon || '🕒';
        w.position = 'hud_left';
    }
    if (type === 'pairstage') {
        // 简易 2D 双人姿势舞台：只存角色名与姿势预设，画面由前端 Canvas 本地绘制
        w.actorA = String(pick('actorA') || '').slice(0, 40);
        w.actorB = String(pick('actorB') || '').slice(0, 40);
        w.pose = String(pick('pose') || 'standing_holding').slice(0, 60);
        w.poseLabel = String(pick('poseLabel') || '').slice(0, 40);
        w.icon = w.icon || '🎎';
        w.position = 'hud_left';
    }
    const hints = pick('valueHints');
    if (hints && typeof hints === 'object' && !Array.isArray(hints)) {
        for (const [k, v] of Object.entries(hints).slice(0, 16)) {
            if (k && v != null) w.valueHints[String(k).slice(0, 60)] = String(v).slice(0, 200);
        }
    }
    const stats = pick('stats');
    if (Array.isArray(stats)) {
        w.stats = stats.slice(0, 16).map(s => {
            if (typeof s === 'string') return { name: s.slice(0, 60), value: 0 };
            if (!s || typeof s !== 'object') return null;
            const rawValue = s.value;
            return {
                name: String(s.name || s.label || '').slice(0, 60),
                value: (typeof rawValue === 'number' || /^-?\d+(\.\d+)?$/.test(String(rawValue ?? ''))) ? Number(rawValue) : String(rawValue ?? ''),
            };
        }).filter(s => s && s.name);
    }
    const items = pick('items');
    if (Array.isArray(items)) w.items = items.slice(0, 30).map(x => String(typeof x === 'string' ? x : (x && (x.name || x.text)) || '').slice(0, 120)).filter(Boolean);
    const contents = pick('contents');
    if (Array.isArray(contents)) w.contents = contents.slice(0, 30).map(c => c && typeof c === 'object' ? { name: String(c.name || '').slice(0, 80), quantity: Math.max(1, num(c.quantity, 1) || 1), slot: String(c.slot || '').slice(0, 40) } : null).filter(c => c && c.name);
    if (Array.isArray(pick('categories'))) w.categories = pick('categories').slice(0, 12).map(x => String(x).slice(0, 40));
    // 初始值落到运行值上（Marinara: startingValue 是开局值，value 是当前值）
    const isMeter = isMeterType(type);
    if (isMeter) {
        if (w.max == null) w.max = 100;
        if (w.value == null) w.value = w.startingValue != null ? w.startingValue : 0;
        w.value = clamp(w.value, 0, w.max);
        if (w.dangerBelow == null) w.dangerBelow = null;
    }
    if (type === 'counter' && w.count == null) w.count = 0;
    if (type === 'timer') {
        if (w.seconds == null) w.seconds = 0;
    }
    if (customMode) {
        const cfgObj = sanitizeCustomConfig(cfg);
        const extra = {};
        for (const [k, v] of Object.entries(raw)) {
            if (k === 'config' || CUSTOM_RESERVED_KEYS.has(k) || CUSTOM_DROP_KEYS.has(k)) continue;
            const sv = sanitizeCustomValue(v, 0);
            if (sv !== undefined) extra[String(k).slice(0, 60)] = sv;
        }
        const merged = Object.assign({}, extra, cfgObj);
        for (const [k, v] of Object.entries(merged)) {
            if (CUSTOM_DROP_KEYS.has(k) || CUSTOM_RESERVED_KEYS.has(k)) continue;
            if (w[k] === undefined) w[k] = v;
        }
        w.custom = true;
        w.kind = 'custom';
        w.config = cfgObj;
        if (cfgObj.promptLine != null) w.promptLine = String(cfgObj.promptLine).slice(0, 1000);
    }
    // 会话里的控件一律为启用态：enabled=false 只属于预置库/向导的勾选状态，
    // 不能被旧版前端缓存或未勾选预置克隆带进存档，否则会出现「服务端当它没启用、界面却显示它」。
    w.enabled = true;
    return w;
}

function findWidget(state, key) {
    const needle = String(key || '').trim().toLowerCase();
    if (!needle) return null;
    return (state.hud.widgets || []).find(w => String(w.id).toLowerCase() === needle)
        || (state.hud.widgets || []).find(w => String(w.label).toLowerCase() === needle)
        || null;
}

function widgetBrief(w) {
    if (w && w.custom) {
        const brief = w.brief != null ? w.brief : (w.config && w.config.brief);
        if (brief != null) return String(brief);
        if (w.promptLine) return String(w.promptLine);
        return w.value != null ? String(w.value) : '自定义控件';
    }
    const kind = widgetKind(w.type);
    if (kind === 'meter') return `${w.value}/${w.max}${w.dangerBelow != null ? ` (危险线 ${w.dangerBelow})` : ''}`;
    if (kind === 'stat_block') return (w.stats || []).map(s => `${s.name} ${s.value}`).join(' / ') || '（空）';
    if (kind === 'list') return (w.items || []).join(' / ') || '（空）';
    if (kind === 'timer') return `${Math.max(0, Number(w.seconds) || 0)} 秒${w.running ? '（计时中）' : ''}`;
    if (kind === 'counter') return String(w.count ?? 0);
    if (kind === 'inventory_grid') return (w.contents || []).map(c => `${c.name}${c.quantity > 1 ? `×${c.quantity}` : ''}`).join('、') || '（空）';
    if (kind === 'homemap') return '半景家庭户型图';
    if (kind === 'nodemap') return '节点地图（当前区域地点节点与连线）';
    if (kind === 'rules') return '事件规则插件（阈值触发器，后台执行；HUD 只显示触发状态与进度，不接收 [widget] 更新；支持地图动作、改控件、注入事件与绑定角色主动回复）';
    if (kind === 'pairstage') return `双人姿势（${w.actorA || 'A'} × ${w.actorB || 'B'} · ${w.poseLabel || w.pose || '站立'}）`;
    if (kind === 'schedule') return '多角色作息时间轴 / 动静调度台';
    return String(w.value ?? '');
}

function widgetPromptLines(state) {
    const widgets = (state.hud.widgets || []).filter(Boolean);
    if (!widgets.length) return [];
    // 单个控件的提示词行（返回 null = 不发给模型，例如事件规则）
    const lineOf = w => {
        if (!w) return null;
        const kind = widgetKind(w.type);
        if (kind === 'rules') return null; // 事件规则由程序自动执行，不发给模型当可更新控件
        // 作息调度台：整块替换为按当前游戏时间计算出的硬事实 + 可编辑提示词模板
        if (kind === 'schedule') return scheduleEngine.renderPrompt(w, state);
        // NTR 情景插件：只随归属主持人下发，动态块由当前游戏状态 + 控件配置实时拼出（不维护独立账本/视角）
        if (w.type === 'ntr_sim') return ntr.renderPrompt(w, state);
        if (kind === 'pairstage') {
            const line = `- [${w.id}] ${w.icon || '🎎'}${w.label} (pairstage) = 双人姿势舞台（展示中：${w.actorA || 'A'} × ${w.actorB || 'B'} · ${w.poseLabel || w.pose || '站立'}，由玩家在控件里手动切换，不需要更新这个控件）`;
            const customPrompt = String(w.prompt || '').trim();
            return customPrompt ? `${line} | 提示词：${customPrompt}` : line;
        }
        const customPrompt = String(w.prompt || '').trim();
        if (kind === 'nodemap') {
            let desc = `- [${w.id}] ${w.icon || '🗺'}${w.label} (nodemap) = 节点地图（左上角地点节点与连线）`;
            desc += ` | 用 [map_update: new_location="地点名", connected_to="相邻地点", node_emoji="📍", description="一句话"] 补全/连接当前区域的地点`;
            if (customPrompt) desc += ` | 提示词：${customPrompt}`;
            return desc;
        }
        if (kind === 'homemap') {
            const rooms = hudmapConfig.mapRoomNames(w.homeMapConfig || '');
            let desc = `- [${w.id}] ${w.icon || '🏠'}${w.label} (homemap) = 半景家庭户型图${rooms.length ? `（房间：${rooms.join('、')}）` : ''}`;
            desc += ` | 用 [char: who="角色名", location="房间名"] 更新其他角色所在房间；用 [time: location="房间名"] 切换玩家当前所在地点`;
            if (customPrompt) desc += ` | 提示词：${customPrompt}`;
            return desc;
        }
        let desc = `- [${w.id}] ${w.icon || ''}${w.label} (${w.type}) = ${widgetBrief(w)}`;
        if (w.type === 'relationship_meter' && Array.isArray(w.milestones) && w.milestones.length) {
            desc += ` | 里程碑：${w.milestones.map(m => `${m.at}=${m.label}`).join(' / ')}（达到阈值自动显示当前阶段）`;
        }
        if (kind === 'meter' && w.dangerBelow != null) {
            desc += ` | 低于 ${w.dangerBelow} 进入危险（变红告警）`;
        }
        if (kind === 'stat_block' && (w.stats || []).length) {
            desc += ` | 用 [widget: ${w.id}, stat: "名字", value: 新值] 更新某人`;
            const hintNames = Object.keys(w.valueHints || {});
            if (hintNames.length) {
                desc += `；可选值：${hintNames.map(k => `${k}=${w.valueHints[k]}`).join('；')}`;
            }
        }
        if (kind === 'list') desc += ` | 用 [widget: ${w.id}, add: "条目"] / [widget: ${w.id}, remove: "条目"] 增删（最多保留 5 条）`;
        if (kind === 'inventory_grid') desc += ` | 背包（${w.slots || 8} 格${(w.categories || []).length ? `，分类：${w.categories.join('/')}` : ''}）；用 [widget: ${w.id}, add: "物品"] / [widget: ${w.id}, remove: "物品"] 增删`;
        if (kind === 'timer') desc += ` | 用 [widget: ${w.id}, running: true, seconds: 60] 开始/重置倒计时，running: false 暂停；归零后系统会提示你`;
        if (kind === 'counter') desc += ` | 用 [widget: ${w.id}, count: n] 更新`;
        if (kind === 'meter') desc += ` | 用 [widget: ${w.id}, value: n] 更新（0~${w.max}）`;
        if (customPrompt) desc += ` | 提示词：${customPrompt}`;
        if (w.custom && w.promptLine) desc += ` | 控件摘要：${String(w.promptLine).slice(0, 1000)}`;
        return desc;
    };

    // 父子归属：父控件（aggregateChildren !== false）把子控件提示词缩进汇总在自己下面；
    // 关掉汇总的子控件按顶级独立输出。子控件仍保留自己的 [id] 行，模型照常能更新它。
    const byId = new Map();
    for (const w of widgets) if (w && w.id != null && !byId.has(String(w.id))) byId.set(String(w.id), w);
    const childrenMap = new Map();
    const roots = [];
    for (const w of widgets) {
        if (!w || w.id == null) continue;
        const p = widgetTree.widgetParentId(w);
        if (p && p !== String(w.id) && byId.has(p)) {
            if (!childrenMap.has(p)) childrenMap.set(p, []);
            childrenMap.get(p).push(w);
        } else roots.push(w);
    }
    const lines = [];
    const emitted = new Set();
    const emit = (w, depth, ownerRoot) => {
        const id = String(w.id);
        if (emitted.has(id)) return;
        emitted.add(id);
        const own = lineOf(w);
        if (own) {
            if (depth > 0 && ownerRoot) {
                lines.push('  '.repeat(depth) + own + `（归属父控件：[${ownerRoot.id}] ${widgetTree.widgetLabel(ownerRoot)}）`);
            } else {
                lines.push(own);
            }
        }
        const kids = (childrenMap.get(id) || []).filter(c => c && c.enabled !== false);
        if (w.aggregateChildren === false) {
            for (const c of kids) emit(c, 0, null);
        } else {
            const childDepth = own ? depth + 1 : depth;
            const childOwner = own ? (ownerRoot || w) : ownerRoot;
            for (const c of kids) emit(c, childDepth, childOwner);
        }
    };
    for (const r of roots) emit(r, 0, null);
    for (const w of widgets) if (w && w.id != null) emit(w, 0, null);
    return lines;
}

// 找出「上一次还在跑、这次已经停在 0」的 timer 控件（Marinara 原版：前端倒计时归零后写回 stopped 0s，下一轮模型据此演出后果）。
function expiredTimersBetween(before, after) {
    const prev = Array.isArray(before) ? before : [];
    const next = Array.isArray(after) ? after : [];
    const fired = [];
    for (const nw of next) {
        if (!nw || widgetKind(nw.type) !== 'timer') continue;
        const old = prev.find(w => w && w.id === nw.id);
        if (!old) continue;
        if (old.running === true && nw.running !== true && (Number(nw.seconds) || 0) <= 0) {
            fired.push({ id: nw.id, label: nw.label || nw.id, at: new Date().toISOString() });
        }
    }
    return fired;
}

function applyWidgetUpdate(state, p, raw) {
    // p: parseParams 之后的对象；另允许 Marinara 的 `id, value: n` 逗号写法（由 tags.js 的 parseCommaParams 传入 p.__comma）
    const comma = (p && p.__comma) || null;
    const id = String(p.id || (comma && comma.positional[0]) || p._raw || '').trim();
    if (!id) return { ok: false, reason: '缺少控件 id' };
    const widget = findWidget(state, id);
    if (!widget) return { ok: false, reason: `没有这个 HUD 控件：${id}` };
    const changes = [];
    const read = key => {
        if (p[key] !== undefined) return p[key];
        if (comma && comma.params[key] !== undefined) return comma.params[key];
        return undefined;
    };
    const val = read('value');
    const stat = read('stat');
    const count = read('count');
    const add = read('add');
    const remove = read('remove');
    const running = read('running');
    const seconds = read('seconds');
    const delta = read('delta');

    if (stat !== undefined && widgetKind(widget.type) === 'stat_block') {
        const name = String(stat).trim();
        if (!name) return { ok: false, reason: '缺少 stat 名字' };
        let entry = (widget.stats || []).find(s => String(s.name).toLowerCase() === name.toLowerCase());
        if (!entry) {
            entry = { name, value: 0 };
            widget.stats = widget.stats || [];
            widget.stats.push(entry);
        }
        if (val !== undefined) {
            const numeric = Number(val);
            entry.value = Number.isFinite(numeric) ? numeric : String(val).slice(0, 40);
            changes.push(`${name}: ${entry.value}`);
        } else if (delta !== undefined) {
            const prev = Number(entry.value) || 0;
            entry.value = clamp(prev + (Number(delta) || 0), 0, 999);
            changes.push(`${name}: ${prev} → ${entry.value}`);
        }
    }
    if (count !== undefined) {
        const prev = widget.count ?? 0;
        widget.count = clamp(Math.round(Number(count) || 0), 0, 999999);
        changes.push(`${widget.label}: ${prev} → ${widget.count}`);
    }
    if (val !== undefined && widgetKind(widget.type) !== 'stat_block') {
        const isMeter = isMeterType(widget.type);
        const numeric = Number(val);
        if (isMeter && Number.isFinite(numeric)) {
            const max = widget.max || 100;
            const prev = widget.value;
            widget.value = clamp(Math.round(numeric), 0, max);
            changes.push(`${widget.label}: ${prev} → ${widget.value}/${max}`);
        }
    }
    if (add !== undefined) {
        if (widgetKind(widget.type) === 'list') {
            widget.items = Array.isArray(widget.items) ? widget.items : [];
            const item = String(add).slice(0, 120);
            if (item && !widget.items.some(x => String(x).toLowerCase() === item.toLowerCase())) {
                widget.items.push(item);
                // Marinara: 列表最多保留 5 条，旧的挤掉
                while (widget.items.length > 5) widget.items.shift();
                changes.push(`${widget.label} + ${item}`);
            }
        } else if (widgetKind(widget.type) === 'inventory_grid') {
            widget.contents = Array.isArray(widget.contents) ? widget.contents : [];
            const name = String(add).slice(0, 80);
            const existing = widget.contents.find(c => c.name.toLowerCase() === name.toLowerCase());
            if (existing) existing.quantity += 1; else widget.contents.push({ name, quantity: 1, slot: '' });
            changes.push(`${widget.label} + ${name}`);
        }
    }
    if (remove !== undefined) {
        const key = String(remove).toLowerCase();
        if (widgetKind(widget.type) === 'list') {
            const before = (widget.items || []).length;
            widget.items = (widget.items || []).filter(x => String(x).toLowerCase() !== key);
            if (widget.items.length !== before) changes.push(`${widget.label} − ${remove}`);
        } else if (widgetKind(widget.type) === 'inventory_grid') {
            const before = (widget.contents || []).length;
            widget.contents = (widget.contents || []).filter(c => c.name.toLowerCase() !== key);
            if (widget.contents.length !== before) changes.push(`${widget.label} − ${remove}`);
        }
    }
    if (running !== undefined) {
        widget.running = String(running).toLowerCase() === 'true' || running === true;
        changes.push(`${widget.label}: ${widget.running ? '开始计时' : '暂停'}`);
    }
    if (seconds !== undefined && widgetKind(widget.type) === 'timer') {
        widget.seconds = clamp(Math.round(Number(seconds) || 0), 0, 86400);
        changes.push(`${widget.label} 设为 ${widget.seconds} 秒`);
    }
    if (!changes.length) return { ok: true, widget, text: '' };
    return { ok: true, widget, text: `**${widget.label}**：${changes.join('；')}` };
}

module.exports = {
    WIDGET_TYPES,
    normalizeWidget,
    normalizeLegacyWidgetTypes,
    findWidget,
    widgetBrief,
    widgetPromptLines,
    applyWidgetUpdate,
    expiredTimersBetween,
};