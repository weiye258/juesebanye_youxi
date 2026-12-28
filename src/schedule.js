// 多角色作息 · 动静调度台（前端）
// 纯 DOM + CSS 实现：HUD 紧凑卡片、全屏可拖拽编辑面板（24h 时间轴 / 拖放时间块 / 角色轨 /
// 房间·动作·动静·门状态编辑 / 偏差处理 / 提示词实时预览 / JSON 同步）。
// 数据结构与计算规则与 server-plugin/engine/schedule.js 保持一致。

export const SCHEDULE_COLORS = ['#4f8cff', '#ff6f91', '#f5a623', '#36c98f', '#a78bfa', '#f97316', '#14b8a6', '#e11d48'];

// 默认「家·半景大宅」房间名（当前会话没有自定义 homeMapConfig 时用这份）
export const SCHEDULE_DEFAULT_HOME_ROOMS = ['主卧', '衣帽间', '主卫', '书房', '我的卧室', '阳台', '走廊', '玄关', '客卫', '厨房', '餐厅', '客厅', '客房', '储物间', '洗衣房', '影音室', '佣人房', '后廊', '车库'];

// 调度台「AI 生成作息」的默认生成模板（留空设置里的覆盖项时使用）。
// 这里的占位符由 buildScheduleGenPrompt 用当前世界 / 角色 / 所选地图房间 / 已有作息 / 额外要求替换。
export const SCHEDULE_GEN_DEFAULT_PROMPT = `你是一位 RPG 世界的作息编排助手。请根据下面的世界设定、角色资料、当前所选地图的房间和已有作息，为每个角色设计一份自然、有生活感、带一点戏剧张力的 24 小时作息表。

【世界】
{{world}}
【玩家】{{player}}
【需要安排的角色】
{{characters}}
【可用地图与房间】{{map_label}}
{{rooms}}
【当前时间与位置】{{current_time}}
【已有作息（可参考，也可以按需要重排）】
{{existing_schedule}}
【额外要求（玩家这次特别想安排的内容）】
{{extra}}

输出要求：
- 只输出一个 JSON 对象，不要输出解释、Markdown 标题或多余文字。格式：
{"characters":[{"name":"角色名","role":"一句身份/气质","color":"#4f8cff","blocks":[{"start":"00:00","end":"06:30","room":"主卧","action":"睡觉","noise":5,"door":"locked","locked":true,"note":"睡得很沉"}]}]}
- 必须为上面列出的每个角色各生成一条作息轨，角色名逐字一致，不能多角色、不能漏角色。
- 每个角色从 00:00 到 24:00 必须连续覆盖、不重叠、不留空档；跨午夜可以拆成两段，也可以写 end:"24:00"。
- 每个角色 6~12 段；动作、房间、动静（0~100 整数）要符合人物身份与关系：睡觉 0~10、安静独处/看书 10~25、洗漱/吃饭 20~35、做饭/打扫/看电视 30~50、洗澡/争执/多人活动 50~80、异常响动 80~100。
- room 必须从「可用地图与房间」里选，原文照抄；如果角色确实离家外出，可以写「外出」，不要生造列表里没有的室内房间。
- door 只能填 open / ajar / closed / locked；locked 是布尔值。涉及隐私、换衣、洗澡、亲密独处时可以合理关门/反锁；普通公共空间保持 open。
- note 写给主持人的感官细节：会发出什么声音、隔门能不能听见、角色习惯或小秘密，最多 40 字。
- 可以安排容易独处、被偷听、被打断、深夜活动等有张力的时段，但只写日常动作与氛围，不写露骨性行为细节。
- 使用 {{language}} 输出所有文本。只输出 JSON。`;

