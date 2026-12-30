// HUD 户型图 · 房间内的活动点位 / 门 / 遮挡物视觉层
import { esc } from '../core/dom.js';
import { pairPoseMarkup, pairPoseLabel } from './pose.js';

// 每个房间的 NTR 点 / 第三者站位点（只在可见房间里显示；悬停看名字）
export function roomPointsSvg(room) {
    const { x, y, w, h } = room;
    const out = [];
    for (const p of (room.ntrPoints || [])) {
        const cx = x + Number(p.rx) * w;
        const cy = y + Number(p.ry) * h;
        out.push(`<g class="hm-ntr-point" data-hm-ntr-point="${esc(p.id || '')}"><title>NTR 点：${esc(p.label || '暗角')}</title><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="3.3" fill="rgba(255,90,150,.12)" stroke="rgba(255,130,175,.55)" stroke-width=".65"/><path d="M${cx.toFixed(1)} ${(cy + 1.6).toFixed(1)} C${(cx - 2.6).toFixed(1)} ${cy.toFixed(1)} ${(cx - 1.8).toFixed(1)} ${(cy - 2.4).toFixed(1)} ${cx.toFixed(1)} ${(cy - 0.7).toFixed(1)} C${(cx + 1.8).toFixed(1)} ${(cy - 2.4).toFixed(1)} ${(cx + 2.6).toFixed(1)} ${cy.toFixed(1)} ${cx.toFixed(1)} ${(cy + 1.6).toFixed(1)} Z" fill="rgba(255,120,170,.78)"/></g>`);
    }
    for (const p of (room.bystanderPoints || [])) {
        const cx = x + Number(p.rx) * w;
        const cy = y + Number(p.ry) * h;
        out.push(`<g class="hm-bystander-point" data-hm-bystander-point="${esc(p.id || '')}"><title>第三者站位点：${esc(p.label || '门口')}</title><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="2.7" fill="rgba(12,14,22,.55)" stroke="rgba(180,205,235,.55)" stroke-width=".6" stroke-dasharray="1.4 1.1"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r=".9" fill="rgba(190,215,240,.72)"/></g>`);
    }
    return out.join('');
}

const OCC_DEFAULT_RECT = {
    blanket: { rx: 0.08, ry: 0.44, rw: 0.64, rh: 0.34 },
    sofa: { rx: 0.08, ry: 0.5, rw: 0.62, rh: 0.32 },
    glass: { rx: 0.03, ry: 0.05, rw: 0.94, rh: 0.88 },
    curtain: { rx: 0.05, ry: 0.06, rw: 0.42, rh: 0.86 },
    rack: { rx: 0.68, ry: 0.12, rw: 0.26, rh: 0.58 },
    car: { rx: 0.14, ry: 0.42, rw: 0.72, rh: 0.36 },
    wardrobe: { rx: 0.06, ry: 0.12, rw: 0.3, rh: 0.7 },
    furniture: { rx: 0.08, ry: 0.56, rw: 0.58, rh: 0.26 },
};

function occRect(room, occ) {
    const def = OCC_DEFAULT_RECT[occ.kind] || OCC_DEFAULT_RECT.furniture;
    const rx = occ.rx != null && Number.isFinite(Number(occ.rx)) ? Number(occ.rx) : def.rx;
    const ry = occ.ry != null && Number.isFinite(Number(occ.ry)) ? Number(occ.ry) : def.ry;
    const rw = occ.rw != null && Number.isFinite(Number(occ.rw)) ? Number(occ.rw) : def.rw;
    const rh = occ.rh != null && Number.isFinite(Number(occ.rh)) ? Number(occ.rh) : def.rh;
    return {
        x: room.x + rx * room.w,
        y: room.y + ry * room.h,
        w: Math.max(8, rw * room.w),
        h: Math.max(6, rh * room.h),
    };
}

