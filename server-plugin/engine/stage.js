// 场景舞台（服务端）：与前端 src/hudmap/stage.js 同一套站位/视野规则。
// 默认数据在 scene-stages.js（由前端 DEFAULT_SCENE_STAGES 同步生成）；会话可用 homeMapConfig.sceneStages 覆盖。
const DEFAULT_SCENE_STAGES = require('./scene-stages.js');

const clamp = (v, d, lo, hi) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d;
};
const str = (v, d, n) => String(v == null ? d : v).slice(0, n);

function normCover(c, i, covers) {
    if (!c || typeof c !== 'object') return null;
    const r = Array.isArray(c.rect) ? c.rect.map(Number) : [Number(c.rx), Number(c.ry), Number(c.rw), Number(c.rh)];
    if (r.length < 4 || r.some(v => !Number.isFinite(v))) return null;
    const kind = ['sofa', 'blanket', 'glass', 'wardrobe', 'furniture'].includes(String(c.kind)) ? String(c.kind) : 'furniture';
    return {
        id: str(c.id, `cover_${i + 1}`, 32),
        name: str(c.name, '遮挡物', 20),
        kind,
        rect: [clamp(r[0], 0.2, 0, 1), clamp(r[1], 0.3, 0, 1), clamp(r[2], 0.2, 0.01, 1), clamp(r[3], 0.2, 0.01, 1)],
        level: kind === 'glass' ? 'blurred' : (['partial', 'blurred', 'silhouette'].includes(String(c.level)) ? String(c.level) : 'partial'),
        visClarity: clamp(c.visClarity, kind === 'glass' ? 0.25 : 0.5, 0, 1),
        partsVisible: Array.isArray(c.partsVisible) ? c.partsVisible.map(String).filter(Boolean).slice(0, 8) : [],
        partsHidden: Array.isArray(c.partsHidden) ? c.partsHidden.map(String).filter(Boolean).slice(0, 8) : [],
        text: str(c.text || c.note, '', 240),
    };
}

function normAnchor(a, coverIds) {
    if (!a || typeof a !== 'object') return null;
    const cover = a.cover && coverIds.has(String(a.cover)) ? String(a.cover) : '';
    return { rx: clamp(a.rx, 0.5, 0.08, 0.92), ry: clamp(a.ry, 0.6, 0.12, 0.94), cover, face: str(a.face, '', 8) };
}

function normalizeSceneStages(raw) {
    const src = raw && typeof raw === 'object' ? raw : DEFAULT_SCENE_STAGES;
    const out = {};
    for (const key of Object.keys(src)) {
        const s = src[key];
        if (!s || typeof s !== 'object') continue;
        const covers = [];
        const ids = new Set();
        for (const rawC of (Array.isArray(s.covers) ? s.covers : [])) {
            const c = normCover(rawC, covers.length, covers);
            if (!c) continue;
            if (ids.has(c.id)) c.id = `cover_${covers.length + 1}`;
            ids.add(c.id);
            covers.push(c);
        }
        const spots = [];
        for (const rawSp of (Array.isArray(s.spots) ? s.spots : [])) {
            if (!rawSp || typeof rawSp !== 'object') continue;
            const coverId = rawSp.cover && ids.has(String(rawSp.cover)) ? String(rawSp.cover) : '';
            spots.push({
                id: str(rawSp.id, `spot_${spots.length + 1}`, 32),
                label: str(rawSp.label || rawSp.name, `站位${spots.length + 1}`, 16),
                rx: clamp(rawSp.rx, 0.5, 0.08, 0.92),
                ry: clamp(rawSp.ry, 0.6, 0.12, 0.94),
                cover: coverId,
                zone: coverId ? (rawSp.zone === 'front' ? 'front' : 'behind') : 'open',
            });
        }
        out[str(key, '', 24)] = { covers, pair: normAnchor(s.pair, ids), observer: normAnchor(s.observer, ids), spots };
    }
    return out;
}

function sceneStageFor(sceneStages, sceneId) {
    const map = sceneStages && typeof sceneStages === 'object' ? sceneStages : DEFAULT_SCENE_STAGES;
    const key = String(sceneId || '').trim();
    if (map[key]) return map[key];
    if (['guest', 'maid', 'child', 'bedroom'].includes(key) && map.mine) return map.mine;
    return map.mine || { covers: [], pair: null, observer: null, spots: [] };
}

