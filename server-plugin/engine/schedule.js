'use strict';

// 多角色作息 · 动静调度台（HUD widget type = schedule）
// 负责：作息配置解析、按游戏时钟计算当前时段 / 下一事件 / 动静 / 位置偏差、
// 回合推进时钟与按日程自动跟走（只在角色原本跟着日程时才移动，避免剧情瞬移）、
// 渲染发给模型的提示词、给阈值触发器提供数值字段。
// 前端 src/schedule.js 使用同一套数据结构与字段命名。

const COLOR_PALETTE = ['#4f8cff', '#ff6f91', '#f5a623', '#36c98f', '#a78bfa', '#f97316', '#14b8a6', '#e11d48'];

const DEFAULT_SCHEDULE_CONFIG = {
    version: 1,
    stepMinutes: 10,
    autoAdvance: true,
    autoPlace: true,
    lookaheadMinutes: 120,
    baselineNoise: 10,
    characters: [
        {
            id: 'char_a', name: '角色A', color: '#4f8cff', role: '主要角色',
            blocks: [
                { id: 'a_sleep', start: '00:00', end: '06:30', room: '主卧', action: '睡觉', noise: 5, door: 'closed', locked: true, note: '睡得很沉，闹钟响之前不会主动出门' },
                { id: 'a_wash', start: '06:30', end: '08:00', room: '客卫', action: '洗漱', noise: 20, door: 'ajar', locked: false, note: '水声、电动牙刷声' },
                { id: 'a_morning', start: '08:00', end: '12:00', room: '客厅', action: '看早间新闻 / 喝茶', noise: 30, door: 'open', locked: false, note: '电视开着，偶尔自言自语' },
                { id: 'a_lunch', start: '12:00', end: '13:00', room: '餐厅', action: '吃午饭', noise: 25, door: 'open', locked: false, note: '' },
                { id: 'a_afternoon', start: '13:00', end: '17:00', room: '客厅', action: '午休 / 看报', noise: 25, door: 'open', locked: false, note: '偶尔起身倒水' },
                { id: 'a_cook', start: '17:00', end: '19:00', room: '厨房', action: '做晚饭', noise: 45, door: 'ajar', locked: false, note: '抽油烟机、锅铲声' },
                { id: 'a_evening', start: '19:00', end: '22:30', room: '客厅', action: '看晚间电视', noise: 30, door: 'open', locked: false, note: '' },
                { id: 'a_night', start: '22:30', end: '24:00', room: '主卧', action: '睡觉', noise: 5, door: 'closed', locked: true, note: '房门反锁' },
            ],
        },
        {
            id: 'char_b', name: '角色B', color: '#ff6f91', role: '主要角色',
            blocks: [
                { id: 'b_sleep', start: '00:00', end: '07:00', room: '客房', action: '睡觉', noise: 5, door: 'closed', locked: false, note: '' },
                { id: 'b_wash', start: '07:00', end: '08:30', room: '主卫', action: '洗漱 / 化妆', noise: 20, door: 'closed', locked: true, note: '吹风机声' },
                { id: 'b_breakfast', start: '08:30', end: '09:30', room: '餐厅', action: '吃早饭', noise: 20, door: 'open', locked: false, note: '' },
                { id: 'b_work', start: '09:30', end: '12:00', room: '书房', action: '处理工作 / 上网', noise: 15, door: 'closed', locked: false, note: '键盘声，不太注意客厅' },
                { id: 'b_lunch', start: '12:00', end: '13:30', room: '餐厅', action: '吃午饭', noise: 25, door: 'open', locked: false, note: '' },
                { id: 'b_rest', start: '13:30', end: '16:30', room: '客房', action: '午睡', noise: 5, door: 'closed', locked: false, note: '' },
                { id: 'b_chores', start: '16:30', end: '19:00', room: '客厅', action: '收拾屋子 / 看综艺', noise: 35, door: 'open', locked: false, note: '音乐声' },
                { id: 'b_dinner', start: '19:00', end: '20:30', room: '餐厅', action: '吃晚饭', noise: 25, door: 'open', locked: false, note: '' },
                { id: 'b_shower', start: '20:30', end: '21:30', room: '主卫', action: '洗澡', noise: 55, door: 'closed', locked: true, note: '持续水声' },
                { id: 'b_night', start: '21:30', end: '24:00', room: '客房', action: '刷手机 / 准备睡', noise: 5, door: 'closed', locked: false, note: '' },
            ],
        },
    ],
};

