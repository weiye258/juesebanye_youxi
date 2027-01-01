// 回合域 · 剧情流（打断 / 导演指令 / 继续 / 玩家回合 / 选项 / 下一步栏 / 位置推断）
import { api } from '../api.js';
import { rt } from '../state/store.js';
import { hasGameScreenMode } from '../core/mode.js';
import { mapRegenPrompt, combatPrompt } from './prompts.js';
import { showNextBar, hideNextBar } from '../nextbar.js';
import { resolveHudHomeMapConfig } from '../hudmap.js';
import { isStartScreenOpen } from '../start.js';
import { mariConfirm } from './session-ops.js';
import { findLastRound } from './turn-round.js';

export function createTurnsFlow(deps) {
    const {
        ctx, currentChatId, getContext, settings, showToast, stopGeneration, sendMessageAsUser, generateContinueMessage,
    } = deps;

    // 判断当前是否真的有生成在跑：若本插件没有正在执行的生成回合，则自动清理残留的 stGenerating / nextBusy，
    // 杜绝一次报错或手机切后台后「下一步」按钮永久 disabled、点选项永远没反应。
    function isTrulyBusy() {
        let stDomBusy = false;
        try { const stop = document.getElementById('mes_stop'); stDomBusy = !!(stop && stop.offsetParent !== null); } catch (_) {}
        if ((rt.turnRunning || 0) > 0) return true;
        if (rt.stGenerating || rt.nextBusy) {
            rt.stGenerating = false;
            rt.nextBusy = false;
            try { if (rt.gameUI) rt.gameUI.setGenerating(false); } catch (_) {}
        }
        return stDomBusy;
    }

    const OPENING_FAIL_KEY = chatId => 'mari.rp.openingFail.' + chatId;
    function readOpeningFail(chatId) { try { return sessionStorage.getItem(OPENING_FAIL_KEY(chatId)) === '1'; } catch (_) { return false; } }
    function setOpeningFail(chatId, on) {
        try { if (on) sessionStorage.setItem(OPENING_FAIL_KEY(chatId), '1'); else sessionStorage.removeItem(OPENING_FAIL_KEY(chatId)); } catch (_) {}
    }
    let retryEl = null;
    try { window.addEventListener('mari-refresh-nextbar', () => { try { refreshNextBar(); } catch (_) {} }); } catch (_) {}
    function renderOpeningRetryBanner() {
        const chatId = currentChatId();
        const st = rt.state;
        const show = !!(chatId && st && st.mode === 'roleplay' && settings.enabled && readOpeningFail(chatId));
        if (!retryEl) {
            retryEl = document.createElement('div');
            retryEl.id = 'mari-opening-retry';
            retryEl.style.cssText = 'margin:8px 0;padding:10px 12px;border:1px solid rgba(245,158,11,.55);border-radius:10px;background:rgba(30,24,15,.95);color:#fde68a;font-size:13px;line-height:1.5';
        }
        if (!show) { if (retryEl.parentNode) retryEl.remove(); return; }
        retryEl.innerHTML = '<div style="margin-bottom:8px"><b>上次 AI 开场没生成成功</b>（聊天目前还是空的，可以直接选一种方式继续，不会污染聊天记录）</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px">' +
            '<button type="button" data-rp-retry="ai" style="padding:6px 10px;border-radius:7px;border:1px solid #f59e0b;background:#78350f;color:#fff;cursor:pointer">↻ 重试 AI 开场</button>' +
            '<button type="button" data-rp-retry="card" style="padding:6px 10px;border-radius:7px;border:1px solid #64748b;background:#1e293b;color:#e2e8f0;cursor:pointer">用角色卡开场白</button>' +
            '<button type="button" data-rp-retry="ignore" style="padding:6px 10px;border-radius:7px;border:1px solid #475569;background:transparent;color:#cbd5e1;cursor:pointer">忽略，我自己先开口</button>' +
            '</div>';
        const host = document.getElementById('form_sheld');
        if (host && retryEl.parentNode !== host) host.insertBefore(retryEl, host.firstChild);
        else if (!host && !retryEl.parentNode) document.body.appendChild(retryEl);
        retryEl.onclick = async (ev) => {
            const btn = ev.target && ev.target.closest ? ev.target.closest('[data-rp-retry]') : null;
            if (!btn) return;
            const kind = btn.getAttribute('data-rp-retry');
            if (kind === 'ignore') { setOpeningFail(chatId, false); renderOpeningRetryBanner(); return; }
            if (kind === 'ai') {
                if (isTrulyBusy()) { showToast('还在生成中，请稍等'); return; }
                setOpeningFail(chatId, false); renderOpeningRetryBanner();
                continueNextTurn();
                return;
            }
            if (kind === 'card') {
                const c = getContext();
                const members = ((st.roster && st.roster.members) || []).map(m => m.name);
                const card = (c.characters || []).find(ch => ch && members.includes(ch.name) && String(ch.first_mes || '').trim()) || (c.characters || []).find(ch => ch && String(ch.first_mes || '').trim());
                if (!card) { showToast('没找到可用的角色卡开场白（first_mes 为空）'); return; }
                const msg = { name: card.name, is_user: false, is_system: false, send_date: new Date().toLocaleString(), mes: card.first_mes, extra: { marinara_continue: true, mariProcessed: true } };
                c.chat.push(msg);
                try { const cAdd = c.addOneMessage; if (typeof cAdd === 'function') await cAdd(msg); } catch (_) {}
                try { await c.saveChat(); } catch (_) {}
                setOpeningFail(chatId, false); renderOpeningRetryBanner(); refreshNextBar();
            }
        };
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
    if (!chatId || !rt.state || !hasGameScreenMode(rt.state) || rt.busy) return;
    if (isTrulyBusy() || rt.openingBusy) { showToast('还在生成中，请稍等或先点「打断」'); return; }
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
    if (!chatId || !rt.state || !hasGameScreenMode(rt.state)) { showToast('当前聊天状态还没加载好，稍等一秒再点'); return; }
    if (!settings.enabled) { showToast('Marinara 已关闭'); return; }
    if (isTrulyBusy() || rt.openingBusy) { showToast('正在生成中…可点「打断」中止后再继续'); return; }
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
    if (!chatId || !rt.state || !hasGameScreenMode(rt.state)) { showToast('当前聊天状态还没加载好，稍等一秒再点'); return; }
    if (!settings.enabled) { showToast('Marinara 已关闭'); return; }
    if (isTrulyBusy() || rt.openingBusy) { showToast('正在生成中…可点「打断」中止后再试'); return; }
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
    if (isTrulyBusy() || rt.openingBusy) { showToast('正在生成中…可点「打断」中止后再选'); return; }
    if (!rt.state || !hasGameScreenMode(rt.state)) { showToast('当前不在扮演/主持会话中'); return; }
    // 扮演模式（无论锁定与否）点选项一律作为玩家行动交给角色回应，绝不退回酒馆原生群推（MANUAL 群策略下原生群推不会自动接话）
    if (rt.state.mode === 'roleplay' || settings.gameAutoNarrate !== false) {
        playerTurn(t, undefined, { choice: true });
        return;
    }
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
        renderOpeningRetryBanner();
        const chatId = currentChatId();
        if (!chatId || !rt.state || rt.state.mode === 'conversation' || !settings.enabled || settings.showNextBar === false) { hideNextBar(); return; }
        if (isStartScreenOpen() || rt.openingBusy) { hideNextBar(); return; }
        const idx = latestAiMessageIndex();
        if (idx < 0) { hideNextBar(); return; }
        const msg = ctx.chat[idx];
        const choices = (msg.extra && Array.isArray(msg.extra.mariChoices)) ? msg.extra.mariChoices : [];
        const canRollback = !!findLastRound(ctx.chat || []);
        const rpLockOn = rt.state.mode === 'roleplay' && settings.roleplaySpeakerLock !== false && rt.state.roleplaySpeakerLock !== false;
        const pf = (rt.state.presenceFacts && typeof rt.state.presenceFacts === 'object') ? rt.state.presenceFacts : {};
        const playerN = String(rt.state.playerName || (ctx.name1 || '')).trim();
        const rosterMembers = (rt.state.roster && Array.isArray(rt.state.roster.members)) ? rt.state.roster.members : [];
        const speakers = rpLockOn ? rosterMembers
            .map(m => m && m.name).filter(n => n && n !== playerN).map(n => {
                const f = pf[n];
                const reason = f && f.asleep === true ? '睡着' : (f && f.present === false ? '不在场' : '');
                return { name: n, blockedReason: reason };
            }) : [];
        showNextBar({
            choices,
            mode: rt.state.mode,
            canContinue: rpLockOn ? true : undefined,
            showSpeakerPicker: rpLockOn,
            speakers,
            selectedSpeaker: rt.rpSpeakerManualOnce || '',
            onSpeakerChange: (name) => { rt.rpSpeakerManualOnce = name || null; refreshNextBar(); },
            busy: isTrulyBusy(),
            generating: rt.stGenerating,
            canRollback,
            onChoose: chooseNextTurn,
            onContinue: continueNextTurn,
            onRollback: rollbackLastTurn,
        });
    } catch (err) { console.warn('[yanyuantai] next bar', err); }
}

