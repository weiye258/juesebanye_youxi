'use strict';

// 户型物理感知（扮演模式）：
// 地图是前端 HUD 控件里的 homeMapConfig JSON（房间 / 门 / 遮挡物 / 窥视点 / 漏音）。
// 服务端只做确定性计算：
//   1) 谁在哪、哪个角色能看到谁（看到哪些部位）、能听到什么（按听清度漏字）；
//   2) 历史上下文按「能否听到」隔离：听不清的对话用 □ 遮掉，听不到的只剩模糊动静；
//   3) 每个角色只能依据自己的感知行动，不能从全知上下文里知道别人的私聊。

const path = require('path');
let promptPresets = null;
try { promptPresets = require('./prompt-presets'); } catch (_) { /* 单测时允许没有预设文件 */ }

const DEFAULT_HEAR_CLARITY = {
    open: 0.85,
    ajar: 0.62,
    half: 0.5,
    closed: 0.16,
    locked: 0.05,
    wall: 0.1,
    same: 0.96,
};
const DOOR_CLARITY = { open: 0.85, ajar: 0.62, half: 0.5, closed: 0.16, locked: 0.05 };

function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

function parseConfig(raw) {
    if (!raw) return null;
    try {
        const obj = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (!obj || !Array.isArray(obj.rooms) || !obj.rooms.length) return null;
        const rooms = obj.rooms.filter(r => r && r.name).map((r, i) => ({
            id: String(r.id || `room_${i + 1}`),
            name: String(r.name),
            keywords: Array.isArray(r.keywords) ? r.keywords.map(String) : [],
            privacy: String(r.privacy || 'open'),
            peek: String(r.peek || ''),
            sound: String(r.sound || ''),
            light: ['on', 'dim', 'off'].includes(String(r.light || '')) ? String(r.light) : 'on',
        }));
        if (!rooms.length) return null;
        const doors = Array.isArray(obj.doors) ? obj.doors.filter(d => d && d.a && d.b).map((d, i) => ({
            id: String(d.id || `door_${i + 1}`),
            a: String(d.a),
            b: String(d.b),
            state: ['open', 'ajar', 'half', 'closed', 'locked'].includes(String(d.state || '')) ? String(d.state) : 'closed',
            label: String(d.label || ''),
        })) : [];
        const peepPoints = Array.isArray(obj.peepPoints) ? obj.peepPoints.filter(p => p && p.from && p.to).map((p, i) => ({
            id: String(p.id || `peep_${i + 1}`),
            name: String(p.name || p.via || `窥视点${i + 1}`),
            from: String(p.from),
            to: String(p.to),
            via: String(p.via || '门缝'),
            level: ['full', 'partial', 'silhouette', 'sound_only', 'none'].includes(String(p.level || '')) ? String(p.level) : 'partial',
            parts: Array.isArray(p.parts) ? p.parts.map(String).filter(Boolean) : [],
            visible: String(p.visible || ''),
            clarity: Number.isFinite(Number(p.clarity)) ? clamp(Number(p.clarity), 0, 1) : 0.5,
            sound: String(p.sound || ''),
        })) : [];
        const occluders = Array.isArray(obj.occluders) ? obj.occluders.filter(o => o && o.room).map((o, i) => ({
            id: String(o.id || `occ_${i + 1}`),
            room: String(o.room),
            name: String(o.name || '遮挡物'),
            blocks: Array.isArray(o.blocks) ? o.blocks.map(String) : [],
            note: String(o.note || ''),
        })) : [];
        const eff = obj.effects && typeof obj.effects === 'object' ? obj.effects : {};
        const hearClarity = Object.assign({}, DEFAULT_HEAR_CLARITY);
        if (eff.hearClarity && typeof eff.hearClarity === 'object') {
            for (const k of Object.keys(DEFAULT_HEAR_CLARITY)) {
                if (Number.isFinite(Number(eff.hearClarity[k]))) {
                    hearClarity[k] = clamp(Number(eff.hearClarity[k]), 0, 1);
                }
            }
        }
        return {
            rooms, doors, peepPoints, occluders,
            hearMissingChar: String(eff.hearMissingChar || '□').slice(0, 1),
            hearClarity,
        };
    } catch (_) {
        return null;
    }
}

function norm(v) { return String(v == null ? '' : v).trim().toLowerCase(); }

