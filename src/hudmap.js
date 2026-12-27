// HUD 家庭户型图插件（半景）
// 纯前端：读当前 state（当前地点 / 在场角色 / NPC 位置 / 时间）画一张家庭剖面户型图。
// 支持「门缝 / 磨砂玻璃 / 半帘 / 半开推拉门 / 熄灯」半景，以及：
//   - 漏字表现听清程度（□ 越多越听不清；听清度按半景方式配置）
//   - 家具遮挡（沙发 / 床 / 台面 / 浴缸沿 / 阳台矮墙挡住小人下半身，只露半个）
//   - 同屋两人以上时小人抖动（幅度 / 速度 / 触发人数可配置）
// 房间坐标、名字、关键词、漏音文本、effects 阈值都可以在「设置 → HUD 家庭户型图（半景插件）」里用 JSON 改。

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const DEFAULT_HUD_HOME_MAP = {
    title: '家 · 半景户型',
    subtitle: '门缝 / 磨砂 / 半帘 · 漏字越多听得越糊',
    effects: {
        occlude: true,              // 沙发/床/台面等遮挡小人，只露半个
        shake: true,                // 同屋多人时小人抖动
        shakeMinOccupants: 2,       // 同屋至少几人触发抖动
        shakeAmplitude: 1.15,       // 抖动幅度（SVG 坐标，约 1px）
        shakeSpeed: 0.55,           // 抖动一轮秒数，越小越快
        hear: true,                 // 显示漏音（漏字表现听清程度）
        hearMissingChar: '□',       // 听不清时补的漏字
        hearClarity: { open: 1, ajar: 0.62, frosted: 0.28, half: 0.5, curtain: 0.36, dark: 0.12 },
    },
    // 随时插入剧情：点户型图上的按钮（或直接点某个房间）→ 立刻让主持人在当前回合插入一件事，不消耗玩家回合。
    storyInject: {
        enabled: true,
        buttonLabel: '插入剧情',
        modalTitle: '随时插入剧情（不消耗玩家回合）',
        directiveName: 'Marinara 剧情插入',
        fallbackText: '（剧情发生了变化）',
        promptTemplate: '【剧情插入】玩家这一回合没有输入行动，但以下剧情/事件必须立刻在当前故事里发生：{{event}}\n发生/涉及地点：{{room}}。\n请主持人（GM）不要等待玩家行动，直接接续上一回合往下写：写出这件事如何发生、在场或附近角色的反应与局势变化；照常输出追踪标签（该移动/该换房间的角色用 [char: location="房间名"] 更新位置，有风险就掷骰），结尾用 [choices: ...] 给出玩家的下一步选项。不要替玩家决定行动或台词，也不要复述上一段。',
        presets: [
            { label: '爸翻身', room: '父母卧室', text: '父亲在床上翻了个身，含糊地咳嗽两声，像要醒过来。' },
            { label: '有人经过', room: '走廊', text: '走廊里传来拖鞋拖地的脚步声，有人正朝这边走来。' },
            { label: '妈喊你', room: '客厅', text: '母亲在客厅喊了你的名字，问你在做什么。' },
            { label: '手机震动', room: '我的卧室', text: '床头的手机突然震动起来，屏幕亮了一下又暗下去。' },
            { label: '浴室水停', room: '浴室', text: '浴室里的水声停了，门锁轻轻响了一下。' },
            { label: '楼下门响', room: '客厅', text: '楼下单元门“哐”地响了一声，有人上楼。' },
        ],
    },
    rooms: [
        { id: 'parents', name: '父母卧室', x: 12, y: 14, w: 78, h: 52, scene: 'parents', privacy: 'ajar', privacyLabel: '门缝', keywords: ['父母卧室', '父母', '爸妈', '主卧', '爸爸', '妈妈'], peek: '门虚掩着，只露出床尾和半张床；被子挡着床上的人，只露上半身', sound: '轻点…别出声' },
        { id: 'bath', name: '浴室', x: 94, y: 14, w: 52, h: 52, scene: 'bath', privacy: 'frosted', privacyLabel: '磨砂', keywords: ['浴室', '洗澡', '浴缸', '磨砂'], peek: '磨砂玻璃后透出半道模糊人影和水汽', sound: '哗啦…嗯…' },
        { id: 'mine', name: '我的卧室', x: 150, y: 14, w: 76, h: 52, scene: 'mine', privacy: 'ajar', privacyLabel: '半掩', keywords: ['我的卧室', '我的房间', '自己房间', '自己的房间', '次卧', '峰儿', '我的'], peek: '门缝里能看到书桌和半张床', sound: '别…进来…' },
        { id: 'balcony', name: '阳台', x: 230, y: 14, w: 58, h: 52, scene: 'balcony', privacy: 'curtain', privacyLabel: '半帘', keywords: ['阳台', '露台'], peek: '窗帘只拉了一半，外面晾着衣服', sound: '风…滴水…' },
        { id: 'hall', name: '走廊', x: 12, y: 70, w: 276, h: 16, scene: 'hall', privacy: 'open', privacyLabel: '', keywords: ['走廊', '过道', '玄关'], peek: '感应灯下的一条过道', sound: '' },
        { id: 'toilet', name: '厕所', x: 12, y: 90, w: 48, h: 86, scene: 'toilet', privacy: 'ajar', privacyLabel: '门缝', keywords: ['厕所', '马桶', '卫生间'], peek: '门没关严，洗手台只露出一角', sound: '哗啦…水声' },
        { id: 'kitchen', name: '厨房', x: 64, y: 90, w: 68, h: 86, scene: 'kitchen', privacy: 'half', privacyLabel: '半开', keywords: ['厨房', '灶台', '冰箱', '做饭'], peek: '推拉门半开，灶台和冰箱只看得见一半', sound: '滋啦…炒菜' },
        { id: 'living', name: '客厅', x: 136, y: 90, w: 152, h: 86, scene: 'living', privacy: 'open', privacyLabel: '沙发·电视', keywords: ['客厅', '沙发', '电视', '起居室'], peek: '沙发正对电视，沙发上的人被靠背挡住下半身', sound: '' },
    ],
};

