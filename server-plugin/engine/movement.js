'use strict';

// 回合移动记录：主持模式里模型常在正文中途写「走进厨房」「晃回客厅」，但只在结尾写一条 [char]，
// 导致 HUD 地图只看到回合末位置、看不到本回合中间的移动路径。
// 这里按户型图的房间名/关键词 + 常见位移动词，从原始回复里确定性提取移动轨迹；
// 再与回合结束后的实际站位对账，保证地图最终位置与移动记录一致。

const perception = require('./perception');

const norm = s => String(s == null ? '' : s).trim().toLowerCase();
const MAX_MOVES = 16;

// 人物称呼/亲属词不能当成房间关键词，否则「妈妈回来了」会被误判成移动。
const NON_ROOM_TERMS = new Set([
    '我的', '自己', '自己房间', '自己的房间', '家里', '家人', '父母', '爸妈', '爸爸', '妈妈', '母亲', '父亲',
    '儿子', '女儿', '峰儿', '你', '我', '他', '她', '他们', '她们', '大家',
]);

// 只匹配明确的位移动词；不再用裸「进 / 去 / 回」做全句匹配（「跟进去」「进行」会大量误判）。
const MOVE_VERB_RE = /(走进来?|走进|进来|进了|进到|跨进|迈进|踏进|走到|走向|走去|去了|回到|回了|晃回|晃到|退到|退回|退进|来到|走过来|过来|冲向|跑进|跑回|逃回|溜回|溜进|上楼|下楼)/;
const BARE_MOVE_RE = /[进去回]/g;
const DEICTIC_IN_RE = /(进来|走进来|进到|进了|走进|跨进|迈进|踏进|走过来|过来|来到)/;
const CLAUSE_SPLIT_RE = /[，,。；;！!？?\n]/;
// 引号内是角色台词，不是动作叙述；其中的「进去 / 去 / 回」不能当作位移。
const QUOTED_RE = /"(?:[^"\\]|\\.)*"|“[^”]*”|「[^」]*」|『[^』]*』|‘[^’]*’|'[^']*'/g;

function stripQuoted(s) {
    return String(s || '').replace(QUOTED_RE, ' ');
}

function findMoveVerb(clause, roomTerms) {
    const m = MOVE_VERB_RE.exec(clause);
    if (m) return { index: m.index };
    BARE_MOVE_RE.lastIndex = 0;
    let b;
    while ((b = BARE_MOVE_RE.exec(clause))) {
        const rest = clause.slice(b.index + 1).trimStart();
        if (roomTerms.some(rt => rest.startsWith(rt.term))) return { index: b.index };
    }
    return null;
}

function personAliases(name) {
    const full = String(name || '').trim();
    const out = new Set();
    if (!full || full.length < 2 || full.length > 24) return out;
    out.add(full);
    // 中文姓名只保留名字（王建国 → 建国、王秀兰 → 秀兰）
    if (full.length >= 3 && /^[\u4e00-\u9fa5]+$/.test(full)) out.add(full.slice(1));
    return out;
}

function buildPeople(state, cfg) {
    const people = perception.collectOccupants(state, cfg);
    const aliasToName = new Map();
    const canonical = new Map();
    for (const p of people) {
        const name = String(p.name || '').trim();
        if (!name) continue;
        canonical.set(norm(name), name);
        for (const a of personAliases(name)) aliasToName.set(norm(a), name);
    }
    if (state && state.playerName) {
        const pn = String(state.playerName).trim();
        if (pn) canonical.set(norm(pn), pn);
        for (const a of personAliases(pn)) aliasToName.set(norm(a), pn);
    }
    for (const c of ((state.hud && state.hud.chars) || [])) {
        const name = String((c && c.name) || '').trim();
        if (!name) continue;
        canonical.set(norm(name), name);
        for (const a of personAliases(name)) aliasToName.set(norm(a), name);
    }
    for (const n of ((state.world && state.world.npcs) || [])) {
        const name = String((n && n.name) || '').trim();
        if (!name) continue;
        canonical.set(norm(name), name);
        for (const a of personAliases(name)) aliasToName.set(norm(a), name);
    }
    for (const m of ((state.roster && state.roster.members) || [])) {
        const name = String((m && m.name) || '').trim();
        if (!name) continue;
        canonical.set(norm(name), name);
        for (const a of personAliases(name)) aliasToName.set(norm(a), name);
    }
    const aliasList = Array.from(aliasToName.keys()).sort((a, b) => b.length - a.length);
    return { people, aliasToName, canonical, aliasList };
}