const DEFAULT_SCHEDULE_PROMPT = `【多角色作息 · 动静调度台】
以下内容由程序计算，是当前场景的硬事实，不要自行改时间、改位置或补写不存在的日程。

当前时间：{{time}}
回合推进：{{step}}
当前动静：{{noise}}
当前在场：{{present}}

角色作息快照：
{{char_schedules}}

即将触发：
{{upcoming_events}}

当前位置 / 日程偏差：
{{deviations}}

写作要求：
1. 当前时段正在发生的事必须体现在正文里：角色在应在的位置做对应的事；到了切换时间再出场、离场或换房间，不要无故瞬移。
2. 角色可以临时改变计划，但必须写出原因；改动后的安排视为新的作息，不要嘴上说去厨房、下一段人还在卧室。
3. 还没到时间的未来日程属于幕后安排，不要提前剧透；只有角色主动说出来或剧情明确揭示时才能让玩家知道。
4. 动静值和门状态会影响角色听见什么：听不到的角色不能对相关内容作出反应，不能把隔壁的动静当成自己看见的。
5. 实际位置和日程冲突时，按“偏差”里给出的原因演，不要当作没发生。
6. 只写剧情正文和角色对话，不要输出时间轴 JSON、控件字段或系统说明。`;

function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
function pad2(n) { return String(n).padStart(2, '0'); }
function num(v, fallback) { const n = Number(v); return Number.isFinite(n) ? n : fallback; }
function normText(v) { return String(v == null ? '' : v).trim().toLowerCase(); }

function timeToMinutes(v) {
    const s = String(v == null ? '' : v).trim();
    if (!s) return NaN;
    const m = s.match(/^(\d{1,2})(?::(\d{1,2}))?$/);
    if (!m) return NaN;
    const h = Number(m[1]);
    const mi = Number(m[2] || 0);
    if (!Number.isFinite(h) || !Number.isFinite(mi) || h < 0 || h > 24 || mi < 0 || mi > 59) return NaN;
    const total = h * 60 + mi;
    return clamp(total, 0, 1440);
}

function minutesToTime(raw) {
    let m = Math.round(Number(raw) || 0);
    m = ((m % 1440) + 1440) % 1440;
    return `${pad2(Math.floor(m / 60))}:${pad2(m % 60)}`;
}

function gameMinutes(state) {
    const gt = (state && state.active && state.active.gameTime) || {};
    const day = Math.max(1, Math.floor(num(gt.day, 1)));
    const hour = clamp(Math.floor(num(gt.hour, 8)), 0, 23);
    const minute = clamp(Math.floor(num(gt.minute, 0)), 0, 59);
    return { day, hour, minute, abs: (day - 1) * 1440 + hour * 60 + minute, time: `${pad2(hour)}:${pad2(minute)}` };
}

function setGameMinutes(state, abs) {
    if (!state) return;
    if (!state.active || typeof state.active !== 'object') state.active = {};
    const a = Math.max(0, Math.round(Number(abs) || 0));
    const day = Math.floor(a / 1440) + 1;
    const rem = a % 1440;
    state.active.gameTime = { day, hour: Math.floor(rem / 60), minute: rem % 60 };
}

function fmtGameTime(state) {
    const g = gameMinutes(state);
    return `第${g.day}天 ${g.time}`;
}

function normalizeBlock(raw, idx, charId) {
    if (!raw || typeof raw !== 'object') return null;
    const start = timeToMinutes(raw.start);
    let end = timeToMinutes(raw.end);
    if (!Number.isFinite(start) || !Number.isFinite(end)) return null;
    if (start >= 1440) return null;
    // 24:00 作为一天结束；end === start 视为覆盖全天（按 24 小时）
    if (end === 0 && start > 0 && String(raw.end).trim() === '0') end = 0;
    if (end === 1440) end = 0;
    const room = String(raw.room == null ? '' : raw.room).trim().slice(0, 40);
    const action = String(raw.action == null ? '' : raw.action).trim().slice(0, 80);
    const noise = clamp(Math.round(num(raw.noise, 10)), 0, 100);
    const door = ['open', 'ajar', 'closed', 'locked'].includes(String(raw.door || '')) ? String(raw.door) : '';
    const locked = raw.locked === true || door === 'locked';
    return {
        id: String(raw.id || `${charId}_b${idx + 1}`).slice(0, 40),
        start: minutesToTime(start),
        end: String(raw.end || '').trim() === '24:00' ? '24:00' : minutesToTime(end),
        room, action, noise, door, locked,
        note: String(raw.note == null ? '' : raw.note).trim().slice(0, 160),
        enabled: raw.enabled !== false,
    };
}