// 遮挡物视觉：沙发 / 毛毯 / 磨砂玻璃 / 窗帘 / 晾衣架 / 车体 / 衣柜 / 台面，都按房间尺寸画出来
export function occludersSvg(room, occList) {
    const out = [];
    for (const o of (occList || [])) {
        if (!o || o.room !== room.id) continue;
        const r = occRect(room, o);
        const { x, y, w, h } = r;
        const kind = String(o.kind || 'furniture').toLowerCase();
        const level = String(o.level || 'partial').toLowerCase();
        let shape = '';
        if (kind === 'glass') {
            shape = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="rgba(170,220,255,.16)" stroke="rgba(215,242,255,.58)" stroke-width="1"/>` +
                `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="url(#hm-frost)" opacity=".78"/>` +
                `<path d="M${x + w * 0.12} ${y + h * 0.82} L${x + w * 0.38} ${y + h * 0.16} M${x + w * 0.28} ${y + h * 0.86} L${x + w * 0.54} ${y + h * 0.16}" stroke="rgba(240,252,255,.36)" stroke-width="1.1"/>` +
                `<line x1="${x + 2}" y1="${y + 3}" x2="${x + 2}" y2="${y + h - 3}" stroke="rgba(235,250,255,.55)" stroke-width="1.2"/>` +
                `<line x1="${x + w - 2}" y1="${y + 3}" x2="${x + w - 2}" y2="${y + h - 3}" stroke="rgba(235,250,255,.55)" stroke-width="1.2"/>`;
        } else if (kind === 'sofa') {
            shape = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="rgba(224,90,138,.26)" stroke="rgba(255,185,215,.58)" stroke-width=".9"/>` +
                `<rect x="${x}" y="${y}" width="${w * 0.16}" height="${h}" rx="3" fill="rgba(255,160,200,.18)"/><rect x="${x + w * 0.84}" y="${y}" width="${w * 0.16}" height="${h}" rx="3" fill="rgba(255,160,200,.18)"/>` +
                `<line x1="${x + w / 2}" y1="${y + 2}" x2="${x + w / 2}" y2="${y + h - 2}" stroke="rgba(255,255,255,.22)" stroke-width=".8"/>` +
                `<path d="M${x + w * 0.18} ${y + h * 0.25} Q${x + w * 0.32} ${y + h * 0.18} ${x + w * 0.45} ${y + h * 0.25} M${x + w * 0.55} ${y + h * 0.25} Q${x + w * 0.7} ${y + h * 0.18} ${x + w * 0.83} ${y + h * 0.25}" fill="none" stroke="rgba(255,220,240,.35)" stroke-width=".8"/>`;
        } else if (kind === 'blanket') {
            shape = `<path d="M${x} ${y + h * 0.22} Q${x + w * 0.25} ${y - h * 0.05} ${x + w * 0.5} ${y + h * 0.16} Q${x + w * 0.75} ${y + h * 0.32} ${x + w} ${y + h * 0.1} L${x + w} ${y + h} L${x} ${y + h} Z" fill="rgba(255,150,195,.34)" stroke="rgba(255,210,235,.62)" stroke-width=".9"/>` +
                `<path d="M${x + w * 0.12} ${y + h * 0.46} Q${x + w * 0.32} ${y + h * 0.38} ${x + w * 0.5} ${y + h * 0.5} M${x + w * 0.5} ${y + h * 0.62} Q${x + w * 0.72} ${y + h * 0.54} ${x + w * 0.9} ${y + h * 0.64}" fill="none" stroke="rgba(255,235,248,.35)" stroke-width=".8"/>`;
        } else if (kind === 'curtain') {
            const folds = [0.2, 0.4, 0.6, 0.8].map(f => `<path d="M${x + w * f} ${y + 2} Q${x + w * (f - 0.06)} ${y + h * 0.5} ${x + w * f} ${y + h - 2}" fill="none" stroke="rgba(255,215,238,.36)" stroke-width="1"/>`).join('');
            shape = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="rgba(42,30,62,.62)" stroke="rgba(255,190,225,.38)" stroke-width=".7"/>${folds}`;
        } else if (kind === 'rack') {
            shape = `<line x1="${x}" y1="${y + 3}" x2="${x + w}" y2="${y + 3}" stroke="rgba(220,235,255,.58)" stroke-width="1.2"/>` +
                `<line x1="${x + 3}" y1="${y}" x2="${x + 3}" y2="${y + h}" stroke="rgba(220,235,255,.3)" stroke-width=".9"/><line x1="${x + w - 3}" y1="${y}" x2="${x + w - 3}" y2="${y + h}" stroke="rgba(220,235,255,.3)" stroke-width=".9"/>` +
                [0.26, 0.5, 0.74].map(f => `<path d="M${x + w * f} ${y + 4} l-4 9 l8 0 Z" fill="rgba(205,225,250,.35)" stroke="rgba(235,245,255,.32)" stroke-width=".5"/>`).join('') +
                `<line x1="${x + 2}" y1="${y + h * 0.9}" x2="${x + w - 2}" y2="${y + h * 0.9}" stroke="rgba(220,235,255,.25)" stroke-width=".8"/>`;
        } else if (kind === 'car') {
            shape = `<path d="M${x + w * 0.06} ${y + h * 0.72} L${x + w * 0.16} ${y + h * 0.35} L${x + w * 0.34} ${y + h * 0.2} L${x + w * 0.68} ${y + h * 0.2} L${x + w * 0.86} ${y + h * 0.42} L${x + w * 0.94} ${y + h * 0.72} Z" fill="rgba(110,150,200,.35)" stroke="rgba(210,235,255,.55)" stroke-width=".9"/>` +
                `<path d="M${x + w * 0.3} ${y + h * 0.28} L${x + w * 0.62} ${y + h * 0.28} L${x + w * 0.74} ${y + h * 0.44} L${x + w * 0.22} ${y + h * 0.44} Z" fill="rgba(175,225,255,.28)"/>` +
                `<circle cx="${x + w * 0.26}" cy="${y + h * 0.76}" r="3.2" fill="rgba(15,18,28,.85)" stroke="rgba(220,235,255,.4)" stroke-width=".6"/><circle cx="${x + w * 0.76}" cy="${y + h * 0.76}" r="3.2" fill="rgba(15,18,28,.85)" stroke="rgba(220,235,255,.4)" stroke-width=".6"/>`;
        } else if (kind === 'wardrobe') {
            shape = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="rgba(120,95,160,.32)" stroke="rgba(225,200,255,.5)" stroke-width=".8"/>` +
                `<line x1="${x + w / 2}" y1="${y + 2}" x2="${x + w / 2}" y2="${y + h - 2}" stroke="rgba(255,255,255,.24)" stroke-width=".8"/><circle cx="${x + w / 2 - 2}" cy="${y + h / 2}" r="1" fill="rgba(255,235,255,.55)"/><circle cx="${x + w / 2 + 2}" cy="${y + h / 2}" r="1" fill="rgba(255,235,255,.55)"/>`;
        } else {
            shape = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.5" fill="rgba(160,130,100,.26)" stroke="rgba(255,225,190,.5)" stroke-width=".8"/>` +
                `<line x1="${x}" y1="${y + 2}" x2="${x + w}" y2="${y + 2}" stroke="rgba(255,240,215,.55)" stroke-width="1.3"/>` +
                `<line x1="${x + 4}" y1="${y + h}" x2="${x + 4}" y2="${y + h + 3}" stroke="rgba(255,225,190,.32)" stroke-width="1"/><line x1="${x + w - 4}" y1="${y + h}" x2="${x + w - 4}" y2="${y + h + 3}" stroke="rgba(255,225,190,.32)" stroke-width="1"/>`;
        }
        const tag = String(o.name || '遮挡').slice(0, 10);
        const tagW = Math.max(20, Array.from(tag).length * 5.2 + 7);
        const badgeX = Math.max(room.x + 2, Math.min(room.x + room.w - tagW - 2, x));
        const badgeY = Math.max(room.y + 14, y - 8);
        const op = level === 'none' ? '.9' : (level === 'silhouette' ? '.72' : '.96');
        out.push(`<g class="hm-occluder occ-${esc(level)} kind-${esc(kind)}" data-hm-occluder="${esc(o.id || '')}" opacity="${op}">
            <title>${esc(o.name || '遮挡物')}：${esc(o.text || o.note || o.level || '遮挡')}</title>
            ${shape}
            <rect x="${badgeX.toFixed(1)}" y="${badgeY.toFixed(1)}" width="${tagW.toFixed(1)}" height="9" rx="3" fill="rgba(9,10,16,.76)" stroke="rgba(255,210,235,.34)" stroke-width=".5"/>
            <text x="${(badgeX + tagW / 2).toFixed(1)}" y="${(badgeY + 6.4).toFixed(1)}" text-anchor="middle" font-size="5.2" font-weight="700" fill="rgba(255,235,246,.9)">${esc(tag)}</text>
        </g>`);
    }
    return out.join('');
}

