// 兼容不同版本的酒馆：所有酒馆接口用动态导入，缺了也不至于整个扩展直接加载失败（并弹出可见提示）。
function mariFatalBox(msg) {
    try {
        const show = () => {
            let box = document.getElementById('mari-fatal');
            if (!box) {
                box = document.createElement('div');
                box.id = 'mari-fatal';
                box.style.cssText = 'position:fixed;left:10px;right:10px;top:64px;z-index:2147483600;padding:10px 12px;border-radius:10px;background:#5b1220;color:#fff;border:1px solid #ff7a90;font-size:13px;line-height:1.5;box-shadow:0 8px 24px rgba(0,0,0,.4)';
                document.body.appendChild(box);
            }
            const line = document.createElement('div');
            line.textContent = 'Marinara 插件出错：' + msg;
            box.appendChild(line);
        };
        if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
    } catch (_) { /* ignore */ }
    console.error('[yanyuantai]', msg);
}

let getContext = null;
let extension_settings = {};
let saveSettingsDebounced = null;
let saveSettingsNow = null;
let updateMessageBlock = null;
let doNewChat = null;
let generateQuietPrompt = null;
let addOneMessage = null;
let sendMessageAsUser = null;
let stopGeneration = null;
let eventSource = null;
let event_types = null;
let getTokenCountAsync = null;
try {
    try {
        const m = await import('/scripts/st-context.js');
        getContext = m.getContext || null;
    } catch (_) { /* 旧版酒馆没有这个文件 */ }
    if (!getContext && window.SillyTavern && typeof window.SillyTavern.getContext === 'function') getContext = window.SillyTavern.getContext.bind(window.SillyTavern);
    if (!getContext) throw new Error('找不到酒馆上下文接口（st-context.js），酒馆版本可能太旧');
    try {
        const m = await import('/scripts/extensions.js');
        extension_settings = m.extension_settings || extension_settings;
    } catch (_) { /* ignore */ }
    try {
        const m = await import('/script.js');
        saveSettingsDebounced = m.saveSettingsDebounced || null;
        saveSettingsNow = m.saveSettings || null;
        updateMessageBlock = m.updateMessageBlock || null;
        doNewChat = m.doNewChat || null;
        generateQuietPrompt = m.generateQuietPrompt || null;
        addOneMessage = m.addOneMessage || null;
        sendMessageAsUser = m.sendMessageAsUser || null;
        stopGeneration = m.stopGeneration || null;
    } catch (err) { mariFatalBox('加载酒馆主脚本失败：' + (err && err.message ? err.message : err)); }
    try {
        const m = await import('/scripts/events.js');
        eventSource = m.eventSource || null;
        event_types = m.event_types || null;
    } catch (_) { /* ignore */ }
    try {
        const m = await import('/scripts/tokenizers.js');
        getTokenCountAsync = m.getTokenCountAsync || null;
    } catch (_) { /* ignore */ }
} catch (err) {
    mariFatalBox(err && err.message ? err.message : String(err));
    throw err;
}
import { api } from './src/api.js';
import { stripSpeakerTagsFromText } from './src/segments.js';
import { DEFAULT_SETTINGS, MODULE, LEGACY_MODULE, createUI, renderWidget, renderWidgetBody, renderMap, renderCharCards, renderQuestCard, renderClocks } from './src/ui.js';
import { createWizard } from './src/wizard.js';
import { registerCommands } from './src/commands.js';
import { showStartScreen, hideStartScreen, isStartScreenOpen } from './src/start.js';
import { showNextBar, hideNextBar } from './src/nextbar.js';
import { createGameUI } from './src/gameui.js';
import { resolveHudHomeMapConfig, findHudHomeRoom } from './src/hudmap.js';
import { resolveHudRuleConfig } from './src/rules.js';
import { defaultPresetWidgets } from './src/widget-presets.js';
import { makeDraggable } from './src/draggable.js';
import { applyTheme } from './src/ui/theme.js';
import { esc } from './src/core/dom.js';
import { disableLegacyAndEnableCopy, hasDuplicateInstances } from './src/core/conflict.js';
import { rt } from './src/state/store.js';
import { showDuoConflictModal } from './src/core/conflict-modal.js';
import { applySettingsMigrations } from './src/core/settings-migrate.js';
import { nextTurnPrompt, playerTurnPrompt, roleplayTurnPrompt, roleplayContinuePrompt, mapRegenPrompt, combatPrompt } from './src/domains/prompts.js';
import { GROUP_NUDGE_RE, stripInjected, messageText, gmGroupNudge, stripKnownTagsFallback, hasRawExecTags, extractFallbackChoices } from './src/domains/tags.js';
import { createLlmLog } from './src/domains/llm-log.js';
import { createWorld } from './src/domains/world.js';
import { createTurns } from './src/domains/turns.js';
import { createPostprocess } from './src/domains/postprocess.js';
import { createSessionOps } from './src/domains/session-ops.js';
import { createPresetLib } from './src/domains/preset-lib.js';
import { hasGameScreenMode } from './src/core/mode.js';