export const SCHEDULE_DEFAULT_CONFIG = {
    version: 1,
    stepMinutes: 10,
    autoAdvance: true,
    autoPlace: true,
    lookaheadMinutes: 120,
    baselineNoise: 10,
    mapSource: 'auto',
    rooms: [],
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

export const SCHEDULE_DEFAULT_PROMPT = `【多角色作息 · 动静调度台】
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

export function scheduleDefaultConfigJson() { return JSON.stringify(SCHEDULE_DEFAULT_CONFIG, null, 2); }

export function scheduleDefaultTrigger() {
    return {
        id: 'sched_noise_peak', field: 'noise', op: '>=', value: 55, enabled: true, auto: true,
        prompt: '【作息调度台 · 动静阈值】{{widgetLabel}} 的当前动静峰值到了 {{value}}（阈值 {{threshold}}）。本轮必须让附近角色对这个动静做出与位置相符的反应：听见的人可以停下手里的动作、皱眉、朝声源看或问一句；隔着关门的角色只能觉得「隐约有声音」，不能知道具体发生了什么。',
    };
}

// 一键给当前会话造一个「开箱即用」的作息调度台：自动套用当前角色 + 默认作息 + 示例动静触发
export function createDefaultScheduleWidget(state, id = '') {
    const cfg = resolveScheduleCharactersForState(SCHEDULE_DEFAULT_CONFIG, state);
    const cfgJson = JSON.stringify(cfg, null, 2);
    const trigger = scheduleDefaultTrigger();
    return {
        id: id || `schedule_${Date.now().toString(36)}${Math.floor(Math.random() * 90 + 10)}`,
        type: 'schedule',
        label: '多角色作息 · 动静调度台',
        icon: '🕒',
        position: 'hud_left',
        accent: '#38bdf8',
        config: { scheduleConfig: cfgJson },
        prompt: SCHEDULE_DEFAULT_PROMPT,
        scheduleConfig: cfgJson,
        scheduleRuntime: { paused: false, deviations: [], ignored: [], lastExpected: {}, lastSyncAbs: 0 },
        mapTriggers: [],
        sendTriggers: [trigger],
        thresholds: [trigger],
    };
}

function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function pad2(n) { return String(n).padStart(2, '0'); }
function num(v, fb) { const n = Number(v); return Number.isFinite(n) ? n : fb; }
function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
function normText(v) { return String(v == null ? '' : v).trim().toLowerCase(); }
function clone(o) { return JSON.parse(JSON.stringify(o)); }

export function scheduleTimeToMinutes(v) {
    const s = String(v == null ? '' : v).trim();
    if (!s) return NaN;
    const m = s.match(/^(\d{1,2})(?::(\d{1,2}))?$/);
    if (!m) return NaN;
    const h = Number(m[1]); const mi = Number(m[2] || 0);
    if (!Number.isFinite(h) || !Number.isFinite(mi) || h < 0 || h > 24 || mi < 0 || mi > 59) return NaN;
    return clamp(h * 60 + mi, 0, 1440);
}
export function scheduleMinutesToTime(raw) {
    let m = Math.round(Number(raw) || 0);
    m = ((m % 1440) + 1440) % 1440;
    return `${pad2(Math.floor(m / 60))}:${pad2(m % 60)}`;
}
export function scheduleGameMinutes(state) {
    const gt = (state && state.active && state.active.gameTime) || {};
    const day = Math.max(1, Math.floor(num(gt.day, 1)));
    const hour = clamp(Math.floor(num(gt.hour, 8)), 0, 23);
    const minute = clamp(Math.floor(num(gt.minute, 0)), 0, 59);
    return { day, hour, minute, abs: (day - 1) * 1440 + hour * 60 + minute, time: `${pad2(hour)}:${pad2(minute)}` };
}

function normalizeBlock(raw, idx, charId) {
    if (!raw || typeof raw !== 'object') return null;
    const start = scheduleTimeToMinutes(raw.start);
    let end = scheduleTimeToMinutes(raw.end);
    if (!Number.isFinite(start) || !Number.isFinite(end) || start >= 1440) return null;
    if (end === 1440) end = 0;
    const room = String(raw.room == null ? '' : raw.room).trim().slice(0, 40);
    const action = String(raw.action == null ? '' : raw.action).trim().slice(0, 80);
    const noise = clamp(Math.round(num(raw.noise, 10)), 0, 100);
    const door = ['open', 'ajar', 'closed', 'locked'].includes(String(raw.door || '')) ? String(raw.door) : '';
    return {
        id: String(raw.id || `${charId}_b${idx + 1}`).slice(0, 40),
        start: scheduleMinutesToTime(start),
        end: String(raw.end || '').trim() === '24:00' ? '24:00' : scheduleMinutesToTime(end),
        room, action, noise, door,
        locked: raw.locked === true || door === 'locked',
        note: String(raw.note == null ? '' : raw.note).trim().slice(0, 160),
        enabled: raw.enabled !== false,
    };
}

export function normalizeScheduleConfig(raw) {
    let obj = raw;
    if (typeof raw === 'string') {
        try { obj = raw.trim() ? JSON.parse(raw) : {}; } catch (_) { obj = {}; }
    }
    if (!obj || typeof obj !== 'object') obj = {};
    const srcChars = Array.isArray(obj.characters) && obj.characters.length ? obj.characters : SCHEDULE_DEFAULT_CONFIG.characters;
    const characters = [];
    const seenIds = new Set();
    srcChars.slice(0, 10).forEach((c, ci) => {
        if (!c || typeof c !== 'object') return;
        const name = String(c.name || (c.id ? `角色${ci + 1}` : '')).trim().slice(0, 40);
        if (!name) return;
        let id = String(c.id || `char_${ci + 1}`).trim().replace(/[^\w\u4e00-\u9fa5-]/g, '_').slice(0, 30) || `char_${ci + 1}`;
        while (seenIds.has(id)) id += `_${ci + 1}`;
        seenIds.add(id);
        const seenB = new Set();
        const blocks = [];
        (Array.isArray(c.blocks) ? c.blocks : []).slice(0, 80).forEach((b, bi) => {
            const nb = normalizeBlock(b, bi, id);
            if (!nb) return;
            while (seenB.has(nb.id)) nb.id = `${id}_b${bi + 1}_${blocks.length}`;
            seenB.add(nb.id);
            blocks.push(nb);
        });
        blocks.sort((a, b) => scheduleTimeToMinutes(a.start) - scheduleTimeToMinutes(b.start));
        characters.push({
            id, name,
            color: /^#[0-9a-fA-F]{3,8}$/.test(String(c.color || '')) ? String(c.color) : SCHEDULE_COLORS[ci % SCHEDULE_COLORS.length],
            role: String(c.role || '').trim().slice(0, 40),
            blocks,
        });
    });
    const seenRooms = new Set();
    const rooms = [];
    (Array.isArray(obj.rooms) ? obj.rooms : []).forEach(x => {
        const r = String(x == null ? '' : x).trim().slice(0, 40);
        if (r && !seenRooms.has(r) && rooms.length < 80) { seenRooms.add(r); rooms.push(r); }
    });
    const mapSource = ['auto', 'homemap', 'nodemap', 'custom'].includes(String(obj.mapSource || '')) ? String(obj.mapSource) : 'auto';
    return {
        version: 1,
        stepMinutes: clamp(Math.round(num(obj.stepMinutes, 10)), 1, 240),
        autoAdvance: obj.autoAdvance !== false,
        autoPlace: obj.autoPlace !== false,
        lookaheadMinutes: clamp(Math.round(num(obj.lookaheadMinutes, 120)), 10, 720),
        baselineNoise: clamp(Math.round(num(obj.baselineNoise, 10)), 0, 100),
        mapSource,
        rooms,
        characters,
    };
}
export function parseScheduleConfig(raw) { return normalizeScheduleConfig(raw); }

// 把预置里的「角色A / 角色B」自动对应到当前会话里的角色（预置库本身保持通用）
export function resolveScheduleCharactersForState(cfg, state) {
    const out = normalizeScheduleConfig(cfg);
    const names = [];
    const push = n => { const s = String(n || '').trim(); if (s && !names.includes(s) && s !== String((state && state.playerName) || '').trim()) names.push(s); };
    ((state && state.hud && state.hud.chars) || []).forEach(c => c && push(c.name));
    ((state && state.roster && state.roster.members) || []).forEach(m => m && push(m.name));
    ((state && state.world && state.world.npcs) || []).forEach(n => n && push(n.name));
    if (!names.length) return out;
    const placeholders = ['角色A', '角色B'];
    let realIdx = 0;
    for (const c of out.characters) {
        if (!placeholders.includes(c.name)) continue;
        const nm = names[realIdx];
        if (!nm) continue;
        c.id = `char_${realIdx + 1}`;
        c.name = nm;
        c.color = SCHEDULE_COLORS[realIdx % SCHEDULE_COLORS.length];
        c.blocks.forEach((b, bi) => { b.id = `${c.id}_b${bi + 1}`; });
        realIdx += 1;
    }
    // 没对应到真实角色的占位轨丢掉（单角色会话不留一个多余的「角色B」）
    out.characters = out.characters.filter(c => !placeholders.includes(c.name));
    // 会话角色多于默认 2 条轨时，按最后一条模板续出更多角色轨（最多 10 条）
    while (realIdx < names.length && out.characters.length > 0 && out.characters.length < 10) {
        const tpl = out.characters[out.characters.length - 1];
        const copy = JSON.parse(JSON.stringify(tpl));
        const idx = realIdx + 1;
        copy.id = `char_${idx}`;
        copy.name = names[realIdx];
        copy.color = SCHEDULE_COLORS[realIdx % SCHEDULE_COLORS.length];
        copy.blocks.forEach((b, bi) => { b.id = `${copy.id}_b${bi + 1}`; });
        out.characters.push(copy);
        realIdx += 1;
    }
    return out;
}

// ─────────────────────────── AI 生成作息（前端：拼提示词 + 解析校验；模型调用走酒馆静默生成） ───────────────────────────

function scheduleCharLookup(state, name) {
    const key = normText(name);
    const hud = (state && state.hud && Array.isArray(state.hud.chars)) ? state.hud.chars : [];
    const hc = hud.find(c => c && normText(c.name) === key) || null;
    const npcs = (state && state.world && Array.isArray(state.world.npcs)) ? state.world.npcs : [];
    const np = npcs.find(c => c && normText(c.name) === key) || null;
    return Object.assign({}, np || {}, hc || {});
}

export function buildScheduleGenPrompt(state, cfg, extra = '', templateOverride = '') {
    const c = normalizeScheduleConfig(cfg);
    const tpl = String(templateOverride || '').trim() || SCHEDULE_GEN_DEFAULT_PROMPT;
    const map = scheduleMapInfo(state, c);
    const rooms = map.rooms.slice();
    if (map.resolvedSource === 'homemap' && !rooms.includes('外出')) rooms.push('外出');
    const w = (state && state.world) || {};
    const worldLines = [
        w.name ? `世界名：${w.name}` : '',
        w.genre ? `题材：${w.genre}` : '',
        w.tone ? `基调：${w.tone}` : '',
        w.heat ? `尺度：${w.heat}` : '',
        w.overview ? `概述：${String(w.overview).slice(0, 1500)}` : '',
    ].filter(Boolean).join('\n') || '（未命名世界）';
    const playerName = String((state && state.playerName) || '').trim() || '玩家';
    const charLines = c.characters.map(ch => {
        const hc = scheduleCharLookup(state, ch.name);
        const bits = [`- ${ch.name}`];
        if (ch.role) bits.push(`身份/气质：${ch.role}`);
        if (hc.mood) bits.push(`当前心情：${String(hc.mood).slice(0, 60)}`);
        if (hc.outfit) bits.push(`衣着：${String(hc.outfit).slice(0, 100)}`);
        if (hc.look) bits.push(`外貌/状态：${String(hc.look).slice(0, 120)}`);
        if (hc.affection != null || hc.desire != null) bits.push(`对玩家 好感${hc.affection != null ? hc.affection : '-'} 欲望${hc.desire != null ? hc.desire : '-'}${hc.stage ? ` 关系「${hc.stage}」` : ''}`);
        if (hc.note) bits.push(`备注：${String(hc.note).slice(0, 150)}`);
        if (hc.location) bits.push(`当前位置：${String(hc.location).slice(0, 40)}`);
        return bits.join('；');
    }).join('\n') || '（无，请按世界与玩家设定生成一条主要角色轨）';
    const existingLines = c.characters.map(ch => {
        const bs = (ch.blocks || []).map(b => `${b.start}-${b.end} ${b.room || '?'}/${b.action || '?'}/动静${b.noise}${b.door ? `/门${b.door}` : ''}`).join('；');
        return `- ${ch.name}：${bs || '（空）'}`;
    }).join('\n').slice(0, 3000);
    const gm = scheduleGameMinutes(state);
    const loc = String((state && state.active && (state.active.location || state.active.room)) || '').trim();
    const curLocs = c.characters.map(ch => {
        const hc = scheduleCharLookup(state, ch.name);
        return `${ch.name}${hc.location ? `在${hc.location}` : '位置未记'}`;
    }).join('、');
    const vars = {
        world: worldLines,
        player: playerName,
        characters: charLines,
        map_label: `${map.label}（来源：${map.source === 'auto' ? '自动' : (map.source === 'custom' ? '自定义' : (map.source === 'homemap' ? '家庭户型图' : '节点地图'))}）`,
        rooms: rooms.length ? rooms.join('、') : '（没有可用房间，请只使用「外出」）',
        current_time: `第${gm.day}天 ${gm.time}${loc ? `，当前地点：${loc}` : ''}${curLocs ? `；各角色当前实际位置：${curLocs}` : ''}`,
        existing_schedule: existingLines || '（空）',
        extra: String(extra || '').trim() || '（无，按世界与角色自然安排）',
        language: String(w.language || '中文').trim() || '中文',
    };
    return tpl.replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (m, k) => (Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : m));
}

function parseModelJsonLoose(rawText) {
    let s = String(rawText == null ? '' : rawText).trim();
    s = s.replace(/^\s*```[a-zA-Z]*\s*/, '').replace(/```\s*$/, '').trim();
    const start = s.indexOf('{');
    const end = s.lastIndexOf('}');
    if (start < 0 || end <= start) throw new Error('模型没有返回 JSON 对象');
    let body = s.slice(start, end + 1);
    try { return JSON.parse(body); } catch (_) { /* try light repairs */ }
    body = body.replace(/[“”]/g, '"').replace(/,\s*([}\]])/g, '$1').replace(/\u0000/g, '');
    try { return JSON.parse(body); } catch (err) { throw new Error('返回的 JSON 解析失败：' + err.message); }
}

function normalizeDoorValue(raw) {
    const s = String(raw == null ? '' : raw).trim().toLowerCase();
    if (['open', 'ajar', 'closed', 'locked'].includes(s)) return s;
    if (/锁/.test(s)) return 'locked';
    if (/虚掩|半开|留缝|门缝/.test(s)) return 'ajar';
    if (/关|闭/.test(s)) return 'closed';
    if (/开/.test(s)) return 'open';
    return '';
}

function makeRoomMatcher(rooms) {
    const list = (Array.isArray(rooms) ? rooms : []).map(x => String(x == null ? '' : x).trim()).filter(Boolean);
    const aliases = {
        '卫生间': ['主卫', '客卫', '浴室'], '厕所': ['主卫', '客卫'], '洗手间': ['主卫', '客卫'], '浴室': ['主卫', '客卫'],
        '卧室': ['主卧', '我的卧室', '客房'], '次卧': ['客房', '我的卧室'], '父母卧室': ['主卧'], '爸妈卧室': ['主卧'], '爸妈房间': ['主卧'],
        '饭厅': ['餐厅'], '书房': ['书房'], '厨房': ['厨房'], '阳台': ['阳台'], '客厅': ['客厅', '家中客厅'], '屋里': ['客厅'],
    };
    return raw => {
        const s = String(raw == null ? '' : raw).trim();
        if (!s) { const to = list[0] || '客厅'; return { room: to, fixed: true, from: '（空）', to, missing: false }; }
        if (list.includes(s)) return { room: s, fixed: false, from: s, to: s, missing: false };
        const clean = s.replace(/[「」“”"'【】\s]/g, '').replace(/(房间里|房间内|房间里|里|内|中)$/, '');
        if (list.includes(clean)) return { room: clean, fixed: true, from: s, to: clean, missing: false };
        for (const [k, targets] of Object.entries(aliases)) {
            if (clean === k || clean.includes(k)) {
                const hit = targets.find(t => list.includes(t));
                if (hit) return { room: hit, fixed: true, from: s, to: hit, missing: false };
            }
        }
        const inc = list.filter(r => clean.includes(r) || r.includes(clean)).sort((a, b) => b.length - a.length);
        if (inc.length) return { room: inc[0], fixed: true, from: s, to: inc[0], missing: false };
        const to = list.includes('客厅') ? '客厅' : (list[0] || '客厅');
        return { room: to, fixed: true, from: s, to, missing: true };
    };
}

// 把模型给的块修成 00:00–24:00 连续、不重叠；补齐空档、裁掉重叠
function repairGeneratedBlocks(rawBlocks, charId, fallbackRoom) {
    const segs = [];
    let dropped = 0;
    for (const b of (Array.isArray(rawBlocks) ? rawBlocks : [])) {
        if (!b || typeof b !== 'object') continue;
        const s = scheduleTimeToMinutes(b.start);
        let e = scheduleTimeToMinutes(b.end);
        if (!Number.isFinite(s) || !Number.isFinite(e) || s >= 1440) { dropped += 1; continue; }
        const endIs24 = String(b.end || '').trim() === '24:00' || e === 1440;
        if (endIs24) e = 1440;
        if (e <= s) {
            if (endIs24) { /* impossible since s<1440 */ }
            else if (e > 0) { // 跨午夜：拆成 [s,1440] + [0,e] 两段
                segs.push({ ...b, _s: s, _e: 1440 });
                segs.push({ ...b, _s: 0, _e: e });
            } else { // end === start → 丢弃
                dropped += 1;
            }
        } else {
            segs.push({ ...b, _s: s, _e: Math.min(1440, e) });
        }
    }
    segs.sort((a, b) => a._s - b._s || b._e - a._e);
    const out = [];
    let cursor = 0;
    let filled = 0;
    let trimmed = 0;
    const push = (s, e, base, isGap) => {
        if (e <= s) return;
        const night = (s < 6 * 60 || s >= 22 * 60);
        const b = base || {};
        out.push({
            id: '',
            start: scheduleMinutesToTime(s),
            end: e >= 1440 ? '24:00' : scheduleMinutesToTime(e),
            room: (isGap ? fallbackRoom : (b.room || fallbackRoom)) || '客厅',
            action: isGap ? (night ? '睡觉 / 休息' : '自由活动') : (b.action || '自由活动'),
            noise: isGap ? (night ? 5 : 15) : clamp(Math.round(num(b.noise, 15)), 0, 100),
            door: isGap ? (night ? 'closed' : 'open') : (b.door || ''),
            locked: isGap ? night : (b.locked === true || b.door === 'locked'),
            note: isGap ? '' : String(b.note || '').slice(0, 160),
            enabled: true,
        });
    };
    for (const seg of segs) {
        if (seg._s > cursor) { push(cursor, seg._s, null, true); filled += 1; }
        let s = Math.max(seg._s, cursor);
        if (seg._e <= s) { trimmed += 1; continue; }
        if (seg._s < cursor) trimmed += 1;
        push(s, seg._e, seg, false);
        cursor = seg._e;
    }
    if (cursor < 1440) { push(cursor, 1440, null, true); filled += 1; }
    if (!out.length) {
        push(0, 1440, null, true);
        filled += 1;
    }
    out.slice(0, 80).forEach((b, i) => { b.id = `${charId}_b${i + 1}`; });
    return { blocks: out.slice(0, 80), filled, trimmed, dropped };
}

// 解析并校验 AI 返回的作息 JSON：只保留当前角色、对齐所选地图房间、补齐 24h 连续时间轴
export function parseScheduleGenerationOutput(rawText, opts = {}) {
    let obj;
    try { obj = parseModelJsonLoose(rawText); } catch (err) { return { ok: false, error: err.message }; }
    let rawCfg = obj;
    if (obj && typeof obj.scheduleConfig === 'string' && obj.scheduleConfig.trim()) {
        try { rawCfg = JSON.parse(obj.scheduleConfig); } catch (_) { return { ok: false, error: 'scheduleConfig 字符串不是合法 JSON' }; }
    } else if (obj && obj.scheduleConfig && typeof obj.scheduleConfig === 'object') {
        rawCfg = obj.scheduleConfig;
    } else if (obj && obj.config && obj.config.scheduleConfig) {
        rawCfg = typeof obj.config.scheduleConfig === 'string' ? (() => { try { return JSON.parse(obj.config.scheduleConfig); } catch (_) { return null; } })() : obj.config.scheduleConfig;
    }
    if (!rawCfg || typeof rawCfg !== 'object') return { ok: false, error: '模型返回里没有可用的作息配置对象' };
    const rawChars = Array.isArray(rawCfg.characters) ? rawCfg.characters : (Array.isArray(obj.characters) ? obj.characters : []);
    if (!rawChars.length) return { ok: false, error: '模型返回的 JSON 缺少 characters 角色数组' };
    const baseCfg = normalizeScheduleConfig(opts.baseCfg || SCHEDULE_DEFAULT_CONFIG);
    const wanted = (Array.isArray(opts.characters) && opts.characters.length ? opts.characters : baseCfg.characters.map(c => ({ name: c.name, color: c.color, role: c.role })))
        .map(c => ({ name: String(c.name || '').trim(), color: /^#[0-9a-fA-F]{3,8}$/.test(String(c.color || '')) ? String(c.color) : '', role: String(c.role || '').trim() }))
        .filter(c => c.name);
    if (!wanted.length) return { ok: false, error: '当前作息配置里没有角色轨，先生成角色再试' };
    const roomList = (Array.isArray(opts.allowedRooms) && opts.allowedRooms.length)
        ? opts.allowedRooms.map(x => String(x || '').trim()).filter(Boolean)
        : scheduleMapInfo(opts.state || null, baseCfg).rooms.slice();
    if (opts.allowOut !== false && !roomList.includes('外出')) roomList.push('外出');
    const matchRoom = makeRoomMatcher(roomList);
    const baseByName = new Map(baseCfg.characters.map(c => [c.name, c]));
    const rawClean = rawChars.filter(c => c && typeof c === 'object');
    const byName = new Map();
    for (const rc of rawClean) {
        const nm = String(rc.name || '').trim();
        if (nm && !byName.has(nm)) byName.set(nm, rc);
    }
    const roomFixCounts = new Map();
    const reportFixes = [];
    const fixedRooms = [];
    let filledTotal = 0;
    let trimmedTotal = 0;
    let missingChars = [];
    let extraRemoved = 0;
    const outChars = [];
    for (const w of wanted) {
        let rc = byName.get(w.name) || null;
        let isMissing = false;
        if (!rc) {
            const loose = rawClean.find(x => { const nm = String(x.name || '').trim(); return nm && (nm.includes(w.name) || w.name.includes(nm)); });
            if (loose) rc = loose;
        }
        const baseCh = baseByName.get(w.name) || null;
        if (!rc) {
            isMissing = true;
            missingChars.push(w.name);
            rc = { name: w.name, role: (baseCh && baseCh.role) || w.role || '', color: (baseCh && baseCh.color) || w.color || '', blocks: (baseCh && baseCh.blocks) || [] };
        }
        const charId = `char_${outChars.length + 1}`;
        let rawBlocks = Array.isArray(rc.blocks) ? rc.blocks : [];
        const mapped = [];
        for (const rb of rawBlocks.slice(0, 80)) {
            if (!rb || typeof rb !== 'object') continue;
            const door = normalizeDoorValue(rb.door);
            const nb = normalizeBlock(Object.assign({}, rb, { door, locked: rb.locked === true || door === 'locked' }), mapped.length, charId);
            if (!nb) continue;
            const rm = matchRoom(nb.room);
            if (rm.fixed) {
                const key = `${rm.from}→${rm.to}`;
                roomFixCounts.set(key, (roomFixCounts.get(key) || 0) + 1);
                if (!fixedRooms.includes(key)) fixedRooms.push(key);
            }
            nb.room = rm.room;
            nb.door = normalizeDoorValue(nb.door) || nb.door;
            nb.locked = nb.locked === true || nb.door === 'locked';
            mapped.push(nb);
        }
        // 空档补齐时优先沿用该角色最常待的房间，否则用客厅/第一个地图房间
        let fallbackRoom = roomList.includes('客厅') ? '客厅' : (roomList[0] || '客厅');
        if (baseCh && Array.isArray(baseCh.blocks) && baseCh.blocks.length) {
            const cnt = new Map();
            baseCh.blocks.forEach(b => { const r = b.room; if (r) cnt.set(r, (cnt.get(r) || 0) + 1); });
            const top = [...cnt.entries()].sort((a, b) => b[1] - a[1])[0];
            if (top && roomList.includes(top[0])) fallbackRoom = top[0];
        }
        const repaired = repairGeneratedBlocks(mapped, charId, fallbackRoom);
        filledTotal += repaired.filled;
        trimmedTotal += repaired.trimmed + repaired.dropped;
        outChars.push({
            id: charId,
            name: w.name,
            color: /^#[0-9a-fA-F]{3,8}$/.test(String(rc.color || '')) ? String(rc.color) : ((baseCh && baseCh.color) || w.color || SCHEDULE_COLORS[outChars.length % SCHEDULE_COLORS.length]),
            role: String(rc.role || (baseCh && baseCh.role) || w.role || '').trim().slice(0, 40),
            blocks: repaired.blocks,
        });
    }
    // 模型多写的角色不计入
    const wantedSet = new Set(wanted.map(w => w.name));
    for (const rc of rawClean) {
        const nm = String(rc.name || '').trim();
        if (nm && !wantedSet.has(nm) && ![...wantedSet].some(w => w.includes(nm) || nm.includes(w))) extraRemoved += 1;
    }
    if (!fixedRooms.length) reportFixes.push('房间全部匹配所选地图');
    else reportFixes.push(`房间名对齐地图：${fixedRooms.slice(0, 5).map(x => x).join('、')}${fixedRooms.length > 5 ? ` 等 ${fixedRooms.length} 处` : ''}`);
    if (filledTotal) reportFixes.push(`补齐 ${filledTotal} 个 24h 空档`);
    if (trimmedTotal) reportFixes.push(`裁掉 ${trimmedTotal} 处重叠/无效时段`);
    if (missingChars.length) reportFixes.push(`保留原作息：${missingChars.join('、')}（模型漏了）`);
    if (extraRemoved) reportFixes.push(`忽略 ${extraRemoved} 个多余角色`);
    const cfg = normalizeScheduleConfig(Object.assign({}, baseCfg, { characters: outChars }));
    const reportLabel = opts.state ? scheduleMapInfo(opts.state, baseCfg).label : ((Array.isArray(opts.allowedRooms) && opts.allowedRooms.length) ? '所选地图' : '当前地图');
    return {
        ok: true,
        cfg,
        report: {
            summary: `按「${reportLabel}」生成 ${outChars.length} 条角色轨；${reportFixes.join('；')}`,
            missingChars, fixedRooms, filled: filledTotal, trimmed: trimmedTotal, extraRemoved,
        },
    };
}

function blockDuration(b) {
    const s = scheduleTimeToMinutes(b.start);
    let e = scheduleTimeToMinutes(b.end);
    if (e === 1440) e = 0;
    let d = e > s ? e - s : (e + 1440 - s);
    if (!Number.isFinite(d) || d <= 0) d = 1440;
    return d;
}
function blockOccurrences(block, nowAbs) {
    const s = scheduleTimeToMinutes(block.start);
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
    let best = null;
    for (const b of (char.blocks || [])) {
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
    let best = null;
    for (const b of (char.blocks || [])) {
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
    if (hc) return { location: String(hc.location || '').trim(), present: hc.present !== false };
    const npcs = (state && state.world && Array.isArray(state.world.npcs)) ? state.world.npcs : [];
    const np = npcs.find(c => c && normText(c.name) === key);
    if (np) return { location: String(np.location || np.room || '').trim(), present: np.present !== false };
    return { location: '', present: false };
}
function runtimeOf(widget) {
    let rt = widget && widget.scheduleRuntime;
    if (typeof rt === 'string') { try { rt = JSON.parse(rt); } catch (_) { rt = {}; } }
    if (!rt || typeof rt !== 'object') rt = {};
    if (!Array.isArray(rt.deviations)) rt.deviations = [];
    if (!Array.isArray(rt.ignored)) rt.ignored = [];
    if (!rt.lastExpected || typeof rt.lastExpected !== 'object') rt.lastExpected = {};
    return rt;
}

export function scheduleNoiseWord(n) {
    const v = Number(n) || 0;
    if (v <= 8) return '几乎无声';
    if (v <= 20) return '轻微';
    if (v <= 40) return '中等';
    if (v <= 65) return '明显';
    return '很吵';
}
export function scheduleDoorLabel(door, locked) {
    if (locked) return '门锁着';
    if (door === 'open') return '门开着';
    if (door === 'ajar') return '门虚掩';
    if (door === 'closed') return '门关着';
    return '门状态未记';
}

export function scheduleSnapshot(state, widget) {
    const cfg = parseScheduleConfig(widget && widget.scheduleConfig);
    const rt = runtimeOf(widget);
    const g = scheduleGameMinutes(state);
    const nowAbs = g.abs;
    const chars = [];
    const upcoming = [];
    const roomNoise = {};
    let maxNoise = 0, totalNoise = 0;
    for (const ch of cfg.characters) {
        const occ = blockAt(ch, nowAbs);
        const block = occ ? occ.block : null;
        const expectedRoom = block ? block.room : '';
        const loc = charLocation(state, ch.name);
        const actualRoom = loc.location || '';
        let status = 'free';
        if (block) status = !actualRoom ? 'unassigned' : (normText(actualRoom) === normText(expectedRoom) ? 'on_track' : 'deviation');
        const noise = block ? clamp(block.noise, 0, 100) : 0;
        if (block) {
            maxNoise = Math.max(maxNoise, noise);
            totalNoise += noise;
            const rk = actualRoom || expectedRoom || '未知';
            roomNoise[rk] = Math.max(roomNoise[rk] || 0, noise);
        }
        const nextOcc = nextBlockStart(ch, nowAbs);
        const next = nextOcc ? {
            at: scheduleMinutesToTime(((nextOcc.startAbs % 1440) + 1440) % 1440),
            inMinutes: Math.max(0, Math.round(nextOcc.startAbs - nowAbs)),
            room: nextOcc.block.room, action: nextOcc.block.action, noise: nextOcc.block.noise,
        } : null;
        if (next && next.inMinutes <= cfg.lookaheadMinutes) upcoming.push(Object.assign({ char: ch.name, charColor: ch.color }, next));
        let deviation = null;
        if (block && status === 'deviation') {
            const sk = `${ch.id || ch.name}@${block.id}`;
            const ignoredKey = `${sk}|${normText(actualRoom)}`;
            if (!rt.ignored.includes(ignoredKey)) {
                const stored = rt.deviations.find(d => !d.resolved && normText(d.char) === normText(ch.name) && normText(d.actual) === normText(actualRoom));
                deviation = stored || {
                    id: '', char: ch.name, actual: actualRoom, expected: expectedRoom, slotKey: sk,
                    reason: `实际在「${actualRoom}」，日程应在「${expectedRoom}」`, computed: true,
                };
            }
        }
        chars.push({
            id: ch.id, name: ch.name, color: ch.color, role: ch.role, block, expectedRoom, actualRoom,
            present: loc.present, status, noise, door: block ? block.door : '', locked: block ? !!block.locked : false,
            action: block ? block.action : '', note: block ? block.note : '', next, deviation,
        });
    }
    upcoming.sort((a, b) => a.inMinutes - b.inMinutes);
    const deviations = chars.filter(c => c.deviation).map(c => c.deviation);
    const presentNames = [];
    const hudChars = (state && state.hud && Array.isArray(state.hud.chars)) ? state.hud.chars : [];
    for (const c of hudChars) if (c && c.present !== false && c.name && !presentNames.includes(c.name)) presentNames.push(c.name);
    if (state && state.playerName && !presentNames.includes(state.playerName)) presentNames.unshift(state.playerName);
    for (const c of chars) if (c.actualRoom && c.present && !presentNames.includes(c.name)) presentNames.push(c.name);
    return {
        time: g, timeText: `第${g.day}天 ${g.time}`, stepMinutes: cfg.stepMinutes, paused: rt.paused === true,
        lookaheadMinutes: cfg.lookaheadMinutes, chars, roomNoise, maxNoise, totalNoise,
        upcoming: upcoming.slice(0, 8), minUpcoming: upcoming.length ? upcoming[0].inMinutes : null,
        deviations, presentNames, cfg,
        runtimeDeviations: rt.deviations,
    };
}

export function readScheduleField(widget, field, state) {
    const f = String(field || 'noise').trim();
    const snap = scheduleSnapshot(state || {}, widget);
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
        if (prefix === 'deviations') return snap.deviations.filter(d => normText(d.char) === normText(rest)).length;
        if (prefix === 'present') {
            const c = snap.chars.find(x => normText(x.name) === normText(rest) || normText(x.id) === normText(rest));
            return c && c.present ? 1 : 0;
        }
    }
    return null;
}

export function renderSchedulePrompt(widget, state, cfgOverride) {
    const template = String((widget && widget.prompt) || '').trim() || SCHEDULE_DEFAULT_PROMPT;
    const w = Object.assign({}, widget, { scheduleConfig: cfgOverride ? JSON.stringify(cfgOverride) : (widget && widget.scheduleConfig) });
    const snap = scheduleSnapshot(state, w);
    const cfg = snap.cfg;
    const roomNoiseText = Object.keys(snap.roomNoise).length
        ? Object.entries(snap.roomNoise).sort((a, b) => b[1] - a[1]).map(([r, n]) => `${r} ${n}（${scheduleNoiseWord(n)}）`).join('、') + `；峰值 ${snap.maxNoise}，基线 ${cfg.baselineNoise}`
        : `无人在活动，基线 ${cfg.baselineNoise}`;
    const charLines = snap.chars.map(c => {
        const status = c.status === 'deviation' ? `；⚠ 实际在「${c.actualRoom}」，与日程不符` : (c.status === 'unassigned' ? '；位置未记录' : '');
        let line = c.block
            ? `- ${c.name}：现在在【${c.expectedRoom || '未指定'}】${c.action || '活动'}（动静 ${c.noise} ${scheduleNoiseWord(c.noise)}，${scheduleDoorLabel(c.door, c.locked)}${c.note ? '；' + c.note : ''}）${status}`
            : `- ${c.name}：当前时段没有固定日程（自由活动）${status}`;
        if (c.next) line += `；下一段：${c.next.at} → ${c.next.room || '未指定'}：${c.next.action || '活动'}（动静 ${c.next.noise}）`;
        return line;
    });
    const upcomingLines = snap.upcoming.length
        ? snap.upcoming.map(u => `- ${u.inMinutes} 分钟后（${u.at}）${u.char} → ${u.room || '未指定'}：${u.action || '活动'}（动静 ${u.noise}，${scheduleNoiseWord(u.noise)}）`)
        : ['- 时间窗内没有角色换场'];
    const devLines = snap.deviations.length
        ? snap.deviations.map(d => `- ${d.char}：实际在「${d.actual}」，日程应在「${d.expected}」${d.reason && !/^实际在/.test(d.reason) ? `（原因：${d.reason}）` : ''}——不要把他瞬移回日程位置，按实际位置演，并保留造成偏差的原因`)
        : ['- 无（所有角色都在日程位置）'];
    const vars = {
        '{{time}}': snap.timeText,
        '{{step}}': `${cfg.stepMinutes} 分钟 / 回合${cfg.autoAdvance && !snap.paused ? '（自动推进）' : '（不自动推进）'}`,
        '{{noise}}': roomNoiseText,
        '{{noise_max}}': String(snap.maxNoise),
        '{{present}}': snap.presentNames.length ? snap.presentNames.join('、') : '无',
        '{{char_schedules}}': charLines.length ? charLines.join('\n') : '- 暂无角色作息',
        '{{upcoming_events}}': upcomingLines.join('\n'),
        '{{deviations}}': devLines.join('\n'),
    };
    let out = template;
    for (const [k, v] of Object.entries(vars)) out = out.split(k).join(v);
    return out;
}

function miniBarHtml(snap, cfg) {
    const nowPct = (snap.time.hour * 60 + snap.time.minute) / 1440 * 100;
    const rows = cfg.characters.slice(0, 6).map(ch => {
        const segs = [];
        for (const b of ch.blocks) {
            if (b.enabled === false) continue;
            const s = scheduleTimeToMinutes(b.start);
            let e = scheduleTimeToMinutes(b.end);
            if (!Number.isFinite(s) || !Number.isFinite(e)) continue;
            if (e === 1440) e = 0;
            const dur = e > s ? e - s : (e + 1440 - s);
            const color = ch.color || '#4f8cff';
            const alpha = b.locked ? 0.5 : 0.8;
            if (s + dur <= 1440) {
                segs.push(`<div class="mari-sched-mini-seg" style="left:${(s / 1440 * 100).toFixed(3)}%;width:${(dur / 1440 * 100).toFixed(3)}%;background:${color};opacity:${alpha}" title="${esc(ch.name)} ${esc(b.start)}-${esc(b.end)} ${esc(b.action)}"></div>`);
            } else {
                segs.push(`<div class="mari-sched-mini-seg" style="left:${(s / 1440 * 100).toFixed(3)}%;width:${((1440 - s) / 1440 * 100).toFixed(3)}%;background:${color};opacity:${alpha}" title="${esc(ch.name)} ${esc(b.start)}-${esc(b.end)} ${esc(b.action)}"></div>`);
                segs.push(`<div class="mari-sched-mini-seg" style="left:0%;width:${((s + dur - 1440) / 1440 * 100).toFixed(3)}%;background:${color};opacity:${alpha}"></div>`);
            }
        }
        return `<div class="mari-sched-mini-row">${segs.join('')}</div>`;
    }).join('');
    return `
        <div class="mari-sched-mini">
            <div class="mari-sched-mini-rows">${rows}</div>
            <div class="mari-sched-mini-now" style="left:${nowPct.toFixed(3)}%"></div>
            <div class="mari-sched-mini-ticks"><span>0</span><span>6</span><span>12</span><span>18</span><span>24</span></div>
        </div>`;
}

export function scheduleBodyHtml(widget, state) {
    const cfg = parseScheduleConfig(widget && widget.scheduleConfig);
    const snap = scheduleSnapshot(state, widget);
    const charsHtml = snap.chars.map(c => {
        const dev = c.status === 'deviation';
        const roomText = c.status === 'deviation' ? `${c.actualRoom} ⚠ 日程:${c.expectedRoom}` : (c.actualRoom || c.expectedRoom || '位置未记');
        const next = c.next ? `<span class="mari-sched-next" title="下一段：${esc(c.next.room)} ${esc(c.next.action)}">${c.next.inMinutes}分后→${esc(c.next.room || '换场')}</span>` : '';
        return `<div class="mari-sched-chip ${dev ? 'dev' : ''}" style="--c:${c.color || '#4f8cff'}">
            <span class="dot"></span>
            <span class="nm">${esc(c.name)}</span>
            <span class="loc">${esc(roomText)}</span>
            <span class="act">${esc(c.action || '自由活动')}</span>
            <span class="nz" title="动静">${c.block ? c.noise : '-'}</span>
            <span class="nzbar"><i style="width:${c.block ? c.noise : 0}%"></i></span>
            ${next}
        </div>`;
    }).join('');
    const devs = snap.deviations.length
        ? `<div class="mari-sched-devline">⚠ ${snap.deviations.map(d => `${esc(d.char)} 在「${esc(d.actual)}」（日程：${esc(d.expected)}）`).join('；')}</div>`
        : '';
    const paused = snap.paused ? `<span class="mari-sched-paused">已暂停走表</span>` : '';
    return `
        <div class="mari-sched-body" data-sched-widget="${esc(widget.id)}">
            <div class="mari-sched-body-top">
                <div class="mari-sched-nowtxt">🕒 ${esc(snap.timeText)} ${paused}</div>
                <button class="mari-sched-open-btn" data-sched-open="${esc(widget.id)}" title="展开 24 小时时间轴编辑">展开调度台 ⛶</button>
            </div>
            ${miniBarHtml(snap, cfg)}
            <div class="mari-sched-chips">${charsHtml || '<div class="mari-hint">还没有角色作息轨，点「展开调度台」添加</div>'}</div>
            ${devs}
        </div>`;
}

// ─────────────────────────── 全屏可拖拽编辑面板 ───────────────────────────

let panelEl = null;
let panelCtx = null;
let panelDraft = null; // { widget, cfg, state, tab, selected:{charId, blockId}, dirty }
let panelDragWindow = null;

function findWidgetInState(state, id) {
    const list = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
    return id ? list.find(w => w && String(w.id) === String(id)) : list.find(w => w && w.type === 'schedule');
}

// 调度台的「地图配置」：决定 AI 生成作息和房间下拉使用哪份地图的房间
export function scheduleMapInfo(state, cfg) {
    const rawCfg = cfg && typeof cfg === 'object' ? cfg : {};
    const widgets = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
    const hm = widgets.find(w => w && w.type === 'homemap');
    let homeRooms = [];
    if (hm) {
        try {
            const hc = typeof hm.homeMapConfig === 'string' ? JSON.parse(hm.homeMapConfig || '{}') : (hm.homeMapConfig || {});
            (Array.isArray(hc.rooms) ? hc.rooms : []).forEach(r => {
                const name = String(r && (r.name || r.id) || '').trim().slice(0, 40);
                if (name && !homeRooms.includes(name)) homeRooms.push(name);
            });
        } catch (_) { /* ignore */ }
    }
    if (!homeRooms.length) homeRooms = SCHEDULE_DEFAULT_HOME_ROOMS.slice();
    const nodeRooms = [];
    const nodes = (state && state.active && state.active.map && Array.isArray(state.active.map.nodes)) ? state.active.map.nodes : [];
    nodes.forEach(n => {
        const name = String(n && (n.name || n.label) || '').trim().slice(0, 40);
        if (name && !nodeRooms.includes(name)) nodeRooms.push(name);
    });
    const hasHome = !!hm || !nodeRooms.length;
    const source = ['auto', 'homemap', 'nodemap', 'custom'].includes(String(rawCfg.mapSource || '')) ? String(rawCfg.mapSource) : 'auto';
    let resolvedSource = 'homemap';
    let rooms = [];
    let label = '';
    if (source === 'custom') {
        resolvedSource = 'custom';
        rooms = (Array.isArray(rawCfg.rooms) ? rawCfg.rooms : []).map(x => String(x == null ? '' : x).trim().slice(0, 40)).filter(Boolean);
        rooms = rooms.filter((r, i) => rooms.indexOf(r) === i);
        if (!rooms.length) rooms = homeRooms.slice();
        label = '自定义房间列表';
    } else if (source === 'nodemap') {
        if (nodeRooms.length) { resolvedSource = 'nodemap'; rooms = nodeRooms.slice(); label = '当前节点地图'; }
        else { resolvedSource = 'homemap'; rooms = homeRooms.slice(); label = '节点地图暂无地点，改用家庭户型图'; }
    } else if (source === 'homemap') {
        resolvedSource = 'homemap'; rooms = homeRooms.slice(); label = '家庭户型图（家 · 半景大宅）';
    } else {
        if (hasHome) { resolvedSource = 'homemap'; rooms = homeRooms.slice(); label = '自动：家庭户型图'; }
        else { resolvedSource = 'nodemap'; rooms = nodeRooms.slice(); label = '自动：节点地图'; }
    }
    return { source, resolvedSource, label, rooms, homeRooms, nodeRooms };
}

export function resolveScheduleRooms(state, cfg) {
    return scheduleMapInfo(state, cfg).rooms.slice();
}

function extractRooms(state) {
    return scheduleMapInfo(state, null).rooms.slice();
}
function roomOptionsHtml(rooms, cur) {
    const opts = rooms.slice();
    if (cur && !opts.includes(cur)) opts.unshift(cur);
    return opts.map(r => `<option value="${esc(r)}" ${r === cur ? 'selected' : ''}>${esc(r)}</option>`).join('');
}

function blockSegments(b) {
    const s = scheduleTimeToMinutes(b.start);
    let e = scheduleTimeToMinutes(b.end);
    if (!Number.isFinite(s) || !Number.isFinite(e)) return [];
    if (e === 1440) return [{ s, e: 1440 }];
    if (e > s) return [{ s, e }];
    // 跨午夜：拆成 [start,1440] + [0,end]
    return [{ s, e: 1440 }, { s: 0, e }];
}

function renderTimelineHtml() {
    const { cfg, state, selected } = panelDraft;
    const rooms = resolveScheduleRooms(state, cfg);
    const now = scheduleGameMinutes(state);
    const nowMin = now.hour * 60 + now.minute;
    const nowPct = nowMin / 1440 * 100;
    const snap = scheduleSnapshot(state, Object.assign({}, panelDraft.widget, { scheduleConfig: JSON.stringify(cfg) }));
    const snapByChar = new Map(snap.chars.map(c => [c.id, c]));
    const ticks = [];
    for (let h = 0; h <= 24; h += 2) {
        ticks.push(`<div class="mari-sched-tick ${h % 6 === 0 ? 'major' : ''}" style="left:${(h / 24 * 100).toFixed(3)}%"><span>${h === 24 ? '24' : pad2(h)}</span></div>`);
    }
    const grid = [];
    for (let h = 0; h <= 24; h += 2) grid.push(`<div class="mari-sched-gridline ${h % 6 === 0 ? 'major' : ''}" style="left:${(h / 24 * 100).toFixed(3)}%"></div>`);
    const rows = cfg.characters.map(ch => {
        const sn = snapByChar.get(ch.id) || { status: 'free', actualRoom: '' };
        const segsHtml = [];
        for (const b of ch.blocks) {
            if (b.enabled === false) continue;
            const isSel = selected && selected.charId === ch.id && selected.blockId === b.id;
            for (const seg of blockSegments(b)) {
                const left = seg.s / 1440 * 100;
                const width = Math.max(0.2, (seg.e - seg.s) / 1440 * 100);
                const isMain = seg.s === scheduleTimeToMinutes(b.start);
                const label = isMain ? `<span class="mari-sched-blk-act">${esc(b.action || '活动')}</span><span class="mari-sched-blk-meta">${esc(b.room || '未指定')} · 🔊${b.noise}${b.locked ? ' · 🔒' : ''}</span>` : '';
                segsHtml.push(`<div class="mari-sched-block ${isSel ? 'selected' : ''} ${isMain ? 'main' : 'wrap'}" data-char-id="${esc(ch.id)}" data-block-id="${esc(b.id)}" data-seg="${isMain ? 'main' : 'wrap'}" style="left:${left.toFixed(3)}%;width:${width.toFixed(3)}%;--c:${ch.color || '#4f8cff'}" title="${esc(b.start)}–${esc(b.end)} ${esc(b.room)} ${esc(b.action)} 动静${b.noise}">
                    ${isMain ? '<div class="mari-sched-rz-l" title="拖动调整开始时间"></div>' : ''}
                    <div class="mari-sched-blk-inner">${label}</div>
                    ${isMain && segsHtml.length >= 0 ? '<div class="mari-sched-rz-r" title="拖动调整结束时间"></div>' : ''}
                </div>`);
            }
        }
        const statusChip = sn.status === 'deviation'
            ? `<span class="mari-sched-st warn">实际在 ${esc(sn.actualRoom)}</span>`
            : (sn.status === 'unassigned' ? `<span class="mari-sched-st">位置未记</span>` : `<span class="mari-sched-st ok">按日程</span>`);
        return `<div class="mari-sched-row">
            <div class="mari-sched-rowlabel" style="--c:${ch.color || '#4f8cff'}">
                <div class="mari-sched-rowtop"><span class="dot"></span><span class="nm" title="${esc(ch.name)}">${esc(ch.name)}</span><button class="mari-sched-mini-btn" data-sched-add-block="${esc(ch.id)}" title="给该角色新增时段">＋时段</button></div>
                <div class="mari-sched-rowsub">${esc(ch.role || '')} ${statusChip}</div>
            </div>
            <div class="mari-sched-track" data-char-id="${esc(ch.id)}">
                ${grid.join('')}
                ${segsHtml.join('')}
                <div class="mari-sched-nowline" style="left:${nowPct.toFixed(3)}%"></div>
            </div>
        </div>`;
    }).join('');
    const genBanner = panelDraft.genReport
        ? `<div class="mari-sched-genbanner"><span>✨ AI 已生成作息并应用为草稿（还没保存）· ${esc(panelDraft.genReport.summary)}</span>${panelDraft.preGenCfg ? '<button class="mari-sched-mini-btn" data-sched-gen-undo>↩ 恢复生成前作息</button>' : ''}</div>`
        : '';
    return `
        <div class="mari-sched-tl">
            ${genBanner}
            <div class="mari-sched-ruler-wrap"><div class="mari-sched-ruler">${ticks.join('')}</div></div>
            <div class="mari-sched-rows">${rows || '<div class="mari-hint">还没有角色作息轨，点右侧「＋添加角色」</div>'}</div>
            <div class="mari-sched-tl-hint">提示：拖动时间块移动，拖左右边缘拉伸；双击轨道空白处新增时段；时间块吸附 ${Math.max(5, Math.min(cfg.stepMinutes, 15))} 分钟。当前 ${esc(now.time)}。</div>
        </div>`;
}

function renderInspectorHtml() {
    const { cfg, state, selected } = panelDraft;
    const map = scheduleMapInfo(state, cfg);
    const rooms = map.rooms;
    const mapRoomsForCustom = (Array.isArray(cfg.rooms) && cfg.rooms.length ? cfg.rooms : map.rooms).join('\n');
    const snap = scheduleSnapshot(state, Object.assign({}, panelDraft.widget, { scheduleConfig: JSON.stringify(cfg) }));
    let blockCard = `<div class="mari-sched-insp-empty">点击时间轴上的时间块进行编辑<br>或双击空白轨道新增时段</div>`;
    if (selected) {
        const ch = cfg.characters.find(c => c.id === selected.charId);
        const b = ch && ch.blocks.find(x => x.id === selected.blockId);
        if (ch && b) {
            const doors = [['', '未记录'], ['open', '开着'], ['ajar', '虚掩'], ['closed', '关着'], ['locked', '锁着']];
            blockCard = `
                <div class="mari-sched-insp-title"><span class="dot" style="background:${ch.color}"></span>${esc(ch.name)} 的时段</div>
                <label class="mari-sched-fld"><span>动作</span><input data-sched-blk="action" value="${esc(b.action)}" placeholder="睡觉 / 做饭 / 看新闻…"></label>
                <label class="mari-sched-fld"><span>房间</span><input data-sched-blk="room" list="mari-sched-rooms" value="${esc(b.room)}" placeholder="主卧 / 客厅…"></label>
                <datalist id="mari-sched-rooms">${roomOptionsHtml(rooms, '')}</datalist>
                <div class="mari-sched-fld2">
                    <label class="mari-sched-fld"><span>开始</span><input data-sched-blk="start" value="${esc(b.start)}" placeholder="HH:MM"></label>
                    <label class="mari-sched-fld"><span>结束</span><input data-sched-blk="end" value="${esc(b.end)}" placeholder="HH:MM 或 24:00"></label>
                </div>
                <div class="mari-sched-fld"><span>动静 <b data-sched-noise-val>${b.noise}</b>（0 几乎无声 / 100 很吵，${scheduleNoiseWord(b.noise)}）</span>
                    <input type="range" min="0" max="100" step="1" value="${b.noise}" data-sched-blk="noise">
                </div>
                <div class="mari-sched-fld2">
                    <label class="mari-sched-fld"><span>门状态</span><select data-sched-blk="door">${doors.map(([v, l]) => `<option value="${v}" ${String(b.door || '') === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
                    <label class="mari-sched-check"><input type="checkbox" data-sched-blk="locked" ${b.locked ? 'checked' : ''}> 房门反锁</label>
                </div>
                <label class="mari-sched-fld"><span>备注 / 给模型的细节</span><textarea data-sched-blk="note" rows="2" placeholder="例如：抽油烟机很响，听不见客厅说话">${esc(b.note)}</textarea></label>
                <div class="mari-sched-btnrow">
                    <button class="mari-sched-btn" data-sched-dup-block>复制时段</button>
                    <button class="mari-sched-btn danger" data-sched-del-block>删除时段</button>
                </div>`;
        }
    }
    const charList = cfg.characters.map(ch => `
        <div class="mari-sched-charrow" data-char-id="${esc(ch.id)}">
            <input type="color" value="${/^#[0-9a-fA-F]{6}$/.test(ch.color) ? ch.color : '#4f8cff'}" data-sched-char-color="${esc(ch.id)}" title="轨道颜色">
            <input data-sched-char-name="${esc(ch.id)}" value="${esc(ch.name)}" placeholder="角色名">
            <span class="mari-sched-char-n">${ch.blocks.length} 段</span>
            <button class="mari-sched-mini-btn danger" data-sched-del-char="${esc(ch.id)}" title="删除这个角色轨">删除</button>
        </div>`).join('');
    const devs = snap.deviations.map((d, i) => `
        <div class="mari-sched-devcard">
            <div><b>${esc(d.char)}</b> 实际在「${esc(d.actual)}」，日程应在「${esc(d.expected)}」</div>
            ${d.id ? `<div class="mari-sched-devbtns"><button class="mari-sched-mini-btn" data-sched-resolve="${esc(d.id)}" data-ignore="0">归位到日程房间</button><button class="mari-sched-mini-btn" data-sched-resolve="${esc(d.id)}" data-ignore="1">忽略本次</button></div>` : '<div class="mari-sched-devbtns"><span class="mari-sched-devnote">保存并同步后会生成可处理记录</span></div>'}
        </div>`).join('');
    return `
        <div class="mari-sched-insp">
            <div class="mari-sched-insp-sec">${blockCard}</div>
            <div class="mari-sched-insp-sec">
                <div class="mari-sched-insp-title">角色轨管理 <button class="mari-sched-mini-btn" data-sched-add-char>＋添加角色</button></div>
                <div class="mari-sched-charlist">${charList || '<div class="mari-hint">暂无角色轨</div>'}</div>
            </div>
            <div class="mari-sched-insp-sec">
                <div class="mari-sched-insp-title">当前时间与设置</div>
                <div class="mari-sched-setgrid">
                    <label class="mari-sched-fld"><span>每回合推进（分钟）</span><input type="number" min="1" max="240" data-sched-cfg="stepMinutes" value="${cfg.stepMinutes}"></label>
                    <label class="mari-sched-fld"><span>预告未来（分钟）</span><input type="number" min="10" max="720" data-sched-cfg="lookaheadMinutes" value="${cfg.lookaheadMinutes}"></label>
                    <label class="mari-sched-fld"><span>房间基础动静</span><input type="number" min="0" max="100" data-sched-cfg="baselineNoise" value="${cfg.baselineNoise}"></label>
                </div>
                <label class="mari-sched-check"><input type="checkbox" data-sched-cfg="autoAdvance" ${cfg.autoAdvance ? 'checked' : ''}> 每回合自动推进时钟</label>
                <label class="mari-sched-check"><input type="checkbox" data-sched-cfg="autoPlace" ${cfg.autoPlace ? 'checked' : ''}> 角色跟着日程换房（仅当上一时段也在日程位置时）</label>
            </div>
            <div class="mari-sched-insp-sec">
                <div class="mari-sched-insp-title">🗺 地图与房间 <button class="mari-sched-mini-btn" data-sched-map-edit="${cfg.mapSource === 'custom' ? '1' : '0'}">${cfg.mapSource === 'custom' ? '编辑自定义房间' : '✏ 改成自定义'}</button></div>
                <label class="mari-sched-fld"><span>房间来源（AI 生成作息 / 房间下拉都用这份地图）</span>
                    <select data-sched-map-source>
                        <option value="auto" ${cfg.mapSource === 'auto' ? 'selected' : ''}>自动（有户型图用户型图，否则节点地图）</option>
                        <option value="homemap" ${cfg.mapSource === 'homemap' ? 'selected' : ''}>家庭户型图（家 · 半景大宅）</option>
                        <option value="nodemap" ${cfg.mapSource === 'nodemap' ? 'selected' : ''}>当前节点地图</option>
                        <option value="custom" ${cfg.mapSource === 'custom' ? 'selected' : ''}>自定义房间列表</option>
                    </select>
                </label>
                <div class="mari-sched-mapmeta">当前使用：<b>${esc(map.label)}</b> · ${rooms.length} 个房间${map.resolvedSource === 'homemap' ? '（另允许「外出」）' : ''}</div>
                <div class="mari-sched-roomchips">${rooms.map(r => `<span>${esc(r)}</span>`).join('')}${map.resolvedSource === 'homemap' ? '<span class="dim">外出</span>' : ''}</div>
                ${cfg.mapSource === 'custom' ? `<textarea class="mari-sched-maprooms" data-sched-map-rooms rows="3" spellcheck="false" placeholder="每行一个房间名，例如：主卧&#10;客厅&#10;厨房">${esc(mapRoomsForCustom)}</textarea>
                <div class="mari-sched-hint">每行 / 逗号分隔一个房间名。AI 生成作息和房间下拉都会按这里的列表来；想用地图里的房间，切回上面「家庭户型图 / 当前节点地图」即可。</div>` : `<div class="mari-sched-hint">AI 生成作息和房间下拉都按这份地图的原文房间名，生成结果会自动对齐；你重画地图 / 换地图后，切一下来源或点「✨ AI 生成作息」就能跟着新地图配合。</div>`}
            </div>
            <div class="mari-sched-insp-sec">
                <div class="mari-sched-insp-title">位置偏差 <span class="mari-sched-badge ${snap.deviations.length ? 'warn' : ''}">${snap.deviations.length}</span></div>
                ${devs || '<div class="mari-sched-insp-empty small">所有角色都在日程位置</div>'}
            </div>
        </div>`;
}

