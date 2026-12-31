'use strict';

// 模块化地图（房间配件 roomParts + 多套房子 houses）的服务端解析。
// 前端主流程会把已按上下文拼好的扁平 homeMapConfig 传进来；这里是兜底：
// 没传或直接读到控件里存的模块化 JSON 时，按默认房子（或 contextText / fallbackHouseId）拼成扁平结构。

function parseRaw(raw) {
    if (!raw) return null;
    try {
        const obj = typeof raw === 'string' ? JSON.parse(raw) : raw;
        return (obj && typeof obj === 'object') ? obj : null;
    } catch (_) {
        return null;
    }
}

function textList(v) {
    if (Array.isArray(v)) return v.map(x => String(x == null ? '' : x).trim()).filter(Boolean);
    return String(v == null ? '' : v).split(/[,，、;；\r\n]+/).map(x => x.trim()).filter(Boolean);
}

function pickHouseByText(houses, text) {
    const s = String(text || '');
    if (!s.trim()) return '';
    const lower = s.toLowerCase();
    let bestId = '', bestPos = -1, bestLen = 0;
    for (const h of (Array.isArray(houses) ? houses : [])) {
        if (!h || !h.id) continue;
        const terms = new Set([h.name, ...(Array.isArray(h.keywords) ? h.keywords : []), h.id]
            .map(x => String(x == null ? '' : x).trim()).filter(Boolean));
        for (const term of terms) {
            const t = term.toLowerCase();
            if (!t) continue;
            if (t.length < 2 && !(Array.isArray(h.keywords) && h.keywords.includes(term))) continue;
            const idx = lower.lastIndexOf(t);
            if (idx > bestPos || (idx === bestPos && idx >= 0 && term.length > bestLen)) {
                bestId = h.id; bestPos = idx; bestLen = term.length;
            }
        }
    }
    return bestPos >= 0 ? bestId : '';
}

function resolveObject(obj, opts) {
    if (!obj || typeof obj !== 'object') return null;
    if (!Array.isArray(obj.houses) || !obj.houses.length) return obj;
    // 前端已经按上下文拼好的扁平配置（带 activeHouseId 且 rooms 是当前生效房子）：直接使用，别又按默认房子重拼
    if (Array.isArray(obj.rooms) && obj.rooms.length && obj.activeHouseId
        && obj.houses.some(h => h && String(h.id) === String(obj.activeHouseId))) {
        return obj;
    }
    const roomParts = Array.isArray(obj.roomParts) ? obj.roomParts : [];
    const partMap = new Map(roomParts.filter(p => p && p.id).map(p => [String(p.id), p]));
    const houses = obj.houses.filter(h => h && typeof h === 'object');
    if (!houses.length) return obj;
    const ctxText = opts && opts.contextText != null ? String(opts.contextText) : '';
    const fallbackId = opts && opts.fallbackHouseId ? String(opts.fallbackHouseId) : '';
    const picked = pickHouseByText(houses, ctxText);
    const defaultHouse = houses.find(h => h.default) || houses[0];
    const house = houses.find(h => String(h.id) === picked)
        || (fallbackId ? houses.find(h => String(h.id) === fallbackId) : null)
        || defaultHouse;
    const usedIds = new Set();
    const rooms = (Array.isArray(house.rooms) ? house.rooms : []).map((pl, i) => {
        if (!pl || typeof pl !== 'object') return null;
        const part = partMap.get(String(pl.part || '')) || {};
        let id = String(pl.id || pl.part || part.id || `room_${i + 1}`).trim() || `room_${i + 1}`;
        if (usedIds.has(id)) { let n = 2; while (usedIds.has(`${id}_${n}`)) n++; id = `${id}_${n}`; }
        usedIds.add(id);
        const r = {
            id,
            name: String(pl.name || part.name || id),
            scene: String(part.scene || pl.scene || ''),
            privacy: String(part.privacy || pl.privacy || 'open'),
            privacyLabel: String(part.privacyLabel != null ? part.privacyLabel : (pl.privacyLabel || '')),
            keywords: Array.isArray(part.keywords) && part.keywords.length ? part.keywords : (Array.isArray(pl.keywords) ? pl.keywords : []),
            peek: String(part.peek != null && part.peek !== '' ? part.peek : (pl.peek || '')),
            sound: String(part.sound != null && part.sound !== '' ? part.sound : (pl.sound || '')),
            light: ['on', 'dim', 'off'].includes(String(pl.light || '')) ? String(pl.light) : 'on',
        };
        for (const k of ['x', 'y', 'w', 'h', 'floor', 'x3d', 'y3d']) {
            if (pl[k] != null && Number.isFinite(Number(pl[k]))) r[k] = Number(pl[k]);
        }
        return r;
    }).filter(Boolean);
    if (!rooms.length) return obj;
    const roomSet = new Set(rooms.map(r => r.id));
    let doors = Array.isArray(house.doors) ? house.doors.filter(d => d && d.a && d.b) : [];
    if (!doors.length && house.autoDoors) {
        // 简化自动门：按房间顺序首尾相连（前端保存前会自动排版并生成更准确的门）
        doors = [];
        for (let i = 1; i < rooms.length; i++) {
            doors.push({ id: `auto_door_${i}`, a: rooms[i - 1].id, b: rooms[i].id, state: 'closed', label: '' });
        }
    }
    const emitters = (Array.isArray(house.emitters) && house.emitters.length
        ? house.emitters
        : (Array.isArray(obj.emitters) ? obj.emitters : [])).filter(e => e && e.room && roomSet.has(String(e.room)));
    return {
        ...obj,
        title: String(house.name || obj.title || ''),
        subtitle: String(house.subtitle != null ? house.subtitle : (obj.subtitle || '')),
        activeHouseId: house.id,
        activeHouseName: house.name,
        rooms,
        doors,
        peepPoints: Array.isArray(house.peepPoints) ? house.peepPoints : [],
        occluders: Array.isArray(house.occluders) ? house.occluders : [],
        emitters,
    };
}

function resolveMapConfig(raw, opts) {
    const obj = parseRaw(raw);
    if (!obj) return null;
    return resolveObject(obj, opts);
}

function mapRoomNames(raw, opts) {
    const obj = resolveMapConfig(raw, opts);
    if (!obj || !Array.isArray(obj.rooms)) return [];
    const out = [];
    for (const r of obj.rooms) {
        const name = String(r && (r.name || r.id) || '').trim();
        if (name && !out.includes(name)) out.push(name);
    }
    return out;
}

module.exports = { parseRaw, resolveObject, resolveMapConfig, mapRoomNames, pickHouseByText, textList };
