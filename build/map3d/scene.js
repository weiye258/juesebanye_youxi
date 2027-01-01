import * as THREE from '../../vendor/vrm/three.module.min.js';
import { GLTFLoader } from '../../vendor/vrm/loaders/GLTFLoader.st.js';
import { VRMLoaderPlugin, VRMUtils } from '../../vendor/vrm/three-vrm.st.js';
import { VRMAnimationLoaderPlugin, createVRMAnimationClip } from '../../vendor/vrm/three-vrm-animation.st.js';
import { PAIR_VRMA_CATALOG as PAIR_CATALOG } from '../../src/hudmap/pair-actions-catalog.js';
import { roomSceneKey } from '../../src/hudmap/room-scene.js';
import { ActorEngine } from './actor-engine.js';
import { SOLO_STATE_CATALOG, SOLO_ACTION_CATALOG, soloStateUrl, soloActionUrl } from '../../src/hudmap/solo-actions-catalog.js';

// 1 个户型像素 = 0.04 米（标准房 198×135 → 约 7.9×5.4m）
const S = 0.04;
const DEFAULT_RESOURCE_BASE = 'http://127.0.0.1:8760';

export function createMap3dController(opts = {}) {
    const cfg = opts.cfg || {};
    const map3d = cfg.map3d || {};
    const resourceBase = String(map3d.resourceBase || DEFAULT_RESOURCE_BASE).trim().replace(/\/+$/, '') || DEFAULT_RESOURCE_BASE;
    const idleAction = String(map3d.idleAction || 'idle_loop.vrma').trim() || 'idle_loop.vrma';
    const wallHeightCfg = Math.max(0.8, Math.min(2.6, Number(map3d.wallHeight) || 1.42));
    let container = opts.container || null;
    let overlay = opts.overlay || null;
    let onStatus = typeof opts.onStatus === 'function' ? opts.onStatus : () => {};

    /* ───────────────────────── Three.js 初始化 ───────────────────────── */
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 1.75));
    renderer.setSize(640, 420, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.className = 'mari-hm3d-canvas';
    if (container) container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#101019');
    scene.fog = new THREE.Fog('#101019', 42, 95);

    const camera = new THREE.PerspectiveCamera(32, 640 / 420, 0.1, 220);

    const hemi = new THREE.HemisphereLight(0xfff1dc, 0x2a2f45, 1.55);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffe0bd, 2.2);
    sun.position.set(-12, 24, 16);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -18;
    sun.shadow.camera.right = 18;
    sun.shadow.camera.top = 16;
    sun.shadow.camera.bottom = -16;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 70;
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.025;
    scene.add(sun);
    const fill = new THREE.DirectionalLight(0x9fc0ff, 0.55);
    fill.position.set(18, 12, -14);
    scene.add(fill);

    const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(90, 70),
        new THREE.MeshStandardMaterial({ color: '#181722', roughness: 1 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.16;
    ground.receiveShadow = true;
    scene.add(ground);

    const grid = new THREE.GridHelper(70, 35, 0x3a3652, 0x252336);
    grid.position.y = -0.145;
    grid.material.transparent = true;
    grid.material.opacity = 0.32;
    scene.add(grid);

/* ───────────────────────── 材质与程序化纹理 ───────────────────────── */
const matCache = new Map();
function mat(color, rough = 0.82, metal = 0.0, extra = {}) {
    const key = `${color}|${rough}|${metal}|${JSON.stringify(extra)}`;
    if (matCache.has(key)) return matCache.get(key);
    const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });
    matCache.set(key, m);
    return m;
}
function glassMat(color = '#bfe4f2', opacity = 0.28) {
    return new THREE.MeshPhysicalMaterial({
        color, transparent: true, opacity, roughness: 0.08, metalness: 0,
        transmission: 0, side: THREE.DoubleSide, depthWrite: false,
    });
}

function makeCanvasTexture(kind) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    if (kind === 'wood') {
        g.fillStyle = '#a9784e'; g.fillRect(0, 0, 256, 256);
        const rows = 6;
        for (let i = 0; i < rows; i++) {
            const y = i * 256 / rows;
            const tone = ['#b18055', '#a27048', '#b78a5e', '#9c6b44'][i % 4];
            g.fillStyle = tone; g.fillRect(0, y + 1, 256, 256 / rows - 2);
            g.strokeStyle = 'rgba(60,36,22,.55)'; g.lineWidth = 2;
            g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke();
            for (let k = 0; k < 5; k++) {
                g.strokeStyle = 'rgba(80,50,30,.12)'; g.lineWidth = 1;
                g.beginPath();
                const yy = y + 4 + Math.random() * (256 / rows - 8);
                g.moveTo(0, yy); g.bezierCurveTo(80, yy + 2, 160, yy - 2, 256, yy);
                g.stroke();
            }
            const off = (i % 2) * 128;
            g.strokeStyle = 'rgba(55,32,20,.35)'; g.lineWidth = 1.5;
            for (let x = off; x < 256; x += 128) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 256 / rows); g.stroke(); }
        }
    } else if (kind === 'tile') {
        g.fillStyle = '#d8dfe2'; g.fillRect(0, 0, 256, 256);
        g.fillStyle = '#cfd8dd';
        for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2 === 0) g.fillRect(i * 64, j * 64, 64, 64);
        g.strokeStyle = 'rgba(120,135,145,.55)'; g.lineWidth = 2;
        for (let i = 0; i <= 4; i++) {
            g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke();
            g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke();
        }
    } else if (kind === 'carpet') {
        g.fillStyle = '#6d5a78'; g.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 5000; i++) {
            g.fillStyle = `rgba(${180 + Math.random() * 40},${150 + Math.random() * 30},${190 + Math.random() * 30},.08)`;
            g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
        }
        g.strokeStyle = 'rgba(40,30,55,.2)'; g.lineWidth = 1;
        for (let i = 0; i < 256; i += 16) { g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); }
    } else if (kind === 'concrete') {
        g.fillStyle = '#8b8f96'; g.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 600; i++) {
            const v = Math.floor(110 + Math.random() * 45);
            g.fillStyle = `rgba(${v},${v},${v + 4},.35)`;
            g.fillRect(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 3, 2 + Math.random() * 3);
        }
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
}
const floorTex = { wood: makeCanvasTexture('wood'), tile: makeCanvasTexture('tile'), carpet: makeCanvasTexture('carpet'), concrete: makeCanvasTexture('concrete') };

function floorKind(sceneId, id) {
    if (['kitchen', 'bath', 'toilet', 'laundry', 'balcony'].includes(sceneId) || ['kitchen', 'bath', 'toilet', 'laundry', 'balcony'].includes(id)) return 'tile';
    if (['garage', 'outside'].includes(sceneId) || id === 'garage') return 'concrete';
    if (['den', 'parents', 'mine'].includes(sceneId)) return 'carpet';
    return 'wood';
}
function floorMaterialFor(room) {
    const kind = floorKind(roomSceneKey(room), room.id);
    const tex = floorTex[kind].clone();
    tex.needsUpdate = true;
    const repX = Math.max(1, room.w / (kind === 'wood' ? 2.2 : 1.6));
    const repY = Math.max(1, room.d / (kind === 'wood' ? 1.4 : 1.6));
    tex.repeat.set(repX, repY);
    return new THREE.MeshStandardMaterial({ map: tex, roughness: kind === 'tile' ? 0.45 : 0.88, metalness: 0 });
}

/* ───────────────────────── 基础搭建工具 ───────────────────────── */
const worldRoot = new THREE.Group();
scene.add(worldRoot);

const COLORS = {
    wall: '#e9e2d6', wallBase: '#cfc5b6', wood: '#b98a5c', woodDark: '#78573c', woodLight: '#d3aa79',
    cream: '#f1e8d9', fabric: '#76879b', fabricWarm: '#b48678', teal: '#5f8c8d', plum: '#7c637f',
    white: '#f8f5ef', offwhite: '#e8e2d8', dark: '#2a2f38', screen: '#10141a', metal: '#9aa4ae',
    green: '#5b8b5f', greenDark: '#3e6b47', soil: '#5a4333', pink: '#d99aa6', accent: '#d79b5b',
    skin: '#e7b997', hair: '#3a2a26', water: '#7ec3d8', blanket: '#9c6670', yellow: '#e4c16d',
};

function box(parent, w, h, d, color, x = 0, y = 0, z = 0, opts = {}) {
    const material = opts.material || mat(color, opts.rough ?? 0.82, opts.metal ?? 0, opts.extra || {});
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    m.position.set(x, y + h / 2, z);
    if (opts.ry) m.rotation.y = opts.ry;
    if (opts.rx) m.rotation.x = opts.rx;
    if (opts.rz) m.rotation.z = opts.rz;
    m.castShadow = opts.cast !== false;
    m.receiveShadow = opts.receive !== false;
    parent.add(m);
    return m;
}
function cyl(parent, rt, rb, h, color, x = 0, y = 0, z = 0, seg = 16, opts = {}) {
    const material = opts.material || mat(color, opts.rough ?? 0.7, opts.metal ?? 0.05);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material);
    m.position.set(x, y + h / 2, z);
    if (opts.rx) m.rotation.x = opts.rx;
    if (opts.rz) m.rotation.z = opts.rz;
    m.castShadow = opts.cast !== false;
    m.receiveShadow = opts.receive !== false;
    parent.add(m);
    return m;
}
function ball(parent, r, color, x = 0, y = 0, z = 0, opts = {}) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), opts.material || mat(color, opts.rough ?? 0.8));
    m.position.set(x, y, z);
    if (opts.sx || opts.sy || opts.sz) m.scale.set(opts.sx || 1, opts.sy || 1, opts.sz || 1);
    m.castShadow = opts.cast !== false;
    m.receiveShadow = true;
    parent.add(m);
    return m;
}
function localGroup(parent, x, z, ry = 0) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = ry;
    parent.add(g);
    return g;
}
function shadowBlob(parent, w, d, x, z, opacity = 0.22) {
    const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, d),
        new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity, depthWrite: false })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.021, z);
    parent.add(m);
    return m;
}

/* ───────────────────────── 家具积木库 ───────────────────────── */
function addRug(g, x, z, w, d, color = '#7f6887', ry = 0) {
    const rug = box(g, w, 0.025, d, color, x, 0.015, z, { ry, rough: 1, cast: false });
    box(g, w * 0.86, 0.028, d * 0.78, '#94809b', x, 0.017, z, { ry, rough: 1, cast: false });
    return rug;
}
function addSofa(g, x, z, w = 3.6, color = COLORS.fabric, ry = 0) {
    const s = localGroup(g, x, z, ry);
    box(s, w, 0.28, 0.92, COLORS.woodDark, 0, 0.1, 0);
    box(s, w, 0.24, 0.86, color, 0, 0.34, 0);
    box(s, w, 0.6, 0.2, color, 0, 0.52, 0.35);
    box(s, 0.22, 0.48, 0.9, color, -w / 2 + 0.1, 0.48, 0);
    box(s, 0.22, 0.48, 0.9, color, w / 2 - 0.1, 0.48, 0);
    const n = Math.max(2, Math.round(w / 1.35));
    const cw = (w - 0.5) / n;
    for (let i = 0; i < n; i++) {
        box(s, cw - 0.06, 0.13, 0.62, color, -w / 2 + 0.25 + cw * (i + 0.5), 0.58, -0.04, { rough: 0.95 });
        box(s, 0.08, 0.34, 0.48, i % 2 ? COLORS.cream : '#93a0b2', -w / 2 + 0.32 + cw * (i + 0.5), 0.68, 0.16, { ry: 0.2 * (i % 2 ? -1 : 1), rough: 1 });
    }
    for (const sx of [-w / 2 + 0.2, w / 2 - 0.2]) box(s, 0.08, 0.1, 0.08, COLORS.woodDark, sx, 0, 0.35);
    return s;
}
function addArmchair(g, x, z, color = COLORS.fabricWarm, ry = 0) {
    const s = localGroup(g, x, z, ry);
    box(s, 1.05, 0.3, 0.9, COLORS.woodDark, 0, 0.1, 0);
    box(s, 0.95, 0.22, 0.82, color, 0, 0.36, 0);
    box(s, 0.95, 0.62, 0.18, color, 0, 0.54, 0.36);
    box(s, 0.18, 0.46, 0.78, color, -0.42, 0.5, 0);
    box(s, 0.18, 0.46, 0.78, color, 0.42, 0.5, 0);
    return s;
}
function addTable(g, x, z, w = 2.1, d = 1.0, h = 0.74, topColor = COLORS.wood, legColor = COLORS.woodDark, ry = 0) {
    const t = localGroup(g, x, z, ry);
    box(t, w, 0.08, d, topColor, 0, h - 0.08, 0, { rough: 0.55 });
    const lx = w / 2 - 0.12, lz = d / 2 - 0.12;
    for (const sx of [-lx, lx]) for (const sz of [-lz, lz]) box(t, 0.08, h - 0.08, 0.08, legColor, sx, 0, sz);
    return t;
}
function addChair(g, x, z, color = COLORS.woodLight, ry = 0) {
    const c = localGroup(g, x, z, ry);
    box(c, 0.48, 0.07, 0.48, color, 0, 0.45, 0);
    box(c, 0.48, 0.55, 0.07, color, 0, 0.66, 0.22);
    for (const sx of [-0.19, 0.19]) for (const sz of [-0.19, 0.19]) box(c, 0.05, 0.45, 0.05, COLORS.woodDark, sx, 0, sz);
    return c;
}
function addTv(g, x, z, w = 3.8, ry = 0) {
    const t = localGroup(g, x, z, ry);
    box(t, w, 0.48, 0.46, COLORS.woodDark, 0, 0.06, 0);
    box(t, w + 0.06, 0.05, 0.5, COLORS.wood, 0, 0.54, 0);
    box(t, w * 0.72, 1.25, 0.07, COLORS.dark, 0, 0.95, -0.15);
    box(t, w * 0.66, 1.12, 0.02, COLORS.screen, 0, 1.02, -0.1, { rough: 0.16, metal: 0.2 });
    box(t, 0.28, 0.05, 0.22, COLORS.dark, 0, 0.56, -0.12);
    box(t, 0.5, 0.06, 0.3, COLORS.dark, w * 0.26, 0.59, 0.08);
    return t;
}
function addPlant(g, x, z, scale = 1) {
    const p = localGroup(g, x, z, 0);
    p.scale.setScalar(scale);
    cyl(p, 0.28, 0.22, 0.42, '#b8a28b', 0, 0, 0, 14, { rough: 0.9 });
    cyl(p, 0.24, 0.24, 0.06, COLORS.soil, 0, 0.36, 0, 14);
    cyl(p, 0.045, 0.06, 0.9, COLORS.greenDark, 0, 0.38, 0, 8);
    const leafMat = mat(COLORS.green, 0.9);
    for (let i = 0; i < 7; i++) {
        const a = i / 7 * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), leafMat);
        leaf.scale.set(1.1, 0.32, 0.6);
        leaf.position.set(Math.cos(a) * 0.34, 1.05 + (i % 3) * 0.18, Math.sin(a) * 0.34);
        leaf.rotation.set(0.55 * Math.sin(a), a, 0.5 * Math.cos(a));
        leaf.castShadow = true;
        p.add(leaf);
    }
    return p;
}
function addLamp(g, x, z) {
    const l = localGroup(g, x, z, 0);
    cyl(l, 0.16, 0.22, 0.04, COLORS.dark, 0, 0, 0, 16);
    cyl(l, 0.025, 0.025, 1.35, COLORS.dark, 0, 0.04, 0, 8);
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 0.38, 20, 1, true), mat('#f4d9ae', 0.7, 0, { side: THREE.DoubleSide, emissive: '#ffca82', emissiveIntensity: 0.35 }));
    shade.position.set(0, 1.5, 0); shade.castShadow = true; l.add(shade);
    return l;
}
function addFridge(g, x, z, ry = 0) {
    const f = localGroup(g, x, z, ry);
    box(f, 0.92, 1.85, 0.72, '#d7dce0', 0, 0, 0, { rough: 0.35, metal: 0.35 });
    box(f, 0.03, 0.7, 0.02, COLORS.dark, 0.38, 0.95, 0.37);
    box(f, 0.03, 0.3, 0.02, COLORS.dark, 0.38, 0.45, 0.37);
    return f;
}
function addCounter(g, x, z, w, d = 0.66, ry = 0, withSink = false, withStove = false) {
    const c = localGroup(g, x, z, ry);
    box(c, w, 0.86, d, COLORS.cream, 0, 0.02, 0, { rough: 0.6 });
    box(c, w + 0.05, 0.06, d + 0.06, COLORS.counter, 0, 0.88, 0, { rough: 0.32 });
    const doors = Math.max(2, Math.round(w / 0.65));
    for (let i = 0; i < doors; i++) {
        const dx = -w / 2 + w / doors * (i + 0.5);
        box(c, 0.025, 0.72, 0.02, 'rgba(0,0,0,0)', dx - w / doors / 2 + 0.03, 0.14, d / 2 + 0.012, { cast: false, material: mat('#bdb4a5', 0.7) });
        box(c, 0.16, 0.025, 0.025, COLORS.dark, dx, 0.62, d / 2 + 0.035, { rough: 0.3, metal: 0.6 });
    }
    if (withSink) {
        box(c, 0.72, 0.025, 0.42, '#8d989e', -w * 0.22, 0.935, 0, { rough: 0.2, metal: 0.55 });
        box(c, 0.6, 0.03, 0.3, '#4c5d66', -w * 0.22, 0.94, 0, { rough: 0.15, metal: 0.5 });
        cyl(c, 0.025, 0.025, 0.3, COLORS.metal, -w * 0.22, 0.94, -d * 0.15, 8);
        box(c, 0.26, 0.03, 0.03, COLORS.metal, -w * 0.22 + 0.1, 1.22, -d * 0.15);
    }
    if (withStove) {
        box(c, 0.72, 0.025, 0.44, '#20242b', w * 0.2, 0.935, 0, { rough: 0.18, metal: 0.25 });
        for (const sx of [-0.18, 0.18]) for (const sz of [-0.11, 0.11]) cyl(c, 0.1, 0.1, 0.015, '#3f4650', w * 0.2 + sx, 0.96, sz, 18);
    }
    return c;
}
function addWardrobe(g, x, z, w = 2.4, ry = 0, color = COLORS.wood) {
    const wd = localGroup(g, x, z, ry);
    box(wd, w, 2.05, 0.62, color, 0, 0, 0, { rough: 0.65 });
    const doors = Math.max(2, Math.round(w / 0.8));
    for (let i = 0; i < doors; i++) {
        const dx = -w / 2 + w / doors * (i + 0.5);
        box(wd, 0.025, 1.85, 0.015, COLORS.woodDark, dx, 0.1, 0.32, { cast: false });
        box(wd, 0.025, 0.22, 0.04, COLORS.metal, dx + (i % 2 ? 0.22 : -0.22), 0.95, 0.35, { rough: 0.3, metal: 0.6 });
    }
    return wd;
}
function addBed(g, x, z, w = 2.4, d = 3.2, ry = 0, blanketColor = COLORS.blanket) {
    const b = localGroup(g, x, z, ry);
    box(b, w, 0.28, d, COLORS.woodDark, 0, 0.08, 0);
    box(b, w + 0.12, 1.0, 0.16, COLORS.woodDark, 0, 0.1, -d / 2 + 0.06);
    box(b, w - 0.12, 0.28, d - 0.2, COLORS.white, 0, 0.36, 0.05, { rough: 0.95 });
    box(b, w - 0.1, 0.08, d * 0.6, blanketColor, 0, 0.62, d * 0.18, { rough: 1 });
    box(b, w - 0.3, 0.1, 0.6, COLORS.cream, 0, 0.62, -d * 0.16, { rough: 1 });
    for (const sx of [-w * 0.23, w * 0.23]) {
        box(b, w * 0.34, 0.13, 0.5, COLORS.white, sx, 0.66, -d / 2 + 0.45, { rough: 1, ry: 0.05 * Math.sign(sx) });
    }
    return b;
}
function addNightstand(g, x, z, ry = 0) {
    const n = localGroup(g, x, z, ry);
    box(n, 0.55, 0.5, 0.46, COLORS.wood, 0, 0.04, 0);
    box(n, 0.17, 0.025, 0.025, COLORS.metal, 0, 0.3, 0.24, { rough: 0.3, metal: 0.6 });
    const lampBase = cyl(n, 0.08, 0.12, 0.28, COLORS.accent, 0, 0.54, 0, 12);
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 0.22, 16, 1, true), mat('#f5dfb8', 0.7, 0, { side: THREE.DoubleSide, emissive: '#ffcb82', emissiveIntensity: 0.4 }));
    shade.position.set(0, 0.92, 0); n.add(shade);
    return n;
}
function addDesk(g, x, z, w = 1.9, d = 0.8, ry = 0) {
    const dk = localGroup(g, x, z, ry);
    box(dk, w, 0.07, d, COLORS.woodLight, 0, 0.74, 0, { rough: 0.55 });
    for (const sx of [-w / 2 + 0.08, w / 2 - 0.08]) {
        box(dk, 0.08, 0.72, d - 0.1, COLORS.woodDark, sx, 0, 0.02);
    }
    // 显示器
    box(dk, 0.9, 0.52, 0.05, COLORS.dark, 0, 0.98, -d / 2 + 0.18);
    box(dk, 0.82, 0.44, 0.015, '#2b3c52', 0, 1.02, -d / 2 + 0.155, { rough: 0.22, metal: 0.2 });
    box(dk, 0.08, 0.16, 0.08, COLORS.dark, 0, 0.82, -d / 2 + 0.2);
    box(dk, 0.5, 0.025, 0.17, COLORS.offwhite, 0.35, 0.81, 0.08);
    box(dk, 0.16, 0.025, 0.24, COLORS.dark, -0.4, 0.81, 0.02);
    return dk;
}
function addBookshelf(g, x, z, w = 2.2, ry = 0) {
    const b = localGroup(g, x, z, ry);
    box(b, w, 2.0, 0.36, COLORS.woodDark, 0, 0, 0);
    for (let r = 0; r < 5; r++) {
        box(b, w - 0.12, 0.035, 0.4, COLORS.wood, 0, 0.08 + r * 0.44, 0.02);
        if (r === 4) continue;
        let bx = -w / 2 + 0.16;
        while (bx < w / 2 - 0.2) {
            const bw = 0.08 + Math.random() * 0.09;
            const bh = 0.26 + Math.random() * 0.1;
            const colors = ['#b25d5d', '#5d7fb2', '#c9a04f', '#6f9a78', '#8b6aa8', '#c7c1b5'];
            box(b, bw, bh, 0.26, colors[Math.floor(Math.random() * colors.length)], bx + bw / 2, 0.12 + r * 0.44, 0.09, { rough: 0.9 });
            bx += bw + 0.015;
        }
    }
    return b;
}
function addBathtub(g, x, z, ry = 0) {
    const t = localGroup(g, x, z, ry);
    box(t, 2.1, 0.58, 0.95, COLORS.white, 0, 0, 0, { rough: 0.3 });
    box(t, 1.82, 0.05, 0.68, '#6f9aa8', 0, 0.54, 0, { rough: 0.15 });
    box(t, 1.7, 0.02, 0.56, COLORS.water, 0, 0.565, 0, { rough: 0.08, metal: 0.05, extra: { transparent: true, opacity: 0.85 } });
    cyl(t, 0.025, 0.025, 0.32, COLORS.metal, 1.02, 0.56, -0.32, 8);
    return t;
}
function addToilet(g, x, z, ry = 0) {
    const t = localGroup(g, x, z, ry);
    box(t, 0.42, 0.68, 0.2, COLORS.white, 0, 0.02, -0.28, { rough: 0.25 });
    box(t, 0.46, 0.36, 0.56, COLORS.white, 0, 0.02, 0.02, { rough: 0.25 });
    const seat = cyl(t, 0.25, 0.25, 0.07, COLORS.white, 0, 0.37, 0.05, 20, { rough: 0.25 });
    seat.scale.set(1, 1, 1.2);
    box(t, 0.36, 0.025, 0.16, '#d7dce0', 0, 0.7, -0.28, { rough: 0.2 });
    return t;
}
function addVanity(g, x, z, w = 1.5, ry = 0) {
    const v = localGroup(g, x, z, ry);
    box(v, w, 0.78, 0.52, COLORS.cream, 0, 0.03, 0, { rough: 0.6 });
    box(v, w + 0.04, 0.05, 0.56, COLORS.counter, 0, 0.83, 0, { rough: 0.3 });
    const basin = box(v, 0.58, 0.09, 0.36, COLORS.white, 0, 0.87, 0.02, { rough: 0.18 });
    basin.scale.y = 0.5;
    cyl(v, 0.022, 0.022, 0.26, COLORS.metal, 0, 0.88, -0.16, 8);
    box(v, 0.2, 0.025, 0.025, COLORS.metal, 0.08, 1.12, -0.16);
    box(v, w * 0.72, 0.95, 0.04, '#c5d3d8', 0, 1.15, -0.28, { rough: 0.1, metal: 0.55 });
    return v;
}
function addShower(g, x, z, w = 1.5, d = 1.5) {
    const s = localGroup(g, x, z, 0);
    box(s, w, 0.07, d, '#d9e0e2', 0, 0.01, 0, { rough: 0.35 });
    const glass = glassMat('#c9e8f4', 0.24);
    box(s, 0.035, 1.9, d, '#fff', -w / 2, 0.06, 0, { material: glass, cast: false });
    box(s, w, 1.9, 0.035, '#fff', 0, 0.06, -d / 2, { material: glass, cast: false });
    cyl(s, 0.022, 0.022, 0.6, COLORS.metal, w / 2 - 0.2, 1.55, -d / 2 + 0.12, 8);
    const head = cyl(s, 0.12, 0.12, 0.035, COLORS.metal, w / 2 - 0.2, 2.13, -d / 2 + 0.12, 18);
    head.rotation.x = 0.3;
    return s;
}
function addWasher(g, x, z, ry = 0) {
    const w = localGroup(g, x, z, ry);
    box(w, 0.7, 0.86, 0.68, '#e2e5e8', 0, 0.02, 0, { rough: 0.35 });
    const door = cyl(w, 0.22, 0.22, 0.05, '#5f6b75', 0, 0.44, 0.35, 20, { rough: 0.25, metal: 0.25 });
    door.rotation.x = Math.PI / 2;
    const glass = cyl(w, 0.15, 0.15, 0.055, '#9bc6d8', 0, 0.44, 0.37, 20, { rough: 0.1 });
    glass.rotation.x = Math.PI / 2;
    box(w, 0.5, 0.08, 0.02, '#b7c0c8', 0, 0.79, 0.35);
    return w;
}
function addTableLamp(g, x, z) { return addLamp(g, x, z); }
function addCar(g, x, z, ry = 0) {
    const c = localGroup(g, x, z, ry);
    box(c, 1.95, 0.5, 4.2, '#5d7694', 0, 0.32, 0, { rough: 0.32, metal: 0.35 });
    box(c, 1.72, 0.52, 2.15, '#4d6682', 0, 0.82, 0.15, { rough: 0.25, metal: 0.3 });
    box(c, 1.6, 0.4, 0.04, '#a9cde0', 0, 0.98, -0.98, { rough: 0.1, metal: 0.2 });
    box(c, 1.6, 0.36, 0.04, '#9fc4d8', 0, 0.96, 1.26);
    for (const sx of [-1.0, 1.0]) for (const sz of [-1.3, 1.3]) {
        const wheel = cyl(c, 0.36, 0.36, 0.22, '#1d2026', sx, 0.34, sz, 20, { rough: 0.85 });
        wheel.rotation.z = Math.PI / 2;
        const hub = cyl(c, 0.18, 0.18, 0.24, '#9aa4ae', sx, 0.34, sz, 14, { rough: 0.3, metal: 0.7 });
        hub.rotation.z = Math.PI / 2;
    }
    box(c, 1.2, 0.08, 0.05, '#ffe6a8', 0, 0.52, -2.1, { rough: 0.25, extra: { emissive: '#ffd98a', emissiveIntensity: 0.8 } });
    return c;
}
function addRack(g, x, z, w = 1.6, ry = 0) {
    const r = localGroup(g, x, z, ry);
    box(r, w, 0.06, 0.5, COLORS.metal, 0, 1.35, 0, { rough: 0.3, metal: 0.7 });
    for (const sx of [-w / 2 + 0.08, w / 2 - 0.08]) {
        box(r, 0.05, 1.4, 0.05, COLORS.metal, sx, 0, 0, { rough: 0.3, metal: 0.7 });
        box(r, 0.05, 0.05, 0.55, COLORS.metal, sx, 0, 0, { rough: 0.3, metal: 0.7 });
    }
    for (let i = 0; i < 4; i++) box(r, 0.32, 0.72, 0.055, ['#c7b299', '#9fb0bd', '#d6a5a5', '#a7bfa1'][i], -w / 2 + 0.32 + i * 0.34, 0.62, 0, { rough: 0.95 });
    return r;
}

