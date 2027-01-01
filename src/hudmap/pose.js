// HUD 户型图 / NTR 情景舞台 · 可扩展双人姿势图（纯 SVG，无外部资源）
// 姿势表存进户型图配置（pairPoses），每一项只用少量可编辑参数描述：
// id / label / mode(stand|sit|lie|kneel|wall) / ax,ay,bx,by（0~1 相对站位）/ scaleA,scaleB / 朝向。
import { esc } from '../core/dom.js';

export const PAIR_POSE_MODES = ['stand', 'sit', 'lie', 'kneel', 'wall'];

export const DEFAULT_MAP_PAIR_POSES = [
    { id: 'stand_close', label: '站贴', mode: 'stand', ax: 0.42, ay: 0.86, bx: 0.58, by: 0.86, scaleA: 0.95, scaleB: 0.9 },
    { id: 'hug', label: '拥抱', mode: 'stand', ax: 0.43, ay: 0.86, bx: 0.57, by: 0.86, scaleA: 0.95, scaleB: 0.9, hug: true },
    { id: 'hold_hands', label: '牵手', mode: 'stand', ax: 0.34, ay: 0.86, bx: 0.66, by: 0.86, scaleA: 0.92, scaleB: 0.88, hold: true },
    { id: 'back_to_back', label: '背靠背', mode: 'stand', ax: 0.44, ay: 0.86, bx: 0.56, by: 0.86, scaleA: 0.9, scaleB: 0.88, back: true },
    { id: 'head_on_shoulder', label: '靠肩', mode: 'stand', ax: 0.42, ay: 0.86, bx: 0.58, by: 0.86, scaleA: 0.94, scaleB: 0.9, lean: true },
    { id: 'wall_pin', label: '贴墙', mode: 'wall', ax: 0.4, ay: 0.86, bx: 0.6, by: 0.86, scaleA: 0.94, scaleB: 0.9, wall: true },
    { id: 'sit_close', label: '坐贴', mode: 'sit', ax: 0.38, ay: 0.84, bx: 0.62, by: 0.84, scaleA: 0.92, scaleB: 0.88 },
    { id: 'kneel_close', label: '跪贴', mode: 'kneel', ax: 0.4, ay: 0.86, bx: 0.6, by: 0.86, scaleA: 0.9, scaleB: 0.86 },
    { id: 'lie_close', label: '躺贴', mode: 'lie', ax: 0.5, ay: 0.6, bx: 0.5, by: 0.74, scaleA: 0.78, scaleB: 0.74 },
    { id: 'spoon', label: '依偎躺', mode: 'lie', ax: 0.5, ay: 0.58, bx: 0.5, by: 0.74, scaleA: 0.76, scaleB: 0.72, spoon: true },
];

const num = (v, d, lo, hi) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d;
};

export function normalizePairPoses(raw) {
    const src = Array.isArray(raw) ? raw : DEFAULT_MAP_PAIR_POSES;
    const out = [];
    const seen = new Set();
    for (let i = 0; i < src.length && out.length < 24; i++) {
        const p = src[i];
        if (!p || (typeof p !== 'object')) continue;
        const id = String(p.id || p.key || `pose_${i + 1}`).trim().slice(0, 32);
        if (!id || seen.has(id)) continue;
        seen.add(id);
        const d = DEFAULT_MAP_PAIR_POSES.find(x => x.id === id) || {};
        const mode = PAIR_POSE_MODES.includes(String(p.mode || '')) ? String(p.mode) : (d.mode || 'stand');
        const item = {
            id,
            label: String(p.label || p.name || d.label || id).slice(0, 16),
            mode,
            ax: num(p.ax, d.ax != null ? d.ax : 0.42, 0.05, 0.95),
            ay: num(p.ay, d.ay != null ? d.ay : 0.86, 0.1, 0.95),
            bx: num(p.bx, d.bx != null ? d.bx : 0.58, 0.05, 0.95),
            by: num(p.by, d.by != null ? d.by : 0.86, 0.1, 0.95),
            scaleA: num(p.scaleA, d.scaleA != null ? d.scaleA : 0.92, 0.5, 1.4),
            scaleB: num(p.scaleB, d.scaleB != null ? d.scaleB : 0.88, 0.5, 1.4),
            hug: p.hug != null ? !!p.hug : !!d.hug,
            hold: p.hold != null ? !!p.hold : !!d.hold,
            back: p.back != null ? !!p.back : !!d.back,
            lean: p.lean != null ? !!p.lean : !!d.lean,
            wall: p.wall != null ? !!p.wall : !!d.wall,
            spoon: p.spoon != null ? !!p.spoon : !!d.spoon,
        };
        out.push(item);
    }
    return out.length ? out : normalizePairPoses(DEFAULT_MAP_PAIR_POSES);
}

