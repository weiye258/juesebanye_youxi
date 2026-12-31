// HUD 户型图 · 房间/人物匹配与在场分布（P3 从 hudmap.js 拆出）
import { resolveHudHomeMapConfig } from './config.js';

export function matchRoom(location, rooms) {
    const loc = String(location || '').trim().toLowerCase();
    if (!loc) return null;
    let best = null;
    let bestScore = 0;
    for (const r of rooms) {
        const keys = [r.name, ...(r.keywords || [])];
        for (const k of keys) {
            const key = String(k || '').trim().toLowerCase();
            if (!key) continue;
            let score = 0;
            if (loc === key) score = 1000 + key.length;
            else if (key.length >= 2 && (loc.includes(key) || key.includes(loc))) score = key.length * 10;
            if (score > bestScore) { best = r; bestScore = score; }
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

// 玩家自己落在哪间房：以 hud.chars 里玩家档案的真实位置为准，避免 active.location 没跟上时玩家被钉在旧房间。
export function resolveSelfRoom(state, rooms, fallbackRoom) {
    const selfName = String((state && state.playerName) || '你').trim().toLowerCase();
    const selfChar = ((state && state.hud && state.hud.chars) || [])
        .find(c => c && c.name && String(c.name).trim().toLowerCase() === selfName);
    if (selfChar && selfChar.location) {
        const room = matchRoom(selfChar.location, rooms);
        if (room) return room;
    }
    return fallbackRoom || null;
}

export function roomOccupants(state, rooms, currentRoom) {
    const map = new Map(rooms.map(r => [r.id, []]));
    map.unknown = [];
    const selfName = String((state && state.playerName) || '你').trim() || '你';
    const playRoom = resolveSelfRoom(state, rooms, currentRoom);
    if (playRoom) map.get(playRoom.id).push({ name: selfName, self: true, main: true, speech: (state && state.playerSpeech) || '', action: (state && state.playerAction) || '' });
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
        // 玩家自己在 hud.chars 里可能也有一份角色档案（如峰儿），不能和「你」重复画成两个人
        if (key === '你' || key === selfName.toLowerCase()) { seen.add(key); continue; }
        const rawLoc = c.location || npcLocation.get(key) || '';
        const locRoom = matchRoom(rawLoc, rooms);
        // 位置没记录的角色不能默认塞进玩家房间（否则爸爸在客厅也会被画到主卧）；放进「未标位置」提示
        if (locRoom) map.get(locRoom.id).push({ name: String(c.name), self: false, known: true, main: true, speech: c.speech || c.lastSpeech || '', action: c.action || c.status || '', char: c });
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
            // 背景 NPC 不在当前户型里（如楼下夜市）时只忽略，不塞进「未标位置」干扰地图页脚
            seen.add(key);
        }
    }
    return map;
}

// 同房间双人姿势：优先用 NTR 控件里配置的 pairA / pairB（pairA 在前、pairB 在后，即女前男后）；
// 没有配置时退回到「玩家在后、同房另一人在前」。
export function resolveHudPair(occ, state) {
    const list = (occ || []).filter(Boolean);
    if (list.length < 2) return null;
    let pairA = '', pairB = '';
    for (const w of ((state && state.hud && state.hud.widgets) || [])) {
        if (!w) continue;
        const cfg = w.config && typeof w.config === 'object' ? w.config : {};
        const a = String(w.pairA || cfg.pairA || '').trim();
        const b = String(w.pairB || cfg.pairB || '').trim();
        if (a && b) { pairA = a; pairB = b; break; }
    }
    const find = name => (name ? list.find(o => String(o.name || '').trim() === name) : null);
    let front = find(pairA);
    let back = find(pairB);
    let source = 'ntr';
    if (!front || !back || front === back) {
        source = 'auto';
        const selfName = String((state && state.playerName) || '').trim();
        const self = list.find(o => o.self) || (selfName ? find(selfName) : null);
        const other = list.find(o => o !== self) || list[1];
        if (self && other) { front = other; back = self; }
        else { front = list[0]; back = list[1]; }
    }
    return { front, back, source };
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
