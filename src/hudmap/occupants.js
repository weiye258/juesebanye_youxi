// HUD 户型图 · 房间/人物匹配与在场分布（P3 从 hudmap.js 拆出）
import { resolveHudHomeMapConfig } from './config.js';

export function matchRoom(location, rooms) {
    const loc = String(location || '').trim().toLowerCase();
    if (!loc) return null;
    let best = null;
    let bestLen = 0;
    for (const r of rooms) {
        for (const k of (r.keywords || [])) {
            const key = String(k || '').trim().toLowerCase();
            if (!key) continue;
            if (loc.includes(key) && key.length > bestLen) { best = r; bestLen = key.length; }
        }
    }
    if (best) return best;
    if (loc.includes('卧室')) {
        if (/父|母|主卧|爸|妈/.test(loc)) return rooms.find(r => r.id === 'parents') || null;
        return rooms.find(r => r.id === 'mine') || null;
    }
    return null;
}

// 给设置页/剧情插入弹窗/引擎用：按地点名找户型图里的房间（匹配不到返回 null）
export function findHudHomeRoom(settings, location, state) {
    const cfg = resolveHudHomeMapConfig(state, settings);
    return matchRoom(location, cfg.rooms);
}

export function roomOccupants(state, rooms, currentRoom) {
    const map = new Map(rooms.map(r => [r.id, []]));
    map.unknown = [];
    if (currentRoom) map.get(currentRoom.id).push({ name: '你', self: true, speech: (state && state.playerSpeech) || '', action: (state && state.playerAction) || '' });
    const npcLocation = new Map();
    for (const n of ((state && state.world && state.world.npcs) || [])) {
        if (!n || !n.name) continue;
        const key = String(n.name).trim().toLowerCase();
        if (n.location && !npcLocation.has(key)) npcLocation.set(key, String(n.location));
    }
    const seen = new Set();
    for (const c of ((state && state.hud && state.hud.chars) || [])) {
        if (!c || !c.name || c.present === false) continue;
        const key = String(c.name).trim().toLowerCase();
        if (key === '你' && currentRoom) { seen.add(key); continue; }
        const rawLoc = c.location || npcLocation.get(key) || '';
        const locRoom = matchRoom(rawLoc, rooms);
        // 位置没记录的角色不能默认塞进玩家房间（否则爸爸在客厅也会被画到主卧）；放进「未标位置」提示
        if (locRoom) map.get(locRoom.id).push({ name: String(c.name), self: false, known: true, speech: c.speech || c.lastSpeech || '', action: c.action || c.status || '', char: c });
        else map.unknown.push(String(c.name));
        seen.add(key);
    }
    for (const n of ((state && state.world && state.world.npcs) || [])) {
        if (!n || !n.name) continue;
        const key = String(n.name).trim().toLowerCase();
        if (seen.has(key)) continue;
        const room = matchRoom(n.location || '', rooms);
        if (room) {
            map.get(room.id).push({ name: String(n.name), self: false, known: true, npc: true, speech: n.speech || '', action: n.action || '' });
            seen.add(key);
        } else {
            map.unknown.push(String(n.name));
            seen.add(key);
        }
    }
    return map;
}

export function roomView(room, isCurrent, occ, hour) {
    if (isCurrent) return 'open';
    let view = String(room.privacy || 'open');
    if (view === 'auto') {
        if (room.id === 'bath' || room.scene === 'bath') view = 'frosted';
        else if (room.scene === 'kitchen') view = 'half';
        else if (room.scene === 'balcony') view = 'curtain';
        else if (room.scene === 'parents' || room.scene === 'mine' || room.scene === 'toilet') view = 'ajar';
        else view = 'open';
    }
    if ((hour >= 23 || hour < 6) && !occ.length && view === 'open') view = 'dark';
    return view;
}
