'use strict';

const stateUtil = require('./state');
const rulesets = require('./rulesets');
const hud = require('./hud');
const tags = require('./tags');

function extractJson(text) {
    if (typeof text !== 'object' && text !== null) {
        const raw = String(text || '').trim();
        if (!raw) return null;
        try { return JSON.parse(raw); } catch (_) { /* fall through */ }
        const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(raw);
        if (fenced) {
            try { return JSON.parse(fenced[1].trim()); } catch (_) { /* fall through */ }
        }
        const start = raw.indexOf('{');
        const end = raw.lastIndexOf('}');
        if (start >= 0 && end > start) {
            try { return JSON.parse(raw.slice(start, end + 1)); } catch (_) { return null; }
        }
        return null;
    }
    return text;
}

function cleanList(value, mapper, max = 64) {
    if (!Array.isArray(value)) return [];
    return value.slice(0, max).map(mapper).filter(Boolean);
}

// 地图：对齐 Marinara 的 startingMap.regions（id / name / description / type / connectedTo / discovered）。
function buildMapFromWorld(src, w) {
    const sm = src.startingMap && typeof src.startingMap === 'object' ? src.startingMap : null;
    let regions = [];
    if (sm && Array.isArray(sm.regions) && sm.regions.length) regions = sm.regions;
    else if (Array.isArray(w.locations) && w.locations.length) regions = w.locations;
    const byId = new Map();
    const rawNodes = cleanList(regions, (r, i) => {
        if (!r) return null;
        const name = String(r.name || r.id || '').trim().slice(0, 120);
        if (!name) return null;
        const id = String(r.id || `region_${i + 1}`).slice(0, 60);
        const node = {
            id,
            name,
            description: String(r.description || '').slice(0, 500),
            type: String(r.type || '').slice(0, 30),
            emoji: String(r.emoji || '').slice(0, 8),
            discovered: r.discovered !== false,
            connections: [],
            _rawConnections: Array.isArray(r.connectedTo) ? r.connectedTo.map(String).slice(0, 12)
                : Array.isArray(r.connections) ? r.connections.map(String).slice(0, 12) : [],
        };
        byId.set(id.toLowerCase(), node);
        return node;
    }, 60);
    // 把 connectedTo 里的 id 或名字统一换成节点名字，并补全双向连接。
    for (const node of rawNodes) {
        for (const ref of node._rawConnections) {
            const target = byId.get(ref.toLowerCase()) || rawNodes.find(n => n.name.toLowerCase() === ref.toLowerCase());
            const targetName = target ? target.name : ref;
            if (targetName && targetName.toLowerCase() !== node.name.toLowerCase() && !node.connections.includes(targetName)) node.connections.push(targetName);
        }
        delete node._rawConnections;
    }
    for (const node of rawNodes) {
        for (const other of node.connections) {
            const target = rawNodes.find(n => n.name.toLowerCase() === other.toLowerCase());
            if (target && !target.connections.includes(node.name)) target.connections.push(node.name);
        }
    }
    const edges = [];
    const seen = new Set();
    for (const node of rawNodes) {
        for (const other of node.connections) {
            const key = [node.name, other].sort().join('||');
            if (seen.has(key)) continue;
            seen.add(key);
            edges.push({ from: node.name, to: other });
        }
    }
    const current = String(src.startingLocation || (sm && (sm.startingLocation || sm.current)) || (rawNodes.find(n => n.discovered) || rawNodes[0] || {}).name || '').slice(0, 120);
    return {
        name: String((sm && sm.name) || src.mapName || (w.name || '') || '').slice(0, 120),
        description: String((sm && sm.description) || '').slice(0, 500),
        nodes: rawNodes,
        edges,
        current,
    };
}