const ctx = getContext();
if (!extension_settings || typeof extension_settings !== 'object') extension_settings = {};
if (!ctx.extensionSettings) ctx.extensionSettings = extension_settings;
if (!Array.isArray(ctx.chat)) ctx.chat = [];
if (!eventSource) eventSource = ctx.eventSource;
if (!event_types) event_types = ctx.eventTypes;
if (eventSource) ctx.eventSource = eventSource;
if (event_types) ctx.eventTypes = event_types;
if (typeof doNewChat !== 'function') doNewChat = typeof ctx.doNewChat === 'function' ? ctx.doNewChat : async () => {};
if (typeof saveSettingsDebounced !== 'function') {
    saveSettingsDebounced = typeof ctx.saveSettingsDebounced === 'function' ? ctx.saveSettingsDebounced : () => {};
}
if (typeof updateMessageBlock !== 'function') updateMessageBlock = typeof ctx.updateMessageBlock === 'function' ? ctx.updateMessageBlock : () => {};
if (typeof addOneMessage !== 'function') addOneMessage = typeof ctx.addOneMessage === 'function' ? ctx.addOneMessage : () => {};
if (typeof sendMessageAsUser !== 'function') sendMessageAsUser = typeof ctx.sendMessageAsUser === 'function' ? ctx.sendMessageAsUser : async () => {};
if (typeof stopGeneration !== 'function') stopGeneration = typeof ctx.stopGeneration === 'function' ? ctx.stopGeneration : () => {};
if (typeof generateQuietPrompt !== 'function') {
    generateQuietPrompt = typeof ctx.generateQuietPrompt === 'function' ? ctx.generateQuietPrompt : async () => {
        throw new Error('当前酒馆版本不支持静默生成（generateQuietPrompt）');
    };
}
if (typeof getTokenCountAsync !== 'function') getTokenCountAsync = typeof ctx.getTokenCountAsync === 'function' ? ctx.getTokenCountAsync : null;
if (!eventSource || !event_types) {
    mariFatalBox('找不到酒馆事件总线（events.js），无法初始化');
    throw new Error('eventSource missing');
}
// ─── 双实例冲突（原版 marinara-engine 没停用，和副本同时在跑）───────────────────────────
// 弹框与一键停用逻辑在 src/core/conflict-modal.js；这里绑定本文件的酒馆依赖
function openDuoConflictModal() {
    showDuoConflictModal({ extension_settings, saveSettingsNow, saveSettingsDebounced });
}

// 副本加载时如果原版已经先挂载了界面（原版 loading_order 更小，正常都会先到），直接停在这里：
// 后续的 createUI / gameUI.mount / 事件注册全部不执行，避免产生第二套同名 DOM。
if (document.getElementById('mari-toolbar') || document.getElementById('mari-game')) {
    openDuoConflictModal();
    throw new Error('yanyuantai: 原版 marinara-engine 正在运行，已暂停本副本挂载（请停用原版后刷新）');
}

// 命名空间迁移（P0）：本副本独立为 yanyuantai 之后，首次启动时把原版 marinara-engine 键下的设置完整拷一份过来。
// 只拷一次、只读旧键（旧键继续留给原版扩展使用），拷贝后由新键独立演进。
if (!extension_settings[MODULE] || typeof extension_settings[MODULE] !== 'object') {
    const legacySettings = extension_settings[LEGACY_MODULE];
    if (legacySettings && typeof legacySettings === 'object') {
        try { extension_settings[MODULE] = JSON.parse(JSON.stringify(legacySettings)); } catch (_) { /* ignore */ }
    }
}
const savedExtSettings = extension_settings[MODULE] || {};
const settings = extension_settings[MODULE] = Object.assign({}, DEFAULT_SETTINGS, savedExtSettings);
rt.settings = settings;
// 应用界面皮肤（在挂载任何 UI 之前先写 <html data-yy-theme>，避免首屏闪烁）
try { applyTheme(settings.uiTheme); } catch (_) { /* ignore */ }
settings.presetWidgets = Array.isArray(savedExtSettings.presetWidgets) ? savedExtSettings.presetWidgets.slice() : [];
// 一次性数据迁移改走版本化迁移链（src/core/settings-migrate.js）；老标记位仍被识别，不会重复执行。
applySettingsMigrations(settings, { persist: saveSettings });

function presetTpl(key, vars = {}) {
    const raw = rt.cachedPresets && typeof rt.cachedPresets[key] === 'string' ? rt.cachedPresets[key] : '';
    if (!raw) return '';
    return raw.replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (m, k) => (Object.prototype.hasOwnProperty.call(vars, k) && vars[k] != null) ? String(vars[k]) : m);
}
async function refreshPresetCache() {
    try {
        const data = await api.promptPresets();
        if (data && data.presets) rt.cachedPresets = data.presets;
    } catch (_) { /* 读不到就用内置兜底 */ }
}