function buildRoomTerms(cfg) {
    const terms = [];
    for (const r of (cfg && cfg.rooms) || []) {
        const candidates = [r.name, ...(r.keywords || [])];
        for (const raw of candidates) {
            const term = norm(raw);
            if (!term || term.length < 2 || NON_ROOM_TERMS.has(term)) continue;
            if (terms.some(t => t.term === term)) continue;
            terms.push({ term, room: r });
        }
    }
    terms.sort((a, b) => b.term.length - a.term.length);
    return terms;
}

function parseSpeakerLine(line) {
    const s = String(line || '').trim();
    if (!s) return null;
    if (/^\[[^\]]+\]\s*$/.test(s)) return null;
    let m = /^\[([^\[\]\n]{1,24})\]\s*\[([^\]]+)\](?:\s*\[([^\]]+)\])?\s*[:：]\s*([\s\S]*)$/.exec(s);
    if (m) return { speaker: m[1].trim(), content: m[4] };
    m = /^([^\s\[\]:：]{1,24})\s*[:：]\s*\[([^\]]+)\](?:\s*\[([^\]]+)\])?\s*[:：]?\s*([\s\S]*)$/.exec(s);
    if (m) return { speaker: m[1].trim(), content: m[4] };
    m = /^([^\s\[\]:：]{1,24})\s*\[([^\]]+)\](?:\s*\[([^\]]+)\])?\s*[:：]\s*([\s\S]*)$/.exec(s);
    if (m) return { speaker: m[1].trim(), content: m[4] };
    m = /^([^\s\[\]:：]{2,12})\s*[:：]\s*([\s\S]*)$/.exec(s);
    if (m) return { speaker: m[1].trim(), content: m[2] };
    return { speaker: '', content: s };
}

function findAliasesInClause(clause, aliasList) {
    const low = clause.toLowerCase();
    const hits = [];
    const covered = [];
    for (const alias of aliasList) {
        let from = 0;
        while (from <= low.length) {
            const idx = low.indexOf(alias, from);
            if (idx < 0) break;
            const end = idx + alias.length;
            const overlaps = covered.some(([a, b]) => idx < b && end > a);
            if (!overlaps) {
                hits.push({ alias, idx, end });
                covered.push([idx, end]);
            }
            from = end;
        }
    }
    hits.sort((a, b) => a.idx - b.idx || b.alias.length - a.alias.length);
    return hits;
}

function pickSubject(clause, verbIdx, speakerName, peopleInfo) {
    const hits = findAliasesInClause(clause, peopleInfo.aliasList);
    if (hits.length) {
        const before = hits.filter(h => h.idx <= verbIdx);
        const chosen = before.length ? before[before.length - 1] : hits[0];
        return peopleInfo.aliasToName.get(norm(chosen.alias)) || '';
    }
    if (speakerName) {
        const key = norm(speakerName);
        return peopleInfo.canonical.get(key) || peopleInfo.aliasToName.get(key) || '';
    }
    return '';
}

function findTargetRoom(clause, verbIdx, roomTerms, sceneRoom) {
    const low = clause.toLowerCase();
    let bestAfter = null;
    let bestAfterStart = Infinity;
    let bestAfterLen = 0;
    for (const rt of roomTerms) {
        let from = 0;
        while (from <= low.length) {
            const idx = low.indexOf(rt.term, from);
            if (idx < 0) break;
            const end = idx + rt.term.length;
            if (idx >= verbIdx) {
                if (idx < bestAfterStart || (idx === bestAfterStart && rt.term.length > bestAfterLen)) {
                    bestAfter = rt.room;
                    bestAfterStart = idx;
                    bestAfterLen = rt.term.length;
                }
            }
            from = end;
        }
    }
    if (bestAfter) return bestAfter;
    if (DEICTIC_IN_RE.test(clause)) return sceneRoom || null;
    return null;
}

function recordMoveFromClause(clause, speakerName, currentRooms, ctx) {
    const verb = findMoveVerb(clause, ctx.roomTerms);
    if (!verb) return;
    const verbIdx = verb.index;
    const who = pickSubject(clause, verbIdx, speakerName, ctx.peopleInfo);
    if (!who) return;
    const target = findTargetRoom(clause, verbIdx, ctx.roomTerms, ctx.sceneRoom);
    if (!target) return;
    const current = currentRooms.get(norm(who)) || '';
    if (target.id === current) return;
    const fromRoom = ctx.roomById.get(current) || null;
    ctx.moves.push({
        who,
        fromRoom: current,
        toRoom: target.id,
        fromName: fromRoom ? fromRoom.name : '',
        toName: target.name,
        source: 'narration',
    });
    currentRooms.set(norm(who), target.id);
}