function renderPromptTabHtml() {
    const { widget, cfg, state } = panelDraft;
    const text = renderSchedulePrompt(widget, state, cfg);
    return `
        <div class="mari-sched-prompttab">
            <div class="mari-sched-promptbar">
                <span>这是当前时间下实际会注入大模型的完整提示词（模板 + 实时计算的作息快照）。</span>
                <button class="mari-sched-btn" data-sched-edit-template>✎ 编辑提示词模板</button>
            </div>
            <pre class="mari-sched-promptpre" id="mari-sched-prompt-pre">${esc(text)}</pre>
            <div class="mari-sched-placeholders">
                <b>可用占位符：</b>
                <code>{{time}}</code> 当前游戏时间 ·
                <code>{{step}}</code> 每回合推进 ·
                <code>{{noise}}</code> 当前房间动静 ·
                <code>{{noise_max}}</code> 峰值动静 ·
                <code>{{present}}</code> 在场角色 ·
                <code>{{char_schedules}}</code> 每角色当前时段/下一段 ·
                <code>{{upcoming_events}}</code> 预告即将触发 ·
                <code>{{deviations}}</code> 位置偏差
            </div>
        </div>`;
}

function currentScheduleGenPrompt() {
    const tpl = panelCtx && typeof panelCtx.getScheduleGenPrompt === 'function' ? panelCtx.getScheduleGenPrompt() : '';
    return buildScheduleGenPrompt(panelDraft.state, panelDraft.cfg, panelDraft.genExtra || '', tpl);
}

