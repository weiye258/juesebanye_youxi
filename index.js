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
// 两个扩展都会往 body 挂 #mari-toolbar / #mari-panel / #mari-game / #mari-game-toggle 这批同名 id，
// 浏览器 getElementById 只认先挂载的那个：典型症状就是退出全屏游戏界面后，点「🎮 游戏界面」没反应。
// 处理方式：副本发现原版已经挂载（或启动后数到两套 DOM）时，不再挂自己的界面，只弹一个「一键停用原版」的提示。
let yyConflictShown = false;
function showDuoConflictModal() {
    if (yyConflictShown) return;
    yyConflictShown = true;
    console.warn('[yanyuantai] 检测到原版 marinara-engine 与副本同时启用（两套同名 DOM 会互相干扰），已暂停副本界面挂载');
    const paint = () => {
        if (document.getElementById('yanyuantai-conflict')) return;
        const box = document.createElement('div');
        box.id = 'yanyuantai-conflict';
        box.style.cssText = 'position:fixed;inset:0;z-index:2147483600;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(4,6,16,.74);backdrop-filter:blur(8px);font-family:system-ui,"Microsoft YaHei","PingFang SC",sans-serif;';
        box.innerHTML = `<div style="width:min(520px,100%);padding:22px 24px;border-radius:18px;background:linear-gradient(165deg,rgba(26,30,64,.98),rgba(9,11,26,.99));border:1px solid rgba(140,160,255,.35);box-shadow:0 24px 80px rgba(0,0,0,.6),0 0 60px -20px #6d8bff;color:#eef1ff;">
            <div style="font-size:12px;letter-spacing:.18em;color:#8fa2ff;font-weight:700;">YANYUANTAI · 冲突提示</div>
            <div style="margin:8px 0 10px;font-size:19px;font-weight:800;">检测到两个 Marinara 在同时运行</div>
            <div style="font-size:13px;line-height:1.75;color:#c3cbe8;">
                原版 <b style="color:#fff;">Marinara Engine (RP + GM)</b> 和副本 <b style="color:#fff;">言渊台 · Marinara 重构版</b> 都处于启用状态。<br>
                两套界面会抢占同一个悬浮按钮和全屏游戏窗口，所以会出现「退出游戏界面后，点 🎮 游戏界面进不去」。<br><br>
                推荐只保留<b style="color:#fff;">言渊台副本</b>（新皮肤与后续重构都在它这边）。点下面按钮后，原版会被放进「已停用」列表（不会删除，随时可在扩展管理里重新勾选），页面自动刷新。
            </div>
            <div id="yanyuantai-conflict-note" style="display:none;margin-top:10px;font-size:12px;line-height:1.6;color:#ffb4c0;"></div>
            <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:18px;flex-wrap:wrap;">
                <button type="button" id="yanyuantai-conflict-later" style="padding:8px 14px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.05);color:#c3cbe8;font-size:13px;cursor:pointer;">暂不处理，继续用原版</button>
                <button type="button" id="yanyuantai-conflict-fix" style="padding:8px 16px;border-radius:10px;border:1px solid transparent;background:linear-gradient(135deg,#5b7cff,#9a6bff 55%,#35e0c2);color:#080b18;font-size:13px;font-weight:800;cursor:pointer;">停用原版 · 启用言渊台（刷新页面）</button>
            </div>
        </div>`;
        document.body.appendChild(box);
        const note = box.querySelector('#yanyuantai-conflict-note');
        box.querySelector('#yanyuantai-conflict-later').addEventListener('click', () => box.remove());
        const fixBtn = box.querySelector('#yanyuantai-conflict-fix');
        fixBtn.addEventListener('click', async () => {
            fixBtn.disabled = true;
            fixBtn.style.opacity = '.7';
            fixBtn.textContent = '正在保存设置…';
            try {
                disableLegacyAndEnableCopy(extension_settings);
                if (typeof saveSettingsNow === 'function') await saveSettingsNow();
                if (typeof saveSettingsDebounced === 'function') saveSettingsDebounced();
            } catch (err) {
                console.warn('[yanyuantai] 保存冲突修复设置失败', err);
                note.style.display = '';
                note.textContent = '保存设置失败：' + (err && err.message ? err.message : err) + '。也可以手动到酒馆「扩展 → 管理扩展」里取消勾选 Marinara Engine (RP + GM)，再刷新页面。';
                fixBtn.disabled = false;
                fixBtn.style.opacity = '';
                fixBtn.textContent = '停用原版 · 启用言渊台（刷新页面）';
                return;
            }
            fixBtn.textContent = '已保存，正在刷新…';
            // 留一点时间让 debounced 保存也落盘（若 saveSettings 当时还没 ready，会走防抖路径）
            setTimeout(() => location.reload(), 1600);
        });
    };
    if (document.body) paint(); else document.addEventListener('DOMContentLoaded', paint, { once: true });
}

