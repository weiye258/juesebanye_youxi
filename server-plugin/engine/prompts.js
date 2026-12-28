'use strict';

const rulesets = require('./rulesets');
const stateUtil = require('./state');
const hud = require('./hud');
const perception = require('./perception');
const ruleEngine = require('./ruleEngine');
const presets = require('./prompt-presets');

// 所有大段提示词都从 prompt-presets.js 读取（默认中文；设置页可改、可落盘、立即生效）。
const P = (key) => presets.get(key);

const SPEAKER_LINE_RULES = P('speakerLines');

function speakerLinesBlock(state) {
    if (state && state.speakerLines === false) return '';
    const custom = state && state.speakerLineRules ? String(state.speakerLineRules).trim() : '';
    return custom || P('speakerLines');
}

function normalizeHeat(state) {
    const heat = String((state.world && state.world.heat) || '').toLowerCase();
    if (['plain', 'warm', 'adult', 'intense'].includes(heat)) return heat;
    const rating = String((state.world && state.world.rating) || '').toLowerCase();
    return rating === 'sfw' ? 'warm' : 'adult';
}

function ratingBlock(state) {
    const heat = normalizeHeat(state);
    const nsfw = heat === 'adult' || heat === 'intense';
    const parts = [nsfw ? P('ratingNsfw') : P('ratingSfw')];
    if (heat === 'warm') parts.push(P('heatWarm'));
    if (heat === 'intense') parts.push(P('heatIntense'));
    return parts.join('\n');
}

function trackerTagLines(state = {}) {
    // HUD 控件更新标签单独成项（设置页「HUD 控件」分组可改），这里拼回每回合的追踪标签里。
    const lines = [P('trackerTagLinesBase'), P('widgetTagLines')];
    lines.push(state && state.autoChoices === false ? P('choicesOptionalLine') : P('choicesTagLine'));
    lines.push(P('sessionEndLine'));
    return lines.join('\n');
}

function trackerTagsManual(state = {}) {
    return `追踪与场景指令 —— 在变化发生的地方就地写出这些标签。引擎会执行它们并把它们从可见回复里剥掉；正文里绝对不要提到标签语法：
${trackerTagLines(state)}`;
}

function gmLightTagManual(state = {}) {
    const lightDice = state.lightDice !== false;
    const diceBlock = lightDice ? `\n${P('proactiveDiceRule')}\n${P('lightDiceLines')}` : '';
    return `${P('lightCommandsHeader')}${diceBlock}
本聊天只适用这些标签：
${trackerTagLines(state)}`;
}

function gmFullTagManual(state = {}) {
    return presets.tpl('fullCommands', { tracker_tags: trackerTagLines(state) });
}

function sheetBlock(state, ruleset) {
    const lines = [];
    for (const member of state.party) {
        rulesets.ensureSheet(state, member.name, ruleset);
        const s = member.sheet;
        const attr = ruleset.attributes.map(a => `${a.id} ${s.attributes[a.id]}`).join(' ');
        const pools = ruleset.pools.map(p => {
            const e = s.pools[p.id];
            return `${p.label} ${e.value}/${e.max}${e.temp ? ` (+${e.temp})` : ''}`;
        }).join(' | ');
        const cond = s.conditions.length ? ` 状态：${s.conditions.join('、')}` : '';
        lines.push(`- ${member.name}: ${attr} | ${pools}${cond}`);
    }
    return lines.join('\n');
}

function bagLines(state) {
    const lines = [];
    for (const [who, items] of Object.entries(state.inventory || {})) {
        if (!Array.isArray(items) || !items.length) continue;
        const text = items.map(i => `${i.name}${i.count > 1 ? ` x${i.count}` : ''}${i.fake ? ' [赝品]' : ''}`).join('、');
        lines.push(`- ${who}: ${text}`);
    }
    return lines.join('\n');
}