function renderAiTabHtml() {
    const { state, cfg } = panelDraft;
    const map = scheduleMapInfo(state, cfg);
    const rooms = map.rooms.slice();
    if (map.resolvedSource === 'homemap' && !rooms.includes('外出')) rooms.push('外出');
    const promptText = (panelDraft.genPromptDirty && panelDraft.genPrompt) ? panelDraft.genPrompt : currentScheduleGenPrompt();
    const busy = !!panelDraft.genBusy;
    return `
        <div class="mari-sched-aitab">
            <div class="mari-sched-aicard">
                <div class="mari-sched-ainote">✨ 让模型按当前世界设定、角色资料、所选地图房间和已有作息，生成一份 24 小时连续作息 JSON。程序会自动校验：角色名必须对得上、房间名对齐所选地图、补齐空档、裁掉重叠。生成结果只进时间轴草稿（不自动保存），你检查 / 拖动修改后再点「保存时间轴」。</div>
                <div class="mari-sched-aicur">当前地图：<b>${esc(map.label)}</b> · ${rooms.length} 个房间：${esc(rooms.slice(0, 18).join('、'))}${rooms.length > 18 ? '…' : ''}
                    <button class="mari-sched-mini-btn" data-sched-gen-gomap>改地图来源</button></div>
                <label class="mari-sched-fld"><span>这次想让模型怎么排（可选，只影响本次生成）</span>
                    <textarea data-sched-gen-extra rows="2" placeholder="例如：王秀兰晚上洗完澡在卧室；王建国下午常喝醉在客厅；给两人留一些容易独处 / 会被打断的时段">${esc(panelDraft.genExtra || '')}</textarea></label>
                <div class="mari-sched-promptbar">
                    <span>发给模型的完整生成提示词（可临时改；想永久改默认模板请到 设置 → HUD 控件 → 作息调度台 · AI 生成作息提示词）</span>
                    <button class="mari-sched-btn" data-sched-gen-refresh>↺ 按当前地图 / 角色重算提示词</button>
                </div>
                <textarea class="mari-sched-genprompt" data-sched-gen-prompt rows="13" spellcheck="false" ${busy ? 'disabled' : ''}>${esc(promptText)}</textarea>
                ${panelDraft.genError ? `<div class="mari-sched-genmsg error">⚠ ${esc(panelDraft.genError)}</div>` : ''}
                ${panelDraft.genReport ? `<div class="mari-sched-genmsg ok">✅ 上次生成结果：${esc(panelDraft.genReport.summary)}</div>` : ''}
                <div class="mari-sched-btnrow">
                    <button class="mari-sched-btn primary" data-sched-gen-run ${busy ? 'disabled' : ''}>${busy ? '⏳ 模型正在生成作息…' : '✨ 让模型生成作息'}</button>
                    ${panelDraft.preGenCfg ? '<button class="mari-sched-btn" data-sched-gen-undo>↩ 恢复生成前作息</button>' : ''}
                </div>
                <div class="mari-sched-hint">生成会用当前酒馆连接的模型静默跑一次（不写入聊天记录，可在设置 → 日志里看请求）；失败或 JSON 不合法时保留当前作息不动。</div>
            </div>
        </div>`;
}