// 全屏游戏界面联动：主持 / 扮演模式 + 开了 gameScreen 设置 + 不是开局「开始游戏」画面时显示
function syncGameScreen(opts = {}) {
    if (!rt.gameUI) return;
    const chatId = currentChatId();
    const ok = settings.enabled && rt.state && hasGameScreenMode(rt.state) && settings.gameScreen !== false && chatId && rt.state.chatId === chatId && !rt.gameScreenDismissed;
    if (!ok) { try { rt.gameUI.setOpen(false); } catch (_) { /* ignore */ } return; }
    if (rt.openingBusy || isStartScreenOpen() || startScreenEligible()) { try { rt.gameUI.setOpen(false); } catch (_) { /* ignore */ } return; }
    rt.gameUI.setOpen(true);
    rt.gameUI.syncFromChat(opts || {});
}

function setupGameToggle() {
    if (document.getElementById('mari-game-toggle')) return;
    const b = document.createElement('button');
    b.id = 'mari-game-toggle';
    b.type = 'button';
    b.textContent = '🎮 游戏界面';
    b.title = '打开 / 回到原版风格全屏游戏界面（主持模式 / 扮演模式）';
    b.addEventListener('click', () => {
        if (!hasGameScreenMode(rt.state)) { showToast('只有主持模式 / 扮演模式才有全屏游戏界面'); return; }
        rt.gameScreenDismissed = false;
        syncGameScreen({ static: true });
    });
    document.body.appendChild(b);
}

function currentChatId() {
    try {
        const c = getContext();
        if (c.groupId) {
            const g = (c.groups || []).find(x => String(x.id) === String(c.groupId));
            if (g && g.chat_id) return g.chat_id;
            return `group-${c.groupId}`;
        }
        return c.getCurrentChatId() || c.chatId || '';
    } catch (_) { return ''; }
}

// Read the live chat shape: group chat (multi character cards) vs. single character chat.
function collectRoster() {
    try {
        const c = getContext();
        if (!c.groupId) {
            // 单角色聊天：把当前角色也塞进 members（isGroup 仍为 false），
            // 这样角色追踪、表情立绘（avatar 文件夹）和 [emote happy] 都有名字可用。
            let ch = null;
            try {
                if (Array.isArray(c.characters) && c.characterId != null) ch = c.characters[c.characterId] || null;
            } catch (_) { /* ignore */ }
            const name = String(c.name2 || (ch && ch.name) || '').trim();
            const avatar = ch && ch.avatar ? String(ch.avatar) : '';
            return { isGroup: false, groupName: '', groupId: '', characterName: name, members: name ? [{ name, avatar }] : [] };
        }
        const group = (c.groups || []).find(g => String(g.id) === String(c.groupId));
        if (!group) return { isGroup: true, groupName: '', groupId: String(c.groupId), members: [] };
        const chars = c.characters || [];
        const members = (group.members || []).map(avatar => {
            const ch = chars.find(x => x && x.avatar === avatar);
            return { name: (ch && ch.name) || String(avatar).replace(/\.png$/i, ''), avatar };
        }).filter(m => m.name);
        return { isGroup: true, groupName: String(group.name || ''), groupId: String(c.groupId), members };
    } catch (_) {
        return { isGroup: false, groupName: '', members: [] };
    }
}

function saveSettings() {
    saveSettingsDebounced();
}

function showToast(msg) {
    rt.ui ? rt.ui.showToast(msg) : console.warn('[yanyuantai]', msg);
}

// 大模型日志与静默生成已搬到 src/domains/llm-log.js；这里把酒馆依赖注入进去
const llm = createLlmLog({
    getChatId: () => currentChatId(),
    getSettings: () => settings,
    getUi: () => rt.ui,
    getTokenCountAsync: (t) => getTokenCountAsync(t),
    runQuiet: (opts) => generateQuietPrompt(opts),
});

async function sanitizeChatSpeakerTags() {
    const chat = (ctx && Array.isArray(ctx.chat)) ? ctx.chat : [];
    if (!chat.length) return;
    let dirty = false;
    for (let i = 0; i < chat.length; i++) {
        const msg = chat[i];
        if (!msg || msg.is_system || msg.is_user || typeof msg.mes !== 'string') continue;
        const cleanedRes = stripSpeakerTagsFromText(msg.mes);
        if (!cleanedRes.changed) continue;
        const extra = Object.assign({}, msg.extra || {});
        if (!extra.mariStageText) extra.mariStageText = msg.mes;
        msg.extra = extra;
        msg.mes = cleanedRes.text;
        if (Array.isArray(msg.swipes) && msg.swipes.length) {
            const sid = Math.max(0, Math.min(msg.swipes.length - 1, Number(msg.swipe_id) || 0));
            msg.swipes[sid] = cleanedRes.text;
        } else {
            msg.swipes = [cleanedRes.text];
        }
        try { updateMessageBlock(i, msg); } catch (_) { /* DOM may be gone */ }
        dirty = true;
    }
    if (dirty) {
        try { await ctx.saveChat(); } catch (_) { /* ignore */ }
    }
}

