'use strict';

// HUD 控件（对齐 Marinara Engine 的自定义 HUD Widget 体系）：
// progress_bar / gauge / relationship_meter / counter / stat_block / list / timer
// 数据由世界生成写入、由 AI 回复里的 [widget: ...] 指令更新、玩家也可以在面板里手改。

const WIDGET_TYPES = new Set(['progress_bar', 'gauge', 'relationship_meter', 'counter', 'stat_block', 'list', 'timer', 'inventory_grid']);

function num(v, fallback = null) {
    if (v == null || v === '') return fallback;
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
}

function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }

function normalizeWidget(raw, idx = 0) {
    if (!raw || typeof raw !== 'object') return null;
    const cfg = (raw.config && typeof raw.config === 'object') ? raw.config : {};
    const pick = key => (raw[key] !== undefined ? raw[key] : cfg[key]);
    const label = String(raw.label || raw.name || raw.id || `控件${idx + 1}`).slice(0, 80);
    const id = String(raw.id || label).trim().replace(/[^\w\u4e00-\u9fa5-]+/g, '_').slice(0, 60) || `widget_${idx + 1}`;
    let type = String(raw.type || '').toLowerCase();
    if (!WIDGET_TYPES.has(type)) {
        if (cfg.items || raw.items) type = 'list';
        else if (cfg.stats || raw.stats) type = 'stat_block';
        else if (cfg.seconds != null || raw.seconds != null) type = 'timer';
        else if (cfg.count != null || raw.count != null) type = 'counter';
        else if (cfg.max != null || raw.max != null) type = 'progress_bar';
        else type = 'counter';
    }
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
    };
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
    const isMeter = type === 'progress_bar' || type === 'gauge' || type === 'relationship_meter';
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
    const isMeter = w.type === 'progress_bar' || w.type === 'gauge' || w.type === 'relationship_meter';
    if (isMeter) return `${w.value}/${w.max}${w.dangerBelow != null ? ` (危险线 ${w.dangerBelow})` : ''}`;
    if (w.type === 'stat_block') return (w.stats || []).map(s => `${s.name} ${s.value}`).join(' / ') || '（空）';
    if (w.type === 'list') return (w.items || []).join(' / ') || '（空）';
    if (w.type === 'timer') return `${Math.max(0, Number(w.seconds) || 0)} 秒${w.running ? '（计时中）' : ''}`;
    if (w.type === 'counter') return String(w.count ?? 0);
    if (w.type === 'inventory_grid') return (w.contents || []).map(c => `${c.name}${c.quantity > 1 ? `×${c.quantity}` : ''}`).join('、') || '（空）';
    return String(w.value ?? '');
}

function widgetPromptLines(state) {
    const widgets = (state.hud.widgets || []);
    if (!widgets.length) return [];
    const lines = widgets.map(w => {
        let desc = `- [${w.id}] ${w.icon || ''}${w.label} (${w.type}) = ${widgetBrief(w)}`;
        if (w.type === 'relationship_meter' && Array.isArray(w.milestones) && w.milestones.length) {
            desc += ` | 里程碑：${w.milestones.map(m => `${m.at}=${m.label}`).join(' / ')}（达到阈值自动显示当前阶段）`;
        }
        if ((w.type === 'progress_bar' || w.type === 'gauge' || w.type === 'relationship_meter') && w.dangerBelow != null) {
            desc += ` | 低于 ${w.dangerBelow} 进入危险（变红告警）`;
        }
        if (w.type === 'stat_block' && (w.stats || []).length) {
            desc += ` | 用 [widget: ${w.id}, stat: "名字", value: 新值] 更新某人`;
            const hintNames = Object.keys(w.valueHints || {});
            if (hintNames.length) {
                desc += `；可选值：${hintNames.map(k => `${k}=${w.valueHints[k]}`).join('；')}`;
            }
        }
        if (w.type === 'list') desc += ` | 用 [widget: ${w.id}, add: "条目"] / [widget: ${w.id}, remove: "条目"] 增删（最多保留 5 条）`;
        if (w.type === 'inventory_grid') desc += ` | 背包（${w.slots || 8} 格${(w.categories || []).length ? `，分类：${w.categories.join('/')}` : ''}）；用 [widget: ${w.id}, add: "物品"] / [widget: ${w.id}, remove: "物品"] 增删`;
        if (w.type === 'timer') desc += ` | 用 [widget: ${w.id}, running: true, seconds: 60] 开始/重置倒计时，running: false 暂停；归零后系统会提示你`;
        if (w.type === 'counter') desc += ` | 用 [widget: ${w.id}, count: n] 更新`;
        if (w.type === 'progress_bar' || w.type === 'gauge' || w.type === 'relationship_meter') desc += ` | 用 [widget: ${w.id}, value: n] 更新（0~${w.max}）`;
        return desc;
    });
    return lines;
}

