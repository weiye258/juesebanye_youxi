// HUD 户型图 · 舞台窥视特效（P3 从 hudmap.js 拆出）
import { esc } from '../core/dom.js';
import { matchRoom } from './occupants.js';
import { tokenColor, leakChars } from './scene.js';
import { widgetKindOf } from '../widgets/definitions.js';

export function findStageRiskWidget(state) {
    const widgets = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
    const meter = w => w && widgetKindOf(w.type) === 'meter';
    const nums = widgets.filter(meter).map(w => {
        const val = Number(w.value);
        if (!Number.isFinite(val)) return null;
        const max = Number(w.max) > 0 ? Number(w.max) : 100;
        const danger = Number.isFinite(Number(w.dangerBelow)) ? Number(w.dangerBelow) : null;
        const priority = /风险|暴露|警惕|怀疑|警觉|risk|alert|danger/i.test(String(w.label || '') + ' ' + String(w.id || '')) ? 100 : 0;
        return { widget: w, label: String(w.label || w.id || '风险'), value: val, max, danger, priority };
    }).filter(Boolean);
    if (!nums.length) return null;
    nums.sort((a, b) => b.priority - a.priority || (b.value / b.max) - (a.value / a.max));
    return nums[0];
}

export function clampStageText(text, n) {
    const arr = Array.from(String(text || '').trim());
    return arr.length > n ? arr.slice(0, n - 1).join('') + '…' : arr.join('');
}