function normalizeConfig(raw) {
    let obj = raw;
    if (typeof raw === 'string') {
        try { obj = raw.trim() ? JSON.parse(raw) : {}; } catch (_) { obj = {}; }
    }
    if (!obj || typeof obj !== 'object') obj = {};
    const srcChars = Array.isArray(obj.characters) && obj.characters.length ? obj.characters : DEFAULT_SCHEDULE_CONFIG.characters;
    const characters = [];
    const seenIds = new Set();
    srcChars.slice(0, 10).forEach((c, ci) => {
        if (!c || typeof c !== 'object') return;
        const name = String(c.name || (c.id ? `角色${ci + 1}` : '')).trim().slice(0, 40);
        if (!name) return;
        let id = String(c.id || `char_${ci + 1}`).trim().replace(/[^\w\u4e00-\u9fa5-]/g, '_').slice(0, 30) || `char_${ci + 1}`;
        while (seenIds.has(id)) id += `_${ci + 1}`;
        seenIds.add(id);
        const blocksSrc = Array.isArray(c.blocks) ? c.blocks : [];
        const seenB = new Set();
        const blocks = [];
        blocksSrc.slice(0, 80).forEach((b, bi) => {
            const nb = normalizeBlock(b, bi, id);
            if (!nb) return;
            while (seenB.has(nb.id)) nb.id = `${id}_b${bi + 1}_${blocks.length}`;
            seenB.add(nb.id);
            blocks.push(nb);
        });
        blocks.sort((a, b) => (timeToMinutes(a.start) - timeToMinutes(b.start)));
        characters.push({
            id, name,
            color: /^#[0-9a-fA-F]{3,8}$/.test(String(c.color || '')) ? String(c.color) : COLOR_PALETTE[ci % COLOR_PALETTE.length],
            role: String(c.role || '').trim().slice(0, 40),
            blocks,
        });
    });
    return {
        version: 1,
        stepMinutes: clamp(Math.round(num(obj.stepMinutes, 10)), 1, 240),
        autoAdvance: obj.autoAdvance !== false,
        autoPlace: obj.autoPlace !== false,
        lookaheadMinutes: clamp(Math.round(num(obj.lookaheadMinutes, 120)), 10, 720),
        baselineNoise: clamp(Math.round(num(obj.baselineNoise, 10)), 0, 100),
        characters,
    };
}

function parseConfig(raw) { return normalizeConfig(raw); }

function blockDuration(b) {
    const s = timeToMinutes(b.start);
    let e = timeToMinutes(b.end);
    if (e === 1440) e = 0;
    let d = e > s ? e - s : (e + 1440 - s);
    if (!Number.isFinite(d) || d <= 0) d = 1440;
    return d;
}

function blockOccurrences(block, nowAbs) {
    const s = timeToMinutes(block.start);
    const dur = blockDuration(block);
    const dayStart = Math.floor(nowAbs / 1440) * 1440;
    const out = [];
    for (let k = -1; k <= 2; k++) {
        const startAbs = dayStart + k * 1440 + s;
        out.push({ block, startAbs, endAbs: startAbs + dur });
    }
    return out;
}

function blockAt(char, nowAbs) {
    if (!char || !Array.isArray(char.blocks)) return null;
    let best = null;
    for (const b of char.blocks) {
        if (b.enabled === false) continue;
        for (const occ of blockOccurrences(b, nowAbs)) {
            if (nowAbs >= occ.startAbs && nowAbs < occ.endAbs) {
                if (!best || occ.startAbs > best.startAbs) best = occ;
            }
        }
    }
    return best;
}

function nextBlockStart(char, nowAbs) {
    if (!char || !Array.isArray(char.blocks)) return null;
    let best = null;
    for (const b of char.blocks) {
        if (b.enabled === false) continue;
        for (const occ of blockOccurrences(b, nowAbs)) {
            if (occ.startAbs <= nowAbs) continue;
            if (!best || occ.startAbs < best.startAbs) best = occ;
        }
    }
    return best;
}

function charLocation(state, name) {
    const key = normText(name);
    const hudChars = (state && state.hud && Array.isArray(state.hud.chars)) ? state.hud.chars : [];
    const hc = hudChars.find(c => c && normText(c.name) === key);
    if (hc) return { location: String(hc.location || '').trim(), present: hc.present !== false, source: 'hud' };
    const npcs = (state && state.world && Array.isArray(state.world.npcs)) ? state.world.npcs : [];
    const np = npcs.find(c => c && normText(c.name) === key);
    if (np) return { location: String(np.location || np.room || '').trim(), present: np.present !== false, source: 'world' };
    return { location: '', present: false, source: '' };
}