async function refresh() {
    const chatId = currentChatId();
    if (!chatId) { rt.state = null; rt.ui.render(null, []); hideStartScreen(); return; }
    try {
        try { await sanitizeChatSpeakerTags(); } catch (err) { console.warn('[yanyuantai] sanitizeChatSpeakerTags', err); }
        const res = await api.syncRoster(chatId, collectRoster());
        rt.state = res.state;
        rt.ui.render(rt.state, rt.recentEvents);
        // 注意：预置 HUD 控件库是独立的手动维护库，进入/刷新会话时不要自动把当前会话控件同步进去，
        // 否则世界生成的控件会污染预置库。需要导入时用户在设置页点「从当前会话导入」。
        if (res.inherited) {
            const label = res.inherited.mode === 'game' ? '主持模式' : res.inherited.mode === 'roleplay' ? '扮演模式' : '对话模式';
            showToast(`新聊天已继承上次设置：世界「${res.inherited.world || '未命名'}」· ${label}`);
        }
        maybeShowStartScreen();
        refreshNextBar();
        const tg = document.getElementById('mari-game-toggle');
        if (tg) tg.style.display = (settings.enabled && hasGameScreenMode(rt.state)) ? '' : 'none';
        // 全屏游戏界面：首次打开（或刚切到该聊天）静态显示最后一段 + 选项，不重播打字机
        try { syncGameScreen({ static: !rt.gameUI || !rt.gameUI.isOpen() || rt.gameUI.chatIndex < 0 }); } catch (err) { console.warn('[yanyuantai] game screen', err); }
        // 如果上次有回合因为解析失败卡在「原始标签 + 旧选项」，加载/刷新后自动重试修复
        if (hasGameScreenMode(rt.state)) scheduleRepairUnprocessed();
    } catch (err) {
        rt.state = null;
        rt.ui.render(null, []);
        showToast(err.message);
    }
}

// 回合域（开局 / 剧情流 / 记录管理 / 场景资源）已搬到 src/domains/turns.js
const turns = createTurns({
    addOneMessage, ctx, currentChatId, getContext, llm, presetTpl, saveSettings, sendMessageAsUser, settings, showToast, stopGeneration, syncGameScreen,
    // post / presetLib 在本行之后才创建：箭头延迟转发，避免 TDZ
    applyProcessedResult: (...args) => post.applyProcessedResult(...args),
    preProcessGeneratedText: (...args) => post.preProcessGeneratedText(...args),
    openPromptPresetsModal: (...args) => presetLib.openPromptPresetsModal(...args),
});
const { startScreenEligible, maybeShowStartScreen, generateOpeningMessage, generateContinueMessage, interruptGeneration, runDirective, continueNextTurn, roleplayCharAliases, inferRoleplayActionLocations, playerTurn, chooseNextTurn, resolveHudInjectRoom, buildHudInjectPrompt, runStoryInject, closeHudMapInjectDialog, openHudMapInjectDialog, gameTurnInterceptActive, takeTextareaForGameTurn, handleHistoryAction, latestAiMessageIndex, refreshNextBar, assetKindLabel, maybeAutoAssets } = turns;

// 会话操作域已搬到 src/domains/session-ops.js
const sessionOps = createSessionOps({ collectRoster, ctx, currentChatId, refresh, refreshNextBar, showToast });
const { setMode, mariConfirm, checkpoint, restore, endSession, startSession, pushStory, setPlot, initWorld, editWorld, setSheet, setStage, roll, selectRuleset, reset } = sessionOps;

// 世界域（润色 / 生成 / 预置控件库导入 / 创建会话）已搬到 src/domains/world.js
const world = createWorld({
    getContext, doNewChat, llm,
    currentChatId, presetTpl, refresh, refreshPresetCache, saveSettings, settings, showToast,
    // presetLib 在本行之后才创建：用箭头延迟转发，避免 TDZ
    notifyPresetWidgetsChanged: (...args) => presetLib.notifyPresetWidgetsChanged(...args),
});
const { HEAT_GUIDE, buildWorldPolishPrompt, polishWorld, updateChar, saveWidgets, HEAT_EXTRA, pickedCharacters, currentPersonaCard, buildWorldgenPrompt, parseWorldgenJson, looksTruncatedJson, mergeHudWidgetLists, sanitizePresetWidgets, normalizeImportedWidget, importWidgetsToPresetLibrary, upsertWidgetToPresetLibrary, importAllChatWidgetsToPresetLibrary, importExistingWidgetsFromServer, generateWorldData, worldgenParts, summarizeWorldgen, generateWorldForChat, createMarinaraSession } = world;