function renderJsonTabHtml() {
    const { cfg } = panelDraft;
    return `
        <div class="mari-sched-jsontab">
            <div class="mari-sched-promptbar">
                <span>直接编辑完整作息 JSON（角色轨 / 时间块 / 动静 / 门状态 / 推进设置）。改完点「应用 JSON」回到时间轴预览，再点保存。</span>
                <button class="mari-sched-btn" data-sched-apply-json>应用 JSON 到时间轴</button>
            </div>
            <textarea class="mari-sched-jsonarea" id="mari-sched-json-area" spellcheck="false">${esc(JSON.stringify(cfg, null, 2))}</textarea>
        </div>`;
}

function panelHtml() {
    const { widget, cfg, state, tab, dirty } = panelDraft;
    const snap = scheduleSnapshot(state, Object.assign({}, widget, { scheduleConfig: JSON.stringify(cfg) }));
    const tabs = [['timeline', '时间轴编辑'], ['ai', '✨ AI 生成作息'], ['prompt', '发给模型的提示词'], ['json', '作息 JSON']];
    return `
        <div class="mari-sched-backdrop" data-sched-close></div>
        <div class="mari-sched-win" id="mari-sched-win">
            <div class="mari-sched-head" data-sched-win-drag>
                <div class="mari-sched-title">🕒 多角色作息 · 动静调度台 ${dirty ? '<span class="mari-sched-dirty">● 未保存</span>' : ''}</div>
                <div class="mari-sched-clock">
                    <span class="mari-sched-clocktxt">${esc(snap.timeText)}</span>
                    <span class="mari-sched-pausedflag">${snap.paused ? '⏸ 已暂停走表' : '▶ 自动走表'}</span>
                </div>
                <div class="mari-sched-headbtns">
                    <button class="mari-sched-btn" data-sched-act="pause">${snap.paused ? '▶ 继续走表' : '⏸ 暂停走表'}</button>
                    <button class="mari-sched-btn" data-sched-advance="-5">-5分</button>
                    <button class="mari-sched-btn" data-sched-advance="${cfg.stepMinutes}">+${cfg.stepMinutes}分</button>
                    <button class="mari-sched-btn" data-sched-advance="30">+30分</button>
                    <button class="mari-sched-btn primary" data-sched-save>💾 保存时间轴</button>
                    <button class="mari-sched-btn" data-sched-close title="关闭">✕</button>
                </div>
            </div>
            <div class="mari-sched-tabs">
                ${tabs.map(([k, l]) => `<button class="mari-sched-tab ${tab === k ? 'active' : ''}" data-sched-tab="${k}">${l}</button>`).join('')}
                <div class="mari-sched-headtip">当前 ${esc(snap.timeText)} · 峰值动静 ${snap.maxNoise} · 偏差 ${snap.deviations.length}${dirty ? ' · 记得保存' : ''}</div>
            </div>
            <div class="mari-sched-main">
                ${tab === 'timeline' ? `<div class="mari-sched-tlwrap">${renderTimelineHtml()}${renderInspectorHtml()}</div>` : (tab === 'prompt' ? renderPromptTabHtml() : (tab === 'json' ? renderJsonTabHtml() : renderAiTabHtml()))}
            </div>
            <div class="mari-sched-resize" title="拖动调整窗口大小"></div>
        </div>`;
}

