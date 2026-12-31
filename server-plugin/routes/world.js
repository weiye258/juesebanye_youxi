'use strict';

// 世界设定：初始化 / 生成提示词 / 手动修改
const { getState, logEvent, guard } = require('./kit');
const { publicSummary } = require('./summary');
const { settingsLine } = require('../engine/report');
const world = require('../engine/world');
const worldgen = require('../engine/worldgen');

function registerWorldRoutes(router) {
    router.post('/world/init', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const input = (req.body && (req.body.world ?? req.body.jsonText)) || {};
        world.initWorld(state, input, { chatIndex: req.body && req.body.chatIndex, reset: !!(req.body && req.body.reset) });
        const w = state.world;
        logEvent(`界面设置已保存 → ${settingsLine(state)}`);
        res.json({ ok: true, state: publicSummary(state) });
    }));

    router.post('/worldgen/prompt', guard((req, res) => {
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
    }));

    router.post('/world/edit', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const { section, patch } = req.body || {};
        const result = world.editData(state, String(section || ''), patch);
        if (!result.ok) { res.status(400).json(result); return; }
        logEvent(`手动修改世界设置 → ${section || '未知区块'}：${Object.keys(patch || {}).join('、') || '（空）'}`);
        res.json({ ok: true, state: publicSummary(state) });
    }));
}

module.exports = { registerWorldRoutes };