export function inferPairPoseId(text, poses) {
    const list = Array.isArray(poses) && poses.length ? poses : DEFAULT_MAP_PAIR_POSES;
    const s = String(text || '');
    const find = id => list.find(p => p.id === id);
    const pick = id => (find(id) ? id : list[0].id);
    if (/依偎|蜷在怀里|贴着睡| spoon/i.test(s) && find('spoon')) return 'spoon';
    if (/躺|床上|床里|床边|床沿|被窝|枕边|趴在床|卧(?![室])/.test(s) && find('lie_close')) return 'lie_close';
    if (/跪|膝/.test(s) && find('kneel_close')) return 'kneel_close';
    if (/壁咚|贴墙|压在墙|墙角|墙上/.test(s) && find('wall_pin')) return 'wall_pin';
    if (/沙发|坐着|坐下|并坐|椅|床边坐|床沿/.test(s) && find('sit_close')) return 'sit_close';
    if (/抱|搂|环住|拥/.test(s) && find('hug')) return 'hug';
    if (/牵|十指|握手/.test(s) && find('hold_hands')) return 'hold_hands';
    if (/背靠背/.test(s) && find('back_to_back')) return 'back_to_back';
    if (/靠肩|肩膀|肩上|依着|头靠/.test(s) && find('head_on_shoulder')) return 'head_on_shoulder';
    if (/站|贴|靠近|肩碰/.test(s) && find('stand_close')) return 'stand_close';
    return pick('stand_close');
}

export function pairPoseById(id, poses) {
    return poseById(id, poses);
}

function poseById(id, poses) {
    const list = normalizePairPoses(poses);
    return list.find(p => p.id === id) || list[0];
}

const COL_A = '#5b7cfa';
const COL_B = '#f472b6';
const HAIR_A = '#222b46';
const HAIR_B = '#43263a';
const SKIN = '#ffd9c4';

function head(cx, cy, r, hair, face) {
    return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${SKIN}" stroke="rgba(255,255,255,.65)" stroke-width="1"/>` +
        `<path d="M${(cx - r).toFixed(1)} ${cy.toFixed(1)} A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(cx + r).toFixed(1)} ${cy.toFixed(1)} Q${cx.toFixed(1)} ${(cy - r * 0.55).toFixed(1)} ${(cx - r).toFixed(1)} ${cy.toFixed(1)} Z" fill="${hair}"/>` +
        `<circle cx="${(cx - r * 0.28).toFixed(1)}" cy="${(cy + 0.5).toFixed(1)}" r="1.05" fill="#2a2233"/><circle cx="${(cx + r * 0.28).toFixed(1)}" cy="${(cy + 0.5).toFixed(1)}" r="1.05" fill="#2a2233"/>` +
        `<path d="M${(cx - 2).toFixed(1)} ${(cy + r * 0.42).toFixed(1)} Q${cx.toFixed(1)} ${(cy + r * 0.62).toFixed(1)} ${(cx + 2).toFixed(1)} ${(cy + r * 0.42).toFixed(1)}" fill="none" stroke="#b65a6b" stroke-width="1" stroke-linecap="round"/>` +
        (face ? `<text x="${cx.toFixed(1)}" y="${(cy - r - 2.5).toFixed(1)}" text-anchor="middle" font-size="7" font-weight="700" fill="rgba(255,255,255,.82)">${esc(face)}</text>` : '');
}