function matchRoom(cfg, location) {
    if (!cfg) return null;
    const loc = norm(location);
    if (!loc) return null;
    let best = null;
    let bestLen = 0;
    for (const r of cfg.rooms) {
        if (norm(r.id) === loc || norm(r.name) === loc) return r;
        for (const k of r.keywords) {
            const key = norm(k);
            if (key && loc.includes(key) && key.length > bestLen) { best = r; bestLen = key.length; }
        }
        if (norm(r.name) && loc.includes(norm(r.name)) && norm(r.name).length > bestLen) { best = r; bestLen = norm(r.name).length; }
    }
    if (best) return best;
    if (loc.includes('卧室') || loc.includes('房间')) {
        if (/父|母|主卧|爸|妈/.test(loc)) return cfg.rooms.find(r => r.id === 'parents') || null;
        return cfg.rooms.find(r => r.id === 'mine') || cfg.rooms.find(r => r.id === 'child') || null;
    }
    if (/浴|洗澡|淋浴/.test(loc)) return cfg.rooms.find(r => r.id === 'bath') || null;
    if (/厕所|卫生间|马桶/.test(loc)) return cfg.rooms.find(r => r.id === 'toilet') || null;
    return null;
}

function collectOccupants(state, cfg) {
    const currentRoom = matchRoom(cfg, (state.active && (state.active.location || state.active.whereYouAre)) || '');
    const list = [];
    const playerName = String((state && state.playerName) || '玩家').trim() || '玩家';
    if (currentRoom) list.push({ name: playerName, isPlayer: true, room: currentRoom.id });
    const npcLoc = new Map();
    for (const n of ((state.world && state.world.npcs) || [])) {
        if (!n || !n.name) continue;
        const k = norm(n.name);
        if (n.location && !npcLoc.has(k)) npcLoc.set(k, String(n.location));
    }
    const seen = new Set([norm(playerName), '你']);
    for (const c of ((state.hud && state.hud.chars) || [])) {
        if (!c || !c.name || c.present === false) continue;
        const k = norm(c.name);
        if (seen.has(k) || k === '__player__') continue;
        const rawLoc = c.location || npcLoc.get(k) || '';
        // 位置没记录的角色不能默认算在玩家房间（否则爸爸在客厅也会被当成在卧室看见一切）
        const room = matchRoom(cfg, rawLoc);
        if (room) list.push({ name: String(c.name), room: room.id, isPlayer: false });
        else list.push({ name: String(c.name), room: '', isPlayer: false, unknown: true });
        seen.add(k);
    }
    for (const n of ((state.world && state.world.npcs) || [])) {
        if (!n || !n.name) continue;
        const k = norm(n.name);
        if (seen.has(k)) continue;
        const room = matchRoom(cfg, n.location || '');
        if (room) list.push({ name: String(n.name), room: room.id, isPlayer: false, npc: true });
        else list.push({ name: String(n.name), room: '', isPlayer: false, npc: true, unknown: true });
        seen.add(k);
    }
    return list;
}

function findDoor(cfg, a, b) {
    return cfg.doors.find(d => (d.a === a && d.b === b) || (d.a === b && d.b === a)) || null;
}

function findPeep(cfg, from, to) {
    return cfg.peepPoints.find(p => p.from === from && p.to === to) || null;
}

function hashPct(ch, i) {
    let h = (2166136261 ^ Math.imul(i + 1, 97)) >>> 0;
    for (const c of Array.from(String(ch))) {
        h ^= c.codePointAt(0) || 0;
        h = Math.imul(h, 16777619) >>> 0;
    }
    return (h >>> 0) % 100;
}

// 按听清度把漏音文本变成「听得到的残句」：听不清的字用 □ 代替，标点保留。
function maskSound(text, clarity, missing) {
    const src = String(text || '').trim();
    if (!src) return '';
    const c = clamp(Number(clarity) || 0, 0, 1);
    if (c >= 0.95) return src;
    const punct = /[，。…—、！？,.!?\s·]/;
    let hidden = 0;
    const out = Array.from(src).map((ch, i) => {
        if (punct.test(ch)) return ch;
        if (hashPct(ch, i) < c * 100) return ch;
        hidden += 1;
        return missing || '□';
    }).join('');
    return hidden ? out : (missing || '□').repeat(Math.min(3, Math.max(1, src.length)));
}

const LEVEL_LABEL = {
    full: '清楚可见',
    partial: '只看得到局部',
    silhouette: '只有模糊剪影',
    sound_only: '看不到，只能听',
    none: '看不见',
};

function doorClarity(cfg, state) {
    if (cfg && cfg.hearClarity && Number.isFinite(Number(cfg.hearClarity[state]))) return clamp(Number(cfg.hearClarity[state]), 0, 1);
    return DOOR_CLARITY[state] != null ? DOOR_CLARITY[state] : 0.08;
}