// 在场角色 / 关系追踪块（Character Tracker + Relationship Tracker）
function charsBlock(state, opts = {}) {
    const chars = Array.isArray(state.hud.chars) ? state.hud.chars : [];
    const present = chars.filter(c => c.present !== false);
    if (!present.length) return '';
    const viewer = opts && opts.viewer ? String(opts.viewer) : '';
    const detailNames = Array.isArray(opts && opts.sceneDetailNames) ? opts.sceneDetailNames.map(String) : null;
    return present.map(c => {
        // 单角色视角：只给当前生成角色自己的完整信息；同场旁白视角：只给当前房间在场 NPC 的详细信息。
        // 不在场 / 其他角色的内心、备注、好感等私密数据不能进提示词，只保留名字。
        if (viewer && c.name !== viewer) return `- ${c.name}`;
        if (!viewer && detailNames && !detailNames.includes(String(c.name))) return `- ${c.name}`;
        const bits = [];
        if (c.stage) bits.push(`关系：${c.stage}`);
        bits.push(`好感 ${Number(c.affection) || 0}/100`);
        bits.push(`欲望 ${Number(c.desire) || 0}/100`);
        if (c.mood) bits.push(`心情：${c.mood}`);
        if (c.outfit) bits.push(`衣着：${c.outfit}`);
        if (c.look) bits.push(`状态：${c.look}`);
        if (c.thinks) bits.push(`内心：${c.thinks}`);
        if (c.note) bits.push(`备注：${c.note}`);
        return `- ${c.name}｜${bits.join('｜')}`;
    }).join('\n');
}

// 任务清单（Quest Tracker）
function questBlock(state) {
    const quests = Array.isArray(state.journal && state.journal.quests) ? state.journal.quests : [];
    if (!quests.length) return '';
    return quests.map(q => {
        if (typeof q === 'string') return `- ${q}`;
        const status = q.done ? '[已完成]' : '[进行中]';
        const objectives = Array.isArray(q.objectives) && q.objectives.length
            ? `（${q.objectives.map(o => `${o.done ? '✓' : '○'} ${o.text || o}`).join('；')}）`
            : '';
        return `- ${status} ${q.title || q.text || '未命名任务'}${q.text && q.text !== q.title ? `：${q.text}` : ''}${objectives}`;
    }).join('\n');
}

function mapBlock(state) {
    const map = state.active && state.active.map;
    if (!map || !Array.isArray(map.nodes) || !map.nodes.length) return '';
    return map.nodes.map(n => {
        const links = (n.connections || []).length ? ` ↔ ${(n.connections || []).join('、')}` : '';
        const cur = map.current && String(map.current).toLowerCase() === String(n.name).toLowerCase() ? ' [当前]' : '';
        return `- ${n.name}${cur}${n.type ? ` (${n.type})` : ''}${links}`;
    }).join('\n');
}

function buildStablePrompt(state, mode) {
    const ruleset = rulesets.getRuleset(state);
    if (mode === 'roleplay') {
        const parts = [P('roleplayRules'), `${P('gmMomentumRules')}\n${trackerTagsManual(state)}`, ratingBlock(state)];
        const roster = state.roster || {};
        if (roster.isGroup && Array.isArray(roster.members) && roster.members.length) {
            parts.push(`群聊登场角色（${roster.groupName || '群聊'}，共 ${roster.members.length} 张角色卡）：${roster.members.map(m => m.name).join('、')}
${P('roleplayGroupNote')}`);
        } else {
            parts.push(P('roleplaySingleNote'));
        }
        if (state.world.overview) parts.push(`世界观：\n${state.world.overview.slice(0, 4000)}`);
        if (state.stage.background) parts.push(`当前背景：${state.stage.background}`);
        return parts.join('\n\n');
    }
    const parts = [`<instructions>\n${P('gmStableRules')}\n${P('gmMomentumRules')}\n</instructions>`, ratingBlock(state)];
    const speakerBlock = speakerLinesBlock(state);
    if (speakerBlock) parts.push(speakerBlock);
    const diceOn = state.diceEnabled === true;
    parts.push(diceOn ? gmFullTagManual(state) : gmLightTagManual(state));
    if (state.gmInstructions) parts.push(`本局特别要求：\n${state.gmInstructions.slice(0, 4000)}`);
    if (state.gmPrompt) parts.push(`自定义主持提示词：\n${state.gmPrompt.slice(0, 6000)}`);
    if (diceOn) {
        parts.push(`规则书：${ruleset.name}（${ruleset.id}@${ruleset.version}）。检定方式：${ruleset.resolution.kind} ${ruleset.resolution.dice.count}d${ruleset.resolution.dice.sides}。`);
        const ladder = Object.entries(ruleset.difficultyLadder || {}).map(([k, v]) => `${k}=${v}`).join('，');
        parts.push(`难度阶梯：${ladder}`);
    }
    return parts.join('\n\n');
}

