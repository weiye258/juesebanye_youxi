// 叙述分段解析（对齐 Marinara Engine 原版 packages/shared/src/utils/game-narration-text.ts）
// 一条主持人/旁白回复 → 点一次「下一步」翻一段的「段」列表：
//   { type:'narration', content }
//   { type:'dialogue', speaker, partyType:'main'|'side'|'thought'|'whisper'|'action', expression, whisperTarget, content }
//   { type:'dice', content }                    // 末尾的 `> 🎲 …` 掷骰块
// 识别的台词行语法（原版 party-prompts / gm-prompts 的 <output_format>）：
//   [秀兰] [main] [happy]: "台词"
//   [秀兰] [side] [smirk]: "插话"
//   [秀兰] [whisper: 林凡] [blushing]: "低声话"
//   [秀兰] [thought] [nervous]: 心里话
//   [秀兰] [action] [neutral]: 动作描写
// 容错：全角括号/冒号、两括号无表情、[extra] 当 side。

const PARTY_TYPES = new Set(['main', 'side', 'extra', 'action', 'thought', 'whisper']);

export const EXPR_ZH = {
    neutral: '平静', happy: '开心', sad: '难过', angry: '生气', surprised: '惊讶', scared: '害怕',
    disgusted: '嫌弃', thinking: '思考', laughing: '笑', crying: '哭', blushing: '脸红', smirk: '坏笑',
    embarrassed: '害羞', determined: '坚定', confused: '困惑', sleepy: '困倦', shy: '羞涩', nervous: '紧张',
    smug: '得意', tender: '温柔', aroused: '动情', love: '倾心', fear: '恐惧', excited: '兴奋',
};

export function exprZh(expr) {
    const e = String(expr || '').trim();
    if (!e) return '';
    return EXPR_ZH[e.toLowerCase()] || e;
}

function normalizeLine(line) {
    return String(line || '')
        .replace(/［/g, '[').replace(/］/g, ']')
        .replace(/【/g, '[').replace(/】/g, ']')
        .replace(/：/g, ':');
}

function stripQuotes(s) {
    const t = String(s || '').trim();
    // 只剥掉包裹整句的引号（"…" “…” 「…」 『…』）
    const m = /^(["“「『])([\s\S]*)(["”」』])$/.exec(t);
    if (m && String(m[2]).trim().length) return String(m[2]).trim();
    return t;
}

// 标准台词行：[Name] [type] [expression]: content
// 兼容模型常见的没写名字方括号 / 用 Markdown 粗体包名字：`王秀兰 [main] [smug]: …`
const PARTY_LINE_RE = /^\s*(?:\[([^\[\]]+?)\]|([^\s\[\]:：]{1,24}))\s*(?::\s*)?\[(main|side|extra|action|thought|whisper(?:\s*:\s*([^\[\]]*))?)\]\s*(?:\[([^\[\]]+?)\]\s*)?:\s*(\S[\s\S]*)$/i;
// 兼容紧凑写法：[Name] [expression]: content（第二个括号不是类型时当表情）
const COMPACT_LINE_RE = /^\s*(?:\[([^\[\]]+?)\]|([^\s\[\]:：]{1,24}))\s*(?::\s*)?\[([^\[\]]+?)\]\s*:\s*(\S[\s\S]*)$/;

function normalizeSpeakerLine(line) {
    return normalizeLine(line).replace(/^\s*\*{1,2}\s*([^*\n]{1,24}?)\s*\*{1,2}\s*/, '$1 ');
}

/**
 * 把一行解析成台词段；不是台词行返回 null。
 */