/**
 * 从本回合原始回复提取移动路径，并以回合结束时的 state 站位对账。
 * 返回 state.turnMoves 数组（也会写入 state.turnMoves）。
 */
function inferTurnMoves(state, mapCfgRaw, rawText, preState) {
    if (!state) return [];
    const cfg = perception.parseConfig(mapCfgRaw);
    if (!cfg || !Array.isArray(cfg.rooms) || !cfg.rooms.length) {
        state.turnMoves = [];
        return [];
    }
    const roomById = new Map(cfg.rooms.map(r => [String(r.id), r]));
    const peopleInfo = buildPeople(state, cfg);
    const roomTerms = buildRoomTerms(cfg);
    const prePeople = preState ? perception.collectOccupants(preState, cfg) : [];
    const currentRooms = new Map();
    for (const p of prePeople) if (p.room) currentRooms.set(norm(p.name), p.room);
    for (const p of peopleInfo.people) {
        if (p.room && !currentRooms.has(norm(p.name))) currentRooms.set(norm(p.name), p.room);
    }

    // 当前场景房间：优先本回合结尾的 [time location] / 实际地点，其次 [char] 位置。
    const postSceneLocation = String((state.active && (state.active.location || state.active.whereYouAre)) || '').trim();
    let sceneRoom = perception.matchRoom(cfg, postSceneLocation);
    if (!sceneRoom) {
        const m = /\[time\b[^\]]*location\s*=\s*["“']([^"”']+)["”']/i.exec(String(rawText || ''));
        if (m) sceneRoom = perception.matchRoom(cfg, m[1]);
    }

    const ctx = { peopleInfo, roomTerms, sceneRoom, roomById, moves: [] };
    const lines = String(rawText || '').split(/\r?\n/);
    for (const line of lines) {
        const parsed = parseSpeakerLine(line);
        if (!parsed || !parsed.content) continue;
        const speakerName = parsed.speaker;
        const actionContent = stripQuoted(parsed.content);
        const clauses = actionContent.split(CLAUSE_SPLIT_RE);
        for (const clause of clauses) {
            if (!clause) continue;
            recordMoveFromClause(clause.trim(), speakerName, currentRooms, ctx);
            if (ctx.moves.length >= MAX_MOVES) break;
        }
        if (ctx.moves.length >= MAX_MOVES) break;
    }

    // 与最终实际站位对账：如果模型没写中间移动标签，至少补上「回合前 → 回合后」的净移动。
    const finalPeople = perception.collectOccupants(state, cfg);
    for (const p of finalPeople) {
        if (!p.room) continue;
        const key = norm(p.name);
        const cur = currentRooms.get(key) || '';
        if (cur === p.room) continue;
        const fromRoom = roomById.get(cur) || null;
        const toRoom = roomById.get(p.room) || null;
        if (fromRoom || toRoom) {
            ctx.moves.push({
                who: String(p.name),
                fromRoom: cur,
                toRoom: p.room,
                fromName: fromRoom ? fromRoom.name : '',
                toName: toRoom ? toRoom.name : '',
                source: 'state',
            });
        }
        currentRooms.set(key, p.room);
        if (ctx.moves.length >= MAX_MOVES) break;
    }

    state.turnMoves = ctx.moves.slice(0, MAX_MOVES);
    return state.turnMoves;
}

function formatMoves(moves) {
    if (!Array.isArray(moves) || !moves.length) return '';
    const byWho = new Map();
    for (const m of moves) {
        if (!m || !m.who) continue;
        if (!byWho.has(m.who)) byWho.set(m.who, []);
        byWho.get(m.who).push(m);
    }
    const parts = [];
    for (const [who, list] of byWho.entries()) {
        const start = list[0].fromName || list[0].fromRoom || '未知';
        const steps = list.map(m => m.toName || m.toRoom || '未知');
        parts.push(`${who} ${[start, ...steps].join('→')}`);
    }
    return parts.join(' · ');
}

module.exports = { inferTurnMoves, formatMoves };
