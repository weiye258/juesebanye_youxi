'use strict';

const stateUtil = require('./engine/state');
const dice = require('./engine/dice');
const rulesets = require('./engine/rulesets');
const tags = require('./engine/tags');
const prompts = require('./engine/prompts');
const perception = require('./engine/perception');
const ruleEngine = require('./engine/ruleEngine');
const promptPresets = require('./engine/prompt-presets');
const world = require('./engine/world');
const worldgen = require('./engine/worldgen');
const hud = require('./engine/hud');
const assets = require('./engine/assets');
const llmlog = require('./engine/llmlog');
const { modeLabel, settingsLine } = require('./engine/report');

const RULESET_DIR = require('node:path').join(__dirname, 'data', 'rulesets');
const fs = require('node:fs');

// 后台控制台日志：把界面上的关键设置与每轮生成链路打印到酒馆控制台
function logEvent(message) {
    try {
        const t = new Date();
        const hh = String(t.getHours()).padStart(2, '0');
        const mm = String(t.getMinutes()).padStart(2, '0');
        const ss = String(t.getSeconds()).padStart(2, '0');
        console.log(`[Marinara ${hh}:${mm}:${ss}] ${message}`);
    } catch (_) { /* 忽略日志异常 */ }
}

// 每轮生成前把“这个聊天当前真正生效的设置”和注入内容开头打到控制台，便于核对
function brief(text, max = 40) {
    const s = String(text || '').replace(/\s+/g, ' ').trim();
    return s.length > max ? s.slice(0, max) + '…' : s;
}

function ensureRulesetDir() {
    try { fs.mkdirSync(RULESET_DIR, { recursive: true }); } catch (_) { /* ignore */ }
}

function listRulesets() {
    ensureRulesetDir();
    const out = [{ id: rulesets.DEFAULT_RULESET.id, version: rulesets.DEFAULT_RULESET.version, name: rulesets.DEFAULT_RULESET.name, builtin: true }];
    try {
        for (const file of fs.readdirSync(RULESET_DIR)) {
            if (!file.endsWith('.json')) continue;
            try {
                const def = JSON.parse(fs.readFileSync(require('node:path').join(RULESET_DIR, file), 'utf8'));
                if (def && def.id) out.push({ id: def.id, version: def.version || 1, name: def.name || def.id, builtin: false });
            } catch (_) { /* ignore broken file */ }
        }
    } catch (_) { /* ignore */ }
    return out;
}

function loadRulesetDefinition(id) {
    if (!id || id === rulesets.DEFAULT_RULESET.id) return rulesets.DEFAULT_RULESET;
    ensureRulesetDir();
    const safe = String(id).replace(/[^A-Za-z0-9_.-]/g, '_');
    const file = require('node:path').join(RULESET_DIR, `${safe}.json`);
    try {
        if (fs.existsSync(file)) return rulesets.normalizeRuleset(JSON.parse(fs.readFileSync(file, 'utf8')));
    } catch (_) { /* ignore */ }
    return null;
}

function getState(req, res) {
    const chatId = stateUtil.safeChatId(req.body && req.body.chatId || req.query.chatId);
    if (!chatId) { res.status(400).json({ ok: false, error: '聊天 ID 无效' }); return null; }
    const state = stateUtil.loadState(chatId);
    // 内置规则集始终跟随当前版本，避免旧存档里钉住的旧定义（如英文属性/资源名）继续生效。
    if (state && state.ruleset && state.ruleset.id === rulesets.DEFAULT_RULESET.id) {
        state.ruleset.name = rulesets.DEFAULT_RULESET.name;
        state.ruleset.definition = rulesets.DEFAULT_RULESET;
    }
    return state;
}

// 新建聊天（同一群聊里点“新聊天”）会得到全新的 chatId，之前没有 Marinara 状态。
// 这时从同一群聊最近一份有世界设置的状态里继承模式 / 世界 / 玩家名 / 规则集 / 队伍（进度清零）。
function findTemplateState(groupName, groupId, excludeChatId) {
    let best = null;
    let bestTime = 0;
    const dir = stateUtil.DATA_DIR;
    let files = [];
    try { files = fs.readdirSync(dir).filter(f => f.endsWith('.json')); } catch (_) { return null; }
    for (const file of files) {
        let raw;
        try { raw = JSON.parse(fs.readFileSync(require('node:path').join(dir, file), 'utf8')); } catch (_) { continue; }
        const roster = raw && raw.roster || {};
        if (!raw || raw.chatId === excludeChatId) continue;
        if (!roster.isGroup) continue;
        if (groupId && roster.groupId && String(roster.groupId) !== String(groupId)) continue;
        if (groupName && (roster.groupName || '') !== groupName) continue;
        if (!raw.world || (!raw.world.name && !raw.world.overview)) continue;
        if (raw.mode !== 'game' && raw.mode !== 'roleplay') continue;
        const t = Date.parse(raw.updatedAt || raw.createdAt || 0) || 0;
        if (t >= bestTime) { best = raw; bestTime = t; }
    }
    return best;
}

