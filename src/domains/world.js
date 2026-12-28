// 世界域（P3 从 index.js 搬出）：世界观润色 / 完整世界生成 / 预置控件库导入 / 创建会话
// 通过 createWorld(deps) 注入酒馆桥接与上层函数，避免模块反向依赖 index.js。
import { api } from '../api.js';
import { rt } from '../state/store.js';

export function createWorld(deps = {}) {
    const {
        getContext, doNewChat, llm, currentChatId, presetTpl, refresh, refreshPresetCache,
        saveSettings, settings, showToast, notifyPresetWidgetsChanged,
    } = deps;

// ─── AI 润色世界观（轻量版，专攻「色色」氛围设定，不写复杂世界观） ──────────
const HEAT_GUIDE = {
    plain: '清汤：只写氛围与人物关系，不涉及任何性意味或性暗示。',
    warm: '暧昧：大量留白与暗示——目光、距离、气息、擦肩、话里有话；不写直白性描写。',
    adult: '成人向：世界风气、欲望与亲密关系是故事的驱动力之一；可以有明确的情欲张力和性暗示，但仍停留在设定层面，不写具体性行为过程与器官。',
    intense: '浓烈：世界观本身高度情欲化——社会规则、魔法/契约、场所与日常习俗都围绕欲望与亲密展开；可写出大胆的设定（如共感、契约印记、特定节气仪式、澡堂/同宿文化、贴身侍从制度等），但仍是设定层面，不写具体性行为过程与器官。',
};

function buildWorldPolishPrompt(input = {}) {
    const chars = (getContext().characters || []);
    const picked = (input.avatars || [])
        .map(a => chars.find(ch => ch && ch.avatar === a))
        .filter(Boolean)
        .slice(0, 6);
    const cast = picked.map(ch => {
        const desc = String(ch.description || '').replace(/\s+/g, ' ').trim().slice(0, 260);
        const tags = Array.isArray(ch.tags) ? ch.tags.slice(0, 8).join('、') : '';
        return `- ${ch.name}${tags ? `（${tags}）` : ''}：${desc || '（无描述）'}`;
    }).join('\n');
    const language = (input.language === '英文' || input.language === 'English') ? 'English' : '中文';
    const heat = HEAT_GUIDE[input.heat] || HEAT_GUIDE.adult;
    const player = input.playerName || '玩家';
    const draft = String(input.overview || '').trim();
    const extra = String(input.extra || '').trim();

    const heatText = HEAT_GUIDE[input.heat] || HEAT_GUIDE.adult;
    const system = presetTpl('worldPolishSystem', {
        player: input.playerName || '玩家',
        heat: heatText,
        language: (input.language === '英文' || input.language === 'English') ? 'English' : '中文',
        genre: input.genre || '未定',
        tone: input.tone || '未定',
        difficulty: input.difficulty || 'Normal',
    }) || `你是一个成人向角色扮演世界的设定编辑。你的唯一任务：把玩家给出的世界观草稿，润色扩写成一段专门为「暧昧与亲密张力」铺路的世界概述。`;

    const user = [
        `世界名：${input.worldName || '（未命名）'}`,
        `题材：${input.genre || '未定'}｜基调：${input.tone || '未定'}｜难度：${input.difficulty || 'Normal'}｜语言：${language}`,
        `玩家（${player}）在故事里的身份：见下`,
        `选中的角色：\n${cast || '（未选角色）'}`,
        `现有草稿（可为空）：\n${draft || '（空，请从零写）'}`,
        extra ? `玩家的补充要求（必须满足，但不得违反上面的写作要求）：\n${extra}` : '玩家的补充要求：无',
    ].join('\n\n');

    return `${system}\n\n────────\n\n${user}`;
}

async function polishWorld(input = {}) {
    const quietPrompt = buildWorldPolishPrompt(input);
    let out = '';
    try {
        out = await llm.quietGenerate({
            quietPrompt,
            quietName: 'Marinara 世界观润色',
            responseLength: 800,
            skipWIAN: true,
            removeReasoning: true,
        });
    } catch (err) {
        throw new Error('调用酒馆模型失败（请先在任意聊天里确认模型连接可用）：' + (err && err.message ? err.message : String(err)));
    }
    out = String(out || '').replace(/^\s*```[a-zA-Z]*\s*/, '').replace(/```\s*$/, '').trim();
    if (!out) throw new Error('模型没有返回内容');
    return out.slice(0, 4000);
}

async function updateChar(name, patch) {
    const chatId = currentChatId();
    if (!chatId) { showToast('请先打开一个角色聊天'); return; }
    const res = await api.updateChar(chatId, name, patch);
    rt.state = res.state;
    rt.ui.render(rt.state, rt.recentEvents);
}

// 手动保存 HUD 控件（✎ 编辑 / 删除 / 倒计时归零写回）
async function saveWidgets(widgets) {
    const chatId = currentChatId();
    if (!chatId) { showToast('请先打开一个角色聊天'); return null; }
    // 带作息调度台控件时先确认服务端插件是新版（认识 schedule 控件）；旧版插件直接拦截，避免被 normalizeWidget 改写成别的类型
    if (Array.isArray(widgets) && widgets.some(w => w && w.type === 'schedule') && api.schedulePing) {
        await api.schedulePing(chatId);
    }
    const res = await api.saveWidgets(chatId, widgets);
    rt.state = res.state;
    rt.ui.render(rt.state, rt.recentEvents);
    if (Array.isArray(res.expired) && res.expired.length) {
        showToast('⏰ 倒计时归零：' + res.expired.map(x => x.label).join('、'));
    }
    return res;
}

// ─── 一键生成完整世界（原样搬入 Marinara 原版 worldgen：服务端 buildSetupPrompt + 原版 JSON schema）──
// 提示词由插件服务端 engine/worldgen.js 生成（移植自 Marinara gm-prompts.ts 的 buildSetupPrompt），
// 输出就是 Marinara 原版 setup JSON：worldOverview / storyArc / plotTwists / startingMap / startingNpcs /
// partyArcs / characterCards / artStylePrompt / blueprint{campaignPlan, hudWidgets, introSequence, visualTheme}。
const HEAT_EXTRA = {
    plain: '尺度：清汤（SFW）。只写世界氛围与人物关系，不涉及性意味或性暗示。',
    warm: '尺度：暧昧（SFW / 擦边）。大量留白与暗示——目光、距离、气息、擦肩、话里有话；不写直白性描写。',
    adult: '尺度：成人向（NSFW）。世界风气、欲望与亲密关系是故事驱动力之一，可以有明确的情欲张力与性暗示设定。',
    intense: '尺度：浓烈（NSFW）。世界规则、习俗、场所高度情欲化——可写大胆设定（共感、契约印记、特定仪式、同宿文化、贴身侍从制度等），但世界设定本身不写成器官描写。',
};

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

function sanitizePresetWidgets(list) {
    const out = [];
    const ids = new Set();
    for (const raw of (Array.isArray(list) ? list : [])) {
        if (!raw || typeof raw !== 'object') continue;
        let w;
        try { w = JSON.parse(JSON.stringify(raw)); } catch (_) { continue; }
        let id = String(w.id || '').trim().replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64);
        if (!id || ids.has(id)) {
            let base = `${w.type || 'widget'}_${Date.now().toString(36)}${out.length}`;
            id = base;
            let n = 1;
            while (ids.has(id)) { id = `${base}_${n++}`; }
        }
        w.id = id;
        w.enabled = false; // 创建世界时选哪些由创建向导自己决定，预置库不保存“勾选”状态
        w.prompt = String(w.prompt || '').slice(0, 2000);
        out.push(w);
        ids.add(id);
        if (out.length >= 50) break;
    }
    return out;
}

