'use strict';

// 返回给前端的聊天状态摘要（完整 state 的精简版；各路由响应的 state 字段统一用它）
function publicSummary(state) {
    return {
        chatId: state.chatId,
        mode: state.mode,
        // 旧存档（没有 phase 字段）一律按已进入会话处理：不能按 turn=0 猜成 ready，
        // 否则刷新后打开该聊天会弹出标题为「未命名世界」的 Ready 开局画面（空世界名）。
        phase: state.phase || 'active',
        startClaimed: !!state.startClaimed,
        presenceFacts: state.presenceFacts || {},
        conversationPrompt: state.conversationPrompt || '',
        conversationPromptEnabled: state.conversationPromptEnabled !== false,
        roleplaySpeakerLock: state.roleplaySpeakerLock !== false,
        gmCharacterName: state.gmCharacterName || '',
        setupConfig: state.setupConfig || null,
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

module.exports = { publicSummary };