function applyTemplateState(state, donor) {
    state.mode = donor.mode === 'game' || donor.mode === 'roleplay' ? donor.mode : state.mode;
    state.world = JSON.parse(JSON.stringify(donor.world || state.world));
    if (state.world.storyScript) state.world.storyScript = { flags: {}, events: [], quests: [] };
    state.playerName = donor.playerName || state.playerName;
    state.playerIsParty = !!donor.playerIsParty;
    state.gmMode = donor.gmMode || state.gmMode;
    state.gmCharacterName = donor.gmCharacterName || '';
    state.gmPrompt = donor.gmPrompt || '';
    state.gmInstructions = donor.gmInstructions || '';
    if (donor.ruleset && donor.ruleset.id) {
        state.ruleset = JSON.parse(JSON.stringify(donor.ruleset));
        if (state.ruleset.id === rulesets.DEFAULT_RULESET.id) {
            state.ruleset.name = rulesets.DEFAULT_RULESET.name;
            state.ruleset.definition = rulesets.DEFAULT_RULESET;
        }
    }
    const rosterMembers = ((state.roster && state.roster.members) || []).map(m => m.name);
    const donorMembers = (donor.party || []).map(p => p.name).filter(Boolean);
    const names = donorMembers.length ? donorMembers : rosterMembers;
    state.party = names.map(name => ({ name, characterId: '', sheet: {}, live: {}, notes: '' }));
    if (state.stage && donor.stage) state.stage.background = donor.stage.background || state.stage.background;
    const rs = rulesets.getRuleset(state);
    for (const m of state.party) rulesets.ensureSheet(state, m.name, rs);
    stateUtil.addLog(state, 'world', `新聊天继承上次设置：世界「${state.world.name || '未命名'}」· ${modeLabel(state.mode)}模式`);
}

function publicSummary(state) {
    return {
        chatId: state.chatId,
        mode: state.mode,
        diceEnabled: state.diceEnabled === true,
        world: {
            name: state.world.name, genre: state.world.genre, setting: state.world.setting, tone: state.world.tone, difficulty: state.world.difficulty,
            rating: state.world.rating, heat: state.world.heat, overview: state.world.overview, locations: state.world.locations, npcs: state.world.npcs, factions: state.world.factions,
            storyArc: state.world.storyArc || '', plotTwists: state.world.plotTwists || [], partyArcs: state.world.partyArcs || [],
            characterCards: state.world.characterCards || [], artStylePrompt: state.world.artStylePrompt || '', visualTheme: state.world.visualTheme || null,
            openingSituation: state.world.openingSituation || '', encounterPrinciples: state.world.encounterPrinciples || [], campaignPlan: state.world.campaignPlan || '',
        },
        active: state.active,
        playerName: state.playerName,
        playerIsParty: state.playerIsParty,
        gmMode: state.gmMode,
        gmPrompt: state.gmPrompt || '',
        gmInstructions: state.gmInstructions || '',
        party: state.party,
        roster: state.roster,
        inventory: state.inventory,
        coins: state.coins,
        journal: state.journal,
        hud: state.hud,
        clocks: state.clocks,
        sessionSummaries: state.sessionSummaries,
        ruleset: state.ruleset ? { id: state.ruleset.id, version: state.ruleset.version, name: state.ruleset.name } : null,
        director: state.director,
        stage: state.stage,
        ruleEffects: state.ruleEffects || null,
        ruleState: state.ruleState || null,
        ruleEvents: Array.isArray(state.ruleEvents) ? state.ruleEvents.slice(-10) : [],
        checkpoints: state.checkpoints.map(c => ({ id: c.id, label: c.label, scope: c.scope, createdAt: c.createdAt, turnNumber: c.turnNumber, chatIndex: (typeof c.chatIndex === 'number' ? c.chatIndex : null) })),
        updatedAt: state.updatedAt,
    };
}

