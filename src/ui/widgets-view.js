// 面板 HUD 控件渲染（P3 从 ui.js 拆出）
// renderWidget / renderWidgetBody / renderMap / renderCharCards / renderQuestCard / renderClocks + 折叠状态集合。
import { esc } from '../core/dom.js';
import { icon } from './icons.js';
import { isThresholdWidgetType, ruleWidgetStatus, widgetTriggerStatus } from '../rules.js';
import { clamp100, renderWidgetBodyFromRegistry } from '../widgets/render-body.js';
import { widgetKindOf } from '../widgets/definitions.js';
import { deltaFor, fmtDelta } from '../widgets/delta.js';
export const widgetCollapsed = new Set();

/** 差值气泡（本回合数值有变化时短暂显示 +N / -N；没变化或过期返回空串） */
export function deltaBadge(key) {
    try {
        const d = deltaFor(key);
        if (!d) return '';
        return `<span class="mari-delta ${d > 0 ? 'up' : 'down'}" aria-label="本回合${d > 0 ? '增加' : '减少'} ${Math.abs(d)}">${fmtDelta(d)}</span>`;
    } catch (_) { return ''; }
}

export function renderWidgetBody(w, accent, icon, state) {
    return renderWidgetBodyFromRegistry(w, accent, icon, state);
}

export function renderWidget(w, state) {
    const accent = w.accent || '#e05a8a';
    const iconHtml = w.icon ? `${esc(w.icon)} ` : '';
    const collapsed = widgetCollapsed.has(w.id);
    const meterMeta = widgetKindOf(w.type) === 'meter' && w.type !== 'gauge'
        ? `<b>${esc(w.value ?? 0)}/${esc(w.max ?? 100)}</b>` : '';
    const ruleSt = w.type === 'rules' ? ruleWidgetStatus(state, w) : null;
    return `<div class="mari-wg ${collapsed ? 'collapsed' : ''} ${w.type === 'gauge' ? 'mari-wg-gauge' : ''} ${w.type === 'timer' ? 'mari-wg-timer' : ''} ${w.type === 'rules' ? 'mari-wg-rule-widget' : ''} ${ruleSt && ruleSt.active ? 'triggered' : ''}" data-wg-id="${esc(w.id)}" data-wg-type="${esc(w.type)}">
        <div class="mari-wg-head">
            <div class="mari-wg-label"><span>${iconHtml}${esc(w.label || w.id)}</span>${deltaBadge(`widget:${w.id}`)}${meterMeta}</div>
            <button class="mari-wg-btn" data-wg-toggle="${esc(w.id)}" title="折叠 / 展开">${collapsed ? '▸' : '▾'}</button>
            <button class="mari-wg-btn" data-wg-edit="${esc(w.id)}" title="手动修改这个控件">${icon('pencil')}</button>
        </div>
        ${collapsed ? '' : `<div class="mari-wg-body">${renderWidgetBody(w, accent, iconHtml, state)}${renderWidgetThresholdLine(w, state)}</div>`}
    </div>`;
}

export function renderWidgetThresholdLine(w, state) {
    if (!isThresholdWidgetType(w.type)) return '';
    let st = null;
    try { st = widgetTriggerStatus(state, w); } catch (_) { st = null; }
    if (!st || !st.configured) return '';
    const row = st.rows.find(r => r.active) || st.primary;
    const kind = row && row.kind === 'map' ? 'map' : 'send';
    const label = kind === 'map' ? '地图事件' : '发送触发';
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
        <div class="mari-map-name">${icon('map')} ${esc(map.name || '地图')}</div>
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
            <div class="mari-hud-bar"><span>好感</span><div><i style="width:${aff}%;background:#ff8ab5"></i></div><em>${aff}</em>${deltaBadge(`char:${c.name}:affection`)}</div>
            <div class="mari-hud-bar"><span>欲望</span><div><i style="width:${des}%;background:#ff5d5d"></i></div><em>${des}</em>${deltaBadge(`char:${c.name}:desire`)}</div>
            ${c.outfit ? `<div class="mari-hud-char-line">${icon('shirt')} ${esc(c.outfit)}</div>` : ''}
            ${c.thinks ? `<div class="mari-hud-char-think">${icon('message-circle')} ${esc(String(c.thinks).slice(0, 60))}</div>` : ''}
            </div>
        </div>`;
    }).join('')}</div>`;
}

export function renderQuestCard(state) {
    const quests = Array.isArray(state.journal && state.journal.quests) ? state.journal.quests : [];
    if (!quests.length) return '';
    return `<div class="mari-hud-card mari-hud-quests"><div class="mari-hud-card-title">${icon('scroll-text')} 任务清单</div>${quests.map(q => {
        if (typeof q === 'string') return `<div class="mari-hud-quest">• ${esc(q)}</div>`;
        const objs = (q.objectives || []).map(o => `<div class="mari-hud-obj ${o.done ? 'done' : ''}">${o.done ? icon('check', { size: 13 }) : '○'} ${esc(o.text || o)}</div>`).join('');
        return `<div class="mari-hud-quest ${q.done ? 'done' : ''}">
            <div class="mari-hud-quest-title">${q.done ? icon('check', { size: 13 }) : '•'} ${esc(q.title || q.text || '')}</div>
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

export const SPRITE_ALIASES = {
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
