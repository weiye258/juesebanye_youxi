// 简易版「双人姿势舞台」：纯 Canvas 2D 绘制的两个小人 + 少量姿势预设，不加载任何模型/外部库。
// 设计坐标固定 320×176，渲染时按容器大小等比缩放；切换姿势用 0.24 秒交叉淡入，空闲时有呼吸和漂浮爱心。
export const PAIR_POSES = [
    { key: 'standing_holding', name: '站立拥抱' },
    { key: 'holding_hands', name: '牵手' },
    { key: 'forehead_touch', name: '额头相抵' },
    { key: 'back_to_back', name: '背靠背' },
    { key: 'princess_carry', name: '公主抱' },
    { key: 'wall_pin', name: '壁咚' },
    { key: 'bedside_sit', name: '床边并坐' },
    { key: 'lying_together', name: '并肩躺' },
    { key: 'kneel_face', name: '跪坐对视' },
    // 双人运动：会循环播放的亲密动态
    { key: 'hug_sway', name: '相拥摇摆', motion: true },
    { key: 'sweet_kiss', name: '亲亲', motion: true },
    { key: 'piggyback_bounce', name: '背背', motion: true },
    { key: 'carry_rock', name: '公主抱摇晃', motion: true },
    { key: 'dance_twirl', name: '牵手转圈', motion: true },
    { key: 'bed_cuddle', name: '床边依偎', motion: true },
];
export const DEFAULT_PAIR_CFG = {
    actorA: '峰儿', actorB: '王秀兰',
    pose: 'standing_holding', poseLabel: '站立拥抱',
};
export function pairPoseName(key) {
    const p = PAIR_POSES.find(x => x.key === key);
    return p ? p.name : '';
}

const W = 320, H = 176, GROUND = 156;
const SKIN = '#ffd9c4', SKIN_D = '#f0b8a0';
const COL = {
    a: '#5b7cfa', aLeg: '#2c3556', aHair: '#222b46',
    b: '#f472b6', bLeg: '#4a2a44', bHair: '#43263a',
    shoe: '#1b1f33', heart: '#ff7fae',
};

