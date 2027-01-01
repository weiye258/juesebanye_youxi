'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const storage = require('./storage');
const migrations = require('./migrations');
const widgetTree = require('./widget-tree');
const hud = require('./hud');

const DATA_DIR = path.join(__dirname, '..', 'data');
const MAX_LOG = 300;
const MAX_CHECKPOINTS = 20;

function safeChatId(chatId) {
    const id = String(chatId == null ? '' : chatId).trim();
    if (!id || id.length > 200) return null;
    if (/[\u0000-\u001f<>:"/\\|?*]/.test(id)) return null;
    if (id.includes('..')) return null;
    return id;
}

// Chat IDs are arbitrary user text (often CJK, spaces, '@'), so the on-disk
// filename is a hash of the ID; the original ID stays inside the JSON payload.
function statePath(chatId) {
    const safe = safeChatId(chatId);
    if (!safe) return null;
    const hash = crypto.createHash('sha256').update(safe, 'utf8').digest('hex').slice(0, 32);
    return path.join(DATA_DIR, `${hash}.json`);
}

function defaultState(chatId) {
    const now = new Date().toISOString();
    return {
        v: migrations.CURRENT_VERSION,
        chatId,
        mode: 'conversation',
        // 开局状态机（对齐 Marinara 原版 Game 创建流）：game 走 setup → ready → active；roleplay/conversation 直接 active
        phase: 'active',
        startClaimed: false,
        // 玩家明确说出的角色状态事实（睡着 / 离开 / 醒来 / 回来），优先级高于上一拍模型预告
        presenceFacts: {},
        // 对话模式（Discord 式聊天）专用提示词与开关
        conversationPrompt: '',
        conversationPromptEnabled: true,
        // 扮演模式发言锁定：每拍程序锁定唯一回应角色，睡觉/离场角色不进候选
        roleplaySpeakerLock: true,
        createdAt: now,
        updatedAt: now,
        world: {
            name: '',
            genre: '奇幻',
            setting: '',
            tone: '英雄冒险',
            difficulty: '普通',
            rating: 'nsfw',
            heat: 'adult',
            language: '中文',
            overview: '',
            locations: [],
            npcs: [],
            factions: [],
            secrets: {},
            storyArc: '',
            plotTwists: [],
            campaignPlan: '',
            storyScript: { flags: {}, events: [], quests: [] },
        },
        active: {
            state: 'exploration',
            sessionNumber: 1,
            turnNumber: 0,
            gameTime: { day: 1, hour: 8, minute: 0 },
            weather: '晴朗',
            location: '',
            whereYouAre: '',
            playerMoved: false,
            morale: '',
            perceptionHints: '',
            encounterHint: '',
            combat: null,
            openingPending: false,
            nextSpeaker: '',
            map: { nodes: [], edges: [], current: '' },
            dungeonMap: null,
        },
        playerName: '玩家',
        playerIsParty: false,
        gmMode: 'standalone',
        gmCharacterName: '',
        gmPrompt: '',
        gmInstructions: '',
        party: [],
        inventory: {},
        coins: {},
        journal: { quests: [], entries: [], playerNotes: [], whispers: [] },
        hud: { widgets: [], trackers: {}, chars: [], persona: { name: '', status: '', mood: '', outfit: '', note: '' } },
        // 同房声源（电视等）运行时状态：{ emitters: { tv_living: { on, volume } } }；随存档保存 / 快照回退
        soundState: { emitters: {} },
        // 本回合角色移动轨迹（由正文 + [char] 位置推断，地图用来展示同回合内的进出路径）
        turnMoves: [],
        // 主持模式默认轻量：不查属性面板，但主持人遇到有风险/不确定的行动时会主动叫骰（d20 对 DC，见 lightDice）。
        diceEnabled: false,
        // 轻量主持下的主动掷骰（无属性表，纯 d20 对 DC）——默认开；关了就是纯叙事不掷骰。
        lightDice: true,
        // 每回合结尾要求主持人给 [choices] → 前端渲染成「下一步」按钮。默认开。
        autoChoices: true,
        // 原版 Marinara 台词行语法：[秀兰] [main] [happy]: "台词"（叙述界面按段显示 + 切立绘表情）。默认开。
        speakerLines: true,
        // 台词行格式说明的可编辑覆盖文本；留空 = 用 prompts.js 内置默认（设置页可改、可落盘）。
        speakerLineRules: '',
        // SillyTavern chat shape: single character chat or group chat (multi-character cast).
        roster: { isGroup: false, groupName: '', members: [], updatedAt: null },
        clocks: [],
        sessionSummaries: [],
        story: { flags: {}, events: [], cutscenes: [], fights: [], endings: [] },
        ruleset: null,
        director: {
            pushStory: null,
            secretPlot: { enabled: false, interval: 8, turnsSinceUpdate: 0, arc: '', protagonistArc: '', characterArc: '', completed: false },
        },
        stage: { background: '', backgroundTag: '', sceneKind: '', sceneKey: '', sprites: [], expressions: {} },
        // 场景资源自动生成（对齐 Marinara 的 generate-assets）：记录失败的 key 避免每回合重试。
        assets: { failed: {}, done: [] },
        checkpoints: [],
        log: [],
    };
}

function stateExists(chatId) {
    const file = statePath(chatId);
    return !!file && fs.existsSync(file);
}

function homeMapConfigValid(v) {
    if (v == null || v === '') return true;
    if (typeof v === 'object') return !Array.isArray(v);
    try {
        const o = JSON.parse(String(v));
        return !!(o && typeof o === 'object' && !Array.isArray(o));
    } catch (_) { return false; }
}

// 旧版服务端把 homeMapConfig 截断到 30000 字，存档里的户型字符串会变成半截 JSON；
// 读取时发现损坏就尝试从同目录 .bak（上一次保存前的完整存档）里找回上一份可用户型配置。
// 找回后用不覆盖 .bak 的方式写回主存档，避免把仅剩的可用备份冲掉。
function repairBrokenHomeMapFromBackup(state, file) {
    const widgets = state && state.hud && Array.isArray(state.hud.widgets) ? state.hud.widgets : [];
    const broken = widgets.filter(w => w && w.type === 'homemap'
        && !homeMapConfigValid(w.homeMapConfig != null ? w.homeMapConfig : (w.config && w.config.homeMapConfig)));
    if (!broken.length) return false;
    const bak = storage.backupPath(file);
    if (!fs.existsSync(bak)) return false;
    let bakState = null;
    try { bakState = JSON.parse(fs.readFileSync(bak, 'utf8')); } catch (_) { return false; }
    const bakWidgets = bakState && bakState.hud && Array.isArray(bakState.hud.widgets) ? bakState.hud.widgets : [];
    let changed = false;
    for (const w of broken) {
        const byId = bakWidgets.find(x => x && x.type === 'homemap' && String(x.id) === String(w.id));
        const candidates = [byId, ...bakWidgets.filter(x => x && x.type === 'homemap' && x !== byId)].filter(Boolean);
        const good = candidates.find(x => homeMapConfigValid(x.homeMapConfig != null ? x.homeMapConfig : (x.config && x.config.homeMapConfig)));
        if (!good) continue;
        const raw = good.homeMapConfig != null ? good.homeMapConfig : (good.config && good.config.homeMapConfig);
        w.homeMapConfig = raw;
        if (!w.config || typeof w.config !== 'object' || Array.isArray(w.config)) w.config = {};
        w.config.homeMapConfig = raw;
        changed = true;
    }
    if (!changed) return false;
    addLog(state, 'widget', '检测到户型配置 JSON 损坏（旧版保存截断），已从 .bak 备份恢复上一份可用户型配置');
    try {
        state.updatedAt = new Date().toISOString();
        if (!state.v || state.v < migrations.CURRENT_VERSION) state.v = migrations.CURRENT_VERSION;
        state.log = (state.log || []).slice(-MAX_LOG);
        state.checkpoints = (state.checkpoints || []).slice(-MAX_CHECKPOINTS);
        storage.writeFileAtomic(file, JSON.stringify(state, null, 2), { backup: false });
    } catch (err) {
        console.warn('[marinara-engine] 恢复户型配置后写回失败：', err.message);
    }
    return true;
}

function loadState(chatId) {
    const file = statePath(chatId);
    if (!file) return null;
    try {
        if (!fs.existsSync(file) && !fs.existsSync(storage.backupPath(file))) return defaultState(chatId);
        const parsed = storage.readJsonWithBackup(file);
        if (!parsed.data || typeof parsed.data !== 'object') {
            // 主存档与 .bak 都读不出来：把损坏文件改名隔离、保留现场，再返回默认状态（不静默覆盖用户存档）
            const quarantined = storage.quarantineCorrupt(file);
            console.error('[marinara-engine] 存档损坏，已隔离' + (quarantined ? '为 ' + quarantined : '') + '：', chatId, parsed.error || '');
            return defaultState(chatId);
        }
        if (parsed.recovered) console.warn('[marinara-engine] 主存档损坏，已从 .bak 恢复：', chatId);
        // 迁移链：旧版本存档先逐级升级，再在默认骨架上合并（缺字段补默认）
        const mig = migrations.migrateState(parsed.data);
        const raw = mig.state;
        const base = defaultState(chatId);
        const merged = Object.assign({}, base, raw);
        merged.world = Object.assign({}, base.world, raw.world || {});
        merged.active = Object.assign({}, base.active, raw.active || {});
        merged.active.map = Object.assign({}, base.active.map || {}, (raw.active && raw.active.map) || {});
        merged.active.gameTime = Object.assign({}, base.active.gameTime || {}, (raw.active && raw.active.gameTime) || {});
        merged.journal = Object.assign({}, base.journal, raw.journal || {});
        if (!Array.isArray(merged.journal.quests)) merged.journal.quests = [];
        if (!Array.isArray(merged.journal.entries)) merged.journal.entries = [];
        if (!Array.isArray(merged.journal.playerNotes)) merged.journal.playerNotes = [];
        if (!Array.isArray(merged.journal.whispers)) merged.journal.whispers = [];
        merged.roster = Object.assign({}, base.roster, raw.roster || {});
        if (!Array.isArray(merged.roster.members)) merged.roster.members = [];
        merged.hud = Object.assign({}, base.hud, raw.hud || {});
        merged.hud.trackers = Object.assign({}, (raw.hud && raw.hud.trackers) || {});
        if (!Array.isArray(merged.hud.chars)) merged.hud.chars = [];
        merged.hud.persona = Object.assign({}, base.hud.persona, (raw.hud && raw.hud.persona) || {});
        merged.world = Object.assign({}, merged.world);
        // 兜底：极旧或手写存档即使版本号已是新版，缺 heat 时也回到成人向默认（与 v2 迁移一致）
        if (merged.world.heat == null) {
            merged.world.heat = base.world.heat;
            if (!raw.world || raw.world.rating == null) merged.world.rating = 'nsfw';
        }
        merged.diceEnabled = raw.diceEnabled === true;
        merged.director = Object.assign({}, base.director, raw.director || {});
        merged.director.secretPlot = Object.assign({}, base.director.secretPlot, (raw.director && raw.director.secretPlot) || {});
        merged.stage = Object.assign({}, base.stage, raw.stage || {});
        // NTR 情景插件并入主持 + 地图系统：旧存档里的 NTR 控件自动升级到 v2 配置（不再使用 localStorage 独立状态）
        try {
            if (require('./ntr').migrateNtrWidgets(merged)) mig.changed = true;
        } catch (_) { /* ignore */ }
        // 控件父子归属：清掉指向不存在 / 成环的 parentId；旧事件规则只有 mapWidgetId 时补上 parentId 便于树形展示
        if (!Array.isArray(merged.hud.widgets)) merged.hud.widgets = [];
        // 旧版服务端不识别 rules / homemap 等新控件类型时会把它们退化成 counter，读档时按标题修复并合并重复空壳
        const legacyWidgets = hud.normalizeLegacyWidgetTypes(merged.hud.widgets);
        if (legacyWidgets.changed) {
            merged.hud.widgets = legacyWidgets.widgets;
            mig.changed = true;
        }
        const fixedWidgets = widgetTree.normalizeWidgetParents(merged.hud.widgets);
        if (fixedWidgets.some((w, i) => w !== merged.hud.widgets[i])) {
            merged.hud.widgets = fixedWidgets;
            mig.changed = true;
        }
        merged.assets = Object.assign({ failed: {}, done: [] }, raw.assets || {});
        if (!merged.assets.failed || typeof merged.assets.failed !== 'object') merged.assets.failed = {};
        if (!Array.isArray(merged.assets.done)) merged.assets.done = [];
        merged.checkpoints = Array.isArray(raw.checkpoints) ? raw.checkpoints.slice(-MAX_CHECKPOINTS) : [];
        merged.log = Array.isArray(raw.log) ? raw.log.slice(-MAX_LOG) : [];
        const repairedHomeMap = repairBrokenHomeMapFromBackup(merged, file);
        // 升级后的存档立刻写回（写入前自动把旧版本文件备份为 .bak），下次读取就是最新版本
        // 户型配置刚从 .bak 恢复时 helper 已写过主存档，这里不能再 saveState 把 .bak 覆盖成损坏版本
        if (mig.changed && !repairedHomeMap) saveState(merged);
        return merged;
    } catch (err) {
        console.error('[marinara-engine] Failed to load state for', chatId, err && err.stack ? err.stack : err.message);
        return defaultState(chatId);
    }
}

function saveState(state) {
    const file = statePath(state.chatId);
    if (!file) return false;
    try {
        state.updatedAt = new Date().toISOString();
        if (!state.v || state.v < migrations.CURRENT_VERSION) state.v = migrations.CURRENT_VERSION;
        state.log = (state.log || []).slice(-MAX_LOG);
        state.checkpoints = (state.checkpoints || []).slice(-MAX_CHECKPOINTS);
        const data = JSON.stringify(state, null, 2);
        let lastErr = null;
        for (let attempt = 0; attempt < 5; attempt++) {
            try {
                storage.writeFileAtomic(file, data);
                return true;
            } catch (err) {
                lastErr = err;
                try { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 25); } catch (_) { /* ignore */ }
            }
        }
        throw lastErr;
    } catch (err) {
        console.error('[marinara-engine] Failed to save state for', state.chatId, err.message);
        return false;
    }
}

function addLog(state, type, text, data = null) {
    state.log.push({ ts: new Date().toISOString(), type, text, data });
    if (state.log.length > MAX_LOG) state.log.splice(0, state.log.length - MAX_LOG);
}

function normalizeChatIndex(v) {
    if (v === null || v === undefined || v === '') return null;
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : null;
}

// opts.chatIndex = 创建检查点时酒馆聊天里的消息条数（「聊天记录位置」）；恢复时把聊天记录裁回这个条数。
// 不传（老检查点 / 服务端自动创建但没带位置）则记为 null，恢复时只能回退数值。
function createCheckpoint(state, label = '', scope = 'manual', opts = {}) {
    const snapshot = JSON.parse(JSON.stringify(Object.assign({}, state, { checkpoints: [], log: [] })));
    const cp = {
        id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
        label: String(label || '检查点').slice(0, 120),
        scope,
        createdAt: new Date().toISOString(),
        turnNumber: state.active.turnNumber,
        chatIndex: normalizeChatIndex(opts && opts.chatIndex),
        data: snapshot,
    };
    state.checkpoints.push(cp);
    if (state.checkpoints.length > MAX_CHECKPOINTS) state.checkpoints.splice(0, state.checkpoints.length - MAX_CHECKPOINTS);
    addLog(state, 'checkpoint', `已创建检查点：${cp.label}`);
    return cp;
}

// 返回被恢复的检查点信息（含 chatIndex，null = 当时没记录聊天位置）；找不到返回 null
function restoreCheckpoint(state, id) {
    const idx = state.checkpoints.findIndex(cp => cp.id === id);
    if (idx < 0) return null;
    const cp = state.checkpoints[idx];
    const keptCheckpoints = state.checkpoints.slice();
    const keptLog = state.log.slice();
    const restored = Object.assign(defaultState(state.chatId), JSON.parse(JSON.stringify(cp.data)));
    restored.chatId = state.chatId;
    restored.checkpoints = keptCheckpoints;
    restored.log = keptLog;
    addLog(restored, 'checkpoint', `已恢复检查点：${cp.label}`);
    Object.keys(restored).forEach(k => { state[k] = restored[k]; });
    return {
        id: cp.id,
        label: cp.label,
        scope: cp.scope,
        createdAt: cp.createdAt,
        turnNumber: cp.turnNumber,
        chatIndex: normalizeChatIndex(cp.chatIndex),
    };
}

// 检查点恢复后：聊天记录会被裁到 chatIndex，序号 >= chatIndex 的「每轮数值快照」一并作废
function pruneTurnSnapsFrom(chatId, fromKey) {
    const k = normalizeChatIndex(fromKey);
    if (!chatId || k === null) return 0;
    const data = loadTurnSnaps(chatId);
    let removed = 0;
    for (const kk of Object.keys(data.snaps)) {
        if (Number(kk) >= k) { delete data.snaps[kk]; removed++; }
    }
    if (removed) saveTurnSnaps(chatId, data);
    return removed;
}

function advanceTime(state, minutes = 10) {
    const t = state.active.gameTime || { day: 1, hour: 8, minute: 0 };
    let total = (Number(t.hour) || 0) * 60 + (Number(t.minute) || 0) + Math.max(0, Math.min(1440, Number(minutes) || 0));
    const day = (Number(t.day) || 1) + Math.floor(total / 1440);
    total = total % 1440;
    state.active.gameTime = { day, hour: Math.floor(total / 60), minute: total % 60 };
}

function formatTime(state) {
    const t = state.active.gameTime || { day: 1, hour: 8, minute: 0 };
    const part = t.hour < 6 ? '凌晨' : t.hour < 12 ? '上午' : t.hour < 18 ? '下午' : '晚上';
    return `第 ${t.day} 天 ${String(t.hour).padStart(2, '0')}:${String(t.minute).padStart(2, '0')}（${part}）`;
}

function findPartyMember(state, name) {
    const key = String(name || '').trim().toLowerCase();
    if (!key) return null;
    return state.party.find(p => String(p.name).trim().toLowerCase() === key) || null;
}

function findNpc(state, name) {
    const key = String(name || '').trim().toLowerCase();
    if (!key) return null;
    return state.world.npcs.find(n => String(n.name).trim().toLowerCase() === key) || null;
}

// 在场角色追踪（Character Tracker / Relationship Tracker 合并版）：
// mood 心情 / look 外貌状态 / outfit 衣着 / thinks 内心想法 / stage 关系阶段 / affection 好感 / desire 欲望。
function ensureChar(state, name) {
    const clean = String(name || '').trim().slice(0, 80);
    if (!clean) return null;
    if (!Array.isArray(state.hud.chars)) state.hud.chars = [];
    let entry = state.hud.chars.find(c => String(c.name || '').trim().toLowerCase() === clean.toLowerCase());
    if (!entry) {
        entry = {
            name: clean, present: true, mood: '', look: '', outfit: '', thinks: '',
            stage: '', affection: 0, desire: 0, note: '', location: '', updatedAt: new Date().toISOString(),
        };
        state.hud.chars.push(entry);
    }
    return entry;
}

function deleteState(chatId) {
    const file = statePath(chatId);
    if (!file) return false;
    try { fs.unlinkSync(file); return true; } catch (e) { return false; }
}

// ─── 回合快照（供「记录」里删除 / 重新生成某一轮时把状态回退到那一轮之前）───
// 每回合开始生成前把当前 state 存一份（按聊天单独一个文件 data/snapshots/<hash>.json），
// key = 这一轮旁白消息在酒馆聊天里的序号（消息序号删掉一轮后仍然对得上序号）。
const SNAP_DIR = path.join(DATA_DIR, 'snapshots');
const MAX_TURN_SNAPS = 60;

function snapPath(chatId) {
    const safe = safeChatId(chatId);
    if (!safe) return null;
    const hash = crypto.createHash('sha256').update(safe, 'utf8').digest('hex').slice(0, 32);
    return path.join(SNAP_DIR, `${hash}.json`);
}

function loadTurnSnaps(chatId) {
    const file = snapPath(chatId);
    if (!file) return { chatId, snaps: {} };
    try {
        if (!fs.existsSync(file)) return { chatId, snaps: {} };
        const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
        if (!raw || typeof raw !== 'object' || !raw.snaps || typeof raw.snaps !== 'object') return { chatId, snaps: {} };
        return { chatId, snaps: raw.snaps };
    } catch (_) {
        return { chatId, snaps: {} };
    }
}

function saveTurnSnaps(chatId, data) {
    const file = snapPath(chatId);
    if (!file) return false;
    try {
        storage.writeFileAtomic(file, JSON.stringify(data));
        return true;
    } catch (err) {
        console.error('[marinara-engine] Failed to save turn snapshots for', chatId, err.message);
        return false;
    }
}

/** 生成某一轮之前调用：把当前状态存成该消息序号的快照；序号 >= key 的旧快照一并作废 */
function saveTurnSnap(chatId, key, state) {
    const k = Number(key);
    if (!state || !Number.isFinite(k) || k < 0) return false;
    const data = loadTurnSnaps(chatId);
    const snap = JSON.parse(JSON.stringify(Object.assign({}, state, { checkpoints: [], log: [] })));
    for (const kk of Object.keys(data.snaps)) {
        if (Number(kk) >= Math.floor(k)) delete data.snaps[kk];
    }
    data.snaps[String(Math.floor(k))] = snap;
    const keys = Object.keys(data.snaps).map(Number).sort((a, b) => a - b);
    while (keys.length > MAX_TURN_SNAPS) {
        const drop = keys.shift();
        delete data.snaps[String(drop)];
    }
    return saveTurnSnaps(chatId, data);
}

/** 删除 / 重新生成某一轮：把 state 回退到该消息序号对应的快照；没有该序号快照则不改状态 */
function rollbackTurnSnap(state, key) {
    const k = Number(key);
    if (!state || !Number.isFinite(k) || k < 0) return { ok: false, reason: '序号无效' };
    const data = loadTurnSnaps(state.chatId);
    const snap = data.snaps[String(Math.floor(k))];
    if (!snap) return { ok: false, reason: '没有这一轮的快照' };
    const keptCheckpoints = state.checkpoints;
    const keptLog = state.log;
    const restored = Object.assign(defaultState(state.chatId), JSON.parse(JSON.stringify(snap)));
    restored.chatId = state.chatId;
    restored.checkpoints = keptCheckpoints;
    restored.log = keptLog;
    addLog(restored, 'rollback', `删除 / 重生成记录 → 状态回退到第 ${Math.floor(k)} 条消息之前`);
    Object.keys(restored).forEach(kk => { state[kk] = restored[kk]; });
    // 被删掉的这一轮及之后的所有快照都作废
    for (const kk of Object.keys(data.snaps)) {
        if (Number(kk) >= Math.floor(k)) delete data.snaps[kk];
    }
    saveTurnSnaps(state.chatId, data);
    return { ok: true, key: Math.floor(k) };
}

module.exports = {
    DATA_DIR,
    safeChatId,
    stateExists,
    loadState,
    saveState,
    defaultState,
    addLog,
    createCheckpoint,
    restoreCheckpoint,
    pruneTurnSnapsFrom,
    advanceTime,
    formatTime,
    findPartyMember,
    findNpc,
    ensureChar,
    deleteState,
    saveTurnSnap,
    rollbackTurnSnap,
    loadTurnSnaps,
};
