// HUD 户型图 · 房间家具后景/前景/半景遮罩/小人/漏音 SVG（P3 从 hudmap.js 拆出）
import { esc } from '../core/dom.js';
import { pairPoseById } from './pose.js';
import { assignSceneStage } from './stage.js';

// 每个场景里真正能挡人的现场家具（相对房间 0~1 的矩形），点位贴在家具边缘由家具本身自然遮住半个，不画额外遮挡线
const SCENE_COVER_RECTS = {
    living: [{ rx: 0.055, ry: 0.26, rw: 0.125, rh: 0.44 }, { rx: 0.18, ry: 0.79, rw: 0.32, rh: 0.13 }, { rx: 0.30, ry: 0.46, rw: 0.21, rh: 0.14 }, { rx: 0.65, ry: 0.13, rw: 0.13, rh: 0.17 }, { rx: 0.87, ry: 0.25, rw: 0.08, rh: 0.4 }],
    parents: [{ rx: 0.06, ry: 0.24, rw: 0.34, rh: 0.36 }, { rx: 0.74, ry: 0.16, rw: 0.16, rh: 0.42 }, { rx: 0.05, ry: 0.68, rw: 0.12, rh: 0.16 }],
    mine: [{ rx: 0.06, ry: 0.26, rw: 0.3, rh: 0.34 }, { rx: 0.68, ry: 0.18, rw: 0.22, rh: 0.16 }, { rx: 0.74, ry: 0.52, rw: 0.14, rh: 0.24 }],
    study: [{ rx: 0.06, ry: 0.12, rw: 0.5, rh: 0.14 }, { rx: 0.26, ry: 0.4, rw: 0.28, rh: 0.14 }, { rx: 0.78, ry: 0.2, rw: 0.14, rh: 0.36 }],
    bath: [{ rx: 0.06, ry: 0.44, rw: 0.38, rh: 0.28 }, { rx: 0.62, ry: 0.14, rw: 0.28, rh: 0.52 }, { rx: 0.14, ry: 0.18, rw: 0.24, rh: 0.13 }],
    toilet: [{ rx: 0.1, ry: 0.32, rw: 0.16, rh: 0.12 }, { rx: 0.7, ry: 0.26, rw: 0.2, rh: 0.14 }, { rx: 0.66, ry: 0.58, rw: 0.24, rh: 0.16 }],
    kitchen: [{ rx: 0.06, ry: 0.14, rw: 0.72, rh: 0.12 }, { rx: 0.06, ry: 0.26, rw: 0.1, rh: 0.48 }, { rx: 0.64, ry: 0.2, rw: 0.14, rh: 0.26 }, { rx: 0.32, ry: 0.36, rw: 0.24, rh: 0.16 }],
    dining: [{ rx: 0.24, ry: 0.38, rw: 0.36, rh: 0.3 }, { rx: 0.78, ry: 0.22, rw: 0.16, rh: 0.4 }, { rx: 0.36, ry: 0.72, rw: 0.12, rh: 0.09 }],
    entry: [{ rx: 0.06, ry: 0.16, rw: 0.48, rh: 0.13 }, { rx: 0.68, ry: 0.4, rw: 0.22, rh: 0.22 }, { rx: 0.22, ry: 0.58, rw: 0.36, rh: 0.28 }],
    balcony: [{ rx: 0.8, ry: 0.77, rw: 0.06, rh: 0.09 }, { rx: 0.14, ry: 0.14, rw: 0.22, rh: 0.2 }, { rx: 0.56, ry: 0.14, rw: 0.22, rh: 0.2 }],
    cloak: [{ rx: 0.06, ry: 0.12, rw: 0.88, rh: 0.18 }, { rx: 0.06, ry: 0.38, rw: 0.16, rh: 0.48 }, { rx: 0.74, ry: 0.42, rw: 0.16, rh: 0.36 }],
    storage: [{ rx: 0.06, ry: 0.14, rw: 0.88, rh: 0.14 }, { rx: 0.06, ry: 0.36, rw: 0.88, rh: 0.14 }, { rx: 0.12, ry: 0.68, rw: 0.18, rh: 0.18 }, { rx: 0.72, ry: 0.5, rw: 0.2, rh: 0.36 }],
    laundry: [{ rx: 0.08, ry: 0.24, rw: 0.22, rh: 0.3 }, { rx: 0.66, ry: 0.24, rw: 0.24, rh: 0.24 }],
    den: [{ rx: 0.2, ry: 0.42, rw: 0.18, rh: 0.14 }, { rx: 0.42, ry: 0.42, rw: 0.18, rh: 0.14 }, { rx: 0.68, ry: 0.36, rw: 0.22, rh: 0.36 }],
    garage: [{ rx: 0.1, ry: 0.4, rw: 0.58, rh: 0.44 }, { rx: 0.76, ry: 0.18, rw: 0.16, rh: 0.48 }],
};