function setCharLocation(state, name, room) {
    const key = normText(name);
    if (!state.hud) state.hud = {};
    if (!Array.isArray(state.hud.chars)) state.hud.chars = [];
    let hc = state.hud.chars.find(c => c && normText(c.name) === key);
    if (!hc) {
        hc = { name, location: '', present: true, mood: '', look: '', outfit: '', thinks: '', note: '', updatedAt: '' };
        state.hud.chars.push(hc);
    }
    hc.location = String(room || '').slice(0, 40);
    if (hc.present === false && room) hc.present = true;
    hc.updatedAt = new Date().toISOString();
    if (state.world && Array.isArray(state.world.npcs)) {
        const np = state.world.npcs.find(c => c && normText(c.name) === key);
        if (np) np.location = String(room || '').slice(0, 40);
    }
}

function ensureRuntime(widget) {
    let rt = widget.scheduleRuntime;
    if (typeof rt === 'string') { try { rt = JSON.parse(rt); } catch (_) { rt = null; } }
    if (!rt || typeof rt !== 'object') rt = {};
    if (!Array.isArray(rt.deviations)) rt.deviations = [];
    if (!Array.isArray(rt.ignored)) rt.ignored = [];
    if (!rt.lastExpected || typeof rt.lastExpected !== 'object') rt.lastExpected = {};
    widget.scheduleRuntime = rt;
    return rt;
}

function normalizeRuntime(raw) {
    let rt = raw;
    if (typeof rt === 'string') { try { rt = JSON.parse(rt); } catch (_) { rt = {}; } }
    if (!rt || typeof rt !== 'object') rt = {};
    const deviations = (Array.isArray(rt.deviations) ? rt.deviations : []).slice(-40).map((d, i) => ({
        id: String((d && d.id) || `dev_${i + 1}`).slice(0, 40),
        char: String((d && d.char) || '').slice(0, 40),
        actual: String((d && d.actual) || '').slice(0, 40),
        expected: String((d && d.expected) || '').slice(0, 40),
        slotKey: String((d && d.slotKey) || '').slice(0, 80),
        reason: String((d && d.reason) || '').slice(0, 160),
        sinceAbs: num(d && d.sinceAbs, 0),
        resolved: !!(d && d.resolved),
    })).filter(d => d.char);
    const ignored = (Array.isArray(rt.ignored) ? rt.ignored : []).slice(-40).map(x => String(x).slice(0, 140));
    const lastExpected = {};
    if (rt.lastExpected && typeof rt.lastExpected === 'object') {
        for (const [k, v] of Object.entries(rt.lastExpected).slice(0, 20)) lastExpected[String(k).slice(0, 40)] = String(v || '').slice(0, 40);
    }
    return {
        paused: rt.paused === true,
        deviations,
        ignored,
        lastExpected,
        lastSyncAbs: num(rt.lastSyncAbs, 0),
    };
}

function slotKeyOf(char, block) {
    return `${char.id || char.name}@${block ? block.id : 'none'}`;
}

function makeDeviationId() {
    return `dev_${Date.now().toString(36)}_${Math.floor(Math.random() * 1000).toString(36)}`;
}

function isIgnored(runtime, char, slotKey, actual) {
    const a = `${slotKey}|${normText(actual)}`;
    return Array.isArray(runtime.ignored) && runtime.ignored.includes(a);
}