function buildTurnPrompt(state, mode, opts = {}) {
    const ruleset = rulesets.getRuleset(state);
    const a = state.active;
    const w = state.world;
    const viewer = opts && opts.viewer ? String(opts.viewer) : '';
    const chars = charsBlock(state, opts);
    const widgets = hud.widgetPromptLines(state).join('\n');
    const quests = questBlock(state);
    const map = mapBlock(state);

    if (mode === 'roleplay') {
        const parts = [];
        const roster = state.roster || {};
        if (roster.isGroup && Array.isArray(roster.members) && roster.members.length) {
            parts.push(`登场的群聊角色：${roster.members.map(m => m.name).join('、')}`);
        }
        parts.push(`场景：${a.location || '未设定'} | ${stateUtil.formatTime(state)} | 天气：${a.weather}`);
        // 户型物理感知：每个在场角色只看得到 / 听得到自己的那部分；没有感知到的内容不能知道。
        // 单角色生成（只以 X 的身份回复）时只注入 X 自己的感知，不泄露别人的位置 / 感知。
        const perceptionBlock = perception.buildPerceptionBlock(state, opts && opts.homeMapConfig, { viewer });
        if (perceptionBlock) parts.push(perceptionBlock);
        const ruleEventsBlock = ruleEngine.buildRuleEventsBlock(state);
        if (ruleEventsBlock) parts.push(ruleEventsBlock);
        if (chars) parts.push(`在场角色（追踪）：\n${chars}`);
        if (quests && !viewer && !opts.hideQuests) parts.push(`任务：\n${quests}`);
        if (map) parts.push(`地图（已标出当前位置）：\n${map}`);
        if (widgets) parts.push(`HUD 控件：\n${widgets}`);
        let whispers = (state.journal && state.journal.whispers) || [];
        if (viewer) whispers = whispers.filter(x => x && (x.target === viewer || x.from === viewer));
        else if (opts.hideQuests || opts.sceneDetailNames) whispers = [];
        if (whispers.length) {
            parts.push(`私下低语（每条只有被点名的对象知道，不是全群都知道的）：\n${whispers.slice(-6).map(x => `- → ${x.target}: ${String(x.text || '').slice(0, 200)}`).join('\n')}`);
        }
        if (Object.keys(state.hud.trackers || {}).length) parts.push(`追踪表：${JSON.stringify(state.hud.trackers)}`);
        if (state.stage.sprites && state.stage.sprites.length) {
            const sprites = viewer ? state.stage.sprites.filter(s => s && s.name === viewer) : state.stage.sprites;
            if (sprites.length) parts.push(`舞台立绘：${sprites.map(s => `${s.name}（${s.side || 'left'}${s.expression ? `，${s.expression}` : ''}）`).join('；')}`);
        }
        if (state.director.pushStory) {
            parts.push(state.director.pushStory.style === 'random' ? P('directorPushRandom') : P('directorPushNatural'));
        }
        if (state.director.secretPlot.enabled && state.director.secretPlot.arc && !opts.hideQuests) {
            parts.push(`隐藏的长期主线（不要揭晓）：${state.director.secretPlot.arc.slice(0, 2000)}`);
        }
        return parts.join('\n\n');
    }

    const diceOn = state.diceEnabled === true;
    const lines = [];
    lines.push(`<scene_state>`);
    lines.push(`第 ${a.sessionNumber} 场 · 第 ${a.turnNumber} 回合 · 状态：${a.state} · 时间：${stateUtil.formatTime(state)} · 天气：${a.weather}`);
    lines.push(`地点：${a.location || '未知'}${a.whereYouAre ? ` —— ${a.whereYouAre}` : ''}`);
    lines.push(`世界：${w.name || '未命名'} | 类型：${w.genre} | 设定：${w.setting || '未设定'} | 基调：${w.tone} | 难度：${w.difficulty} | 尺度：${heatLabel(normalizeHeat(state))}（${w.rating}）`);
    lines.push(`玩家：${state.playerName}${state.playerIsParty ? '（统御整支队伍）' : ''} | 主持身份：${state.gmMode}${state.gmCharacterName ? `（${state.gmCharacterName}）` : ''}`);
    const roster = state.roster || {};
    if (roster.isGroup && Array.isArray(roster.members) && roster.members.length) {
        lines.push(`聊天类型：群聊（${roster.groupName || '未命名'}） | 登场角色：${roster.members.map(m => m.name).join('、')}`);
    }
    if (w.overview) lines.push(`世界观总览（既定事实）：\n${w.overview.slice(0, 3000)}`);
    if (w.storyArc) lines.push(`隐藏的故事主线（不要揭晓）：\n${w.storyArc.slice(0, 2000)}`);
    if (w.plotTwists && w.plotTwists.length) lines.push(`隐藏的剧情转折（不要揭晓）：\n${w.plotTwists.join('；').slice(0, 1200)}`);
    if (w.campaignPlan) lines.push(`战役规划：\n${w.campaignPlan.slice(0, 1500)}`);
    if (w.openingSituation) lines.push(`开局情境：${String(w.openingSituation).slice(0, 500)}`);
    if (w.encounterPrinciples && w.encounterPrinciples.length) lines.push(`遭遇原则：${w.encounterPrinciples.join('；').slice(0, 600)}`);
    if (w.factions && w.factions.length) lines.push(`隐藏派系（不要揭晓秘密）：\n${w.factions.map(f => `- ${f.name}${f.description ? `：${f.description}` : ''}`).join('\n').slice(0, 1500)}`);
    if (w.partyArcs && w.partyArcs.length) lines.push(`隐藏的队伍角色线（不要揭晓；让它们随剧情浮现）：\n${w.partyArcs.map(a2 => `- ${a2.name}：${a2.arc}${a2.goal ? `（目标：${a2.goal}）` : ''}`).join('\n').slice(0, 2000)}`);
    if (w.characterCards && w.characterCards.length) lines.push(`队伍 / 玩家角色卡：\n${w.characterCards.map(c => `- ${c.name}${c.class ? ` [${c.class}]` : ''}${c.shortDescription ? `：${c.shortDescription}` : ''}${c.extra && c.extra.voice ? `｜口吻：${c.extra.voice}` : ''}${c.extra && c.extra.personalStake ? `｜牵挂：${c.extra.personalStake}` : ''}`).join('\n').slice(0, 2000)}`);
    if (chars) lines.push(`在场角色（追踪）：\n${chars}`);
    if (quests) lines.push(`任务：\n${quests}`);
    if (map) lines.push(`地图（已标出当前位置）：\n${map}`);
    if (widgets) lines.push(`HUD 控件：\n${widgets}`);
    const ruleEventsBlock = ruleEngine.buildRuleEventsBlock(state);
    if (ruleEventsBlock) lines.push(ruleEventsBlock);
    const expiredTimers = (state.hud && Array.isArray(state.hud.expiredTimers)) ? state.hud.expiredTimers : [];
    if (expiredTimers.length) {
        lines.push(`刚走完的倒计时（时机已到——本回合把后果演出来，然后按剧情让计时器停下或重新计时）：\n${expiredTimers.slice(-6).map(t => `- ${t.label || t.id}`).join('\n')}`);
    }
    if (diceOn) {
        const sheet = sheetBlock(state, ruleset);
        if (sheet) lines.push(`队伍角色卡：\n${sheet}`);
        const bag = bagLines(state);
        if (bag) lines.push(`背包：\n${bag}`);
        if (Object.keys(state.coins || {}).length) lines.push(`钱币：${JSON.stringify(state.coins)}`);
    }
    if (state.clocks.length) lines.push(`进度时钟：${state.clocks.map(c => `${c.name} ${c.now}/${c.size}${c.failure ? `（失败：${c.failure}）` : ''}`).join('；')}`);
    if (w.npcs.length) lines.push(`已知 NPC：${w.npcs.map(n => `${n.name}${n.reputation != null ? `（声望 ${n.reputation}）` : ''}${n.notes ? `：${n.notes}` : ''}`).join('；').slice(0, 2000)}`);
    if (a.combat) lines.push(`战斗中：第 ${a.combat.round || 1} 轮${a.combat.enemies ? ` | 敌人：${a.combat.enemies.join('、')}` : ''}`);
    if (a.perceptionHints) lines.push(`感知：${a.perceptionHints}`);
    if (a.encounterHint) lines.push(`遭遇提示：${a.encounterHint}`);
    const whispers2 = (state.journal && state.journal.whispers) || [];
    if (whispers2.length) lines.push(`私下低语（只有被点名的对象知道）：\n${whispers2.slice(-6).map(x => `- → ${x.target}: ${String(x.text || '').slice(0, 200)}`).join('\n')}`);
    if (state.sessionSummaries.length) {
        const last = state.sessionSummaries[state.sessionSummaries.length - 1];
        lines.push(`上一场摘要：\n${String(last.summary || '').slice(0, 2000)}`);
    }
    lines.push('</scene_state>');
    if (a.openingPending) {
        const openingSituation = w.openingSituation
            ? `从开局情境出发：${String(w.openingSituation).slice(0, 500)}\n`
            : '';
        const choicesLine = state.autoChoices !== false
            ? '- 结尾写 [choices: "…"|"…"|"…"]，给出 2~4 个玩家接下来可以做的具体行动（界面会显示成一键「下一步」按钮）。'
            : '';
        lines.push('<opening_scene>');
        lines.push(presets.tpl('openerScene', { opening_situation: openingSituation, choices_line: choicesLine }).replace(/\n{3,}/g, '\n\n').trim());
        lines.push('</opening_scene>');
    }
    return lines.join('\n');
}

