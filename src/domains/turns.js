// 回合域（P3 从 index.js 搬出）：开局画面与开场生成、主持/扮演两条剧情流（下一步 / 选项 / 玩家行动 / 导演指令）、
// HUD 户型图「随时插入剧情」弹窗、游戏回合文本拦截、记录管理（重新生成 / 删除）、下一步栏与场景资源自动生成。
import { api } from '../api.js';
import { rt } from '../state/store.js';
import { hasGameScreenMode } from '../core/mode.js';
import { nextTurnPrompt, playerTurnPrompt, roleplayTurnPrompt, roleplayContinuePrompt, mapRegenPrompt, combatPrompt } from './prompts.js';
import { extractFallbackChoices, stripKnownTagsFallback } from './tags.js';
import { findHudHomeRoom, resolveHudHomeMapConfig } from '../hudmap.js';
import { showNextBar, hideNextBar } from '../nextbar.js';
import { showStartScreen, hideStartScreen, isStartScreenOpen } from '../start.js';
import { makeDraggable } from '../draggable.js';

export function createTurns(deps = {}) {
    const {
        addOneMessage, applyProcessedResult, ctx, currentChatId, getContext,
        llm, openPromptPresetsModal, preProcessGeneratedText, presetTpl, saveSettings,
        sendMessageAsUser, settings, showToast, stopGeneration, syncGameScreen,
    } = deps;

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
    const rawText = String(await llm.quietGenerate({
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
    const text = String(await llm.quietGenerate({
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

    return {
        dismissedStart,
        startScreenEligible,
        maybeShowStartScreen,
        generateOpeningMessage,
        generateContinueMessage,
        interruptGeneration,
        runDirective,
        continueNextTurn,
        roleplayCharAliases,
        inferRoleplayActionLocations,
        playerTurn,
        chooseNextTurn,
        resolveHudInjectRoom,
        buildHudInjectPrompt,
        runStoryInject,
        closeHudMapInjectDialog,
        openHudMapInjectDialog,
        gameTurnInterceptActive,
        takeTextareaForGameTurn,
        handleHistoryAction,
        latestAiMessageIndex,
        refreshNextBar,
        assetsBusy,
        assetsQueued,
        assetsRetry,
        assetKindLabel,
        maybeAutoAssets,
    };
}
