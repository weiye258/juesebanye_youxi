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

function occPoint(room, p) {
    return { x: room.x + Number(p && p.rx || 0) * room.w, y: room.y + Number(p && p.ry || 0) * room.h };
}

// 遮挡物视觉：只画「NTR 点和第三者站位点之间」的一小段竖线，不铺大块家具，避免把在场角色遮住
export function occludersSvg(room, occList) {
    const out = [];
    const ntrs = room.ntrPoints || [];
    const bys = room.bystanderPoints || [];
    for (const o of (occList || [])) {
        if (!o || o.room !== room.id) continue;
        const r = occRect(room, o);
        const cx = r.x + r.w / 2;
        const cy = r.y + r.h / 2;
        let x = cx, y = cy;
        if (ntrs.length && bys.length) {
            // 选离该遮挡物最近的一对「NTR 点 × 第三者站位点」，把竖线放在两点连线中点
            let best = null;
            let bestD = Infinity;
            for (const n of ntrs) {
                const a = occPoint(room, n);
                for (const b of bys) {
                    const q = occPoint(room, b);
                    const mx = (a.x + q.x) / 2;
                    const my = (a.y + q.y) / 2;
                    const d = (mx - cx) * (mx - cx) + (my - cy) * (my - cy);
                    if (d < bestD) { bestD = d; best = { x: mx, y: my }; }
                }
            }
            if (best) { x = best.x; y = best.y; }
        }
        const kind = String(o.kind || 'furniture').toLowerCase();
        const level = String(o.level || 'partial').toLowerCase();
        const half = Math.max(4, Math.min(8, room.h * 0.085));
        const y1 = y - half, y2 = y + half;
        const op = level === 'none' ? '.9' : '.96';
        out.push(`<g class="hm-occluder hm-occluder-line occ-${esc(level)} kind-${esc(kind)}" data-hm-occluder="${esc(o.id || '')}" opacity="${op}">
            <title>${esc(o.name || '遮挡')}：${esc(o.text || o.note || o.level || '遮挡')}</title>
            <line x1="${x.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="rgba(8,8,13,.92)" stroke-width="3.2" stroke-linecap="round"/>
            <line x1="${x.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="rgba(255,208,230,.92)" stroke-width="1.35" stroke-linecap="round"/>
            <circle cx="${x.toFixed(1)}" cy="${y1.toFixed(1)}" r="1" fill="rgba(255,225,240,.9)"/>
            <circle cx="${x.toFixed(1)}" cy="${y2.toFixed(1)}" r="1" fill="rgba(255,225,240,.9)"/>
        </g>`);
    }
    return out.join('');
}

export function roomHasBlurOccluder(roomId, occList) {
    return (occList || []).some(o => o && o.room === roomId && (o.level === 'blurred' || o.kind === 'glass'));
}

function isCorridorRoom(r) {
    return !!r && (r.id === 'hall' || r.id === 'backporch' || r.scene === 'hall');
}

function doorAnchor(a, b) {
    const ax1 = a.x, ax2 = a.x + a.w, ay1 = a.y, ay2 = a.y + a.h;
    const bx1 = b.x, bx2 = b.x + b.w, by1 = b.y, by2 = b.y + b.h;
    const ox = Math.min(ax2, bx2) - Math.max(ax1, bx1);
    const oy = Math.min(ay2, by2) - Math.max(ay1, by1);
    if (ox > 2) {
        // 标准门位：走廊一侧的房间统一把门开在离左墙 7 格（房间宽 22 格）处，宽 2 格
        const room = isCorridorRoom(a) ? b : isCorridorRoom(b) ? a : null;
        if (room) {
            const x = room.x + room.w * (8 / 22);
            const y = a.y < b.y ? (a.y + a.h + b.y) / 2 : (b.y + b.h + a.y) / 2;
            return { x, y, horiz: true, w: Math.min(24, Math.max(12, room.w * (2 / 22))) };
        }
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
    // 走廊只露出一侧房间时，门仍按标准门位画在房间靠走廊的那面墙上
    if (isCorridorRoom(other)) {
        const overlapX = Math.min(room.x + room.w, other.x + other.w) - Math.max(room.x, other.x);
        if (overlapX > 2) {
            const y = room.y >= other.y ? room.y : room.y + room.h;
            return { x: room.x + room.w * (8 / 22), y, horiz: true, w: Math.min(24, Math.max(12, room.w * (2 / 22))) };
        }
    }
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
            const dw = pos.w || 16;
            const hw = dw / 2;
            g.push(`<rect x="${(pos.x - hw).toFixed(1)}" y="${(pos.y - 1.5).toFixed(1)}" width="${dw.toFixed(1)}" height="3" rx="1.2" fill="rgba(8,9,14,.9)" stroke="${color}" stroke-width=".9"/>`);
            if (state === 'open') g.push(`<line x1="${(pos.x - hw + 1).toFixed(1)}" y1="${(pos.y - 5).toFixed(1)}" x2="${(pos.x - hw + 1).toFixed(1)}" y2="${(pos.y - 1.5).toFixed(1)}" stroke="${color}" stroke-width="1"/><line x1="${(pos.x + hw - 1).toFixed(1)}" y1="${(pos.y + 5).toFixed(1)}" x2="${(pos.x + hw - 1).toFixed(1)}" y2="${(pos.y + 1.5).toFixed(1)}" stroke="${color}" stroke-width="1"/>`);
            else if (state === 'ajar') g.push(`<line x1="${(pos.x - hw + 1).toFixed(1)}" y1="${(pos.y - 1.5).toFixed(1)}" x2="${(pos.x - hw + 5).toFixed(1)}" y2="${(pos.y - 7).toFixed(1)}" stroke="${color}" stroke-width="1.1"/>`);
            else if (state === 'half') g.push(`<line x1="${(pos.x - hw + 1).toFixed(1)}" y1="${(pos.y - 1.5).toFixed(1)}" x2="${(pos.x + 1).toFixed(1)}" y2="${(pos.y - 7).toFixed(1)}" stroke="${color}" stroke-width="1.1"/>`);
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