function wallClarity(cfg) {
    if (cfg && cfg.hearClarity && Number.isFinite(Number(cfg.hearClarity.wall))) return clamp(Number(cfg.hearClarity.wall), 0, 1);
    return 0.1;
}

function sameRoomClarity(cfg) {
    if (cfg && cfg.hearClarity && Number.isFinite(Number(cfg.hearClarity.same))) return clamp(Number(cfg.hearClarity.same), 0, 1);
    return 0.96;
}

function observe(cfg, fromRoomId, targetRoomId, targetRoom, peep) {
    if (fromRoomId === targetRoomId) {
        let level = 'full';
        let via = '同处一室';
        let visible = '同处一室，清楚可见';
        if (targetRoom.light === 'off') {
            level = 'silhouette';
            via = '熄灯的屋子';
            visible = '屋里熄着灯，只能借着窗外微光看见一道轮廓';
        } else if (targetRoom.light === 'dim') {
            level = 'partial';
            via = '昏暗的屋子';
            visible = '屋里光线很暗，只看得清轮廓和局部动作';
        }
        const soundSrc = targetRoom.sound || '低低的动静';
        return { level, via, visible, clarity: sameRoomClarity(cfg), hearText: `（同屋，听得清）${soundSrc}` };
    }
    if (peep) {
        let level = peep.level;
        let via = peep.via || '窥视点';
        let visible = peep.visible || (peep.parts.length ? `只能看到：${peep.parts.join('、')}` : '');
        if (level === 'sound_only' || level === 'none') visible = '';
        const clarity = clamp(Number(peep.clarity) || 0, 0, 1);
        const soundSrc = peep.sound || targetRoom.sound || '隐约的动静';
        return {
            level, via, visible, clarity,
            hearText: level === 'none' && clarity < 0.08 ? '' : maskSound(soundSrc, clarity, cfg.hearMissingChar),
        };
    }
    const door = findDoor(cfg, fromRoomId, targetRoomId);
    if (door) {
        const clarity = doorClarity(cfg, door.state);
        const label = door.label || '门';
        if (door.state === 'open') {
            const visible = `${label}敞开着，能看到${targetRoom.name}的一部分${targetRoom.peek ? '：' + targetRoom.peek : ''}`;
            return { level: 'partial', via: `敞开的${label}`, visible, clarity, hearText: maskSound(targetRoom.sound || '屋里的动静', clarity, cfg.hearMissingChar) };
        }
        if (door.state === 'ajar' || door.state === 'half') {
            const via = door.state === 'ajar' ? `${label}留着门缝` : `${label}半开着`;
            const visible = targetRoom.peek ? `${via}，能看到${targetRoom.name}的一部分：${targetRoom.peek}` : `${via}，只能看到${targetRoom.name}的一部分`;
            return { level: 'partial', via, visible, clarity, hearText: maskSound(targetRoom.sound || '屋里的动静', clarity, cfg.hearMissingChar) };
        }
        return {
            level: 'none', via: `${label}关着`, visible: '', clarity,
            hearText: clarity >= 0.08 ? maskSound(targetRoom.sound || '屋里的动静', clarity, cfg.hearMissingChar) : '',
        };
    }
    const clarity = wallClarity(cfg);
    return {
        level: 'none', via: '隔着墙', visible: '', clarity,
        hearText: clarity >= 0.03 ? maskSound(targetRoom.sound || '隔着墙的模糊动静', clarity, cfg.hearMissingChar) : '',
    };
}

function resolveMapRaw(state, mapCfgRaw) {
    let raw = mapCfgRaw;
    if (!raw && state && state.hud && Array.isArray(state.hud.widgets)) {
        const w = state.hud.widgets.find(x => x && String(x.type || '').toLowerCase() === 'homemap');
        if (w) raw = w.homeMapConfig || (w.config && w.config.homeMapConfig) || '';
    }
    return raw;
}

