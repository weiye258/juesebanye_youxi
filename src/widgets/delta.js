// 数值变化反馈（纯函数 + 模块内存状态，不落盘、不碰后端语义）：
//   回合前后对比控件主数值 / stat_block 子项 / 角色好感欲望 / 队伍骰池，
//   产出两类产物：
//     ① 短暂的差值气泡（deltaFor(key)：TTL 内有效，渲染层在数值旁边冒 +5 / -3）；
//     ② 近期变化列表（recentDeltas()：面板状态页「近期变化」区展示最近 N 条）。
// 约定：首次见到某个值只记不算（刷新 / 切换聊天不会凭空冒气泡）；切换 chatId 清空全部状态。

const FX_TTL_MS = 2600;
const MAX_RECENT = 10;
/** 不参与数值比较的控件类型（没有单一可比较的数值，或变化不代表「数值增减」） */
const SKIP_TYPES = new Set(['list', 'rules', 'inventory_grid', 'homemap', 'nodemap', 'pairstage', 'schedule']);

function num(v) {
    if (v === null || v === undefined || v === '' || typeof v === 'boolean') return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
}

/** 从状态里收集一份「键 → 数值」表（键和渲染层拼 deltaFor 用的一致） */
export function collectDeltaValues(state) {
    const out = new Map();
    if (!state || typeof state !== 'object') return out;
    const widgets = (state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
    for (const w of widgets) {
        if (!w || w.id == null) continue;
        const id = String(w.id);
        const type = String(w.type || '').toLowerCase();
        const label = String(w.label || id);
        if (type === 'stat_block') {
            for (const s of (Array.isArray(w.stats) ? w.stats : [])) {
                const v = num(s && s.value);
                if (v == null) continue;
                const name = String((s && s.name) || '');
                out.set(`stat:${id}:${name}`, { value: v, label: `${label} · ${name}`, short: name, widgetId: id });
            }
            continue;
        }
        if (SKIP_TYPES.has(type)) continue;
        let v = null;
        if (type === 'counter') v = num(w.count);
        else if (type === 'timer') v = num(w.seconds);
        else v = num(w.value);
        if (v == null) continue;
        out.set(`widget:${id}`, { value: v, label, short: '', widgetId: id });
    }
    for (const c of ((state.hud && Array.isArray(state.hud.chars)) ? state.hud.chars : [])) {
        if (!c || !c.name) continue;
        const name = String(c.name);
        const aff = num(c.affection);
        const des = num(c.desire);
        if (aff != null) out.set(`char:${name}:affection`, { value: aff, label: `${name} · 好感`, short: '好感', charName: name });
        if (des != null) out.set(`char:${name}:desire`, { value: des, label: `${name} · 欲望`, short: '欲望', charName: name });
    }
    if (state.diceEnabled) {
        for (const p of (Array.isArray(state.party) ? state.party : [])) {
            if (!p || !p.name) continue;
            const name = String(p.name);
            const pools = (p.sheet && p.sheet.pools && typeof p.sheet.pools === 'object') ? p.sheet.pools : {};
            for (const [k, v] of Object.entries(pools)) {
                const n = num(v && typeof v === 'object' ? v.value : v);
                if (n != null) out.set(`pool:${name}:${k}`, { value: n, label: `${name} · ${k}`, short: '', charName: name });
            }
        }
    }
    return out;
}

/** 比较前后两份数值表 → 变化列表（按变化幅度从大到小；新出现的键不算变化） */
export function diffDeltaValues(prev, next) {
    const diffs = [];
    if (!prev || !next) return diffs;
    for (const [key, cur] of next) {
        const old = prev.get(key);
        if (!old) continue;
        const delta = Math.round((cur.value - old.value) * 10) / 10;
        if (!delta) continue;
        diffs.push({
            key, delta, from: old.value, to: cur.value,
            label: cur.label || key, short: cur.short || '',
            charName: cur.charName || '', widgetId: cur.widgetId || '',
        });
    }
    return diffs.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
}

// ─── 模块内存状态 ─────────────────────────────────────────────────────────────
let prevValues = null;
let lastChatKey = null;
let fx = new Map();       // key → { delta, until }
let recent = [];          // [{ key, delta, label, short, charName, widgetId, from, to, at }]

export function resetDeltaTracker() {
    prevValues = null;
    lastChatKey = null;
    fx = new Map();
    recent = [];
}

/**
 * 在渲染前调用：对比上次快照 → 产生气泡与近期变化记录；返回本次变化列表。
 * 第一次见到的 state / 切换聊天后的第一帧只记基线不产生变化。
 */
export function trackDeltas(state, now = Date.now()) {
    if (!state || typeof state !== 'object') { prevValues = null; lastChatKey = null; return []; }
    const chatKey = String(state.chatId || '');
    if (chatKey !== lastChatKey) {
        prevValues = null;
        lastChatKey = chatKey;
        fx = new Map();
        recent = [];
    }
    const cur = collectDeltaValues(state);
    const diffs = prevValues ? diffDeltaValues(prevValues, cur) : [];
    prevValues = cur;
    if (!diffs.length) return [];
    for (const d of diffs) {
        fx.set(d.key, { delta: d.delta, until: now + FX_TTL_MS });
        recent.unshift(Object.assign({}, d, { at: now }));
    }
    recent = recent.slice(0, MAX_RECENT);
    return diffs;
}

/** 取某键当前应显示的差值气泡（TTL 过期自动清掉 → null） */
export function deltaFor(key, now = Date.now()) {
    const k = String(key);
    const it = fx.get(k);
    if (!it) return null;
    if (it.until <= now) { fx.delete(k); return null; }
    return it.delta;
}

/** 近期变化（最新在前） */
export function recentDeltas() {
    return recent.slice();
}

export function fmtDelta(n) {
    const v = Number(n);
    if (!Number.isFinite(v) || !v) return '';
    return (v > 0 ? '+' : '') + (Math.round(v * 10) / 10);
}
