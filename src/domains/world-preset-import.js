// 世界域 · 预置 HUD 控件库导入（sanitizePresetWidgets / normalizeImportedWidget / import*ToPresetLibrary）
import { api } from '../api.js';
import { rt } from '../state/store.js';

export function createWorldPresetImport({ notifyPresetWidgetsChanged, settings, saveSettings }) {

function sanitizePresetWidgets(list) {
    const out = [];
    const ids = new Set();
    for (const raw of (Array.isArray(list) ? list : [])) {
        if (!raw || typeof raw !== 'object') continue;
        let w;
        try { w = JSON.parse(JSON.stringify(raw)); } catch (_) { continue; }
        let id = String(w.id || '').trim().replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64);
        if (!id || ids.has(id)) {
            let base = `${w.type || 'widget'}_${Date.now().toString(36)}${out.length}`;
            id = base;
            let n = 1;
            while (ids.has(id)) { id = `${base}_${n++}`; }
        }
        w.id = id;
        w.enabled = false; // 创建世界时选哪些由创建向导自己决定，预置库不保存“勾选”状态
        w.prompt = String(w.prompt || '').slice(0, 2000);
        out.push(w);
        ids.add(id);
        if (out.length >= 50) break;
    }
    return out;
}

// 已有会话的 HUD 控件 → 预置控件库（首次展示 / 一键导入）：按类型+标题去重，旧版地图控件顺手修正类型。
function normalizeImportedWidget(raw) {
    let w;
    try { w = JSON.parse(JSON.stringify(raw)); } catch (_) { return null; }
    if (!w || typeof w !== 'object') return null;
    const label = String(w.label || '');
    if (w.type === 'homemap' || (!w.type || w.type === 'counter') && /户型图/.test(label)) w.type = 'homemap';
    else if (w.type === 'nodemap' || (!w.type || w.type === 'counter') && /节点地图/.test(label)) w.type = 'nodemap';
    w.id = String(w.id || '').trim().replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64);
    w.label = String(w.label || w.id || '未命名控件').slice(0, 80);
    w.prompt = String(w.prompt || '').slice(0, 2000);
    w.enabled = false;
    return w;
}
function importWidgetsToPresetLibrary(widgets) {
    const cur = sanitizePresetWidgets(settings.presetWidgets);
    const keys = new Set();
    const ids = new Set();
    for (const w of cur) {
        keys.add(`${String(w.type || '')}|${String(w.label || w.id || '').trim()}`);
        ids.add(String(w.id));
    }
    const added = [];
    for (const raw of (Array.isArray(widgets) ? widgets : [])) {
        const w = normalizeImportedWidget(raw);
        if (!w) continue;
        const key = `${String(w.type || '')}|${String(w.label || w.id || '').trim()}`;
        if (keys.has(key)) continue;
        if (!w.id || ids.has(w.id)) {
            let base = `${w.type || 'widget'}_${Date.now().toString(36)}${added.length}`;
            let id = base;
            let n = 1;
            while (ids.has(id)) id = `${base}_${n++}`;
            w.id = id;
        }
        keys.add(key);
        ids.add(String(w.id));
        added.push(w);
    }
    if (added.length) {
        settings.presetWidgets = sanitizePresetWidgets(cur.concat(added));
        saveSettings();
        notifyPresetWidgetsChanged();
    }
    return added.length;
}
// 把单个控件（例如事件规则）从当前会话导入或更新到预置库；按 id 或 类型+标题 匹配已有预置项并保留原 id。
function upsertWidgetToPresetLibrary(raw) {
    const w = normalizeImportedWidget(raw);
    if (!w) return { changed: false, reason: 'invalid' };
    const list = sanitizePresetWidgets(settings.presetWidgets);
    const idx = list.findIndex(x => String(x.id) === String(w.id) || (String(x.type || '') === String(w.type || '') && String(x.label || x.id || '').trim() === String(w.label || w.id || '').trim()));
    if (idx >= 0) {
        const keepId = list[idx].id;
        list[idx] = Object.assign({}, w, { id: keepId, enabled: false });
        settings.presetWidgets = sanitizePresetWidgets(list);
        saveSettings();
        notifyPresetWidgetsChanged();
        if (rt.ui) { try { rt.ui.render(rt.state, rt.recentEvents); } catch (_) { /* ignore */ } }
        return { changed: true, updated: true, id: keepId, label: w.label || keepId };
    }
    const ids = new Set(list.map(x => String(x.id || '')));
    if (!w.id || ids.has(w.id)) {
        let base = w.id || `${w.type || 'widget'}_${Date.now().toString(36)}`;
        let id = base, n = 2;
        while (ids.has(id)) id = `${base}_${n++}`;
        w.id = id;
    }
    list.push(w);
    settings.presetWidgets = sanitizePresetWidgets(list);
    saveSettings();
    notifyPresetWidgetsChanged();
    if (rt.ui) { try { rt.ui.render(rt.state, rt.recentEvents); } catch (_) { /* ignore */ } }
    return { changed: true, updated: false, id: w.id, label: w.label || w.id };
}
function importAllChatWidgetsToPresetLibrary() {
    const chatWidgets = (rt.state && rt.state.hud && rt.state.hud.widgets) || [];
    if (!chatWidgets.length) return { added: 0, updated: 0 };
    const cur = sanitizePresetWidgets(settings.presetWidgets);
    const keys = new Set(cur.map(w => `${String(w.type || '')}|${String(w.label || w.id || '').trim()}`));
    const ids = new Set(cur.map(w => String(w.id || '')));
    let added = 0, updated = 0;
    for (const raw of chatWidgets) {
        const w = normalizeImportedWidget(raw);
        if (!w) continue;
        const key = `${String(w.type || '')}|${String(w.label || w.id || '').trim()}`;
        if (keys.has(key) || ids.has(String(w.id))) continue;
        const res = upsertWidgetToPresetLibrary(raw);
        if (res && res.changed) { added += 1; keys.add(key); ids.add(String(res.id || w.id)); }
    }
    return { added, updated };
}
async function importExistingWidgetsFromServer() {
    try {
        if (Array.isArray(settings.presetWidgets) && settings.presetWidgets.length) return 0;
        const res = await api.existingWidgets();
        if (!res || !res.ok || !Array.isArray(res.widgets) || !res.widgets.length) return 0;
        return importWidgetsToPresetLibrary(res.widgets);
    } catch (_) { return 0; } // 旧版服务端插件还没重启时接口不存在：忽略，等进入聊天后用当前会话控件导入
}

    return {
        sanitizePresetWidgets, normalizeImportedWidget, importWidgetsToPresetLibrary, upsertWidgetToPresetLibrary,
        importAllChatWidgetsToPresetLibrary, importExistingWidgetsFromServer,
    };
}