module.exports = {
    info: {
        id: 'marinara-engine',
        name: 'Marinara 扮演 / 主持引擎',
        description: '扮演舞台 + 主持跑团引擎：确定性骰子、角色卡、规则集、检查点与场次记录。',
    },
    async init(router) {
        ensureRulesetDir();
        router.use(require('express').json({ limit: '2mb' }));

        router.get('/status', (_req, res) => {
            res.json({ ok: true, id: 'marinara-engine', version: '1.0.0', rulesets: listRulesets() });
        });

        router.get('/state', (req, res) => {
            const state = getState(req, res);
            if (!state) return;
            res.json({ ok: true, state: publicSummary(state) });
        });

        // 扫描 data 目录里已有聊天存档的 HUD 控件（去重）给前端「预置 HUD 控件库」做首次展示 / 导入。
        router.get('/widgets/existing', (_req, res) => {
            const out = [];
            const seen = new Set();
            let files = [];
            try { files = fs.readdirSync(stateUtil.DATA_DIR).filter(f => f.endsWith('.json') && f !== 'prompt-presets.json'); } catch (_) { files = []; }
            for (const file of files) {
                let raw;
                try { raw = JSON.parse(fs.readFileSync(require('node:path').join(stateUtil.DATA_DIR, file), 'utf8')); } catch (_) { continue; }
                const ws = raw && raw.hud && Array.isArray(raw.hud.widgets) ? raw.hud.widgets : [];
                for (const w of ws) {
                    if (!w || typeof w !== 'object') continue;
                    const key = `${String(w.type || '')}|${String(w.label || w.id || '').trim()}`;
                    if (!key || seen.has(key)) continue;
                    seen.add(key);
                    out.push(w);
                    if (out.length >= 80) break;
                }
                if (out.length >= 80) break;
            }
            res.json({ ok: true, widgets: out });
        });

        router.post('/state/reset', (req, res) => {
            const state = getState(req, res);
            if (!state) return;
            const keptMode = state.mode;
            const fresh = stateUtil.defaultState(state.chatId);
            fresh.mode = keptMode;
            stateUtil.saveState(fresh);
            res.json({ ok: true, state: publicSummary(fresh) });
        });

        router.post('/state/import', (req, res) => {
            const state = getState(req, res);
            if (!state) return;
            const incoming = req.body && req.body.data;
            if (!incoming || typeof incoming !== 'object') { res.status(400).json({ ok: false, error: '缺少 data 字段' }); return; }
            const merged = Object.assign(stateUtil.defaultState(state.chatId), incoming);
            merged.chatId = state.chatId;
            stateUtil.saveState(merged);
            res.json({ ok: true, state: publicSummary(merged) });
        });

        router.post('/mode', (req, res) => {
            const state = getState(req, res);
            if (!state) return;
            const mode = String((req.body && req.body.mode) || '').toLowerCase();
            if (!['conversation', 'roleplay', 'game'].includes(mode)) { res.status(400).json({ ok: false, error: '模式无效' }); return; }
            if (state.mode !== mode) {
                state.mode = mode;
                stateUtil.addLog(state, 'mode', `模式 → ${mode === 'game' ? '主持' : mode === 'roleplay' ? '扮演' : '对话（关闭）'}`);
                stateUtil.saveState(state);
                logEvent(`模式切换 → ${modeLabel(mode)}（聊天 ${state.chatId}）`);
            }
            res.json({ ok: true, mode: state.mode, stable: prompts.buildStablePrompt(state, mode), turn: prompts.buildTurnPrompt(state, mode) });
        });

        router.post('/world/init', (req, res) => {
            const state = getState(req, res);
            if (!state) return;
            const input = (req.body && (req.body.world ?? req.body.jsonText)) || {};
            world.initWorld(state, input, { chatIndex: req.body && req.body.chatIndex });
            const w = state.world;
            logEvent(`界面设置已保存 → ${settingsLine(state)}`);
            res.json({ ok: true, state: publicSummary(state) });
        });

        // 世界生成提示词（原样移植 Marinara buildSetupPrompt + 原版 JSON schema）
        router.post('/worldgen/prompt', (req, res) => {
            const b = req.body || {};
            const customHudWidgets = Array.isArray(b.customHudWidgets) && b.customHudWidgets.length ? b.customHudWidgets : undefined;
            const ctx = {
                rating: b.rating === 'nsfw' ? 'nsfw' : 'sfw',
                language: b.language || 'Chinese',
                playerName: b.playerName || null,
                personaCard: b.personaCard || null,
                partyNames: Array.isArray(b.partyNames) ? b.partyNames.slice(0, 20) : [],
                partyCards: Array.isArray(b.partyCards) && b.partyCards.length ? b.partyCards.slice(0, 20) : undefined,
                gmCharacterCard: b.gmCharacterCard || null,
                // 用户自己定了控件时，跟 Marinara 一样关掉 AI 设计控件，改用 <user_hud_widgets>
                enableCustomWidgets: customHudWidgets ? false : b.enableCustomWidgets !== false,
                customHudWidgets,
                lorebookContext: b.lorebookContext || undefined,
                rulesetWorldGuidance: b.rulesetWorldGuidance || undefined,
                gameSystemPrompt: b.gameSystemPrompt || undefined,
                gameSpecialInstructions: b.gameSpecialInstructions || undefined,
            };
            const userOpts = {
                genre: b.genre, setting: b.setting, tone: b.tone, difficulty: b.difficulty,
                playerGoals: b.playerGoals, preferences: b.preferences,
            };
            try {
                res.json({
                    ok: true,
                    system: worldgen.buildSetupPrompt(ctx),
                    user: worldgen.buildSetupUserMessage(userOpts),
                    prompt: worldgen.buildFullSetupPrompt(ctx, userOpts),
                });
            } catch (err) {
                res.status(500).json({ ok: false, error: String(err && err.message || err) });
            }
        });

        // Sync the SillyTavern chat shape (group chat cast vs. single character chat) into state.
        router.post('/roster/sync', (req, res) => {
            const chatId = stateUtil.safeChatId(req.body && req.body.chatId);
            if (!chatId) { res.status(400).json({ ok: false, error: '聊天 ID 无效' }); return; }
            const existed = stateUtil.stateExists(chatId);
            const state = stateUtil.loadState(chatId);
            if (!state) { res.status(500).json({ ok: false, error: '读取状态失败' }); return; }
            const b = req.body || {};
            const isGroup = !!b.isGroup;
            const groupName = String(b.groupName || '').slice(0, 120);
            const groupId = String(b.groupId || '').slice(0, 80);
            const members = Array.isArray(b.members)
                ? b.members.slice(0, 40).map(m => ({
                    name: String((m && m.name) || '').trim().slice(0, 80),
                    avatar: String((m && m.avatar) || '').slice(0, 200),
                })).filter(m => m.name)
                : [];
            let inherited = null;
            if (!existed && isGroup) {
                const donor = findTemplateState(groupName, groupId, chatId);
                if (donor) {
                    applyTemplateState(state, donor);
                    inherited = { world: state.world.name || '', mode: state.mode, fromChatId: donor.chatId };
                    logEvent(`新聊天继承设置 ← 同群组最近一份设置（来源聊天 ${donor.chatId}）`);
                    logEvent(`继承后生效设置 → ${settingsLine(state)}`);
                }
            }
            const prev = state.roster || { isGroup: false, groupName: '', members: [] };
            const prevNames = (prev.members || []).map(m => m.name).join('|');
            const nextNames = members.map(m => m.name).join('|');
            // 把酒馆角色 / 群聊成员同步成「在场角色追踪」条目（Character Tracker 的初始名单）。
            if (Array.isArray(state.hud.chars)) {
                for (const m of members) {
                    const entry = stateUtil.ensureChar(state, m.name);
                    if (entry) entry.present = true;
                }
            }
            const changed = !!prev.isGroup !== isGroup || (prev.groupName || '') !== groupName || prevNames !== nextNames;
            if (!changed && !inherited) {
                state.roster = Object.assign({}, state.roster || {}, { groupId: groupId || (state.roster && state.roster.groupId) || '' });
                res.json({ ok: true, roster: state.roster, state: publicSummary(state) });
                return;
            }
            state.roster = { isGroup, groupName, groupId, members, updatedAt: new Date().toISOString() };
            // Group chat: each cast member gets a stage sprite slot (cap 12, never overrides existing entries).
            if (isGroup && members.length) {
                const sprites = Array.isArray(state.stage.sprites) ? state.stage.sprites : [];
                const known = new Set(sprites.map(s => String(s.name)));
                for (const m of members) {
                    if (sprites.length >= 12) break;
                    if (known.has(m.name)) continue;
                    sprites.push({ name: m.name, side: sprites.length % 2 ? 'right' : 'left', expression: '', url: '', size: 60, opacity: 1 });
                    known.add(m.name);
                }
                state.stage.sprites = sprites;
            }
            stateUtil.addLog(state, 'roster', isGroup
                ? `群聊：${groupName || '未命名'}（${members.length} 人：${members.map(m => m.name).join('、')}）`
                : '单角色聊天');
            stateUtil.saveState(state);
            logEvent(isGroup ? `角色同步 → 群聊「${groupName || '未命名'}」共 ${members.length} 人：${members.map(m => m.name).join('、')}` : '角色同步 → 单角色聊天');
            res.json({ ok: true, inherited, roster: state.roster, state: publicSummary(state) });
        });

        // 手动编辑在场角色 / 关系追踪（HUD 或角色面板里改：心情、衣着、好感、欲望、关系、在场）
        router.post('/char/update', (req, res) => {
            const state = getState(req, res);
            if (!state) return;
            const b = req.body || {};
            const name = String(b.name || '').trim().slice(0, 80);
            if (!name) { res.status(400).json({ ok: false, error: '缺少角色名' }); return; }
            const entry = stateUtil.ensureChar(state, name);
            const patch = b.patch && typeof b.patch === 'object' ? b.patch : {};
            const limits = { mood: 60, look: 300, outfit: 200, thinks: 300, stage: 40, note: 300, location: 40 };
            for (const [k, max] of Object.entries(limits)) {
                if (patch[k] !== undefined) entry[k] = String(patch[k] == null ? '' : patch[k]).slice(0, max);
            }
            for (const k of ['affection', 'desire']) {
                if (patch[k] !== undefined) {
                    const n = Number(patch[k]);
                    if (Number.isFinite(n)) entry[k] = Math.max(0, Math.min(100, Math.round(n)));
                }
            }
            if (patch.present !== undefined) entry.present = !!patch.present;
            entry.updatedAt = new Date().toISOString();
            stateUtil.addLog(state, 'char', `手动修改角色追踪：${entry.name}`);
            stateUtil.saveState(state);
            res.json({ ok: true, state: publicSummary(state) });
        });

        // 手动保存 HUD 控件（✎ 编辑 / 删除 / 倒计时归零写回）：对齐 Marinara 的 PUT /game/:chatId/widgets
        router.post('/widgets/save', (req, res) => {
            const state = getState(req, res);
            if (!state) return;
            const incoming = Array.isArray(req.body && req.body.widgets) ? req.body.widgets : null;
            if (!incoming) { res.status(400).json({ ok: false, error: '缺少 widgets 列表' }); return; }
            const before = Array.isArray(state.hud.widgets) ? state.hud.widgets : [];
            const next = incoming.slice(0, 12).map((w, i) => hud.normalizeWidget(w, i)).filter(Boolean);
            const fired = hud.expiredTimersBetween(before, next);
            state.hud.widgets = next;
            if (fired.length) {
                state.hud.expiredTimers = (Array.isArray(state.hud.expiredTimers) ? state.hud.expiredTimers : []).concat(fired).slice(-8);
                for (const f of fired) stateUtil.addLog(state, 'widget', `倒计时归零：${f.label}`);
            }
            stateUtil.addLog(state, 'widget', `HUD 控件已更新（${next.length} 个）`);
            stateUtil.saveState(state);
            logEvent(`HUD 控件更新 → 共 ${next.length} 个${fired.length ? `，倒计时归零：${fired.map(f => f.label).join('、')}` : ''}`);
            res.json({ ok: true, state: publicSummary(state), expired: fired });
        });

        router.post('/world/edit', (req, res) => {
            const state = getState(req, res);
            if (!state) return;
            const { section, patch } = req.body || {};
            const result = world.editData(state, String(section || ''), patch);
            if (!result.ok) { res.status(400).json(result); return; }
            logEvent(`手动修改世界设置 → ${section || '未知区块'}：${Object.keys(patch || {}).join('、') || '（空）'}`);
            res.json({ ok: true, state: publicSummary(state) });
        });

        router.post('/ruleset/list', (_req, res) => {
            res.json({ ok: true, rulesets: listRulesets() });
        });

        router.post('/ruleset/import', (req, res) => {
            const def = rulesets.normalizeRuleset(req.body && req.body.ruleset);
            if (!def) { res.status(400).json({ ok: false, error: '规则集无效：需要 id 和正确的结构' }); return; }
            ensureRulesetDir();
            const safe = def.id.replace(/[^A-Za-z0-9_.-]/g, '_');
            fs.writeFileSync(require('node:path').join(RULESET_DIR, `${safe}.json`), JSON.stringify(def, null, 2), 'utf8');
            res.json({ ok: true, ruleset: def, available: listRulesets() });
        });

        router.post('/ruleset/select', (req, res) => {
            const state = getState(req, res);
            if (!state) return;
            const id = String((req.body && req.body.id) || rulesets.DEFAULT_RULESET.id);
            const def = loadRulesetDefinition(id);
            if (!def) { res.status(400).json({ ok: false, error: `未安装该规则集：${id}` }); return; }
            state.ruleset = { id: def.id, version: def.version, name: def.name, definition: def };
            stateUtil.addLog(state, 'ruleset', `已固定规则集：${def.name}（${def.id}@${def.version}）`);
            stateUtil.saveState(state);
            logEvent(`规则集 → ${def.name}（${def.id}@${def.version}）`);
            res.json({ ok: true, ruleset: { id: def.id, version: def.version, name: def.name } });
        });

        router.post('/party/sheet', (req, res) => {
            const state = getState(req, res);
            if (!state) return;
            const name = String((req.body && req.body.name) || state.playerName || '').trim();
            if (!name) { res.status(400).json({ ok: false, error: '缺少名字' }); return; }
            const ruleset = rulesets.getRuleset(state);
            if (!stateUtil.findPartyMember(state, name)) state.party.push({ name, characterId: '', sheet: {}, live: {}, notes: '' });
            const member = rulesets.ensureSheet(state, name, ruleset);
            const patch = (req.body && req.body.sheet) || {};
            if (patch.attributes && typeof patch.attributes === 'object') Object.assign(member.sheet.attributes, patch.attributes);
            if (patch.skills && typeof patch.skills === 'object') Object.assign(member.sheet.skills, patch.skills);
            if (patch.pools && typeof patch.pools === 'object') {
                for (const [k, v] of Object.entries(patch.pools)) {
                    if (typeof v === 'number') member.sheet.pools[k] = { value: v, max: (member.sheet.pools[k] && member.sheet.pools[k].max) || v, temp: 0 };
                    else if (v && typeof v === 'object') member.sheet.pools[k] = Object.assign({ value: 0, max: 10, temp: 0 }, v);
                }
            }
            if (Array.isArray(patch.conditions)) member.sheet.conditions = patch.conditions;
            stateUtil.saveState(state);
            res.json({ ok: true, member });
        });

        router.get('/prompts/presets', (_req, res) => {
            try {
                res.json({ ok: true, ...promptPresets.all() });
            } catch (err) {
                res.json({ ok: false, error: String(err && err.message || err) });
            }
        });

        router.post('/prompts/presets', (req, res) => {
            try {
                const body = req.body || {};
                const patch = body.presets && typeof body.presets === 'object' ? body.presets : null;
                if (patch) {
                    const result = promptPresets.save(patch);
                    res.json({ ok: true, ...result });
                } else if (body.key && typeof body.text === 'string') {
                    const result = promptPresets.save({ [body.key]: body.text });
                    res.json({ ok: true, ...result });
                } else {
                    res.json({ ok: false, error: '缺少 key / text' });
                }
            } catch (err) {
                res.json({ ok: false, error: String(err && err.message || err) });
            }
        });

        router.post('/prompts/presets/reset', (req, res) => {
            try {
                const key = req.body && req.body.key ? String(req.body.key) : '';
                res.json({ ok: true, ...promptPresets.reset(key) });
            } catch (err) {
                res.json({ ok: false, error: String(err && err.message || err) });
            }
        });

        // ── 大模型请求日志（「日志」页显示：本轮发给模型的消息、模型返回、估算 tokens）──
        router.post('/llm-log/append', (req, res) => {
            const b = req.body || {};
            const r = llmlog.append(String(b.chatId || ''), b.entry || {});
            if (!r) { res.json({ ok: false, error: '缺少 chatId 或写入失败' }); return; }
            res.json({ ok: true, ...r });
        });

        router.get('/llm-log/list', (req, res) => {
            const chatId = String(req.query.chatId || '');
            res.json({ ok: true, entries: llmlog.list(chatId) });
        });

        router.post('/llm-log/clear', (req, res) => {
            const chatId = String((req.body && req.body.chatId) || '');
            res.json({ ok: llmlog.clear(chatId) });
        });

        router.post('/prompt', (req, res) => {
            const state = getState(req, res);
            if (!state) return;
            const part = String((req.body && req.body.part) || 'both');
            const mode = String((req.body && req.body.mode) || state.mode);
            const mapCfg = (req.body && req.body.homeMapConfig) || '';
            res.json({
                ok: true,
                stable: (part === 'both' || part === 'stable') ? prompts.buildStablePrompt(state, mode) : '',
                turn: (part === 'both' || part === 'turn') ? prompts.buildTurnPrompt(state, mode, { homeMapConfig: mapCfg }) : '',
                director: (part === 'both' || part === 'director') ? prompts.buildDirectorInjection(state) : '',
            });
        });

        router.post('/turn/prepare', (req, res) => {
            const state = getState(req, res);
            if (!state) return;
            const mode = state.mode === 'game' ? 'game' : 'roleplay';
            const mapCfg = (req.body && req.body.homeMapConfig) || '';
            const rawHistory = (req.body && Array.isArray(req.body.history)) ? req.body.history : null;
            let historyOut;
            let ctxMeta = null;
            let viewer = '';
            // 扮演模式：按「当前生成角色 / 在场角色能否听到」过滤历史对话（听不清漏字、听不到留空）。
            if (mode === 'roleplay' && rawHistory) {
                try {
                    const quietMode = !!(req.body && req.body.quietMode);
                    // 插件自己的静默生成 = 旁白 / 主持人在写整个场景：历史原文完整保留给旁白，另给在场角色各算一份「实际听到的历史」。
                    // 只有真正的单角色回复（酒馆群聊直接抽某个角色卡回复）才按该角色听觉裁剪历史。
                    const filtered = perception.filterRoleplayHistory(state, rawHistory, mapCfg, { narratorMode: quietMode, ignoreGroupNudge: quietMode });
                    historyOut = filtered.history;
                    ctxMeta = filtered.meta;
                    viewer = filtered.viewer || '';
                } catch (err) {
                    logEvent(`历史听觉过滤失败：${err && err.message ? err.message : err}`);
                }
            }
            const stable = prompts.buildStablePrompt(state, mode);
            const scenePresent = ctxMeta && Array.isArray(ctxMeta.present) ? ctxMeta.present : null;
            const hideQuests = !!(ctxMeta && (ctxMeta.viewer || (scenePresent && scenePresent.length)));
            const turnParts = [prompts.buildTurnPrompt(state, mode, {
                homeMapConfig: mapCfg,
                viewer,
                sceneDetailNames: viewer ? null : scenePresent,
                hideQuests,
            })];
            if (mode === 'roleplay' && ctxMeta) {
                const iso = perception.buildContextIsolationBlock(state, mapCfg, ctxMeta);
                if (iso) turnParts.push(iso);
            }
            turnParts.push(prompts.buildDirectorInjection(state));
            const turn = turnParts.filter(Boolean).join('\n\n');
            // 事件规则投喂一次即可；角色位置、窥视标记等由程序改状态，后续回合的感知卡会自动延续
            if (ruleEngine.markRuleEventsDelivered(state)) stateUtil.saveState(state);
            logEvent(`本聊天生效设置 → ${settingsLine(state)}`);
            logEvent(`生成前注入提示词 → ${modeLabel(mode)}模式｜固定层 ${stable.length} 字 + 回合层 ${turn.length} 字${state.world.overview ? '（含世界概述）' : '（世界概述为空）'}｜世界「${state.world.name || '未命名'}」`);
            if (ctxMeta) {
                if (ctxMeta.mode === 'narrator' && ctxMeta.knowledge) {
                    logEvent(`听觉上下文隔离 → 旁白模式（完整历史保留不截断）｜在场 ${(ctxMeta.present || []).join('、') || '无'}｜已为 ${Object.keys(ctxMeta.knowledge).join('、') || '无'} 生成角色专属听觉历史（漏字「${ctxMeta.missingChar || '□'}」）`);
                } else {
                    logEvent(`听觉上下文隔离 → ${ctxMeta.viewer ? `视角 ${ctxMeta.viewer}` : `在场 ${(ctxMeta.audience || []).join('、')}`}｜改写 ${ctxMeta.changed || 0} 段（模糊 ${ctxMeta.masked || 0}，听不到 ${ctxMeta.hidden || 0}，漏字「${ctxMeta.missingChar || '□'}」）`);
                }
            }
            logEvent(`注入内容开头 → 固定层「${brief(stable)}」｜回合层「${brief(turn)}」`);
            res.json({
                ok: true,
                mode,
                stable,
                turn,
                history: historyOut,
                contextMeta: ctxMeta || undefined,
                tagManual: state.diceEnabled === true ? prompts.gmFullTagManual(state) : prompts.gmLightTagManual(state),
                state: publicSummary(state),
            });
        });

        router.post('/turn/process', (req, res) => {
            const state = getState(req, res);
            if (!state) return;
            const text = String((req.body && req.body.text) || '');
            if (!text) { res.json({ ok: true, text: '', cards: [], effects: [] }); return; }
            // 记录本回合开始前的站位，供「听觉上下文隔离」判断这一回合谁在场、谁隔着墙。
            const preScene = {
                mode: state.mode,
                playerName: state.playerName,
                active: JSON.parse(JSON.stringify(state.active || {})),
                hud: { chars: JSON.parse(JSON.stringify((state.hud && state.hud.chars) || [])) },
                world: { npcs: JSON.parse(JSON.stringify((state.world && state.world.npcs) || [])) },
            };
            const result = tags.processTurn(state, text, { seed: req.body.seed, cursor: req.body.cursor });
            // 事件规则插件（阈值触发器）：值变化后按设置页保存的规则通用执行 when → who → actions
            let ruleEvents = [];
            try {
                const ruleCfgRaw = (req.body && req.body.ruleConfig) || ruleEngine.readStateRuleConfig(state) || '';
                ruleEvents = ruleEngine.applyRuleTrigger(state, ruleCfgRaw, (req.body && req.body.homeMapConfig) || '');
                for (const ev of ruleEvents) {
                    if (ev.type === 'move_to_peep') logEvent(`规则触发：${ev.ruleName} → ${ev.who} ${ev.fromRoomName}→${ev.toRoomName}（${ev.peepName}）`);
                    else if (ev.type === 'move_to_room') logEvent(`规则触发：${ev.ruleName} → ${ev.who} 移动到 ${ev.toRoomName}`);
                    else if (ev.type === 'character_reply') logEvent(`发送触发器：${ev.ruleName} → ${ev.who} 主动回复（${ev.auto === false ? '等下次发送' : '自动续写'}）`);
                    else if (ev.type === 'send_prompt') logEvent(`发送触发器：${ev.ruleName} → 提示词 → 模型（${ev.auto === false ? '等下次发送' : '自动续写'}）`);
                    else if (ev.type === 'narrate') logEvent(`阈值提示注入：${ev.ruleName} → ${String(ev.text || '').slice(0, 160)}`);
                }
            } catch (err) {
                logEvent(`事件规则执行失败：${err && err.message ? err.message : err}`);
            }
            // 开场（第 0 回合）已由模型写出并解析完，清掉开场标记，之后按正常回合推进。
            if (state.active && state.active.openingPending) {
                state.active.openingPending = false;
                logEvent('开场场景已生成并解析（TURN 0）');
            }
            // 上一轮已经展示过「倒计时归零」提示，这轮模型看完并演出后清掉。
            if (Array.isArray(state.hud.expiredTimers) && state.hud.expiredTimers.length) state.hud.expiredTimers = [];
            // 扮演模式：把本回合的发生地点 / 当时每个角色的站位记进听力账本，下一轮按能否听到过滤历史。
            try {
                const rec = perception.recordTurn(state, (req.body && req.body.homeMapConfig) || '', {
                    text: result.text,
                    input: req.body && req.body.playerAction,
                    preState: preScene,
                });
                if (rec) logEvent(`听力账本 → 记录第 ${(state.roleplayMemory && state.roleplayMemory.turns || []).length} 段（场景：${rec.roomName || '未知'}），在场：${(rec.participants || []).join('、') || '无'}`);
            } catch (err) {
                logEvent(`听力账本记录失败：${err && err.message ? err.message : err}`);
            }
            stateUtil.saveState(state);
            const tagCount = Array.isArray(result.tagsSeen) ? result.tagsSeen.length : 0;
            const errCount = Array.isArray(result.errors) ? result.errors.length : 0;
            logEvent(`解析回复 → 识别 ${tagCount} 个标签，生成 ${(result.cards || []).length} 张卡片${errCount ? `，${errCount} 个标签执行失败` : ''}`);
            res.json({
                ok: true,
                text: result.text,
                stageText: result.stageText,
                cards: result.cards,
                effects: result.effects,
                choices: result.choices,
                qte: result.qte,
                scene: result.scene,
                private: result.private,
                errors: result.errors,
                tagsSeen: result.tagsSeen,
                nextCursor: result.nextCursor,
                stateChanged: result.stateChanged,
                ruleEvents: ruleEvents.length ? ruleEvents : undefined,
                state: publicSummary(state),
            });
        });

        // 回合快照：每轮开始生成前存一份状态（key = 这一轮旁白消息的序号）；
        // 「记录」里删除 / 重新生成某一轮时用 /turn/rollback 把数值回退到那一轮之前。
        router.post('/turn/snapshot', (req, res) => {
            const state = getState(req, res);
            if (!state) return;
            const key = Number(req.body && req.body.key);
            if (!Number.isFinite(key) || key < 0) { res.status(400).json({ ok: false, error: '消息序号无效' }); return; }
            const ok = stateUtil.saveTurnSnap(state.chatId, key, state);
            res.json({ ok: true, key: Math.floor(key), saved: !!ok });
        });

        router.get('/turn/snapshots', (req, res) => {
            const state = getState(req, res);
            if (!state) return;
            const data = stateUtil.loadTurnSnaps(state.chatId);
            res.json({ ok: true, keys: Object.keys(data.snaps).map(Number).sort((a, b) => a - b) });
        });

        router.post('/turn/rollback', (req, res) => {
            const state = getState(req, res);
            if (!state) return;
            const key = Number(req.body && req.body.key);
            if (!Number.isFinite(key) || key < 0) { res.status(400).json({ ok: false, error: '消息序号无效' }); return; }
            const r = stateUtil.rollbackTurnSnap(state, key);
            if (!r.ok) { res.json({ ok: true, rolledBack: false, reason: r.reason || '' }); return; }
            stateUtil.saveState(state);
            logEvent(`删除 / 重生成记录 → 状态已回退到第 ${r.key} 条消息之前`);
            res.json({ ok: true, rolledBack: true, state: publicSummary(state) });
        });

        router.post('/roll', (req, res) => {
            const state = getState(req, res);
            if (!state) return;
            const body = req.body || {};
            const result = rulesets.resolveCheck(state, body, {});
            if (!result.ok) { res.status(400).json(result); return; }
            stateUtil.addLog(state, 'dice', result.card, result);
            stateUtil.saveState(state);
            logEvent(`手动掷骰 → ${result.who || ''} ${result.expression || ''}${result.total != null ? ` = ${result.total}` : ''}`);
            res.json({ ok: true, result });
        });

        router.post('/checkpoint/create', (req, res) => {
            const state = getState(req, res);
            if (!state) return;
            const cp = stateUtil.createCheckpoint(state, (req.body && req.body.label) || '', (req.body && req.body.scope) || 'manual', { chatIndex: req.body && req.body.chatIndex });
            stateUtil.saveState(state);
            logEvent(`检查点已保存 → 「${cp.label}」（第 ${cp.turnNumber} 回合）`);
            res.json({ ok: true, checkpoint: { id: cp.id, label: cp.label, createdAt: cp.createdAt, turnNumber: cp.turnNumber, chatIndex: cp.chatIndex } });
        });

        router.post('/checkpoint/restore', (req, res) => {
            const state = getState(req, res);
            if (!state) return;
            const info = stateUtil.restoreCheckpoint(state, String((req.body && req.body.id) || ''));
            if (!info) { res.status(404).json({ ok: false, error: '找不到该检查点' }); return; }
            // 聊天记录会被裁回检查点当时的位置：之后的每轮数值快照一并作废
            let prunedSnapshots = 0;
            try { if (info.chatIndex != null) prunedSnapshots = stateUtil.pruneTurnSnapsFrom(state.chatId, info.chatIndex); } catch (err) { console.warn('[marinara-engine] prune snapshots on restore', err && err.message); }
            stateUtil.saveState(state);
            logEvent(`检查点已恢复 → 「${info.label}」${info.chatIndex != null ? `（聊天记录回退到第 ${info.chatIndex} 条之前）` : '（仅数值，未记录聊天位置）'}`);
            res.json({ ok: true, state: publicSummary(state), checkpoint: info, prunedSnapshots });
        });

        router.post('/session/end', (req, res) => {
            const state = getState(req, res);
            if (!state) return;
            world.endSession(state, (req.body && req.body.summary) || '', { chatIndex: req.body && req.body.chatIndex });
            res.json({ ok: true, state: publicSummary(state) });
        });

        router.post('/session/start', (req, res) => {
            const state = getState(req, res);
            if (!state) return;
            state.active.state = 'exploration';
            state.active.combat = null;
            state.active.turnNumber = 0;
            stateUtil.addLog(state, 'session', `第 ${state.active.sessionNumber} 场开始`);
            stateUtil.saveState(state);
            res.json({ ok: true, state: publicSummary(state) });
        });

        router.post('/director/push', (req, res) => {
            const state = getState(req, res);
            if (!state) return;
            const style = String((req.body && req.body.style) || 'natural');
            state.director.pushStory = state.director.pushStory && state.director.pushStory.style === style ? null : { style, armedAt: new Date().toISOString() };
            stateUtil.saveState(state);
            res.json({ ok: true, pushStory: state.director.pushStory });
        });

        router.post('/director/plot', (req, res) => {
            const state = getState(req, res);
            if (!state) return;
            const patch = (req.body && req.body.secretPlot) || {};
            Object.assign(state.director.secretPlot, patch);
            stateUtil.saveState(state);
            res.json({ ok: true, secretPlot: state.director.secretPlot });
        });

        router.post('/stage', (req, res) => {
            const state = getState(req, res);
            if (!state) return;
            const patch = (req.body && req.body.stage) || {};
            if (patch.background != null) state.stage.background = String(patch.background).slice(0, 600);
            if (Array.isArray(patch.sprites)) state.stage.sprites = patch.sprites.slice(0, 12).map(s => ({ name: String(s.name || '').slice(0, 80), side: s.side === 'right' ? 'right' : 'left', expression: String(s.expression || '').slice(0, 40), url: String(s.url || '').slice(0, 600), size: Math.max(20, Math.min(100, Number(s.size) || 60)), opacity: Math.max(0.1, Math.min(1, Number(s.opacity) || 1)) }));
            stateUtil.saveState(state);
            res.json({ ok: true, stage: state.stage });
        });

        // 场景资源自动生成（对齐 Marinara /generate-assets）：场景背景 / 战斗场景 / NPC 头像
        router.post('/assets/generate', async (req, res) => {
            const state = getState(req, res);
            if (!state) return;
            try {
                const body = req.body || {};
                const result = await assets.generateForState(state, {
                    bg: body.bg != null ? String(body.bg) : undefined,
                    force: body.force === true,
                    maxNpc: body.maxNpc != null ? Number(body.maxNpc) : 2,
                });
                stateUtil.saveState(state);
                if (result.generated.length) {
                    logEvent(`场景资源生成 → 新生成了 ${result.generated.map(g => (g.kind === 'npc' ? `头像:${g.name}` : g.kind === 'combat' ? '战斗场景图' : '场景背景图')).join('、')}`);
                }
                if (result.errors.length) logEvent(`场景资源生成失败 → ${result.errors.map(e => `${e.kind}${e.name ? ':' + e.name : ''} ${e.error}`).join('；')}`);
                if (result.pending) logEvent(`场景资源生成排队 → 还有图片要出（${result.pendingKind || '继续'}），约 ${Math.round((result.retryAfterMs || 0) / 1000)} 秒后再生成下一张`);
                res.json({ ok: true, generated: result.generated, errors: result.errors, skipped: result.skipped, pending: !!result.pending, retryAfterMs: result.retryAfterMs || 0, pendingKind: result.pendingKind || '', state: publicSummary(state) });
            } catch (err) {
                logEvent(`场景资源生成异常 → ${err.message}`);
                res.json({ ok: true, generated: [], errors: [{ kind: 'assets', error: err.message }], state: publicSummary(state) });
            }
        });

        // 提供生成的场景图 / NPC 头像（<img> 标签直接引用，带登录 cookie 即可访问）
        router.get('/asset/:key/:file', (req, res) => {
            const key = String(req.params.key || '');
            const file = String(req.params.file || '');
            if (!/^[a-f0-9]{16}$/.test(key) || !/^[a-zA-Z0-9_.-]+\.(jpg|png|webp)$/i.test(file) || file.includes('..')) {
                res.status(400).end();
                return;
            }
            const full = require('node:path').join(assets.ASSET_DIR, key, file);
            if (!fs.existsSync(full)) { res.status(404).end(); return; }
            res.setHeader('Cache-Control', 'private, max-age=86400');
            res.sendFile(full);
        });

        // 玩家跳过开场（直接自己开口）：清掉开场标记，下一轮按正常回合答复
        router.post('/opening/clear', (req, res) => {
            const state = getState(req, res);
            if (!state) return;
            state.active.openingPending = false;
            stateUtil.saveState(state);
            res.json({ ok: true, state: publicSummary(state) });
        });

        router.get('/log', (req, res) => {
            const state = getState(req, res);
            if (!state) return;
            res.json({ ok: true, log: state.log.slice(-Number(req.query.lines || 100)) });
        });
    },
    async exit() {
        // No persistent sockets; state is flushed on every write.
    },
};