export function stagePeepFxSvg(item, cfg, state, eff) {
    const p = item.p, fromRoom = item.fromRoom, toRoom = item.toRoom;
    const x = Number(p.x), y = Number(p.y);
    if (!toRoom || !Number.isFinite(x) || !Number.isFinite(y)) return '';
    const tx = toRoom.x + toRoom.w / 2;
    const ty = toRoom.y + toRoom.h * 0.56;
    let dx = tx - x, dy = ty - y;
    const len = Math.hypot(dx, dy) || 1;
    dx /= len; dy /= len;
    const nx = -dy, ny = dx;
    const spread = Math.max(24, Math.min(toRoom.w, toRoom.h) * 0.44);
    const cone = `M${x.toFixed(1)} ${y.toFixed(1)} L${(tx + nx * spread).toFixed(1)} ${(ty + ny * spread).toFixed(1)} L${(tx - nx * spread).toFixed(1)} ${(ty - ny * spread).toFixed(1)} Z`;
    const who = item.whoNames || '有人';
    const firstChar = ((state && state.hud && Array.isArray(state.hud.chars)) ? state.hud.chars : []).find(c => c && String(c.name) === String(item.actives[0] && item.actives[0].who));
    const fill = tokenColor({ name: who, self: false, npc: false });
    const watcherX = x;
    const watcherY = Math.min(y + 13, 95);
    const soundSrc = p.sound || toRoom.sound || '';
    let soundSvg = '';
    if (eff.hear && soundSrc) {
        const parts = leakChars(soundSrc, Math.max(0.12, Math.min(1, Number(p.clarity) || 0.55)), eff.hearMissingChar).slice(0, 12);
        const spans = parts.map(q => `<tspan fill="${q.hole ? 'rgba(255,198,226,.82)' : 'rgba(255,240,246,.98)'}" font-weight="${q.hole ? '800' : '700'}">${esc(q.ch)}</tspan>`).join('');
        soundSvg = `<g class="hm-stage-sound" filter="url(#hm-shadow)"><rect x="${(x + 10).toFixed(1)}" y="${(y + 4).toFixed(1)}" width="${Math.min(96, Math.max(38, parts.length * 5.6 + 14)).toFixed(1)}" height="12" rx="4" fill="rgba(12,10,20,.9)" stroke="rgba(255,150,195,.42)" stroke-width="0.7"/><text x="${(x + 16).toFixed(1)}" y="${(y + 12.4).toFixed(1)}" font-size="6.3" letter-spacing="0.2"><tspan fill="#ff8fbe">♪ </tspan>${spans}</text></g>`;
    }
    // 从上一个房间到窥视点的移动残影
    let trailSvg = '';
    const lastLoc = firstChar && (firstChar.lastLocation || firstChar.fromLocation);
    if (lastLoc) {
        const lastRoom = matchRoom(lastLoc, cfg.rooms);
        if (lastRoom && lastRoom.id !== fromRoom.id) {
            const fx = lastRoom.x + lastRoom.w / 2, fy = lastRoom.y + lastRoom.h / 2;
            const cx = (fx + x) / 2 + (x < fx ? -10 : 10);
            const cy = (fy + y) / 2 - 18;
            trailSvg = `<g class="hm-stage-trail">
                <path d="M${fx.toFixed(1)} ${fy.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="#ffb15c" stroke-width="1.25" stroke-dasharray="4 3" opacity=".7" marker-end="url(#hm-arrow)"><animate attributeName="stroke-dashoffset" values="14;0" dur="1.1s" repeatCount="indefinite"/></path>
                <rect x="${Math.max(6, ((fx + x) / 2 - 22)).toFixed(1)}" y="${Math.max(2, ((fy + y) / 2 - 15)).toFixed(1)}" width="48" height="10.5" rx="4" fill="rgba(24,16,10,.84)" stroke="rgba(255,177,92,.45)" stroke-width="0.6"/>
                <text x="${Math.max(30, (fx + x) / 2 + 2).toFixed(1)}" y="${Math.max(9.4, (fy + y) / 2 - 7.5).toFixed(1)}" text-anchor="middle" font-size="5.4" font-weight="700" fill="#ffd7a8">从${esc(lastRoom.name)}赶来</text>
            </g>`;
        }
    }
    return `<g class="hm-stage-peep-fx">
        <path d="${cone}" fill="url(#hm-cone)" opacity=".55"/>
        <line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${tx.toFixed(1)}" y2="${ty.toFixed(1)}" stroke="rgba(255,120,160,.65)" stroke-width="0.8" stroke-dasharray="3 2.5" opacity=".85"><animate attributeName="stroke-dashoffset" values="0;-11" dur="1.2s" repeatCount="indefinite"/></line>
        <rect x="${(toRoom.x - 1.6).toFixed(1)}" y="${(toRoom.y - 1.6).toFixed(1)}" width="${(toRoom.w + 3.2).toFixed(1)}" height="${(toRoom.h + 3.2).toFixed(1)}" rx="5.5" fill="rgba(255,42,90,.07)" stroke="#ff4d7d" stroke-width="1.9" filter="url(#hm-glow)"><animate attributeName="opacity" values=".5;1;.5" dur="1.5s" repeatCount="indefinite"/></rect>
        <rect x="${(toRoom.x - 0.4).toFixed(1)}" y="${(toRoom.y - 0.4).toFixed(1)}" width="${(toRoom.w + 0.8).toFixed(1)}" height="${(toRoom.h + 0.8).toFixed(1)}" rx="4.4" fill="none" stroke="rgba(255,190,210,.45)" stroke-width="0.6" stroke-dasharray="4 3"/>
        ${trailSvg}
        ${soundSvg}
        <g class="hm-stage-watcher" transform="translate(${watcherX.toFixed(1)},${watcherY.toFixed(1)})" filter="url(#hm-shadow)">
            <ellipse cx="0" cy="1" rx="7.5" ry="2.6" fill="rgba(0,0,0,.45)"/>
            <circle cx="0" cy="-11.8" r="7.6" fill="none" stroke="rgba(255,100,150,.8)" stroke-width="1"><animate attributeName="r" values="6.6;10.4;6.6" dur="1.5s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;.12;.9" dur="1.5s" repeatCount="indefinite"/></circle>
            <path d="M-5.8 -8.2 Q-6.1 -2 0 -0.6 Q6.1 -2 5.8 -8.2 Z" fill="${fill}" stroke="rgba(255,255,255,.62)" stroke-width="0.65"/>
            <circle cx="0" cy="-11.8" r="4.8" fill="${fill}" stroke="rgba(255,255,255,.88)" stroke-width="0.85"/>
            <text x="0" y="-9.8" text-anchor="middle" font-size="6.1" font-weight="800" fill="#fff">${esc(String(who).slice(0, 1))}</text>
            <rect x="-26" y="3.2" width="52" height="9" rx="3.4" fill="rgba(8,9,14,.9)" stroke="${fill}" stroke-opacity=".8" stroke-width="0.6"/>
            <text x="0" y="9.9" text-anchor="middle" font-size="5.2" font-weight="800" fill="#fff">${esc(clampStageText(who + '·' + p.name, 11))}</text>
        </g>
    </g>`;
}