// 副本加载时如果原版已经先挂载了界面（原版 loading_order 更小，正常都会先到），直接停在这里：
// 后续的 createUI / gameUI.mount / 事件注册全部不执行，避免产生第二套同名 DOM。
if (document.getElementById('mari-toolbar') || document.getElementById('mari-game')) {
    showDuoConflictModal();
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
// 应用界面皮肤（在挂载任何 UI 之前先写 <html data-yy-theme>，避免首屏闪烁）
try { applyTheme(settings.uiTheme); } catch (_) { /* ignore */ }
settings.presetWidgets = Array.isArray(savedExtSettings.presetWidgets) ? savedExtSettings.presetWidgets.slice() : [];
// 扮演模式不再硬编码字数上限：旧版默认的 600 tokens 迁成 0（不限制，跟随酒馆 / 模型自己的回复长度；篇幅交给提示词控制）。
if (!settings.roleplayReplyUnlimitedMigrated) {
    if (Number(settings.roleplayReplyTokens) === 600 || settings.roleplayReplyTokens == null) settings.roleplayReplyTokens = 0;
    settings.roleplayReplyUnlimitedMigrated = true;
    try { if (typeof saveSettingsDebounced === 'function') saveSettingsDebounced(); } catch (_) { /* ignore */ }
}
// 预置控件库首次迁移：把插件内置的通用控件（风险值 / 背包 / 好感欲望 / 倒计时 / 线索 / 家庭户型图 / 节点地图）放进库，不等聊天记录。
if (!settings.presetWidgetsSeeded) {
    const seenKeys = new Set(settings.presetWidgets.map(w => `${String((w && w.type) || '')}|${String((w && (w.label || w.id)) || '').trim()}`));
    const seenIds = new Set(settings.presetWidgets.map(w => String((w && w.id) || '')));
    for (const w of defaultPresetWidgets()) {
        const key = `${String(w.type || '')}|${String(w.label || w.id || '').trim()}`;
        if (seenKeys.has(key)) continue;
        let id = w.id;
        let n = 2;
        while (seenIds.has(id)) id = `${w.id}_${n++}`;
        w.id = id;
        seenKeys.add(key);
        seenIds.add(id);
        settings.presetWidgets.push(w);
    }
    settings.presetWidgetsSeeded = true;
    try { saveSettings(); } catch (_) { /* ignore */ }
}
// 一次性清理：早期版本会自动把会话/世界生成的无提示词控件同步进预置库，导致库里混入不属于当前游戏、也没有生成逻辑的脏控件。
// 只清一次；之后预置库只通过设置页/控件库手动增删改，不再自动从会话导入。
if (!settings.presetWidgetsJunkCleaned) {
    settings.presetWidgets = settings.presetWidgets.filter(w => w && String(w.prompt || '').trim());
    settings.presetWidgetsJunkCleaned = true;
    try { saveSettings(); } catch (_) { /* ignore */ }
}
// 事件规则插件作为新增预置控件补进已有用户的预置库（只补一次；之后用户自己删了就不再塞回来）
if (!settings.presetWidgetsRulesSeeded) {
    const ruleDef = defaultPresetWidgets().find(w => w && w.type === 'rules');
    if (ruleDef && !settings.presetWidgets.some(w => w && w.type === 'rules')) {
        let id = ruleDef.id;
        let n = 2;
        const ids = new Set(settings.presetWidgets.map(w => String((w && w.id) || '')));
        while (ids.has(id)) id = `${ruleDef.id}_${n++}`;
        ruleDef.id = id;
        settings.presetWidgets.push(ruleDef);
    }
    settings.presetWidgetsRulesSeeded = true;
    try { saveSettings(); } catch (_) { /* ignore */ }
}
// 作息调度台预置控件补进已有用户的预置库（只补一次；之后用户自己删了就不再塞回来）
if (!settings.presetWidgetsScheduleSeeded) {
    const schedDef = defaultPresetWidgets().find(w => w && w.type === 'schedule');
    if (schedDef && !settings.presetWidgets.some(w => w && w.type === 'schedule')) {
        let id = schedDef.id;
        let n = 2;
        const ids = new Set(settings.presetWidgets.map(w => String((w && w.id) || '')));
        while (ids.has(id)) id = `${schedDef.id}_${n++}`;
        schedDef.id = id;
        settings.presetWidgets.push(schedDef);
    }
    settings.presetWidgetsScheduleSeeded = true;
    try { saveSettings(); } catch (_) { /* ignore */ }
}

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
function hasGameScreenMode(st) { return !!st && (st.mode === 'game' || st.mode === 'roleplay'); }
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

// 我们在后台调用的静默生成（世界生成 / 开场 / 润色）：期间不让 GENERATION_ENDED / MESSAGE_RECEIVED 把旧消息当新回复解析。

// 把「最终发给模型的消息」存进 quietCaptured（只在插件自己的静默生成期间记录；Chat Completion 接口给 messages 数组，Text Completion 给整段 prompt）
function captureFinalRequest(role, text) {
    if (rt.quietDepth <= 0) return;
    if (role === 'chat') {
        if (!Array.isArray(text)) return;
        rt.quietCaptured = text.map(m => ({
            role: String((m && m.role) || ''),
            content: typeof (m && m.content) === 'string' ? m.content : JSON.stringify(m && m.content != null ? m.content : ''),
        }));
    } else if (role === 'prompt') {
        if (typeof text !== 'string') return;
        rt.quietCaptured = [{ role: 'text', content: text }];
    }
}

// 给「日志」页里的一次模型调用起个中文名
function llmLogKind(quietName) {
    const n = String(quietName || '');
    if (n.includes('开场')) return '开场场景';
    if (n.includes('玩家回合')) return '玩家回合';
    if (n.includes('下一步')) return '让主持人继续';
    if (n.includes('重绘地图')) return '重绘地图';
    if (n.includes('战斗')) return '战斗遭遇';
    if (n.includes('世界蓝图')) return '世界生成';
    if (n.includes('润色')) return '世界观润色';
    if (n.includes('导演')) return '导演指令';
    return '语言模型调用';
}

// 估算一条消息 / 一段文本的 tokens（用酒馆自带分词器；不同模型分词有差异，界面上会标「估算」）
async function estimateTokens(text) {
    const s = String(text == null ? '' : text);
    if (!s) return 0;
    try {
        const n = await getTokenCountAsync(s);
        return Number.isFinite(n) ? Math.round(n) : null;
    } catch (_) { return null; }
}

// 估算「缓存命中」的输入 tokens：和同一聊天的上一次请求相比，开头完全相同的消息 / 文字前缀算命中（平台的上下文缓存按前缀命中）
// 说明：这是按我们发给模型的内容估的，平台实际缓存命中量以账单为准
const lastLlmRequest = new Map(); // chatId -> messages[]
async function estimateCachedTokens(cur, prev) {
    if (!Array.isArray(cur) || !Array.isArray(prev) || !prev.length) return null;
    let sum = 0;
    const n = Math.min(cur.length, prev.length);
    for (let i = 0; i < n; i++) {
        const a = cur[i] || {}, b = prev[i] || {};
        if (String(a.role || '') !== String(b.role || '')) break;
        const sa = String(a.content == null ? '' : a.content);
        const sb = String(b.content == null ? '' : b.content);
        if (sa === sb) {
            const t = await estimateTokens(sa);
            if (t == null) return null;
            sum += t + 4; // 和 promptTokens 一样加上每条消息的格式开销
            continue;
        }
        // 这条开始不一样了：只算开头相同的半截文字（比如同一个系统提示前缀 / 同一段历史）
        let k = 0;
        const m = Math.min(sa.length, sb.length);
        while (k < m && sa.charCodeAt(k) === sb.charCodeAt(k)) k++;
        if (k > 0) {
            const t = await estimateTokens(sa.slice(0, k));
            if (t == null) return null;
            sum += t;
        }
        break;
    }
    return sum;
}

// 每次静默生成结束后把「发给模型的消息 + 模型返回 + tokens」记进服务端日志（data/llm-logs/<chatId>.json）
async function recordLlmLog(opts, text, captured, durationMs, failure) {
    if (settings.llmLogEnabled === false) return;
    const chatId = currentChatId();
    if (!chatId) return;
    const hasCaptured = Array.isArray(captured) && captured.length > 0;
    let messages = hasCaptured ? captured : null;
    if (!messages) {
        // 没捕获到（比如酒馆不是 Chat Completion 接口）→ 至少记下插件传给酒馆的提示词
        messages = [{ role: 'quietPrompt', content: String(opts.quietPrompt || '') || '（这次没有捕获到发往模型的内容）' }];
    }
    let promptTokens = null;
    try {
        let sum = 0;
        for (const m of messages) {
            const c = await estimateTokens(m.content);
            if (c == null) { sum = null; break; }
            sum += c + 4; // 每条消息的格式开销近似
        }
        promptTokens = sum;
    } catch (_) { promptTokens = null; }
    // 缓存命中估算：和同一聊天上一次请求比开头（页面刷新后从服务端日志里拿上一次的请求）
    let cachedTokens = null;
    try {
        if (hasCaptured) {
            let prev = lastLlmRequest.get(chatId) || null;
            if (!prev && api.llmLogList) {
                try {
                    const res = await api.llmLogList(chatId);
                    const ents = (res && res.entries) || [];
                    const last = ents[ents.length - 1];
                    if (last && last.request && Array.isArray(last.request.messages)) prev = last.request.messages;
                } catch (_) { /* ignore */ }
            }
            if (prev) cachedTokens = await estimateCachedTokens(messages, prev);
        }
        lastLlmRequest.set(chatId, messages);
    } catch (_) { cachedTokens = null; }
    const completionTokens = await estimateTokens(text);
    const totalTokens = (promptTokens != null && completionTokens != null) ? promptTokens + completionTokens : null;
    const entry = {
        kind: llmLogKind(opts.quietName),
        name: String(opts.quietName || '静默生成'),
        ts: new Date().toISOString(),
        durationMs: Number(durationMs) || 0,
        ok: !failure,
        error: failure ? String((failure && failure.message) || failure).slice(0, 500) : '',
        captured: hasCaptured,
        responseLength: Number(opts.responseLength) || null,
        promptChars: messages.reduce((n, m) => n + String(m.content || '').length, 0),
        promptTokens,
        cachedTokens,
        completionTokens,
        totalTokens,
        request: { messages },
        responseText: String(text == null ? '' : text),
    };
    try { await api.llmLogAppend(chatId, entry); try { if (rt.ui && typeof rt.ui.refreshLlmLog === 'function' && rt.ui.activeTab === 'log') rt.ui.refreshLlmLog(); } catch (_) { /* ignore */ } } catch (err) { console.warn('[yanyuantai] llm log append', err); }
}

function nowMs() {
    try { return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now(); } catch (_) { return Date.now(); }
}

async function quietGenerate(opts) {
    rt.quietDepth += 1;
    rt.quietCaptured = null;
    const t0 = nowMs();
    let out = '';
    let failure = null;
    try {
        out = await generateQuietPrompt(opts);
        return out;
    } catch (err) {
        failure = err;
        throw err;
    } finally {
        rt.quietDepth = Math.max(0, rt.quietDepth - 1);
        const ms = Math.round(nowMs() - t0);
        const captured = rt.quietCaptured;
        rt.quietCaptured = null;
        try { recordLlmLog(opts || {}, String(out == null ? '' : out), captured, ms, failure); } catch (err) { console.warn('[yanyuantai] llm log record', err); }
    }
}

// 旧聊天记录清理：把已经存进消息里的 [main] [smug] 等说话人标签收进 extra.mariStageText，
// 正文改成普通可读格式，并把原消息的标签源文本留给全屏叙述界面分段。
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

// ─── 开局流程（对齐 Marinara 原版 Start Game）：世界就绪后先出「开始游戏」全屏画面，
// 玩家点一下就开始自动生成开场叙事，不需要先打字；生成完自动解析标签并出场景图/人物头像。──
const dismissedStart = new Set();

function startScreenEligible() {
    if (!settings.enabled) return false; // 总开关关了就不弹开局「开始游戏」画面
    if (rt.openingBusy || !rt.state || rt.state.mode !== 'game') return false;
    const chatId = currentChatId();
    if (!chatId || dismissedStart.has(chatId)) return false;
    const w = rt.state.world || {};
    if (!w.name && !(w.locations || []).length) return false;
    if ((Number(rt.state.active && rt.state.active.turnNumber) || 0) > 0) return false;
    const msgs = (ctx.chat || []).filter(m => m && !m.is_system);
    // 只有空聊天或仅角色问候语时才显示开始画面；一旦有玩家/主持人的消息就不再显示
    return msgs.length <= 1;
}

function maybeShowStartScreen() {
    if (!startScreenEligible()) { hideStartScreen(); return; }
    const chatId = currentChatId();
    showStartScreen(rt.state, {
        onStart: async () => {
            rt.openingBusy = true;
            try {
                showToast('正在生成开场场景…');
                await generateOpeningMessage(chatId);
            } finally {
                rt.openingBusy = false;
                dismissedStart.add(chatId);
                // 开始画面关掉后再进全屏游戏界面：开场那条旁白从头逐段播放
                setTimeout(() => { try { rt.gameScreenDismissed = false; syncGameScreen({ playLatest: true }); } catch (_) { /* ignore */ } }, 80);
            }
        },
        onSkip: async () => {
            dismissedStart.add(chatId);
            try {
                const r = await api.clearOpening(chatId);
                if (r && r.state) { rt.state = r.state; rt.ui.render(rt.state, rt.recentEvents); }
            } catch (_) { /* ignore */ }
        },
        onOpenPresets: () => openPromptPresetsModal(),
        onOpenWidgets: () => { try { rt.ui.openWidgetList(); } catch (err) { showToast('打开控件提示词失败：' + (err && err.message ? err.message : err)); } },
    });
}

async function generateOpeningMessage(chatId) {
    // 生成前先给当前状态拍一份快照（key = 即将写入的旁白消息序号），供「记录」里删除 / 重新生成时回退数值
    try {
        const c0 = getContext();
        const snapKey = Array.isArray(c0.chat) ? c0.chat.length : -1;
        if (snapKey >= 0) await api.turnSnapshot(chatId, snapKey);
    } catch (err) { console.warn('[yanyuantai] turn snapshot', err); }
    // 用酒馆的静默生成写开场（不依赖聊天里有没有消息），拿到文本后作为主持人消息写入群聊记录。
    const rawText = String(await quietGenerate({
        quietPrompt: presetTpl('openingQuietPrompt', {}) || '现在请写本游戏的开场场景（第 0 回合的第一段主持人叙事）：严格按 <opening_scene>、世界观与在场角色设定直接开写，不要询问玩家，不要写玩家的台词或行动，结尾留出让玩家行动的时机。只输出正文与主持人标签。',
        quietName: 'Marinara 开场场景',
        responseLength: 4096,
        skipWIAN: true,
        removeReasoning: true,
    }) || '').trim();
    if (!rawText) throw new Error('模型没有返回开场内容（请检查模型连接 / 最大回复长度）');
    if (currentChatId() !== chatId) throw new Error('聊天已切换，开场未写入');
    // 先解析再写入聊天：避免解析失败 / 酒馆 DOM 渲染报错时把原始标签和未生成的选项留在记录里
    let res = null;
    let procErr = null;
    try {
        res = await preProcessGeneratedText(chatId, rawText);
    } catch (err) {
        procErr = err;
        console.warn('[yanyuantai] opening process failed', err);
    }
    let text = res ? String(res.text || '') : stripKnownTagsFallback(rawText);
    if (!text.trim()) text = '（开场场景已生成）';
    const c = getContext();
    const extra = { marinara_opening: true, mariTurn: { kind: 'opening' } };
    if (res) {
        extra.mariProcessed = true;
        if (res.stageText) extra.mariStageText = res.stageText;
        if (Array.isArray(res.choices) && res.choices.length) extra.mariChoices = res.choices.slice(0, 8);
    } else {
        extra.mariProcessError = String((procErr && procErr.message) || procErr || '处理失败');
        extra.mariRawText = rawText;
        const fc = extractFallbackChoices(rawText);
        if (fc.length) extra.mariChoices = fc;
    }
    // 开场是主持人 / 旁白的叙事，不是某个角色说的话：署名「旁白」而不是群聊第一个成员
    const msg = {
        name: '旁白',
        is_user: false,
        is_system: false,
        send_date: new Date().toLocaleString(),
        mes: text,
        swipes: [text],
        swipe_id: 0,
        swipe_info: [],
        extra,
    };
    c.chat.push(msg);
    try { addOneMessage(msg); } catch (err) { console.warn('[yanyuantai] addOneMessage', err); }
    try { await c.saveChat(); } catch (_) { /* ignore */ }
    const idx = c.chat.length - 1;
    if (res) {
        await applyProcessedResult(chatId, idx, rawText, res);
    } else {
        showToast(`标签处理失败：${(procErr && procErr.message) || '未知错误'}`);
        try { rt.ui.render(rt.state, rt.recentEvents); } catch (_) { /* ignore */ }
        try { refreshNextBar(); } catch (_) { /* ignore */ }
        try { if (rt.gameUI) rt.gameUI.onMessageProcessed(chatId); } catch (_) { /* ignore */ }
    }
    return { idx };
}

// ─── 「▶ 下一步」剧情流（对齐 Marinara 原版：点击选项/继续 → 故事一直往下走）──
// 两条路：① 主持人每回合结尾给 [choices: "A"|"B"|"C"] → 渲染成可点按钮，点一下 = 把这句当成玩家行动发出去；
// ② 「让主持人继续（不用输入）」→ 静默生成一段主持人叙事（署名旁白）写进群聊并解析，玩家不输入剧情也继续走。
const DEFAULT_NEXT_TURN_PROMPT = '【下一步】玩家这一回合没有输入行动。请主持人按当前场景、在场角色的动机和进行中的任务，把剧情自然往下推进一步：让角色自己行动、让局势发生变化或抛出新的波澜，写出这一段叙事；照常输出追踪标签（包括需要时的掷骰），结尾用 [choices: ...] 给出玩家的下一步选项。不要替玩家写台词或决定，也不要复述上一段。';

const DEFAULT_PLAYER_TURN_PROMPT = '【玩家行动】玩家本回合的行动：「{{action}}」。请主持人（GM）接着写这一回合：先写玩家行动带来的场景变化与后果，再写在场角色的反应、动作和神态（该参演的角色自然参演）；照常输出追踪标签（有风险 / 不确定就主动掷骰），结尾用 [choices: ...] 给出玩家的下一步选项。不要替玩家决定额外的行动或台词，不要复述上一段。';

const DEFAULT_ROLEPLAY_TURN_PROMPT = '【扮演模式 · 即时回应】玩家刚才：「{{action}}」。只写此刻能感知到玩家这一举动的角色（严格按 <perception_map> 里各自的感知判断：没看见也没听见的角色不要反应、不要知道）。如果玩家提到某个角色在某房间（例如“爸爸在客厅”），必须先用 [char: who="角色名" location="房间名"] 把他放对位置，不要默认带进玩家房间。按当前提示词设定的篇幅与风格，立刻给出反应：优先写 [角色名] [main] [表情]: 台词，需要时加一行 [角色名] [action]: 动作。不要替玩家行动或说话，不要总结前情；有位置 / 心情 / 控件变化时照常输出追踪标签。';

const DEFAULT_ROLEPLAY_CONTINUE_PROMPT = '【扮演模式 · 推进】玩家没有输入新动作。按当前提示词设定的篇幅与风格，挑一个离玩家最近、或当前最紧张的角色做一个自主动作 / 反应，推进一小步（[角色名] 台词行，必要时加一行动作）。只能使用 <perception_map> 里该角色能感知到的信息；不要替玩家行动。';

function nextTurnPrompt() {
    const custom = String(settings.nextTurnPrompt || '').trim();
    return custom || DEFAULT_NEXT_TURN_PROMPT;
}

function playerTurnPrompt(action) {
    const custom = String(settings.playerTurnPrompt || '').trim();
    const tpl = custom || DEFAULT_PLAYER_TURN_PROMPT;
    return tpl.replace(/\{\{action\}\}/g, String(action || ''));
}

function roleplayTurnPrompt(action) {
    const custom = String(settings.roleplayTurnPrompt || '').trim();
    const tpl = custom || DEFAULT_ROLEPLAY_TURN_PROMPT;
    return tpl.replace(/\{\{action\}\}/g, String(action || ''));
}

function roleplayContinuePrompt() {
    const custom = String(settings.roleplayContinuePrompt || '').trim();
    return custom || DEFAULT_ROLEPLAY_CONTINUE_PROMPT;
}

const DEFAULT_MAP_REGEN_PROMPT = '【重绘地图】请根据当前世界设定与剧情进度，为当前区域重新规划地点节点地图：先用一句简短旁白带过（不要替玩家行动），然后输出若干 [map_update: new_location="地点名" connected_to="已连接的地点名" node_emoji="🏠"] 标签，把当前区域该有的地点（家、各个房间、周边街道、常去的场所等）补全并连成一张合理的地图（已存在的地点直接连接，不要重复创建）；结尾照常用 [choices: ...] 给出玩家的下一步选项。';
const DEFAULT_COMBAT_PROMPT = '【战斗 / 冲突遭遇】不要等待玩家行动：立刻在当前场景引入一场符合本游戏题材、尺度与热度的紧张遭遇（可以是对峙、逼问、冲突，或情欲上的强势突进，按世界观与尺度来写）。先写叙事铺垫在场角色的反应，再用 [state: combat] 标记进入战斗 / 对抗状态，并在开头或结尾用 [choices: ...] 让玩家选择如何应对；照常输出追踪标签与需要时的掷骰，不要替玩家决定行动。';

function mapRegenPrompt() {
    return String(settings.mapRegenPrompt || '').trim() || DEFAULT_MAP_REGEN_PROMPT;
}
function combatPrompt() {
    return String(settings.combatPrompt || '').trim() || DEFAULT_COMBAT_PROMPT;
}

// 主持模式统一走这一条：① 玩家没输入（「让主持人继续」）→ 推动剧情；② 玩家点了选项 / 打了字（playerAction）→ 写这一回合的后果；③ 导演指令（directive：重绘地图 / 战斗遭遇）。
// 都是：静默生成一段主持人叙事（4096 tokens，不受酒馆全局「回复长度」300 的限制）→ 写成群聊里署名「旁白」的一条消息 → 解析标签/骰子/选项。
async function generateContinueMessage(chatId, opts = {}) {
    const action = opts.playerAction ? String(opts.playerAction).trim() : '';
    const directive = opts.directive ? String(opts.directive).trim() : '';
    const isRoleplay = !!(rt.state && rt.state.mode === 'roleplay');
    const prompt = directive || (action
        ? (isRoleplay ? roleplayTurnPrompt(action) : playerTurnPrompt(action))
        : (isRoleplay ? roleplayContinuePrompt() : nextTurnPrompt()));
    // 扮演模式的输出上限：0 = 不限制（跟随酒馆 / 模型自己的「回复长度」），篇幅交给提示词控制，不再硬编码压到 600。
    const rpLimitRaw = Number(settings.roleplayReplyTokens);
    const roleplayTokens = Number.isFinite(rpLimitRaw) && rpLimitRaw > 0 ? Math.max(128, Math.min(32768, Math.round(rpLimitRaw))) : 0;
    // 生成前先给当前状态拍一份快照（key = 即将写入的旁白消息序号），供「记录」里删除 / 重新生成时回退数值
    try {
        const c0 = getContext();
        const snapKey = Array.isArray(c0.chat) ? c0.chat.length : -1;
        if (snapKey >= 0) await api.turnSnapshot(chatId, snapKey);
    } catch (err) { console.warn('[yanyuantai] turn snapshot', err); }
    const text = String(await quietGenerate({
        quietPrompt: prompt,
        quietName: directive ? (opts.directiveName || 'Marinara 导演') : (action ? (isRoleplay ? 'Marinara 扮演回应' : 'Marinara 玩家回合') : (isRoleplay ? 'Marinara 扮演推进' : 'Marinara 下一步')),
        responseLength: isRoleplay ? (roleplayTokens > 0 ? roleplayTokens : null) : Math.max(512, Number(settings.gameReplyTokens) || 4096),
        skipWIAN: true,
        removeReasoning: true,
    }) || '').trim();
    if (!text) throw new Error('模型没有返回内容（请检查模型连接 / 最大回复长度）');
    if (currentChatId() !== chatId) throw new Error('聊天已切换，本回合未写入');
    // 先让引擎解析文本（拿干净正文、选项、新状态），再写入聊天：
    // 这样即使酒馆 addOneMessage / DOM 渲染报错，也不会在记录里留下未解析的 [choices]/[skill_check] 原始标签。
    let res = null;
    let procErr = null;
    try {
        res = await preProcessGeneratedText(chatId, text, { playerAction: action });
    } catch (err) {
        procErr = err;
        console.warn('[yanyuantai] turn pre-process failed', err);
    }
    let cleaned = res ? String(res.text || '') : stripKnownTagsFallback(text);
    if (!cleaned.trim()) cleaned = opts.fallbackText || '（主持人调整了当前场景）';
    const c = getContext();
    const turnMeta = directive
        ? Object.assign({ kind: 'directive', directive: opts.directiveKind || 'map' }, opts.turnMeta || {})
        : action
            ? { kind: 'player', action, choice: !!opts.choice }
            : { kind: 'continue' };
    const extra = { marinara_continue: true, mariTurn: turnMeta };
    if (res) {
        extra.mariProcessed = true;
        if (res.stageText) extra.mariStageText = res.stageText;
        if (Array.isArray(res.choices) && res.choices.length) extra.mariChoices = res.choices.slice(0, 8);
    } else {
        extra.mariProcessError = String((procErr && procErr.message) || procErr || '处理失败');
        extra.mariRawText = text;
        const fc = extractFallbackChoices(text);
        if (fc.length) extra.mariChoices = fc;
    }
    const msg = {
        name: '旁白',
        is_user: false,
        is_system: false,
        send_date: new Date().toLocaleString(),
        mes: cleaned,
        swipes: [cleaned],
        swipe_id: 0,
        swipe_info: [],
        extra,
    };
    c.chat.push(msg);
    try { addOneMessage(msg); } catch (err) { console.warn('[yanyuantai] addOneMessage', err); }
    try { await c.saveChat(); } catch (_) { /* ignore */ }
    const idx = c.chat.length - 1;
    if (res) {
        await applyProcessedResult(chatId, idx, text, res);
    } else {
        showToast(`标签处理失败：${(procErr && procErr.message) || '未知错误'}`);
        try { rt.ui.render(rt.state, rt.recentEvents); } catch (_) { /* ignore */ }
        try { refreshNextBar(); } catch (_) { /* ignore */ }
        try { if (rt.gameUI) rt.gameUI.onMessageProcessed(chatId); } catch (_) { /* ignore */ }
    }
    return { idx };
}


// 全屏游戏界面「■ 打断」：中止当前这一轮生成（退出生成后可以重新输入你的行动）
function interruptGeneration() {
    if (!rt.stGenerating && !rt.nextBusy && !rt.openingBusy) return;
    rt.interruptedByPlayer = true;
    try {
        const stopped = stopGeneration();
        showToast(stopped ? '已打断本轮生成，可以重新输入你的行动了' : '已请求打断本轮生成…');
    } catch (err) {
        showToast('打断失败：' + (err && err.message ? err.message : err));
    }
    if (rt.gameUI) { try { rt.gameUI.refresh(); } catch (_) { /* ignore */ } }
}

// 导演指令：全屏界面「🗺 再生成一张地图」「战斗」→ 让主持人用标签改地图 / 触发战斗遭遇
async function runDirective(kind, payload = {}) {
    const chatId = currentChatId();
    if (!chatId || !rt.state || !hasGameScreenMode(rt.state) || rt.nextBusy || rt.stGenerating || rt.openingBusy || rt.busy) return;
    if (!settings.enabled) { showToast('Marinara 已关闭'); return; }
    if (kind === 'story' && (!payload || !String(payload.prompt || '').trim())) return;
    rt.nextBusy = true;
    rt.interruptedByPlayer = false;
    if (rt.gameUI) rt.gameUI.setGenerating(true);
    refreshNextBar();
    try {
        if (kind === 'map') {
            showToast('正在让主持人重绘当前区域的地图…');
            await generateContinueMessage(chatId, {
                directive: mapRegenPrompt(),
                directiveKind: 'map',
                directiveName: 'Marinara 重绘地图',
                fallbackText: '（主持人重绘了当前区域的地图）',
            });
        } else if (kind === 'story') {
            showToast(`正在插入剧情：${payload.label || '剧情事件'}…`);
            await generateContinueMessage(chatId, {
                directive: payload.prompt,
                directiveKind: 'story',
                directiveName: payload.name || 'Marinara 剧情插入',
                fallbackText: payload.fallbackText || '（剧情发生了变化）',
                turnMeta: { injectText: payload.injectText || '', injectRoom: payload.injectRoom || '' },
            });
        } else {
            showToast('正在让主持人引入一场战斗 / 冲突遭遇…');
            await generateContinueMessage(chatId, {
                directive: combatPrompt(),
                directiveKind: 'combat',
                directiveName: 'Marinara 战斗遭遇',
                fallbackText: '（一场紧张的对峙逼近了）',
            });
        }
    } catch (err) {
        if (rt.interruptedByPlayer) showToast('已打断主持人');
        else showToast('生成失败：' + (err && err.message ? err.message : err));
        if (rt.gameUI) rt.gameUI.refresh();
    } finally {
        rt.nextBusy = false;
        rt.interruptedByPlayer = false;
        if (rt.gameUI) rt.gameUI.setGenerating(false);
        refreshNextBar();
    }
}

async function continueNextTurn() {
    const chatId = currentChatId();
    if (!chatId || !rt.state || !hasGameScreenMode(rt.state) || rt.nextBusy) return;
    if (!settings.enabled) { showToast('Marinara 已关闭'); return; }
    if (rt.stGenerating || rt.openingBusy) return;
    rt.nextBusy = true;
    rt.interruptedByPlayer = false;
    if (rt.gameUI) rt.gameUI.setGenerating(true);
    refreshNextBar();
    try {
        showToast(rt.state.mode === 'roleplay' ? '角色正在回应…' : '正在推进剧情下一步…');
        await generateContinueMessage(chatId);
    } catch (err) {
        if (rt.interruptedByPlayer) { showToast('已打断主持人，可以重新输入你的行动了'); if (rt.gameUI) rt.gameUI.refresh(); }
        else showToast('下一步生成失败：' + (err && err.message ? err.message : err));
    } finally {
        rt.nextBusy = false;
        rt.interruptedByPlayer = false;
        if (rt.gameUI) rt.gameUI.setGenerating(false);
        refreshNextBar();
    }
}

// 主持模式一次的「玩家回合」：把玩家这句作为玩家消息写进群聊记录，再让主持人（旁白）写一条完整回应。
// opts.choice=true 时玩家消息按原版 Marinara 的格式写成 `[choice: 选项文字]`（酒馆群聊 jsonl 照样完整保存历史）。
// 不走路馆自带的群聊回复，原因：① 群聊会给每个成员各生成一条（一回合变成两三段、骰子/选项重复）；
// ② 酒馆全局「回复长度」默认 300 tokens，推理模型可能把额度全花在思考上 → 存成空消息。
// 从玩家这句话里推断「谁在哪个房间」，先把角色位置补到地图上（不用等模型想起来写 [char]）。
// 例：「我和妈妈在卧室数钱，爸爸在客厅」→ 用角色卡别称把「妈妈/爸爸」对应到王秀兰/王建国，再写入位置。
function roleplayCharAliases(name) {
    const rawName = String(name || '').trim();
    const out = new Set([rawName]);
    if (rawName.length >= 3) out.add(rawName.slice(-2));
    try {
        const list = (getContext().characters || []);
        const card = list.find(c => c && String(c.name || '').trim() === rawName);
        const desc = String((card && (card.description || (card.data && card.data.description))) || '');
        const m = /(?:别名|别称)\s*[:：]\s*([^\r\n]+)/.exec(desc);
        if (m) {
            for (const part of m[1].split(/[，,、;；/]/)) {
                const a = part.trim().replace(/^[a-zA-Z]+/, '');
                if (a && a.length <= 8) out.add(a);
            }
        }
    } catch (_) { /* ignore */ }
    return Array.from(out).filter(Boolean).sort((a, b) => b.length - a.length);
}

function inferRoleplayActionLocations(action, chatId) {
    if (!rt.state || rt.state.mode !== 'roleplay' || !rt.state.hud || !Array.isArray(rt.state.hud.chars)) return [];
    const text = String(action || '').trim();
    if (!text) return [];
    const cfg = resolveHudHomeMapConfig(rt.state, settings);
    const chars = rt.state.hud.chars.filter(c => c && c.name && c.present !== false);
    if (!cfg.rooms.length || !chars.length) return [];
    const aliasMap = new Map(chars.map(c => [c.name, roleplayCharAliases(c.name)]));
    const allAliases = new Set();
    for (const arr of aliasMap.values()) for (const a of arr) allAliases.add(a);
    const roomTerms = [];
    for (const r of cfg.rooms) {
        for (const t of [r.name, ...(r.keywords || [])]) {
            const term = String(t || '').trim();
            if (term.length >= 2 && !allAliases.has(term)) roomTerms.push({ room: r, term });
        }
    }
    roomTerms.sort((a, b) => b.term.length - a.term.length);
    const clauses = text.split(/[，。；;！!？?\n]+/).map(s => s.trim()).filter(Boolean);
    const found = new Map();
    for (const clause of clauses) {
        if (!/(在|到|去|回|走进|进了|待在|躲在|坐在|躺在|趴在|靠着)/.test(clause)) continue;
        let room = null;
        for (const { room: r, term } of roomTerms) {
            if (clause.includes(term)) { room = r; break; }
        }
        if (!room && /卧室/.test(clause)) {
            room = cfg.rooms.find(r => r.id === 'parents' && /(爸|妈|父|母|主卧)/.test(clause))
                || cfg.rooms.find(r => r.id === 'mine') || null;
        }
        if (!room && /浴室|主卫/.test(clause)) room = cfg.rooms.find(r => r.id === 'bath') || null;
        if (!room && /厕所|卫生间/.test(clause)) room = cfg.rooms.find(r => r.id === 'toilet') || null;
        if (!room) continue;
        for (const c of chars) {
            const aliases = aliasMap.get(c.name) || [];
            const hit = aliases.find(a => clause.includes(a));
            if (!hit) continue;
            const idx = clause.indexOf(hit);
            const after = clause.slice(idx + hit.length);
            if (!/(在|到|去|回|走进|进了|待在|躲在|坐在|躺在|趴在|靠着)/.test(after)) continue;
            found.set(c.name, room.name);
        }
    }
    const out = Array.from(found.entries());
    return out;
}

async function playerTurn(text, chatId0, opts = {}) {
    const t = String(text || '').trim();
    if (!t) return;
    const chatId = chatId0 || currentChatId();
    if (!chatId || !rt.state || !hasGameScreenMode(rt.state)) return;
    if (!settings.enabled) { showToast('Marinara 已关闭'); return; }
    if (rt.nextBusy || rt.stGenerating || rt.openingBusy) return;
    rt.nextBusy = true;
    rt.interruptedByPlayer = false;
    hideNextBar();
    refreshNextBar();
    if (rt.gameUI) rt.gameUI.setGenerating(true);
    try {
        showToast(rt.state.mode === 'roleplay' ? '角色正在回应…' : '正在推进剧情…');
        if (rt.state.mode === 'roleplay') {
            // 先把「妈妈在卧室 / 爸爸在客厅」这类位置同步到角色追踪，避免位置空着导致地图画错
            const locHints = inferRoleplayActionLocations(t, chatId);
            for (const [name, roomName] of locHints) {
                try {
                    await api.updateChar(chatId, name, { location: roomName });
                    const c = (rt.state.hud.chars || []).find(x => x && x.name === name);
                    if (c) c.location = roomName;
                } catch (err) { console.warn('[yanyuantai] infer location', name, roomName, err); }
            }
            if (locHints.length) { try { rt.ui.render(rt.state, rt.recentEvents); } catch (_) { /* ignore */ } }
        }
        await sendMessageAsUser(opts.choice ? `[choice: ${t}]` : t);
        if (currentChatId() !== chatId) throw new Error('聊天已切换，本回合未写入');
        await generateContinueMessage(chatId, { playerAction: t, choice: !!opts.choice });
    } catch (err) {
        if (rt.interruptedByPlayer) { showToast('已打断主持人，可以重新输入你的行动了'); if (rt.gameUI) rt.gameUI.refresh(); }
        else showToast('这一步生成失败：' + (err && err.message ? err.message : err));
    } finally {
        rt.nextBusy = false;
        rt.interruptedByPlayer = false;
        if (rt.gameUI) rt.gameUI.setGenerating(false);
        refreshNextBar();
    }
}

// 点选项 = 玩家选了这行动（走 playerTurn，由主持人统一叙事）
function chooseNextTurn(text) {
    const t = String(text || '').trim();
    if (!t) return;
    if (rt.stGenerating || rt.nextBusy) return;
    if (!hasGameScreenMode(rt.state) || settings.gameAutoNarrate === false) {
        // 回退：像玩家自己打字一样发出去，走酒馆自带发送流程
        const box = document.getElementById('send_textarea');
        const sendBtn = document.getElementById('send_but');
        if (!box || !sendBtn) { showToast('没找到酒馆输入框，请手动输入这个选项：' + t); return; }
        hideNextBar();
        box.value = t;
        box.dispatchEvent(new Event('input', { bubbles: true }));
        box.dispatchEvent(new Event('change', { bubbles: true }));
        sendBtn.click();
        return;
    }
    // 对齐原版 Marinara：点选项 = 玩家消息写成 `[choice: 选项文字]`（酒馆群聊照样把整局历史存进 jsonl）
    playerTurn(t, undefined, { choice: true });
}

// ─── HUD 家庭户型图：随时插入剧情 ──────────────────────────────────────────────
// 点户型图上的「🎬 插入剧情」或任意房间 → 不用玩家先行动，立刻让主持人把指定事件写进当前回合并更新状态 / 选项。
function resolveHudInjectRoom(rooms, ref) {
    const r = String(ref || '').trim().toLowerCase();
    if (!r) return null;
    const list = Array.isArray(rooms) ? rooms : [];
    return list.find(x => String(x.id || '').toLowerCase() === r || String(x.name || '').toLowerCase() === r)
        || list.find(x => (x.keywords || []).some(k => r.includes(String(k).toLowerCase())))
        || null;
}

function buildHudInjectPrompt(cfg, eventText, room) {
    const si = cfg.storyInject || {};
    const cur = rt.state && rt.state.active ? String(rt.state.active.location || rt.state.active.whereYouAre || '') : '';
    const tpl = String(si.promptTemplate || '');
    return tpl
        .replace(/\{\{event\}\}/g, String(eventText || ''))
        .replace(/\{\{room\}\}/g, room ? String(room.name || '') : '')
        .replace(/\{\{current_location\}\}/g, cur);
}

async function runStoryInject(text, roomRef) {
    const t = String(text || '').trim();
    if (!t) { showToast('先写一段要插入的剧情'); return; }
    if (!settings.enabled) { showToast('Marinara 已关闭'); return; }
    if (!hasGameScreenMode(rt.state)) { showToast('只有主持模式 / 扮演模式才能插入剧情'); return; }
    const cfg = resolveHudHomeMapConfig(rt.state, settings);
    const si = cfg.storyInject || {};
    if (si.enabled === false) { showToast('HUD 插入剧情已在控件配置里关闭'); return; }
    if (rt.nextBusy || rt.stGenerating || rt.openingBusy || rt.busy) { showToast('还在写，等这一轮写完再插入剧情'); return; }
    const curLoc = rt.state.active ? String(rt.state.active.location || rt.state.active.whereYouAre || '') : '';
    const room = resolveHudInjectRoom(cfg.rooms, roomRef) || findHudHomeRoom(settings, curLoc, rt.state) || cfg.rooms[0] || null;
    const prompt = buildHudInjectPrompt(cfg, t, room);
    if (!prompt.trim()) return;
    await runDirective('story', {
        prompt,
        label: t.length > 18 ? `${t.slice(0, 18)}…` : t,
        name: si.directiveName || 'Marinara 剧情插入',
        fallbackText: si.fallbackText || '（剧情发生了变化）',
        injectText: t,
        injectRoom: room ? room.name : '',
    });
}

function closeHudMapInjectDialog() {
    if (rt.hudInjectModalEl) {
        try { rt.hudInjectModalEl.remove(); } catch (_) { /* ignore */ }
        rt.hudInjectModalEl = null;
    }
}

function openHudMapInjectDialog(roomRef) {
    if (!settings.enabled) { showToast('Marinara 已关闭'); return; }
    if (!hasGameScreenMode(rt.state)) { showToast('只有主持模式 / 扮演模式才能插入剧情'); return; }
    const cfg = resolveHudHomeMapConfig(rt.state, settings);
    const si = cfg.storyInject || {};
    if (si.enabled === false) { showToast('HUD 插入剧情已在控件配置里关闭'); return; }
    closeHudMapInjectDialog();
    const curLoc = rt.state.active ? String(rt.state.active.location || rt.state.active.whereYouAre || '') : '';
    const current = resolveHudInjectRoom(cfg.rooms, roomRef) || findHudHomeRoom(settings, curLoc, rt.state) || cfg.rooms[0];
    const e = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const mask = document.createElement('div');
    mask.className = 'mari-hmi-mask';
    mask.innerHTML = `<div class="mari-hmi-box" role="dialog" aria-modal="true">
        <div class="mari-hmi-head"><b>🎬 ${e(si.modalTitle || '随时插入剧情')}</b><button type="button" data-hmi="close" aria-label="关闭">✕</button></div>
        <div class="mari-hmi-body">
            <div class="mari-hmi-hint">不消耗玩家回合：主持人会立刻把这件事接进当前剧情，并照常更新人物位置、倒计时、数值和下一步选项。可在设置 → HUD 控件里点「HUD 家庭户型图」的 ✎，改它的 JSON 配置（<code>storyInject</code>）和提示词。</div>
            ${si.presets && si.presets.length ? `<div class="mari-hmi-presets">${si.presets.map((p, i) => `<button type="button" class="mari-hmi-preset" data-hmi-preset="${i}">${e(p.label)}</button>`).join('')}</div>` : ''}
            <div class="mari-hmi-row"><label>发生地点</label><select data-hmi="room">${cfg.rooms.map(r => `<option value="${e(r.id)}"${current && r.id === current.id ? ' selected' : ''}>${e(r.name)}</option>`).join('')}</select></div>
            <textarea class="mari-hmi-event" data-hmi="text" rows="4" placeholder="例如：父亲翻身醒了，在屋里喊了一声“谁在浴室？”"></textarea>
            <div class="mari-hmi-actions"><button type="button" data-hmi="cancel">取消</button><button type="button" class="primary" data-hmi="go">插入并续写</button></div>
        </div>
    </div>`;
    document.body.appendChild(mask);
    rt.hudInjectModalEl = mask;
    const box = mask.querySelector('.mari-hmi-box');
    const head = mask.querySelector('.mari-hmi-head');
    const ta = mask.querySelector('[data-hmi="text"]');
    const roomSel = mask.querySelector('[data-hmi="room"]');
    const goBtn = mask.querySelector('[data-hmi="go"]');
    const applyPreset = (idx) => {
        const p = si.presets && si.presets[idx];
        if (!p) return;
        ta.value = p.text || '';
        const target = resolveHudInjectRoom(cfg.rooms, p.room);
        if (target) roomSel.value = target.id;
        ta.focus();
    };
    if (si.presets && si.presets.length === 1) applyPreset(0);
    const closeBtn = mask.querySelector('[data-hmi="close"]');
    const cancelBtn = mask.querySelector('[data-hmi="cancel"]');
    if (closeBtn) closeBtn.addEventListener('click', closeHudMapInjectDialog);
    if (cancelBtn) cancelBtn.addEventListener('click', closeHudMapInjectDialog);
    mask.addEventListener('click', ev => { if (ev.target === mask) closeHudMapInjectDialog(); });
    mask.querySelectorAll('[data-hmi-preset]').forEach(btn => btn.addEventListener('click', () => applyPreset(Number(btn.getAttribute('data-hmi-preset')))));
    if (goBtn) goBtn.addEventListener('click', () => {
        const text = String(ta.value || '').trim();
        if (!text) { showToast('先写一段要插入的剧情'); ta.focus(); return; }
        const roomId = roomSel ? roomSel.value : '';
        closeHudMapInjectDialog();
        runStoryInject(text, roomId);
    });
    // 标题栏拖动（手机上也方便挪开输入），位置会记住
    const drag = makeDraggable(head, box, 'mari.winpos.hudinject');
    drag.restore();
    setTimeout(() => { try { ta.focus(); } catch (_) { /* ignore */ } }, 30);
}

document.addEventListener('click', e => {
    try {
        const btn = e.target && e.target.closest ? e.target.closest('[data-mari-hudmap-inject]') : null;
        if (btn) {
            e.preventDefault();
            e.stopPropagation();
            openHudMapInjectDialog();
            return;
        }
        const roomEl = e.target && e.target.closest ? e.target.closest('[data-mari-hm-room]') : null;
        if (roomEl) {
            e.preventDefault();
            e.stopPropagation();
            openHudMapInjectDialog(roomEl.getAttribute('data-mari-hm-room') || '');
        }
    } catch (_) { /* ignore */ }
}, true);

// 主持模式下拦截「输入框回车 / 点发送按钮」：不用酒馆自带群聊群发，改由主持人统一写一条旁白。
// （设置里「主持模式由主持人统一叙事」可关闭，关闭后走酒馆原生发送，只是回复长度由 CHAT_COMPLETION_SETTINGS_READY 兜底提升）
function gameTurnInterceptActive() {
    if (!settings.enabled || settings.gameAutoNarrate === false) return false;
    if (!rt.state || !hasGameScreenMode(rt.state)) return false;
    if (rt.nextBusy || rt.stGenerating || rt.openingBusy) return false;
    return currentChatId() === rt.state.chatId;
}
function takeTextareaForGameTurn() {
    const box = document.getElementById('send_textarea');
    if (!box) return '';
    const t = String(box.value || '').trim();
    if (!t) return '';
    if (t.startsWith('/')) return ''; // 斜杠命令交还酒馆
    box.value = '';
    box.dispatchEvent(new Event('input', { bubbles: true }));
    return t;
}
document.addEventListener('click', e => {
    try {
        if (!gameTurnInterceptActive()) return;
        const el = e.target && e.target.closest ? e.target.closest('#send_but') : null;
        if (!el || el.disabled) return;
        const t = takeTextareaForGameTurn();
        if (!t) return; // 空输入（比如「继续」按钮）不拦
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        playerTurn(t);
    } catch (_) { /* ignore */ }
}, true);
document.addEventListener('keydown', e => {
    try {
        if (e.key !== 'Enter' || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return;
        const el = e.target;
        if (!el || el.id !== 'send_textarea') return;
        if (!gameTurnInterceptActive()) return;
        const t = takeTextareaForGameTurn();
        if (!t) return;
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        playerTurn(t);
    } catch (_) { /* ignore */ }
}, true);

// ─── 「记录」弹窗里的「重新生成这一轮 / 删除这一轮及之后」 ───
// info = { type: 'regen' | 'delete', aiIndex, startIndex }
// 流程：① 服务端把状态回退到这一轮之前的快照（好感 / 欲望 / 时间 / 地图 / 任务 / 控件…全部回去）
//       ② 把这一轮及之后的酒馆消息从聊天里删掉（聊天记录总是连续的，不留半截）
//       ③ 如果是「重新生成」：按这一轮原来的输入（玩家行动 / 让主持人继续 / 开场 / 重绘地图 / 战斗）重跑一次
async function handleHistoryAction(info) {
    const chatId = currentChatId();
    if (!chatId || !rt.state || !hasGameScreenMode(rt.state)) { showToast('只有主持模式 / 扮演模式才有记录管理'); return; }
    if (rt.nextBusy || rt.stGenerating || rt.openingBusy || rt.busy) { showToast('还在写，等这一轮写完再操作'); return; }
    const chat = ctx.chat || [];
    const type = info && info.type === 'regen' ? 'regen' : 'delete';
    const aiIndex = Number(info && info.aiIndex);
    const startIndex = Number(info && info.startIndex);
    if (!Number.isFinite(startIndex) || startIndex < 0 || startIndex >= chat.length) return;
    const aiMsg = aiIndex >= 0 && aiIndex < chat.length ? chat[aiIndex] : null;
    const meta = aiMsg && aiMsg.extra && aiMsg.extra.mariTurn ? aiMsg.extra.mariTurn : null;
    let userText = '';
    if (aiMsg && aiMsg.is_user) userText = String(aiMsg.mes || '').trim();
    else if (aiIndex > startIndex && chat[startIndex] && chat[startIndex].is_user) userText = String(chat[startIndex].mes || '').trim();

    // ① 回退状态（没有该序号的快照 → 不改数值，下面会提示）
    let rolledBack = false;
    try {
        const rb = await api.turnRollback(chatId, aiIndex >= 0 ? aiIndex : startIndex);
        if (rb && rb.rolledBack && rb.state) { rt.state = rb.state; rolledBack = true; }
    } catch (err) { console.warn('[yanyuantai] turn rollback', err); }

    // ② 删除聊天记录：从最后一条往前删，保证消息序号不偏移
    for (let i = chat.length - 1; i >= startIndex; i--) {
        try {
            if (typeof ctx.deleteMessage === 'function') await ctx.deleteMessage(i);
            else chat.splice(i, 1);
        } catch (err) { console.warn('[yanyuantai] deleteMessage', err); break; }
    }
    if (ctx.chat && ctx.chat.length > startIndex) {
        // 兜底（DOM 里找不到那条消息时 deleteMessage 会直接返回）：直接截断数组并让酒馆重载聊天
        try {
            ctx.chat.splice(startIndex);
            await ctx.saveChat();
            if (typeof ctx.reloadCurrentChat === 'function') await ctx.reloadCurrentChat();
        } catch (err) { console.warn('[yanyuantai] truncate chat', err); }
    } else {
        try { await ctx.saveChat(); } catch (_) { /* ignore */ }
    }
    try { refreshNextBar(); } catch (_) { /* ignore */ }
    try { rt.ui.render(rt.state, rt.recentEvents); } catch (_) { /* ignore */ }
    try { if (rt.gameUI) rt.gameUI.syncFromChat({ static: true }); } catch (_) { /* ignore */ }

    if (type === 'delete') {
        showToast(rolledBack ? '已删除这一轮及之后的记录，数值已回退到这一轮之前' : '已删除这一轮及之后的记录（这条旧记录没有数值快照，数值没有回退）');
        return;
    }
    if (currentChatId() !== chatId) return;

    // ③ 重新生成：按这一轮原来的输入类型重跑
    if (meta && meta.kind === 'opening') {
        rt.openingBusy = true;
        try {
            showToast('正在重新生成开场…');
            await generateOpeningMessage(chatId);
        } catch (err) {
            showToast('重新生成开场失败：' + (err && err.message ? err.message : err));
        } finally { rt.openingBusy = false; }
        return;
    }
    if (meta && meta.kind === 'directive') {
        if (meta.directive === 'story' && meta.injectText) {
            await runStoryInject(meta.injectText, meta.injectRoom || '');
            return;
        }
        await runDirective(meta.directive === 'combat' ? 'combat' : 'map');
        return;
    }
    if (meta && meta.kind === 'player') {
        await playerTurn(String(meta.action || ''), chatId, { choice: !!meta.choice });
        return;
    }
    if ((!meta || meta.kind === 'continue') && userText) {
        // 旧记录没有 mariTurn：前面有玩家消息就当成玩家回合重来
        const m = /^\[choice\s*[:：]\s*([\s\S]*?)\]\s*$/i.exec(userText);
        await playerTurn(m ? m[1].trim() : userText, chatId, { choice: !!m });
        return;
    }
    await continueNextTurn();
}

// 最新一条 AI 消息（如果最后一条是玩家消息说明还没回复 → 不显示下一步栏）
function latestAiMessageIndex() {
    const chat = ctx.chat || [];
    for (let i = chat.length - 1; i >= 0; i--) {
        const m = chat[i];
        if (!m || m.is_system) continue;
        if (m.is_user) return -1;
        return i;
    }
    return -1;
}

function refreshNextBar() {
    try {
        const chatId = currentChatId();
        if (!chatId || !rt.state || rt.state.mode === 'conversation' || !settings.enabled || settings.showNextBar === false) { hideNextBar(); return; }
        if (isStartScreenOpen() || rt.openingBusy) { hideNextBar(); return; }
        const idx = latestAiMessageIndex();
        if (idx < 0) { hideNextBar(); return; }
        const msg = ctx.chat[idx];
        const choices = (msg.extra && Array.isArray(msg.extra.mariChoices)) ? msg.extra.mariChoices : [];
        showNextBar({
            choices,
            mode: rt.state.mode,
            busy: rt.nextBusy,
            generating: rt.stGenerating,
            onChoose: chooseNextTurn,
            onContinue: continueNextTurn,
        });
    } catch (err) { console.warn('[yanyuantai] next bar', err); }
}

// ─── 场景资源自动生成（对齐 Marinara 的 generate-assets）：每回合后自动出场景背景图 / 战斗场景图 / NPC 头像 ───
// 免费文生图接口每 45 秒只能出 1 张（402 FREE_LIMIT），所以做成排队：服务端一次最多出 1 张，
// 返回 pending + retryAfterMs，前端到点再请求下一张，直到本回合该出的图都出来（最多追 8 次）。
const assetsBusy = new Set();
const assetsQueued = new Map();
const assetsRetry = new Map(); // chatId -> { timer, count, bg }

function assetKindLabel(g) {
    return g.kind === 'npc' ? `头像·${g.name}` : g.kind === 'combat' ? '战斗场景图' : '场景背景图';
}

function maybeAutoAssets(chatId, res, retryCount = 0) {
    if (!settings.enabled || !settings.autoAssets || !chatId) return;
    if (!rt.state || rt.state.mode !== 'game') return;
    // 新回合的请求会取消上一轮还在排队的定时重试，避免旧场景把新场景图覆盖回去
    if (retryCount === 0 && assetsRetry.has(chatId)) {
        clearTimeout(assetsRetry.get(chatId).timer);
        assetsRetry.delete(chatId);
    }
    const bg = res && res.scene && res.scene.bg ? String(res.scene.bg) : '';
    if (assetsBusy.has(chatId)) {
        assetsQueued.set(chatId, bg);
        return;
    }
    assetsBusy.add(chatId);
    (async () => {
        let again = null;
        try {
            const r = await api.generateAssets(chatId, { bg, maxNpc: retryCount > 0 ? 1 : 2 });
            if (r && r.state) rt.state = r.state;
            const gens = (r && r.generated) || [];
            if (gens.length) {
                showToast('🎨 已自动生成：' + gens.map(assetKindLabel).join('、'));
                if (gens.some(g => g.kind === 'scene' || g.kind === 'combat') && !settings.showStage) {
                    settings.showStage = true;
                    saveSettings();
                }
            }
            if (r && r.errors && r.errors.length) console.warn('[yanyuantai] 部分场景资源生成失败', r.errors);
            if (currentChatId() === chatId) rt.ui.render(rt.state, rt.recentEvents);
            // 免费额度冷却：排队继续生成剩下的图
            if (r && r.pending && Number(r.retryAfterMs) > 0 && retryCount < 8 && settings.autoAssets) {
                const wait = Math.max(3000, Number(r.retryAfterMs) || 46000);
                if (retryCount === 0) showToast('🎨 场景图 / 人物头像排队生成中（免费接口约 45 秒 1 张）…');
                const entry = { timer: null, count: retryCount + 1, bg };
                entry.timer = setTimeout(() => {
                    if (assetsRetry.get(chatId) !== entry) return; // 已被新回合的请求取消
                    assetsRetry.delete(chatId);
                    if (currentChatId() !== chatId || !rt.state || rt.state.mode !== 'game') return;
                    maybeAutoAssets(chatId, { scene: { bg } }, retryCount + 1);
                }, wait);
                assetsRetry.set(chatId, entry);
            }
        } catch (err) {
            console.warn('[yanyuantai] 场景资源生成失败', err);
        } finally {
            assetsBusy.delete(chatId);
            if (assetsQueued.has(chatId)) {
                const nextBg = assetsQueued.get(chatId);
                assetsQueued.delete(chatId);
                maybeAutoAssets(chatId, { scene: { bg: nextBg } }, 0);
            }
        }
    })();
}

async function setMode(mode) {
    const chatId = currentChatId();
    if (!chatId) { showToast('请先打开一个角色聊天或群聊再切模式'); return; }
    try {
        const res = await api.mode(chatId, mode);
        rt.gameScreenDismissed = false;
        rt.recentEvents = [];
        await refresh();
        const label = mode === 'game' ? '主持模式' : mode === 'roleplay' ? '扮演模式' : '对话模式（关闭）';
        const roster = collectRoster();
        let hint = '';
        if (mode === 'roleplay' && !roster.isGroup) {
            hint = '当前是单角色聊天，扮演模式只做提示增强；多角色同台请打开群聊';
        } else if (mode === 'roleplay' && roster.isGroup) {
            hint = `群聊「${roster.groupName || '未命名'}」· ${roster.members.length} 位角色：${roster.members.map(m => m.name).join('、')}`;
        } else if (mode === 'game' && roster.isGroup) {
            hint = `群聊「${roster.groupName || '未命名'}」· ${roster.members.length} 位角色`;
        }
        showToast(hint ? `模式 → ${label}｜${hint}` : `模式 → ${label}`);
        return res;
    } catch (err) {
        console.error('[yanyuantai] setMode failed', err);
        showToast(`切换模式失败：${err.message}`);
    }
}

// 插件自己的确认弹窗（中文、深色，和提示词预设弹窗同款）；返回 Promise<boolean>
function mariConfirm(title, lines, okText = '确定') {
    return new Promise((resolve) => {
        const old = document.getElementById('mari-confirm-modal');
        if (old) old.remove();
        const modal = document.createElement('div');
        modal.id = 'mari-confirm-modal';
        modal.innerHTML = `<div class="mari-confirm-card" role="dialog" aria-modal="true">
            <div class="mari-confirm-title">${esc(title)}</div>
            <div class="mari-confirm-body">${(lines || []).map(l => `<div>${esc(l)}</div>`).join('')}</div>
            <div class="mari-confirm-btns">
                <button type="button" data-confirm-cancel>取消</button>
                <button type="button" data-confirm-ok class="danger">${esc(okText)}</button>
            </div>
        </div>`;
        document.body.appendChild(modal);
        makeDraggable(modal.querySelector('.mari-confirm-title'), modal.querySelector('.mari-confirm-card'), 'mari.winpos.confirm').restore();
        let done = false;
        const finish = (val) => { if (done) return; done = true; document.removeEventListener('keydown', onKey, true); modal.remove(); resolve(val); };
        const onKey = (e) => { if (e.key === 'Escape') finish(false); };
        modal.addEventListener('click', (e) => {
            if (e.target === modal || e.target.closest('[data-confirm-cancel]')) finish(false);
            else if (e.target.closest('[data-confirm-ok]')) finish(true);
        });
        document.addEventListener('keydown', onKey, true);
        const cancel = modal.querySelector('[data-confirm-cancel]');
        if (cancel) cancel.focus();
    });
}

async function checkpoint(label = '手动检查点') {
    const chatId = currentChatId();
    if (!chatId) { showToast('请先打开一个角色聊天'); return; }
    const res = await api.checkpoint(chatId, label);
    await refresh();
    const n = res && res.checkpoint && typeof res.checkpoint.chatIndex === 'number' ? res.checkpoint.chatIndex : null;
    showToast(n != null ? `检查点已保存（含聊天记录位置：第 ${n} 条之前）` : '检查点已保存');
}

// 读档：先弹确认 → 服务端回退引擎状态 → 这里把酒馆聊天记录也裁回检查点当时的位置
// （检查点创建时顺手记了当时聊天的消息条数 chatIndex；老检查点没有这个值，只回退数值）
async function restore(id) {
    const chatId = currentChatId();
    if (!chatId) { showToast('请先打开一个角色聊天'); return; }
    if (!rt.state) return;
    const cp = (rt.state.checkpoints || []).find(c => c.id === id);
    if (!cp) { showToast('找不到这个检查点（可能已被挤掉了）'); return; }
    const chatNow = Array.isArray(ctx.chat) ? ctx.chat.length : 0;
    const hasPos = typeof cp.chatIndex === 'number';
    const label = cp.label || '检查点';
    const timeText = (cp.turnNumber ? `第 ${cp.turnNumber} 回合` : '') + (cp.createdAt ? ` · ${new Date(cp.createdAt).toLocaleString('zh-CN', { hour12: false })}` : '');
    let lines;
    if (hasPos) {
        const cut = Math.max(0, chatNow - cp.chatIndex);
        lines = [
            `检查点时间：${timeText || '未知'}`,
            `聊天记录：当时 ${cp.chatIndex} 条 → 现在 ${chatNow} 条`,
            '· 世界、剧情、回合、角色好感 / 欲望、HUD、时钟、背包、任务等，全部回到那个时候；',
            cut > 0 ? `· 酒馆聊天记录一起回退：后面的 ${cut} 条消息会被删除。` : '· 酒馆聊天记录已经在这个位置，没有要删的消息。',
            '· 恢复后无法撤销（检查点本身还在，可以再恢复到它）。',
        ];
    } else {
        lines = [
            `检查点时间：${timeText || '未知'}`,
            '· 世界、剧情、回合、角色好感 / 欲望、HUD、时钟、背包、任务等，会回到那个时候；',
            '· ⚠ 这个检查点创建时没记录聊天位置（旧检查点，或当时没开着酒馆聊天），所以酒馆里的聊天记录不会删除——后面打过的对话还留着，可能和数值对不上。',
            '· 恢复后无法撤销（检查点本身还在，可以再恢复到它）。',
        ];
    }
    const yes = await mariConfirm(`确定要读到检查点「${label}」吗？`, lines, '确定恢复');
    if (!yes) return;
    const res = await api.restore(chatId, id);
    rt.state = res.state;
    const info = res.checkpoint || {};
    let deleted = 0;
    if (typeof info.chatIndex === 'number') {
        const chat = ctx.chat || [];
        const target = Math.max(0, Math.min(chat.length, info.chatIndex));
        deleted = Math.max(0, chat.length - target);
        if (deleted > 0) {
            // 从最后一条往前删，保证消息序号不偏移（和「记录」里删除一轮同一套做法）
            for (let i = chat.length - 1; i >= target; i--) {
                try {
                    if (typeof ctx.deleteMessage === 'function') await ctx.deleteMessage(i);
                    else chat.splice(i, 1);
                } catch (err) { console.warn('[yanyuantai] deleteMessage', err); break; }
            }
            if (ctx.chat && ctx.chat.length > target) {
                // 兜底：DOM 里删不干净时直接截断数组并让酒馆重载聊天
                try { ctx.chat.splice(target); await ctx.saveChat(); if (typeof ctx.reloadCurrentChat === 'function') await ctx.reloadCurrentChat(); } catch (err) { console.warn('[yanyuantai] truncate chat', err); }
            } else {
                try { await ctx.saveChat(); } catch (_) { /* ignore */ }
            }
        }
    }
    rt.recentEvents = [];
    try { refreshNextBar(); } catch (_) { /* ignore */ }
    rt.ui.render(rt.state, rt.recentEvents);
    try { if (rt.gameUI) rt.gameUI.syncFromChat({ static: true }); } catch (_) { /* ignore */ }
    const name = info.label || label;
    if (typeof info.chatIndex === 'number') {
        showToast(deleted > 0 ? `已读到检查点「${name}」：数值回退，并删除了 ${deleted} 条聊天记录` : `已读到检查点「${name}」：数值已回退（聊天记录本来就在那个位置）`);
    } else {
        showToast(`已读到检查点「${name}」：数值已回退（该检查点没记录聊天位置，聊天记录未变）`);
    }
}

async function endSession() {
    const chatId = currentChatId();
    if (!chatId) { showToast('请先打开一个角色聊天'); return; }
    const summary = window.prompt('本场摘要（留空由主持人在提示中补写）：', '') || '';
    await api.endSession(chatId, summary);
    await refresh();
    showToast('场次已结束');
}

async function startSession() {
    const chatId = currentChatId();
    if (!chatId) { showToast('请先打开一个角色聊天'); return; }
    await api.startSession(chatId);
    await refresh();
}

async function pushStory(style = 'natural') {
    const chatId = currentChatId();
    if (!chatId) { showToast('请先打开一个角色聊天'); return; }
    const res = await api.pushStory(chatId, style);
    await refresh();
    showToast(res.pushStory ? `已设置「推动剧情」：${style === 'random' ? '随机事件' : '自然推进'}` : '已取消「推动剧情」');
}

async function setPlot(secretPlot) {
    const chatId = currentChatId();
    if (!chatId) { showToast('请先打开一个角色聊天'); return; }
    await api.setPlot(chatId, secretPlot);
    await refresh();
}

async function initWorld(json) {
    const chatId = currentChatId();
    if (!chatId) { showToast('请先打开一个角色聊天'); return; }
    let parsed;
    try { parsed = JSON.parse(json); } catch (err) { throw new Error('世界数据解析失败（JSON）：' + err.message); }
    await api.initWorld(chatId, parsed);
    await refresh();
    showToast('世界已初始化');
}

async function editWorld(section, patch) {
    const chatId = currentChatId();
    if (!chatId) { showToast('请先打开一个角色聊天'); return; }
    const res = await api.editWorld(chatId, section, patch);
    rt.state = res.state;
    rt.ui.render(rt.state, rt.recentEvents);
}

async function setSheet(name, sheet) {
    const chatId = currentChatId();
    if (!chatId) { showToast('请先打开一个角色聊天'); return; }
    const res = await api.setSheet(chatId, name, sheet);
    rt.state = (await api.state(chatId)).state;
    rt.ui.render(rt.state, rt.recentEvents);
}

async function setStage(stage) {
    const chatId = currentChatId();
    if (!chatId) { showToast('请先打开一个角色聊天'); return; }
    const res = await api.setStage(chatId, stage);
    rt.state = (await api.state(chatId)).state;
    rt.ui.render(rt.state, rt.recentEvents);
}

async function roll(expr) {
    const chatId = currentChatId();
    if (!chatId) return null;
    const res = await api.roll(chatId, { dice: expr });
    const card = { type: 'dice', title: '掷骰', text: res.result.card, data: res.result };
    rt.recentEvents.push(card);
    rt.ui.render(rt.state, rt.recentEvents);
    return res.result;
}

async function selectRuleset(id) {
    const chatId = currentChatId();
    if (!chatId) { showToast('请先打开一个角色聊天'); return; }
    await api.selectRuleset(chatId, id);
    await refresh();
    showToast(`规则集 → ${(rt.availableRulesets.find(r => r.id === id) || {}).name || id}`);
}

async function reset() {
    const chatId = currentChatId();
    if (!chatId) { showToast('请先打开一个角色聊天'); return; }
    const res = await api.reset(chatId);
    rt.state = res.state;
    rt.recentEvents = [];
    rt.ui.render(rt.state, rt.recentEvents);
    showToast('当前聊天状态已清空');
}

// ─── AI 润色世界观（轻量版，专攻「色色」氛围设定，不写复杂世界观） ──────────
const HEAT_GUIDE = {
    plain: '清汤：只写氛围与人物关系，不涉及任何性意味或性暗示。',
    warm: '暧昧：大量留白与暗示——目光、距离、气息、擦肩、话里有话；不写直白性描写。',
    adult: '成人向：世界风气、欲望与亲密关系是故事的驱动力之一；可以有明确的情欲张力和性暗示，但仍停留在设定层面，不写具体性行为过程与器官。',
    intense: '浓烈：世界观本身高度情欲化——社会规则、魔法/契约、场所与日常习俗都围绕欲望与亲密展开；可写出大胆的设定（如共感、契约印记、特定节气仪式、澡堂/同宿文化、贴身侍从制度等），但仍是设定层面，不写具体性行为过程与器官。',
};

function buildWorldPolishPrompt(input = {}) {
    const chars = (getContext().characters || []);
    const picked = (input.avatars || [])
        .map(a => chars.find(ch => ch && ch.avatar === a))
        .filter(Boolean)
        .slice(0, 6);
    const cast = picked.map(ch => {
        const desc = String(ch.description || '').replace(/\s+/g, ' ').trim().slice(0, 260);
        const tags = Array.isArray(ch.tags) ? ch.tags.slice(0, 8).join('、') : '';
        return `- ${ch.name}${tags ? `（${tags}）` : ''}：${desc || '（无描述）'}`;
    }).join('\n');
    const language = (input.language === '英文' || input.language === 'English') ? 'English' : '中文';
    const heat = HEAT_GUIDE[input.heat] || HEAT_GUIDE.adult;
    const player = input.playerName || '玩家';
    const draft = String(input.overview || '').trim();
    const extra = String(input.extra || '').trim();

    const heatText = HEAT_GUIDE[input.heat] || HEAT_GUIDE.adult;
    const system = presetTpl('worldPolishSystem', {
        player: input.playerName || '玩家',
        heat: heatText,
        language: (input.language === '英文' || input.language === 'English') ? 'English' : '中文',
        genre: input.genre || '未定',
        tone: input.tone || '未定',
        difficulty: input.difficulty || 'Normal',
    }) || `你是一个成人向角色扮演世界的设定编辑。你的唯一任务：把玩家给出的世界观草稿，润色扩写成一段专门为「暧昧与亲密张力」铺路的世界概述。`;

    const user = [
        `世界名：${input.worldName || '（未命名）'}`,
        `题材：${input.genre || '未定'}｜基调：${input.tone || '未定'}｜难度：${input.difficulty || 'Normal'}｜语言：${language}`,
        `玩家（${player}）在故事里的身份：见下`,
        `选中的角色：\n${cast || '（未选角色）'}`,
        `现有草稿（可为空）：\n${draft || '（空，请从零写）'}`,
        extra ? `玩家的补充要求（必须满足，但不得违反上面的写作要求）：\n${extra}` : '玩家的补充要求：无',
    ].join('\n\n');

    return `${system}\n\n────────\n\n${user}`;
}

async function polishWorld(input = {}) {
    const quietPrompt = buildWorldPolishPrompt(input);
    let out = '';
    try {
        out = await quietGenerate({
            quietPrompt,
            quietName: 'Marinara 世界观润色',
            responseLength: 800,
            skipWIAN: true,
            removeReasoning: true,
        });
    } catch (err) {
        throw new Error('调用酒馆模型失败（请先在任意聊天里确认模型连接可用）：' + (err && err.message ? err.message : String(err)));
    }
    out = String(out || '').replace(/^\s*```[a-zA-Z]*\s*/, '').replace(/```\s*$/, '').trim();
    if (!out) throw new Error('模型没有返回内容');
    return out.slice(0, 4000);
}

async function updateChar(name, patch) {
    const chatId = currentChatId();
    if (!chatId) { showToast('请先打开一个角色聊天'); return; }
    const res = await api.updateChar(chatId, name, patch);
    rt.state = res.state;
    rt.ui.render(rt.state, rt.recentEvents);
}

// 手动保存 HUD 控件（✎ 编辑 / 删除 / 倒计时归零写回）
async function saveWidgets(widgets) {
    const chatId = currentChatId();
    if (!chatId) { showToast('请先打开一个角色聊天'); return null; }
    // 带作息调度台控件时先确认服务端插件是新版（认识 schedule 控件）；旧版插件直接拦截，避免被 normalizeWidget 改写成别的类型
    if (Array.isArray(widgets) && widgets.some(w => w && w.type === 'schedule') && api.schedulePing) {
        await api.schedulePing(chatId);
    }
    const res = await api.saveWidgets(chatId, widgets);
    rt.state = res.state;
    rt.ui.render(rt.state, rt.recentEvents);
    if (Array.isArray(res.expired) && res.expired.length) {
        showToast('⏰ 倒计时归零：' + res.expired.map(x => x.label).join('、'));
    }
    return res;
}

// ─── 一键生成完整世界（原样搬入 Marinara 原版 worldgen：服务端 buildSetupPrompt + 原版 JSON schema）──
// 提示词由插件服务端 engine/worldgen.js 生成（移植自 Marinara gm-prompts.ts 的 buildSetupPrompt），
// 输出就是 Marinara 原版 setup JSON：worldOverview / storyArc / plotTwists / startingMap / startingNpcs /
// partyArcs / characterCards / artStylePrompt / blueprint{campaignPlan, hudWidgets, introSequence, visualTheme}。
const HEAT_EXTRA = {
    plain: '尺度：清汤（SFW）。只写世界氛围与人物关系，不涉及性意味或性暗示。',
    warm: '尺度：暧昧（SFW / 擦边）。大量留白与暗示——目光、距离、气息、擦肩、话里有话；不写直白性描写。',
    adult: '尺度：成人向（NSFW）。世界风气、欲望与亲密关系是故事驱动力之一，可以有明确的情欲张力与性暗示设定。',
    intense: '尺度：浓烈（NSFW）。世界规则、习俗、场所高度情欲化——可写大胆设定（共感、契约印记、特定仪式、同宿文化、贴身侍从制度等），但世界设定本身不写成器官描写。',
};

function pickedCharacters(avatars = []) {
    const chars = (getContext().characters || []);
    return (avatars || [])
        .map(a => chars.find(ch => ch && ch.avatar === a))
        .filter(Boolean)
        .slice(0, 12);
}

// 酒馆当前人格（玩家角色）简卡：名字 + 描述，尽量取，取不到就给 null。
function currentPersonaCard() {
    try {
        const c = getContext();
        const pn = String(c.name1 || '').trim();
        const pu = c.powerUserSettings || {};
        let desc = '';
        try {
            const pid = pu.personas && pn ? pu.personas[pn] : '';
            const pd = pu.persona_descriptions || {};
            const rec = pid && pd && pd[pid];
            if (rec && rec.description) desc = String(rec.description);
        } catch (_) { /* ignore */ }
        if (!desc) desc = String(c.persona || '');
        if (!pn && !desc) return null;
        return `Name: ${pn || 'Player'}${desc ? `\nDescription: ${desc.replace(/\s+/g, ' ').trim().slice(0, 500)}` : ''}`;
    } catch (_) { return null; }
}

async function buildWorldgenPrompt(input = {}) {
    const picked = pickedCharacters(input.avatars);
    const language = (input.language === '英文' || input.language === 'English') ? 'English' : 'Chinese';
    const heatKey = HEAT_GUIDE[input.heat] ? input.heat : 'adult';
    const rating = (heatKey === 'adult' || heatKey === 'intense') ? 'nsfw' : 'sfw';
    const partyNames = picked.map(c => c.name);
    const partyCards = picked.map(ch => {
        const desc = String(ch.description || '').replace(/\s+/g, ' ').trim().slice(0, 400);
        return `${ch.name}: ${desc || '（无描述）'}`;
    });
    const prefParts = [];
    if (input.worldName) prefParts.push(`世界名字（可沿用）：${input.worldName}`);
    if (input.overview && String(input.overview).trim()) {
        prefParts.push(`玩家已写好的世界草稿 / 固定设定（必须保留并扩写，不能与之矛盾）：\n${String(input.overview).trim()}`);
    } else {
        prefParts.push('玩家没有写世界草稿：请围绕所选角色卡与题材从零设计一个适合色色向成人恋爱/情欲扮演的世界。');
    }
    prefParts.push(`内容尺度：${heatKey}。${HEAT_EXTRA[heatKey]}`);
    prefParts.push('色色导向偏好：这个游戏主要玩成人恋爱与情欲张力——世界风气、地点、NPC、势力、任务与 HUD 控件都围绕欲望、关系推拉、独处/贴近的场所、以及"被发现/失控"的风险来设计。不要写复杂政治、经济、战争策略或数值堆砌的 RPG 系统；所有角色都是成年人，不涉及任何现实人物。');
    const presetWidgets = Array.isArray(input.customHudWidgets) ? input.customHudWidgets.filter(w => w && typeof w === 'object') : [];
    if (!rt.cachedPresets.worldgenWidgetSelectedNote || !rt.cachedPresets.worldgenWidgetDesignNote) {
        try { await refreshPresetCache(); } catch (_) { /* ignore */ }
    }
    const widgetPrefNote = presetWidgets.length
        ? presetTpl('worldgenWidgetSelectedNote', { count: presetWidgets.length })
        : presetTpl('worldgenWidgetDesignNote');
    if (widgetPrefNote) prefParts.push(widgetPrefNote);
    if (input.extra && String(input.extra).trim()) prefParts.push(`玩家补充要求：${String(input.extra).trim()}`);

    const payload = {
        rating,
        language,
        playerName: String(input.playerName || '').trim(),
        personaCard: currentPersonaCard(),
        partyNames,
        partyCards,
        enableCustomWidgets: true,
        genre: input.genre || '',
        setting: input.setting || (input.genre || ''),
        tone: input.tone || '',
        difficulty: input.difficulty || '',
        playerGoals: '色色向的成人恋爱/情欲主持游戏，开局即可玩：有地图、时间、风险值、HUD 数值、任务，节奏偏日常、暧昧推拉与独处，不要复杂战斗。',
        preferences: prefParts.join('\n'),
        gameSpecialInstructions: (input.goals && String(input.goals).trim()) ? String(input.goals).trim() : '',
        customHudWidgets: Array.isArray(input.customHudWidgets) && input.customHudWidgets.length ? input.customHudWidgets : undefined,
    };
    const res = await api.worldgenPrompt(payload);
    if (!res || !res.prompt) throw new Error('服务端没有返回世界生成提示词');
    return res.prompt;
}

function parseWorldgenJson(text) {
    let s = String(text || '').trim();
    s = s.replace(/^\s*```[a-zA-Z]*\s*/, '').replace(/```\s*$/, '').trim();
    const start = s.indexOf('{');
    const end = s.lastIndexOf('}');
    if (start < 0 || end <= start) throw new Error('模型没有返回 JSON');
    let body = s.slice(start, end + 1);
    try {
        return JSON.parse(body);
    } catch (_) {
        // 常见的尾逗号 / 中文引号小修复
        body = body.replace(/[“”]/g, '"').replace(/,\s*([}\]])/g, '$1');
        try { return JSON.parse(body); } catch (err) { throw new Error('世界 JSON 解析失败：' + err.message); }
    }
}