function standFigure(x, floorY, s, color, hair, face, opts = {}) {
    const rot = opts.rot || 0;
    const armL = opts.armL || [-7, -24, -10, -10];
    const armR = opts.armR || [7, -24, 10, -10];
    return `<g transform="translate(${x.toFixed(1)},${floorY.toFixed(1)}) rotate(${rot}) scale(${s})">` +
        `<line x1="-5" y1="-17" x2="-7" y2="-1" stroke="#2c3556" stroke-width="5.2" stroke-linecap="round"/>` +
        `<line x1="5" y1="-17" x2="7" y2="-1" stroke="#2c3556" stroke-width="5.2" stroke-linecap="round"/>` +
        `<path d="M-9 -27 Q0 -33 9 -27 L7 -15 L-7 -15 Z" fill="${color}" stroke="rgba(255,255,255,.35)" stroke-width=".8"/>` +
        `<path d="M${armL[0]} -25 Q${armL[1]} -20 ${armL[2]} ${armL[3]}" fill="none" stroke="${color}" stroke-width="4.2" stroke-linecap="round"/>` +
        `<path d="M${armR[0]} -25 Q${armR[1]} -20 ${armR[2]} ${armR[3]}" fill="none" stroke="${color}" stroke-width="4.2" stroke-linecap="round"/>` +
        `${head(0, -43, 8.4, hair, face)}` +
        `</g>`;
}

function sitFigure(x, floorY, s, color, hair, face, opts = {}) {
    const seatY = floorY - 24;
    return `<g transform="translate(${x.toFixed(1)},${seatY.toFixed(1)}) scale(${s})">` +
        `<line x1="-4" y1="0" x2="-6" y2="19" stroke="#2c3556" stroke-width="5" stroke-linecap="round"/>` +
        `<line x1="4" y1="0" x2="6" y2="19" stroke="#2c3556" stroke-width="5" stroke-linecap="round"/>` +
        `<path d="M-8 -16 Q0 -22 8 -16 L6 -1 L-6 -1 Z" fill="${color}" stroke="rgba(255,255,255,.35)" stroke-width=".8"/>` +
        `<path d="M-7 -14 Q-11 -8 -13 -2 M7 -14 Q11 -8 13 -2" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round"/>` +
        `${head(0, -30, 8, hair, face)}` +
        `</g>`;
}

function kneelFigure(x, floorY, s, color, hair, face) {
    return `<g transform="translate(${x.toFixed(1)},${floorY.toFixed(1)}) scale(${s})">` +
        `<path d="M-6 -12 Q-13 -7 -16 -1 M6 -12 Q13 -7 16 -1" fill="none" stroke="#2c3556" stroke-width="5" stroke-linecap="round"/>` +
        `<path d="M-8 -24 Q0 -30 8 -24 L6 -11 L-6 -11 Z" fill="${color}" stroke="rgba(255,255,255,.35)" stroke-width=".8"/>` +
        `<path d="M-7 -22 Q-11 -16 -12 -8 M7 -22 Q11 -16 12 -8" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round"/>` +
        `${head(0, -37, 8, hair, face)}` +
        `</g>`;
}

function lieFigure(cx, cy, s, color, hair, face, faceLeft) {
    return `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(${faceLeft ? 90 : -90}) scale(${s})">` +
        `<path d="M-6 -26 Q0 -32 6 -26 L5 -8 L-5 -8 Z" fill="${color}" stroke="rgba(255,255,255,.35)" stroke-width=".8"/>` +
        `<path d="M-5 -24 Q-9 -16 -8 -8 M5 -24 Q9 -16 8 -8" fill="none" stroke="${color}" stroke-width="3.8" stroke-linecap="round"/>` +
        `${head(0, -42, 8, hair, face)}` +
        `</g>`;
}