function getDraftBlock() {
    const { cfg, selected } = panelDraft;
    if (!selected) return null;
    const ch = cfg.characters.find(c => c.id === selected.charId);
    const b = ch && ch.blocks.find(x => x.id === selected.blockId);
    return ch && b ? { ch, b } : null;
}

function saveDraftToWidget() {
    const cfg = normalizeScheduleConfig(panelDraft.cfg);
    panelDraft.cfg = cfg;
    const nextWidget = clone(panelDraft.widget);
    nextWidget.scheduleConfig = JSON.stringify(cfg);
    nextWidget.config = Object.assign({}, nextWidget.config || {}, { scheduleConfig: nextWidget.scheduleConfig });
    return nextWidget;
}

async function doSave(reason = '') {
    if (!panelCtx) return;
    const nextWidget = saveDraftToWidget();
    const nextWidgets = ((panelDraft.state && panelDraft.state.hud && panelDraft.state.hud.widgets) || []).map(w => String(w.id) === String(nextWidget.id) ? nextWidget : w);
    try {
        await panelCtx.saveWidgets(nextWidgets);
        panelDraft.widget = nextWidget;
        panelDraft.dirty = false;
        panelDraft.genReport = null;
        panelDraft.genError = '';
        panelDraft.preGenCfg = null;
        try { await panelCtx.scheduleAction(nextWidget.id, 'sync', {}); } catch (_) { /* ignore */ }
        await reloadPanelState();
        if (reason) panelCtx.toast(reason);
        renderPanel();
    } catch (err) {
        panelCtx.toast('保存失败：' + (err && err.message ? err.message : err));
    }
}

async function reloadPanelState() {
    if (!panelCtx) return;
    try {
        const st = await panelCtx.getState();
        if (st && st.hud && st.hud.widgets) {
            const w = findWidgetInState(st, panelDraft.widget.id);
            if (w) {
                panelDraft.state = st;
                panelDraft.widget = clone(w);
            }
        }
    } catch (_) { /* ignore */ }
}

async function doAction(action, payload) {
    if (!panelCtx) return;
    if (panelDraft.dirty && action !== 'sync') {
        panelCtx.toast('时间轴有未保存修改：先保存时间轴，再操作时间 / 偏差');
        return;
    }
    try {
        await panelCtx.scheduleAction(panelDraft.widget.id, action, payload || {});
        await reloadPanelState();
        // 重新按服务端保存的配置刷新 draft（避免旧草稿覆盖服务端状态）
        panelDraft.cfg = parseScheduleConfig(panelDraft.widget.scheduleConfig);
        renderPanel();
    } catch (err) {
        panelCtx.toast('操作失败：' + (err && err.message ? err.message : err));
    }
}

function addBlockForChar(charId, startMin) {
    const { cfg } = panelDraft;
    const ch = cfg.characters.find(c => c.id === charId);
    if (!ch) return;
    if (ch.blocks.length >= 80) { panelCtx.toast('一个角色最多 80 个时段'); return; }
    const snap = ch.blocks;
    const s = clamp(Math.round((startMin == null ? 8 * 60 : startMin) / 5) * 5, 0, 1435);
    const b = {
        id: `${ch.id}_b${Date.now().toString(36)}${Math.floor(Math.random() * 100)}`,
        start: scheduleMinutesToTime(s), end: scheduleMinutesToTime(Math.min(1440, s + 60) % 1440 || 0),
        room: '', action: '新时段', noise: 15, door: '', locked: false, note: '', enabled: true,
    };
    if (s + 60 >= 1440) b.end = '24:00';
    ch.blocks.push(b);
    ch.blocks.sort((a, c) => scheduleTimeToMinutes(a.start) - scheduleTimeToMinutes(c.start));
    panelDraft.selected = { charId, blockId: b.id };
    panelDraft.dirty = true;
    renderPanel();
}

function syncBlockVisualDuringDrag(el, b, mode) {
    const inner = el.querySelector('.mari-sched-blk-inner');
    if (!inner) return;
    const act = inner.querySelector('.mari-sched-blk-act');
    const meta = inner.querySelector('.mari-sched-blk-meta');
    if (meta) meta.textContent = `${b.room || '未指定'} · 🔊${b.noise}${b.locked ? ' · 🔒' : ''}`;
    el.title = `${b.start}–${b.end} ${b.room} ${b.action} 动静${b.noise}`;
}