function buildPerceptionBlock(state, mapCfgRaw, opts = {}) {
    const cfg = parseConfig(resolveMapRaw(state, mapCfgRaw));
    if (!cfg) return '';
    const people = collectOccupants(state, cfg);
    if (!people.length) return '';
    const roomById = new Map(cfg.rooms.map(r => [r.id, r]));
    const rname = id => (roomById.get(id) && roomById.get(id).name) || '未知地点';
    const playerName = String((state && state.playerName) || '玩家').trim() || '玩家';
    const viewerName = opts && opts.viewer ? String(opts.viewer).trim() : '';
    const known = people.filter(p => p.room);
    const unknown = people.filter(p => !p.room);
    const observers = known.filter(p => !p.isPlayer);

    // 单角色视角（群聊里「只以 王建国 的身份回复」）：只给这个角色自己的感知，不泄露别人的位置/内心/感知。
    if (viewerName) {
        const obs = known.find(p => p.name === viewerName);
        const lines = [];
        lines.push('<perception_map>');
        lines.push(`户型物理感知（程序按户型图、门、遮挡物和窥视点算出；这一回合你只扮演「${viewerName}」，只能依据自己的感知行动）：`);
        if (!obs) {
            lines.push(`【你的位置】未知。不要假设自己在任何房间，也不要看见 / 听见别人房间里的内容。`);
            lines.push('</perception_map>');
            return lines.join('\n');
        }
        lines.push(`【你的位置】${viewerName} 在${rname(obs.room)}`);
        const notes = [];
        for (const target of known) {
            if (target.name === viewerName) continue;
            const targetRoom = roomById.get(target.room);
            if (!targetRoom) continue;
            const peep = target.room === obs.room ? null : findPeep(cfg, obs.room, target.room);
            const res = observe(cfg, obs.room, target.room, targetRoom, peep);
            const label = target.isPlayer ? `${playerName}（玩家）` : target.name;
            if (target.room === obs.room) {
                notes.push(`看到${label}也在${rname(obs.room)}：${LEVEL_LABEL[res.level] || res.level}，${res.via}——${res.visible}`);
            } else if (res.level !== 'none' && res.visible) {
                notes.push(`隐约看到${label}：${LEVEL_LABEL[res.level] || res.level}，${res.via}——${res.visible}`);
            } else {
                notes.push(`看不到${label}（不在同一房间，${res.via}）`);
            }
            if (res.hearText) notes.push(`听到${label}那个方向传来：${res.hearText}`);
        }
        if (unknown.length) {
            const otherUnknown = unknown.filter(p => p.name !== viewerName).map(p => p.name);
            if (otherUnknown.length) notes.push(`位置未知：${otherUnknown.join('、')}（不要默认他们就在你身边）`);
        }
        lines.push(`【你此刻的感知】${notes.length ? '\n- ' + notes.join('\n- ') : '周围没有可感知的异常'}`);
        const viewerRule = (promptPresets && typeof promptPresets.tpl === 'function'
            ? promptPresets.tpl('roleplayPerceptionViewerRule', { viewer: viewerName })
            : '') || `规则：以上只属于「${viewerName}」本人的感知。没有看见 / 听见的内容保持不知情（可以起疑、试探，但不能直接知道真相或补全没听清的字）；不同角色的感知不要互相串联。`;
        lines.push(viewerRule);
        lines.push('</perception_map>');
        return lines.join('\n');
    }

    const lines = [];
    lines.push('<perception_map>');
    lines.push('户型物理感知（程序按户型图、门、遮挡物和窥视点算出；每个角色只能依据自己的感知行事：没出现在他的感知里的内容，他不知道、不能反应、不能说出未感知的细节）：');
    let truth = known.map(p => `${p.name}在${rname(p.room)}`).join('；');
    if (unknown.length) truth += `${truth ? '；' : ''}位置未记录：${unknown.map(p => p.name).join('、')}`;
    lines.push(`【真实位置 · 仅叙述者知道，不可告诉未感知的角色】${truth || '暂无位置'}`);
    if (unknown.length) {
        lines.push(`【位置缺失】${unknown.map(p => p.name).join('、')} 的位置还没记录，不要默认把他们放进玩家所在的房间，也不要让他们看见 / 听见玩家房间里的事。如果玩家输入或剧情明确提到某人在某房间（例如“爸爸在客厅”），本回合必须补写 [char: who="角色名" location="房间名"]。`);
    }
    if (!observers.length) {
        lines.push('规则：先补全角色位置；没有位置的角色不参与当前房间的感知。');
        lines.push('</perception_map>');
        return lines.join('\n');
    }
    for (const obs of observers) {
        const notes = [];
        for (const target of known) {
            if (target.name === obs.name) continue;
            const targetRoom = roomById.get(target.room);
            if (!targetRoom) continue;
            const peep = target.room === obs.room ? null : findPeep(cfg, obs.room, target.room);
            const res = observe(cfg, obs.room, target.room, targetRoom, peep);
            if (res.level !== 'none' && res.visible) {
                notes.push(`看到${target.name}（在${rname(target.room)}）：${LEVEL_LABEL[res.level] || res.level}，${res.via}——${res.visible}`);
            } else {
                notes.push(`看不到${target.name}（在${rname(target.room)}，${res.via}）`);
            }
            if (res.hearText) notes.push(`听到${target.name}方向：${res.hearText}`);
        }
        lines.push(`- ${obs.name}（在${rname(obs.room)}）：${notes.length ? notes.join('；') : '周围没有可感知的异常'}`);
    }
    const sharedRule = (promptPresets && typeof promptPresets.tpl === 'function'
        ? promptPresets.tpl('roleplayPerceptionSharedRule', {})
        : '') || '规则：只让角色对上面属于他自己的感知做出反应；不同观察者的感知不要互相串联；没有看见 / 听见的角色应保持不知情（可以起疑、试探，但不能直接知道真相）。若位置未记录的角色被玩家/剧情提到在某房间，先用 [char: who="角色名" location="房间名"] 把他放对位置，不要默认带进玩家房间。';
    lines.push(sharedRule);
    lines.push('</perception_map>');
    return lines.join('\n');
}