// 粗查模型是不是写到一半就停了（括号/引号没闭合）——原版据此区分“截断”和“格式错”。
function looksTruncatedJson(text) {
    const s = String(text || '').trim().replace(/^\s*```[a-zA-Z]*\s*/, '').replace(/```\s*$/, '').trim();
    let depth = 0, inStr = false, esc = false;
    for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (inStr) {
            if (esc) esc = false;
            else if (ch === '\\') esc = true;
            else if (ch === '"') inStr = false;
            continue;
        }
        if (ch === '"') { inStr = true; continue; }
        if (ch === '{' || ch === '[') depth++;
        else if (ch === '}' || ch === ']') depth--;
    }
    return depth > 0 || inStr;
}

// 合并「用户勾选的预置控件」和「AI 生成的其他控件」：预置控件永远排在前面且原样保留（对象内容一个字段都不改），
// AI 只能补充 id 不冲突的额外控件；legacy 的自定义 HUD JSON 走 replaceHud 整体覆盖。
function mergeHudWidgetLists(presets, extra, max = 12) {
    const out = [];
    const ids = new Set();
    for (const w of (Array.isArray(presets) ? presets : [])) {
        if (!w || typeof w !== 'object') continue;
        const id = String(w.id || '').trim();
        if (!id || ids.has(id)) continue;
        out.push(w);
        ids.add(id);
    }
    for (const w of (Array.isArray(extra) ? extra : [])) {
        if (!w || typeof w !== 'object') continue;
        const id = String(w.id || '').trim();
        if (!id || ids.has(id)) continue;
        out.push(w);
        ids.add(id);
        if (out.length >= max) break;
    }
    return out.slice(0, Math.max(max, (Array.isArray(presets) ? presets.length : 0)));
}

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
async function generateWorldData(input = {}) {
    const quietPrompt = await buildWorldgenPrompt(input);
    const MAX_ATTEMPTS = 2; // 对齐原版：JSON 解析/校验失败且不是截断时，自动重试一次
    let lastErr = null;
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
        if (attempt > 1) showToast(`世界 JSON 校验没过，自动重试第 ${attempt} 次…`);
        let out = '';
        try {
            out = await quietGenerate({
                quietPrompt,
                quietName: 'Marinara 世界蓝图生成',
                responseLength: 16384, // 对齐原版 GAME_SETUP_DEFAULT_OUTPUT_TOKENS
                skipWIAN: true,
                removeReasoning: true,
            });
        } catch (err) {
            throw new Error('调用酒馆模型失败（请先在任意聊天里确认模型连接可用）：' + (err && err.message ? err.message : String(err)));
        }
        const raw = String(out || '').trim();
        if (!raw) {
            lastErr = new Error('模型没有返回任何内容（如果是思考模型，可能把输出额度都用在思考上了）：请关闭/降低推理强度，或换个模型再试');
            continue;
        }
        const truncated = looksTruncatedJson(raw);
        let data = null;
        try {
            data = parseWorldgenJson(raw);
        } catch (err) {
            if (truncated) {
                throw new Error(`世界生成被截断：模型输出写到一半就停了（已输出约 ${raw.length} 字）。请在酒馆里提高「最大回复长度」/ 降低推理强度，或换一个输出更长的模型后再试。`);
            }
            lastErr = new Error(err.message);
            continue;
        }
        if (!data || typeof data !== 'object') { lastErr = new Error('世界 JSON 不是对象'); continue; }
        if (!data.startingMap || !Array.isArray(data.startingMap.regions) || !data.startingMap.regions.length) {
            if (truncated) {
                throw new Error('世界生成被截断：地图（startingMap.regions）没写完。请在酒馆里提高「最大回复长度」/ 降低推理强度，或换个模型后再试。');
            }
            lastErr = new Error('生成结果缺少地图（startingMap.regions），可再点一次生成');
            continue;
        }
        if (!Array.isArray(data.startingNpcs)) data.startingNpcs = [];
        if (!data.blueprint || typeof data.blueprint !== 'object') data.blueprint = {};
        if (!data.blueprint.campaignPlan || typeof data.blueprint.campaignPlan !== 'object') data.blueprint.campaignPlan = {};
        // 用户定 HUD：
        // - 旧的「我自己定 HUD 控件」JSON（replaceHud=true）跟 Marinara 一样整体覆盖 AI 设计；
        // - 新的预置控件库（勾选加入）则原样保留 + 在 AI 结果基础上合并补充，不覆盖、不改写。
        const presetWidgets = Array.isArray(input.customHudWidgets) ? input.customHudWidgets.filter(w => w && typeof w === 'object' && w.id) : [];
        if (presetWidgets.length) {
            if (input.replaceHud) {
                data.blueprint.hudWidgets = presetWidgets;
            } else {
                const ai = [];
                if (Array.isArray(data.blueprint.hudWidgets)) ai.push(...data.blueprint.hudWidgets);
                if (Array.isArray(data.hudWidgets)) ai.push(...data.hudWidgets);
                data.blueprint.hudWidgets = mergeHudWidgetLists(presetWidgets, ai, Math.max(4, presetWidgets.length));
            }
            if (data.hudWidgets) delete data.hudWidgets;
        }
        data.name = String(input.worldName || data.name || data.worldName || data.startingMap.name || '未命名世界').slice(0, 120);
        return data;
    }
    throw lastErr || new Error('世界生成失败');
}