function applyDragDelta(b, orig, deltaMin, mode, snapStep) {
    let s = scheduleTimeToMinutes(orig.start);
    let e = scheduleTimeToMinutes(orig.end);
    const endIs24 = String(orig.end).trim() === '24:00';
    let endAbs = (endIs24 || e === 1440) ? 1440 : (e > s ? e : e + 1440);
    const dur = endAbs - s;
    if (mode === 'move') {
        const maxStart = 1440 - Math.min(dur, 1440);
        const ns = clamp(Math.round((s + deltaMin) / snapStep) * snapStep, 0, Math.max(0, maxStart));
        const endAbsNew = ns + dur;
        b.start = scheduleMinutesToTime(ns);
        b.end = endAbsNew >= 1440 ? (endAbsNew === 1440 ? '24:00' : scheduleMinutesToTime(endAbsNew % 1440)) : scheduleMinutesToTime(endAbsNew);
    } else if (mode === 'resize-r') {
        const baseEnd = e === 1440 || endIs24 ? 1440 : (e > s ? e : e + 1440);
        // 拉伸右边缘：结束时间跟随鼠标，限制在 [start + 吸附步长, 24:00]
        const ne = clamp(Math.round((baseEnd + deltaMin) / snapStep) * snapStep, s + snapStep, 1440);
        b.end = ne >= 1440 ? '24:00' : scheduleMinutesToTime(ne);
    } else if (mode === 'resize-l') {
        const maxStart = Math.min(1439, endAbs - snapStep);
        const ns = clamp(Math.round((s + deltaMin) / snapStep) * snapStep, 0, Math.max(0, maxStart));
        b.start = scheduleMinutesToTime(ns);
        // end 保持绝对位置：若原 end 跨午夜（end <= 新 start），保持原 end 写法
        b.end = String(orig.end).trim() === '24:00' ? '24:00' : scheduleMinutesToTime(e);
    }
}

function wireTimelineInteractions(win) {
    const { cfg } = panelDraft;
    const snapStep = Math.max(5, Math.min(cfg.stepMinutes, 15));
    // 点击 / 拖动时间块
    win.querySelectorAll('.mari-sched-block').forEach(el => {
        const charId = el.dataset.charId;
        const blockId = el.dataset.blockId;
        const isWrap = el.dataset.seg !== 'main';
        const track = el.closest('.mari-sched-track');
        el.addEventListener('pointerdown', ev => {
            if (ev.button !== 0) return;
            ev.stopPropagation();
            panelDraft.selected = { charId, blockId };
            const got = getDraftBlock();
            if (!got) return;
            if (isWrap) {
                // 跨午夜的第二段只用于选中编辑，拖动请用主段
                renderPanel();
                return;
            }
            const orig = clone(got.b);
            const mode = ev.target.classList.contains('mari-sched-rz-l') ? 'resize-l'
                : (ev.target.classList.contains('mari-sched-rz-r') ? 'resize-r' : 'move');
            const rect = track.getBoundingClientRect();
            const pxPerMin = rect.width / 1440;
            const startX = ev.clientX;
            let moved = false;
            el.setPointerCapture && el.setPointerCapture(ev.pointerId);
            const onMove = e => {
                const deltaMin = (e.clientX - startX) / pxPerMin;
                if (Math.abs(e.clientX - startX) > 3) moved = true;
                applyDragDelta(got.b, orig, deltaMin, mode, snapStep);
                // 视觉实时更新
                const segs = blockSegments(got.b);
                const mainSeg = segs[0];
                el.style.left = (mainSeg.s / 1440 * 100).toFixed(3) + '%';
                el.style.width = (Math.max(0.2, (mainSeg.e - mainSeg.s) / 1440 * 100)).toFixed(3) + '%';
                syncBlockVisualDuringDrag(el, got.b, mode);
            };
            const onUp = () => {
                window.removeEventListener('pointermove', onMove);
                window.removeEventListener('pointerup', onUp);
                if (moved) {
                    panelDraft.dirty = true;
                    // 规范化时间并重绘
                    const fixed = normalizeScheduleConfig(panelDraft.cfg);
                    panelDraft.cfg = fixed;
                }
                renderPanel();
            };
            window.addEventListener('pointermove', onMove);
            window.addEventListener('pointerup', onUp);
        });
    });
    // 双击空白轨新增
    win.querySelectorAll('.mari-sched-track').forEach(track => {
        track.addEventListener('dblclick', ev => {
            if (ev.target.closest('.mari-sched-block')) return;
            const rect = track.getBoundingClientRect();
            const pct = clamp((ev.clientX - rect.left) / rect.width, 0, 1);
            const min = Math.round((pct * 1440) / snapStep) * snapStep;
            addBlockForChar(track.dataset.charId, min);
        });
    });
}

function wireInspector(win) {
    const got = getDraftBlock();
    win.querySelectorAll('[data-sched-blk]').forEach(inp => {
        const key = inp.dataset.schedBlk;
        const apply = () => {
            if (!got) return;
            const b = got.b;
            if (key === 'locked') b.locked = !!inp.checked;
            else if (key === 'noise') {
                b.noise = clamp(Math.round(Number(inp.value) || 0), 0, 100);
                const val = win.querySelector('[data-sched-noise-val]');
                if (val) val.textContent = String(b.noise);
                const fld = inp.closest('.mari-sched-fld');
                if (fld) fld.querySelector('span').innerHTML = `动静 <b data-sched-noise-val>${b.noise}</b>（0 几乎无声 / 100 很吵，${scheduleNoiseWord(b.noise)}）`;
            } else if (key === 'start' || key === 'end') {
                const v = String(inp.value || '').trim();
                const tm = scheduleTimeToMinutes(v);
                if (!Number.isFinite(tm) || (key === 'start' && tm >= 1440) || (key === 'end' && tm > 1440)) {
                    panelCtx.toast('时间格式应为 HH:MM（结束可填 24:00）');
                    renderPanel();
                    return;
                }
                b[key] = (key === 'end' && tm === 1440) ? '24:00' : scheduleMinutesToTime(tm);
            } else {
                b[key] = String(inp.value || '');
            }
            got.ch.blocks.sort((a, c) => scheduleTimeToMinutes(a.start) - scheduleTimeToMinutes(c.start));
            panelDraft.dirty = true;
            if (key !== 'note') renderPanel();
        };
        if (inp.tagName === 'SELECT' || inp.type === 'checkbox') inp.addEventListener('change', apply);
        else inp.addEventListener('change', apply);
    });
    const dupBtn = win.querySelector('[data-sched-dup-block]');
    if (dupBtn) dupBtn.addEventListener('click', () => {
        if (!got) return;
        const nb = clone(got.b);
        nb.id = `${got.ch.id}_b${Date.now().toString(36)}${Math.floor(Math.random() * 100)}`;
        nb.action = (nb.action || '时段') + '（副本）';
        got.ch.blocks.push(nb);
        got.ch.blocks.sort((a, c) => scheduleTimeToMinutes(a.start) - scheduleTimeToMinutes(c.start));
        panelDraft.selected = { charId: got.ch.id, blockId: nb.id };
        panelDraft.dirty = true;
        renderPanel();
    });
    const delBtn = win.querySelector('[data-sched-del-block]');
    if (delBtn) delBtn.addEventListener('click', () => {
        if (!got) return;
        got.ch.blocks = got.ch.blocks.filter(x => x.id !== got.b.id);
        panelDraft.selected = null;
        panelDraft.dirty = true;
        renderPanel();
    });
    // 角色轨管理
    win.querySelectorAll('[data-sched-char-name]').forEach(inp => {
        inp.addEventListener('change', () => {
            const ch = cfgFind(inp.dataset.schedCharName);
            const v = String(inp.value || '').trim().slice(0, 40);
            if (!ch || !v) { renderPanel(); return; }
            ch.name = v; panelDraft.dirty = true; renderPanel();
        });
    });
    win.querySelectorAll('[data-sched-char-color]').forEach(inp => {
        inp.addEventListener('change', () => {
            const ch = cfgFind(inp.dataset.schedCharColor);
            if (!ch) return;
            ch.color = inp.value; panelDraft.dirty = true; renderPanel();
        });
    });
    win.querySelectorAll('[data-sched-del-char]').forEach(btn => btn.addEventListener('click', () => {
        const { cfg } = panelDraft;
        if (cfg.characters.length <= 1) { panelCtx.toast('至少保留一个角色轨'); return; }
        const ch = cfgFind(btn.dataset.schedDelChar);
        if (!ch) return;
        cfg.characters = cfg.characters.filter(c => c.id !== ch.id);
        panelDraft.selected = null;
        panelDraft.dirty = true;
        renderPanel();
    }));
    const addChar = win.querySelector('[data-sched-add-char]');
    if (addChar) addChar.addEventListener('click', () => {
        const { cfg } = panelDraft;
        if (cfg.characters.length >= 10) { panelCtx.toast('最多 10 个角色轨'); return; }
        const idx = cfg.characters.length;
        const id = `char_${idx + 1}_${Date.now().toString(36).slice(-3)}`;
        const color = SCHEDULE_COLORS[idx % SCHEDULE_COLORS.length];
        cfg.characters.push({
            id, name: `角色${idx + 1}`, color, role: '',
            blocks: [
                { id: `${id}_sleep`, start: '00:00', end: '07:00', room: '主卧', action: '睡觉', noise: 5, door: 'closed', locked: false, note: '', enabled: true },
                { id: `${id}_day`, start: '07:00', end: '23:00', room: '客厅', action: '自由活动', noise: 25, door: 'open', locked: false, note: '', enabled: true },
                { id: `${id}_night`, start: '23:00', end: '24:00', room: '主卧', action: '睡觉', noise: 5, door: 'closed', locked: false, note: '', enabled: true },
            ],
        });
        panelDraft.dirty = true;
        renderPanel();
    });
    // 配置项
    win.querySelectorAll('[data-sched-cfg]').forEach(inp => {
        inp.addEventListener('change', () => {
            const key = inp.dataset.schedCfg;
            const { cfg } = panelDraft;
            if (inp.type === 'checkbox') cfg[key] = !!inp.checked;
            else {
                const v = Number(inp.value);
                if (!Number.isFinite(v)) { renderPanel(); return; }
                if (key === 'stepMinutes') cfg.stepMinutes = clamp(Math.round(v), 1, 240);
                else if (key === 'lookaheadMinutes') cfg.lookaheadMinutes = clamp(Math.round(v), 10, 720);
                else if (key === 'baselineNoise') cfg.baselineNoise = clamp(Math.round(v), 0, 100);
            }
            panelDraft.dirty = true;
            renderPanel();
        });
    });
    // 地图与房间配置（AI 生成作息和房间下拉都依赖这里）
    const mapSourceSel = win.querySelector('[data-sched-map-source]');
    if (mapSourceSel) mapSourceSel.addEventListener('change', () => {
        const prev = scheduleMapInfo(panelDraft.state, panelDraft.cfg).rooms.slice();
        const v = ['auto', 'homemap', 'nodemap', 'custom'].includes(mapSourceSel.value) ? mapSourceSel.value : 'auto';
        panelDraft.cfg.mapSource = v;
        if (v === 'custom') {
            const cur = Array.isArray(panelDraft.cfg.rooms) ? panelDraft.cfg.rooms.filter(Boolean) : [];
            panelDraft.cfg.rooms = cur.length ? cur : prev;
        }
        panelDraft.dirty = true;
        panelDraft.genReport = null;
        panelDraft.genError = '';
        panelDraft.genPromptDirty = false;
        panelDraft.genPrompt = '';
        renderPanel();
    });
    win.querySelectorAll('[data-sched-map-rooms]').forEach(ta => ta.addEventListener('change', () => {
        const raw = String(ta.value || '').split(/[\n,，、;；]+/).map(s => s.trim().slice(0, 40)).filter(Boolean);
        const uniq = raw.filter((x, i) => raw.indexOf(x) === i).slice(0, 80);
        panelDraft.cfg.mapSource = 'custom';
        panelDraft.cfg.rooms = uniq;
        panelDraft.dirty = true;
        panelDraft.genReport = null;
        panelDraft.genError = '';
        panelDraft.genPromptDirty = false;
        panelDraft.genPrompt = '';
        renderPanel();
    }));
    const mapEditBtn = win.querySelector('[data-sched-map-edit]');
    if (mapEditBtn) mapEditBtn.addEventListener('click', () => {
        if (panelDraft.cfg.mapSource === 'custom') {
            const ta = win.querySelector('[data-sched-map-rooms]');
            if (ta) { ta.focus(); if (ta.select) ta.select(); }
            return;
        }
        const info = scheduleMapInfo(panelDraft.state, panelDraft.cfg);
        panelDraft.cfg.mapSource = 'custom';
        panelDraft.cfg.rooms = info.rooms.slice();
        panelDraft.dirty = true;
        panelDraft.genReport = null;
        panelDraft.genPromptDirty = false;
        panelDraft.genPrompt = '';
        renderPanel();
    });
    // 偏差处理（走服务端 action）
    win.querySelectorAll('[data-sched-resolve]').forEach(btn => btn.addEventListener('click', () => {
        doAction('resolveDeviation', { id: btn.dataset.schedResolve, ignore: btn.dataset.ignore === '1' });
    }));
}

