// 世界域 · 世界观润色（buildWorldPolishPrompt / polishWorld）+ 会话小操作（updateChar / saveWidgets）
import { api } from '../api.js';
import { rt } from '../state/store.js';

// ─── AI 润色世界观（轻量版，专攻「色色」氛围设定，不写复杂世界观） ──────────
export const HEAT_GUIDE = {
    plain: '清汤：只写氛围与人物关系，不涉及任何性意味或性暗示。',
    warm: '暧昧：大量留白与暗示——目光、距离、气息、擦肩、话里有话；不写直白性描写。',
    adult: '成人向：世界风气、欲望与亲密关系是故事的驱动力之一；可以有明确的情欲张力和性暗示，但仍停留在设定层面，不写具体性行为过程与器官。',
    intense: '浓烈：世界观本身高度情欲化——社会规则、魔法/契约、场所与日常习俗都围绕欲望与亲密展开；可写出大胆的设定（如共感、契约印记、特定节气仪式、澡堂/同宿文化、贴身侍从制度等），但仍是设定层面，不写具体性行为过程与器官。',
};

export function createWorldPolish(deps) {
    const { getContext, presetTpl, llm, currentChatId, showToast } = deps;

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
            responseLength: null,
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

    return { buildWorldPolishPrompt, polishWorld, updateChar, saveWidgets };
}
