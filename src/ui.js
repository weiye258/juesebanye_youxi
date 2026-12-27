import { renderWorldPanel, renderPartyPanel, renderStagePanel, renderDirectorPanel, renderArchivePanel, renderLogPanel, renderLlmLogEntries } from './panels.js';
import { zhState, zhDifficulty, zhWeather, zhPool, zhCondition, zhRulesetName } from './zh.js';
import { renderHudHomeMap, defaultHudHomeMapJson } from './hudmap.js';

export const MODULE = 'marinara-engine';

export const DEFAULT_SETTINGS = {
    enabled: true,
    autoInject: true,
    autoProcess: true,
    showPanel: true,
    showHud: true,
    hudNodeMap: true,
    hudHomeMap: true,
    hudHomeMapConfig: '',
    showStage: false,
    stageOpacity: 0.55,
    autoAssets: true,
    showNextBar: true,
    gameAutoNarrate: true,
    gameReplyTokens: 4096,
    gameScreen: true,
    typeSpeed: 1,
    autoPlayDelay: 900,
    nextTurnPrompt: '',
    playerTurnPrompt: '',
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

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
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

export function renderWidgetBody(w, accent, icon) {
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

export function renderWidget(w) {
    const accent = w.accent || '#e05a8a';
    const icon = w.icon ? `${esc(w.icon)} ` : '';
    const collapsed = widgetCollapsed.has(w.id);
    const meterMeta = (w.type === 'progress_bar' || w.type === 'relationship_meter')
        ? `<b>${esc(w.value ?? 0)}/${esc(w.max ?? 100)}</b>` : '';
    return `<div class="mari-wg ${collapsed ? 'collapsed' : ''} ${w.type === 'gauge' ? 'mari-wg-gauge' : ''} ${w.type === 'timer' ? 'mari-wg-timer' : ''}" data-wg-id="${esc(w.id)}" data-wg-type="${esc(w.type)}">
        <div class="mari-wg-head">
            <div class="mari-wg-label"><span>${icon}${esc(w.label || w.id)}</span>${meterMeta}</div>
            <button class="mari-wg-btn" data-wg-toggle="${esc(w.id)}" title="折叠 / 展开">${collapsed ? '▸' : '▾'}</button>
            <button class="mari-wg-btn" data-wg-edit="${esc(w.id)}" title="手动修改这个控件">✎</button>
        </div>
        ${collapsed ? '' : `<div class="mari-wg-body">${renderWidgetBody(w, accent, icon)}</div>`}
    </div>`;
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

    const bar = document.createElement('div');
    bar.id = 'mari-toolbar';
    bar.innerHTML = `
        <div class="mari-mode-menu" id="mari-mode-menu" hidden>
            <button data-action="new">✚ 新建 Marinara 会话…</button>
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
        </div>
        <div class="mari-hud-bl" id="mari-hud-bl"></div>
        <div class="mari-hud-r" id="mari-hud-r"></div>
    `;
    document.body.appendChild(hudRoot);
    const hudEls = {
        pills: hudRoot.querySelector('#mari-hud-pills'),
        map: hudRoot.querySelector('#mari-hud-map'),
        homemap: hudRoot.querySelector('#mari-hud-homemap'),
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
    ];
    function blankWidget(type = 'stat_block') {
        const w = { id: '', type, label: '', icon: '📊', position: 'hud_left', accent: '', config: {} };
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
        editorEl.addEventListener('click', e => {
            if (e.target === editorEl || e.target.closest('[data-wg-ed-close]')) { closeWidgetEditor(); return; }
            if (e.target.closest('[data-wg-ed-save]')) { saveWidgetEditor(); return; }
            if (e.target.closest('[data-wg-ed-del]')) { deleteWidgetEditor(); return; }
            if (e.target.closest('[data-wg-ed-addstat]')) {
                const box = editorEl.querySelector('.mari-wg-ed-stats');
                if (box) box.insertAdjacentHTML('beforeend', statRowHtml('', ''));
                return;
            }
            const del = e.target.closest('[data-wg-ed-delstat]');
            if (del) { const row = del.closest('.mari-wg-ed-stat'); if (row) row.remove(); }
        });
        editorEl.addEventListener('change', e => {
            const sel = e.target.closest('[data-wg-type]');
            if (!sel || editorEl.dataset.isNew !== '1') return;
            const body = editorEl.querySelector('#mari-wg-editor-body');
            const keep = {};
            ['label', 'icon', 'position', 'accent'].forEach(k => {
                const inp = body.querySelector(`[data-wg-field="${k}"]`);
                if (inp) keep[k] = inp.value;
            });
            const draft = Object.assign(blankWidget(sel.value), keep);
            body.innerHTML = widgetEditorHtml(draft, true);
        });
        return editorEl;
    }
    function statRowHtml(name, value) {
        return `<div class="mari-wg-ed-stat">
            <input type="text" data-sf="name" placeholder="名称" value="${esc(name ?? '')}">
            <input type="text" data-sf="value" placeholder="数值或文字" value="${esc(value ?? '')}">
            <button type="button" data-wg-ed-delstat="1" title="删掉这一行">✕</button>
        </div>`;
    }
    function widgetEditorHtml(w, isNew = false) {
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
        }
        return `<div class="mari-wg-ed-grid">
                ${isNew ? `<label>控件类型<select data-wg-type>${typeOpts}</select></label>` : ''}
                <label>标题<input type="text" data-wg-field="label" value="${esc(w.label || '')}" placeholder="${isNew ? '例如：好感 / 风险值 / 倒计时' : ''}"></label>
                <label>图标（一个 emoji）<input type="text" data-wg-field="icon" value="${esc(w.icon || '')}"></label>
                <label>位置<select data-wg-field="position">${posOpts}</select></label>
                <label>主题色（#hex，可留空）<input type="text" data-wg-field="accent" value="${esc(w.accent || '')}" placeholder="#e05a8a"></label>
            </div>
            <div class="mari-wg-ed-grid">${extra}</div>`;
    }
    function openWidgetEditor(id) {
        if (!settings.enabled) return;
        if (!lastState) return;
        const w = ((lastState.hud && lastState.hud.widgets) || []).find(x => x.id === id);
        if (!w) return;
        const ed = ensureEditor();
        ed.dataset.wid = id;
        ed.dataset.isNew = '0';
        ed.dataset.wtype = w.type;
        ed.hidden = false;
        const delBtn = ed.querySelector('[data-wg-ed-del]');
        if (delBtn) delBtn.style.display = '';
        ed.querySelector('#mari-wg-editor-title').textContent = `编辑控件 · ${w.label || w.id}`;
        ed.querySelector('#mari-wg-editor-body').innerHTML = widgetEditorHtml(w, false);
    }
    function openNewWidgetEditor(type = 'stat_block') {
        if (!settings.enabled || !lastState) return;
        const ed = ensureEditor();
        ed.dataset.wid = '';
        ed.dataset.isNew = '1';
        ed.dataset.wtype = type;
        ed.hidden = false;
        const delBtn = ed.querySelector('[data-wg-ed-del]');
        if (delBtn) delBtn.style.display = 'none';
        ed.querySelector('#mari-wg-editor-title').textContent = '新增 HUD 控件';
        ed.querySelector('#mari-wg-editor-body').innerHTML = widgetEditorHtml(blankWidget(type), true);
    }
    function closeWidgetEditor() {
        if (!editorEl) return;
        editorEl.hidden = true;
        editorEl.dataset.wid = '';
        editorEl.dataset.isNew = '0';
    }
    async function deleteWidgetEditor() {
        const id = editorEl && editorEl.dataset.wid;
        if (!id || !lastState) return;
        const next = ((lastState.hud && lastState.hud.widgets) || []).filter(w => w.id !== id);
        closeWidgetEditor();
        try {
            if (handlers.saveWidgets) await handlers.saveWidgets(next);
            showToast('控件已删除');
        } catch (err) { showToast('Marinara: ' + (err && err.message ? err.message : err)); }
    }
    async function addPresetWidget(kind) {
        if (!settings.enabled || !lastState) { showToast('先进入一个 Marinara 会话，再添加 HUD 控件'); return; }
        const presets = {
            bond: { type: 'stat_block', label: '好感 / 欲望', icon: '💗', position: 'hud_left', accent: '#e05a8a', stats: [{ name: '好感', value: 50 }, { name: '欲望', value: 30 }], valueHints: {} },
            risk: { type: 'gauge', label: '暴露风险值', icon: '⚠️', position: 'hud_right', accent: '#ef4444', value: 10, max: 100, dangerBelow: 20 },
            timer: { type: 'timer', label: '倒计时', icon: '⏳', position: 'hud_left', accent: '#f59e0b', seconds: 60, running: false },
            notes: { type: 'list', label: '线索清单', icon: '📝', position: 'hud_right', accent: '#60a5fa', items: ['（示例）这里记线索'] },
            bag: { type: 'inventory_grid', label: '背包', icon: '🎒', position: 'hud_left', accent: '#a78bfa', slots: 8, categories: ['随身'], contents: [] },
        };
        const def = presets[kind];
        if (!def) return;
        const widgets = (lastState.hud && lastState.hud.widgets) || [];
        if (widgets.length >= 12) { showToast('HUD 控件最多 12 个，先删掉不用的'); return; }
        const w = Object.assign(blankWidget(def.type), def);
        w.id = newWidgetId(def.type);
        w.config = {};
        try {
            if (handlers.saveWidgets) await handlers.saveWidgets(widgets.concat(w));
            showToast(`已添加控件：${w.label}`);
        } catch (err) { showToast('Marinara: ' + (err && err.message ? err.message : err)); }
    }
    async function saveWidgetEditor() {
        const ed = editorEl;
        if (!ed || !lastState) return;
        const id = ed.dataset.wid;
        const widgets = (lastState.hud && lastState.hud.widgets) || [];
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
        next.config = Object.assign({}, next.config || {});
        if (next.type === 'progress_bar' || next.type === 'gauge' || next.type === 'relationship_meter') {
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
        const nextWidgets = idx < 0 ? widgets.concat(next) : widgets.map((x, i) => i === idx ? next : x);
        closeWidgetEditor();
        try {
            if (handlers.saveWidgets) await handlers.saveWidgets(nextWidgets);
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
        if (!lastState) {
            body.innerHTML = `<div class="mari-empty">还没有 Marinara 状态。<div style="margin:8px 0"><button data-mari-action="new-session">✚ 新建 Marinara 会话…</button></div>或者打开一个已有聊天，再用左下角 Marinara 菜单切模式（扮演 / 主持）。</div>`;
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
    function applyHud(state) {
        const show = settings.enabled && settings.showHud !== false && state && state.mode && state.mode !== 'conversation';
        hudRoot.style.display = show ? 'block' : 'none';
        if (!show) return;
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
        hudEls.map.innerHTML = settings.hudNodeMap !== false ? renderMap(a.map) : '';
        hudEls.map.style.display = settings.hudNodeMap !== false ? '' : 'none';
        if (hudEls.homemap) {
            const showHome = settings.hudHomeMap !== false;
            hudEls.homemap.style.display = showHome ? '' : 'none';
            hudEls.homemap.innerHTML = showHome ? renderHudHomeMap(state, settings) : '';
        }
        const allWidgets = (state.hud && state.hud.widgets) || [];
        loadCollapsed(state.chatId);
        loadHiddenWidgets(state.chatId);
        const widgets = allWidgets.filter(w => w && !hiddenWidgets.has(String(w.id)));
        const left = widgets.filter(w => w.position !== 'hud_right');
        const right = widgets.filter(w => w.position === 'hud_right');
        hudEls.bl.innerHTML = left.map(renderWidget).join('') + renderClocks(state);
        hudEls.r.innerHTML = right.map(renderWidget).join('') + renderCharCards(state) + renderQuestCard(state);
        hudEls.bl.style.display = hudEls.bl.innerHTML ? '' : 'none';
        hudEls.r.style.display = hudEls.r.innerHTML ? '' : 'none';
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
    return { render, setEnabled, setRulesets, togglePanel, showToast, openWidgetEditor, openTab, refreshLlmLog: () => { try { if (activeTab === 'log' && !collapsed) loadLlmLogs(); } catch (_) { /* ignore */ } }, get activeTab() { return activeTab; } };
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
    const widgets = ((state.hud && state.hud.widgets) || []).filter(w => !__hidden.has(String(w.id))).map(w => `<div class="mari-row"><b>${esc((w.icon || '') + ' ' + w.label)}</b><span>${esc(w.type === 'stat_block' ? (w.stats || []).map(s => `${s.name} ${s.value}`).join(' / ') : w.type === 'list' ? (w.items || []).join(' / ') || '（空）' : w.type === 'timer' ? fmtTimer(w.seconds) : w.type === 'counter' ? String(w.count ?? 0) : `${w.value ?? '—'}/${w.max ?? ''}`)}</span></div>`).join('');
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

function renderSettings(s, rulesets, state) {
    const gmPromptValue = (state && state.gmPrompt) || '';
    const diceOn = !!(state && state.diceEnabled === true);
    const options = rulesets.map(r => `<option value="${esc(r.id)}" ${s.rulesetId === r.id ? 'selected' : ''}>${esc(r.name)}${r.builtin ? '（内置）' : ''}</option>`).join('');
    const allWidgets = (state && state.hud && state.hud.widgets) || [];
    const hiddenSet = new Set();
    if (state && state.chatId) {
        try { JSON.parse(localStorage.getItem(`mari.hiddenWidgets.${state.chatId}`) || '[]').forEach(id => hiddenSet.add(String(id))); } catch (_) { /* ignore */ }
    }
    const widgetTypeZh = { progress_bar: '进度条', gauge: '仪表', relationship_meter: '关系条', counter: '计数器', stat_block: '数值块', list: '清单', inventory_grid: '背包', timer: '倒计时' };
    const widgetRows = allWidgets.map(w => `
        <div class="mari-hud-item">
            <label class="mari-hud-item-main">
                <input type="checkbox" data-hud-widget="${esc(w.id)}" ${hiddenSet.has(String(w.id)) ? '' : 'checked'}>
                <span>${esc((w.icon || '') + ' ' + (w.label || w.id))}</span>
                <em>${esc(widgetTypeZh[w.type] || w.type || '')} · ${w.position === 'hud_right' ? '右侧' : '左下角'}</em>
            </label>
            <button type="button" class="mari-hud-edit-btn" data-hud-edit="${esc(w.id)}" title="编辑这个控件">✎</button>
        </div>`).join('');
    return `
        <div class="mari-settings">
            <label><input type="checkbox" data-setting="enabled" ${s.enabled ? 'checked' : ''}> 🔌 总开关：启用 Marinara 全部功能（取消勾选 = 一键停用插件的一切界面与自动行为，酒馆扩展设置页里也有同一个开关）</label>
            <label><input type="checkbox" data-setting="autoInject" ${s.autoInject ? 'checked' : ''}> 自动注入分层提示词</label>
            <label><input type="checkbox" data-setting="autoProcess" ${s.autoProcess ? 'checked' : ''}> 自动解析并执行回包标签</label>
            <label><input type="checkbox" data-setting="showHud" ${s.showHud !== false ? 'checked' : ''}> 显示游戏 HUD（地图 / 数值 / 任务 / 角色卡片）</label>
            <div class="mari-hudmap-settings">
                <div class="mari-presets-head">
                    <b>HUD 家庭户型图（半景插件）</b>
                    <button type="button" data-mari-action="fill-hudmap-default">填入默认户型</button>
                </div>
                <label><input type="checkbox" data-setting="hudHomeMap" ${s.hudHomeMap !== false ? 'checked' : ''}> 显示家庭户型图（半景：门缝 / 磨砂 / 半帘 / 半开推拉门）</label>
                <label><input type="checkbox" data-setting="hudNodeMap" ${s.hudNodeMap !== false ? 'checked' : ''}> 显示旧节点地图插件（保留用于对比测试）</label>
                <div class="mari-hint">户型图会自动跟当前聊天状态联动：当前所在地点高亮，在场角色 / 已知位置的 NPC 标在房间里；浴室磨砂、卧室门缝、厨房推拉门、阳台半帘。♪ 后面的漏字（□）表示听不清，遮得越严漏字越多；沙发 / 床 / 台面会挡住小人下半身；同屋 ≥2 人时小人会抖动。点户型图下方「🎬 插入剧情」或直接点某个房间，可以随时让主持人把一件事插进当前回合（不消耗玩家回合）。下面 JSON 可改房间名、坐标、关键词、漏音文本（sound）、effects 遮挡 / 抖动 / 听清度阈值，以及 storyInject 的提示词（promptTemplate）和快捷事件（presets）；留空 = 内置默认。</div>
                <textarea id="mari-hudmap-config" data-setting="hudHomeMapConfig" rows="5" placeholder="留空 = 内置家庭户型；点上方「填入默认户型」可把当前默认配置填进来改">${esc(s.hudHomeMapConfig || '')}</textarea>
            </div>
            <div class="mari-hud-manager">
                <div class="mari-presets-head">
                    <b>HUD 控件（选显示哪些 / 自定义）</b>
                    <button type="button" data-mari-action="add-widget">＋ 新增控件</button>
                </div>
                <div class="mari-hint">勾选 = 显示在 HUD 和全屏游戏界面；取消勾选 = 只是隐藏，控件数据和存档都保留。点 ✎ 可以改标题、图标、数值、位置和内容。</div>
                <div class="mari-hud-list">${widgetRows || '<div class="mari-hint">当前会话还没有 HUD 控件。点「＋ 新增控件」自己做一个，或在向导里让 AI 生成一套。</div>'}</div>
                <div class="mari-hud-presets">
                    <span>快捷添加：</span>
                    <button type="button" data-mari-action="add-widget-preset" data-preset="bond">💗 好感 / 欲望</button>
                    <button type="button" data-mari-action="add-widget-preset" data-preset="risk">⚠️ 风险值</button>
                    <button type="button" data-mari-action="add-widget-preset" data-preset="timer">⏳ 倒计时</button>
                    <button type="button" data-mari-action="add-widget-preset" data-preset="notes">📝 线索清单</button>
                    <button type="button" data-mari-action="add-widget-preset" data-preset="bag">🎒 背包</button>
                </div>
            </div>
            <label><input type="checkbox" data-setting="showPanel" ${s.showPanel ? 'checked' : ''}> 显示状态面板</label>
            <label><input type="checkbox" data-setting="showStage" ${s.showStage ? 'checked' : ''}> 显示舞台层（背景 / 立绘）</label>
            <label><input type="checkbox" data-setting="autoAssets" ${s.autoAssets !== false ? 'checked' : ''}> 每回合自动生成场景图 / 战斗场景 / 人物头像（免费文生图）</label>
            <label>舞台透明度 <input type="number" min="0.1" max="1" step="0.05" data-setting="stageOpacity" value="${s.stageOpacity}"></label>
            <label><input type="checkbox" data-setting="writeCardsToChat" ${s.writeCardsToChat ? 'checked' : ''}> 把数值变化卡写入聊天记录</label>
            <label><input type="checkbox" data-setting="showNextBar" ${s.showNextBar !== false ? 'checked' : ''}> 显示「下一步」按钮条（选项可点；主持模式另有「让主持人继续」）</label>
            <label><input type="checkbox" data-setting="gameScreen" ${s.gameScreen !== false ? 'checked' : ''}> 使用原版风格全屏游戏界面（逐段「下一步」+ 打字机 + 左上天数/地图 + 四角 HUD 图标 + 底部 记录/背包/战斗/自动播放；酒馆群聊仍负责记录历史）</label>
            <label>打字机速度（每 28ms 打出的字数，1~12）<input type="number" min="1" max="12" step="1" data-setting="typeSpeed" value="${Number(s.typeSpeed) || 1}"></label>
            <label>自动播放段落间隔（毫秒，默认 900）<input type="number" min="100" max="10000" step="100" data-setting="autoPlayDelay" value="${Number(s.autoPlayDelay) || 900}"></label>
            ${state && state.mode === 'game' ? `
            <label><input type="checkbox" data-setting="gameAutoNarrate" ${s.gameAutoNarrate !== false ? 'checked' : ''}> 主持模式由主持人统一叙事（点选项 / 输入发送后只生成一条「旁白」回合，不走酒馆群聊的群发回复）</label>
            <label>主持回合回复长度（tokens，默认 4096；酒馆全局「回复长度」默认 300 会让推理模型答成空消息，这里会兜底提升）
                <input type="number" min="256" max="32768" step="256" data-setting="gameReplyTokens" value="${Number(s.gameReplyTokens) || 4096}"></label>
            <label><input type="checkbox" data-chat-flag="autoChoices" ${state.autoChoices !== false ? 'checked' : ''}> 每回合结尾要求主持人给「下一步」选项（关 = 不要求、没有选项按钮）</label>
            <label><input type="checkbox" data-chat-flag="lightDice" ${state.lightDice !== false ? 'checked' : ''}> 轻量主持也主动掷骰（无属性表，d20 对 DC，骰面直接显示在消息末尾）</label>
            <label><input type="checkbox" data-chat-flag="diceEnabled" ${diceOn ? 'checked' : ''}> 启用完整骰子检定与属性面板（进阶：属性 / 技能 / 背包 / 规则集）</label>
            <label><input type="checkbox" data-chat-flag="speakerLines" ${state.speakerLines !== false ? 'checked' : ''}> 原版台词行语法：[名字] [main|side|thought|whisper:目标|action] [表情]: 内容（全屏叙述界面按段显示 + 切立绘表情）</label>
            <label>台词行格式说明（发给主持人的 &lt;output_format&gt;，留空用内置默认；只作用于当前聊天）
                <textarea data-chat-text="speakerLineRules" rows="3" placeholder="留空 = 内置默认：叙述段 + 台词行 [Name] [main|side|whisper:Target|thought|action] [expression]: 内容">${esc(state.speakerLineRules || '')}</textarea></label>` : ''}
            ${state && state.mode === 'game' ? `<label>「▶ 让主持人继续」时发给主持人的指令（留空用内置，存在本扩展设置里）
                <textarea data-setting="nextTurnPrompt" rows="3" placeholder="留空 = 内置指令：玩家没输入，请主持人按当前场景、角色动机和任务把剧情自然往下推一步，结尾给 [choices] 选项，不替玩家决策">${esc(s.nextTurnPrompt || '')}</textarea></label>
            <label>「点选项 / 玩家输入行动」时发给主持人的指令（留空用内置；支持 {{action}} 代表玩家这回合的行动/选择）
                <textarea data-setting="playerTurnPrompt" rows="3" placeholder="留空 = 内置：玩家本回合行动「{{action}}」——请主持人写这一行动的后果与在场角色的反应，该掷骰就掷骰，结尾给 [choices] 选项">${esc(s.playerTurnPrompt || '')}</textarea></label>
            <label>群聊主持模式的回合指令（改写酒馆自带的「只写某某的回复」提示；留空用内置，支持 {{char}}、{{world}}）
                <textarea data-setting="groupGmNudge" rows="3" placeholder="留空 = 内置：以主持人 GM 身份叙事，{{char}} 参演，照常输出标签/掷骰，结尾给 [choices] 选项">${esc(s.groupGmNudge || '')}</textarea></label>
            <label>全屏游戏界面「🗺 再生成一张地图」时发给主持人的指令（留空用内置：让主持人用 [map_update: …] 重绘当前区域节点地图）
                <textarea data-setting="mapRegenPrompt" rows="3" placeholder="留空 = 内置：先用一句旁白带过，再用 [map_update: new_location=… connected_to=… node_emoji=…] 补全并连接当前区域的地点，结尾给 [choices]">${esc(s.mapRegenPrompt || '')}</textarea></label>
            <label>全屏游戏界面「战斗」按钮发给主持人的指令（留空用内置：立刻引入一场符合题材 / 热度的战斗或冲突遭遇并 [state: combat]）
                <textarea data-setting="combatPrompt" rows="3" placeholder="留空 = 内置：不等待玩家行动，立刻在当前场景引入紧张遭遇（冲突 / 对峙 / 强势突进），用 [state: combat] 标记，结尾给 [choices]">${esc(s.combatPrompt || '')}</textarea></label>` : ''}
            <div class="mari-hint">主持模式默认轻量：不查属性面板，但主持人遇到有风险 / 不确定的行动会主动叫骰（d20 对 DC），每回合结尾给 2~4 个「下一步」选项。</div>
            <label>默认规则集 <select id="mari-ruleset-select">${options}</select></label>
            <div class="mari-llm-price">
                <b>大模型请求日志 / 费用估算</b>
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
            </div>
            <div class="mari-presets">
                <div class="mari-presets-head">
                    <b>提示词预设（发给模型的大段说明，全部可改、自动保存、默认中文）</b>
                    <button data-mari-action="reset-all-presets" type="button">全部恢复默认</button>
                </div>
                <div class="mari-hint">改完点每项的「保存」立即生效（不用重启）；「恢复默认」只恢复这一项。带 {{占位符}} 的预设请保留占位符。</div>
                <div id="mari-prompt-presets"><div class="mari-hint">正在读取预设…</div></div>
            </div>
            <label>主持人自定义提示词（存在当前聊天里）<textarea id="mari-gm-prompt" rows="5" placeholder="留空使用内置主持人提示">${esc(gmPromptValue)}</textarea></label>
            <div class="mari-section">
                <button data-mari-action="save-gm">保存主持人提示词</button>
                <button data-mari-action="reset">清空当前聊天状态</button>
            </div>
        </div>
    `;
}
