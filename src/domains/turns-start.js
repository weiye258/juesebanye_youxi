// 回合域 · 开局画面与开场 / 继续生成（P3 从 domains/turns.js 拆出）
import { api } from '../api.js';
import { rt } from '../state/store.js';
import { nextTurnPrompt, playerTurnPrompt, roleplayTurnPrompt, roleplayContinuePrompt } from './prompts.js';
import { extractFallbackChoices, stripKnownTagsFallback } from './tags.js';
import { splitHostReply } from './split-reply.js';
import { showStartScreen, hideStartScreen } from '../start.js';

export function createTurnsStart(deps) {
    const {
        addOneMessage, applyProcessedResult, ctx, currentChatId, deleteLastMessage, getContext, llm, openPromptPresetsModal,
        preProcessGeneratedText, presetTpl, settings, showToast, syncGameScreen, refreshNextBar,
    } = deps;

const dismissedStart = new Set();

// 当前这一拍实际接话的主持人（读「下一拍调度」控件；没有就保持旧行为署名旁白）。
function currentHostName(st) {
    const widgets = (st && st.hud && Array.isArray(st.hud.widgets)) ? st.hud.widgets : [];
    const w = widgets.find(x => x && x.type === 'host_director' && x.enabled !== false);
    if (!w) return '旁白';
    const cfg = (w.config && typeof w.config === 'object') ? w.config : {};
    if (cfg.hostControl === false) return '旁白';
    const next = String((st.active && st.active.nextSpeaker) || '').trim();
    const support = String(cfg.supportHostName || '配角主持').trim();
    const scope = String(cfg.supportScope || '').split(/[,，、\s]+/).map(s => s.trim()).filter(Boolean);
    const camps = (cfg.charCamps && typeof cfg.charCamps === 'object') ? cfg.charCamps : {};
    const campSupport = next && (camps[next] === 'support' || camps[next] === '配角阵营');
    const isSupport = !!next && (next === support || scope.includes(next) || campSupport);
    return String((isSupport ? support : (cfg.mainHostName || '主主持')) || (isSupport ? '配角主持' : '主主持')).trim();
}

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
// 主持模式：走酒馆普通生成流式显示（边生成边写草稿），生成完删除草稿 → 按插件规则解析标签 → 拆成主持/角色正式消息写回；
// 扮演模式：仍走静默生成，避免改变角色扮演的上下文处理。
async function generateContinueMessage(chatId, opts = {}) {
    const action = opts.playerAction ? String(opts.playerAction).trim() : '';
    const directive = opts.directive ? String(opts.directive).trim() : '';
    const isRoleplay = !!(rt.state && rt.state.mode === 'roleplay');
    const turnHostName = isRoleplay ? '旁白' : currentHostName(rt.state);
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
    const genOpts = {
        quietPrompt: prompt,
        quietName: directive ? (opts.directiveName || 'Marinara 导演') : (action ? (isRoleplay ? 'Marinara 扮演回应' : 'Marinara 玩家回合') : (isRoleplay ? 'Marinara 扮演推进' : 'Marinara 下一步')),
        responseLength: isRoleplay ? (roleplayTokens > 0 ? roleplayTokens : null) : Math.max(512, Number(settings.gameReplyTokens) || 4096),
        skipWIAN: true,
        removeReasoning: true,
        forceName: turnHostName,
    };
    // 主持模式走酒馆普通生成链路 → 真正边生成边显示；生成结束时酒馆会先把流式草稿写进聊天，
    // 这里删除草稿，再按插件流程解析标签、拆分主持/角色消息写回。
    const useStream = !isRoleplay && typeof llm.streamGenerate === 'function';
    const beforeLen = Array.isArray(getContext().chat) ? getContext().chat.length : -1;
    let text = '';
    let genErr = null;
    let streamedReasoning = '';
    let streamedReasoningSig = null;
    let streamedReasoningDur = null;
    let streamedGenStarted = null;
    let streamedGenFinished = null;
    try {
        text = String(await (useStream ? llm.streamGenerate(genOpts) : llm.quietGenerate(genOpts)) || '').trim();
    } catch (err) {
        genErr = err;
    } finally {
        if (useStream) {
            try {
                const ch = getContext().chat;
                // 酒馆流式草稿里带着模型的思考记录（extra.reasoning）；删草稿前先存下来，
                // 等会挂到正式写入的主持消息上，不然生成完思考过程就消失了。
                for (let i = Math.max(0, beforeLen); Array.isArray(ch) && i < ch.length; i++) {
                    const ex = ch[i] && ch[i].extra;
                    if (ex && typeof ex.reasoning === 'string' && ex.reasoning.trim()) {
                        streamedReasoning = ex.reasoning;
                        streamedReasoningSig = ex.reasoning_signature || null;
                        streamedReasoningDur = ex.reasoning_duration;
                        streamedGenStarted = ch[i].gen_started || null;
                        streamedGenFinished = ch[i].gen_finished || null;
                    }
                }
                while (Array.isArray(ch) && beforeLen >= 0 && ch.length > beforeLen) {
                    if (typeof deleteLastMessage === 'function') await deleteLastMessage();
                    else {
                        ch.pop();
                        const nodes = document.querySelectorAll('#chat .mes');
                        if (nodes.length) nodes[nodes.length - 1].remove();
                    }
                }
            } catch (err) { console.warn('[yanyuantai] remove streaming draft', err); }
        }
    }
    if (genErr) throw genErr;
    if (!text) throw new Error('模型没有返回内容（请检查模型连接 / 最大回复长度）');
    if (currentChatId() !== chatId) throw new Error('聊天已切换，本回合未写入');
    // 先让引擎解析文本（拿干净正文、选项、新状态），再写入聊天：
    // 这样即使酒馆 addOneMessage / DOM 渲染报错，也不会在记录里留下未解析的 [choices]/[skill_check] 原始标签。
    // 本拍锁定角色要在引擎处理前记下（[next:] 会改写 state.active.nextSpeaker）。
    const lockedNext = isRoleplay ? '' : String((rt.state && rt.state.active && rt.state.active.nextSpeaker) || '').trim();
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
    if (turnHostName && turnHostName !== '旁白') turnMeta.host = turnHostName;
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
    const hw = ((rt.state && rt.state.hud && rt.state.hud.widgets) || []).find(w => w && w.type === 'host_director' && w.enabled !== false);
    const splitOn = !isRoleplay && !!res && !!hw && !(hw.config && hw.config.hostControl === false);
    const parts = splitOn
        ? splitHostReply({
            stageText: res.stageText || '',
            text: cleaned,
            hostName: turnHostName || '旁白',
            lockedSpeaker: lockedNext,
            members: (rt.state && rt.state.roster && rt.state.roster.members) || [],
        })
        : [{ name: turnHostName || '旁白', avatar: '', mes: cleaned, role: 'host' }];
    const lastIdx = parts.length - 1;
    let splitStart = -1;
    parts.forEach((part, i) => {
        const isLast = i === lastIdx;
        const partExtra = isLast
            ? extra
            : Object.assign({ marinara_continue: true, mariProcessed: !!res, mariSplit: true }, part.role === 'character' ? { mariCharacter: part.name } : {});
        // 思考记录挂在第一段主持消息上（拆成主持 + 角色多条时，只在最前面显示一份）
        if (i === 0 && streamedReasoning) {
            partExtra.reasoning = streamedReasoning;
            if (streamedReasoningSig) partExtra.reasoning_signature = streamedReasoningSig;
            if (streamedReasoningDur != null) partExtra.reasoning_duration = streamedReasoningDur;
        }
        if (isLast && parts.length > 1) partExtra.mariSplit = true;
        if (parts.length > 1) {
            if (i === 0) splitStart = c.chat.length;
            partExtra.mariSplitStart = splitStart;
            if (isLast) partExtra.mariSnapKey = splitStart;
        }
        const msg = {
            name: part.name,
            is_user: false,
            is_system: false,
            send_date: new Date().toLocaleString(),
            mes: part.mes,
            swipes: [part.mes],
            swipe_id: 0,
            swipe_info: [],
            extra: partExtra,
        };
        if (part.avatar) msg.avatar = part.avatar;
        if (part.force_avatar) msg.force_avatar = part.force_avatar;
        if (i === 0 && streamedReasoning) {
            if (streamedGenStarted) msg.gen_started = streamedGenStarted;
            if (streamedGenFinished) msg.gen_finished = streamedGenFinished;
        }
        c.chat.push(msg);
        try { addOneMessage(msg); } catch (err) { console.warn('[yanyuantai] addOneMessage', err); }
    });
    try { await c.saveChat(); } catch (_) { /* ignore */ }
    const idx = c.chat.length - 1;
    if (res) {
        await applyProcessedResult(chatId, idx, text, res, { skipTextOverwrite: splitOn });
    } else {
        showToast(`标签处理失败：${(procErr && procErr.message) || '未知错误'}`);
        try { rt.ui.render(rt.state, rt.recentEvents); } catch (_) { /* ignore */ }
        try { refreshNextBar(); } catch (_) { /* ignore */ }
        try { if (rt.gameUI) rt.gameUI.onMessageProcessed(chatId); } catch (_) { /* ignore */ }
    }
    return { idx };
}

    return { dismissedStart, startScreenEligible, maybeShowStartScreen, generateOpeningMessage, generateContinueMessage };
}