function initWorld(state, input, opts = {}) {
    const obj = extractJson(input) || {};
    const resetWorld = opts.reset === true;
    const keepSnapshot = resetWorld ? {
        name: state.world && state.world.name,
    } : null;
    if (resetWorld) {
        // 干净写入新蓝图：重置世界 / 进度 / HUD / 任务 / 时钟 / 背包，保留 roster 与玩家 / GM 基础身份
        const base = stateUtil.defaultState(state.chatId);
        for (const k of ['world', 'active', 'party', 'inventory', 'coins', 'journal', 'hud', 'clocks', 'story']) {
            state[k] = base[k];
        }
        state.active.turnNumber = 0;
        state.active.sessionNumber = 1;
    }
    const w = state.world;
    const src = obj.world && typeof obj.world === 'object' ? obj.world : obj;
    // 兼容 Marinara 原生 setup JSON（blueprint.campaignPlan / blueprint.hudWidgets 等）与扁平写法。
    const bp = (src.blueprint && typeof src.blueprint === 'object' && !Array.isArray(src.blueprint)) ? src.blueprint : {};
    const plan = (bp.campaignPlan && typeof bp.campaignPlan === 'object' && !Array.isArray(bp.campaignPlan)) ? bp.campaignPlan
        : ((src.campaignPlan && typeof src.campaignPlan === 'object' && !Array.isArray(src.campaignPlan)) ? src.campaignPlan : {});
    w.name = String(src.name || src.worldName || w.name || '未命名世界').slice(0, 120);
    w.genre = String(src.genre != null ? src.genre : (resetWorld ? '' : (w.genre || ''))).slice(0, 60);
    w.setting = String(src.setting || '').slice(0, 3000);
    w.tone = String(src.tone != null ? src.tone : (resetWorld ? '' : (w.tone || ''))).slice(0, 60);
    w.difficulty = String(src.difficulty || w.difficulty || '普通').slice(0, 30);
    // 尺度：heat = plain | warm | adult | intense；rating 保持 Marinara 的 sfw / nsfw 二值。
    const heat = String(src.heat || w.heat || 'adult').toLowerCase();
    w.heat = ['plain', 'warm', 'adult', 'intense'].includes(heat) ? heat : 'adult';
    w.rating = (w.heat === 'adult' || w.heat === 'intense') ? 'nsfw'
        : (src.rating ? String(src.rating).toLowerCase() === 'nsfw' ? 'nsfw' : 'sfw' : (w.rating && String(w.rating).toLowerCase() === 'nsfw' ? 'nsfw' : 'sfw'));
    w.language = String(src.language || w.language || '中文').slice(0, 40);
    w.overview = String(src.overview || src.worldOverview || src.world_overview || w.overview || '').slice(0, 12000);
    w.storyArc = String(src.storyArc || src.story_arc || w.storyArc || '').slice(0, 6000);
    if (typeof src.campaignPlan === 'string' && src.campaignPlan.trim()) w.campaignPlan = src.campaignPlan.slice(0, 4000);
    w.plotTwists = cleanList(src.plotTwists, x => String(x).slice(0, 500), 20);
    // Marinara 原版 setup 字段
    w.artStylePrompt = String(src.artStylePrompt || w.artStylePrompt || '').slice(0, 600);
    w.openingSituation = String(plan.openingSituation || src.openingSituation || w.openingSituation || '').slice(0, 1000);
    w.encounterPrinciples = cleanList(plan.encounterPrinciples || src.encounterPrinciples, x => String(x).slice(0, 300), 8);
    w.partyArcs = cleanList(src.partyArcs, a => {
        if (!a || typeof a !== 'object') return null;
        const name = String(a.name || '').trim();
        if (!name) return null;
        return { name: name.slice(0, 100), arc: String(a.arc || '').slice(0, 1200), goal: String(a.goal || '').slice(0, 400) };
    }, 16);
    w.characterCards = cleanList(src.characterCards, c => {
        if (!c || typeof c !== 'object' || !c.name) return null;
        return {
            name: String(c.name).slice(0, 100),
            shortDescription: String(c.shortDescription || '').slice(0, 600),
            class: String(c.class || '').slice(0, 100),
            abilities: Array.isArray(c.abilities) ? c.abilities.map(x => String(x).slice(0, 300)).slice(0, 8) : [],
            strengths: Array.isArray(c.strengths) ? c.strengths.map(x => String(x).slice(0, 200)).slice(0, 6) : [],
            weaknesses: Array.isArray(c.weaknesses) ? c.weaknesses.map(x => String(x).slice(0, 200)).slice(0, 6) : [],
            temperament: String(c.temperament || '').slice(0, 40),
            extra: (c.extra && typeof c.extra === 'object') ? {
                voice: String(c.extra.voice || '').slice(0, 300),
                personalStake: String(c.extra.personalStake || '').slice(0, 400),
                temptation: String(c.extra.temptation || '').slice(0, 300),
                key: String(c.extra.key || '').slice(0, 300),
            } : {},
        };
    }, 16);
    if (bp.visualTheme && typeof bp.visualTheme === 'object') {
        w.visualTheme = {
            palette: String(bp.visualTheme.palette || '').slice(0, 40),
            uiStyle: String(bp.visualTheme.uiStyle || '').slice(0, 40),
            moodDefault: String(bp.visualTheme.moodDefault || '').slice(0, 40),
        };
    }
    // 原版 blueprint.introSequence（开场演出序列）：存下来给开场提示参考。
    if (Array.isArray(bp.introSequence)) {
        w.introSequence = cleanList(bp.introSequence, step => (step && typeof step === 'object') ? {
            effect: String(step.effect || '').slice(0, 40),
            duration: Math.max(0, Number(step.duration) || 0),
            text: String(step.text || '').slice(0, 200),
        } : null, 12);
    }
    w.locations = cleanList(src.locations, loc => {
        if (typeof loc === 'string') return { name: loc.slice(0, 120), description: '', emoji: '', connections: [] };
        if (!loc || !loc.name) return null;
        return {
            name: String(loc.name).slice(0, 120),
            description: String(loc.description || '').slice(0, 1500),
            emoji: String(loc.emoji || '').slice(0, 8),
            connections: Array.isArray(loc.connections) ? loc.connections.map(c => String(c).slice(0, 120)).slice(0, 30) : [],
        };
    }, 80);
    const prevNpcAvatars = new Map((w.npcs || []).map(n => [String(n.name || '').toLowerCase(), n.avatarUrl || '']));
    w.npcs = cleanList(src.npcs || src.startingNpcs, npc => {
        if (typeof npc === 'string') return { name: npc.slice(0, 100), role: '', description: '', reputation: 0, notes: '' };
        if (!npc || !npc.name) return null;
        return {
            name: String(npc.name).slice(0, 100),
            role: String(npc.role || '').slice(0, 100),
            description: String(npc.description || '').slice(0, 1500),
            location: String(npc.location || '').slice(0, 120),
            reputation: Math.max(-100, Math.min(100, Number(npc.reputation) || 0)),
            notes: String(npc.notes || '').slice(0, 1000),
            avatarUrl: prevNpcAvatars.get(String(npc.name).trim().toLowerCase()) || '',
        };
    }, 100);
    w.factions = cleanList(Array.isArray(src.factions) ? src.factions : plan.factions, x => {
        if (typeof x === 'string') return { name: x.slice(0, 100), description: '', goal: '', method: '', secret: '' };
        if (!x || !x.name) return null;
        const parts = [x.description, x.goal ? `目标：${x.goal}` : '', x.method ? `手段：${x.method}` : '', x.secret ? `暗线：${x.secret}` : ''].filter(Boolean);
        return {
            name: String(x.name).slice(0, 100),
            description: String(parts.join('；') || '').slice(0, 1200),
            goal: String(x.goal || '').slice(0, 400),
            method: String(x.method || '').slice(0, 400),
            secret: String(x.secret || '').slice(0, 400),
        };
    }, 40);
    w.secrets = (src.secrets && typeof src.secrets === 'object' && !Array.isArray(src.secrets)) ? src.secrets : {};

    if (Array.isArray(src.party)) {
        state.party = cleanList(src.party, p => {
            const name = typeof p === 'string' ? p : (p && p.name);
            if (!name) return null;
            const member = { name: String(name).slice(0, 100), characterId: String((p && p.characterId) || '').slice(0, 80), sheet: (p && p.sheet && typeof p.sheet === 'object') ? p.sheet : {}, live: {}, notes: '' };
            rulesets.ensureSheet(state, member.name, rulesets.getRuleset(state));
            return member;
        }, 16);
    }
    if (src.playerName) state.playerName = String(src.playerName).slice(0, 100);
    if (src.gmMode === 'character' || src.gmMode === 'standalone') state.gmMode = src.gmMode;

    // 有 startingMap.regions 时，用地图节点回填 world.locations，保证面板和提示词里的地点一致。
    if (src.startingMap && Array.isArray(src.startingMap.regions) && src.startingMap.regions.length) {
        w.locations = cleanList(src.startingMap.regions, r => {
            if (!r || !r.name) return null;
            return {
                name: String(r.name).slice(0, 120),
                description: String(r.description || '').slice(0, 1500),
                emoji: String(r.emoji || '').slice(0, 8),
                connections: Array.isArray(r.connectedTo) ? r.connectedTo.map(String).slice(0, 30) : [],
            };
        }, 60);
    }
    const hasProgress = (Number(state.active.turnNumber) || 0) > 0;
    const prevLoc = hasProgress ? String(state.active.location || '').trim() : '';
    const map = buildMapFromWorld(src, w);
    // Marinara 的 startingNpcs.location 是 region id，转成地图节点名，方便提示词和面板。
    const regionIdToName = new Map();
    const smRegions = (src.startingMap && Array.isArray(src.startingMap.regions)) ? src.startingMap.regions : [];
    for (const r of smRegions) {
        if (r && r.id && r.name) regionIdToName.set(String(r.id).toLowerCase(), String(r.name));
    }
    for (const npc of w.npcs) {
        const mapped = regionIdToName.get(String(npc.location || '').toLowerCase());
        if (mapped) npc.location = mapped;
    }
    // 已经在进行的聊天补生成世界蓝图时，不重置进度：原地点还在新地图里就沿用，时间/回合数保持不变。
    if (prevLoc && map.nodes.some(n => n.name.toLowerCase() === prevLoc.toLowerCase())) map.current = prevLoc;
    state.active.map = map;
    const firstLoc = hasProgress ? (prevLoc || map.current || (w.locations[0] && w.locations[0].name) || '') : (map.current || (w.locations[0] && w.locations[0].name) || '');
    state.active.location = firstLoc;
    state.active.whereYouAre = hasProgress ? (state.active.whereYouAre || firstLoc) : firstLoc;
    if (!hasProgress) {
        state.active.gameTime = { day: 1, hour: 8, minute: 0 };
        state.active.weather = String(src.startingWeather || '晴朗').slice(0, 60);
        state.active.state = 'exploration';
        state.active.turnNumber = 0;
        // 全新世界：等玩家点「开始游戏」后，下一轮生成自动写成开场场景（对应原版 setup 后的 Start Game → 开场回合）。
        state.active.openingPending = true;
    } else if (src.startingWeather) {
        state.active.weather = String(src.startingWeather).slice(0, 60);
    }

    // HUD 控件（Marinara 的 blueprint.hudWidgets）：进度条 / 仪表盘 / 关系表 / 计数 / 数值块 / 列表 / 倒计时
    const widgetsSrc = Array.isArray(src.hudWidgets) ? src.hudWidgets : (Array.isArray(bp.hudWidgets) ? bp.hudWidgets : null);
    if (widgetsSrc) {
        state.hud.widgets = widgetsSrc.map((x, i) => hud.normalizeWidget(x, i)).filter(Boolean).slice(0, 12);
    }

    // 任务清单（来源：src.quests，或 Marinara 的 blueprint.campaignPlan.questSeeds 短句）
    const questsSrc = Array.isArray(src.quests) ? src.quests : (Array.isArray(plan.questSeeds) ? plan.questSeeds : null);
    if (questsSrc) {
        state.journal.quests = cleanList(questsSrc, (q, i) => {
            if (typeof q === 'string') return { id: `q${i}`, title: q.slice(0, 120), text: '', objectives: [], done: false, createdAt: new Date().toISOString() };
            if (!q || (!q.title && !q.text)) return null;
            return {
                id: String(q.id || `q${i}`),
                title: String(q.title || q.text).slice(0, 120),
                text: String(q.text || '').slice(0, 1200),
                objectives: Array.isArray(q.objectives) ? q.objectives.slice(0, 8).map(o => (typeof o === 'string' ? { text: o.slice(0, 200), done: false } : { text: String((o && o.text) || '').slice(0, 200), done: !!(o && o.done) })).filter(o => o.text) : [],
                done: !!q.done,
                createdAt: new Date().toISOString(),
            };
        }, 20);
    }

    // 压力时钟（campaignPlan.pressureClocks / clocks）
    const clocksSrc = Array.isArray(src.clocks) ? src.clocks
        : (Array.isArray(src.pressureClocks) ? src.pressureClocks
        : (Array.isArray(plan.pressureClocks) ? plan.pressureClocks : null));
    if (clocksSrc) {
        state.clocks = cleanList(clocksSrc, c => {
            if (!c || !c.name) return null;
            const size = Math.max(2, Math.min(12, Number(c.size ?? c.steps) || 6));
            const now = Math.max(0, Math.min(size, Number(c.now ?? c.current) || 0));
            return { name: String(c.name).slice(0, 80), size, now, failure: String(c.failure || '').slice(0, 300) };
        }, 8);
    }
    stateUtil.createCheckpoint(state, hasProgress ? '生成世界蓝图' : '创建世界', 'world', opts);
    stateUtil.addLog(state, 'world', `世界已初始化：${w.name}`);
    stateUtil.saveState(state);
    return state;
}

