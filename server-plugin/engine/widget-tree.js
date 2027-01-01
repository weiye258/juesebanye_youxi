'use strict';

// HUD 控件父子归属（与扩展 src/domains/widget-tree.js 同逻辑，CommonJS 版）：
// parentId 只表示「所属父控件」；业务逻辑用 resolveHostWidget 沿父链找最近的合适祖先。

function widgetParentId(w) {
    return String((w && w.parentId) || '').trim();
}

function widgetLabel(w) {
    return String((w && (w.label || w.id)) || '').trim();
}

function mapWidgets(widgets) {
    const byId = new Map();
    for (const w of (Array.isArray(widgets) ? widgets : [])) {
        if (w && w.id != null) {
            const id = String(w.id);
            if (id && !byId.has(id)) byId.set(id, w);
        }
    }
    return byId;
}

function normalizeWidgetParents(widgets) {
    const list = Array.isArray(widgets) ? widgets : [];
    const byId = mapWidgets(list);
    const parentOf = new Map();
    for (const w of list) {
        if (!w || w.id == null) continue;
        const id = String(w.id);
        let p = widgetParentId(w);
        if (p && (!byId.has(p) || p === id)) p = '';
        if (!p && String(w.type || '').toLowerCase() === 'rules') {
            const mapId = String(w.mapWidgetId != null ? w.mapWidgetId : ((w.config && w.config.mapWidgetId) || '')).trim();
            if (mapId && mapId !== id && byId.has(mapId)) p = mapId;
        }
        parentOf.set(id, p);
    }
    for (const id of parentOf.keys()) {
        const seen = new Set([id]);
        let cur = parentOf.get(id);
        while (cur) {
            if (seen.has(cur)) { parentOf.set(id, ''); break; }
            seen.add(cur);
            if (!parentOf.has(cur)) break;
            cur = parentOf.get(cur);
        }
    }
    return list.map(w => {
        if (!w || w.id == null) return w;
        const id = String(w.id);
        const p = parentOf.get(id) || '';
        const orig = widgetParentId(w);
        if (p === orig) return w;
        const copy = Object.assign({}, w);
        if (p) copy.parentId = p;
        else delete copy.parentId;
        return copy;
    });
}

function childrenOf(widgets, id) {
    const target = String(id == null ? '' : id);
    if (!target) return [];
    return (Array.isArray(widgets) ? widgets : []).filter(w => w && String(w.id) !== target && widgetParentId(w) === target);
}

function parentWidgetOf(widgets, wOrId) {
    const list = Array.isArray(widgets) ? widgets : [];
    const byId = mapWidgets(list);
    const w = (wOrId && typeof wOrId === 'object') ? wOrId : byId.get(String(wOrId == null ? '' : wOrId));
    const p = widgetParentId(w);
    return p ? (byId.get(p) || null) : null;
}

function ancestorsOf(widgets, wOrId) {
    const list = Array.isArray(widgets) ? widgets : [];
    const byId = mapWidgets(list);
    const w = (wOrId && typeof wOrId === 'object') ? wOrId : byId.get(String(wOrId == null ? '' : wOrId));
    const out = [];
    const seen = new Set();
    if (w && w.id != null) seen.add(String(w.id));
    let cur = w ? byId.get(widgetParentId(w)) : null;
    while (cur && cur.id != null && !seen.has(String(cur.id))) {
        out.push(cur);
        seen.add(String(cur.id));
        cur = byId.get(widgetParentId(cur));
    }
    return out;
}

function descendantsOf(widgets, id) {
    const list = Array.isArray(widgets) ? widgets : [];
    const out = [];
    const seen = new Set([String(id == null ? '' : id)]);
    const walk = pid => {
        for (const c of childrenOf(list, pid)) {
            const cid = String(c.id);
            if (seen.has(cid)) continue;
            seen.add(cid);
            out.push(c);
            walk(cid);
        }
    };
    walk(String(id == null ? '' : id));
    return out;
}

function resolveHostWidget(widgets, wOrId, types) {
    const want = new Set((Array.isArray(types) ? types : [types]).map(t => String(t || '').toLowerCase()).filter(Boolean));
    if (!want.size) return null;
    for (const a of ancestorsOf(widgets, wOrId)) {
        if (want.has(String(a.type || '').toLowerCase())) return a;
    }
    return null;
}

function effectiveWidgetOwner(widgets, w) {
    const own = String((w && w.owner) || '').trim();
    if (own) return own;
    for (const a of ancestorsOf(widgets, w)) {
        const o = String((a && a.owner) || '').trim();
        if (o) return o;
    }
    return '';
}

function isWidgetHidden(widgets, wOrId, hiddenSet) {
    const list = Array.isArray(widgets) ? widgets : [];
    const byId = mapWidgets(list);
    const w = (wOrId && typeof wOrId === 'object') ? wOrId : byId.get(String(wOrId == null ? '' : wOrId));
    if (!w) return false;
    const hidden = id => !!(hiddenSet && typeof hiddenSet.has === 'function' && hiddenSet.has(String(id)));
    if (hidden(w.id)) return true;
    for (const a of ancestorsOf(list, w)) {
        if (hidden(a.id) || a.enabled === false) return true;
    }
    return false;
}

function orderWidgetsTree(widgets) {
    const list = (Array.isArray(widgets) ? widgets : []).filter(w => w && w.id != null);
    const byId = mapWidgets(list);
    const childrenMap = new Map();
    const roots = [];
    for (const w of list) {
        const p = widgetParentId(w);
        if (p && p !== String(w.id) && byId.has(p)) {
            if (!childrenMap.has(p)) childrenMap.set(p, []);
            childrenMap.get(p).push(w);
        } else {
            roots.push(w);
        }
    }
    const out = [];
    const seen = new Set();
    const walk = (w, depth, parent) => {
        const id = String(w.id);
        if (seen.has(id)) return;
        seen.add(id);
        out.push({ widget: w, depth, parent: parent || null });
        for (const c of (childrenMap.get(id) || [])) walk(c, depth + 1, w);
    };
    for (const r of roots) walk(r, 0, null);
    for (const w of list) walk(w, 0, null);
    return out;
}

module.exports = {
    widgetParentId, widgetLabel, normalizeWidgetParents,
    childrenOf, parentWidgetOf, ancestorsOf, descendantsOf,
    resolveHostWidget, effectiveWidgetOwner, isWidgetHidden, orderWidgetsTree,
};