// 读取 Marinara 原版 setup JSON 的各个部分（blueprint 下为主，兼容扁平写法）。
function worldgenParts(data) {
    const d = (data && typeof data === 'object') ? data : {};
    const bp = (d.blueprint && typeof d.blueprint === 'object' && !Array.isArray(d.blueprint)) ? d.blueprint : {};
    const plan = (bp.campaignPlan && typeof bp.campaignPlan === 'object') ? bp.campaignPlan
        : ((d.campaignPlan && typeof d.campaignPlan === 'object') ? d.campaignPlan : {});
    const regions = (d.startingMap && Array.isArray(d.startingMap.regions)) ? d.startingMap.regions : [];
    const widgets = Array.isArray(d.hudWidgets) ? d.hudWidgets : (Array.isArray(bp.hudWidgets) ? bp.hudWidgets : []);
    const quests = Array.isArray(d.quests) ? d.quests : (Array.isArray(plan.questSeeds) ? plan.questSeeds : []);
    const clocks = Array.isArray(d.pressureClocks) ? d.pressureClocks : (Array.isArray(plan.pressureClocks) ? plan.pressureClocks : []);
    const npcs = Array.isArray(d.startingNpcs) ? d.startingNpcs : [];
    const factions = Array.isArray(d.factions) ? d.factions : (Array.isArray(plan.factions) ? plan.factions : []);
    return { bp, plan, regions, widgets, quests, clocks, npcs, factions };
}