function buildSnapshot(state, widget, cfgInput) {
    const cfg = cfgInput || parseConfig(widget && widget.scheduleConfig);
    const rt = ensureRuntime(widget || {});
    const g = gameMinutes(state);
    const nowAbs = g.abs;
    const runtimeActive = rt.deviations.filter(d => !d.resolved && d.slotKey && d.sinceAbs <= nowAbs && (!d.sinceAbs || nowAbs - d.sinceAbs < 1440));
    const chars = [];
    const upcoming = [];
    const roomNoise = {};
    let maxNoise = 0;
    let totalNoise = 0;

    for (const ch of cfg.characters) {
        const occ = blockAt(ch, nowAbs);
        const block = occ ? occ.block : null;
        const expectedRoom = block ? block.room : '';
        const loc = charLocation(state, ch.name);
        const actualRoom = loc.location || '';
        let status = 'free';
        if (block) {
            if (!actualRoom) status = 'unassigned';
            else if (normText(actualRoom) === normText(expectedRoom)) status = 'on_track';
            else status = 'deviation';
        }
        const noise = block ? clamp(block.noise, 0, 100) : 0;
        if (block) {
            maxNoise = Math.max(maxNoise, noise);
            totalNoise += noise;
            const roomKey = actualRoom || expectedRoom || '未知';
            roomNoise[roomKey] = Math.max(roomNoise[roomKey] || 0, noise);
        }
        const nextOcc = nextBlockStart(ch, nowAbs);
        const next = nextOcc ? {
            at: minutesToTime((nextOcc.startAbs % 1440 + 1440) % 1440),
            abs: nextOcc.startAbs,
            inMinutes: Math.max(0, Math.round(nextOcc.startAbs - nowAbs)),
            room: nextOcc.block.room,
            action: nextOcc.block.action,
            noise: nextOcc.block.noise,
            blockId: nextOcc.block.id,
        } : null;
        if (next && next.inMinutes <= cfg.lookaheadMinutes) {
            upcoming.push(Object.assign({ char: ch.name, charColor: ch.color }, next));
        }
        let deviation = null;
        if (block && status === 'deviation') {
            const sk = slotKeyOf(ch, block);
            if (!isIgnored(rt, ch, sk, actualRoom)) {
                deviation = runtimeActive.find(d => normText(d.char) === normText(ch.name) && d.slotKey === sk) || {
                    id: '', char: ch.name, actual: actualRoom, expected: expectedRoom,
                    slotKey: sk, reason: `实际在「${actualRoom}」，日程应在「${expectedRoom}」`, sinceAbs: nowAbs, resolved: false, computed: true,
                };
            }
        }
        const next2 = nextBlockStart && ch.blocks ? (() => {
            const all = [];
            for (const b of ch.blocks) {
                if (b.enabled === false) continue;
                for (const o of blockOccurrences(b, nowAbs)) {
                    if (o.startAbs > nowAbs && (!nextOcc || o.startAbs > nextOcc.startAbs)) all.push(o);
                }
            }
            all.sort((a, b) => a.startAbs - b.startAbs);
            const n = all[0];
            return n ? { at: minutesToTime(((n.startAbs % 1440) + 1440) % 1440), block: n.block } : null;
        })() : null;
        chars.push({
            id: ch.id, name: ch.name, color: ch.color, role: ch.role,
            block, expectedRoom, actualRoom, present: loc.present,
            status, noise,
            door: block ? block.door : '',
            locked: block ? !!block.locked : false,
            action: block ? block.action : '',
            note: block ? block.note : '',
            next, next2,
            deviation,
            blocks: ch.blocks,
        });
    }
    upcoming.sort((a, b) => a.inMinutes - b.inMinutes);
    const activeDeviations = chars.filter(c => c.deviation).map(c => c.deviation);
    // 保留运行时记录里仍与当前快照匹配的条目（用于列表）
    const minUpcoming = upcoming.length ? upcoming[0].inMinutes : null;
    const presentNames = [];
    const hudChars = (state && state.hud && Array.isArray(state.hud.chars)) ? state.hud.chars : [];
    for (const c of hudChars) if (c && c.present !== false && c.name && !presentNames.includes(c.name)) presentNames.push(c.name);
    if (state && state.playerName && !presentNames.includes(state.playerName)) presentNames.unshift(state.playerName);
    for (const c of chars) if (c.actualRoom && c.present && !presentNames.includes(c.name)) presentNames.push(c.name);

    return {
        time: g,
        timeText: fmtGameTime(state),
        stepMinutes: cfg.stepMinutes,
        autoAdvance: cfg.autoAdvance,
        autoPlace: cfg.autoPlace,
        paused: rt.paused === true,
        baselineNoise: cfg.baselineNoise,
        lookaheadMinutes: cfg.lookaheadMinutes,
        chars,
        roomNoise,
        maxNoise,
        totalNoise,
        upcoming: upcoming.slice(0, 8),
        minUpcoming,
        deviations: activeDeviations,
        presentNames,
        cfg,
    };
}