// ───────────────────── 扮演模式：按「能否听到」隔离历史上下文 ─────────────────────

function messageText(m) {
    if (!m) return '';
    const c = m.content;
    if (typeof c === 'string') return c;
    if (Array.isArray(c)) return c.map(p => (p && typeof p.text === 'string' ? p.text : '')).join(' ');
    return '';
}

function normalizeForHash(text) {
    // 只保留汉字/字母/数字：对话在写入聊天前会去掉 [main] 等标签、把冒号引号改成全角，必须忽略标点和标签才能对上账本。
    return String(text || '')
        .replace(/\[[^\[\]]*\]/g, '')
        .replace(/旁白/g, '')
        .replace(/[^\u4e00-\u9fa5A-Za-z0-9]/g, '')
        .trim();
}

function hashTurn(text) {
    const s = normalizeForHash(text);
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
    return `${s.length}:${h.toString(36)}`;
}

function isStoryMessage(m) {
    if (!m) return false;
    const role = String(m.role || '').toLowerCase();
    const content = messageText(m).trim();
    if (!content) return false;
    if (role === 'system') return false;
    if (role === 'assistant') return content.length >= 2 && !/^\[(?:Start a new group chat|只以|Write the next)/i.test(content);
    if (role === 'user') {
        if (/^\s*\[choice\s*[:：]/i.test(content)) return true;
        if (/^\s*#/.test(content)) return false;
        if (/推理指令|High risk context|系统提示|system prompt/i.test(content)) return false;
        return content.length <= 1200;
    }
    return false;
}

function detectTargetChar(state, history) {
    if (!Array.isArray(history)) return '';
    const names = new Set();
    for (const c of ((state.hud && state.hud.chars) || [])) if (c && c.name) names.add(String(c.name));
    for (const n of ((state.world && state.world.npcs) || [])) if (n && n.name) names.add(String(n.name));
    for (const m of ((state.roster && state.roster.members) || [])) if (m && m.name) names.add(String(m.name));
    let found = '';
    for (let i = history.length - 1; i >= 0; i--) {
        const m = history[i];
        if (!m || String(m.role || '').toLowerCase() !== 'system') continue;
        const c = messageText(m);
        const a = /只以\s*["“「『]?([^\s"”」』]+?)["”」』]?\s*的身份/.exec(c);
        const b = /\[Write the next reply only as\s+([^\].]+?)\.?\]/i.exec(c);
        const name = a ? a[1].trim() : (b ? b[1].trim() : '');
        if (name && names.has(name)) { found = name; break; }
    }
    return found;
}

function inferSceneRoom(cfg, text) {
    const src = String(text || '');
    const times = [...src.matchAll(/\[time\b[^\]]*location\s*=\s*["“']([^"”']+)["”']/gi)];
    for (let i = times.length - 1; i >= 0; i--) {
        const r = matchRoom(cfg, times[i][1]);
        if (r) return r.id;
    }
    const locs = [...src.matchAll(/location\s*=\s*["“']([^"”']+)["”']/gi)];
    for (let i = locs.length - 1; i >= 0; i--) {
        const r = matchRoom(cfg, locs[i][1]);
        if (r) return r.id;
    }
    // 旧消息没有标签时，只认文本中出现的房间名 / 关键词；找不到就当作隔着墙。
    for (const r of cfg.rooms) {
        if (r.name && src.includes(r.name)) return r.id;
        for (const k of r.keywords) {
            if (k && k.length >= 2 && src.includes(k)) return r.id;
        }
    }
    return '';
}

function findLedgerTurn(turns, content) {
    if (!Array.isArray(turns) || !turns.length) return null;
    const key = hashTurn(content);
    for (let i = turns.length - 1; i >= 0; i--) {
        const t = turns[i];
        if (!t) continue;
        if (t.key && t.key === key) return t;
        if (t.preview) {
            const p = normalizeForHash(t.preview);
            const c = normalizeForHash(content);
            // 聊天正文会把 [shy] 转成「（羞涩）」等，开头差几个字时用中段/尾段兜底匹配。
            if (p.length >= 16) {
                if (c.includes(p.slice(0, 80))) return t;
                if (p.length > 30 && c.includes(p.slice(10, 70))) return t;
                if (p.length > 50 && c.includes(p.slice(-60))) return t;
            }
        }
    }
    return null;
}

function accessForChar(name, role, content, ledger, cfg, currentRooms, roomById) {
    if (!name) return 1;
    if (ledger) {
        if (Array.isArray(ledger.participants) && ledger.participants.includes(name)) return 1;
        const from = (ledger.charRooms && ledger.charRooms[name]) || '';
        const to = ledger.room || '';
        if (from && to) {
            if (from === to) return 1;
            const tr = roomById.get(to);
            if (tr) {
                const peep = findPeep(cfg, from, to);
                return observe(cfg, from, to, tr, peep).clarity;
            }
        }
        return wallClarity(cfg);
    }
    // 旧消息没有逐回合记录：出现在旁白里的角色算在场，否则按当前房间 + 文本推断房间算听清度。
    if (role === 'assistant' && content.includes(name)) return 1;
    const to = inferSceneRoom(cfg, content);
    const from = currentRooms[name] || '';
    if (from && to) {
        if (from === to) return 1;
        const tr = roomById.get(to);
        if (tr) {
            const peep = findPeep(cfg, from, to);
            return observe(cfg, from, to, tr, peep).clarity;
        }
    }
    return wallClarity(cfg);
}

function compressMaskedForPrompt(text) {
    // 大量连续的 □ 压成「□…」减少重复 token；保留漏字感与没被遮住的残字。
    return String(text || '')
        .replace(/□{2,}/g, m => '□□…')
        .replace(/\s+/g, ' ')
        .trim();
}

function maskForPrompt(text, clarity, missing) {
    const masked = maskSound(text, clarity, missing);
    return masked.length > 1400 ? masked.slice(0, 1400) + '…' : masked;
}

function maskContentForPrompt(content, clarity, missing) {
    // [choice: …] 的格式保留，只把里面的选项文字按听清度漏字。
    const choiceHit = /^(\s*\[choice\s*[:：]\s*)([\s\S]*?)(\]\s*)$/i.exec(String(content || ''));
    if (choiceHit) return `${choiceHit[1]}${maskForPrompt(choiceHit[2], clarity, missing)}${choiceHit[3]}`;
    return maskForPrompt(content, clarity, missing);
}

function filterRoleplayHistory(state, history, mapCfgRaw, opts = {}) {
    if (!state || state.mode !== 'roleplay' || !Array.isArray(history)) return { history, meta: null, viewer: '' };
    const cfg = parseConfig(resolveMapRaw(state, mapCfgRaw));
    if (!cfg) return { history, meta: null, viewer: '' };
    const playerName = String((state && state.playerName) || '玩家').trim() || '玩家';
    const people = collectOccupants(state, cfg);
    const roomById = new Map(cfg.rooms.map(r => [r.id, r]));
    const currentRooms = {};
    for (const p of people) if (p.name) currentRooms[p.name] = p.room || '';
    const playerRoom = (people.find(p => p.isPlayer) || {}).room || '';
    const present = people.filter(p => !p.isPlayer && p.room && playerRoom && p.room === playerRoom).map(p => p.name);
    const narratorMode = !!opts.narratorMode;
    const viewer = narratorMode ? '' : (opts.ignoreGroupNudge ? '' : detectTargetChar(state, history));
    const audience = viewer ? [viewer] : (present.length ? [playerName, ...present] : [playerName]);
    const audienceNpcs = narratorMode ? [] : audience.filter(n => n !== playerName);
    const missing = cfg.hearMissingChar || '□';
    const turns = (state.roleplayMemory && Array.isArray(state.roleplayMemory.turns)) ? state.roleplayMemory.turns : [];
    // 旁白模式：完整历史不砍，只为在场每个角色单独生成「他实际听到的历史」。
    const knowledge = narratorMode && present.length ? Object.fromEntries(present.map(n => [n, []])) : null;

    let changed = 0, maskedCount = 0, hiddenCount = 0;
    let lastUserIdx = -1;
    for (let i = history.length - 1; i >= 0; i--) {
        if (history[i] && String(history[i].role || '').toLowerCase() === 'user') { lastUserIdx = i; break; }
    }

    const out = [];
    for (let idx = 0; idx < history.length; idx++) {
        const m = history[idx];
        if (!m) { continue; }
        const role = String(m.role || '').toLowerCase();
        const rawContent = messageText(m);
        // 防御性清理：即使前端没清掉上一轮注入的感知卡，也不让它作为历史再发给模型。
        if (role === 'system' && /<perception_map>|<context_isolation>|【真实位置 · 仅叙述者知道|^登场的群聊角色：/m.test(rawContent)) continue;
        if (!isStoryMessage(m)) { out.push(m); continue; }
        // 玩家最新一条输入是「现在正在说的话/做的事」，保持原文发给模型。
        if (idx === lastUserIdx && role === 'user') { out.push(m); continue; }
        const content = rawContent;
        let ledger = findLedgerTurn(turns, content);
        if (!ledger && idx + 1 < history.length && isStoryMessage(history[idx + 1])) {
            const nextContent = messageText(history[idx + 1]);
            if (role === 'user') ledger = findLedgerTurn(turns, nextContent);
        }
        if (narratorMode) {
            // 旁白 / 主持生成：历史原文完整保留，避免旁白自己失忆；角色知识另按听觉算。
            out.push(m);
            if (knowledge) {
                for (const who of Object.keys(knowledge)) {
                    const c = accessForChar(who, role, content, ledger, cfg, currentRooms, roomById);
                    // 旁白历史里已经有原文：听得清 / 在场的消息不再重复写进角色卡，只列「听不清 / 听不到」的例外。
                    if (c >= 0.95) continue;
                    let text;
                    if (c < 0.03) text = '〔听不到任何内容〕';
                    else text = compressMaskedForPrompt(maskContentForPrompt(content, c, missing));
                    knowledge[who].push({ clarity: c, text });
                }
            }
            continue;
        }
        if (!audienceNpcs.length) { out.push(m); continue; }
        let minClarity = 1;
        for (const who of audienceNpcs) {
            const c = accessForChar(who, role, content, ledger, cfg, currentRooms, roomById);
            if (c < minClarity) minClarity = c;
        }
        if (minClarity >= 0.95) { out.push(m); continue; }
        let nextContent;
        if (minClarity < 0.03) {
            nextContent = `〔隔着墙的模糊动静，听不清任何内容〕`;
            hiddenCount += 1;
        } else {
            nextContent = maskContentForPrompt(content, minClarity, missing);
            maskedCount += 1;
        }
        changed += 1;
        if (typeof m.content === 'string') out.push(Object.assign({}, m, { content: nextContent }));
        else out.push(Object.assign({}, m, { content: [{ type: 'text', text: nextContent }] }));
    }

    if (knowledge) {
        // 只保留最近的例外，限制每人和总长度，避免把整段历史再抄一遍撑大提示词。
        for (const who of Object.keys(knowledge)) {
            const all = knowledge[who];
            const kept = [];
            let total = 0;
            let omitted = 0;
            for (let i = all.length - 1; i >= 0; i--) {
                const e = all[i];
                const text = e.text.length > 220 ? e.text.slice(0, 220) + '…' : e.text;
                if (kept.length >= 6 || total + text.length > 700) { omitted += 1; continue; }
                kept.unshift({ clarity: e.clarity, text });
                total += text.length;
            }
            if (omitted > 0) kept.unshift({ clarity: 0.5, text: `〔更早还有 ${omitted} 段没听清/没听到，已省略〕` });
            knowledge[who] = kept;
        }
    }
    const meta = {
        mode: narratorMode ? 'narrator' : 'character',
        viewer: viewer || '',
        audience,
        present,
        playerRoom: (roomById.get(playerRoom) && roomById.get(playerRoom).name) || '',
        missingChar: missing,
        changed, masked: maskedCount, hidden: hiddenCount,
        knowledge,
    };
    return { history: out, meta, viewer };
}

function buildContextIsolationBlock(state, mapCfgRaw, meta) {
    if (!meta) return '';
    const playerName = String((state && state.playerName) || '玩家').trim() || '玩家';
    // 旁白 / 主持生成：完整历史保留给旁白维持连续性，另外只列在场角色「没听清/没听到」的历史例外（带 □ 漏字）。
    if (meta.mode === 'narrator') {
        if (!meta.knowledge) return '';
        const anyExceptions = Object.values(meta.knowledge).some(list => Array.isArray(list) && list.length);
        if (!anyExceptions) return '';
        const lines = ['<context_isolation>'];
        const narratorRule = (promptPresets && typeof promptPresets.tpl === 'function'
            ? promptPresets.tpl('roleplayNarratorContextRule', {})
            : '') || '旁白保留完整剧情历史只用于维持叙事连续性；下面只列出每个在场角色「没听清/没听到」的历史例外，其余历史他都在场或听得清。写该角色时只能使用完整历史中他实际听到的部分；例外里的 □ 是没听清的字，不能补全；完全听不到的内容他不知道。';
        lines.push(String(narratorRule).trim());
        lines.push(`- 当前旁白完整历史已保留（未截断）；当前场景：${meta.playerRoom || '未知'}；在场：${[playerName, ...(meta.present || [])].join('、')}。`);
        for (const who of Object.keys(meta.knowledge)) {
            const log = meta.knowledge[who] || [];
            lines.push(`【${who}没听清/没听到的历史例外（只能用于${who}本人）】`);
            if (!log.length) lines.push('- （无：历史内容他都听得清/在场）');
            for (const e of log) {
                const tag = e.clarity >= 0.95 ? '听清' : e.clarity < 0.03 ? '听不到' : e.clarity === 0.5 && /^〔更早/.test(e.text) ? '汇总' : '模糊';
                const text = String(e.text || '').replace(/\s+/g, ' ').trim();
                lines.push(`- [${tag}] ${text}`);
            }
            if (log.length) lines.push('- 除以上列出的例外，其余历史他都听得清/在场。');
        }
        lines.push(`- 漏字用「${meta.missingChar || '□'}」表示；别把听不清的内容补全给角色。`);
        lines.push('</context_isolation>');
        return lines.join('\n');
    }
    const lines = ['<context_isolation>'];
    const preset = promptPresets && typeof promptPresets.get === 'function'
        ? promptPresets.get('roleplayContextIsolation')
        : '';
    if (preset) lines.push(String(preset).trim());
    if (meta.viewer) {
        lines.push(`- 当前生成角色：${meta.viewer}${meta.playerRoom ? `（场景：${meta.playerRoom}）` : ''}。历史对话已经按${meta.viewer}的听觉过滤；${meta.viewer}没听到的内容一律不知道。`);
    } else if (meta.present && meta.present.length) {
        lines.push(`- 当前场景在场：${[playerName, ...meta.present].join('、')}${meta.playerRoom ? `（${meta.playerRoom}）` : ''}。历史对话按在场所有人共同能听到的部分过滤，避免任何角色看到别人的私聊原文。`);
    } else {
        lines.push(`- 当前只有玩家在场，没有其他角色需要隔离。`);
    }
    lines.push(`- 本轮过滤：改写 ${meta.changed || 0} 段历史，其中听觉模糊 ${meta.masked || 0} 段（漏字用「${meta.missingChar || '□'}」表示），完全听不到 ${meta.hidden || 0} 段。`);
    lines.push('</context_isolation>');
    return lines.join('\n');
}

function recordTurn(state, mapCfgRaw, opts = {}) {
    if (!state || state.mode !== 'roleplay') return null;
    const cfg = parseConfig(resolveMapRaw(state, mapCfgRaw));
    if (!cfg) return null;
    const text = String(opts.text || '').trim();
    if (!text) return null;
    const pre = opts.preState || state;
    const people = collectOccupants(pre, cfg);
    const charRooms = {};
    for (const p of people) if (p.name) charRooms[p.name] = p.room || '';
    const sceneRoom = matchRoom(cfg, (pre.active && (pre.active.location || pre.active.whereYouAre)) || '');
    const participants = new Set();
    if (sceneRoom) {
        for (const p of people) if (p.room && p.room === sceneRoom.id) participants.add(p.name);
    }
    for (const n of Object.keys(charRooms)) {
        if (n && text.includes(n)) participants.add(n);
    }
    const input = String(opts.input || '').trim();
    const turn = {
        key: hashTurn(text),
        preview: normalizeForHash(text).slice(0, 180),
        room: sceneRoom ? sceneRoom.id : '',
        roomName: sceneRoom ? sceneRoom.name : '',
        charRooms,
        participants: [...participants],
        ts: Date.now(),
    };
    if (!state.roleplayMemory || typeof state.roleplayMemory !== 'object') state.roleplayMemory = { turns: [] };
    if (!Array.isArray(state.roleplayMemory.turns)) state.roleplayMemory.turns = [];
    state.roleplayMemory.turns.push(turn);
    if (state.roleplayMemory.turns.length > 60) state.roleplayMemory.turns = state.roleplayMemory.turns.slice(-60);
    return turn;
}

module.exports = {
    parseConfig,
    matchRoom,
    collectOccupants,
    observe,
    buildPerceptionBlock,
    maskSound,
    filterRoleplayHistory,
    buildContextIsolationBlock,
    recordTurn,
    detectTargetChar,
};