export function sceneCoverRects(scene) {
    const list = SCENE_COVER_RECTS[scene];
    if (list) return list;
    // mine 场景也被客房 / 佣人房复用；其余未知场景沿用通用柜/桌
    return SCENE_COVER_RECTS.mine;
}

// 由现场家具边缘推导 NTR 点 / 第三者站位点：点在家具边线上，家具层盖住一半 => 自然遮挡
export function naturalPointSlots(scene, kind) {
    const rects = sceneCoverRects(scene);
    const pick = i => rects[i % rects.length];
    const anchors = kind === 'ntr'
        ? [[0, 'top', 0.32], [1, 'top', 0.66], [2, 'right', 0.46]]
        : [[0, 'right', 0.58], [1, 'top', 0.42], [2, 'bottom', 0.56]];
    return anchors.map(([ri, edge, t]) => {
        const r = pick(ri);
        let rx = r.rx + r.rw * t;
        let ry = r.ry + r.rh * t;
        if (edge === 'top') { rx = r.rx + r.rw * t; ry = r.ry; }
        else if (edge === 'bottom') { rx = r.rx + r.rw * t; ry = r.ry + r.rh; }
        else if (edge === 'right') { rx = r.rx + r.rw; ry = r.ry + r.rh * t; }
        else if (edge === 'left') { rx = r.rx; ry = r.ry + r.rh * t; }
        return [Math.max(0.04, Math.min(0.96, rx)), Math.max(0.06, Math.min(0.94, ry))];
    });
}