function summarizeWorldgen(data) {
    const p = worldgenParts(data);
    return `地图 ${p.regions.length} 个地点 · 开局人物 ${p.npcs.length} 个 · HUD 控件 ${p.widgets.length} 个 · 任务/线索 ${p.quests.length} 条 · 压力时钟 ${p.clocks.length} 个 · 势力 ${p.factions.length} 个`;
}

// 给「已有聊天」按 Marinara 原版流程补生成（地图 / HUD 数值 / 任务 / NPC 等），保留已有的世界名与概述、不重置进度。
async function generateWorldForChat() {
    const chatId = currentChatId();
    if (!chatId || !rt.state) throw new Error('请先打开一个 Marinara 会话');
    const roster = rt.state.roster || {};
    const input = {
        worldName: rt.state.world?.name || '',
        genre: rt.state.world?.genre || '',
        tone: rt.state.world?.tone || '',
        difficulty: rt.state.world?.difficulty || '',
        language: rt.state.world?.language || '中文',
        heat: rt.state.world?.heat || 'adult',
        overview: rt.state.world?.overview || '',
        playerName: rt.state.playerName || '',
        extra: rt.state.gmPrompt || '',
        goals: rt.state.gmInstructions || '',
        avatars: (roster.members || []).map(m => m.avatar).filter(Boolean),
    };
    const data = await generateWorldData(input);
    data.name = input.worldName || data.name;
    if (input.overview) data.worldOverview = input.overview;
    await api.initWorld(chatId, data);
    await refresh();
    const msg = summarizeWorldgen(data);
    showToast('已生成：' + msg);
    return msg;
}
// ─── Marinara 创建向导：在酒馆里真正新建聊天 / 群聊 ─────────────────────────
async function createMarinaraSession(payload) {
    const c = getContext();
    const all = c.characters || [];
    const sel = (payload.characters || [])
        .map(p => all.find(ch => ch && ch.avatar === p.avatar))
        .filter(Boolean);
    if (!sel.length) throw new Error('没有找到所选角色卡，请刷新页面重试');

    // 关闭任何已打开的弹窗（酒馆自带的角色/群组面板会挡住新聊天）
    try { c.Popup && c.Popup.hide(); } catch (_) { /* ignore */ }

    let chatId = '';
    const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
    if (sel.length === 1) {
        const idx = all.findIndex(ch => ch && ch.avatar === sel[0].avatar);
        if (idx < 0) throw new Error('角色卡索引丢失');
        // 当前在群聊 / 正在保存时，酒馆切换可能慢半拍：重试并确认真的切到了目标角色的新聊天
        for (let attempt = 0; attempt < 30; attempt++) {
            try { await c.selectCharacterById(idx); } catch (_) { /* ignore */ }
            await doNewChat();
            await sleep(attempt === 0 ? 60 : 200);
            const live = getContext();
            const curCh = (live.characters || [])[live.characterId];
            chatId = currentChatId();
            if (chatId && !live.groupId && curCh && curCh.avatar === sel[0].avatar) break;
            chatId = '';
        }
        if (!chatId) throw new Error('新建单角色聊天失败：酒馆没有切到新聊天（可能当前聊天正在生成或保存），请稍后再点一次「创建并开局」');
    } else {
        const chatName = (c.humanizedDateTime && c.humanizedDateTime()) || String(Date.now());
        const headers = c.getRequestHeaders ? c.getRequestHeaders() : { 'Content-Type': 'application/json' };
        const res = await fetch('/api/groups/create', {
            method: 'POST',
            headers,
            body: JSON.stringify({
                name: payload.name || 'Marinara Group',
                members: sel.map(ch => ch.avatar),
                avatar_url: '',
                allow_self_responses: false,
                activation_strategy: 0,
                generation_mode: 0,
                disabled_members: [],
                fav: false,
                chat_id: chatName,
                chats: [chatName],
                auto_mode_delay: 5,
            }),
        });
        if (!res.ok) throw new Error('创建群聊失败：状态码 ' + res.status);
        const group = await res.json();
        // 刷新群组列表，让 openGroupById 能找到新群
        try {
            const allGroups = await fetch('/api/groups/all', { method: 'POST', headers: c.getRequestHeaders({ omitContentType: true }) }).then(r => r.json());
            const live = getContext();
            if (live.groups && Array.isArray(allGroups)) {
                live.groups.splice(0, live.groups.length, ...allGroups.map(g => (typeof g.id === 'number' ? Object.assign({}, g, { id: String(g.id) }) : g)));
            }
        } catch (_) { /* ignore */ }
        const gc = await import('/scripts/group-chats.js');
        // 已在群聊里新建群聊时，酒馆可能还在保存/生成旧群聊，openGroupById 会直接返回 false；
        // 这里重试并确认真的切到了新群 + 新聊天，避免把新状态写到旧群聊上。
        let openedOk = false;
        for (let attempt = 0; attempt < 40; attempt++) {
            const live = getContext();
            if (String(live.groupId || '') === String(group.id) && currentChatId() === chatName) { openedOk = true; break; }
            try { await gc.openGroupById(String(group.id)); } catch (err) { console.warn('[yanyuantai] openGroupById', err); }
            await sleep(attempt === 0 ? 80 : 180);
            const after = getContext();
            if (String(after.groupId || '') === String(group.id) && currentChatId() === chatName) { openedOk = true; break; }
        }
        if (!openedOk) throw new Error(`群聊「${group.name || payload.name || '新群聊'}」已经创建，但酒馆没能自动切过去（可能当前聊天还在保存 / 生成）。请等当前聊天结束后，到群聊列表打开它。`);
        chatId = currentChatId();
        if (!chatId) throw new Error('群聊已创建但打开失败，请到群聊列表里手动打开它');
    }
    if (!chatId) throw new Error('聊天创建后没有拿到 chatId');

    await api.mode(chatId, payload.mode);
    if (payload.mode === 'game' && payload.rulesetId) {
        try { await api.selectRuleset(chatId, payload.rulesetId); } catch (err) { console.warn('[yanyuantai] selectRuleset failed', err); }
    }
    const worldSrc = Object.assign({}, payload.world || {});
    if (payload.playerName) worldSrc.playerName = payload.playerName;
    if (payload.mode === 'game') worldSrc.party = sel.map(ch => ch.name);
    if (payload.mode !== 'conversation') await api.initWorld(chatId, worldSrc);
    if (payload.mode === 'game') {
        if (payload.diceEnabled) await api.editWorld(chatId, 'gm', { diceEnabled: true });
        if (payload.goals) await api.editWorld(chatId, 'gm', { gmPrompt: payload.goals });
    }
    await refresh();
    return { chatId };
}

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

