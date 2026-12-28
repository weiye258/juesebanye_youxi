import { esc } from './core/dom.js';
import { renderWidget, renderMap, renderCharCards, renderQuestCard, renderClocks, SPRITE_ALIASES, widgetCollapsed } from './ui/widgets-view.js';
import { renderHud } from './ui/hud-view.js';
import { renderSettings, openSettingsGroups } from './ui/settings-view.js';
import { createWidgetEditor } from './ui/widget-editor.js';
export { renderWidgetBody, renderWidget, renderMap, renderCharCards, renderQuestCard, renderClocks } from './ui/widgets-view.js';
import { renderWorldPanel, renderPartyPanel, renderStagePanel, renderDirectorPanel, renderArchivePanel, renderLogPanel, renderLlmLogEntries } from './panels.js';
import { zhWeather } from './zh.js';
import { renderHudHomeMap, defaultHudHomeMapJson, homemapWidget, nodemapWidget, applyHudHomeMapSize } from './hudmap.js';
import { rulesWidget } from './rules.js';
import { makeDraggable } from './draggable.js';
import { pairPoseName, mountPairStage, DEFAULT_PAIR_CFG } from './pairstage.js';
import { defaultPresetWidgets } from './widget-presets.js';
import { applyTheme } from './ui/theme.js';
import { openSchedulePanel, SCHEDULE_DEFAULT_PROMPT } from './schedule.js';
import { registerBuiltinWidgetTypes } from './widgets/builtin.js';
import { registerWidgetType, getWidgetType, listWidgetTypes, widgetTypeOptions, widgetTypePrompt } from './widgets/registry.js';
import { fmtTimer, invCategory } from './widgets/render-body.js';
import { pairPoseOptionsHtml } from './widgets/editor-fields.js';

// 控件类型注册表：内置 13 种在此注册一次（幂等），第三方扩展可通过 window.YanyuantaiWidgets.register() 追加自己的类型。
registerBuiltinWidgetTypes();
try {
    if (typeof window !== 'undefined') {
        window.YanyuantaiWidgets = {
            register: registerWidgetType,
            get: getWidgetType,
            list: () => listWidgetTypes(),
            options: () => widgetTypeOptions(),
        };
    }
} catch (_) { /* ignore */ }

// 独立命名空间：副本从原版 marinara-engine 拆分，设置键与日志前缀都不再和原版共用。
export const MODULE = 'yanyuantai';
// 旧键：仅用于首次改名时一次性迁移旧设置（原版扩展仍在使用它，不删除、不写入）。
export const LEGACY_MODULE = 'marinara-engine';

export const DEFAULT_SETTINGS = {
    enabled: true,
    // 界面主题（外观皮肤）：aurora 幻夜极光 / sakura 绯夜樱雨 / ember 熔金余烬，见 src/ui/theme.js 与 src/styles/tokens.css
    uiTheme: 'aurora',
    autoInject: true,
    autoProcess: true,
    showPanel: true,
    showHud: true,
    hudNodeMap: true,
    hudHomeMap: true,
    hudRuleEngine: true,
    hudHomeMapConfig: '',
    // 预置 HUD 控件库：插件内置通用控件（风险值 / 背包 / 好感欲望 / 倒计时 / 线索 / 家庭户型图 / 节点地图 / 事件规则）的开箱默认值，之后以落盘的可编辑副本为准。
    presetWidgets: defaultPresetWidgets(),
    presetWidgetsSeeded: false,
    presetWidgetsJunkCleaned: false,
    presetWidgetsRulesSeeded: false,
    presetWidgetsScheduleSeeded: false,
    showStage: false,
    stageOpacity: 0.55,
    autoAssets: true,
    showNextBar: true,
    gameAutoNarrate: true,
    gameReplyTokens: 4096,
    roleplayReplyTokens: 0,
    gameScreen: true,
    typeSpeed: 1,
    autoPlayDelay: 900,
    nextTurnPrompt: '',
    playerTurnPrompt: '',
    roleplayTurnPrompt: '',
    scheduleGenPrompt: '',
    roleplayContinuePrompt: '',
    groupGmNudge: '',
    mapRegenPrompt: '',
    combatPrompt: '',
    writeCardsToChat: false,
    strictGmTags: true,
    customGmPrompt: '',
    rulesetId: 'marinara/d20-core',
    // 大模型请求日志 + 费用估算（单价：元 / 百万 tokens；全为 0 = 不知道单价，只显示 tokens 不算钱）
    // 默认填的是 GLM（硅基流动）的常见标价：未命中缓存输入 0.8、输出 2.8、缓存命中 0.23，设置页可随时改
    llmLogEnabled: true,
    llmPriceIn: 0.8,
    llmPriceCache: 0.23,
    llmPriceOut: 2.8,
};


