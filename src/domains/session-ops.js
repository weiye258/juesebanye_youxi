// 会话操作域（P3 从 index.js 搬出）：模式切换 / 检查点与回退 / 会话开始结束 /
// 世界与面板写回（initWorld/editWorld/setSheet/setStage）/ 掷骰 / 规则集选择 / 清空状态 / 确认弹窗。
import { api } from '../api.js';
import { rt } from '../state/store.js';
import { esc } from '../core/dom.js';
import { makeDraggable } from '../draggable.js';

export function createSessionOps(deps = {}) {
    const {
        collectRoster, ctx, currentChatId, refresh, refreshNextBar,
        showToast,
    } = deps;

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

    return {
        setMode,
        mariConfirm,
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
        roll,
        selectRuleset,
        reset,
    };
}