/* ───────────────────────── 各场景房间配方 ───────────────────────── */
function furnishRoom(room) {
    const g = new THREE.Group();
    g.position.set(room.cx, 0, room.cz);
    worldRoot.add(g);
    const { w, d } = room;
    const sceneId = roomSceneKey(room);
    if (isCorridor(room)) {
        if (w > 4) {
            addRug(g, 0, 0, w * 0.9, Math.max(0.25, d * 0.58), '#796684');
            addPlant(g, -w / 2 + 1.0, 0, 0.55);
            addPlant(g, w / 2 - 1.0, 0, 0.55);
        }
        return g;
    }
    const recipe = RECIPES[sceneId] || RECIPES[room.id] || RECIPES.default;
    recipe(g, w, d, room);
    return g;
}

const RECIPES = {
    living(g, w, d) {
        addRug(g, 0, 0.15, w * 0.62, d * 0.62, '#6f5d82');
        addTv(g, 0, -d / 2 + 0.42, Math.min(4.2, w * 0.58));
        addSofa(g, -0.3, d / 2 - 0.72, Math.min(4.6, w * 0.6), COLORS.fabric);
        addTable(g, -0.3, 0.2, Math.min(2.2, w * 0.3), 0.95, 0.44, COLORS.woodLight, COLORS.woodDark);
        addArmchair(g, w / 2 - 1.15, 0.15, COLORS.fabricWarm, -Math.PI / 2.2);
        addLamp(g, -w / 2 + 0.65, -d / 2 + 0.7);
        addPlant(g, w / 2 - 0.65, -d / 2 + 0.75, 1.05);
        addPlant(g, -w / 2 + 0.6, d / 2 - 0.55, 0.8);
        box(g, 0.75, 0.44, 0.75, COLORS.wood, w / 2 - 0.8, 0.02, d / 2 - 0.75, { rough: 0.6 });
    },
    dining(g, w, d) {
        addRug(g, 0, 0, w * 0.6, d * 0.46, '#735f77');
        addTable(g, 0, 0, Math.min(2.7, w * 0.4), 1.25, 0.76, COLORS.wood, COLORS.woodDark);
        const cw = Math.min(2.7, w * 0.4);
        for (const sx of [-cw * 0.3, 0, cw * 0.3]) {
            addChair(g, sx, -1.05, COLORS.woodLight, 0.05);
            addChair(g, sx, 1.05, COLORS.woodLight, Math.PI - 0.05);
        }
        addWardrobe(g, -w / 2 + 0.55, -d * 0.08, 1.9, Math.PI / 2, COLORS.woodDark);
        addPlant(g, w / 2 - 0.7, -d / 2 + 0.7, 0.9);
        // 吊灯
        const pend = cyl(g, 0.4, 0.22, 0.32, '#f1d7aa', 0, 2.05, 0, 22, { material: mat('#f1d7aa', 0.6, 0, { emissive: '#ffc982', emissiveIntensity: 0.35, side: THREE.DoubleSide, transparent: true, opacity: 0.92 }) });
        pend.castShadow = false;
        cyl(g, 0.02, 0.02, 0.7, COLORS.dark, 0, 2.35, 0, 8);
    },
    kitchen(g, w, d) {
        addCounter(g, -0.5, -d / 2 + 0.42, w * 0.66, 0.68, 0, true, true);
        addFridge(g, -w / 2 + 0.75, -d / 2 + 0.55, 0);
        addCounter(g, w / 2 - 0.4, 0.2, 2.0, 0.68, Math.PI / 2, false, false);
        // 岛台
        addCounter(g, -0.3, 0.55, 2.5, 0.95, 0, false, false);
        for (const sx of [-1.25, 0, 1.25]) {
            cyl(g, 0.24, 0.22, 0.07, COLORS.wood, sx - 0.3, 0.56, 1.38, 18);
            cyl(g, 0.045, 0.045, 0.56, COLORS.dark, sx - 0.3, 0, 1.38, 10);
            cyl(g, 0.2, 0.2, 0.035, COLORS.dark, sx - 0.3, 0, 1.38, 18);
        }
        for (const sx of [-0.9, 0.9]) {
            const p = cyl(g, 0.26, 0.18, 0.25, COLORS.accent, sx, 2.0, 0.3, 18, { material: mat(COLORS.accent, 0.6, 0, { emissive: '#ffb45f', emissiveIntensity: 0.4 }) });
            p.castShadow = false;
            cyl(g, 0.015, 0.015, 0.55, COLORS.dark, sx, 2.24, 0.3, 8);
        }
        addPlant(g, w / 2 - 0.7, d / 2 - 0.7, 0.75);
    },
    parents(g, w, d) {
        addRug(g, 0, 0.2, w * 0.62, d * 0.58, '#695775');
        addBed(g, 0, -d / 2 + 2.2, Math.min(2.7, w * 0.35), Math.min(3.2, d * 0.58), 0, '#8f5d69');
        addNightstand(g, -Math.min(2.7, w * 0.35) / 2 - 0.55, -d / 2 + 1.0);
        addNightstand(g, Math.min(2.7, w * 0.35) / 2 + 0.55, -d / 2 + 1.0);
        addWardrobe(g, w / 2 - 0.42, 0.1, 2.6, Math.PI / 2, COLORS.wood);
        addPlant(g, -w / 2 + 0.6, d / 2 - 0.65, 0.9);
        box(g, 1.4, 0.42, 0.55, COLORS.fabricWarm, 0, 0.04, d / 2 - 0.58, { rough: 0.95 });
    },
    mine(g, w, d) {
        addRug(g, 0, 0.1, w * 0.56, d * 0.56, '#61708a');
        addBed(g, -w * 0.16, -d / 2 + 2.15, Math.min(2.35, w * 0.3), Math.min(3.05, d * 0.56), 0, COLORS.fabric);
        addNightstand(g, -w * 0.16 - Math.min(2.35, w * 0.3) / 2 - 0.5, -d / 2 + 0.95);
        addDesk(g, w / 2 - 1.65, d / 2 - 0.75, 1.8, 0.75, Math.PI);
        addChair(g, w / 2 - 1.65, d / 2 - 1.75, COLORS.teal, 0.1);
        addWardrobe(g, -w / 2 + 0.4, 0.5, 2.2, Math.PI / 2, COLORS.woodLight);
        addBookshelf(g, -w * 0.02, -d / 2 + 0.35, 1.6, 0);
        addPlant(g, w / 2 - 0.55, -d / 2 + 0.65, 0.8);
        // 大房间（如并排后加宽的客房）中间补一个小会客区，别留一大片空地板
        if (w > 13) {
            addRug(g, 1.8, 0.8, 3.4, 2.5, '#75617c');
            addSofa(g, 1.8, 0.25, 2.8, '#8c6b78', 0);
            addTable(g, 1.8, 1.45, 1.6, 0.75, 0.42, COLORS.woodLight, COLORS.woodDark, 0);
            addPlant(g, 3.9, -d / 2 + 0.7, 0.85);
        }
    },
    bath(g, w, d) {
        addBathtub(g, w / 2 - 1.35, -d / 2 + 0.85, 0);
        addVanity(g, -w / 2 + 1.55, -d / 2 + 0.38, 1.8, 0);
        addToilet(g, -w / 2 + 1.2, d / 2 - 1.0, Math.PI / 2);
        addShower(g, w / 2 - 1.25, d / 2 - 1.15, 1.6, 1.5);
        box(g, 1.1, 0.025, 0.65, COLORS.offwhite, -0.2, 0.02, 0.9, { rough: 1, cast: false });
    },
    toilet(g, w, d) {
        addToilet(g, -0.8, -d / 2 + 0.62, 0);
        addVanity(g, w / 2 - 1.5, -d / 2 + 0.38, 1.35, 0);
        box(g, 1.1, 0.025, 0.65, '#cfd8dc', 0, 0.02, 0.5, { rough: 1, cast: false });
        addPlant(g, -w / 2 + 0.65, d / 2 - 0.65, 0.65);
    },
    study(g, w, d) {
        addRug(g, 0, 0.5, w * 0.58, d * 0.5, '#705a5c');
        addDesk(g, 0, -d / 2 + 1.05, Math.min(2.6, w * 0.4), 0.95, 0);
        addChair(g, 0, -d / 2 + 2.0, '#3e566b', Math.PI);
        addBookshelf(g, w / 2 - 0.4, 0.1, 2.8, -Math.PI / 2);
        addBookshelf(g, -w / 2 + 0.4, 0.1, 2.4, Math.PI / 2);
        addArmchair(g, -w / 2 + 1.5, d / 2 - 1.05, COLORS.fabricWarm, 0.5);
        addLamp(g, -w / 2 + 0.65, -d / 2 + 0.65);
        addPlant(g, w / 2 - 0.65, d / 2 - 0.65, 0.85);
    },
    balcony(g, w, d) {
        addTable(g, -w * 0.12, 0, 1.1, 1.1, 0.72, COLORS.white, COLORS.metal, 0);
        cyl(g, 0.6, 0.6, 0.04, COLORS.white, -w * 0.12, 0.7, 0, 24);
        addChair(g, -w * 0.29, 0, COLORS.woodLight, Math.PI / 2);
        addChair(g, w * 0.05, 0, COLORS.woodLight, -Math.PI / 2);
        addPlant(g, -w / 2 + 0.65, -d / 2 + 0.65, 1.15);
        addPlant(g, -w / 2 + 0.65, d / 2 - 0.65, 0.95);
        addPlant(g, w / 2 - 0.65, d / 2 - 0.65, 1.05);
        addPlant(g, w / 2 - 0.65, -d / 2 + 0.65, 0.8);
        // 栏杆
        const rail = new THREE.Group();
        for (let i = 0; i <= 8; i++) box(rail, 0.04, 1.0, 0.04, COLORS.dark, -w / 2 + 0.3 + i * (w - 0.6) / 8, 0, d / 2 - 0.2);
        box(rail, w - 0.55, 0.05, 0.07, COLORS.dark, 0, 1.0, d / 2 - 0.2);
        g.add(rail);
    },
    stairs(g, w, d) {
        const width = Math.min(w * 0.46, 1.2);
        const run = Math.min(d * 0.76, 3.1);
        const n = 12;
        const x = -w / 2 + width / 2 + 0.28;
        const z0 = -d / 2 + 0.38;
        for (let i = 0; i < n; i++) {
            const h = (i + 1) * (FLOOR_H - 0.55) / n;
            box(g, width, 0.16, run / n, '#9a7b58', x, Math.max(0, h - 0.16), z0 + (i + 0.5) * (run / n), { rough: 0.82 });
        }
        // 扶手
        for (let i = 0; i <= 4; i++) {
            const z = z0 + run * i / 4;
            const h = Math.min(FLOOR_H - 0.45, Math.max(0.8, (i / 4) * (FLOOR_H - 0.55) + 0.75));
            box(g, 0.055, 0.95, 0.055, '#6b4a36', x + width / 2 - 0.04, h - 0.45, z, { rough: 0.8 });
        }
        box(g, 0.06, 0.06, run, '#6b4a36', x + width / 2 - 0.04, FLOOR_H - 0.42, z0 + run / 2, { rough: 0.8, rx: -0.72 });
        // 梯下储物角
        box(g, 0.72, 0.62, 0.55, '#a78a67', x + width / 2 + 0.55, 0.31, z0 + run * 0.55, { rough: 0.88 });
        addPlant(g, w / 2 - 0.5, d / 2 - 0.5, 0.55);
    },
    entry(g, w, d) {
        addRug(g, 0, 0.2, w * 0.46, d * 0.5, '#77635f');
        addWardrobe(g, -w / 2 + 0.38, 0, 2.1, Math.PI / 2, COLORS.wood);
        box(g, 1.4, 0.45, 0.5, COLORS.woodLight, w / 2 - 1.15, 0.04, -d / 2 + 0.5, { rough: 0.65 });
        box(g, 1.45, 0.18, 0.5, COLORS.fabric, w / 2 - 1.15, 0.5, -d / 2 + 0.5, { rough: 0.95 });
        addPlant(g, w / 2 - 0.65, d / 2 - 0.65, 1.0);
        // 衣帽架
        cyl(g, 0.035, 0.05, 1.7, COLORS.woodDark, -w / 2 + 0.8, 0, d / 2 - 0.8, 10);
        for (const a of [0, 2.1, 4.2]) box(g, 0.6, 0.04, 0.04, COLORS.woodDark, -w / 2 + 0.8 + Math.cos(a) * 0.22, 1.52, d / 2 - 0.8 + Math.sin(a) * 0.22, { ry: a });
    },
    cloak(g, w, d) {
        addWardrobe(g, -w / 2 + 0.4, 0, d * 0.6, Math.PI / 2, COLORS.wood);
        addWardrobe(g, w / 2 - 0.4, 0, d * 0.6, -Math.PI / 2, COLORS.wood);
        addRug(g, 0, 0, w * 0.55, d * 0.55, '#7a6077');
        box(g, 2.2, 0.9, 0.85, COLORS.cream, 0, 0.04, 0, { rough: 0.65 });
        box(g, 2.26, 0.06, 0.9, COLORS.wood, 0, 0.94, 0);
        for (const sx of [-0.7, 0, 0.7]) box(g, 0.02, 0.7, 0.02, COLORS.woodDark, sx, 0.15, 0.43, { cast: false });
        addPlant(g, 0, -d / 2 + 0.7, 0.8);
    },
    storage(g, w, d) {
        addBookshelf(g, -w * 0.2, -d / 2 + 0.32, 2.8, 0);
        addBookshelf(g, w / 2 - 0.32, 0, 2.6, -Math.PI / 2);
        const cols = ['#b78f66', '#8e9aad', '#b57f7f', '#839b7d'];
        for (let i = 0; i < 6; i++) {
            const bw = 0.7 + (i % 2) * 0.25;
            box(g, bw, bw, bw, cols[i % cols.length], -w / 2 + 1.0 + (i % 3) * 1.05, 0, d / 2 - 1.0 - Math.floor(i / 3) * 0.9, { rough: 0.95 });
        }
        addRack(g, w * 0.1, 0.8, 1.7, 0.2);
    },
    laundry(g, w, d) {
        addWasher(g, -1.0, -d / 2 + 0.5, 0);
        addWasher(g, -0.2, -d / 2 + 0.5, 0);
        addCounter(g, w / 2 - 1.55, -d / 2 + 0.42, 1.8, 0.66, 0, true, false);
        addRack(g, 1.1, 0.4, 1.9, 0.1);
        addPlant(g, -w / 2 + 0.65, d / 2 - 0.65, 0.65);
        box(g, 0.7, 0.45, 0.7, COLORS.woodLight, w / 2 - 1.0, 0.02, d / 2 - 0.8, { rough: 0.8 });
    },
    den(g, w, d) {
        addRug(g, 0, 0.4, w * 0.66, d * 0.62, '#5c4f6d');
        addTv(g, 0, -d / 2 + 0.42, Math.min(4.6, w * 0.62));
        addSofa(g, 0, d / 2 - 0.72, Math.min(4.9, w * 0.62), '#6d657f');
        addArmchair(g, -w / 2 + 1.15, 0.2, COLORS.fabricWarm, Math.PI / 2.2);
        addArmchair(g, w / 2 - 1.15, 0.2, COLORS.fabricWarm, -Math.PI / 2.2);
        addTable(g, 0, 0.25, 1.7, 0.9, 0.42, COLORS.woodDark, COLORS.woodDark);
        // 懒人沙发
        for (const sx of [-w * 0.26, w * 0.26]) ball(g, 0.52, COLORS.fabricWarm, sx, 0.34, d * 0.18, { sy: 0.62, sx: 1.15 });
        addLamp(g, -w / 2 + 0.65, -d / 2 + 0.7);
        box(g, 0.45, 0.35, 0.35, COLORS.white, 0, 0.42, 0.1, { rough: 1 });
    },
    maid(g, w, d) {
        addRug(g, 0, 0.15, w * 0.5, d * 0.5, '#69707e');
        addBed(g, -w * 0.12, -d / 2 + 1.95, Math.min(2.1, w * 0.28), Math.min(2.7, d * 0.52), 0, '#778ba0');
        addNightstand(g, -w * 0.12 - Math.min(2.1, w * 0.28) / 2 - 0.5, -d / 2 + 0.9);
        addWardrobe(g, w / 2 - 0.4, 0.2, 1.9, Math.PI / 2, COLORS.woodLight);
        addDesk(g, -w / 2 + 1.5, d / 2 - 0.75, 1.6, 0.7, Math.PI);
        addChair(g, -w / 2 + 1.5, d / 2 - 1.65, COLORS.teal, 0.1);
    },
    garage(g, w, d) {
        addCar(g, 0.2, 0.1, 0);
        addBookshelf(g, -w / 2 + 0.35, 0, 2.6, Math.PI / 2);
        box(g, 0.7, 0.75, 1.1, '#b84f4f', w / 2 - 0.65, 0.02, -d / 2 + 0.9, { rough: 0.4, metal: 0.25 });
        box(g, 0.45, 0.35, 0.4, '#d3a44f', w / 2 - 1.45, 0.02, -d / 2 + 0.7, { rough: 0.8 });
        addPlant(g, -w / 2 + 0.65, d / 2 - 0.65, 0.7);
    },
    default(g, w, d) {
        addRug(g, 0, 0, w * 0.5, d * 0.5, '#70607f');
        addSofa(g, 0, d / 2 - 0.8, Math.min(3.2, w * 0.45), COLORS.fabric);
        addTable(g, 0, 0, 1.6, 0.8, 0.45, COLORS.woodLight, COLORS.woodDark);
        addPlant(g, -w / 2 + 0.65, -d / 2 + 0.65, 0.9);
    },
    outside(g, w, d, room) {
        // 楼下户外：老槐树 / 夜市摊，不再套用室内卧室家具
        const label = `${room && room.id || ''} ${room && room.name || ''}`;
        const isTree = /tree|槐|树|yard|院/.test(label);
        if (isTree) {
            const tx = -w * 0.18, tz = -d * 0.06;
            cyl(g, 0.34, 0.46, 2.8, '#6b4a36', tx, 0, tz, 12, { rough: 0.95 });
            cyl(g, 0.16, 0.24, 1.0, '#5b3f2e', tx + 0.42, 2.0, tz + 0.12, 10, { rough: 0.95, rz: -0.55 });
            const leafMat = mat(COLORS.green, 0.92);
            const leafMat2 = mat('#4d7c52', 0.92);
            for (let i = 0; i < 8; i++) {
                const a = i / 8 * Math.PI * 2;
                const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.78 + (i % 2) * 0.2, 12, 9), i % 2 ? leafMat : leafMat2);
                leaf.position.set(tx + Math.cos(a) * 0.8, 3.15 + (i % 3) * 0.32, tz + Math.sin(a) * 0.72);
                leaf.scale.set(1.25, 0.72, 1.15);
                leaf.castShadow = true;
                g.add(leaf);
            }
            // 树池
            cyl(g, 0.7, 0.7, 0.16, '#b8ad9c', tx, 0, tz, 20, { rough: 0.95 });
            // 石凳
            const bx = w * 0.2, bz = d * 0.1;
            box(g, 2.1, 0.12, 0.55, COLORS.woodLight, bx, 0.42, bz, { rough: 0.8 });
            box(g, 0.14, 0.42, 0.5, '#7d766c', bx - 0.78, 0, bz);
            box(g, 0.14, 0.42, 0.5, '#7d766c', bx + 0.78, 0, bz);
            // 路灯
            cyl(g, 0.05, 0.06, 2.4, '#3c424a', w * 0.38, 0, -d * 0.34, 8);
            ball(g, 0.15, '#fff0b8', w * 0.38, 2.52, -d * 0.34, { rough: 0.3, material: mat('#fff0b8', 0.35, 0, { emissive: '#ffd98a', emissiveIntensity: 0.6 }) });
            addPlant(g, -w / 2 + 0.55, d / 2 - 0.55, 0.75);
            addPlant(g, w / 2 - 0.55, d / 2 - 0.55, 0.65);
            return;
        }
        // 夜市：两三个摊位、暖色灯泡、货箱
        const stall = (x, z, ry, color) => {
            const st = localGroup(g, x, z, ry);
            addTable(st, 0, 0, 2.0, 0.9, 0.76, COLORS.woodLight, COLORS.woodDark);
            box(st, 2.15, 0.08, 1.05, color, 0, 1.82, 0, { rough: 0.85 });
            box(st, 2.15, 0.08, 0.05, color, 0, 1.82, 0.5, { rough: 0.85 });
            for (const sx of [-0.95, 0.95]) box(st, 0.06, 1.85, 0.06, COLORS.metal, sx, 0, 0.36);
            for (let i = 0; i < 3; i++) box(st, 0.36, 0.22, 0.3, ['#c96f5c', '#d8a657', '#7f9f6a'][i], -0.55 + i * 0.55, 0.84, 0, { rough: 0.8 });
            const bulb = ball(st, 0.1, '#ffe3a3', 0, 1.62, -0.28, { rough: 0.25, material: mat('#ffe3a3', 0.3, 0, { emissive: '#ffbe66', emissiveIntensity: 0.75 }) });
            bulb.castShadow = false;
        };
        stall(-w * 0.22, -d * 0.18, 0.12, '#b4584a');
        stall(w * 0.22, d * 0.12, -0.14, '#4f7a86');
        // 中间过道小推车/货箱
        box(g, 0.8, 0.45, 0.6, '#9a7b58', 0, 0.0, d * 0.2, { rough: 0.9 });
        box(g, 0.86, 0.06, 0.66, '#d4b483', 0, 0.45, d * 0.2, { rough: 0.85 });
        for (const sx of [-w * 0.4, w * 0.4]) {
            cyl(g, 0.04, 0.05, 2.2, '#3c424a', sx, 0, -d * 0.36, 8);
            ball(g, 0.12, '#ffe3a3', sx, 2.32, -d * 0.36, { rough: 0.3, material: mat('#ffe3a3', 0.3, 0, { emissive: '#ffbe66', emissiveIntensity: 0.7 }) });
        }
        addPlant(g, -w / 2 + 0.5, d / 2 - 0.5, 0.6);
    },
};

    /* ───────────────────────── 房间环境（只搭可见的 1–2 间房） ───────────────────────── */
    const envGroup = new THREE.Group();
    worldRoot.add(envGroup);
    const actorLayer = new THREE.Group();
    worldRoot.add(actorLayer);
    let roomLabels = [];

    const wallMat = mat(COLORS.wall, 0.92);
    const wallTrimMat = mat(COLORS.wallBase, 0.86);
    const frameMat = mat('#6d513d', 0.72);
    const leafMats = {
        open: mat('#c49b6b', 0.7), ajar: mat('#bd9062', 0.7), half: mat('#b78a5c', 0.7),
        closed: mat('#ad8054', 0.7), locked: mat('#a7575d', 0.7),
    };
    const WALL_T = 0.13;
    const FLOOR_H = 2.9; // 层高（米）：二楼地板相对一楼的抬升
    let wallHeight = wallHeightCfg;
    let worldInfo = { wx: () => 0, wz: () => 0, rawById: new Map(), obstacles: new Map(), maxFloor: 1 };
    let surfaceRaycaster = null;
    let stageWallMeshes = []; // 近景镜头防穿墙检测用的墙体网格（随环境重建刷新）

    function isCorridorRoom(r) { return !!(r && (r.scene === 'hall' || r.id === 'hall' || r.id === 'backporch')); }
    function mergeIntervals(intervals) {
        const sorted = intervals.slice().sort((a, b) => a[0] - b[0]);
        const out = [];
        for (const [a, b] of sorted) {
            const last = out[out.length - 1];
            if (last && a <= last[1] + 0.01) last[1] = Math.max(last[1], b);
            else out.push([a, b]);
        }
        return out;
    }
    function subtractIntervals(intervals, cuts) {
        let result = intervals.map(x => x.slice());
        for (const [ca, cb] of cuts) {
            const next = [];
            for (const [a, b] of result) {
                if (cb <= a || ca >= b) { next.push([a, b]); continue; }
                if (ca > a) next.push([a, ca]);
                if (cb < b) next.push([cb, b]);
            }
            result = next;
        }
        return result.filter(([a, b]) => b - a > 0.5);
    }
    function disposeChildren(group) {
        if (!group) return;
        const kids = group.children.slice();
        for (const g of kids) {
            group.remove(g);
            g.traverse(o => {
                if (o.isMesh || o.isLine || o.isSprite) {
                    if (o.geometry) o.geometry.dispose();
                }
            });
        }
    }
    function doorAnchorPx(d, rawById) {
        const a = rawById.get(d.a), b = rawById.get(d.b);
        if (!a || !b) return null;
        const ax1 = a.x, ax2 = a.x + a.w, ay1 = a.y, ay2 = a.y + a.h;
        const bx1 = b.x, bx2 = b.x + b.w, by1 = b.y, by2 = b.y + b.h;
        const ox = Math.min(ax2, bx2) - Math.max(ax1, bx1);
        const oy = Math.min(ay2, by2) - Math.max(ay1, by1);
        if (ox > 2) {
            const corr = isCorridorRoom(a) ? a : isCorridorRoom(b) ? b : null;
            if (corr) {
                const room = isCorridorRoom(a) ? b : a;
                const ov1 = Math.max(room.x, corr.x), ov2 = Math.min(room.x + room.w, corr.x + corr.w);
                const x = (ov1 + ov2) / 2;
                const y = a.y < b.y ? (a.y + a.h + b.y) / 2 : (b.y + b.h + a.y) / 2;
                return { orient: 'h', fixed: y, pos: x };
            }
            const x = Math.max(ax1, bx1) + ox / 2;
            const y = a.y < b.y ? (ay2 + by1) / 2 : (by2 + ay1) / 2;
            return { orient: 'h', fixed: y, pos: x };
        }
        if (oy > 2) {
            const y = Math.max(ay1, by1) + oy / 2;
            const x = a.x < b.x ? (ax2 + bx1) / 2 : (bx2 + ax1) / 2;
            return { orient: 'v', fixed: x, pos: y };
        }
        return null;
    }

    function rebuildEnvironment(roomsPx, doorsPx) {
        disposeChildren(envGroup);
        stageWallMeshes = [];
        while (roomLabels.length) {
            const el = roomLabels.pop();
            if (el && el.parentNode) el.parentNode.removeChild(el);
        }
        if (!Array.isArray(roomsPx) || !roomsPx.length) { worldInfo = { wx: () => 0, wz: () => 0, rawById: new Map(), obstacles: new Map() }; return; }
        const rawRooms = roomsPx.map(r => {
            const rf = r.renderFloor != null ? r.renderFloor : r.floor;
            return { ...r, floor: Math.max(1, Math.round(Number(rf) || 1)) };
        });
        const rawById = new Map(rawRooms.map(r => [r.id, r]));
        const minPx = Math.min(...rawRooms.map(r => r.x));
        const maxPx = Math.max(...rawRooms.map(r => r.x + r.w));
        const minPy = Math.min(...rawRooms.map(r => r.y));
        const maxPy = Math.max(...rawRooms.map(r => r.y + r.h));
        const CX = (minPx + maxPx) / 2;
        const CY = (minPy + maxPy) / 2;
        const wx = px => (px - CX) * S;
        const wz = py => (py - CY) * S;
        const maxFloor = Math.max(1, ...rawRooms.map(r => Math.max(1, Math.round(Number(r.floor) || 1))));
        worldInfo = { wx, wz, rawById, CX, CY, minPx, maxPx, minPy, maxPy, obstacles: new Map(), maxFloor };
        const worldRooms = rawRooms.map(r => {
            const fl = Math.max(1, Math.round(Number(r.floor) || 1));
            return {
                ...r,
                floor: fl,
                floorY: (fl - 1) * FLOOR_H,
                x0: wx(r.x), z0: wz(r.y), w: r.w * S, d: r.h * S,
                cx: wx(r.x + r.w / 2), cz: wz(r.y + r.h / 2),
            };
        });

        // 地板、踢脚线与家具配方（按楼层抬升）
        const obstaclesByRoom = new Map();
        for (const r of worldRooms) {
            const g = new THREE.Group();
            g.position.set(r.cx, r.floorY, r.cz);
            envGroup.add(g);
            const slab = box(g, r.w, 0.1, r.d, '#000', 0, -0.1, 0, { material: floorMaterialFor(r), cast: false });
            slab.receiveShadow = true;
            const edgeMat = mat('#b9ad9b', 0.9);
            box(g, r.w, 0.06, 0.03, '#000', 0, 0.0, -r.d / 2 + 0.015, { material: edgeMat, cast: false });
            box(g, r.w, 0.06, 0.03, '#000', 0, 0.0, r.d / 2 - 0.015, { material: edgeMat, cast: false });
            box(g, 0.03, 0.06, r.d, '#000', -r.w / 2 + 0.015, 0.0, 0, { material: edgeMat, cast: false });
            box(g, 0.03, 0.06, r.d, '#000', r.w / 2 - 0.015, 0.0, 0, { material: edgeMat, cast: false });
            const recipe = RECIPES[roomSceneKey(r)] || RECIPES.default;
            try { recipe(g, r.w, r.d, r); } catch (e) { console.warn('[map3d] 家具配方失败', r.scene, e); RECIPES.default(g, r.w, r.d, r); }
            // 记录家具占位矩形（房间归一化坐标）：角色站位会自动避开，免得整个人站进床/沙发里
            const obs = [];
            g.updateMatrixWorld(true);
            const roomLeft = r.cx - r.w / 2;
            const roomTop = r.cz - r.d / 2;
            for (const child of g.children) {
                if (!child) continue;
                const b = new THREE.Box3().setFromObject(child);
                if (!Number.isFinite(b.min.x) || !Number.isFinite(b.max.x)) continue;
                const h = b.max.y - b.min.y;
                // 只把落地家具当障碍：地毯/地板线太矮，吊灯太高悬空（二楼要扣掉楼层抬升再判断）
                if (h < 0.2 || b.min.y - r.floorY > 0.35) continue;
                const x0 = Math.max(0, Math.min(1, (b.min.x - roomLeft) / r.w));
                const x1 = Math.max(0, Math.min(1, (b.max.x - roomLeft) / r.w));
                const y0 = Math.max(0, Math.min(1, (b.min.z - roomTop) / r.d));
                const y1 = Math.max(0, Math.min(1, (b.max.z - roomTop) / r.d));
                if (x1 - x0 < 0.018 || y1 - y0 < 0.025) continue;
                obs.push({ x0, y0, x1, y1 });
            }
            obstaclesByRoom.set(r.id, obs);
            // NTR 点（红）/ 第三者站位点（蓝）：立体小图钉，便于在 3D 里一眼辨认
            const addPin = (pt, color, kind) => {
                if (!pt) return;
                const rx = Math.max(0.03, Math.min(0.97, Number(pt.rx)));
                const ry = Math.max(0.05, Math.min(0.95, Number(pt.ry)));
                if (!Number.isFinite(rx) || !Number.isFinite(ry)) return;
                const pin = new THREE.Group();
                pin.position.set((rx - 0.5) * r.w, 0.03, (ry - 0.5) * r.d);
                pin.userData.pointKind = kind;
                pin.userData.pointLabel = pt.label || '';
                const m = mat(color, 0.45, 0.1, { emissive: color, emissiveIntensity: 0.55 });
                const base = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.025, 18), m);
                base.receiveShadow = false;
                pin.add(base);
                const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.022, 6, 20), m);
                ring.rotation.x = Math.PI / 2; ring.position.y = 0.018;
                pin.add(ring);
                const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.04, 0.34, 8), m);
                stem.position.y = 0.18; pin.add(stem);
                const head = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), m);
                head.position.y = 0.4; pin.add(head);
                g.add(pin);
            };
            for (const pt of (r.ntrPoints || [])) addPin(pt, '#ff3347', 'ntr');
            for (const pt of (r.bystanderPoints || [])) addPin(pt, '#2f8cff', 'bystander');
        }
        worldInfo.obstacles = obstaclesByRoom;

        // 墙体：按楼层分别合并边线去重 → 按门洞切段 → 挤出矮墙（同坐标的二楼墙不能与一楼合并）
        const hLines = new Map(), vLines = new Map();
        for (const r of rawRooms) {
            if (roomSceneKey(r) === 'outside') continue;
            const fl = Math.max(1, Math.round(Number(r.floor) || 1));
            for (const [y, a, b] of [[r.y, r.x, r.x + r.w], [r.y + r.h, r.x, r.x + r.w]]) {
                const key = `${fl}|${Number(y).toFixed(2)}`;
                if (!hLines.has(key)) hLines.set(key, []);
                hLines.get(key).push([a, b]);
            }
            for (const [x, a, b] of [[r.x, r.y, r.y + r.h], [r.x + r.w, r.y, r.y + r.h]]) {
                const key = `${fl}|${Number(x).toFixed(2)}`;
                if (!vLines.has(key)) vLines.set(key, []);
                vLines.get(key).push([a, b]);
            }
        }
        const doorInfos = [];
        const hCuts = new Map(), vCuts = new Map();
        for (const d of (Array.isArray(doorsPx) ? doorsPx : [])) {
            const an = doorAnchorPx(d, rawById);
            if (!an) continue;
            const aRoom = rawById.get(d.a), bRoom = rawById.get(d.b);
            const dfA = Math.max(1, Math.round(Number(aRoom && aRoom.floor) || 1));
            const dfB = Math.max(1, Math.round(Number(bRoom && bRoom.floor) || 1));
            if (dfA !== dfB) continue; // 跨楼层门（楼梯口）不在墙上开门洞
            const fl = dfA;
            const halfPx = 15;
            const info = { ...d, ...an, halfPx, floor: fl };
            doorInfos.push(info);
            const map = an.orient === 'h' ? hCuts : vCuts;
            const key = `${fl}|${Number(an.fixed).toFixed(2)}`;
            if (!map.has(key)) map.set(key, []);
            map.get(key).push([an.pos - halfPx, an.pos + halfPx]);
        }
        const segments = [];
        for (const [key, intervals] of hLines.entries()) {
            const cuts = hCuts.get(key) || [];
            const [fl, coord] = key.split('|');
            for (const [a, b] of subtractIntervals(mergeIntervals(intervals), mergeIntervals(cuts))) segments.push({ orient: 'h', floor: Number(fl), fixed: Number(coord), a, b });
        }
        for (const [key, intervals] of vLines.entries()) {
            const cuts = vCuts.get(key) || [];
            const [fl, coord] = key.split('|');
            for (const [a, b] of subtractIntervals(mergeIntervals(intervals), mergeIntervals(cuts))) segments.push({ orient: 'v', floor: Number(fl), fixed: Number(coord), a, b });
        }
        const h = wallHeight;
        for (const seg of segments) {
            const len = (seg.b - seg.a) * S;
            if (len <= 0.01) continue;
            const fy = (Math.max(1, seg.floor) - 1) * FLOOR_H;
            if (seg.orient === 'h') {
                const x = (wx(seg.a) + wx(seg.b)) / 2;
                const z = wz(seg.fixed);
                stageWallMeshes.push(box(envGroup, len, h, WALL_T, '#000', x, fy, z, { material: wallMat }));
                box(envGroup, len, 0.07, WALL_T + 0.03, '#000', x, fy + h - 0.035, z, { material: wallTrimMat });
            } else {
                const x = wx(seg.fixed);
                const z = (wz(seg.a) + wz(seg.b)) / 2;
                stageWallMeshes.push(box(envGroup, WALL_T, h, len, '#000', x, fy, z, { material: wallMat }));
                box(envGroup, WALL_T + 0.03, 0.07, len, '#000', x, fy + h - 0.035, z, { material: wallTrimMat });
            }
        }
        const gapW = 30 * S;
        for (const d of doorInfos) {
            const cx = d.orient === 'h' ? wx(d.pos) : wx(d.fixed);
            const cz = d.orient === 'h' ? wz(d.fixed) : wz(d.pos);
            const fy = (Math.max(1, d.floor) - 1) * FLOOR_H;
            const g = new THREE.Group();
            g.position.set(cx, fy, cz);
            if (d.orient === 'v') g.rotation.y = Math.PI / 2;
            const fh = Math.min(h + 0.02, 2.12);
            const postT = 0.075;
            box(g, postT, fh, WALL_T + 0.06, '#000', -gapW / 2 - postT / 2, 0, 0, { material: frameMat });
            box(g, postT, fh, WALL_T + 0.06, '#000', gapW / 2 + postT / 2, 0, 0, { material: frameMat });
            if (h > 2.0) box(g, gapW + postT * 2, postT, WALL_T + 0.06, '#000', 0, fh - postT, 0, { material: frameMat });
            const leafH = Math.max(0.25, Math.min(fh - 0.08, 2.0));
            const state = d.state || 'closed';
            const pivot = new THREE.Group();
            pivot.position.set(-gapW / 2, 0, 0);
            const angle = state === 'open' ? -1.32 : state === 'ajar' ? -0.62 : state === 'half' ? 1.05 : 0;
            pivot.rotation.y = angle;
            box(pivot, gapW - 0.04, leafH, 0.045, '#000', (gapW - 0.04) / 2, 0.02, 0, { material: leafMats[state] || leafMats.closed });
            ball(pivot, 0.045, COLORS.metal, gapW - 0.18, 1.0, 0.04, { rough: 0.3, metal: 0.7 });
            g.add(pivot);
            envGroup.add(g);
        }
        camSig = '';
        fitCamera(false);
    }

