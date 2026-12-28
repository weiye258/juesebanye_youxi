// 世界域 · 一键生成完整世界（buildWorldgenPrompt / generateWorldData / generateWorldForChat / worldgenParts / summarizeWorldgen）
import { api } from '../api.js';
import { rt } from '../state/store.js';
import { HEAT_GUIDE } from './world-polish.js';

export const HEAT_EXTRA = {
    plain: '尺度：清汤（SFW）。只写世界氛围与人物关系，不涉及性意味或性暗示。',
    warm: '尺度：暧昧（SFW / 擦边）。大量留白与暗示——目光、距离、气息、擦肩、话里有话；不写直白性描写。',
    adult: '尺度：成人向（NSFW）。世界风气、欲望与亲密关系是故事驱动力之一，可以有明确的情欲张力与性暗示设定。',
    intense: '尺度：浓烈（NSFW）。世界规则、习俗、场所高度情欲化——可写大胆设定（共感、契约印记、特定仪式、同宿文化、贴身侍从制度等），但世界设定本身不写成器官描写。',
};

export function createWorldGen(deps) {
    const { getContext, llm, currentChatId, presetTpl, refresh, refreshPresetCache, showToast } = deps;

function pickedCharacters(avatars = []) {
    const chars = (getContext().characters || []);
    return (avatars || [])
        .map(a => chars.find(ch => ch && ch.avatar === a))
        .filter(Boolean)
        .slice(0, 12);
}

// 酒馆当前人格（玩家角色）简卡：名字 + 描述，尽量取，取不到就给 null。
function currentPersonaCard() {
    try {
        const c = getContext();
        const pn = String(c.name1 || '').trim();
        const pu = c.powerUserSettings || {};
        let desc = '';
        try {
            const pid = pu.personas && pn ? pu.personas[pn] : '';
            const pd = pu.persona_descriptions || {};
            const rec = pid && pd && pd[pid];
            if (rec && rec.description) desc = String(rec.description);
        } catch (_) { /* ignore */ }
        if (!desc) desc = String(c.persona || '');
        if (!pn && !desc) return null;
        return `Name: ${pn || 'Player'}${desc ? `\nDescription: ${desc.replace(/\s+/g, ' ').trim().slice(0, 500)}` : ''}`;
    } catch (_) { return null; }
}

async function buildWorldgenPrompt(input = {}) {
    const picked = pickedCharacters(input.avatars);
    const language = (input.language === '英文' || input.language === 'English') ? 'English' : 'Chinese';
    const heatKey = HEAT_GUIDE[input.heat] ? input.heat : 'adult';
    const rating = (heatKey === 'adult' || heatKey === 'intense') ? 'nsfw' : 'sfw';
    const partyNames = picked.map(c => c.name);
    const partyCards = picked.map(ch => {
        const desc = String(ch.description || '').replace(/\s+/g, ' ').trim().slice(0, 400);
        return `${ch.name}: ${desc || '（无描述）'}`;
    });
    const prefParts = [];
    if (input.worldName) prefParts.push(`世界名字（可沿用）：${input.worldName}`);
    if (input.overview && String(input.overview).trim()) {
        prefParts.push(`玩家已写好的世界草稿 / 固定设定（必须保留并扩写，不能与之矛盾）：\n${String(input.overview).trim()}`);
    } else {
        prefParts.push('玩家没有写世界草稿：请围绕所选角色卡与题材从零设计一个适合色色向成人恋爱/情欲扮演的世界。');
    }
    prefParts.push(`内容尺度：${heatKey}。${HEAT_EXTRA[heatKey]}`);
    prefParts.push('色色导向偏好：这个游戏主要玩成人恋爱与情欲张力——世界风气、地点、NPC、势力、任务与 HUD 控件都围绕欲望、关系推拉、独处/贴近的场所、以及"被发现/失控"的风险来设计。不要写复杂政治、经济、战争策略或数值堆砌的 RPG 系统；所有角色都是成年人，不涉及任何现实人物。');
    const presetWidgets = Array.isArray(input.customHudWidgets) ? input.customHudWidgets.filter(w => w && typeof w === 'object') : [];
    if (!rt.cachedPresets.worldgenWidgetSelectedNote || !rt.cachedPresets.worldgenWidgetDesignNote) {
        try { await refreshPresetCache(); } catch (_) { /* ignore */ }
    }
    const widgetPrefNote = presetWidgets.length
        ? presetTpl('worldgenWidgetSelectedNote', { count: presetWidgets.length })
        : presetTpl('worldgenWidgetDesignNote');
    if (widgetPrefNote) prefParts.push(widgetPrefNote);
    if (input.extra && String(input.extra).trim()) prefParts.push(`玩家补充要求：${String(input.extra).trim()}`);

    const payload = {
        rating,
        language,
        playerName: String(input.playerName || '').trim(),
        personaCard: currentPersonaCard(),
        partyNames,
        partyCards,
        enableCustomWidgets: true,
        genre: input.genre || '',
        setting: input.setting || (input.genre || ''),
        tone: input.tone || '',
        difficulty: input.difficulty || '',
        playerGoals: '色色向的成人恋爱/情欲主持游戏，开局即可玩：有地图、时间、风险值、HUD 数值、任务，节奏偏日常、暧昧推拉与独处，不要复杂战斗。',
        preferences: prefParts.join('\n'),
        gameSpecialInstructions: (input.goals && String(input.goals).trim()) ? String(input.goals).trim() : '',
        customHudWidgets: Array.isArray(input.customHudWidgets) && input.customHudWidgets.length ? input.customHudWidgets : undefined,
    };
    const res = await api.worldgenPrompt(payload);
    if (!res || !res.prompt) throw new Error('服务端没有返回世界生成提示词');
    return res.prompt;
}

function parseWorldgenJson(text) {
    let s = String(text || '').trim();
    s = s.replace(/^\s*```[a-zA-Z]*\s*/, '').replace(/```\s*$/, '').trim();
    const start = s.indexOf('{');
    const end = s.lastIndexOf('}');
    if (start < 0 || end <= start) throw new Error('模型没有返回 JSON');
    let body = s.slice(start, end + 1);
    try {
        return JSON.parse(body);
    } catch (_) {
        // 常见的尾逗号 / 中文引号小修复
        body = body.replace(/[“”]/g, '"').replace(/,\s*([}\]])/g, '$1');
        try { return JSON.parse(body); } catch (err) { throw new Error('世界 JSON 解析失败：' + err.message); }
    }
}

