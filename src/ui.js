import { esc } from './core/dom.js';
import { icon } from './ui/icons.js';
import { widgetCollapsed } from './ui/widgets-view.js';
import { renderHud } from './ui/hud-view.js';
import { renderSettings, renderWidgetControls } from './ui/settings-view.js';
import { createWidgetEditor } from './ui/widget-editor.js';
import { createStageLayer } from './ui/stage.js';
import { createHudLayer } from './ui/hud-layer.js';
import { createChrome } from './ui/chrome.js';
import { createPanelBody } from './ui/panel-body.js';
export { renderWidgetBody, renderWidget, renderMap, renderCharCards, renderQuestCard, renderClocks } from './ui/widgets-view.js';
import { renderWorldPanel, renderPartyPanel, renderStagePanel, renderDirectorPanel, renderArchivePanel, renderLogPanel, renderLlmLogEntries } from './panels.js';
import { defaultPresetWidgets } from './widget-presets.js';
import { openSchedulePanel } from './schedule.js';
import { registerBuiltinWidgetTypes } from './widgets/builtin.js';
import { registerWidgetType, getWidgetType, listWidgetTypes, widgetTypeOptions } from './widgets/registry.js';
import { invCategory } from './widgets/render-body.js';
import { trackDeltas } from './widgets/delta.js';
import { registerFeature, getFeature, listFeatures, destroyFeatures } from './core/features.js';
import { DEFAULT_PLUGIN_INTEGRATION_PROMPT } from './core/plugin-prompt.js';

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
        // 功能插件注册表（非 HUD 控件的独立功能模块，如秘语 Hub）：第三方扩展在言渊台加载后可注册
        window.YanyuantaiFeatures = {
            register: registerFeature,
            get: getFeature,
            list: () => listFeatures(),
            destroy: () => destroyFeatures(),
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
    presetWidgetsFeatureWidgetsSeeded: false,
    showStage: false,
    stageOpacity: 0.55,
    autoAssets: true,
    showNextBar: true,
    gameAutoNarrate: true,
    // 0 = 完全跟随酒馆「回复长度」（max_tokens），程序不擅自改大或改小；填正数才按填的值限制
    gameReplyTokens: 0,
    contextBudgetLimit: 0, // 上下文体检卡的手动上限；0 = 自动读取酒馆 openai_max_context
    roleplayReplyTokens: 0,
    // 扮演模式是否开启全屏游戏界面（默认关闭，保持角色卡聊天原生体验）
    roleplayGameScreen: false,
    // 扮演模式发言锁定：程序指定唯一回应角色 + 玩家「睡着/离场」事实优先
    roleplaySpeakerLock: true,
    // 对话模式默认不跑标签解析（纯角色聊天）
    conversationParseTags: false,
    // 创建对应模式时默认勾选的预置控件包（设置页可改并落盘）
    gameDefaultPresetIds: ['preset_bond', 'preset_homemap'],
    roleplayDefaultPresetIds: ['preset_bond', 'preset_homemap'],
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
    // 所有功能插件共用的可配置“插件融入提示词”：自动加在每个插件规则块前面（设置 → 插件管理里可改）
    pluginIntegrationPrompt: DEFAULT_PLUGIN_INTEGRATION_PROMPT,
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
    // 外壳共享状态：当前标签页 + 面板是否折叠（chrome 模块与本闭包通过同一个对象读写）
    const uiState = { activeTab: 'hud', collapsed: true };
    let lastState = null;
    let lastEvents = [];
    // HUD 控件运行时（倒计时本地运行时已拆到 src/ui/hud-layer.js；折叠记忆 / ✎ 手动编辑仍在本闭包）

    const bar = document.createElement('div');
    bar.id = 'mari-toolbar';
    bar.innerHTML = `
        <div class="mari-mode-menu" id="mari-mode-menu" hidden>
            <button data-action="new">${icon('plus')} 新建 Marinara 会话…</button>
            <div class="mari-menu-sep"></div>
            <button data-action="presets-widgets">${icon('puzzle')} 预置 HUD 控件…</button>
            <button data-action="settings">${icon('settings')} 插件设置</button>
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
        <div class="mari-tabs" id="mari-tabs" role="tablist" aria-label="Marinara 面板">
            <div class="mari-tab-group" data-group="status" role="presentation">
                <button data-tab="hud" class="active" role="tab" aria-selected="true">状态</button>
                <button data-tab="party" role="tab" aria-selected="false">角色</button>
                <button data-tab="world" role="tab" aria-selected="false">世界</button>
            </div>
            <div class="mari-tab-group" data-group="story" role="presentation">
                <button data-tab="director" role="tab" aria-selected="false">导演</button>
                <button data-tab="stage" role="tab" aria-selected="false">舞台</button>
                <button data-tab="widgets" role="tab" aria-selected="false">控件</button>
            </div>
            <div class="mari-tab-group" data-group="system" role="presentation">
                <button data-tab="archive" role="tab" aria-selected="false">存档</button>
                <button data-tab="log" role="tab" aria-selected="false">日志</button>
                <button data-tab="settings" role="tab" aria-selected="false">设置</button>
            </div>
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

    // 工具栏拖动 / 模式菜单 / 面板折叠与拖动 / openTab 已拆到 src/ui/chrome.js（P3）
    const chrome = createChrome({
        settings, handlers, bar, panel, menu, modeBtn, hudRoot, uiState,
        loadLlmLogs: (...a) => loadLlmLogs(...a),
        renderTabs: (...a) => renderTabs(...a),
        render: (...a) => render(...a),
        getLastState: () => lastState,
        getLastEvents: () => lastEvents,
        showToast: (...a) => showToast(...a),
    });
    const { togglePanel, openTab, syncSheet } = chrome;


    // 「日志」页：异步读取大模型请求日志（发给模型的内容 / 模型返回 / tokens / 花费）
    // 上下文占用体检：直接读最近一次真实发给模型的 messages，按角色与注入块拆账，与酒馆上下文上限对比。
    async function buildContextBudgetHtml(entries) {
        const list = (Array.isArray(entries) ? entries : []).filter(e => e && e.request && Array.isArray(e.request.messages) && e.request.messages.length);
        if (!list.length) return `<div style="margin-bottom:10px;padding:10px 12px;border-radius:10px;background:rgba(148,163,184,.08);border:1px solid rgba(148,163,184,.2);font-size:12px;color:#cbd5e1">📊 <b>上下文占用体检</b>：还没有带完整请求记录的大模型调用（跑一轮生成后这里会显示各块 token 占比）。</div>`;
        const last = list[0];
        const msgs = last.request.messages;
        const buckets = {
            inject: { label: '插件注入提示块（规则/状态/锁定块）', chars: 0 },
            system: { label: '系统设定与角色卡（含世界书系统条）', chars: 0 },
            assistant: { label: '历史回复（角色 / 主持人）', chars: 0 },
            user: { label: '历史玩家输入与尾部指令', chars: 0 },
        };
        const flat = [];
        let totalChars = 0;
        for (const m of msgs) {
            const txt = typeof m.content === 'string' ? m.content : JSON.stringify(m.content || '');
            const len = txt.length;
            totalChars += len;
            let bk = 'user';
            if (m._mari) bk = 'inject';
            else if (m.role === 'system') bk = 'system';
            else if (m.role === 'assistant') bk = 'assistant';
            buckets[bk].chars += len;
            flat.push({ role: m.role || '?', isInject: !!m._mari, chars: len, preview: txt.replace(/\s+/g, ' ').slice(0, 40) });
        }
        let limit = Number(settings.contextBudgetLimit) || 0;
        try {
            const oai = await import('/scripts/openai.js');
            const s = oai && (oai.oai_settings || oai.settings);
            const v = s && Number(s.openai_max_context || s.max_context);
            if (v > 0) limit = v;
        } catch (_) {}
        if (!(limit > 0)) limit = 20000;
        const realTotal = Number(last.promptTokens) > 0 ? Number(last.promptTokens) : Math.round(totalChars / 1.8);
        const estScale = totalChars > 0 ? realTotal / totalChars : 1 / 1.8;
        const pct = Math.round(realTotal / limit * 100);
        const color = pct >= 95 ? '#ef4444' : (pct >= 80 ? '#f59e0b' : '#22c55e');
        const order = ['inject', 'system', 'assistant', 'user'];
        const barSegs = order.map((k, i) => {
            const w = totalChars > 0 ? (buckets[k].chars / totalChars * 100) : 0;
            const c = ['#38bdf8', '#a78bfa', '#34d399', '#fbbf24'][i];
            return w > 0 ? `<span style="display:inline-block;height:100%;width:${w.toFixed(2)}%;background:${c}"></span>` : '';
        }).join('');
        const rows = order.map((k, i) => {
            const tk = Math.round(buckets[k].chars * estScale);
            const c = ['#38bdf8', '#a78bfa', '#34d399', '#fbbf24'][i];
            return `<div style="display:flex;justify-content:space-between;gap:8px;padding:2px 0;font-size:12px"><span><span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${c};margin-right:6px"></span>${buckets[k].label}</span><span>~${tk.toLocaleString()} tok（${(buckets[k].chars).toLocaleString()} 字）</span></div>`;
        }).join('');
        flat.sort((a, b) => b.chars - a.chars);
        const top = flat.slice(0, 5).map(m => `<div style="font-size:11px;color:#94a3b8;padding:2px 0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">[${esc(m.role)}${m.isInject ? '·注入' : ''}] ${(m.chars).toLocaleString()} 字（~${Math.round(m.chars * estScale)} tok）｜${esc(m.preview)}…</div>`).join('');
        return `<div style="margin-bottom:12px;padding:11px 12px;border-radius:10px;background:rgba(15,23,42,.72);border:1px solid rgba(56,189,248,.28)">`
            + `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px"><b style="font-size:13px">📊 上下文占用体检（最近一次真实请求）</b><span style="font-size:11px;color:#94a3b8">${esc(last.kind || last.name || '')} · ${esc(String(last.ts || '').slice(11, 19))}</span></div>`
            + `<div style="height:10px;border-radius:6px;background:rgba(148,163,184,.16);overflow:hidden;margin-bottom:6px">${barSegs}</div>`
            + `<div style="font-size:12px;color:${color};margin-bottom:6px">输入约 <b>${realTotal.toLocaleString()}</b> tok / 酒馆上下文上限 <b>${limit.toLocaleString()}</b>（${pct}%）${pct >= 95 ? ' · ⚠ 已接近或超出上限，酒馆会自动截断历史或报错' : pct >= 80 ? ' · 偏紧，留意世界书与历史膨胀' : ' · 余量充足'}</div>`
            + rows
            + `<div style="margin-top:6px;font-size:11px;color:#94a3b8">最大占用 Top 5 消息块（方便看出是哪块吃上下文）：</div>` + top
            + `<div style="margin-top:8px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px;color:#cbd5e1">上限读数不对时手动指定：<input type="number" min="1000" step="1000" data-ctx-limit-input value="${limit}" style="width:110px;background:#0f172a;color:#e2e8f0;border:1px solid #475569;border-radius:6px;padding:3px 6px"> tok（只用于此体检显示，不改酒馆设置）<button type="button" data-ctx-budget-refresh style="padding:3px 9px;border-radius:6px;border:1px solid #38bdf8;background:transparent;color:#7dd3fc;cursor:pointer">重新体检</button></div>`
            + `</div>`;
    }

    async function loadLlmLogs() {
        const box = body.querySelector('#mari-llm-log');
        if (!box) return;
        try {
            const res = handlers.llmLogs ? await handlers.llmLogs() : { entries: [] };
            const cur = body.querySelector('#mari-llm-log');
            if (!cur) return;
            const entries = (res && res.entries) || [];
            const budgetHtml = await buildContextBudgetHtml(entries);
            const cur2 = body.querySelector('#mari-llm-log');
            if (!cur2) return;
            cur2.innerHTML = budgetHtml + renderLlmLogEntries(entries, { priceIn: settings.llmPriceIn, priceCache: settings.llmPriceCache, priceOut: settings.llmPriceOut });
            const inp = cur2.querySelector('[data-ctx-limit-input]');
            if (inp) inp.addEventListener('change', async () => {
                settings.contextBudgetLimit = Math.max(1000, Number(inp.value) || 0);
                if (handlers.saveSettings) await handlers.saveSettings();
                loadLlmLogs();
            });
            const rb = cur2.querySelector('[data-ctx-budget-refresh]');
            if (rb) rb.addEventListener('click', () => loadLlmLogs());
        } catch (err) {
            const cur = body.querySelector('#mari-llm-log');
            if (cur) cur.innerHTML = `<div class="mari-empty">读取大模型日志失败：${esc(err && err.message ? err.message : err)}</div>`;
        }
    }

    function renderTabs() {
        panel.querySelectorAll('#mari-tabs button[data-tab]').forEach(b => {
            const on = b.dataset.tab === uiState.activeTab;
            b.classList.toggle('active', on);
            b.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        // 设置页不依赖当前会话：刚进酒馆还没选角色 / 没进入任何 Marinara 会话时也能打开，管理预置 HUD 控件和全局设置。
        if (!lastState && (uiState.activeTab === 'settings' || uiState.activeTab === 'widgets')) {
            body.innerHTML = uiState.activeTab === 'widgets'
                ? renderWidgetControls(settings, null)
                : renderSettings(settings, handlers.rulesets || [], null);
            bindBody();
            return;
        }
        if (!lastState) {
            body.innerHTML = `<div class="mari-empty">还没有 Marinara 状态。<div style="margin:8px 0"><button data-mari-action="new-session">${icon('plus')} 新建 Marinara 会话…</button></div>或者打开一个已有聊天，再用左下角 Marinara 菜单切模式（扮演 / 主持）。<div class="mari-hint" style="margin-top:8px">全局设置和「控件」标签页不依赖当前会话：左下角 Marinara 菜单里点「${icon('settings')} 插件设置」或「${icon('puzzle')} 预置 HUD 控件…」就能直接打开（展开面板后点「设置」或「控件」标签也可以）。</div></div>`;
            bindBody();
            return;
        }
        if (uiState.activeTab === 'hud') body.innerHTML = renderHud(lastState, lastEvents);
        else if (uiState.activeTab === 'widgets') body.innerHTML = renderWidgetControls(settings, lastState);
        else if (uiState.activeTab === 'world') body.innerHTML = renderWorldPanel(lastState);
        else if (uiState.activeTab === 'party') body.innerHTML = renderPartyPanel(lastState);
        else if (uiState.activeTab === 'stage') body.innerHTML = renderStagePanel(lastState);
        else if (uiState.activeTab === 'director') body.innerHTML = renderDirectorPanel(lastState);
        else if (uiState.activeTab === 'archive') body.innerHTML = renderArchivePanel(lastState);
        else if (uiState.activeTab === 'log') { body.innerHTML = renderLogPanel(lastState); loadLlmLogs(); }
        else if (uiState.activeTab === 'settings') body.innerHTML = renderSettings(settings, handlers.rulesets || [], lastState);
        bindBody();
    }

    // 面板内容区事件绑定已拆到 src/ui/panel-body.js（P3）
    const panelBody = createPanelBody({
        body, panel, settings, handlers, hiddenWidgets, loadHiddenWidgets, saveHiddenWidgets,
        openWidgetEditor, openNewWidgetEditor, addPresetWidget, loadLlmLogs,
        applyHud: (...a) => applyHud(...a),
        applyStage: (...a) => applyStage(...a),
        showToast: (...a) => showToast(...a),
        getLastState: () => lastState,
    });
    const { bindBody } = panelBody;

    // 舞台层已拆到 src/ui/stage.js（P3）
    const stageLayer = createStageLayer({ stage, stageBg, stageSprites, settings });
    const { applyStage } = stageLayer;

    // HUD 层（倒计时 / 控件迁移 / 拖拽 / 双人姿势 / 作息修复 / applyHud）已拆到 src/ui/hud-layer.js（P3）
    const hudLayer = createHudLayer({
        settings, handlers, hudRoot, hudEls, hiddenWidgets, blankWidget, newWidgetId, loadCollapsed, loadHiddenWidgets,
        showToast: (...a) => showToast(...a),
        getLastState: () => lastState,
    });
    const { applyHud, stopTimers, migrateHudState } = hudLayer;



    function render(state, events = []) {
        // 数值变化反馈：渲染前对比上次快照 → 本回合有变化的控件 / 角色会短暂冒 +N / -N 气泡
        if (state) { try { trackDeltas(state); } catch (_) { /* ignore */ } }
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
            stopTimers();
            return;
        }
        bar.style.display = '';
        panel.style.display = settings.showPanel ? '' : 'none';
        if (state) {
            // 标题回退：世界观名 → 群聊名 → 首位角色名（单角色扮演/对话模式没有世界名时不再显示「未命名」）
            const roster = state.roster || {};
            const title = state.world?.name || roster.groupName || roster.members?.[0]?.name || '未命名';
            subtitle.textContent = `${title}${roster.isGroup ? ` · 群聊（${(roster.members || []).length} 人）` : ''} · 第 ${state.active?.sessionNumber || 1} 场 · 第 ${state.active?.turnNumber || 0} 回合`;
        } else subtitle.textContent = '';
        applyStage(state);
        migrateHudState(state);
        applyHud(state);
        renderTabs();
        syncSheet();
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
            stopTimers();
            syncSheet();
        } else {
            bar.style.display = '';
            if (lastState) render(lastState, lastEvents);
            else panel.style.display = settings.showPanel ? '' : 'none';
            syncSheet();
        }
    }

    function setRulesets(list) {
        handlers.rulesets = list;
        if (uiState.activeTab === 'settings') renderTabs();
    }

    // Toast 统一为右上角堆叠（P4 4.5）：同屏最多 4 条，逐条淡出，点击可提前关闭
    function showToast(msg, opts = {}) {
        let box = document.getElementById('mari-toast');
        if (!box) {
            box = document.createElement('div');
            box.id = 'mari-toast';
            box.setAttribute('role', 'status');
            box.setAttribute('aria-live', 'polite');
            document.body.appendChild(box);
        }
        const item = document.createElement('div');
        item.className = 'mari-toast-item' + (opts && opts.kind ? ' ' + opts.kind : '');
        item.textContent = String(msg == null ? '' : msg);
        box.appendChild(item);
        while (box.children.length > 4) box.removeChild(box.firstElementChild);
        const life = Number(opts && opts.duration) > 0 ? Number(opts.duration) : 3500;
        let dead = false;
        const kill = () => {
            if (dead) return;
            dead = true;
            item.classList.add('out');
            setTimeout(() => { if (item.parentNode) item.parentNode.removeChild(item); }, 240);
        };
        const timer = setTimeout(kill, life);
        item.addEventListener('click', () => { clearTimeout(timer); kill(); });
        return item;
    }

    return { render, refreshHud: () => { if (lastState) applyHud(lastState); }, setEnabled, setRulesets, togglePanel, showToast, openWidgetEditor, openNewWidgetEditor, openWidgetList, openTab, refreshLlmLog: () => { try { if (uiState.activeTab === 'log' && !uiState.collapsed) loadLlmLogs(); } catch (_) { /* ignore */ } }, get activeTab() { return uiState.activeTab; } };
}