/* ───────────────────────── 镜头：自动适配可见房间，可拖拽/滚轮/双击复位 ───────────────────────── */
    const DEFAULT_THETA = 0.18;
    const DEFAULT_ELEV = 0.96;
    const DEFAULT_FOV = 32;
    const cam = { theta: DEFAULT_THETA, elev: DEFAULT_ELEV, radius: 12, target: new THREE.Vector3(0, 0.78, 0) };
    const fp = { on: false, manual: false, yaw: 0, pitch: -0.04, inited: false, fov: 58, lookTarget: '', autoLook: true, manualUntil: 0 };
    // 第三人称跟随：镜头始终跟着玩家角色，拖动绕角色旋转，滚轮调距离
    const follow = { on: false, yaw: Math.PI, pitch: 0.32, dist: 3.6, fov: 48, inited: false, pos: new THREE.Vector3(), look: new THREE.Vector3() };
    // 舞台近景镜头（导演机位）：播放时跟拍主角/双人，支持手动旋转、推拉、单步定格预览
    const STAGE_DEG = Math.PI / 180;
    const DEFAULT_STAGE_CAM = {
        enabled: true, defaultMode: 'auto', smooth: 5, hideOtherRoomTags: true,
        boundsPad: 0.3, minCamAboveFloor: 0.55, wallClearance: 0.25, avoidWalls: true,
        closeup: { dist: 2.15, height: 1.62, lookHeight: 1.22, yawDeg: 28, faceToFaceYawDeg: 62, fov: 38, sitHeight: 1.42, sitLookHeight: 0.86 },
        pair: { dist: 2.35, height: 1.42, lookHeight: 1.12, yawDeg: 28, fov: 36 },
        room: { distScale: 1.15, elevDeg: 38, thetaDeg: 10, fov: 36 },
    };
    const mergeStageParams = (raw) => {
        const src = raw && typeof raw === 'object' ? raw : {};
        const sub = (k) => ({ ...DEFAULT_STAGE_CAM[k], ...(src[k] && typeof src[k] === 'object' ? src[k] : {}) });
        const num = (k, d, min, max) => { const v = Number(src[k]); return Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : d; };
        return {
            enabled: src.enabled !== false,
            defaultMode: ['auto', 'closeup', 'pair', 'room', 'fp'].includes(String(src.defaultMode)) ? String(src.defaultMode) : DEFAULT_STAGE_CAM.defaultMode,
            smooth: Math.max(0.5, Math.min(30, Number(src.smooth) || DEFAULT_STAGE_CAM.smooth)),
            hideOtherRoomTags: src.hideOtherRoomTags !== false,
            boundsPad: num('boundsPad', DEFAULT_STAGE_CAM.boundsPad, 0.05, 1.2),
            minCamAboveFloor: num('minCamAboveFloor', DEFAULT_STAGE_CAM.minCamAboveFloor, 0.2, 2.5),
            wallClearance: num('wallClearance', DEFAULT_STAGE_CAM.wallClearance, 0.05, 1),
            avoidWalls: src.avoidWalls !== false,
            closeup: sub('closeup'), pair: sub('pair'), room: sub('room'),
        };
    };
    let stageParams = mergeStageParams(map3d.playback && map3d.playback.stageCamera);
    const stageCam = {
        on: false, mode: stageParams.defaultMode, curMode: 'closeup',
        focusName: '', curFocusName: '', curRoomId: '', curSpeaker: '',
        yawOffset: 0, pitchOffset: 0, distScale: 1, inited: false, fov: 38,
        pos: new THREE.Vector3(), look: new THREE.Vector3(),
    };
    function syncContainerStageClass() {
        if (container) {
            try { container.classList.toggle('is-stage-cam', !!stageCam.on); } catch (_) {}
        }
    }
    let viewW = 640, viewH = 420;
    let camSig = '';
    let dragState = null;

    function selfSlot() {
        for (const slot of actorSlots.values()) {
            if (slot.group.visible && slot.actor && slot.actor.self) return slot;
        }
        return null;
    }
    function partnerSlotFor(slot, preferName = '', wantSpeech = false) {
        if (!slot || !slot.actor) return null;
        const roomId = String(slot.actor.roomId || '');
        const others = [];
        for (const s of actorSlots.values()) {
            if (!s || s === slot || !s.group.visible || !s.actor) continue;
            if (String(s.actor.roomId || '') !== roomId) continue;
            others.push(s);
        }
        if (!others.length) return null;
        if (preferName) {
            const named = others.find(s => String(s.actor.name || '') === String(preferName));
            if (named) return named;
        }
        if (wantSpeech) {
            const talking = others.find(s => s.speech || String(s.actor.speech || '').trim());
            if (talking) return talking;
        }
        const p = slot.group.position;
        others.sort((a, b) => a.group.position.distanceToSquared(p) - b.group.position.distanceToSquared(p));
        return others[0];
    }
    function updateFpAutoLook(dt = 0) {
        if (!fp.on || !fp.autoLook) return;
        if (performance.now() < fp.manualUntil) return;
        const slot = selfSlot();
        if (!slot || !slot.actor) return;
        let target = fp.lookTarget ? findSlotByActorName(fp.lookTarget) : null;
        if (target && (!target.actor || target.actor.self || String(target.actor.roomId || '') !== String(slot.actor.roomId || ''))) {
            target = null;
            fp.lookTarget = '';
        }
        if (!target) target = partnerSlotFor(slot, '', true) || partnerSlotFor(slot, '', false);
        if (!target) return;
        const p = slot.group.position;
        const tp = target.group.position;
        const eyeY = p.y + 1.48;
        const headH = Math.max(0.55, Math.min(1.45, (target.headH || 1.86) * 0.82));
        const dx = tp.x - p.x, dz = tp.z - p.z, dy = (tp.y + headH) - eyeY;
        const hd = Math.hypot(dx, dz);
        if (hd < 0.05) return;
        const wantYaw = Math.atan2(dx, dz);
        const wantPitch = Math.max(-0.95, Math.min(0.95, Math.atan2(dy, hd)));
        if (!(dt > 0)) { fp.yaw = wantYaw; fp.pitch = wantPitch; return; }
        let dyaw = wantYaw - fp.yaw;
        while (dyaw > Math.PI) dyaw -= Math.PI * 2;
        while (dyaw < -Math.PI) dyaw += Math.PI * 2;
        const k = 1 - Math.exp(-6.5 * dt);
        fp.yaw += dyaw * k;
        fp.pitch += (wantPitch - fp.pitch) * k;
        if (fp.yaw > Math.PI) fp.yaw -= Math.PI * 2;
        else if (fp.yaw < -Math.PI) fp.yaw += Math.PI * 2;
    }
    function computeFollowPose() {
        const slot = selfSlot();
        if (!slot || !slot.actor) return null;
        const p = slot.group.position;
        const lookH = Math.min(1.35, Math.max(0.75, (slot.headH || 1.86) * 0.7));
        const look = new THREE.Vector3(p.x, p.y + lookH, p.z);
        const cp = Math.cos(follow.pitch);
        const pos = new THREE.Vector3(
            look.x + Math.sin(follow.yaw) * follow.dist * cp,
            look.y + Math.sin(follow.pitch) * follow.dist + 0.15,
            look.z + Math.cos(follow.yaw) * follow.dist * cp
        );
        const b = roomBounds3d(roomIdAtWorldPoint(look.x, look.z, slot.actor.roomId));
        if (b) {
            const pad = Math.min(0.18, b.w * 0.3, b.d * 0.3);
            pos.x = Math.max(b.x0 + pad, Math.min(b.x1 - pad, pos.x));
            pos.z = Math.max(b.z0 + pad, Math.min(b.z1 - pad, pos.z));
            pos.y = Math.max(b.floorY + 0.45, Math.min(b.floorY + wallHeight + 1.6, pos.y));
        } else {
            pos.y = Math.max(0.45, pos.y);
        }
        return { pos, look, fov: follow.fov };
    }
    function updateFollowCamera(dt = 0, snap = false) {
        if (!follow.on) return;
        const pose = computeFollowPose();
        if (!pose || !stagePoseFinite(pose.pos) || !stagePoseFinite(pose.look)) return;
        if (camera.near !== 0.08 || Math.abs(camera.fov - pose.fov) > 0.05) {
            camera.near = 0.08; camera.fov = pose.fov;
            camera.updateProjectionMatrix();
        }
        if (snap || !follow.inited || !(dt > 0) || !stagePoseFinite(follow.pos) || !stagePoseFinite(follow.look)) {
            follow.pos.copy(pose.pos);
            follow.look.copy(pose.look);
            follow.inited = true;
        } else {
            const k = 1 - Math.exp(-9 * dt);
            follow.pos.lerp(pose.pos, k);
            follow.look.lerp(pose.look, k);
        }
        camera.position.copy(follow.pos);
        camera.lookAt(follow.look);
    }
    function applyFirstPersonProjection() {
        const near = fp.on ? 0.05 : 0.1;
        const fov = fp.on ? fp.fov : (follow.on ? follow.fov : DEFAULT_FOV);
        if (camera.near !== near || Math.abs(camera.fov - fov) > 0.01) {
            camera.near = near; camera.fov = fov;
            camera.updateProjectionMatrix();
        }
    }
    function applyCamera() {
        if (fp.on) {
            const slot = selfSlot();
            if (slot) {
                const p = slot.group.position;
                if (!fp.inited) { fp.yaw = slot.group.rotation.y; fp.pitch = -0.04; fp.inited = true; }
                applyFirstPersonProjection();
                const eyeY = p.y + 1.48;
                camera.position.set(p.x, eyeY, p.z);
                const cp = Math.cos(fp.pitch);
                camera.lookAt(p.x + Math.sin(fp.yaw) * cp, eyeY + Math.sin(fp.pitch), p.z + Math.cos(fp.yaw) * cp);
                return;
            }
        }
        if (follow.on) {
            applyFirstPersonProjection();
            updateFollowCamera(0, true);
            return;
        }
        applyFirstPersonProjection();
        const ce = Math.cos(cam.elev);
        camera.position.set(
            cam.target.x + cam.radius * ce * Math.sin(cam.theta),
            cam.target.y + cam.radius * Math.sin(cam.elev),
            cam.target.z + cam.radius * ce * Math.cos(cam.theta)
        );
        camera.lookAt(cam.target);
    }
    function fitCamera() {
        if (!worldInfo || !Number.isFinite(worldInfo.minPx)) { applyCamera(); return; }
        const aspect = Math.max(0.5, viewW / Math.max(1, viewH));
        const vf = THREE.MathUtils.degToRad(camera.fov);
        const hf = 2 * Math.atan(Math.tan(vf / 2) * aspect);
        const spanW = Math.max(1, (worldInfo.maxPx - worldInfo.minPx) * S);
        const spanD = Math.max(1, (worldInfo.maxPy - worldInfo.minPy) * S);
        const totalH = ((Math.max(1, worldInfo.maxFloor || 1) - 1) * FLOOR_H) + wallHeight;
        const halfH = (spanD * Math.sin(cam.elev) + totalH * Math.cos(cam.elev) + 0.9) / 2 + 0.55;
        const halfW = spanW / 2 + 0.75;
        const need = Math.max(halfH / Math.tan(vf / 2), halfW / Math.tan(hf / 2));
        cam.radius = Math.max(6.5, Math.min(72, need * 1.02 + 1.0));
        cam.target.set(0, totalH * 0.42, 0);
        camSig = `${viewW}x${viewH}|${spanW.toFixed(1)}x${spanD.toFixed(1)}|${totalH.toFixed(2)}`;
        applyCamera();
    }
    const canvas = renderer.domElement;
    canvas.style.touchAction = 'none';
    canvas.addEventListener('pointerdown', e => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        dragState = { id: e.pointerId, x: e.clientX, y: e.clientY, theta: cam.theta, elev: cam.elev, fpYaw: fp.yaw, fpPitch: fp.pitch, stageYaw: stageCam.yawOffset, stagePitch: stageCam.pitchOffset, followYaw: follow.yaw, followPitch: follow.pitch };
        try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    });
    canvas.addEventListener('pointermove', e => {
        if (!dragState || dragState.id !== e.pointerId) return;
        // 松开鼠标却丢了 pointerup（比如在窗口外松开）时自动结束拖拽，避免之后鼠标一划过镜头就自己转/滑
        if (e.pointerType === 'mouse' && e.buttons === 0) { dragState = null; return; }
        const dx = e.clientX - dragState.x;
        const dy = e.clientY - dragState.y;
        if (fp.on) {
            fp.yaw = dragState.fpYaw - dx * 0.006;
            fp.pitch = Math.max(-1.15, Math.min(1.15, dragState.fpPitch - dy * 0.004));
            // 手动转视角后暂停自动看向对话对象几秒；对方有新台词时会立刻重新对准
            fp.manualUntil = performance.now() + 2600;
        } else if (follow.on) {
            follow.yaw = (dragState.followYaw || 0) - dx * 0.0065;
            follow.pitch = Math.max(-0.12, Math.min(1.15, (dragState.followPitch || 0) + dy * 0.0042));
            updateFollowCamera(0, true);
            return;
        } else if (stageCam.on) {
            stageCam.yawOffset = (dragState.stageYaw || 0) - dx * 0.0065;
            stageCam.pitchOffset = Math.max(-0.8, Math.min(1.2, (dragState.stagePitch || 0) - dy * 0.0035));
            applyStageCamera(0, true);
            return;
        } else {
            cam.theta = dragState.theta - dx * 0.008;
            cam.elev = Math.max(0.34, Math.min(1.25, dragState.elev + dy * 0.006));
        }
        applyCamera();
    });
    const endDrag = e => { if (dragState && dragState.id === e.pointerId) dragState = null; };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    const clearDrag = () => { dragState = null; };
    window.addEventListener('blur', clearDrag);
    canvas.addEventListener('wheel', e => {
        e.preventDefault();
        if (fp.on) {
            fp.fov = Math.max(42, Math.min(78, fp.fov * (e.deltaY > 0 ? 1.05 : 0.95)));
            applyCamera();
            return;
        }
        if (follow.on) {
            follow.dist = Math.max(1.4, Math.min(8.5, follow.dist * (e.deltaY > 0 ? 1.08 : 0.92)));
            updateFollowCamera(0, true);
            return;
        }
        if (stageCam.on) {
            stageCam.distScale = Math.max(0.5, Math.min(2.4, stageCam.distScale * (e.deltaY > 0 ? 1.08 : 0.92)));
            applyStageCamera(0, true);
            return;
        }
        cam.radius = Math.max(5, Math.min(60, cam.radius * (1 + (e.deltaY > 0 ? 0.09 : -0.09))));
        applyCamera();
    }, { passive: false });
    canvas.addEventListener('dblclick', () => {
        if (fp.on) { fp.inited = false; fp.pitch = -0.04; fp.manualUntil = 0; applyCamera(); return; }
        if (follow.on) {
            const slot = selfSlot();
            if (slot) follow.yaw = slot.group.rotation.y + Math.PI;
            follow.pitch = 0.32; follow.dist = 3.6;
            updateFollowCamera(0, true);
            return;
        }
        if (stageCam.on) { stageCam.yawOffset = 0; stageCam.pitchOffset = 0; stageCam.distScale = 1; applyStageCamera(0, true); return; }
        cam.theta = DEFAULT_THETA; cam.elev = DEFAULT_ELEV; fitCamera();
    });

    /* ───────────────────────── 角色：简易积木小人 + VRM 小人 ───────────────────────── */
    const actorSlots = new Map();
    const roomLabelPairs = [];
    let currentRoomId = '';
    let lastActors = [];
    let lastAvatarMode = map3d.avatarMode === 'simple' ? 'simple' : 'vrm';
    let lastCurrentView = null;
    // 当前场景播放（本轮回复重演）：只驱动表演层，不改存档数据
    let playbackRun = null, playbackQueuedView = null, playbackToken = 0;

    function makeActorTag(name, color) {
        const root = document.createElement('div');
        root.className = 'mari-hm3d-tag';
        const nm = document.createElement('b');
        nm.textContent = name;
        nm.style.borderColor = color || '#ffd0e2';
        const bubble = document.createElement('span');
        bubble.className = 'mari-hm3d-bubble';
        bubble.style.display = 'none';
        root.append(bubble, nm);
        return { root, nm, bubble };
    }
    function makeRoomTag(name) {
        const el = document.createElement('div');
        el.className = 'mari-hm3d-roomtag';
        el.textContent = name;
        return el;
    }
    function refreshRoomTags() {
        if (!overlay) return;
        for (const { el } of roomLabelPairs) if (el.parentNode !== overlay) overlay.appendChild(el);
    }
    function createSlot(a) {
        const g = new THREE.Group();
        actorLayer.add(g);
        const body = new THREE.Group();
        body.scale.setScalar(0.9);
        g.add(body);
        // 简易积木小人：不加载 VRM 时也能立刻看到谁在哪个房间
        for (const sx of [-0.13, 0.13]) {
            cyl(body, 0.085, 0.1, 0.62, '#3d4250', sx, 0.02, 0, 10, { rough: 0.85 });
            box(body, 0.22, 0.09, 0.32, '#2c3039', sx, 0.02, -0.04);
        }
        const torso = cyl(body, 0.27, 0.24, 0.62, a.color, 0, 0.62, 0, 18, { rough: 0.88 });
        torso.scale.set(1, 1, 0.78);
        for (const sx of [-0.33, 0.33]) {
            const arm = cyl(body, 0.075, 0.07, 0.56, a.color, sx, 0.68, 0, 10, { rough: 0.88 });
            arm.rotation.z = sx < 0 ? 0.15 : -0.15;
        }
        const head = ball(body, 0.24, COLORS.skin, 0, 1.52, 0, { rough: 0.72 });
        head.scale.set(0.95, 1.02, 0.95);
        const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.255, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), mat(a.hair || COLORS.hair, 0.88));
        hairCap.position.set(0, 1.55, 0.01);
        hairCap.rotation.x = -0.12;
        hairCap.castShadow = true;
        body.add(hairCap);
        const ring = new THREE.Mesh(
            new THREE.RingGeometry(0.34, 0.43, 32),
            new THREE.MeshBasicMaterial({ color: a.color, transparent: true, opacity: 0.65, side: THREE.DoubleSide, depthWrite: false })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.025;
        g.add(ring);
        const dom = makeActorTag(a.name, a.color);
        if (overlay) overlay.appendChild(dom.root);
        return {
            name: a.name, group: g, body, ring, dom, color: a.color, hair: a.hair,
            model: '', wantedModel: '', vrm: null, mixer: null, idleAction: null,
            engine: null, loaded: false, loading: false, loadingModel: '', offline: false, error: '',
            pairRole: '', pairRoleFm: '', pairPose: '', pairActionKeyWanted: '', pairAction: null,
            soloState: '', soloAction: '', soloTimer: 0,
            normalPose: null, targetX: NaN, targetZ: NaN, move: null, spotInited: false,
            speech: '', headH: 1.86, phase: Math.random() * Math.PI * 2,
            actor: null,
        };
    }
    function removeSlot(slot) {
        if (!slot) return;
        if (slot.soloTimer) { try { clearTimeout(slot.soloTimer); } catch (_) {} slot.soloTimer = 0; }
        if (slot.engine) { try { slot.engine.dispose(); } catch (_) {} slot.engine = null; }
        if (slot.mixer) { try { slot.mixer.stopAllAction(); } catch (_) {} }
        if (slot.vrm && slot.vrm.scene && slot.vrm.scene.parent) slot.vrm.scene.parent.remove(slot.vrm.scene);
        if (slot.vrm && VRMUtils && typeof VRMUtils.deepDispose === 'function') { try { VRMUtils.deepDispose(slot.vrm.scene); } catch (_) {} }
        actorLayer.remove(slot.group);
        if (slot.dom && slot.dom.root.parentNode) slot.dom.root.parentNode.removeChild(slot.dom.root);
    }
    function hashName(s) {
        let h = 0;
        for (let i = 0; i < String(s).length; i++) h = (h * 31 + String(s).charCodeAt(i)) | 0;
        return Math.abs(h);
    }
    function pointCollides(obs, x, y, padX, padY) {
        return (obs || []).some(o => x > o.x0 - padX && x < o.x1 + padX && y > o.y0 - padY && y < o.y1 + padY);
    }
    // 2D 舞台坐标里有不少点本来落在床/沙发/桌面“图形”上；
    // 3D 里角色脚底永远在地面，直接站上去就会陷进家具。这里按真实家具包围盒把点位推到最近的空地。
    function nearestFreeSpot(obs, rx, ry, padX, padY, room, avoid) {
        const minX = 0.04, maxX = 0.96, minY = 0.055, maxY = 0.945;
        const clx = Math.max(minX, Math.min(maxX, rx));
        const cly = Math.max(minY, Math.min(maxY, ry));
        const wM = Math.max(0.5, room.w * S), dM = Math.max(0.5, room.h * S);
        const hitsActor = (x, y) => (avoid || []).some(p => Math.hypot((x - p.rx) * wM, (y - p.ry) * dM) < 0.5);
        const blocked = (x, y) => pointCollides(obs, x, y, padX, padY) || hitsActor(x, y);
        if (!blocked(clx, cly)) return { rx: clx, ry: cly };
        let best = null;
        const consider = (x, y, bias = 1) => {
            if (x < minX || x > maxX || y < minY || y > maxY) return;
            if (blocked(x, y)) return;
            const dx = (x - rx) * wM, dy = (y - ry) * dM;
            const d = (dx * dx + dy * dy) * bias;
            if (!best || d < best.d) best = { x, y, d };
        };
        for (const o of obs) {
            // 沿着家具短边挪出去：床的两侧、沙发/桌子的正面，而不是挤在床头床尾
            const longX = (o.x1 - o.x0) * wM > (o.y1 - o.y0) * dM;
            const bx = longX ? 1 : 0.65, by = longX ? 0.65 : 1;
            consider(o.x0 - padX, cly, bx); consider(o.x1 + padX, cly, bx);
            consider(clx, o.y0 - padY, by); consider(clx, o.y1 + padY, by);
        }
        const angles = 28;
        for (let step = 0.06; step <= 2.6 && !best; step += 0.06) {
            for (let i = 0; i < angles; i++) {
                const a = i / angles * Math.PI * 2;
                consider(rx + Math.cos(a) * step / wM, ry + Math.sin(a) * step / dM);
            }
        }
        return best ? { rx: best.x, ry: best.y } : { rx: clx, ry: cly };
    }
    function surfaceHeightAt(worldX, worldZ, floorY = 0) {
        if (!surfaceRaycaster) surfaceRaycaster = new THREE.Raycaster();
        envGroup.updateMatrixWorld(true);
        const top = floorY + 3.2;
        surfaceRaycaster.set(new THREE.Vector3(worldX, top, worldZ), new THREE.Vector3(0, -1, 0));
        surfaceRaycaster.far = 3.2;
        const hits = surfaceRaycaster.intersectObjects(envGroup.children, true);
        for (const h of hits) {
            if (h.point && h.point.y > floorY + 0.2) return h.point.y + 0.02;
        }
        return floorY;
    }
    function actorWorldPose(a, avoid) {
        const room = worldInfo.rawById && worldInfo.rawById.get(a.roomId);
        if (!room) return null;
        const wM = Math.max(0.5, room.w * S), dM = Math.max(0.5, room.h * S);
        const obs = (worldInfo.obstacles && worldInfo.obstacles.get(a.roomId)) || [];
        const padX = 0.3 / wM, padY = 0.3 / dM;
        const pose = String(a.pairPose || (a.stageCue && a.stageCue.pose) || '');
        const anchorType = String(a.stageType || '');
        const onFurniture = ['bed', 'sofa', 'chair'].includes(anchorType)
            && (pose === 'lie_close' || pose === 'sit_close' || pose === 'spoon' || a.soloState === 'sit');
        let rx = Number(a.rx), ry = Number(a.ry);
        if (!Number.isFinite(rx)) rx = 0.5;
        if (!Number.isFinite(ry)) ry = 0.7;
        let free = null;
        if (onFurniture) {
            // 躺床/坐沙发这类姿势本来就该在床面/沙发坐垫上：保留指定锚点，用家具表面高度托起来
            free = { rx, ry };
        } else if (a.pairRole && Array.isArray(lastActors)) {
            const peers = lastActors.filter(x => x && x.roomId === a.roomId && x.pairRole);
            if (peers.length >= 2) {
                const brx = peers.reduce((s, x) => s + (Number(x.rx) || 0), 0) / peers.length;
                const bry = peers.reduce((s, x) => s + (Number(x.ry) || 0), 0) / peers.length;
                const spread = 0.028;
                const base = nearestFreeSpot(obs, brx, bry, padX + spread, padY, room, []);
                rx = base.rx + (a.pairRole === 'front' ? spread : -spread);
                ry = base.ry;
                free = { rx, ry };
            }
        }
        if (!free) free = nearestFreeSpot(obs, rx, ry, padX, padY, room, avoid);
        rx = Math.max(0.03, Math.min(0.97, free.rx));
        ry = Math.max(0.045, Math.min(0.955, free.ry));
        const floorY = (Math.max(1, Math.round(Number(room.floor) || 1)) - 1) * FLOOR_H;
        let worldX = worldInfo.wx(room.x + rx * room.w);
        let worldZ = worldInfo.wz(room.y + ry * room.h);
        let y = floorY;
        let furniture = false;
        if (onFurniture) {
            const sy = surfaceHeightAt(worldX, worldZ, floorY);
            if (Number.isFinite(sy) && sy > floorY + 0.2) {
                y = sy;
                furniture = true;
            } else {
                // 指定锚点其实没落到家具表面（比如锚点错位/配置偏差）：回退到地板空位站好，绝不能悬空或陷地
                const fallback = nearestFreeSpot(obs, rx, ry, padX, padY, room, avoid);
                rx = Math.max(0.03, Math.min(0.97, fallback.rx));
                ry = Math.max(0.045, Math.min(0.955, fallback.ry));
                worldX = worldInfo.wx(room.x + rx * room.w);
                worldZ = worldInfo.wz(room.y + ry * room.h);
                y = floorY;
            }
        }
        if (!Number.isFinite(y) || y < floorY) y = floorY;
        return {
            x: worldX,
            z: worldZ,
            y,
            rx, ryN: ry,
            ry: (a.faceUp ? Math.PI : 0) + ((hashName(a.name) % 7) - 3) * 0.055,
            headH: a.pairRole === 'back' ? 2.18 : 1.86,
            floorY,
            onFurniture: furniture,
        };
    }
    function applySlotPose(slot, snap = false) {
        if (!slot || !slot.normalPose) return;
        const p = slot.normalPose;
        const inPair = pairActive && (slot === pairActive.fSlot || slot === pairActive.mSlot) ? pairActive : null;
        if (inPair && inPair.anchor) {
            slot.move = null;
            slot.spotInited = true;
            slot.targetX = inPair.anchor.x;
            slot.targetZ = inPair.anchor.z;
            slot.group.position.set(inPair.anchor.x, Math.max(0, Number.isFinite(inPair.anchor.y) ? inPair.anchor.y : 0), inPair.anchor.z);
            slot.group.rotation.y = Number.isFinite(inPair.anchor.ry) ? inPair.anchor.ry : 0;
            slot.headH = inPair.headH || 1.86;
        } else {
            slot.headH = p.headH;
            slot.group.rotation.y = p.ry;
            const floorY = Number.isFinite(p.floorY) ? p.floorY : 0;
            const py = Math.max(floorY, Number.isFinite(p.y) ? p.y : floorY);
            if (snap || !slot.spotInited || !Number.isFinite(slot.targetX)) {
                slot.group.position.set(p.x, py, p.z);
                slot.targetX = p.x; slot.targetZ = p.z; slot.spotInited = true; slot.move = null;
            } else if (Math.abs(slot.targetX - p.x) > 0.015 || Math.abs(slot.targetZ - p.z) > 0.015 || Math.abs(slot.group.position.y - py) > 0.02) {
                const cur = slot.group.position;
                const moveMs = playbackRun ? (Number(playbackRun.moveMs) || 1500) : 720;
                slot.move = { sx: cur.x, sz: cur.z, sy: cur.y, tx: p.x, tz: p.z, ty: py, t0: performance.now(), dur: moveMs };
                slot.targetX = p.x; slot.targetZ = p.z;
            }
        }
    }
    // 同房两人聊天时面对面站/坐；多人时先让说话者和离得最近的人互相对视，其余按距离两两配对
    function syncFacing() {
        const byRoom = new Map();
        for (const slot of actorSlots.values()) {
            if (!slot || !slot.group.visible || !slot.actor) continue;
            if (pairActive && (slot === pairActive.fSlot || slot === pairActive.mSlot)) { slot.faceYaw = null; continue; }
            if (slot.actor.pairPose === 'lie_close' || slot.actor.pairPose === 'spoon') { slot.faceYaw = null; continue; }
            const rid = String(slot.actor.roomId || '');
            if (!rid) continue;
            if (!byRoom.has(rid)) byRoom.set(rid, []);
            byRoom.get(rid).push(slot);
        }
        for (const list of byRoom.values()) {
            if (list.length < 2) {
                for (const s of list) s.faceYaw = null;
                continue;
            }
            const pairs = [];
            const used = new Set();
            if (list.length === 2) {
                pairs.push([list[0], list[1]]);
            } else {
                for (const s of list) {
                    if (!s.speech || used.has(s)) continue;
                    let best = null, bd = Infinity;
                    for (const o of list) {
                        if (o === s || used.has(o)) continue;
                        const d = s.group.position.distanceToSquared(o.group.position);
                        if (d < bd) { bd = d; best = o; }
                    }
                    if (best) { pairs.push([s, best]); used.add(s); used.add(best); }
                }
                const rest = list.filter(s => !used.has(s));
                while (rest.length >= 2) {
                    const a = rest.shift();
                    let bi = 0, bd = Infinity;
                    for (let i = 0; i < rest.length; i++) {
                        const d = a.group.position.distanceToSquared(rest[i].group.position);
                        if (d < bd) { bd = d; bi = i; }
                    }
                    const b = rest.splice(bi, 1)[0];
                    pairs.push([a, b]);
                }
                for (const s of rest) s.faceYaw = null;
            }
            for (const [a, b] of pairs) {
                const dx = b.group.position.x - a.group.position.x;
                const dz = b.group.position.z - a.group.position.z;
                if (Math.hypot(dx, dz) < 0.04) { a.faceYaw = null; b.faceYaw = null; continue; }
                a.faceYaw = Math.atan2(dx, dz);
                b.faceYaw = Math.atan2(-dx, -dz);
                a.group.rotation.y = a.faceYaw;
                b.group.rotation.y = b.faceYaw;
            }
        }
    }
    function syncActors(actorsData, avatarMode, opts = {}) {
        lastActors = Array.isArray(actorsData) ? actorsData : [];
        lastAvatarMode = avatarMode === 'simple' ? 'simple' : 'vrm';
        const byName = new Map(lastActors.map(a => [a.name, a]));
        for (const [name, slot] of actorSlots) {
            if (!byName.has(name)) {
                slot.group.visible = false;
                slot.dom.root.style.display = 'none';
            }
        }
        const placedSpots = [];
        for (const a of lastActors) {
            const room = worldInfo.rawById && worldInfo.rawById.get(a.roomId);
            if (!room) continue;
            let slot = actorSlots.get(a.name);
            if (!slot) {
                slot = createSlot(a);
                actorSlots.set(a.name, slot);
            }
            slot.actor = a;
            slot.pairRole = a.pairRole || '';
            slot.pairRoleFm = a.pairFm || '';
            slot.pairPose = a.pairPose || '';
            slot.pairActionKeyWanted = a.pairAction || '';
            const pose = actorWorldPose(a, a.pairRole ? [] : placedSpots);
            if (pose) {
                placedSpots.push({ rx: pose.rx, ry: pose.ryN });
                slot.normalPose = pose;
                applySlotPose(slot, !!opts.snap);
            }
            slot.group.visible = true;
            slot.dom.root.style.display = '';
            slot.dom.nm.textContent = a.name;
            slot.dom.nm.style.borderColor = a.color || '#ffd0e2';
            slot.ring.material.color.set(a.color || '#c97890');
            const speech = String(a.speech || '').trim();
            slot.speech = speech;
            if (speech && speech !== (slot._lastSpeech || '') && !a.self) {
                // 对方开口/换新台词：第一人称镜头自动转过去看她
                fp.lookTarget = a.name;
                fp.autoLook = true;
                fp.manualUntil = 0;
            }
            slot._lastSpeech = speech;
            if (speech) {
                slot.dom.bubble.textContent = speech;
                slot.dom.bubble.style.display = '';
            } else {
                slot.dom.bubble.style.display = 'none';
            }
            if (lastAvatarMode === 'vrm') {
                // 模型映射改了 → 卸掉旧 VRM 重新加载
                if (slot.vrm && slot.wantedModel && slot.wantedModel !== a.model) {
                    if (pairActive && (pairActive.fSlot === slot || pairActive.mSlot === slot)) stopPair();
                    if (slot.soloTimer) { try { clearTimeout(slot.soloTimer); } catch (_) {} slot.soloTimer = 0; }
                    if (slot.engine) { try { slot.engine.dispose(); } catch (_) {} slot.engine = null; }
                    slot.group.remove(slot.vrm.scene);
                    if (VRMUtils && typeof VRMUtils.deepDispose === 'function') { try { VRMUtils.deepDispose(slot.vrm.scene); } catch (_) {} }
                    slot.vrm = null; slot.mixer = null; slot.idleAction = null;
                    slot.loaded = false; slot.model = ''; slot.offline = false;
                    slot._soloState = ''; slot._soloAction = '';
                }
                slot.wantedModel = a.model;
                if (slot.vrm) slot.vrm.scene.visible = true;
                slot.body.visible = !slot.loaded;
                if (slot.wantedModel && !slot.loaded && !slot.loading && !slot.offline) enqueueVrm(slot);
            } else {
                slot.body.visible = true;
                if (slot.vrm) slot.vrm.scene.visible = false;
                slot.wantedModel = '';
            }
        }
        refreshRoomTags();
        syncFacing();
        if (lastAvatarMode === 'simple') {
            setStatus(`简易小人 · ${lastActors.length} 人（编辑地图控件可切 VRM）`);
        } else {
            refreshVrmStatus();
            pumpVrmQueue();
            syncPairAuto();
        }
    }

    /* ───────────────────────── VRM 资源加载（言渊台 3D 资源服务 yanyuantai-3d-res） ───────────────────────── */
    let vrmLoader = null, vrmaLoader = null, idleVrma = null;
    const vrmaFileCache = new Map();
    let pairActive = null, pairToken = 0, pairPending = null;
    let serviceChecked = false, serviceOk = false, vrmQueue = [], vrmBusy = false, statusText = '', statusTone = '';
    function setStatus(text, tone = 'normal') {
        statusText = text;
        statusTone = tone;
        try { onStatus(text, tone); } catch (_) {}
    }
    function ensureLoaders() {
        if (!vrmLoader) {
            vrmLoader = new GLTFLoader();
            vrmLoader.register(parser => new VRMLoaderPlugin(parser));
        }
        if (!vrmaLoader) {
            vrmaLoader = new GLTFLoader();
            vrmaLoader.register(parser => new VRMAnimationLoaderPlugin(parser));
        }
    }
    function scanVrmOutfits(root) {
        const map = new Map();
        root.traverse(o => {
            const nm = o.name || '';
            if (/_Tongue(_\d+)?$/i.test(nm)) { o.visible = false; return; }
            const m = nm.match(/(?:^|[_\s])Outfit(\d*)(_\d+)?$/i);
            if (m) {
                const idx = m[1] ? parseInt(m[1], 10) : 0;
                if (!map.has(idx)) map.set(idx, []);
                map.get(idx).push(o);
            }
        });
        if (map.size <= 1) return;
        const keys = Array.from(map.keys()).sort((a, b) => a - b);
        keys.forEach((k, i) => { if (i > 0) map.get(k).forEach(n => { n.visible = false; }); });
    }
    function prepareVrmMaterials(root) {
        const helperMat = /silhouette|shadowcast/i;
        const genitalMat = /mnpb/i;
        root.traverse(o => {
            if (!o.isMesh || !o.material) return;
            const mats = Array.isArray(o.material) ? o.material : [o.material];
            if (mats.some(m => m && helperMat.test(m.name || ''))) { o.visible = false; return; }
            for (const m of mats) {
                if (!m) continue;
                if (genitalMat.test(m.name || '')) {
                    m.map = null;
                    if (m.color) m.color.setHex(0xf1c6b1);
                }
                if (m.map && m.map.colorSpace !== THREE.SRGBColorSpace) {
                    m.map.colorSpace = THREE.SRGBColorSpace;
                    m.map.needsUpdate = true;
                }
                m.needsUpdate = true;
            }
            o.castShadow = true;
        });
    }
    function alignVrmToGround(vrmScene) {
        vrmScene.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(vrmScene);
        const size = new THREE.Vector3();
        box.getSize(size);
        if (size.y && (size.y < 1.15 || size.y > 2.25)) {
            vrmScene.scale.multiplyScalar(1.58 / size.y);
            vrmScene.updateMatrixWorld(true);
        }
        const box2 = new THREE.Box3().setFromObject(vrmScene);
        if (box2.min.y < -0.03 || box2.min.y > 0.03) vrmScene.position.y -= box2.min.y;
        return size.y || 1.6;
    }
    function stripToBoneTracks(vrm, clip) {
        if (!clip) return null;
        const hm = vrm && vrm.humanoid;
        if (!hm) return clip;
        const allowed = new Set();
        let names = [];
        try { names = Object.keys(hm.rawHumanBones || {}); } catch (_) {}
        if (!names.length) names = ['hips', 'spine', 'chest', 'upperChest', 'neck', 'head', 'leftUpperArm', 'leftLowerArm', 'leftHand', 'rightUpperArm', 'rightLowerArm', 'rightHand', 'leftUpperLeg', 'leftLowerLeg', 'leftFoot', 'rightUpperLeg', 'rightLowerLeg', 'rightFoot'];
        for (const n of names) {
            let node = null;
            try { node = hm.getNormalizedBoneNode(n); } catch (_) {}
            if (node) { allowed.add(node.name + '.quaternion'); allowed.add(node.name + '.position'); }
        }
        clip.tracks = clip.tracks.filter(t => allowed.has(t.name));
        return clip;
    }
    function ensureBaseHeadTrack(vrm, clip) {
        if (!clip || !vrm || !vrm.humanoid) return clip;
        let headNode = null;
        try { headNode = vrm.humanoid.getNormalizedBoneNode('head'); } catch (_) {}
        const trackName = headNode ? headNode.name + '.quaternion' : '';
        if (!trackName || clip.tracks.some(t => t.name === trackName)) return clip;
        const dur = Math.max(1, clip.duration || 4);
        const n = Math.max(12, Math.round(dur * 12));
        const D = Math.PI / 180;
        const times = [], vals = [];
        for (let i = 0; i <= n; i++) {
            const t = dur * i / n;
            const ph = (t / dur) * Math.PI * 2;
            const e = new THREE.Euler(Math.sin(ph + 1.4) * 1.2 * D, Math.sin(ph * 0.5) * 1.0 * D, Math.sin(ph * 0.5 + 0.4) * 0.8 * D, 'XYZ');
            const q = new THREE.Quaternion().setFromEuler(e);
            times.push(t); vals.push(q.x, q.y, q.z, q.w);
        }
        clip.tracks.push(new THREE.QuaternionKeyframeTrack(trackName, times, vals));
        try { clip.resetDuration(); } catch (_) {}
        return clip;
    }
    async function loadIdleVrma() {
        if (idleVrma !== null) return idleVrma;
        const gltf = await vrmaLoader.loadAsync(resourceBase + '/models/vrm/' + encodeURIComponent(idleAction));
        const anims = gltf.userData && gltf.userData.vrmAnimations;
        idleVrma = anims && anims[0] ? anims[0] : null;
        return idleVrma;
    }
    async function loadActorVrm(slot, modelFile) {
        ensureLoaders();
        const url = resourceBase + '/models/vrm/' + encodeURIComponent(modelFile);
        const gltf = await vrmLoader.loadAsync(url);
        const vrm = gltf && gltf.userData && gltf.userData.vrm;
        if (!vrm) throw new Error('不是有效的 VRM 文件');
        try { VRMUtils.removeUnnecessaryVertices(gltf.scene); } catch (_) {}
        try { VRMUtils.combineSkeletons(gltf.scene); } catch (_) {}
        try {
            const isV0 = vrm.meta && String(vrm.meta.metaVersion) === '0';
            vrm.scene.rotation.y = isV0 ? Math.PI : 0; // 统一成模型正面 = 本地 +Z
        } catch (_) { vrm.scene.rotation.y = Math.PI; }
        scanVrmOutfits(vrm.scene);
        prepareVrmMaterials(vrm.scene);
        alignVrmToGround(vrm.scene);
        if (vrm.lookAt) { try { vrm.lookAt.target = camera; } catch (_) {} }
        slot.vrm = vrm;
        slot.model = modelFile;
        slot.mixer = new THREE.AnimationMixer(vrm.scene);
        // 演员台表演引擎：底姿势状态机 + 骨骼遮罩叠加动作（与 Live2D 演员台同一套引擎）
        let engineReady = false;
        try {
            const eng = new ActorEngine(vrm);
            const stateDefs = {};
            for (const [id, def] of Object.entries(SOLO_STATE_CATALOG)) {
                stateDefs[id] = { ...def, clip: soloStateUrl(def, resourceBase, idleAction) || undefined };
            }
            eng.defineStates(stateDefs);
            const actionDefs = {};
            for (const [id, def] of Object.entries(SOLO_ACTION_CATALOG)) {
                actionDefs[id] = { ...def, clip: soloActionUrl(def, resourceBase) || undefined };
            }
            eng.defineActions(actionDefs);
            slot.engine = eng;
            engineReady = true;
            await eng.setBaseState('idle', { transitionMs: 0 });
            eng.update(0.016);
        } catch (e) { console.warn('[map3d] 演员台引擎初始化失败，回退静态站姿', e); slot.engine = null; }
        if (!engineReady) {
            try {
                const anim = await loadIdleVrma();
                if (anim) {
                    let clip = createVRMAnimationClip(anim, vrm);
                    clip = stripToBoneTracks(vrm, clip);
                    clip = ensureBaseHeadTrack(vrm, clip);
                    if (clip && clip.tracks.length) {
                        const act = slot.mixer.clipAction(clip);
                        act.setLoop(THREE.LoopRepeat, Infinity);
                        act.play();
                        slot.idleAction = act;
                    }
                }
            } catch (e) { console.warn('[map3d] 待机 VRMA 加载失败，使用静态站姿', e); }
        }
        slot.group.add(vrm.scene);
        slot.vrm.scene.visible = true;
        slot.body.visible = false;
        try {
            // 引擎待机姿势生效后再按脚底校准一次，防止不同模型骨架根偏移导致某个人陷进地板
            slot.group.updateMatrixWorld(true);
            const pre = new THREE.Box3().setFromObject(vrm.scene);
            const footDelta = pre.min.y - slot.group.position.y;
            if (Number.isFinite(footDelta) && Math.abs(footDelta) > 0.02 && Math.abs(footDelta) < 0.6) {
                vrm.scene.position.y -= footDelta;
                slot.group.updateMatrixWorld(true);
            }
        } catch (_) {}
        try {
            const bb = new THREE.Box3().setFromObject(vrm.scene);
            const sz = bb.getSize(new THREE.Vector3());
            if (Number.isFinite(sz.y) && sz.y > 0.6 && sz.y < 2.8) slot.modelH = sz.y;
        } catch (_) {}
        slot.loaded = true;
        slot.loading = false;
        slot.offline = false;
        slot.error = '';
        syncPairAuto();
        return slot;
    }
    function vrmaFileUrl(file) {
        const clean = String(file || '').replace(/^\/+/, '');
        return resourceBase + '/' + clean.split('/').map(encodeURIComponent).join('/');
    }
    async function loadVrmaFile(file) {
        const clean = String(file || '').replace(/^\/+/, '');
        if (!clean) return null;
        if (vrmaFileCache.has(clean)) return vrmaFileCache.get(clean);
        ensureLoaders();
        const gltf = await vrmaLoader.loadAsync(vrmaFileUrl(clean));
        const anims = gltf && gltf.userData && gltf.userData.vrmAnimations;
        const anim = anims && anims[0] ? anims[0] : null;
        vrmaFileCache.set(clean, anim);
        return anim;
    }
    async function loadPairClip(slot, actionKey, fm) {
        const def = PAIR_CATALOG[actionKey];
        if (!def || !slot || !slot.vrm) return null;
        const file = fm === 'm' ? def.file_m : def.file_f;
        const anim = await loadVrmaFile(file);
        if (!anim) return null;
        let clip = createVRMAnimationClip(anim, slot.vrm);
        clip = stripToBoneTracks(slot.vrm, clip);
        if (!clip || !clip.tracks.length) return null;
        return clip;
    }
    function pairHeadHeight(actionKey, label) {
        const s = `${actionKey || ''} ${label || ''}`;
        if (/lying|侧卧|躺|俯卧|趴|睡/.test(s)) return 0.85;
        if (/sitting|kneel|跪|坐|蹲|cowgirl|骑乘/.test(s)) return 1.35;
        return 1.9;
    }
    function stopSlotPair(slot) {
        if (!slot || !slot.pairAction) return;
        const act = slot.pairAction;
        slot.pairAction = null;
        slot.pairActionKey = '';
        try { act.fadeOut(0.18); } catch (_) {}
        setTimeout(() => { try { act.stop(); } catch (_) {} }, 260);
        if (slot.idleAction) {
            try { slot.idleAction.reset().setEffectiveWeight(1).fadeIn(0.18).play(); } catch (_) {}
        }
        slot.soloState = ''; // 双人动作结束回到单人情景时，让底姿势重新落一次
    }
    function stopPair() {
        pairToken++;
        pairPending = null;
        if (!pairActive) return;
        const pa = pairActive;
        pairActive = null;
        for (const slot of [pa.fSlot, pa.mSlot]) {
            if (!slot) continue;
            stopSlotPair(slot);
            applySlotPose(slot);
        }
        syncFacing();
        refreshVrmStatus();
    }
    function desiredPair() {
        const groups = new Map();
        for (const a of lastActors) {
            if (!a || !a.pairAction || !a.pairRole || !a.pairFm) continue;
            if (!PAIR_CATALOG[a.pairAction]) continue;
            const gk = a.roomId + '|' + a.pairAction;
            if (!groups.has(gk)) groups.set(gk, { action: a.pairAction });
            const g = groups.get(gk);
            g[a.pairFm === 'm' ? 'm' : 'f'] = a.name;
        }
        for (const [gk, g] of groups) {
            if (g.f && g.m && g.f !== g.m) {
                return { key: gk + '|' + g.f + '|' + g.m, action: g.action, fName: g.f, mName: g.m };
            }
        }
        return null;
    }
    function applyPairAnchors() {
        if (!pairActive) return;
        const fp = pairActive.fSlot && pairActive.fSlot.normalPose;
        const mp = pairActive.mSlot && pairActive.mSlot.normalPose;
        if (!fp || !mp) return;
        // 成对 VRMA 是同一坐标系里的男女片段：两人根节点必须放在同一点、同朝向
        pairActive.anchor = { x: (fp.x + mp.x) / 2, z: (fp.z + mp.z) / 2, y: Math.max(0, ((fp.y || 0) + (mp.y || 0)) / 2), ry: 0 };
        applySlotPose(pairActive.fSlot);
        applySlotPose(pairActive.mSlot);
    }
    function startSlotPair(slot, clip, actionKey) {
        if (!slot || !slot.mixer) return;
        if (slot.pairAction) {
            try { slot.pairAction.stop(); } catch (_) {}
            slot.pairAction = null;
        }
        if (slot.idleAction) { try { slot.idleAction.fadeOut(0.2); } catch (_) {} }
        const act = slot.mixer.clipAction(clip);
        act.reset();
        act.setLoop(THREE.LoopRepeat, Infinity);
        act.clampWhenFinished = false;
        act.enabled = true;
        act.setEffectiveWeight(1);
        act.fadeIn(0.2);
        act.play();
        slot.pairAction = act;
        slot.pairActionKey = actionKey;
    }
    async function syncPairAuto() {
        if (disposed) return;
        const want = lastAvatarMode === 'vrm' ? desiredPair() : null;
        if (!want) {
            if (pairActive) stopPair();
            return;
        }
        if (pairActive && pairActive.key === want.key && pairActive.fSlot && pairActive.mSlot) {
            applyPairAnchors();
            return;
        }
        const fSlot = actorSlots.get(want.fName);
        const mSlot = actorSlots.get(want.mName);
        if (pairActive && pairActive.key !== want.key) stopPair();
        if (!fSlot || !mSlot || !fSlot.group.visible || !mSlot.group.visible
            || !fSlot.loaded || !mSlot.loaded || !fSlot.vrm || !mSlot.vrm) {
            pairPending = want;
            return;
        }
        pairPending = want;
        const token = ++pairToken;
        try {
            const [fClip, mClip] = await Promise.all([
                loadPairClip(fSlot, want.action, 'f'),
                loadPairClip(mSlot, want.action, 'm'),
            ]);
            if (disposed || token !== pairToken) return;
            if (!fClip || !mClip) {
                console.warn('[map3d] 双人动作加载失败', want.action, !!fClip, !!mClip);
                return;
            }
            startSlotPair(fSlot, fClip, want.action);
            startSlotPair(mSlot, mClip, want.action);
            const def = PAIR_CATALOG[want.action] || {};
            pairActive = {
                key: want.key, action: want.action, label: String(def.label || want.action),
                fSlot, mSlot, fName: want.fName, mName: want.mName,
                anchor: null, headH: pairHeadHeight(want.action, def.label || ''),
            };
            applyPairAnchors();
            refreshVrmStatus();
        } catch (e) {
            console.warn('[map3d] 双人动作加载异常', want.action, e);
        }
    }
    function syncSlotSolo(slot, now) {
        const eng = slot && slot.engine;
        if (!eng) return;
        const a = slot.actor || {};
        let wantState = SOLO_STATE_CATALOG[a.soloState] ? a.soloState : 'idle';
        // 没有真正坐在/躺在床上沙发上时，不允许「坐」底姿势直接播在空地板上
        if (wantState === 'sit' && !(slot.normalPose && slot.normalPose.onFurniture)) wantState = 'stand';
        if (slot._soloState !== wantState) {
            slot._soloState = wantState;
            try { eng.setBaseState(wantState, { transitionMs: 320 }).catch(() => {}); } catch (_) {}
        }
        const wantAct = SOLO_ACTION_CATALOG[a.soloAction] ? a.soloAction : '';
        const wantToken = String(a.soloActionToken || '');
        const prevAct = slot._soloAction;
        const prevToken = String(slot._soloActionToken || '');
        const def = wantAct ? (SOLO_ACTION_CATALOG[wantAct] || {}) : {};
        const wantLoop = !!(wantAct && (a.soloLoop || def.loop));
        const replay = !!(wantAct && wantToken && wantToken !== prevToken);
        if (prevAct !== wantAct || replay || !!slot._soloLoop !== wantLoop) {
            slot._soloAction = wantAct;
            slot._soloActionToken = wantAct ? wantToken : '';
            slot._soloLoop = wantLoop;
            if (slot.soloTimer) { try { clearTimeout(slot.soloTimer); } catch (_) {} slot.soloTimer = 0; }
            if (prevAct && prevAct !== wantAct) { try { eng.stopOverlay(prevAct, replay ? 120 : 220); } catch (_) {} }
            if (wantAct) {
                try { eng.playOverlay(wantAct, { ...(replay ? { fadeIn: 90 } : {}), ...(wantLoop ? { loop: true } : {}) }).catch(() => {}); } catch (_) {}
                if (def.loop && !wantLoop) {
                    slot.soloTimer = setTimeout(() => {
                        slot.soloTimer = 0;
                        try { eng.stopOverlay(wantAct, 320); } catch (_) {}
                        slot._soloAction = '';
                        slot._soloActionToken = '';
                    }, 9000);
                }
            }
        } else if (!wantAct && slot._soloActionToken) {
            slot._soloActionToken = '';
        }
        if (slot.speech) {
            eng.setSpeaking(true);
            eng.setVoiceLevel(0.55 + 0.2 * Math.sin(now * 9 + slot.phase));
        } else {
            eng.setSpeaking(false);
        }
    }
    function hideSelfForFirstPerson() {
        if (!fp.on) return;
        for (const slot of actorSlots.values()) {
            if (!slot.actor || !slot.actor.self) continue;
            if (slot.vrm && slot.vrm.scene) slot.vrm.scene.visible = false;
            if (slot.body) slot.body.visible = false;
            if (slot.ring) slot.ring.visible = false;
        }
    }
    function restoreSelfFromFirstPerson() {
        for (const slot of actorSlots.values()) {
            if (!slot.actor || !slot.actor.self) continue;
            if (slot.ring) slot.ring.visible = true;
            if (slot.vrm && slot.vrm.scene && slot.loaded) slot.vrm.scene.visible = true;
            if (slot.body) slot.body.visible = !slot.loaded;
        }
    }
    function enqueueVrm(slot) {
        if (!slot || vrmQueue.includes(slot)) return;
        vrmQueue.push(slot);
        pumpVrmQueue();
    }
    function refreshVrmStatus() {
        if (playbackRun) {
            const i = Math.max(1, playbackRun.idx + 1);
            const st = playbackRun.steps[playbackRun.idx] || {};
            setStatus(`▶ 场景播放 ${i}/${playbackRun.steps.length}${st.label ? ' · ' + st.label : ''}`, 'ok');
            return;
        }
        if (lastAvatarMode === 'simple') return;
        const wanted = lastActors.length;
        if (!wanted) { setStatus('3D 地图台 · 暂无登场角色'); return; }
        const slots = Array.from(actorSlots.values()).filter(s => s.group.visible);
        const total = slots.length;
        const loaded = slots.filter(s => s.loaded).length;
        const loading = slots.filter(s => s.loading).length;
        const offline = slots.filter(s => s.offline).length;
        const failed = slots.filter(s => s.error && !s.loading && !s.loaded).length;
        if (offline >= total && total > 0) {
            setStatus(`VRM 服务 ${resourceBase} 离线 · 暂用简易小人`, 'err');
        } else if (loading) {
            setStatus(`VRM 加载中 ${loaded}/${total}…`);
        } else if (loaded === total) {
            const pairNote = pairActive ? ` · 双人动作：${pairActive.label}` : '';
            setStatus(`VRM 小人 ${loaded}/${total} 已接入 · 待机中${pairNote}`, 'ok');
        } else if (loaded > 0) {
            setStatus(`VRM ${loaded}/${total} 已接入${failed ? ` · ${failed} 个失败用简易小人` : ''}`, failed ? 'err' : 'ok');
        } else if (failed) {
            setStatus(`VRM 加载失败（${failed}/${total}）· 暂用简易小人`, 'err');
        } else {
            setStatus(`VRM 待加载 ${loaded}/${total}`);
        }
    }
    async function pumpVrmQueue() {
        if (vrmBusy) return;
        if (lastAvatarMode !== 'vrm' || !vrmQueue.length) return;
        vrmBusy = true;
        try {
            if (!serviceChecked) {
                serviceChecked = true;
                setStatus(`连接 VRM 资源服务 ${resourceBase}…`);
                try {
                    const res = await fetch(resourceBase + '/__health', { cache: 'no-store' });
                    serviceOk = !!res.ok;
                } catch (_) { serviceOk = false; }
                if (!serviceOk) {
                    for (const s of vrmQueue) { s.offline = true; s.error = '资源服务未启动'; s.loading = false; }
                    vrmQueue = [];
                    refreshVrmStatus();
                    return;
                }
            }
            while (vrmQueue.length) {
                const slot = vrmQueue.shift();
                if (!slot || slot.loaded || slot.loading || slot.offline || !slot.wantedModel) continue;
                if (lastAvatarMode !== 'vrm') break;
                slot.loading = true;
                slot.loadingModel = slot.wantedModel;
                slot.error = '';
                const visibleSlots = Array.from(actorSlots.values()).filter(s => s.group.visible);
                const total = Math.max(1, visibleSlots.length);
                const done = visibleSlots.filter(s => s.loaded).length;
                setStatus(`VRM 加载中：${slot.name}（${Math.min(total, done + 1)}/${total}）…`);
                try {
                    await loadActorVrm(slot, slot.wantedModel);
                } catch (e) {
                    slot.loading = false;
                    slot.error = String((e && e.message) || e || '加载失败');
                    console.warn('[map3d] VRM 加载失败', slot.name, slot.wantedModel, e);
                }
                refreshVrmStatus();
            }
        } finally {
            vrmBusy = false;
            refreshVrmStatus();
        }
        if (vrmQueue.length) pumpVrmQueue();
    }
    function reloadVrm() {
        stopPair();
        pairPending = null;
        for (const slot of Array.from(actorSlots.values())) {
            if (slot.vrm) {
                slot.group.remove(slot.vrm.scene);
                if (VRMUtils && typeof VRMUtils.deepDispose === 'function') { try { VRMUtils.deepDispose(slot.vrm.scene); } catch (_) {} }
            }
            if (slot.soloTimer) { try { clearTimeout(slot.soloTimer); } catch (_) {} slot.soloTimer = 0; }
            slot._soloState = ''; slot._soloAction = '';
            if (slot.engine) { try { slot.engine.dispose(); } catch (_) {} slot.engine = null; }
            slot.vrm = null; slot.mixer = null; slot.idleAction = null;
            slot.loaded = false; slot.loading = false; slot.loadingModel = '';
            slot.offline = false; slot.error = ''; slot.model = '';
        }
        idleVrma = null;
        serviceChecked = false; serviceOk = false; vrmQueue = [];
        // 让所有可见角色重新排队
        if (lastAvatarMode === 'vrm') {
            for (const slot of actorSlots.values()) {
                if (slot.group.visible && slot.wantedModel && !slot.offline) enqueueVrm(slot);
            }
        }
    }

    /* ───────────────────────── 每帧渲染与头顶名牌/气泡投影 ───────────────────────── */
    const projV = new THREE.Vector3();
    let rafId = 0, disposed = false;
    const clock = new THREE.Clock();

    function projectToScreen(x, y, z) {
        projV.set(x, y, z).project(camera);
        if (projV.z > 1 || projV.z < -1) return null;
        return { x: (projV.x * 0.5 + 0.5) * viewW, y: (-projV.y * 0.5 + 0.5) * viewH };
    }
    function syncViewModeClasses() {
        if (!container || !container.classList) return;
        const fullscreen = !!(container.closest && container.closest('[data-hm-fullscreen="1"]'));
        container.classList.toggle('is-compact', viewW < 420 && !fp.on && !fullscreen);
        container.classList.toggle('is-fp', !!fp.on);
        const wrap = container.parentElement;
        if (wrap && wrap.classList && wrap.classList.contains('mari-hm3d-wrap')) wrap.classList.toggle('is-fp', !!fp.on);
    }
    function updateOverlays() {
        if (!overlay) return;
        const fullscreen = !!(container && container.closest && container.closest('[data-hm-fullscreen="1"]'));
        const compact = viewW < 420 && !fp.on && !fullscreen;
        const narrBubbleEl = fp.on && container && container.querySelector ? container.querySelector('[data-hm3d-narrbubble]') : null;
        const narrReserve = narrBubbleEl ? Math.min(viewH * 0.36, Math.max(0, narrBubbleEl.offsetHeight || 0) + 18) : 0;
        const placed = [];
        for (const slot of actorSlots.values()) {
            if (slot.actor && slot.actor.self && fp.on) { slot.dom.root.style.display = 'none'; continue; }
            if (!slot.group.visible) { slot.dom.root.style.display = 'none'; continue; }
            if (stageCam.on && stageParams.hideOtherRoomTags && stageCam.curRoomId && slot.actor && slot.actor.roomId !== stageCam.curRoomId) {
                slot.dom.root.style.display = 'none';
                continue;
            }
            const isPairMember = pairActive && (slot === pairActive.fSlot || slot === pairActive.mSlot);
            const rawTagH = isPairMember ? (slot.headH || 1.6) : (Number(slot.headH) || 1.8);
            const lowPose = (slot.actor && (slot.actor.soloState === 'sit' || slot.actor.soloState === 'lie')) || (slot.pairPose === 'sit_close' || slot.pairPose === 'lie_close') || (isPairMember && pairActive && (pairActive.headH || 1.8) < 1.5);
            const tagH = slot.modelH ? (lowPose ? slot.modelH * 0.78 + 0.04 : Math.max(rawTagH, slot.modelH + 0.06)) : rawTagH;
            const p = projectToScreen(slot.group.position.x, slot.group.position.y + tagH, slot.group.position.z);
            if (!p) {
                slot.dom.root.style.display = 'none';
                continue;
            }
            // 第一人称里对面角色贴得很近时，头顶投影会跑到屏幕上沿之外：放宽判定并把名牌/气泡夹回视野内
            if (fp.on) {
                if (p.x < -viewW * 0.35 || p.x > viewW * 1.35 || p.y > viewH + 40) {
                    slot.dom.root.style.display = 'none';
                    continue;
                }
            } else if (p.x < -30 || p.x > viewW + 30 || p.y < -10 || p.y > viewH + 30) {
                slot.dom.root.style.display = 'none';
                continue;
            }
            slot.dom.root.style.display = '';
            const uiScale = viewW > 700 ? 1.5 : 1;
            let dx = 0, dy = 0;
            if (!stageCam.on) {
                if (slot.pairRole === 'front') dx = -15 * uiScale;
                else if (slot.pairRole === 'back') { dx = 15 * uiScale; dy = -16 * uiScale; }
            }
            let tx = p.x + dx, ty = p.y + dy;
            if (fp.on) {
                dx = 0; dy = 0;
                tx = p.x; ty = p.y + 24;
                const rw = Math.max(36, slot.dom.root.offsetWidth || 90);
                const rh = Math.max(18, slot.dom.root.offsetHeight || 30);
                const pad = 8;
                tx = Math.max(rw / 2 + pad, Math.min(viewW - rw / 2 - pad, tx));
                ty = Math.min(viewH - pad, Math.max(rh + pad + narrReserve, ty));
            }
            if (compact) {
                // 小尺寸半景里名牌很窄，自动上下错开避免叠在一起
                const bw = Math.max(16, (slot.dom.nm.offsetWidth || 22) + 2);
                const bh = Math.max(8, (slot.dom.nm.offsetHeight || 10) + 2);
                for (let tries = 0; tries < 8; tries++) {
                    let hit = null;
                    for (const q of placed) {
                        if (Math.abs(tx - q.x) < (bw + q.w) / 2 && Math.abs(ty - q.y) < (bh + q.h) / 2) { hit = q; break; }
                    }
                    if (!hit) break;
                    ty = hit.y - hit.h / 2 - bh / 2 - 1;
                }
                ty = Math.max(bh / 2 + 4, ty);
                placed.push({ x: tx, y: ty, w: bw, h: bh });
            }
            slot.dom.root.style.transform = `translate(-50%, -100%) translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px)`;
        }
        for (const { el, room } of roomLabelPairs) {
            if (fp.on || stageCam.on) { el.style.display = 'none'; continue; }
            const x = worldInfo.wx(room.x + room.w / 2);
            const z = worldInfo.wz(room.y + room.h / 2);
            const rf = room.renderFloor != null ? room.renderFloor : room.floor;
            const floorY = (Math.max(1, Math.round(Number(rf) || 1)) - 1) * FLOOR_H;
            const p = projectToScreen(x, floorY + wallHeight + 1.15, z);
            if (!p) { el.style.display = 'none'; continue; }
            el.style.display = '';
            el.style.transform = `translate(-50%, -100%) translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
        }
    }
    function tick() {
        if (disposed) return;
        rafId = requestAnimationFrame(tick);
        if (!container || !renderer.domElement.isConnected) return;
        const w = Math.floor(container.clientWidth || 0);
        const h = Math.floor(container.clientHeight || 0);
        if (w < 8 || h < 8) return;
        const pr = renderer.getPixelRatio();
        const wantBufW = Math.max(1, Math.floor(w * pr));
        const wantBufH = Math.max(1, Math.floor(h * pr));
        if (w !== viewW || h !== viewH || renderer.domElement.width !== wantBufW || renderer.domElement.height !== wantBufH) {
            viewW = w; viewH = h;
            renderer.setSize(w, h, false);
            camera.aspect = w / Math.max(1, h);
            camera.updateProjectionMatrix();
            if (stageCam.on) applyStageCamera(0, true);
            else if (!fp.on && !follow.on) fitCamera();
            else applyCamera();
        }
        const dt = Math.min(0.05, clock.getDelta());
        try { syncViewModeClasses(); } catch (_) {}
        const now = performance.now() * 0.001;
        for (const slot of actorSlots.values()) {
            const inPairSlot = pairActive && (slot === pairActive.fSlot || slot === pairActive.mSlot);
            if (slot.engine && slot.loaded && !inPairSlot) {
                syncSlotSolo(slot, now);
                slot.engine.update(dt);
            } else {
                if (slot.mixer) slot.mixer.update(dt);
                if (slot.vrm) { try { slot.vrm.update(dt); } catch (_) {} }
            }
            if (slot.move && !inPairSlot) {
                const m = slot.move;
                const k = Math.min(1, (performance.now() - m.t0) / Math.max(1, m.dur));
                const e = k * k * (3 - 2 * k);
                slot.group.position.set(m.sx + (m.tx - m.sx) * e, (m.sy || 0) + ((m.ty || 0) - (m.sy || 0)) * e, m.sz + (m.tz - m.sz) * e);
                if (k >= 1) slot.move = null;
            }
            if (!Number.isFinite(slot.group.position.y) || slot.group.position.y < 0) slot.group.position.y = 0;
            if (slot.group.visible) {
                const talking = !!slot.speech;
                slot.ring.material.opacity = talking ? 0.55 + 0.3 * Math.sin(now * 5.5 + slot.phase) : 0.62;
                const targetScale = talking ? 1.08 + 0.03 * Math.sin(now * 7 + slot.phase) : 1;
                slot.ring.scale.setScalar(targetScale);
            }
        }
        hideSelfForFirstPerson();
        if (fp.on) { updateFpAutoLook(dt); applyCamera(); }
        else if (follow.on) updateFollowCamera(dt, false);
        else if (stageCam.on) applyStageCamera(dt, false);
        renderer.render(scene, camera);
        updateOverlays();
    }

    function setDom(nextContainer, nextOverlay) {
        if (nextContainer) {
            container = nextContainer;
            // 即使引用未变，只要 canvas 不在当前容器里（被 innerHTML 重挂移走或剧场借走）都必须搬回
            if (renderer.domElement.parentNode !== container) container.appendChild(renderer.domElement);
        }
        if (nextOverlay && nextOverlay !== overlay) {
            overlay = nextOverlay;
            for (const slot of actorSlots.values()) if (slot.dom && slot.dom.root.parentNode !== overlay) overlay.appendChild(slot.dom.root);
            refreshRoomTags();
            if (vrmLoader) { /* VRM lookAt 仍指向 camera，不需更新 */ }
        }
        if (container) {
            const cw = Math.floor(container.clientWidth || 0);
            const ch = Math.floor(container.clientHeight || 0);
            if (cw < 8 || ch < 8) { applyCamera(); return; }
            const pr = renderer.getPixelRatio();
            const needResize = cw !== viewW || ch !== viewH
                || renderer.domElement.width !== Math.max(1, Math.floor(cw * pr))
                || renderer.domElement.height !== Math.max(1, Math.floor(ch * pr));
            if (needResize) {
                viewW = cw; viewH = ch;
                renderer.setSize(viewW, viewH, false);
                camera.aspect = viewW / Math.max(1, viewH);
                camera.updateProjectionMatrix();
                if (stageCam.on) applyStageCamera(0, true);
                else if (fp.on || follow.on) applyCamera();
                else fitCamera();
            } else if (stageCam.on) {
                applyStageCamera(0, true);
            } else {
                applyCamera();
            }
        }
        syncContainerStageClass();
    }

    function applyViewNow(view) {
        if (!view) return;
        lastCurrentView = view;
        const envSig = JSON.stringify({
            rooms: (view.displayRooms || []).map(r => [r.id, r.x, r.y, r.w, r.h, r.name || '', r.scene || '', r.floor || 1]),
            doors: (view.doors || []).map(d => [d.a, d.b, d.state || '']),
            wallHeight,
        });
        if (envSig !== lastEnvSig) {
            lastEnvSig = envSig;
            rebuildEnvironment(view.displayRooms || [], view.doors || []);
            // 重建后同步当前房间名牌
        }
        // 房间名牌
        if (overlay) {
            for (const { el } of roomLabelPairs) if (el.parentNode) el.parentNode.removeChild(el);
        }
        roomLabelPairs.length = 0;
        for (const r of (view.displayRooms || [])) {
            const fl = Math.max(1, Math.round(Number(r.floor) || 1));
            const nm = String(r.name || r.id).replace(/^二楼/, '');
            const el = makeRoomTag((fl > 1 ? '二楼·' : '') + nm);
            el.dataset.roomId = r.id;
            if (overlay) overlay.appendChild(el);
            roomLabelPairs.push({ el, room: r });
        }
        currentRoomId = view.currentRoomId || '';
        for (const { el, room } of roomLabelPairs) el.classList.toggle('current', room.id === currentRoomId);
        syncActors(view.actors || [], map3d.avatarMode === 'simple' ? 'simple' : 'vrm');
        syncPairAuto();
    }
    let pendingView = null, viewTimer = 0, viewAppliedOnce = false;
    function setView(view) {
        if (!view) return;
        lastCurrentView = view;
        // 播放中父层刷新只排队，不打断当前场景重演
        if (playbackRun) { playbackQueuedView = view; return; }
        // 首帧立即显示；之后把流式输出 / HUD 连续刷新产生的中间状态合并，避免镜头和房间来回跳动
        if (!viewAppliedOnce) { viewAppliedOnce = true; applyViewNow(view); return; }
        pendingView = view;
        if (viewTimer) clearTimeout(viewTimer);
        viewTimer = setTimeout(() => {
            viewTimer = 0;
            if (!disposed && pendingView) { const v = pendingView; pendingView = null; applyViewNow(v); }
        }, 220);
    }
    let lastEnvSig = '';

    function setCurrentRoom(id) {
        currentRoomId = String(id || '');
        for (const { el, room } of roomLabelPairs) el.classList.toggle('current', room.id === currentRoomId);
    }

    /* ───────────────────────── 舞台近景镜头与单步预览 ───────────────────────── */
    let previewState = null;
    const _stageTmpPos = new THREE.Vector3(), _stageTmpLook = new THREE.Vector3();
    function findSlotByActorName(name) {
        if (!name) return null;
        for (const slot of actorSlots.values()) {
            if (slot.group.visible && slot.actor && slot.actor.name === name) return slot;
        }
        return null;
    }
    function visibleSlotsInRoom(roomId) {
        const out = [];
        for (const slot of actorSlots.values()) {
            if (slot.group.visible && slot.actor && (!roomId || slot.actor.roomId === roomId)) out.push(slot);
        }
        return out;
    }
    function stageFocusFromStep(step, immediate = false) {
        const s = step || {};
        const list = Array.isArray(s.actors) ? s.actors : [];
        const validSlot = (name) => (name ? findSlotByActorName(String(name)) : null);
        // focusName/who 可能是多人拼接（如移动拍的「A、B」），取第一个在地图上的名字
        const firstListed = (raw) => String(raw || '').split(/[、,，\s/]+/).map(t => t.trim()).filter(Boolean).map(validSlot).find(Boolean) || null;
        // 焦点人选优先级：显式 focusName > 台词 speaker > step.who > 当前焦点房内本拍有主动作的人 > 正在走动的人 > 全局指定 > 玩家本人
        let focusSlot = validSlot(s.focusName) || validSlot(s.speaker) || firstListed(s.who);
        if (!focusSlot) {
            const curRid = String(stageCam.curRoomId || currentRoomId || '');
            const inCur = (sl) => sl && sl.actor && (!curRid || String(sl.actor.roomId) === curRid);
            const withAct = list.find(a => a && a.soloAction && a.soloAction !== 'lookAround' && validSlot(a.name) && inCur(validSlot(a.name)))
                || list.find(a => a && a.soloAction && a.soloAction !== 'lookAround' && validSlot(a.name));
            focusSlot = withAct ? validSlot(withAct.name) : null;
        }
        if (!focusSlot) {
            for (const sl of actorSlots.values()) { if (sl.move && sl.actor) { focusSlot = sl; break; } }
        }
        if (!focusSlot) focusSlot = validSlot(stageCam.focusName) || selfSlot();
        stageCam.curFocusName = (focusSlot && focusSlot.name) || String(s.speaker || '');
        // 跟随焦点人物当前真实所在房间（不用目标房间 s.roomId，避免镜头提前飞到目的地而人还在半路）
        if (focusSlot && focusSlot.actor && focusSlot.actor.roomId) {
            stageCam.curRoomId = String(focusSlot.actor.roomId);
        } else if (s.roomId) {
            stageCam.curRoomId = String(s.roomId);
        }
        if (stageCam.curRoomId) setCurrentRoom(stageCam.curRoomId);
        if (s.speaker) {
            stageCam.curSpeaker = String(s.speaker);
            const spkSlot = validSlot(s.speaker);
            if (spkSlot && !(spkSlot.actor && spkSlot.actor.self)) {
                fp.lookTarget = String(s.speaker);
                fp.autoLook = true;
                fp.manualUntil = 0;
            }
        }

        let effMode = 'closeup';
        const stepCam = String(s.camera || '');
        if (stepCam && stepCam !== 'auto') {
            effMode = stepCam;
        } else if (stageCam.mode && stageCam.mode !== 'auto') {
            effMode = stageCam.mode;
        } else {
            const hasPairNow = !!pairActive || list.some(a => a.pairAction && a.pairRole);
            if (hasPairNow) effMode = 'pair';
            else if (focusSlot) effMode = 'closeup';
            else effMode = 'room';
        }
        stageCam.curMode = effMode;
        if (effMode === 'fp') {
            if (!fp.on) { stageCam.autoFp = true; setFirstPerson(true, { fromStage: true }); }
        } else if (stageCam.autoFp && fp.on) {
            stageCam.autoFp = false;
            setFirstPerson(false);
        }
        if (immediate) stageCam.inited = false;
        return effMode;
    }
    // 房间在 3D 场景中的真实边界与地板高度（用于把镜头机位限制在室内，杜绝飞出墙外看穿成纯背景色）
    function roomBounds3d(roomId) {
        const r = roomId && worldInfo.rawById ? worldInfo.rawById.get(String(roomId)) : null;
        if (!r) return null;
        const fl = Math.max(1, Math.round(Number(r.floor) || 1));
        const x0 = worldInfo.wx(r.x), x1 = worldInfo.wx(r.x + r.w);
        const z0 = worldInfo.wz(r.y), z1 = worldInfo.wz(r.y + r.h);
        const w = Math.max(0.5, x1 - x0), d = Math.max(0.5, z1 - z0);
        return { x0, x1, z0, z1, w, d, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, floorY: (fl - 1) * FLOOR_H, span: Math.max(w, d) };
    }
    function stagePoseFinite(v) {
        return v && Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z);
    }
    // 把近景/双人/房间机位约束在所在房间内部安全区：不穿外墙、不钻地板、中间隔门/隔墙时退回墙前
    // 按世界坐标找某个点当前实际落在哪间房里（跨房走位途中 actor.roomId 会先变成目的地，不能直接用它当镜头所在房）
    function roomIdAtWorldPoint(x, z, fallbackId) {
        if (worldInfo.rawById) {
            for (const r of worldInfo.rawById.values()) {
                const x0 = worldInfo.wx(r.x), x1 = worldInfo.wx(r.x + r.w);
                const z0 = worldInfo.wz(r.y), z1 = worldInfo.wz(r.y + r.h);
                if (x >= x0 - 0.05 && x <= x1 + 0.05 && z >= z0 - 0.05 && z <= z1 + 0.05) return String(r.id);
            }
        }
        return fallbackId || '';
    }
    function sanitizeStagePose(pose, roomId, opts = {}) {
        if (!pose || !stagePoseFinite(pose.pos) || !stagePoseFinite(pose.look)) return null;
        const out = { pos: pose.pos.clone(), look: pose.look.clone(), fov: pose.fov };
        // 镜头夹紧的目标房间始终以「看点（人物）实际所在的真实房间」为准，保证镜头与人同房、中间不隔整堵墙
        const realRoomId = opts.roomMode ? roomId : roomIdAtWorldPoint(out.look.x, out.look.z, roomId);
        const b = roomBounds3d(realRoomId);
        if (!b) return out;
        const avoidWalls = stageParams.avoidWalls !== false;
        const pad = stageParams.boundsPad || 0.3;
        const px = Math.min(pad, b.w * 0.36), pz = Math.min(pad, b.d * 0.36);
        const clampXY = (v) => {
            v.x = Math.max(b.x0 + px, Math.min(b.x1 - px, v.x));
            v.z = Math.max(b.z0 + pz, Math.min(b.z1 - pz, v.z));
        };
        if (opts.roomMode) {
            // 房间俯视机位：水平位置收在房间中心附近上方，高度足够越过矮墙俯瞰本房间，绝不跑到沙盘外虚空
            clampXY(out.pos);
            out.pos.y = Math.max(out.pos.y, b.floorY + Math.max(4.5, b.span * 0.85));
            return out;
        }
        if (!avoidWalls) return out;
        const maxH = b.floorY + Math.max(2.3, wallHeight + 0.9);
        const minH = b.floorY + (stageParams.minCamAboveFloor || 0.55);
        clampXY(out.pos);
        out.pos.y = Math.max(minH, Math.min(maxH, out.pos.y));
        // 若因贴墙夹紧导致镜头快贴到角色脸上（<0.85m），改从「房间中心指向角色」的内侧机位拍摄（镜头在室内、背景是房间墙面内侧）
        if (out.pos.distanceTo(out.look) < 0.85) {
            let dx = b.cx - out.look.x, dz = b.cz - out.look.z;
            const len = Math.hypot(dx, dz) || 1;
            dx /= len; dz /= len;
            const d = Math.max(1.1, out.pos.distanceTo(out.look));
            out.pos.set(out.look.x + dx * d, Math.max(minH, Math.min(maxH, out.look.y + 0.45)), out.look.z + dz * d);
            clampXY(out.pos);
            out.pos.y = Math.max(minH, Math.min(maxH, out.pos.y));
        }
        // Raycaster 防隔墙：从看点射向机位，若中间有墙挡住则把机位拉回墙前
        try {
            if (stageWallMeshes.length) {
                envGroup.updateMatrixWorld(true);
                const dir = out.pos.clone().sub(out.look);
                const dist = dir.length();
                if (dist > 0.2) {
                    dir.divideScalar(dist);
                    const rc = new THREE.Raycaster(out.look, dir, 0.05, dist);
                    const hits = rc.intersectObjects(stageWallMeshes, false);
                    if (hits.length && hits[0].distance < dist - 0.12) {
                        const newD = Math.max(0.7, hits[0].distance - (stageParams.wallClearance || 0.25));
                        out.pos.copy(out.look).addScaledVector(dir, newD);
                        clampXY(out.pos);
                        out.pos.y = Math.max(minH, Math.min(maxH, out.pos.y));
                    }
                }
            }
        } catch (_) {}
        return out;
    }
    function computeStagePose() {
        const mode = stageCam.curMode || 'closeup';
        if (mode === 'room') {
            const roomId = stageCam.curRoomId || currentRoomId || (worldInfo.rawById && Array.from(worldInfo.rawById.keys())[0]) || '';
            const b = roomBounds3d(roomId);
            if (!b) return null;
            const cfgR = stageParams.room;
            const theta = (cfgR.thetaDeg || 10) * STAGE_DEG + stageCam.yawOffset;
            const elev = Math.max(45, Math.min(75, Number(cfgR.elevDeg) || 55)) * STAGE_DEG;
            // 水平偏移限制在房间尺寸的一小部分内，高度按房宽放大保证室内俯瞰，不再按 r=span*1.55 飞到房外几十米
            const horizR = Math.min(b.span * 0.25, 3.5) * (cfgR.distScale || 1.15) * stageCam.distScale;
            const camH = (b.span * 0.95 * Math.tan(elev)) * (cfgR.distScale || 1.15) * stageCam.distScale;
            return sanitizeStagePose({
                pos: new THREE.Vector3(b.cx + horizR * Math.sin(theta), b.floorY + Math.max(4.5, camH), b.cz + horizR * Math.cos(theta)),
                look: new THREE.Vector3(b.cx, b.floorY + 0.7, b.cz),
                fov: cfgR.fov || 40,
            }, roomId, { roomMode: true });
        }
        if (mode === 'pair') {
            let fSlot = pairActive ? pairActive.fSlot : null;
            let mSlot = pairActive ? pairActive.mSlot : null;
            if (!fSlot || !mSlot) {
                const focusSlot = findSlotByActorName(stageCam.curFocusName) || selfSlot();
                const roomId = (focusSlot && focusSlot.actor && focusSlot.actor.roomId) || stageCam.curRoomId;
                const peers = visibleSlotsInRoom(roomId);
                const pairPeers = peers.filter(s => s.actor && (s.pairRole || s.pairAction));
                const pool = pairPeers.length >= 2 ? pairPeers : peers;
                if (pool.length >= 2) {
                    fSlot = pool.find(s => (s.actor.pairFm || '') !== 'm') || pool[0];
                    mSlot = pool.find(s => s !== fSlot) || pool[1];
                }
            }
            // 只有两人确实在同一间房时才用双人镜头；跨房间取中点会落在走廊/墙外导致画面全黑
            const fRoom = fSlot && fSlot.actor && String(fSlot.actor.roomId || '');
            const mRoom = mSlot && mSlot.actor && String(mSlot.actor.roomId || '');
            if (fSlot && mSlot && fSlot !== mSlot && fRoom && fRoom === mRoom) {
                const fp1 = fSlot.group.position, mp1 = mSlot.group.position;
                const mx = (fp1.x + mp1.x) / 2, my = (fp1.y + mp1.y) / 2, mz = (fp1.z + mp1.z) / 2;
                const cfgP = stageParams.pair;
                const baseH = pairActive ? (pairActive.headH || 1.8) : 1.8;
                const lookH = Math.max(0.35, Math.min(cfgP.lookHeight, baseH - 0.42));
                const h = cfgP.height + (baseH < 1.0 ? 0.08 : 0);
                // 双人镜头以女位（fSlot）当前正面朝向为基准偏 yawDeg：正对女主 3/4 侧脸与表情、男主在她对面，不看后脑勺
                const baseYaw = fSlot.group.rotation.y || 0;
                const ang = baseYaw + cfgP.yawDeg * STAGE_DEG + stageCam.yawOffset;
                const d = cfgP.dist * stageCam.distScale;
                return sanitizeStagePose({
                    pos: new THREE.Vector3(mx + Math.sin(ang) * d, my + h + stageCam.pitchOffset, mz + Math.cos(ang) * d),
                    look: new THREE.Vector3(mx, my + lookH + stageCam.pitchOffset * 0.5, mz),
                    fov: cfgP.fov,
                }, fRoom);
            }
            // 没有同房成对对象时自动退为当前主角特写
        }
        const slot = findSlotByActorName(stageCam.curFocusName) || selfSlot() || visibleSlotsInRoom(stageCam.curRoomId)[0];
        if (!slot) return null;
        const p = slot.group.position;
        const cfgC = stageParams.closeup;
        const pairLow = pairActive && (pairActive.fSlot === slot || pairActive.mSlot === slot) && (pairActive.headH || 1.8) < 1.45;
        const sitting = slot.actor.soloState === 'sit' || pairLow || (!!slot.pairRole && (slot.headH || 1.86) < 1.35);
        const lying = pairLow && (pairActive.headH || 1) < 0.98;
        const h = lying ? 1.3 : (sitting ? cfgC.sitHeight : cfgC.height);
        const lh = lying ? 0.58 : (sitting ? cfgC.sitLookHeight : cfgC.lookHeight);
        const ry = slot.group.rotation.y || 0;
        const focusRoomId = (slot.actor && slot.actor.roomId) || stageCam.curRoomId;
        // 两人面对面聊天时，单人特写从侧面拍，避免机位穿过对面角色的后脑勺
        let closeupYawDeg = cfgC.yawDeg;
        let nearPartner = null;
        for (const other of actorSlots.values()) {
            if (!other || other === slot || !other.group.visible || !other.actor) continue;
            if (String(other.actor.roomId || '') !== String(focusRoomId || '')) continue;
            const d2 = other.group.position.distanceToSquared(p);
            if (d2 < 1.6 * 1.6 && (!nearPartner || d2 < nearPartner.group.position.distanceToSquared(p))) nearPartner = other;
        }
        if (nearPartner && Number.isFinite(cfgC.faceToFaceYawDeg)) closeupYawDeg = cfgC.faceToFaceYawDeg;
        const ang = ry + closeupYawDeg * STAGE_DEG + stageCam.yawOffset;
        const d = cfgC.dist * stageCam.distScale;
        return sanitizeStagePose({
            pos: new THREE.Vector3(p.x + Math.sin(ang) * d, p.y + h + stageCam.pitchOffset, p.z + Math.cos(ang) * d),
            look: new THREE.Vector3(p.x, p.y + lh + stageCam.pitchOffset * 0.5, p.z),
            fov: cfgC.fov,
        }, focusRoomId);
    }
    function applyStageCamera(dt = 0, snap = false) {
        if (!stageCam.on) return;
        const pose = computeStagePose();
        if (!pose || !stagePoseFinite(pose.pos) || !stagePoseFinite(pose.look)) { applyCamera(); return; }
        const near = 0.05;
        if (camera.near !== near || Math.abs(camera.fov - pose.fov) > 0.05) {
            camera.near = near; camera.fov = pose.fov;
            camera.updateProjectionMatrix();
        }
        if (snap || !stageCam.inited || dt <= 0 || !stagePoseFinite(stageCam.pos) || !stagePoseFinite(stageCam.look)) {
            stageCam.pos.copy(pose.pos); stageCam.look.copy(pose.look); stageCam.inited = true;
        } else {
            // 跨楼层/跨房间远距离跳变时平滑飞行容易半路穿墙黑屏，距离过远直接切机位到新房内安全点
            if (stageCam.pos.distanceTo(pose.pos) > 7.5) {
                stageCam.pos.copy(pose.pos); stageCam.look.copy(pose.look);
            } else {
                const k = 1 - Math.exp(-stageParams.smooth * dt);
                stageCam.pos.lerp(pose.pos, k); stageCam.look.lerp(pose.look, k);
            }
        }
        camera.position.copy(stageCam.pos);
        camera.lookAt(stageCam.look);
    }
    function setStageCamera(optsIn = {}) {
        const o = optsIn || {};
        if (o.params) {
            const merged = { ...stageParams, ...o.params,
                closeup: { ...stageParams.closeup, ...(o.params.closeup || {}) },
                pair: { ...stageParams.pair, ...(o.params.pair || {}) },
                room: { ...stageParams.room, ...(o.params.room || {}) },
            };
            stageParams = mergeStageParams(merged);
        }
        if (o.mode) stageCam.mode = String(o.mode);
        if (o.focusName !== undefined) { stageCam.focusName = String(o.focusName || ''); if (o.focusName) stageCam.curFocusName = String(o.focusName); }
        if (o.on === false) {
            stageCam.on = false;
            stageCam.autoFp = false;
            // 用户手动进入的第一人称不被动退出；只有分镜临时拉进的第一人称才随舞台镜头关闭而退出
            if (fp.on && !fp.manual) setFirstPerson(false);
            syncContainerStageClass();
            applyCamera();
            return getStageCamera();
        }
        if (fp.on && fp.manual && stageCam.mode !== 'fp') {
            // 播放/自动开演请求切近景时，保持用户自己开的第一人称视角，不抢镜头也不退出
            stageCam.on = false;
            syncContainerStageClass();
            applyCamera();
            return getStageCamera();
        }
        if (o.on === true || stageCam.on) {
            if (stageCam.mode === 'fp') {
                stageCam.on = false;
                setFirstPerson(true);
                syncContainerStageClass();
                return getStageCamera();
            }
            if (fp.on) setFirstPerson(false);
            if (follow.on) { follow.on = false; follow.inited = false; }
            stageCam.on = true;
            stageCam.curMode = (stageCam.mode && stageCam.mode !== 'auto' && stageCam.mode !== 'fp') ? stageCam.mode : (stageCam.curMode || 'closeup');
            if (!stageCam.curFocusName && stageCam.focusName) stageCam.curFocusName = stageCam.focusName;
            if (!o.keepOffset && o.resetOffset) { stageCam.yawOffset = 0; stageCam.pitchOffset = 0; stageCam.distScale = 1; }
            if (o.snap !== false) stageCam.inited = false;
            syncContainerStageClass();
            applyStageCamera(0, true);
        }
        return getStageCamera();
    }
    function getStageCamera() {
        return {
            on: !!stageCam.on, mode: stageCam.mode, curMode: stageCam.curMode,
            curFocusName: stageCam.curFocusName, curRoomId: stageCam.curRoomId, firstPerson: !!fp.on,
            thirdPersonFollow: !!follow.on,
            fov: +(camera.fov || 32).toFixed(1),
            pos: camera.position.toArray().map(v => +v.toFixed(2)),
        };
    }

    /* ───────────────────────── 当前场景播放（本轮回复重演） ───────────────────────── */
    function playStepStatus(run) {
        if (!run) return '';
        const st = run.steps[run.idx] || {};
        return `▶ 场景播放 ${Math.max(0, run.idx + 1)}/${run.steps.length}${st.label ? ' · ' + st.label : ''}`;
    }
    function restoreAfterPlayback() {
        const v = playbackQueuedView || lastCurrentView;
        playbackQueuedView = null;
        if (v) applyViewNow(v);
    }
    function restoreSandboxCamera() {
        stageCam.on = false;
        stageCam.autoFp = false;
        follow.on = false; follow.inited = false;
        if (fp.on) {
            // 手动的第一人称视角保留，只清理舞台镜头状态
            if (!fp.manual) setFirstPerson(false);
            if (fp.on) { syncContainerStageClass(); applyCamera(); return; }
        }
        syncContainerStageClass();
        applyCamera();
        fitCamera();
        applyCamera();
    }
    function stopPlayback(opts = {}) {
        const hadPreview = !!previewState;
        previewState = null;
        if (!playbackRun) {
            if (hadPreview) {
                // 清定格预览并归还沙盘视图/常规状态（关闭剧场或退出预览时调用）
                restoreAfterPlayback();
                restoreSandboxCamera();
                setStatus('舞台就绪 · 已恢复沙盘视图', 'normal');
                return true;
            }
            return false;
        }
        const run = playbackRun;
        playbackRun = null;
        playbackToken++;
        if (run.timer) { try { clearTimeout(run.timer); } catch (_) {} run.timer = 0; }
        if (opts.silent !== true) {
            if (run.handlers && run.handlers.keepStageCameraOnEnd === true) {
                // 剧场里手动停止：停在当前拍姿势与近景机位，方便继续改分镜/定格
                stageCam.inited = false;
                applyStageCamera(0, true);
                setStatus(`⏸ 已暂停于 ${run.idx + 1}/${run.steps.length}${run.steps[run.idx] && run.steps[run.idx].label ? ' · ' + run.steps[run.idx].label : ''}`, 'normal');
            } else {
                restoreAfterPlayback();
                restoreSandboxCamera();
                setStatus('舞台就绪 · 已恢复沙盘视图', 'normal');
            }
            try { run.handlers && run.handlers.onDone && run.handlers.onDone(); } catch (_) {}
        }
        return true;
    }
    function playScene(script, handlers = {}, opts = {}) {
        if (!lastCurrentView) return false;
        if (playbackRun) {
            if (playbackRun.timer) { try { clearTimeout(playbackRun.timer); } catch (_) {} }
            playbackRun = null;
            playbackToken++;
        }
        previewState = null;
        const steps = Array.isArray(script) ? script : ((script && script.steps) || []);
        if (!steps.length) return false;
        const startIdx = Math.max(0, Math.min(steps.length - 1, Math.round(Number(opts && opts.startIndex) || 0)));
        const token = ++playbackToken;
        playbackRun = { token, steps, idx: startIdx - 1, timer: 0, handlers: handlers || {}, baseView: lastCurrentView };
        if (stageCam.on || stageCam.mode === 'fp') {
            if (fp.on && fp.manual) {
                // 保持手动的第一人称，不开舞台机位；仍走 stageFocusFromStep 只是让第一人称镜头自动看说话人
                stageCam.on = false;
                syncContainerStageClass();
            } else {
                stageCam.on = true;
                if (fp.on && stageCam.mode !== 'fp') setFirstPerson(false);
                syncContainerStageClass();
            }
        }
        setStatus(`▶ 场景播放 ${startIdx + 1}/${steps.length}`, 'ok');
        const next = () => {
            if (disposed || !playbackRun || playbackRun.token !== token) return;
            const run = playbackRun;
            const i = run.idx + 1;
            if (i >= run.steps.length) {
                playbackRun = null;
                playbackToken++;
                if (run.timer) { try { clearTimeout(run.timer); } catch (_) {} run.timer = 0; }
                previewState = null;
                if (run.handlers && run.handlers.keepStageCameraOnEnd === true) {
                    // 剧场播完：定格在最后一步的角色姿势与近景镜头上，不弹回沙盘导致人物散开/机位跳走
                    const lastStep = run.steps[Math.max(0, run.steps.length - 1)] || {};
                    if (stageCam.on) { stageCam.inited = false; applyStageCamera(0, true); }
                    setStatus(`⏸ 播放结束（共 ${run.steps.length} 拍）${lastStep.label ? ' · ' + lastStep.label : ''}`, 'normal');
                } else {
                    restoreAfterPlayback();
                    restoreSandboxCamera();
                    setStatus('舞台就绪 · 本轮播放完毕', 'ok');
                }
                try { run.handlers && run.handlers.onDone && run.handlers.onDone(); } catch (_) {}
                return;
            }
            run.idx = i;
            const step = run.steps[i] || {};
            playbackRun.moveMs = Math.max(500, Number(step.moveMs) || (step.kind === 'move' ? 1800 : 1500));
            try {
                if (Array.isArray(step.actors) && step.actors.length) {
                    syncActors(step.actors, map3d.avatarMode === 'simple' ? 'simple' : 'vrm', { snap: !!step.snap });
                }
                if (step.roomId) setCurrentRoom(step.roomId);
                if (stageCam.on || stageCam.mode === 'fp') stageFocusFromStep(step, i === startIdx || step.kind === 'move');
            } catch (err) {
                // 单拍执行异常不能掐死整条播放定时器，否则会出现「按钮弹回、状态停在 X/16、镜头卡在黑屏位」
                console.warn('[map3d] 播放第 ' + (i + 1) + ' 拍异常：', err);
            }
            if (!playbackRun || playbackRun.token !== token) return;
            setStatus(playStepStatus(run), 'ok');
            try { run.handlers && run.handlers.onStep && run.handlers.onStep(step, i, run.steps.length); } catch (_) {}
            const dur = Math.max(350, Number(step.duration) || 3000);
            run.timer = setTimeout(next, dur);
        };
        next();
        return true;
    }
    // 定格预览某一步：停掉自动计时，立即把舞台摆到该步的位置/动作/镜头并停住，供改完分镜立刻看效果
    function previewStep(step, opts = {}) {
        if (!step) return false;
        if (playbackRun) {
            const run = playbackRun;
            playbackRun = null;
            playbackToken++;
            if (run.timer) { try { clearTimeout(run.timer); } catch (_) {} run.timer = 0; }
            // 通知被定格打断的播放方（例如小窗「播放此轮」）及时把按钮刷回非播放态，不留残留
            try { if (run.handlers && typeof run.handlers.onInterrupt === 'function') run.handlers.onInterrupt(); } catch (_) {}
        }
        previewState = {
            idx: Math.max(0, Number(opts.index) || 0),
            total: Math.max(1, Number(opts.total) || 1),
            step,
        };
        if (opts.useStageCamera !== false) {
            stageCam.on = true;
            syncContainerStageClass();
        }
        if (Array.isArray(step.actors) && step.actors.length) {
            syncActors(step.actors, map3d.avatarMode === 'simple' ? 'simple' : 'vrm', { snap: opts.snap !== false });
        }
        if (step.roomId) setCurrentRoom(step.roomId);
        playbackRun && (playbackRun.moveMs = 900);
        if (stageCam.on || stageCam.mode === 'fp') stageFocusFromStep(step, true);
        if (stageCam.on) applyStageCamera(0, true);
        setStatus(`⏸ 定格预览 ${previewState.idx + 1}/${previewState.total}${step.label ? ' · ' + step.label : ''}`, 'ok');
        return true;
    }
    function updatePlaybackSteps(nextSteps) {
        if (!Array.isArray(nextSteps) || !nextSteps.length) return false;
        if (!playbackRun) return false;
        playbackRun.steps = nextSteps;
        if (playbackRun.idx >= nextSteps.length) playbackRun.idx = nextSteps.length - 1;
        return true;
    }
    function getPlaybackInfo() {
        if (previewState) {
            const st = previewState.step || {};
            return {
                idx: previewState.idx, total: previewState.total, kind: st.kind || '',
                label: st.label || '', caption: st.caption || '', roomId: st.roomId || '', preview: true,
            };
        }
        if (!playbackRun) return null;
        const st = playbackRun.steps[playbackRun.idx] || null;
        return {
            idx: playbackRun.idx,
            total: playbackRun.steps.length,
            kind: st ? st.kind : '',
            label: st ? (st.label || '') : '',
            caption: st ? (st.caption || '') : '',
            roomId: st ? (st.roomId || '') : '',
            preview: false,
        };
    }

    function dispose() {
        disposed = true;
        if (playbackRun) {
            if (playbackRun.timer) { try { clearTimeout(playbackRun.timer); } catch (_) {} }
            playbackRun = null;
        }
        playbackQueuedView = null;
        try { cancelAnimationFrame(rafId); } catch (_) {}
        try { if (viewTimer) clearTimeout(viewTimer); } catch (_) {}
        viewTimer = 0; pendingView = null;
        try { window.removeEventListener('pointerup', endDrag); } catch (_) {}
        try { window.removeEventListener('pointercancel', endDrag); } catch (_) {}
        try { window.removeEventListener('blur', clearDrag); } catch (_) {}
        for (const slot of Array.from(actorSlots.values())) removeSlot(slot);
        actorSlots.clear();
        for (const { el } of roomLabelPairs) if (el && el.parentNode) el.parentNode.removeChild(el);
        roomLabelPairs.length = 0;
        disposeChildren(envGroup);
        while (worldRoot.children.length) worldRoot.remove(worldRoot.children[0]);
        try { renderer.dispose(); } catch (_) {}
        try { if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement); } catch (_) {}
    }

    function resetCamera() {
        if (stageCam.on) { stageCam.yawOffset = 0; stageCam.pitchOffset = 0; stageCam.distScale = 1; applyStageCamera(0, true); return; }
        if (fp.on) { fp.inited = false; fp.fov = 58; fp.pitch = -0.04; fp.manualUntil = 0; applyCamera(); return; }
        if (follow.on) {
            const slot = selfSlot();
            if (slot) follow.yaw = slot.group.rotation.y + Math.PI;
            follow.pitch = 0.32; follow.dist = 3.6;
            updateFollowCamera(0, true);
            return;
        }
        cam.theta = DEFAULT_THETA; cam.elev = DEFAULT_ELEV; fitCamera();
    }
    function fitPanorama() {
        if (fp.on) {
            if (fp.manual) { resetCamera(); return; }
            setFirstPerson(false);
        }
        if (follow.on) { follow.on = false; follow.inited = false; }
        if (stageCam.on) { stageCam.on = false; stageCam.autoFp = false; syncContainerStageClass(); }
        cam.theta = DEFAULT_THETA; cam.elev = DEFAULT_ELEV; fitCamera();
    }
    function setFirstPerson(on, opts = {}) {
        const next = on !== false;
        if (fp.on === next) {
            if (next) fp.manual = !(opts && opts.fromStage);
            return fp.on;
        }
        fp.on = next;
        fp.manual = next && !(opts && opts.fromStage);
        fp.inited = false;
        dragState = null;
        try { syncViewModeClasses(); } catch (_) {}
        if (fp.on) {
            if (follow.on) { follow.on = false; follow.inited = false; }
            if (stageCam.on && !(opts && opts.fromStage)) { stageCam.on = false; syncContainerStageClass(); }
            if (stageCam.on) syncContainerStageClass();
            const slot = selfSlot();
            if (slot) {
                // 进入第一人称时如果同房有人，先自然看向对方；对方开口时再自动对准说话人
                const partner = partnerSlotFor(slot, fp.lookTarget, false);
                if (partner) fp.lookTarget = partner.name;
                fp.autoLook = true;
                fp.manualUntil = 0;
                setStatus(`第一人称 · ${slot.name} · 拖动转视角 / 滚轮调视野`);
            } else {
                setStatus('第一人称：等待你的角色上台', 'err');
            }
        } else {
            restoreSelfFromFirstPerson();
            refreshVrmStatus();
        }
        applyCamera();
        return fp.on;
    }
    function setThirdPersonFollow(on, opts = {}) {
        const next = on !== false;
        if (follow.on === next) return follow.on;
        follow.on = next;
        dragState = null;
        if (follow.on) {
            if (fp.on) setFirstPerson(false);
            if (stageCam.on) { stageCam.on = false; stageCam.autoFp = false; syncContainerStageClass(); }
            follow.inited = false;
            follow.pitch = 0.32;
            follow.dist = 3.6;
            const slot = selfSlot();
            follow.yaw = slot ? (slot.group.rotation.y + Math.PI) : Math.PI;
            if (slot) setStatus(`第三人称跟随 · ${slot.name} · 拖动绕视角 / 滚轮调距离`);
            else setStatus('第三人称跟随：等待你的角色上台', 'err');
            updateFollowCamera(0, true);
        } else {
            follow.inited = false;
            refreshVrmStatus();
            if (!fp.on && !stageCam.on) applyCamera();
        }
        return follow.on;
    }
    tick();
    return {
        setDom,
        setView,
        setCurrentRoom,
        resetCamera,
        fitPanorama,
        toggleFirstPerson: () => setFirstPerson(!fp.on),
        setFirstPerson,
        isFirstPerson: () => fp.on,
        toggleThirdPersonFollow: () => setThirdPersonFollow(!follow.on),
        setThirdPersonFollow,
        isThirdPersonFollow: () => follow.on,
        setStageCamera,
        getStageCamera,
        previewStep,
        updatePlaybackSteps,
        playScene,
        stopPlayback,
        isPlaying: () => !!playbackRun,
        getPlaybackInfo,
        reloadVrm,
        dispose,
        getStatus: () => ({ text: statusText, tone: statusTone }),
        getDebug: () => ({
            viewW, viewH, cw: container && container.clientWidth, ch: container && container.clientHeight,
            bufW: canvas.width, bufH: canvas.height, connected: canvas.isConnected,
            playing: !!playbackRun,
            playback: getPlaybackInfo(),
            stageCam: getStageCamera(),
            firstPerson: fp.on, firstPersonManual: !!fp.manual, fpYaw: +fp.yaw.toFixed(2), fpPitch: +fp.pitch.toFixed(2), fpFov: fp.fov,
            fpLookTarget: fp.lookTarget || '',
            thirdPersonFollow: follow.on, followYaw: +follow.yaw.toFixed(2), followPitch: +follow.pitch.toFixed(2), followDist: +follow.dist.toFixed(2),
            followPos: camera.position.toArray().map(v => +v.toFixed(2)),
            pair: pairActive ? { action: pairActive.action, label: pairActive.label, fName: pairActive.fName, mName: pairActive.mName, headH: pairActive.headH } : null,
            self: selfSlot() ? { name: selfSlot().name, eye: [selfSlot().group.position.x, selfSlot().group.position.y + 1.48, selfSlot().group.position.z].map(v => +v.toFixed(2)) } : null,
            engines: Array.from(actorSlots.values()).filter(s => s.engine && s.loaded).map(s => {
                const d = s.engine.getDebug();
                return { name: s.name, state: d.state, overlays: d.overlays.map(o => `${o.id}:${o.weight}`), speaking: d.speaking };
            }),
        }),
        getCanvas: () => renderer.domElement,
    };
}