// 返回 SVG 内部内容（无外层 <svg>），方便嵌进地图大 SVG 或独立容器
export function pairPoseMarkup(poseId, poses, opts = {}) {
    const pose = poseById(poseId, poses);
    const aName = String(opts.aName || 'A').slice(0, 1);
    const bName = String(opts.bName || 'B').slice(0, 1);
    const aX = pose.ax * 160, aY = pose.ay * 92;
    const bX = pose.bx * 160, bY = pose.by * 92;
    const parts = [];
    // 背景道具：床 / 椅子 / 墙 / 地面
    if (pose.mode === 'lie') {
        parts.push('<rect x="18" y="48" width="124" height="32" rx="9" fill="rgba(88,58,116,.88)" stroke="rgba(255,200,230,.3)" stroke-width="1"/>');
        parts.push('<rect x="26" y="42" width="26" height="14" rx="5" fill="#f5e9ff" opacity=".88"/>');
        parts.push('<path d="M52 51 Q88 45 134 51 L134 76 L52 76 Z" fill="rgba(255,170,205,.22)"/>');
    } else if (pose.mode === 'sit') {
        parts.push('<rect x="26" y="58" width="108" height="22" rx="8" fill="rgba(88,58,116,.86)" stroke="rgba(255,200,230,.28)" stroke-width="1"/>');
        parts.push('<rect x="30" y="54" width="100" height="9" rx="5" fill="rgba(255,190,220,.18)"/>');
    } else {
        parts.push(`<ellipse cx="80" cy="${Math.min(84, (aY + bY) / 2 + 2).toFixed(1)}" rx="54" ry="5" fill="rgba(0,0,0,.32)"/>`);
    }
    if (pose.wall || pose.mode === 'wall') {
        parts.push('<rect x="116" y="20" width="22" height="62" rx="2" fill="rgba(255,255,255,.09)" stroke="rgba(255,190,220,.38)" stroke-width="1.3"/>');
    }
    const armIn = pose.mode === 'stand' || pose.mode === 'wall';
    const aOpts = {
        rot: pose.back ? -6 : (pose.lean ? 9 : (pose.mode === 'wall' ? 7 : (pose.hug ? 4 : 0))),
        armR: pose.hug ? [7, -23, 12, -15] : (pose.hold ? [7, -20, 18, -12] : (armIn ? [7, -24, 10, -12] : undefined)),
        armL: pose.back ? [-7, -22, -11, -14] : undefined,
    };
    const bOpts = {
        rot: pose.back ? 6 : (pose.lean ? -11 : (pose.hug ? -4 : 0)),
        armL: pose.hug ? [-7, -23, -12, -15] : (pose.hold ? [-7, -20, -18, -12] : (armIn ? [-7, -24, -10, -12] : undefined)),
        armR: pose.back ? [7, -22, 11, -14] : undefined,
    };
    if (pose.mode === 'sit') {
        parts.push(sitFigure(aX, aY, pose.scaleA, COL_A, HAIR_A, aName));
        parts.push(sitFigure(bX, bY, pose.scaleB, COL_B, HAIR_B, bName));
    } else if (pose.mode === 'kneel') {
        parts.push(kneelFigure(aX, aY, pose.scaleA, COL_A, HAIR_A, aName));
        parts.push(kneelFigure(bX, bY, pose.scaleB, COL_B, HAIR_B, bName));
    } else if (pose.mode === 'lie') {
        parts.push(lieFigure(aX, aY, pose.scaleA, COL_A, HAIR_A, aName, true));
        parts.push(lieFigure(bX, bY, pose.scaleB, COL_B, HAIR_B, bName, true));
    } else {
        // 贴墙：B 先画（贴墙），A 从外侧压过去
        if (pose.mode === 'wall') {
            parts.push(standFigure(bX + 10, bY, pose.scaleB, COL_B, HAIR_B, bName, bOpts));
            parts.push(standFigure(aX, aY, pose.scaleA, COL_A, HAIR_A, aName, Object.assign({}, aOpts, { rot: 10, armR: [7, -26, 26, -20] })));
        } else {
            parts.push(standFigure(aX, aY, pose.scaleA, COL_A, HAIR_A, aName, aOpts));
            parts.push(standFigure(bX, bY, pose.scaleB, COL_B, HAIR_B, bName, bOpts));
        }
    }
    // 爱心 / 接触点强调
    parts.push(`<path d="M80 22 C76 16 68 21 72 27 L80 34 L88 27 C92 21 84 16 80 22 Z" fill="rgba(255,127,174,.78)"/>`);
    if (pose.hold) parts.push('<circle cx="80" cy="56" r="3" fill="#ffd9c4" stroke="rgba(255,255,255,.55)" stroke-width=".7"/>');
    return `<g class="hm-pair-pose" data-pair-pose-id="${esc(pose.id)}">${parts.join('')}</g>`;
}

export function pairPoseSvg(poseId, poses, opts = {}) {
    const pose = poseById(poseId, poses);
    const cls = opts.className ? ` ${opts.className}` : '';
    const label = opts.label === false ? '' : ` aria-label="${esc(opts.title || ('双人姿势：' + pose.label))}"`;
    return `<svg class="hm-pair-svg${cls}" viewBox="0 0 160 92"${label} role="img" xmlns="http://www.w3.org/2000/svg">${pairPoseMarkup(pose.id, poses, opts)}</svg>`;
}

export function pairPoseLabel(poseId, poses) {
    return poseById(poseId, poses).label;
}