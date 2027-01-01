// 回复后处理域（P3 从 index.js 搬出）：
//   · injectPrompt：发给模型前注入稳定提示 + 本回合状态 + 角色感知过滤
//   · preProcessGeneratedText / applyProcessedResult：引擎解析模型输出并写回消息、HUD、全屏界面
//   · cleanupFailedReply / processReply / repairUnprocessedTurns / scheduleRepairUnprocessed：回复清理与失败重试
import { api } from '../api.js';
import { rt } from '../state/store.js';
import { hasGameScreenMode } from '../core/mode.js';
import { GROUP_NUDGE_RE, extractFallbackChoices, gmGroupNudge, hasRawExecTags, messageText, stripInjected, stripKnownTagsFallback } from './tags.js';
import { stripSpeakerTagsFromText } from '../segments.js';
import { resolveHudHomeMapConfig, homemapWidget } from '../hudmap.js';
import { requestMap3dAutoPlay } from '../hudmap/hudmap3d.js';
import { resolveHudRuleConfig } from '../rules.js';
import { runFeatureHooks } from '../core/features.js';

export function createPostprocess(deps = {}) {
    const {
        continueNextTurn, ctx, currentChatId, maybeAutoAssets, refresh,
        refreshNextBar, settings, showToast, updateMessageBlock,
    } = deps;

async function injectPrompt(chat) {
    const chatId = currentChatId();
    if (!Array.isArray(chat)) return chat;
    // 功能控件（如秘语 Hub）有自己的启用开关：即使言渊台主开关或「自动注入」关着，也要让 beforePrompt 钩子运行，
    // 否则用户看到控件开着，模型却收不到规则协议。
    if (!chatId || !settings.enabled || !settings.autoInject) {
        const plain = stripInjected(chat);
        try {
            const h = await runFeatureHooks('beforePrompt', { chat: plain, chatId });
            if (h && Array.isArray(h.chat)) return h.chat;
        } catch (_) { /* ignore */ }
        return plain;
    }
    if (!rt.state || rt.state.chatId !== chatId) await refresh();
    if (!rt.state) {
        const plain = stripInjected(chat);
        try { const h = await runFeatureHooks('beforePrompt', { chat: plain, chatId }); if (h && Array.isArray(h.chat)) return h.chat; } catch (_) { /* ignore */ }
        return plain;
    }
    // 对话模式（Conversation）：默认只注入对话专用提示词（不跑游戏标签、不跑世界/感知/地图），保留功能插件钩子与设置开关
    if (rt.state.mode === 'conversation') {
        let plain = stripInjected(chat);
        if (rt.state.conversationPromptEnabled !== false) {
            try {
                const prepConv = await api.prepare(chatId, {});
                if (prepConv && prepConv.ok && !prepConv.disabled && prepConv.stable) {
                    plain = [{ role: 'system', content: prepConv.stable, _mari: 'conv-stable' }, ...plain];
                }
            } catch (_) { /* ignore */ }
        }
        try {
            const h = await runFeatureHooks('beforePrompt', { chat: plain, chatId });
            if (h && Array.isArray(h.chat)) return h.chat;
        } catch (_) { /* ignore */ }
        return plain;
    }
    let clean = stripInjected(chat);
    let mapCfg = '';
    try { mapCfg = JSON.stringify(resolveHudHomeMapConfig(rt.state, settings)); } catch (_) { /* ignore */ }
    const extra = {};
    if (mapCfg) extra.homeMapConfig = mapCfg;
    try { extra.ruleConfig = resolveHudRuleConfig(rt.state); } catch (_) { /* ignore */ }
    // 声音感知归地图：只要会话里加载了家庭户型图且 effects.hear 开启，任何模式都把群聊记录交给地图声学处理后再发模型。
    const mapWidget = homemapWidget(rt.state);
    let mapSound = false;
    if (mapWidget) {
        try {
            const cfg = resolveHudHomeMapConfig(rt.state, settings, mapWidget);
            mapSound = !!(cfg && cfg.effects && cfg.effects.hear !== false);
        } catch (_) { mapSound = false; }
    }
    if (rt.state.mode === 'game' && mapSound) extra.mapSound = true;
    // 扮演发言锁定：本拍锁定的角色（插件静默生成时用 rt.activeRpSpeaker；酒馆原生触发时询问调度器）
    const rpLockEnabled = rt.state.mode === 'roleplay' && settings.roleplaySpeakerLock !== false && rt.state.roleplaySpeakerLock !== false;
    if (rpLockEnabled) {
        extra.speakerLock = true;
        if (rt.activeRpSpeaker) {
            extra.targetSpeaker = rt.activeRpSpeaker;
        } else {
            try {
                const chArr = ctx.chat || [];
                let lu = '';
                for (let i = chArr.length - 1; i >= 0; i--) {
                    if (chArr[i] && chArr[i].is_user && String(chArr[i].mes || '').trim()) { lu = String(chArr[i].mes || '').trim(); break; }
                }
                const ph = chArr.filter(m => m && !m.is_system).map(m => ({ role: m.is_user ? 'user' : 'assistant', name: m.name || '', content: String(m.mes || ''), is_user: !!m.is_user }));
                const pr = await api.turnPolicy(chatId, { history: ph, lastUserText: rt.rpSpeakerManualOnce ? '' : lu, preferredName: rt.rpSpeakerManualOnce || '' });
                if (pr && pr.decision && pr.decision.speaker) extra.targetSpeaker = pr.decision.speaker;
            } catch (_) { /* ignore */ }
        }
    }
    // 扮演模式，或主持模式（含地图声音 / 配角主持聊天上下文）：把要发给模型的历史消息带给服务端。
    if ((rt.state.mode === 'game' || rt.state.mode === 'roleplay' || mapSound || rpLockEnabled) && Array.isArray(clean)) {
        extra.history = clean;
        // 插件自己的静默生成（旁白推进 / 导演指令 / 锁定角色静默生成）没有酒馆「只以某角色回复」群推，不叠旧群推
        if (rt.quietDepth > 0 || rt.activeRpSpeaker) extra.quietMode = true;
    }
    const prep = await api.prepare(chatId, extra);
    if ((rt.state.mode === 'roleplay' || mapSound) && prep && Array.isArray(prep.history)) {
        // 服务端返回过滤后的历史（保留原消息里的系统提示 / 角色卡 / 指令，只改写剧情对白）。
        clean = prep.history.slice();
    }
    // 主持模式 + 群聊：改写酒馆的群推提示（不然模型只写当前被抽中的那个角色、不按 GM 指令走）
    if ((rt.state.mode === 'game' || (rpLockEnabled && extra.targetSpeaker)) && clean.length) {
        for (let i = clean.length - 1; i >= 0; i--) {
            const m = clean[i];
            if (!m) continue;
            const content = messageText(m);
            if (!content.trim()) continue;
            const hit = GROUP_NUDGE_RE.exec(content);
            if (hit) m.content = (rpLockEnabled && extra.targetSpeaker)
                ? `[系统调度] 本拍只准以「${extra.targetSpeaker}」的身份、视角与口吻回应；其它角色本拍不接话、不插嘴，禁止替玩家行动或说话。`
                : gmGroupNudge(hit[1] || hit[2], rt.state);
            break;
        }
    }
    const strict = settings.strictGmTags && rt.state.mode === 'game'
        ? '\n[STRICT RULE] Never write dice numbers, totals, or sheet deltas as prose. Emit only the intent tag; the engine supplies every number.'
        : '';
    const stableMsg = { role: 'system', content: prep.stable + strict, _mari: 'stable' };
    const turnMsg = { role: 'system', content: prep.turn, _mari: 'turn' };
    // Stable instructions go to the system tier; turn state goes right before the latest user message.
    if (rpLockEnabled) {
        // 发言锁定时回合提示（含 <speaker_lock>）放在消息序列最末尾，离生成点最近，模型最不容易串角色
        clean.push(turnMsg);
    } else {
        const lastUser = clean.map((m, i) => m.role === 'user' ? i : -1).filter(i => i >= 0).pop();
        const insertAt = lastUser >= 0 ? lastUser : clean.length;
        clean.splice(insertAt, 0, turnMsg);
    }
    clean.unshift(stableMsg);
    // 通用功能插件发送前钩子（第三方 / 其他插件用；NTR 情景已并入主持 + 地图感知，不再在这里二次过滤历史）
    try {
        const h = await runFeatureHooks('beforePrompt', { chat: clean, chatId });
        if (h && Array.isArray(h.chat)) clean = h.chat;
    } catch (_) { /* ignore */ }
    return clean;
}

// 先让引擎解析本轮模型输出（不依赖酒馆 DOM / 聊天写入）：返回 { text, state, choices, ... }
async function preProcessGeneratedText(chatId, text, opts = {}) {
    let mapCfg = '';
    try { mapCfg = JSON.stringify(resolveHudHomeMapConfig(rt.state, settings)); } catch (_) { /* ignore */ }
    const procExtra = {};
    if (mapCfg) procExtra.homeMapConfig = mapCfg;
    if (opts && opts.playerAction) procExtra.playerAction = String(opts.playerAction);
    // 本拍锁定接话 / 行动角色（上一拍已指定）：把“本拍唯一主角”传给引擎，用来过滤其他角色硬写的台词与位置标签。
    try {
        const hw = ((rt.state && rt.state.hud && rt.state.hud.widgets) || []).find(w => w && w.type === 'host_director' && w.enabled !== false);
        const cfg = (hw && hw.config) || {};
        const next = String((rt.state && rt.state.active && rt.state.active.nextSpeaker) || '').trim();
        const hostNames = [cfg.mainHostName, cfg.supportHostName, '主主持', '配角主持', '副主持'].map(s => String(s || '').trim()).filter(Boolean);
        if (next && !hostNames.includes(next) && next !== String(rt.state.playerName || '').trim()) procExtra.lockedSpeaker = next;
    } catch (_) { /* ignore */ }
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
    // 通用功能插件生成后钩子（NTR 情景的 [ntr: stat / stage] 已由服务端 tags.js 统一解析并写回控件 config）
    try {
        const h = await runFeatureHooks('afterEngineProcess', { res, rawText: text, chatId, messageId: opts && opts.messageId });
        if (h && h.res && h.res !== res) {
            if (typeof h.res.text === 'string') res.text = h.res.text;
        }
    } catch (_) { /* ignore */ }
    return res;
}

// 把一次成功的标签解析结果应用到「聊天里已经存在的这条消息」以及全局状态 / HUD / 全屏界面
async function applyProcessedResult(chatId, messageId, originalText, res, opts = {}) {
    const msgObj = ctx.chat && ctx.chat[messageId];
    const cleaned = typeof res.text === 'string' ? res.text : originalText;
    if (msgObj) {
        const now = String(msgObj.mes || '');
        // 主持回复被拆成多条角色消息时，最后一条只保留自己的片段，不覆写回整段原文（完整原文在 stageText 里）。
        if (!opts.skipTextOverwrite && cleaned !== now) {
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
    if (!opts.skipCardsToChat && settings.writeCardsToChat && res.cards && res.cards.length) {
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
    // 3D 地图台：本轮回复解析完、地图数据刷新后自动开演（可在 playback.autoPlayOnReply 关闭）
    try { requestMap3dAutoPlay(chatId); } catch (err) { console.warn('[yanyuantai] map3d autoplay', err); }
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
        try {
            if (tips.length) {
                const more = tips.length > 2 ? `（共 ${tips.length} 条，详见「状态」页 · 剧情事件）` : '';
                showToast('⚡ ' + tips.slice(0, 2).join('；') + more);
            }
        } catch (_) { /* ignore */ }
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
    if (!force && rt.state && rt.state.mode === 'conversation' && !settings.conversationParseTags) return;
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
        const res = await preProcessGeneratedText(chatId, text, { messageId });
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

    return {
        injectPrompt,
        preProcessGeneratedText,
        applyProcessedResult,
        cleanupFailedReply,
        processedReply,
        processReply,
        repairUnprocessedTurns,
        scheduleRepairUnprocessed,
    };
}