// 位置同步 + 偏差记录：
// - 角色没有位置 → 直接放到当前日程房间
// - 角色位置 === 上一时段日程房间（说明一直跟着日程走）→ 进入新时段时自动跟走
// - 否则视为剧情带来的实际偏差：不瞬移，记录偏差并在提示词里告诉模型
function syncNow(state, widget, opts = {}) {
    if (!state || !widget) return { changed: false, moved: [], deviations: [] };
    const cfg = parseConfig(widget.scheduleConfig);
    const rt = ensureRuntime(widget);
    const g = gameMinutes(state);
    const nowAbs = g.abs;
    const oldExpected = (opts.beforeExpected && typeof opts.beforeExpected === 'object') ? opts.beforeExpected : (rt.lastExpected || {});
    const nextExpected = {};
    const moved = [];
    let changed = false;

    for (const ch of cfg.characters) {
        const occ = blockAt(ch, nowAbs);
        const block = occ ? occ.block : null;
        const expected = block ? String(block.room || '').trim() : '';
        const oldExp = String(oldExpected[ch.name] || '').trim();
        nextExpected[ch.name] = expected;
        if (!block || !expected) continue;
        const loc = charLocation(state, ch.name);
        let actual = loc.location || '';
        const key = normText(ch.name);
        const sk = slotKeyOf(ch, block);

        if (cfg.autoPlace !== false) {
            if (!actual) {
                setCharLocation(state, ch.name, expected);
                actual = expected;
                moved.push({ char: ch.name, from: '', to: expected, reason: '补全位置' });
                changed = true;
            } else if (normText(actual) !== normText(expected)) {
                const followedOld = oldExp && normText(oldExp) !== normText(expected) && normText(actual) === normText(oldExp);
                if (followedOld) {
                    setCharLocation(state, ch.name, expected);
                    moved.push({ char: ch.name, from: actual, to: expected, reason: '按日程切换房间' });
                    actual = expected;
                    changed = true;
                }
            }
        }

        const onTrack = actual && expected && normText(actual) === normText(expected);
        if (onTrack) {
            for (const d of rt.deviations) {
                if (!d.resolved && normText(d.char) === key) {
                    d.resolved = true;
                    d.resolvedAbs = nowAbs;
                    changed = true;
                }
            }
        } else if (actual && expected && normText(actual) !== normText(expected) && !isIgnored(rt, ch, sk, actual)) {
            const exists = rt.deviations.find(d => !d.resolved && normText(d.char) === key && d.slotKey === sk && normText(d.actual) === normText(actual));
            if (!exists) {
                // 同一角色旧时段的未解决偏差标为已过期
                for (const d of rt.deviations) {
                    if (!d.resolved && normText(d.char) === key && d.slotKey !== sk) { d.resolved = true; d.resolvedAbs = nowAbs; }
                }
                rt.deviations.push({
                    id: makeDeviationId(), char: ch.name, actual, expected, slotKey: sk,
                    reason: `实际在「${actual}」，日程应在「${expected}」`, sinceAbs: nowAbs, resolved: false,
                });
                changed = true;
            }
        }
    }
    rt.lastExpected = nextExpected;
    rt.lastSyncAbs = nowAbs;
    // 只保留最近 40 条（优先未解决）
    if (rt.deviations.length > 40) {
        const active = rt.deviations.filter(d => !d.resolved);
        const resolved = rt.deviations.filter(d => d.resolved).slice(-Math.max(0, 40 - active.length));
        rt.deviations = active.concat(resolved).slice(-40);
    }
    return { changed, moved, deviations: buildSnapshot(state, widget, cfg).deviations };
}

function advanceGameMinutes(state, delta) {
    const g = gameMinutes(state);
    setGameMinutes(state, g.abs + Math.round(Number(delta) || 0));
}

// 回合结束后调用：未由模型标签改动时间时按 stepMinutes 自动推进，然后做位置同步与偏差判定
function afterTurn(state, opts = {}) {
    if (!state) return null;
    const widget = findWidget(state, opts.widgetId);
    if (!widget) return null;
    const cfg = parseConfig(widget.scheduleConfig);
    const rt = ensureRuntime(widget);
    const gBefore = gameMinutes(state);
    const beforeExpected = {};
    for (const ch of cfg.characters) {
        if (opts.timeChanged) {
            // 模型用 [time advance] 自己改了时间：用上一轮记录的「日程应在位置」判断是否跟着日程走
            beforeExpected[ch.name] = String((rt.lastExpected && rt.lastExpected[ch.name]) || '');
        } else {
            const occ = blockAt(ch, gBefore.abs);
            beforeExpected[ch.name] = occ ? String(occ.block.room || '').trim() : '';
        }
    }
    let advanced = false;
    if (!opts.timeChanged && cfg.autoAdvance !== false && rt.paused !== true) {
        setGameMinutes(state, gBefore.abs + cfg.stepMinutes);
        advanced = true;
    }
    const sync = syncNow(state, widget, { beforeExpected });
    return {
        advanced,
        stepMinutes: cfg.stepMinutes,
        time: fmtGameTime(state),
        moved: sync.moved,
        deviations: sync.deviations,
        changed: sync.changed || advanced,
        snapshot: buildSnapshot(state, widget, cfg),
    };
}

function findWidget(state, widgetId) {
    const list = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
    if (widgetId) return list.find(w => w && w.type === 'schedule' && String(w.id) === String(widgetId)) || null;
    return list.find(w => w && w.type === 'schedule') || null;
}

