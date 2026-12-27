'use strict';

// 世界生成提示词：原样搬自 Marinara Engine 的世界生成（setup）流程
// 源文件：packages/server/src/services/game/gm-prompts.ts 的 buildSetupPrompt()
//        与 packages/server/src/routes/game.routes.ts 的 setup 请求拼装。
// 输出是一份完整的 Marinara setup JSON：worldOverview / storyArc / plotTwists / startingMap /
// startingNpcs / partyArcs / characterCards / artStylePrompt / blueprint{hudWidgets, campaignPlan, ...}。
// 所有大段文字都在 prompt-presets.js 里（默认中文、设置页可编辑）。

const presets = require('./prompt-presets');

const PARTY_TEMPERAMENT_ENUM = 'reckless|cautious|opportunistic|protective|supportive|disciplined|cowardly|patient|methodical|coordinated|arrogant|cruel|honourable';

function normalizeLanguage(language) {
    const raw = String(language || '').trim();
    if (!raw) return '中文';
    if (/^zh|中文|chinese|简体|繁體/i.test(raw)) return '中文';
    if (/^en|英文|english/i.test(raw)) return '英文';
    return raw;
}

function ratingBlock(rating) {
    return presets.get(rating === 'nsfw' ? 'worldgenRatingNsfw' : 'worldgenRatingSfw');
}

/**
 * 原版 buildSetupPrompt 的移植。
 * ctx: { rating, language, playerName, personaCard, partyNames, partyCards, gmCharacterCard,
 *        enableCustomWidgets, customHudWidgets, lorebookContext, rulesetWorldGuidance, worldKit,
 *        gameSystemPrompt, gameSpecialInstructions, characterCards? }
 */
function buildSetupPrompt(ctx = {}) {
    const rating = ctx.rating === 'nsfw' ? 'nsfw' : 'sfw';
    const language = normalizeLanguage(ctx.language);
    const playerName = String(ctx.playerName || '').trim() || null;
    const partyNames = (Array.isArray(ctx.partyNames) ? ctx.partyNames : []).map(n => String(n || '').trim()).filter(Boolean);
    const characterCardTargets = [...(playerName ? [playerName] : []), ...partyNames];

    const contextSections = [];
    if (ctx.gmCharacterCard) {
        contextSections.push('<gm_character>', '你会采用下面这个角色的性格与视角来当游戏主持人（GM）：', String(ctx.gmCharacterCard), '</gm_character>');
    }
    if (ctx.personaCard) {
        contextSections.push('<user_player>', '玩家扮演的角色：', String(ctx.personaCard), '</user_player>');
    }
    if (Array.isArray(ctx.partyCards) && ctx.partyCards.length) {
        contextSections.push('<party_info>', '与玩家同行的队伍成员：', ...ctx.partyCards.map(String), '</party_info>');
    }
    contextSections.push(
        '<character_card_scope>',
        characterCardTargets.length > 0
            ? `允许写进 characterCards 的名字只有：${characterCardTargets.join('、')}`
            : '没有提供允许的名字。除非世界设定偏好里明确写出了玩家角色，否则 characterCards 用空数组。',
        partyNames.length > 0
            ? `允许写进 partyArcs 的名字只有：${partyNames.join('、')}`
            : '没有队伍成员。partyArcs 用空数组。',
        '硬性规则：characterCards 只能写玩家的人设和用户选定的初始队伍成员。绝对不要给 GM 角色、恋爱对象、反派、设定集人物、派系、未来的新队友，或只是被提到过的 NPC 建 characterCards——非队伍人物一律放进 startingNpcs。',
        '</character_card_scope>',
    );
    if (ctx.lorebookContext && String(ctx.lorebookContext).trim()) {
        contextSections.push('<lorebook_context>', '选中的常驻设定集内容，在这个世界里必须当作真实事实：', String(ctx.lorebookContext).trim(), '</lorebook_context>');
    }
    if (ctx.rulesetWorldGuidance && String(ctx.rulesetWorldGuidance).trim()) {
        contextSections.push('<ruleset_world>', '这个游戏使用作者自写的规则系统。请让世界的设计贴合这些规则：', String(ctx.rulesetWorldGuidance).trim(), '</ruleset_world>');
    }
    if (Array.isArray(ctx.customHudWidgets) && ctx.customHudWidgets.length) {
        contextSections.push('<user_hud_widgets>', '用户已经选好了这些 HUD 控件。把它们当作本游戏可见的 HUD，不要再发明别的控件来替代：', JSON.stringify(ctx.customHudWidgets, null, 2), '</user_hud_widgets>');
    }
    if (ctx.gameSystemPrompt && String(ctx.gameSystemPrompt).trim()) {
        contextSections.push('<gm_prompt_preferences>', '用户自定义了世界建好之后要用的 GM 提示词。请让世界能支撑这种玩法，但不要让它覆盖本流程要求的 JSON 结构与输出规则：', String(ctx.gameSystemPrompt).trim(), '</gm_prompt_preferences>');
    }
    if (ctx.gameSpecialInstructions && String(ctx.gameSpecialInstructions).trim()) {
        contextSections.push('<gm_extra_instructions>', '用户给之后的游戏加了这些额外主持要求。设计世界时请照办，除非它们和本流程的 JSON 结构或输出规则冲突：', String(ctx.gameSpecialInstructions).trim(), '</gm_extra_instructions>');
    }

    const enableCustomWidgets = ctx.enableCustomWidgets !== false;

    const languageRule = language.toLowerCase() !== '英文'
        ? presets.tpl('worldgenLanguageRule', { language })
        : '';
    const temperamentRule = presets.tpl('worldgenTemperamentRule', { enum: PARTY_TEMPERAMENT_ENUM });

    return presets.tpl('worldgenSetupTemplate', {
        language,
        language_rule: languageRule,
        hud_widget_types: enableCustomWidgets ? presets.get('worldgenWidgetTypes') : '',
        hud_widgets_schema: enableCustomWidgets ? presets.get('worldgenWidgetSchema') : '',
        rating_block: ratingBlock(rating),
        context_sections: contextSections.length > 0 ? contextSections.join('\n') : '',
        temperament_rule: temperamentRule,
        temperament_enum: PARTY_TEMPERAMENT_ENUM,
    }).replace(/\n{3,}/g, '\n\n');
}

/** 原版 setup 请求的 user 消息（game.routes.ts） */
function buildSetupUserMessage(opts = {}) {
    const preferences = opts.preferences && String(opts.preferences).trim();
    return presets.tpl('worldgenUserMessage', {
        genre: opts.genre || '',
        setting: opts.setting || '',
        tone: opts.tone || '',
        difficulty: opts.difficulty || '',
        playerGoals: opts.playerGoals || '',
        preferences_line: preferences ? `额外偏好：${preferences}` : '',
    }).replace(/\n{3,}/g, '\n\n');
}

function buildFullSetupPrompt(ctx = {}, userOpts = {}) {
    return `${buildSetupPrompt(ctx)}\n\n────────\n\n${buildSetupUserMessage(userOpts)}`;
}

module.exports = { buildSetupPrompt, buildSetupUserMessage, buildFullSetupPrompt, ratingBlock };