// 已有会话的 HUD 控件 → 预置控件库（首次展示 / 一键导入）：按类型+标题去重，旧版地图控件顺手修正类型。
function normalizeImportedWidget(raw) {
    let w;
    try { w = JSON.parse(JSON.stringify(raw)); } catch (_) { return null; }
    if (!w || typeof w !== 'object') return null;
    const label = String(w.label || '');
    if (w.type === 'homemap' || (!w.type || w.type === 'counter') && /户型图/.test(label)) w.type = 'homemap';
    else if (w.type === 'nodemap' || (!w.type || w.type === 'counter') && /节点地图/.test(label)) w.type = 'nodemap';
    w.id = String(w.id || '').trim().replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64);
    w.label = String(w.label || w.id || '未命名控件').slice(0, 80);
    w.prompt = String(w.prompt || '').slice(0, 2000);
    w.enabled = false;
    return w;
}
function importWidgetsToPresetLibrary(widgets) {
    const cur = sanitizePresetWidgets(settings.presetWidgets);
    const keys = new Set();
    const ids = new Set();
    for (const w of cur) {
        keys.add(`${String(w.type || '')}|${String(w.label || w.id || '').trim()}`);
        ids.add(String(w.id));
    }
    const added = [];
    for (const raw of (Array.isArray(widgets) ? widgets : [])) {
        const w = normalizeImportedWidget(raw);
        if (!w) continue;
        const key = `${String(w.type || '')}|${String(w.label || w.id || '').trim()}`;
        if (keys.has(key)) continue;
        if (!w.id || ids.has(w.id)) {
            let base = `${w.type || 'widget'}_${Date.now().toString(36)}${added.length}`;
            let id = base;
            let n = 1;
            while (ids.has(id)) id = `${base}_${n++}`;
            w.id = id;
        }
        keys.add(key);
        ids.add(String(w.id));
        added.push(w);
    }
    if (added.length) {
        settings.presetWidgets = sanitizePresetWidgets(cur.concat(added));
        saveSettings();
        notifyPresetWidgetsChanged();
    }
    return added.length;
}
// 把单个控件（例如事件规则）从当前会话导入或更新到预置库；按 id 或 类型+标题 匹配已有预置项并保留原 id。
function upsertWidgetToPresetLibrary(raw) {
    const w = normalizeImportedWidget(raw);
    if (!w) return { changed: false, reason: 'invalid' };
    const list = sanitizePresetWidgets(settings.presetWidgets);
    const idx = list.findIndex(x => String(x.id) === String(w.id) || (String(x.type || '') === String(w.type || '') && String(x.label || x.id || '').trim() === String(w.label || w.id || '').trim()));
    if (idx >= 0) {
        const keepId = list[idx].id;
        list[idx] = Object.assign({}, w, { id: keepId, enabled: false });
        settings.presetWidgets = sanitizePresetWidgets(list);
        saveSettings();
        notifyPresetWidgetsChanged();
        if (rt.ui) { try { rt.ui.render(rt.state, rt.recentEvents); } catch (_) { /* ignore */ } }
        return { changed: true, updated: true, id: keepId, label: w.label || keepId };
    }
    const ids = new Set(list.map(x => String(x.id || '')));
    if (!w.id || ids.has(w.id)) {
        let base = w.id || `${w.type || 'widget'}_${Date.now().toString(36)}`;
        let id = base, n = 2;
        while (ids.has(id)) id = `${base}_${n++}`;
        w.id = id;
    }
    list.push(w);
    settings.presetWidgets = sanitizePresetWidgets(list);
    saveSettings();
    notifyPresetWidgetsChanged();
    if (rt.ui) { try { rt.ui.render(rt.state, rt.recentEvents); } catch (_) { /* ignore */ } }
    return { changed: true, updated: false, id: w.id, label: w.label || w.id };
}
function importAllChatWidgetsToPresetLibrary() {
    const chatWidgets = (rt.state && rt.state.hud && rt.state.hud.widgets) || [];
    if (!chatWidgets.length) return { added: 0, updated: 0 };
    const cur = sanitizePresetWidgets(settings.presetWidgets);
    const keys = new Set(cur.map(w => `${String(w.type || '')}|${String(w.label || w.id || '').trim()}`));
    const ids = new Set(cur.map(w => String(w.id || '')));
    let added = 0, updated = 0;
    for (const raw of chatWidgets) {
        const w = normalizeImportedWidget(raw);
        if (!w) continue;
        const key = `${String(w.type || '')}|${String(w.label || w.id || '').trim()}`;
        if (keys.has(key) || ids.has(String(w.id))) continue;
        const res = upsertWidgetToPresetLibrary(raw);
        if (res && res.changed) { added += 1; keys.add(key); ids.add(String(res.id || w.id)); }
    }
    return { added, updated };
}
async function importExistingWidgetsFromServer() {
    try {
        if (Array.isArray(settings.presetWidgets) && settings.presetWidgets.length) return 0;
        const res = await api.existingWidgets();
        if (!res || !res.ok || !Array.isArray(res.widgets) || !res.widgets.length) return 0;
        return importWidgetsToPresetLibrary(res.widgets);
    } catch (_) { return 0; } // 旧版服务端插件还没重启时接口不存在：忽略，等进入聊天后用当前会话控件导入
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
// ─── Marinara 创建向导：在酒馆里真正新建聊天 / 群聊 ─────────────────────────
async function createMarinaraSession(payload) {
    const c = getContext();
    const all = c.characters || [];
    const sel = (payload.characters || [])
        .map(p => all.find(ch => ch && ch.avatar === p.avatar))
        .filter(Boolean);
    if (!sel.length) throw new Error('没有找到所选角色卡，请刷新页面重试');

    // 关闭任何已打开的弹窗（酒馆自带的角色/群组面板会挡住新聊天）
    try { c.Popup && c.Popup.hide(); } catch (_) { /* ignore */ }

    let chatId = '';
    const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
    if (sel.length === 1) {
        const idx = all.findIndex(ch => ch && ch.avatar === sel[0].avatar);
        if (idx < 0) throw new Error('角色卡索引丢失');
        // 当前在群聊 / 正在保存时，酒馆切换可能慢半拍：重试并确认真的切到了目标角色的新聊天
        for (let attempt = 0; attempt < 30; attempt++) {
            try { await c.selectCharacterById(idx); } catch (_) { /* ignore */ }
            await doNewChat();
            await sleep(attempt === 0 ? 60 : 200);
            const live = getContext();
            const curCh = (live.characters || [])[live.characterId];
            chatId = currentChatId();
            if (chatId && !live.groupId && curCh && curCh.avatar === sel[0].avatar) break;
            chatId = '';
        }
        if (!chatId) throw new Error('新建单角色聊天失败：酒馆没有切到新聊天（可能当前聊天正在生成或保存），请稍后再点一次「创建并开局」');
    } else {
        const chatName = (c.humanizedDateTime && c.humanizedDateTime()) || String(Date.now());
        const headers = c.getRequestHeaders ? c.getRequestHeaders() : { 'Content-Type': 'application/json' };
        const res = await fetch('/api/groups/create', {
            method: 'POST',
            headers,
            body: JSON.stringify({
                name: payload.name || 'Marinara Group',
                members: sel.map(ch => ch.avatar),
                avatar_url: '',
                allow_self_responses: false,
                activation_strategy: 0,
                generation_mode: 0,
                disabled_members: [],
                fav: false,
                chat_id: chatName,
                chats: [chatName],
                auto_mode_delay: 5,
            }),
        });
        if (!res.ok) throw new Error('创建群聊失败：状态码 ' + res.status);
        const group = await res.json();
        // 刷新群组列表，让 openGroupById 能找到新群
        try {
            const allGroups = await fetch('/api/groups/all', { method: 'POST', headers: c.getRequestHeaders({ omitContentType: true }) }).then(r => r.json());
            const live = getContext();
            if (live.groups && Array.isArray(allGroups)) {
                live.groups.splice(0, live.groups.length, ...allGroups.map(g => (typeof g.id === 'number' ? Object.assign({}, g, { id: String(g.id) }) : g)));
            }
        } catch (_) { /* ignore */ }
        const gc = await import('/scripts/group-chats.js');
        // 已在群聊里新建群聊时，酒馆可能还在保存/生成旧群聊，openGroupById 会直接返回 false；
        // 这里重试并确认真的切到了新群 + 新聊天，避免把新状态写到旧群聊上。
        let openedOk = false;
        for (let attempt = 0; attempt < 40; attempt++) {
            const live = getContext();
            if (String(live.groupId || '') === String(group.id) && currentChatId() === chatName) { openedOk = true; break; }
            try { await gc.openGroupById(String(group.id)); } catch (err) { console.warn('[yanyuantai] openGroupById', err); }
            await sleep(attempt === 0 ? 80 : 180);
            const after = getContext();
            if (String(after.groupId || '') === String(group.id) && currentChatId() === chatName) { openedOk = true; break; }
        }
        if (!openedOk) throw new Error(`群聊「${group.name || payload.name || '新群聊'}」已经创建，但酒馆没能自动切过去（可能当前聊天还在保存 / 生成）。请等当前聊天结束后，到群聊列表打开它。`);
        chatId = currentChatId();
        if (!chatId) throw new Error('群聊已创建但打开失败，请到群聊列表里手动打开它');
    }
    if (!chatId) throw new Error('聊天创建后没有拿到 chatId');

    await api.mode(chatId, payload.mode);
    if (payload.mode === 'game' && payload.rulesetId) {
        try { await api.selectRuleset(chatId, payload.rulesetId); } catch (err) { console.warn('[yanyuantai] selectRuleset failed', err); }
    }
    const worldSrc = Object.assign({}, payload.world || {});
    if (payload.playerName) worldSrc.playerName = payload.playerName;
    if (payload.mode === 'game') worldSrc.party = sel.map(ch => ch.name);
    if (payload.mode !== 'conversation') await api.initWorld(chatId, worldSrc);
    if (payload.mode === 'game') {
        if (payload.diceEnabled) await api.editWorld(chatId, 'gm', { diceEnabled: true });
        if (payload.goals) await api.editWorld(chatId, 'gm', { gmPrompt: payload.goals });
    }
    await refresh();
    return { chatId };
}

    return {
        HEAT_GUIDE,
        buildWorldPolishPrompt,
        polishWorld,
        updateChar,
        saveWidgets,
        HEAT_EXTRA,
        pickedCharacters,
        currentPersonaCard,
        buildWorldgenPrompt,
        parseWorldgenJson,
        looksTruncatedJson,
        mergeHudWidgetLists,
        sanitizePresetWidgets,
        normalizeImportedWidget,
        importWidgetsToPresetLibrary,
        upsertWidgetToPresetLibrary,
        importAllChatWidgetsToPresetLibrary,
        importExistingWidgetsFromServer,
        generateWorldData,
        worldgenParts,
        summarizeWorldgen,
        generateWorldForChat,
        createMarinaraSession,
    };
}
