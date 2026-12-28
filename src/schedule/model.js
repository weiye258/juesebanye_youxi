// 多角色作息 · 数据模型：默认配置 / 规范化 / 时间换算 / 角色匹配（P3 从 schedule.js 拆出）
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

export function pad2(n) { return String(n).padStart(2, '0'); }
export function num(v, fb) { const n = Number(v); return Number.isFinite(n) ? n : fb; }
export function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
export function normText(v) { return String(v == null ? '' : v).trim().toLowerCase(); }
export function clone(o) { return JSON.parse(JSON.stringify(o)); }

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

export function normalizeBlock(raw, idx, charId) {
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