function heatLabel(heat) {
    return { plain: '清淡', warm: '暧昧', adult: '成人向', intense: '浓烈' }[heat] || heat;
}

function buildDirectorInjection(state) {
    const parts = [];
    const push = state.director.pushStory;
    if (push) parts.push(push.style === 'random' ? P('directorPushRandom') : P('directorPushNatural'));
    const plot = state.director.secretPlot;
    if (plot.enabled && plot.arc) parts.push(`[导演 · 秘密主线 · 隐藏] ${plot.arc.slice(0, 1200)}`);
    return parts.join('\n');
}

module.exports = {
    speakerLinesBlock,
    normalizeHeat,
    ratingBlock,
    trackerTagLines,
    trackerTagsManual,
    gmLightTagManual,
    gmFullTagManual,
    charsBlock,
    questBlock,
    mapBlock,
    buildStablePrompt,
    buildTurnPrompt,
    buildDirectorInjection,
};

// 兼容旧导出名（动态读取，保证设置页改完立即生效）
const compat = {
    GM_STABLE_RULES: 'gmStableRules',
    SPEAKER_LINE_RULES: 'speakerLines',
    GM_MOMENTUM_RULES: 'gmMomentumRules',
    GM_TAG_MANUAL: 'fullCommands',
    GM_LIGHT_TAG_MANUAL: 'lightCommandsHeader',
    TRACKER_TAGS_MANUAL: 'trackerTagLinesBase',
    ROLEPLAY_STABLE_RULES: 'roleplayRules',
    RATING_SFW: 'ratingSfw',
    RATING_NSFW: 'ratingNsfw',
};
for (const [name, key] of Object.entries(compat)) {
    Object.defineProperty(module.exports, name, { enumerable: true, get: () => P(key) });
}