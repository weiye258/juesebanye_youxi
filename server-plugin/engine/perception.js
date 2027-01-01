'use strict';

// 户型物理感知（扮演模式）：
// 地图是前端 HUD 控件里的 homeMapConfig JSON（房间 / 门 / 遮挡物 / 窥视点 / 漏音）。
// 服务端只做确定性计算：
//   1) 谁在哪、哪个角色能看到谁（看到哪些部位）、能听到什么（按听清度漏字）；
//   2) 历史上下文按「能否听到」隔离：听不清的对话用 □ 遮掉，听不到的只剩模糊动静；
//   3) 每个角色只能依据自己的感知行动，不能从全知上下文里知道别人的私聊。

const path = require('path');
const stageModel = require('./stage.js');
const hudmapConfig = require('./hudmap-config.js');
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

// 同房间说话方式的基础清晰度（只影响同房对话；跨房间门 / 墙 / 窥视点逻辑保持现状）
const DEFAULT_SPEECH = { normal: 0.96, soft: 0.70, whisper: 0.45, closeWhisper: 0.78, shout: 1.0 };
const DEFAULT_SPEECH_KEYWORDS = {
    whisper: ['耳语', '气声', '贴耳', '咬着耳朵', '悄声'],
    soft: ['低声', '小声', '轻声', '压低', '低语', '悄悄', '轻嗓'],
    shout: ['大声', '喊', '吼', '尖叫', '嚷', '高喊', '嗓门', '高声'],
};
const DEFAULT_EMITTER = { id: 'tv_living', room: 'living', name: '电视', kind: 'tv', on: false, volume: 0.6, mask: 0.5 };
const OCC_LEVEL_RANK = { full: 0, partial: 1, blurred: 2, silhouette: 3, none: 4 };
const OCC_LEVEL_LABEL = { full: '清楚可见', partial: '只看得到局部', blurred: '隔着模糊遮挡', silhouette: '只有模糊剪影', none: '看不见' };
const OCC_DEFAULT_BY_ID = {
    occ_bed: { kind: 'blanket', level: 'partial', visClarity: 0.45, partsVisible: ['头部', '肩膀'], partsHidden: ['胸部以下'], text: '床上的毛毯盖到胸口，只露出头和肩，身体以下被毛毯和床沿挡住' },
    occ_sofa: { kind: 'sofa', level: 'partial', visClarity: 0.5, partsVisible: ['头部', '肩膀'], partsHidden: ['腰部以下', '手部'], text: '沙发靠背挡住腰部以下，只露出头和肩膀' },
    occ_bath_glass: { kind: 'glass', level: 'blurred', visClarity: 0.25, partsVisible: ['轮廓', '姿态'], partsHidden: ['五官', '表情', '细节'], text: '隔着磨砂玻璃只能看到模糊的轮廓和移动的色块，看不清脸和具体动作' },
    occ_desk: { kind: 'furniture', level: 'partial', visClarity: 0.55, partsVisible: ['头部', '上半身'], partsHidden: ['桌下', '腿部'], text: '书桌挡住桌下的腿和身体，只露出上半身' },
    occ_counter: { kind: 'furniture', level: 'partial', visClarity: 0.5, partsVisible: ['头部', '肩膀'], partsHidden: ['腰部以下'], text: '灶台台面挡住腰部以下，只露出头和肩' },
    occ_rack: { kind: 'furniture', level: 'partial', visClarity: 0.35, partsVisible: ['头部'], partsHidden: ['头部以下'], text: '晾衣架和衣物挡住头部以下，只露出头' },
    occ_car: { kind: 'furniture', level: 'partial', visClarity: 0.5, partsVisible: ['头部', '上半身'], partsHidden: ['腰部以下'], text: '车体挡住车门旁的人下半身' },
    occ_wardrobe: { kind: 'furniture', level: 'partial', visClarity: 0.45, partsVisible: ['半身'], partsHidden: ['另一半身体'], text: '衣柜门只留出半个身位，只看到半个身子' },
};

function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
function normClarity(v, d) { return Number.isFinite(Number(v)) ? clamp(Number(v), 0, 1) : d; }

