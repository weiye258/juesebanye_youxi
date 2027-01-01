// 原版 Marinara 风格的全屏游戏界面（对齐 7860 原版「我和秀兰的隐奸之旅」的布局与交互）：
//   左上：天数·时段·地点 pills + 节点地图（锁定 / 再生成 / 缩小 / 放大）
//   右上/右侧：角色资料气泡 + 退出；四角 HUD 图标 ❤️📍🔥⏱️（点开看对应控件）
//   底部：叙述框（逐段「下一步」+ 打字机 + 台词/心声/动作/低语样式）→ 读完末段才出选项
//   按钮行：[记录][背包][战斗][收起叙述][⋯ 设置]  |  [打断(生成中)] [自动播放段落 ▶] [下一步]
//   最底：可直接输入行动 / 台词的输入框
// 数据来源：同一套 state（服务端 /state、/turn/process 返回），历史仍由酒馆群聊 jsonl 记录。
import { createDefaultScheduleWidget } from './schedule.js';
import { icon } from './ui/icons.js';
import { makeDraggable } from './draggable.js';
import { createGameState } from './gameui/state.js';
import { createHudView } from './gameui/hud-view.js';
import { createPlayback } from './gameui/playback.js';
import { createModals } from './gameui/modals.js';


export function createGameUI(handlers) {
    // 运行态（root/els/opened/lastState/播放状态/计时器等）集中在 src/gameui/state.js 的 gs 对象里，
    // 子模块 hud-view / playback / modals 与主闭包共用同一个 gs。
    const gs = createGameState(handlers);
    const { getState } = gs;

    // HUD 数据渲染 + 角落弹层已拆到 src/gameui/hud-view.js（P3）
    const hudView = createHudView(gs);
    const { applyMapZoom, cornerGroups, renderPills, renderMapBox, renderCorners, renderBubble, renderStage, syncTimers, tickTimers, openPop, closePop, renderPop } = hudView;

    // 分段播放与弹窗已拆到 src/gameui/{playback,modals}.js（P3）
    const playback = createPlayback(gs, { closePop, setOpen: (...a) => setOpen(...a), refreshMap: () => { if (gs.opened && gs.lastState) renderMapBox(gs.lastState); } });
    const { renderNarr, renderProgress, renderChoices, stopTyping, finishTyping, setAutoPlay, nextSegment, toggleAutoPlay, syncFromChat, onMessageProcessed, isRoleplayMode, setGenerating, submitInput, submitMyReply, showStreamPreview, clearStreamPreview } = playback;
    const modals = createModals(gs, { segHtml: playback.segHtml });
    const { openModal, closeModal } = modals;

    // 当前会话还没有作息调度台时：点 🕒 直接自动建一个（套好当前角色与默认作息），不用先手配 JSON
    function addScheduleForCurrentChat() {
        const state = gs.lastState || getState();
        if (!state || !state.hud) return Promise.resolve(null);
        const widgets = Array.isArray(state.hud.widgets) ? state.hud.widgets : [];
        if (widgets.some(w => w && w.type === 'schedule')) return Promise.resolve(null);
        if (!handlers.saveWidgets) return Promise.resolve(null);
        const w = createDefaultScheduleWidget(state);
        const next = widgets.concat(w);
        if (handlers.showToast) handlers.showToast('已为当前会话自动添加作息调度台（套用当前角色与默认作息），点「作息」再点「展开调度台」可改时间轴');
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
                        <button data-g="maplock" title="锁定地图面板（不再随新回合自动收起）">${icon('lock')} 锁定地图</button>
                        <button data-g="regenmap" title="让主持人重新规划当前区域的节点地图">${icon('map')} 再生成一张地图</button>
                        <button data-g="zoomout" title="缩小地图">－</button>
                        <button data-g="zoomin" title="放大地图">＋</button>
                    </div>
                </div>
                <div class="mari-game-homemap" data-el="homemap"></div>
                <div class="mari-game-pairstage" data-el="pairstage"></div>
            </div>
            <div class="mari-game-topright">
                <button class="mari-game-bubble" data-g="chars" title="角色资料 / 任务 / 时钟">${icon('user')} 角色</button>
                <button class="mari-game-exit" data-g="exit" title="退出全屏游戏界面（酒馆聊天记录仍保留全部历史）">${icon('minimize')} 退出</button>
            </div>
            <div class="mari-game-corners" data-el="corners"></div>
            <div class="mari-game-pop" data-el="pop" hidden></div>
            <div class="mari-game-narr" data-el="narr">
                <div class="mari-game-narr-head">
                    <span class="mari-game-narr-title">${icon('book-open')} 叙述</span>
                    <span class="mari-game-progress" data-el="progress"></span>
                    <span class="mari-game-gen" data-el="gen" hidden>主持人正在写…</span>
                </div>
                <div class="mari-game-narr-body" data-el="body"></div>
                <div class="mari-game-stream" data-el="stream" hidden></div>
                <div class="mari-game-choices" data-el="choices"></div>
            </div>
            <div class="mari-game-choices-float" data-el="choicesFloat" hidden></div>
            <div class="mari-game-actions">
                <div class="mari-game-act-left">
                    <button data-g="log" title="查看本局全部历史（存在酒馆群聊记录里）">记录</button>
                    <button data-g="rollback" title="回退上一轮：删掉最近这一轮，数值与聊天记录一起回到这一轮之前（会先确认）">${icon('refresh-ccw')} 回退</button>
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
                    <div class="mari-game-modal-head"><b data-el="mtitle"></b><button data-g="closemodal">${icon('x')}</button></div>
                    <div class="mari-game-modal-body" data-el="mbody"></div>
                </div>
            </div>
        `;
        document.body.appendChild(gs.root);
        for (const k of ['bg', 'sprites', 'mapbox', 'pills', 'nodemap', 'map', 'homemap', 'pairstage', 'corners', 'pop', 'narr', 'progress', 'gen', 'body', 'stream', 'choices', 'choicesFloat', 'input', 'modal', 'mtitle', 'mbody']) {
            gs.els[k] = gs.root.querySelector(`[data-el="${k}"]`) || null;
        }
        gs.modalDrag = makeDraggable(
            gs.root.querySelector('.mari-game-modal-head'),
            gs.root.querySelector('.mari-game-modal-box'),
            'mari.winpos.gamemodal'
        );
        gs.root.addEventListener('click', onClick);
        // 输入框回车（含手机输入法「发送 / 前往」键）直接发送，和点「发送」按钮等价；输入法组字中不触发
        gs.root.addEventListener('keydown', e => {
            if (e.key !== 'Enter' && e.keyCode !== 13) return;
            if (e.isComposing || e.keyCode === 229) return;
            const t = e.target;
            if (!t || !t.closest) return;
            if (t.closest('[data-myreply-input]')) {
                e.preventDefault();
                e.stopPropagation();
                submitMyReply();
                return;
            }
            if (!t.closest('input[data-el="input"], [data-el="input"]')) return;
            e.preventDefault();
            e.stopPropagation();
            submitInput();
        }, true);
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
        if (b) b.innerHTML = open ? `${icon('x')} 收起面板` : '⋯ 更多';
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
            const original = histBtn.innerHTML;
            gs.histConfirm = {
                key,
                timer: setTimeout(() => {
                    gs.histConfirm = null;
                    if (histBtn.isConnected) { histBtn.classList.remove('confirming'); histBtn.innerHTML = original; }
                }, 5000),
            };
            histBtn.classList.add('confirming');
            const hasSnap = histBtn.getAttribute('data-has-snap') !== '0';
            histBtn.innerHTML = act === 'regen'
                ? (hasSnap ? `${icon('alert-triangle')} 再点一次：删掉并重新生成` : `${icon('alert-triangle')} 再点一次：删文字并重新生成（数值不回退）`)
                : (hasSnap ? `${icon('alert-triangle')} 再点一次：确认删除` : `${icon('alert-triangle')} 再点一次：只删文字（数值不回退）`);
        }
        return;
    }
        const choiceBtn = t.closest('[data-choice]');
        if (choiceBtn) {
            const text = choiceBtn.getAttribute('data-choice') || '';
            if (gs.generating || (handlers.isBusy && handlers.isBusy())) { if (handlers.showToast) handlers.showToast('正在生成中…可点「打断」中止后再选'); return; }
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
            if (gs.generating || (handlers.isBusy && handlers.isBusy())) { if (handlers.showToast) handlers.showToast('正在生成中…可点「打断」中止后再继续'); return; }
            if (handlers.onContinue) handlers.onContinue();
            return;
        }
        if (g === 'log') return openModal('log');
        if (g === 'rollback') {
            if (gs.generating || (handlers.isBusy && handlers.isBusy())) return;
            if (handlers.onRollbackLastTurn) handlers.onRollbackLastTurn();
            return;
        }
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
            const collapsed = gs.els.narr.classList.contains('collapsed');
            btn.textContent = collapsed ? '展开叙述' : '收起叙述';
            // 收起叙述时把地图放到最大：户型图铺满上方可用区域，顶部旁白仍能说明发生了什么
            document.body.classList.toggle('mari-game-narr-collapsed', collapsed);
            if (gs.opened && gs.lastState) renderMapBox(gs.lastState);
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
            btn.innerHTML = gs.mapLocked ? `${icon('lock-open')} 已锁定` : `${icon('lock')} 锁定地图`;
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
        if (g === 'send-myreply') return submitMyReply();
    }


    // ── 开场 / 关闭 ──
    function setOpen(open) {
        mount();
        const want = !!open;
        if (gs.opened === want) return;
        gs.opened = want;
        gs.root.classList.toggle('on', gs.opened);
        document.body.classList.toggle('mari-game-open', gs.opened);
        if (!gs.opened) { document.body.classList.remove('mari-game-narr-collapsed'); setGamePanel(false); }
        if (gs.opened) {
            document.body.classList.toggle('mari-game-narr-collapsed', !!(gs.els.narr && gs.els.narr.classList.contains('collapsed')));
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
        showStreamPreview, clearStreamPreview,
        nextSegment, toggleAutoPlay, refresh() { if (gs.opened) syncFromChat({ playLatest: false }); },
        get chatIndex() { return gs.chatIdx; },
        get segmentIndex() { return gs.activeIndex; },
        get segmentCount() { return gs.segments.length; },
        get isTyping() { return gs.typing; },
    };
}