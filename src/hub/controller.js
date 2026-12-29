// 言渊台 · 秘语 Hub 控制器（原独立扩展 index.js 迁入言渊台，随言渊台一起加载）
// 负责：初始化秘语 Hub 的数据引擎、酒馆桥接与独立抽屉 UI，并把 AI 回复里的 [秘语｜…] 标签写回档案。
// UI 仍按需求保持独立（浮动按钮 + 侧滑抽屉、跟随酒馆主题变量，不依赖言渊台皮肤/组件）；
// 但它不再作为单独的酒馆扩展存在，数据仍在 localStorage 的 yyhub_v1 中，与旧版数据兼容。
import { createStore } from './store.js';
import { createEngine } from './engine.js';
import { createBridge } from './bridge.js';
import { createHubUI } from './ui.js';

function getLocalStorage() {
    try {
        return typeof window !== 'undefined' ? window.localStorage : null;
    } catch (_) {
        return null;
    }
}

export function createHubController({
    getHostEnabled = () => true,
    showToast = null,
    storage = getLocalStorage(),
    doc = typeof document !== 'undefined' ? document : null,
    win = typeof window !== 'undefined' ? window : null,
    withPluginPrefix = (text) => text,
} = {}) {
    const store = createStore(storage);
    const engine = createEngine({ store });
    let bridge = null;
    let ui = null;
    let booted = false;
    let hostEnabled = !!getHostEnabled();
    let observerTimer = 0;
    let settingsHook = null;
    const handled = new Map(); // chatKey#mesid -> 文本指纹（MESSAGE_RECEIVED 与 CHARACTER_MESSAGE_RENDERED 都会触发，避免同一标签重复应用）

    function isProcessingEnabled() {
        return hostEnabled && engine.getSettings().enabled !== false;
    }

    function notifySettingsChange() {
        if (!settingsHook) return;
        try { settingsHook(); } catch (_) { /* ignore */ }
    }

    function onAiMessage(payload) {
        if (!bridge || !ui) return;
        if (!isProcessingEnabled()) return;
        try {
            const ck = bridge.chatKey();
            const id = Number(payload);
            let msg = Number.isFinite(id) ? bridge.getMessageById(id) : null;
            if (!msg) msg = bridge.lastAiMessage();
            if (!msg || msg.isUser) return;
            const fp = msg.text.length + ':' + msg.text.slice(0, 80) + ':' + msg.text.slice(-80);
            const key = ck + '#' + msg.mesid;
            if (handled.get(key) === fp) return;
            handled.set(key, fp);
            const res = engine.applyTagText(ck, msg.text, msg.char);
            if (res.applied.length) ui.flashApplied(res.applied);
            if (engine.getSettings().hideTags !== false) setTimeout(() => { try { ui.hideTagsNow(); } catch (_) { /* ignore */ } }, 70);
        } catch (err) {
            console.warn('[yanyuantai:hub] onAiMessage', err);
        }
    }

    function bindEvents() {
        bridge.on('MESSAGE_RECEIVED', onAiMessage);
        bridge.on('CHARACTER_MESSAGE_RENDERED', onAiMessage);
        bridge.on('CHAT_CHANGED', () => {
            setTimeout(() => { try { ui.refresh(); ui.hideTagsNow(); } catch (_) { /* ignore */ } }, 120);
        });
        bridge.on('CHAT_LOADED', () => {
            setTimeout(() => { try { ui.refresh(); ui.hideTagsNow(); } catch (_) { /* ignore */ } }, 160);
        });
        bridge.on('APP_READY', () => {
            try { ui.refresh(); } catch (_) { /* ignore */ }
        });
        bridge.on('EXTENSION_SETTINGS_LOADED', () => {
            try { ui.refresh(); } catch (_) { /* ignore */ }
        });
    }

    async function boot() {
        if (booted) return true;
        try {
            bridge = createBridge();
            const ok = await bridge.init();
            if (!ok) throw new Error('找不到酒馆上下文接口（st-context.js），酒馆版本可能太旧');
            ui = createHubUI({ engine, bridge, doc, win, withPluginPrefix });
            ui.setHostEnabled(hostEnabled);
            if (!ui.mount()) throw new Error('界面挂载失败（document.body 还没准备好）');
            ui.setHostEnabled(hostEnabled);
            ui.setSettingsHook(notifySettingsChange);
            ui.startObserver();
            // #chat 有时候比扩展脚本晚出现：轮询几次把 MutationObserver 挂上去
            let tries = 0;
            clearInterval(observerTimer);
            observerTimer = setInterval(() => {
                tries++;
                try { ui.startObserver(); } catch (_) { /* ignore */ }
                const chatEl = doc && doc.getElementById ? doc.getElementById('chat') : null;
                if ((chatEl && tries > 2) || tries > 30) clearInterval(observerTimer);
            }, 500);
            bindEvents();
            if (win) {
                try { win.__yyhub_debug = { engine, bridge, ui, onAiMessage }; } catch (_) { /* ignore */ }
            }
            booted = true;
            console.info('[yanyuantai:hub] 秘语 Hub 已加载');
            return true;
        } catch (err) {
            const msg = err && err.message ? err.message : String(err);
            console.warn('[yanyuantai:hub] 启动失败：' + msg);
            if (typeof showToast === 'function') {
                try { showToast('秘语 Hub 启动失败：' + msg); } catch (_) { /* ignore */ }
            }
            return false;
        }
    }

    function snapshot() {
        return { settings: engine.getSettings() };
    }

    function getSettings() {
        return engine.getSettings();
    }

    function setSetting(key, value) {
        const ok = engine.setSetting(key, value);
        if (!ok) return false;
        if (ui) {
            try { ui.refresh(); } catch (_) { /* ignore */ }
            if (key === 'hideTags' && value) { try { ui.hideTagsNow(); } catch (_) { /* ignore */ } }
        }
        notifySettingsChange();
        return true;
    }

    function setHostEnabled(v) {
        hostEnabled = !!v;
        if (ui) {
            try { ui.setHostEnabled(hostEnabled); } catch (_) { /* ignore */ }
        }
    }

    function open() {
        if (!isProcessingEnabled()) return;
        try { if (ui) ui.open(); } catch (_) { /* ignore */ }
    }

    function refresh() {
        if (!ui) return;
        try { ui.refresh(); } catch (_) { /* ignore */ }
    }

    function hideTagsNow() {
        if (!ui) return;
        try { ui.hideTagsNow(); } catch (_) { /* ignore */ }
    }

    function setSettingsHook(fn) {
        settingsHook = typeof fn === 'function' ? fn : null;
    }

    function destroy() {
        clearInterval(observerTimer);
        try { if (ui) ui.destroy(); } catch (_) { /* ignore */ }
        ui = null;
        bridge = null;
        booted = false;
    }

    return {
        boot, snapshot, getSettings, setSetting, setHostEnabled, open, refresh, hideTagsNow,
        setSettingsHook, destroy,
        isBooted: () => booted,
        _debug: () => ({ booted, hostEnabled, ui, bridge, engine, onAiMessage }),
    };
}