function parseConfig(raw) {
    if (!raw) return null;
    try {
        const obj = hudmapConfig.resolveMapConfig(raw);
        if (!obj || !Array.isArray(obj.rooms) || !obj.rooms.length) return null;
        const rooms = obj.rooms.filter(r => r && r.name).map((r, i) => ({
            id: String(r.id || `room_${i + 1}`),
            scene: String(r.scene || r.id || ''),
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
        const occluders = Array.isArray(obj.occluders) ? obj.occluders.filter(o => o && o.room).map((o, i) => {
            const d = OCC_DEFAULT_BY_ID[o.id] || {};
            const kind = String(o.kind || d.kind || 'furniture').slice(0, 20);
            let level = String(o.level || d.level || '').toLowerCase();
            if (!OCC_LEVEL_RANK[level] || level === 'full') level = (kind === 'glass' || kind === 'curtain') ? 'blurred' : 'partial';
            const partsVisible = Array.isArray(o.partsVisible) ? o.partsVisible.map(String).filter(Boolean) : (d.partsVisible || []);
            const partsHidden = Array.isArray(o.partsHidden) ? o.partsHidden.map(String).filter(Boolean) : (d.partsHidden || (Array.isArray(o.blocks) ? o.blocks.map(String) : []));
            return {
                id: String(o.id || `occ_${i + 1}`),
                room: String(o.room),
                name: String(o.name || '遮挡物'),
                kind,
                level,
                effect: String(o.effect || d.effect || level).slice(0, 20),
                visClarity: normClarity(o.visClarity, d.visClarity != null ? d.visClarity : (level === 'blurred' ? 0.25 : 0.45)),
                blocks: Array.isArray(o.blocks) ? o.blocks.map(String) : [],
                partsVisible,
                partsHidden,
                appliesFrom: Array.isArray(o.appliesFrom) ? o.appliesFrom.map(String).filter(Boolean) : (d.appliesFrom || ['same']),
                targets: Array.isArray(o.targets) ? o.targets.map(String).filter(Boolean) : (d.targets || []),
                text: String(o.text || d.text || o.note || '').slice(0, 240),
                note: String(o.note || d.note || '').slice(0, 160),
            };
        }) : [];
        const eff = obj.effects && typeof obj.effects === 'object' ? obj.effects : {};
        const hearClarity = Object.assign({}, DEFAULT_HEAR_CLARITY);
        if (eff.hearClarity && typeof eff.hearClarity === 'object') {
            for (const k of Object.keys(DEFAULT_HEAR_CLARITY)) {
                if (Number.isFinite(Number(eff.hearClarity[k]))) {
                    hearClarity[k] = clamp(Number(eff.hearClarity[k]), 0, 1);
                }
            }
        }
        const speech = Object.assign({}, DEFAULT_SPEECH);
        if (eff.speech && typeof eff.speech === 'object') {
            for (const k of Object.keys(DEFAULT_SPEECH)) {
                if (Number.isFinite(Number(eff.speech[k]))) speech[k] = clamp(Number(eff.speech[k]), 0, 1);
            }
        }
        const speechKeywords = {};
        for (const k of Object.keys(DEFAULT_SPEECH_KEYWORDS)) {
            const src = (eff.speechKeywords && Array.isArray(eff.speechKeywords[k])) ? eff.speechKeywords[k] : DEFAULT_SPEECH_KEYWORDS[k];
            speechKeywords[k] = src.map(s => String(s || '').trim()).filter(Boolean).slice(0, 24);
        }
        const srcEmitters = Array.isArray(obj.emitters) ? obj.emitters.filter(e => e && e.id && e.room) : [DEFAULT_EMITTER];
        const emitters = srcEmitters.map((e, i) => ({
            id: String(e.id || `emitter_${i + 1}`),
            room: String(e.room),
            name: String(e.name || (e.id === 'tv_living' ? '电视' : '声源')),
            kind: String(e.kind || (e.id === 'tv_living' ? 'tv' : 'other')).slice(0, 16),
            on: !!e.on,
            volume: clamp(Number(e.volume), 0, 1) || (Number(e.volume) === 0 ? 0 : 0.5),
            mask: clamp(Number(e.mask), 0, 1) || (Number(e.mask) === 0 ? 0 : 0.5),
        }));
        return {
            rooms, doors, peepPoints, occluders, emitters,
            sceneStages: stageModel.normalizeSceneStages(obj.sceneStages || obj.stages || undefined),
            hearMissingChar: String(eff.hearMissingChar || '□').slice(0, 1),
            hearClarity, speech, speechKeywords,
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

function emittersInRoom(cfg, state, roomId) {
    const list = (cfg && Array.isArray(cfg.emitters)) ? cfg.emitters : [];
    return list.filter(e => e && e.room === roomId).map(e => {
        const rt = state && state.soundState && state.soundState.emitters && state.soundState.emitters[e.id];
        const on = rt && rt.on != null ? !!rt.on : !!e.on;
        const volume = rt && Number.isFinite(Number(rt.volume)) ? clamp(Number(rt.volume), 0, 1) : clamp(Number(e.volume) || 0, 0, 1);
        const mask = clamp(Number(e.mask) || 0, 0, 1);
        return { id: e.id, room: e.room, name: e.name, kind: e.kind, on, volume, mask, effectiveMask: on ? clamp(volume * mask, 0, 1) : 0 };
    });
}

function roomMaskInfo(cfg, state, roomId) {
    const all = emittersInRoom(cfg, state, roomId);
    const active = all.filter(e => e.on && e.effectiveMask > 0);
    let keep = 1;
    for (const e of active) keep *= (1 - e.effectiveMask);
    return { mask: clamp(1 - keep, 0, 1), active, all };
}

function speechBase(cfg, mode, close) {
    const table = (cfg && cfg.speech) || DEFAULT_SPEECH;
    const m = String(mode || 'normal').toLowerCase();
    if (m === 'whisper') {
        const v = close ? table.closeWhisper : table.whisper;
        return Number.isFinite(Number(v)) ? clamp(Number(v), 0, 1) : (close ? DEFAULT_SPEECH.closeWhisper : DEFAULT_SPEECH.whisper);
    }
    if (m === 'soft') return Number.isFinite(Number(table.soft)) ? clamp(Number(table.soft), 0, 1) : DEFAULT_SPEECH.soft;
    if (m === 'shout') return Number.isFinite(Number(table.shout)) ? clamp(Number(table.shout), 0, 1) : DEFAULT_SPEECH.shout;
    return Number.isFinite(Number(table.normal)) ? clamp(Number(table.normal), 0, 1) : DEFAULT_SPEECH.normal;
}

// 按台词类型 / 内容关键词识别说话方式（可配置；程序确定性判断，不让模型自己报）
function detectSpeechMode(text, cfg, partyType) {
    const pt = String(partyType || '').toLowerCase();
    if (pt === 'whisper') return 'whisper';
    if (pt === 'thought' || pt === 'action') return '';
    const src = String(text || '').toLowerCase();
    if (!src) return 'normal';
    const kws = (cfg && cfg.speechKeywords) || DEFAULT_SPEECH_KEYWORDS;
    for (const mode of ['whisper', 'soft', 'shout']) {
        const list = Array.isArray(kws[mode]) ? kws[mode] : DEFAULT_SPEECH_KEYWORDS[mode];
        for (const kw of list) {
            const k = String(kw || '').trim().toLowerCase();
            if (k && src.includes(k)) return mode;
        }
    }
    return 'normal';
}

// 同房说话最终听清度 = 说话方式基础清晰度 ×（1 - 同房声源掩蔽）
function sameRoomSpeechClarity(cfg, state, roomId, mode, opts = {}) {
    const base = speechBase(cfg, mode || 'normal', !!opts.close);
    const maskInfo = roomMaskInfo(cfg, state, roomId);
    return clamp(base * (1 - maskInfo.mask), 0, 1);
}

function occludersForSameRoom(cfg, roomId, targetName) {
    if (!cfg || !Array.isArray(cfg.occluders)) return [];
    return cfg.occluders.filter(o => {
        if (!o || o.room !== roomId) return false;
        const from = Array.isArray(o.appliesFrom) && o.appliesFrom.length ? o.appliesFrom : ['same'];
        if (!from.includes('same') && !from.includes('*')) return false;
        if (Array.isArray(o.targets) && o.targets.length && targetName && !o.targets.includes(targetName)) return false;
        return true;
    });
}

// 与前端 resolveHudPair 保持一致：NTR 控件里配的 pairA 在前、pairB 在后；没配时退回「玩家在后、同房另一人在前」
function resolveStagePair(state, roomPeople) {
    if (!Array.isArray(roomPeople) || roomPeople.length < 2) return null;
    let pairA = '', pairB = '';
    for (const w of ((state && state.hud && state.hud.widgets) || [])) {
        if (!w) continue;
        const c = w.config && typeof w.config === 'object' ? w.config : {};
        const a = String(w.pairA || c.pairA || '').trim();
        const b = String(w.pairB || c.pairB || '').trim();
        if (a && b) { pairA = a; pairB = b; break; }
    }
    const find = name => (name ? roomPeople.find(p => norm(p.name) === norm(name)) : null);
    let front = find(pairA), back = find(pairB);
    if (!front || !back || front === back) {
        const self = roomPeople.find(p => p.isPlayer) || null;
        const other = roomPeople.find(p => p !== self) || null;
        if (self && other) { front = other; back = self; }
        else { front = roomPeople[0]; back = roomPeople[1]; }
    }
    return { frontName: front.name, backName: back.name };
}

function stagePlacementsFor(cfg, state, roomId) {
    if (!cfg || !state || !roomId) return null;
    const room = cfg.rooms.find(r => r.id === roomId);
    if (!room) return null;
    const people = collectOccupants(state, cfg).filter(p => p.room === roomId);
    if (!people.length) return null;
    const pairInfo = resolveStagePair(state, people);
    const res = stageModel.assignSceneStage(cfg.sceneStages, room.scene || room.id, people, pairInfo);
    const byName = new Map();
    res.placements.forEach((pl, i) => {
        const person = people[i];
        byName.set(norm(person && person.name), Object.assign({ name: person ? person.name : '' }, pl));
    });
    return { stageDef: res.stageDef, placements: res.placements, byName };
}

function stageCoverToOccluder(c) {
    return {
        id: c.id,
        name: c.name,
        kind: c.kind,
        level: c.level,
        effect: c.level,
        visClarity: c.visClarity,
        partsVisible: c.partsVisible || [],
        partsHidden: c.partsHidden || [],
        text: c.text || '',
        note: c.text || '',
    };
}

function combineOccluders(base, occs) {
    const out = Object.assign({}, base, {
        partsVisible: Array.isArray(base.partsVisible) ? base.partsVisible.slice() : [],
        partsHidden: [],
        occluders: [],
        blurred: false,
    });
    if (!occs.length) return out;
    let rank = OCC_LEVEL_RANK[out.level] != null ? OCC_LEVEL_RANK[out.level] : 0;
    const names = [];
    const texts = [];
    let visClarity = out.visClarity != null ? out.visClarity : 1;
    for (const o of occs) {
        const r = OCC_LEVEL_RANK[o.level] != null ? OCC_LEVEL_RANK[o.level] : 1;
        if (r > rank) { rank = r; out.level = o.level; }
        if (o.kind === 'glass') out.blurred = true;
        if (o.level === 'blurred') out.blurred = true;
        if (o.visClarity != null) visClarity = Math.min(visClarity, clamp(Number(o.visClarity), 0, 1));
        names.push(o.name || '遮挡物');
        if (o.text || o.note) texts.push(o.text || o.note);
        if (Array.isArray(o.partsVisible) && o.partsVisible.length) {
            out.partsVisible = out.partsVisible.length
                ? out.partsVisible.filter(p => o.partsVisible.includes(p))
                : o.partsVisible.slice();
        }
        if (Array.isArray(o.partsHidden)) out.partsHidden.push(...o.partsHidden.filter(Boolean));
        out.occluders.push({ id: o.id, name: o.name, kind: o.kind, level: o.level, visClarity: o.visClarity, text: o.text || o.note || '' });
    }
    out.visClarity = visClarity;
    out.partsHidden = [...new Set(out.partsHidden)];
    out.occluded = true;
    out.via = [out.via, ...names].filter(Boolean).join(' + ');
    out.visible = [out.visible, ...texts].filter(Boolean).join('；');
    return out;
}

function observe(cfg, fromRoomId, targetRoomId, targetRoom, peep, ctx = {}) {
    if (fromRoomId === targetRoomId) {
        let level = 'full';
        let via = '同处一室';
        let visible = '同处一室，清楚可见';
        let visClarity = 1;
        if (targetRoom.light === 'off') {
            level = 'silhouette';
            via = '熄灯的屋子';
            visible = '屋里熄着灯，只能借着窗外微光看见一道轮廓';
            visClarity = 0.15;
        } else if (targetRoom.light === 'dim') {
            level = 'partial';
            via = '昏暗的屋子';
            visible = '屋里光线很暗，只看得清轮廓和局部动作';
            visClarity = 0.55;
        }
        let out = { level, via, visible, visClarity, partsVisible: [], partsHidden: [], blurred: level === 'silhouette', occluded: false, occluders: [] };
        // 场景舞台：同一房间的人按场景家具站位（双人藏身位 / 前景观察位 / 普通站位），按目标位置与现场家具算视线遮挡。
        let stageHit = null;
        let stageViewer = null;
        let stageInfo = null;
        if (ctx && ctx.state) {
            const pm = stagePlacementsFor(cfg, ctx.state, targetRoomId);
            const tp = pm && ctx.targetName ? pm.byName.get(norm(ctx.targetName)) : null;
            if (pm && tp) {
                const vp = ctx.viewerName ? pm.byName.get(norm(ctx.viewerName)) : null;
                const cover = stageModel.resolveStageCover(pm.stageDef, vp, tp);
                stageHit = cover || null;
                stageViewer = vp || null;
                stageInfo = {
                    x: tp.rx, y: tp.ry, spot: tp.spotId, spotLabel: tp.spotLabel,
                    zone: tp.zone, cover: cover ? cover.name : '', coverKind: cover ? cover.kind : '',
                    observer: !!tp.observer, pairRole: tp.pairRole || '',
                    viewerSpot: stageViewer ? stageViewer.spotId : '',
                };
            }
        }
        if (stageInfo) {
            // 有明确站位时不再把整间房的旧遮挡物套给所有人：只有被家具挡住的点位才只露局部
            if (stageHit) {
                out.visible = '同处一室';
                out.via = '同处一室';
                out = combineOccluders(out, [stageCoverToOccluder(stageHit)]);
            }
        } else {
            const occs = occludersForSameRoom(cfg, targetRoomId, ctx && ctx.targetName);
            if (occs.length) out = combineOccluders(out, occs);
        }
        if (stageInfo) out.stage = stageInfo;
        const soundSrc = targetRoom.sound || '低低的动静';
        const maskInfo = ctx && ctx.state ? roomMaskInfo(cfg, ctx.state, fromRoomId) : { mask: 0, active: [], all: [] };
        const hasMode = !!(ctx && ctx.speechMode);
        const base = hasMode ? speechBase(cfg, ctx.speechMode, !!ctx.close) : sameRoomClarity(cfg);
        const clarity = clamp(base * (1 - maskInfo.mask), 0, 1);
        let hearText;
        if (maskInfo.active.length && maskInfo.mask > 0.005) {
            hearText = `（同屋，${maskInfo.active.map(e => `${e.name}声掩蔽约${Math.round(e.effectiveMask * 100)}%`).join('、')}）${maskSound(soundSrc, clarity, cfg.hearMissingChar)}`;
        } else if (clarity >= 0.95) {
            hearText = `（同屋，听得清）${soundSrc}`;
        } else {
            hearText = `（同屋，声音压低）${maskSound(soundSrc, clarity, cfg.hearMissingChar)}`;
        }
        return Object.assign(out, { clarity, hearText, mask: maskInfo.mask, emitters: maskInfo.active });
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

function emitterGuideLines(cfg, state, roomById) {
    const list = Array.isArray(cfg.emitters) ? cfg.emitters.filter(e => e && e.id) : [];
    if (!list.length) return [];
    const st = (state && state.soundState && state.soundState.emitters) || {};
    const parts = list.map(e => {
        const cur = st[e.id] || {};
        const on = cur.on !== undefined ? !!cur.on : !!e.on;
        const rawVol = cur.volume !== undefined ? Number(cur.volume) : Number(e.volume);
        const vol = Number.isFinite(rawVol) ? Math.max(0, Math.min(1, rawVol)) : 0.6;
        const mask = Number.isFinite(Number(e.mask)) ? Math.max(0, Math.min(1, Number(e.mask))) : 0.5;
        const room = roomById.get(String(e.room || '')) || null;
        return `${e.name || e.id}（id: ${e.id}，在${room ? room.name : (e.room || '未知位置')}，当前${on ? '开' : '关'}，音量${Math.round(vol * 100)}%，掩蔽系数${Math.round(mask * 100)}%）`;
    });
    return [
        `【同房声源】${parts.join('；')}。`,
        '- 剧情里打开/关闭电视等声源、或明显调大/调小音量时，必须写 [ambient: emitter="声源id", on=true/false, volume=0~1]；不写标签程序不会记录，同房掩蔽和漏字不会生效。',
    ];
}

const MOVEMENT_GUIDE_LINES = [
    '【移动标签】正文里角色每次跨房间（包括同回合内从客厅进厨房、又回到客厅），必须在那句话后紧跟写 [char: who="角色名" location="房间名"]；同一回合多次移动就写多条，不要只在结尾汇总最终位置——程序会按这些标签和正文记录本回合移动路径，HUD 地图才能看到中场移动。',
];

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
            const res = observe(cfg, obs.room, target.room, targetRoom, peep, { state, targetName: target.name, viewerName, sameRoom: target.room === obs.room });
            const label = target.isPlayer ? `${playerName}（玩家）` : target.name;
            if (target.room === obs.room) {
                const spotNote = res.stage && res.stage.spotLabel ? `（${res.stage.spotLabel}）` : '';
                notes.push(`看到${label}也在${rname(obs.room)}${spotNote}：${LEVEL_LABEL[res.level] || OCC_LEVEL_LABEL[res.level] || res.level}，${res.via}——${res.visible}`);
            } else if (res.level !== 'none' && res.visible) {
                notes.push(`隐约看到${label}：${LEVEL_LABEL[res.level] || res.level}，${res.via}——${res.visible}`);
            } else {
                notes.push(`看不到${label}（不在同一房间，${res.via}）`);
            }
            if (res.hearText) notes.push(`听到${label}那个方向传来：${res.hearText}`);
        }
        const roomMaskNow = roomMaskInfo(cfg, state, obs.room);
        if (roomMaskNow.active.length) notes.push(`同房声源：${roomMaskNow.active.map(e => `${e.name}开着（音量${Math.round(e.volume * 100)}%，掩蔽约${Math.round(e.effectiveMask * 100)}%）`).join('、')}，同房说话会被盖住一部分`);
        if (unknown.length) {
            const otherUnknown = unknown.filter(p => p.name !== viewerName).map(p => p.name);
            if (otherUnknown.length) notes.push(`位置未知：${otherUnknown.join('、')}（不要默认他们就在你身边）`);
        }
        lines.push(`【你此刻的感知】${notes.length ? '\n- ' + notes.join('\n- ') : '周围没有可感知的异常'}`);
        lines.push(...MOVEMENT_GUIDE_LINES, ...emitterGuideLines(cfg, state, roomById));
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
            const res = observe(cfg, obs.room, target.room, targetRoom, peep, { state, targetName: target.name, viewerName: obs.name, sameRoom: target.room === obs.room });
            if (res.level !== 'none' && res.visible) {
                const spotNote = res.stage && res.stage.spotLabel ? `（${res.stage.spotLabel}）` : '';
                notes.push(`看到${target.name}（在${rname(target.room)}${spotNote}）：${LEVEL_LABEL[res.level] || OCC_LEVEL_LABEL[res.level] || res.level}，${res.via}——${res.visible}`);
            } else {
                notes.push(`看不到${target.name}（在${rname(target.room)}，${res.via}）`);
            }
            if (res.hearText) notes.push(`听到${target.name}方向：${res.hearText}`);
        }
        const roomMaskNow = roomMaskInfo(cfg, state, obs.room);
        if (roomMaskNow.active.length) notes.push(`同房声源：${roomMaskNow.active.map(e => `${e.name}开着（音量${Math.round(e.volume * 100)}%，掩蔽约${Math.round(e.effectiveMask * 100)}%）`).join('、')}`);
        lines.push(`- ${obs.name}（在${rname(obs.room)}）：${notes.length ? notes.join('；') : '周围没有可感知的异常'}`);
    }
    lines.push(...MOVEMENT_GUIDE_LINES, ...emitterGuideLines(cfg, state, roomById));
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

function sameRoomClarityForTurn(cfg, state, roomId, content, ledger) {
    const mode = (ledger && ledger.sound && ledger.sound.mode) ? ledger.sound.mode : detectSpeechMode(content, cfg);
    let mask = null;
    if (ledger && ledger.sound && Number.isFinite(Number(ledger.sound.roomMask))) {
        mask = clamp(Number(ledger.sound.roomMask), 0, 1);
    }
    if (mask == null) mask = roomMaskInfo(cfg, state, roomId).mask;
    const base = speechBase(cfg, mode || 'normal', false);
    return clamp(base * (1 - mask), 0, 1);
}

function accessForChar(name, role, content, ledger, cfg, currentRooms, roomById, gameSceneRoom, gameMode, state) {
    if (!name) return 1;
    if (ledger) {
        const from = (ledger.charRooms && ledger.charRooms[name]) || '';
        const to = ledger.room || '';
        const listed = Array.isArray(ledger.participants) && ledger.participants.includes(name);
        const sameRoom = !!(from && to && from === to);
        // 主持模式只认「地图位置证明在场」的参与者；旧扮演模式账本会把文中提到的名字都记成参与者，
        // 即使 charRooms 显示他在另一个房间，也不能因此直接当听清。
        if (listed && (!gameMode || !from || !to || sameRoom)) {
            if (sameRoom) return sameRoomClarityForTurn(cfg, state, from, content, ledger);
            return 1;
        }
        if (from && to) {
            if (from === to) return sameRoomClarityForTurn(cfg, state, from, content, ledger);
            const tr = roomById.get(to);
            if (tr) {
                const peep = findPeep(cfg, from, to);
                return observe(cfg, from, to, tr, peep).clarity;
            }
        }
        return wallClarity(cfg);
    }
    // 旧消息没有逐回合记录：扮演模式单角色回复时，出现在旁白里的角色按在场处理；
    // 主持模式是群像长文，几乎每段都会提到所有角色名，不能据此判断在场，必须按当前场景与房间距离算听清度。
    if (!gameMode && role === 'assistant' && content.includes(name)) return 1;
    const to = (gameMode && gameSceneRoom) ? gameSceneRoom : inferSceneRoom(cfg, content);
    const from = currentRooms[name] || '';
    if (from && to) {
        if (from === to) return sameRoomClarityForTurn(cfg, state, from, content, null);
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
    if (!state || !Array.isArray(history)) return { history, meta: null, viewer: '' };
    const isGame = state.mode === 'game' && !!opts.allowGame;
    if (state.mode !== 'roleplay' && !isGame) return { history, meta: null, viewer: '' };
    const cfg = parseConfig(resolveMapRaw(state, mapCfgRaw));
    if (!cfg) return { history, meta: null, viewer: '' };
    const playerName = String((state && state.playerName) || '玩家').trim() || '玩家';
    const people = collectOccupants(state, cfg);
    const roomById = new Map(cfg.rooms.map(r => [r.id, r]));
    const currentRooms = {};
    for (const p of people) if (p.name) currentRooms[p.name] = p.room || '';
    const playerRoom = (people.find(p => p.isPlayer) || {}).room || '';
    const present = people.filter(p => !p.isPlayer && p.room && playerRoom && p.room === playerRoom).map(p => p.name);
    // 主持模式 + 地图声音开启：本拍由 active.nextSpeaker 指定接话/行动角色；若那是地图上认得的角色，
    // 就按这个角色的听觉裁剪历史（听不清的对话用 □ 漏字），而不是把全知历史交给主持人。
    const explicitViewer = String(opts.viewer || '').trim();
    const knownViewer = explicitViewer && Object.prototype.hasOwnProperty.call(currentRooms, explicitViewer) ? explicitViewer : '';
    const narratorMode = !!opts.narratorMode && !knownViewer;
    const viewer = knownViewer || (narratorMode ? '' : (opts.ignoreGroupNudge ? '' : detectTargetChar(state, history)));
    const audience = viewer ? [viewer] : (present.length ? [playerName, ...present] : [playerName]);
    const audienceNpcs = narratorMode ? [] : audience.filter(n => n !== playerName);
    const missing = cfg.hearMissingChar || '□';
    const gameSceneRoom = isGame
        ? ((matchRoom(cfg, (state.active && (state.active.location || state.active.whereYouAre)) || '') || {}).id || '')
        : '';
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
        // 玩家最新一条输入是「现在正在说的话/做的事」：只有当前视角能听到/看到时才保持原文。
        // 主持模式下若视角角色在别的房间（viewer 与玩家不同房间），这条输入同样要按听觉漏字。
        const viewerInPlayerRoom = !viewer || (currentRooms[viewer] && currentRooms[viewer] === playerRoom);
        if (idx === lastUserIdx && role === 'user' && viewerInPlayerRoom) { out.push(m); continue; }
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
                    const c = accessForChar(who, role, content, ledger, cfg, currentRooms, roomById, gameSceneRoom, isGame, state);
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
            const c = accessForChar(who, role, content, ledger, cfg, currentRooms, roomById, gameSceneRoom, isGame, state);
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
        viewerRoom: viewer ? ((roomById.get(currentRooms[viewer] || '') || {}).name || '') : '',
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
        const sceneName = meta.viewerRoom || meta.playerRoom;
        lines.push(`- 当前生成角色：${meta.viewer}${sceneName ? `（场景：${sceneName}）` : ''}。历史对话已经按${meta.viewer}的听觉过滤；${meta.viewer}没听到的内容一律不知道。`);
    } else if (meta.present && meta.present.length) {
        lines.push(`- 当前场景在场：${[playerName, ...meta.present].join('、')}${meta.playerRoom ? `（${meta.playerRoom}）` : ''}。历史对话按在场所有人共同能听到的部分过滤，避免任何角色看到别人的私聊原文。`);
    } else {
        lines.push(`- 当前只有玩家在场，没有其他角色需要隔离。`);
    }
    lines.push(`- 本轮过滤：改写 ${meta.changed || 0} 段历史，其中听觉模糊 ${meta.masked || 0} 段（漏字用「${meta.missingChar || '□'}」表示），完全听不到 ${meta.hidden || 0} 段。`);
    lines.push('</context_isolation>');
    return lines.join('\n');
}

function buildRoomSoundSnapshot(cfg, state, roomId, text) {
    const mi = roomMaskInfo(cfg, state, roomId);
    const mode = detectSpeechMode(text, cfg) || 'normal';
    return {
        mode,
        roomMask: Number(mi.mask.toFixed(3)),
        emitters: mi.all.map(e => ({
            id: e.id, name: e.name, kind: e.kind, room: e.room,
            on: e.on, volume: Number(e.volume.toFixed(3)), mask: e.mask,
            effectiveMask: Number(e.effectiveMask.toFixed(3)),
        })),
    };
}

function stripOuterQuotes(s) {
    const t = String(s || '').trim();
    const m = /^(["“「『])([\s\S]*)(["”」』])$/.exec(t);
    return (m && String(m[2]).trim().length) ? String(m[2]).trim() : t;
}

// 服务端台词解析：标准行（[秀兰] [main] [happy]: …）优先，聊天里被清洗成的普通引号台词走引号 + 说话人归属兜底。
const STAGE_PARTY_LINE_RE = /^\s*(?:\[([^\[\]]+?)\]|([^\s\[\]:：]{1,24}))\s*\[(main|side|extra|action|thought|whisper(?:\s*:\s*([^\[\]]*))?)\]\s*(?:\[([^\[\]]+?)\]\s*)?:\s*(\S[\s\S]*)$/i;

function parseStageDialogueLines(text) {
    const out = [];
    for (const raw of String(text || '').split(/\r?\n/)) {
        const m = STAGE_PARTY_LINE_RE.exec(raw.replace(/：/g, ':'));
        if (!m) continue;
        const speaker = String(m[1] || m[2] || '').trim();
        if (!speaker || speaker.length > 40) continue;
        let typeRaw = String(m[3] || '').toLowerCase().replace(/\s+/g, '');
        let target = '';
        if (typeRaw.startsWith('whisper')) {
            target = String(m[4] || '').trim();
            typeRaw = 'whisper';
        }
        if (typeRaw === 'extra') typeRaw = 'side';
        if (typeRaw === 'thought' || typeRaw === 'action') continue;
        const content = stripOuterQuotes(String(m[6] || '').trim());
        if (!content) continue;
        out.push({
            speaker: speaker.slice(0, 40), partyType: typeRaw,
            expression: String(m[5] || '').trim().slice(0, 40),
            whisperTarget: target.slice(0, 40), content,
        });
    }
    return out;
}

function nameAliasMap(state, people) {
    const map = new Map();
    const full = new Set();
    const add = (n) => { if (n && !full.has(n)) full.add(n); };
    for (const p of people) add(p.name);
    add(String((state && state.playerName) || '').trim());
    for (const c of ((state && state.hud && state.hud.chars) || [])) add(c && c.name);
    for (const n of ((state && state.world && state.world.npcs) || [])) add(n && n.name);
    for (const n of full) {
        const s = String(n).trim();
        if (!s) continue;
        map.set(s.toLowerCase(), s);
        if (s.length >= 3) {
            const short = s.slice(1);
            if (short.length >= 2 && !map.has(short.toLowerCase())) map.set(short.toLowerCase(), s);
        }
    }
    return map;
}

function resolveNameFromText(text, aliasMap) {
    const src = String(text || '').toLowerCase();
    if (!src) return '';
    let best = '';
    let bestIdx = -1;
    let bestLen = 0;
    for (const [alias, full] of aliasMap.entries()) {
        const idx = src.lastIndexOf(alias);
        if (idx < 0) continue;
        if (idx > bestIdx || (idx === bestIdx && alias.length > bestLen)) {
            best = full; bestIdx = idx; bestLen = alias.length;
        }
    }
    return best;
}

function extractProseQuotes(text) {
    const out = [];
    const src = String(text || '');
    const re = /["“「『]([^"“”」』\n]{1,260})["”」』]/g;
    let m;
    while ((m = re.exec(src)) !== null) {
        const content = String(m[1] || '').trim();
        if (!content || /^choice\s*[:：]/i.test(content)) continue;
        // 旁白里的拟声词（“吱”“啪”“哗啦”）不当成角色台词气泡
        if (content.length <= 2 && /^[吱啪咔哒嘎嗡咚咣砰叮嘶啦哗滴答咕噜呼哧噗通]+$/.test(content)) continue;
        out.push({ content, index: m.index, end: re.lastIndex });
    }
    return out;
}

function extractBubblesFromMessage(msg, cfg, state, people, roomId, viewerName, missing) {
    const text = String(msg && msg.content || '');
    if (!text.trim()) return [];
    const aliasMap = nameAliasMap(state, people);
    const msgNameRaw = String(msg && msg.name || '').trim();
    const msgNameFull = msgNameRaw ? (aliasMap.get(msgNameRaw.toLowerCase()) || '') : '';
    const roomPeople = new Set(people.filter(p => p.room === roomId).map(p => p.name));
    const rawLines = parseStageDialogueLines(text);
    const entries = [];
    if (rawLines.length) {
        for (const l of rawLines) entries.push(l);
    } else {
        const quotes = extractProseQuotes(text);
        for (const q of quotes) {
            let speaker = '';
            let beforeClean = '';
            if (msgNameFull) {
                // 角色自己的群聊回复（群聊里的王建国 / 王秀兰卡）：引号台词都归这条消息的说话人
                speaker = msgNameFull;
            } else {
                const before = text.slice(Math.max(0, q.index - 80), q.index);
                // 先把前面已经出现过的引号内容抹掉，避免上一条台词里喊到的名字被误当成说话人
                beforeClean = before.replace(/["“「『][^"“”」』\n]{1,260}["”」』]/g, m => ' '.repeat(m.length));
                const after = text.slice(q.end, Math.min(text.length, q.end + 14)).split(/["“「『]/)[0];
                speaker = resolveNameFromText(beforeClean, aliasMap) || resolveNameFromText(after, aliasMap);
            }
            if (!speaker && msgNameRaw && !msgNameFull) {
                // 主持人消息里提到“X 说”之外的引号不归属任何人，避免瞎配气泡
                speaker = '';
            }
            if (!speaker) continue;
            const context = (msgNameFull ? text.slice(Math.max(0, q.index - 32), q.index) : beforeClean.slice(-32)) + ' ' + q.content;
            entries.push({ speaker, partyType: 'main', expression: '', whisperTarget: '', content: q.content, _context: context });
        }
    }
    const maskInfo = roomMaskInfo(cfg, state, roomId);
    const bubbles = [];
    for (const e of entries) {
        if (!roomPeople.has(e.speaker)) continue;
        let mode = detectSpeechMode(e._context || e.content, cfg, e.partyType);
        if (!mode) continue;
        const close = e.partyType === 'whisper' && e.whisperTarget && viewerName && e.whisperTarget === viewerName;
        let clarity;
        if (viewerName && e.speaker === viewerName) clarity = 1;
        else if (e.partyType === 'whisper' && e.whisperTarget && viewerName && e.whisperTarget !== viewerName) {
            clarity = clamp(speechBase(cfg, 'whisper', false) * (1 - maskInfo.mask), 0, 1);
        } else {
            clarity = sameRoomSpeechClarity(cfg, state, roomId, mode, { close });
        }
        const heard = clarity >= 0.03;
        const maskedText = heard ? maskSound(e.content, clarity, missing) : '……';
        bubbles.push({
            speaker: e.speaker,
            partyType: e.partyType,
            mode,
            expression: e.expression || '',
            whisperTarget: e.whisperTarget || '',
            content: e.content,
            maskedText,
            clarity: Math.round(clarity * 100) / 100,
            heard,
            audible: heard,
            masked: maskedText !== e.content,
            whisper: mode === 'whisper' || mode === 'soft',
            tvMasked: maskInfo.mask > 0.005,
        });
    }
    return bubbles;
}

// 同房情景舞台：返回房间 / 视角 / 角色可见性（含遮挡、模糊）/ 声源 / 台词气泡，供前端只读展示。
function buildSceneView(state, mapCfgRaw, opts = {}) {
    if (!state) return null;
    const cfg = parseConfig(resolveMapRaw(state, mapCfgRaw));
    if (!cfg) return null;
    const people = collectOccupants(state, cfg);
    const roomById = new Map(cfg.rooms.map(r => [r.id, r]));
    let viewerName = String(opts.viewer || '').trim();
    const viewerOcc = viewerName ? people.find(p => p.name === viewerName && p.room) : null;
    const narratorMode = !viewerOcc;
    if (!viewerOcc) viewerName = '';
    let roomId = viewerOcc ? viewerOcc.room : '';
    if (!roomId) {
        const activeRoom = matchRoom(cfg, (state.active && (state.active.location || state.active.whereYouAre)) || '');
        roomId = activeRoom ? activeRoom.id : '';
    }
    if (!roomId) return null;
    const room = roomById.get(roomId) || null;
    if (!room) return null;
    const maskInfo = roomMaskInfo(cfg, state, roomId);
    const missing = cfg.hearMissingChar || '□';
    const roomPeople = people.filter(p => p.room === roomId);
    const chars = roomPeople.map(p => {
        if (narratorMode) {
            let level = 'full';
            let visible = '全知预览：不受视角遮挡';
            let visClarity = 1;
            let partsVisible = [];
            let partsHidden = [];
            if (room.light === 'off') { level = 'silhouette'; visible = '屋里熄着灯，只能借着窗外微光看见一道轮廓'; visClarity = 0.15; }
            else if (room.light === 'dim') { level = 'partial'; visible = '屋里光线很暗，只看得清轮廓和局部动作'; visClarity = 0.55; }
            return {
                name: p.name, isPlayer: !!p.isPlayer, room: roomId, roomName: room.name,
                visibility: { level, via: '全知预览', visible, visClarity, partsVisible, partsHidden, blurred: level === 'silhouette', occluded: false, occluders: [], text: visible },
            };
        }
        const res = observe(cfg, roomId, roomId, room, null, { state, targetName: p.name, viewerName: narratorMode ? '' : viewerName, sameRoom: true });
        return {
            name: p.name, isPlayer: !!p.isPlayer, room: roomId, roomName: room.name,
            stage: res.stage || null,
            visibility: {
                level: res.level, via: res.via, visible: res.visible, text: res.visible,
                visClarity: res.visClarity != null ? res.visClarity : 1,
                partsVisible: res.partsVisible || [], partsHidden: res.partsHidden || [],
                blurred: !!res.blurred, occluded: !!res.occluded, occluders: res.occluders || [],
            },
        };
    });
    const occSeen = new Map();
    for (const c of chars) {
        for (const o of ((c.visibility && c.visibility.occluders) || [])) {
            if (!occSeen.has(o.id)) occSeen.set(o.id, o);
        }
    }
    // 全知预览也把当前房间的遮挡物作为布景层返回，方便舞台展示沙发 / 毛毯 / 磨砂玻璃。
    if (narratorMode) {
        for (const o of occludersForSameRoom(cfg, roomId)) {
            if (!occSeen.has(o.id)) occSeen.set(o.id, { id: o.id, name: o.name, kind: o.kind, level: o.level, visClarity: o.visClarity, text: o.text || o.note || '' });
        }
    }
    const messages = Array.isArray(opts.messages) ? opts.messages : [];
    const stageText = String(opts.text != null ? opts.text : '');
    let bubbles = [];
    if (stageText) {
        bubbles = extractBubblesFromMessage({ content: stageText, name: opts.messageName || '' }, cfg, state, people, roomId, viewerName, missing);
    } else {
        let msgCount = 0;
        for (let i = messages.length - 1; i >= 0 && msgCount < 4; i--) {
            const m = messages[i];
            if (!m) continue;
            const role = String(m.role || '').toLowerCase();
            if (role === 'user' || role === 'system') continue;
            if (role !== 'assistant') continue;
            const content = typeof m.content === 'string' ? m.content : (Array.isArray(m.content) ? m.content.map(x => x && x.text || '').join(' ') : '');
            if (!String(content || '').trim()) continue;
            const got = extractBubblesFromMessage({ content, name: m.name || '' }, cfg, state, people, roomId, viewerName, missing);
            if (got.length) { bubbles = got.concat(bubbles); msgCount += 1; }
        }
    }
    bubbles = bubbles.slice(-6);
    return {
        room: { id: room.id, name: room.name, light: room.light || 'on', privacy: room.privacy || 'open' },
        viewer: viewerName,
        narratorMode,
        mask: Math.round(maskInfo.mask * 100) / 100,
        maskPct: Math.round(maskInfo.mask * 100),
        emitters: maskInfo.all.map(e => ({
            id: e.id, room: e.room, name: e.name, kind: e.kind, on: e.on,
            volume: Math.round(e.volume * 100) / 100, mask: e.mask,
            effectiveMask: Math.round(e.effectiveMask * 100) / 100,
        })),
        characters: chars,
        occluders: [...occSeen.values()],
        bubbles,
        speech: cfg.speech || DEFAULT_SPEECH,
    };
}

function recordTurn(state, mapCfgRaw, opts = {}) {
    if (!state || (state.mode !== 'roleplay' && state.mode !== 'game')) return null;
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
    // 主持模式群像长文会提到所有角色名，不能按「文本出现名字」算在场；在场只由地图上的实际位置决定。
    if (state.mode !== 'game') {
        for (const n of Object.keys(charRooms)) {
            if (n && text.includes(n)) participants.add(n);
        }
    }
    const input = String(opts.input || '').trim();
    const sceneId = sceneRoom ? sceneRoom.id : '';
    const soundSnap = sceneId ? buildRoomSoundSnapshot(cfg, state, sceneId, text) : { mode: detectSpeechMode(text, cfg) || 'normal', roomMask: 0, emitters: [] };
    const turn = {
        key: hashTurn(text),
        preview: normalizeForHash(text).slice(0, 180),
        room: sceneId,
        roomName: sceneRoom ? sceneRoom.name : '',
        charRooms,
        participants: [...participants],
        sound: soundSnap,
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
    stagePlacementsFor,
    buildPerceptionBlock,
    maskSound,
    filterRoleplayHistory,
    buildContextIsolationBlock,
    buildSceneView,
    emittersInRoom,
    roomMaskInfo,
    detectSpeechMode,
    sameRoomSpeechClarity,
    recordTurn,
    detectTargetChar,
};