// ── 🧩 预置 HUD 控件库（独立附加设置：随时可增删改；创建世界时只把勾选的整份拼进提示词并原样加入） ──
const presetWidgetListeners = new Set();
function notifyPresetWidgetsChanged() {
    for (const fn of Array.from(presetWidgetListeners)) {
        try { fn(); } catch (_) { /* ignore */ }
    }
}
function savePluginPresetWidgets(list) {
    settings.presetWidgets = sanitizePresetWidgets(list);
    saveSettings();
    notifyPresetWidgetsChanged();
    if (rt.ui) { try { rt.ui.render(rt.state, rt.recentEvents); } catch (_) { /* ignore */ } }
    return settings.presetWidgets;
}
function openPresetWidgetsModal() {
    const old = document.getElementById('mari-preset-widgets-modal');
    if (old) old.remove();
    return new Promise(resolve => {
        const modal = document.createElement('div');
        modal.id = 'mari-preset-widgets-modal';
        modal.innerHTML = `<div class="mari-presets-card" role="dialog" aria-label="预置 HUD 控件库">
            <div class="mari-presets-card-head">
                <b>🧩 预置 HUD 控件库（展示 / 查看 / 修改 / 增删）</b>
                <div class="mari-presets-card-btns">
                    <button type="button" data-pw-add="1">＋ 新增预置控件</button>
                    <button type="button" data-pw-close="1">关闭</button>
                </div>
            </div>
            <div class="mari-hint">这里和设置页、创建向导读写同一份预置控件库，负责新增 / 查看 / 修改 / 删除；创建世界时在向导「世界」步骤勾选要加入哪些控件（勾选只在向导那边做）。点「✎ 编辑」可改标题、数值、类型和生成逻辑 prompt。</div>
            <div class="mari-presets-card-body" id="mari-pm-list"></div>
        </div>`;
        document.body.appendChild(modal);
        try { makeDraggable(modal.querySelector('.mari-presets-card-head'), modal.querySelector('.mari-presets-card'), 'mari.winpos.presetwidgets').restore(); } catch (_) { /* ignore */ }
        const listBox = modal.querySelector('#mari-pm-list');
        const renderList = () => {
            try {
                const list = Array.isArray(settings.presetWidgets) ? settings.presetWidgets : [];
                if (!list.length) {
                    listBox.innerHTML = '<div class="mari-hint" style="padding:18px 4px">还没有预置控件。点右上角「＋ 新增预置控件」创建一个（弹窗里可选类型、标题、数值和生成逻辑 prompt）；不想要的控件点 ✎ 编辑后可删除。创建世界时在向导「世界」步骤勾选要加入的控件。</div>';
                    return;
                }
                listBox.innerHTML = list.map(w => {
                    if (!w || typeof w !== 'object') return '';
                    const prompt = String(w.prompt || '').trim();
                    return `<div class="mari-hud-prompt-item" data-pw-id="${esc(w.id)}">
                        <div class="mari-hud-prompt-head">
                            <b>${esc((w.icon || '') + ' ' + (w.label || w.id))}</b>
                            <em>${esc(w.type || '')}${prompt ? '' : ' · 还没有生成逻辑'}</em>
                            <span style="flex:1"></span>
                            <button type="button" data-pw-edit="${esc(w.id)}">✎ 编辑</button>
                        </div>
                        <div class="mari-hint" style="margin:0">生成逻辑：${esc(prompt || '（还没有填写）')}</div>
                    </div>`;
                }).join('');
            } catch (err) {
                listBox.innerHTML = `<div class="mari-hint" style="padding:18px 4px;color:#ff8a8a">预置控件列表渲染出错：${esc(err && err.message ? err.message : err)}</div>`;
            }
        };
        presetWidgetListeners.add(renderList);
        let closed = false;
        const finish = async () => {
            if (closed) return;
            closed = true;
            presetWidgetListeners.delete(renderList);
            modal.remove();
            resolve();
        };
        modal.addEventListener('click', async e => {
            if (e.target === modal || (e.target.closest && e.target.closest('[data-pw-close]'))) { await finish(); return; }
            if (e.target.closest && e.target.closest('[data-pw-add]')) {
                if (rt.ui && rt.ui.openNewWidgetEditor) rt.ui.openNewWidgetEditor('stat_block', 'preset');
                return;
            }
            const ed = e.target.closest && e.target.closest('[data-pw-edit]');
            if (ed) { if (rt.ui) rt.ui.openWidgetEditor(ed.dataset.pwEdit, 'preset'); return; }
        });
        const onKey = e => {
            if (e.key === 'Escape') { document.removeEventListener('keydown', onKey); finish(); }
        };
        document.addEventListener('keydown', onKey);
        renderList();
    });
}

