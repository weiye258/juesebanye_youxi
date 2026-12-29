/**
 * 内置控件正文渲染（P2 · 控件插件化第二步）
 *
 * 原先 renderWidgetBody() 里是一串 if (w.type === 'xxx') 分支（~90 行），
 * 新增类型必须回来改 ui.js。现在每个类型的正文渲染是一个纯函数：
 *     (ctx) => html      ctx = { widget, accent, icon, state }
 * 在 builtin.js 里挂到类型定义的 renderBody 上，renderWidgetBody() 只做
 * 「查注册表 → 调 renderBody → 兜底显示值」三件事。
 *
 * 本文件不碰 DOM 事件，只产出 HTML 字符串，可单元测试。
 */
import { esc } from '../core/dom.js';
import { ruleWidgetStatus } from '../rules.js';
import { scheduleBodyHtml } from '../schedule.js';
import { getWidgetType, customWidgetView } from './registry.js';
import { deltaFor, fmtDelta } from './delta.js';

export const clamp100 = n => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));

export function fmtTimer(sec) {
    const s = Math.max(0, Math.round(Number(sec) || 0));
    const m = Math.floor(s / 60);
    return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export function widgetDanger(w, value) {
    return w.dangerBelow != null && Number(value) < Number(w.dangerBelow);
}

function renderMeterBar(w, accent, value) {
    const max = Number(w.max) || 100;
    const v = Math.max(0, Math.min(max, Number(value) || 0));
    const pct = max > 0 ? Math.round(v / max * 100) : 0;
    return `<div class="mari-wg-bar ${widgetDanger(w, v) ? 'danger' : ''}"><i style="width:${pct}%;background:${accent}"></i></div>`;
}

/** 背包当前选中的分类（按控件 id 记，切 tab 时不改数据只改视图） */
export const invCategory = new Map();

function renderSchedule({ widget, state }) {
    return scheduleBodyHtml(widget, state);
}

function renderRules({ widget, state, accent }) {
    const st = ruleWidgetStatus(state, widget);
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

function renderGauge({ widget: w, accent }) {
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

function renderProgressBar({ widget: w, accent }) {
    return renderMeterBar(w, accent, w.value);
}

function renderRelationshipMeter({ widget: w, accent }) {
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

function renderStatBlock({ widget: w, accent }) {
    const rows = (w.stats || []).map(s => {
        const isNum = typeof s.value === 'number';
        const pct = isNum ? clamp100(s.value) : 0;
        let dl = null;
        if (isNum) { try { dl = deltaFor(`stat:${w.id}:${s.name}`); } catch (_) { dl = null; } }
        const badge = dl ? `<span class="mari-delta ${dl > 0 ? 'up' : 'down'}">${fmtDelta(dl)}</span>` : '';
        return `<div class="mari-wg-stat">${isNum
            ? `<span>${esc(s.name)}</span><div class="mari-wg-bar thin"><i style="width:${pct}%;background:${accent}"></i></div><b>${esc(s.value)}</b>${badge}`
            : `<span>${esc(s.name)}</span><b style="margin-left:auto">${esc(s.value)}</b>`}</div>`;
    }).join('');
    return `<div class="mari-wg-stats">${rows || '<div class="mari-empty">—</div>'}</div>`;
}

function renderTimer({ widget: w }) {
    return `<div class="mari-wg-time ${w.running ? 'running' : ''}" data-timer-id="${esc(w.id)}">${w.running ? '⏳' : '⏱'} ${fmtTimer(Math.max(0, Number(w.seconds) || 0))}</div>`;
}

function renderCounter({ widget: w, accent }) {
    return `<div class="mari-wg-big" style="color:${accent}">${esc(w.count ?? 0)}</div>`;
}

function renderList({ widget: w }) {
    const items = (w.items || []).slice(0, 8);
    return `<div class="mari-wg-items">${items.length ? items.map(x => `<span class="mari-wg-item">${esc(x)}</span>`).join('') : '<span class="mari-empty">（空）</span>'}</div>`;
}

function renderInventoryGrid({ widget: w }) {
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

/**
 * 内置类型 → 渲染函数。builtin.js 里逐个挂到类型定义的 renderBody 上；
 * 测试/文档也可以直接引用这张表核对「每个内置类型都有正文渲染」。
 */
export const builtinRenderBodies = {
    schedule: renderSchedule,
    rules: renderRules,
    gauge: renderGauge,
    progress_bar: renderProgressBar,
    relationship_meter: renderRelationshipMeter,
    stat_block: renderStatBlock,
    timer: renderTimer,
    counter: renderCounter,
    list: renderList,
    inventory_grid: renderInventoryGrid,
};

/**
 * 调度渲染：查注册表里的 renderBody，失败或无定义时兜底显示 w.value。
 * @param {object} w 控件对象
 * @param {string} accent 主题色
 * @param {string} icon 图标前缀
 * @param {object} state 当前会话状态
 * @returns {string} HTML
 */
export function renderWidgetBodyFromRegistry(w, accent, icon, state) {
    const typeDef = w ? getWidgetType(w.type) : null;
    if (typeDef && typeof typeDef.renderBody === 'function') {
        try {
            const view = typeDef.custom ? customWidgetView(w) : w;
            const html = typeDef.renderBody({ widget: view, accent, icon, state });
            if (typeof html === 'string') return html;
        } catch (err) {
            console.warn('[yanyuantai] 控件正文渲染失败:', w && w.type, err && err.message ? err.message : err);
        }
    }
    return `<div class="mari-wg-plain">${esc(w && w.value != null ? w.value : '')}</div>`;
}
