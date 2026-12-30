// HUD 户型图 · 房间家具后景/前景/半景遮罩/小人/漏音 SVG（P3 从 hudmap.js 拆出）
import { esc } from '../core/dom.js';
import { pairPoseById } from './pose.js';

// 家具分「后景」和「前景遮挡」两层：后景画在人物后面，前景画在人物前面，用来挡住下半身。
const SCENE_BASE = {
    parents: [88, 62], bath: [50, 62], mine: [74, 62], balcony: [50, 62], hall: [400, 18],
    toilet: [46, 84], kitchen: [64, 84], living: [96, 84], cloak: [46, 62], study: [72, 62],
    dining: [70, 84], entry: [48, 84], storage: [64, 62], laundry: [60, 62], den: [82, 62], garage: [52, 62],
};
function sceneBase(room) {
    const scene = room.scene || room.id;
    const [bw, bh] = SCENE_BASE[scene] || [64, 56];
    return { bw, bh, sx: room.w / bw, sy: room.h / bh };
}

export function sceneLayers(room) {
    const { x, y, w, h } = room;
    const scene = room.scene || room.id;
    const base = sceneBase(room);
    const back = [];
    const front = [];
    if (scene === 'parents') {
        back.push(`<rect x="${x + 10}" y="${y + 22}" width="${Math.max(28, w - 26)}" height="22" rx="2.5" fill="rgba(160,130,190,.36)" stroke="rgba(255,220,240,.38)" stroke-width="0.7"/>`);
        back.push(`<rect x="${x + 16}" y="${y + 25}" width="11" height="5" rx="1.5" fill="rgba(255,225,240,.42)"/>`);
        back.push(`<rect x="${x + 30}" y="${y + 25}" width="11" height="5" rx="1.5" fill="rgba(255,225,240,.42)"/>`);
        back.push(`<rect x="${x + w - 15}" y="${y + 19}" width="9" height="25" rx="1.5" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.2)" stroke-width="0.7"/>`);
        front.push(`<path d="M${x + 10} ${y + 35} Q${x + 28} ${y + 32} ${x + w - 16} ${y + 35} L${x + w - 16} ${y + 44} L${x + 10} ${y + 44} Z" fill="rgba(52,32,58,.96)" stroke="rgba(255,205,230,.34)" stroke-width="0.7"/>`);
        front.push(`<path d="M${x + 20} ${y + 37} Q${x + 34} ${y + 35.5} ${x + 45} ${y + 37}" fill="none" stroke="rgba(255,220,240,.2)" stroke-width="0.8"/>`);
    } else if (scene === 'bath') {
        back.push(`<path d="M${x + 14} ${y + 22} q4 -5 0 -9 M${x + 21} ${y + 22} q4 -5 0 -9 M${x + 28} ${y + 22} q4 -5 0 -9" fill="none" stroke="rgba(220,245,255,.34)" stroke-width="1"/>`);
        back.push(`<rect x="${x + 8}" y="${y + 32}" width="${w - 16}" height="11" rx="3" fill="rgba(160,220,255,.16)" stroke="rgba(210,240,255,.32)" stroke-width="0.7"/>`);
        back.push(`<line x1="${x + w / 2}" y1="${y + 16}" x2="${x + w / 2}" y2="${y + h - 4}" stroke="rgba(210,240,255,.24)" stroke-width="0.8" stroke-dasharray="2 2"/>`);
        front.push(`<rect x="${x + 8}" y="${y + 34}" width="${w - 16}" height="9" rx="3" fill="rgba(74,116,146,.94)" stroke="rgba(214,242,255,.55)" stroke-width="0.8"/>`);
        front.push(`<path d="M${x + 12} ${y + 37} q8 2 16 0" fill="none" stroke="rgba(235,250,255,.35)" stroke-width="0.7"/>`);
    } else if (scene === 'mine') {
        back.push(`<rect x="${x + 9}" y="${y + 22}" width="31" height="22" rx="2.5" fill="rgba(120,160,210,.3)" stroke="rgba(210,230,255,.36)" stroke-width="0.7"/>`);
        back.push(`<rect x="${x + 12}" y="${y + 25}" width="10" height="5" rx="1.5" fill="rgba(230,240,255,.4)"/>`);
        back.push(`<rect x="${x + w - 29}" y="${y + 22}" width="19" height="12" rx="1.5" fill="rgba(255,255,255,.1)" stroke="rgba(255,255,255,.25)" stroke-width="0.7"/>`);
        back.push(`<rect x="${x + w - 25}" y="${y + 25}" width="11" height="6" rx="1" fill="rgba(120,210,255,.45)"/>`);
        back.push(`<line x1="${x + w - 19}" y1="${y + 34}" x2="${x + w - 19}" y2="${y + 41}" stroke="rgba(255,255,255,.35)" stroke-width="1"/>`);
        front.push(`<rect x="${x + 9}" y="${y + 35}" width="31" height="9" rx="2" fill="rgba(34,48,72,.96)" stroke="rgba(180,215,255,.34)" stroke-width="0.7"/>`);
        front.push(`<path d="M${x + 15} ${y + 37} Q${x + 24} ${y + 36} ${x + 34} ${y + 37.5}" fill="none" stroke="rgba(210,230,255,.22)" stroke-width="0.8"/>`);
    } else if (scene === 'balcony') {
        back.push(`<line x1="${x + 6}" y1="${y + 26}" x2="${x + w - 6}" y2="${y + 26}" stroke="rgba(255,255,255,.28)" stroke-width="0.8"/>`);
        back.push(`<line x1="${x + 6}" y1="${y + 32}" x2="${x + w - 6}" y2="${y + 32}" stroke="rgba(255,255,255,.2)" stroke-width="0.8"/>`);
        back.push(`<path d="M${x + 16} ${y + 26} q-2 8 2 12 M${x + 27} ${y + 26} q-2 8 2 12" fill="none" stroke="rgba(255,210,230,.36)" stroke-width="1.2"/>`);
        back.push(`<circle cx="${x + w - 14}" cy="${y + 22}" r="5" fill="rgba(120,190,140,.32)"/>`);
        back.push(`<rect x="${x + w - 18}" y="${y + 26}" width="8" height="9" rx="1" fill="rgba(200,150,110,.35)"/>`);
        front.push(`<rect x="${x + 4}" y="${y + 40}" width="${w - 8}" height="9" rx="1.5" fill="rgba(38,30,52,.96)" stroke="rgba(255,205,230,.3)" stroke-width="0.7"/>`);
        front.push(`<line x1="${x + 16}" y1="${y + 40}" x2="${x + 16}" y2="${y + 49}" stroke="rgba(255,255,255,.12)" stroke-width="0.8"/><line x1="${x + 32}" y1="${y + 40}" x2="${x + 32}" y2="${y + 49}" stroke="rgba(255,255,255,.12)" stroke-width="0.8"/><line x1="${x + 48}" y1="${y + 40}" x2="${x + 48}" y2="${y + 49}" stroke="rgba(255,255,255,.12)" stroke-width="0.8"/>`);
    } else if (scene === 'hall') {
        back.push(`<line x1="${x + 12}" y1="${y + h / 2}" x2="${x + w - 12}" y2="${y + h / 2}" stroke="rgba(255,220,170,.32)" stroke-width="1.5" stroke-dasharray="5 4"/>`);
        back.push(`<circle cx="${x + w / 2}" cy="${y + h / 2}" r="2" fill="rgba(255,220,160,.7)"/>`);
    } else if (scene === 'toilet') {
        back.push(`<rect x="${x + 15}" y="${y + 32}" width="16" height="10" rx="2" fill="rgba(200,230,255,.25)" stroke="rgba(220,240,255,.38)" stroke-width="0.7"/>`);
        back.push(`<ellipse cx="${x + 23}" cy="${y + 47}" rx="8" ry="6" fill="rgba(200,230,255,.22)" stroke="rgba(220,240,255,.38)" stroke-width="0.7"/>`);
        back.push(`<rect x="${x + 8}" y="${y + 62}" width="28" height="10" rx="2" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.2)" stroke-width="0.7"/>`);
        back.push(`<circle cx="${x + 22}" cy="${y + 66}" r="2.2" fill="rgba(180,220,255,.35)"/>`);
        front.push(`<path d="M${x + 15} ${y + 47} q8 7 16 0 l0 4 q-8 6 -16 0 z" fill="rgba(52,72,94,.95)" stroke="rgba(220,240,255,.36)" stroke-width="0.7"/>`);
    } else if (scene === 'kitchen') {
        back.push(`<rect x="${x + w - 26}" y="${y + 28}" width="17" height="25" rx="1.5" fill="rgba(210,230,255,.18)" stroke="rgba(220,240,255,.34)" stroke-width="0.7"/>`);
        back.push(`<rect x="${x + 6}" y="${y + 50}" width="${w - 12}" height="10" rx="1.5" fill="rgba(190,158,124,.38)" stroke="rgba(255,225,190,.4)" stroke-width="0.7"/>`);
        back.push(`<circle cx="${x + 20}" cy="${y + 55}" r="4.2" fill="none" stroke="rgba(255,220,170,.55)" stroke-width="1"/>`);
        back.push(`<circle cx="${x + 34}" cy="${y + 55}" r="3.2" fill="none" stroke="rgba(255,220,170,.46)" stroke-width="0.8"/>`);
        back.push(`<path d="M${x + 44} ${y + 40} q10 5 16 0" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="1.5"/>`);
        front.push(`<rect x="${x + 6}" y="${y + 60}" width="${w - 12}" height="14" rx="1.5" fill="rgba(42,32,26,.96)" stroke="rgba(255,225,190,.3)" stroke-width="0.7"/>`);
        front.push(`<line x1="${x + 28}" y1="${y + 61}" x2="${x + 28}" y2="${y + 73}" stroke="rgba(255,255,255,.12)" stroke-width="0.8"/><line x1="${x + 44}" y1="${y + 61}" x2="${x + 44}" y2="${y + 73}" stroke="rgba(255,255,255,.12)" stroke-width="0.8"/>`);
    } else if (scene === 'living') {
        // 沙发靠背 / 电视墙 / 茶几（后景）
        back.push(`<rect x="${x + 12}" y="${y + 34}" width="56" height="15" rx="4" fill="rgba(224,90,138,.24)" stroke="rgba(255,180,210,.44)" stroke-width="0.8"/>`);
        back.push(`<line x1="${x + 33}" y1="${y + 35}" x2="${x + 33}" y2="${y + 48}" stroke="rgba(255,255,255,.16)" stroke-width="0.8"/>`);
        back.push(`<line x1="${x + 49}" y1="${y + 35}" x2="${x + 49}" y2="${y + 48}" stroke="rgba(255,255,255,.16)" stroke-width="0.8"/>`);
        back.push(`<rect x="${x + 78}" y="${y + 54}" width="26" height="13" rx="3" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.2)" stroke-width="0.7"/>`);
        back.push(`<rect x="${x + 85}" y="${y + 58}" width="9" height="4" rx="1" fill="rgba(255,255,255,.24)"/>`);
        back.push(`<rect x="${x + w - 30}" y="${y + 44}" width="22" height="23" rx="2" fill="rgba(80,170,255,.18)" stroke="rgba(160,220,255,.42)" stroke-width="0.8"/>`);
        back.push(`<rect x="${x + w - 26}" y="${y + 48}" width="14" height="12" rx="1.5" fill="rgba(120,200,255,.34)"/>`);
        back.push(`<line x1="${x + w - 19}" y1="${y + 67}" x2="${x + w - 19}" y2="${y + 74}" stroke="rgba(255,255,255,.35)" stroke-width="1.2"/>`);
        back.push(`<path d="M${x + w - 24} ${y + 50} l-18 18 l18 0 z" fill="rgba(120,200,255,.12)"/>`);
        // 沙发前座（前景遮挡：坐沙发上的人被挡住下半身，只露头和肩）
        front.push(`<rect x="${x + 12}" y="${y + 49}" width="56" height="20" rx="4" fill="rgba(58,31,48,.97)" stroke="rgba(255,180,210,.46)" stroke-width="0.8"/>`);
        front.push(`<line x1="${x + 33}" y1="${y + 50}" x2="${x + 33}" y2="${y + 67}" stroke="rgba(255,255,255,.15)" stroke-width="0.8"/>`);
        front.push(`<line x1="${x + 49}" y1="${y + 50}" x2="${x + 49}" y2="${y + 67}" stroke="rgba(255,255,255,.15)" stroke-width="0.8"/>`);
        front.push(`<path d="M${x + 16} ${y + 52} q10 -2 22 0 M${x + 38} ${y + 52} q8 -2 18 0" fill="none" stroke="rgba(255,210,230,.2)" stroke-width="0.8"/>`);
    } else if (scene === 'cloak') {
        back.push(`<rect x="${x + 5}" y="${y + 12}" width="${w - 10}" height="${h - 18}" rx="2" fill="rgba(150,120,190,.2)" stroke="rgba(230,205,255,.32)" stroke-width="0.7"/>`);
        for (let i = 0; i < 4; i++) back.push(`<line x1="${x + 8 + i * (w - 16) / 3}" y1="${y + 14}" x2="${x + 8 + i * (w - 16) / 3}" y2="${y + h - 8}" stroke="rgba(255,255,255,.14)" stroke-width="0.7"/>`);
        front.push(`<rect x="${x + 4}" y="${y + 30}" width="18" height="${h - 36}" rx="2" fill="rgba(58,38,72,.94)" stroke="rgba(255,205,230,.34)" stroke-width="0.7"/>`);
    } else if (scene === 'study') {
        back.push(`<rect x="${x + 6}" y="${y + 14}" width="${w - 12}" height="14" rx="1.5" fill="rgba(150,120,80,.32)" stroke="rgba(255,225,180,.34)" stroke-width="0.7"/>`);
        back.push(`<rect x="${x + 9}" y="${y + 17}" width="7" height="8" fill="rgba(230,200,160,.35)"/><rect x="${x + 18}" y="${y + 17}" width="7" height="8" fill="rgba(230,200,160,.25)"/>`);
        back.push(`<rect x="${x + 12}" y="${y + 34}" width="30" height="16" rx="1.5" fill="rgba(110,150,200,.26)" stroke="rgba(210,230,255,.34)" stroke-width="0.7"/>`);
        back.push(`<rect x="${x + 16}" y="${y + 37}" width="10" height="6" rx="1" fill="rgba(230,240,255,.35)"/>`);
        front.push(`<rect x="${x + 10}" y="${y + 44}" width="34" height="8" rx="1.5" fill="rgba(40,34,42,.95)" stroke="rgba(255,225,195,.3)" stroke-width="0.7"/>`);
    } else if (scene === 'dining') {
        back.push(`<rect x="${x + 10}" y="${y + 30}" width="${w - 20}" height="30" rx="5" fill="rgba(224,90,138,.2)" stroke="rgba(255,180,210,.38)" stroke-width="0.8"/>`);
        back.push(`<rect x="${x + 17}" y="${y + 35}" width="13" height="13" rx="2" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.2)" stroke-width="0.6"/>`);
        front.push(`<path d="M${x + 8} ${y + 46} L${x + w - 8} ${y + 46} L${x + w - 12} ${y + 60} L${x + 12} ${y + 60} Z" fill="rgba(56,32,50,.96)" stroke="rgba(255,190,220,.4)" stroke-width="0.7"/>`);
    } else if (scene === 'entry') {
        back.push(`<rect x="${x + 6}" y="${y + 20}" width="${w - 12}" height="14" rx="2" fill="rgba(120,90,70,.32)" stroke="rgba(255,220,180,.32)" stroke-width="0.7"/>`);
        back.push(`<rect x="${x + 8}" y="${y + 48}" width="${w - 16}" height="8" rx="2" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.2)" stroke-width="0.7"/>`);
        front.push(`<rect x="${x + 8}" y="${y + 54}" width="${w - 16}" height="12" rx="2" fill="rgba(48,34,28,.96)" stroke="rgba(255,220,190,.28)" stroke-width="0.7"/>`);
    } else if (scene === 'storage') {
        for (let i = 0; i < 3; i++) back.push(`<rect x="${x + 6}" y="${y + 16 + i * 15}" width="${w - 12}" height="10" rx="1" fill="rgba(160,130,100,.24)" stroke="rgba(255,225,190,.3)" stroke-width="0.7"/>`);
        back.push(`<rect x="${x + 10}" y="${y + 38}" width="14" height="12" rx="1" fill="rgba(190,160,120,.28)" stroke="rgba(255,225,190,.3)" stroke-width="0.6"/>`);
        front.push(`<rect x="${x + w - 26}" y="${y + 34}" width="20" height="24" rx="1.5" fill="rgba(54,42,32,.94)" stroke="rgba(255,220,180,.28)" stroke-width="0.7"/>`);
    } else if (scene === 'laundry') {
        back.push(`<circle cx="${x + 16}" cy="${y + 28}" r="8" fill="rgba(190,220,255,.18)" stroke="rgba(220,245,255,.36)" stroke-width="0.8"/><circle cx="${x + 16}" cy="${y + 28}" r="4" fill="rgba(200,235,255,.24)"/>`);
        back.push(`<line x1="${x + 6}" y1="${y + 44}" x2="${x + w - 6}" y2="${y + 44}" stroke="rgba(255,255,255,.22)" stroke-width="0.8"/>`);
        front.push(`<rect x="${x + 6}" y="${y + 46}" width="${w - 12}" height="10" rx="2" fill="rgba(36,46,64,.95)" stroke="rgba(180,220,255,.3)" stroke-width="0.7"/>`);
    } else if (scene === 'den') {
        back.push(`<rect x="${x + 8}" y="${y + 14}" width="${w - 16}" height="10" rx="2" fill="rgba(90,160,255,.18)" stroke="rgba(160,220,255,.34)" stroke-width="0.7"/>`);
        back.push(`<rect x="${x + 12}" y="${y + 32}" width="${w - 24}" height="6" rx="2" fill="rgba(224,90,138,.16)" stroke="rgba(255,180,210,.28)" stroke-width="0.6"/>`);
        front.push(`<rect x="${x + w - 30}" y="${y + 40}" width="20" height="12" rx="3" fill="rgba(52,34,64,.94)" stroke="rgba(255,205,230,.3)" stroke-width="0.7"/>`);
    } else if (scene === 'garage') {
        back.push(`<path d="M${x + 8} ${y + 38} l10 -10 l24 0 l8 10 z" fill="rgba(120,160,200,.22)" stroke="rgba(210,235,255,.36)" stroke-width="0.8"/>`);
        back.push(`<rect x="${x + 8}" y="${y + 38}" width="${w - 16}" height="13" rx="3" fill="rgba(100,140,190,.2)" stroke="rgba(210,235,255,.32)" stroke-width="0.7"/>`);
        front.push(`<rect x="${x + 8}" y="${y + 45}" width="${w - 16}" height="9" rx="3" fill="rgba(38,44,62,.96)" stroke="rgba(210,235,255,.28)" stroke-width="0.7"/>`);
    }
    return {
        back: back.length ? `<g transform="translate(${x},${y}) scale(${base.sx.toFixed(3)},${base.sy.toFixed(3)}) translate(${-x},${-y})">${back.join('')}</g>` : '',
        front: front.length ? `<g transform="translate(${x},${y}) scale(${base.sx.toFixed(3)},${base.sy.toFixed(3)}) translate(${-x},${-y})">${front.join('')}</g>` : '',
    };
}