const wizard = createWizard({
    getCharacters: async () => {
        let c = getContext();
        if (!(c.characters || []).length) {
            try { await c.getCharacters(); } catch (_) { /* ignore */ }
            c = getContext();
        }
        const out = [];
        for (const ch of (c.characters || [])) {
            if (!ch || !ch.name || !ch.avatar) continue;
            let thumb = '';
            try { thumb = c.getThumbnailUrl('avatar', ch.avatar); } catch (_) { /* ignore */ }
            out.push({ avatar: String(ch.avatar), name: String(ch.name), thumb });
        }
        return out;
    },
    getRulesets: () => rt.availableRulesets,
    onCreate: createMarinaraSession,
    onPolishWorld: polishWorld,
    onGenerateWorld: generateWorldData,
    onOpenPresets: () => openPromptPresetsModal(),
    getPresetWidgets: () => (Array.isArray(settings.presetWidgets) ? JSON.parse(JSON.stringify(settings.presetWidgets)) : []),
    savePresetWidgets: list => savePluginPresetWidgets(list),
    onOpenPresetWidgets: () => openPresetWidgetsModal(),
    toast: msg => showToast(msg),
});

// 预置控件库 / 提示词预设弹窗已搬到 src/domains/preset-lib.js
const presetLib = createPresetLib({ settings, saveSettings, showToast, sanitizePresetWidgets });
const { notifyPresetWidgetsChanged, savePluginPresetWidgets, openPresetWidgetsModal, openPromptPresetsModal, loadPromptPresets, resetAllPromptPresets } = presetLib;

const handlers = {
    settings,
    rulesets: rt.availableRulesets,
    saveSettings,
    onEnabledChange: () => { try { applyEnabledState(); } catch (err) { console.warn('[yanyuantai] applyEnabledState', err); } },
    refreshGameUI: () => { try { if (rt.gameUI) rt.gameUI.update(rt.state, rt.recentEvents); } catch (err) { console.warn('[yanyuantai] refreshGameUI', err); } },
    openHudMapInject: (roomId) => openHudMapInjectDialog(roomId || ''),
    runStoryInject,
    setMode,
    openWizard: () => { try { if (rt.gameUI) rt.gameUI.setOpen(false); } catch (_) { /* ignore */ } wizard.open(); },
    openPresetWidgets: () => openPresetWidgetsModal(),
    openPromptPresets: (focusHudGroup) => openPromptPresetsModal(!!focusHudGroup),
    savePresetWidgets: list => savePluginPresetWidgets(list),
    importCurrentWidgets: () => {
        showToast('预置 HUD 控件库请直接点「管理 / 新增 / 修改预置控件」维护');
        return 0;
    },
    onCloseGamePanel: () => { try { if (rt.gameUI) rt.gameUI.setGamePanel(false); } catch (_) { /* ignore */ } },
    polishWorld,
    generateWorldForChat,
    updateChar,
    saveWidgets,
    // 作息调度台：让模型按「当前世界 + 角色 + 所选地图房间」生成整套作息 JSON（静默生成，不写入聊天记录；只在时间轴草稿里预览，用户点保存才落盘）
    generateSchedule: async (prompt) => {
        const text = String(prompt == null ? '' : prompt).trim();
        if (!text) throw new Error('生成提示词为空');
        if (typeof generateQuietPrompt !== 'function') throw new Error('当前酒馆版本不支持静默生成（generateQuietPrompt）');
        let out = '';
        try {
            out = await llm.quietGenerate({
                quietPrompt: text,
                quietName: 'Marinara 作息生成',
                responseLength: 8192,
                skipWIAN: true,
                removeReasoning: true,
            });
        } catch (err) {
            throw new Error('调用酒馆模型失败（请先在任意聊天里确认模型连接可用）：' + (err && err.message ? err.message : String(err)));
        }
        const raw = String(out == null ? '' : out).trim();
        if (!raw) throw new Error('模型没有返回任何内容（如果是思考模型，可能把输出额度都用在思考上了）：请关闭/降低推理强度，或换个模型再试');
        return raw;
    },
    scheduleAction: async (widgetId, action, payload = {}) => {
        const chatId = currentChatId();
        if (!chatId) { showToast('请先打开一个角色聊天'); return null; }
        const res = await api.scheduleAction(chatId, Object.assign({ widgetId, action }, payload || {}));
        if (res && res.state) {
            rt.state = res.state;
            rt.ui.render(rt.state, rt.recentEvents);
        }
        return res;
    },
    checkpoint,
    restore,
    endSession,
    startSession,
    pushStory,
    setPlot,
    initWorld,
    editWorld,
    setSheet,
    setStage,
    selectRuleset,
    roll,
    reset,
    loadPromptPresets,
    resetAllPromptPresets,
    llmLogs: async () => {
        const chatId = currentChatId();
        if (!chatId) return { ok: true, entries: [] };
        const res = await api.llmLogList(chatId);
        return res || { ok: true, entries: [] };
    },
    clearLlmLogs: async () => {
        const chatId = currentChatId();
        if (!chatId) return { ok: false, entries: [] };
        await api.llmLogClear(chatId);
        return { ok: true, entries: [] };
    },
    getState: async () => (await api.state(currentChatId())).state,
};

rt.ui = createUI(handlers);