// 粗查模型是不是写到一半就停了（括号/引号没闭合）——原版据此区分“截断”和“格式错”。
function looksTruncatedJson(text) {
    const s = String(text || '').trim().replace(/^\s*```[a-zA-Z]*\s*/, '').replace(/```\s*$/, '').trim();
    let depth = 0, inStr = false, esc = false;
    for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (inStr) {
            if (esc) esc = false;
            else if (ch === '\\') esc = true;
            else if (ch === '"') inStr = false;
            continue;
        }
        if (ch === '"') { inStr = true; continue; }
        if (ch === '{' || ch === '[') depth++;
        else if (ch === '}' || ch === ']') depth--;
    }
    return depth > 0 || inStr;
}

// 合并「用户勾选的预置控件」和「AI 生成的其他控件」：预置控件永远排在前面且原样保留（对象内容一个字段都不改），
// AI 只能补充 id 不冲突的额外控件；legacy 的自定义 HUD JSON 走 replaceHud 整体覆盖。
function mergeHudWidgetLists(presets, extra, max = 12) {
    const out = [];
    const ids = new Set();
    for (const w of (Array.isArray(presets) ? presets : [])) {
        if (!w || typeof w !== 'object') continue;
        const id = String(w.id || '').trim();
        if (!id || ids.has(id)) continue;
        out.push(w);
        ids.add(id);
    }
    for (const w of (Array.isArray(extra) ? extra : [])) {
        if (!w || typeof w !== 'object') continue;
        const id = String(w.id || '').trim();
        if (!id || ids.has(id)) continue;
        out.push(w);
        ids.add(id);
        if (out.length >= max) break;
    }
    return out.slice(0, Math.max(max, (Array.isArray(presets) ? presets.length : 0)));
}

async function generateWorldData(input = {}) {
    const quietPrompt = await buildWorldgenPrompt(input);
    const MAX_ATTEMPTS = 2; // 对齐原版：JSON 解析/校验失败且不是截断时，自动重试一次
    let lastErr = null;
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
        if (attempt > 1) showToast(`世界 JSON 校验没过，自动重试第 ${attempt} 次…`);
        let out = '';
        try {
            out = await llm.quietGenerate({
                quietPrompt,
                quietName: 'Marinara 世界蓝图生成',
                responseLength: 16384, // 对齐原版 GAME_SETUP_DEFAULT_OUTPUT_TOKENS
                skipWIAN: true,
                removeReasoning: true,
            });
        } catch (err) {
            throw new Error('调用酒馆模型失败（请先在任意聊天里确认模型连接可用）：' + (err && err.message ? err.message : String(err)));
        }
        const raw = String(out || '').trim();
        if (!raw) {
            lastErr = new Error('模型没有返回任何内容（如果是思考模型，可能把输出额度都用在思考上了）：请关闭/降低推理强度，或换个模型再试');
            continue;
        }
        const truncated = looksTruncatedJson(raw);
        let data = null;
        try {
            data = parseWorldgenJson(raw);
        } catch (err) {
            if (truncated) {
                throw new Error(`世界生成被截断：模型输出写到一半就停了（已输出约 ${raw.length} 字）。请在酒馆里提高「最大回复长度」/ 降低推理强度，或换一个输出更长的模型后再试。`);
            }
            lastErr = new Error(err.message);
            continue;
        }
        if (!data || typeof data !== 'object') { lastErr = new Error('世界 JSON 不是对象'); continue; }
        if (!data.startingMap || !Array.isArray(data.startingMap.regions) || !data.startingMap.regions.length) {
            if (truncated) {
                throw new Error('世界生成被截断：地图（startingMap.regions）没写完。请在酒馆里提高「最大回复长度」/ 降低推理强度，或换个模型后再试。');
            }
            lastErr = new Error('生成结果缺少地图（startingMap.regions），可再点一次生成');
            continue;
        }
        if (!Array.isArray(data.startingNpcs)) data.startingNpcs = [];
        if (!data.blueprint || typeof data.blueprint !== 'object') data.blueprint = {};
        if (!data.blueprint.campaignPlan || typeof data.blueprint.campaignPlan !== 'object') data.blueprint.campaignPlan = {};
        // 用户定 HUD：
        // - 旧的「我自己定 HUD 控件」JSON（replaceHud=true）跟 Marinara 一样整体覆盖 AI 设计；
        // - 新的预置控件库（勾选加入）则原样保留 + 在 AI 结果基础上合并补充，不覆盖、不改写。
        const presetWidgets = Array.isArray(input.customHudWidgets) ? input.customHudWidgets.filter(w => w && typeof w === 'object' && w.id) : [];
        if (presetWidgets.length) {
            if (input.replaceHud) {
                data.blueprint.hudWidgets = presetWidgets;
            } else {
                const ai = [];
                if (Array.isArray(data.blueprint.hudWidgets)) ai.push(...data.blueprint.hudWidgets);
                if (Array.isArray(data.hudWidgets)) ai.push(...data.hudWidgets);
                data.blueprint.hudWidgets = mergeHudWidgetLists(presetWidgets, ai, Math.max(4, presetWidgets.length));
            }
            if (data.hudWidgets) delete data.hudWidgets;
        }
        data.name = String(input.worldName || data.name || data.worldName || data.startingMap.name || '未命名世界').slice(0, 120);
        return data;
    }
    throw lastErr || new Error('世界生成失败');
}