export function privacyOverlay(room, view) {
    const { x, y, w, h } = room;
    if (view === 'frosted') {
        return `
            <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="rgba(170,220,255,.18)"/>
            <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="url(#hm-frost)" opacity=".8"/>
            <line x1="${x + 4}" y1="${y + 8}" x2="${x + 4}" y2="${y + h - 6}" stroke="rgba(220,245,255,.44)" stroke-width="1.2"/>
            <line x1="${x + w - 4}" y1="${y + 8}" x2="${x + w - 4}" y2="${y + h - 6}" stroke="rgba(220,245,255,.44)" stroke-width="1.2"/>`;
    }
    if (view === 'ajar') {
        return `
            <polygon points="${x + w * 0.46},${y} ${x + w},${y} ${x + w},${y + h} ${x + w * 0.58},${y + h}" fill="rgba(7,8,13,.78)"/>
            <line x1="${x + w * 0.46}" y1="${y + 4}" x2="${x + w * 0.58}" y2="${y + h - 4}" stroke="rgba(255,255,255,.16)" stroke-width="1"/>
            <polygon points="${x + w * 0.34},${y + h - 1} ${x + w * 0.44},${y + h - 1} ${x + w * 0.38},${y + h - 15}" fill="rgba(255,214,150,.32)"/>`;
    }
    if (view === 'half') {
        return `
            <rect x="${x + w * 0.55}" y="${y + 2}" width="${w * 0.42}" height="${h - 4}" rx="2" fill="rgba(9,10,15,.78)" stroke="rgba(255,255,255,.18)" stroke-width="0.8"/>
            <line x1="${x + w * 0.68}" y1="${y + 4}" x2="${x + w * 0.68}" y2="${y + h - 4}" stroke="rgba(255,255,255,.14)" stroke-width="0.8"/>
            <line x1="${x + w * 0.83}" y1="${y + 4}" x2="${x + w * 0.83}" y2="${y + h - 4}" stroke="rgba(255,255,255,.14)" stroke-width="0.8"/>`;
    }
    if (view === 'curtain') {
        return `
            <path d="M${x + 2} ${y + 2} L${x + w * 0.56} ${y + 2} Q${x + w * 0.44} ${y + h * 0.5} ${x + w * 0.52} ${y + h - 2} L${x + 2} ${y + h - 2} Z" fill="rgba(30,24,42,.78)"/>
            <path d="M${x + w * 0.16} ${y + 2} q-5 ${h * 0.46} 0 ${h - 4} M${x + w * 0.32} ${y + 2} q-5 ${h * 0.46} 0 ${h - 4} M${x + w * 0.47} ${y + 2} q-4 ${h * 0.46} 0 ${h - 4}" fill="none" stroke="rgba(255,210,230,.22)" stroke-width="1.1"/>`;
    }
    if (view === 'dark') {
        return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="rgba(5,6,10,.78)"/><circle cx="${x + w - 10}" cy="${y + 12}" r="2" fill="rgba(255,235,190,.38)"/>`;
    }
    return '';
}

export function occupantSlots(room) {
    const { x, y, w, h } = room;
    const scene = room.scene || room.id;
    const base = sceneBase(room);
    const sx = base.sx, sy = base.sy;
    if (h < 26) {
        return { compact: true, items: [0, 1, 2, 3, 4].map(i => ({ cx: x + w * 0.36 + i * w * 0.13, cy: y + h - Math.max(4, h * 0.22) })) };
    }
    // 先在「设计基准坐标」里摆放（与家具位置匹配），再按房间实际宽高缩放到房间里
    const mk = (localBaseY, localXs) => ({
        compact: false,
        items: localXs.map(lx => ({ cx: x + lx * sx, base: y + localBaseY * sy })),
    });
    // 坐标为房间基准宽高的比例，便于放大 / 缩小房间时人物仍站在家具旁
    const rw = v => v * base.bw;
    const rh = v => v * base.bh;
    if (scene === 'parents') return mk(rh(0.71), [rw(0.36), rw(0.64), rw(0.5), rw(0.18), rw(0.82)]);
    if (scene === 'bath') return mk(rh(0.66), [rw(0.38), rw(0.62), rw(0.5), rw(0.2), rw(0.8)]);
    if (scene === 'mine') return mk(rh(0.69), [rw(0.3), rw(0.5), rw(0.7), rw(0.18), rw(0.82)]);
    if (scene === 'balcony') return mk(rh(0.76), [rw(0.64), rw(0.8), rw(0.55), rw(0.28), rw(0.42)]);
    if (scene === 'toilet') return mk(rh(0.7), [rw(0.42), rw(0.62), rw(0.28), rw(0.75), rw(0.5)]);
    if (scene === 'kitchen') return mk(rh(0.8), [rw(0.26), rw(0.48), rw(0.7), rw(0.36), rw(0.84)]);
    if (scene === 'living') return mk(rh(0.65), [rw(0.3), rw(0.5), rw(0.66), rw(0.18), rw(0.82)]);
    if (scene === 'cloak') return mk(rh(0.77), [rw(0.54), rw(0.74), rw(0.36), rw(0.22), rw(0.86)]);
    if (scene === 'study') return mk(rh(0.84), [rw(0.36), rw(0.62), rw(0.5), rw(0.22), rw(0.82)]);
    if (scene === 'dining') return mk(rh(0.7), [rw(0.34), rw(0.66), rw(0.5), rw(0.2), rw(0.82)]);
    if (scene === 'entry') return mk(rh(0.76), [rw(0.36), rw(0.62), rw(0.5), rw(0.22), rw(0.78)]);
    if (scene === 'storage') return mk(rh(0.86), [rw(0.34), rw(0.6), rw(0.48), rw(0.2), rw(0.78)]);
    if (scene === 'laundry') return mk(rh(0.86), [rw(0.4), rw(0.68), rw(0.54), rw(0.24), rw(0.84)]);
    if (scene === 'den') return mk(rh(0.9), [rw(0.38), rw(0.64), rw(0.52), rw(0.22), rw(0.82)]);
    if (scene === 'garage') return mk(rh(0.88), [rw(0.42), rw(0.68), rw(0.55), rw(0.24), rw(0.84)]);
    const localStart = base.bw * 0.22;
    return mk(base.bh - 9, [localStart, localStart + base.bw * 0.16, localStart + base.bw * 0.32, localStart + base.bw * 0.02, localStart + base.bw * 0.46]);
}

export function prefersReducedMotion() {
    try {
        return typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (_) {
        return false;
    }
}

export function tokenColor(o) {
    if (o.self) return '#e05a8a';
    if (o.npc) return '#5c7fa8';
    const palette = ['#c39a4a', '#5c7fa8', '#b06ab3', '#4aa88a', '#d07a5a', '#8a8ad0', '#c56a8b', '#7a9e4a'];
    return palette[hashPct(o.name || '?', 7) % palette.length];
}

export function bubbleSvg(text, y, accent, maxChars, maxW, dx) {
    const raw = String(text || '').trim();
    if (!raw) return '';
    const capChars = Math.max(4, Math.round(Number(maxChars) || 18));
    const widthCap = Math.max(24, Number(maxW) || 126);
    const chars = Array.from(raw);
    const short = chars.length > capChars ? chars.slice(0, Math.max(1, capChars - 1)).join('') + '…' : raw;
    const tw = Math.max(24, Math.min(widthCap, Array.from(short).length * 6.05 + 10));
    const ty = y == null ? -30.5 : y;
    const ox = Number(dx) || 0;
    return `<g class="hm-bubble" transform="translate(${ox.toFixed(1)},0)" filter="url(#hm-shadow)">
        <rect x="${(-tw / 2).toFixed(1)}" y="${ty}" width="${tw.toFixed(1)}" height="12" rx="4.5" fill="rgba(9,10,16,.94)" stroke="${accent || 'rgba(255,210,230,.55)'}" stroke-width="0.8"/>
        <path d="M-3 ${ty + 12} L0 ${ty + 16.5} L3 ${ty + 12} Z" fill="rgba(9,10,16,.94)" stroke="${accent || 'rgba(255,210,230,.55)'}" stroke-width="0.6"/>
        <text x="0" y="${ty + 8.3}" text-anchor="middle" font-size="6.1" font-weight="600" fill="#fff6fa">${esc(short)}</text>
    </g>`;
}

// 双人站位：前/后两个小人贴在一起（A 前 B 后），按姿势模式调整间距与高低
function pairTokenLayout(mode) {
    if (mode === 'sit') return {
        front: { dx: 2.6, dy: 2.4, s: 0.86, rot: 0 },
        back: { dx: -3.2, dy: -0.6, s: 0.9, rot: 0 },
    };
    if (mode === 'kneel') return {
        front: { dx: 2.5, dy: 2.0, s: 0.84, rot: 0 },
        back: { dx: -3.0, dy: -0.8, s: 0.88, rot: 0 },
    };
    if (mode === 'lie') return {
        front: { dx: 2.8, dy: 1.0, s: 0.82, rot: 68 },
        back: { dx: -2.6, dy: -1.2, s: 0.84, rot: 68 },
    };
    if (mode === 'wall') return {
        front: { dx: 2.0, dy: 1.3, s: 0.86, rot: 7 },
        back: { dx: -2.8, dy: -0.9, s: 0.9, rot: 5 },
    };
    return {
        front: { dx: 2.8, dy: 1.3, s: 0.88, rot: 3 },
        back: { dx: -3.0, dy: -1.1, s: 0.93, rot: 2 },
    };
}

export function occupantsSvg(list, room, view, cfg, shakeOn, opts = {}) {
    const shown = (list || []).slice(0, 5);
    if (!shown.length) return '';
    const slot = occupantSlots(room);
    const out = [];
    const speechCount = shown.filter(o => o && o.speech).length;
    let bubbleIdx = 0;
    const pairOpts = opts && opts.pose && opts.pose.poseId ? opts.pose : null;
    const pairFront = pairOpts ? shown.find(o => String(o && o.name) === String(pairOpts.frontName)) : null;
    const pairBack = pairOpts ? shown.find(o => String(o && o.name) === String(pairOpts.backName)) : null;
    const usePair = !slot.compact && !!(pairFront && pairBack && pairFront !== pairBack);
    const pose = usePair ? pairPoseById(pairOpts.poseId, cfg && cfg.pairPoses) : null;
    const layout = usePair ? pairTokenLayout(pose ? pose.mode : 'stand') : null;

    const drawToken = (o, pos, tokenOpts = {}) => {
        if (!pos) return;
        const fill = tokenColor(o);
        const ch = String(o.name || '?').slice(0, 1);
        const opacity = o.known === false ? '.55' : '1';
        const blurBody = view === 'frosted' ? ' filter="url(#hm-blur)" opacity=".88"' : '';
        const delay = -((tokenOpts.idx * 0.17 + 0.05) % 0.5).toFixed(2);
        const pairRole = tokenOpts.pairRole || '';
        const pairAttrs = pairRole ? ` data-hm-pair-role="${pairRole}" data-hm-pair-pose="${esc(pairOpts.poseId)}"` : '';
        if (slot.compact) {
            out.push(`<g class="hm-occ ${o.self ? 'self' : ''}" data-hm-name="${esc(o.name)}"${pairAttrs} transform="translate(${pos.cx.toFixed(1)},${pos.cy.toFixed(1)})" opacity="${opacity}"><g>`);
            if (shakeOn) out.push(`<animateTransform attributeName="transform" type="translate" values="0 0;1 -0.6;-0.8 0.4;0 0" dur="${cfg.effects.shakeSpeed}s" repeatCount="indefinite" begin="${delay}s"/>`);
            out.push(`<circle r="5.2" fill="${fill}" stroke="rgba(255,255,255,.64)" stroke-width="0.7"/><text y="2.1" text-anchor="middle" font-size="6" font-weight="700" fill="#fff">${esc(ch)}</text></g></g>`);
            return;
        }
        const a = Math.max(0.35, Number(cfg.effects.shakeAmplitude) || 1.15);
        const dur = Math.max(0.15, Number(cfg.effects.shakeSpeed) || 0.55);
        const values = pairRole === 'back'
            ? `0 0;${(a * 0.55).toFixed(2)} ${(-a * 0.85).toFixed(2)};${(-a * 0.2).toFixed(2)} ${(a * 0.4).toFixed(2)};0 0`
            : pairRole === 'front'
                ? `0 0;${(-a * 0.42).toFixed(2)} ${(a * 0.7).toFixed(2)};${(a * 0.18).toFixed(2)} ${(-a * 0.35).toFixed(2)};0 0`
                : `0 0;${a.toFixed(2)} ${(-a * 0.55).toFixed(2)};${(-a * 0.8).toFixed(2)} ${(a * 0.45).toFixed(2)};${(a * 0.35).toFixed(2)} ${(a * 0.2).toFixed(2)};0 0`;
        out.push(`<g class="hm-occ ${o.self ? 'self' : ''}${pairRole ? ' hm-occ-pair' : ''}" data-hm-name="${esc(o.name)}"${pairAttrs} transform="translate(${pos.cx.toFixed(1)},${pos.base.toFixed(1)})" opacity="${opacity}">`);
        // 名字标签药丸（在地图上直接认出谁是谁）；双人时后位标签抬到头顶，避免两个药丸叠在一起
        const nameShort = Array.from(String(o.name || '?')).slice(0, 4).join('');
        const nw = Math.max(15, nameShort.length * 6.1 + 6);
        const nameShift = tokenOpts.nameShift != null ? tokenOpts.nameShift : 0;
        out.push(`<g class="hm-name-tag"${nameShift ? ` transform="translate(0,${nameShift})"` : ''}><rect x="${(-nw / 2).toFixed(1)}" y="1.8" width="${nw.toFixed(1)}" height="8.6" rx="3.4" fill="rgba(7,8,13,.86)" stroke="${fill}" stroke-opacity=".65" stroke-width="0.6"/><text x="0" y="8.1" text-anchor="middle" font-size="5.2" font-weight="700" fill="rgba(255,255,255,.94)">${esc(nameShort)}</text></g>`);
        if (o.speech) {
            const multi = speechCount > 1;
            const cap = multi ? 9 : 16;
            const maxW = multi ? 58 : 112;
            const dx = multi ? (bubbleIdx === 0 ? -16 : (bubbleIdx === 1 ? 16 : 0)) : 0;
            const by = tokenOpts.bubbleY != null ? tokenOpts.bubbleY : (bubbleIdx >= 2 ? -45 : -30.5);
            out.push(bubbleSvg(o.speech, by, o.self ? 'rgba(255,150,195,.8)' : 'rgba(255,220,180,.65)', cap, maxW, dx));
            bubbleIdx += 1;
        }
        // 小人：肩身 + 头（头里写名字首字）；双人共用一组贴靠 + 抖动动画
        const scale = tokenOpts.scale || 1;
        const rot = tokenOpts.rot || 0;
        const bodyTransform = Math.abs(scale - 1) > 0.001 || rot ? ` transform="rotate(${rot}) scale(${scale})"` : '';
        out.push(`<g class="hm-occ-body">`);
        if (shakeOn) out.push(`<animateTransform attributeName="transform" type="translate" values="${values}" dur="${dur}s" repeatCount="indefinite" begin="${delay}s"/>`);
        out.push(`<g${bodyTransform}>`);
        out.push(`<path d="M-6.2 -9.4 Q-6.6 -2.8 0 -1.1 Q6.6 -2.8 6.2 -9.4 Z" fill="${fill}" stroke="rgba(255,255,255,.55)" stroke-width="0.6"${blurBody}/>`);
        out.push(`<circle cx="0" cy="-13.2" r="5.1" fill="${fill}" stroke="rgba(255,255,255,.82)" stroke-width="0.85"/>`);
        out.push(`<text x="0" y="-11" text-anchor="middle" font-size="6.4" font-weight="800" fill="#fff">${esc(ch)}</text>`);
        if (o.action) out.push(`<text x="0" y="-20.2" text-anchor="middle" font-size="5.2" font-weight="700" fill="rgba(255,230,190,.9)">${esc(String(o.action).slice(0, 8))}</text>`);
        if (shakeOn) {
            const pulse = `dur="${(dur * 1.45).toFixed(2)}s" repeatCount="indefinite" begin="${delay}s"`;
            out.push(`<path d="M-8.8 -12.2 q-1.5 2.4 0 4.8 M8.8 -12.2 q1.5 2.4 0 4.8" fill="none" stroke="rgba(255,170,205,.78)" stroke-width="0.65" stroke-linecap="round" opacity="0"><animate attributeName="opacity" values=".1;.85;.1" ${pulse}/></path>`);
        }
        out.push(`</g></g></g>`);
    };

    if (usePair) {
        const anchor = slot.items[Math.min(1, slot.items.length - 1)] || { cx: room.x + room.w / 2, base: room.y + room.h * 0.8 };
        const basePos = { cx: anchor.cx, base: anchor.base };
        drawToken(pairBack, { cx: basePos.cx + layout.back.dx, base: basePos.base + layout.back.dy }, {
            idx: 0, pairRole: 'back', scale: layout.back.s, rot: layout.back.rot, nameShift: -28.5, bubbleY: -44.5,
        });
        drawToken(pairFront, { cx: basePos.cx + layout.front.dx, base: basePos.base + layout.front.dy }, {
            idx: 1, pairRole: 'front', scale: layout.front.s, rot: layout.front.rot, nameShift: 2.2, bubbleY: -44.5,
        });
        const rest = shown.filter(o => o !== pairBack && o !== pairFront);
        rest.forEach((o, j) => {
            const pos = slot.items[Math.min(2 + j, slot.items.length - 1)];
            drawToken(o, pos, { idx: 2 + j });
        });
        return out.join('');
    }

    shown.forEach((o, i) => {
        const pos = slot.items[Math.min(i, slot.items.length - 1)];
        drawToken(o, pos, { idx: i });
    });
    return out.join('');
}

export function hashPct(ch, i) {
    let h = (2166136261 ^ Math.imul(i + 1, 97)) >>> 0;
    for (const c of Array.from(String(ch))) {
        h ^= c.codePointAt(0) || 0;
        h = Math.imul(h, 16777619) >>> 0;
    }
    return (h >>> 0) % 100;
}

export function leakChars(text, clarity, missing) {
    const c = Math.max(0, Math.min(1, Number(clarity)));
    const punct = /[，。…—、！？,.!?·\s]/;
    return Array.from(String(text || '')).map((ch, i) => {
        if (punct.test(ch)) return { ch, hole: false };
        if (c >= 1) return { ch, hole: false };
        const clear = c > 0 && (hashPct(ch, i) < c * 100);
        return clear ? { ch, hole: false } : { ch: missing || '□', hole: true };
    });
}

export function soundLeakSvg(room, view, cfg) {
    const eff = cfg.effects || {};
    if (!eff.hear || view === 'open' || !room.sound) return '';
    const clarity = eff.hearClarity && Number.isFinite(Number(eff.hearClarity[view])) ? Number(eff.hearClarity[view]) : 0.45;
    const fs = room.w < 56 ? 5.0 : 5.6;
    const maxChars = Math.max(2, Math.floor((room.w - 13) / (fs * 0.92)));
    let parts = leakChars(room.sound, clarity, eff.hearMissingChar);
    if (parts.length > maxChars) parts = [...parts.slice(0, maxChars - 1), { ch: '…', hole: false }];
    const spans = parts.map(p => `<tspan fill="${p.hole ? 'rgba(255,198,226,.76)' : 'rgba(255,236,245,.96)'}" font-weight="${p.hole ? '700' : '600'}">${esc(p.ch)}</tspan>`).join('');
    return `<text x="${room.x + 5.5}" y="${room.y + room.h - 4.2}" font-size="${fs}" letter-spacing="0.2" opacity=".95"><tspan fill="rgba(255,150,195,.9)">♪</tspan>${spans}</text>`;
}