function cloneDefault() {
    return JSON.parse(JSON.stringify(DEFAULT_HUD_HOME_MAP));
}

export function defaultHudHomeMapJson() {
    return JSON.stringify(cloneDefault(), null, 2);
}

const clampNum = (v, d, min, max) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : d;
};

export function parseHudHomeMapConfig(raw) {
    if (!raw) return cloneDefault();
    try {
        const obj = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (!obj || !Array.isArray(obj.rooms) || !obj.rooms.length) return cloneDefault();
        const base = cloneDefault();
        base.title = String(obj.title || base.title);
        base.subtitle = String(obj.subtitle || base.subtitle);
        const defEff = base.effects;
        const inEff = obj.effects && typeof obj.effects === 'object' ? obj.effects : {};
        const inClarity = inEff.hearClarity && typeof inEff.hearClarity === 'object' ? inEff.hearClarity : {};
        const clarity = {};
        for (const k of ['open', 'ajar', 'frosted', 'half', 'curtain', 'dark']) {
            clarity[k] = clampNum(inClarity[k], defEff.hearClarity[k], 0, 1);
        }
        base.effects = {
            occlude: inEff.occlude !== false,
            shake: inEff.shake !== false,
            shakeMinOccupants: Math.round(clampNum(inEff.shakeMinOccupants, defEff.shakeMinOccupants, 1, 4)),
            shakeAmplitude: clampNum(inEff.shakeAmplitude, defEff.shakeAmplitude, 0, 3),
            shakeSpeed: clampNum(inEff.shakeSpeed, defEff.shakeSpeed, 0.15, 3),
            hear: inEff.hear !== false,
            hearMissingChar: String(inEff.hearMissingChar || defEff.hearMissingChar).slice(0, 1),
            hearClarity: clarity,
        };
        const defSI = base.storyInject;
        const inSI = obj.storyInject && typeof obj.storyInject === 'object' ? obj.storyInject : {};
        const presets = Array.isArray(inSI.presets) ? inSI.presets
            .filter(p => p && (p.text || p.label))
            .map(p => ({
                label: String(p.label || p.text || '事件').slice(0, 20),
                room: String(p.room || '').slice(0, 16),
                text: String(p.text || p.label || '').slice(0, 500),
            }))
            .filter(p => p.text)
            .slice(0, 16)
            : defSI.presets;
        base.storyInject = {
            enabled: inSI.enabled !== false,
            buttonLabel: String(inSI.buttonLabel || defSI.buttonLabel).slice(0, 12),
            modalTitle: String(inSI.modalTitle || defSI.modalTitle).slice(0, 40),
            directiveName: String(inSI.directiveName || defSI.directiveName).slice(0, 40),
            fallbackText: String(inSI.fallbackText || defSI.fallbackText).slice(0, 80),
            promptTemplate: String(inSI.promptTemplate || defSI.promptTemplate).slice(0, 2000),
            presets,
        };
        base.rooms = obj.rooms.filter(r => r && r.name).map((r, i) => {
            const def = base.rooms.find(d => d.id === r.id) || {};
            const num = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);
            return {
                id: String(r.id || def.id || `room_${i + 1}`),
                name: String(r.name).slice(0, 16),
                x: num(r.x, def.x ?? 12),
                y: num(r.y, def.y ?? 14),
                w: num(r.w, def.w ?? 60),
                h: num(r.h, def.h ?? 40),
                scene: String(r.scene || def.scene || r.id || 'living').slice(0, 20),
                privacy: String(r.privacy || def.privacy || 'open').slice(0, 16),
                privacyLabel: String(r.privacyLabel != null ? r.privacyLabel : (def.privacyLabel || '')).slice(0, 12),
                keywords: Array.isArray(r.keywords) ? r.keywords.map(String).filter(Boolean) : (def.keywords || []),
                peek: String(r.peek || def.peek || '').slice(0, 120),
                sound: String(r.sound != null ? r.sound : (def.sound || '')).slice(0, 30),
            };
        });
        if (!base.rooms.length) return cloneDefault();
        return base;
    } catch (_) {
        return cloneDefault();
    }
}