// 找出「上一次还在跑、这次已经停在 0」的 timer 控件（Marinara 原版：前端倒计时归零后写回 stopped 0s，下一轮模型据此演出后果）。
function expiredTimersBetween(before, after) {
    const prev = Array.isArray(before) ? before : [];
    const next = Array.isArray(after) ? after : [];
    const fired = [];
    for (const nw of next) {
        if (!nw || nw.type !== 'timer') continue;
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

    if (stat !== undefined && widget.type === 'stat_block') {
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
    if (val !== undefined && widget.type !== 'stat_block') {
        const isMeter = widget.type === 'progress_bar' || widget.type === 'gauge' || widget.type === 'relationship_meter';
        const numeric = Number(val);
        if (isMeter && Number.isFinite(numeric)) {
            const max = widget.max || 100;
            const prev = widget.value;
            widget.value = clamp(Math.round(numeric), 0, max);
            changes.push(`${widget.label}: ${prev} → ${widget.value}/${max}`);
        }
    }
    if (add !== undefined) {
        if (widget.type === 'list') {
            widget.items = Array.isArray(widget.items) ? widget.items : [];
            const item = String(add).slice(0, 120);
            if (item && !widget.items.some(x => String(x).toLowerCase() === item.toLowerCase())) {
                widget.items.push(item);
                // Marinara: 列表最多保留 5 条，旧的挤掉
                while (widget.items.length > 5) widget.items.shift();
                changes.push(`${widget.label} + ${item}`);
            }
        } else if (widget.type === 'inventory_grid') {
            widget.contents = Array.isArray(widget.contents) ? widget.contents : [];
            const name = String(add).slice(0, 80);
            const existing = widget.contents.find(c => c.name.toLowerCase() === name.toLowerCase());
            if (existing) existing.quantity += 1; else widget.contents.push({ name, quantity: 1, slot: '' });
            changes.push(`${widget.label} + ${name}`);
        }
    }
    if (remove !== undefined) {
        const key = String(remove).toLowerCase();
        if (widget.type === 'list') {
            const before = (widget.items || []).length;
            widget.items = (widget.items || []).filter(x => String(x).toLowerCase() !== key);
            if (widget.items.length !== before) changes.push(`${widget.label} − ${remove}`);
        } else if (widget.type === 'inventory_grid') {
            const before = (widget.contents || []).length;
            widget.contents = (widget.contents || []).filter(c => c.name.toLowerCase() !== key);
            if (widget.contents.length !== before) changes.push(`${widget.label} − ${remove}`);
        }
    }
    if (running !== undefined) {
        widget.running = String(running).toLowerCase() === 'true' || running === true;
        changes.push(`${widget.label}: ${widget.running ? '开始计时' : '暂停'}`);
    }
    if (seconds !== undefined && widget.type === 'timer') {
        widget.seconds = clamp(Math.round(Number(seconds) || 0), 0, 86400);
        changes.push(`${widget.label} 设为 ${widget.seconds} 秒`);
    }
    if (!changes.length) return { ok: true, widget, text: '' };
    return { ok: true, widget, text: `**${widget.label}**：${changes.join('；')}` };
}

module.exports = {
    WIDGET_TYPES,
    normalizeWidget,
    findWidget,
    widgetBrief,
    widgetPromptLines,
    applyWidgetUpdate,
    expiredTimersBetween,
};