// 建世界 / 开局前也能改提示词预设：独立弹窗（不依赖 Marinara 面板是否已渲染）
function openPromptPresetsModal(focusHudGroup = false) {
    const old = document.getElementById('mari-presets-modal');
    if (old) old.remove();
    const modal = document.createElement('div');
    modal.id = 'mari-presets-modal';
    modal.innerHTML = `<div class="mari-presets-card" role="dialog" aria-label="提示词预设">
        <div class="mari-presets-card-head">
            <b>🎛 提示词预设（发给模型的大段说明，全部可改、自动保存、默认中文）</b>
            <div class="mari-presets-card-btns">
                <button type="button" data-presets-reset-all>全部恢复默认</button>
                <button type="button" data-presets-close>✕ 关闭</button>
            </div>
        </div>
        <div class="mari-hint">建世界之前就能在这里改：世界生成、主持总规则、尺度准则、台词格式等。改完点每项的「保存这一项」立即生效（不用重启）；带 {{占位符}} 的预设请保留占位符。和 HUD 控件有关的全局规则全部集中在「HUD 控件」分组。</div>
        <div class="mari-presets-card-body" id="mari-prompt-presets"><div class="mari-hint">正在读取预设…</div></div>
    </div>`;
    document.body.appendChild(modal);
    makeDraggable(modal.querySelector('.mari-presets-card-head'), modal.querySelector('.mari-presets-card'), 'mari.winpos.presets').restore();
    const close = () => modal.remove();
    modal.addEventListener('click', async (e) => {
        if (e.target === modal || e.target.closest('[data-presets-close]')) { close(); return; }
        if (e.target.closest('[data-presets-reset-all]')) {
            try { await resetAllPromptPresets(); } catch (err) { showToast('恢复失败：' + err.message); }
        }
    });
    const onKey = (e) => { if (e.key === 'Escape') { document.removeEventListener('keydown', onKey, true); close(); } };
    document.addEventListener('keydown', onKey, true);
    loadPromptPresets(modal.querySelector('#mari-prompt-presets')).then(() => {
        if (!focusHudGroup) return;
        const groups = [...modal.querySelectorAll('.mari-preset-group')];
        const hud = groups.find(g => /HUD 控件/.test(String((g.querySelector('.mari-preset-group-title') || {}).textContent || '')));
        if (hud && hud.scrollIntoView) hud.scrollIntoView({ block: 'start' });
    }).catch(err => {
        const box = modal.querySelector('#mari-prompt-presets');
        if (box) box.innerHTML = `<div class="mari-hint">读取预设失败：${String((err && err.message) || err)}</div>`;
    });
    return modal;
}

async function loadPromptPresets(container) {
    if (!container) return;
    const escHtml = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const render = (data) => {
        if (data && data.presets) rt.cachedPresets = data.presets;
        const presets = (data && data.presets) || {};
        const defaults = (data && data.defaults) || {};
        const meta = (data && data.meta) || [];
        const overridden = new Set((data && data.overridden) || []);
        const groups = [];
        for (const item of meta) {
            let g = groups.find(x => x.name === item.group);
            if (!g) { g = { name: item.group, items: [] }; groups.push(g); }
            g.items.push(item);
        }
        container.innerHTML = groups.map(g => `
            <div class="mari-preset-group"><div class="mari-preset-group-title">${escHtml(g.name)}</div>
            ${g.items.map(item => {
                const changed = overridden.has(item.key);
                return `<div class="mari-preset-item" data-preset-key="${escHtml(item.key)}">
                    <div class="mari-preset-title">${escHtml(item.title)}${changed ? ' <span class="mari-preset-badge">已改</span>' : ''}</div>
                    <div class="mari-preset-desc">${escHtml(item.desc || '')}</div>
                    <textarea rows="${item.key === 'worldgenSetupTemplate' || item.key === 'gmStableRules' || item.key === 'speakerLines' ? 10 : 4}">${escHtml(presets[item.key] != null ? presets[item.key] : defaults[item.key] || '')}</textarea>
                    <div class="mari-preset-actions">
                        <button type="button" data-preset-save="${escHtml(item.key)}">保存这一项</button>
                        <button type="button" data-preset-reset="${escHtml(item.key)}" ${changed ? '' : 'disabled'}>恢复这一项的默认</button>
                    </div>
                </div>`;
            }).join('')}</div>`).join('');
        container.querySelectorAll('[data-preset-save]').forEach(btn => btn.addEventListener('click', async () => {
            const key = btn.dataset.presetSave;
            const ta = container.querySelector(`.mari-preset-item[data-preset-key="${CSS.escape(key)}"] textarea`);
            try {
                const res = await api.savePromptPreset(key, ta ? ta.value : '');
                render(res);
                showToast('预设已保存并立即生效');
            } catch (err) { showToast('保存失败：' + err.message); }
        }));
        container.querySelectorAll('[data-preset-reset]').forEach(btn => btn.addEventListener('click', async () => {
            const key = btn.dataset.presetReset;
            try {
                const res = await api.resetPromptPreset(key);
                render(res);
                showToast('这一项已恢复默认');
            } catch (err) { showToast('恢复失败：' + err.message); }
        }));
    };
    const data = await api.promptPresets();
    render(data);
    return data;
}