// 读取 Marinara 原版 setup JSON 的各个部分（blueprint 下为主，兼容扁平写法）。
function worldgenParts(data) {
    const d = (data && typeof data === 'object') ? data : {};
    const bp = (d.blueprint && typeof d.blueprint === 'object' && !Array.isArray(d.blueprint)) ? d.blueprint : {};
    const plan = (bp.campaignPlan && typeof bp.campaignPlan === 'object') ? bp.campaignPlan
        : ((d.campaignPlan && typeof d.campaignPlan === 'object') ? d.campaignPlan : {});
    const regions = (d.startingMap && Array.isArray(d.startingMap.regions)) ? d.startingMap.regions : [];
    const widgets = Array.isArray(d.hudWidgets) ? d.hudWidgets : (Array.isArray(bp.hudWidgets) ? bp.hudWidgets : []);
    const quests = Array.isArray(d.quests) ? d.quests : (Array.isArray(plan.questSeeds) ? plan.questSeeds : []);
    const clocks = Array.isArray(d.pressureClocks) ? d.pressureClocks : (Array.isArray(plan.pressureClocks) ? plan.pressureClocks : []);
    const npcs = Array.isArray(d.startingNpcs) ? d.startingNpcs : [];
    const factions = Array.isArray(d.factions) ? d.factions : (Array.isArray(plan.factions) ? plan.factions : []);
    return { bp, plan, regions, widgets, quests, clocks, npcs, factions };
}

function summarizeWorldgen(data) {
    const p = worldgenParts(data);
    return `地图 ${p.regions.length} 个地点 · 开局人物 ${p.npcs.length} 个 · HUD 控件 ${p.widgets.length} 个 · 任务/线索 ${p.quests.length} 条 · 压力时钟 ${p.clocks.length} 个 · 势力 ${p.factions.length} 个`;
}

// 给「已有聊天」按 Marinara 原版流程补生成（地图 / HUD 数值 / 任务 / NPC 等），保留已有的世界名与概述、不重置进度。
async function generateWorldForChat() {
    const chatId = currentChatId();
    if (!chatId || !rt.state) throw new Error('请先打开一个 Marinara 会话');
    const roster = rt.state.roster || {};
    const input = {
        worldName: rt.state.world?.name || '',
        genre: rt.state.world?.genre || '',
        tone: rt.state.world?.tone || '',
        difficulty: rt.state.world?.difficulty || '',
        language: rt.state.world?.language || '中文',
        heat: rt.state.world?.heat || 'adult',
        overview: rt.state.world?.overview || '',
        playerName: rt.state.playerName || '',
        extra: rt.state.gmPrompt || '',
        goals: rt.state.gmInstructions || '',
        avatars: (roster.members || []).map(m => m.avatar).filter(Boolean),
    };
    const data = await generateWorldData(input);
    data.name = input.worldName || data.name;
    if (input.overview) data.worldOverview = input.overview;
    await api.initWorld(chatId, data);
    await refresh();
    const msg = summarizeWorldgen(data);
    showToast('已生成：' + msg);
    return msg;
}

    return {
        pickedCharacters, currentPersonaCard, buildWorldgenPrompt, parseWorldgenJson, looksTruncatedJson, mergeHudWidgetLists,
        generateWorldData, worldgenParts, summarizeWorldgen, generateWorldForChat,
    };
}
