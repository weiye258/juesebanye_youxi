'use strict';

// 控制台日志用的中文设置摘要：把当前聊天真正生效的 Marinara 设置压成一行。
// 值可能来自向导（中文）或旧存档（英文枚举），两种都转成中文显示。

const TONE = { heroic: '英雄冒险', dark: '黑暗', cozy: '温馨', comedy: '喜剧', mystery: '悬疑', epic: '宏大史诗', romantic: '浪漫' };
const DIFFICULTY = { easy: '简单', normal: '普通', hard: '困难', lethal: '致命' };
const RATING = { sfw: '全年龄', plain: '纯净', warm: '暧昧', suggestive: '暧昧', nsfw: '成人向', adult: '成人向', intense: '浓烈' };
const LANGUAGE = { zh: '中文', en: '英文', english: '英文' };
const RULESET_NAME = {
    "marinara's own rules": 'Marinara 自定规则',
    'marinara d20 core': 'Marinara d20 核心规则',
};

function label(map, value, fallback) {
    const raw = String(value == null ? '' : value).trim();
    if (!raw) return fallback;
    return map[raw] || map[raw.toLowerCase()] || raw;
}

function modeLabel(mode) {
    return mode === 'game' ? '主持' : mode === 'roleplay' ? '扮演' : '对话（关闭）';
}

function gmModeLabel(gmMode) {
    return gmMode === 'character' ? '角色兼任主持人' : '独立主持人';
}

function rulesetLabel(name) {
    return label(RULESET_NAME, name, '');
}

function settingsLine(state) {
    const s = state || {};
    const w = s.world || {};
    const parts = [];
    parts.push(`模式 ${modeLabel(s.mode)}`);
    parts.push(`世界「${w.name || '未命名'}」`);
    parts.push(`题材 ${w.genre || '未填'}`);
    parts.push(`基调 ${label(TONE, w.tone, '未填')}`);
    parts.push(`难度 ${label(DIFFICULTY, w.difficulty, '普通')}`);
    parts.push(`尺度 ${label(RATING, w.heat || w.rating, '成人向')}`);
    parts.push(`语言 ${label(LANGUAGE, w.language, '中文')}`);
    parts.push(`玩家 ${s.playerName || '未填'}`);
    const party = (s.party || []).map(p => p && p.name).filter(Boolean);
    parts.push(`队伍 ${party.length ? party.join('、') : '无'}`);
    const rs = s.ruleset && s.ruleset.name;
    if (rs) parts.push(`规则集 ${rulesetLabel(rs)}`);
    parts.push(`世界概述 ${String(w.overview || '').length} 字`);
    if (s.mode === 'game') {
        parts.push(`主持方式 ${gmModeLabel(s.gmMode)}`);
        parts.push(`主持人提示 ${String(s.gmPrompt || '').length} 字`);
    }
    return parts.join('｜');
}

module.exports = { modeLabel, gmModeLabel, rulesetLabel, settingsLine };
