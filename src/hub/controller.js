// 言渊台 · 秘语 Hub 控制器（原独立扩展 index.js 迁入言渊台，随言渊台一起加载）
// 负责：初始化秘语 Hub 的数据引擎、酒馆桥接与独立抽屉 UI，并把 AI 回复里的 [秘语｜…] 标签写回档案。
// UI 仍按需求保持独立（浮动按钮 + 侧滑抽屉、跟随酒馆主题变量，不依赖言渊台皮肤/组件）；
// 但它不再作为单独的酒馆扩展存在，数据仍在 localStorage 的 yyhub_v1 中，与旧版数据兼容。
import { createStore, STORE_KEY } from './store.js';
import { createEngine } from './engine.js';
import { createBridge } from './bridge.js';
import { createHubUI } from './ui.js';
import { parseSecretTags } from './tag.js';
import { registerFeatureHook } from '../core/features.js';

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
    getState = null,
    createUiFn = createHubUI,
    createBridgeFn = createBridge,
} = {}) {
    const store = createStore(storage);
    const engine = createEngine({ store });
    let bridge = null;
    let ui = null;
    let unregisterPromptHook = null;
    let booted = false;
    let hostEnabled = getHostEnabled() !== false;
    let observerTimer = 0;
    let syncTimer = 0;
    let scanTimer = 0;
    let scanFollowTimer = 0;
    let storageBound = false;
    let settingsHook = null;
    const baselinedChats = new Set(); // 本会话已建立历史基线的桶：防止一更新/刷新就把历史旧增量重算一遍

    function isProcessingEnabled() {
        try {
            const fresh = getHostEnabled();
            if (fresh !== null && fresh !== undefined) hostEnabled = !!fresh;
        } catch (_) { /* 查询失败时沿用上次已知状态 */ }
        return hostEnabled && engine.getSettings().enabled !== false;
    }

    // 当前主持人阵营与「秘语 Hub」控件归属是否匹配：
    // 归属主主持（默认）的控件不能把档案协议发给配角主持，反之亦然；主持人不算可建档案的角色。
    function getHostInfo() {
        let st = null;
        try { st = typeof getState === 'function' ? getState() : null; } catch (_) { st = null; }
        if (!st || st.mode !== 'game') return { active: false, names: [], main: '', support: '', next: '', isSupport: false, ownerIsSupport: false, canInject: true };
        const widgets = (st.hud && Array.isArray(st.hud.widgets)) ? st.hud.widgets : [];
        const hw = widgets.find(w => w && w.type === 'host_director' && w.enabled !== false);
        const cfg = (hw && hw.config && typeof hw.config === 'object') ? hw.config : {};
        if (!hw || cfg.hostControl === false) return { active: false, names: [], main: '', support: '', next: '', isSupport: false, ownerIsSupport: false, canInject: true };
        const main = String(cfg.mainHostName || '主主持').trim() || '主主持';
        const support = String(cfg.supportHostName || '配角主持').trim() || '配角主持';
        const next = String((st.active && st.active.nextSpeaker) || '').trim();
        const scope = String(cfg.supportScope || '').split(/[,，、\s]+/).map(s => s.trim()).filter(Boolean);
        const camps = (cfg.charCamps && typeof cfg.charCamps === 'object') ? cfg.charCamps : {};
        const isSupport = !!next && (next === support || scope.includes(next) || camps[next] === 'support' || camps[next] === '配角阵营');
        const hubW = widgets.find(w => w && w.type === 'hub');
        const owner = String((hubW && hubW.owner) || '').trim();
        const ownerIsSupport = owner === support || owner === '配角主持' || owner === '副主持' || owner.startsWith('配角')
            || camps[owner] === 'support' || camps[owner] === '配角阵营';
        return { active: true, names: [main, support], main, support, next, isSupport, ownerIsSupport, canInject: isSupport === ownerIsSupport };
    }

    function isHostLabel(name) {
        const s = String(name || '').trim();
        if (!s) return true;
        if (/^(主主持|配角主持|副主持|主持人)$/.test(s)) return true;
        if (/system|系统|narrator|旁白/i.test(s)) return true;
        const info = getHostInfo();
        return Array.isArray(info.names) && info.names.includes(s);
    }

    function notifySettingsChange() {
        if (!settingsHook) return;
        try { settingsHook(); } catch (_) { /* ignore */ }
    }

    function tagFingerprint(raw) {
        return String(raw || '').replace(/\s+/g, '');
    }

    function fallbackCharFor(m, ck) {
        const name = String((m && m.name) || '').trim();
        if (name && !isHostLabel(name)) {
            const ctx = bridge && bridge.getContext ? bridge.getContext() : null;
            const userName = ctx && ctx.name1 ? String(ctx.name1).trim() : '';
            if (!userName || name !== userName) return name;
        }
        const info = getHostInfo();
        if (info && info.next && !isHostLabel(info.next)) return info.next;
        try { return engine.snapshot(ck).activeChar || ''; } catch (_) { return ''; }
    }

    /**
     * 消费一条已落库消息里的秘语标签：收据写进 m.extra.yyhubSeen 并随酒馆存档持久化。
     * 同一条消息无论被 MESSAGE_RECEIVED / RENDERED / 延迟复查触发多少次，都只会加一次；
     * 言渊台拆成多条角色消息时，每个标签只落在最终所属的那条消息里，各记各的收据，也不会重复。
     */
    function consumeMessageTags(m, ck, { baselineOnly = false } = {}) {
        const text = String((m && m.mes) || '');
        if (!text || text.indexOf('秘语') < 0) return { touched: false, applied: [] };
        const tags = parseSecretTags(text);
        if (!tags.length) return { touched: false, applied: [] };
        if (!m.extra || typeof m.extra !== 'object') m.extra = {};
        const seen = Array.isArray(m.extra.yyhubSeen) ? m.extra.yyhubSeen.slice(-120) : [];
        const seenSet = new Set(seen);
        let touched = false;
        const applied = [];
        const counts = new Map();
        for (const t of tags) {
            const fp = tagFingerprint(t.raw);
            if (!fp) continue;
            const nth = counts.get(fp) || 0;
            counts.set(fp, nth + 1);
            const key = fp + '#' + nth;
            if (seenSet.has(key)) continue;
            seenSet.add(key);
            seen.push(key);
            touched = true;
            if (baselineOnly) continue;
            const fb = fallbackCharFor(m, ck);
            try {
                const r = engine.applyTagText(ck, t.raw, fb);
                if (r.applied && r.applied.length) applied.push(...r.applied);
            } catch (err) {
                console.warn('[yanyuantai:hub] apply tag failed', err);
            }
        }
        if (seen.length > 120) seen.splice(0, seen.length - 120);
        if (touched) m.extra.yyhubSeen = seen;
        return { touched, applied };
    }

    /** 迁移旧 key 桶到统一 chatKey 桶（只合并一次，旧桶随即删除，不会重复累加）。 */
    function migrateLegacyChats(ck) {
        if (!bridge || typeof bridge.legacyChatKeys !== 'function') return;
        for (const oldKey of bridge.legacyChatKeys()) {
            try { engine.mergeChatBucket(oldKey, ck); } catch (_) { /* ignore */ }
        }
    }

    /** 扫描当前聊天的落库消息，把未消费标签写回档案（幂等）。 */
    function reconcileChat() {
        if (!bridge || !ui || !isProcessingEnabled()) return;
        try {
            const ck = bridge.chatKey();
            migrateLegacyChats(ck);
            const list = typeof bridge.rawChat === 'function' ? bridge.rawChat() : [];
            const now = Date.now();
            const firstTime = !baselinedChats.has(ck);
            let lastAiIdx = -1;
            for (let i = list.length - 1; i >= 0; i--) {
                if (list[i] && !list[i].is_user && !list[i].is_system) { lastAiIdx = i; break; }
            }
            let dirty = false;
            const allApplied = [];
            for (let i = 0; i < list.length; i++) {
                const m = list[i];
                if (!m || m.is_user || m.is_system) continue;
                // 首次基线：历史消息只登记收据不重算旧数值；只有「最后一条 AI 消息且较新（10 分钟内）」允许补消费，
                // 避免手机端刷新页面时把几十轮前的 +5 重新加一遍。
                let baselineOnly = false;
                if (firstTime && i !== lastAiIdx) baselineOnly = true;
                else if (firstTime && i === lastAiIdx) {
                    const ts = Date.parse(String(m.send_date || ''));
                    if (Number.isFinite(ts) && now - ts > 10 * 60 * 1000) baselineOnly = true;
                }
                const r = consumeMessageTags(m, ck, { baselineOnly });
                if (r.touched) dirty = true;
                if (r.applied.length) allApplied.push(...r.applied);
            }
            if (firstTime) baselinedChats.add(ck);
            if (dirty && typeof bridge.saveChat === 'function') bridge.saveChat();
            if (allApplied.length) ui.flashApplied(allApplied);
            if (engine.getSettings().hideTags !== false) {
                setTimeout(() => { try { ui.hideTagsNow(); } catch (_) { /* ignore */ } }, 80);
            }
        } catch (err) {
            console.warn('[yanyuantai:hub] reconcileChat', err);
        }
    }

    function scheduleReconcile(delay = 450) {
        clearTimeout(scanTimer);
        clearTimeout(scanFollowTimer);
        scanTimer = setTimeout(() => {
            reconcileChat();
            // 言渊台拆条 / 引擎异步改写可能晚几百毫秒落盘，做一次兜底复查（收据保证幂等）
            scanFollowTimer = setTimeout(() => reconcileChat(), 1200);
        }, delay);
    }

    function onAiMessage() {
        scheduleReconcile(350);
    }

    function onStorage(e) {
        try {
            if (e && e.key && e.key !== STORE_KEY) return;
            engine.reload();
            if (ui) ui.refresh();
        } catch (_) { /* ignore */ }
    }

    function bindEvents() {
        bridge.on('MESSAGE_RECEIVED', onAiMessage);
        bridge.on('CHARACTER_MESSAGE_RENDERED', onAiMessage);
        bridge.on('MESSAGE_SENT', () => { try { ui.refresh(); } catch (_) { /* ignore */ } });
        bridge.on('MESSAGE_EDITED', () => { scheduleReconcile(250); try { ui.refresh(); } catch (_) { /* ignore */ } });
        bridge.on('MESSAGE_DELETED', () => { try { ui.refresh(); } catch (_) { /* ignore */ } });
        bridge.on('CHAT_CHANGED', () => {
            setTimeout(() => { try { ui.refresh(); ui.hideTagsNow(); } catch (_) { /* ignore */ } scheduleReconcile(300); }, 120);
        });
        bridge.on('CHAT_LOADED', () => {
            setTimeout(() => { try { ui.refresh(); ui.hideTagsNow(); } catch (_) { /* ignore */ } scheduleReconcile(300); }, 160);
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
            bridge = createBridgeFn();
            const ok = await bridge.init();
            if (!ok) throw new Error('找不到酒馆上下文接口（st-context.js），酒馆版本可能太旧');
            ui = createUiFn({ engine, bridge, doc, win, withPluginPrefix, getHostInfo });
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
            if (win && typeof win.addEventListener === 'function') {
                win.addEventListener('storage', onStorage);
                storageBound = true;
            }
            // 全屏游戏界面不一定走普通 HUD 的 applyHud：低频对齐一次 UI 悬浮球显隐，保证增删/隐藏控件后状态一致
            syncTimer = setInterval(() => {
                try { if (ui) ui.setHostEnabled(isProcessingEnabled()); } catch (_) { /* ignore */ }
            }, 2000);
            // 档案协议改为在发送前钩子里按“当前主持阵营 + 控件归属”注入当前请求，
            // 不再常驻酒馆全局扩展提示（否则上一拍主主持的提示会泄露到配角主持回合）。
            unregisterPromptHook = registerFeatureHook('beforePrompt', ({ chat }) => {
                if (!Array.isArray(chat) || !isProcessingEnabled()) return;
                // 修正历史拼写错误：字段名是 syncToAI（不是 syncToPrompt）
                if (engine.getSettings().syncToAI === false) return;
                const info = getHostInfo();
                if (info.active && info.canInject === false) return;
                // 注入与写回统一用 bridge.chatKey()，不再混用 currentChatId()，杜绝 A 桶读、B 桶写
                const ck = bridge.chatKey();
                migrateLegacyChats(ck);
                const raw = engine.rulesText(ck);
                if (!raw) return;
                const stateLine = engine.activeStateLine(ck) || '';
                const merged = stateLine ? `${raw}\n\n${stateLine}` : raw;
                const content = typeof withPluginPrefix === 'function' ? withPluginPrefix(merged) : merged;
                if (!content) return;
                if (chat.some(m => m && m._mari === 'hub')) return;
                const msg = { role: 'system', content, _mari: 'hub' };
                const lastUser = chat.map((m, i) => (m && m.role === 'user' ? i : -1)).filter(i => i >= 0).pop();
                chat.splice(lastUser >= 0 ? lastUser : chat.length, 0, msg);
                return { chat };
            });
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
        // UI 显示由 isProcessingEnabled() 统一裁定（尊重 Hub 自身开关），外部同步信号只刷新缓存再算一次
        hostEnabled = v !== false;
        if (ui) {
            try { ui.setHostEnabled(isProcessingEnabled()); } catch (_) { /* ignore */ }
        }
    }

    function open() {
        if (!isProcessingEnabled()) {
            const reason = engine.getSettings().enabled === false
                ? '秘语 Hub 当前未启用：请在控件开关里勾选「启用秘语 Hub」'
                : '当前会话没有放置（或隐藏了）「秘语 Hub」控件，请先在控件管理里添加';
            try {
                if (ui && ui.isOpen && ui.isOpen()) return true;
                if (typeof showToast === 'function') showToast(reason);
                else console.info('[yanyuantai:hub]', reason);
            } catch (_) { /* ignore */ }
            return false;
        }
        try { if (ui) ui.open(); } catch (_) { /* ignore */ }
        return true;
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
        clearInterval(syncTimer);
        clearTimeout(scanTimer);
        clearTimeout(scanFollowTimer);
        if (win && storageBound && typeof win.removeEventListener === 'function') {
            try { win.removeEventListener('storage', onStorage); } catch (_) { /* ignore */ }
        }
        storageBound = false;
        try { if (typeof unregisterPromptHook === 'function') unregisterPromptHook(); } catch (_) { /* ignore */ }
        unregisterPromptHook = null;
        try { if (ui) ui.destroy(); } catch (_) { /* ignore */ }
        try { if (bridge) bridge.setPromptRules(''); } catch (_) { /* ignore */ }
        ui = null;
        bridge = null;
        booted = false;
    }

    return {
        boot, snapshot, getSettings, setSetting, setHostEnabled, open, refresh, hideTagsNow,
        setSettingsHook, destroy, reconcileChat,
        isBooted: () => booted,
        _debug: () => ({ booted, hostEnabled: isProcessingEnabled(), ui, bridge, engine, onAiMessage, reconcileChat }),
    };
}