export function createUI(handlers) {
    const settings = handlers.settings;
    let activeTab = 'hud';
    // Start collapsed so the panel never covers SillyTavern's own character panel before the user opens it.
    let collapsed = true;
    let lastState = null;
    let lastEvents = [];
    // HUD 控件运行时（对齐 Marinara 原版）：倒计时本地每秒走字 + 归零写回、折叠记忆、✎ 手动编辑
    const timerRuntime = new Map();
    let timerInterval = null;

    const bar = document.createElement('div');
    bar.id = 'mari-toolbar';
    bar.innerHTML = `
        <div class="mari-mode-menu" id="mari-mode-menu" hidden>
            <button data-action="new">✚ 新建 Marinara 会话…</button>
            <div class="mari-menu-sep"></div>
            <button data-action="presets-widgets">🧩 预置 HUD 控件…</button>
            <button data-action="settings">⚙ 插件设置</button>
            <div class="mari-menu-sep"></div>
            <button data-mode="conversation">关闭（纯聊天）</button>
            <button data-mode="roleplay">扮演模式</button>
            <button data-mode="game">主持模式</button>
            <div class="mari-menu-sep"></div>
            <button data-action="panel">展开 / 收起面板</button>
            <button data-action="checkpoint">创建检查点</button>
            <button data-action="world">快速开世界</button>
        </div>
        <button id="mari-mode-btn" class="mari-mode-btn" title="Marinara">Marinara: 关</button>
    `;
    document.body.appendChild(bar);

    const panel = document.createElement('div');
    panel.id = 'mari-panel';
    panel.className = 'collapsed';
    panel.innerHTML = `
        <div class="mari-panel-head">
            <span class="mari-title">Marinara</span>
            <span class="mari-sub" id="mari-subtitle"></span>
            <button class="mari-icon" id="mari-collapse" title="展开 / 收起">+</button>
        </div>
        <div class="mari-tabs" id="mari-tabs">
            <button data-tab="hud" class="active">状态</button>
            <button data-tab="world">世界</button>
            <button data-tab="party">角色</button>
            <button data-tab="stage">舞台</button>
            <button data-tab="director">导演</button>
            <button data-tab="archive">存档</button>
            <button data-tab="log">日志</button>
            <button data-tab="settings">设置</button>
        </div>
        <div class="mari-panel-body" id="mari-panel-body"></div>
    `;
    document.body.appendChild(panel);

    const stage = document.createElement('div');
    stage.id = 'mari-stage';
    stage.innerHTML = '<div class="mari-stage-bg"></div><div class="mari-stage-sprites"></div>';
    document.body.appendChild(stage);

    // 游戏化 HUD 层（对齐 Marinara 游戏界面：左上角天数 + 地点 + 地图；左下角数值控件；右侧风险仪表盘 / 角色 / 任务）
    const hudRoot = document.createElement('div');
    hudRoot.id = 'mari-hud';
    hudRoot.style.display = 'none';
    hudRoot.innerHTML = `
        <div class="mari-hud-tl">
            <div class="mari-hud-pills" id="mari-hud-pills"></div>
            <div class="mari-hud-map" id="mari-hud-map"></div>
            <div class="mari-hud-homemap" id="mari-hud-homemap"></div>
            <div class="mari-hud-pairstage" id="mari-hud-pairstage"></div>
        </div>
        <div class="mari-hud-bl" id="mari-hud-bl"></div>
        <div class="mari-hud-r" id="mari-hud-r"></div>
    `;
    document.body.appendChild(hudRoot);
    const hudEls = {
        pills: hudRoot.querySelector('#mari-hud-pills'),
        map: hudRoot.querySelector('#mari-hud-map'),
        homemap: hudRoot.querySelector('#mari-hud-homemap'),
        pairstage: hudRoot.querySelector('#mari-hud-pairstage'),
        bl: hudRoot.querySelector('#mari-hud-bl'),
        r: hudRoot.querySelector('#mari-hud-r'),
    };

    // HUD 控件交互：折叠 / ✎ 手动编辑 / 背包分类切换
    hudRoot.addEventListener('click', e => {
        const tog = e.target.closest('[data-wg-toggle]');
        if (tog) {
            const id = tog.dataset.wgToggle;
            if (widgetCollapsed.has(id)) widgetCollapsed.delete(id);
            else widgetCollapsed.add(id);
            saveCollapsed(lastState && lastState.chatId);
            if (lastState) applyHud(lastState);
            return;
        }
        const edit = e.target.closest('[data-wg-edit]');
        if (edit) { openWidgetEditor(edit.dataset.wgEdit); return; }
        const cat = e.target.closest('[data-inv-cat]');
        if (cat) {
            invCategory.set(cat.dataset.wgId, cat.dataset.invCat || '');
            if (lastState) applyHud(lastState);
        }
    });

    // 作息调度台：HUD 卡片 / 全屏游戏界面里的「展开调度台」按钮（document 委托，两处都能触发）
    function openScheduleFor(id) {
        openSchedulePanel(id, {
            getState: () => lastState,
            getStateAsync: handlers.getState,
            findWidget: (wid) => (((lastState && lastState.hud && lastState.hud.widgets) || []).find(w => w && String(w.id) === String(wid)) || null),
            saveWidgets: async (widgets) => {
                if (!handlers.saveWidgets) throw new Error('保存控件功能不可用');
                return handlers.saveWidgets(widgets);
            },
            scheduleAction: async (widgetId, action, payload) => {
                if (!handlers.scheduleAction) throw new Error('缺少服务端作息接口（请更新服务端插件 / 本地引擎后重试）');
                return handlers.scheduleAction(widgetId, action, payload);
            },
            openWidgetEditor: (wid) => openWidgetEditor(wid),
            getScheduleGenPrompt: () => String(settings.scheduleGenPrompt || ''),
            generateSchedule: async (prompt) => {
                if (!handlers.generateSchedule) throw new Error('当前扩展还没加载「作息生成」接口（重启酒馆后重试）');
                return handlers.generateSchedule(prompt);
            },
            toast: (m) => showToast(m),
        });
    }
    document.addEventListener('click', e => {
        const btn = e.target.closest && e.target.closest('[data-sched-open]');
        if (!btn) return;
        e.preventDefault();
        e.stopPropagation();
        if (!settings.enabled) return;
        openScheduleFor(btn.dataset.schedOpen);
    });

    function loadCollapsed(chatId) {
        widgetCollapsed.clear();
        if (!chatId) return;
        try {
            const raw = localStorage.getItem(`mari.widgetCollapsed.${chatId}`);
            if (raw) JSON.parse(raw).forEach(id => widgetCollapsed.add(String(id)));
        } catch (_) { /* ignore */ }
    }
    function saveCollapsed(chatId) {
        if (!chatId) return;
        try { localStorage.setItem(`mari.widgetCollapsed.${chatId}`, JSON.stringify(Array.from(widgetCollapsed))); } catch (_) { /* ignore */ }
    }
    // ── HUD 控件显示选择：勾选留在界面上，取消勾选只隐藏（控件数据和服务端存档保留）──
    const hiddenWidgets = new Set();
    function loadHiddenWidgets(chatId) {
        hiddenWidgets.clear();
        if (!chatId) return;
        try {
            const raw = localStorage.getItem(`mari.hiddenWidgets.${chatId}`);
            if (raw) JSON.parse(raw).forEach(id => hiddenWidgets.add(String(id)));
        } catch (_) { /* ignore */ }
    }
    function saveHiddenWidgets(chatId) {
        if (!chatId) return;
        try { localStorage.setItem(`mari.hiddenWidgets.${chatId}`, JSON.stringify(Array.from(hiddenWidgets))); } catch (_) { /* ignore */ }
    }

    // ── 倒计时：本地每秒走字，归零后写回服务端并提醒主持人演后果（Marinara 原版做法）──
    function syncTimers(widgets) {
        const timers = (widgets || []).filter(w => w && w.type === 'timer');
        const ids = new Set(timers.map(w => w.id));
        for (const id of Array.from(timerRuntime.keys())) if (!ids.has(id)) timerRuntime.delete(id);
        for (const w of timers) {
            const cur = timerRuntime.get(w.id);
            const sec = Math.max(0, Number(w.seconds) || 0);
            const run = w.running === true;
            if (!cur || cur.fromSeconds !== sec || cur.fromRunning !== run) {
                timerRuntime.set(w.id, { remaining: sec, running: run, fromSeconds: sec, fromRunning: run });
            }
        }
        paintTimers();
        if (!timerInterval) timerInterval = setInterval(tickTimers, 1000);
    }
    function paintTimers() {
        hudRoot.querySelectorAll('[data-timer-id]').forEach(el => {
            const rt = timerRuntime.get(el.dataset.timerId);
            if (!rt) return;
            el.textContent = `${rt.running ? '⏳' : '⏱'} ${fmtTimer(Math.max(0, rt.remaining))}`;
            el.classList.toggle('running', rt.running && rt.remaining > 0);
            el.classList.toggle('expired', !rt.running && rt.remaining <= 0);
        });
    }
    async function tickTimers() {
        if (!lastState) return;
        const expired = [];
        for (const [id, rt] of timerRuntime) {
            if (!rt.running || rt.remaining <= 0) continue;
            rt.remaining -= 1;
            if (rt.remaining <= 0) { rt.remaining = 0; rt.running = false; expired.push(id); }
        }
        paintTimers();
        if (!expired.length) return;
        const widgets = (lastState.hud && lastState.hud.widgets) || [];
        const next = widgets.map(w => expired.includes(w.id) ? Object.assign({}, w, { seconds: 0, running: false }) : w);
        for (const id of expired) {
            const w = widgets.find(x => x.id === id);
            if (w) showToast(`⏰ ${w.label || w.id} 倒计时归零`);
        }
        try { if (handlers.saveWidgets) await handlers.saveWidgets(next); }
        catch (err) { showToast('Marinara: 倒计时写回失败 ' + (err && err.message ? err.message : '')); }
    }


    const modeBtn = bar.querySelector('#mari-mode-btn');
    // 控件手动编辑弹窗已拆到 src/ui/widget-editor.js（P3）：解构回原局部名
    const widgetEditor = createWidgetEditor({
        getLastState: () => lastState,
        settings, handlers,
        applyHud: (...a) => applyHud(...a),
        showToast: (...a) => showToast(...a),
        openScheduleFor: (...a) => openScheduleFor(...a),
    });
    const { blankWidget, newWidgetId, openWidgetEditor, openNewWidgetEditor, closeWidgetEditor, closeWidgetList, openWidgetList, addPresetWidget } = widgetEditor;

    const menu = bar.querySelector('#mari-mode-menu');
    const body = panel.querySelector('#mari-panel-body');
    const subtitle = panel.querySelector('#mari-subtitle');
    const stageBg = stage.querySelector('.mari-stage-bg');
    const stageSprites = stage.querySelector('.mari-stage-sprites');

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
        try { render(lastState, lastEvents); } catch (_) { /* ignore */ }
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
                activeTab = 'world';
                if (collapsed) togglePanel();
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
            collapsed = true;
            panel.classList.add('collapsed');
            const cb = panel.querySelector('#mari-collapse');
            if (cb) cb.textContent = '+';
            hudRoot.classList.remove('panel-open');
            if (handlers.onCloseGamePanel) handlers.onCloseGamePanel();
            return;
        }
        togglePanel();
    });
    panel.querySelector('#mari-tabs').addEventListener('click', e => {
        const btn = e.target.closest('button[data-tab]');
        if (!btn) return;
        activeTab = btn.dataset.tab;
        renderTabs();
    });

    function togglePanel(force) {
        if (!settings.enabled) return; // 总开关关着：面板不可打开
        const wantOpen = typeof force === 'boolean' ? force : undefined;
        collapsed = wantOpen === undefined ? !collapsed : !wantOpen;
        if (!collapsed && !settings.showPanel) {
            settings.showPanel = true;
            handlers.saveSettings();
        }
        panel.style.display = settings.showPanel ? '' : 'none';
        panel.classList.toggle('collapsed', collapsed);
        panel.querySelector('#mari-collapse').textContent = collapsed ? '+' : '−';
        // 展开面板时如果正停在「日志」页，顺手刷新一下大模型请求日志（不然显示的是上次打开时的旧内容）
        if (!collapsed && activeTab === 'log') { try { loadLlmLogs(); } catch (_) { /* ignore */ } }
        // 面板展开时暂时收起 HUD，避免左下角互相遮挡
        hudRoot.classList.toggle('panel-open', !collapsed);
        requestAnimationFrame(() => {
            if (panel.style.left && panel.style.top) applyPanelPos(parseFloat(panel.style.left), parseFloat(panel.style.top), false);
        });
    }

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

    // 「日志」页：异步读取大模型请求日志（发给模型的内容 / 模型返回 / tokens / 花费）
    async function loadLlmLogs() {
        const box = body.querySelector('#mari-llm-log');
        if (!box) return;
        try {
            const res = handlers.llmLogs ? await handlers.llmLogs() : { entries: [] };
            const cur = body.querySelector('#mari-llm-log');
            if (!cur) return;
            cur.innerHTML = renderLlmLogEntries((res && res.entries) || [], { priceIn: settings.llmPriceIn, priceCache: settings.llmPriceCache, priceOut: settings.llmPriceOut });
        } catch (err) {
            const cur = body.querySelector('#mari-llm-log');
            if (cur) cur.innerHTML = `<div class="mari-empty">读取大模型日志失败：${esc(err && err.message ? err.message : err)}</div>`;
        }
    }

    function renderTabs() {
        panel.querySelectorAll('#mari-tabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === activeTab));
        // 设置页不依赖当前会话：刚进酒馆还没选角色 / 没进入任何 Marinara 会话时也能打开，管理预置 HUD 控件和全局设置。
        if (!lastState && activeTab === 'settings') {
            body.innerHTML = renderSettings(settings, handlers.rulesets || [], null);
            bindBody();
            return;
        }
        if (!lastState) {
            body.innerHTML = `<div class="mari-empty">还没有 Marinara 状态。<div style="margin:8px 0"><button data-mari-action="new-session">✚ 新建 Marinara 会话…</button></div>或者打开一个已有聊天，再用左下角 Marinara 菜单切模式（扮演 / 主持）。<div class="mari-hint" style="margin-top:8px">全局设置和 🧩 预置 HUD 控件不依赖当前会话：左下角 Marinara 菜单里点「⚙ 插件设置」或「🧩 预置 HUD 控件…」就能直接打开（展开面板后点「设置」标签也可以）。</div></div>`;
            bindBody();
            return;
        }
        if (activeTab === 'hud') body.innerHTML = renderHud(lastState, lastEvents);
        else if (activeTab === 'world') body.innerHTML = renderWorldPanel(lastState);
        else if (activeTab === 'party') body.innerHTML = renderPartyPanel(lastState);
        else if (activeTab === 'stage') body.innerHTML = renderStagePanel(lastState);
        else if (activeTab === 'director') body.innerHTML = renderDirectorPanel(lastState);
        else if (activeTab === 'archive') body.innerHTML = renderArchivePanel(lastState);
        else if (activeTab === 'log') { body.innerHTML = renderLogPanel(lastState); loadLlmLogs(); }
        else if (activeTab === 'settings') body.innerHTML = renderSettings(settings, handlers.rulesets || [], lastState);
        bindBody();
    }

    function bindBody() {
        body.querySelectorAll('details[data-set-group]').forEach(d => {
            d.addEventListener('toggle', () => {
                const id = d.dataset.setGroup;
                if (d.open) openSettingsGroups.add(id); else openSettingsGroups.delete(id);
            });
        });
        body.querySelectorAll('[data-mari-action]').forEach(el => {
            el.addEventListener('click', async () => {
                const action = el.dataset.mariAction;
                try {
                    if (action === 'new-session') handlers.openWizard();
                    else if (action === 'checkpoint') await handlers.checkpoint();
                    else if (action === 'restore') await handlers.restore(el.dataset.id);
                    else if (action === 'refresh-llm-log') await loadLlmLogs();
                    else if (action === 'clear-llm-log') {
                        // 两步确认：第一次点变红提示，5 秒内再点一次才真清空
                        if (el.dataset.confirm === '1') {
                            await handlers.clearLlmLogs();
                            showToast('大模型日志已清空');
                            await loadLlmLogs();
                        } else {
                            el.dataset.confirm = '1';
                            el.textContent = '再点一次确认清空';
                            el.classList.add('confirming');
                            setTimeout(() => {
                                if (!el.isConnected) return;
                                el.dataset.confirm = '';
                                el.textContent = '清空';
                                el.classList.remove('confirming');
                            }, 5000);
                        }
                    }
                    else if (action === 'end-session') await handlers.endSession();
                    else if (action === 'start-session') await handlers.startSession();
                    else if (action === 'push-story') await handlers.pushStory(el.dataset.style || 'natural');
                    else if (action === 'generate-world') {
                        showToast('正在按当前世界生成地图 / HUD 数值 / 任务…');
                        const msg = await handlers.generateWorldForChat();
                        showToast('已生成：' + msg);
                    } else if (action === 'save-heat') {
                        const heat = body.querySelector('#mari-world-heat')?.value || 'adult';
                        const rating = (heat === 'adult' || heat === 'intense') ? 'nsfw' : 'sfw';
                        await handlers.editWorld('world', { heat, rating });
                        showToast('尺度已保存');
                    } else if (action === 'save-char') {
                        const name = el.dataset.name;
                        const card = Array.from(body.querySelectorAll('.mari-char-editor')).find(x => x.dataset.name === name);
                        if (!card) return;
                        const patch = {};
                        card.querySelectorAll('[data-char-field]').forEach(inp => {
                            const k = inp.dataset.charField;
                            if (k === 'present') patch.present = !!inp.checked;
                            else if (k === 'affection' || k === 'desire') patch[k] = Number(inp.value) || 0;
                            else patch[k] = inp.value;
                        });
                        await handlers.updateChar(name, patch);
                        showToast(`已保存 ${name}`);
                    } else if (action === 'add-char') {
                        const name = body.querySelector('#mari-new-char')?.value?.trim();
                        if (name) await handlers.updateChar(name, { present: true });
                    } else if (action === 'init-world') {
                        const text = body.querySelector('#mari-world-json')?.value || '';
                        if (!text.trim()) return;
                        await handlers.initWorld(text);
                    } else if (action === 'save-world') {
                        const overview = body.querySelector('#mari-world-overview')?.value || '';
                        await handlers.editWorld('world', { overview });
                    } else if (action === 'save-gm') {
                        const gmPrompt = body.querySelector('#mari-gm-prompt')?.value || '';
                        await handlers.editWorld('gm', { gmPrompt });
                        showToast(gmPrompt.trim() ? '主持人提示词已保存' : '主持人提示词已清空');
                    } else if (action === 'save-sheet') {
                        const name = el.dataset.name;
                        const attrs = {};
                        body.querySelectorAll(`[data-attr="${CSS.escape(name)}"]`).forEach(inp => {
                            attrs[inp.dataset.key] = Number(inp.value) || 10;
                        });
                        await handlers.setSheet(name, { attributes: attrs });
                    } else if (action === 'add-party') {
                        const name = body.querySelector('#mari-new-party')?.value?.trim();
                        if (name) await handlers.setSheet(name, {});
                    } else if (action === 'save-stage') {
                        const bg = body.querySelector('#mari-stage-bg')?.value || '';
                        await handlers.setStage({ background: bg });
                    } else if (action === 'save-plot') {
                        const arc = body.querySelector('#mari-plot-arc')?.value || '';
                        const enabled = !!body.querySelector('#mari-plot-enabled')?.checked;
                        await handlers.setPlot({ enabled, arc });
                    } else if (action === 'roll') {
                        const expr = body.querySelector('#mari-roll-expr')?.value || '1d20';
                        await handlers.roll(expr);
                    } else if (action === 'reset-all-presets') {
                        if (handlers.resetAllPromptPresets) await handlers.resetAllPromptPresets();
                    } else if (action === 'add-widget') {
                        openNewWidgetEditor('stat_block');
                    } else if (action === 'preset-widgets') {
                        if (handlers.openPresetWidgets) await handlers.openPresetWidgets();
                    } else if (action === 'open-hud-presets') {
                        if (handlers.openPromptPresets) await handlers.openPromptPresets(true);
                    } else if (action === 'import-preset-widgets') {
                        // 已移除：预置控件库只手动管理，不再从当前会话导入
                        showToast('预置 HUD 控件库请在预置控件列表里直接新增 / 编辑 / 删除');
                    } else if (action === 'fill-hudmap-default') {
                        const ta = body.querySelector('#mari-hudmap-config');
                        const text = defaultHudHomeMapJson();
                        if (ta) ta.value = text;
                        settings.hudHomeMapConfig = text;
                        await handlers.saveSettings();
                        if (lastState) applyHud(lastState);
                        if (handlers.refreshGameUI) handlers.refreshGameUI();
                        showToast('已填入默认家庭户型，可直接改名字 / 坐标 / 关键词 / 半遮挡方式');
                    } else if (action === 'add-widget-preset') {
                        await addPresetWidget(el.dataset.preset);
                    } else if (action === 'reset') await handlers.reset();
                } catch (err) {
                    showToast(`Marinara: ${err.message}`);
                }
            });
        });
        body.querySelectorAll('[data-setting]').forEach(el => {
            if (el.classList.contains('mari-price-input')) return; // 单价框单独绑定（见下）
            el.addEventListener('change', async () => {
                const key = el.dataset.setting;
                if (key === 'hudHomeMapConfig') {
                    const raw = String(el.value || '').trim();
                    if (raw) {
                        try {
                            const obj = JSON.parse(raw);
                            if (!obj || !Array.isArray(obj.rooms) || !obj.rooms.length) throw new Error('缺少 rooms');
                        } catch (err) {
                            showToast('户型配置 JSON 格式不对（需要包含 rooms 数组）：' + err.message);
                            el.value = settings.hudHomeMapConfig || '';
                            return;
                        }
                    }
                    settings[key] = raw;
                } else {
                    settings[key] = el.type === 'checkbox' ? !!el.checked : (el.type === 'number' ? Number(el.value) : el.value);
                }
                await handlers.saveSettings();
                if (key === 'showStage') applyStage(lastState);
                if (key === 'stageOpacity') applyStage(lastState);
                if (key === 'showHud' || key === 'hudNodeMap' || key === 'hudHomeMap' || key === 'hudHomeMapConfig') {
                    applyHud(lastState);
                    if (handlers.refreshGameUI) handlers.refreshGameUI();
                }
                if (key === 'showPanel') panel.style.display = settings.showPanel ? '' : 'none';
                if (key === 'uiTheme') applyTheme(settings.uiTheme);
                if (key === 'enabled' && handlers.onEnabledChange) handlers.onEnabledChange();
            });
        });
        // 单价输入框（输入 / 缓存命中 / 输出）：聚焦全选、边打边存（防抖 500ms）、回车或失焦立即保存；只接受 ≥0 的数字
        body.querySelectorAll('input.mari-price-input').forEach(inp => {
            const key = inp.dataset.setting;
            let timer = null;
            const commit = async (showErr) => {
                const raw = String(inp.value == null ? '' : inp.value).replace(/[，,。\s]/g, '').replace(/^¥|^￥/, '');
                const n = raw === '' ? 0 : Number(raw);
                if (!Number.isFinite(n) || n < 0) {
                    if (showErr) showToast('单价要填不小于 0 的数字，例如 0.8');
                    inp.value = String(Number(settings[key]) || 0);
                    return;
                }
                settings[key] = n;
                await handlers.saveSettings();
            };
            inp.addEventListener('focus', () => { try { inp.select(); } catch (_) { /* ignore */ } });
            inp.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { commit(false).catch(() => { /* ignore */ }); }, 500); });
            inp.addEventListener('change', () => { clearTimeout(timer); commit(true).catch(() => { /* ignore */ }); });
            inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } });
            inp.addEventListener('click', e => e.stopPropagation());
        });
        body.querySelectorAll('[data-chat-flag]').forEach(el => {
            el.addEventListener('change', async () => {
                const flag = el.dataset.chatFlag;
                await handlers.editWorld('gm', { [flag]: !!el.checked });
                showToast(flag === 'diceEnabled'
                    ? (el.checked ? '已开启完整骰子检定（进阶：属性 / 技能 / 背包）' : '已切回轻量主持（属性面板关闭，轻判骰仍可用）')
                    : flag === 'lightDice'
                        ? (el.checked ? '轻量主持：主持人遇到风险会主动掷骰' : '轻量主持：不掷骰，纯叙事')
                        : flag === 'autoChoices'
                            ? (el.checked ? '每回合结尾会给「下一步」选项' : '不再要求主持人给选项')
                            : flag === 'speakerLines'
                                ? (el.checked ? '已启用原版台词行语法（叙述按段显示 + 切立绘表情）' : '已关闭台词行语法（主持人改回纯叙述）')
                                : '已保存');
            });
        });
        body.querySelectorAll('[data-chat-text]').forEach(el => {
            el.addEventListener('change', async () => {
                const key = el.dataset.chatText;
                try {
                    await handlers.editWorld('gm', { [key]: el.value });
                    showToast(key === 'speakerLineRules'
                        ? (String(el.value || '').trim() ? '台词行格式说明已保存（只作用于当前聊天）' : '已清空覆盖文本，改回内置台词行格式说明')
                        : '已保存');
                } catch (err) { showToast(err.message); }
            });
        });
        // HUD 控件管理：勾选显示 / 取消隐藏；✎ 编辑
        body.querySelectorAll('[data-hud-widget]').forEach(cb => {
            cb.addEventListener('change', () => {
                const chatId = lastState && lastState.chatId;
                if (!chatId) return;
                loadHiddenWidgets(chatId);
                const id = String(cb.dataset.hudWidget);
                if (cb.checked) hiddenWidgets.delete(id);
                else hiddenWidgets.add(id);
                saveHiddenWidgets(chatId);
                if (lastState) applyHud(lastState);
                showToast(cb.checked ? '已显示该 HUD 控件' : '已隐藏该 HUD 控件（数据保留）');
            });
        });
        body.querySelectorAll('[data-hud-edit]').forEach(btn => {
            btn.addEventListener('click', e => {
                e.preventDefault();
                e.stopPropagation();
                openWidgetEditor(btn.dataset.hudEdit);
            });
        });
        body.querySelectorAll('[data-preset-widget-edit]').forEach(btn => {
            btn.addEventListener('click', e => {
                e.preventDefault();
                e.stopPropagation();
                openWidgetEditor(btn.dataset.presetWidgetEdit, 'preset');
            });
        });
        const rs = body.querySelector('#mari-ruleset-select');
        if (rs) rs.addEventListener('change', async () => {
            settings.rulesetId = rs.value;
            await handlers.saveSettings();
            try { await handlers.selectRuleset(rs.value); } catch (err) { showToast(err.message); }
        });
        const presetBox = body.querySelector('#mari-prompt-presets');
        if (presetBox && handlers.loadPromptPresets) handlers.loadPromptPresets(presetBox).catch(err => {
            presetBox.innerHTML = `<div class="mari-hint">读取预设失败：${esc(err.message || String(err))}</div>`;
        });
    }

    // ── 舞台层：背景 + 角色立绘。表情由 [emote] 标签写入，优先用酒馆「表情立绘」扩展里的图片 ──
    const spriteListCache = new Map();
    let stageToken = 0;

    async function fetchSpriteList(folder) {
        if (spriteListCache.has(folder)) return spriteListCache.get(folder);
        let list = [];
        try {
            const r = await fetch(`/api/sprites/get?name=${encodeURIComponent(folder)}`);
            if (r.ok) {
                const j = await r.json();
                if (Array.isArray(j)) list = j;
            }
        } catch (_) { /* ignore */ }
        spriteListCache.set(folder, list);
        return list;
    }

    function pickSpriteFile(list, expr) {
        if (!list.length) return null;
        const key = String(expr || '').toLowerCase().trim();
        if (key) {
            const tries = [key, ...(SPRITE_ALIASES[key] || [])];
            for (const t of tries) {
                const hit = list.find(f => String(f.label || '').toLowerCase().includes(t));
                if (hit) return hit.path || null;
            }
        }
        const neutral = list.find(f => /neutral|default|normal/i.test(String(f.label || '')));
        return (neutral || list[0]).path || null;
    }

    async function resolveStageImages(state, token) {
        if (!state) return;
        const roster = state.roster || {};
        const avatarByName = new Map((roster.members || []).map(m => [String(m.name).toLowerCase(), String(m.avatar || '').replace(/\.png$/i, '')]));
        for (const img of stageSprites.querySelectorAll('img[data-sprite-name]')) {
            if (token !== stageToken) return;
            const name = img.dataset.spriteName || '';
            const expr = img.dataset.expr || '';
            const folder = avatarByName.get(name.toLowerCase()) || name;
            const list = await fetchSpriteList(folder);
            const url = pickSpriteFile(list, expr);
            if (url && token === stageToken) {
                img.src = url;
                img.style.display = '';
                const span = img.parentElement && img.parentElement.querySelector('.mari-sprite-text');
                if (span) span.style.display = 'none';
            }
        }
    }

    function applyStage(state) {
        const on = settings.enabled && settings.showStage && state && (state.stage?.background || state.stage?.sprites?.length);
        stage.style.display = on ? 'block' : 'none';
        stage.classList.toggle('combat', !!(on && state.stage && state.stage.sceneKind === 'combat'));
        if (!on) return;
        stage.style.opacity = String(settings.stageOpacity);
        stageBg.style.backgroundImage = state.stage.background ? `url("${String(state.stage.background).replace(/"/g, '%22')}")` : '';
        stageSprites.innerHTML = (state.stage.sprites || []).map(s => `
            <div class="mari-sprite mari-${s.side === 'right' ? 'right' : 'left'}" style="width:${s.size || 60}%;opacity:${s.opacity || 1}">
                ${s.url
                    ? `<img src="${esc(s.url)}" alt="${esc(s.name)}">`
                    : `<img data-sprite-name="${esc(s.name)}" data-expr="${esc(s.expression || '')}" alt="${esc(s.name)}" style="display:none"><span class="mari-sprite-text">${esc(s.name)}${s.expression ? ` · ${esc(s.expression)}` : ''}</span>`}
            </div>
        `).join('');
        stageToken++;
        resolveStageImages(state, stageToken);
    }

    // ── HUD 层（游戏界面）──
    const mapWidgetMigratedChats = new Set();
    // 旧版「家庭户型图 / 节点地图」是独立开关；现在它们都是 state.hud.widgets 里的正式控件。
    // 进入已有会话时如果还没迁移，自动补上对应控件（旧开关明确关掉的不迁移）。
    function maybeMigrateMapWidgets(state) {
        if (!state || !state.chatId) return;
        if (!state.mode || state.mode === 'conversation') return;
        if (mapWidgetMigratedChats.has(state.chatId)) return;
        mapWidgetMigratedChats.add(state.chatId);
        const toAdd = [];
        if (settings.hudHomeMap !== false && !homemapWidget(state)) {
            const def = blankWidget('homemap');
            def.id = newWidgetId('homemap');
            def.homeMapConfig = settings.hudHomeMapConfig || '';
            toAdd.push(def);
        }
        if (settings.hudNodeMap !== false && !nodemapWidget(state)) {
            const def = blankWidget('nodemap');
            def.id = newWidgetId('nodemap');
            toAdd.push(def);
        }
        if (settings.hudRuleEngine !== false && !rulesWidget(state)) {
            const mapForRule = homemapWidget(state) || toAdd.find(w => w && w.type === 'homemap');
            if (mapForRule || state.mode === 'game') {
                const def = blankWidget('rules');
                def.id = newWidgetId('rules');
                def.mapWidgetId = mapForRule ? String(mapForRule.id || '') : '';
                toAdd.push(def);
            }
        }
        if (!toAdd.length) return;
        state.hud = state.hud || {};
        // 放到最前面，避免超过 12 个时被服务端截断
        state.hud.widgets = toAdd.concat((state.hud.widgets) || []);
        // 已有事件规则控件但还没绑定地图时，顺手绑定当前会话的家庭户型图
        const curMap = toAdd.find(w => w && w.type === 'homemap') || homemapWidget(state);
        for (const w of (state.hud.widgets || [])) {
            if (w && w.type === 'rules' && !String(w.mapWidgetId || (w.config && w.config.mapWidgetId) || '').trim() && curMap) {
                w.mapWidgetId = String(curMap.id || '');
            }
        }
        if (handlers.saveWidgets) {
            handlers.saveWidgets(state.hud.widgets).catch(err => {
                showToast('Marinara: 迁移地图控件失败 ' + (err && err.message ? err.message : err));
            });
        }
    }

    // HUD 控件本身也能按住标题栏拖动（跨回合保留位置，存在浏览器本地；每个会话单独记）
    function wireHudWidgetDrags(chatId) {
        const cid = chatId || 'global';
        for (const container of [hudEls.bl, hudEls.r]) {
            if (!container) continue;
            container.querySelectorAll('.mari-wg[data-wg-id]').forEach(card => {
                const id = card.dataset.wgId;
                const head = card.querySelector('.mari-wg-head');
                if (!head || !id) return;
                const api = makeDraggable(head, card, `mari.wgtpos.${cid}.wg.${id}`);
                api.restore();
            });
        }
    }

    // ── 🎎 简易双人姿势舞台（纯 Canvas 2D，不加载模型；「双人物理模拟」自动显示）──
    function pairstageWidget(state) {
        const list = ((state && state.hud && state.hud.widgets) || []).filter(w => w && w.type === 'pairstage');
        if (list.length) return list[0];
        const worldName = String((state && state.world && state.world.name) || '');
        if (worldName.indexOf('双人物理') >= 0) {
            return {
                id: 'pairstage_auto', type: 'pairstage', label: '双人姿势', icon: '🎎',
                actorA: (state && state.playerName) || DEFAULT_PAIR_CFG.actorA,
                actorB: DEFAULT_PAIR_CFG.actorB, pose: DEFAULT_PAIR_CFG.pose, poseLabel: DEFAULT_PAIR_CFG.poseLabel,
                prompt: '', virtual: true,
            };
        }
        return null;
    }
    function pairOverrideKey(chatId, widgetId) { return `mari.pairstage.override.${chatId || 'global'}.${widgetId || 'auto'}`; }
    function readPairOverride(chatId, widgetId) {
        try { return JSON.parse(localStorage.getItem(pairOverrideKey(chatId, widgetId)) || '{}') || {}; } catch (_) { return {}; }
    }
    function writePairOverride(chatId, widgetId, patch) {
        try {
            const next = Object.assign({}, readPairOverride(chatId, widgetId), patch || {});
            localStorage.setItem(pairOverrideKey(chatId, widgetId), JSON.stringify(next));
            return next;
        } catch (_) { return patch || {}; }
    }
    function renderHudPairStage(state, baseWidget) {
        const host = hudEls.pairstage;
        if (!host) return;
        if (!baseWidget) { host.style.display = 'none'; return; }
        const chatId = state.chatId || 'global';
        const wid = String(baseWidget.id || 'pairstage_auto');
        const eff = Object.assign({}, baseWidget, readPairOverride(chatId, wid));
        const pose = String(eff.pose || DEFAULT_PAIR_CFG.pose);
        const poseLabel = String(eff.poseLabel || pairPoseName(pose) || pose);
        host.style.display = '';
        const sig = `${chatId}|${wid}`;
        if (host.dataset.pairSig !== sig) {
            host.dataset.pairSig = sig;
            host.dataset.pairFullscreen = '0';
            host.innerHTML = `<div class="mari-pair-card">
                <div class="mari-pair-head">
                    <b data-pair-title></b>
                    <span data-pair-sub></span>
                    <button class="mari-hm-fullbtn" data-pair-full="1" title="放大 / 还原双人姿势舞台">⛶</button>
                </div>
                <div class="mari-pair-stage"><canvas class="mari-pair-canvas" data-pair-canvas></canvas></div>
                <div class="mari-pair-foot">
                    <select class="mari-pair-pose" data-pair-pose title="切换双人姿势 / 动作">${pairPoseOptionsHtml(pose, poseLabel)}</select>
                    <em class="mari-pair-note">简易 2D</em>
                </div>
            </div>`;
            const handle = host.querySelector('.mari-pair-head');
            if (handle) {
                try { makeDraggable(handle, host, `mari.wgtpos.${chatId}.pairstage`, { fixWidth: true }).restore(); } catch (_) { /* ignore */ }
            }
            const full = host.querySelector('[data-pair-full]');
            if (full) {
                full.addEventListener('click', () => {
                    host.dataset.pairFullscreen = host.dataset.pairFullscreen === '1' ? '0' : '1';
                    full.textContent = host.dataset.pairFullscreen === '1' ? '⤢' : '⛶';
                });
            }
            const sel = host.querySelector('[data-pair-pose]');
            if (sel) {
                sel.addEventListener('change', () => {
                    const nextPose = String(sel.value || DEFAULT_PAIR_CFG.pose);
                    const nextLabel = pairPoseName(nextPose) || nextPose;
                    writePairOverride(chatId, wid, { pose: nextPose, poseLabel: nextLabel });
                    const sub = host.querySelector('[data-pair-sub]');
                    if (sub) sub.textContent = `${eff.actorA || 'A'} × ${eff.actorB || 'B'} · ${nextLabel}`;
                    const cv = host.querySelector('[data-pair-canvas]');
                    if (cv) { try { mountPairStage(cv, { pose: nextPose }); } catch (_) { /* ignore */ } }
                });
            }
        }
        const title = host.querySelector('[data-pair-title]');
        if (title) title.textContent = `${eff.icon || '🎎'} ${eff.label || '双人姿势'} · ${(state.world && state.world.name) || ''}`.replace(/\s+·\s*$/, '');
        const sub = host.querySelector('[data-pair-sub]');
        if (sub) sub.textContent = `${eff.actorA || 'A'} × ${eff.actorB || 'B'} · ${poseLabel}`;
        const sel = host.querySelector('[data-pair-pose]');
        if (sel && sel.value !== pose) sel.value = pose;
        const cv = host.querySelector('[data-pair-canvas]');
        if (cv) { try { mountPairStage(cv, { pose }); } catch (_) { /* ignore */ } }
        // 全屏游戏界面打开时，控件归属全屏地图区（与家庭户型图并列显示）
        if (document.body.classList.contains('mari-game-open')) {
            const gameHost = document.querySelector('#mari-game [data-el="pairstage"]');
            if (gameHost) {
                gameHost.style.display = '';
                if (host.parentElement !== gameHost) gameHost.appendChild(host);
            }
        }
    }

    const scheduleRepairTried = new Set();
    // 修复旧版「新增控件 → 切换类型为作息调度台」时把上一类型默认图标 / 提示词 / 触发字段带过来的问题
    function maybeRepairScheduleWidgets(state) {
        if (!state || !state.hud || !Array.isArray(state.hud.widgets)) return;
        const key = String(state.chatId || 'global');
        if (scheduleRepairTried.has(key)) return;
        let changed = false;
        for (const w of state.hud.widgets) {
            if (!w || w.type !== 'schedule') continue;
            const pt = String(w.prompt || '').trim();
            if (!pt || pt === widgetTypePrompt('stat_block')) {
                w.prompt = SCHEDULE_DEFAULT_PROMPT;
                if (!w.icon || w.icon === '📊') w.icon = '🕒';
                changed = true;
            }
            for (const arrKey of ['sendTriggers', 'thresholds']) {
                if (!Array.isArray(w[arrKey])) continue;
                for (const t of w[arrKey]) {
                    if (t && String(t.id || '') === 'sched_noise_peak' && !String(t.field || '').trim()) { t.field = 'noise'; changed = true; }
                }
            }
            if (!w.config || typeof w.config !== 'object') w.config = {};
            if (w.scheduleConfig && w.config.scheduleConfig !== w.scheduleConfig) { w.config.scheduleConfig = w.scheduleConfig; changed = true; }
        }
        if (!changed) return;
        scheduleRepairTried.add(key);
        try {
            Promise.resolve(handlers.saveWidgets ? handlers.saveWidgets(state.hud.widgets) : null).catch(() => { scheduleRepairTried.delete(key); });
        } catch (_) { scheduleRepairTried.delete(key); }
    }

    function applyHud(state) {
        const show = settings.enabled && settings.showHud !== false && state && state.mode && state.mode !== 'conversation';
        hudRoot.style.display = show ? 'block' : 'none';
        if (!show) return;
        loadHiddenWidgets(state.chatId);
        const cid = state.chatId || 'global';
        const a = state.active || {};
        const t = a.gameTime || {};
        const hour = Number(t.hour) || 0;
        const hh = String(hour).padStart(2, '0');
        const mm = String(Number(t.minute) || 0).padStart(2, '0');
        const period = hour < 6 ? '凌晨' : hour < 12 ? '上午' : hour < 14 ? '中午' : hour < 18 ? '下午' : hour < 21 ? '傍晚' : '深夜';
        hudEls.pills.innerHTML = `
            <span class="mari-hud-pill">🌙 第 ${esc(t.day || 1)} 天</span>
            <span class="mari-hud-pill">🕐 ${hh}:${mm} ${period}</span>
            <span class="mari-hud-pill">📍 ${esc(a.location || a.whereYouAre || '未知地点')}</span>
            ${a.weather ? `<span class="mari-hud-pill">${esc(zhWeather(a.weather))}</span>` : ''}
        `;
        if (a.state === 'combat' && a.combat) {
            const enemies = (a.combat.enemies || []).slice(0, 3).join('、');
            hudEls.pills.innerHTML += `<span class="mari-hud-pill mari-hud-combat">⚔ 战斗中 · 第 ${esc(a.combat.round || 1)} 回合${enemies ? ` · ${esc(enemies)}` : ''}</span>`;
        }
        // 主持模式 + 开了全屏游戏界面时，地图类控件只归属全屏游戏界面，退出后普通页面不残留；
        // 扮演模式没有全屏游戏界面，地图由普通 HUD 直接显示。
        const mapsInGameOnly = settings.gameScreen !== false && (state.mode === 'game' || state.mode === 'roleplay');
        // 节点地图控件（type=nodemap）
        const nodeW = nodemapWidget(state);
        const showMap = !mapsInGameOnly && (nodeW ? !hiddenWidgets.has(String(nodeW.id)) : settings.hudNodeMap !== false);
        hudEls.map.style.display = showMap ? '' : 'none';
        hudEls.map.innerHTML = showMap ? renderMap(a.map) : '';
        if (showMap) {
            const mapHandle = hudEls.map.querySelector('.mari-map-name');
            if (mapHandle) {
                const api = makeDraggable(mapHandle, hudEls.map, `mari.wgtpos.${cid}.nodemap`, { fixWidth: true, restoreWidth: true });
                api.restore();
            }
        }
        // 家庭户型图控件（type=homemap）
        if (hudEls.homemap) {
            const homeW = homemapWidget(state);
            const showHome = !mapsInGameOnly && (homeW ? !hiddenWidgets.has(String(homeW.id)) : settings.hudHomeMap !== false);
            hudEls.homemap.style.display = showHome ? '' : 'none';
            hudEls.homemap.innerHTML = showHome ? renderHudHomeMap(state, settings, homeW) : '';
            if (showHome) {
                applyHudHomeMapSize(hudEls.homemap);
                const hmHandle = hudEls.homemap.querySelector('.mari-hm-head');
                if (hmHandle) {
                    const api = makeDraggable(hmHandle, hudEls.homemap, `mari.wgtpos.${cid}.homemap`, { fixWidth: true, restoreWidth: true });
                    api.restore();
                }
            }
        }
        // 简易双人姿势舞台（type=pairstage；「双人物理模拟」即使还没有写入控件也自动显示；全屏游戏界面打开时归全屏地图区）
        if (hudEls.pairstage) {
            const pairBase = pairstageWidget(state);
            const showPair = !!(pairBase && !hiddenWidgets.has(String(pairBase.id)));
            if (showPair) renderHudPairStage(state, pairBase);
            else { hudEls.pairstage.style.display = 'none'; }
        }
        const allWidgets = (state.hud && state.hud.widgets) || [];
        loadCollapsed(state.chatId);
        const widgets = allWidgets.filter(w => w && w.type !== 'homemap' && w.type !== 'nodemap' && w.type !== 'pairstage' && !hiddenWidgets.has(String(w.id)));
        const left = widgets.filter(w => w.position !== 'hud_right');
        const right = widgets.filter(w => w.position === 'hud_right');
        hudEls.bl.innerHTML = left.map(w => renderWidget(w, state)).join('') + renderClocks(state);
        hudEls.r.innerHTML = right.map(w => renderWidget(w, state)).join('') + renderCharCards(state) + renderQuestCard(state);
        hudEls.bl.style.display = hudEls.bl.innerHTML ? '' : 'none';
        hudEls.r.style.display = hudEls.r.innerHTML ? '' : 'none';
        wireHudWidgetDrags(state.chatId);
        syncTimers(widgets);
    }

    function render(state, events = []) {
        lastState = state;
        lastEvents = events;
        const mode = state ? state.mode : 'conversation';
        modeBtn.textContent = mode === 'game' ? 'Marinara: 主持' : mode === 'roleplay' ? 'Marinara: 扮演' : 'Marinara: 关';
        modeBtn.classList.toggle('gm', mode === 'game');
        modeBtn.classList.toggle('rp', mode === 'roleplay');
        // 总开关关闭：插件所有界面全部隐藏，HUD 倒计时停掉（存档 / 聊天记录保留）
        if (!settings.enabled) {
            menu.hidden = true;
            bar.style.display = 'none';
            panel.style.display = 'none';
            stage.style.display = 'none';
            hudRoot.style.display = 'none';
            if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
            return;
        }
        bar.style.display = '';
        panel.style.display = settings.showPanel ? '' : 'none';
        if (state) {
            subtitle.textContent = `${state.world?.name || '未命名'}${state.roster?.isGroup ? ` · 群聊（${(state.roster.members || []).length} 人）` : ''} · 第 ${state.active?.sessionNumber || 1} 场 · 第 ${state.active?.turnNumber || 0} 回合`;
        } else subtitle.textContent = '';
        applyStage(state);
        maybeMigrateMapWidgets(state);
        maybeRepairScheduleWidgets(state);
        applyHud(state);
        renderTabs();
    }

    // 一键总开关：关掉时把界面全部收起（菜单、面板、HUD、舞台、HUD 控件编辑器、倒计时），打开时按当前状态恢复
    function setEnabled(on) {
        const s = !!on;
        if (!s) {
            menu.hidden = true;
            bar.style.display = 'none';
            panel.style.display = 'none';
            stage.style.display = 'none';
            hudRoot.style.display = 'none';
            try { closeWidgetEditor(); } catch (_) { /* ignore */ }
            try { closeWidgetList(); } catch (_) { /* ignore */ }
            if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
        } else {
            bar.style.display = '';
            if (lastState) render(lastState, lastEvents);
            else panel.style.display = settings.showPanel ? '' : 'none';
        }
    }

    function setRulesets(list) {
        handlers.rulesets = list;
        if (activeTab === 'settings') renderTabs();
    }

    function showToast(msg) {
        let t = document.getElementById('mari-toast');
        if (!t) {
            t = document.createElement('div');
            t.id = 'mari-toast';
            document.body.appendChild(t);
        }
        t.textContent = msg;
        t.classList.add('show');
        clearTimeout(t._timer);
        t._timer = setTimeout(() => t.classList.remove('show'), 3500);
    }

    function openTab(tab) {
        activeTab = ['hud', 'world', 'party', 'stage', 'director', 'archive', 'log', 'settings'].includes(tab) ? tab : activeTab;
        togglePanel(true);
        renderTabs();
    }
    return { render, setEnabled, setRulesets, togglePanel, showToast, openWidgetEditor, openNewWidgetEditor, openWidgetList, openTab, refreshLlmLog: () => { try { if (activeTab === 'log' && !collapsed) loadLlmLogs(); } catch (_) { /* ignore */ } }, get activeTab() { return activeTab; } };
}