export function roomHasBlurOccluder(roomId, occList) {
    return (occList || []).some(o => o && o.room === roomId && (o.level === 'blurred' || o.kind === 'glass'));
}

function doorAnchor(a, b) {
    const ax1 = a.x, ax2 = a.x + a.w, ay1 = a.y, ay2 = a.y + a.h;
    const bx1 = b.x, bx2 = b.x + b.w, by1 = b.y, by2 = b.y + b.h;
    const ox = Math.min(ax2, bx2) - Math.max(ax1, bx1);
    const oy = Math.min(ay2, by2) - Math.max(ay1, by1);
    if (ox > 2) {
        const x = Math.max(ax1, bx1) + ox / 2;
        if (a.y < b.y) return { x, y: (ay2 + by1) / 2, horiz: true };
        return { x, y: (by2 + ay1) / 2, horiz: true };
    }
    if (oy > 2) {
        const y = Math.max(ay1, by1) + oy / 2;
        if (a.x < b.x) return { x: (ax2 + bx1) / 2, y, horiz: false };
        return { x: (bx2 + ax1) / 2, y, horiz: false };
    }
    return { x: ((ax1 + ax2) / 2 + (bx1 + bx2) / 2) / 2, y: ((ay1 + ay2) / 2 + (by1 + by2) / 2) / 2, horiz: true };
}