async function resetAllPromptPresets() {
    const data = await api.resetPromptPreset('');
    showToast('全部提示词预设已恢复默认');
    const box = document.querySelector('#mari-prompt-presets');
    if (box) await loadPromptPresets(box);
    return data;
}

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
            out = await quietGenerate({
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

function stripInjected(chat) {
    if (!Array.isArray(chat)) return chat;
    // 酒馆在组装 messages 时可能把上一轮注入的系统消息也留在 chat 里（_mari 标记不一定保留），
    // 这里按内容特征再清一次，避免上一轮的全知感知卡 / 上下文隔离说明混进历史。
    const isOldMariInjection = m => {
        if (!m || String(m.role || '').toLowerCase() !== 'system') return false;
        const c = messageText(m);
        return /<perception_map>|<context_isolation>|【真实位置 · 仅叙述者知道|【你的位置】|^登场的群聊角色：/m.test(c);
    };
    return chat.filter(m => !(m && m._mari) && !isOldMariInjection(m));
}

function messageText(msg) {
    if (!msg) return '';
    if (typeof msg.content === 'string') return msg.content;
    if (Array.isArray(msg.content)) return msg.content.map(p => (p && typeof p.text === 'string' ? p.text : '')).join(' ');
    return '';
}

// 群聊里酒馆会给最后加一条 [Write the next reply only as 某某.] 的群推提示——它会让模型只写那一个角色、
// 忽略我们的 GM 指令。主持模式下把它改写成「以主持人身份继续、该角色参演」的指令。
const GROUP_NUDGE_RE = /^\s*\[Write the next reply only as (.+?)\]\.?\s*$/;

function gmGroupNudge(who, st) {
    const whoText = String(who || '').trim().replace(/[.。]+\s*$/, '') || '在场角色';
    const custom = String(settings.groupGmNudge || '').trim();
    if (custom) {
        return custom.replace(/\{\{char\}\}/g, whoText).replace(/\{\{world\}\}/g, (st && st.world && st.world.name) || '');
    }
    return `[本回合以主持人（GM）身份继续，不要只扮演 ${whoText} 一个人：按上面的 GM 指令与 <scene_state> 先写主持人叙事（场景、在场其他角色的反应、行动后果），让 ${whoText} 用动作、神态、对话自然参演；照常输出追踪标签（该掷骰就主动掷骰），结尾用 [choices: ...] 给出玩家的下一步选项。]`;
}

async function injectPrompt(chat) {
    const chatId = currentChatId();
    if (!chatId || !settings.enabled || !settings.autoInject) return chat;
    if (!rt.state || rt.state.chatId !== chatId) await refresh();
    if (!rt.state || rt.state.mode === 'conversation') return chat;
    if (!Array.isArray(chat)) return chat;
    let clean = stripInjected(chat);
    let mapCfg = '';
    try { mapCfg = JSON.stringify(resolveHudHomeMapConfig(rt.state, settings)); } catch (_) { /* ignore */ }
    const extra = {};
    if (mapCfg) extra.homeMapConfig = mapCfg;
    try { extra.ruleConfig = resolveHudRuleConfig(rt.state); } catch (_) { /* ignore */ }
    // 扮演模式：把要发给模型的历史消息交给服务端按「当前角色能否听到」过滤（听不清漏字 □、听不到留空）。
    if (rt.state.mode === 'roleplay' && Array.isArray(clean)) {
        extra.history = clean;
        // 插件自己的静默生成（旁白推进 / 导演指令）没有「只以某个角色回复」的群推，不能让残留的旧群推把视角锁成某个 NPC。
        if (rt.quietDepth > 0) extra.quietMode = true;
    }
    const prep = await api.prepare(chatId, extra);
    if (rt.state.mode === 'roleplay' && prep && Array.isArray(prep.history)) {
        // 服务端返回过滤后的历史（保留原消息里的系统提示 / 角色卡 / 指令，只改写剧情对白）。
        clean = prep.history.slice();
    }
    // 主持模式 + 群聊：改写酒馆的群推提示（不然模型只写当前被抽中的那个角色、不按 GM 指令走）
    if (rt.state.mode === 'game' && clean.length) {
        for (let i = clean.length - 1; i >= 0; i--) {
            const m = clean[i];
            if (!m) continue;
            const content = messageText(m);
            if (!content.trim()) continue;
            const hit = GROUP_NUDGE_RE.exec(content);
            if (hit) m.content = gmGroupNudge(hit[1], rt.state);
            break;
        }
    }
    const strict = settings.strictGmTags && rt.state.mode === 'game'
        ? '\n[STRICT RULE] Never write dice numbers, totals, or sheet deltas as prose. Emit only the intent tag; the engine supplies every number.'
        : '';
    const stableMsg = { role: 'system', content: prep.stable + strict, _mari: 'stable' };
    const turnMsg = { role: 'system', content: prep.turn, _mari: 'turn' };
    // Stable instructions go to the system tier; turn state goes right before the latest user message.
    const lastUser = clean.map((m, i) => m.role === 'user' ? i : -1).filter(i => i >= 0).pop();
    const insertAt = lastUser >= 0 ? lastUser : clean.length;
    clean.splice(insertAt, 0, turnMsg);
    clean.unshift(stableMsg);
    return clean;
}

const KNOWN_EXEC_TAGS_SRC = 'skill_check|dice|roll|sheet|inventory|state|reputation|party_change|map_update|map_move|clock|choices|qte|session_end|bg|sfx|ambient|widget|whisper|notes|illustrate|html|interrupt|emote|combat|document|char|bond|presence|time|quest';
const RAW_EXEC_TAG_TEST = new RegExp(`[[【](?:${KNOWN_EXEC_TAGS_SRC})\\s*[:：]`, 'i');
const RAW_EXEC_TAG_STRIP = new RegExp(`[[【](?:${KNOWN_EXEC_TAGS_SRC})\\s*[:：][^\\]］】]*[\\]］】]`, 'gi');

// 引擎解析失败时的兜底：至少把指令标签从可见正文里去掉，避免原始 [choices]/[skill_check] 直接露在故事里
function stripKnownTagsFallback(text) {
    return String(text || '')
        .replace(RAW_EXEC_TAG_STRIP, '')
        .replace(/\[emote\s+([^\]]+)\]/gi, '')
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}

function hasRawExecTags(text) {
    return RAW_EXEC_TAG_TEST.test(String(text || ''));
}

function extractFallbackChoices(text) {
    const m = /[[【]choices\s*[:：]\s*([^\]］】]*)[\]］】]/i.exec(String(text || ''));
    if (!m) return [];
    return m[1].split(/[|｜]/).map(s => s.trim().replace(/^["'“”‘’]+|["'“”‘’]+$/g, '').trim()).filter(Boolean).slice(0, 8);
}

// 先让引擎解析本轮模型输出（不依赖酒馆 DOM / 聊天写入）：返回 { text, state, choices, ... }
async function preProcessGeneratedText(chatId, text, opts = {}) {
    let mapCfg = '';
    try { mapCfg = JSON.stringify(resolveHudHomeMapConfig(rt.state, settings)); } catch (_) { /* ignore */ }
    const procExtra = {};
    if (mapCfg) procExtra.homeMapConfig = mapCfg;
    if (opts && opts.playerAction) procExtra.playerAction = String(opts.playerAction);
    try { procExtra.ruleConfig = resolveHudRuleConfig(rt.state); } catch (_) { /* ignore */ }
    const res = await api.process(chatId, text, procExtra);
    if (!res || typeof res.text !== 'string' || !res.state) throw new Error('引擎没有返回处理后的文本或状态');
    // 双保险：万一引擎版本较旧 / 漏掉某个标签，也不让原始指令标签露到故事正文里
    if (hasRawExecTags(res.text)) res.text = stripKnownTagsFallback(res.text);
    // 台词行标签只给全屏叙述界面用，普通聊天正文不显示 [main]/[smug] 等标签
    try {
        const spClean = stripSpeakerTagsFromText(res.text);
        if (spClean.changed) {
            if (!res.stageText) res.stageText = res.text;
            res.text = spClean.text;
        }
    } catch (_) { /* ignore */ }
    if (!Array.isArray(res.choices) || !res.choices.length) {
        const fc = extractFallbackChoices(text);
        if (fc.length) res.choices = fc;
    }
    return res;
}

// 把一次成功的标签解析结果应用到「聊天里已经存在的这条消息」以及全局状态 / HUD / 全屏界面
async function applyProcessedResult(chatId, messageId, originalText, res) {
    const msgObj = ctx.chat && ctx.chat[messageId];
    const cleaned = typeof res.text === 'string' ? res.text : originalText;
    if (msgObj) {
        const now = String(msgObj.mes || '');
        if (cleaned !== now) {
            msgObj.mes = cleaned;
            if (Array.isArray(msgObj.swipes) && msgObj.swipes.length) {
                const sid = Math.max(0, Math.min(msgObj.swipes.length - 1, Number(msgObj.swipe_id) || 0));
                msgObj.swipes[sid] = cleaned;
            } else {
                msgObj.swipes = [cleaned];
            }
            try { updateMessageBlock(messageId, msgObj); } catch (_) { /* DOM may be gone */ }
        }
        const extra = Object.assign({}, msgObj.extra || {});
        if (res.stageText) extra.mariStageText = res.stageText;
        else delete extra.mariStageText;
        if (Array.isArray(res.choices) && res.choices.length) extra.mariChoices = res.choices.slice(0, 8);
        else delete extra.mariChoices;
        extra.mariProcessed = true;
        delete extra.mariProcessError;
        delete extra.mariRawText;
        delete extra.mariRepairCount;
        msgObj.extra = extra;
    }
    if (res.state) rt.state = res.state;
    try { await ctx.saveChat(); } catch (_) { /* ignore */ }
    const cards = (res.cards || []).filter(c => c && c.type !== 'whisper');
    rt.recentEvents = rt.recentEvents.concat(cards).slice(-40);
    if (settings.writeCardsToChat && res.cards && res.cards.length) {
        try {
            const cardsText = res.cards.map(c => `[${c.title}] ${c.text}`).join('\n');
            ctx.sendSystemMessage('generic', cardsText);
            try { await ctx.saveChat(); } catch (_) { /* ignore */ }
        } catch (_) { /* ignore */ }
    }
    // Apply scene cues to the stage overlay if configured.
    if (res.scene && res.scene.bg && settings.showStage) {
        try {
            await api.setStage(chatId, { background: res.scene.bg });
            const stRes = await api.state(chatId);
            if (stRes && stRes.state) rt.state = stRes.state;
        } catch (err) { console.warn('[yanyuantai] setStage after process', err); }
    }
    try { rt.ui.render(rt.state, rt.recentEvents); } catch (err) { console.warn('[yanyuantai] ui render', err); }
    try { refreshNextBar(); } catch (_) { /* ignore */ }
    // 每回合后自动生成场景背景图 / 战斗场景图 / NPC 头像（不阻塞本轮回复，后台跑完再刷新画面）
    try { maybeAutoAssets(chatId, res); } catch (_) { /* ignore */ }
    // 全屏游戏界面：新回合解析完 → 从头逐段播放这条旁白（打字机），读完末段才出选项
    try { if (rt.gameUI) rt.gameUI.onMessageProcessed(chatId); } catch (err) { console.warn('[yanyuantai] gameUI play', err); }
    // 事件规则插件触发（任意控件值到阈值 → 目标角色 / 窥视点 / 提示词）：立刻 toast 并自动补写一段短旁白
    const ruleEvents = (res && Array.isArray(res.ruleEvents)) ? res.ruleEvents : [];
    if (ruleEvents.length) {
        const moves = ruleEvents.filter(e => e.type === 'move_to_peep' || e.type === 'move_to_room');
        const narrs = ruleEvents.filter(e => e.type === 'narrate');
        const replies = ruleEvents.filter(e => e.type === 'character_reply');
        const sends = ruleEvents.filter(e => e.type === 'send_prompt');
        const tips = [];
        for (const m of moves) {
            if (m.type === 'move_to_peep') tips.push(`👁 ${m.ruleName}：${m.who} ${m.fromRoomName}→${m.toRoomName}（${m.peepName}）`);
            else tips.push(`🚶 ${m.ruleName}：${m.who}→${m.toRoomName}`);
        }
        for (const r of replies) tips.push(`💬 ${r.who || '角色'} 主动回复（${r.ruleName || '发送触发器'}）`);
        for (const s of sends) tips.push(`📨 ${s.ruleName || '发送触发'}：${String(s.text || '').slice(0, 40)}`);
        for (const n of narrs) tips.push(`⚡ ${n.ruleName || '阈值触发'} 已触发`);
        try { if (tips.length) showToast('⚡ ' + tips.slice(0, 2).join('；')); } catch (_) { /* ignore */ }
        const auto = narrs.some(e => e.auto !== false) || replies.some(e => e.auto !== false) || sends.some(e => e.auto !== false);
        if (auto) {
            let tries = 0;
            const tick = () => {
                if (currentChatId() !== chatId) return;
                if (rt.nextBusy || rt.stGenerating || rt.openingBusy) {
                    if (++tries < 16) setTimeout(tick, 500);
                    return;
                }
                if (!rt.state || !hasGameScreenMode(rt.state) || rt.state.mode !== 'roleplay' || !settings.enabled) return;
                continueNextTurn();
            };
            setTimeout(tick, 800);
        }
    }
}

// 解析失败时不要留下卡死的原始标签：剥掉标签后存回去，并让界面继续可用（之后用户可以继续玩；旧回合会由自动修复重试）
async function cleanupFailedReply(chatId, messageId, text, err) {
    const msgObj = ctx.chat && ctx.chat[messageId];
    if (!msgObj) return;
    const fallbackProse = stripKnownTagsFallback(text) || '（这一轮的指令标签解析失败，已移除标签；点「重新生成这一轮」可重试）';
    const spFallback = stripSpeakerTagsFromText(fallbackProse);
    const cleaned = spFallback.text || fallbackProse;
    if (String(msgObj.mes || '') !== cleaned) {
        msgObj.mes = cleaned;
        if (Array.isArray(msgObj.swipes) && msgObj.swipes.length) {
            const sid = Math.max(0, Math.min(msgObj.swipes.length - 1, Number(msgObj.swipe_id) || 0));
            msgObj.swipes[sid] = cleaned;
        } else {
            msgObj.swipes = [cleaned];
        }
        try { updateMessageBlock(messageId, msgObj); } catch (_) { /* ignore */ }
    }
    const fallbackChoices = extractFallbackChoices(text);
    const extra = Object.assign({}, msgObj.extra || {});
    if (spFallback.changed && !extra.mariStageText) extra.mariStageText = fallbackProse;
    extra.mariProcessed = false;
    extra.mariProcessError = String((err && err.message) || err || '处理失败');
    extra.mariRawText = text;
    extra.mariRepairCount = Number(extra.mariRepairCount) || 0;
    if (fallbackChoices.length) extra.mariChoices = fallbackChoices; else delete extra.mariChoices;
    msgObj.extra = extra;
    try { await ctx.saveChat(); } catch (_) { /* ignore */ }
    try { rt.ui.render(rt.state, rt.recentEvents); } catch (_) { /* ignore */ }
    try { refreshNextBar(); } catch (_) { /* ignore */ }
    try { if (rt.gameUI) rt.gameUI.onMessageProcessed(chatId); } catch (_) { /* ignore */ }
}

const processedReply = new Map();

// 解析一条回复：opts.force 跳过 autoProcess（插件自己生成的回合必须解析）；opts.retry 允许同一文本重试
async function processReply(messageId, opts = {}) {
    const chatId = currentChatId();
    if (!chatId || !settings.enabled) return;
    const force = !!(opts && opts.force);
    if (!force && !settings.autoProcess) return;
    const msg = ctx.chat && ctx.chat[messageId];
    if (!msg || msg.is_user || msg.is_system) return;
    // 已经解析完的回合（我们写入时就带了干净正文和选项）不再重复执行标签，避免数值 / 回合数被加两次
    if (!(opts && opts.retry) && msg.extra && msg.extra.mariProcessed === true) return;
    const text = String(msg.mes || '');
    if (!text.trim()) return;
    if (rt.busy) {
        // 上一条还在解析：不丢弃，排队等它结束再处理最新一条（手机上网络/IndexedDB慢时尤其重要）
        rt.pendingReply = { chatId, messageId, force, retry: !!(opts && opts.retry) };
        return;
    }
    const dedupeKey = `${chatId}#${messageId}`;
    if (!(opts && opts.retry) && processedReply.get(dedupeKey) === text) return;
    rt.busy = true;
    try {
        const res = await preProcessGeneratedText(chatId, text);
        await applyProcessedResult(chatId, messageId, text, res);
        processedReply.set(dedupeKey, String((ctx.chat[messageId] && ctx.chat[messageId].mes) || res.text));
        if (processedReply.size > 300) processedReply.delete(processedReply.keys().next().value);
        const msgObj = ctx.chat && ctx.chat[messageId];
        if (msgObj && msgObj.extra) {
            delete msgObj.extra.mariProcessError;
            msgObj.extra.mariProcessed = true;
            try { await ctx.saveChat(); } catch (_) { /* ignore */ }
        }
    } catch (err) {
        console.error('[yanyuantai] processReply failed', err);
        showToast(`标签处理失败：${(err && err.message) || err}`);
        try { await cleanupFailedReply(chatId, messageId, text, err); } catch (_) { /* ignore */ }
    } finally {
        rt.busy = false;
        const next = rt.pendingReply;
        rt.pendingReply = null;
        if (next && currentChatId() === next.chatId && next.messageId !== messageId) {
            setTimeout(() => { processReply(next.messageId, { force: next.force, retry: next.retry }); }, 0);
        }
    }
}

// 自动修复旧记录里「有原始标签、但没解析成功」的插件回合：按轮次回退快照 → 重新解析，用户刷新后可以恢复被卡住的回合
async function repairUnprocessedTurns() {
    if (rt.repairingReplies || rt.busy || rt.nextBusy || rt.stGenerating || rt.openingBusy) return;
    if (!settings.enabled || !rt.state || !hasGameScreenMode(rt.state)) return;
    const chatId = currentChatId();
    if (!chatId) return;
    const chat = ctx.chat || [];
    const from = Math.max(0, chat.length - 20);
    const targets = [];
    for (let i = from; i < chat.length; i++) {
        const m = chat[i];
        if (!m || m.is_user || m.is_system) continue;
        const ex = m.extra || {};
        if (!(ex.marinara_continue || ex.marinara_opening)) continue;
        if (ex.mariProcessed === true) continue;
        if ((Number(ex.mariRepairCount) || 0) >= 2) continue;
        const raw = typeof ex.mariRawText === 'string' && ex.mariRawText ? ex.mariRawText : String(m.mes || '');
        if (!hasRawExecTags(raw)) continue;
        targets.push({ idx: i, raw });
    }
    if (!targets.length) return;
    rt.repairingReplies = true;
    try {
        showToast(`检测到 ${targets.length} 条未解析的回合，正在自动修复…`);
        for (const item of targets) {
            const idx = item.idx;
            if (currentChatId() !== chatId || rt.busy) break;
            const m = ctx.chat && ctx.chat[idx];
            if (!m) continue;
            // 保留原始模型输出，方便解析失败后下次刷新再重试
            m.extra = Object.assign({}, m.extra || {}, {
                mariRawText: item.raw,
                mariRepairCount: (Number(m.extra && m.extra.mariRepairCount) || 0) + 1,
            });
            if (typeof m.extra.mariRawText === 'string') m.mes = item.raw;
            try { updateMessageBlock(idx, m); } catch (_) { /* ignore */ }
            // 不逐条回退旧快照：这些失败回合通常根本没写进 state；按顺序原地重放，避免后面的回合用到过期快照
            await processReply(idx, { force: true, retry: true });
            let guard = 0;
            while (rt.busy && guard++ < 120) await new Promise(r => setTimeout(r, 50));
        }
        try { rt.ui.render(rt.state, rt.recentEvents); } catch (_) { /* ignore */ }
        try { refreshNextBar(); } catch (_) { /* ignore */ }
        try { if (rt.gameUI) rt.gameUI.syncFromChat({ static: true }); } catch (_) { /* ignore */ }
    } finally {
        rt.repairingReplies = false;
    }
}

function scheduleRepairUnprocessed(delay = 350) {
    if (rt.repairTimer) clearTimeout(rt.repairTimer);
    rt.repairTimer = setTimeout(() => {
        rt.repairTimer = null;
        repairUnprocessedTurns().catch(err => console.warn('[yanyuantai] repair turns', err));
    }, delay);
}

// 「一键总开关」：刷新酒馆扩展设置页里 Marinara 区块的按钮 / 勾选状态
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

ctx.eventSource.on(ctx.eventTypes.APP_READY, async () => {
    if (hasDuplicateInstances(document)) { showDuoConflictModal(); return; }
    setupSettingsBlock();
    setupGameToggle();
    await refreshPresetCache();
    try { rt.availableRulesets = (await api.rulesets()).rulesets; rt.ui.setRulesets(rt.availableRulesets); } catch (_) { /* plugin offline */ }
    try { await refreshPresetCache(); } catch (_) { /* ignore */ }
    await refresh();
    applyEnabledState();
});
ctx.eventSource.on(ctx.eventTypes.CHAT_CHANGED, async () => {
    rt.recentEvents = []; hideStartScreen(); hideNextBar();
    rt.gameScreenDismissed = false;
    try { if (rt.gameUI) rt.gameUI.setOpen(false); } catch (_) { /* ignore */ }
    await refresh();
});
ctx.eventSource.on(ctx.eventTypes.CHAT_LOADED, async () => { await refresh(); });
if (ctx.eventTypes.GENERATION_STARTED) ctx.eventSource.on(ctx.eventTypes.GENERATION_STARTED, () => { rt.stGenerating = true; refreshNextBar(); });
if (ctx.eventTypes.GENERATION_STOPPED) ctx.eventSource.on(ctx.eventTypes.GENERATION_STOPPED, () => { rt.stGenerating = false; setTimeout(refreshNextBar, 150); });
ctx.eventSource.on(ctx.eventTypes.EXTENSION_SETTINGS_LOADED, async () => {
    if (hasDuplicateInstances(document)) { showDuoConflictModal(); return; }
    setupSettingsBlock();
    setupGameToggle();
    try { rt.availableRulesets = (await api.rulesets()).rulesets; rt.ui.setRulesets(rt.availableRulesets); } catch (_) { /* plugin offline */ }
    try { await refreshPresetCache(); } catch (_) { /* ignore */ }
    await refresh();
    applyEnabledState();
});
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
    try { captureFinalRequest('chat', data.chat); } catch (_) { /* ignore */ }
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
    try { captureFinalRequest('prompt', data.prompt); } catch (_) { /* ignore */ }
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
