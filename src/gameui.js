import { esc } from './core/dom.js';
// 原版 Marinara 风格的全屏游戏界面（对齐 7860 原版「我和秀兰的隐奸之旅」的布局与交互）：
//   左上：天数·时段·地点 pills + 节点地图（锁定 / 再生成 / 缩小 / 放大）
//   右上/右侧：角色资料气泡 + 退出；四角 HUD 图标 ❤️📍🔥⏱️（点开看对应控件）
//   底部：叙述框（逐段「下一步」+ 打字机 + 台词/心声/动作/低语样式）→ 读完末段才出选项
//   按钮行：[记录][背包][战斗][收起叙述][⋯ 设置]  |  [打断(生成中)] [自动播放段落 ▶] [下一步]
//   最底：可直接输入行动 / 台词的输入框
// 数据来源：同一套 state（服务端 /state、/turn/process 返回），历史仍由酒馆群聊 jsonl 记录。
import { parseGameSegments, exprZh } from './segments.js';
import { renderHudHomeMap, homemapWidget, nodemapWidget, applyHudHomeMapSize } from './hudmap.js';
import { ruleWidgetStatus } from './rules.js';
import { scheduleSnapshot, createDefaultScheduleWidget } from './schedule.js';
import { makeDraggable } from './draggable.js';
import { createGameState } from './gameui/state.js';

const clamp100 = n => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));
const fmtTimer = sec => {
    const s = Math.max(0, Math.round(Number(sec) || 0));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};
const nl2br = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');

function periodLabel(hour) {
    const h = Number(hour) || 0;
    return h < 6 ? '凌晨' : h < 12 ? '上午' : h < 14 ? '中午' : h < 18 ? '下午' : h < 21 ? '傍晚' : '深夜';
}

