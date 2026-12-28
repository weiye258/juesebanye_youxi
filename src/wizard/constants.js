// 向导用的常量表与纯工具（原 src/wizard.js 顶部，P3 拆分）
import { esc } from '../core/dom.js';

export const MODES = [
    { id: 'roleplay', label: '扮演模式', sub: '色色对戏（主推）', desc: '和角色对戏推进剧情。选多个角色卡自动建群聊同台；带角色追踪（好感 / 欲望 / 衣着 / 内心）、HUD 数值、舞台表情。' },
    { id: 'game', label: '主持模式', sub: '色色主持人', desc: '主持人替你推进剧情：自动生成地图、风险值、倒计时、任务清单，实时显示在界面上。点一下「下一步」就继续走剧情：主持人在有风险时会主动掷骰，每回合结尾给下一步选项。默认轻量主持——不查属性面板，专注叙事和色色追踪。' },
    { id: 'conversation', label: '对话模式', sub: '轻量聊天', desc: '轻量聊天，不注入 Marinara 的分层提示，也没有追踪面板和 HUD。' },
];

export const GENRES = ['奇幻', '科幻', '现代都市', '末日废土', '东方玄幻', '悬疑推理', '校园', '历史', '克苏鲁'];
export const TONES = ['英雄冒险', '黑暗', '温馨', '喜剧', '悬疑', '宏大史诗', '浪漫'];
export const DIFFICULTIES = ['简单', '普通', '困难', '致命'];
export const LANGUAGES = ['中文', '英文'];
export const HEATS = [
    { id: 'plain', label: '清汤（不涉及）' },
    { id: 'warm', label: '暧昧（擦边/张力）' },
    { id: 'adult', label: '成人向（情色）' },
    { id: 'intense', label: '浓烈（高浓度）' },
];

export function opts(list, current) {
    return list.map(v => `<option value="${esc(v)}" ${v === current ? 'selected' : ''}>${esc(v)}</option>`).join('');
}

export function heatOpts(current) {
    return HEATS.map(h => `<option value="${esc(h.id)}" ${h.id === current ? 'selected' : ''}>${esc(h.label)}</option>`).join('');
}

export const HEAT_LABEL = { plain: '清汤', warm: '暧昧', adult: '成人向', intense: '浓烈' };

// Marinara 原版 setup JSON 的字段读取（hudWidgets/campaignPlan 在 blueprint 下；兼容扁平写法）。
export function genParts(data) {
    const d = (data && typeof data === 'object') ? data : {};
    const bp = (d.blueprint && typeof d.blueprint === 'object' && !Array.isArray(d.blueprint)) ? d.blueprint : {};
    const plan = (bp.campaignPlan && typeof bp.campaignPlan === 'object') ? bp.campaignPlan
        : ((d.campaignPlan && typeof d.campaignPlan === 'object') ? d.campaignPlan : {});
    const regions = (d.startingMap && Array.isArray(d.startingMap.regions)) ? d.startingMap.regions : [];
    const widgetList = Array.isArray(d.hudWidgets) ? d.hudWidgets : (Array.isArray(bp.hudWidgets) ? bp.hudWidgets : []);
    const quests = Array.isArray(d.quests) ? d.quests : (Array.isArray(plan.questSeeds) ? plan.questSeeds : []);
    const clocks = Array.isArray(d.pressureClocks) ? d.pressureClocks : (Array.isArray(plan.pressureClocks) ? plan.pressureClocks : []);
    const npcs = Array.isArray(d.startingNpcs) ? d.startingNpcs : [];
    const factions = Array.isArray(d.factions) ? d.factions : (Array.isArray(plan.factions) ? plan.factions : []);
    const questTitle = q => (typeof q === 'string' ? q : ((q && (q.title || q.text)) || ''));
    const widgetLabel = w => (w ? `${w.icon || ''}${w.label || w.id || ''}` : '');
    return { regions, widgets: widgetList, quests, clocks, npcs, factions, bp, plan, questTitle, widgetLabel };
}

// 用户自定义 HUD 控件（Marinara 的 customHudWidgets）：按已选角色生成一份可直接改的模板。
export function buildCustomHudTemplate(picked, playerName) {
    const player = playerName || '你';
    const stats = [{ name: player, value: 50 }, ...picked.map(c => ({ name: c.name, value: 50 }))];
    return [
        { id: 'bond', type: 'stat_block', label: '默契值', icon: '💗', position: 'hud_left', accent: '#e05a8a', prompt: '角色间默契 / 好感的统一数值块：每次亲密互动、配合或冲突后，按剧情给相关角色 ±1~10；玩家做出试探或越界举动时重点更新，用 [widget: bond, stat: "名字", value: 新值] 写回。', config: { stats, valueHints: { stage: '陌生 | 暧昧 | 亲近' } } },
        { id: 'timer', type: 'timer', label: '下次转头倒计时', icon: '⏳', position: 'hud_left', accent: '#f59e0b', prompt: '被打断 / 被撞见的倒计时：剧情进入易暴露场景或有人靠近时，用 [widget: timer, running: true, seconds: N] 开始或重置；归零代表对方到来或撞破，立刻演后果并重置或停下；暂时安全时用 running: false 暂停。', config: { seconds: 0, running: false } },
        { id: 'risk', type: 'gauge', label: '暴露风险值', icon: '⚠️', position: 'hud_right', accent: '#ef4444', prompt: '暴露 / 失控风险仪表：每次冒险举动、发出声响、逗留或脱身成功按尺度 ±5~20；低于 20 只是紧张，接近或超过 80 时本回合必须写出迫近的危机。', config: { startingValue: 10, value: 10, max: 100, dangerBelow: 20 } },
        { id: 'clues', type: 'list', label: '线索', icon: '📜', position: 'hud_right', accent: '#a78bfa', prompt: '当前剧情线索清单：发现新线索或把线索关联起来时 add 简短条目，线索被证伪或查清后 remove；最多保留 5 条，优先换掉已经用完的旧线索。', config: { items: [] } },
    ];
}

export function parseCustomHud(text) {
    const raw = String(text || '').trim();
    if (!raw) return { ok: false, error: '自定义 HUD 内容为空' };
    try {
        const arr = JSON.parse(raw);
        if (!Array.isArray(arr) || !arr.length) return { ok: false, error: '自定义 HUD 必须是非空 JSON 数组' };
        for (const w of arr) {
            if (!w || typeof w !== 'object' || !w.id || !w.type) return { ok: false, error: '每个控件都需要 id 和 type' };
        }
        return { ok: true, widgets: arr.slice(0, 12) };
    } catch (err) {
        return { ok: false, error: '自定义 HUD JSON 解析失败：' + err.message };
    }
}
