// 向导里的预置 HUD 控件：读取 / 勾选 / 归一化 / 防抖保存（P3 从 createWizard 拆出）
export function createWizardPresets({ wz, getPresetWidgets, savePresetWidgets }) {
    function readPresetWidgets() {
        let raw = [];
        try { raw = typeof getPresetWidgets === 'function' ? getPresetWidgets() : []; } catch (_) { raw = []; }
        if (!Array.isArray(raw)) raw = [];
        return raw.map((w, i) => {
            if (!w || typeof w !== 'object') return null;
            const copy = JSON.parse(JSON.stringify(w));
            copy.id = String(copy.id || `preset_${i + 1}`);
            copy.enabled = false; // 每次打开向导都默认不勾选：这次创建要加入哪些控件只在向导里选
            copy.prompt = String(copy.prompt || '').slice(0, 2000);
            return copy;
        }).filter(Boolean);
    }
    function selectedPresets() {
        return ((wz.state && wz.state.presetWidgets) || []).filter(w => w && w.enabled !== false);
    }
    function normalizePresetWidgets(list) {
        return (Array.isArray(list) ? list : []).map((w, i) => {
            if (!w || typeof w !== 'object') return null;
            const copy = JSON.parse(JSON.stringify(w));
            copy.id = String(copy.id || `preset_${i + 1}`);
            copy.enabled = copy.enabled !== false;
            copy.prompt = String(copy.prompt || '').slice(0, 2000);
            return copy;
        }).filter(Boolean);
    }
    async function persistPresetWidgetsNow() {
        if (wz.presetSaveTimer) { clearTimeout(wz.presetSaveTimer); wz.presetSaveTimer = null; }
        if (!wz.state || typeof savePresetWidgets !== 'function') return;
        try { await savePresetWidgets(normalizePresetWidgets(wz.state.presetWidgets || [])); } catch (_) { /* ignore */ }
    }
    function schedulePresetWidgetsSave() {
        if (wz.presetSaveTimer) clearTimeout(wz.presetSaveTimer);
        wz.presetSaveTimer = setTimeout(() => {
            wz.presetSaveTimer = null;
            if (typeof savePresetWidgets !== 'function' || !wz.state) return;
            Promise.resolve(savePresetWidgets(normalizePresetWidgets(wz.state.presetWidgets || []))).catch(() => { /* ignore */ });
        }, 450);
    }

    return { readPresetWidgets, selectedPresets, normalizePresetWidgets, persistPresetWidgetsNow, schedulePresetWidgetsSave };
}