function doorAnchorOnRoom(room, other) {
    const cx = other.x + other.w / 2, cy = other.y + other.h / 2;
    const rcx = room.x + room.w / 2, rcy = room.y + room.h / 2;
    if (Math.abs(cx - rcx) >= Math.abs(cy - rcy)) {
        const x = cx >= rcx ? room.x + room.w : room.x;
        return { x, y: Math.max(room.y + 8, Math.min(room.y + room.h - 8, cy)), horiz: false };
    }
    const y = cy >= rcy ? room.y + room.h : room.y;
    return { x: Math.max(room.x + 8, Math.min(room.x + room.w - 8, cx)), y, horiz: true };
}

// 门：按相邻房间的共享边界画在墙上（开 / 虚掩 / 半开 / 关 / 锁 有不同颜色和门扇）
// 只要门的一侧房间在当前上下文里可见，就把门画在可见房间的墙上，被隐藏房间那一侧也看得出「这里有一扇门」。
export function doorsSvg(visibleRoomIds, cfg) {
    const rooms = cfg.rooms || [];
    const byId = new Map(rooms.map(r => [r.id, r]));
    const out = [];
    for (const d of (cfg.doors || [])) {
        if (!d) continue;
        const a = byId.get(d.a), b = byId.get(d.b);
        if (!a || !b) continue;
        const visA = visibleRoomIds.has(d.a), visB = visibleRoomIds.has(d.b);
        if (!visA && !visB) continue;
        const pos = visA && visB ? doorAnchor(a, b) : (visA ? doorAnchorOnRoom(a, b) : doorAnchorOnRoom(b, a));
        const state = String(d.state || 'closed');
        const color = state === 'open' ? '#8fe6c2' : state === 'ajar' ? '#ffd166' : state === 'half' ? '#ffb15c' : state === 'locked' ? '#ff5c80' : '#ff9dbd';
        const g = [];
        if (pos.horiz) {
            g.push(`<rect x="${(pos.x - 8).toFixed(1)}" y="${(pos.y - 1.5).toFixed(1)}" width="16" height="3" rx="1.2" fill="rgba(8,9,14,.9)" stroke="${color}" stroke-width=".9"/>`);
            if (state === 'open') g.push(`<line x1="${(pos.x - 7).toFixed(1)}" y1="${(pos.y - 5).toFixed(1)}" x2="${(pos.x - 7).toFixed(1)}" y2="${(pos.y - 1.5).toFixed(1)}" stroke="${color}" stroke-width="1"/><line x1="${(pos.x + 7).toFixed(1)}" y1="${(pos.y + 5).toFixed(1)}" x2="${(pos.x + 7).toFixed(1)}" y2="${(pos.y + 1.5).toFixed(1)}" stroke="${color}" stroke-width="1"/>`);
            else if (state === 'ajar') g.push(`<line x1="${(pos.x - 7).toFixed(1)}" y1="${(pos.y - 1.5).toFixed(1)}" x2="${(pos.x - 2).toFixed(1)}" y2="${(pos.y - 7).toFixed(1)}" stroke="${color}" stroke-width="1.1"/>`);
            else if (state === 'half') g.push(`<line x1="${(pos.x - 7).toFixed(1)}" y1="${(pos.y - 1.5).toFixed(1)}" x2="${(pos.x + 1).toFixed(1)}" y2="${(pos.y - 7).toFixed(1)}" stroke="${color}" stroke-width="1.1"/>`);
        } else {
            g.push(`<rect x="${(pos.x - 1.5).toFixed(1)}" y="${(pos.y - 8).toFixed(1)}" width="3" height="16" rx="1.2" fill="rgba(8,9,14,.9)" stroke="${color}" stroke-width=".9"/>`);
            if (state === 'open') g.push(`<line x1="${(pos.x - 5).toFixed(1)}" y1="${(pos.y - 7).toFixed(1)}" x2="${(pos.x - 1.5).toFixed(1)}" y2="${(pos.y - 7).toFixed(1)}" stroke="${color}" stroke-width="1"/><line x1="${(pos.x + 5).toFixed(1)}" y1="${(pos.y + 7).toFixed(1)}" x2="${(pos.x + 1.5).toFixed(1)}" y2="${(pos.y + 7).toFixed(1)}" stroke="${color}" stroke-width="1"/>`);
            else if (state === 'ajar') g.push(`<line x1="${(pos.x - 1.5).toFixed(1)}" y1="${(pos.y - 7).toFixed(1)}" x2="${(pos.x - 7).toFixed(1)}" y2="${(pos.y - 2).toFixed(1)}" stroke="${color}" stroke-width="1.1"/>`);
            else if (state === 'half') g.push(`<line x1="${(pos.x - 1.5).toFixed(1)}" y1="${(pos.y - 7).toFixed(1)}" x2="${(pos.x - 7).toFixed(1)}" y2="${(pos.y + 1).toFixed(1)}" stroke="${color}" stroke-width="1.1"/>`);
        }
        if (state === 'locked') g.push(`<path d="M${(pos.x - 2).toFixed(1)} ${(pos.y - 3).toFixed(1)} v-2 a2 2 0 0 1 4 0 v2" fill="none" stroke="${color}" stroke-width=".8"/><rect x="${(pos.x - 3).toFixed(1)}" y="${(pos.y - 3).toFixed(1)}" width="6" height="5" rx="1" fill="${color}"/>`);
        out.push(`<g class="hm-door st-${esc(state)}" data-hm-door="${esc(d.id || '')}"><title>${esc(d.label || `${a.name}-${b.name}`)}（${esc(state)}）</title>${g.join('')}</g>`);
    }
    return out.join('');
}