function matchRoom(location, rooms) {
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

// 给设置页/剧情插入弹窗用：按地点名找户型图里的房间（匹配不到返回 null）
export function findHudHomeRoom(settings, location) {
    const cfg = parseHudHomeMapConfig(settings && settings.hudHomeMapConfig);
    return matchRoom(location, cfg.rooms);
}

function roomOccupants(state, rooms, currentRoom) {
    const map = new Map(rooms.map(r => [r.id, []]));
    if (currentRoom) map.get(currentRoom.id).push({ name: '你', self: true });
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
        const room = locRoom || currentRoom;
        if (room) map.get(room.id).push({ name: String(c.name), self: false, known: !!locRoom });
        seen.add(key);
    }
    for (const n of ((state && state.world && state.world.npcs) || [])) {
        if (!n || !n.name) continue;
        const key = String(n.name).trim().toLowerCase();
        if (seen.has(key)) continue;
        const room = matchRoom(n.location || '', rooms);
        if (room) {
            map.get(room.id).push({ name: String(n.name), self: false, known: true, npc: true });
            seen.add(key);
        }
    }
    return map;
}

function roomView(room, isCurrent, occ, hour) {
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

// 家具分「后景」和「前景遮挡」两层：后景画在人物后面，前景画在人物前面，用来挡住下半身。
function sceneLayers(room) {
    const { x, y, w, h } = room;
    const scene = room.scene || room.id;
    const back = [];
    const front = [];
    if (scene === 'parents') {
        back.push(`<rect x="${x + 10}" y="${y + 22}" width="${Math.max(28, w - 26)}" height="22" rx="2.5" fill="rgba(160,130,190,.36)" stroke="rgba(255,220,240,.38)" stroke-width="0.7"/>`);
        back.push(`<rect x="${x + 16}" y="${y + 25}" width="11" height="5" rx="1.5" fill="rgba(255,225,240,.42)"/>`);
        back.push(`<rect x="${x + 30}" y="${y + 25}" width="11" height="5" rx="1.5" fill="rgba(255,225,240,.42)"/>`);
        back.push(`<rect x="${x + w - 15}" y="${y + 19}" width="9" height="25" rx="1.5" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.2)" stroke-width="0.7"/>`);
        front.push(`<path d="M${x + 10} ${y + 35} Q${x + 28} ${y + 32} ${x + w - 16} ${y + 35} L${x + w - 16} ${y + 44} L${x + 10} ${y + 44} Z" fill="rgba(52,32,58,.96)" stroke="rgba(255,205,230,.34)" stroke-width="0.7"/>`);
        front.push(`<path d="M${x + 20} ${y + 37} Q${x + 34} ${y + 35.5} ${x + 45} ${y + 37}" fill="none" stroke="rgba(255,220,240,.2)" stroke-width="0.8"/>`);
    } else if (scene === 'bath') {
        back.push(`<path d="M${x + 14} ${y + 22} q4 -5 0 -9 M${x + 21} ${y + 22} q4 -5 0 -9 M${x + 28} ${y + 22} q4 -5 0 -9" fill="none" stroke="rgba(220,245,255,.34)" stroke-width="1"/>`);
        back.push(`<rect x="${x + 8}" y="${y + 32}" width="${w - 16}" height="11" rx="3" fill="rgba(160,220,255,.16)" stroke="rgba(210,240,255,.32)" stroke-width="0.7"/>`);
        back.push(`<line x1="${x + w / 2}" y1="${y + 16}" x2="${x + w / 2}" y2="${y + h - 4}" stroke="rgba(210,240,255,.24)" stroke-width="0.8" stroke-dasharray="2 2"/>`);
        front.push(`<rect x="${x + 8}" y="${y + 34}" width="${w - 16}" height="9" rx="3" fill="rgba(74,116,146,.94)" stroke="rgba(214,242,255,.55)" stroke-width="0.8"/>`);
        front.push(`<path d="M${x + 12} ${y + 37} q8 2 16 0" fill="none" stroke="rgba(235,250,255,.35)" stroke-width="0.7"/>`);
    } else if (scene === 'mine') {
        back.push(`<rect x="${x + 9}" y="${y + 22}" width="31" height="22" rx="2.5" fill="rgba(120,160,210,.3)" stroke="rgba(210,230,255,.36)" stroke-width="0.7"/>`);
        back.push(`<rect x="${x + 12}" y="${y + 25}" width="10" height="5" rx="1.5" fill="rgba(230,240,255,.4)"/>`);
        back.push(`<rect x="${x + w - 29}" y="${y + 22}" width="19" height="12" rx="1.5" fill="rgba(255,255,255,.1)" stroke="rgba(255,255,255,.25)" stroke-width="0.7"/>`);
        back.push(`<rect x="${x + w - 25}" y="${y + 25}" width="11" height="6" rx="1" fill="rgba(120,210,255,.45)"/>`);
        back.push(`<line x1="${x + w - 19}" y1="${y + 34}" x2="${x + w - 19}" y2="${y + 41}" stroke="rgba(255,255,255,.35)" stroke-width="1"/>`);
        front.push(`<rect x="${x + 9}" y="${y + 35}" width="31" height="9" rx="2" fill="rgba(34,48,72,.96)" stroke="rgba(180,215,255,.34)" stroke-width="0.7"/>`);
        front.push(`<path d="M${x + 15} ${y + 37} Q${x + 24} ${y + 36} ${x + 34} ${y + 37.5}" fill="none" stroke="rgba(210,230,255,.22)" stroke-width="0.8"/>`);
    } else if (scene === 'balcony') {
        back.push(`<line x1="${x + 6}" y1="${y + 26}" x2="${x + w - 6}" y2="${y + 26}" stroke="rgba(255,255,255,.28)" stroke-width="0.8"/>`);
        back.push(`<line x1="${x + 6}" y1="${y + 32}" x2="${x + w - 6}" y2="${y + 32}" stroke="rgba(255,255,255,.2)" stroke-width="0.8"/>`);
        back.push(`<path d="M${x + 16} ${y + 26} q-2 8 2 12 M${x + 27} ${y + 26} q-2 8 2 12" fill="none" stroke="rgba(255,210,230,.36)" stroke-width="1.2"/>`);
        back.push(`<circle cx="${x + w - 14}" cy="${y + 22}" r="5" fill="rgba(120,190,140,.32)"/>`);
        back.push(`<rect x="${x + w - 18}" y="${y + 26}" width="8" height="9" rx="1" fill="rgba(200,150,110,.35)"/>`);
        front.push(`<rect x="${x + 4}" y="${y + 40}" width="${w - 8}" height="9" rx="1.5" fill="rgba(38,30,52,.96)" stroke="rgba(255,205,230,.3)" stroke-width="0.7"/>`);
        front.push(`<line x1="${x + 16}" y1="${y + 40}" x2="${x + 16}" y2="${y + 49}" stroke="rgba(255,255,255,.12)" stroke-width="0.8"/><line x1="${x + 32}" y1="${y + 40}" x2="${x + 32}" y2="${y + 49}" stroke="rgba(255,255,255,.12)" stroke-width="0.8"/><line x1="${x + 48}" y1="${y + 40}" x2="${x + 48}" y2="${y + 49}" stroke="rgba(255,255,255,.12)" stroke-width="0.8"/>`);
    } else if (scene === 'hall') {
        back.push(`<line x1="${x + 12}" y1="${y + h / 2}" x2="${x + w - 12}" y2="${y + h / 2}" stroke="rgba(255,220,170,.32)" stroke-width="1.5" stroke-dasharray="5 4"/>`);
        back.push(`<circle cx="${x + w / 2}" cy="${y + h / 2}" r="2" fill="rgba(255,220,160,.7)"/>`);
    } else if (scene === 'toilet') {
        back.push(`<rect x="${x + 15}" y="${y + 32}" width="16" height="10" rx="2" fill="rgba(200,230,255,.25)" stroke="rgba(220,240,255,.38)" stroke-width="0.7"/>`);
        back.push(`<ellipse cx="${x + 23}" cy="${y + 47}" rx="8" ry="6" fill="rgba(200,230,255,.22)" stroke="rgba(220,240,255,.38)" stroke-width="0.7"/>`);
        back.push(`<rect x="${x + 8}" y="${y + 62}" width="28" height="10" rx="2" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.2)" stroke-width="0.7"/>`);
        back.push(`<circle cx="${x + 22}" cy="${y + 66}" r="2.2" fill="rgba(180,220,255,.35)"/>`);
        front.push(`<path d="M${x + 15} ${y + 47} q8 7 16 0 l0 4 q-8 6 -16 0 z" fill="rgba(52,72,94,.95)" stroke="rgba(220,240,255,.36)" stroke-width="0.7"/>`);
    } else if (scene === 'kitchen') {
        back.push(`<rect x="${x + w - 26}" y="${y + 28}" width="17" height="25" rx="1.5" fill="rgba(210,230,255,.18)" stroke="rgba(220,240,255,.34)" stroke-width="0.7"/>`);
        back.push(`<rect x="${x + 6}" y="${y + 50}" width="${w - 12}" height="10" rx="1.5" fill="rgba(190,158,124,.38)" stroke="rgba(255,225,190,.4)" stroke-width="0.7"/>`);
        back.push(`<circle cx="${x + 20}" cy="${y + 55}" r="4.2" fill="none" stroke="rgba(255,220,170,.55)" stroke-width="1"/>`);
        back.push(`<circle cx="${x + 34}" cy="${y + 55}" r="3.2" fill="none" stroke="rgba(255,220,170,.46)" stroke-width="0.8"/>`);
        back.push(`<path d="M${x + 44} ${y + 40} q10 5 16 0" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="1.5"/>`);
        front.push(`<rect x="${x + 6}" y="${y + 60}" width="${w - 12}" height="14" rx="1.5" fill="rgba(42,32,26,.96)" stroke="rgba(255,225,190,.3)" stroke-width="0.7"/>`);
        front.push(`<line x1="${x + 28}" y1="${y + 61}" x2="${x + 28}" y2="${y + 73}" stroke="rgba(255,255,255,.12)" stroke-width="0.8"/><line x1="${x + 44}" y1="${y + 61}" x2="${x + 44}" y2="${y + 73}" stroke="rgba(255,255,255,.12)" stroke-width="0.8"/>`);
    } else if (scene === 'living') {
        // 沙发靠背 / 电视墙 / 茶几（后景）
        back.push(`<rect x="${x + 12}" y="${y + 34}" width="56" height="15" rx="4" fill="rgba(224,90,138,.24)" stroke="rgba(255,180,210,.44)" stroke-width="0.8"/>`);
        back.push(`<line x1="${x + 33}" y1="${y + 35}" x2="${x + 33}" y2="${y + 48}" stroke="rgba(255,255,255,.16)" stroke-width="0.8"/>`);
        back.push(`<line x1="${x + 49}" y1="${y + 35}" x2="${x + 49}" y2="${y + 48}" stroke="rgba(255,255,255,.16)" stroke-width="0.8"/>`);
        back.push(`<rect x="${x + 78}" y="${y + 54}" width="26" height="13" rx="3" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.2)" stroke-width="0.7"/>`);
        back.push(`<rect x="${x + 85}" y="${y + 58}" width="9" height="4" rx="1" fill="rgba(255,255,255,.24)"/>`);
        back.push(`<rect x="${x + w - 30}" y="${y + 44}" width="22" height="23" rx="2" fill="rgba(80,170,255,.18)" stroke="rgba(160,220,255,.42)" stroke-width="0.8"/>`);
        back.push(`<rect x="${x + w - 26}" y="${y + 48}" width="14" height="12" rx="1.5" fill="rgba(120,200,255,.34)"/>`);
        back.push(`<line x1="${x + w - 19}" y1="${y + 67}" x2="${x + w - 19}" y2="${y + 74}" stroke="rgba(255,255,255,.35)" stroke-width="1.2"/>`);
        back.push(`<path d="M${x + w - 24} ${y + 50} l-18 18 l18 0 z" fill="rgba(120,200,255,.12)"/>`);
        // 沙发前座（前景遮挡：坐沙发上的人被挡住下半身，只露头和肩）
        front.push(`<rect x="${x + 12}" y="${y + 49}" width="56" height="20" rx="4" fill="rgba(58,31,48,.97)" stroke="rgba(255,180,210,.46)" stroke-width="0.8"/>`);
        front.push(`<line x1="${x + 33}" y1="${y + 50}" x2="${x + 33}" y2="${y + 67}" stroke="rgba(255,255,255,.15)" stroke-width="0.8"/>`);
        front.push(`<line x1="${x + 49}" y1="${y + 50}" x2="${x + 49}" y2="${y + 67}" stroke="rgba(255,255,255,.15)" stroke-width="0.8"/>`);
        front.push(`<path d="M${x + 16} ${y + 52} q10 -2 22 0 M${x + 38} ${y + 52} q8 -2 18 0" fill="none" stroke="rgba(255,210,230,.2)" stroke-width="0.8"/>`);
    }
    return { back: back.join(''), front: front.join('') };
}

function privacyOverlay(room, view) {
    const { x, y, w, h } = room;
    if (view === 'frosted') {
        return `
            <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="rgba(170,220,255,.18)"/>
            <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="url(#hm-frost)" opacity=".8"/>
            <line x1="${x + 4}" y1="${y + 8}" x2="${x + 4}" y2="${y + h - 6}" stroke="rgba(220,245,255,.44)" stroke-width="1.2"/>
            <line x1="${x + w - 4}" y1="${y + 8}" x2="${x + w - 4}" y2="${y + h - 6}" stroke="rgba(220,245,255,.44)" stroke-width="1.2"/>`;
    }
    if (view === 'ajar') {
        return `
            <polygon points="${x + w * 0.46},${y} ${x + w},${y} ${x + w},${y + h} ${x + w * 0.58},${y + h}" fill="rgba(7,8,13,.78)"/>
            <line x1="${x + w * 0.46}" y1="${y + 4}" x2="${x + w * 0.58}" y2="${y + h - 4}" stroke="rgba(255,255,255,.16)" stroke-width="1"/>
            <polygon points="${x + w * 0.34},${y + h - 1} ${x + w * 0.44},${y + h - 1} ${x + w * 0.38},${y + h - 15}" fill="rgba(255,214,150,.32)"/>`;
    }
    if (view === 'half') {
        return `
            <rect x="${x + w * 0.55}" y="${y + 2}" width="${w * 0.42}" height="${h - 4}" rx="2" fill="rgba(9,10,15,.78)" stroke="rgba(255,255,255,.18)" stroke-width="0.8"/>
            <line x1="${x + w * 0.68}" y1="${y + 4}" x2="${x + w * 0.68}" y2="${y + h - 4}" stroke="rgba(255,255,255,.14)" stroke-width="0.8"/>
            <line x1="${x + w * 0.83}" y1="${y + 4}" x2="${x + w * 0.83}" y2="${y + h - 4}" stroke="rgba(255,255,255,.14)" stroke-width="0.8"/>`;
    }
    if (view === 'curtain') {
        return `
            <path d="M${x + 2} ${y + 2} L${x + w * 0.56} ${y + 2} Q${x + w * 0.44} ${y + h * 0.5} ${x + w * 0.52} ${y + h - 2} L${x + 2} ${y + h - 2} Z" fill="rgba(30,24,42,.78)"/>
            <path d="M${x + w * 0.16} ${y + 2} q-5 ${h * 0.46} 0 ${h - 4} M${x + w * 0.32} ${y + 2} q-5 ${h * 0.46} 0 ${h - 4} M${x + w * 0.47} ${y + 2} q-4 ${h * 0.46} 0 ${h - 4}" fill="none" stroke="rgba(255,210,230,.22)" stroke-width="1.1"/>`;
    }
    if (view === 'dark') {
        return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="rgba(5,6,10,.78)"/><circle cx="${x + w - 10}" cy="${y + 12}" r="2" fill="rgba(255,235,190,.38)"/>`;
    }
    return '';
}

function occupantSlots(room) {
    const { x, y, w, h } = room;
    const scene = room.scene || room.id;
    if (h < 26) {
        return { compact: true, items: [0, 1, 2].map(i => ({ cx: x + w * 0.45 + i * 16, cy: y + h - 4 })) };
    }
    const mk = (base, xs) => ({ compact: false, items: xs.map(cx => ({ cx, base })) });
    if (scene === 'parents') return mk(y + 44, [x + w * 0.36, x + w * 0.64, x + w * 0.50]);
    if (scene === 'bath') return mk(y + 41, [x + w * 0.38, x + w * 0.62]);
    if (scene === 'mine') return mk(y + 43, [x + 24, x + 38, x + 52]);
    if (scene === 'balcony') return mk(y + 47, [x + w * 0.64, x + w * 0.80, x + w * 0.55]);
    if (scene === 'toilet') return mk(y + 58, [x + w * 0.42, x + w * 0.62]);
    if (scene === 'kitchen') return mk(y + 68, [x + 16, x + 30]);
    if (scene === 'living') return mk(y + 54, [x + 28, x + 48, x + 62]);
    const start = x + 11;
    return mk(y + h - 9, [start, start + 15, start + 30]);
}

function prefersReducedMotion() {
    try {
        return typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (_) {
        return false;
    }
}

function occupantsSvg(list, room, view, cfg, shakeOn) {
    const shown = (list || []).slice(0, 3);
    if (!shown.length) return '';
    const slot = occupantSlots(room);
    const out = [];
    shown.forEach((o, i) => {
        const pos = slot.items[Math.min(i, slot.items.length - 1)];
        if (!pos) return;
        const fill = o.self ? '#e05a8a' : (o.npc ? '#5c7fa8' : '#c39a4a');
        const ch = String(o.name || '?').slice(0, 1);
        const opacity = o.known === false ? '.55' : '1';
        const blurBody = view === 'frosted' ? ' filter="url(#hm-blur)" opacity=".88"' : '';
        const delay = -((i * 0.17 + 0.05) % 0.5).toFixed(2);
        if (slot.compact) {
            out.push(`<g class="hm-occ ${o.self ? 'self' : ''}" transform="translate(${pos.cx.toFixed(1)},${pos.cy.toFixed(1)})" opacity="${opacity}"><g>`);
            if (shakeOn) out.push(`<animateTransform attributeName="transform" type="translate" values="0 0;${(1).toFixed(1)} ${(-0.6).toFixed(1)};${(-0.8).toFixed(1)} 0.4;0 0" dur="${cfg.effects.shakeSpeed}s" repeatCount="indefinite" begin="${delay}s"/>`);
            out.push(`<circle r="5.2" fill="${fill}" stroke="rgba(255,255,255,.64)" stroke-width="0.7"/><text y="2.1" text-anchor="middle" font-size="6" font-weight="700" fill="#fff">${esc(ch)}</text></g></g>`);
            return;
        }
        const a = Math.max(0.35, Number(cfg.effects.shakeAmplitude) || 1.15);
        const dur = Math.max(0.15, Number(cfg.effects.shakeSpeed) || 0.55);
        const values = `0 0;${a.toFixed(2)} ${(-a * 0.55).toFixed(2)};${(-a * 0.8).toFixed(2)} ${(a * 0.45).toFixed(2)};${(a * 0.35).toFixed(2)} ${(a * 0.2).toFixed(2)};0 0`;
        out.push(`<g class="hm-occ ${o.self ? 'self' : ''}" transform="translate(${pos.cx.toFixed(1)},${pos.base.toFixed(1)})" opacity="${opacity}"><g>`);
        if (shakeOn) out.push(`<animateTransform attributeName="transform" type="translate" values="${values}" dur="${dur}s" repeatCount="indefinite" begin="${delay}s"/>`);
        // 小人：肩身 + 头（头里写名字首字）
        out.push(`<path d="M-6.2 -9.4 Q-6.6 -2.8 0 -1.1 Q6.6 -2.8 6.2 -9.4 Z" fill="${fill}" stroke="rgba(255,255,255,.45)" stroke-width="0.6"${blurBody}/>`);
        out.push(`<circle cx="0" cy="-13.2" r="4.7" fill="${fill}" stroke="rgba(255,255,255,.7)" stroke-width="0.8"/>`);
        out.push(`<text x="0" y="-11" text-anchor="middle" font-size="6" font-weight="700" fill="#fff">${esc(ch)}</text>`);
        if (shakeOn) {
            const pulse = `dur="${(dur * 1.45).toFixed(2)}s" repeatCount="indefinite" begin="${delay}s"`;
            out.push(`<path d="M-8.8 -12.2 q-1.5 2.4 0 4.8 M8.8 -12.2 q1.5 2.4 0 4.8" fill="none" stroke="rgba(255,170,205,.78)" stroke-width="0.65" stroke-linecap="round" opacity="0"><animate attributeName="opacity" values=".1;.85;.1" ${pulse}/></path>`);
        }
        out.push(`</g></g>`);
    });
    return out.join('');
}

function hashPct(ch, i) {
    let h = (2166136261 ^ Math.imul(i + 1, 97)) >>> 0;
    for (const c of Array.from(String(ch))) {
        h ^= c.codePointAt(0) || 0;
        h = Math.imul(h, 16777619) >>> 0;
    }
    return (h >>> 0) % 100;
}

function leakChars(text, clarity, missing) {
    const c = Math.max(0, Math.min(1, Number(clarity)));
    const punct = /[，。…—、！？,.!?·\s]/;
    return Array.from(String(text || '')).map((ch, i) => {
        if (punct.test(ch)) return { ch, hole: false };
        if (c >= 1) return { ch, hole: false };
        const clear = c > 0 && (hashPct(ch, i) < c * 100);
        return clear ? { ch, hole: false } : { ch: missing || '□', hole: true };
    });
}

function soundLeakSvg(room, view, cfg) {
    const eff = cfg.effects || {};
    if (!eff.hear || view === 'open' || !room.sound) return '';
    const clarity = eff.hearClarity && Number.isFinite(Number(eff.hearClarity[view])) ? Number(eff.hearClarity[view]) : 0.45;
    const fs = room.w < 56 ? 5.0 : 5.6;
    const maxChars = Math.max(2, Math.floor((room.w - 13) / (fs * 0.92)));
    let parts = leakChars(room.sound, clarity, eff.hearMissingChar);
    if (parts.length > maxChars) parts = [...parts.slice(0, maxChars - 1), { ch: '…', hole: false }];
    const spans = parts.map(p => `<tspan fill="${p.hole ? 'rgba(255,198,226,.76)' : 'rgba(255,236,245,.96)'}" font-weight="${p.hole ? '700' : '600'}">${esc(p.ch)}</tspan>`).join('');
    return `<text x="${room.x + 5.5}" y="${room.y + room.h - 4.2}" font-size="${fs}" letter-spacing="0.2" opacity=".95"><tspan fill="rgba(255,150,195,.9)">♪</tspan>${spans}</text>`;
}

export function renderHudHomeMap(state, settings) {
    const cfg = parseHudHomeMapConfig(settings && settings.hudHomeMapConfig);
    const eff = cfg.effects;
    const location = String((state && state.active && (state.active.location || state.active.whereYouAre)) || '').trim();
    const currentRoom = matchRoom(location, cfg.rooms);
    const occMap = roomOccupants(state, cfg.rooms, currentRoom);
    const hour = Number(state && state.active && state.active.gameTime && state.active.gameTime.hour);
    const hh = Number.isFinite(hour) ? hour : 20;
    const reduce = prefersReducedMotion();
    const halfCount = cfg.rooms.filter(r => {
        const occ = occMap.get(r.id) || [];
        const view = roomView(r, currentRoom && currentRoom.id === r.id, occ, hh);
        return view !== 'open';
    }).length;
    const roomsHtml = cfg.rooms.map(room => {
        const isCurrent = !!(currentRoom && currentRoom.id === room.id);
        const occ = occMap.get(room.id) || [];
        const view = roomView(room, isCurrent, occ, hh);
        const { x, y, w, h } = room;
        const labelW = Math.min(w - 8, Math.max(22, room.name.length * 7.8 + 10));
        const showSound = eff.hear && view !== 'open' && room.sound;
        const occText = occ.length ? ` · 在：${occ.map(o => o.name).join('、')}` : '';
        const soundText = showSound ? ` · 漏音：${room.sound}` : '';
        const badge = room.privacyLabel && view !== 'open' ? room.privacyLabel : '';
        const badgeW = badge ? Math.max(18, badge.length * 6.4 + 8) : 0;
        const layers = sceneLayers(room);
        const shakeOn = eff.shake && !reduce && occ.length >= eff.shakeMinOccupants;
        const occSvg = occupantsSvg(occ, room, view, cfg, shakeOn);
        const layersSvg = eff.occlude
            ? `${layers.back}${occSvg}${layers.front}`
            : `${layers.back}${layers.front}${occSvg}`;
        return `<g class="mari-hm-room view-${esc(view)}${isCurrent ? ' current' : ''}" data-hm-room="${esc(room.id)}"${cfg.storyInject.enabled ? ' data-mari-hm-room="' + esc(room.id) + '" style="cursor:pointer"' : ''}>
            <title>${esc(room.name)}（${esc(viewLabel(view))}）${room.peek ? `：${esc(room.peek)}` : ''}${esc(occText)}${esc(soundText)}${cfg.storyInject.enabled ? ' · 点击可在这里插入剧情' : ''}</title>
            <rect class="mari-hm-room-base" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>
            ${layersSvg}
            ${privacyOverlay(room, view)}
            ${soundLeakSvg(room, view, cfg)}
            <rect x="${x + 4}" y="${y + 4}" width="${labelW}" height="11" rx="3" fill="rgba(8,9,14,.68)"/>
            <text x="${x + 8}" y="${y + 12.4}" font-size="${room.scene === 'hall' ? 7 : 8}" font-weight="600" fill="${isCurrent ? '#ffd0e2' : 'rgba(255,255,255,.9)'}">${esc(room.name)}</text>
            ${badge ? `<rect x="${x + w - badgeW - 4}" y="${y + 4}" width="${badgeW}" height="11" rx="3" fill="rgba(8,9,14,.46)"/><text x="${x + w - 5}" y="${y + 12}" text-anchor="end" font-size="6.2" fill="rgba(255,235,245,.78)">${esc(badge)}</text>` : ''}
            ${isCurrent ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="none" stroke="#ff8ab5" stroke-width="1.6"/>` : ''}
        </g>`;
    }).join('');
    const curText = currentRoom ? `${currentRoom.name}` : (location || '未知地点');
    return `<div class="mari-hm-card">
        <div class="mari-hm-head"><b>🏠 ${esc(cfg.title)}</b><span>${esc(cfg.subtitle)}</span></div>
        <svg class="mari-hm-svg" viewBox="0 0 300 196" role="img" aria-label="${esc(cfg.title)}：${esc(curText)}">
            <defs>
                <pattern id="hm-frost" width="4" height="4" patternUnits="userSpaceOnUse">
                    <rect width="4" height="4" fill="rgba(210,240,255,.05)"/>
                    <path d="M0 4 L4 0" stroke="rgba(225,248,255,.5)" stroke-width="0.8"/>
                    <circle cx="1" cy="1" r="0.5" fill="rgba(255,255,255,.55)"/>
                </pattern>
                <filter id="hm-blur" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="1.6"/>
                </filter>
            </defs>
            <rect x="5" y="5" width="290" height="186" rx="11" fill="rgba(11,12,18,.9)" stroke="rgba(255,255,255,.16)" stroke-width="1"/>
            ${roomsHtml}
        </svg>
        <div class="mari-hm-foot">
            <span>📍 ${esc(location || curText)}</span>
            <em>半景 ${halfCount} 间</em>
            ${cfg.storyInject.enabled ? `<button type="button" class="mari-hm-inject-btn" data-mari-hudmap-inject="1">🎬 ${esc(cfg.storyInject.buttonLabel)}</button>` : ''}
        </div>
    </div>`;
}

function viewLabel(v) {
    return ({ open: '可见', ajar: '门缝半掩', frosted: '磨砂玻璃', half: '半开', curtain: '拉了一半窗帘', dark: '熄灯' })[v] || v;
}