function applyAction(state, widgetId, action, payload = {}) {
    const widget = findWidget(state, widgetId);
    if (!widget) return { ok: false, error: '找不到作息调度台控件' };
    const cfg = parseConfig(widget.scheduleConfig);
    const rt = ensureRuntime(widget);
    const act = String(action || '').trim();
    if (act === 'pause') {
        rt.paused = payload.paused != null ? !!payload.paused : !rt.paused;
        return { ok: true, changed: true };
    }
    if (act === 'advance') {
        const minutes = Math.round(num(payload.minutes, cfg.stepMinutes));
        const before = {};
        for (const ch of cfg.characters) {
            const occ = blockAt(ch, gameMinutes(state).abs);
            before[ch.name] = occ ? String(occ.block.room || '').trim() : '';
        }
        advanceGameMinutes(state, minutes);
        const sync = syncNow(state, widget, { beforeExpected: before });
        return Object.assign({ ok: true, changed: true }, sync);
    }
    if (act === 'setTime') {
        const g = gameMinutes(state);
        let abs = g.abs;
        if (payload.time != null) {
            const tm = timeToMinutes(payload.time);
            if (!Number.isFinite(tm)) return { ok: false, error: '时间格式应为 HH:MM' };
            abs = (g.day - 1) * 1440 + (tm % 1440);
        }
        if (payload.day != null) abs = (Math.max(1, Math.floor(num(payload.day, g.day))) - 1) * 1440 + (abs % 1440);
        const before = {};
        for (const ch of cfg.characters) {
            const occ = blockAt(ch, g.abs);
            before[ch.name] = occ ? String(occ.block.room || '').trim() : '';
        }
        setGameMinutes(state, abs);
        const sync = syncNow(state, widget, { beforeExpected: before });
        return Object.assign({ ok: true, changed: true }, sync);
    }
    if (act === 'resolveDeviation') {
        const id = String(payload.id || '');
        const d = rt.deviations.find(x => x.id === id);
        if (!d) return { ok: false, error: '找不到这条偏差' };
        if (payload.ignore === true) {
            rt.ignored.push(`${d.slotKey}|${normText(d.actual)}`);
            d.resolved = true;
            return { ok: true, changed: true };
        }
        // 默认「归位」：把角色移回日程房间并清除偏差
        d.resolved = true;
        const expected = d.expected || '';
        if (expected) setCharLocation(state, d.char, expected);
        rt.lastExpected[d.char] = expected;
        return { ok: true, changed: true };
    }
    if (act === 'resolveAll') {
        for (const d of rt.deviations) {
            if (d.resolved) continue;
            d.resolved = true;
            if (payload.ignore === true) rt.ignored.push(`${d.slotKey}|${normText(d.actual)}`);
            else if (d.expected) { setCharLocation(state, d.char, d.expected); rt.lastExpected[d.char] = d.expected; }
        }
        return { ok: true, changed: true };
    }
    if (act === 'clearResolved') {
        rt.deviations = rt.deviations.filter(d => !d.resolved);
        return { ok: true, changed: true };
    }
    if (act === 'sync') {
        const sync = syncNow(state, widget);
        return Object.assign({ ok: true }, sync);
    }
    return { ok: false, error: '未知操作：' + act };
}

function doorLabel(door, locked) {
    if (locked) return '门锁着';
    if (door === 'open') return '门开着';
    if (door === 'ajar') return '门虚掩';
    if (door === 'closed') return '门关着';
    return '门状态未记';
}

function noiseWord(n) {
    const v = Number(n) || 0;
    if (v <= 8) return '几乎无声';
    if (v <= 20) return '轻微';
    if (v <= 40) return '中等';
    if (v <= 65) return '明显';
    return '很吵';
}