// 房间里出现两个以上角色时，在右下角贴一张双人姿势图（站贴 / 坐贴 / 躺贴……）
export function roomPairStickerSvg(room, poseId, poses, opts = {}) {
    const w = 46, h = 26;
    const x = room.x + room.w - w - 3;
    const y = room.y + room.h - h - 2;
    const label = pairPoseLabel(poseId, poses);
    return `<g class="hm-pair-sticker" data-hm-pair-sticker="${esc(poseId)}">
        <title>双人姿势：${esc(label)}（${esc(opts.aName || 'A')} × ${esc(opts.bName || 'B')}）</title>
        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w}" height="${h}" rx="4" fill="rgba(12,9,18,.78)" stroke="rgba(255,160,200,.48)" stroke-width=".6"/>
        <svg x="${(x + 1).toFixed(1)}" y="${(y + 2).toFixed(1)}" width="${w - 2}" height="${h - 4}" viewBox="0 0 160 92" preserveAspectRatio="xMidYMid meet">${pairPoseMarkup(poseId, poses, { aName: opts.aName, bName: opts.bName })}</svg>
        <text x="${(x + w - 3).toFixed(1)}" y="${(y + 7).toFixed(1)}" text-anchor="end" font-size="5" font-weight="700" fill="rgba(255,225,240,.9)">${esc(label)}</text>
    </g>`;
}