function rline(ctx, x1, y1, x2, y2, w, color) {
    ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
function curve(ctx, x1, y1, cx, cy, x2, y2, w, color) {
    ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2); ctx.stroke();
}
function drawHead(ctx, x, y, o = {}) {
    const r = 11.5;
    ctx.save(); ctx.translate(x, y);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = SKIN; ctx.fill();
    // 头发
    ctx.fillStyle = o.hair || COL.aHair;
    ctx.beginPath();
    ctx.arc(0, 0, r + 0.5, Math.PI * 0.98, Math.PI * 2.02);
    ctx.quadraticCurveTo(5, -2.5, r, 2);
    ctx.quadraticCurveTo(0, -4, -r, 2);
    ctx.closePath(); ctx.fill();
    if (o.longHair) {
        ctx.beginPath();
        ctx.moveTo(-r, -1);
        ctx.quadraticCurveTo(-r - 5, 12, -r + 2, 20);
        ctx.quadraticCurveTo(-r + 6, 10, -r + 5, 1);
        ctx.closePath(); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(r, -1);
        ctx.quadraticCurveTo(r + 5, 12, r - 2, 20);
        ctx.quadraticCurveTo(r - 6, 10, r - 5, 1);
        ctx.closePath(); ctx.fill();
    }
    // 眼睛
    const look = Number(o.look) || 0;
    ctx.fillStyle = '#2a2233';
    ctx.beginPath(); ctx.arc(look * 2.2 - 3.4, 2.2, 1.35, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(look * 2.2 + 3.4, 2.2, 1.35, 0, Math.PI * 2); ctx.fill();
    // 腮红 + 小嘴
    ctx.fillStyle = 'rgba(255,120,150,.42)';
    ctx.beginPath(); ctx.ellipse(-6, 5.5, 2.6, 1.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(6, 5.5, 2.6, 1.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b65a6b'; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 5.4, 2.4, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.restore();
}
// 站立 / 倾斜的人形：脚底为原点，向上约 103 单位
function drawFigure(ctx, o) {
    const s = o.s == null ? 1 : o.s;
    const color = o.color || COL.a;
    const legs = o.legs || COL.aLeg;
    ctx.save();
    ctx.translate(o.x, o.y == null ? GROUND : o.y);
    if (o.rot) ctx.rotate(o.rot);
    ctx.scale(s, s);
    // 腿 + 鞋
    rline(ctx, -5, -43, -7.5, -3, 10, legs);
    rline(ctx, 5, -43, 7.5, -3, 10, legs);
    rline(ctx, -7.5, -2, -12.5, -1, 7, COL.shoe);
    rline(ctx, 7.5, -2, 12.5, -1, 7, COL.shoe);
    // 身体
    curve(ctx, 0, -69, 0, -57, 0, -41, 22, color);
    rline(ctx, 0, -78, 0, -69, 6.5, SKIN_D);
    drawHead(ctx, 0, -90, { hair: o.hair || COL.aHair, look: o.look, longHair: o.longHair });
    // 手臂（每条：肩起 x,y → 控制点 cx,cy → 手 ex,ey）
    const arms = o.arms || [[-10, -69, -15, -55, -14, -42], [10, -69, 15, -55, 14, -42]];
    for (const a of arms) {
        curve(ctx, a[0], a[1], a[2], a[3], a[4], a[5], 8.2, color);
        rline(ctx, a[2], a[3], a[4], a[5], 6.2, SKIN);
        ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(a[4], a[5], 3.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
}
// 坐在床沿的人形：臀部贴床沿
function drawSitter(ctx, o) {
    ctx.save();
    ctx.translate(o.x, o.seatY);
    const color = o.color || COL.a;
    const legs = o.legs || COL.aLeg;
    // 垂下的小腿
    rline(ctx, -5.5, -2, -7, 32, 9.5, legs);
    rline(ctx, 5.5, -2, 7, 32, 9.5, legs);
    rline(ctx, -7, 33, -12, 34, 6.5, COL.shoe);
    rline(ctx, 7, 33, 12, 34, 6.5, COL.shoe);
    curve(ctx, 0, -8, 0, -24, 0, -39, 21, color);
    rline(ctx, 0, -48, 0, -40, 6.5, SKIN_D);
    drawHead(ctx, o.headDx || 0, -60, { hair: o.hair || COL.aHair, look: o.look, longHair: o.longHair });
    const arms = o.arms || [[-10, -39, -15, -26, -14, -14], [10, -39, 15, -26, 14, -14]];
    for (const a of arms) {
        curve(ctx, a[0], a[1], a[2], a[3], a[4], a[5], 8, color);
        rline(ctx, a[2], a[3], a[4], a[5], 6, SKIN);
        ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(a[4], a[5], 3.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
}
// 跪坐的人形
function drawKneeler(ctx, o) {
    ctx.save();
    ctx.translate(o.x, o.y);
    const color = o.color || COL.a;
    const legs = o.legs || COL.aLeg;
    rline(ctx, -6, -39, -16, -13, 10, legs);
    rline(ctx, 6, -39, 16, -13, 10, legs);
    rline(ctx, -16, -13, -17, -2, 8, legs);
    rline(ctx, 16, -13, 17, -2, 8, legs);
    rline(ctx, -17, -1, -22, 0, 6.5, COL.shoe);
    rline(ctx, 17, -1, 22, 0, 6.5, COL.shoe);
    curve(ctx, 0, -66, 0, -53, 0, -38, 21, color);
    rline(ctx, 0, -74, 0, -66, 6.5, SKIN_D);
    drawHead(ctx, o.headDx || 0, -86, { hair: o.hair || COL.aHair, look: o.look, longHair: o.longHair });
    const arms = o.arms || [[-10, -64, -14, -50, -13, -38], [10, -64, 14, -50, 13, -38]];
    for (const a of arms) {
        curve(ctx, a[0], a[1], a[2], a[3], a[4], a[5], 8, color);
        rline(ctx, a[2], a[3], a[4], a[5], 6, SKIN);
        ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(a[4], a[5], 3.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
}
function shadow(ctx, cx, cy, rx, ry = 6) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.32)';
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
}
function heart(ctx, x, y, r, color = COL.heart, alpha = 1) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.scale(r / 10, r / 10);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 7);
    ctx.bezierCurveTo(-12, -2, -8, -12, 0, -5);
    ctx.bezierCurveTo(8, -12, 12, -2, 0, 7);
    ctx.closePath(); ctx.fill();
    ctx.restore();
}
function pillow(ctx, x, y, w, h) {
    ctx.save();
    ctx.fillStyle = '#f5e9ff';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, 7); else ctx.rect(x, y, w, h);
    ctx.fill();
    ctx.fillStyle = 'rgba(180,150,210,.28)';
    ctx.beginPath(); ctx.ellipse(x + w * 0.5, y + h * 0.55, w * 0.3, h * 0.18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
}

// ── 姿势绘制（统一在设计坐标 320×176 内）──
const DRAW = {
    standing_holding(ctx) {
        shadow(ctx, 158, GROUND + 1, 58);
        drawFigure(ctx, {
            x: 141, color: COL.a, hair: COL.aHair, look: 1, rot: 0.05,
            arms: [[-10, -69, -18, -56, -14, -43], [10, -69, 25, -58, 35, -47]],
        });
        drawFigure(ctx, {
            x: 176, s: 0.95, color: COL.b, hair: COL.bHair, longHair: true, look: -1, rot: -0.06,
            arms: [[-10, -69, -22, -71, -28, -77], [10, -69, 17, -57, 14, -44]],
        });
        heart(ctx, 160, 40, 5.2, COL.heart, 0.92);
    },
    holding_hands(ctx) {
        shadow(ctx, 124, GROUND + 1, 34);
        shadow(ctx, 198, GROUND + 1, 34);
        drawFigure(ctx, {
            x: 122, color: COL.a, hair: COL.aHair, look: 1,
            arms: [[-10, -69, -16, -56, -15, -43], [10, -69, 25, -58, 38, -46]],
        });
        drawFigure(ctx, {
            x: 198, color: COL.b, hair: COL.bHair, longHair: true, look: -1,
            arms: [[-10, -69, -25, -58, -38, -46], [10, -69, 16, -56, 15, -43]],
        });
        ctx.save(); ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(160, 110, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        heart(ctx, 160, 66, 4.2, COL.heart, 0.85);
    },
    forehead_touch(ctx) {
        shadow(ctx, 160, GROUND + 1, 48);
        drawFigure(ctx, {
            x: 143, color: COL.a, hair: COL.aHair, look: 1, rot: 0.10,
            arms: [[-10, -69, -16, -57, -14, -44], [10, -69, 21, -55, 32, -45]],
        });
        drawFigure(ctx, {
            x: 177, s: 0.96, color: COL.b, hair: COL.bHair, longHair: true, look: -1, rot: -0.10,
            arms: [[-10, -69, -19, -62, -26, -53], [10, -69, 16, -57, 15, -44]],
        });
        heart(ctx, 160, 46, 4, COL.heart, 0.8);
    },
    back_to_back(ctx) {
        shadow(ctx, 160, GROUND + 1, 48);
        drawFigure(ctx, {
            x: 147, color: COL.a, hair: COL.aHair, look: -1, rot: -0.08,
            arms: [[-10, -69, -19, -61, -6, -53], [10, -69, 17, -60, 5, -54]],
        });
        drawFigure(ctx, {
            x: 176, s: 0.96, color: COL.b, hair: COL.bHair, longHair: true, look: 1, rot: 0.08,
            arms: [[-10, -69, -17, -60, -5, -54], [10, -69, 19, -61, 6, -53]],
        });
    },
    princess_carry(ctx) {
        shadow(ctx, 158, GROUND + 1, 62);
        // B 横躺在 A 的臂弯里（脚在左，头在右）
        drawFigure(ctx, {
            x: 98, y: 112, s: 0.82, rot: Math.PI / 2, color: COL.b, hair: COL.bHair, longHair: true, look: 1,
            arms: [[-10, -69, -22, -67, -32, -57], [10, -69, 18, -57, 16, -44]],
        });
        drawFigure(ctx, {
            x: 139, color: COL.a, hair: COL.aHair, look: 1,
            arms: [[-10, -69, -1, -56, 9, -46], [10, -69, 22, -59, 34, -49]],
        });
        heart(ctx, 160, 42, 4.5, COL.heart, 0.85);
    },
    wall_pin(ctx) {
        // 墙
        ctx.save();
        const wall = ctx.createLinearGradient(238, 0, 262, 0);
        wall.addColorStop(0, 'rgba(255,255,255,.16)'); wall.addColorStop(1, 'rgba(255,255,255,.04)');
        ctx.fillStyle = wall; ctx.fillRect(240, 34, 24, 128);
        ctx.strokeStyle = 'rgba(255,190,220,.4)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(240, 34); ctx.lineTo(240, 162); ctx.stroke();
        ctx.restore();
        shadow(ctx, 178, GROUND + 1, 48);
        drawFigure(ctx, {
            x: 166, color: COL.a, hair: COL.aHair, look: 1, rot: 0.11,
            arms: [[-10, -69, -16, -57, -14, -44], [10, -69, 36, -67, 68, -63]],
        });
        drawFigure(ctx, {
            x: 208, s: 0.96, color: COL.b, hair: COL.bHair, longHair: true, look: -1, rot: 0.09,
            arms: [[-10, -69, -17, -58, -15, -45], [10, -69, 15, -56, 13, -43]],
        });
        heart(ctx, 194, 38, 4.6, COL.heart, 0.82);
    },
    bedside_sit(ctx) {
        // 床
        ctx.save();
        ctx.fillStyle = 'rgba(255,255,255,.06)';
        ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(88, 82, 14, 82, 5); else ctx.rect(88, 82, 14, 82); ctx.fill();
        const bed = ctx.createLinearGradient(0, 118, 0, 160);
        bed.addColorStop(0, '#4b3563'); bed.addColorStop(1, '#2c1f3d');
        ctx.fillStyle = bed;
        ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(92, 119, 188, 41, 8); else ctx.rect(92, 119, 188, 41); ctx.fill();
        ctx.fillStyle = 'rgba(255,170,200,.18)'; ctx.fillRect(96, 119, 180, 10);
        ctx.restore();
        pillow(ctx, 224, 92, 46, 24);
        drawSitter(ctx, {
            x: 138, seatY: 120, color: COL.a, hair: COL.aHair, look: 1, headDx: 2,
            arms: [[-10, -39, -15, -27, -14, -15], [10, -39, 22, -36, 31, -35]],
        });
        drawSitter(ctx, {
            x: 184, seatY: 120, color: COL.b, hair: COL.bHair, longHair: true, look: -1, headDx: -2,
            arms: [[-10, -39, -22, -31, -30, -23], [10, -39, 15, -27, 14, -15]],
        });
        heart(ctx, 160, 66, 4, COL.heart, 0.82);
    },
    lying_together(ctx) {
        // 床垫 + 枕头
        ctx.save();
        const bed = ctx.createLinearGradient(0, 126, 0, 162);
        bed.addColorStop(0, '#4d3766'); bed.addColorStop(1, '#2b1f3c');
        ctx.fillStyle = bed;
        ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(40, 122, 240, 42, 10); else ctx.rect(40, 122, 240, 42); ctx.fill();
        ctx.restore();
        pillow(ctx, 64, 98, 46, 22);
        // 两人并排躺着（头朝左）
        drawFigure(ctx, {
            x: 196, y: 112, s: 0.76, rot: -Math.PI / 2, color: COL.a, hair: COL.aHair, look: 1,
            arms: [[-10, -69, -15, -55, -13, -42], [10, -69, 15, -55, 13, -42]],
        });
        drawFigure(ctx, {
            x: 196, y: 140, s: 0.76, rot: -Math.PI / 2, color: COL.b, hair: COL.bHair, longHair: true, look: 1,
            arms: [[-10, -69, -15, -55, -13, -42], [10, -69, 15, -55, 13, -42]],
        });
        // 被子
        ctx.save();
        ctx.fillStyle = 'rgba(255,170,205,.22)';
        ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(112, 102, 120, 54, 12); else ctx.rect(112, 102, 120, 54); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.1)';
        ctx.fillRect(112, 102, 120, 5);
        ctx.restore();
        heart(ctx, 240, 96, 4.2, COL.heart, 0.8);
    },
    kneel_face(ctx) {
        shadow(ctx, 138, GROUND + 1, 34, 5);
        shadow(ctx, 182, GROUND + 1, 34, 5);
        drawKneeler(ctx, {
            x: 134, y: GROUND, color: COL.a, hair: COL.aHair, look: 1,
            arms: [[-10, -64, -15, -51, -13, -38], [10, -64, 18, -54, 25, -47]],
        });
        drawKneeler(ctx, {
            x: 186, y: GROUND, color: COL.b, hair: COL.bHair, longHair: true, look: -1,
            arms: [[-10, -64, -18, -54, -25, -47], [10, -64, 15, -51, 13, -38]],
        });
        ctx.save(); ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(160, 109, 4, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        heart(ctx, 160, 52, 4.4, COL.heart, 0.85);
    },
    // ── 双人运动（动态循环）──
    hug_sway(ctx, t) {
        const s = Math.sin(t * 1.7), dx = s * 4, bounce = -Math.abs(Math.sin(t * 1.7)) * 1.4;
        shadow(ctx, 158 + dx, GROUND + 1, 58);
        ctx.save(); ctx.translate(dx, bounce);
        drawFigure(ctx, {
            x: 141, color: COL.a, hair: COL.aHair, look: 1, rot: 0.05 + s * 0.045,
            arms: [[-10, -69, -18, -56, -14, -43], [10, -69, 25, -58, 35, -47]],
        });
        drawFigure(ctx, {
            x: 176, s: 0.95, color: COL.b, hair: COL.bHair, longHair: true, look: -1, rot: -0.06 + s * 0.045,
            arms: [[-10, -69, -22, -71, -28, -77], [10, -69, 17, -57, 14, -44]],
        });
        ctx.restore();
        heart(ctx, 160 + dx * 0.5, 40 + Math.sin(t * 3) * 2.4, 4.8 + 0.8 * Math.sin(t * 2.4), COL.heart, 0.9);
    },
    sweet_kiss(ctx, t) {
        const p = (Math.sin(t * 1.6) + 1) / 2, lean = 0.05 + p * 0.10;
        shadow(ctx, 160, GROUND + 1, 48);
        drawFigure(ctx, {
            x: 143, color: COL.a, hair: COL.aHair, look: 1, rot: lean,
            arms: [[-10, -69, -16, -57, -14, -44], [10, -69, 21, -55, 32, -45]],
        });
        drawFigure(ctx, {
            x: 177, s: 0.96, color: COL.b, hair: COL.bHair, longHair: true, look: -1, rot: -lean,
            arms: [[-10, -69, -19, -62, -26, -53], [10, -69, 16, -57, 15, -44]],
        });
        heart(ctx, 160, 46 - p * 3, 3.4 + p * 2.4, COL.heart, 0.35 + p * 0.6);
    },
    piggyback_bounce(ctx, t) {
        const s = Math.sin(t * 3.1), bounce = -Math.abs(s) * 4.5;
        shadow(ctx, 150, GROUND + 1, 46);
        // 被背着的 B（先画，压在 A 背上）
        drawFigure(ctx, {
            x: 169, y: 137 + bounce, s: 0.86, color: COL.b, hair: COL.bHair, longHair: true, look: -1, rot: -0.05 + s * 0.03,
            arms: [[-10, -69, -22, -71, -29, -79], [10, -69, -6, -74, -18, -80]],
        });
        drawFigure(ctx, {
            x: 146, color: COL.a, hair: COL.aHair, look: 1, rot: 0.04,
            arms: [[-10, -69, -18, -55, -9, -49], [10, -69, 25, -59, 21, -50]],
        });
        heart(ctx, 160, 40 + Math.sin(t * 3.1) * 2, 4.4, COL.heart, 0.8);
    },
    carry_rock(ctx, t) {
        const s = Math.sin(t * 1.8), tilt = s * 0.045, bob = -Math.abs(Math.sin(t * 3.6)) * 2.5;
        shadow(ctx, 158, GROUND + 1, 62);
        ctx.save(); ctx.translate(160, GROUND); ctx.rotate(tilt); ctx.translate(-160, -GROUND + bob);
        drawFigure(ctx, {
            x: 98, y: 112, s: 0.82, rot: Math.PI / 2, color: COL.b, hair: COL.bHair, longHair: true, look: 1,
            arms: [[-10, -69, -22, -67, -32, -57], [10, -69, 18, -57, 16, -44]],
        });
        drawFigure(ctx, {
            x: 139, color: COL.a, hair: COL.aHair, look: 1,
            arms: [[-10, -69, -1, -56, 9, -46], [10, -69, 22, -59, 34, -49]],
        });
        ctx.restore();
        heart(ctx, 160 + s * 10, 42 + Math.cos(t * 2) * 3, 4.2, COL.heart, 0.8);
    },
    dance_twirl(ctx, t) {
        const s = Math.sin(t * 1.9), dxB = s * 8;
        shadow(ctx, 126 + s * 3, GROUND + 1, 34);
        shadow(ctx, 192 + dxB, GROUND + 1, 34);
        drawFigure(ctx, {
            x: 126 + s * 3, color: COL.a, hair: COL.aHair, look: 1, rot: 0.05 + s * 0.07,
            arms: [[-10, -69, -25, -64, -33, -52], [10, -69, 24, -73, 35, -71]],
        });
        drawFigure(ctx, {
            x: 192 + dxB, color: COL.b, hair: COL.bHair, longHair: true, look: -1, rot: -0.05 + s * 0.07,
            arms: [[-10, -69, -22, -70, -33, -71], [10, -69, 25, -64, 33, -52]],
        });
        heart(ctx, 160 + s * 5, 62 + Math.sin(t * 3.8) * 3, 3.6, COL.heart, 0.78);
    },
    bed_cuddle(ctx, t) {
        const s = Math.sin(t * 1.4), sway = s * 2;
        ctx.save();
        ctx.fillStyle = 'rgba(255,255,255,.06)';
        ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(88, 82, 14, 82, 5); else ctx.rect(88, 82, 14, 82); ctx.fill();
        const bed = ctx.createLinearGradient(0, 118, 0, 160);
        bed.addColorStop(0, '#4b3563'); bed.addColorStop(1, '#2c1f3d');
        ctx.fillStyle = bed;
        ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(92, 119, 188, 41, 8); else ctx.rect(92, 119, 188, 41); ctx.fill();
        ctx.restore();
        pillow(ctx, 224, 92, 46, 24);
        ctx.save(); ctx.translate(sway, 0);
        drawSitter(ctx, {
            x: 140, seatY: 120, color: COL.a, hair: COL.aHair, look: 1, headDx: 2,
            arms: [[-10, -39, -15, -27, -14, -15], [10, -39, 23, -36, 33, -34]],
        });
        drawSitter(ctx, {
            x: 184, seatY: 120, color: COL.b, hair: COL.bHair, longHair: true, look: -1, headDx: -3 - s * 1.4,
            arms: [[-10, -39, -23, -30, -32, -22], [10, -39, 15, -27, 14, -15]],
        });
        ctx.restore();
        heart(ctx, 162 + s * 3, 64 + Math.sin(t * 2.8) * 2, 4.2, COL.heart, 0.82);
    },
};

function drawBackdrop(ctx, t) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#1d172c'); g.addColorStop(0.62, '#151120'); g.addColorStop(1, '#0d0b15');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const glow = ctx.createRadialGradient(160, 112, 10, 160, 112, 150);
    glow.addColorStop(0, 'rgba(224,90,138,.22)'); glow.addColorStop(0.55, 'rgba(120,90,210,.08)'); glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
    // 地面弧光
    ctx.save();
    ctx.strokeStyle = 'rgba(255,150,190,.18)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(160, GROUND + 6, 140, 11, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    // 漂浮小星光 / 爱心
    const dots = [[38, 42, 1.4], [282, 34, 1.8], [56, 92, 1.1], [270, 84, 1.5], [24, 128, 1.2], [298, 120, 1.1]];
    for (let i = 0; i < dots.length; i++) {
        const [x, y, r] = dots[i];
        const a = 0.28 + 0.22 * Math.sin(t * 1.4 + i * 1.7);
        ctx.fillStyle = `rgba(255,200,225,${a.toFixed(3)})`;
        ctx.beginPath(); ctx.arc(x, y + Math.sin(t + i) * 2, r, 0, Math.PI * 2); ctx.fill();
    }
    const hx = [52, 274, 300].map((x, i) => x + Math.sin(t * 0.7 + i * 2) * 4);
    const hy = [66, 58, 146].map((y, i) => y + Math.cos(t * 0.9 + i) * 3);
    heart(ctx, hx[0], hy[0], 3.2, COL.heart, 0.22 + 0.1 * Math.sin(t + 1));
    heart(ctx, hx[1], hy[1], 4.0, COL.heart, 0.20 + 0.1 * Math.sin(t * 1.1 + 2));
    heart(ctx, hx[2], hy[2], 2.8, COL.heart, 0.18);
}

function drawPose(ctx, key, alpha, t = 0) {
    ctx.save();
    ctx.globalAlpha = alpha;
    (DRAW[key] || DRAW.standing_holding)(ctx, t);
    ctx.restore();
}

export function mountPairStage(canvas, opts = {}) {
    if (!canvas) return null;
    const pose0 = String(opts.pose || DEFAULT_PAIR_CFG.pose);
    if (canvas.__pairCtrl) {
        canvas.__pairCtrl.setPose(pose0);
        return canvas.__pairCtrl;
    }
    const ctx = canvas.getContext('2d');
    let curKey = pose0;
    let prevKey = pose0;
    let switchAt = 0;
    let raf = 0;
    let ro = null;
    let clock0 = performance.now();
    let stopped = false;

    function size() {
        const r = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.max(1, Math.round(r.width * dpr));
        const h = Math.max(1, Math.round(r.height * dpr));
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        return { cw: r.width, ch: r.height, dpr };
    }

    function draw(now) {
        if (stopped || !canvas.isConnected) { stopped = true; return; }
        raf = requestAnimationFrame(draw);
        const { cw, ch, dpr } = size();
        if (cw < 2 || ch < 2) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, cw, ch);
        const scale = Math.min(cw / W, ch / H);
        const ox = (cw - W * scale) / 2;
        const oy = (ch - H * scale) / 2;
        const t = (now - clock0) / 1000;
        ctx.save();
        ctx.translate(ox, oy);
        ctx.scale(scale, scale);
        // 背景铺满整块画布（覆盖留白）
        drawBackdrop(ctx, t);
        // 轻微呼吸起伏
        const breathe = 1 + Math.sin(t * 1.8) * 0.006;
        ctx.save();
        ctx.translate(160, GROUND);
        ctx.scale(1, breathe);
        ctx.translate(-160, -GROUND);
        const elapsed = now - switchAt;
        const p = switchAt && elapsed < 240 ? Math.max(0, Math.min(1, elapsed / 240)) : 1;
        if (p < 1 && prevKey !== curKey) {
            drawPose(ctx, prevKey, 1 - p, t);
            drawPose(ctx, curKey, p, t);
        } else {
            drawPose(ctx, curKey, 1, t);
        }
        ctx.restore();
        // 键盘/角落水印不画，保持舞台干净
        ctx.restore();
    }

    const ctrl = {
        setPose(key) {
            const k = String(key || DEFAULT_PAIR_CFG.pose);
            if (k === curKey) return;
            prevKey = curKey;
            curKey = k;
            switchAt = performance.now();
        },
        getPose() { return curKey; },
        destroy() {
            stopped = true;
            try { cancelAnimationFrame(raf); } catch (_) { /* ignore */ }
            try { if (ro) ro.disconnect(); } catch (_) { /* ignore */ }
        },
    };
    canvas.__pairCtrl = ctrl;
    if (typeof ResizeObserver !== 'undefined') {
        ro = new ResizeObserver(() => { /* size() 每帧自动处理 */ });
        try { ro.observe(canvas); } catch (_) { /* ignore */ }
    }
    raf = requestAnimationFrame(draw);
    return ctrl;
}