// 「↶ 回退上一轮」：下一步条 / 全屏游戏界面共用。
// 先弹确认（列出会删几条消息、数值是否有快照可回退），确认后交给记录弹窗同一套「删除这一轮及之后」实现：
// 服务端把状态回退到这一轮开始前的快照 + 删掉这一轮及之后的聊天消息 + 刷新界面。
async function rollbackLastTurn() {
    const chatId = currentChatId();
    if (!chatId || !rt.state) { showToast('请先打开一个带 Marinara 状态的聊天'); return; }
    if (rt.nextBusy || rt.stGenerating || rt.openingBusy || rt.busy) { showToast('还在写，等这一轮写完再操作'); return; }
    const chat = ctx.chat || [];
    const last = findLastRound(chat);
    if (!last) { showToast('还没有可以回退的回合'); return; }
    const lastMsg = last.aiIndex >= 0 ? chat[last.aiIndex] : null;
    const snapRaw = lastMsg && lastMsg.extra && lastMsg.extra.mariSnapKey;
    const snapKey = Number.isFinite(Number(snapRaw)) ? Number(snapRaw) : (last.aiIndex >= 0 ? last.aiIndex : last.startIndex);
    let hasSnap = false;
    try {
        const r = await api.turnSnapshots(chatId);
        hasSnap = !!(r && Array.isArray(r.keys) && r.keys.includes(snapKey));
    } catch (_) { hasSnap = false; }
    const cut = chat.length - last.startIndex;
    const lines = [
        `会删除最近这一轮：从第 ${last.startIndex + 1} 条消息起的 ${cut} 条聊天消息（${last.aiIndex >= 0 ? '含主持人的旁白' : '只有你的行动'}）。`,
        hasSnap
            ? 'HUD 控件数值 / 角色好感欲望 / 时间 / 地点 / 任务 / 背包等，会一起回到这一轮开始之前。'
            : '⚠ 这一轮没有数值快照（旧记录）：只删聊天消息，数值不会回退。',
        '回退后无法撤销（可以重新输入行动，或让主持人继续）。',
    ];
    const yes = await mariConfirm('回退上一轮？', lines, '回退上一轮');
    if (!yes) return;
    if (currentChatId() !== chatId) return;
    if (typeof deps.onRollbackRound !== 'function') { showToast('当前版本不支持回退上一轮'); return; }
    await deps.onRollbackRound({ type: 'delete', aiIndex: last.aiIndex, startIndex: last.startIndex });
}

    return {
        interruptGeneration, runDirective, continueNextTurn, roleplayCharAliases, inferRoleplayActionLocations,
        playerTurn, chooseNextTurn, latestAiMessageIndex, refreshNextBar, rollbackLastTurn, isTrulyBusy,
    };
}
