import { esc } from './core/dom.js';
import { renderWorldPanel, renderPartyPanel, renderStagePanel, renderDirectorPanel, renderArchivePanel, renderLogPanel, renderLlmLogEntries } from './panels.js';
import { zhState, zhDifficulty, zhWeather, zhPool, zhCondition, zhRulesetName } from './zh.js';
import { renderHudHomeMap, defaultHudHomeMapJson, DEFAULT_HUD_HOME_MAP_PROMPT, DEFAULT_NODEMAP_PROMPT, homemapWidget, nodemapWidget, applyHudHomeMapSize } from './hudmap.js';
import { defaultRuleConfigJson, hostRuleExampleJson, isThresholdWidgetType, rulesWidget, ruleWidgetStatus, replyRuleExampleJson, widgetTriggerStatus } from './rules.js';
import { makeDraggable } from './draggable.js';
import { PAIR_POSES, pairPoseName, mountPairStage, DEFAULT_PAIR_CFG } from './pairstage.js';
import { defaultPresetWidgets } from './widget-presets.js';
import { themeOptionsHtml, applyTheme } from './ui/theme.js';
import { scheduleBodyHtml, openSchedulePanel, closeSchedulePanel, SCHEDULE_DEFAULT_PROMPT, SCHEDULE_GEN_DEFAULT_PROMPT, SCHEDULE_DEFAULT_CONFIG, scheduleDefaultConfigJson, resolveScheduleCharactersForState, scheduleSnapshot, scheduleDefaultTrigger } from './schedule.js';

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

const clamp100 = n => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));

