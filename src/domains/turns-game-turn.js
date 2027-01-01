// 回合域 · 主持模式输入拦截（回车 / 发送改走主持人叙事）+ 记录弹窗的重新生成 / 删除这一轮
import { api } from '../api.js';
import { rt } from '../state/store.js';
import { hasGameScreenMode } from '../core/mode.js';

export function createTurnsGameTurn(deps) {
    const {
        ctx, currentChatId, settings, showToast, refreshNextBar, generateOpeningMessage,
        runStoryInject, runDirective, playerTurn, continueNextTurn,
    } = deps;

// 主持模式下拦截「输入框回车 / 点发送按钮」：不用酒馆自带群聊群发，改由主持人统一写一条旁白。
// （设置里「主持模式由主持人统一叙事」可关闭，关闭后走酒馆原生发送，只是回复长度由 CHAT_COMPLETION_SETTINGS_READY 兜底提升）
function gameTurnInterceptActive() {
    if (!settings.enabled) return false;
    if (!rt.state || !hasGameScreenMode(rt.state)) return false;
    if (rt.state.mode === 'conversation') return false;
    // 扮演模式：开启发言锁定时接管输入发送，确保先记录「睡着/离场」事实并锁定唯一回应角色；
    // 不受主持模式专用开关 gameAutoNarrate 影响（关掉「主持人统一叙事」不应连带关掉扮演锁定）
    if (rt.state.mode === 'roleplay') {
        const lockOn = settings.roleplaySpeakerLock !== false && rt.state.roleplaySpeakerLock !== false;
        if (rt.nextBusy || rt.stGenerating || rt.openingBusy) return false;
        return lockOn && currentChatId() === rt.state.chatId;
    }
    if (settings.gameAutoNarrate === false) return false;
    // 主持控制归「下一拍调度」控件：控件不存在、或关掉主持控制，就回到酒馆原生发言逻辑。
    const hw = ((rt.state.hud && rt.state.hud.widgets) || []).find(w => w && w.type === 'host_director' && w.enabled !== false);
    if (!hw || (hw.config && hw.config.hostControl === false)) return false;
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
        const snapRaw = aiMsg && aiMsg.extra && aiMsg.extra.mariSnapKey;
        const snapKey = Number.isFinite(Number(snapRaw)) ? Number(snapRaw) : (aiIndex >= 0 ? aiIndex : startIndex);
        const rb = await api.turnRollback(chatId, snapKey);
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

    return { gameTurnInterceptActive, takeTextareaForGameTurn, handleHistoryAction };
}
