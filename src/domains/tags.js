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


export const KNOWN_EXEC_TAGS_SRC = 'skill_check|dice|roll|sheet|inventory|state|reputation|party_change|map_update|map_move|clock|choices|next|qte|session_end|bg|sfx|ambient|widget|whisper|notes|illustrate|html|interrupt|emote|combat|document|char|bond|presence|time|quest|ntr';
// 冒号后可为空；模型漏写冒号（[char who="…"]）也识别为需要清理的指令标签
export const RAW_EXEC_TAG_TEST = new RegExp(`[[【]\\s*(?:${KNOWN_EXEC_TAGS_SRC})\\s*(?:[:：]|\\s)`, 'i');
export const RAW_EXEC_TAG_STRIP = new RegExp(`[[【]\\s*(?:${KNOWN_EXEC_TAGS_SRC})(?:\\s*(?:[:：]\\s*|\\s+))[^\\]］】]*[\\]］】]`, 'gi');

// 不依赖标签名的机器指令兜底：小写英文指令头 + 冒号/等号/key=value/竖线选项。
// 模型写错标签名（例如把 choices 写成 codes）、漏冒号、跨行参数或漏闭括号，都按「形状」清理，不做别名枚举。
const BRACKET_BLOCK_RE = /[[【]([^\]】］]*?)[\]】］]/g;
const DIRECTIVE_HEAD_RE = /^([a-z_][a-z0-9_-]*)\s*([\s\S]*)$/;

function choicesFromDirective(inner) {
    const m = DIRECTIVE_HEAD_RE.exec(String(inner || '').trim());
    if (!m) return null;
    const rest = m[2].trim();
    if (!rest) return null;
    const payload = rest.replace(/^[:：]\s*/, '').trim();
    if (!payload || !/[|｜]/.test(payload) || /(?:^|\s)[a-z_][a-z0-9_-]*\s*=/.test(payload)) return null;
    const parts = payload.split(/[|｜]/)
        .map(x => String(x).trim().replace(/^["'“”‘’「」『』]+|["'“”‘’「」『』]+$/g, '').trim())
        .filter(Boolean);
    return parts.length >= 2 ? parts.slice(0, 8) : null;
}

function isDirectiveLike(inner) {
    const m = DIRECTIVE_HEAD_RE.exec(String(inner || '').trim());
    if (!m) return false;
    const rest = m[2];
    if (!rest.trim()) return false;
    if (/^\s*[:：=]/.test(rest)) return true;
    if (/(?:^|\s)[a-z_][a-z0-9_-]*\s*=/.test(rest)) return true;
    const c = choicesFromDirective(inner);
    return !!(c && c.length >= 2);
}

function stripMachineDirectives(text) {
    let s = String(text || '');
    if (!s) return '';
    s = s.replace(/^[ \t]*\/widget(?:_[A-Za-z0-9_-]+|\s+)[^\n]*$/gim, '');
    s = s.replace(BRACKET_BLOCK_RE, (full, inner) => (isDirectiveLike(inner) ? '' : full));
    const out = [];
    let inUnclosed = false;
    for (const line of s.split('\n')) {
        const trimmed = line.trim();
        if (inUnclosed) {
            if (!trimmed) { inUnclosed = false; out.push(line); continue; }
            if (/^[a-z_][a-z0-9_-]*\s*=/.test(trimmed) || /^[\]】］]+$/.test(trimmed)) continue;
            inUnclosed = false;
        }
        const open = /^\s*[[【]\s*([\s\S]*)$/.exec(line);
        if (open && isDirectiveLike(open[1].replace(/[\]】］]\s*$/, ''))) {
            if (!/[\]】］]/.test(line)) inUnclosed = true;
            continue;
        }
        out.push(line);
    }
    return out.join('\n');
}

// 引擎解析失败时的兜底：至少把指令标签从可见正文里去掉，避免原始 [choices] / [codes] / [char who=…] 或 /widget_xxx 直接露在故事里
export function stripKnownTagsFallback(text) {
    return stripMachineDirectives(String(text || '').replace(RAW_EXEC_TAG_STRIP, '').replace(/\[emote\s+([^\]]+)\]/gi, ''))
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}

export function hasRawExecTags(text) {
    const src = String(text || '');
    if (!src) return false;
    if (RAW_EXEC_TAG_TEST.test(src)) return true;
    if (/^[ \t]*\/widget(?:_[A-Za-z0-9_-]+|\s+)/im.test(src)) return true;
    BRACKET_BLOCK_RE.lastIndex = 0;
    let m;
    while ((m = BRACKET_BLOCK_RE.exec(src)) !== null) {
        if (isDirectiveLike(m[1])) return true;
    }
    // 漏闭括号的残指令
    return src.split(/\r?\n/).some(line => {
        const open = /^\s*[[【]\s*([\s\S]*)$/.exec(line);
        return !!(open && isDirectiveLike(open[1].replace(/[\]】］]\s*$/, '')));
    });
}

export function extractFallbackChoices(text) {
    const src = String(text || '');
    BRACKET_BLOCK_RE.lastIndex = 0;
    let m;
    while ((m = BRACKET_BLOCK_RE.exec(src)) !== null) {
        const choices = choicesFromDirective(m[1]);
        if (choices) return choices;
    }
    return [];
}