async function runScheduleGeneration() {
    if (!panelDraft || panelDraft.genBusy) return;
    if (!panelCtx || typeof panelCtx.generateSchedule !== 'function') {
        panelDraft.genError = '当前页面还没接入模型生成接口（请手动重启酒馆 / 重新加载扩展后重试）';
        panelDraft.tab = 'ai';
        renderPanel();
        return;
    }
    const ta = document.querySelector('#mari-schedule-panel [data-sched-gen-prompt]');
    const prompt = String(ta ? ta.value : ((panelDraft.genPromptDirty && panelDraft.genPrompt) ? panelDraft.genPrompt : currentScheduleGenPrompt())).trim();
    if (!prompt) {
        panelDraft.genError = '生成提示词为空：先点「按当前地图 / 角色重算提示词」，或手动填写提示词';
        renderPanel();
        return;
    }
    if (panelDraft.dirty && !window.confirm('时间轴有未保存修改，生成新作息会先覆盖当前草稿（生成后可以用「恢复生成前作息」撤回）。继续吗？')) return;
    const widgetId = panelDraft.widget.id;
    const token = panelDraft.genToken;
    const beforeSnapshot = clone(panelDraft.cfg);
    panelDraft.genBusy = true;
    panelDraft.genError = '';
    panelDraft.genPrompt = prompt;
    panelDraft.genPromptDirty = true;
    renderPanel();
    try {
        const raw = await panelCtx.generateSchedule(prompt);
        if (!panelDraft || panelDraft.genToken !== token) return;
        const charList = panelDraft.cfg.characters.map(c => ({ name: c.name, color: c.color, role: c.role }));
        const map = scheduleMapInfo(panelDraft.state, panelDraft.cfg);
        const allowed = map.rooms.slice();
        if (map.resolvedSource === 'homemap' && !allowed.includes('外出')) allowed.push('外出');
        const parsed = parseScheduleGenerationOutput(raw, { baseCfg: panelDraft.cfg, characters: charList, allowedRooms: allowed, state: panelDraft.state });
        panelDraft.genBusy = false;
        if (!parsed.ok) {
            panelDraft.genError = parsed.error || '模型返回内容解析失败';
            panelDraft.genReport = null;
            renderPanel();
            if (panelCtx && panelCtx.toast) panelCtx.toast('生成结果无法解析，已保留原作息：' + panelDraft.genError);
            return;
        }
        panelDraft.preGenCfg = beforeSnapshot;
        panelDraft.cfg = parsed.cfg;
        panelDraft.selected = null;
        panelDraft.dirty = true;
        panelDraft.genReport = parsed.report || { summary: '已生成' };
        panelDraft.tab = 'timeline';
        renderPanel();
        if (panelCtx && panelCtx.toast) panelCtx.toast('已生成并应用到时间轴草稿（还没保存），检查后点「保存时间轴」');
    } catch (err) {
        if (!panelDraft || panelDraft.genToken !== token) return;
        panelDraft.genBusy = false;
        panelDraft.genError = '模型调用失败：' + (err && err.message ? err.message : String(err));
        renderPanel();
        if (panelCtx && panelCtx.toast) panelCtx.toast(panelDraft.genError);
    }
}

function cfgFind(charId) {
    return (panelDraft && panelDraft.cfg && panelDraft.cfg.characters.find(c => c.id === charId)) || null;
}

function wirePanelEvents(win) {
    // tabs
    win.querySelectorAll('[data-sched-tab]').forEach(btn => btn.addEventListener('click', () => {
        panelDraft.tab = btn.dataset.schedTab;
        renderPanel();
    }));
    // header actions
    win.querySelectorAll('[data-sched-close]').forEach(el => el.addEventListener('click', ev => {
        ev.preventDefault();
        if (panelDraft.dirty) {
            if (!window.confirm('时间轴有未保存修改，确定关闭吗？')) return;
        }
        closeSchedulePanel();
    }));
    win.querySelectorAll('[data-sched-act]').forEach(btn => btn.addEventListener('click', () => {
        doAction(btn.dataset.schedAct, {});
    }));
    win.querySelectorAll('[data-sched-advance]').forEach(btn => btn.addEventListener('click', () => {
        doAction('advance', { minutes: Number(btn.dataset.schedAdvance) || 0 });
    }));
    const saveBtn = win.querySelector('[data-sched-save]');
    if (saveBtn) saveBtn.addEventListener('click', () => doSave('时间轴已保存'));
    const editTpl = win.querySelector('[data-sched-edit-template]');
    if (editTpl) editTpl.addEventListener('click', () => {
        if (panelDraft.dirty) { panelCtx.toast('先保存时间轴，再编辑提示词模板'); return; }
        const id = panelDraft.widget.id;
        closeSchedulePanel();
        if (panelCtx && panelCtx.openWidgetEditor) panelCtx.openWidgetEditor(id);
    });
    const applyJson = win.querySelector('[data-sched-apply-json]');
    if (applyJson) applyJson.addEventListener('click', () => {
        const ta = win.querySelector('#mari-sched-json-area');
        try {
            const obj = JSON.parse(ta.value);
            if (!obj || !Array.isArray(obj.characters) || !obj.characters.length) throw new Error('需要包含非空 characters 数组');
            panelDraft.cfg = normalizeScheduleConfig(obj);
            panelDraft.selected = null;
            panelDraft.tab = 'timeline';
            panelDraft.dirty = true;
            renderPanel();
            panelCtx.toast('已应用到时间轴，检查后点「保存时间轴」');
        } catch (err) {
            panelCtx.toast('作息 JSON 格式不对：' + (err && err.message ? err.message : err));
        }
    });
    // header drag
    const head = win.querySelector('[data-sched-win-drag]');
    if (head) {
        head.addEventListener('pointerdown', ev => {
            if (ev.target.closest('button, input, select, textarea')) return;
            const rect = win.getBoundingClientRect();
            const offX = ev.clientX - rect.left;
            const offY = ev.clientY - rect.top;
            win.style.transform = 'none';
            win.style.left = rect.left + 'px';
            win.style.top = rect.top + 'px';
            win.style.width = rect.width + 'px';
            win.style.height = rect.height + 'px';
            const onMove = e => {
                const nx = clamp(e.clientX - offX, 0, Math.max(0, window.innerWidth - 160));
                const ny = clamp(e.clientY - offY, 0, Math.max(0, window.innerHeight - 60));
                win.style.left = nx + 'px';
                win.style.top = ny + 'px';
            };
            const onUp = () => {
                window.removeEventListener('pointermove', onMove);
                window.removeEventListener('pointerup', onUp);
            };
            window.addEventListener('pointermove', onMove);
            window.addEventListener('pointerup', onUp);
        });
    }
    // bottom-right resize handle
    const rz = win.querySelector('.mari-sched-resize');
    if (rz) {
        rz.addEventListener('pointerdown', ev => {
            ev.preventDefault();
            const rect = win.getBoundingClientRect();
            if (win.style.transform !== 'none') {
                win.style.transform = 'none';
                win.style.left = rect.left + 'px';
                win.style.top = rect.top + 'px';
            }
            const sw = rect.width, sh = rect.height, sx = ev.clientX, sy = ev.clientY;
            const onMove = e => {
                win.style.width = clamp(sw + e.clientX - sx, 680, window.innerWidth - 16) + 'px';
                win.style.height = clamp(sh + e.clientY - sy, 420, window.innerHeight - 16) + 'px';
            };
            const onUp = () => {
                window.removeEventListener('pointermove', onMove);
                window.removeEventListener('pointerup', onUp);
            };
            window.addEventListener('pointermove', onMove);
            window.addEventListener('pointerup', onUp);
        });
    }
    if (panelDraft.tab === 'timeline') {
        wireTimelineInteractions(win);
        wireInspector(win);
    }
    if (panelDraft.tab === 'ai') {
        win.querySelectorAll('[data-sched-gen-extra]').forEach(el => el.addEventListener('change', () => {
            panelDraft.genExtra = String(el.value || '');
            if (!panelDraft.genPromptDirty) { panelDraft.genPrompt = ''; }
            renderPanel();
        }));
        win.querySelectorAll('[data-sched-gen-prompt]').forEach(el => el.addEventListener('input', () => {
            panelDraft.genPrompt = String(el.value || '');
            panelDraft.genPromptDirty = true;
        }));
        win.querySelectorAll('[data-sched-gen-refresh]').forEach(btn => btn.addEventListener('click', () => {
            panelDraft.genPromptDirty = false;
            panelDraft.genPrompt = '';
            panelDraft.genError = '';
            renderPanel();
        }));
        win.querySelectorAll('[data-sched-gen-gomap]').forEach(btn => btn.addEventListener('click', () => {
            panelDraft.tab = 'timeline';
            renderPanel();
        }));
        win.querySelectorAll('[data-sched-gen-run]').forEach(btn => btn.addEventListener('click', () => { runScheduleGeneration(); }));
    }
    win.querySelectorAll('[data-sched-gen-undo]').forEach(btn => btn.addEventListener('click', () => {
        if (!panelDraft || !panelDraft.preGenCfg) return;
        panelDraft.cfg = normalizeScheduleConfig(clone(panelDraft.preGenCfg));
        panelDraft.preGenCfg = null;
        panelDraft.genReport = null;
        panelDraft.genError = '';
        panelDraft.selected = null;
        panelDraft.dirty = true;
        renderPanel();
        if (panelCtx && panelCtx.toast) panelCtx.toast('已恢复生成前的作息草稿（未保存）');
    }));
}

function renderPanel() {
    if (!panelEl || !panelDraft) return;
    // 保留窗口位置/尺寸
    const oldWin = panelEl.querySelector('#mari-sched-win');
    const pos = oldWin ? { left: oldWin.style.left, top: oldWin.style.top, width: oldWin.style.width, height: oldWin.style.height, transform: oldWin.style.transform } : null;
    panelEl.innerHTML = panelHtml();
    const win = panelEl.querySelector('#mari-sched-win');
    if (win && pos) {
        if (pos.left) win.style.left = pos.left;
        if (pos.top) win.style.top = pos.top;
        if (pos.width) win.style.width = pos.width;
        if (pos.height) win.style.height = pos.height;
        if (pos.transform) win.style.transform = pos.transform;
    }
    if (win) wirePanelEvents(win);
    const backdrop = panelEl.querySelector('.mari-sched-backdrop');
    if (backdrop) backdrop.addEventListener('click', () => {
        if (!panelDraft) return;
        if (panelDraft.dirty) { if (!window.confirm('时间轴有未保存修改，确定关闭吗？')) return; }
        closeSchedulePanel();
    });
}

export async function openSchedulePanel(widgetId, ctx) {
    panelCtx = ctx || {};
    let state = null;
    try { state = panelCtx.getState ? panelCtx.getState() : null; } catch (_) { state = null; }
    if (!state && panelCtx.getStateAsync) { try { state = await panelCtx.getStateAsync(); } catch (_) { state = null; } }
    let widget = findWidgetInState(state, widgetId);
    if (!widget && panelCtx.findWidget) widget = panelCtx.findWidget(widgetId);
    if (!widget) { if (panelCtx.toast) panelCtx.toast('找不到作息调度台控件，请先添加 / 刷新'); return; }
    const cfg = parseScheduleConfig(widget.scheduleConfig);
    panelDraft = {
        widget: clone(widget), cfg, state, tab: 'timeline', selected: null, dirty: false,
        genExtra: '', genPrompt: '', genPromptDirty: false, genBusy: false, genError: '', genReport: null, preGenCfg: null,
        genToken: `${Date.now()}_${Math.random().toString(36).slice(2)}`,
    };
    if (!panelEl) {
        panelEl = document.createElement('div');
        panelEl.id = 'mari-schedule-panel';
        document.body.appendChild(panelEl);
    }
    panelEl.style.display = 'block';
    renderPanel();
    // 如果从未初始化过 runtime，静默 sync 一次（补全位置/记录偏差），不阻断打开
    try {
        const hasRun = widget.scheduleRuntime && typeof widget.scheduleRuntime === 'object' && widget.scheduleRuntime.lastSyncAbs;
        if (!hasRun && panelCtx.scheduleAction) {
            await panelCtx.scheduleAction(widget.id, 'sync', {});
            await reloadPanelState();
            panelDraft.cfg = parseScheduleConfig(panelDraft.widget.scheduleConfig);
            renderPanel();
        }
    } catch (_) { /* ignore */ }
}

export function closeSchedulePanel() {
    if (panelEl) panelEl.style.display = 'none';
    if (panelEl) panelEl.innerHTML = '';
    panelDraft = null;
    panelCtx = null;
}