function fmtTimer(sec) {
    const s = Math.max(0, Math.round(Number(sec) || 0));
    const m = Math.floor(s / 60);
    return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

const widgetCollapsed = new Set();
const invCategory = new Map();

function widgetDanger(w, value) {
    return w.dangerBelow != null && Number(value) < Number(w.dangerBelow);
}

function renderMeterBar(w, accent, value) {
    const max = Number(w.max) || 100;
    const v = Math.max(0, Math.min(max, Number(value) || 0));
    const pct = max > 0 ? Math.round(v / max * 100) : 0;
    return `<div class="mari-wg-bar ${widgetDanger(w, v) ? 'danger' : ''}"><i style="width:${pct}%;background:${accent}"></i></div>`;
}

export function renderWidgetBody(w, accent, icon, state) {
    if (w.type === 'schedule') return scheduleBodyHtml(w, state);
    if (w.type === 'rules') {
        const st = ruleWidgetStatus(state, w);
        if (!st.rules.length) return '<div class="mari-wg-rule-empty">未配置启用的规则（点 ✎ 编辑事件规则 JSON）</div>';
        const rows = st.rules.slice(0, 4).map(r => `
            <div class="mari-wg-rule ${r.active ? 'triggered' : ''} ${(r.mapMissing || r.boundMissing || r.gameIgnored) ? 'missing' : ''}">
                <div class="mari-wg-rule-top">
                    <span class="mari-wg-rule-state">${r.gameIgnored ? '主持不适用' : (r.mapMissing ? '缺地图' : (r.boundMissing ? '缺角色' : (r.active ? '● 已触发' : (r.sourceMissing ? '未绑定控件' : '待命'))))}</span>
                    <b>${esc(r.valueText)}</b>
                </div>
                <div class="mari-wg-bar ${r.active ? 'danger' : ''}"><i style="width:${r.pct}%;background:${r.active ? '#ef4444' : accent}"></i></div>
                <div class="mari-wg-rule-name">${esc(r.name)}</div>
                ${r.detail ? `<div class="mari-wg-rule-detail">${esc(r.detail)}</div>` : ''}
            </div>`).join('');
        return `<div class="mari-wg-rules">${rows}</div>`;
    }
    if (w.type === 'gauge') {
        const max = Number(w.max) || 100;
        const val = Math.max(0, Math.min(max, Number(w.value) || 0));
        const pct = max > 0 ? val / max : 0;
        const C = 169.6;
        const danger = widgetDanger(w, val);
        return `<div class="mari-wg-ring ${danger ? 'danger' : ''}">
            <svg viewBox="0 0 68 68" width="68" height="68">
                <circle cx="34" cy="34" r="27" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="6"/>
                <circle cx="34" cy="34" r="27" fill="none" stroke="${danger ? '#ef4444' : accent}" stroke-width="6" stroke-linecap="round"
                    stroke-dasharray="${(pct * C).toFixed(1)} ${C}" transform="rotate(-90 34 34)"/>
                <text x="34" y="39" text-anchor="middle" font-size="16" font-weight="700" fill="${danger ? '#ff8080' : '#fff'}">${esc(val)}</text>
            </svg>
        </div>`;
    }
    if (w.type === 'progress_bar') {
        return renderMeterBar(w, accent, w.value);
    }
    if (w.type === 'relationship_meter') {
        const max = Number(w.max) || 100;
        const val = Math.max(0, Math.min(max, Number(w.value) || 0));
        const ms = (Array.isArray(w.milestones) ? w.milestones : []).filter(m => m && Number.isFinite(Number(m.at)))
            .slice().sort((a, b) => Number(a.at) - Number(b.at));
        const cur = ms.slice().reverse().find(m => val >= Number(m.at));
        const ticks = ms.map(m => `<span class="mari-wg-tick" style="left:${Math.max(0, Math.min(100, (Number(m.at) / Math.max(1, max)) * 100))}%" title="${esc(m.label)}（${esc(m.at)}）"></span>`).join('');
        return `<div class="mari-wg-rel">
            ${cur ? `<div class="mari-wg-stage" style="color:${accent}">${esc(cur.label)}</div>` : '<div class="mari-wg-stage muted">—</div>'}
            <div class="mari-wg-bar rel ${widgetDanger(w, val) ? 'danger' : ''}"><i style="width:${Math.round(val / Math.max(1, max) * 100)}%;background:${accent}"></i>${ticks}</div>
            <div class="mari-wg-scale"><span>0</span><span>${esc(max)}</span></div>
        </div>`;
    }
    if (w.type === 'stat_block') {
        const rows = (w.stats || []).map(s => {
            const isNum = typeof s.value === 'number';
            const pct = isNum ? clamp100(s.value) : 0;
            return `<div class="mari-wg-stat">${isNum
                ? `<span>${esc(s.name)}</span><div class="mari-wg-bar thin"><i style="width:${pct}%;background:${accent}"></i></div><b>${esc(s.value)}</b>`
                : `<span>${esc(s.name)}</span><b style="margin-left:auto">${esc(s.value)}</b>`}</div>`;
        }).join('');
        return `<div class="mari-wg-stats">${rows || '<div class="mari-empty">—</div>'}</div>`;
    }
    if (w.type === 'timer') {
        return `<div class="mari-wg-time ${w.running ? 'running' : ''}" data-timer-id="${esc(w.id)}">${w.running ? '⏳' : '⏱'} ${fmtTimer(Math.max(0, Number(w.seconds) || 0))}</div>`;
    }
    if (w.type === 'counter') {
        return `<div class="mari-wg-big" style="color:${accent}">${esc(w.count ?? 0)}</div>`;
    }
    if (w.type === 'list') {
        const items = (w.items || []).slice(0, 8);
        return `<div class="mari-wg-items">${items.length ? items.map(x => `<span class="mari-wg-item">${esc(x)}</span>`).join('') : '<span class="mari-empty">（空）</span>'}</div>`;
    }
    if (w.type === 'inventory_grid') {
        const slots = Math.max(1, Math.min(16, Number(w.slots) || 8));
        const cats = Array.isArray(w.categories) ? w.categories : [];
        const active = invCategory.get(w.id) || '';
        const contents = (w.contents || []).filter(c => !active || (c.slot || '') === active);
        const tabs = cats.length ? `<div class="mari-inv-tabs"><button class="${!active ? 'on' : ''}" data-inv-cat="" data-wg-id="${esc(w.id)}">全部</button>${cats.map(c => `<button class="${active === c ? 'on' : ''}" data-inv-cat="${esc(c)}" data-wg-id="${esc(w.id)}">${esc(c)}</button>`).join('')}</div>` : '';
        const cells = Array.from({ length: slots }, (_, i) => {
            const it = contents[i];
            return it
                ? `<div class="mari-inv-cell filled" title="${esc(it.name)}"><span>${esc(it.name)}</span>${it.quantity > 1 ? `<em>×${esc(it.quantity)}</em>` : ''}</div>`
                : '<div class="mari-inv-cell"></div>';
        }).join('');
        return `${tabs}<div class="mari-inv-grid">${cells}</div>${contents.length > slots ? `<div class="mari-wg-more">还有 ${contents.length - slots} 件未显示</div>` : ''}`;
    }
    return `<div class="mari-wg-plain">${esc(w.value ?? '')}</div>`;
}

export function renderWidget(w, state) {
    const accent = w.accent || '#e05a8a';
    const icon = w.icon ? `${esc(w.icon)} ` : '';
    const collapsed = widgetCollapsed.has(w.id);
    const meterMeta = (w.type === 'progress_bar' || w.type === 'relationship_meter')
        ? `<b>${esc(w.value ?? 0)}/${esc(w.max ?? 100)}</b>` : '';
    const ruleSt = w.type === 'rules' ? ruleWidgetStatus(state, w) : null;
    return `<div class="mari-wg ${collapsed ? 'collapsed' : ''} ${w.type === 'gauge' ? 'mari-wg-gauge' : ''} ${w.type === 'timer' ? 'mari-wg-timer' : ''} ${w.type === 'rules' ? 'mari-wg-rule-widget' : ''} ${ruleSt && ruleSt.active ? 'triggered' : ''}" data-wg-id="${esc(w.id)}" data-wg-type="${esc(w.type)}">
        <div class="mari-wg-head">
            <div class="mari-wg-label"><span>${icon}${esc(w.label || w.id)}</span>${meterMeta}</div>
            <button class="mari-wg-btn" data-wg-toggle="${esc(w.id)}" title="折叠 / 展开">${collapsed ? '▸' : '▾'}</button>
            <button class="mari-wg-btn" data-wg-edit="${esc(w.id)}" title="手动修改这个控件">✎</button>
        </div>
        ${collapsed ? '' : `<div class="mari-wg-body">${renderWidgetBody(w, accent, icon, state)}${renderWidgetThresholdLine(w, state)}</div>`}
    </div>`;
}

function renderWidgetThresholdLine(w, state) {
    if (!isThresholdWidgetType(w.type)) return '';
    let st = null;
    try { st = widgetTriggerStatus(state, w); } catch (_) { st = null; }
    if (!st || !st.configured) return '';
    const row = st.rows.find(r => r.active) || st.primary;
    const kind = row && row.kind === 'map' ? 'map' : 'send';
    const label = kind === 'map' ? '👁 地图事件' : '📨 发送触发';
    const activeText = kind === 'map'
        ? `${label}已触发：${row.name || ''}${row.peekWho ? ' · ' + row.peekWho : ''}`
        : `${label}已触发：${row.name || ''}（等待发给模型）`;
    const idleText = `${label} ${row ? row.valueText : ''} · 待命${st.configured > 1 ? `（共 ${st.configured} 条）` : ''}`;
    return `<div class="mari-wg-thr-line kind-${kind} ${st.active ? 'on' : ''}" title="${esc(row && row.prompt ? row.prompt : '')}">${esc(st.active ? activeText : idleText)}</div>`;
}

export function renderMap(map) {
    const nodes = (map && map.nodes) || [];
    if (!nodes.length) return '';
    const W = 216;
    const H = 150;
    const pos = {};
    nodes.forEach((n, i) => {
        let x = W / 2;
        let y = H / 2;
        if (nodes.length > 1) {
            const ang = (-90 + i * 360 / nodes.length) * Math.PI / 180;
            x = W / 2 + Math.cos(ang) * 74;
            y = H / 2 + Math.sin(ang) * 50;
        }
        pos[n.name] = { x, y };
    });
    const lines = [];
    const seen = new Set();
    for (const n of nodes) {
        for (const other of (n.connections || [])) {
            if (!pos[other]) continue;
            const key = [String(n.name), String(other)].sort().join('||');
            if (seen.has(key)) continue;
            seen.add(key);
            lines.push(`<line x1="${pos[n.name].x.toFixed(1)}" y1="${pos[n.name].y.toFixed(1)}" x2="${pos[other].x.toFixed(1)}" y2="${pos[other].y.toFixed(1)}" stroke="rgba(255,255,255,0.3)" stroke-width="1.2"/>`);
        }
    }
    const cur = String(map.current || '').toLowerCase();
    const nodeHtml = nodes.map(n => {
        const p = pos[n.name];
        const isCur = String(n.name).toLowerCase() === cur;
        const short = n.name.length > 4 ? n.name.slice(0, 4) : n.name;
        const glyph = n.emoji || n.name.slice(0, 1);
        return `<g class="mari-map-node ${isCur ? 'current' : ''} ${n.discovered === false ? 'undiscovered' : ''}">
            <title>${esc(n.name)}${n.description ? `：${esc(n.description)}` : ''}</title>
            <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${isCur ? 13 : 10}" fill="${isCur ? 'rgba(224,90,138,0.4)' : 'rgba(22,22,28,0.8)'}" stroke="${isCur ? '#ff8ab5' : 'rgba(255,255,255,0.45)'}" stroke-width="${isCur ? 2 : 1}"/>
            <text x="${p.x.toFixed(1)}" y="${(p.y + 3.5).toFixed(1)}" text-anchor="middle" font-size="10" fill="#fff">${esc(glyph)}</text>
            <text x="${p.x.toFixed(1)}" y="${(p.y + (isCur ? 26 : 23)).toFixed(1)}" text-anchor="middle" font-size="8.5" fill="${isCur ? '#ffd0e2' : 'rgba(255,255,255,0.85)'}">${esc(short)}</text>
        </g>`;
    }).join('');
    return `<div class="mari-map-card" title="${esc(map.description || '')}">
        <div class="mari-map-name">🗺 ${esc(map.name || '地图')}</div>
        <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${lines.join('')}${nodeHtml}</svg>
    </div>`;
}

export function renderCharCards(state) {
    const chars = ((state.hud && state.hud.chars) || []).filter(c => c.present !== false);
    if (!chars.length) return '';
    const npcs = (state.world && state.world.npcs) || [];
    const avatarOf = name => {
        const key = String(name || '').trim().toLowerCase();
        const n = npcs.find(x => x && String(x.name || '').trim().toLowerCase() === key);
        return n && n.avatarUrl ? String(n.avatarUrl) : '';
    };
    return `<div class="mari-hud-card mari-hud-chars">${chars.map(c => {
        const aff = clamp100(c.affection);
        const des = clamp100(c.desire);
        const avatar = avatarOf(c.name);
        return `<div class="mari-hud-char">
            ${avatar ? `<div class="mari-hud-char-avatar"><img src="${esc(avatar)}" alt="${esc(c.name)}" loading="lazy"></div>` : ''}
            <div class="mari-hud-char-body">
            <div class="mari-hud-char-head"><b>${esc(c.name)}</b>${c.stage ? `<span class="mari-hud-chip">${esc(c.stage)}</span>` : ''}${c.mood ? `<span class="mari-hud-mood">${esc(c.mood)}</span>` : ''}</div>
            <div class="mari-hud-bar"><span>好感</span><div><i style="width:${aff}%;background:#ff8ab5"></i></div><em>${aff}</em></div>
            <div class="mari-hud-bar"><span>欲望</span><div><i style="width:${des}%;background:#ff5d5d"></i></div><em>${des}</em></div>
            ${c.outfit ? `<div class="mari-hud-char-line">👗 ${esc(c.outfit)}</div>` : ''}
            ${c.thinks ? `<div class="mari-hud-char-think">💭 ${esc(String(c.thinks).slice(0, 60))}</div>` : ''}
            </div>
        </div>`;
    }).join('')}</div>`;
}

export function renderQuestCard(state) {
    const quests = Array.isArray(state.journal && state.journal.quests) ? state.journal.quests : [];
    if (!quests.length) return '';
    return `<div class="mari-hud-card mari-hud-quests"><div class="mari-hud-card-title">📜 任务清单</div>${quests.map(q => {
        if (typeof q === 'string') return `<div class="mari-hud-quest">• ${esc(q)}</div>`;
        const objs = (q.objectives || []).map(o => `<div class="mari-hud-obj ${o.done ? 'done' : ''}">${o.done ? '✓' : '○'} ${esc(o.text || o)}</div>`).join('');
        return `<div class="mari-hud-quest ${q.done ? 'done' : ''}">
            <div class="mari-hud-quest-title">${q.done ? '✓' : '•'} ${esc(q.title || q.text || '')}</div>
            ${q.text && q.text !== q.title ? `<div class="mari-hud-quest-text">${esc(q.text)}</div>` : ''}
            ${objs}
        </div>`;
    }).join('')}</div>`;
}

export function renderClocks(state) {
    const clocks = state.clocks || [];
    if (!clocks.length) return '';
    return `<div class="mari-hud-card mari-hud-clocks">${clocks.map(c => {
        const size = Number(c.size) || 6;
        const now = Number(c.now) || 0;
        const dots = Array.from({ length: size }, (_, i) => `<i class="${i < now ? 'on' : ''}"></i>`).join('');
        return `<div class="mari-hud-clock" title="${esc(c.failure || '')}"><b>${esc(c.name)}</b><span class="mari-hud-dots">${dots}</span><em>${now}/${size}</em></div>`;
    }).join('')}</div>`;
}

const SPRITE_ALIASES = {
    happy: ['joy', 'happy', 'smile'], joy: ['joy', 'happy'],
    shy: ['shy', 'blush', 'embarrassed'], blush: ['shy', 'blush'],
    aroused: ['aroused', 'hot', 'flustered', 'love'], arousal: ['aroused', 'hot', 'flustered'],
    love: ['love', 'adoration', 'affection'],
    sad: ['sad', 'sorrow', 'cry'], cry: ['sad', 'cry'],
    angry: ['angry', 'anger', 'annoyed'], anger: ['angry', 'anger'],
    surprised: ['surprise', 'surprised', 'shock'], surprise: ['surprise', 'surprised', 'shock'],
    thinking: ['thinking', 'think'],
    fear: ['fear', 'scared', 'frightened'],
    smug: ['smug', 'amused', 'smirk'],
    neutral: ['neutral', 'default'],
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
    let editorEl = null;
    let editorDrag = null;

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

    // ── ✎ 控件手动编辑弹窗（对应 Marinara 的铅笔编辑器），新增控件也走这里 ──
    const WIDGET_TYPE_OPTIONS = [
        ['stat_block', '📊 数值块（一行行名字 + 数值，如 好感 50 / 欲望 30）'],
        ['progress_bar', '▰ 进度条（当前值 / 上限）'],
        ['gauge', '⚠️ 仪表（带危险线，如 风险值）'],
        ['relationship_meter', '💗 关系条（带阶段里程碑）'],
        ['counter', '🔢 计数器（单个数字）'],
        ['timer', '⏳ 倒计时（可每秒自动走）'],
        ['list', '📝 清单（多行条目）'],
        ['inventory_grid', '🎒 背包（格子 + 分类 + 物品）'],
        ['homemap', '🏠 HUD 家庭户型图（半景：房间 / 遮挡 / 漏字听感 / 随时插入剧情）'],
        ['nodemap', '🗺 节点地图（当前区域地点节点与连线，可拖到任意位置）'],
        ['rules', '⚡ 事件规则（阈值触发器：值到阈值 → 选目标 → 移动/窥视/改控件/旁白）'],
        ['pairstage', '🎎 双人姿势（简易 2D 小人舞台：本地 Canvas 绘制，不加载模型）'],
        ['schedule', '🕒 多角色作息 · 动静调度台（24h 时间轴 / 角色轨 / 房间·动作·动静·门状态 / 地图同步 / 阈值触发）'],
    ];
    const DEFAULT_WIDGET_PROMPTS = {
        stat_block: '记录角色核心数值（好感 / 欲望 / 状态等）：剧情里关系或状态发生变化时，用控件的更新指令写回新值，并在叙事里表现出数值变化带来的态度差异。',
        progress_bar: '核心进度条：剧情里的行动与后果会推进或拖慢它；接近上限 / 下限时在叙事里写出相应的机会或压力。',
        gauge: '风险 / 状态仪表：每次冒险举动或环境变化后增减数值；接近或越过危险线时本回合必须写出迫近的危机或失控感。',
        relationship_meter: '关系进度条：按互动增减数值；跨过里程碑阶段时让角色态度发生对应的变化，并在描写里体现出来。',
        counter: '计数器：记录某件可数的事（次数 / 剩余份额等）；每次发生就用控件指令加一或减一，并让剧情反映数量变化。',
        timer: '倒计时：用控件指令开始 / 重置倒计时；归零立刻演对应的后果并决定停下还是重新计时；未归零前用叙事维持紧迫感。',
        list: '线索 / 条目清单：发现新内容时添加简短条目，失效或解决后删除；最多保留 5 条，优先换掉已经用完的旧条目。',
        inventory_grid: '背包：角色获得、丢失或消耗物品时用控件指令增删；物品要在剧情里实际可用、可丢失。',
    };

    function blankWidget(type = 'stat_block') {
        const w = { id: '', type, label: '', icon: '📊', position: 'hud_left', accent: '', config: {}, prompt: DEFAULT_WIDGET_PROMPTS[type] || '', thresholds: [], mapTriggers: [], sendTriggers: [] };
        if (type === 'progress_bar' || type === 'gauge' || type === 'relationship_meter') {
            w.value = type === 'gauge' ? 10 : 50;
            w.max = 100;
            w.dangerBelow = type === 'gauge' ? 20 : null;
            w.milestones = type === 'relationship_meter' ? [{ at: 0, label: '陌生' }, { at: 30, label: '暧昧' }, { at: 70, label: '亲近' }] : [];
        } else if (type === 'counter') {
            w.count = 0;
        } else if (type === 'timer') {
            w.seconds = 60;
            w.running = false;
        } else if (type === 'list') {
            w.items = [];
        } else if (type === 'inventory_grid') {
            w.slots = 8;
            w.categories = [];
            w.contents = [];
        } else if (type === 'homemap') {
            w.label = 'HUD 家庭户型图';
            w.icon = '🏠';
            w.prompt = DEFAULT_HUD_HOME_MAP_PROMPT;
            w.homeMapConfig = (settings && settings.hudHomeMapConfig) || '';
        } else if (type === 'nodemap') {
            w.label = '节点地图';
            w.icon = '🗺';
            w.prompt = DEFAULT_NODEMAP_PROMPT;
        } else if (type === 'rules') {
            w.label = '事件规则（阈值触发）';
            w.icon = '⚡';
            w.position = 'hud_right';
            w.accent = '#fbbf24';
            w.mapWidgetId = '';
            w.ruleConfig = '';
            w.prompt = '事件规则由程序按配置自动执行（值到阈值 → 选目标 → 做动作），不需要用 [widget] 更新这个控件。';
        } else if (type === 'schedule') {
            w.label = '多角色作息 · 动静调度台';
            w.icon = '🕒';
            w.position = 'hud_left';
            w.accent = '#38bdf8';
            const cfg = resolveScheduleCharactersForState(SCHEDULE_DEFAULT_CONFIG, lastState);
            w.scheduleConfig = JSON.stringify(cfg, null, 2);
            w.prompt = SCHEDULE_DEFAULT_PROMPT;
            w.sendTriggers = [scheduleDefaultTrigger()];
            w.thresholds = w.sendTriggers;
        } else if (type === 'pairstage') {
            w.label = '双人姿势';
            w.icon = '🎎';
            w.position = 'hud_left';
            w.actorA = '';
            w.actorB = '';
            w.pose = DEFAULT_PAIR_CFG.pose;
            w.poseLabel = DEFAULT_PAIR_CFG.poseLabel;
            w.prompt = '简易双人姿势舞台：只展示两人当前姿势，由玩家在控件里手动切换，不需要用提示词更新。';
        } else {
            w.stats = [{ name: '数值', value: 50 }];
            w.valueHints = {};
        }
        return w;
    }
    function newWidgetId(type) {
        const base = String(type || 'widget').replace(/[^\w-]+/g, '_');
        return `${base}_${Date.now().toString(36)}${Math.floor(Math.random() * 90 + 10)}`;
    }
    function ensureEditor() {
        if (editorEl) return editorEl;
        editorEl = document.createElement('div');
        editorEl.id = 'mari-wg-editor';
        editorEl.className = 'mari-wg-editor';
        editorEl.hidden = true;
        editorEl.innerHTML = `<div class="mari-wg-editor-card">
            <div class="mari-wg-editor-head"><b id="mari-wg-editor-title">编辑控件</b><button class="mari-wg-btn" data-wg-ed-close="1" title="关闭">✕</button></div>
            <div class="mari-wg-editor-body" id="mari-wg-editor-body"></div>
            <div class="mari-wg-editor-foot">
                <button class="danger" data-wg-ed-del="1">删除控件</button>
                <span style="flex:1"></span>
                <button data-wg-ed-close="1">取消</button>
                <button class="primary" data-wg-ed-save="1">保存</button>
            </div>
        </div>`;
        document.body.appendChild(editorEl);
        editorDrag = makeDraggable(editorEl.querySelector('.mari-wg-editor-head'), editorEl.querySelector('.mari-wg-editor-card'), 'mari.winpos.wgeditor');
        editorEl.addEventListener('click', e => {
            if (e.target === editorEl || e.target.closest('[data-wg-ed-close]')) { closeWidgetEditor(); return; }
            if (e.target.closest('[data-wg-ed-save]')) { saveWidgetEditor(); return; }
            if (e.target.closest('[data-wg-ed-del]')) { deleteWidgetEditor(); return; }
            if (e.target.closest('[data-hm-peep-add]')) {
                const body = editorEl.querySelector('#mari-wg-editor-body');
                const ta = body && body.querySelector('[data-wg-field="homeMapConfig"]');
                if (!body || !ta) return;
                hmSyncPeepTextarea(body);
                let obj = null;
                try { obj = JSON.parse(String(ta.value || '')); } catch (_) { obj = null; }
                if (!obj || typeof obj !== 'object') obj = hmParseConfigText(defaultHudHomeMapJson());
                if (!Array.isArray(obj.peepPoints)) obj.peepPoints = [];
                const rooms = Array.isArray(obj.rooms) ? obj.rooms : [];
                const from = (rooms[0] && rooms[0].id) || '';
                const to = (rooms[1] && rooms[1].id) || from;
                let id = `peep_${Date.now().toString(36)}`, n = 2;
                while (obj.peepPoints.some(p => p && String(p.id || '') === id)) id = `peep_${Date.now().toString(36)}_${n++}`;
                obj.peepPoints.push({ id, name: '新窥视点', from, to, via: '门缝', level: 'partial', parts: [], visible: '', clarity: 0.5, sound: '', x: 0, y: 0 });
                ta.value = JSON.stringify(obj, null, 2);
                hmSyncPeepEditorFromTextarea(body);
                return;
            }
            const delPeep = e.target.closest('[data-hm-peep-del]');
            if (delPeep) {
                const row = delPeep.closest('[data-hm-peep-row]');
                if (row) row.remove();
                const body = editorEl.querySelector('#mari-wg-editor-body');
                hmSyncPeepTextarea(body);
                hmSyncPeepEditorFromTextarea(body);
                return;
            }
            if (e.target.closest('[data-wg-ed-fillschedule]')) {
                const ta = editorEl.querySelector('[data-wg-field="scheduleConfig"]');
                if (ta) ta.value = JSON.stringify(resolveScheduleCharactersForState(SCHEDULE_DEFAULT_CONFIG, lastState), null, 2);
                return;
            }
            if (e.target.closest('[data-wg-ed-openschedule]')) {
                const wid = editorEl.dataset.wid;
                closeWidgetEditor();
                if (wid) openScheduleFor(wid);
                return;
            }
            if (e.target.closest('[data-wg-ed-fillmap]')) {
                const ta = editorEl.querySelector('[data-wg-field="homeMapConfig"]');
                if (ta) ta.value = defaultHudHomeMapJson();
                hmSyncPeepEditorFromTextarea(editorEl.querySelector('#mari-wg-editor-body'));
                return;
            }
            if (e.target.closest('[data-wg-ed-fillrules]')) {
                const ta = editorEl.querySelector('[data-wg-field="ruleConfig"]');
                const gameMode = !!(lastState && lastState.mode === 'game');
                if (ta) ta.value = gameMode ? hostRuleExampleJson() : defaultRuleConfigJson();
                return;
            }
            if (e.target.closest('[data-wg-ed-addreply]')) {
                const ta = editorEl.querySelector('[data-wg-field="ruleConfig"]');
                if (ta) {
                    let obj = null;
                    try { obj = JSON.parse(ta.value || '{}'); } catch (_) { obj = null; }
                    if (!obj || !Array.isArray(obj.rules)) {
                        try { obj = JSON.parse(defaultRuleConfigJson()); } catch (_) { obj = { version: 1, rules: [] }; }
                    }
                    let rule = JSON.parse(replyRuleExampleJson());
                    let id = rule.id, n = 2;
                    while (obj.rules.some(r => r && String(r.id || '') === id)) id = `${rule.id}_${n++}`;
                    rule.id = id;
                    obj.rules.push(rule);
                    ta.value = JSON.stringify(obj, null, 2);
                    showToast('已追加发送触发器示例规则：改 when.widget / 绑定角色 / 阈值 / 提示词即可');
                }
                return;
            }
            if (e.target.closest('[data-wg-ed-addmap]')) {
                const box = editorEl.querySelector('.mari-wg-ed-thrs-map');
                if (box) {
                    const hint = box.querySelector('.mari-hint');
                    if (hint) hint.remove();
                    box.insertAdjacentHTML('beforeend', mapTriggerRowHtml({ type: editorEl.dataset.wtype || 'gauge' }, {}));
                }
                return;
            }
            if (e.target.closest('[data-wg-ed-addsend]')) {
                const box = editorEl.querySelector('.mari-wg-ed-thrs-send');
                if (box) {
                    const hint = box.querySelector('.mari-hint');
                    if (hint) hint.remove();
                    box.insertAdjacentHTML('beforeend', sendTriggerRowHtml({ type: editorEl.dataset.wtype || 'gauge' }, {}));
                }
                return;
            }
            const delmap = e.target.closest('[data-wg-ed-delmap]');
            if (delmap) { const row = delmap.closest('[data-map-row]'); if (row) row.remove(); return; }
            const delsend = e.target.closest('[data-wg-ed-delsend]');
            if (delsend) { const row = delsend.closest('[data-send-row]'); if (row) row.remove(); return; }
            if (e.target.closest('[data-wg-ed-addstat]')) {
                const box = editorEl.querySelector('.mari-wg-ed-stats');
                if (box) box.insertAdjacentHTML('beforeend', statRowHtml('', ''));
                return;
            }
            const del = e.target.closest('[data-wg-ed-delstat]');
            if (del) { const row = del.closest('.mari-wg-ed-stat'); if (row) row.remove(); }
        });
        editorEl.addEventListener('input', e => {
            const body = editorEl.querySelector('#mari-wg-editor-body');
            if (!body) return;
            if (e.target && e.target.matches && e.target.matches('[data-wg-field="homeMapConfig"]')) {
                hmSyncPeepEditorFromTextarea(body);
                return;
            }
            const pf = e.target && e.target.closest ? e.target.closest('[data-hm-peep]') : null;
            if (pf) {
                hmSyncPeepTextarea(body);
                const row = pf.closest('[data-hm-peep-row]');
                const nameEl = row && row.querySelector('[data-hm-peep="name"]');
                const titleEl = row && row.querySelector('[data-hm-peep-title]');
                if (nameEl && titleEl) titleEl.textContent = nameEl.value || '窥视点';
            }
        });
        editorEl.addEventListener('change', e => {
            const hmPeepField = e.target && e.target.closest ? e.target.closest('[data-hm-peep]') : null;
            if (hmPeepField) {
                hmSyncPeepTextarea(editorEl.querySelector('#mari-wg-editor-body'));
                return;
            }
            const mapField = e.target.closest('[data-map-field]');
            if (mapField) {
                const row = mapField.closest('[data-map-row]');
                if (row) { syncMapRow(row); return; }
            }
            const sel = e.target.closest('[data-wg-type]');
            if (!sel || editorEl.dataset.isNew !== '1') return;
            const body = editorEl.querySelector('#mari-wg-editor-body');
            const fieldVal = k => {
                const inp = body.querySelector(`[data-wg-field="${k}"]`);
                return inp ? String(inp.value || '').trim() : '';
            };
            const prevLabel = fieldVal('label');
            const prevIcon = fieldVal('icon');
            const prevPos = fieldVal('position');
            const prevAccent = fieldVal('accent');
            const prevPrompt = fieldVal('prompt');
            const prevType = editorEl.dataset.wtype || 'stat_block';
            const prevBlank = blankWidget(prevType);
            const nextType = sel.value;
            let draft = blankWidget(nextType);
            // 只保留用户在上一类型里真正改过的字段；切换类型时不要把上一类型的默认标题 / 图标 / 默认提示词盖到新类型上
            if (prevLabel && prevLabel !== prevBlank.label) draft.label = prevLabel;
            if (prevIcon && prevIcon !== prevBlank.icon) draft.icon = prevIcon;
            if (prevPos && prevPos !== prevBlank.position) draft.position = prevPos;
            if (prevAccent && prevAccent !== prevBlank.accent) draft.accent = prevAccent;
            if (prevPrompt && prevPrompt !== prevBlank.prompt) draft.prompt = prevPrompt;
            // 只有旧类型本身支持阈值触发时才沿用旧表单里的触发行，否则保留新类型的默认示例触发
            if (isThresholdWidgetType(prevType)) {
                draft.mapTriggers = readMapTriggerRows(body);
                draft.sendTriggers = readSendTriggerRows(body);
                draft.thresholds = draft.sendTriggers;
            }
            editorEl.dataset.wtype = nextType;
            body.innerHTML = widgetEditorHtml(draft, true, editorEl.dataset.scope === 'preset' ? 'preset' : 'chat');
        });
        return editorEl;
    }
    const THR_OP_OPTIONS = [['>=', '≥ 大于等于'], ['>', '> 大于'], ['<=', '≤ 小于等于'], ['<', '< 小于'], ['==', '= 等于'], ['!=', '≠ 不等于']];
    function syncMapRow(row) {
        if (!row) return;
        const get = k => { const el = row.querySelector(`[data-map-field="${k}"]`); return el ? String(el.value || '') : ''; };
        const action = get('action') || 'move_to_peep';
        const whoMode = get('whoMode') || 'nearest';
        const show = (sel, on) => { const el = row.querySelector(sel); if (el) el.hidden = !on; };
        show('[data-map-field="whoMode"]', action !== 'set_widget');
        show('[data-map-field="whoName"]', action !== 'set_widget' && whoMode === 'name');
        show('[data-map-field="room"]', action === 'move_to_peep' || action === 'move_to_room');
        show('[data-map-field="setWidget"]', action === 'set_widget');
        show('[data-map-field="setOp"]', action === 'set_widget');
        show('[data-map-field="setValue"]', action === 'set_widget');
    }
    function mapTriggerRowHtml(w, t = {}) {
        const op = String(t.op || '>=');
        const id = String(t.id || `mth_${Date.now().toString(36)}${Math.floor(Math.random() * 90 + 10)}`);
        const opOpts = THR_OP_OPTIONS.map(([v, label]) => `<option value="${v}" ${v === op ? 'selected' : ''}>${label}</option>`).join('');
        const action = String(t.action || 'move_to_peep');
        const whoMode = String(t.whoMode || 'nearest');
        const setOp = String(t.setOp || 'add');
        const isStat = String((w && w.type) || '').toLowerCase() === 'stat_block';
        return `<div class="mari-wg-ed-thr" data-map-row="1" data-map-id="${esc(id)}">
            <div class="mari-wg-ed-thr-line">
                <span class="mari-wg-ed-thr-when">当数值</span>
                ${isStat ? `<input type="text" data-map-field="field" value="${esc(t.field || '')}" placeholder="比较哪项（如：力量；留空=第一项）">` : ''}
                <select data-map-field="op">${opOpts}</select>
                <input type="number" step="any" data-map-field="value" value="${t.value == null ? '' : esc(t.value)}" placeholder="阈值">
                <select data-map-field="action" title="条件满足时在地图上执行什么（不调用模型）">
                    <option value="move_to_peep" ${action === 'move_to_peep' ? 'selected' : ''}>👁 到窥视点偷看</option>
                    <option value="move_to_room" ${action === 'move_to_room' ? 'selected' : ''}>🚶 移动到房间</option>
                    <option value="set_widget" ${action === 'set_widget' ? 'selected' : ''}>🎚 修改另一个控件</option>
                </select>
                <select data-map-field="whoMode" title="谁执行这个地图动作">
                    <option value="nearest" ${whoMode === 'nearest' ? 'selected' : ''}>最近 / 最近的合适角色</option>
                    <option value="bound" ${whoMode === 'bound' ? 'selected' : ''}>绑定角色</option>
                    <option value="name" ${whoMode === 'name' ? 'selected' : ''}>指定角色</option>
                    <option value="all" ${whoMode === 'all' ? 'selected' : ''}>所有合适角色</option>
                </select>
                <input type="text" data-map-field="whoName" value="${esc(t.whoName || '')}" placeholder="角色名（指定角色时填）" ${whoMode === 'name' && action !== 'set_widget' ? '' : 'hidden'}>
                <input type="text" data-map-field="room" value="${esc(t.room || '')}" placeholder="${action === 'move_to_room' ? '目标房间名' : '目标房间（留空=玩家房间）'}" ${action === 'move_to_peep' || action === 'move_to_room' ? '' : 'hidden'}>
                <input type="text" data-map-field="setWidget" value="${esc(t.setWidget || '')}" placeholder="控件 id 或标题" ${action === 'set_widget' ? '' : 'hidden'}>
                <select data-map-field="setOp" title="怎么改那个控件" ${action === 'set_widget' ? '' : 'hidden'}>
                    <option value="add" ${setOp === 'add' ? 'selected' : ''}>+ 增加</option>
                    <option value="sub" ${setOp === 'sub' ? 'selected' : ''}>- 减少</option>
                    <option value="set" ${setOp === 'set' ? 'selected' : ''}>设为</option>
                </select>
                <input type="number" step="any" data-map-field="setValue" value="${t.setValue == null ? '' : esc(t.setValue)}" placeholder="数值" ${action === 'set_widget' ? '' : 'hidden'}>
                <button type="button" data-wg-ed-delmap="1" title="删掉这条地图事件">✕</button>
            </div>
        </div>`;
    }
    function readMapTriggerRows(body) {
        const rows = Array.from(body.querySelectorAll('[data-map-row]'));
        const out = [];
        rows.forEach((row, i) => {
            const get = k => { const el = row.querySelector(`[data-map-field="${k}"]`); return el ? String(el.value == null ? '' : el.value).trim() : ''; };
            const rawVal = get('value');
            if (rawVal === '') return;
            const value = Number(rawVal);
            if (!Number.isFinite(value)) return;
            let op = get('op') || '>=';
            if (op === '=') op = '==';
            if (!['>', '>=', '<', '<=', '==', '!='].includes(op)) op = '>=';
            const action = ['move_to_peep', 'move_to_room', 'set_widget'].includes(get('action')) ? get('action') : 'move_to_peep';
            const whoMode = ['nearest', 'bound', 'name', 'all'].includes(get('whoMode')) ? get('whoMode') : 'nearest';
            const setOp = ['add', 'sub', 'set'].includes(get('setOp')) ? get('setOp') : 'add';
            const setRaw = get('setValue');
            const setValue = Number(setRaw);
            out.push({
                id: row.dataset.mapId || `mth_${Date.now().toString(36)}_${i + 1}`,
                field: get('field').slice(0, 60),
                op, value, action, whoMode,
                whoName: get('whoName').slice(0, 60),
                room: get('room').slice(0, 40),
                setWidget: get('setWidget').slice(0, 80),
                setOp,
                setValue: setRaw !== '' && Number.isFinite(setValue) ? setValue : 0,
                enabled: true,
            });
        });
        return out.slice(0, 12);
    }
    function sendTriggerRowHtml(w, t = {}) {
        const op = String(t.op || '>=');
        const id = String(t.id || `thr_${Date.now().toString(36)}${Math.floor(Math.random() * 90 + 10)}`);
        const opOpts = THR_OP_OPTIONS.map(([v, label]) => `<option value="${v}" ${v === op ? 'selected' : ''}>${label}</option>`).join('');
        const isStat = String((w && w.type) || '').toLowerCase() === 'stat_block';
        const isSched = String((w && w.type) || '').toLowerCase() === 'schedule';
        const fieldInput = isStat
            ? `<input type="text" data-send-field="field" value="${esc(t.field || '')}" placeholder="比较哪项（如：力量；留空=第一项）">`
            : isSched
                ? `<input type="text" data-send-field="field" value="${esc(t.field || 'noise')}" placeholder="字段：noise / maxNoise / noise.角色名 / minutes.角色名" list="mari-wg-thr-sched-fields">`
                : '';
        return `<div class="mari-wg-ed-thr" data-send-row="1" data-send-id="${esc(id)}">
            <div class="mari-wg-ed-thr-line">
                <span class="mari-wg-ed-thr-when">当数值</span>
                ${fieldInput}
                <select data-send-field="op">${opOpts}</select>
                <input type="number" step="any" data-send-field="value" value="${t.value == null ? '' : esc(t.value)}" placeholder="阈值">
                <label class="mari-wg-ed-check"><input type="checkbox" data-send-field="auto" ${t.auto === false ? '' : 'checked'}> 满足后自动续写（仅扮演模式）</label>
                <button type="button" data-wg-ed-delsend="1" title="删掉这条发送触发">✕</button>
            </div>
            <textarea rows="2" data-send-field="prompt" placeholder="条件为 true 时即将发给大模型的提示词；可用 {{value}} {{threshold}} {{opLabel}} {{widgetLabel}} {{boundChar}} 占位符">${esc(t.prompt || '')}</textarea>
        </div>`;
    }
    function readSendTriggerRows(body) {
        const rows = Array.from(body.querySelectorAll('[data-send-row]'));
        const out = [];
        rows.forEach((row, i) => {
            const get = k => { const el = row.querySelector(`[data-send-field="${k}"]`); return el ? String(el.value == null ? '' : el.value).trim() : ''; };
            const rawVal = get('value');
            if (rawVal === '') return;
            const value = Number(rawVal);
            if (!Number.isFinite(value)) return;
            let op = get('op') || '>=';
            if (op === '=') op = '==';
            if (!['>', '>=', '<', '<=', '==', '!='].includes(op)) op = '>=';
            const promptEl = row.querySelector('[data-send-field="prompt"]');
            const autoEl = row.querySelector('[data-send-field="auto"]');
            out.push({
                id: row.dataset.sendId || `thr_${Date.now().toString(36)}_${i + 1}`,
                field: get('field').slice(0, 60),
                op, value,
                prompt: promptEl ? String(promptEl.value || '').slice(0, 2000) : '',
                auto: autoEl ? !!autoEl.checked : true,
                enabled: true,
            });
        });
        return out.slice(0, 12);
    }
    function statRowHtml(name, value) {
        return `<div class="mari-wg-ed-stat">
            <input type="text" data-sf="name" placeholder="名称" value="${esc(name ?? '')}">
            <input type="text" data-sf="value" placeholder="数值或文字" value="${esc(value ?? '')}">
            <button type="button" data-wg-ed-delstat="1" title="删掉这一行">✕</button>
        </div>`;
    }
    // ── 家庭户型图：窥视点（门缝 / 磨砂 / 半帘的悬停提示文案）结构化编辑 ──
const HM_PEEP_LEVELS = [['full', '清楚可见'], ['partial', '只看得到局部'], ['silhouette', '只有剪影'], ['sound_only', '只听得到声音'], ['none', '不可见']];
function hmParseConfigText(text) {
    try {
        const obj = JSON.parse(String(text || ''));
        if (obj && typeof obj === 'object' && Array.isArray(obj.rooms)) return obj;
    } catch (_) { /* ignore */ }
    try { return JSON.parse(defaultHudHomeMapJson()); } catch (_) { return { rooms: [], peepPoints: [] }; }
}
function hmPeepRoomOptions(rooms, selected) {
    const list = Array.isArray(rooms) ? rooms : [];
    const sel = String(selected || '');
    const has = list.some(r => String(r && r.id) === sel);
    return (sel && !has ? `<option value="${esc(sel)}" selected>${esc(sel)}</option>` : '')
        + list.map(r => `<option value="${esc(r.id)}" ${String(r.id) === sel ? 'selected' : ''}>${esc(r.name || r.id)}</option>`).join('');
}
function hmPeepRowHtml(p, rooms) {
    const o = p || {};
    const level = String(o.level || 'partial');
    const levelOpts = HM_PEEP_LEVELS.map(([v, l]) => `<option value="${v}" ${level === v ? 'selected' : ''}>${l}</option>`).join('');
    const parts = Array.isArray(o.parts) ? o.parts.join('、') : String(o.parts || '');
    return `<div class="mari-hm-peep-row" data-hm-peep-row data-hm-peep-id="${esc(o.id || '')}">
        <div class="mari-hm-peep-row-head">
            <b>👁 <span data-hm-peep-title>${esc(o.name || o.via || '窥视点')}</span></b>
            <button type="button" data-hm-peep-del="1" title="删除这个窥视点">✕ 删除</button>
        </div>
        <div class="mari-hm-peep-grid">
            <label>名称<input type="text" data-hm-peep="name" value="${esc(o.name || '')}" placeholder="例如：主卧门缝"></label>
            <label>来源房间<select data-hm-peep="from">${hmPeepRoomOptions(rooms, o.from)}</select></label>
            <label>目标房间<select data-hm-peep="to">${hmPeepRoomOptions(rooms, o.to)}</select></label>
            <label>遮挡方式<input type="text" data-hm-peep="via" value="${esc(o.via || '门缝')}" placeholder="门缝 / 磨砂玻璃 / 窗帘缝"></label>
            <label>可见程度<select data-hm-peep="level">${levelOpts}</select></label>
            <label>听清度（0~1）<input type="number" step="0.05" min="0" max="1" data-hm-peep="clarity" value="${esc(o.clarity == null ? 0.5 : o.clarity)}"></label>
            <label>X 坐标<input type="number" step="1" data-hm-peep="x" value="${esc(o.x == null ? 0 : o.x)}"></label>
            <label>Y 坐标<input type="number" step="1" data-hm-peep="y" value="${esc(o.y == null ? 0 : o.y)}"></label>
            <label class="wide">能看到什么（悬停提示里「｜」后面的文案）<input type="text" data-hm-peep="visible" value="${esc(o.visible || '')}" placeholder="门缝只露出床尾和半张床……"></label>
            <label>漏音（听不清的声音）<input type="text" data-hm-peep="sound" value="${esc(o.sound || '')}"></label>
            <label>能看到的部位（逗号分隔）<input type="text" data-hm-peep="parts" value="${esc(parts)}"></label>
        </div>
    </div>`;
}
function hmPeepEditorHtml(cfgText) {
    const obj = hmParseConfigText(cfgText);
    const rooms = Array.isArray(obj.rooms) ? obj.rooms : [];
    const peeps = Array.isArray(obj.peepPoints) ? obj.peepPoints : [];
    return `<div class="mari-hm-peep-list" data-hm-peep-list>${peeps.length
        ? peeps.map(p => hmPeepRowHtml(p, rooms)).join('')
        : '<div class="mari-hint">还没有窥视点，点下面按钮新增。</div>'}</div>
        <button type="button" data-hm-peep-add="1">+ 新增窥视点</button>`;
}
function hmReadPeepRows(body) {
    return Array.from(body.querySelectorAll('[data-hm-peep-row]')).map((row, i) => {
        const get = k => { const el = row.querySelector(`[data-hm-peep="${k}"]`); return el ? String(el.value || '').trim() : ''; };
        const parts = get('parts').split(/[,，、;；\r\n]+/).map(s => s.trim()).filter(Boolean);
        const clarity = Number(get('clarity'));
        const x = Number(get('x'));
        const y = Number(get('y'));
        const id = String(row.dataset.hmPeepId || '').trim() || `peep_${Date.now().toString(36)}_${i + 1}`;
        return {
            id,
            name: get('name') || get('via') || `窥视点${i + 1}`,
            from: get('from'),
            to: get('to'),
            via: get('via') || '门缝',
            level: get('level') || 'partial',
            parts,
            visible: get('visible'),
            clarity: Number.isFinite(clarity) ? Math.max(0, Math.min(1, clarity)) : 0.5,
            sound: get('sound'),
            x: Number.isFinite(x) ? x : 0,
            y: Number.isFinite(y) ? y : 0,
        };
    }).filter(p => p.from && p.to);
}
function hmApplyPeepRows(cfgText, body) {
    if (!body || !body.querySelector('[data-hm-peep-list]')) return cfgText;
    let obj = null;
    try { obj = JSON.parse(String(cfgText || '')); } catch (_) { return cfgText; }
    if (!obj || typeof obj !== 'object') return cfgText;
    obj.peepPoints = hmReadPeepRows(body);
    return JSON.stringify(obj, null, 2);
}
function hmSyncPeepTextarea(body) {
    const ta = body && body.querySelector('[data-wg-field="homeMapConfig"]');
    if (!ta) return;
    let obj = null;
    try { obj = JSON.parse(String(ta.value || '')); } catch (_) { obj = null; }
    if (!obj || typeof obj !== 'object') return;
    try {
        obj.peepPoints = hmReadPeepRows(body);
        ta.value = JSON.stringify(obj, null, 2);
    } catch (_) { /* ignore */ }
}
function hmSyncPeepEditorFromTextarea(body) {
    const ta = body && body.querySelector('[data-wg-field="homeMapConfig"]');
    const box = body && body.querySelector('[data-hm-peep-editor]');
    if (!ta || !box) return;
    let obj = null;
    try { obj = JSON.parse(String(ta.value || '')); } catch (_) { obj = null; }
    if (!obj || typeof obj !== 'object') return;
    box.innerHTML = `<div class="mari-hm-peep-title"><b>👁 窥视点 / 门缝悬停提示（直接编辑）</b><span>悬停地图上的 ◉ 时显示的文案；保存后立即生效</span></div>${hmPeepEditorHtml(ta.value)}`;
}

function widgetEditorHtml(w, isNew = false, scope = 'chat') {
        const typeOpts = WIDGET_TYPE_OPTIONS.map(([v, label]) => `<option value="${v}" ${v === w.type ? 'selected' : ''}>${label}</option>`).join('');
        const posOpts = `<option value="hud_left" ${w.position === 'hud_right' ? '' : 'selected'}>左下角</option><option value="hud_right" ${w.position === 'hud_right' ? 'selected' : ''}>右侧</option>`;
        let extra = '';
        if (w.type === 'progress_bar' || w.type === 'gauge' || w.type === 'relationship_meter') {
            extra = `<label>当前值<input type="number" step="any" data-wg-field="value" value="${esc(w.value ?? 0)}"></label>
                <label>上限<input type="number" min="1" data-wg-field="max" value="${esc(w.max ?? 100)}"></label>
                <label>危险线（低于它变红，可留空）<input type="number" step="any" data-wg-field="dangerBelow" value="${w.dangerBelow == null ? '' : esc(w.dangerBelow)}"></label>
                ${w.type === 'relationship_meter' ? `<label>里程碑（每行一条：数值=阶段名，如 30=暧昧）<textarea rows="4" data-wg-field="milestones" placeholder="0=陌生&#10;30=暧昧&#10;70=恋人">${esc((w.milestones || []).map(m => `${m.at}=${m.label}`).join('\n'))}</textarea></label>` : ''}`;
        } else if (w.type === 'counter') {
            extra = `<label>数值<input type="number" data-wg-field="count" value="${esc(w.count ?? 0)}"></label>`;
        } else if (w.type === 'timer') {
            extra = `<label>剩余秒数<input type="number" min="0" data-wg-field="seconds" value="${esc(w.seconds ?? 0)}"></label>
                <label class="mari-wg-ed-check"><input type="checkbox" data-wg-field="running" ${w.running ? 'checked' : ''}> 正在倒数（勾上后每秒真走，归零会通知主持人演后果）</label>`;
        } else if (w.type === 'list') {
            extra = `<label>条目（每行一条，最多保留 5 条）<textarea rows="5" data-wg-field="items">${esc((w.items || []).join('\n'))}</textarea></label>`;
        } else if (w.type === 'stat_block') {
            const rows = (w.stats || []).map(s => statRowHtml(s.name, s.value)).join('');
            const hints = Object.entries(w.valueHints || {}).map(([k, v]) => `${k}=${v}`).join('\n');
            extra = `<div class="mari-wg-ed-stats">${rows}</div>
                <button type="button" data-wg-ed-addstat="1">+ 增加一行</button>
                <label>可选值提示（每行：名称=选项1 | 选项2，可留空）<textarea rows="3" data-wg-field="valueHints" placeholder="stage=陌生 | 暧昧 | 亲近">${esc(hints)}</textarea></label>`;
        } else if (w.type === 'inventory_grid') {
            const contents = (w.contents || []).map(c => `${c.name} | ${c.quantity > 1 ? c.quantity : 1} | ${c.slot || ''}`).join('\n');
            extra = `<label>格子数（1~16）<input type="number" min="1" max="16" data-wg-field="slots" value="${esc(w.slots ?? 8)}"></label>
                <label>分类（逗号分隔，如 随身, 衣柜）<input type="text" data-wg-field="categories" value="${esc((w.categories || []).join(', '))}"></label>
                <label>物品（每行：名称 | 数量 | 分类）<textarea rows="5" data-wg-field="contents">${esc(contents)}</textarea></label>`;
        } else if (w.type === 'homemap') {
            const cfgRaw = w.homeMapConfig != null ? w.homeMapConfig : (settings.hudHomeMapConfig || '');
            const cfgShown = String(cfgRaw || '').trim() ? cfgRaw : defaultHudHomeMapJson();
            extra = `<div class="mari-hint">HUD 家庭户型图会显示在左上角地图区：墙上半景房间（门缝 / 磨砂 / 半开 / 半帘）、漏字听感、沙发/床/台面遮挡、同屋多人动作抖动，并支持随时点房间「插入剧情」。下面框里显示的就是当前生效的户型 JSON：没改过时直接显示内置默认配置，可以在它上面改房间名 / 坐标 / 关键词 / 漏音 sound / effects / storyInject，改完点保存即可；想恢复默认点「填入默认户型 JSON」。</div>
                <label>户型 JSON 配置（当前生效内容；可直接改）
                    <textarea data-wg-field="homeMapConfig" rows="14" spellcheck="false" style="font-family:ui-monospace,Consolas,monospace;font-size:12px;white-space:pre">${esc(cfgShown)}</textarea></label>
                <div><button type="button" data-wg-ed-fillmap="1">填入默认户型 JSON</button></div>
                <div class="mari-hm-peep-editor" data-hm-peep-editor="1">
                    <div class="mari-hm-peep-title"><b>👁 窥视点 / 门缝悬停提示（直接编辑）</b><span>悬停地图上的 ◉ 时显示的文案；保存后立即生效</span></div>
                    ${hmPeepEditorHtml(cfgShown)}
                </div>`;
        } else if (w.type === 'nodemap') {
            extra = `<div class="mari-hint">节点地图显示在当前会话左上角：节点来自当前区域的 <code>active.map</code>（主持人用 [map_update] 增补/连接地点），支持「锁定地图 / 再生成一张地图 / 缩放」。按住地图标题「🗺 地图名」可以把整个节点地图控件拖到任意位置。它的提示词也在下面，可改让主持人怎么补地点。</div>`;
        } else if (w.type === 'rules') {
            const rcRaw = w.ruleConfig != null ? w.ruleConfig : ((w.config && w.config.ruleConfig) || '');
            const isGameMode = !!(lastState && lastState.mode === 'game');
            const rcShown = String(rcRaw || '').trim() ? rcRaw : (isGameMode ? hostRuleExampleJson() : defaultRuleConfigJson());
            const maps = ((lastState && lastState.hud && lastState.hud.widgets) || []).filter(x => x && x.type === 'homemap');
            const pickedMapId = String(w.mapWidgetId != null ? w.mapWidgetId : ((w.config && w.config.mapWidgetId) || '')).trim();
            const mapPicker = scope === 'preset'
                ? `<div class="mari-hint">预置库只保存规则模板；具体作用地图在创建会话后的「当前会话的 HUD 控件」里逐会话绑定。</div>`
                : isGameMode
                    ? (maps.length
                        ? `<div class="mari-wg-ed-grid"><label>作用地图（可选；主持模式只执行 narrate / set_widget，地图动作仅切回扮演模式时生效）
                            <select data-wg-field="mapWidgetId">
                                <option value="" ${!pickedMapId ? 'selected' : ''}>不绑定（主持模式可留空）</option>
                                ${maps.map(m => `<option value="${esc(m.id)}" ${pickedMapId === String(m.id) ? 'selected' : ''}>${esc((m.icon || '🏠') + ' ' + (m.label || m.id))}（${esc(m.id)}）</option>`).join('')}
                            </select></label></div>`
                        : `<div class="mari-hint">当前是主持模式：只有一个主持人模型，事件规则只执行 <b>narrate</b>（把事件提示塞进主持人下一轮）和 <b>set_widget</b>；不需要家庭户型图，地图移动 / 门缝窥视 / 角色主动回复只在扮演模式执行。</div>`)
                    : (maps.length
                        ? `<div class="mari-wg-ed-grid"><label>作用地图（角色移动 / 门缝窥视依赖它；只能选当前会话已有的家庭户型图）
                            <select data-wg-field="mapWidgetId">
                                <option value="" ${!pickedMapId ? 'selected' : ''}>自动（当前会话第一张家庭户型图）</option>
                                ${maps.map(m => `<option value="${esc(m.id)}" ${pickedMapId === String(m.id) ? 'selected' : ''}>${esc((m.icon || '🏠') + ' ' + (m.label || m.id))}（${esc(m.id)}）</option>`).join('')}
                            </select></label></div>`
                        : `<div class="mari-hint" style="color:#ff9a9a">当前会话没有 HUD 家庭户型图控件：事件规则的移动 / 门缝窥视动作无法生效，也无法保存。请先添加「🏠 家庭户型图」控件。</div>`);
            const modeHint = isGameMode
                ? '当前是 <b>主持模式</b>：只执行 <b>narrate</b>（事件提示，下一轮由主持人自然演出，不自动续写）和 <b>set_widget</b>；地图移动、门缝窥视与 character_reply 会被忽略。'
                : '当前是 <b>扮演模式</b>：支持全部动作——move_to_peep / move_to_room / set_widget / narrate / character_reply（绑定角色主动回复，auto 可自动续写一回合）。';
            extra = `${mapPicker}<div class="mari-hint">事件规则插件（阈值触发器）在游戏 HUD 上显示 ⚡ 图标、当前值 / 阈值进度和是否已触发；后台按配置执行动作。规则流程：<b>when</b> 值满足条件 → <b>who</b> 目标是谁 → <b>actions</b> 做什么。${modeHint}<br>控件、角色、房间、窥视点全部在下面 JSON 里改；默认内容：${isGameMode ? '主持模式阈值提示示例（narrate 事件提示）' : '内置门缝窥视规则（警惕值/暴露风险 ≥ 70 → 最近角色到门口窥视）'}。</div>
                <label>事件规则 JSON 配置（当前生效内容；可直接改）
                    <textarea data-wg-field="ruleConfig" rows="16" spellcheck="false" style="font-family:ui-monospace,Consolas,monospace;font-size:12px;white-space:pre">${esc(rcShown)}</textarea></label>
                <div style="display:flex;gap:6px;flex-wrap:wrap">
                    <button type="button" data-wg-ed-fillrules="1" title="${isGameMode ? '主持模式：阈值到点只给主持人塞事件提示（narrate）' : '扮演模式的门缝窥视规则'}" >${isGameMode ? '填入主持模式阈值提示规则 JSON' : '填入默认门缝窥视规则 JSON'}</button>
                    ${isGameMode ? '' : `<button type="button" data-wg-ed-addreply="1" title="只在扮演模式生效">追加发送触发器示例规则（仅扮演模式生效）</button>`}
                </div>`;
        } else if (w.type === 'pairstage') {
            const curPose = String(w.pose || DEFAULT_PAIR_CFG.pose);
            const curLabel = w.poseLabel || pairPoseName(curPose) || curPose;
            extra = `<div class="mari-hint">简易 2D 双人姿势舞台：纯本地 Canvas 画的简笔小人，不加载 VRM / 模型，体积很小。会像家庭户型图一样常驻左上角地图区，可拖动、点 ⛶ 放大，底部下拉随时换姿势。选「双人运动」里的姿势会自动循环播放动作。</div>
                <label>角色 A 名字（左侧蓝衣）<input type="text" data-wg-field="actorA" value="${esc(w.actorA || '')}" placeholder="例如：峰儿"></label>
                <label>角色 B 名字（右侧粉衣）<input type="text" data-wg-field="actorB" value="${esc(w.actorB || '')}" placeholder="例如：王秀兰"></label>
                <label>姿势 / 动作<select data-wg-field="pose">${pairPoseOptionsHtml(curPose, curLabel)}</select></label>`;
        } else if (w.type === 'schedule') {
            const scRaw = w.scheduleConfig != null ? w.scheduleConfig : ((w.config && w.config.scheduleConfig) || '');
            const scShown = String(scRaw || '').trim() ? scRaw : scheduleDefaultConfigJson();
            extra = `<div class="mari-hint">多角色作息 · 动静调度台：24 小时时间轴上每个角色一条彩色作息轨，每个时间块设置房间 / 动作 / 动静值（0~100）/ 门状态 / 是否反锁 / 备注。程序按当前游戏时间算出每个角色应在位置、当前动静与下一段事件，并自动注入提示词；角色位置会按日程跟随（只在上—时段也在日程位置时自动换房），剧情把人带到别处则记为「位置偏差」而不是瞬移。点下面「打开图形时间轴」可拖拽时间块、拉伸时长、双击空白轨道新增时段；展开面板里还能实时预览最终提示词。</div>
                <div style="display:flex;gap:6px;flex-wrap:wrap">
                    ${scope === 'preset' || isNew ? '' : `<button type="button" data-wg-ed-openschedule="1">🕒 打开图形时间轴（先保存本页修改）</button>`}
                    <button type="button" data-wg-ed-fillschedule="1">填入默认作息 JSON（角色自动对应当前会话）</button>
                </div>
                <label>作息 JSON 配置（角色轨 / 时间块 / 推进设置；也可在图形时间轴里改）
                    <textarea data-wg-field="scheduleConfig" rows="14" spellcheck="false" style="font-family:ui-monospace,Consolas,monospace;font-size:12px;white-space:pre">${esc(scShown)}</textarea></label>`;
        }
        const isHome = w.type === 'homemap';
        const isPair = w.type === 'pairstage';
        const isNode = w.type === 'nodemap';
        const isRule = w.type === 'rules';
        const isSchedule = w.type === 'schedule';
        const showThr = isThresholdWidgetType(w.type);
        const mapList = Array.isArray(w.mapTriggers) ? w.mapTriggers : [];
        const sendList = (Array.isArray(w.sendTriggers) && w.sendTriggers.length) ? w.sendTriggers : (Array.isArray(w.thresholds) ? w.thresholds : []);
        const thrSection = showThr
            ? `<div class="mari-wg-ed-thr-wrap map">
                <div class="mari-wg-ed-thr-head"><b>👁 地图事件触发（条件满足只改地图，不发给模型）</b><button type="button" data-wg-ed-addmap="1">+ 新增地图事件</button></div>
                <div class="mari-wg-ed-thrs mari-wg-ed-thrs-map">${mapList.length ? mapList.map(t => mapTriggerRowHtml(w, t)).join('') : '<div class="mari-hint">还没有地图事件。例：暴露风险 ≥ 70 → 最近角色到窥视点偷看；或怀疑值 ≥ 60 → 王建国移动到走廊；或危险值 ≥ 80 → 把另一个控件加 10。只改变地图 / 控件状态，不调用模型。</div>'}</div>
                <div class="mari-hint">条件满足时程序立刻在地图上执行：角色移动到房间 / 到窥视点偷看（自动把对方房间设为玩家所在房间，留空即可）/ 改另一个控件。提示词或角色回复请写进下面的「发送触发」。</div>
            </div>
            <div class="mari-wg-ed-thr-wrap send">
                <div class="mari-wg-ed-thr-head"><b>📨 发送触发（条件满足才把提示词发给大模型）</b><button type="button" data-wg-ed-addsend="1">+ 新增发送触发</button></div>
                <div class="mari-wg-ed-thrs mari-wg-ed-thrs-send">${sendList.length ? sendList.map(t => sendTriggerRowHtml(w, t)).join('') : '<div class="mari-hint">还没有发送触发。条件为 true 时才会把文本框里的提示词发给模型（扮演模式可按勾选自动续写；主持模式在主持人下一轮注入）。提示词可用 {{value}} 当前值、{{threshold}} 阈值、{{opLabel}} 比较符、{{widgetLabel}} 控件名、{{boundChar}} 绑定角色 占位符。</div>'}</div>
                <div class="mari-hint">条件变回不满足后才会再次触发。${scope === 'preset' ? '预置库会保存两类触发模板；绑定角色等会话信息创建后再填。' : ''}</div>
            </div>`
            : '';
        const isPinnedMap = isHome || isNode || isRule || isPair;
        const charNames = scope === 'preset' || isRule ? [] : (() => {
            const set = new Set();
            const st = lastState || {};
            for (const c of ((st.hud && st.hud.chars) || [])) if (c && c.name) set.add(String(c.name));
            for (const c of ((st.roster && st.roster.members) || [])) if (c && c.name) set.add(String(c.name));
            return Array.from(set).slice(0, 30);
        })();
        const boundCharField = (scope !== 'preset' && !isRule)
            ? `<label>绑定角色（可选；发送触发器的 who.mode="bound" 会读它）<input type="text" data-wg-field="boundChar" list="mari-wg-bound-chars" value="${esc(w.boundChar || '')}" placeholder="例如：王秀兰"><datalist id="mari-wg-bound-chars">${charNames.map(n => `<option value="${esc(n)}">`).join('')}</datalist></label>`
            : '';
        const promptPlaceholder = isHome
            ? '留空 = 仅用内置说明：用 [char: who="角色名", location="房间名"] 更新角色所在房间、[time: location="房间名"] 切换玩家位置'
            : isPair
                ? '双人姿势控件只展示当前姿势，不需要用提示词更新；这里可以留一句给模型看的说明（例如：两人正拥抱在一起）。'
                : isSchedule
                ? '天气 / 作息模板：支持 {{time}} 当前时间、{{step}} 推进、{{noise}} 动静、{{present}} 在场、{{char_schedules}} 角色快照、{{upcoming_events}} 即将触发、{{deviations}} 偏差；留空 = 使用内置默认模板'
                : isNode
                ? '留空 = 仅用内置说明：用 [map_update: new_location="地点名", connected_to="相邻地点", node_emoji="📍"] 补全并连接地点'
                : '写给主持人 / 模型看的说明：这个控件代表什么、什么时候更新、归零 / 危险 / 达到阈值会触发什么剧情。开局前可在开始画面「🧩 HUD 控件提示词」里看和改，开局后每回合都会随控件发给主持人。留空 = 只用上面的内置更新规则';
        return `<div class="mari-wg-ed-grid">
                ${isNew ? `<label>控件类型<select data-wg-type>${typeOpts}</select></label>` : ''}
                <label>标题<input type="text" data-wg-field="label" value="${esc(w.label || '')}" placeholder="${isNew ? '例如：好感 / 风险值 / 家庭户型图' : ''}"></label>
                <label>图标（一个 emoji）<input type="text" data-wg-field="icon" value="${esc(w.icon || '')}"></label>
                ${isPinnedMap ? '' : `<label>位置<select data-wg-field="position">${posOpts}</select></label>`}
                <label>主题色（#hex，可留空）<input type="text" data-wg-field="accent" value="${esc(w.accent || '')}" placeholder="#e05a8a"></label>
                ${boundCharField}
            </div>
            <div class="mari-wg-ed-grid">${extra}</div>
            ${thrSection}
            ${isSchedule ? `<datalist id="mari-wg-thr-sched-fields"><option value="noise"><option value="maxNoise"><option value="totalNoise"><option value="deviations"><option value="conflicts"><option value="minutesToNext"><option value="events"></datalist>` : ''}
            ${isRule ? '' : `<div class="mari-wg-ed-grid">
                <label>提示词（这个控件的生成 / 运行逻辑；预置控件在「管理预置控件」和创建向导里看和改，会话控件在开始画面「🧩 HUD 控件提示词」里看和改；开局和之后每回合都会随控件发给主持人；删除控件时一起移除）
                    <textarea rows="${isSchedule ? 9 : 4}" data-wg-field="prompt" placeholder="${esc(promptPlaceholder)}">${esc(w.prompt || '')}</textarea></label>
            </div>`}`;
    }
    function presetWidgetList() {
        if (!Array.isArray(settings.presetWidgets)) settings.presetWidgets = [];
        return settings.presetWidgets;
    }
    function openWidgetEditor(id, scope = 'chat') {
        if (!settings.enabled) return;
        const isPreset = scope === 'preset';
        if (!isPreset && !lastState) return;
        const list = isPreset ? presetWidgetList() : ((lastState.hud && lastState.hud.widgets) || []);
        const w = list.find(x => x.id === id);
        if (!w) return;
        const ed = ensureEditor();
        ed.dataset.wid = id;
        ed.dataset.scope = isPreset ? 'preset' : 'chat';
        ed.dataset.isNew = '0';
        ed.dataset.wtype = w.type;
        ed.hidden = false;
        const delBtn = ed.querySelector('[data-wg-ed-del]');
        if (delBtn) delBtn.style.display = '';
        ed.querySelector('#mari-wg-editor-title').textContent = `${isPreset ? '编辑预置控件' : '编辑控件'} · ${w.label || w.id}`;
        ed.querySelector('#mari-wg-editor-body').innerHTML = widgetEditorHtml(w, false, scope);
        if (editorDrag) editorDrag.restore();
    }
    function openNewWidgetEditor(type = 'stat_block', scope = 'chat') {
        const isPreset = scope === 'preset';
        if (!settings.enabled || (!isPreset && !lastState)) return;
        const ed = ensureEditor();
        ed.dataset.wid = '';
        ed.dataset.scope = isPreset ? 'preset' : 'chat';
        ed.dataset.isNew = '1';
        ed.dataset.wtype = type;
        ed.hidden = false;
        const delBtn = ed.querySelector('[data-wg-ed-del]');
        if (delBtn) delBtn.style.display = 'none';
        ed.querySelector('#mari-wg-editor-title').textContent = isPreset ? '新增预置 HUD 控件' : '新增 HUD 控件';
        ed.querySelector('#mari-wg-editor-body').innerHTML = widgetEditorHtml(blankWidget(type), true, scope);
        if (editorDrag) editorDrag.restore();
    }
    function closeWidgetEditor() {
        if (!editorEl) return;
        editorEl.hidden = true;
        editorEl.dataset.wid = '';
        editorEl.dataset.isNew = '0';
        editorEl.dataset.scope = '';
    }

    // ── 🧩 HUD 控件提示词列表（开局前「开始画面」就能打开，和控件编辑器共用同一个 prompt 字段）──
    const WIDGET_TYPE_ZH = { progress_bar: '进度条', gauge: '仪表', relationship_meter: '关系条', counter: '计数器', stat_block: '数值块', list: '清单', inventory_grid: '背包', timer: '倒计时', homemap: '家庭户型图', nodemap: '节点地图', rules: '事件规则', pairstage: '双人姿势', schedule: '作息调度台' };
    let widgetListModal = null;
    let widgetListDrag = null;

    function widgetListRowsHtml() {
        const widgets = (lastState && lastState.hud && lastState.hud.widgets) || [];
        if (!widgets.length) return '<div class="mari-hint">当前世界还没有 HUD 控件。点右下角「＋ 新增控件」或在向导里让 AI 生成。</div>';
        return widgets.map(w => {
            const prompt = String(w.prompt || '').trim();
            if (w.type === 'rules') {
                return `<div class="mari-hud-prompt-item" data-wl-id="${esc(w.id || '')}">
                    <div class="mari-hud-prompt-head">
                        <b>${esc((w.icon || '⚡') + ' ' + (w.label || w.id))}</b>
                        <em>事件规则 · 阈值触发器（HUD 显示触发状态与进度，后台执行）</em>
                        <span style="flex:1"></span>
                        <button type="button" data-wl-edit="${esc(w.id || '')}" title="打开完整控件编辑框修改事件规则 JSON">✎ 完整编辑</button>
                    </div>
                    <div class="mari-hint">触发条件（when）→ 目标（who）→ 动作（actions）全部在「完整编辑」的事件规则 JSON 里；这里不再重复一份提示词。</div>
                </div>`;
            }
            return `<div class="mari-hud-prompt-item" data-wl-id="${esc(w.id)}">
                <div class="mari-hud-prompt-head">
                    <b>${esc((w.icon || '') + ' ' + (w.label || w.id))}</b>
                    <em>${esc(WIDGET_TYPE_ZH[w.type] || w.type || '')}${prompt ? '' : ' · 还没有提示词（当前只用内置更新规则）'}</em>
                    <span style="flex:1"></span>
                    <button type="button" data-wl-edit="${esc(w.id)}" title="打开完整控件编辑框（标题 / 数值 / 提示词等）">✎ 完整编辑</button>
                </div>
                <textarea rows="3" data-wl-prompt="${esc(w.id)}" placeholder="写这个控件的生成 / 运行逻辑：它代表什么、什么时候更新、归零 / 危险 / 达到阈值会触发什么剧情">${esc(w.prompt || '')}</textarea>
                <div class="mari-hud-prompt-actions">
                    <button type="button" class="primary" data-wl-save="${esc(w.id)}">保存提示词</button>
                </div>
            </div>`;
        }).join('');
    }

    function refreshWidgetListModal() {
        if (!widgetListModal || !widgetListModal.isConnected) return;
        const box = widgetListModal.querySelector('#mari-hud-list-body');
        if (!box) return;
        const top = box.scrollTop;
        box.innerHTML = widgetListRowsHtml();
        box.scrollTop = top;
    }

    function closeWidgetList() {
        if (!widgetListModal) return;
        try { widgetListModal.remove(); } catch (_) { /* ignore */ }
        widgetListModal = null;
        widgetListDrag = null;
    }

    function openWidgetList() {
        if (!settings.enabled) return;
        if (!lastState) { showToast('还没有 Marinara 世界，先创建或打开一个会话'); return; }
        closeWidgetList();
        const modal = document.createElement('div');
        modal.id = 'mari-hud-list-modal';
        modal.innerHTML = `<div class="mari-presets-card mari-hud-list-card" role="dialog" aria-label="HUD 控件提示词">
            <div class="mari-presets-card-head">
                <b>🧩 HUD 控件提示词（开局前可看可改；开局和之后每回合都会随控件发给主持人）</b>
                <div class="mari-presets-card-btns">
                    <button type="button" data-wl-close>✕ 关闭</button>
                </div>
            </div>
            <div class="mari-hint">这里和控件的 ✎ 编辑框是同一个「提示词」字段：模型设计控件时的生成逻辑会写在这里，不满意直接改；开局前改好，开场就会按新说明演；中途改了下一回合立即生效。点「✎ 完整编辑」还能改标题、数值等。</div>
            <div class="mari-presets-card-body" id="mari-hud-list-body">${widgetListRowsHtml()}</div>
        </div>`;
        document.body.appendChild(modal);
        widgetListModal = modal;
        widgetListDrag = makeDraggable(modal.querySelector('.mari-presets-card-head'), modal.querySelector('.mari-hud-list-card'), 'mari.winpos.hudlist');
        widgetListDrag.restore();
        const onKey = (e) => { if (e.key === 'Escape') { document.removeEventListener('keydown', onKey, true); closeWidgetList(); } };
        document.addEventListener('keydown', onKey, true);
        modal.addEventListener('click', async (e) => {
            if (e.target === modal || e.target.closest('[data-wl-close]')) { closeWidgetList(); return; }
            const editBtn = e.target.closest('[data-wl-edit]');
            if (editBtn) { openWidgetEditor(editBtn.dataset.wlEdit); return; }
            const saveBtn = e.target.closest('[data-wl-save]');
            if (saveBtn) {
                const id = saveBtn.dataset.wlSave;
                const widgets = (lastState && lastState.hud && lastState.hud.widgets) || [];
                const item = modal.querySelector(`.mari-hud-prompt-item[data-wl-id="${CSS.escape(id)}"]`);
                const ta = item && item.querySelector('[data-wl-prompt]');
                if (!ta) return;
                const nextPrompt = String(ta.value || '').trim().slice(0, 2000);
                const next = widgets.map(w => w.id === id ? Object.assign({}, w, { prompt: nextPrompt }) : w);
                saveBtn.disabled = true;
                try {
                    if (handlers.saveWidgets) await handlers.saveWidgets(next);
                    refreshWidgetListModal();
                    showToast('提示词已保存');
                } catch (err) {
                    saveBtn.disabled = false;
                    showToast('Marinara: ' + (err && err.message ? err.message : err));
                }
            }
        });
    }

    async function deleteWidgetEditor() {
        const id = editorEl && editorEl.dataset.wid;
        const scope = editorEl && editorEl.dataset.scope === 'preset' ? 'preset' : 'chat';
        if (!id) return;
        if (scope === 'preset') {
            const next = presetWidgetList().filter(w => w.id !== id);
            closeWidgetEditor();
            try {
                if (handlers.savePresetWidgets) await handlers.savePresetWidgets(next);
                showToast('预置控件已删除（创建世界时也不会再出现）');
            } catch (err) { showToast('Marinara: ' + (err && err.message ? err.message : err)); }
            return;
        }
        if (!lastState) return;
        const all = (lastState.hud && lastState.hud.widgets) || [];
        const removed = all.find(w => w.id === id);
        const next = all.filter(w => w.id !== id);
        if (removed && removed.type === 'homemap' && next.some(w => w && w.type === 'rules') && (!lastState || lastState.mode !== 'game')) {
            showToast('扮演模式的事件规则依赖家庭户型图，请先删除事件规则控件再删户型图（或切到主持模式后删除）');
            return;
        }
        closeWidgetEditor();
        try {
            if (handlers.saveWidgets) await handlers.saveWidgets(next);
            refreshWidgetListModal();
            // 删掉地图类控件后关掉旧的兼容开关，避免又被旧逻辑重新显示出来
            if (removed && (removed.type === 'homemap' || removed.type === 'nodemap' || removed.type === 'rules')) {
                const flagKey = removed.type === 'homemap' ? 'hudHomeMap' : removed.type === 'nodemap' ? 'hudNodeMap' : 'hudRuleEngine';
                if (settings[flagKey] !== false) {
                    settings[flagKey] = false;
                    await handlers.saveSettings();
                    if (lastState) applyHud(lastState);
                    if (handlers.refreshGameUI) handlers.refreshGameUI();
                }
            }
            showToast('控件和它的提示词已删除');
        } catch (err) { showToast('Marinara: ' + (err && err.message ? err.message : err)); }
    }
    async function addPresetWidget(kind) {
        if (!settings.enabled || !lastState) { showToast('先进入一个 Marinara 会话，再添加 HUD 控件'); return; }
        let presets = {};
        for (const p of defaultPresetWidgets()) presets[String(p.id || '').replace(/^preset_/, '')] = p;
        const def = presets[kind];
        if (!def) return;
        const widgets = (lastState.hud && lastState.hud.widgets) || [];
        if (widgets.length >= 12) { showToast('HUD 控件最多 12 个，先删掉不用的'); return; }
        if (def.type === 'homemap' && widgets.some(w => w.type === 'homemap')) { showToast('已经有 HUD 家庭户型图控件了，点 ✎ 改它的 JSON / 提示词就行'); return; }
        if (def.type === 'nodemap' && widgets.some(w => w.type === 'nodemap')) { showToast('已经有节点地图控件了，点 ✎ 改它的提示词就行'); return; }
        if (def.type === 'rules' && widgets.some(w => w.type === 'rules')) { showToast('已经有事件规则控件了，点 ✎ 改它的规则 JSON 就行'); return; }
        if (def.type === 'schedule' && widgets.some(w => w.type === 'schedule')) { showToast('已经有作息调度台控件了，点「展开调度台」编辑时间轴就行'); return; }
        if (def.type === 'rules') {
            const mapW = widgets.find(w => w && w.type === 'homemap');
            if (!mapW && lastState.mode !== 'game') { showToast('扮演模式的事件规则依赖家庭户型图：请先添加 / 勾选 HUD 家庭户型图控件再添加事件规则（主持模式可不用地图）'); return; }
        }
        const w = Object.assign(blankWidget(def.type), def);
        w.id = newWidgetId(def.type);
        w.config = {};
        if (def.type === 'homemap') { w.homeMapConfig = def.homeMapConfig || ''; settings.hudHomeMap = true; try { await handlers.saveSettings(); } catch (_) { /* ignore */ } }
        if (def.type === 'nodemap') { settings.hudNodeMap = true; try { await handlers.saveSettings(); } catch (_) { /* ignore */ } }
        if (def.type === 'rules') {
            const mapW = widgets.find(x => x && x.type === 'homemap');
            w.ruleConfig = def.ruleConfig || '';
            w.mapWidgetId = mapW ? String(mapW.id) : '';
            settings.hudRuleEngine = true;
            try { await handlers.saveSettings(); } catch (_) { /* ignore */ }
        }
        if (def.type === 'schedule') {
            const cfg = resolveScheduleCharactersForState(def.scheduleConfig || SCHEDULE_DEFAULT_CONFIG, lastState);
            w.scheduleConfig = JSON.stringify(cfg, null, 2);
            w.prompt = def.prompt || SCHEDULE_DEFAULT_PROMPT;
            w.config = { scheduleConfig: w.scheduleConfig };
        }
        try {
            if (handlers.saveWidgets) await handlers.saveWidgets(widgets.concat(w));
            showToast(w.type === 'schedule' ? '已添加作息调度台：已自动套用当前会话角色与默认作息，点卡片「展开调度台 ⛶」可改时间轴（不配也能直接用）' : `已添加控件：${w.label}`);
        } catch (err) { showToast('Marinara: ' + (err && err.message ? err.message : err)); }
    }
    async function saveWidgetEditor() {
        const ed = editorEl;
        const scope = ed && ed.dataset.scope === 'preset' ? 'preset' : 'chat';
        if (!ed || (scope !== 'preset' && !lastState)) return;
        const id = ed.dataset.wid;
        const widgets = scope === 'preset' ? presetWidgetList() : ((lastState.hud && lastState.hud.widgets) || []);
        const isNew = ed.dataset.isNew === '1';
        const idx = isNew ? -1 : widgets.findIndex(x => x.id === id);
        if (!isNew && idx < 0) { closeWidgetEditor(); return; }
        const body = ed.querySelector('#mari-wg-editor-body');
        const bodyType = body.querySelector('[data-wg-type]');
        const orig = isNew ? blankWidget(bodyType ? bodyType.value : (ed.dataset.wtype || 'counter')) : widgets[idx];
        const val = k => {
            const el = body.querySelector(`[data-wg-field="${k}"]`);
            return el ? String(el.value || '').trim() : '';
        };
        const next = JSON.parse(JSON.stringify(orig));
        if (isNew) {
            next.id = newWidgetId(next.type);
            next.label = val('label') || '新控件';
            next.icon = val('icon') || '📊';
            if (widgets.some(w => w.id === next.id)) next.id = newWidgetId(next.type);
        } else {
            next.label = val('label') || next.label;
            next.icon = val('icon');
        }
        next.position = val('position') === 'hud_right' ? 'hud_right' : 'hud_left';
        next.accent = val('accent');
        next.prompt = body.querySelector('[data-wg-field="prompt"]') ? val('prompt').slice(0, 2000) : String(next.prompt || '');
        next.config = Object.assign({}, next.config || {});
        if (isThresholdWidgetType(next.type)) {
            next.mapTriggers = readMapTriggerRows(body);
            next.sendTriggers = readSendTriggerRows(body);
            next.thresholds = next.sendTriggers;
            if (next.config) { delete next.config.mapTriggers; delete next.config.sendTriggers; delete next.config.thresholds; }
        } else {
            next.mapTriggers = [];
            next.sendTriggers = [];
            next.thresholds = [];
            if (next.config) { delete next.config.mapTriggers; delete next.config.sendTriggers; delete next.config.thresholds; }
        }
        if (next.type !== 'rules' && scope !== 'preset' && body.querySelector('[data-wg-field="boundChar"]')) {
            next.boundChar = val('boundChar').slice(0, 60);
            next.config.boundChar = next.boundChar;
        } else if (next.type !== 'rules' && scope === 'preset') {
            next.boundChar = '';
            delete next.config.boundChar;
        }
        if (next.type === 'rules') {
            next.mapTriggers = [];
            next.sendTriggers = [];
            next.thresholds = [];
            if (next.config) { delete next.config.mapTriggers; delete next.config.sendTriggers; delete next.config.thresholds; }
            next.ruleConfig = val('ruleConfig');
            if (scope !== 'preset') {
                const maps = widgets.filter(w => w && w.type === 'homemap');
                const isGameMode = !!(lastState && lastState.mode === 'game');
                if (!maps.length && !isGameMode) { showToast('扮演模式的事件规则依赖家庭户型图：请先添加 HUD 家庭户型图控件再保存（主持模式可不用地图）'); return; }
                const chosenMapId = val('mapWidgetId');
                if (isGameMode) {
                    // 主持模式：地图可选；没选或会话里没有地图就留空
                    const chosenMap = chosenMapId ? maps.find(m => String(m.id) === chosenMapId) : null;
                    next.mapWidgetId = chosenMap ? String(chosenMap.id) : '';
                    if (next.mapWidgetId) next.config.mapWidgetId = next.mapWidgetId; else delete next.config.mapWidgetId;
                } else {
                    const chosenMap = chosenMapId ? maps.find(m => String(m.id) === chosenMapId) : maps[0];
                    if (!chosenMap) { showToast('所选作用地图不存在，请重新选择当前会话里的家庭户型图'); return; }
                    next.mapWidgetId = String(chosenMap.id);
                    next.config.mapWidgetId = next.mapWidgetId;
                }
            } else {
                next.mapWidgetId = '';
                if (next.config) delete next.config.mapWidgetId;
            }
            if (next.ruleConfig) {
                try {
                    const obj = JSON.parse(next.ruleConfig);
                    if (!obj || !Array.isArray(obj.rules)) throw new Error('需要包含 rules 数组');
                    for (const r of obj.rules) {
                        if (!r || typeof r !== 'object') throw new Error('rules 里每一项必须是对象');
                        if (!r.when || typeof r.when !== 'object') throw new Error(`规则「${r.name || r.id || '?'}」缺少 when`);
                        if (!Array.isArray(r.actions) || !r.actions.length) throw new Error(`规则「${r.name || r.id || '?'}」缺少 actions`);
                    }
                } catch (err) {
                    showToast('事件规则 JSON 格式不对：' + err.message);
                    return;
                }
            }
            next.config.ruleConfig = next.ruleConfig;
            next.position = 'hud_right';
        } else if (next.type === 'homemap') {
            let hmText = val('homeMapConfig');
            if (body.querySelector('[data-hm-peep-list]')) hmText = hmApplyPeepRows(hmText, body);
            next.homeMapConfig = hmText;
            if (next.homeMapConfig) {
                try {
                    const obj = JSON.parse(next.homeMapConfig);
                    if (!obj || !Array.isArray(obj.rooms) || !obj.rooms.length) throw new Error('缺少 rooms 数组');
                } catch (err) {
                    showToast('户型配置 JSON 格式不对（需要包含 rooms 数组）：' + err.message);
                    return;
                }
            }
            next.config.homeMapConfig = next.homeMapConfig;
            next.position = 'hud_left';
        } else if (next.type === 'schedule') {
            let scText = val('scheduleConfig');
            if (!scText) scText = JSON.stringify(resolveScheduleCharactersForState(SCHEDULE_DEFAULT_CONFIG, lastState), null, 2);
            try {
                const obj = JSON.parse(scText);
                if (!obj || !Array.isArray(obj.characters) || !obj.characters.length) throw new Error('需要包含非空 characters 数组');
            } catch (err) {
                showToast('作息 JSON 格式不对：' + err.message);
                return;
            }
            next.scheduleConfig = scText;
            next.config.scheduleConfig = scText;
            next.position = 'hud_left';
            if (!next.icon) next.icon = '🕒';
        } else if (next.type === 'pairstage') {
            next.actorA = (val('actorA') || '').trim().slice(0, 40);
            next.actorB = (val('actorB') || '').trim().slice(0, 40);
            const poseSel = body.querySelector('[data-wg-field="pose"]');
            if (poseSel) {
                next.pose = String(poseSel.value || DEFAULT_PAIR_CFG.pose).slice(0, 60);
                const opt = poseSel.options[poseSel.selectedIndex];
                next.poseLabel = String((opt && opt.dataset.label) || pairPoseName(next.pose) || next.pose).slice(0, 40);
            } else {
                next.pose = next.pose || DEFAULT_PAIR_CFG.pose;
            }
            next.position = 'hud_left';
        } else if (next.type === 'progress_bar' || next.type === 'gauge' || next.type === 'relationship_meter') {
            const v = Number(val('value'));
            next.value = Number.isFinite(v) ? v : 0;
            const m = Number(val('max'));
            next.max = Number.isFinite(m) && m > 0 ? m : 100;
            const db = val('dangerBelow');
            next.dangerBelow = db === '' ? null : (Number.isFinite(Number(db)) ? Number(db) : null);
            Object.assign(next.config, { value: next.value, max: next.max, dangerBelow: next.dangerBelow });
            if (next.type === 'relationship_meter') {
                next.milestones = val('milestones').split(/\r?\n/).map(line => line.trim()).filter(Boolean).map(line => {
                    const m2 = /^([^=:：]+)[=:：](.+)$/.exec(line);
                    if (!m2) return null;
                    const at = Number(m2[1].trim());
                    if (!Number.isFinite(at)) return null;
                    return { at, label: m2[2].trim().slice(0, 60) };
                }).filter(Boolean);
                next.config.milestones = next.milestones;
            }
        } else if (next.type === 'counter') {
            next.count = Math.round(Number(val('count')) || 0);
            next.config.count = next.count;
        } else if (next.type === 'timer') {
            next.seconds = Math.max(0, Math.round(Number(val('seconds')) || 0));
            const cb = body.querySelector('[data-wg-field="running"]');
            next.running = !!(cb && cb.checked);
            Object.assign(next.config, { seconds: next.seconds, running: next.running });
        } else if (next.type === 'list') {
            next.items = val('items').split(/\r?\n/).map(s => s.trim()).filter(Boolean).slice(0, 8);
            next.config.items = next.items;
        } else if (next.type === 'stat_block') {
            const stats = [];
            body.querySelectorAll('.mari-wg-ed-stat').forEach(row => {
                const name = (row.querySelector('[data-sf="name"]')?.value || '').trim();
                const raw = (row.querySelector('[data-sf="value"]')?.value || '').trim();
                if (!name) return;
                const v = (raw !== '' && /^-?\d+(\.\d+)?$/.test(raw)) ? Number(raw) : raw;
                stats.push({ name: name.slice(0, 60), value: v });
            });
            const hints = {};
            val('valueHints').split(/\r?\n/).map(s => s.trim()).filter(Boolean).forEach(line => {
                const m2 = /^([^=:：]+)[=:：](.+)$/.exec(line);
                if (m2) hints[m2[1].trim().slice(0, 60)] = m2[2].trim().slice(0, 200);
            });
            next.stats = stats;
            next.valueHints = hints;
            Object.assign(next.config, { stats, valueHints: hints });
        } else if (next.type === 'inventory_grid') {
            next.slots = Math.max(1, Math.min(16, Math.round(Number(val('slots')) || 8)));
            next.categories = val('categories').split(/[,，\r\n]+/).map(s => s.trim()).filter(Boolean).slice(0, 12);
            next.contents = val('contents').split(/\r?\n/).map(s => s.trim()).filter(Boolean).map(line => {
                const parts = line.split('|').map(x => x.trim());
                if (!parts[0]) return null;
                return { name: parts[0].slice(0, 80), quantity: Math.max(1, Math.round(Number(parts[1]) || 1)), slot: (parts[2] || '').slice(0, 40) };
            }).filter(Boolean).slice(0, 30);
            Object.assign(next.config, { slots: next.slots, categories: next.categories, contents: next.contents });
        }
        if (scope === 'preset') {
            if (isNew) next.enabled = true;
            else next.enabled = orig.enabled !== false;
        }
        const nextWidgets = idx < 0 ? widgets.concat(next) : widgets.map((x, i) => i === idx ? next : x);
        closeWidgetEditor();
        if (scope === 'preset') {
            try {
                if (handlers.savePresetWidgets) await handlers.savePresetWidgets(nextWidgets);
                showToast(idx < 0 ? `已新增预置控件：${next.label}（创建世界前记得勾选它）` : '预置控件已保存');
            } catch (err) { showToast('Marinara: ' + (err && err.message ? err.message : err)); }
            return;
        }
        try {
            if (handlers.saveWidgets) await handlers.saveWidgets(nextWidgets);
            refreshWidgetListModal();
            showToast(idx < 0 ? `已新增控件：${next.label}` : '控件已保存');
        } catch (err) { showToast('Marinara: ' + (err && err.message ? err.message : err)); }
    }

    const modeBtn = bar.querySelector('#mari-mode-btn');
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
    function pairPoseOptionsHtml(selected, extraLabel = '') {
        const still = PAIR_POSES.filter(p => !p.motion);
        const moving = PAIR_POSES.filter(p => p.motion);
        const opt = p => `<option value="${esc(p.key)}" data-label="${esc(p.name)}" ${p.key === selected ? 'selected' : ''}>${esc(p.name)}</option>`;
        const extra = selected && !PAIR_POSES.some(p => p.key === selected)
            ? opt({ key: selected, name: extraLabel || selected }) : '';
        return extra
            + `<optgroup label="静态姿势">${still.map(opt).join('')}</optgroup>`
            + (moving.length ? `<optgroup label="双人运动（动态循环）">${moving.map(opt).join('')}</optgroup>` : '');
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
            if (!pt || pt === DEFAULT_WIDGET_PROMPTS.stat_block) {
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

function renderHud(state, events) {
    const a = state.active || {};
    const rulesetName = zhRulesetName(state.ruleset?.name || 'Marinara d20 核心规则');
    const heatLabel = { plain: '清汤', warm: '暧昧', adult: '成人向', intense: '浓烈' }[state.world?.heat || 'adult'] || '成人向';
    const roster = state.roster || {};
    const rosterHtml = roster.isGroup && (roster.members || []).length
        ? `<div class="mari-roster"><b>群聊 · ${esc(roster.groupName || '未命名')}</b><span>${roster.members.length} 位角色</span><div class="mari-chips">${roster.members.map(m => `<span class="mari-chip">${esc(m.name)}</span>`).join('')}</div></div>`
        : '<div class="mari-roster"><b>单角色聊天</b><span>多角色同台请在酒馆里打开群聊</span></div>';
    const whispers = (state.journal?.whispers || []).slice(-6).reverse().map(w => `<div class="mari-row"><b>→ ${esc(w.target)}</b><span>${esc(w.text)}</span></div>`).join('');
    const chars = ((state.hud && state.hud.chars) || []).filter(c => c.present !== false).map(c =>
        `<div class="mari-row"><b>${esc(c.name)}${c.stage ? ` · ${esc(c.stage)}` : ''}</b><span>好感 ${clamp100(c.affection)} · 欲望 ${clamp100(c.desire)}${c.mood ? ` · ${esc(c.mood)}` : ''}${c.outfit ? ` · ${esc(c.outfit)}` : ''}</span></div>`
    ).join('');
    let __hidden = new Set();
    if (state && state.chatId) { try { JSON.parse(localStorage.getItem(`mari.hiddenWidgets.${state.chatId}`) || '[]').forEach(id => __hidden.add(String(id))); } catch (_) { /* ignore */ } }
    const widgets = ((state.hud && state.hud.widgets) || []).filter(w => w && w.type !== 'homemap' && w.type !== 'nodemap' && !__hidden.has(String(w.id))).map(w => {
        let summary = '';
        if (w.type === 'stat_block') summary = (w.stats || []).map(s => `${s.name} ${s.value}`).join(' / ');
        else if (w.type === 'list') summary = (w.items || []).join(' / ') || '（空）';
        else if (w.type === 'timer') summary = fmtTimer(w.seconds);
        else if (w.type === 'counter') summary = String(w.count ?? 0);
        else if (w.type === 'rules') { const st = ruleWidgetStatus(state, w); summary = st.active ? `已触发 ${st.primary && st.primary.valueText ? st.primary.valueText : ''}` : (st.primary ? `${st.primary.valueText} 待命` : '未配置'); }
        else if (w.type === 'schedule') { const ss = scheduleSnapshot(state, w); summary = `${ss.time.time} · 动静 ${ss.maxNoise}${ss.deviations.length ? ` · 偏差 ${ss.deviations.length}` : ''}`; }
        else summary = `${w.value ?? '—'}/${w.max ?? ''}`;
        return `<div class="mari-row"><b>${esc((w.icon || '') + ' ' + w.label)}</b><span>${esc(summary)}</span></div>`;
    }).join('');
    const party = state.diceEnabled ? ((state.party || []).map(p => {
        const pools = Object.entries(p.sheet?.pools || {}).map(([k, v]) => `${zhPool(k)} ${v.value}/${v.max}`).join(' · ');
        const cond = (p.sheet?.conditions || []).length ? ` <em>${esc(p.sheet.conditions.map(zhCondition).join('、'))}</em>` : '';
        return `<div class="mari-row"><b>${esc(p.name)}</b><span>${esc(pools)}${cond}</span></div>`;
    }).join('') || '<div class="mari-empty">队伍为空</div>') : '';
    const clocks = (state.clocks || []).map(c => `<div class="mari-row"><b>${esc(c.name)}</b><span>${c.now}/${c.size}</span></div>`).join('');
    const quests = (state.journal?.quests || []).map(q => `<div class="mari-row"><b>${q.done ? '✓ ' : ''}${esc(q.title || q)}</b><span>${esc(q.text || '')}</span></div>`).join('');
    const eventsHtml = (events || []).slice(-12).reverse().map(c => `
        <div class="mari-card ${esc(c.type)}">
            <div class="mari-card-title">${esc(c.title)}</div>
            <div class="mari-card-text">${esc(c.text)}</div>
            ${c.data && Array.isArray(c.data.choices) ? `<div class="mari-choices">${c.data.choices.map(ch => `<button data-mari-send="${esc(ch)}">${esc(ch)}</button>`).join('')}</div>` : ''}
        </div>
    `).join('');
    return `
        <div class="mari-hud-top">
            <div class="mari-pill">${esc(zhState(a.state || 'exploration'))}</div>
            <div class="mari-pill">${esc(state.world?.genre || '未定')} · ${esc(zhDifficulty(state.world?.difficulty || '普通'))}</div>
            <div class="mari-pill">尺度 ${esc(heatLabel)}</div>
            <div class="mari-pill">${state.diceEnabled ? '骰子：开' : '轻量主持'}</div>
        </div>
        <div class="mari-grid">
            <div>时间</div><div>${esc(`第 ${a.gameTime?.day || 1} 天 ${String(a.gameTime?.hour || 0).padStart(2, '0')}:${String(a.gameTime?.minute || 0).padStart(2, '0')}`)}</div>
            <div>天气</div><div>${esc(zhWeather(a.weather || '晴朗'))}</div>
            <div>地点</div><div>${esc(a.location || '—')}</div>
            ${state.diceEnabled ? `<div>规则</div><div>${esc(rulesetName)}</div>` : ''}
        </div>
        ${rosterHtml}
        ${chars ? `<div class="mari-section"><h4>在场角色追踪</h4>${chars}</div>` : ''}
        ${widgets ? `<div class="mari-section"><h4>HUD 数值</h4>${widgets}</div>` : ''}
        ${party ? `<div class="mari-section"><h4>队伍 / 属性（骰子模式）</h4>${party}</div>` : ''}
        ${whispers ? `<div class="mari-section"><h4>私语（仅目标角色知情）</h4>${whispers}</div>` : ''}
        ${clocks ? `<div class="mari-section"><h4>时钟</h4>${clocks}</div>` : ''}
        ${quests ? `<div class="mari-section"><h4>任务清单</h4>${quests}</div>` : ''}
        <div class="mari-section"><h4>本回合事件</h4>${eventsHtml || '<div class="mari-empty">暂无</div>'}</div>
        <div class="mari-section mari-quick">
            <button data-mari-action="checkpoint">检查点</button>
        </div>
    `;
}


const openSettingsGroups = new Set(['basic']);

function renderSettings(s, rulesets, state) {
    const gmPromptValue = (state && state.gmPrompt) || '';
    const diceOn = !!(state && state.diceEnabled === true);
    const options = rulesets.map(r => `<option value="${esc(r.id)}" ${s.rulesetId === r.id ? 'selected' : ''}>${esc(r.name)}${r.builtin ? '（内置）' : ''}</option>`).join('');
    const allWidgets = (state && state.hud && state.hud.widgets) || [];
    const hiddenSet = new Set();
    if (state && state.chatId) {
        try { JSON.parse(localStorage.getItem(`mari.hiddenWidgets.${state.chatId}`) || '[]').forEach(id => hiddenSet.add(String(id))); } catch (_) { /* ignore */ }
    }
    const widgetTypeZh = { progress_bar: '进度条', gauge: '仪表', relationship_meter: '关系条', counter: '计数器', stat_block: '数值块', list: '清单', inventory_grid: '背包', timer: '倒计时', homemap: '家庭户型图', nodemap: '节点地图', rules: '事件规则', pairstage: '双人姿势', schedule: '作息调度台' };
    const widgetRows = allWidgets.map(w => {
        const posText = w.type === 'homemap' ? '左上地图区·可拖' : w.type === 'nodemap' ? '左上地图区·可拖' : w.type === 'rules' ? '右侧·可拖（显示触发状态）' : (w.position === 'hud_right' ? '右侧·可拖' : '左下·可拖');
        const promptHint = String(w.prompt || '').trim();
        return `
        <div class="mari-hud-item">
            <label class="mari-hud-item-main">
                <input type="checkbox" data-hud-widget="${esc(w.id)}" ${hiddenSet.has(String(w.id)) ? '' : 'checked'}>
                <span>${esc((w.icon || '') + ' ' + (w.label || w.id))}</span>
                <em>${esc(widgetTypeZh[w.type] || w.type || '')} · ${esc(posText)}${promptHint ? ' · 有提示词' : ''}</em>
            </label>
            <button type="button" class="mari-hud-edit-btn" data-hud-edit="${esc(w.id)}" title="编辑这个控件（含提示词${w.type === 'homemap' ? '和户型 JSON' : w.type === 'rules' ? '和事件规则 JSON' : ''}）">✎</button>
        </div>`;
    }).join('');
    const group = (id, title, body, hint = '') => `<details class="mari-set-group" data-set-group="${id}" ${openSettingsGroups.has(id) ? 'open' : ''}><summary>${title}</summary><div class="mari-set-body">${hint ? `<div class="mari-hint">${hint}</div>` : ''}${body}</div></details>`;

    const basicBody = `
        <label><input type="checkbox" data-setting="enabled" ${s.enabled ? 'checked' : ''}> 🔌 总开关：启用 Marinara 全部功能（取消勾选 = 一键停用插件的一切界面与自动行为）</label>
        <label><input type="checkbox" data-setting="autoInject" ${s.autoInject ? 'checked' : ''}> 自动注入分层提示词（把当前世界 / 角色 / HUD 控件提示词等发给模型）</label>
        <label><input type="checkbox" data-setting="autoProcess" ${s.autoProcess ? 'checked' : ''}> 自动解析并执行回包标签（把模型回复里的标签执行并把正文清理干净）</label>`;

    const presetWidgets = Array.isArray(s.presetWidgets) ? s.presetWidgets : [];
    const presetRows = presetWidgets.map(w => {
        const pv = String(w.prompt || '').trim();
        return `<div class="mari-hud-item mari-preset-widget-item">
            <div class="mari-preset-widget-row">
                <span class="mari-preset-widget-title"><b>${esc((w.icon || '') + ' ' + (w.label || w.id))}</b><em>${esc(widgetTypeZh[w.type] || w.type || '')} · 点 ✎ 查看 / 修改</em></span>
                <button type="button" class="mari-hud-edit-btn" data-preset-widget-edit="${esc(w.id)}" title="查看 / 修改这个预置控件的标题、数值和生成逻辑（prompt）">✎</button>
            </div>
            <div class="mari-preset-widget-prompt">${esc(pv || '（还没有填写生成逻辑）')}</div>
        </div>`;
    }).join('');
    const presetWidgetsBody = `
        <div class="mari-hud-manager mari-preset-widgets-box">
            <div class="mari-presets-head">
                <b>🧩 预置 HUD 控件库（展示 / 查看 / 修改；创建世界时在向导里选择加入哪些）</b>
                <span style="display:flex;gap:6px;flex-wrap:wrap">
                    <button type="button" data-mari-action="preset-widgets">管理 / 新增 / 修改预置控件</button>
                </span>
            </div>
            <div class="mari-hint">这里只是控件库：展示每个预置控件的内容和它自己的运行逻辑（prompt），点 ✎ 查看 / 修改，或点右上角「管理 / 新增 / 修改预置控件」新增 / 删除。创建世界时在向导「世界」步骤勾选要加入哪些控件；勾选的会整份拼进生成提示词并原样加入新世界，没勾选或删除的不会出现。每个控件的「提示词」只决定这一个控件怎么运行。所有 HUD 控件共用的规则（每回合 [widget] 更新标签、建世界时怎么设计控件、怎么保留勾选的控件）已经集中放在「🎛 提示词预设 → HUD 控件」一处，不在这里重复。 <button type="button" data-mari-action="open-hud-presets">🎛 打开 HUD 控件相关提示词预设</button></div>
            <div class="mari-hud-list">${presetRows || '<div class="mari-hint">预置控件库现在是空的（被删光了）。可以点右上角「管理 / 新增 / 修改预置控件」重新添加，或打开已有 Marinara 聊天后用「从当前会话导入」把旧控件找回来；创建世界时在向导里勾选要加入的控件。</div>'}</div>
        </div>`;
    const hudBody = `
        <label><input type="checkbox" data-setting="showHud" ${s.showHud !== false ? 'checked' : ''}> 显示游戏 HUD（地图 / 数值 / 任务 / 角色卡片）</label>
        ${presetWidgetsBody}
        <div class="mari-hud-manager">
            <div class="mari-presets-head">
                <b>当前会话的 HUD 控件（选显示哪些 / 新增 / 编辑 / 删除 / 拖动位置）</b>
                <button type="button" data-mari-action="add-widget">＋ 新增控件</button>
            </div>
            <div class="mari-hint">点「＋ 新增控件」后可选择的控件类型里包含「🏠 HUD 家庭户型图」和「🗺 节点地图」。每个控件都能点 ✎ 编辑自己的标题、配置和「提示词」：提示词就是这个控件的生成 / 运行逻辑（代表什么、何时更新、归零 / 危险时怎么演），模型设计控件时会写在这里，开局前可在开始画面「🧩 HUD 控件提示词」里看和改，开局和之后每回合都会随控件发给主持人；新增控件会自动加上，删除控件时一起移除。所有控件都能按住标题栏拖到任意位置（位置按当前会话记住）。勾选 = 显示，取消勾选 = 只是隐藏（数据和存档保留）。</div>
            <div class="mari-hud-list">${widgetRows || '<div class="mari-hint">当前会话还没有 HUD 控件。点「＋ 新增控件」自己做一个，或在向导里让 AI 生成一套。进入已有主持会话时，旧版家庭户型图 / 节点地图会自动迁移成这里的控件。</div>'}</div>
            <div class="mari-hud-presets">
                <span>快捷添加：</span>
                <button type="button" data-mari-action="add-widget-preset" data-preset="homemap">🏠 家庭户型图</button>
                <button type="button" data-mari-action="add-widget-preset" data-preset="nodemap">🗺 节点地图</button>
                <button type="button" data-mari-action="add-widget-preset" data-preset="rules">⚡ 事件规则</button>
                <button type="button" data-mari-action="add-widget-preset" data-preset="bond">💗 好感 / 欲望</button>
                <button type="button" data-mari-action="add-widget-preset" data-preset="risk">⚠️ 风险值</button>
                <button type="button" data-mari-action="add-widget-preset" data-preset="timer">⏳ 倒计时</button>
                <button type="button" data-mari-action="add-widget-preset" data-preset="notes">📝 线索清单</button>
                <button type="button" data-mari-action="add-widget-preset" data-preset="bag">🎒 背包</button>
                <button type="button" data-mari-action="add-widget-preset" data-preset="schedule">🕒 作息调度台</button>
            </div>
        </div>
        <label>🕒 作息调度台 · AI 生成作息提示词（已填入当前生效模板，可直接在这里改并保存落盘；清空则回退内置默认。可用占位符：<code>{{world}}</code> <code>{{player}}</code> <code>{{characters}}</code> <code>{{map_label}}</code> <code>{{rooms}}</code> <code>{{current_time}}</code> <code>{{existing_schedule}}</code> <code>{{extra}}</code> <code>{{language}}</code>）
            <textarea data-setting="scheduleGenPrompt" rows="10" spellcheck="false">${esc(s.scheduleGenPrompt || SCHEDULE_GEN_DEFAULT_PROMPT)}</textarea></label>`;

    const uiBody = `
        <label>界面主题（言渊台皮肤：只换配色与光效，不影响功能；三套皮肤共用同一套控件）
            <select data-setting="uiTheme">${themeOptionsHtml(s.uiTheme)}</select></label>
        <label><input type="checkbox" data-setting="showPanel" ${s.showPanel ? 'checked' : ''}> 显示状态面板</label>
        <label><input type="checkbox" data-setting="showStage" ${s.showStage ? 'checked' : ''}> 显示舞台层（背景 / 立绘）</label>
        <label>舞台透明度 <input type="number" min="0.1" max="1" step="0.05" data-setting="stageOpacity" value="${s.stageOpacity}"></label>
        <label><input type="checkbox" data-setting="autoAssets" ${s.autoAssets !== false ? 'checked' : ''}> 每回合自动生成场景图 / 战斗场景 / 人物头像（免费文生图）</label>
        <label><input type="checkbox" data-setting="writeCardsToChat" ${s.writeCardsToChat ? 'checked' : ''}> 把数值变化卡写入聊天记录</label>
        <label><input type="checkbox" data-setting="showNextBar" ${s.showNextBar !== false ? 'checked' : ''}> 显示「下一步」按钮条（选项可点；主持模式另有「让主持人继续」）</label>
        <label><input type="checkbox" data-setting="gameScreen" ${s.gameScreen !== false ? 'checked' : ''}> 使用原版风格全屏游戏界面（逐段「下一步」+ 打字机 + 左上天数/地图 + 四角 HUD 图标 + 底部 记录/背包/战斗/自动播放；酒馆群聊仍负责记录历史）</label>
        <label>打字机速度（每 28ms 打出的字数，1~12）<input type="number" min="1" max="12" step="1" data-setting="typeSpeed" value="${Number(s.typeSpeed) || 1}"></label>
        <label>自动播放段落间隔（毫秒，默认 900）<input type="number" min="100" max="10000" step="100" data-setting="autoPlayDelay" value="${Number(s.autoPlayDelay) || 900}"></label>`;

    const gameOnly = state && state.mode === 'game';
    const roleplayOnly = state && state.mode === 'roleplay';
    const modeHint = '<div class="mari-hint">当前既不是主持模式也不是扮演模式；切到任一模式后会多出对应的回合指令选项。</div>';
    const gmBody = `
        ${gameOnly ? `
        <label><input type="checkbox" data-setting="gameAutoNarrate" ${s.gameAutoNarrate !== false ? 'checked' : ''}> 主持模式由主持人统一叙事（点选项 / 输入发送后只生成一条「旁白」回合，不走酒馆群聊的群发回复）</label>
        <label>主持回合回复长度（tokens，默认 4096；酒馆全局「回复长度」默认 300 会让推理模型答成空消息，这里会兜底提升）
            <input type="number" min="256" max="32768" step="256" data-setting="gameReplyTokens" value="${Number(s.gameReplyTokens) || 4096}"></label>
        <label><input type="checkbox" data-chat-flag="autoChoices" ${state.autoChoices !== false ? 'checked' : ''}> 每回合结尾要求主持人给「下一步」选项（关 = 不要求、没有选项按钮）</label>
        <label><input type="checkbox" data-chat-flag="lightDice" ${state.lightDice !== false ? 'checked' : ''}> 轻量主持也主动掷骰（无属性表，d20 对 DC，骰面直接显示在消息末尾）</label>
        <label><input type="checkbox" data-chat-flag="diceEnabled" ${diceOn ? 'checked' : ''}> 启用完整骰子检定与属性面板（进阶：属性 / 技能 / 背包 / 规则集）</label>
        <label><input type="checkbox" data-chat-flag="speakerLines" ${state.speakerLines !== false ? 'checked' : ''}> 原版台词行语法：[名字] [main|side|thought|whisper:目标|action] [表情]: 内容（全屏叙述界面按段显示 + 切立绘表情）</label>
        <label>台词行格式说明（发给主持人的 &lt;output_format&gt;，留空用内置默认；只作用于当前聊天）
            <textarea data-chat-text="speakerLineRules" rows="3" placeholder="留空 = 内置默认：叙述段 + 台词行 [Name] [main|side|whisper:Target|thought|action] [expression]: 内容">${esc(state.speakerLineRules || '')}</textarea></label>
        <label>「▶ 让主持人继续」时发给主持人的指令（留空用内置，存在本扩展设置里）
            <textarea data-setting="nextTurnPrompt" rows="3" placeholder="留空 = 内置指令：玩家没输入，请主持人按当前场景、角色动机和任务把剧情自然往下推一步，结尾给 [choices] 选项，不替玩家决策">${esc(s.nextTurnPrompt || '')}</textarea></label>
        <label>「点选项 / 玩家输入行动」时发给主持人的指令（留空用内置；支持 {{action}} 代表玩家这回合的行动/选择）
            <textarea data-setting="playerTurnPrompt" rows="3" placeholder="留空 = 内置：玩家本回合行动「{{action}}」——请主持人写这一行动的后果与在场角色的反应，该掷骰就掷骰，结尾给 [choices] 选项">${esc(s.playerTurnPrompt || '')}</textarea></label>
        <label>群聊主持模式的回合指令（改写酒馆自带的「只写某某的回复」提示；留空用内置，支持 {{char}}、{{world}}）
            <textarea data-setting="groupGmNudge" rows="3" placeholder="留空 = 内置：以主持人 GM 身份叙事，{{char}} 参演，照常输出标签/掷骰，结尾给 [choices] 选项">${esc(s.groupGmNudge || '')}</textarea></label>
        <label>全屏游戏界面「🗺 再生成一张地图」时发给主持人的指令（留空用内置：让主持人用 [map_update: …] 重绘当前区域节点地图）
            <textarea data-setting="mapRegenPrompt" rows="3" placeholder="留空 = 内置：先用一句旁白带过，再用 [map_update: new_location=… connected_to=… node_emoji=…] 补全并连接当前区域的地点，结尾给 [choices]">${esc(s.mapRegenPrompt || '')}</textarea></label>
        <label>全屏游戏界面「战斗」按钮发给主持人的指令（留空用内置：立刻引入一场符合题材 / 热度的战斗或冲突遭遇并 [state: combat]）
            <textarea data-setting="combatPrompt" rows="3" placeholder="留空 = 内置：不等待玩家行动，立刻在当前场景引入紧张遭遇（冲突 / 对峙 / 强势突进），用 [state: combat] 标记，结尾给 [choices]">${esc(s.combatPrompt || '')}</textarea></label>` : roleplayOnly ? `
        <label>扮演模式字数控制（最大输出 tokens，0 = 不限制，跟随酒馆 / 模型自己的回复长度；这里只管单次输出上限，不规定剧情写多少字——篇幅请写在下面的提示词里）
            <input type="number" min="0" max="32768" step="64" data-setting="roleplayReplyTokens" value="${Number.isFinite(Number(s.roleplayReplyTokens)) ? Number(s.roleplayReplyTokens) : 0}"></label>
        <label>扮演模式 · 玩家输入后的即时回应指令（留空用内置；支持 {{action}} 代表玩家刚说的话 / 做的事；会带上地图算出的每个角色感知卡）
            <textarea data-setting="roleplayTurnPrompt" rows="4" placeholder="留空 = 内置：只写能感知到玩家行动的角色，按提示词设定的篇幅与风格立刻给出反应，[角色名] [main] [表情]: 台词 格式，不替玩家行动">${esc(s.roleplayTurnPrompt || '')}</textarea></label>
        <label>扮演模式 ·「下一步 / 继续」时发给角色的指令（留空用内置）
            <textarea data-setting="roleplayContinuePrompt" rows="3" placeholder="留空 = 内置：无人行动时让离玩家最近或最紧张的角色做一个自主动作 / 反应，推进一小步；篇幅与风格由提示词决定">${esc(s.roleplayContinuePrompt || '')}</textarea></label>` : modeHint}
        <label>主持人自定义提示词（存在当前聊天里）
            <textarea id="mari-gm-prompt" rows="5" placeholder="留空使用内置主持人提示">${esc(gmPromptValue)}</textarea></label>
        <div class="mari-section">
            <button data-mari-action="save-gm">保存主持人提示词</button>
        </div>`;

    const logBody = `
        <div class="mari-llm-price">
            <label><input type="checkbox" data-setting="llmLogEnabled" ${s.llmLogEnabled !== false ? 'checked' : ''}> 记录大模型请求日志（「日志」页里看每次发给模型的内容、模型返回、tokens、花费）</label>
            <div class="mari-price-grid">
                <label>输入单价 · 未命中缓存（元 / 百万 tokens）
                    <input type="text" class="mari-price-input" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="0" data-setting="llmPriceIn" value="${Number(s.llmPriceIn) || 0}"></label>
                <label>输入单价 · 缓存命中（元 / 百万 tokens）
                    <input type="text" class="mari-price-input" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="0" data-setting="llmPriceCache" value="${Number(s.llmPriceCache) || 0}"></label>
                <label>输出单价（元 / 百万 tokens）
                    <input type="text" class="mari-price-input" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="0" data-setting="llmPriceOut" value="${Number(s.llmPriceOut) || 0}"></label>
            </div>
            <div class="mari-hint">填你用的模型在平台上的标价（元 / 百万 tokens），点一下框、改完自动保存（不用按回车）。「日志」里按估算 tokens 折算大约花了多少钱：输入里与上一次请求开头相同的部分算「缓存命中」，按缓存单价算；其余输入按未命中单价算；模型返回按输出单价算。三个都填 0 就只显示 tokens、不算钱。</div>
        </div>`;

    const presetsBody = `
        <div class="mari-presets">
            <div class="mari-presets-head">
                <b>提示词预设（发给模型的大段说明，全部可改、自动保存、默认中文）</b>
                <button data-mari-action="reset-all-presets" type="button">全部恢复默认</button>
            </div>
            <div class="mari-hint">改完点每项的「保存」立即生效（不用重启）；「恢复默认」只恢复这一项。带 {{占位符}} 的预设请保留占位符。和 HUD 控件有关的提示词全部集中在「HUD 控件」分组：每回合 [widget] 更新标签、建世界控件设计规则、控件 JSON 模板、勾选预置控件的保留规则；每个控件自己的运行逻辑仍在「🧩 HUD 控件与家庭户型图 → 预置控件库」里点 ✎ 改。</div>
            <div id="mari-prompt-presets"><div class="mari-hint">正在读取预设…</div></div>
        </div>`;

    const advBody = `
        <label>默认规则集 <select id="mari-ruleset-select">${options}</select></label>
        <div class="mari-section">
            <button data-mari-action="reset">清空当前聊天状态</button>
        </div>`;

    return `
        <div class="mari-settings">
            <div class="mari-hint">设置已按功能收起：点下面任意一栏展开；每栏只显示相关选项，不用再翻长页面找功能。</div>
            ${group('basic', '🔌 基础开关', basicBody)}
            ${group('hud', '🧩 HUD 控件与家庭户型图', hudBody, '家庭户型图、事件规则等现在都是 HUD 控件体系里的插件：新增 / 编辑 / 删除都在这里，配置与提示词跟着控件走；创建世界时选哪个才加哪个。')}
            ${group('ui', '🖥 界面与显示', uiBody)}
            ${group('gm', '🎮 主持、回合与提示词', gmBody)}
            ${group('prompts', '🎛 提示词预设', presetsBody)}
            ${group('log', '📊 大模型日志与费用', logBody)}
            ${group('adv', '⚙️ 规则与存档', advBody)}
        </div>
    `;
}