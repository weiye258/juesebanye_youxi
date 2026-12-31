// 功能型控件（秘语 Hub / NTR 模拟）的存在性判断：控件在 state.hud.widgets 里且未被隐藏时，对应引擎才工作。
import { rt } from '../state/store.js';
import { getFeatureController } from '../core/features.js';
import { isWidgetHidden } from '../domains/widget-tree.js';

/** 功能 id → 控件类型 */
export const FEATURE_WIDGET_TYPES = { hub: 'hub', 'ntr-sim': 'ntr_sim' };
/** 控件类型 → 功能 id */
export const WIDGET_TYPE_FEATURES = { hub: 'hub', ntr_sim: 'ntr-sim' };

function hiddenWidgetIds(chatId) {
    const out = new Set();
    try {
        if (typeof localStorage === 'undefined') return out;
        const raw = JSON.parse(localStorage.getItem(`mari.hiddenWidgets.${chatId || 'global'}`) || '[]');
        if (Array.isArray(raw)) raw.forEach(id => out.add(String(id)));
    } catch (_) { /* ignore */ }
    return out;
}

/** 当前状态里是否存在某种控件类型，且没有被取消勾选隐藏 */
export function isFeatureWidgetActive(featureId, state = (rt && rt.state)) {
    const type = FEATURE_WIDGET_TYPES[String(featureId || '')];
    if (!type || !state || !state.hud || !Array.isArray(state.hud.widgets)) return false;
    const hidden = hiddenWidgetIds(state.chatId || 'global');
    return state.hud.widgets.some(w => w && w.type === type && !isWidgetHidden(state.hud.widgets, w, hidden));
}

/** 按当前状态 + 总开关，把各功能 controller 的 hostEnabled 同步为“控件存在且未隐藏” */
export function syncFeatureWidgets(masterEnabled = true, state = (rt && rt.state)) {
    for (const id of Object.keys(FEATURE_WIDGET_TYPES)) {
        const controller = getFeatureController(id);
        if (!controller || typeof controller.setHostEnabled !== 'function') continue;
        try {
            controller.setHostEnabled(!!masterEnabled && isFeatureWidgetActive(id, state));
        } catch (err) {
            console.warn('[yanyuantai] feature widget sync failed:', id, err && err.message ? err.message : err);
        }
    }
}