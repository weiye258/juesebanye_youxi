// NTR 情景插件（已并入主持 + 地图系统）· 轻量控制器
// 只负责：挂载浮动面板 + 读取当前游戏 state / NTR 控件 config + 手动改数值/阶段（写回游戏 state，参与快照回退）。
// 不再注册 beforePrompt / afterEngineProcess 钩子：历史视角与漏字由地图感知统一处理，提示词走标准 HUD 控件通道，[ntr] 标签由服务端解析。

import { api } from '../api.js';
import { resolveHudHomeMapConfig } from '../hudmap/config.js';
import { normalizeConfig, resolveRoles, collectNames, stageLabel, hostInfoNow, DEFAULT_PROMPT, STAGE_ORDER, STAGE_NAMES, metricRows } from './model.js';
import { createNtrUI } from './ui.js';

export const NTR_FEATURE_ID = 'ntr-sim';

function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

export function createNtrController({
    rt, handlers, showToast, getHostEnabled, getSettings,
    doc = (typeof document !== 'undefined' ? document : null),
    win = (typeof window !== 'undefined' ? window : null),
} = {}) {
    let ui = null;
    let booted = false;
    let chatRefreshTimer = 0;
    let chatEventSource = null;
    let chatEventBindings = [];
    let hostEnabled = typeof getHostEnabled === 'function' ? !!getHostEnabled() : true;

    function getGameState() { return (rt && rt.state) || null; }
    function findWidget(state = getGameState()) {
        const list = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
        return list.find(w => w && w.type === 'ntr_sim') || null;
    }
    function getConfig(state = getGameState(), widget = findWidget(state)) {
        return normalizeConfig(widget && widget.config, state);
    }

    async function saveConfig(nextCfg, state = getGameState()) {
        const list = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
        if (!list.some(w => w && w.type === 'ntr_sim')) return false;
        const widgets = JSON.parse(JSON.stringify(list));
        const nw = widgets.find(w => w && w.type === 'ntr_sim');
        nw.config = normalizeConfig(nextCfg, state);
        if (!nw.prompt || String(nw.prompt).trim().startsWith('NTR 模拟控件：按当前视角过滤')) nw.prompt = DEFAULT_PROMPT;
        if (handlers && typeof handlers.saveWidgets === 'function') {
            await handlers.saveWidgets(widgets);
            if (typeof handlers.refreshGameUI === 'function') { try { handlers.refreshGameUI(); } catch (_) { /* ignore */ } }
        }
        return true;
    }

    async function setStage(stage) {
        const state = getGameState();
        const cfg = getConfig(state);
        cfg.stage = STAGE_ORDER.includes(stage) ? stage : cfg.stage;
        await saveConfig(cfg, state);
        if (ui) ui.refresh();
    }

    async function adjustStat(who, key, delta) {
        const state = getGameState();
        if (!who || !key) return;
        const cfg = getConfig(state);
        const val = Number((cfg.stats && cfg.stats[who] && cfg.stats[who][key]) || 0);
        const next = Math.max(0, Math.min(100, Math.round(val + (Number(delta) || 0))));
        cfg.stats = cfg.stats || {};
        cfg.stats[who] = Object.assign({}, cfg.stats[who] || {}, { [key]: next });
        const roles = resolveRoles(state, cfg);
        if (who === roles.observer && key === 'suspicion' && next >= cfg.suspicionThreshold
            && STAGE_ORDER.indexOf(cfg.stage) < STAGE_ORDER.indexOf('suspected')) {
            cfg.stage = 'suspected';
            if (typeof showToast === 'function') showToast(`起疑达到 ${cfg.suspicionThreshold}，阶段自动升为「起疑」`);
        }
        await saveConfig(cfg, state);
        if (ui) ui.refresh();
    }

    async function readChatMessages() {
        try {
            const m = await import('/scripts/st-context.js');
            const c = m && typeof m.getContext === 'function' ? m.getContext() : null;
            const chat = c && Array.isArray(c.chat) ? c.chat : [];
            return chat.map(x => ({
                role: x && x.is_user ? 'user' : (x && x.is_system ? 'system' : 'assistant'),
                content: String((x && (x.mes || x.content)) || '').replace(/\[秘语(?:\｜|\|)[^\]]*\]/g, '').trim(),
                name: String((x && x.name) || ''),
            })).filter(x => x.content && !x.role.startsWith('system'));
        } catch (_) { return []; }
    }

    async function loadProjection(viewer = '__auto__') {
        const state = getGameState();
        const chatId = (state && state.chatId) || '';
        if (!chatId) return { history: [], meta: null, viewer: '', scene: null };
        const messages = await readChatMessages();
        try {
            const settings = typeof getSettings === 'function' ? getSettings() : null;
            const mapCfg = resolveHudHomeMapConfig(state, settings);
            const res = await api.ntrView(chatId, messages, viewer, { homeMapConfig: mapCfg });
            return {
                history: Array.isArray(res && res.history) ? res.history : messages,
                meta: (res && res.meta) || null,
                viewer: String((res && res.viewer) || ''),
                scene: (res && res.scene) || null,
            };
        } catch (err) {
            return { history: messages, meta: null, viewer: '', scene: null, error: err && err.message ? err.message : String(err) };
        }
    }

    async function setEmitter(emitterId, patch = {}) {
        const state = getGameState();
        const chatId = (state && state.chatId) || '';
        if (!chatId || !emitterId) return false;
        const res = await api.ntrSound(chatId, emitterId, patch);
        if (res && res.soundState && state) state.soundState = res.soundState;
        return !!(res && res.ok);
    }

    function refreshProjection(delay = 0) {
        if (chatRefreshTimer) { clearTimeout(chatRefreshTimer); chatRefreshTimer = 0; }
        const run = () => {
            chatRefreshTimer = 0;
            if (ui && typeof ui.refreshProjection === 'function') {
                try { ui.refreshProjection(); } catch (_) { /* ignore */ }
            }
        };
        if (delay > 0) chatRefreshTimer = setTimeout(run, delay);
        else run();
    }

    async function bindChatEvents() {
        if (chatEventBindings.length) return;
        try {
            let mod = null;
            try { mod = await import('/scripts/events.js'); } catch (_) { mod = null; }
            let ctx = null;
            try {
                const sc = await import('/scripts/st-context.js');
                ctx = sc && typeof sc.getContext === 'function' ? sc.getContext() : null;
            } catch (_) { ctx = null; }
            chatEventSource = (mod && mod.eventSource) || (ctx && ctx.eventSource) || null;
            const types = (mod && mod.event_types) || (ctx && ctx.eventTypes) || null;
            if (!chatEventSource || !types) return;
            const keys = [
                'MESSAGE_SENT', 'MESSAGE_RECEIVED', 'MESSAGE_EDITED', 'MESSAGE_DELETED',
                'CHARACTER_MESSAGE_RENDERED', 'GENERATION_ENDED', 'CHAT_CHANGED', 'CHAT_LOADED',
            ];
            const handler = () => refreshProjection(140);
            for (const key of keys) {
                const name = types[key];
                if (!name) continue;
                try {
                    chatEventSource.on(name, handler);
                    chatEventBindings.push([name, handler]);
                } catch (_) { /* ignore */ }
            }
        } catch (_) { /* 酒馆没有 events.js 时退化为手动刷新按钮 */ }
    }

    function unbindChatEvents() {
        if (chatRefreshTimer) { clearTimeout(chatRefreshTimer); chatRefreshTimer = 0; }
        const es = chatEventSource;
        if (es) {
            for (const [name, handler] of chatEventBindings) {
                try {
                    if (typeof es.removeListener === 'function') es.removeListener(name, handler);
                    else if (typeof es.off === 'function') es.off(name, handler);
                } catch (_) { /* ignore */ }
            }
        }
        chatEventBindings = [];
        chatEventSource = null;
    }

    function buildUI() {
        ui = createNtrUI({
            doc, win,
            actions: {
                getWidget: () => findWidget(),
                getState: () => getGameState(),
                getConfig: () => getConfig(),
                loadProjection,
                setEmitter,
                setStage,
                adjustStat,
                refresh: () => { if (ui) ui.refresh(); },
                getHostEnabled: () => hostEnabled,
                showToast: (m) => { try { if (typeof showToast === 'function') showToast(m); } catch (_) { /* ignore */ } },
            },
        });
    }

    async function boot() {
        if (booted) return true;
        if (!doc) return false;
        buildUI();
        ui.setHostEnabled(hostEnabled);
        if (!ui.mount()) return false;
        ui.setHostEnabled(hostEnabled);
        booted = true;
        bindChatEvents();
        return true;
    }

    function setHostEnabled(on) {
        hostEnabled = !!on;
        if (ui) ui.setHostEnabled(hostEnabled);
    }

    function open() {
        if (!ui) { buildUI(); ui.mount(); }
        if (ui) ui.open();
    }

    function destroy() {
        unbindChatEvents();
        if (ui && typeof ui.destroy === 'function') { try { ui.destroy(); } catch (_) { /* ignore */ } }
        ui = null;
        booted = false;
    }

    return {
        boot, destroy, open, setHostEnabled,
        getWidget: findWidget,
        getState: getGameState,
        getConfig,
        setStage,
        adjustStat,
        loadProjection,
        refreshProjection,
        setEmitter,
    };
}

