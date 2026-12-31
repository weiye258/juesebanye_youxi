// 回合域 · 开局画面与开场 / 继续生成（P3 从 domains/turns.js 拆出）
import { api } from '../api.js';
import { rt } from '../state/store.js';
import { nextTurnPrompt, playerTurnPrompt, roleplayTurnPrompt, roleplayContinuePrompt } from './prompts.js';
import { extractFallbackChoices, stripKnownTagsFallback } from './tags.js';
import { splitHostReply } from './split-reply.js';
import { showStartScreen, hideStartScreen } from '../start.js';
import { resolveSelectedPresetWidgets, installPresetWidgets } from '../session-launcher.js';
import { defaultPresetWidgets } from '../widget-presets.js';

export function createTurnsStart(deps) {
    const {
        addOneMessage, applyProcessedResult, ctx, currentChatId, deleteLastMessage, getContext, llm, openPromptPresetsModal,
        preProcessGeneratedText, presetTpl, settings, showToast, syncGameScreen, refreshNextBar,
    } = deps;

const dismissedStart = new Set();
let lastStartScreenKey = '';
let draftBlueprintText = '';
let startUiErrText = '';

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

function phaseOf(st) {
    if (st && st.phase) return st.phase;
    if (st && st.mode === 'game') return ((st.active && Number(st.active.turnNumber) > 0) || st.startClaimed) ? 'active' : 'ready';
    return 'active';
}

function startScreenEligible() {
    if (!settings.enabled) return false; // 总开关关了就不弹开局画面
    if (rt.openingBusy || !rt.state || rt.state.mode !== 'game') return false;
    const chatId = currentChatId();
    if (!chatId || dismissedStart.has(chatId)) return false;
    return phaseOf(rt.state) === 'setup' || phaseOf(rt.state) === 'ready';
}

// 当前设置下 Game 默认加入的预置控件包（预置控件库解析 + 作息角色名替换）
function gamePresetPack() {
    const lib = (Array.isArray(settings.presetWidgets) && settings.presetWidgets.length) ? settings.presetWidgets : defaultPresetWidgets();
    const ids = Array.isArray(settings.gameDefaultPresetIds) ? settings.gameDefaultPresetIds : ['preset_bond', 'preset_homemap'];
    const memberNames = ((rt.state && rt.state.roster && rt.state.roster.members) || []).map(m => m && m.name).filter(Boolean);
    return resolveSelectedPresetWidgets(lib, ids, { playerName: (rt.state && rt.state.playerName) || '', memberNames });
}

async function syncStateAndUi(chatId) {
    const r = await api.state(chatId);
    if (r && r.state) {
        rt.state = r.state;
        try { rt.ui.render(rt.state, rt.recentEvents); } catch (_) { /* ignore */ }
    }
}

function maybeShowStartScreen(force = false) {
    if (!startScreenEligible()) { lastStartScreenKey = ''; hideStartScreen(); return; }
    const chatId = currentChatId();
    const phase = phaseOf(rt.state);
    const key = chatId + ':' + phase;
    // 同一聊天同一阶段不重复重建 DOM：避免玩家正在编辑蓝图 JSON 时光标被重置
    if (!force && isStartScreenOpenSafe() && lastStartScreenKey === key) return;
    lastStartScreenKey = key;
    const presetPack = gamePresetPack();
    showStartScreen(rt.state, {
        draftBlueprintText,
        errorText: startUiErrText,
        onBlueprintTextChange: v => { draftBlueprintText = v; },
        onOpenPresets: () => openPromptPresetsModal(),
        onOpenWidgets: () => { try { rt.ui.openWidgetList(); } catch (err) { showToast('打开控件提示词失败：' + (err && err.message ? err.message : err)); } },
        onGenerateBlueprint: async () => {
            startUiErrText = '';
            showToast('正在生成世界蓝图（按酒馆当前回复长度上限输出）…');
            const memberNames = ((rt.state.roster && rt.state.roster.members) || []).map(m => m && m.name).filter(Boolean);
            const chars = getContext().characters || [];
            const avatars = chars.filter(c => c && memberNames.includes(c.name)).map(c => c.avatar);
            const sc = rt.state.setupConfig || {};
            const data = await deps.generateWorldData({
                avatars,
                worldName: rt.state.world.name || sc.worldName || '',
                overview: rt.state.world.overview || '',
                setting: sc.setting || rt.state.world.setting || '',
                genre: sc.genre != null ? sc.genre : (rt.state.world.genre || ''),
                tone: sc.tone != null ? sc.tone : (rt.state.world.tone || ''),
                heat: rt.state.world.heat || 'adult',
                difficulty: rt.state.world.difficulty || '普通',
                goals: sc.playerGoals || '',
                playerName: rt.state.playerName || '',
                customHudWidgets: presetPack,
            });
            draftBlueprintText = JSON.stringify(data, null, 2);
            maybeShowStartScreen(true);
        },
        onApplyBlueprint: async (jsonText) => {
            startUiErrText = '';
            let obj = null;
            try { obj = JSON.parse(String(jsonText || '').trim()); } catch (e) { throw new Error('蓝图 JSON 格式有误：' + e.message); }
            if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new Error('蓝图必须是 JSON 对象');
            // 把预置控件包合并到蓝图 hudWidgets 前部（预置排前、AI 补充按 id 去重）
            const bpNode = (obj.blueprint && typeof obj.blueprint === 'object') ? obj.blueprint : obj;
            const aiW = Array.isArray(bpNode.hudWidgets) ? bpNode.hudWidgets : (Array.isArray(obj.hudWidgets) ? obj.hudWidgets : []);
            const seen = new Set(presetPack.map(w => String(w.id)));
            const merged = [...presetPack];
            for (const w of aiW) {
                if (!w || !w.id || seen.has(String(w.id))) continue;
                seen.add(String(w.id));
                merged.push(w);
                if (merged.length >= 12) break;
            }
            bpNode.hudWidgets = merged.slice(0, 12);
            const r = await api.applyBlueprint(chatId, obj);
            if (r && r.state) { rt.state = r.state; try { rt.ui.render(rt.state, rt.recentEvents); } catch (_) {} }
            draftBlueprintText = JSON.stringify(obj, null, 2);
            lastStartScreenKey = '';
            maybeShowStartScreen(true);
        },
        onSkipBlueprint: async () => {
            const r = await api.markReady(chatId);
            if (r && r.state) rt.state = r.state;
            await installPresetWidgets(api, chatId, rt.state, presetPack);
            await syncStateAndUi(chatId);
            lastStartScreenKey = '';
            maybeShowStartScreen(true);
        },
        onBackToSetup: async () => {
            const r = await api.launchSetup(chatId, { mode: 'game', keepWorld: true, playerName: rt.state.playerName });
            if (r && r.state) rt.state = r.state;
            lastStartScreenKey = '';
            maybeShowStartScreen(true);
        },
        onStart: async () => {
            startUiErrText = '';
            rt.openingBusy = true;
            try {
                showToast('正在生成开场场景…');
                await generateOpeningMessage(chatId);
            } finally {
                rt.openingBusy = false;
                dismissedStart.add(chatId);
                lastStartScreenKey = '';
                hideStartScreen();
                setTimeout(() => { try { rt.gameScreenDismissed = false; syncGameScreen({ playLatest: true }); } catch (_) { /* ignore */ } }, 80);
                try { refreshNextBar(); } catch (_) { /* ignore */ }
            }
        },
        onSkip: async () => {
            dismissedStart.add(chatId);
            lastStartScreenKey = '';
            try {
                const r = await api.claimStart(chatId, { skipOpening: true });
                if (r && r.state) { rt.state = r.state; try { rt.ui.render(rt.state, rt.recentEvents); } catch (_) {} }
                setTimeout(() => { try { rt.gameScreenDismissed = false; syncGameScreen({ static: true }); } catch (_) { /* ignore */ } }, 80);
                try { refreshNextBar(); } catch (_) { /* ignore */ }
            } catch (err) { showToast('开始失败：' + ((err && err.message) || err)); }
        },
    });
}

function isStartScreenOpenSafe() {
    try { return document.getElementById('mari-start-screen') != null; } catch (_) { return false; }
}

async function generateOpeningMessage(chatId) {
    const claim = await api.claimStart(chatId, { skipOpening: false });
    if (claim && claim.state) { rt.state = claim.state; try { rt.ui.render(rt.state, rt.recentEvents); } catch (_) { /* ignore */ } }
    if (claim && claim.alreadyStarted) { hideStartScreen(); return { alreadyStarted: true }; }
    return generateContinueMessage(chatId, { opening: true });
}

// ─── 「▶ 下一步」剧情流（对齐 Marinara 原版：点击选项/继续 → 故事一直往下走）──
// 两条路：① 主持人每回合结尾给 [choices: "A"|"B"|"C"] → 渲染成可点按钮，点一下 = 把这句当成玩家行动发出去；
// ② 「让主持人继续（不用输入）」→ 静默生成一段主持人叙事（署名旁白）写进群聊并解析，玩家不输入剧情也继续走。

// 主持模式统一走这一条：① 玩家没输入（「让主持人继续」）→ 推动剧情；② 玩家点了选项 / 打了字（playerAction）→ 写这一回合的后果；③ 导演指令（directive：重绘地图 / 战斗遭遇）。
// 主持模式：走酒馆普通生成流式显示（边生成边写草稿），生成完删除草稿 → 按插件规则解析标签 → 拆成主持/角色正式消息写回；
// 扮演模式：仍走静默生成，避免改变角色扮演的上下文处理。
async function generateContinueMessage(chatId, opts = {}) {
    rt.turnRunning = (rt.turnRunning || 0) + 1;
    try {
    const action = opts.playerAction ? String(opts.playerAction).trim() : '';
    const directive = opts.directive ? String(opts.directive).trim() : '';
    const isOpening = !!opts.opening && !(rt.state && rt.state.mode === 'conversation');
    const isRoleplay = !!(rt.state && rt.state.mode === 'roleplay');
    const rpLockOn = isRoleplay && settings.roleplaySpeakerLock !== false && (!rt.state || rt.state.roleplaySpeakerLock !== false);
    const useRpLock = rpLockOn && !directive && !isOpening;
    const playerName = String((rt.state && rt.state.playerName) || (getContext().name1) || '玩家').trim() || '玩家';
    let lockedSpeaker = '';
    let lastUserText = action;
    if (useRpLock) {
        if (!lastUserText) {
            const chArr = ctx.chat || [];
            for (let i = chArr.length - 1; i >= 0; i--) {
                if (chArr[i] && chArr[i].is_user && String(chArr[i].mes || '').trim()) { lastUserText = String(chArr[i].mes || '').trim(); break; }
            }
        }
        const manualPick = String(opts.targetSpeaker || rt.rpSpeakerManualOnce || '').trim();
        rt.rpSpeakerManualOnce = null; // 下拉手动指定只用一次
        try {
            const policyHistory = (ctx.chat || []).filter(m => m && !m.is_system).map(m => ({
                role: m.is_user ? 'user' : 'assistant', name: m.name || '', content: String(m.mes || ''), is_user: !!m.is_user,
            }));
            const pr = await api.turnPolicy(chatId, { history: policyHistory, lastUserText, preferredName: manualPick });
            const dec = (pr && pr.decision) || {};
            lockedSpeaker = String(dec.speaker || '').trim();
            if (manualPick && lockedSpeaker !== manualPick) {
                showToast(`「${manualPick}」当前睡着或不在场，本拍由「${lockedSpeaker || '其他在场角色'}」回应`);
            }
        } catch (err) { console.warn('[yanyuantai] turn policy failed', err); }
        if (!lockedSpeaker) {
            const members = ((rt.state && rt.state.roster && rt.state.roster.members) || []).map(m => m && m.name).filter(Boolean);
            lockedSpeaker = manualPick || members.find(n => n !== playerName) || '';
        }
        if (!lockedSpeaker) throw new Error('没有可用于回应的角色（请确认会话已选角色卡）');
    }
    const turnHostName = useRpLock ? lockedSpeaker : (isRoleplay ? '旁白' : currentHostName(rt.state));
    const prompt = useRpLock
        ? (presetTpl('roleplaySpeakerTurnPrompt', {
            action_line: action ? `玩家刚说了 / 做了：「${action}」。` : (lastUserText ? `承接刚才的话：「${lastUserText}」。` : '玩家安静看着你，由你主动做一个动作或说一句话。'),
            speaker: lockedSpeaker,
            user: playerName,
        }) || `本轮只以「${lockedSpeaker}」的身份回应：只写 ${lockedSpeaker} 本人的动作、神态、心理与台词，不要替玩家或其他角色说话。`)
        : isOpening
            ? (presetTpl('gameOpeningDirective') || '现在直接开始本游戏的第一段主持人开场（不可见启动信号，不是玩家行动，正文绝不提及开始指令），按当前世界与 <opening_scene> 直接写第一段叙事与角色台词，结尾给 [choices]。')
            : directive || (action
                ? (isRoleplay ? roleplayTurnPrompt(action) : playerTurnPrompt(action))
                : (isRoleplay ? roleplayContinuePrompt() : nextTurnPrompt()));
    // 输出长度跟随酒馆「回复长度」（0 = 传 null，完全不传 responseLength 覆盖）
    const rpLimitRaw = Number(settings.roleplayReplyTokens);
    const roleplayTokens = Number.isFinite(rpLimitRaw) && rpLimitRaw > 0 ? Math.max(128, Math.min(32768, Math.round(rpLimitRaw))) : 0;
    const gameLimitRaw = Number(settings.gameReplyTokens);
    const gameTokens = Number.isFinite(gameLimitRaw) && gameLimitRaw > 0 ? Math.max(256, Math.min(65536, Math.round(gameLimitRaw))) : 0;
    // 生成前先给当前状态拍一份快照（key = 即将写入的旁白消息序号），供「记录」里删除 / 重新生成时回退数值
    try {
        const c0 = getContext();
        const snapKey = Array.isArray(c0.chat) ? c0.chat.length : -1;
        if (snapKey >= 0) await api.turnSnapshot(chatId, snapKey);
    } catch (err) { console.warn('[yanyuantai] turn snapshot', err); }
    const genOpts = {
        quietPrompt: prompt,
        quietName: useRpLock ? lockedSpeaker : isOpening ? 'Marinara 开场' : directive ? (opts.directiveName || 'Marinara 导演') : (action ? (isRoleplay ? 'Marinara 扮演回应' : 'Marinara 玩家回合') : (isRoleplay ? 'Marinara 扮演推进' : 'Marinara 下一步')),
        responseLength: isRoleplay ? (roleplayTokens > 0 ? roleplayTokens : null) : (gameTokens > 0 ? gameTokens : null),
        skipWIAN: true,
        removeReasoning: true,
        forceName: useRpLock ? lockedSpeaker : turnHostName,
    };
    if (useRpLock) genOpts.forceName = lockedSpeaker;
    // 所有模式统一走流式生成：边生成边看到字、手机上不再像卡死，且可用打断键中止；
    // 生成结束时酒馆会先把流式草稿写进聊天，这里删除草稿，再按插件流程解析标签并写回正式消息。
    const useStream = typeof llm.streamGenerate === 'function';
    const beforeLen = Array.isArray(getContext().chat) ? getContext().chat.length : -1;
    let text = '';
    let genErr = null;
    let streamedReasoning = '';
    let streamedReasoningSig = null;
    let streamedReasoningDur = null;
    let streamedGenStarted = null;
    let streamedGenFinished = null;
    try {
        if (useRpLock && lockedSpeaker) rt.activeRpSpeaker = lockedSpeaker;
        text = String(await (useStream ? llm.streamGenerate(genOpts) : llm.quietGenerate(genOpts)) || '').trim();
    } catch (err) {
        genErr = err;
    } finally {
        rt.activeRpSpeaker = '';
        rt.stGenerating = false; // 无论正常结束、报错还是打断，都确保流式忙碌标记复位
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
    {
        try {
            res = await preProcessGeneratedText(chatId, text, { playerAction: isOpening ? '' : action });
        } catch (err) {
            procErr = err;
            console.warn('[yanyuantai] turn pre-process failed', err);
        }
    }
    if (res && (!Array.isArray(res.choices) || !res.choices.length)) {
        const fc0 = extractFallbackChoices(text);
        if (fc0.length) res.choices = fc0;
    }
    let cleaned = res ? String(res.text || '') : (useRpLock ? text.trim() : stripKnownTagsFallback(text));
    if (!cleaned.trim()) cleaned = opts.fallbackText || '（主持人调整了当前场景）';
    const c = getContext();
    const turnMeta = useRpLock
        ? { kind: 'roleplay_speaker', speaker: lockedSpeaker }
        : isOpening
            ? Object.assign({ kind: 'opening' }, opts.turnMeta || {})
            : directive
                ? Object.assign({ kind: 'directive', directive: opts.directiveKind || 'map' }, opts.turnMeta || {})
                : action
                    ? { kind: 'player', action, choice: !!opts.choice }
                    : { kind: 'continue' };
    if (turnHostName && turnHostName !== '旁白') turnMeta.host = turnHostName;
    const extra = { marinara_continue: true, mariTurn: turnMeta };
    if (useRpLock) extra.mariCharacter = lockedSpeaker;
    if (isOpening) extra.marinara_opening = true;
    if (res) {
        extra.mariProcessed = true;
        if (res.stageText) extra.mariStageText = res.stageText;
        if (Array.isArray(res.choices) && res.choices.length) extra.mariChoices = res.choices.slice(0, 8);
    } else if (!useRpLock) {
        extra.mariProcessError = String((procErr && procErr.message) || procErr || '处理失败');
        extra.mariRawText = text;
        const fc = extractFallbackChoices(text);
        if (fc.length) extra.mariChoices = fc;
    }
    const hw = ((rt.state && rt.state.hud && rt.state.hud.widgets) || []).find(w => w && w.type === 'host_director' && w.enabled !== false);
    const splitOn = !isRoleplay && !!res && !!hw && !(hw.config && hw.config.hostControl === false);
    const roleplayCard = useRpLock ? (getContext().characters || []).find(c => c && c.name === lockedSpeaker) : null;
    const parts = useRpLock
        ? [{ name: lockedSpeaker, avatar: (roleplayCard && roleplayCard.avatar) || '', mes: cleaned, role: 'character' }]
        : splitOn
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
        await applyProcessedResult(chatId, idx, text, res, { skipTextOverwrite: splitOn, skipCardsToChat: useRpLock });
    } else if (useRpLock) {
        try { rt.ui.render(rt.state, rt.recentEvents); } catch (_) { /* ignore */ }
        try { refreshNextBar(); } catch (_) { /* ignore */ }
        try { if (rt.gameUI) rt.gameUI.onMessageProcessed(chatId); } catch (_) { /* ignore */ }
    } else {
        showToast(`标签处理失败：${(procErr && procErr.message) || '未知错误'}`);
        try { rt.ui.render(rt.state, rt.recentEvents); } catch (_) { /* ignore */ }
        try { refreshNextBar(); } catch (_) { /* ignore */ }
        try { if (rt.gameUI) rt.gameUI.onMessageProcessed(chatId); } catch (_) { /* ignore */ }
    }
    return { idx };
    } finally {
        rt.turnRunning = Math.max(0, (rt.turnRunning || 1) - 1);
        rt.stGenerating = false;
    }
}

    return { dismissedStart, startScreenEligible, maybeShowStartScreen, generateOpeningMessage, generateContinueMessage };
}
