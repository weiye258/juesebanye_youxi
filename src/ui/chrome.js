// 工具栏 / 主面板外壳交互（P3 从 ui.js 的 createUI 闭包拆出）
// 负责：工具栏拖动（localStorage 记忆位置）、Marinara 菜单定位与点击、面板折叠/展开（togglePanel）、
// 面板标题栏拖动、标签切换、openTab。共享的 activeTab / collapsed 由宿主传进来的 uiState 对象承载。
import { activeDialogCount } from './a11y.js';

export function createChrome(deps) {
    const { settings, handlers, bar, panel, menu, modeBtn, hudRoot, uiState, loadLlmLogs, renderTabs, render, getLastState, getLastEvents, showToast } = deps;

    // ─── 移动端（≤768px）面板改为底部抽屉：展开时铺一层遮罩，点遮罩收起；窄屏下不再允许拖动面板标题 ───
    const SHEET_MEDIA = '(max-width: 768px)';
    const isSheetMobile = () => !!(window.matchMedia && window.matchMedia(SHEET_MEDIA).matches);
    let sheetResizeBound = false;

    // ─── 工具栏可拖动：按住按钮拖到任意位置，松手记住位置（localStorage）；横竖屏切换会自动夹回屏幕内 ───
    const POS_KEY = 'marinara_toolbar_pos';
    let dragState = null;
    let suppressClick = false;
    function clampPos(x, y) {
        const w = bar.offsetWidth || 96;
        const h = bar.offsetHeight || 34;
        const vw = window.innerWidth || document.documentElement.clientWidth || 400;
        const vh = window.innerHeight || document.documentElement.clientHeight || 700;
        const pad = 4;
        return {
            x: Math.min(Math.max(pad, x), Math.max(pad, vw - w - pad)),
            y: Math.min(Math.max(pad, y), Math.max(pad, vh - h - pad)),
        };
    }
    function applyToolbarPos(x, y, save = false) {
        const p = clampPos(x, y);
        bar.style.left = p.x + 'px';
        bar.style.top = p.y + 'px';
        bar.style.right = 'auto';
        bar.style.bottom = 'auto';
        if (save) { try { localStorage.setItem(POS_KEY, JSON.stringify(p)); } catch (_) { /* ignore */ } }
    }
    try {
        const saved = JSON.parse(localStorage.getItem(POS_KEY) || 'null');
        if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) applyToolbarPos(saved.x, saved.y, false);
    } catch (_) { /* ignore */ }
    window.addEventListener('resize', () => {
        if (bar.style.left && bar.style.top) applyToolbarPos(parseFloat(bar.style.left), parseFloat(bar.style.top), false);
    });
    bar.addEventListener('pointerdown', e => {
        if (e.target.closest('.mari-mode-menu')) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        dragState = {
            id: e.pointerId,
            sx: e.clientX,
            sy: e.clientY,
            ox: bar.offsetLeft,
            oy: bar.offsetTop,
            moved: false,
        };
        try { bar.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
    });
    bar.addEventListener('pointermove', e => {
        if (!dragState || e.pointerId !== dragState.id) return;
        const dx = e.clientX - dragState.sx;
        const dy = e.clientY - dragState.sy;
        if (!dragState.moved && Math.hypot(dx, dy) < 6) return;
        dragState.moved = true;
        bar.classList.add('dragging');
        modeBtn.textContent = 'Marinara：拖动中…';
        applyToolbarPos(dragState.ox + dx, dragState.oy + dy, false);
        if (e.cancelable) e.preventDefault();
    });
    function endToolbarDrag(e) {
        if (!dragState || (e && e.pointerId !== dragState.id)) return;
        const moved = dragState.moved;
        try { bar.releasePointerCapture(dragState.id); } catch (_) { /* ignore */ }
        dragState = null;
        bar.classList.remove('dragging');
        try { render(getLastState(), getLastEvents()); } catch (_) { /* ignore */ }
        if (moved) {
            applyToolbarPos(parseFloat(bar.style.left), parseFloat(bar.style.top), true);
            suppressClick = true;
            setTimeout(() => { suppressClick = false; }, 60);
        }
    }
    bar.addEventListener('pointerup', endToolbarDrag);
    bar.addEventListener('pointercancel', endToolbarDrag);

    function positionModeMenu() {
        const rect = bar.getBoundingClientRect();
        const vw = window.innerWidth || document.documentElement.clientWidth || 400;
        const vh = window.innerHeight || document.documentElement.clientHeight || 700;
        if (rect.top < vh * 0.45) { menu.style.top = '38px'; menu.style.bottom = 'auto'; }
        else { menu.style.top = 'auto'; menu.style.bottom = '36px'; }
        if (rect.left > vw - 230) { menu.style.left = 'auto'; menu.style.right = '0'; }
        else { menu.style.left = '0'; menu.style.right = 'auto'; }
    }

    modeBtn.addEventListener('click', e => {
        e.stopPropagation();
        if (suppressClick) { suppressClick = false; e.preventDefault(); return; }
        const opening = menu.hidden;
        if (opening) positionModeMenu();
        menu.hidden = !opening;
    });
    document.addEventListener('click', e => {
        if (!menu.hidden && !menu.contains(e.target) && e.target !== modeBtn) menu.hidden = true;
    });
    menu.addEventListener('click', async e => {
        const btn = e.target.closest('button');
        if (!btn) return;
        menu.hidden = true;
        try {
            if (btn.dataset.mode) await handlers.setMode(btn.dataset.mode);
            else if (btn.dataset.action === 'new') handlers.openWizard();
            else if (btn.dataset.action === 'presets-widgets') { if (handlers.openPresetWidgets) await handlers.openPresetWidgets(); }
            else if (btn.dataset.action === 'settings') openTab('settings');
            else if (btn.dataset.action === 'panel') togglePanel();
            else if (btn.dataset.action === 'checkpoint') await handlers.checkpoint();
            else if (btn.dataset.action === 'world') {
                uiState.activeTab = 'world';
                if (uiState.collapsed) togglePanel();
                renderTabs();
            }
        } catch (err) {
            showToast(`Marinara: ${err.message}`);
        }
    });
    panel.querySelector('#mari-collapse').addEventListener('click', (e) => {
        e.stopPropagation();
        // 全屏游戏界面里：面板是浮层，「−」= 收起整块面板（回到游戏界面）；普通模式 = 折叠/展开面板
        if (document.body.classList.contains('mari-game-open')) {
            uiState.collapsed = true;
            panel.classList.add('collapsed');
            const cb = panel.querySelector('#mari-collapse');
            if (cb) cb.textContent = '+';
            hudRoot.classList.remove('panel-open');
            if (handlers.onCloseGamePanel) handlers.onCloseGamePanel();
            syncSheetBackdrop();
            return;
        }
        togglePanel();
    });
    const tabsEl = panel.querySelector('#mari-tabs');
    tabsEl.addEventListener('click', e => {
        const btn = e.target.closest('button[data-tab]');
        if (!btn) return;
        uiState.activeTab = btn.dataset.tab;
        renderTabs();
    });
    // 标签键盘可达：←/→ 在 8 个标签间移动焦点（Enter/Space 原生触发点击）
    tabsEl.addEventListener('keydown', e => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        const list = Array.from(tabsEl.querySelectorAll('button[data-tab]'));
        const i = list.indexOf(document.activeElement);
        if (i < 0) return;
        e.preventDefault();
        const step = e.key === 'ArrowRight' ? 1 : -1;
        list[(i + step + list.length) % list.length].focus();
    });

    function togglePanel(force) {
        if (!settings.enabled) return; // 总开关关着：面板不可打开
        const wantOpen = typeof force === 'boolean' ? force : undefined;
        uiState.collapsed = wantOpen === undefined ? !uiState.collapsed : !wantOpen;
        if (!uiState.collapsed && !settings.showPanel) {
            settings.showPanel = true;
            handlers.saveSettings();
        }
        panel.style.display = settings.showPanel ? '' : 'none';
        panel.classList.toggle('collapsed', uiState.collapsed);
        panel.querySelector('#mari-collapse').textContent = uiState.collapsed ? '+' : '−';
        // 展开面板时如果正停在「日志」页，顺手刷新一下大模型请求日志（不然显示的是上次打开时的旧内容）
        if (!uiState.collapsed && uiState.activeTab === 'log') { try { loadLlmLogs(); } catch (_) { /* ignore */ } }
        // 展开面板时从服务端拉一次最新存档再渲染，避免浏览器里还拿着旧缓存把刚保存/刚改好的控件状态覆盖回去
        if (!uiState.collapsed && handlers.getState) {
            try {
                Promise.resolve(handlers.getState()).then(fresh => {
                    if (fresh) { try { render(fresh, getLastEvents()); } catch (_) { /* ignore */ } }
                }).catch(() => { /* ignore */ });
            } catch (_) { /* ignore */ }
        }
        // 面板展开时暂时收起 HUD，避免左下角互相遮挡
        hudRoot.classList.toggle('panel-open', !uiState.collapsed);
        // 收起时同步退出游戏界面的「面板打开」态（否则 body.mari-game-panel-open 会把面板重新 display 出来）
        if (uiState.collapsed && handlers.onCloseGamePanel) { try { handlers.onCloseGamePanel(); } catch (_) { /* ignore */ } }
        syncSheetBackdrop();
        requestAnimationFrame(() => {
            if (panel.style.left && panel.style.top) applyPanelPos(parseFloat(panel.style.left), parseFloat(panel.style.top), false);
        });
    }

    // 移动端抽屉遮罩：只在窄屏 + 面板展开且非折叠 + 总开关打开 + 不在全屏游戏界面里显示
    function syncSheetBackdrop() {
        if (!sheetResizeBound) {
            sheetResizeBound = true;
            window.addEventListener('resize', () => syncSheetBackdrop());
        }
        // 全屏游戏界面里不铺遮罩：游戏界面本身点击空白就会收起面板（见 gameui.js onClick）
        const show = settings.enabled && settings.showPanel && !uiState.collapsed && isSheetMobile()
            && !document.body.classList.contains('mari-game-open')
            && panel.style.display !== 'none';
        let bd = document.getElementById('mari-panel-backdrop');
        if (show) {
            if (!bd) {
                bd = document.createElement('div');
                bd.id = 'mari-panel-backdrop';
                bd.className = 'mari-panel-backdrop';
                bd.addEventListener('click', () => togglePanel(false));
                document.body.appendChild(bd);
            }
            bd.hidden = false;
        } else if (bd) {
            bd.hidden = true;
        }
        // 窄屏抽屉打开时抑制底层悬浮件（工具栏 / 游戏界面按钮 / 下一步条）
        document.body.classList.toggle('mari-sheet-open', show);
    }

    // 窄屏抽屉的 Esc 关闭（桌面端面板是非模态浮窗，不接管 Esc；上层弹窗打开时由弹窗自己处理）
    document.addEventListener('keydown', e => {
        if (e.key !== 'Escape' || !isSheetMobile() || uiState.collapsed) return;
        if (activeDialogCount() > 0) return;
        e.preventDefault();
        togglePanel(false);
    }, true);

    // ─── 主面板可拖动：按住面板标题栏拖动，位置记在 localStorage；展开/收起/转屏自动夹回屏幕内 ───
    const PANEL_POS_KEY = 'marinara_panel_pos';
    let panelDrag = null;
    const panelHead = panel.querySelector('.mari-panel-head');
    function clampPanelPos(x, y) {
        const w = panel.offsetWidth || 340;
        const h = panel.offsetHeight || 40;
        const vw = window.innerWidth || document.documentElement.clientWidth || 400;
        const vh = window.innerHeight || document.documentElement.clientHeight || 700;
        const pad = 4;
        return {
            x: Math.min(Math.max(pad, x), Math.max(pad, vw - w - pad)),
            y: Math.min(Math.max(pad, y), Math.max(pad, vh - h - pad)),
        };
    }
    function applyPanelPos(x, y, save = false) {
        const p = clampPanelPos(x, y);
        panel.style.left = p.x + 'px';
        panel.style.top = p.y + 'px';
        panel.style.right = 'auto';
        panel.style.bottom = 'auto';
        if (save) { try { localStorage.setItem(PANEL_POS_KEY, JSON.stringify(p)); } catch (_) { /* ignore */ } }
    }
    try {
        const saved = JSON.parse(localStorage.getItem(PANEL_POS_KEY) || 'null');
        if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) applyPanelPos(saved.x, saved.y, false);
    } catch (_) { /* ignore */ }
    window.addEventListener('resize', () => {
        if (panel.style.left && panel.style.top) applyPanelPos(parseFloat(panel.style.left), parseFloat(panel.style.top), false);
    });
    if (panelHead) {
        panelHead.addEventListener('pointerdown', e => {
            if (isSheetMobile()) return; // 窄屏是底部抽屉，不允许拖走
            if (e.target.closest('button')) return;
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            panelDrag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: panel.offsetLeft, oy: panel.offsetTop, moved: false };
            try { panelHead.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
        });
        panelHead.addEventListener('pointermove', e => {
            if (!panelDrag || e.pointerId !== panelDrag.id) return;
            const dx = e.clientX - panelDrag.sx;
            const dy = e.clientY - panelDrag.sy;
            if (!panelDrag.moved && Math.hypot(dx, dy) < 5) return;
            panelDrag.moved = true;
            applyPanelPos(panelDrag.ox + dx, panelDrag.oy + dy, false);
            if (e.cancelable) e.preventDefault();
        });
        const endPanelDrag = e => {
            if (!panelDrag || (e && e.pointerId !== panelDrag.id)) return;
            const moved = panelDrag.moved;
            try { panelHead.releasePointerCapture(panelDrag.id); } catch (_) { /* ignore */ }
            panelDrag = null;
            if (moved) applyPanelPos(parseFloat(panel.style.left), parseFloat(panel.style.top), true);
        };
        panelHead.addEventListener('pointerup', endPanelDrag);
        panelHead.addEventListener('pointercancel', endPanelDrag);
    }

    function openTab(tab) {
        uiState.activeTab = ['hud', 'world', 'party', 'stage', 'director', 'widgets', 'archive', 'log', 'settings'].includes(tab) ? tab : uiState.activeTab;
        togglePanel(true);
        renderTabs();
    }

    return { togglePanel, openTab, syncSheet: syncSheetBackdrop };
}