export function createGameUI(handlers) {
    // 运行态（root/els/opened/lastState/播放状态/计时器等）集中在 src/gameui/state.js 的 gs 对象里，
    // 子模块 hud-view / playback / modals 与主闭包共用同一个 gs。
    const gs = createGameState(handlers);
    const { getSettings, getState, getChat, hiddenSet, visibleWidgets, R } = gs;

    // 当前会话还没有作息调度台时：点 🕒 直接自动建一个（套好当前角色与默认作息），不用先手配 JSON
    function addScheduleForCurrentChat() {
        const state = gs.lastState || getState();
        if (!state || !state.hud) return Promise.resolve(null);
        const widgets = Array.isArray(state.hud.widgets) ? state.hud.widgets : [];
        if (widgets.some(w => w && w.type === 'schedule')) return Promise.resolve(null);
        if (!handlers.saveWidgets) return Promise.resolve(null);
        const w = createDefaultScheduleWidget(state);
        const next = widgets.concat(w);
        if (handlers.showToast) handlers.showToast('已为当前会话自动添加作息调度台（套用当前角色与默认作息），点 🕒 再点「展开调度台」可改时间轴');
        gs.popKind = 'schedule';
        return Promise.resolve(handlers.saveWidgets(next)).then(() => {
            const cur = gs.lastState || state;
            const groups = cornerGroups(cur);
            if (groups.schedule && groups.schedule.length) {
                renderCorners(cur);
                renderPop();
            }
            return w;
        });
    }

    // ── DOM ──
    function mount() {
        if (gs.root) return;
        gs.root = document.createElement('div');
        gs.root.id = 'mari-game';
        gs.root.innerHTML = `
            <div class="mari-game-bg" data-el="bg"></div>
            <div class="mari-game-shade"></div>
            <div class="mari-game-sprites" data-el="sprites"></div>
            <div class="mari-game-mapbox" data-el="mapbox">
                <div class="mari-game-pills" data-el="pills"></div>
                <div class="mari-game-nodemap" data-el="nodemap">
                    <div class="mari-game-map" data-el="map"></div>
                    <div class="mari-game-mapctl">
                        <button data-g="maplock" title="锁定地图面板（不再随新回合自动收起）">🔒 锁定地图</button>
                        <button data-g="regenmap" title="让主持人重新规划当前区域的节点地图">🗺 再生成一张地图</button>
                        <button data-g="zoomout" title="缩小地图">－</button>
                        <button data-g="zoomin" title="放大地图">＋</button>
                    </div>
                </div>
                <div class="mari-game-homemap" data-el="homemap"></div>
                <div class="mari-game-pairstage" data-el="pairstage"></div>
            </div>
            <div class="mari-game-topright">
                <button class="mari-game-bubble" data-g="chars" title="角色资料 / 任务 / 时钟">👤 角色</button>
                <button class="mari-game-exit" data-g="exit" title="退出全屏游戏界面（酒馆聊天记录仍保留全部历史）">⛶ 退出</button>
            </div>
            <div class="mari-game-corners" data-el="corners"></div>
            <div class="mari-game-pop" data-el="pop" hidden></div>
            <div class="mari-game-narr" data-el="narr">
                <div class="mari-game-narr-head">
                    <span class="mari-game-narr-title">📖 叙述</span>
                    <span class="mari-game-progress" data-el="progress"></span>
                    <span class="mari-game-gen" data-el="gen" hidden>主持人正在写…</span>
                </div>
                <div class="mari-game-narr-body" data-el="body"></div>
                <div class="mari-game-choices" data-el="choices"></div>
            </div>
            <div class="mari-game-actions">
                <div class="mari-game-act-left">
                    <button data-g="log" title="查看本局全部历史（存在酒馆群聊记录里）">记录</button>
                    <button data-g="bag" title="背包与物品类控件">背包</button>
                    <button data-g="combat" title="让主持人立刻引入一场战斗 / 冲突遭遇">战斗</button>
                    <button data-g="collapse" title="收起 / 展开叙述框">收起叙述</button>
                    <button data-g="settings" title="打开 Marinara 面板 / 设置">⋯ 更多</button>
                </div>
                <div class="mari-game-act-right">
                    <button data-g="interrupt" class="mari-game-interrupt" hidden>■ 打断</button>
                    <button data-g="autoplay" class="mari-game-autoplay">自动播放段落 ▶</button>
                    <button data-g="next" class="mari-game-next">下一步</button>
                </div>
            </div>
            <div class="mari-game-inputbar">
                <input type="text" data-el="input" placeholder="也可以直接输入你要做的事 / 要说的话，回车发送…" autocomplete="off" spellcheck="false">
                <button data-g="send">发送</button>
            </div>
            <div class="mari-game-modal" data-el="modal" hidden>
                <div class="mari-game-modal-box">
                    <div class="mari-game-modal-head"><b data-el="mtitle"></b><button data-g="closemodal">✕</button></div>
                    <div class="mari-game-modal-body" data-el="mbody"></div>
                </div>
            </div>
        `;
        document.body.appendChild(gs.root);
        for (const k of ['bg', 'sprites', 'mapbox', 'pills', 'nodemap', 'map', 'homemap', 'pairstage', 'corners', 'pop', 'narr', 'progress', 'gen', 'body', 'choices', 'input', 'modal', 'mtitle', 'mbody']) {
            gs.els[k] = gs.root.querySelector(`[data-el="${k}"]`) || null;
        }
        gs.modalDrag = makeDraggable(
            gs.root.querySelector('.mari-game-modal-head'),
            gs.root.querySelector('.mari-game-modal-box'),
            'mari.winpos.gamemodal'
        );
        gs.root.addEventListener('click', onClick);
        document.addEventListener('mousedown', e => {
            if (!gs.popKind || !gs.root) return;
            if (e.target.closest && (e.target.closest('.mari-game-pop') || e.target.closest('.mari-gcorner'))) return;
            closePop();
        }, true);
        gs.tickTimer = setInterval(tickTimers, 1000);
        document.addEventListener('keydown', e => {
            if (!gs.opened || e.key !== 'Escape') return;
            if (document.body.classList.contains('mari-game-panel-open')) { setGamePanel(false); e.stopPropagation(); return; }
            if (gs.els.modal && !gs.els.modal.hidden) { closeModal(); return; }
            if (gs.popKind) closePop();
        }, true);
    }

    function setGamePanel(open) {
        document.body.classList.toggle('mari-game-panel-open', !!open);
        const b = gs.root && gs.root.querySelector('[data-g="settings"]');
        if (b) b.textContent = open ? '✕ 收起面板' : '⋯ 更多';
    }

    function onClick(e) {
        const t = e.target;
        if (!t || !t.closest) return;
        // 面板开着时点游戏界面上的其它位置 → 顺手把 Marinara 面板收起来（防止展开后收不回去）
        if (document.body.classList.contains('mari-game-panel-open') && !(t.closest('[data-g="settings"]'))) setGamePanel(false);
        // HUD 控件上的 ✎：在全屏游戏界面的四角弹层里也能打开控件编辑器
    const wgEdit = t.closest('[data-wg-edit]');
    if (wgEdit) {
        e.stopPropagation();
        if (handlers.onEditWidget) handlers.onEditWidget(wgEdit.getAttribute('data-wg-edit'));
        return;
    }
    // 「记录」弹窗里每一轮的「重新生成这一轮 / 删除这一轮及之后」：两段式确认（第一次点变红，再点一次才执行）
    const histBtn = t.closest('[data-hist-act]');
    if (histBtn) {
        e.stopPropagation();
        const act = histBtn.getAttribute('data-hist-act') === 'regen' ? 'regen' : 'delete';
        const aiIndex = Number(histBtn.getAttribute('data-ai-index'));
        const startIndex = Number(histBtn.getAttribute('data-start-index'));
        const key = `${act}:${startIndex}:${aiIndex}`;
        if (gs.histConfirm && gs.histConfirm.key === key) {
            clearTimeout(gs.histConfirm.timer);
            gs.histConfirm = null;
            closeModal();
            if (handlers.onHistoryAction) handlers.onHistoryAction({ type: act, aiIndex, startIndex });
        } else {
            if (gs.histConfirm) clearTimeout(gs.histConfirm.timer);
            const original = histBtn.textContent;
            gs.histConfirm = {
                key,
                timer: setTimeout(() => {
                    gs.histConfirm = null;
                    if (histBtn.isConnected) { histBtn.classList.remove('confirming'); histBtn.textContent = original; }
                }, 5000),
            };
            histBtn.classList.add('confirming');
            const hasSnap = histBtn.getAttribute('data-has-snap') !== '0';
            histBtn.textContent = act === 'regen'
                ? (hasSnap ? '⚠ 再点一次：删掉并重新生成' : '⚠ 再点一次：删文字并重新生成（数值不回退）')
                : (hasSnap ? '⚠ 再点一次：确认删除' : '⚠ 再点一次：只删文字（数值不回退）');
        }
        return;
    }
    const choiceBtn = t.closest('[data-choice]');
        if (choiceBtn) {
            const text = choiceBtn.getAttribute('data-choice') || '';
            if (gs.generating || (handlers.isBusy && handlers.isBusy())) return;
            closePop();
            if (handlers.onChoose) handlers.onChoose(text);
            return;
        }
        const corner = t.closest('.mari-gcorner');
        if (corner) {
            const kind = corner.getAttribute('data-hud') || '';
            if (kind === 'schedule' && !(cornerGroups(gs.lastState || getState()).schedule || []).length) {
                if (gs.addingSchedule) return;
                gs.addingSchedule = true;
                Promise.resolve(addScheduleForCurrentChat()).catch(err => {
                    if (handlers.showToast) handlers.showToast('添加作息调度台失败：' + (err && err.message ? err.message : err));
                }).finally(() => { gs.addingSchedule = false; });
                return;
            }
            if (gs.popKind === kind) closePop(); else openPop(kind);
            return;
        }
        if (t.closest('.mari-game-narr-body')) {
            if (gs.typing) finishTyping();
            return;
        }
        const btn = t.closest('[data-g]');
        if (!btn) return;
        const g = btn.getAttribute('data-g');
        if (g === 'next') return nextSegment();
        if (g === 'autoplay') return toggleAutoPlay();
        if (g === 'interrupt') { if (handlers.onInterrupt) handlers.onInterrupt(); return; }
        if (g === 'continue') {
            if (gs.generating || (handlers.isBusy && handlers.isBusy())) return;
            if (handlers.onContinue) handlers.onContinue();
            return;
        }
        if (g === 'log') return openModal('log');
        if (g === 'bag') return openModal('bag');
        if (g === 'chars') return openModal('chars');
        if (g === 'edit-chars') {
            closeModal();
            if (handlers.onEditChars) handlers.onEditChars();
            else if (handlers.onOpenPanel) handlers.onOpenPanel();
            return;
        }
        if (g === 'combat') {
            if (gs.generating || (handlers.isBusy && handlers.isBusy())) return;
            if (handlers.onDirective) handlers.onDirective('combat');
            return;
        }
        if (g === 'collapse') {
            gs.els.narr.classList.toggle('collapsed');
            btn.textContent = gs.els.narr.classList.contains('collapsed') ? '展开叙述' : '收起叙述';
            return;
        }
        if (g === 'settings') {
            const open = !document.body.classList.contains('mari-game-panel-open');
            setGamePanel(open);
            if (open && handlers.onOpenPanel) handlers.onOpenPanel();
            return;
        }
        if (g === 'exit') { if (handlers.onExit) handlers.onExit(); else setOpen(false); return; }
        if (g === 'maplock') {
            gs.mapLocked = !gs.mapLocked;
            gs.els.mapbox.classList.toggle('locked', gs.mapLocked);
            btn.textContent = gs.mapLocked ? '🔓 已锁定' : '🔒 锁定地图';
            return;
        }
        if (g === 'regenmap') {
            if (gs.generating || (handlers.isBusy && handlers.isBusy())) return;
            if (handlers.onDirective) handlers.onDirective('map');
            return;
        }
        if (g === 'zoomin') { gs.mapZoom = Math.min(1.8, Math.round((gs.mapZoom + 0.15) * 100) / 100); applyMapZoom(); return; }
        if (g === 'zoomout') { gs.mapZoom = Math.max(0.6, Math.round((gs.mapZoom - 0.15) * 100) / 100); applyMapZoom(); return; }
        if (g === 'closemodal') { closeModal(); return; }
        if (g === 'send') return submitInput();
    }

    function applyMapZoom() {
        if (!gs.els.map) return;
        gs.els.map.style.setProperty('--mari-map-zoom', String(gs.mapZoom));
    }

    // ── 开场 / 关闭 ──
    function setOpen(open) {
        mount();
        const want = !!open;
        if (gs.opened === want) return;
        gs.opened = want;
        gs.root.classList.toggle('on', gs.opened);
        document.body.classList.toggle('mari-game-open', gs.opened);
        if (!gs.opened) { setGamePanel(false); }
        if (gs.opened) {
            update(getState());
            renderAll();
        } else {
            stopTyping();
            setAutoPlay(false);
            closePop();
            closeModal();
            // 把简易双人姿势控件从全屏覆盖层挪回普通 HUD 原地
            const pairHost = document.getElementById('mari-hud-pairstage');
            const tl = document.querySelector('.mari-hud-tl');
            if (pairHost && tl && pairHost.parentElement !== tl) tl.appendChild(pairHost);
        }
    }

    function isOpen() { return gs.opened; }

    // ── 消息/分段播放 ──
    function lastAiIndex() {
        const chat = getChat();
        for (let i = chat.length - 1; i >= 0; i--) {
            const m = chat[i];
            if (!m || m.is_system) continue;
            if (m.is_user) return -1;
            return i;
        }
        return -1;
    }

    function segContentLen() {
        const seg = gs.segments[gs.activeIndex];
        if (!seg) return 0;
        return String(seg.content || '').length;
    }

    function segHtml(seg, limit) {
        if (!seg) return '';
        if (seg.type === 'narration') {
            const c = limit == null ? seg.content : String(seg.content || '').slice(0, limit);
            return `<div class="mari-seg narr">${nl2br(c)}</div>`;
        }
        if (seg.type === 'dice') {
            return `<div class="mari-seg dice">${nl2br(seg.content)}</div>`;
        }
        if (seg.type === 'dialogue') {
            const p = seg.partyType || 'main';
            const c = limit == null ? seg.content : String(seg.content || '').slice(0, limit);
            const expr = seg.expression ? `<em class="expr">${esc(exprZh(seg.expression))}</em>` : '';
            const who = `<b class="who">${esc(seg.speaker)}</b>`;
            const to = p === 'whisper' ? `<span class="to">低声对 ${esc(seg.whisperTarget || '对方')}：</span>` : '';
            let body = '';
            if (p === 'thought') body = `<span class="line thought">${nl2br(c)}</span>`;
            else if (p === 'action') body = `<span class="line action">${nl2br(c)}</span>`;
            else if (p === 'whisper') body = `<span class="line whisper">“${nl2br(c)}”</span>`;
            else if (p === 'side') body = `<span class="line side">“${nl2br(c)}”</span>`;
            else body = `<span class="line main">“${nl2br(c)}”</span>`;
            return `<div class="mari-seg dlg ${esc(p)}">${who}${expr}${to}${body}</div>`;
        }
        return `<div class="mari-seg narr">${esc(seg.content || '')}</div>`;
    }

    function renderNarr() {
        if (!gs.els.body) return;
        if (gs.generating && !gs.segments.length) {
            gs.els.body.innerHTML = `<div class="mari-seg narr mari-seg-wait">${isRoleplayMode() ? '角色正在组织回应……' : '主持人正在构思这一段……'}</div>`;
        } else if (!gs.segments.length) {
            gs.els.body.innerHTML = `<div class="mari-seg narr mari-seg-wait">${isRoleplayMode() ? '还没有内容 —— 直接输入你要做的事 / 要说的话，角色会立刻回应。' : '还没有内容 —— 点「下一步」让主持人开场，或直接输入你的行动。'}</div>`;
        } else {
            const limit = gs.typing ? gs.typedLen : null;
            gs.els.body.innerHTML = segHtml(gs.segments[gs.activeIndex], limit);
        }
        gs.els.narr.classList.toggle('typing', !!gs.typing);
        try { gs.els.body.scrollTop = gs.els.body.scrollHeight; } catch (_) { /* ignore */ }
    }

    function renderProgress() {
        if (!gs.els.progress) return;
        if (!gs.segments.length) { gs.els.progress.textContent = ''; return; }
        gs.els.progress.textContent = `第 ${Math.min(gs.activeIndex + 1, gs.segments.length)} / ${gs.segments.length} 段`;
    }

    function renderChoices() {
        if (!gs.els.choices) return;
        if (!gs.showChoices || gs.generating) { gs.els.choices.innerHTML = ''; gs.els.choices.hidden = true; return; }
        const chat = getChat();
        const msg = gs.chatIdx >= 0 ? chat[gs.chatIdx] : null;
        const choices = (msg && msg.extra && Array.isArray(msg.extra.mariChoices)) ? msg.extra.mariChoices : [];
        let html = choices.map(c => `<button class="mari-gchoice" data-choice="${esc(c)}">${esc(c)}</button>`).join('');
        html += `<button class="mari-gchoice continue" data-g="continue">${choices.length ? (isRoleplayMode() ? '🔄 不选，让角色继续' : '🔄 不选，让主持人继续') : (isRoleplayMode() ? '▶ 让角色继续' : '▶ 让主持人继续')}</button>`;
        gs.els.choices.innerHTML = html;
        gs.els.choices.hidden = false;
    }

    function stopTyping() {
        if (gs.typeTimer) { clearInterval(gs.typeTimer); gs.typeTimer = null; }
        gs.typing = false;
    }

    function startTyping() {
        stopTyping();
        if (!gs.segments.length) return;
        gs.typing = true;
        gs.typedLen = 0;
        gs.showChoices = false;
        renderNarr(); renderProgress(); renderChoices();
        const speed = Math.max(1, Math.min(12, Math.round(Number(getSettings().typeSpeed) || 1)));
        gs.typeTimer = setInterval(() => {
            if (!gs.typing) return;
            const total = segContentLen();
            gs.typedLen += speed;
            if (gs.typedLen >= total) { finishTyping(); return; }
            renderNarr();
        }, 28);
    }

    function finishTyping() {
        stopTyping();
        gs.typedLen = segContentLen();
        renderNarr();
        renderProgress();
        if (gs.activeIndex >= gs.segments.length - 1) {
            gs.showChoices = true;
            renderChoices();
            setAutoPlay(false);
        } else if (gs.autoPlay) {
            scheduleAutoNext();
        }
    }

    function nextSegment() {
        if (gs.generating || (handlers.isBusy && handlers.isBusy())) return;
        if (!gs.segments.length) {
            if (handlers.onContinue) handlers.onContinue();
            return;
        }
        if (gs.typing) { finishTyping(); return; }
        if (gs.activeIndex < gs.segments.length - 1) {
            gs.activeIndex += 1;
            gs.typedLen = 0;
            gs.showChoices = false;
            gs.els.narr.classList.remove('collapsed');
            const cbtn = gs.root.querySelector('[data-g="collapse"]');
            if (cbtn) cbtn.textContent = '收起叙述';
            startTyping();
            return;
        }
        gs.showChoices = true;
        renderChoices();
    }

    function setAutoPlay(on) {
        gs.autoPlay = !!on;
        if (gs.autoTimer) { clearTimeout(gs.autoTimer); gs.autoTimer = null; }
        const btn = gs.root && gs.root.querySelector('[data-g="autoplay"]');
        if (btn) {
            btn.classList.toggle('on', gs.autoPlay);
            btn.textContent = gs.autoPlay ? '⏸ 自动播放中' : '自动播放段落 ▶';
        }
    }

    function toggleAutoPlay() {
        if (gs.autoPlay) { setAutoPlay(false); return; }
        setAutoPlay(true);
        if (gs.typing) { finishTyping(); return; }
        if (gs.activeIndex < gs.segments.length - 1) scheduleAutoNext(120);
        else finishTyping();
    }

    function scheduleAutoNext(delay0) {
        if (gs.autoTimer) clearTimeout(gs.autoTimer);
        const delay = Math.max(0, Number(delay0 != null ? delay0 : getSettings().autoPlayDelay) || 900);
        gs.autoTimer = setTimeout(() => {
            gs.autoTimer = null;
            if (!gs.autoPlay || !gs.opened || gs.generating) return;
            if (gs.typing) { finishTyping(); return; }
            if (gs.activeIndex < gs.segments.length - 1) nextSegment();
            else setAutoPlay(false);
        }, delay);
    }

    /**
     * 与当前聊天对齐：
     *  opts.playLatest=true → 载入最新一条主持人消息并从第 1 段开始打字（新回合/开场）；
     *  否则：同一条消息只做增量刷新（标签被剥离 / 选项变化 / 资产更新），不打断正在播的段。
     */
    function syncFromChat(opts = {}) {
        if (!gs.opened) return;
        const chat = getChat();
        const idx = lastAiIndex();
        if (idx < 0) {
            gs.chatIdx = -1; gs.segments = []; gs.activeIndex = 0; gs.typedLen = 0;
            stopTyping(); gs.showChoices = false;
            renderNarr(); renderProgress(); renderChoices();
            return;
        }
        const srcMsg = chat[idx];
        // 普通聊天正文是干净的（不含 [main]/[smug]）；全屏叙述界面优先用保存下来的标准台词标签源文本分段
        const mes = String((srcMsg && srcMsg.extra && srcMsg.extra.mariStageText) || (srcMsg && srcMsg.mes) || '');
        // 静态载入（刚打开界面 / 重新打开）：直接显示最后一段并把选项亮出来，不重播打字机
        if (opts.static === true && (gs.chatIdx !== idx || opts.playLatest !== true)) {
            gs.chatIdx = idx;
            gs.segments = parseGameSegments(mes);
            gs.activeIndex = Math.max(0, gs.segments.length - 1);
            while (gs.activeIndex > 0 && gs.segments[gs.activeIndex] && gs.segments[gs.activeIndex].type === 'dice') gs.activeIndex -= 1; // 静态载入不把末尾骰子段当唯一内容
            gs.typedLen = segContentLen();
            stopTyping();
            setAutoPlay(false);
            gs.showChoices = gs.segments.length > 0;
            renderNarr(); renderProgress(); renderChoices();
            return;
        }
        const fresh = opts.playLatest === true || gs.chatIdx !== idx;
        if (!fresh) {
            const nextSegs = parseGameSegments(mes);
            const changed = nextSegs.length !== gs.segments.length || nextSegs.some((s, i) => !gs.segments[i] || s.type !== gs.segments[i].type || s.content !== gs.segments[i].content || s.speaker !== gs.segments[i].speaker || s.partyType !== gs.segments[i].partyType || s.expression !== gs.segments[i].expression);
            if (changed) {
                gs.segments = nextSegs;
                if (gs.activeIndex >= gs.segments.length) gs.activeIndex = Math.max(0, gs.segments.length - 1);
                if (!gs.typing) renderNarr();
                renderProgress();
            }
            renderChoices();
            return;
        }
        gs.chatIdx = idx;
        gs.segments = parseGameSegments(mes);
        gs.activeIndex = 0;
        gs.typedLen = 0;
        gs.showChoices = false;
        setAutoPlay(false);
        closePop();
        if (gs.segments.length) startTyping();
        else { stopTyping(); renderNarr(); renderProgress(); renderChoices(); }
    }

    /** 新回复解析完成后调用（index.js processReply 末尾） */
    function onMessageProcessed(chatId) {
        const st = getState();
        if (!st || (st.mode !== 'game' && st.mode !== 'roleplay') || !st.chatId || st.chatId !== chatId) return;
        const wantOpen = getSettings().gameScreen !== false && !(handlers.isStartScreenOpen && handlers.isStartScreenOpen());
        if (wantOpen && !gs.opened) setOpen(true);
        if (gs.opened) syncFromChat({ playLatest: true });
    }

    function isRoleplayMode() {
        const st = getState();
        return !!(st && st.mode === 'roleplay');
    }

    function setGenerating(on) {
        gs.generating = !!on;
        if (gs.els.gen) {
            gs.els.gen.hidden = !gs.generating;
            gs.els.gen.textContent = isRoleplayMode() ? '角色正在回应…' : '主持人正在写…';
        }
        const ib = gs.root && gs.root.querySelector('[data-g="interrupt"]');
        if (ib) ib.hidden = !gs.generating;
        const nb = gs.root && gs.root.querySelector('[data-g="next"]');
        if (nb) nb.disabled = gs.generating;
        if (gs.generating) {
            gs.showChoices = false;
            setAutoPlay(false);
            renderChoices();
        }
        renderNarr();
        renderProgress();
    }

    function submitInput() {
        if (!gs.els.input) return;
        const t = String(gs.els.input.value || '').trim();
        if (!t || gs.generating || (handlers.isBusy && handlers.isBusy())) return;
        gs.els.input.value = '';
        if (handlers.onPlayerText) handlers.onPlayerText(t);
    }

    // ── HUD 数据渲染 ──
    function widgetSummary(w, state) {
        if (!w) return '—';
        if (w.type === 'schedule') {
            const snap = scheduleSnapshot(state || getState() || {}, w);
            return `${snap.time.time} 动${snap.maxNoise}`;
        }
        if (w.type === 'gauge' || w.type === 'progress_bar') return String(w.value ?? '—');
        if (w.type === 'relationship_meter') return String(w.value ?? '—');
        if (w.type === 'stat_block') {
            const first = (w.stats || [])[0];
            return first ? `${first.name} ${first.value}` : '—';
        }
        if (w.type === 'counter') return String(w.count ?? 0);
        if (w.type === 'list') return String((w.items || []).length);
        if (w.type === 'inventory_grid') return String((w.items || []).length);
        if (w.type === 'timer') {
            const rt = gs.timerRuntime.get(w.id);
            return rt ? fmtTimer(rt.remaining) : fmtTimer(w.seconds);
        }
        if (w.type === 'rules') {
            const st = ruleWidgetStatus(getState() || gs.lastState, w);
            if (st.mapMissing) return '缺地图';
            if (st.boundMissing) return '缺角色';
            if (st.gameIgnored) return '不适用';
            if (st.active) return '已触发';
            if (st.primary) return st.primary.valueText ? `${st.primary.valueText}` : '待命';
            return '未配置';
        }
        return String(w.value ?? '—');
    }

    function cornerGroups(state) {
        const widgets = visibleWidgets(state);
        const groups = { bond: [], foot: [], heat: [], timer: [], schedule: [], rules: [] };
        for (const w of widgets) {
            if (!w) continue;
            const t = w.type;
            if (t === 'rules') groups.rules.push(w);
            else if (t === 'timer') groups.timer.push(w);
            else if (t === 'schedule') groups.schedule.push(w);
            else if (t === 'stat_block' || t === 'relationship_meter') groups.bond.push(w);
            else if (t === 'list' || t === 'inventory_grid' || t === 'counter') groups.foot.push(w);
            else groups.heat.push(w);
        }
        return groups;
    }

    function renderPills(state) {
        const a = (state && state.active) || {};
        const t = a.gameTime || {};
        const hh = String(Number(t.hour) || 0).padStart(2, '0');
        const mm = String(Number(t.minute) || 0).padStart(2, '0');
        let html = `<span class="mari-game-pill">🌙 第 ${esc(t.day || 1)} 天</span>
            <span class="mari-game-pill">🕐 ${hh}:${mm} ${periodLabel(t.hour)}</span>
            <span class="mari-game-pill">📍 ${esc(a.location || a.whereYouAre || '未知地点')}</span>`;
        if (a.weather) html += `<span class="mari-game-pill">🌦 ${esc(a.weather)}</span>`;
        if (a.state === 'combat' && a.combat) {
            const enemies = (a.combat.enemies || []).slice(0, 3).join('、');
            html += `<span class="mari-game-pill combat">⚔ 战斗中 · 第 ${esc(a.combat.round || 1)} 回合${enemies ? ` · ${esc(enemies)}` : ''}</span>`;
        }
        if (gs.els.pills) gs.els.pills.innerHTML = html;
    }

    function renderMapBox(state) {
        if (!gs.els.map) return;
        const st = getSettings();
        const cid = (state && state.chatId) || 'global';
        // 节点地图控件（type=nodemap）
        const nodeW = nodemapWidget(state);
        const showNodes = nodeW ? !hiddenSet(state).has(String(nodeW.id)) : st.hudNodeMap !== false;
        const map = state && state.active && state.active.map;
        if (gs.els.nodemap) gs.els.nodemap.style.display = showNodes ? '' : 'none';
        gs.els.map.style.display = showNodes ? '' : 'none';
        const html = showNodes && R.renderMap ? R.renderMap(map) : '';
        gs.els.map.innerHTML = html || (showNodes ? '<div class="mari-game-map-empty">🗺 地图未探索</div>' : '');
        const ctl = gs.root && gs.root.querySelector('.mari-game-mapctl');
        if (ctl) ctl.style.display = showNodes ? '' : 'none';
        if (showNodes && gs.els.nodemap) {
            const mapHandle = gs.els.map.querySelector('.mari-map-name');
            if (mapHandle) {
                const api = makeDraggable(mapHandle, gs.els.nodemap, `mari.wgtpos.${cid}.nodemap`, { fixWidth: true, restoreWidth: true });
                api.restore();
            }
        }
        if (gs.els.homemap) {
            const homeW = homemapWidget(state);
            const showHome = homeW ? !hiddenSet(state).has(String(homeW.id)) : st.hudHomeMap !== false;
            gs.els.homemap.style.display = showHome ? '' : 'none';
            gs.els.homemap.innerHTML = showHome ? renderHudHomeMap(state, st, homeW) : '';
            if (showHome) {
                applyHudHomeMapSize(gs.els.homemap);
                const hmHandle = gs.els.homemap.querySelector('.mari-hm-head');
                if (hmHandle) {
                    const api = makeDraggable(hmHandle, gs.els.homemap, `mari.wgtpos.${cid}.homemap`, { fixWidth: true, restoreWidth: true });
                    api.restore();
                }
            }
        }
        if (gs.els.pairstage) {
            // 双人姿势控件本体由 ui.js 渲染在 #mari-hud-pairstage；全屏时挪进地图区显示（纯 Canvas，无重资源）
            const pairHost = document.getElementById('mari-hud-pairstage');
            const showPair = !!(pairHost && pairHost.querySelector('.mari-pair-card') && pairHost.style.display !== 'none');
            gs.els.pairstage.style.display = showPair ? '' : 'none';
            if (pairHost && showPair) {
                if (pairHost.parentElement !== gs.els.pairstage) gs.els.pairstage.appendChild(pairHost);
                pairHost.style.display = '';
            }
        }
        applyMapZoom();
    }

    function renderCorners(state) {
        if (!gs.els.corners) return;
        // 正在拖动某个圆角控件时不要重建 DOM（每秒倒计时刷新会打断拖动）
        if (gs.els.corners.querySelector('[data-floating-dragging="1"]')) return;
        const groups = cornerGroups(state);
        const chars = ((state && state.hud && state.hud.chars) || []).filter(c => c.present !== false);
        const mapNodes = ((state && state.active && state.active.map && state.active.map.nodes) || []);
        const defined = [
            { kind: 'bond', icon: '❤️', title: '羁绊 / 关系', widgets: groups.bond,
              fallback: chars.length ? `${chars[0].name.slice(0, 1)} ${clamp100(chars[0].affection)}` : '—' },
            { kind: 'foot', icon: '📍', title: '足迹 / 物品', widgets: groups.foot,
              fallback: mapNodes.length ? `${mapNodes.filter(n => n.discovered !== false).length}/${mapNodes.length}` : '—' },
            { kind: 'heat', icon: '🔥', title: '热度 / 状态', widgets: groups.heat,
              fallback: chars.length ? String(Math.max(...chars.map(c => clamp100(c.desire)))) : '—' },
            { kind: 'timer', icon: '⏱️', title: '倒计时 / 时间', widgets: groups.timer,
              fallback: (() => { const t = (state && state.active && state.active.gameTime) || {}; return `${String(Number(t.hour) || 0).padStart(2, '0')}:${String(Number(t.minute) || 0).padStart(2, '0')}`; })() },
            { kind: 'schedule', icon: '🕒', title: groups.schedule && groups.schedule.length ? '多角色作息 / 动静调度台' : '多角色作息 / 动静调度台（点击自动为当前会话添加）', widgets: groups.schedule,
              fallback: groups.schedule && groups.schedule.length ? '未配置' : '点此添加' },
            { kind: 'rules', icon: '⚡', title: '事件规则 / 阈值触发器', widgets: groups.rules,
              fallback: '未配置' },
        ];
        gs.els.corners.innerHTML = defined.map(d => {
            const summary = d.widgets.length ? widgetSummary(d.widgets[0], state) : d.fallback;
            const extra = d.widgets.length > 1 ? `<i>+${d.widgets.length - 1}</i>` : '';
            const triggered = d.kind === 'rules' && d.widgets.some(w => ruleWidgetStatus(state, w).active);
            const mapMissing = d.kind === 'rules' && d.widgets.some(w => ruleWidgetStatus(state, w).mapMissing);
            return `<button class="mari-gcorner ${gs.popKind === d.kind ? 'active' : ''} ${triggered ? 'triggered' : ''} ${mapMissing ? 'missing-map' : ''}" data-hud="${d.kind}" title="${esc(d.title)}">${d.icon}<b>${esc(summary)}</b>${extra}</button>`;
        }).join('');
        // 右侧每个圆角控件按钮都可以直接拖到任意位置（短点击仍然打开弹层），位置按会话记住
        const cid = (state && state.chatId) || 'global';
        gs.els.corners.querySelectorAll('.mari-gcorner').forEach(btn => {
            const kind = btn.dataset.hud;
            if (!kind) return;
            const api = makeDraggable(btn, btn, `mari.wgtpos.${cid}.corner.${kind}`, { allowClick: true, ignore: '' });
            api.restore();
        });
    }

    function renderBubble(state) {
        const b = gs.root && gs.root.querySelector('.mari-game-bubble');
        if (!b) return;
        const chars = ((state && state.hud && state.hud.chars) || []).filter(c => c.present !== false);
        if (!chars.length) { b.textContent = '👤 角色'; return; }
        const parts = chars.slice(0, 2).map(c => `${c.name.slice(0, 1)} ${clamp100(c.affection)}`);
        b.textContent = `👤 ${parts.join(' · ')}${chars.length > 2 ? ` +${chars.length - 2}` : ''}`;
        b.title = chars.map(c => `${c.name}：好感 ${clamp100(c.affection)} · 欲望 ${clamp100(c.desire)}${c.stage ? ` · ${c.stage}` : ''}`).join('\n');
    }

    function renderStage(state) {
        if (gs.els.bg) {
            const bg = state && state.stage && state.stage.background ? String(state.stage.background) : '';
            gs.els.bg.style.backgroundImage = bg ? `url("${bg.replace(/"/g, '%22')}")` : '';
            gs.els.bg.classList.toggle('combat', !!(state && state.active && state.active.state === 'combat'));
        }
        if (gs.els.sprites) {
            const sprites = (state && state.stage && state.stage.sprites) || [];
            const npcs = (state && state.world && state.world.npcs) || [];
            const avatarOf = (name) => {
                const k = String(name || '').trim().toLowerCase();
                const n = npcs.find(x => x && String(x.name || '').trim().toLowerCase() === k);
                return n && n.avatarUrl ? String(n.avatarUrl) : '';
            };
            gs.els.sprites.innerHTML = sprites.slice(0, 4).map(s => {
                const av = avatarOf(s.name);
                return `
                <div class="mari-game-sprite ${esc(s.side || 'left')}${av ? ' has-face' : ''}">
                    ${av ? `<span class="mari-game-sprite-face" style="background-image:url('${esc(av).replace(/'/g, '%27')}')"></span>` : ''}
                    <span class="mari-game-sprite-info"><b>${esc(s.name || '')}</b>${s.expression ? `<em>${esc(exprZh(s.expression))}</em>` : ''}</span>
                </div>`;
            }).join('');
        }
    }

    function syncTimers(state) {
        const widgets = visibleWidgets(state);
        const timers = widgets.filter(w => w && w.type === 'timer');
        const ids = new Set(timers.map(w => w.id));
        for (const id of Array.from(gs.timerRuntime.keys())) if (!ids.has(id)) gs.timerRuntime.delete(id);
        for (const w of timers) {
            const cur = gs.timerRuntime.get(w.id);
            const sec = Math.max(0, Number(w.seconds) || 0);
            const run = w.running === true;
            if (!cur || cur.fromSeconds !== sec || cur.fromRunning !== run) {
                gs.timerRuntime.set(w.id, { remaining: sec, running: run, fromSeconds: sec, fromRunning: run });
            }
        }
    }

    function paintTimers() {
        if (!gs.root) return;
        gs.root.querySelectorAll('[data-gtimer]').forEach(el => {
            const rt = gs.timerRuntime.get(el.getAttribute('data-gtimer'));
            if (!rt) return;
            el.textContent = `${rt.running ? '⏳' : '⏱'} ${fmtTimer(rt.remaining)}`;
            el.classList.toggle('running', rt.running && rt.remaining > 0);
            el.classList.toggle('expired', !rt.running && rt.remaining <= 0);
        });
        renderCorners(gs.lastState);
        if (gs.popKind === 'timer') renderPop();
    }

    async function tickTimers() {
        if (!gs.opened || !gs.lastState) return;
        const expired = [];
        for (const [id, rt] of gs.timerRuntime) {
            if (!rt.running || rt.remaining <= 0) continue;
            rt.remaining -= 1;
            if (rt.remaining <= 0) { rt.remaining = 0; rt.running = false; expired.push(id); }
        }
        paintTimers();
        if (!expired.length) return;
        const widgets = (gs.lastState.hud && gs.lastState.hud.widgets) || [];
        const next = widgets.map(w => expired.includes(w.id) ? Object.assign({}, w, { seconds: 0, running: false }) : w);
        for (const id of expired) {
            const w = widgets.find(x => x.id === id);
            if (w && handlers.showToast) handlers.showToast(`⏰ ${w.label || w.id} 倒计时归零`);
        }
        try { if (handlers.saveWidgets) await handlers.saveWidgets(next); } catch (_) { /* ignore */ }
    }

    // ── 角落弹层 ──
    function openPop(kind) {
        gs.popKind = kind;
        renderCorners(gs.lastState);
        renderPop();
    }
    function closePop() {
        gs.popKind = '';
        if (gs.els.pop) { gs.els.pop.hidden = true; gs.els.pop.innerHTML = ''; }
        if (gs.els.corners) gs.els.corners.querySelectorAll('.mari-gcorner').forEach(b => b.classList.remove('active'));
    }
    function renderPop() {
        if (!gs.els.pop) return;
        if (gs.els.pop.dataset.floatingDragging === '1') return;
        if (!gs.popKind) { gs.els.pop.hidden = true; return; }
        const state = gs.lastState || getState();
        if (!state) { gs.els.pop.hidden = true; return; }
        const groups = cornerGroups(state);
        const widgets = groups[gs.popKind] || [];
        const titles = { bond: '❤️ 羁绊 / 关系', foot: '📍 足迹 / 物品', heat: '🔥 热度 / 状态', timer: '⏱️ 倒计时 / 时间', schedule: '🕒 多角色作息 / 动静调度台', rules: '⚡ 事件规则 / 阈值触发器' };
        if (gs.popKind === 'schedule' && !widgets.length) {
            gs.els.pop.innerHTML = `<div class="mari-game-pop-head"><span>${titles.schedule}</span><button data-g="closepop">✕</button></div><div class="mari-game-pop-empty">当前会话还没有作息调度台。</div>`;
            gs.els.pop.hidden = false;
            const emptyClose = gs.els.pop.querySelector('[data-g="closepop"]');
            if (emptyClose) emptyClose.addEventListener('click', () => closePop(), { once: true });
            return;
        }
        let html = `<div class="mari-game-pop-head"><span>${titles[gs.popKind] || ''}</span><button data-g="closepop">✕</button></div>`;
        if (widgets.length && R.renderWidget) {
            html += widgets.map(w => R.renderWidget(w, state)).join('');
            // timer 控件里的 data-timer-id 在弹层里不会被 ui.js 的 paintTimers 命中（它只管 hudRoot），补上 data-gtimer 文本刷新
            if (gs.popKind === 'timer') {
                html = html.replace(/data-timer-id="([^"]*)"/g, 'data-timer-id="$1" data-gtimer="$1"');
            }
        } else if (gs.popKind === 'bond') {
            html += R.renderCharCards ? (R.renderCharCards(state) || '<div class="mari-game-pop-empty">还没有角色资料（主持人用 [char]/[bond] 标签更新后会出现）</div>') : '';
        } else if (gs.popKind === 'foot') {
            const nodes = (state.active && state.active.map && state.active.map.nodes) || [];
            html += nodes.length ? `<div class="mari-game-pop-list">${nodes.map(n => `<div class="mari-game-pop-row"><b>${esc(n.emoji || '📍')} ${esc(n.name)}</b>${n.discovered === false ? '<span>未发现</span>' : ''}</div>`).join('')}</div>` : '<div class="mari-game-pop-empty">还没有地点</div>';
        } else if (gs.popKind === 'heat') {
            html += R.renderClocks ? (R.renderClocks(state) || '') : '';
            html += '<div class="mari-game-pop-empty">还没有热度 / 状态类控件（主持人用 [widget: …] 或世界生成时会自带）</div>';
        } else if (gs.popKind === 'timer') {
            const t = state.active && state.active.gameTime || {};
            html += `<div class="mari-game-pop-row"><b>🕐 第 ${esc(t.day || 1)} 天 ${String(Number(t.hour) || 0).padStart(2, '0')}:${String(Number(t.minute) || 0).padStart(2, '0')}</b><span>${periodLabel(t.hour)}</span></div><div class="mari-game-pop-empty">还没有倒计时控件（主持人用 [widget: id, running: true, seconds: 600] 可创建）</div>`;
        }
        gs.els.pop.innerHTML = html;
        gs.els.pop.hidden = false;
        const popHead = gs.els.pop.querySelector('.mari-game-pop-head');
        if (popHead) {
            const api = makeDraggable(popHead, gs.els.pop, 'mari.winpos.gamepop');
            api.restore();
        }
        const closeBtn = gs.els.pop.querySelector('[data-g="closepop"]');
        if (closeBtn) closeBtn.addEventListener('click', () => closePop(), { once: true });
    }

    // ── 弹窗：记录 / 背包 / 角色 ──
    function openModal(kind) {
        gs.modalKind = kind;
        const state = gs.lastState || getState();
        let title = '';
        let html = '';
        if (kind === 'log') {
            title = '📜 记录（每一轮都可以重新生成 / 删除）';
            if (gs.histConfirm) { clearTimeout(gs.histConfirm.timer); gs.histConfirm = null; }
            // 先向服务端问哪些消息序号存过数值快照（异步，拿到后刷新弹窗内容）
            if (gs.histSnapKeys === null) {
                gs.histSnapKeys = [];
                if (handlers.onSnapKeys) {
                    Promise.resolve(handlers.onSnapKeys()).then(keys => {
                        gs.histSnapKeys = (Array.isArray(keys) ? keys : []).map(Number);
                        if (gs.modalKind === 'log' && gs.els.modal && !gs.els.modal.hidden) openModal('log');
                    }).catch(() => { /* ignore */ });
                }
            }
            const chat = getChat();
            // 按「一轮」整理：玩家消息（可选）+ 主持人的旁白 = 一轮
            const rounds = [];
            let pendingUser = null;
            chat.forEach((m, i) => {
                if (!m || m.is_system) return;
                const text = String(m.mes || '').trim();
                if (!text) return;
                if (m.is_user) {
                    if (pendingUser) rounds.push({ user: pendingUser, aiIndex: -1, startIndex: pendingUser.index });
                    pendingUser = { index: i, content: text };
                    return;
                }
                rounds.push({ user: pendingUser, aiIndex: i, startIndex: pendingUser ? pendingUser.index : i });
                pendingUser = null;
            });
            if (pendingUser) rounds.push({ user: pendingUser, aiIndex: -1, startIndex: pendingUser.index });
            html = '<div class="mari-hist-tip">「🔄 重新生成这一轮」= 删掉这一轮及之后、把好感 / 欲望 / 时间 / 地图等数值退回这一轮之前，再用同样的输入让主持人重写；「🗑 删除这一轮及之后」只删不写。两个按钮都要再点一次确认。旧记录（没存过数值快照的）只删文字、不回退数值。</div>';
            html += rounds.length ? rounds.map((r, ri) => {
                const num = ri + 1;
                const chatMsg = r.aiIndex >= 0 ? chat[r.aiIndex] : null;
                const segs = chatMsg ? parseGameSegments(String(chatMsg.mes || '')) : [];
                let body = '';
                if (r.user) {
                    const ch = /^\[choice\s*[:：]\s*([\s\S]*?)\]\s*$/i.exec(r.user.content);
                    body += `<div class="mari-hist user"><b>${ch ? '你的选择' : '你的行动'}</b><p>${nl2br(ch ? ch[1].trim() : r.user.content)}</p></div>`;
                }
                if (chatMsg) body += `<div class="mari-hist ai"><b>旁白 / 主持人</b>${segs.length ? segs.map(s => segHtml(s, null)).join('') : `<p>${nl2br(String(chatMsg.mes || ''))}</p>`}</div>`;
                const snapKey = r.aiIndex >= 0 ? r.aiIndex : r.startIndex;
                const hasSnap = Array.isArray(gs.histSnapKeys) && gs.histSnapKeys.indexOf(snapKey) >= 0;
                const badge = hasSnap ? '' : '<span class="mari-hist-nosnap" title="这一轮是在加数值快照之前玩的：删除 / 重新生成只改聊天记录，好感、欲望、时间、地图等数值不会回退">旧记录·无快照</span>';
                const regen = r.aiIndex >= 0
                    ? `<button type="button" class="mari-hist-btn regen" data-hist-act="regen" data-has-snap="${hasSnap ? 1 : 0}" data-ai-index="${r.aiIndex}" data-start-index="${r.startIndex}" title="删掉这一轮及之后、把数值退回这一轮之前，再用同样的输入让主持人重写">🔄 重新生成这一轮</button>`
                    : '';
                const del = `<button type="button" class="mari-hist-btn del" data-hist-act="delete" data-has-snap="${hasSnap ? 1 : 0}" data-ai-index="${r.aiIndex}" data-start-index="${r.startIndex}" title="删除这一轮及之后的所有记录（数值回退到这一轮之前）">🗑 删除这一轮及之后</button>`;
                return `<div class="mari-hist-round" data-start="${r.startIndex}" data-ai="${r.aiIndex}"><div class="mari-hist-round-head"><span>第 ${num} 轮${badge}</span><span class="mari-hist-round-acts">${regen}${del}</span></div>${body}</div>`;
            }).join('') : '<div class="mari-game-pop-empty">还没有历史记录</div>';
        } else if (kind === 'bag') {
            title = '🎒 背包与物品';
            const widgets = visibleWidgets(state);
            const bagWidgets = widgets.filter(w => w && (w.type === 'inventory_grid' || w.type === 'list'));
            if (bagWidgets.length && R.renderWidget) html += bagWidgets.map(w => R.renderWidget(w, state)).join('');
            const inv = (state && state.inventory) || null;
            if (Array.isArray(inv) && inv.length) {
                html += `<div class="mari-game-pop-list">${inv.map(it => `<div class="mari-game-pop-row"><b>${esc(typeof it === 'string' ? it : (it.name || it.item || JSON.stringify(it)))}</b>${it && it.qty != null ? `<span>×${esc(it.qty)}</span>` : ''}</div>`).join('')}</div>`;
            }
            const coins = (state && state.coins) || {};
            if (coins && typeof coins === 'object' && Object.keys(coins).length) {
                html += `<div class="mari-game-pop-list">${Object.entries(coins).map(([k, v]) => `<div class="mari-game-pop-row"><b>💰 ${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}</div>`;
            }
            if (!html) html = '<div class="mari-game-pop-empty">背包是空的（主持人用 [widget: id, add: "物品"] 更新列表类控件，或开启完整骰子模式后有正式背包）</div>';
        } else if (kind === 'chars') {
            title = '👤 角色资料 · 任务 · 时钟';
            html += '<div style="margin:0 0 8px"><button type="button" class="mari-game-char-edit" data-g="edit-chars" style="padding:6px 12px;border-radius:8px;border:1px solid #6b5638;background:#2b2418;color:#ffd58a;cursor:pointer">✎ 手动改角色资料（关系 / 好感 / 心情 / 衣着 / 内心）</button></div>';
            if (R.renderCharCards) html += R.renderCharCards(state) || '';
            if (R.renderQuestCard) html += R.renderQuestCard(state) || '';
            if (R.renderClocks) html += R.renderClocks(state) || '';
            const whispers = ((state && state.journal && state.journal.whispers) || []).slice(-8).reverse();
            if (whispers.length) {
                html += `<div class="mari-game-pop-list">${whispers.map(w => `<div class="mari-game-pop-row"><b>🤫 → ${esc(w.target)}</b><span>${esc(w.text)}</span></div>`).join('')}</div>`;
            }
            if (!html) html = '<div class="mari-game-pop-empty">还没有角色资料（主持人用 [char: …] / [bond: …] 更新后会出现）</div>';
            // 世界里的 NPC 与自动生成的头像（没进「在场角色追踪」也能在这里看到）
            const worldNpcs = ((state && state.world && state.world.npcs) || []).filter(n => n && n.name);
            if (worldNpcs.length) {
                const ROLE_ZH = { merchant: '商人', quest_giver: '委托人', ally: '盟友', antagonist: '对手', neutral: '中立', other: '其他' };
                html += `<div class="mari-game-npc-list"><div class="mari-hud-card-title">🧑‍🤝‍🧑 登场 / 已知人物（${worldNpcs.length}）</div>${worldNpcs.map(n => `
                    <div class="mari-game-npc">
                        ${n.avatarUrl ? `<span class="mari-game-npc-face" style="background-image:url('${esc(n.avatarUrl).replace(/'/g, '%27')}')"></span>` : `<span class="mari-game-npc-face empty">${esc(String(n.name).slice(0, 1))}</span>`}
                        <span class="mari-game-npc-info"><b>${esc(n.name)}</b>${n.role ? `<i>${esc(ROLE_ZH[n.role] || n.role)}</i>` : ''}${n.description ? `<span>${esc(String(n.description).slice(0, 60))}</span>` : ''}</span>
                    </div>`).join('')}</div>`;
            }
        }
        gs.els.mtitle.textContent = title;
        gs.els.mbody.innerHTML = html;
        gs.els.modal.hidden = false;
        if (gs.modalDrag) gs.modalDrag.restore();
    }
    function closeModal() {
        gs.modalKind = '';
        gs.histSnapKeys = null;
        if (gs.els.modal) gs.els.modal.hidden = true;
    }

    // ── 数据更新入口（ui.render 被调用时同步触发）──
    function update(state) {
        gs.lastState = state || null;
        if (!gs.root) return;
        const st = gs.lastState;
        if (gs.els.input) {
            gs.els.input.placeholder = (st && st.mode === 'roleplay')
                ? '输入你要做的事 / 要说的话，角色按地图感知立刻回应…'
                : '也可以直接输入你要做的事 / 要说的话，回车发送…';
        }
        renderPills(st);
        renderMapBox(st);
        syncTimers(st);
        renderCorners(st);
        renderBubble(st);
        renderStage(st);
        if (gs.popKind) renderPop();
        if (gs.modalKind === 'log' || gs.modalKind === 'chars' || gs.modalKind === 'bag') {
            if (!gs.els.modal.hidden) openModal(gs.modalKind);
        }
    }

    function renderAll() {
        if (!gs.opened) return;
        renderNarr();
        renderProgress();
        renderChoices();
        if (gs.els.gen) {
            gs.els.gen.hidden = !gs.generating;
            gs.els.gen.textContent = isRoleplayMode() ? '角色正在回应…' : '主持人正在写…';
        }
        const ib = gs.root.querySelector('[data-g="interrupt"]');
        if (ib) ib.hidden = !gs.generating;
    }

    return {
        mount, update, setOpen, isOpen, syncFromChat, onMessageProcessed, setGenerating, setGamePanel,
        nextSegment, toggleAutoPlay, refresh() { if (gs.opened) syncFromChat({ playLatest: false }); },
        get chatIndex() { return gs.chatIdx; },
        get segmentIndex() { return gs.activeIndex; },
        get segmentCount() { return gs.segments.length; },
        get isTyping() { return gs.typing; },
    };
}