function renderPrompt(widget, state, cfgInput) {
    const template = String((widget && widget.prompt) || '').trim() || DEFAULT_SCHEDULE_PROMPT;
    const cfg = cfgInput || parseConfig(widget && widget.scheduleConfig);
    const snap = buildSnapshot(state, widget, cfg);
    const roomNoiseText = Object.keys(snap.roomNoise).length
        ? Object.entries(snap.roomNoise).sort((a, b) => b[1] - a[1]).map(([r, n]) => `${r} ${n}（${noiseWord(n)}）`).join('、') + `；峰值 ${snap.maxNoise}，基线 ${cfg.baselineNoise}`
        : `无人在活动，基线 ${cfg.baselineNoise}`;
    const charLines = snap.chars.map(c => {
        const status = c.status === 'deviation' ? `；⚠ 实际在「${c.actualRoom}」，与日程不符` : (c.status === 'unassigned' ? '；位置未记录' : '');
        let line;
        if (c.block) {
            line = `- ${c.name}：现在在【${c.expectedRoom || '未指定'}】${c.action || '活动'}（动静 ${c.noise} ${noiseWord(c.noise)}，${doorLabel(c.door, c.locked)}${c.note ? '；' + c.note : ''}）${status}`;
        } else {
            line = `- ${c.name}：当前时段没有固定日程（自由活动）${status}`;
        }
        const nexts = [];
        if (c.next) nexts.push(`${c.next.at} → ${c.next.room || '未指定'}：${c.next.action || '活动'}（动静 ${c.next.noise}）`);
        else if (c.next2) nexts.push(`明天 ${c.next2.at} → ${c.next2.block.room || '未指定'}：${c.next2.block.action || '活动'}（动静 ${c.next2.block.noise}）`);
        if (nexts.length) line += `；下一段：${nexts.join(' / ')}`;
        const later = c.next2 && c.next2.block && (!c.next || true) ? null : null;
        return line;
    });
    const upcomingLines = snap.upcoming.length
        ? snap.upcoming.map(u => `- ${u.inMinutes} 分钟后（${u.at}）${u.char} → ${u.room || '未指定'}：${u.action || '活动'}（动静 ${u.noise}，${noiseWord(u.noise)}）`)
        : ['- 时间窗内没有角色换场'];
    const devLines = snap.deviations.length
        ? snap.deviations.map(d => `- ${d.char}：实际在「${d.actual}」，日程应在「${d.expected}」${d.reason && !/^实际在/.test(d.reason) ? `（原因：${d.reason}）` : ''}——不要把他瞬移回日程位置，按实际位置演，并保留造成偏差的原因`)
        : ['- 无（所有角色都在日程位置）'];
    const presentText = snap.presentNames.length ? snap.presentNames.join('、') : '无';
    const vars = {
        '{{time}}': snap.timeText,
        '{{step}}': `${cfg.stepMinutes} 分钟 / 回合${cfg.autoAdvance && !snap.paused ? '（自动推进）' : '（不自动推进）'}`,
        '{{noise}}': roomNoiseText,
        '{{noise_max}}': String(snap.maxNoise),
        '{{present}}': presentText,
        '{{char_schedules}}': charLines.length ? charLines.join('\n') : '- 暂无角色作息',
        '{{upcoming_events}}': upcomingLines.join('\n'),
        '{{deviations}}': devLines.join('\n'),
    };
    let out = template;
    for (const [k, v] of Object.entries(vars)) out = out.split(k).join(v);
    return out;
}

function readField(widget, field, state) {
    if (!widget) return null;
    const f = String(field || 'noise').trim();
    const snap = buildSnapshot(state || {}, widget);
    const low = f.toLowerCase();
    if (!low || low === 'noise' || low === 'maxnoise' || low === 'max_noise') return snap.maxNoise;
    if (low === 'totalnoise' || low === 'total_noise') return snap.totalNoise;
    if (low === 'deviations' || low === 'conflicts') return snap.deviations.length;
    if (low === 'minutestonext' || low === 'minutes_to_next' || low === 'minutes') return snap.minUpcoming == null ? 9999 : snap.minUpcoming;
    if (low === 'events' || low === 'upcoming') return snap.upcoming.length;
    const dot = f.indexOf('.');
    if (dot > 0) {
        const prefix = f.slice(0, dot).toLowerCase();
        const rest = f.slice(dot + 1).trim();
        if (prefix === 'noise' || prefix === 'char') {
            const name = prefix === 'char' ? rest.split('.').pop() : rest;
            const c = snap.chars.find(x => normText(x.name) === normText(name) || normText(x.id) === normText(name));
            return c ? c.noise : null;
        }
        if (prefix === 'roomnoise' || prefix === 'room') {
            const hit = Object.entries(snap.roomNoise).find(([r]) => normText(r) === normText(rest));
            return hit ? hit[1] : 0;
        }
        if (prefix === 'minutes') {
            const c = snap.chars.find(x => normText(x.name) === normText(rest) || normText(x.id) === normText(rest));
            return c && c.next ? c.next.inMinutes : 9999;
        }
        if (prefix === 'deviations') {
            return snap.deviations.filter(d => normText(d.char) === normText(rest)).length;
        }
        if (prefix === 'present') {
            const c = snap.chars.find(x => normText(x.name) === normText(rest) || normText(x.id) === normText(rest));
            return c && c.present ? 1 : 0;
        }
    }
    return null;
}

function brief(widget, state) {
    const cfg = parseConfig(widget && widget.scheduleConfig);
    const snap = buildSnapshot(state || {}, widget, cfg);
    const who = snap.chars.map(c => `${c.name}@${c.expectedRoom || '自由'}`).join('、');
    return `作息调度台（${snap.timeText}${who ? ' · ' + who : ''}）`;
}

module.exports = {
    COLOR_PALETTE,
    DEFAULT_SCHEDULE_CONFIG,
    DEFAULT_SCHEDULE_PROMPT,
    timeToMinutes,
    minutesToTime,
    normalizeConfig,
    parseConfig,
    normalizeRuntime,
    gameMinutes,
    setGameMinutes,
    fmtGameTime,
    blockAt,
    buildSnapshot,
    syncNow,
    afterTurn,
    applyAction,
    renderPrompt,
    readField,
    brief,
    findWidget,
    ensureRuntime,
    advanceGameMinutes,
    noiseWord,
    doorLabel,
};