function coverById(stageDef, id) {
    if (!stageDef || !id) return null;
    return (stageDef.covers || []).find(c => c.id === id) || null;
}

function segRectHit(ax, ay, bx, by, r) {
    const [rx, ry, rw, rh] = r;
    let t0 = 0, t1 = 1;
    const dx = bx - ax, dy = by - ay;
    const p = [-dx, dx, -dy, dy];
    const q = [ax - rx, rx + rw - ax, ay - ry, ry + rh - ay];
    for (let i = 0; i < 4; i++) {
        if (Math.abs(p[i]) < 1e-9) {
            if (q[i] < 0) return null;
        } else {
            const t = q[i] / p[i];
            if (p[i] < 0) { if (t > t1) return null; if (t > t0) t0 = t; }
            else { if (t < t0) return null; if (t < t1) t1 = t; }
        }
    }
    return t0 <= t1 ? { t0, t1 } : null;
}

function coversAlongRay(stageDef, a, b) {
    if (!stageDef || !a || !b) return [];
    const out = [];
    for (const c of (stageDef.covers || [])) {
        if (segRectHit(a.rx, a.ry, b.rx, b.ry, c.rect)) out.push(c);
    }
    return out;
}

function resolveStageCover(stageDef, viewerPos, targetPos) {
    if (!stageDef || !targetPos) return null;
    // 只有明确带 cover 的藏身位才被家具遮挡；前景观察位 / 普通空地不会被误判
    return targetPos.cover ? coverById(stageDef, targetPos.cover) : null;
}

function assignSceneStage(sceneStages, sceneId, people, pairInfo) {
    const stageDef = sceneStageFor(sceneStages, sceneId);
    const list = Array.isArray(people) ? people.filter(Boolean) : [];
    const placements = list.map((p, i) => ({ index: i, name: String((p && p.name) || '').trim() }));
    if (!placements.length) return { stageDef, placements: [] };
    const byName = name => placements.find(p => p.name === String(name || '').trim());
    let front = pairInfo && pairInfo.frontName ? byName(pairInfo.frontName) : null;
    let back = pairInfo && pairInfo.backName ? byName(pairInfo.backName) : null;
    if ((!front || !back || front === back) && placements.length >= 2) {
        front = placements[0];
        back = placements[1];
    }
    const used = new Set();
    if (stageDef.pair && front && back && front !== back) {
        const a = stageDef.pair;
        Object.assign(front, { rx: a.rx, ry: a.ry, cover: a.cover, zone: a.cover ? 'behind' : 'open', spotId: 'pair', spotLabel: '双人藏身位', pairRole: 'front', face: 'down' });
        Object.assign(back, { rx: a.rx, ry: a.ry, cover: a.cover, zone: a.cover ? 'behind' : 'open', spotId: 'pair', spotLabel: '双人藏身位', pairRole: 'back', face: 'down' });
        used.add(front.index); used.add(back.index);
    }
    const rest = placements.filter(p => !used.has(p.index));
    const spots = Array.isArray(stageDef.spots) ? stageDef.spots.slice() : [];
    let spotIdx = 0;
    if (stageDef.observer && rest.length) {
        const o = rest.shift();
        const ob = stageDef.observer;
        Object.assign(o, { rx: ob.rx, ry: ob.ry, cover: ob.cover || '', zone: 'front', spotId: 'observer', spotLabel: '前景观察位', observer: true, face: ob.face || 'up' });
    }
    for (const p of rest) {
        const sp = spots[spotIdx++ % Math.max(1, spots.length)];
        if (sp) Object.assign(p, { rx: sp.rx, ry: sp.ry, cover: sp.cover || '', zone: sp.zone || 'open', spotId: sp.id, spotLabel: sp.label, face: '' });
        else Object.assign(p, { rx: 0.18 + (p.index % 4) * 0.18, ry: 0.68 + Math.floor(p.index / 4) * 0.12, cover: '', zone: 'open', spotId: `fallback_${p.index}`, spotLabel: '普通站位', face: '' });
    }
    for (const p of placements) {
        if (p.rx == null) Object.assign(p, { rx: 0.5, ry: 0.7, cover: '', zone: 'open', spotId: 'default', spotLabel: '房间中央', face: '' });
    }
    return { stageDef, placements };
}

module.exports = {
    DEFAULT_SCENE_STAGES,
    normalizeSceneStages,
    sceneStageFor,
    coverById,
    coversAlongRay,
    resolveStageCover,
    assignSceneStage,
};