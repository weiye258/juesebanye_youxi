'use strict';

// 三模式开局状态机与扮演回合调度路由：
// - /session/launch-setup：干净重置 state 并写入 mode 与 phase（game → setup；roleplay / conversation → active）
// - /session/apply-blueprint：预览蓝图 JSON 确认后一次性落盘并切到 ready
// - /session/mark-ready：跳过蓝图，直接 ready
// - /session/claim-start：原子认领开始游戏（只成功一次），切到 active 并设置是否生成开场
// - /turn/policy：提取玩家明确说出的在场/睡着事实并计算本拍应回应角色（不生成文本）
const { getState, logEvent, guard } = require('./kit');
const { publicSummary } = require('./summary');
const stateUtil = require('../engine/state');
const world = require('../engine/world');
const turnPolicy = require('../engine/turn-policy');
const { modeLabel } = require('../engine/report');

function registerLaunchRoutes(router) {
    router.post('/session/launch-setup', guard((req, res) => {
        const cur = getState(req, res);
        if (!cur) return;
        const b = req.body || {};
        const mode = ['conversation', 'roleplay', 'game'].includes(String(b.mode || '')) ? String(b.mode) : 'roleplay';
        const fresh = stateUtil.defaultState(cur.chatId);
        fresh.roster = Object.assign({}, cur.roster || fresh.roster);
        // 显式传入本次选择的角色名单时，绝不沿用旧聊天 roster（防止旧聊天的王建国混进新档候选）
        if (Array.isArray(b.members) && b.members.length) {
            fresh.roster = {
                isGroup: b.isGroup !== undefined ? !!b.isGroup : fresh.roster.isGroup,
                groupName: String(b.groupName || fresh.roster.groupName || '').slice(0, 120),
                groupId: String(b.groupId || fresh.roster.groupId || '').slice(0, 80),
                members: b.members.slice(0, 40).map(m => ({
                    name: String((m && (m.name || m)) || '').trim().slice(0, 80),
                    avatar: String((m && m.avatar) || '').slice(0, 200),
                })).filter(m => m.name),
                updatedAt: new Date().toISOString(),
            };
        }
        if (b.keepWorld === true) {
            fresh.world = cur.world || fresh.world;
            fresh.hud = cur.hud || fresh.hud;
            fresh.journal = cur.journal || fresh.journal;
            fresh.clocks = cur.clocks || fresh.clocks;
            fresh.gmPrompt = cur.gmPrompt || '';
            fresh.gmInstructions = cur.gmInstructions || '';
            fresh.setupConfig = cur.setupConfig || null;
        }
        fresh.mode = mode;
        fresh.phase = mode === 'game' ? 'setup' : 'active';
        fresh.startClaimed = false;
        fresh.playerName = String(b.playerName || '').trim() || String(cur.playerName || '').trim() || '玩家';
        fresh.playerIsParty = mode === 'game' ? (b.playerIsParty === true) : false;
        if (mode === 'game') {
            fresh.gmMode = b.gmMode === 'character' ? 'character' : 'standalone';
            fresh.gmCharacterName = String(b.gmCharacterName || '').slice(0, 80);
            fresh.gmPrompt = String(b.gmPrompt || '').slice(0, 12000);
            fresh.gmInstructions = String(b.gmInstructions || '').slice(0, 12000);
            if (!b.keepWorld) {
                fresh.world.name = String(b.worldName || b.name || '').slice(0, 120);
                fresh.world.overview = String(b.overview || '').slice(0, 12000);
            }
            fresh.world.genre = String(b.genre ?? '').slice(0, 60);
            fresh.world.tone = String(b.tone ?? '').slice(0, 60);
            if (b.setting != null) fresh.world.setting = String(b.setting || '').slice(0, 3000);
            if (b.heat) fresh.world.heat = String(b.heat);
            if (b.rating) fresh.world.rating = String(b.rating);
            if (b.difficulty) fresh.world.difficulty = String(b.difficulty);
            fresh.setupConfig = Object.assign({}, (fresh.setupConfig && typeof fresh.setupConfig === 'object') ? fresh.setupConfig : {}, {
                genre: fresh.world.genre, tone: fresh.world.tone, heat: fresh.world.heat, difficulty: fresh.world.difficulty,
                playerGoals: String(b.playerGoals || (b.goals && b.goals.join ? b.goals.join('；') : b.goals) || '').slice(0, 2000),
                presetIds: Array.isArray(b.presetIds) ? b.presetIds.map(String).slice(0, 30) : [],
                enableCustomWidgets: b.enableCustomWidgets !== false,
            });
        } else if (mode === 'roleplay') {
            fresh.roleplaySpeakerLock = b.roleplaySpeakerLock !== false;
            fresh.world.genre = String(b.genre || '');
            fresh.world.tone = String(b.tone || '');
            fresh.world.setting = String(b.setting || '').slice(0, 3000);
            if (b.heat) fresh.world.heat = String(b.heat);
            fresh.world.overview = String(b.overview || '').slice(0, 8000);
            fresh.hud.widgets = [];
        } else {
            fresh.conversationPrompt = String(b.conversationPrompt || '').slice(0, 20000);
            fresh.conversationPromptEnabled = b.conversationPromptEnabled !== false;
            fresh.hud.widgets = [];
        }
        for (const m of ((fresh.roster && fresh.roster.members) || [])) {
            if (m && m.name) {
                const e = stateUtil.ensureChar(fresh, m.name);
                if (e) e.present = true;
            }
        }
        stateUtil.addLog(fresh, 'mode', `开局配置：${modeLabel(mode)}模式（phase=${fresh.phase}）`);
        stateUtil.saveState(fresh);
        logEvent(`开局配置落盘 → 聊天「${fresh.chatId}」${modeLabel(mode)}模式，阶段 ${fresh.phase}（干净新档）`);
        res.json({ ok: true, mode, phase: fresh.phase, state: publicSummary(fresh) });
    }));

    router.post('/session/apply-blueprint', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const raw = req.body && (req.body.blueprint ?? req.body.world ?? req.body.jsonText);
        const obj = world.extractJson(raw);
        if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
            res.status(400).json({ ok: false, error: '世界蓝图 JSON 无法解析，未改动当前状态' });
            return;
        }
        state.mode = 'game';
        world.initWorld(state, obj, { reset: true, chatIndex: req.body && req.body.chatIndex });
        state.phase = 'ready';
        state.startClaimed = false;
        state.active.turnNumber = 0;
        state.active.openingPending = false;
        stateUtil.saveState(state);
        logEvent(`世界蓝图已确认落盘 → 「${state.world.name || '未命名世界'}」phase → ready（待点开始游戏）`);
        res.json({ ok: true, phase: state.phase, state: publicSummary(state) });
    }));

    router.post('/session/mark-ready', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        state.mode = 'game';
        state.phase = 'ready';
        state.startClaimed = false;
        state.active.openingPending = false;
        stateUtil.saveState(state);
        res.json({ ok: true, phase: state.phase, state: publicSummary(state) });
    }));

    router.post('/session/claim-start', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        if (state.mode !== 'game') { res.status(400).json({ ok: false, error: '只有主持（Game）模式有开始游戏状态机' }); return; }
        const skipOpening = !!(req.body && req.body.skipOpening);
        if (state.phase === 'active' || state.startClaimed || (state.active && state.active.turnNumber > 0 && state.phase !== 'setup')) {
            state.phase = 'active';
            state.startClaimed = true;
            stateUtil.saveState(state);
            res.json({ ok: true, status: 'active', alreadyStarted: true, skipOpening, state: publicSummary(state) });
            return;
        }
        if (state.phase === 'setup' && !(req.body && req.body.allowFromSetup)) {
            res.status(409).json({ ok: false, error: '世界还未就绪（phase=setup），请先确认世界蓝图或点「直接用当前设定开局」' });
            return;
        }
        state.phase = 'active';
        state.startClaimed = true;
        state.active.openingPending = !skipOpening;
        stateUtil.addLog(state, 'mode', skipOpening ? '游戏已开始（跳过自动开场，由玩家先开口）' : '游戏已开始，正在生成开场回合');
        stateUtil.saveState(state);
        logEvent(`claim-start 认领成功 → phase=active（skipOpening=${skipOpening}）`);
        res.json({ ok: true, status: 'active', alreadyStarted: false, skipOpening, state: publicSummary(state) });
    }));

    router.post('/session/rp-lock', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        state.roleplaySpeakerLock = !!(req.body && req.body.enabled !== false);
        stateUtil.saveState(state);
        res.json({ ok: true, roleplaySpeakerLock: state.roleplaySpeakerLock, state: publicSummary(state) });
    }));

    router.post('/turn/policy', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const b = req.body || {};
        const history = Array.isArray(b.history) ? b.history : [];
        const lastUserText = String(b.lastUserText || '');
        let applied = [];
        if (lastUserText && b.recordFacts !== false) {
            const allNames = turnPolicy.collectCandidateNames(state, history);
            const facts = turnPolicy.extractPresenceFacts(lastUserText, allNames, state.playerName);
            applied = turnPolicy.applyPresenceFactsToState(state, facts);
            if (applied.length) {
                stateUtil.addLog(state, 'presence', `玩家明确事实：${applied.join('、')} 在场/睡眠状态已更新`);
                logEvent(`玩家事实优先：${applied.join('、')} 状态已更新（覆盖模型上一拍预告）`);
            }
        }
        const decision = turnPolicy.resolveNextSpeaker(state, {
            history,
            preferredName: b.preferredName || '',
            lastUserText,
        });
        if (applied.length) stateUtil.saveState(state);
        res.json({ ok: true, decision, appliedFacts: applied, state: publicSummary(state) });
    }));
}

module.exports = { registerLaunchRoutes };