// ─── 原版 Marinara 风格全屏游戏界面（#mari-game）：ui.render 时同步刷新 HUD 数据，历史仍由酒馆群聊记录 ───
rt.gameUI = createGameUI({
    getSettings: () => settings,
    getState: () => rt.state,
    getChat: () => (ctx.chat || []),
    renderWidget, renderWidgetBody, renderMap, renderCharCards, renderQuestCard, renderClocks,
    saveWidgets: handlers.saveWidgets,
    showToast: (m) => showToast(m),
    isBusy: () => rt.nextBusy,
    isStartScreenOpen: () => { try { return isStartScreenOpen() || startScreenEligible(); } catch (_) { return false; } },
    onChoose: (text) => chooseNextTurn(text),
    onPlayerText: (text) => { playerTurn(text); },
    onContinue: () => { continueNextTurn(); },
    onHistoryAction: (info) => { Promise.resolve(handleHistoryAction(info)).catch(err => showToast('记录操作失败：' + (err && err.message ? err.message : err))); },
    onSnapKeys: async () => {
        const chatId = currentChatId();
        if (!chatId) return [];
        try { const r = await api.turnSnapshots(chatId); return (r && Array.isArray(r.keys)) ? r.keys : []; } catch (_) { return []; }
    },
    onInterrupt: () => { interruptGeneration(); },
    onDirective: (kind) => { runDirective(kind); },
    onOpenPanel: () => { try { rt.ui.togglePanel(true); } catch (_) { /* ignore */ } },
    onEditWidget: (id) => { try { rt.ui.openWidgetEditor(id); } catch (err) { console.warn('[yanyuantai] openWidgetEditor', err); } },
    onCloseGamePanel: () => { try { rt.gameUI.setGamePanel(false); } catch (_) { /* ignore */ } },
    onEditChars: () => { try { rt.gameUI.setGamePanel(true); rt.ui.openTab('party'); } catch (_) { /* ignore */ } },
    onExit: () => {
        rt.gameScreenDismissed = true;
        rt.gameUI.setOpen(false);
        showToast('已退出全屏游戏界面（历史都在酒馆群聊里）；点右下角「🎮 游戏界面」可重新打开');
    },
});
try { rt.gameUI.mount(); } catch (err) { console.warn('[yanyuantai] gameUI mount', err); }
{
    const baseRender = rt.ui.render.bind(rt.ui);
    rt.ui.render = (s, e) => {
        baseRender(s, e);
        try { rt.gameUI.update(s, e); } catch (err) { console.warn('[yanyuantai] gameUI update', err); }
    };
}

// 回复后处理域已搬到 src/domains/postprocess.js
const post = createPostprocess({ continueNextTurn, ctx, currentChatId, maybeAutoAssets, refresh, refreshNextBar, settings, showToast, updateMessageBlock });
const { injectPrompt, preProcessGeneratedText, applyProcessedResult, cleanupFailedReply, processReply, repairUnprocessedTurns, scheduleRepairUnprocessed } = post;

function updateMasterSwitchUI() {
    const block = document.getElementById('yanyuantai-settings');
    if (!block) return;
    const on = !!settings.enabled;
    const btn = block.querySelector('#mari-master-toggle');
    if (btn) {
        btn.textContent = on ? '🔌 Marinara 已开启 · 点一下关闭全部功能' : '🔌 Marinara 已关闭 · 点一下开启全部功能';
        btn.classList.toggle('mari-master-on', on);
        btn.classList.toggle('mari-master-off', !on);
    }
    const cb = block.querySelector('#mari-cb-enabled');
    if (cb) cb.checked = on;
    ['#mari-cb-inject', '#mari-cb-process'].forEach(sel => {
        const el = block.querySelector(sel);
        if (el) el.disabled = !on;
    });
}

// 总开关生效：关闭时把插件的一切界面与自动行为全部停掉（左下角 Marinara 菜单、面板、HUD、舞台、
// 全屏游戏界面、「下一步」按钮条、开局画面、🎮 按钮、HUD 倒计时、自动生图、提示词注入、标签解析），
// 存档和酒馆聊天记录原样保留；再打开时按当前状态恢复界面。
function applyEnabledState() {
    const on = !!settings.enabled;
    try { if (rt.ui && typeof rt.ui.setEnabled === 'function') rt.ui.setEnabled(on); } catch (err) { console.warn('[yanyuantai] ui.setEnabled', err); }
    try { const gt = document.getElementById('mari-game-toggle'); if (gt) gt.style.display = (on && rt.state && hasGameScreenMode(rt.state)) ? '' : 'none'; } catch (_) { /* ignore */ }
    if (!on) {
        try { hideStartScreen(); } catch (_) { /* ignore */ }
        try { hideNextBar(); } catch (_) { /* ignore */ }
        try { if (rt.gameUI) rt.gameUI.setOpen(false); } catch (_) { /* ignore */ }
    } else {
        try { if (rt.ui && rt.state) rt.ui.render(rt.state, rt.recentEvents); } catch (_) { /* ignore */ }
        try { syncGameScreen(); } catch (_) { /* ignore */ }
        try { maybeShowStartScreen(); } catch (_) { /* ignore */ }
        try { refreshNextBar(); } catch (_) { /* ignore */ }
    }
    updateMasterSwitchUI();
}