export function parseSpeakerLine(rawLine) {
    const line = normalizeSpeakerLine(rawLine);
    let m = PARTY_LINE_RE.exec(line);
    if (m) {
        const name = String(m[1] || m[2] || '').trim();
        // 方括号里像 `widget: …` / `skill_check: …` 这种是没被引擎剥掉的指令标签，不当台词
        if (!name || name.length > 40 || /^[A-Za-z_][\w-]*\s*[:=]/.test(name)) return null;
        let typeRaw = String(m[3] || '').toLowerCase().replace(/\s+/g, '');
        let target = '';
        if (typeRaw.startsWith('whisper')) {
            target = String(m[4] || '').trim().replace(/^["“'「]+|["”'」]+$/g, '');
            typeRaw = 'whisper';
        }
        if (typeRaw === 'extra') typeRaw = 'side';
        let expression = String(m[5] || '').trim();
        // 三括号写法里若把表情写进类型位（如 [main: happy]）容错
        if (!expression && /^(main|side|thought|action|whisper)\s*:/.test(typeRaw)) {
            const sp = typeRaw.split(':');
            typeRaw = sp[0];
            expression = (sp[1] || '').trim();
        }
        let content = String(m[6] || '').trim();
        if (typeRaw !== 'thought' && typeRaw !== 'action') content = stripQuotes(content);
        return {
            type: 'dialogue',
            speaker: name.slice(0, 40),
            partyType: typeRaw,
            expression: expression.slice(0, 40),
            whisperTarget: target.slice(0, 40),
            content,
            raw: String(rawLine || ''),
        };
    }
    m = COMPACT_LINE_RE.exec(line);
    if (m) {
        const name = String(m[1] || m[2] || '').trim();
        const second = String(m[3] || '').trim();
        if (!name || name.length > 40 || /^[A-Za-z_][\w-]*\s*[:=]/.test(name)) return null;
        // [Name] [表情]: 内容 —— 第二括号不是合法类型时，只有看着像表情词才认
        if (!/^[A-Za-z_\u4e00-\u9fa5][\w\u4e00-\u9fa5-]{0,19}$/.test(second)) return null;
        let content = String(m[4] || '').trim();
        content = stripQuotes(content);
        return {
            type: 'dialogue',
            speaker: name.slice(0, 40),
            partyType: 'main',
            expression: /^[A-Za-z_]+$/.test(second) ? second.toLowerCase() : second,
            whisperTarget: '',
            content,
            raw: String(rawLine || ''),
        };
    }
    return null;
}

/** 台词段 → 普通聊天正文里的干净文本（不含任何 [main] / [smug] 标签） */
export function dialoguePlainLine(seg) {
    if (!seg) return '';
    const who = seg.speaker || '';
    const z = exprZh(seg.expression);
    const expr = z ? `（${z}）` : '';
    const content = stripQuotes(seg.content || '');
    if (seg.partyType === 'thought') return `${who}${expr}（心想）：${seg.content || ''}`;
    if (seg.partyType === 'action') return `${who}${expr}：${seg.content || ''}`;
    if (seg.partyType === 'whisper') return `${who}${expr}（低声对 ${seg.whisperTarget || '某人'}）：“${content}”`;
    if (seg.partyType === 'side') return `${who}${expr}（插话）：“${content}”`;
    return `${who}${expr}：“${content}”`;
}

/**
 * 把文本里所有台词行转成普通聊天可读格式（逐行处理，保留旁白）。
 * 返回 { text, changed }；用于清理旧聊天记录里裸露的 [main] [smug] 等说话人标签。
 */
export function stripSpeakerTagsFromText(text) {
    let changed = false;
    const src = String(text || '').replace(/\r\n?/g, '\n');
    const out = src.split('\n').map(line => {
        const sp = parseSpeakerLine(line);
        if (!sp) return line;
        changed = true;
        return dialoguePlainLine(sp);
    }).join('\n');
    // 兜底：写残的说话人类型 / 英文表情标签也不要露在聊天正文里
    const stray = out
        .replace(/[[【]\s*(?:main|side|extra|action|thought|whisper\s*[:：][^\]】\n]*)\s*[\]】]\s*/gi, '')
        .replace(/[[【]\s*(?:neutral|happy|sad|angry|surprised|scared|disgusted|thinking|laughing|crying|blushing|smirk|embarrassed|determined|confused|sleepy|shy|nervous|smug|tender|aroused|love|fear|excited)\s*[\]】]\s*/gi, '');
    if (stray !== out) changed = true;
    return { text: stray, changed };
}

/**
 * 解析整条消息为段列表。规则对齐原版：
 * - 空行分隔 beat；
 * - 连续的普通文本行合并为一个 narration 段；
 * - 台词行各自成段；
 * - `> 🎲 …` 掷骰块合并成 dice 段；
 * - `[Narration] …` / `Narration: …` 这种旧格式剥掉前缀当旁白。
 */
export function parseGameSegments(text) {
    const src = String(text || '').replace(/\r\n?/g, '\n');
    const lines = src.split('\n');
    const out = [];
    let narrBuf = [];
    let diceBuf = [];

    const flushNarr = () => {
        const joined = narrBuf.map(x => x.trim()).filter(Boolean).join('\n').trim();
        narrBuf = [];
        if (joined) out.push({ type: 'narration', content: joined });
    };
    const flushDice = () => {
        const joined = diceBuf.map(x => x.trim()).filter(Boolean).join('\n').trim();
        diceBuf = [];
        if (joined) out.push({ type: 'dice', content: joined });
    };

    for (const raw of lines) {
        const line = raw.trim();
        if (!line) { flushNarr(); continue; }
        const dice = /^>\s*🎲\s*(.*)$/.exec(line) || /^🎲\s*(.+)$/.exec(line);
        if (dice) {
            flushNarr();
            diceBuf.push(dice[1] ? `🎲 ${dice[1].trim()}` : '🎲');
            continue;
        }
        flushDice();
        // 兼容旧格式残留的双冒号：`王秀兰: : 动作/台词` → `王秀兰：动作/台词`
        const cleanLine = line.replace(/^([\u4e00-\u9fa5A-Za-z·]{2,24})\s*[:：]\s*[:：]\s*/, '$1：');
        const sp = parseSpeakerLine(cleanLine);
        if (sp) {
            flushNarr();
            out.push(sp);
            continue;
        }
        // 旧格式 Narration: … 前缀
        const legacy = /^(?:Narration|旁白)\s*[:：]\s*(.+)$/i.exec(cleanLine);
        narrBuf.push(legacy ? legacy[1] : cleanLine);
    }
    flushNarr();
    flushDice();
    return out;
}

/** 段的纯文本（用于「记录」窗口与提示） */
export function segmentPlainText(seg) {
    if (!seg) return '';
    if (seg.type === 'narration') return seg.content;
    if (seg.type === 'dice') return seg.content;
    if (seg.type === 'dialogue') {
        const who = seg.speaker || '';
        const ty = seg.partyType;
        if (ty === 'thought') return `${who}（心想）：${seg.content}`;
        if (ty === 'action') return `${who}：${seg.content}`;
        if (ty === 'whisper') return `${who}（低声对 ${seg.whisperTarget || '某人'}）：“${seg.content}”`;
        if (ty === 'side') return `${who}（插话）：“${seg.content}”`;
        return `${who}：“${seg.content}”`;
    }
    return seg.content || '';
}

/**
 * 把一条消息整理成历史条目（「记录」窗口用）：
 * 玩家消息 `[choice: 文本]` → 「选择：文本」；普通玩家消息 → 「行动：文本」。
 */
export function historyEntry(msg) {
    if (!msg || msg.is_system) return null;
    const text = String(msg.mes || '').trim();
    if (!text) return null;
    if (msg.is_user) {
        const ch = /^\[choice\s*[:：]\s*([\s\S]*?)\]\s*$/i.exec(text);
        if (ch) return { role: 'user', kind: 'choice', content: ch[1].trim() };
        return { role: 'user', kind: 'action', content: text };
    }
    const segs = parseGameSegments(text);
    if (!segs.length) return null;
    return { role: 'ai', kind: 'gm', segments: segs };
}