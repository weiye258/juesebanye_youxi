// HUD 控件父子归属（纯函数，前后端同逻辑）：
// parentId 只表示「所属父控件」，子控件仍独立渲染、独立保存自己的位置和尺寸。
// 业务逻辑（例如事件规则读地图配置）通过 resolveHostWidget 沿父链找最近的合适祖先，不写死父子类型。

export function widgetParentId(w) {
    return String((w && w.parentId) || '').trim();
}

export function widgetLabel(w) {
    return String((w && (w.label || w.id)) || '').trim();
}

/** 旧版保存把 rules / homemap 等新类型退化成 counter 时，按标题纠正回来 */
export function inferLegacyWidgetType(w) {
    const rawType = String((w && w.type) || '').toLowerCase();
    if (rawType && rawType !== 'counter') return rawType;
    const label = String((w && (w.label || w.name)) || '').trim();
    if (!label) return rawType;
    if (/家庭户型图/i.test(label)) return 'homemap';
    if (/事件规则/.test(label)) return 'rules';
    if (/多角色作息/.test(label) || /动静调度台/.test(label)) return 'schedule';
    if (/节点地图/.test(label)) return 'nodemap';
    return rawType;
}

/** 修复旧版存档被退化成 counter 的 HUD 控件类型；重复的旧空壳事件规则只保留一条 */
export function normalizeLegacyWidgetTypes(widgets) {
    const list = Array.isArray(widgets) ? widgets : [];
    const out = [];
    const seenLegacy = new Set();
    let changed = false;
    for (const raw of list) {
        if (!raw || typeof raw !== 'object') { out.push(raw); continue; }
        const rawType = String(raw.type || '').toLowerCase();
        const inferred = inferLegacyWidgetType(raw);
        if (!inferred || inferred === rawType || (rawType && rawType !== 'counter')) { out.push(raw); continue; }
        const cfg = (raw.config && typeof raw.config === 'object') ? raw.config : {};
        const label = widgetLabel(raw);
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

/** 规范化 parentId：父不存在 / 自指 / 成环一律置空；事件规则没填父控件但显式绑了地图时自动补归属，便于列表显示层级 */
export function normalizeWidgetParents(widgets) {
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
    // 断开循环引用：沿父链走，遇到自己则把当前节点的 parentId 清空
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

export function childrenOf(widgets, id) {
    const target = String(id == null ? '' : id);
    if (!target) return [];
    return (Array.isArray(widgets) ? widgets : []).filter(w => w && String(w.id) !== target && widgetParentId(w) === target);
}

/** 直接父控件（父不存在返回 null） */
export function parentWidgetOf(widgets, wOrId) {
    const list = Array.isArray(widgets) ? widgets : [];
    const byId = mapWidgets(list);
    const w = (wOrId && typeof wOrId === 'object') ? wOrId : byId.get(String(wOrId == null ? '' : wOrId));
    const p = widgetParentId(w);
    return p ? (byId.get(p) || null) : null;
}

/** 从直接父控件向上的祖先列表（防环） */
export function ancestorsOf(widgets, wOrId) {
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

export function descendantsOf(widgets, id) {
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

/** 沿父链向上找最近一个类型匹配的父控件（例如事件规则找最近的家庭户型图） */
export function resolveHostWidget(widgets, wOrId, types) {
    const want = new Set((Array.isArray(types) ? types : [types]).map(t => String(t || '').toLowerCase()).filter(Boolean));
    if (!want.size) return null;
    for (const a of ancestorsOf(widgets, wOrId)) {
        if (want.has(String(a.type || '').toLowerCase())) return a;
    }
    return null;
}

/** 子控件的实际归属主持人：自己没填就读最近父控件的 owner（留空仍表示主主持） */
export function effectiveWidgetOwner(widgets, w) {
    const own = String((w && w.owner) || '').trim();
    if (own) return own;
    for (const a of ancestorsOf(widgets, w)) {
        const o = String((a && a.owner) || '').trim();
        if (o) return o;
    }
    return '';
}

/** 控件自身是否处于「未启用」状态：数据里 enabled=false，或插件自己的开关被关掉 */
export function isWidgetDisabled(w) {
    if (!w) return true;
    if (w.enabled === false) return true;
    // 秘语 Hub 有自己的「启用秘语 Hub」开关（localStorage yyhub_v1.settings.enabled）
    if (w.type === 'hub') {
        try {
            const ls = (typeof localStorage !== 'undefined') ? localStorage : null;
            const raw = ls && ls.getItem('yyhub_v1');
            if (raw) {
                const data = JSON.parse(raw);
                if (data && data.settings && data.settings.enabled === false) return true;
            }
        } catch (_) { /* 读不到就按启用处理 */ }
    }
    return false;
}

/** 父控件被隐藏 / 禁用时，子控件一起隐藏；子控件自己的隐藏状态不变；控件自身未启用 / 插件被关闭时也不显示 */
export function isWidgetHidden(widgets, wOrId, hiddenSet) {
    const list = Array.isArray(widgets) ? widgets : [];
    const byId = mapWidgets(list);
    const w = (wOrId && typeof wOrId === 'object') ? wOrId : byId.get(String(wOrId == null ? '' : wOrId));
    if (!w) return false;
    const hidden = id => !!(hiddenSet && typeof hiddenSet.has === 'function' && hiddenSet.has(String(id)));
    if (hidden(w.id)) return true;
    if (isWidgetDisabled(w)) return true;
    for (const a of ancestorsOf(list, w)) {
        if (hidden(a.id) || isWidgetDisabled(a)) return true;
    }
    return false;
}

/** 按原数组顺序做树形先序展开：父后面紧跟它的子控件（同级保持原顺序） */
export function orderWidgetsTree(widgets) {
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
    // 防御：把因数据异常没遍历到的也补在末尾
    for (const w of list) walk(w, 0, null);
    return out;
}