function endSession(state, input, opts = {}) {
    const obj = extractJson(input);
    const summary = typeof obj === 'object' && obj !== null
        ? String(obj.summary || obj.resumePoint || '')
        : String(input || '').trim();
    state.sessionSummaries.push({
        sessionNumber: state.active.sessionNumber,
        summary: summary.slice(0, 6000),
        resumePoint: (obj && obj.resumePoint) ? String(obj.resumePoint).slice(0, 2000) : '',
        keyDiscoveries: (obj && Array.isArray(obj.keyDiscoveries)) ? obj.keyDiscoveries.map(String).slice(0, 30) : [],
        createdAt: new Date().toISOString(),
    });
    state.active.sessionNumber += 1;
    state.active.turnNumber = 0;
    state.active.combat = null;
    state.active.state = 'exploration';
    stateUtil.createCheckpoint(state, `第 ${state.active.sessionNumber - 1} 场结束`, 'session', opts);
    stateUtil.addLog(state, 'session', `第 ${state.active.sessionNumber - 1} 场已结束`);
    stateUtil.saveState(state);
    return state;
}

/** Apply a bounded hand edit to canonical state fields. Names are immutable. */
function editData(state, section, patch) {
    if (!patch || typeof patch !== 'object') return { ok: false, reason: '补丁内容无效' };
    const allowed = {
        world: ['name', 'genre', 'setting', 'tone', 'difficulty', 'rating', 'heat', 'language', 'overview', 'storyArc', 'campaignPlan', 'plotTwists', 'secrets'],
        active: ['state', 'weather', 'location', 'whereYouAre', 'perceptionHints', 'encounterHint'],
        hud: ['trackers', 'widgets'],
        journal: ['quests', 'entries', 'playerNotes'],
        director: ['secretPlot'],
        stage: ['background', 'sprites', 'expressions'],
        gm: ['gmPrompt', 'gmInstructions', 'gmMode', 'gmCharacterName', 'diceEnabled', 'lightDice', 'autoChoices', 'speakerLines', 'speakerLineRules'],
    };
    if (!allowed[section]) return { ok: false, reason: `该部分只读或不存在：${section}` };
    const target = section === 'gm' ? state : state[section];
    for (const [key, value] of Object.entries(patch)) {
        if (!allowed[section].includes(key)) continue;
        if (key === 'secrets' || key === 'trackers' || key === 'secretPlot') {
            if (value && typeof value === 'object' && !Array.isArray(value)) target[key] = Object.assign({}, target[key] || {}, value);
        } else {
            target[key] = value;
        }
    }
    stateUtil.addLog(state, 'edit', `手动修改：${section}`);
    stateUtil.saveState(state);
    return { ok: true, state };
}

module.exports = { extractJson, initWorld, endSession, editData };
