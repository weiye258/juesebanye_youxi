'use strict';

// 新聊天继承同群组最近一份设置的逻辑（/roster/sync 使用）
const fs = require('node:fs');
const path = require('node:path');
const stateUtil = require('./state');
const rulesets = require('./rulesets');
const { modeLabel } = require('./report');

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

module.exports = { findTemplateState, applyTemplateState };