function setupSettingsBlock() {
    if (document.getElementById('yanyuantai-settings')) { updateMasterSwitchUI(); return; }
    const host = document.getElementById('extensions_settings2') || document.getElementById('extensions_settings');
    if (!host) return;
    const block = document.createElement('div');
    block.id = 'yanyuantai-settings';
    block.className = 'extension_settings_block';
    block.innerHTML = `
        <div class="extensions_settings_title">言渊台 · Marinara 重构版（副本）</div>
        <div class="mari-master-box">
            <button type="button" id="mari-master-toggle" class="menu_button mari-master-btn"></button>
            <div class="mari-hint">一键总开关：关掉后这个插件的全部功能都停用——左下角 Marinara 菜单、面板、HUD、舞台立绘、全屏游戏界面、「下一步」按钮条、开局画面、提示词注入、标签解析、自动生图 / 头像、倒计时；酒馆回到普通聊天，存档 / 聊天记录不受影响。再点一下全部恢复。</div>
        </div>
        <div class="mari-settings-inline">
            <label><input type="checkbox" id="mari-cb-enabled"> 启用（与上面的总开关同一个）</label>
            <label><input type="checkbox" id="mari-cb-inject"> 注入提示词</label>
            <label><input type="checkbox" id="mari-cb-process"> 解析标签</label>
            <button id="mari-open-panel">打开 Marinara 面板</button>
            <div class="mari-hint">模式切换与全部功能在左下角的 Marinara 按钮里。</div>
        </div>
    `;
    host.appendChild(block);
    block.querySelector('#mari-cb-inject').checked = !!settings.autoInject;
    block.querySelector('#mari-cb-process').checked = !!settings.autoProcess;
    // 一键总开关
    block.querySelector('#mari-master-toggle').addEventListener('click', () => {
        settings.enabled = !settings.enabled;
        saveSettings();
        applyEnabledState();
        showToast(settings.enabled ? 'Marinara 已开启（全部功能恢复）' : 'Marinara 已关闭（全部功能已停用，存档保留）');
    });
    // 「启用」勾选框 = 总开关的另一种样子，保持同步
    block.querySelector('#mari-cb-enabled').addEventListener('change', e => {
        settings.enabled = !!e.target.checked;
        saveSettings();
        applyEnabledState();
        showToast(settings.enabled ? 'Marinara 已开启（全部功能恢复）' : 'Marinara 已关闭（全部功能已停用，存档保留）');
    });
    for (const [id, key] of [['#mari-cb-inject', 'autoInject'], ['#mari-cb-process', 'autoProcess']]) {
        block.querySelector(id).addEventListener('change', e => {
            settings[key] = !!e.target.checked;
            saveSettings();
        });
    }
    block.querySelector('#mari-open-panel').addEventListener('click', () => {
        if (!settings.enabled) { showToast('Marinara 已关闭，先点上面的总开关打开'); return; }
        rt.ui.togglePanel(true);
    });
    updateMasterSwitchUI();
}

document.addEventListener('click', e => {
    const btn = e.target.closest('[data-mari-send]');
    if (!btn) return;
    const text = btn.getAttribute('data-mari-send');
    const box = document.getElementById('send_textarea');
    if (box) {
        box.value = text;
        box.dispatchEvent(new Event('input', { bubbles: true }));
    }
});