// 统一房型：标准房间 198×135（22×15 格 × 9），家具全部按房间比例画在人物下层，不画压人的前景
export function sceneLayers(room) {
    const { x, y, w, h } = room;
    const scene = room.scene || room.id;
    const back = [];
    const X = f => x + f * w;
    const Y = f => y + f * h;
    const W = f => f * w;
    const H = f => f * h;
    const box = (rx, ry, rw, rh, fill, stroke, r = 3, sw = 0.8) =>
        `<rect x="${X(rx).toFixed(1)}" y="${Y(ry).toFixed(1)}" width="${W(rw).toFixed(1)}" height="${H(rh).toFixed(1)}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
    const ln = (x1, y1, x2, y2, stroke, sw = 0.8, dash = '') =>
        `<line x1="${X(x1).toFixed(1)}" y1="${Y(y1).toFixed(1)}" x2="${X(x2).toFixed(1)}" y2="${Y(y2).toFixed(1)}" stroke="${stroke}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
    const dot = (cx, cy, r, fill, stroke, sw = 0.7) =>
        `<circle cx="${X(cx).toFixed(1)}" cy="${Y(cy).toFixed(1)}" r="${r.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
    const sofaFill = 'rgba(224,90,138,.22)', sofaStroke = 'rgba(255,168,204,.65)';
        const whiteFill = 'rgba(255,255,255,.055)', whiteStroke = 'rgba(255,255,255,.24)';

    if (scene === 'living') {
        // C 方厅：左侧竖沙发 + 左下横沙发组成 L 型，电视靠右墙，茶几居中，右上单椅，右下绿植
        back.push(box(0.055, 0.26, 0.125, 0.44, sofaFill, sofaStroke, 5));
        back.push(box(0.055, 0.26, 0.045, 0.44, 'rgba(255,168,204,.16)', sofaStroke, 4, 0.6));
        back.push(ln(0.115, 0.34, 0.115, 0.65, 'rgba(255,220,238,.2)', 0.7));
        back.push(box(0.18, 0.79, 0.32, 0.13, sofaFill, sofaStroke, 5));
        back.push(box(0.18, 0.88, 0.32, 0.04, 'rgba(255,168,204,.16)', sofaStroke, 3, 0.6));
        back.push(box(0.87, 0.25, 0.08, 0.4, 'rgba(120,180,255,.12)', 'rgba(160,215,255,.5)', 3));
        back.push(ln(0.91, 0.31, 0.91, 0.59, '#8fd0ff', 2.2));
        back.push(box(0.30, 0.46, 0.21, 0.14, whiteFill, whiteStroke, 7));
        back.push(box(0.65, 0.13, 0.13, 0.17, whiteFill, whiteStroke, 6));
        back.push(dot(0.91, 0.86, 5.5, 'rgba(110,190,145,.3)', 'rgba(150,225,180,.5)'));
        back.push(box(0.885, 0.88, 0.04, 0.06, 'rgba(180,140,105,.45)', 'rgba(230,200,165,.4)', 1.5, 0.5));
        back.push(`<rect x="${X(0.2).toFixed(1)}" y="${Y(0.2).toFixed(1)}" width="${W(0.6).toFixed(1)}" height="${H(0.58).toFixed(1)}" rx="14" fill="rgba(255,138,181,.025)" stroke="rgba(255,138,181,.22)" stroke-width=".7" stroke-dasharray="5 4"/>`);
    } else if (scene === 'parents') {
        back.push(box(0.06, 0.24, 0.34, 0.36, 'rgba(160,130,190,.3)', 'rgba(255,220,240,.38)', 4));
        back.push(box(0.08, 0.28, 0.12, 0.1, 'rgba(255,225,240,.35)', 'rgba(255,225,240,.3)', 2, 0.5));
        back.push(box(0.22, 0.28, 0.12, 0.1, 'rgba(255,225,240,.35)', 'rgba(255,225,240,.3)', 2, 0.5));
        back.push(box(0.74, 0.16, 0.16, 0.42, 'rgba(120,95,160,.28)', 'rgba(225,200,255,.45)', 3));
        back.push(ln(0.82, 0.18, 0.82, 0.56, 'rgba(255,255,255,.2)', 0.7));
        back.push(box(0.05, 0.68, 0.12, 0.16, whiteFill, whiteStroke, 3));
        back.push(dot(0.11, 0.72, 4, 'rgba(255,220,170,.45)', 'rgba(255,235,200,.35)'));
        back.push(ln(0.62, 0.08, 0.86, 0.08, 'rgba(190,230,255,.5)', 2.2));
    } else if (scene === 'mine') {
        back.push(box(0.06, 0.26, 0.3, 0.34, 'rgba(120,160,210,.26)', 'rgba(210,230,255,.36)', 4));
        back.push(box(0.085, 0.3, 0.11, 0.09, 'rgba(230,240,255,.35)', 'rgba(230,240,255,.25)', 2, 0.5));
        back.push(box(0.68, 0.18, 0.22, 0.16, whiteFill, whiteStroke, 3));
        back.push(box(0.73, 0.21, 0.12, 0.09, 'rgba(120,210,255,.38)', 'rgba(160,230,255,.35)', 1.5, 0.5));
        back.push(ln(0.79, 0.38, 0.79, 0.56, 'rgba(255,255,255,.3)', 1));
        back.push(box(0.74, 0.52, 0.14, 0.24, 'rgba(120,95,160,.22)', 'rgba(225,200,255,.36)', 3));
        back.push(ln(0.6, 0.08, 0.84, 0.08, 'rgba(190,230,255,.45)', 2));
    } else if (scene === 'study') {
        back.push(box(0.06, 0.12, 0.5, 0.14, 'rgba(150,120,80,.3)', 'rgba(255,225,180,.36)', 2));
        back.push(ln(0.14, 0.14, 0.14, 0.25, 'rgba(230,200,160,.35)', 1));
        back.push(ln(0.24, 0.14, 0.24, 0.25, 'rgba(230,200,160,.3)', 1));
        back.push(box(0.26, 0.4, 0.28, 0.14, 'rgba(110,150,200,.24)', 'rgba(210,230,255,.36)', 3));
        back.push(box(0.31, 0.43, 0.11, 0.06, 'rgba(230,240,255,.32)', 'rgba(230,240,255,.25)', 1.5, 0.5));
        back.push(box(0.32, 0.6, 0.16, 0.1, whiteFill, whiteStroke, 4));
        back.push(box(0.78, 0.2, 0.14, 0.36, 'rgba(120,95,160,.22)', 'rgba(225,200,255,.36)', 3));
    } else if (scene === 'bath') {
        back.push(box(0.06, 0.44, 0.38, 0.28, 'rgba(160,220,255,.16)', 'rgba(210,240,255,.36)', 8));
        back.push(ln(0.1, 0.48, 0.4, 0.48, 'rgba(235,250,255,.35)', 1));
        back.push(box(0.62, 0.14, 0.28, 0.52, 'rgba(170,220,255,.08)', 'rgba(210,240,255,.34)', 3));
        back.push(ln(0.68, 0.2, 0.68, 0.58, 'rgba(220,245,255,.28)', 0.8));
        back.push(box(0.14, 0.18, 0.24, 0.13, 'rgba(160,220,255,.18)', 'rgba(210,240,255,.34)', 3));
        back.push(dot(0.26, 0.24, 3.5, 'rgba(220,245,255,.35)', 'rgba(220,245,255,.3)'));
        back.push(`<path d="M${X(0.7).toFixed(1)} ${Y(0.18).toFixed(1)} q3 -6 0 -10 M${X(0.76).toFixed(1)} ${Y(0.18).toFixed(1)} q3 -6 0 -10 M${X(0.82).toFixed(1)} ${Y(0.18).toFixed(1)} q3 -6 0 -10" fill="none" stroke="rgba(220,245,255,.3)" stroke-width=".9"/>`);
    } else if (scene === 'toilet') {
        back.push(box(0.1, 0.32, 0.16, 0.12, 'rgba(200,230,255,.22)', 'rgba(220,240,255,.36)', 3));
        back.push(`<ellipse cx="${X(0.18).toFixed(1)}" cy="${Y(0.56).toFixed(1)}" rx="${W(0.07).toFixed(1)}" ry="${H(0.1).toFixed(1)}" fill="rgba(200,230,255,.2)" stroke="rgba(220,240,255,.36)" stroke-width=".7"/>`);
        back.push(box(0.7, 0.26, 0.2, 0.14, 'rgba(200,230,255,.16)', 'rgba(220,240,255,.32)', 3));
        back.push(dot(0.8, 0.33, 3, 'rgba(180,220,255,.35)', 'rgba(220,240,255,.3)'));
        back.push(box(0.66, 0.58, 0.24, 0.16, whiteFill, whiteStroke, 3));
    } else if (scene === 'kitchen') {
        // 台面 L 型沿上墙 / 右墙；全部画在人物下层，不遮人
        back.push(box(0.06, 0.14, 0.72, 0.12, 'rgba(42,32,26,.96)', 'rgba(255,225,190,.3)', 2));
        back.push(box(0.06, 0.26, 0.1, 0.48, 'rgba(42,32,26,.96)', 'rgba(255,225,190,.28)', 2));
        back.push(box(0.64, 0.2, 0.14, 0.26, 'rgba(210,230,255,.16)', 'rgba(220,240,255,.34)', 2));
        back.push(dot(0.24, 0.2, 4.2, 'rgba(30,24,20,.8)', 'rgba(255,220,170,.55)', 0.9));
        back.push(dot(0.34, 0.2, 3.4, 'rgba(30,24,20,.8)', 'rgba(255,220,170,.45)', 0.8));
        back.push(box(0.32, 0.36, 0.24, 0.16, whiteFill, whiteStroke, 4));
        back.push(box(0.1, 0.42, 0.03, 0.1, 'rgba(160,220,255,.3)', 'rgba(220,245,255,.3)', 1, 0.5));
    } else if (scene === 'dining') {
        back.push(box(0.24, 0.38, 0.36, 0.3, 'rgba(224,90,138,.18)', 'rgba(255,180,210,.4)', 8));
        back.push(box(0.32, 0.43, 0.09, 0.09, 'rgba(255,255,255,.1)', 'rgba(255,255,255,.22)', 2, 0.5));
        back.push(box(0.36, 0.72, 0.12, 0.09, whiteFill, whiteStroke, 3));
        back.push(box(0.78, 0.22, 0.16, 0.4, 'rgba(160,130,100,.22)', 'rgba(255,225,190,.34)', 3));
        back.push(dot(0.86, 0.42, 4, 'rgba(255,220,170,.3)', 'rgba(255,225,190,.3)'));
    } else if (scene === 'entry') {
        back.push(box(0.06, 0.16, 0.48, 0.13, 'rgba(120,90,70,.28)', 'rgba(255,220,180,.34)', 3));
        back.push(ln(0.3, 0.17, 0.3, 0.28, 'rgba(255,220,180,.25)', 0.7));
        back.push(box(0.68, 0.4, 0.22, 0.22, whiteFill, whiteStroke, 4));
        back.push(box(0.22, 0.58, 0.36, 0.28, 'rgba(255,138,181,.06)', 'rgba(255,180,215,.25)', 6, 0.7));
    } else if (scene === 'balcony') {
        back.push(ln(0.05, 0.18, 0.95, 0.18, 'rgba(255,255,255,.28)', 0.9));
        back.push(ln(0.05, 0.32, 0.95, 0.32, 'rgba(255,255,255,.2)', 0.8));
        back.push(`<path d="M${X(0.18).toFixed(1)} ${Y(0.18).toFixed(1)} q-2 9 2 14 M${X(0.3).toFixed(1)} ${Y(0.18).toFixed(1)} q-2 9 2 14" fill="none" stroke="rgba(255,210,230,.34)" stroke-width="1.1"/>`);
        // 阳台收纳柜 / 花箱：给点位一个自然的藏身处
        back.push(box(0.14, 0.14, 0.22, 0.18, whiteFill, whiteStroke, 3));
        back.push(ln(0.25, 0.16, 0.25, 0.3, 'rgba(255,255,255,.2)', 0.7));
        back.push(box(0.56, 0.14, 0.22, 0.18, 'rgba(120,190,140,.16)', 'rgba(150,225,180,.35)', 3));
        back.push(dot(0.84, 0.72, 6, 'rgba(120,190,140,.3)', 'rgba(150,225,180,.45)'));
        back.push(box(0.8, 0.77, 0.06, 0.09, 'rgba(200,150,110,.35)', 'rgba(230,200,165,.4)', 1.5, 0.5));
        back.push(ln(0.04, 0.92, 0.96, 0.92, 'rgba(180,220,255,.35)', 2));
    } else if (scene === 'hall') {
        back.push(ln(0.02, 0.5, 0.98, 0.5, 'rgba(255,220,170,.32)', 1.3, '5 4'));
        back.push(dot(0.5, 0.5, 1.8, 'rgba(255,220,160,.7)', 'rgba(255,220,160,.3)', 0.4));
    } else if (scene === 'cloak') {
        back.push(box(0.06, 0.12, 0.88, 0.18, 'rgba(150,120,190,.2)', 'rgba(230,205,255,.32)', 2));
        for (let i = 0; i < 4; i++) back.push(ln(0.24 + i * 0.18, 0.14, 0.24 + i * 0.18, 0.28, 'rgba(255,255,255,.16)', 0.7));
        back.push(box(0.06, 0.38, 0.16, 0.48, 'rgba(120,95,160,.22)', 'rgba(225,200,255,.36)', 2));
        back.push(box(0.74, 0.42, 0.16, 0.36, 'rgba(210,235,255,.08)', 'rgba(220,245,255,.28)', 3));
    } else if (scene === 'storage') {
        back.push(box(0.06, 0.14, 0.88, 0.14, 'rgba(160,130,100,.22)', 'rgba(255,225,190,.3)', 2));
        back.push(box(0.06, 0.36, 0.88, 0.14, 'rgba(160,130,100,.18)', 'rgba(255,225,190,.28)', 2));
        back.push(box(0.12, 0.68, 0.18, 0.18, 'rgba(190,160,120,.26)', 'rgba(255,225,190,.3)', 2));
        back.push(box(0.36, 0.72, 0.15, 0.14, 'rgba(190,160,120,.2)', 'rgba(255,225,190,.28)', 2));
        back.push(box(0.72, 0.5, 0.2, 0.36, 'rgba(160,130,100,.16)', 'rgba(255,225,190,.26)', 2));
    } else if (scene === 'laundry') {
        back.push(box(0.08, 0.24, 0.22, 0.3, 'rgba(190,220,255,.14)', 'rgba(220,245,255,.34)', 4));
        back.push(dot(0.19, 0.39, 9, 'rgba(190,220,255,.12)', 'rgba(220,245,255,.32)', 0.9));
        back.push(box(0.66, 0.24, 0.24, 0.24, 'rgba(190,220,255,.12)', 'rgba(220,245,255,.3)', 4));
        back.push(ln(0.08, 0.68, 0.92, 0.68, 'rgba(255,255,255,.22)', 0.8));
        back.push(ln(0.5, 0.15, 0.5, 0.64, 'rgba(255,255,255,.16)', 0.7));
    } else if (scene === 'den') {
        back.push(box(0.12, 0.12, 0.76, 0.1, 'rgba(90,160,255,.16)', 'rgba(160,220,255,.36)', 2));
        back.push(box(0.2, 0.42, 0.18, 0.14, sofaFill, sofaStroke, 4));
        back.push(box(0.42, 0.42, 0.18, 0.14, sofaFill, sofaStroke, 4));
        back.push(box(0.68, 0.36, 0.22, 0.36, whiteFill, whiteStroke, 4));
        back.push(dot(0.22, 0.26, 3.5, 'rgba(140,190,255,.35)', 'rgba(180,220,255,.3)'));
    } else if (scene === 'garage') {
        back.push(`<path d="M${X(0.1).toFixed(1)} ${Y(0.66).toFixed(1)} L${X(0.2).toFixed(1)} ${Y(0.4).toFixed(1)} L${X(0.56).toFixed(1)} ${Y(0.4).toFixed(1)} L${X(0.68).toFixed(1)} ${Y(0.66).toFixed(1)} Z" fill="rgba(120,160,200,.2)" stroke="rgba(210,235,255,.36)" stroke-width=".8"/>`);
        back.push(box(0.1, 0.64, 0.58, 0.2, 'rgba(100,140,190,.2)', 'rgba(210,235,255,.32)', 4));
        back.push(dot(0.23, 0.84, 6, 'rgba(20,24,34,.85)', 'rgba(210,235,255,.35)', 0.6));
        back.push(dot(0.55, 0.84, 6, 'rgba(20,24,34,.85)', 'rgba(210,235,255,.35)', 0.6));
        back.push(box(0.76, 0.18, 0.16, 0.48, whiteFill, whiteStroke, 2));
        back.push(ln(0.8, 0.26, 0.88, 0.26, 'rgba(255,255,255,.22)', 1));
        back.push(ln(0.8, 0.38, 0.88, 0.38, 'rgba(255,255,255,.22)', 1));
    } else {
        back.push(box(0.08, 0.26, 0.3, 0.24, whiteFill, whiteStroke, 4));
        back.push(box(0.62, 0.2, 0.24, 0.3, whiteFill, whiteStroke, 4));
    }
    return { back: back.length ? `<g>${back.join('')}</g>` : '', front: '' };
}

export function privacyOverlay(room, view) {
    const { x, y, w, h } = room;
    if (view === 'frosted') {
        return `
            <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="rgba(170,220,255,.12)"/>
            <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="url(#hm-frost)" opacity=".55"/>
            <line x1="${x + 4}" y1="${y + 8}" x2="${x + 4}" y2="${y + h - 6}" stroke="rgba(220,245,255,.32)" stroke-width="1"/>
            <line x1="${x + w - 4}" y1="${y + 8}" x2="${x + w - 4}" y2="${y + h - 6}" stroke="rgba(220,245,255,.32)" stroke-width="1"/>`;
    }
    if (view === 'ajar') {
        return `
            <rect x="${x + w * 0.88}" y="${y + 2}" width="${w * 0.1}" height="${h - 4}" rx="3" fill="rgba(7,8,13,.5)" stroke="rgba(255,255,255,.16)" stroke-width=".7"/>
            <line x1="${x + w * 0.88}" y1="${y + 4}" x2="${x + w * 0.95}" y2="${y + h - 4}" stroke="rgba(255,255,255,.2)" stroke-width=".8"/>
            <polygon points="${x + w * 0.46},${y + h - 2} ${x + w * 0.54},${y + h - 2} ${x + w * 0.5},${y + h - 13}" fill="rgba(255,214,150,.26)"/>`;
    }
    if (view === 'half') {
        return `
            <rect x="${x + w * 0.88}" y="${y + 2}" width="${w * 0.1}" height="${h - 4}" rx="3" fill="rgba(9,10,15,.5)" stroke="rgba(255,255,255,.16)" stroke-width=".7"/>
            <line x1="${x + w * 0.93}" y1="${y + 4}" x2="${x + w * 0.93}" y2="${y + h - 4}" stroke="rgba(255,255,255,.14)" stroke-width=".7"/>`;
    }
    if (view === 'curtain') {
        return `
            <path d="M${x + 2} ${y + 2} L${x + w * 0.13} ${y + 2} Q${x + w * 0.1} ${y + h * 0.5} ${x + w * 0.13} ${y + h - 2} L${x + 2} ${y + h - 2} Z" fill="rgba(30,24,42,.55)"/>
            <path d="M${x + w * 0.05} ${y + 2} q-3 ${h * 0.46} 0 ${h - 4}" fill="none" stroke="rgba(255,210,230,.22)" stroke-width=".9"/>`;
    }
    if (view === 'dark') {
        return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="rgba(5,6,10,.58)"/><circle cx="${x + w - 10}" cy="${y + 12}" r="2" fill="rgba(255,235,190,.38)"/>`;
    }
    return '';
}