// 控件编辑框里的设置表单（读写目标：控件 config，不是 localStorage）
export function ntrSettingsHtml(widget, state) {
    const cfg = normalizeConfig(widget && widget.config, state);
    const roles = resolveRoles(state, cfg);
    const names = collectNames(state);
    const datalist = names.map(n => `<option value="${esc(n)}">`).join('');
    const stageOpts = STAGE_ORDER.map(k => `<option value="${k}"${k === cfg.stage ? ' selected' : ''}>${esc(STAGE_NAMES[k])}</option>`).join('');
    const host = hostInfoNow(state);
    const rows = metricRows(cfg, state);
    return `<div class="mari-feature-widget-settings" style="grid-column:1/-1">
        <div class="mari-section"><b>NTR 情景（已并入主持 + 地图系统）</b></div>
        <div class="mari-hint">角色位置、历史视角/漏字、下一拍接话全部复用主持调度与户型感知；这里只保留情景配置、起疑阈值、数值标签与面板。设置随控件存入游戏存档，参与快照回退。</div>
        <div class="mari-hint">当前游戏状态：阶段 <b>${esc(stageLabel(cfg.stage))}</b> ｜ 下一拍主持：${esc(host.hostName)}${host.next ? `（${esc(host.next)}）` : '（不锁定角色）'} ｜ 观察者：${esc(roles.observer || '自动')} ｜ 隐秘双方：${esc(roles.pairA || '自动')} / ${esc(roles.pairB || '自动')}</div>
        <div class="mari-hint">当前数值：${rows.map(r => `${esc(r.who)} ${esc(r.label.split(' · ').pop())} ${r.value}/100`).join(' ｜ ') || '无'}</div>
        <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">
            <label>观察者（留空自动：反派 / 被瞒的一方）<input type="text" data-ntr-setting="observer" list="mari-ntr-names" value="${esc(cfg.observer || '')}" placeholder="${esc(roles.observer || '自动')}"></label>
            <label>隐秘方 A（留空自动：玩家）<input type="text" data-ntr-setting="pairA" list="mari-ntr-names" value="${esc(cfg.pairA || '')}" placeholder="${esc(roles.pairA || '自动')}"></label>
            <label>隐秘方 B（留空自动：另一主要角色）<input type="text" data-ntr-setting="pairB" list="mari-ntr-names" value="${esc(cfg.pairB || '')}" placeholder="${esc(roles.pairB || '自动')}"></label>
        </div>
        <datalist id="mari-ntr-names">${datalist}</datalist>
        <div style="display:grid;grid-template-columns:200px 1fr;gap:8px">
            <label>观察者起疑阈值（达到自动进「起疑」阶段）<input type="number" min="1" max="100" step="1" data-ntr-setting="suspicionThreshold" value="${esc(cfg.suspicionThreshold)}"></label>
            <label>当前阶段<select data-ntr-setting="stage">${stageOpts}</select></label>
        </div>
        <label>状态同步标签说明（会随本控件发给模型；只允许改本控件配置，不维护独立账本）<textarea data-ntr-setting="tagGuide" rows="4">${esc(cfg.tagGuide)}</textarea></label>
        <div class="mari-hint">情景提示词请写在下面通用的「提示词」框里；【NTR 情景】里每回合的场景/角色/位置/数值块由程序按当前游戏状态自动拼装。</div>
    </div>`;
}