// 启动流程：EXTENSION_SETTINGS_LOADED 与 APP_READY 两个事件都会到达（通常前者先到），
// 原来两份回调各自执行一整遍 setupSettingsBlock / refresh……靠幂等硬扛。现在合并成 bootOnce 只跑一次，
// 中途失败会把 booted 复位，让下一个事件还能重试。
let booted = false;
async function bootOnce() {
    if (booted) return;
    if (hasDuplicateInstances(document)) { openDuoConflictModal(); return; }
    booted = true;
    try {
        setupSettingsBlock();
        setupGameToggle();
        await refreshPresetCache();
        try { rt.availableRulesets = (await api.rulesets()).rulesets; rt.ui.setRulesets(rt.availableRulesets); } catch (_) { /* plugin offline */ }
        await refresh();
        applyEnabledState();
    } catch (err) {
        booted = false;
        console.warn('[yanyuantai] 启动失败，等待重试', err);
    }
}
ctx.eventSource.on(ctx.eventTypes.APP_READY, () => { bootOnce(); });
ctx.eventSource.on(ctx.eventTypes.EXTENSION_SETTINGS_LOADED, () => { bootOnce(); });
ctx.eventSource.on(ctx.eventTypes.CHAT_CHANGED, async () => {
    rt.recentEvents = []; hideStartScreen(); hideNextBar();
    rt.gameScreenDismissed = false;
    try { if (rt.gameUI) rt.gameUI.setOpen(false); } catch (_) { /* ignore */ }
    await refresh();
});
ctx.eventSource.on(ctx.eventTypes.CHAT_LOADED, async () => { await refresh(); });
if (ctx.eventTypes.GENERATION_STARTED) ctx.eventSource.on(ctx.eventTypes.GENERATION_STARTED, () => { rt.stGenerating = true; refreshNextBar(); });
if (ctx.eventTypes.GENERATION_STOPPED) ctx.eventSource.on(ctx.eventTypes.GENERATION_STOPPED, () => { rt.stGenerating = false; setTimeout(refreshNextBar, 150); });
ctx.eventSource.on(ctx.eventTypes.CHAT_COMPLETION_PROMPT_READY, async data => {
    try {
        const next = await injectPrompt(data.chat);
        if (!Array.isArray(next) || !Array.isArray(data.chat)) return;
        // 酒馆在事件之后仍读取它自己的 chat 数组引用（openai.js 返回的是原数组），
        // 所以必须原地改写；只写 data.chat = next 的话注入内容不会进发给模型的 messages。
        if (next !== data.chat) {
            data.chat.splice(0, data.chat.length, ...next);
        }
    } catch (err) { showToast('提示注入失败：' + err.message); }
    // 「大模型日志」：注入完成后的 data.chat 就是真正发给模型的消息（静默生成期间才记）
    try { llm.captureFinalRequest('chat', data.chat); } catch (_) { /* ignore */ }
});
ctx.eventSource.on(ctx.eventTypes.GENERATE_AFTER_COMBINE_PROMPTS, async data => {
    // 仅纯文本补全后端（kobold / novel / textgen 等）走这里。
    // 聊天补全（mainApi === 'openai'）用的是结构化 messages，会走上面的 CHAT_COMPLETION_PROMPT_READY；
    // 在这里给 prompt 加前缀无效，还会多调一次 /turn/prepare 打出重复日志。
    if (getContext().mainApi === 'openai') return;
    if (typeof data.prompt !== 'string' || !settings.enabled || !settings.autoInject || !rt.state || rt.state.mode === 'conversation') return;
    try {
        let mapCfg = '';
        try { mapCfg = JSON.stringify(resolveHudHomeMapConfig(rt.state, settings)); } catch (_) { /* ignore */ }
        const extra = {};
        if (mapCfg) extra.homeMapConfig = mapCfg;
        try { extra.ruleConfig = resolveHudRuleConfig(rt.state); } catch (_) { /* ignore */ }
        const prep = await api.prepare(currentChatId(), extra);
        data.prompt = `${prep.stable}\n\n${prep.turn}\n\n${data.prompt}`;
    } catch (_) { /* ignore */ }
    try { llm.captureFinalRequest('prompt', data.prompt); } catch (_) { /* ignore */ }
});
// 酒馆全局「回复长度（tokens）」默认只有 300——推理型模型会把额度全花在思考里，正文变空（空回复）。
// 主持模式下把请求的 max_tokens 兜底提升到「主持回合回复长度」（设置项 gameReplyTokens，默认 4096）。
ctx.eventSource.on(ctx.eventTypes.CHAT_COMPLETION_SETTINGS_READY, data => {
    try {
        if (!data || !settings.enabled || !rt.state) return;
        if (rt.state.mode === 'game') {
            const want = Math.max(256, Number(settings.gameReplyTokens) || 4096);
            if (typeof data.max_tokens === 'number' && data.max_tokens > 0 && data.max_tokens < want) data.max_tokens = want;
            if (typeof data.max_completion_tokens === 'number' && data.max_completion_tokens > 0 && data.max_completion_tokens < want) data.max_completion_tokens = want;
        } else if (rt.state.mode === 'roleplay') {
            // 扮演模式：0 = 不限制（不碰酒馆 / 模型自己的回复长度）；填了正数才作为用户主动设置的最大输出上限
            const raw = Number(settings.roleplayReplyTokens);
            const want = Number.isFinite(raw) && raw > 0 ? Math.max(128, Math.min(32768, Math.round(raw))) : 0;
            if (want > 0) {
                if (typeof data.max_tokens === 'number' && data.max_tokens > want) data.max_tokens = want;
                if (typeof data.max_completion_tokens === 'number' && data.max_completion_tokens > want) data.max_completion_tokens = want;
            }
        }
    } catch (_) { /* ignore */ }
});
ctx.eventSource.on(ctx.eventTypes.MESSAGE_RECEIVED, (messageId, type) => {
    if (type === 'user' || rt.quietDepth > 0) return;
    setTimeout(() => processReply(Number(messageId)), 50);
});
ctx.eventSource.on(ctx.eventTypes.GENERATION_ENDED, chatLength => {
    rt.stGenerating = false;
    if (rt.quietDepth > 0) return;
    const idx = typeof chatLength === 'number' && chatLength > 0 ? chatLength - 1 : (ctx.chat || []).length - 1;
    if (idx >= 0) setTimeout(() => processReply(idx), 80);
    else setTimeout(refreshNextBar, 200);
});

registerCommands(ctx, handlers);

console.log('[yanyuantai] loaded');
