// 聊天消息解析 / 标签兜底工具（P3 从 index.js 搬出）
// 纯函数为主（gmGroupNudge 读 rt.settings.groupGmNudge），不依赖 DOM，可单独单测。
import { rt } from '../state/store.js';

export function stripInjected(chat) {
    if (!Array.isArray(chat)) return chat;
    // 酒馆在组装 messages 时可能把上一轮注入的系统消息也留在 chat 里（_mari 标记不一定保留），
    // 这里按内容特征再清一次，避免上一轮的全知感知卡 / 上下文隔离说明混进历史。
    const isOldMariInjection = m => {
        if (!m || String(m.role || '').toLowerCase() !== 'system') return false;
        const c = messageText(m);
        return /<perception_map>|<context_isolation>|【真实位置 · 仅叙述者知道|【你的位置】|^登场的群聊角色：/m.test(c);
    };
    return chat.filter(m => !(m && m._mari) && !isOldMariInjection(m));
}

export function messageText(msg) {
    if (!msg) return '';
    if (typeof msg.content === 'string') return msg.content;
    if (Array.isArray(msg.content)) return msg.content.map(p => (p && typeof p.text === 'string' ? p.text : '')).join(' ');
    return '';
}

// 群聊里酒馆会给最后加一条 [Write the next reply only as 某某.] / 中文版 [只以 某某 的身份写下一段回复。] 的群推提示——
// 它会让模型只写那一个角色、忽略我们的 GM 指令。主持模式下把它改写成「以主持人身份继续、该角色参演」的指令。
export const GROUP_NUDGE_RE = /^\s*\[(?:Write the next reply only as\s+(.+?)|只以\s*(.+?)\s*的身份[^\]]*?)\]\s*\.?\s*$/;

export function gmGroupNudge(who, st) {
    const whoText = String(who || '').trim().replace(/[.。]+\s*$/, '') || '在场角色';
    const custom = String(rt.settings.groupGmNudge || '').trim();
    if (custom) {
        return custom.replace(/\{\{char\}\}/g, whoText).replace(/\{\{world\}\}/g, (st && st.world && st.world.name) || '');
    }
    return `[本回合以主持人（GM）身份继续，不要只扮演 ${whoText} 一个人：按上面的 GM 指令与 <scene_state> 先写主持人叙事（场景、在场其他角色的反应、行动后果），让 ${whoText} 用动作、神态、对话自然参演；照常输出追踪标签（该掷骰就主动掷骰），结尾用 [choices: ...] 给出玩家的下一步选项。]`;
}


export const KNOWN_EXEC_TAGS_SRC = 'skill_check|dice|roll|sheet|inventory|state|reputation|party_change|map_update|map_move|clock|choices|codes|code|choice|options|option|opts|next|qte|session_end|bg|sfx|ambient|widget|whisper|notes|illustrate|html|interrupt|emote|combat|document|char|bond|presence|time|quest|ntr';
// 冒号后可为空；模型漏写冒号（[char who="…"]）也识别为需要清理的指令标签
export const RAW_EXEC_TAG_TEST = new RegExp(`[[【]\\s*(?:${KNOWN_EXEC_TAGS_SRC})\\s*(?:[:：]|\\s)`, 'i');
export const RAW_EXEC_TAG_STRIP = new RegExp(`[[【]\\s*(?:${KNOWN_EXEC_TAGS_SRC})(?:\\s*(?:[:：]\\s*|\\s+))[^\\]］】]*[\\]］】]`, 'gi');

// 引擎解析失败时的兜底：至少把指令标签从可见正文里去掉，避免原始 [choices] / [codes] / [char who=…] 或 /widget_xxx 直接露在故事里
export function stripKnownTagsFallback(text) {
    const strayLine = new RegExp(`^[ \\t]*[[【]\\s*(?:${KNOWN_EXEC_TAGS_SRC})\\b[^\\n]*$`, 'gi');
    return String(text || '')
        .replace(RAW_EXEC_TAG_STRIP, '')
        .replace(/\[emote\s+([^\]]+)\]/gi, '')
        .replace(/^[ \t]*\/widget(?:_[A-Za-z0-9_-]+|\s+)[^\n]*$/gim, '')
        .replace(strayLine, '')
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}

export function hasRawExecTags(text) {
    return RAW_EXEC_TAG_TEST.test(String(text || ''));
}

export function extractFallbackChoices(text) {
    const m = /[[【](?:choices|codes?|choice|options?|opts)\s*(?:[:：]\s*|\s+)([^\]］】]*)[\]］】]/i.exec(String(text || ''));
    if (!m) return [];
    return m[1].split(/[|｜]/).map(s => s.trim().replace(/^["'“”‘’]+|["'“”‘’]+$/g, '').trim()).filter(Boolean).slice(0, 8);
}