export function occupantSlots(room) {
    const { x, y, w, h } = room;
    const scene = room.scene || room.id;
    if (h < 26) {
        return { compact: true, items: [0, 1, 2, 3, 4].map(i => ({ cx: x + w * 0.36 + i * w * 0.13, cy: y + h - Math.max(4, h * 0.22) })) };
    }
    // 统一房型后按房间比例站位（C 方厅客厅把双人位放在中间偏右空地）
    const mk = (baseY, xs) => ({ compact: false, items: xs.map(f => ({ cx: x + f * w, base: y + baseY * h })) });
    if (scene === 'living') return mk(0.82, [0.34, 0.56, 0.72, 0.24, 0.86]);
    if (scene === 'kitchen') return mk(0.8, [0.25, 0.52, 0.68, 0.38, 0.88]);
    if (scene === 'dining') return mk(0.82, [0.32, 0.55, 0.75, 0.22, 0.88]);
    if (scene === 'bath') return mk(0.8, [0.3, 0.52, 0.8, 0.18, 0.62]);
    if (scene === 'parents') return mk(0.78, [0.42, 0.66, 0.8, 0.2, 0.86]);
    if (scene === 'mine') return mk(0.8, [0.3, 0.52, 0.72, 0.18, 0.86]);
    if (scene === 'study') return mk(0.82, [0.32, 0.54, 0.78, 0.2, 0.88]);
    if (scene === 'cloak') return mk(0.82, [0.36, 0.56, 0.74, 0.2, 0.88]);
    if (scene === 'entry') return mk(0.84, [0.32, 0.56, 0.76, 0.2, 0.86]);
    if (scene === 'toilet') return mk(0.82, [0.34, 0.56, 0.78, 0.2, 0.86]);
    if (scene === 'balcony') return mk(0.82, [0.34, 0.56, 0.8, 0.2, 0.88]);
    if (scene === 'den') return mk(0.84, [0.34, 0.56, 0.78, 0.2, 0.86]);
    if (scene === 'garage') return mk(0.86, [0.36, 0.58, 0.8, 0.22, 0.88]);
    if (scene === 'storage' || scene === 'laundry') return mk(0.84, [0.32, 0.54, 0.76, 0.2, 0.86]);
    return mk(0.8, [0.3, 0.52, 0.72, 0.2, 0.84]);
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

// 统一房型后小人缩小到原来的 72%，给房间留出更大活动空间
const TOKEN_SCALE = 0.72;

function pairTokenLayout(mode) {
    if (mode === 'sit') return {
        front: { dx: 1.9, dy: 1.8, s: 0.86, rot: 0 },
        back: { dx: -2.4, dy: -0.5, s: 0.9, rot: 0 },
    };
    if (mode === 'kneel') return {
        front: { dx: 1.8, dy: 1.5, s: 0.84, rot: 0 },
        back: { dx: -2.2, dy: -0.6, s: 0.88, rot: 0 },
    };
    if (mode === 'lie') return {
        front: { dx: 2.0, dy: 0.8, s: 0.82, rot: 68 },
        back: { dx: -1.9, dy: -0.9, s: 0.84, rot: 68 },
    };
    if (mode === 'wall') return {
        front: { dx: 1.5, dy: 1.0, s: 0.86, rot: 7 },
        back: { dx: -2.1, dy: -0.7, s: 0.9, rot: 5 },
    };
    return {
        front: { dx: 2.0, dy: 0.9, s: 0.88, rot: 3 },
        back: { dx: -2.2, dy: -0.8, s: 0.93, rot: 2 },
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
    const stage = !slot.compact
        ? assignSceneStage(cfg && cfg.sceneStages, room.scene || room.id, shown, pairOpts ? { frontName: pairOpts.frontName, backName: pairOpts.backName } : null)
        : null;
    const placementFor = o => {
        if (!stage) return null;
        const i = shown.indexOf(o);
        return i >= 0 ? stage.placements[i] : null;
    };
    const pxPos = pl => (pl ? { cx: room.x + pl.rx * room.w, base: room.y + pl.ry * room.h } : null);

    const drawToken = (o, pos, tokenOpts = {}) => {
        if (!pos) return;
        const fill = tokenColor(o);
        const ch = String(o.name || '?').slice(0, 1);
        const opacity = o.known === false ? '.55' : '1';
        const blurBody = view === 'frosted' ? ' filter="url(#hm-blur)" opacity=".88"' : '';
        const delay = -((tokenOpts.idx * 0.17 + 0.05) % 0.5).toFixed(2);
        const pairRole = tokenOpts.pairRole || '';
        const pairAttrs = pairRole ? ` data-hm-pair-role="${pairRole}" data-hm-pair-pose="${esc(pairOpts.poseId)}"` : '';
        const pl = tokenOpts.placement || placementFor(o);
        const stageAttrs = pl
            ? ` data-hm-spot="${esc(pl.spotId || '')}" data-hm-zone="${esc(pl.zone || '')}"${pl.cover ? ` data-hm-cover="${esc(pl.cover)}"` : ''}${pl.observer ? ' data-hm-observer="1"' : ''}`
            : '';
        if (slot.compact) {
            out.push(`<g class="hm-occ ${o.self ? 'self' : ''}" data-hm-name="${esc(o.name)}"${pairAttrs} transform="translate(${pos.cx.toFixed(1)},${pos.cy.toFixed(1)})" opacity="${opacity}"><g>`);
            if (shakeOn) out.push(`<animateTransform attributeName="transform" type="translate" values="0 0;1 -0.6;-0.8 0.4;0 0" dur="${cfg.effects.shakeSpeed}s" repeatCount="indefinite" begin="${delay}s"/>`);
            out.push(`<circle r="3.8" fill="${fill}" stroke="rgba(255,255,255,.64)" stroke-width="0.6"/><text y="1.5" text-anchor="middle" font-size="4.5" font-weight="700" fill="#fff">${esc(ch)}</text></g></g>`);
            return;
        }
        const a = Math.max(0.35, Number(cfg.effects.shakeAmplitude) || 1.15);
        const dur = Math.max(0.15, Number(cfg.effects.shakeSpeed) || 0.55);
        const values = pairRole === 'back'
            ? `0 0;${(a * 0.55).toFixed(2)} ${(-a * 0.85).toFixed(2)};${(-a * 0.2).toFixed(2)} ${(a * 0.4).toFixed(2)};0 0`
            : pairRole === 'front'
                ? `0 0;${(-a * 0.42).toFixed(2)} ${(a * 0.7).toFixed(2)};${(a * 0.18).toFixed(2)} ${(-a * 0.35).toFixed(2)};0 0`
                : `0 0;${a.toFixed(2)} ${(-a * 0.55).toFixed(2)};${(-a * 0.8).toFixed(2)} ${(a * 0.45).toFixed(2)};${(a * 0.35).toFixed(2)} ${(a * 0.2).toFixed(2)};0 0`;
        out.push(`<g class="hm-occ ${o.self ? 'self' : ''}${pairRole ? ' hm-occ-pair' : ''}${pl && pl.cover ? ' hm-occ-covered' : ''}" data-hm-name="${esc(o.name)}"${pairAttrs}${stageAttrs} transform="translate(${pos.cx.toFixed(1)},${pos.base.toFixed(1)})" opacity="${opacity}">`);
        // 名字标签药丸（在地图上直接认出谁是谁）；双人时后位标签抬到头顶，避免两个药丸叠在一起
        const nameShort = Array.from(String(o.name || '?')).slice(0, 4).join('');
        const nw = Math.max(12, nameShort.length * 4.7 + 4.5);
        const nameShift = tokenOpts.nameShift != null ? tokenOpts.nameShift : 0;
        out.push(`<g class="hm-name-tag"${nameShift ? ` transform="translate(0,${nameShift})"` : ''}><rect x="${(-nw / 2).toFixed(1)}" y="1.4" width="${nw.toFixed(1)}" height="6.8" rx="2.6" fill="rgba(7,8,13,.86)" stroke="${fill}" stroke-opacity=".65" stroke-width="0.55"/><text x="0" y="6.2" text-anchor="middle" font-size="4.1" font-weight="700" fill="rgba(255,255,255,.94)">${esc(nameShort)}</text></g>`);
        if (o.speech) {
            const multi = speechCount > 1;
            const cap = multi ? 9 : 16;
            const maxW = multi ? 58 : 112;
            const dx = multi ? (bubbleIdx === 0 ? -22 : (bubbleIdx === 1 ? 22 : 0)) : 0;
            const by = tokenOpts.bubbleY != null ? tokenOpts.bubbleY : (bubbleIdx >= 2 ? -45 : -30.5);
            out.push(bubbleSvg(o.speech, by, o.self ? 'rgba(255,150,195,.8)' : 'rgba(255,220,180,.65)', cap, maxW, dx));
            bubbleIdx += 1;
        }
        // 小人：肩身 + 头（头里写名字首字）；双人共用一组贴靠 + 抖动动画
        const scale = (tokenOpts.scale || 1) * TOKEN_SCALE;
        const rot = tokenOpts.rot || 0;
        const bodyTransform = ` transform="rotate(${rot}) scale(${scale.toFixed(3)})"`;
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
        const pairPl = placementFor(pairFront) || placementFor(pairBack);
        const anchor = pairPl
            ? pxPos(pairPl)
            : (slot.items[Math.min(1, slot.items.length - 1)] || { cx: room.x + room.w / 2, base: room.y + room.h * 0.8 });
        const basePos = { cx: anchor.cx, base: anchor.base };
        drawToken(pairBack, { cx: basePos.cx + layout.back.dx, base: basePos.base + layout.back.dy }, {
            idx: 0, pairRole: 'back', scale: layout.back.s, rot: layout.back.rot, nameShift: -23.0, bubbleY: -36.5,
            placement: placementFor(pairBack),
        });
        drawToken(pairFront, { cx: basePos.cx + layout.front.dx, base: basePos.base + layout.front.dy }, {
            idx: 1, pairRole: 'front', scale: layout.front.s, rot: layout.front.rot, nameShift: 1.6, bubbleY: -36.5,
            placement: placementFor(pairFront),
        });
        const rest = shown.filter(o => o !== pairBack && o !== pairFront);
        rest.forEach((o, j) => {
            const pl = placementFor(o);
            const pos = pl ? pxPos(pl) : slot.items[Math.min(2 + j, slot.items.length - 1)];
            drawToken(o, pos, { idx: 2 + j, placement: pl });
        });
        return out.join('');
    }

    shown.forEach((o, i) => {
        const pl = placementFor(o);
        const pos = pl ? pxPos(pl) : slot.items[Math.min(i, slot.items.length - 1)];
        drawToken(o, pos, { idx: i, placement: pl });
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
