// 当前场景播放：把「这一轮回复」整理成一条可一键重演的分镜脚本。
// 纯函数、不依赖 DOM / Three.js；浏览器只负责从酒馆聊天里取本轮回复原文。
// 分镜来源（确定性、不额外调用模型）：
//   1) state.turnMoves 里的回合移动（先回到移动前房间，再按轨迹走）
//   2) 本轮最新 AI 回复文本（parseGameSegments 分段：旁白 / 台词 / 动作）
//   3) 本回合结束时的最终舞台站位、动作和双人姿势（view.actors）
import { parseGameSegments } from '../segments.js';
import { resolveSoloActionText, SOLO_ACTION_CATALOG, SOLO_STATE_CATALOG } from './solo-actions-catalog.js';
import { PAIR_VRMA_CATALOG } from './pair-actions-catalog.js';

const DLG_EXPR_ACTION = {
    angry: 'angry', sad: 'sad', surprised: 'surprised', surprised2: 'surprised',
    laughing: 'laugh', laughing2: 'laugh', thinking: 'thinking', thinking2: 'thinking',
    nervous: 'bashful', shy: 'bashful', embarrassed: 'bashful', blushing: 'blush',
    crying: 'sad', fear: 'surprised', scared: 'surprised', excited: 'clap',
};

function normName(s) { return String(s || '').trim().toLowerCase(); }

function cleanBeatText(s) {
    return String(s || '')
        .replace(/\[[^\]\n]{0,220}\]/g, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/[*_`#]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function cloneActor(a) {
    const { stageCue, ...rest } = a || {};
    return { ...rest };
}

function neutralActor(a) {
    // 保留本回合开场时的站位、底姿势、朝向与双人姿势，避免播放一开场所有人跳回房间中央、站直
    const base = cloneActor(a);
    const rx = Number(base.rx), ry = Number(base.ry);
    return {
        ...base,
        rx: Number.isFinite(rx) ? rx : 0.5,
        ry: Number.isFinite(ry) ? ry : 0.7,
        speech: '',
        soloAction: '',
        soloActionExplicit: false,
        soloActionToken: '',
    };
}

function durationNarration(text) {
    const n = Array.from(String(text || '')).length;
    return Math.max(2600, Math.min(5200, 1700 + n * 38));
}

function durationDialogue(text) {
    const n = Array.from(String(text || '')).length;
    return Math.max(2300, Math.min(4600, 1400 + n * 48));
}

function extractQuotes(text) {
    const out = [];
    const re = /[“"「『]([^”"」』]{1,120})[”"」』]/g;
    let m;
    while ((m = re.exec(String(text || '')))) {
        const t = String(m[1] || '').trim();
        if (t) out.push({ text: t, index: m.index });
    }
    return out;
}

// 在文本里按出现位置找人名/名字简称；跳过单字名（「我 / 你」会误命中日常叙述）
function findMentions(text, actors) {
    const s = String(text || '');
    const hits = [];
    const covered = [];
    for (const a of (actors || [])) {
        const full = String((a && a.name) || '').trim();
        if (!full || full.length < 2) continue;
        const aliases = [full];
        if (full.length >= 3 && /^[\u4e00-\u9fa5]+$/.test(full)) aliases.push(full.slice(1));
        for (const alias of aliases) {
            const idx = s.indexOf(alias);
            if (idx < 0) continue;
            const end = idx + alias.length;
            if (covered.some(([x, y]) => idx < y && end > x)) continue;
            covered.push([idx, end]);
            hits.push({ actor: a, index: idx, alias });
        }
    }
    hits.sort((x, y) => x.index - y.index || y.alias.length - x.alias.length);
    return hits;
}

function pbOf(cfg) {
    const pb = cfg && cfg.map3d && cfg.map3d.playback;
    return pb && typeof pb === 'object' && !Array.isArray(pb) ? pb : {};
}

function actorAliases(a) {
    const full = String((a && a.name) || '').trim();
    if (!full) return [];
    const out = [full];
    if (full.length >= 3 && /^[\u4e00-\u9fa5]+$/.test(full)) out.push(full.slice(1));
    return out;
}

// 在一句话里按出现位置找角色：真名 / 名字简称 + 配置里的代词（她 / 他 / 你 / 爸…）
// 重叠时保留更长词（例如「你爸」优先于「你」）
function findActorMentions(text, actors, pronouns) {
    const s = String(text || '');
    const raw = [];
    const pushHit = (actor, index, alias) => {
        if (!actor || index < 0) return;
        raw.push({ actor, index, alias, len: alias.length });
    };
    const findOccurrences = (word, cb) => {
        if (!word) return;
        let from = 0;
        while (from < s.length) {
            const idx = s.indexOf(word, from);
            if (idx < 0) break;
            cb(idx);
            from = idx + Math.max(1, word.length);
        }
    };
    for (const a of (actors || [])) {
        for (const alias of actorAliases(a)) findOccurrences(alias, idx => pushHit(a, idx, alias));
    }
    if (pronouns && typeof pronouns === 'object') {
        for (const [wordRaw, whoRaw] of Object.entries(pronouns)) {
            const word = String(wordRaw || '').trim();
            const who = String(whoRaw || '').trim();
            if (!word || !who) continue;
            const actor = (actors || []).find(a => normName(a.name) === normName(who))
                || (who === '我' || who === '你' ? (actors || []).find(a => a.self) : null);
            if (actor) findOccurrences(word, idx => pushHit(actor, idx, word));
        }
    }
    raw.sort((x, y) => x.index - y.index || y.len - x.len);
    const accepted = [];
    for (const h of raw) {
        const end = h.index + h.len;
        if (accepted.some(a => h.index < a.index + a.len && end > a.index)) continue;
        accepted.push(h);
    }
    return accepted;
}

function uniqueMentionActors(mentions) {
    const out = [];
    const seen = new Set();
    for (const m of (mentions || [])) {
        const key = normName(m.actor && m.actor.name);
        if (!key || seen.has(key)) continue;
        seen.add(key);
        out.push(m.actor);
    }
    return out;
}

function nearestActorAt(index, mentions, fallback) {
    let target = null;
    for (const m of (mentions || [])) {
        if (m.index <= index) target = m.actor;
        else break;
    }
    if (!target && mentions && mentions.length) target = mentions[0].actor;
    return target || fallback || null;
}

// 动作/状态词的主语：同一分句里第一个出现的人通常是主语；
// 避免「她顺着你的手躺进被窝」把动作算到更靠近动词的「你」头上。
function subjectActorAt(text, index, mentions, fallback) {
    const s = String(text || '');
    let start = 0;
    for (let i = Math.min(index, s.length) - 1; i >= 0; i--) {
        if ('，,。；;！？!?：:\n'.includes(s[i])) { start = i + 1; break; }
    }
    const inClause = (mentions || []).filter(m => m.index >= start && m.index <= index);
    if (inClause.length) return inClause[0].actor;
    // 分句省略主语时，沿用整句的主语（第一个出现的人），而不是被「你的手」这类宾语代词带跑
    const before = (mentions || []).filter(m => m.index <= index);
    if (before.length) return before[0].actor;
    return nearestActorAt(index, mentions, fallback);
}

// 按句号 / 问号 / 感叹号 / 分号拆旁白；不拆引号里的台词
function splitNarrationSentences(text) {
    const s = String(text || '').trim();
    if (!s) return [];
    const out = [];
    let buf = '';
    let quote = '';
    const pairs = { '“': '”', '「': '」', '『': '』', '‘': '’' };
    for (const ch of s) {
        buf += ch;
        if (quote) {
            if (ch === quote) quote = '';
            continue;
        }
        if (pairs[ch]) { quote = pairs[ch]; continue; }
        if (ch === '"') { quote = (quote === '"') ? '' : '"'; continue; }
        if (/[。！？!?；;\n]/.test(ch)) {
            const t = buf.trim();
            if (t) out.push(t);
            buf = '';
        }
    }
    const tail = buf.trim();
    if (tail) out.push(tail);
    return out;
}

function clauseAround(text, index, maxLen = 64) {
    const s = String(text || '');
    const idx = Math.max(0, Math.min(s.length, Number(index) || 0));
    let l = idx, r = idx;
    while (l > 0 && !/[，,、；;。！？!?]/.test(s[l - 1])) l--;
    while (r < s.length && !/[，,、；;。！？!?]/.test(s[r])) r++;
    let out = s.slice(l, r).trim();
    if (out.length > maxLen) out = out.slice(0, maxLen) + '…';
    return out;
}

function findRoomByRef(ref, rooms) {
    const q = normName(ref);
    if (!q) return null;
    for (const r of (rooms || [])) {
        if (normName(r.id) === q || normName(r.name) === q) return r;
    }
    let best = null, bestLen = 0;
    for (const r of (rooms || [])) {
        const words = [r.id, r.name, ...((r && r.keywords) || [])].map(x => String(x || '').trim()).filter(Boolean);
        for (const w of words) {
            if ((w === ref || String(r.name || '').includes(ref) || ref.includes(w)) && w.length > bestLen) {
                best = r; bestLen = w.length;
            }
        }
    }
    return best;
}

// 句子里最后提到的房间（走位目的地优先取最后一个房间词），并支持物件→房间规则
function pickRoomMatch(text, rooms, placeRules) {
    const s = String(text || '');
    if (!s) return null;
    // 第一优先：房间名精确命中（「客厅门口」算客厅，不要因为出现「门口」就跑到玄关）
    let best = null;
    const consider = (room, word) => {
        if (!room || !word) return;
        const idx = s.lastIndexOf(word);
        if (idx < 0) return;
        const score = idx * 1000 + word.length;
        if (!best || score > best.score) best = { room, id: String(room.id), index: idx, word, score };
    };
    for (const r of (rooms || [])) consider(r, String(r.name || '').trim());
    if (best) return best;
    for (const r of (rooms || [])) {
        const words = [...((r && r.keywords) || [])].map(x => String(x || '').trim()).filter(x => x.length >= 2);
        for (const w of words) consider(r, w);
    }
    for (const pr of (Array.isArray(placeRules) ? placeRules : [])) {
        if (!pr || !pr.room) continue;
        const room = findRoomByRef(pr.room, rooms);
        if (!room) continue;
        for (const w of (pr.keywords || [])) consider(room, String(w || '').trim());
    }
    return best;
}

function pickRoomStartingAt(text, rooms) {
    const s = String(text || '').replace(/^[\s，,。；;：:、"'“”「」『』]+/, '');
    if (!s) return null;
    let best = null;
    for (const r of (rooms || [])) {
        const words = [r.name, ...((r && r.keywords) || [])].map(x => String(x || '').trim()).filter(x => x.length >= 2);
        for (const w of words) {
            if (s.startsWith(w) && (!best || w.length > best.word.length)) best = { room: r, id: String(r.id), word: w, index: 0 };
        }
    }
    return best;
}

function hitsOverlap(a, b) {
    return a.idx < b.idx + b.len && a.idx + a.len > b.idx;
}

// 按关键词规则找动作；按句子里出现顺序返回，支持一题多动作
function resolveActionHits(text, mentions, fallbackActor, pb) {
    const s = String(text || '');
    const rules = Array.isArray(pb.actionRules) ? pb.actionRules : [];
    const raw = [];
    for (const rule of rules) {
        if (!rule || !rule.action) continue;
        let bestIdx = -1, bestKw = '';
        for (const kw of (rule.keywords || [])) {
            const w = String(kw || '').trim();
            if (!w) continue;
            const idx = s.indexOf(w);
            if (idx >= 0 && (bestIdx < 0 || idx < bestIdx || (idx === bestIdx && w.length > bestKw.length))) {
                bestIdx = idx; bestKw = w;
            }
        }
        if (bestIdx >= 0 && SOLO_ACTION_CATALOG[rule.action]) {
            const actor = subjectActorAt(s, bestIdx, mentions, fallbackActor);
            if (actor) raw.push({ actor, action: rule.action, idx: bestIdx, kw: bestKw, len: bestKw.length });
        }
    }
    raw.sort((a, b) => a.idx - b.idx || b.len - a.len);
    const out = [];
    for (const h of raw) {
        if (out.some(x => hitsOverlap(x, h) && x.action === h.action)) continue;
        out.push(h);
    }
    if (!out.length) {
        const id = resolveSoloActionText(s);
        if (id && SOLO_ACTION_CATALOG[id]) {
            const actor = nearestActorAt(0, mentions, fallbackActor);
            if (actor) out.push({ actor, action: id, idx: 0, kw: id, len: id.length });
        }
    }
    return out;
}

function resolveStateHits(text, mentions, fallbackActor, pb) {
    const s = String(text || '');
    const rules = Array.isArray(pb.stateRules) ? pb.stateRules : [];
    const raw = [];
    for (const rule of rules) {
        if (!rule || !rule.state) continue;
        let bestIdx = -1, bestKw = '';
        for (const kw of (rule.keywords || [])) {
            const w = String(kw || '').trim();
            if (!w) continue;
            const idx = s.indexOf(w);
            if (idx >= 0 && (bestIdx < 0 || idx < bestIdx || (idx === bestIdx && w.length > bestKw.length))) {
                bestIdx = idx; bestKw = w;
            }
        }
        if (bestIdx >= 0) {
            const actor = subjectActorAt(s, bestIdx, mentions, fallbackActor);
            if (actor) raw.push({ actor, state: rule.state, idx: bestIdx, kw: bestKw, len: bestKw.length });
        }
    }
    raw.sort((a, b) => a.idx - b.idx);
    // 同一角色一句话里多个状态词：保留最后一个
    const map = new Map();
    for (const h of raw) map.set(normName(h.actor.name), h);
    return Array.from(map.values());
}

const MOVE_VERB_RE = /(?:走|跑|冲|退|挪|踱|迈|跨|进|出|回)(?:到|进|出|向|往|回|过|了)/;

function resolveMoveEvents(sentence, nextSentence, mentions, current, rooms, pb) {
    if (!pb || pb.inferMoves === false) return [];
    const s = String(sentence || '');
    const out = [];
    const pushTo = (actor, room) => {
        if (!actor || !room) return;
        const cur = current.find(a => normName(a.name) === normName(actor.name));
        if (!cur || cur.roomId === String(room.id)) return;
        out.push({ actor: cur, toRoom: room });
    };
    // 1) 显式规则优先：谁 + 关键词 → 房间
    for (const r of (Array.isArray(pb.moveRules) ? pb.moveRules : [])) {
        if (!r || !r.who || !r.room) continue;
        const kws = Array.isArray(r.keywords) ? r.keywords : [];
        if (!kws.some(k => k && s.includes(k))) continue;
        const actor = current.find(a => normName(a.name) === normName(r.who));
        if (!actor) continue;
        const room = findRoomByRef(r.room, rooms);
        if (room) pushTo(actor, room);
    }
    if (out.length) return out;
    // 自动推断：移动动词 + 句子里最后提到的房间；没写目的地时看下一句开头是不是房间名
    const verbs = Array.isArray(pb.moveVerbs) && pb.moveVerbs.length ? pb.moveVerbs : ['走到', '走进', '走向', '走出', '走回', '来到', '穿过', '回到', '返回', '退到', '退出来', '踱了出来', '进了', '出了'];
    let verbPos = -1;
    for (const v of verbs) {
        if (!v) continue;
        const idx = s.indexOf(v);
        if (idx >= 0 && (verbPos < 0 || idx < verbPos)) verbPos = idx;
    }
    if (verbPos < 0) {
        const m = MOVE_VERB_RE.exec(s);
        if (m) verbPos = m.index;
    }
    if (verbPos < 0) return [];
    let roomMatch = pickRoomMatch(s, rooms, pb.placeRules);
    if (!roomMatch && nextSentence) roomMatch = pickRoomStartingAt(nextSentence, rooms);
    if (!roomMatch || !roomMatch.room) return [];
    // 多人同句：只有「两人/一起」这类明确同行动词才全搬，否则只移动离移动动词最近的那一位，避免把旁观者一起瞬移
    const mentioned = [];
    const seenWho = new Set();
    for (const m of (mentions || [])) {
        const key = normName(m.actor && m.actor.name);
        if (!key || seenWho.has(key)) continue;
        seenWho.add(key);
        mentioned.push(m);
    }
    if (!mentioned.length) return [];
    const together = /(?:一起|一同|两人|两个人|俩|都|双双|一块儿?)/.test(s);
    if (mentioned.length === 1 || together) {
        for (const actor of uniqueMentionActors(mentions)) pushTo(actor, roomMatch.room);
    } else {
        let best = mentioned[0], bestDist = Infinity;
        for (const m of mentioned) {
            const dist = Math.min(Math.abs(m.index - verbPos), Math.abs(m.index + (m.len || 0) - verbPos));
            if (dist < bestDist) { best = m; bestDist = dist; }
        }
        pushTo(best.actor, roomMatch.room);
    }
    return out;
}

function durationNarrationMs(text, timing) {
    const n = Array.from(String(text || '')).length;
    const base = Number(timing && timing.narrationBaseMs) || 650;
    const per = Number(timing && timing.narrationCharMs) || 65;
    const max = Number(timing && timing.maxStepMs) || 4200;
    return Math.round(Math.max(1100, Math.min(max, base + n * per)));
}

function durationDialogueMs(text, timing) {
    const n = Array.from(String(text || '')).length;
    const base = Number(timing && timing.dialogueBaseMs) || 900;
    const per = Number(timing && timing.dialogueCharMs) || 85;
    const max = Number(timing && timing.maxStepMs) || 4200;
    return Math.round(Math.max(1300, Math.min(max, base + n * per)));
}

function actionDurationMs(actionId, timing) {
    const base = Number(timing && timing.actionMs) || 1150;
    const def = SOLO_ACTION_CATALOG[actionId] || {};
    return Math.round(base + (def.mask === 'full' ? 450 : 0));
}


/** 读取本轮回复：最后一条用户消息之后的所有非系统 AI 消息（优先用保存的标准台词源文本） */
export function readRoundReplyMessages() {
    let chat = [];
    try {
        const sc = typeof window !== 'undefined' && window.SillyTavern;
        const ctx = sc && typeof sc.getContext === 'function' ? sc.getContext() : null;
        chat = ctx && Array.isArray(ctx.chat) ? ctx.chat : [];
    } catch (_) { chat = []; }
    if (chat.length) {
        let lastUser = -1;
        for (let i = chat.length - 1; i >= 0; i--) {
            const m = chat[i];
            if (m && !m.is_system && m.is_user) { lastUser = i; break; }
        }
        const out = [];
        for (let i = lastUser + 1; i < chat.length; i++) {
            const m = chat[i];
            if (!m || m.is_system || m.is_user) continue;
            const text = String((m.extra && m.extra.mariStageText) || m.mes || m.content || '').trim();
            if (text) out.push(text);
        }
        if (out.length) return out;
        // 没有任何用户消息（开场/直接继续）时，至少取最后一条 AI 消息
        for (let i = chat.length - 1; i >= 0; i--) {
            const m = chat[i];
            if (!m || m.is_system || m.is_user) continue;
            const text = String((m.extra && m.extra.mariStageText) || m.mes || m.content || '').trim();
            if (text) return [text];
        }
        return [];
    }
    // DOM 兜底：从聊天区最后一条用户消息之后收集 AI 正文
    try {
        if (typeof document === 'undefined') return [];
        const nodes = Array.from(document.querySelectorAll('#chat .mes'));
        if (!nodes.length) return [];
        let start = -1;
        for (let i = nodes.length - 1; i >= 0; i--) {
            const n = nodes[i];
            if (n.getAttribute('is_user') === 'true' || n.classList.contains('user')) { start = i; break; }
        }
        const out = [];
        for (let i = start + 1; i < nodes.length; i++) {
            const node = nodes[i];
            if (node.getAttribute('is_system') === 'true') continue;
            if (node.getAttribute('is_user') === 'true' || node.classList.contains('user')) continue;
            const body = node.querySelector('.mes_text') || node;
            const copy = body.cloneNode(true);
            for (const junk of copy.querySelectorAll('details, pre, .mes_reasoning, .mes_reasoning_details, .reasoning, script, style, button, .mari-game-entry')) junk.remove();
            const text = String(copy.textContent || '').replace(/\s+/g, ' ').trim();
            if (text) out.push(text);
        }
        return out;
    } catch (_) { return []; }
}

/** 把酒馆聊天记录按「用户消息 → 随后的 AI 回复」分组，最新的排在最前面（index 0 = 本轮） */
export function readRoundsFromChat(chat) {
    const rounds = [];
    let cur = null;
    const pushCur = () => {
        if (cur && (cur.messages.length || cur.userText)) rounds.push(cur);
        cur = null;
    };
    for (const m of (Array.isArray(chat) ? chat : [])) {
        if (!m || m.is_system) continue;
        if (m.is_user) {
            pushCur();
            cur = { userText: cleanBeatText(m.mes || m.content || ''), messages: [] };
            continue;
        }
        const text = String((m.extra && m.extra.mariStageText) || m.mes || m.content || '').trim();
        if (!text) continue;
        if (!cur) cur = { userText: '', messages: [] };
        cur.messages.push(text);
    }
    pushCur();
    const playable = rounds.filter(r => Array.isArray(r.messages) && r.messages.length);
    const total = playable.length;
    return playable.map((r, i) => {
        const age = total - 1 - i;
        const label = age === 0 ? '本轮' : age === 1 ? '上一轮' : age === 2 ? '上上轮' : `前${age}轮`;
        const preview = cleanBeatText(r.userText || r.messages[0] || '').slice(0, 40);
        return { index: age, label, preview, userText: r.userText, messages: r.messages };
    }).reverse();
}

/** 浏览器里读取可回放的轮次列表：最新在前，index 0 = 本轮 */
export function readRoundOptions(chatOverride) {
    let chat = Array.isArray(chatOverride) ? chatOverride : null;
    if (!chat) {
        try {
            const sc = typeof window !== 'undefined' && window.SillyTavern;
            const ctx = sc && typeof sc.getContext === 'function' ? sc.getContext() : null;
            chat = ctx && Array.isArray(ctx.chat) ? ctx.chat : null;
        } catch (_) { chat = null; }
    }
    if (chat && chat.length) return readRoundsFromChat(chat);
    try {
        if (typeof document === 'undefined') return [];
        const nodes = Array.from(document.querySelectorAll('#chat .mes'));
        if (!nodes.length) return [];
        const fallback = nodes.map(node => {
            const isUser = node.getAttribute('is_user') === 'true' || node.classList.contains('user');
            const isSystem = node.getAttribute('is_system') === 'true';
            const body = node.querySelector('.mes_text') || node;
            const copy = body.cloneNode(true);
            for (const junk of copy.querySelectorAll('details, pre, .mes_reasoning, .mes_reasoning_details, .reasoning, script, style, button, .mari-game-entry')) junk.remove();
            return { is_user: isUser, is_system: isSystem, mes: String(copy.textContent || '').replace(/\s+/g, ' ').trim() };
        });
        return readRoundsFromChat(fallback);
    } catch (_) { return []; }
}

/**
 * 生成当前场景播放分镜（v2 播放链）。
 * 确定性、不额外调用模型：
 *   - state.turnMoves 里的回合移动（先回到移动前房间，再按轨迹走）
 *   - 本轮 AI 回复按句子拆拍：旁白/台词 → 推断走位 → 按关键词规则排单人动作链 → 挂台词气泡 → 收尾最终舞台
 *   - 动作规则、状态规则、走位规则、代词映射、节奏全部来自 cfg.map3d.playback（控件编辑里可改）
 * @param {object} state 游戏状态（取 turnMoves）
 * @param {object} cfg   户型配置
 * @param {object} view  resolveMap3dView 的结果
 * @param {{messages?: string[]}} opts 可显式传本轮消息，便于测试
 */
export function buildScenePlayback(state, cfg, view, opts = {}) {
    const messages = Array.isArray(opts.messages) ? opts.messages : (opts.messages != null ? [String(opts.messages)] : readRoundReplyMessages());
    const pb = pbOf(cfg);
    const useRich = pb.enabled !== false;
    const sentenceSplit = useRich && pb.sentenceSplit !== false;
    const timing = {
        moveMs: Number(pb.timing && pb.timing.moveMs) || 1800,
        actionMs: Number(pb.timing && pb.timing.actionMs) || 1150,
        narrationBaseMs: Number(pb.timing && pb.timing.narrationBaseMs) || 650,
        narrationCharMs: Number(pb.timing && pb.timing.narrationCharMs) || 65,
        dialogueBaseMs: Number(pb.timing && pb.timing.dialogueBaseMs) || 900,
        dialogueCharMs: Number(pb.timing && pb.timing.dialogueCharMs) || 85,
        maxStepMs: Number(pb.timing && pb.timing.maxStepMs) || 4200,
    };
    const maxSteps = Math.max(8, Math.round(Number(pb.maxSteps) || 64));
    const rooms = (view && Array.isArray(view.displayRooms) && view.displayRooms.length)
        ? view.displayRooms
        : ((cfg && Array.isArray(cfg.rooms)) ? cfg.rooms : []);
    const roomById = new Map(rooms.map(r => [String(r.id), r]));
    const baseActors = (view && Array.isArray(view.actors) ? view.actors : []).map(cloneActor);
    const byName = new Map(baseActors.map(a => [normName(a.name), a]));
    const actorBy = name => {
        const key = normName(name);
        if (!key) return null;
        if (byName.has(key)) return byName.get(key);
        if (key === '你' || key === '我') return baseActors.find(a => a.self) || null;
        return null;
    };

    let current = baseActors.map(neutralActor);
    const stripAutoPairAction = (a) => {
        if (!a) return;
        if (pb.keepAutoPairInScript !== true && !a.stageCue) {
            a.pairAction = '';
            a.pairFm = '';
        }
    };
    for (const a of current) stripAutoPairAction(a);
    const finalActorsSnapshot = baseActors.map(a => { const c = cloneActor(a); stripAutoPairAction(c); return c; });
    const moves = Array.isArray(opts.turnMoves)
        ? opts.turnMoves.filter(m => m && m.who)
        : (Array.isArray(state && state.turnMoves) ? state.turnMoves.filter(m => m && m.who) : []);
    const isHistorical = opts.historical === true;

    // 起点：本回合每个移动者回到第一次移动前的房间
    const firstFrom = new Map();
    for (const m of moves) {
        const key = normName(m.who);
        const fromId = String(m.fromRoom || '');
        if (!firstFrom.has(key) && roomById.has(fromId)) firstFrom.set(key, fromId);
    }
    for (const a of current) {
        const key = normName(a.name);
        if (firstFrom.has(key)) {
            a.roomId = firstFrom.get(key);
            a.rx = 0.5; a.ry = 0.7;
        }
    }

    const steps = [];
    const loopSoloSet = new Set(Array.isArray(pb.loopSoloActions) ? pb.loopSoloActions : []);
    const pushStep = (step, force = false) => {
        if (!step) return false;
        if (!force && steps.length >= maxSteps - 1) return false;
        if (Array.isArray(step.actors)) step.actors = step.actors.map(cloneActor);
        if (!step.reason) step.reason = deriveStepReason(step);
        if (step.camera == null) step.camera = '';
        steps.push(step);
        return true;
    };
    let actionSeq = 0;
    const nextActionToken = (who, action) => `${++actionSeq}:${who}:${action}`;
    const assignAction = (actor, action, token) => {
        if (!actor || !action || !SOLO_ACTION_CATALOG[action]) return;
        actor.soloAction = action;
        actor.soloActionExplicit = true;
        actor.soloActionToken = token || nextActionToken(actor.name, action);
        actor.soloLoop = loopSoloSet.has(action);
    };
    const clearCues = () => {
        for (const a of current) {
            a.speech = '';
            a.soloAction = '';
            a.soloActionToken = '';
            a.soloActionExplicit = false;
            a.soloLoop = false;
            if (a.soloState === 'walk') a.soloState = '';
        }
    };
    // 有人离开原房间时，把同一房间里跟 TA 绑在一起的双人姿势一起解开，避免留下半套双人动作
    const clearPairForMover = (mover) => {
        if (!mover) return;
        if (mover.pairRole || mover.pairPose) {
            for (const other of current) {
                if (other === mover) continue;
                if (other.roomId === mover.roomId && other.pairRole) {
                    other.pairRole = ''; other.pairPose = ''; other.pairAction = ''; other.pairFm = ''; other.cover = '';
                }
            }
        }
        mover.pairRole = ''; mover.pairPose = ''; mover.pairAction = ''; mover.pairFm = ''; mover.cover = '';
    };
    let focusName = '';
    const ambientActions = (Array.isArray(pb.ambientActions) ? pb.ambientActions : [])
        .filter(id => id && SOLO_ACTION_CATALOG[id]);
    const ambientSeq = new Map();
    const nextAmbientAction = (actor) => {
        if (!actor || !ambientActions.length) return '';
        const key = normName(actor.name);
        const n = ambientSeq.get(key) || 0;
        ambientSeq.set(key, n + 1);
        return ambientActions[n % ambientActions.length];
    };

    const sceneNarr = cleanBeatText((view && view.narration) || '');
    const startRoom = (view && view.currentRoomId) || (current[0] && current[0].roomId) || '';
    pushStep({
        kind: 'start',
        label: isHistorical ? '历史回放' : '开场',
        caption: isHistorical ? (cleanBeatText(messages[0] || '').replace(/^[\s:：,，、\-]+/, '').slice(0, 80) || '历史轮次回放') : (sceneNarr || '这一轮开始'),
        actors: current,
        duration: 850,
        snap: true,
        roomId: startRoom,
    }, true);

    // 回合结构化移动（如果引擎记了 turnMoves）
    let moveCount = 0;
    for (const m of moves) {
        const toRoom = roomById.get(String(m.toRoom || ''));
        const baseActor = actorBy(m.who);
        if (!toRoom || !baseActor) continue;
        const mover = current.find(a => normName(a.name) === normName(baseActor.name));
        if (!mover) continue;
        clearCues();
        clearPairForMover(mover);
        mover.roomId = String(toRoom.id);
        mover.rx = 0.5; mover.ry = 0.7; mover.faceUp = false;
        mover.soloState = 'walk';
        const fromRoom = roomById.get(String(m.fromRoom || firstFrom.get(normName(m.who)) || ''));
        const fromName = String(m.fromName || (fromRoom && fromRoom.name) || '原处').trim();
        const toName = String(m.toName || toRoom.name || toRoom.id).trim();
        pushStep({
            kind: 'move',
            label: '移动',
            caption: `${m.who} 从${fromName}走到${toName}`,
            actors: current,
            duration: timing.moveMs + 180,
            moveMs: timing.moveMs,
            roomId: String(toRoom.id),
            who: baseActor.name,
            reason: `引擎回合移动记录 turnMoves：${m.who} → ${toName}`,
        });
        moveCount++;
        clearCues();
    }

    // 本轮回复分段步骤
    const rawText = messages.map(x => String(typeof x === 'string' ? x : (x && (x.stageText || x.text || x.mes || x.content)) || '')).filter(Boolean).join('\n');
    const segs = rawText ? parseGameSegments(rawText) : [];
    let replyCount = 0;
    const seenSentences = new Set();

    for (const seg of segs) {
        if (!seg || seg.type === 'dice') continue;
        const text = cleanBeatText(seg.content || '');
        if (!text) continue;

        if (seg.type === 'dialogue') {
            if (steps.length >= maxSteps - 2) break;
            const whoRaw = String(seg.speaker || '').trim();
            const party = String(seg.partyType || 'main');
            const actor = actorBy(whoRaw);
            clearCues();
            if (!actor) {
                const cap = party === 'thought' ? `${whoRaw}（心想）：${text}` : `${whoRaw}：“${text}”`;
                pushStep({
                    kind: 'narration',
                    label: whoRaw || '台词',
                    caption: cap.slice(0, 300),
                    actors: current,
                    duration: durationDialogueMs(text, timing),
                    roomId: pickRoomMatch(text, rooms, pb.placeRules)?.id || (view && view.currentRoomId) || '',
                    reason: `台词署名「${whoRaw}」不在当前地图角色中，只显示文字不指派动作`,
                });
                replyCount++;
                if (whoRaw) focusName = whoRaw;
                continue;
            }
            const target = current.find(a => normName(a.name) === normName(actor.name)) || actor;
            const exprKey = String(seg.expression || '').toLowerCase();
            const exprAct = (pb.expressionActions && pb.expressionActions[exprKey] != null)
                ? String(pb.expressionActions[exprKey] || '')
                : (DLG_EXPR_ACTION[exprKey] || '');
            const ruleHits = resolveActionHits(text, [{ actor: target, index: 0, alias: target.name, len: target.name.length }], target, pb);
            const act = (ruleHits[0] && ruleHits[0].action) || resolveSoloActionText(text) || exprAct;
            const actReason = ruleHits[0]
                ? `台词命中动作词「${ruleHits[0].kw}」→ ${act}`
                : act ? `台词文本匹配动作 → ${act}` : (exprAct ? `台词情绪标签 ${exprKey || '默认'} → ${exprAct}` : '未匹配到动作，保持当前姿势说话');
            if (party === 'action') {
                target.speech = '';
            } else {
                target.speech = text.slice(0, 80);
            }
            if (act) assignAction(target, act);
            focusName = target.name;
            const caption = party === 'thought' ? `${whoRaw}（心想）：${text}`
                : party === 'action' ? `${whoRaw}：${text}`
                    : party === 'whisper' ? `${whoRaw}（低声对${seg.whisperTarget || '对方'}）：“${text}”`
                        : `${whoRaw}：“${text}”`;
            const dur = Math.max(durationDialogueMs(text, timing), act ? actionDurationMs(act, timing) + 300 : 0);
            pushStep({
                kind: 'dialogue',
                label: whoRaw || '台词',
                caption: caption.slice(0, 300),
                actors: current,
                duration: Math.min(dur, timing.maxStepMs + 900),
                roomId: target.roomId,
                who: target.name,
                speaker: target.name,
                speech: target.speech,
                reason: `台词归属 ${whoRaw}（分段 speaker）· ${actReason}`,
            });
            replyCount++;
            continue;
        }

        // 旁白（含模型把台词写进旁白/单段正文的情况）：按句拆拍，每句推断走位 + 动作链
        const sentences = sentenceSplit ? splitNarrationSentences(text) : [text];
        for (let si = 0; si < sentences.length; si++) {
            if (steps.length >= maxSteps - 2) break;
            const sentence = sentences[si];
            if (!sentence) continue;
            // 同轮有多条 AI 回复时（正文 + 标准台词版），重复的长句只演一次，避免走位来回跳
            const seenKey = sentence.replace(/\s+/g, '');
            if (seenKey.length >= 10 && seenSentences.has(seenKey)) continue;
            seenSentences.add(seenKey);
            const nextSentence = sentences[si + 1] || '';

            // 1) 走位：先移动，再演动作/台词
            let mentions = findActorMentions(sentence, current, pb.pronouns);
            const moveEvents = resolveMoveEvents(sentence, nextSentence, mentions, current, rooms, pb);
            if (moveEvents.length) {
                const groups = new Map();
                for (const ev of moveEvents) {
                    const destId = String(ev.toRoom.id);
                    if (!groups.has(destId)) groups.set(destId, []);
                    groups.get(destId).push(ev);
                }
                for (const [destId, list] of groups) {
                    clearCues();
                    const movers = [], fromNames = [];
                    for (const ev of list) {
                        const cur = ev.actor;
                        const fromRoom = roomById.get(String(cur.roomId));
                        fromNames.push(fromRoom ? (fromRoom.name || fromRoom.id) : '原处');
                        clearPairForMover(cur);
                        cur.roomId = destId;
                        cur.rx = 0.5; cur.ry = 0.7; cur.faceUp = false;
                        cur.soloState = 'walk';
                        cur.soloAction = ''; cur.soloActionToken = ''; cur.soloActionExplicit = false; cur.speech = '';
                        movers.push(cur.name);
                    }
                    const toRoom = roomById.get(destId);
                    const toName = toRoom ? (toRoom.name || toRoom.id) : destId;
                    pushStep({
                        kind: 'move',
                        label: '移动',
                        caption: `${movers.join('、')} 从${fromNames.join('、')}走到${toName}`,
                        actors: current,
                        duration: timing.moveMs + 180,
                        moveMs: timing.moveMs,
                        roomId: destId,
                        who: movers.join('、'),
                        focusName: movers[0] || '',
                        reason: `旁白命中移动词+房间「${toName}」→ ${movers.join('、')} 走位`,
                    });
                    moveCount++;
                    clearCues();
                }
                mentions = findActorMentions(sentence, current, pb.pronouns);
            }

            // 2) 这一句的动作 / 状态 / 引号台词
            clearCues();
            const fallbackActor = focusName ? current.find(a => normName(a.name) === normName(focusName)) : null;
            const actionHits = useRich ? resolveActionHits(sentence, mentions, fallbackActor, pb).slice(0, 5) : [];
            const stateHits = useRich ? resolveStateHits(sentence, mentions, fallbackActor, pb) : [];
            const quotes = extractQuotes(sentence);
            const quoteAssign = [];
            for (const q of quotes) {
                const target = nearestActorAt(q.index, mentions, fallbackActor);
                if (target) quoteAssign.push({ target, text: q.text });
            }

            // 2a) 同一句有多个动作：前面的动作单独成拍，最后一个动作和旁白/台词同拍
            const preActions = actionHits.length > 1 ? actionHits.slice(0, -1) : [];
            for (const hit of preActions) {
                if (steps.length >= maxSteps - 2) break;
                clearCues();
                assignAction(hit.actor, hit.action);
                const caption = clauseAround(sentence, hit.idx) || sentence.slice(0, 120);
                pushStep({
                    kind: 'gesture',
                    label: hit.actor.name,
                    caption: caption.slice(0, 200),
                    actors: current,
                    duration: actionDurationMs(hit.action, timing),
                    roomId: hit.actor.roomId,
                    who: hit.actor.name,
                    focusName: hit.actor.name,
                    action: hit.action,
                    reason: `旁白命中动作词「${hit.kw}」→ ${hit.actor.name} 先做 ${hit.action}`,
                });
                const def = SOLO_ACTION_CATALOG[hit.action] || {};
                if (def.thenState || hit.action === 'sitDown') hit.actor.soloState = def.thenState || 'sit';
            }

            // 2b) 最后一句拍：状态 + 最后一个动作 + 引号气泡 + 旁白
            clearCues();
            for (const st of stateHits) st.actor.soloState = st.state;
            const lastAct = actionHits.length ? actionHits[actionHits.length - 1] : null;
            if (lastAct) assignAction(lastAct.actor, lastAct.action);
            // 没命中动作关键词时，给句子主语一个轻量待机动作，避免整段旁白人物站着不动
            let ambientHit = null;
            if (!lastAct && ambientActions.length && mentions.length) {
                const ambActor = (quoteAssign[0] && quoteAssign[0].target) || mentions[0].actor;
                const ambAct = nextAmbientAction(ambActor);
                if (ambAct) {
                    ambientHit = { actor: ambActor, action: ambAct };
                    assignAction(ambActor, ambAct);
                }
            }
            for (const qa of quoteAssign) {
                qa.target.speech = qa.text.slice(0, 80);
                focusName = qa.target.name;
            }
            const leadAct = lastAct || ambientHit;
            if (leadAct && !quoteAssign.length) focusName = leadAct.actor.name;
            else if (!focusName && mentions.length) focusName = mentions[0].actor.name;

            const roomMatch = pickRoomMatch(sentence, rooms, pb.placeRules);
            const refActor = (leadAct && leadAct.actor) || (quoteAssign[0] && quoteAssign[0].target) || (mentions[0] && mentions[0].actor);
            // 房间优先跟随本拍动作/提及主角当前所在房间（角色在哪就演哪），旁白顺带提到的地名只作无角色时的兜底，避免镜头乱飞
            const roomId = (refActor && refActor.roomId)
                || (roomMatch && roomMatch.id && roomById.has(roomMatch.id) ? roomMatch.id : '')
                || (view && view.currentRoomId) || '';
            let dur = durationNarrationMs(sentence, timing);
            if (leadAct) dur = Math.max(dur, actionDurationMs(leadAct.action, timing) + 400);
            for (const qa of quoteAssign) dur = Math.max(dur, durationDialogueMs(qa.text, timing));
            dur = Math.min(Math.max(dur, 900), timing.maxStepMs);
            const speakerName = quoteAssign.length ? quoteAssign[0].target.name : '';
            const focusNameOut = speakerName || (leadAct && leadAct.actor.name) || (mentions[0] && mentions[0].actor.name) || (refActor && refActor.name) || '';
            pushStep({
                kind: 'narration',
                label: '旁白',
                caption: sentence.slice(0, 300),
                actors: current,
                duration: dur,
                roomId,
                who: speakerName || (leadAct ? leadAct.actor.name : ''),
                speaker: speakerName,
                focusName: focusNameOut,
                reason: lastAct
                    ? `旁白命中动作词「${lastAct.kw}」→ ${lastAct.actor.name} 做 ${lastAct.action}${lastAct.actor.soloLoop ? '（本拍循环）' : ''}${quoteAssign.length ? `；引号台词气泡 → ${speakerName}` : ''}`
                    : (ambientHit
                        ? `未命中动作词，从待机动作池轮换 → ${ambientHit.actor.name} 做 ${ambientHit.action}${quoteAssign.length ? `；引号台词气泡 → ${speakerName}` : ''}`
                        : (stateHits.length ? `命中状态词 → 底姿势 ${stateHits.map(h => h.state).join('/')}` : '未命中动作/移动规则，纯旁白过渡')),
            });
            replyCount++;
            if (lastAct) {
                const def = SOLO_ACTION_CATALOG[lastAct.action] || {};
                if (def.thenState || lastAct.action === 'sitDown') lastAct.actor.soloState = def.thenState || 'sit';
            }
        }
    }

    // 聊天文本读不到时至少把地图顶部现有旁白演一遍
    if (!replyCount) {
        clearCues();
        const fallback = isHistorical ? cleanBeatText(messages.join(' ')).slice(0, 300) : sceneNarr;
        if (fallback) {
            pushStep({
                kind: 'narration',
                label: '旁白',
                caption: fallback.slice(0, 300),
                actors: current,
                duration: Math.min(durationNarrationMs(fallback, timing), timing.maxStepMs),
                roomId: (view && view.currentRoomId) || '',
            });
            replyCount++;
        }
    }

    // 收尾：回到本回合结束时的最终舞台（站位、姿势、双人动作、台词气泡）
    clearCues();
    pushStep({
        kind: 'final',
        label: '舞台',
        caption: isHistorical ? '历史轮次回放结束' : (sceneNarr || '本轮结束'),
        actors: finalActorsSnapshot,
        duration: 2600,
        roomId: (view && view.currentRoomId) || '',
        reason: pb.keepAutoPairInScript ? '收尾：恢复本回合结束时的最终舞台状态' : '收尾：恢复本轮结束站位与姿势（沙盘自动推断双人动作不强制回放）',
    }, true);

    const totalMs = steps.reduce((n, s) => n + (Number(s.duration) || 0), 0);
    return {
        ok: steps.length > 0,
        steps,
        total: steps.length,
        totalMs,
        hasMoves: moveCount > 0,
        hasReply: replyCount > 0,
        messageCount: messages.length,
    };
}

/* ───────────────────────── 舞台剧场：分镜解释、手动编辑与按轮次持久化 ───────────────────────── */

export const STORYBOARD_CAMERA_MODES = ['', 'auto', 'closeup', 'pair', 'room', 'fp'];

function deriveStepReason(step) {
    const s = step || {};
    if (s.kind === 'start') return s.label === '历史回放' ? '回放起点：保留当前布局站位' : '开场：保留本轮开始前的原站位与姿势';
    if (s.kind === 'final') return '收尾：恢复本回合结束时的最终舞台状态';
    const acts = Array.isArray(s.actors) ? s.actors : [];
    const paired = acts.filter(a => a.pairAction);
    if (paired.length >= 2) return `双人配对动作：${paired[0].pairAction}`;
    const acting = acts.filter(a => a.soloAction).map(a => `${a.name} ${a.soloAction}${a.soloLoop ? '（循环）' : ''}`);
    if (acting.length) return `当前动作：${acting.join('、')}`;
    if (s.speaker) return `${s.speaker} 说话（无额外动作指派）`;
    return '按原站位演绎旁白';
}

function clearActorPair(a) {
    if (!a) return;
    a.pairAction = '';
    a.pairRole = '';
    a.pairFm = '';
    a.pairPose = '';
}

/**
 * 统一推断某一步双人动作的默认 f/m 人选（UI 下拉默认显示与实际重放共用此函数，结果保证一致）。
 * 优先顺序：显式 fName/mName > 已指定其中一人（其同房搭档优先）> 指定 roomId 房内两人（按性别配）> 全局列表。
 */
export function inferPairActorsForStep(actors, opts = {}, cfg = {}) {
    const list = Array.isArray(actors) ? actors.filter(Boolean) : [];
    if (list.length < 2) return { fActor: null, mActor: null };
    const pairCfg = (cfg && cfg.map3d && cfg.map3d.pairAuto) || {};
    const maleSet = new Set((pairCfg.maleModels || []).map(String));
    const rolesMap = (pairCfg.roles && typeof pairCfg.roles === 'object') ? pairCfg.roles : {};
    const guessFm = (a) => {
        if (!a) return 'f';
        if (rolesMap[a.name] === 'm' || rolesMap[a.name] === 'f') return rolesMap[a.name];
        if (a.model && maleSet.has(String(a.model))) return 'm';
        return 'f';
    };
    const byName = n => (n ? list.find(a => a.name === n) : null) || null;
    let f = byName(opts.fName), m = byName(opts.mName);
    if (f && m && f !== m) return { fActor: f, mActor: m };

    const roomId = String(opts.roomId || '');
    let pool = roomId ? list.filter(a => String(a.roomId || '') === roomId) : [];
    if (pool.length < 2) pool = list;

    const anchor = f || m || byName(opts.actorName) || null;
    if (anchor) {
        const sameRoom = list.filter(a => a !== anchor && a.roomId === anchor.roomId);
        const inRoom = roomId ? list.filter(a => a !== anchor && String(a.roomId || '') === roomId) : [];
        const others = sameRoom.length ? sameRoom : (inRoom.length ? inRoom : list.filter(a => a !== anchor));
        const partner = byName(opts.partnerName);
        const other = (partner && partner !== anchor) ? partner : (others.find(a => guessFm(a) !== guessFm(anchor)) || others[0]);
        if (!other) return { fActor: null, mActor: null };
        if (anchor === m) { f = other; }
        else if (anchor === f) { m = other; }
        else if (guessFm(anchor) === 'm') { m = anchor; f = other; }
        else { f = anchor; m = other; }
    } else {
        const paired = pool.filter(a => a.pairAction);
        f = pool.find(a => a.pairFm === 'f' && paired.includes(a)) || pool.find(a => guessFm(a) === 'f') || pool[0];
        m = pool.find(a => a !== f && a.pairFm === 'm' && paired.includes(a)) || pool.find(a => a !== f && guessFm(a) === 'm') || pool.find(a => a !== f);
    }
    if (!f || !m || f === m) {
        f = f || pool[0]; m = m && m !== f ? m : pool.find(a => a !== f);
    }
    return { fActor: f || null, mActor: m || null };
}

function describeStoryboardEdit(edit) {
    const parts = [];
    if (edit.pairAction === '__none__') parts.push('结束双人动作');
    else if (edit.pairAction && edit.pairAction !== '__auto__') {
        parts.push(`双人动作→${(PAIR_VRMA_CATALOG[edit.pairAction] || {}).label || edit.pairAction}`);
    }
    if (edit.holdAction) parts.push('保持上一步动作');
    else if (edit.action === '__none__') parts.push(`清掉${edit.actorName ? ` ${edit.actorName}` : ''}的动作`);
    else if (edit.action && edit.action !== '__auto__') {
        const target = edit.actorName ? `${edit.actorName} ` : '';
        parts.push(`${target}动作→${(SOLO_ACTION_CATALOG[edit.action] || {}).label || edit.action}`);
    }
    if (edit.soloState && SOLO_STATE_CATALOG[edit.soloState]) parts.push(`底姿势→${SOLO_STATE_CATALOG[edit.soloState].label}`);
    if (edit.camera !== undefined && edit.camera !== null) {
        const cm = String(edit.camera);
        const label = ({ '': '跟随全局', auto: '智能跟拍', closeup: '角色特写', pair: '双人近景', room: '房间中景', fp: '第一人称' })[cm];
        if (label) parts.push(`镜头→${label}`);
    }
    if (Number.isFinite(Number(edit.durationMs))) parts.push(`时长→${(Number(edit.durationMs) / 1000).toFixed(1)}s`);
    if (typeof edit.caption === 'string') parts.push('改文案');
    if (typeof edit.speech === 'string') parts.push('改气泡');
    return parts.join(' · ');
}

/**
 * 把用户在分镜时间轴上的修改按顺序重放进整条时间线（纯函数，不改原 script）。
 * editsByIndex: { [stepIndex]: { actorName, action, holdAction, soloState, pairAction, fName, mName, camera, durationMs, caption, speech } }
 * 规则：
 *  - 位置与房间默认沿用原分镜快照（走位不被动作编辑打乱）；指定双人动作时把两人放进同一房间并清理同房第三人残留配对。
 *  - 用户选定一次双人动作后，后续步只要两人还在同一房间就持续播这一对，直到某一步显式选「结束双人动作」(__none__) 或两人分开。
 *  - 镜头 camera: '' 表示跟随舞台全局机位；其余 auto/closeup/pair/room/fp 覆盖本步机位。
 */
export function applyStoryboardEdits(script, editsByIndex = {}, cfg = {}) {
    const baseSteps = (script && Array.isArray(script.steps)) ? script.steps : [];
    if (!baseSteps.length) return { ...(script || {}), steps: [], totalMs: 0 };
    const pb = pbOf(cfg);
    const loopSet = new Set(Array.isArray(pb.loopSoloActions) ? pb.loopSoloActions : []);
    const pairCfg = (cfg && cfg.map3d && cfg.map3d.pairAuto) || {};
    const maleModels = new Set((Array.isArray(pairCfg.maleModels) ? pairCfg.maleModels : []).map(m => String(m)));
    const rolesMap = (pairCfg.roles && typeof pairCfg.roles === 'object') ? pairCfg.roles : {};
    const roomAnchors = (cfg && cfg.map3d && cfg.map3d.stage && cfg.map3d.stage.anchors) || {};
    const rooms = Array.isArray(cfg && cfg.rooms) ? cfg.rooms : [];
    const roomObjById = new Map(rooms.map(r => [String(r.id), r]));
    const edits = editsByIndex && typeof editsByIndex === 'object' ? editsByIndex : {};

    const guessFm = (a) => {
        if (!a) return 'f';
        if (rolesMap[a.name] === 'm' || rolesMap[a.name] === 'f') return rolesMap[a.name];
        if (a.model && maleModels.has(String(a.model))) return 'm';
        return 'f';
    };
    const findAnchorForPose = (roomId, pose) => {
        const room = roomObjById.get(String(roomId));
        const keys = [];
        if (room) {
            keys.push(String(room.scene || ''), String(room.id || ''));
            if (/主卧|父母卧室/.test(room.name || '')) keys.push('parents');
            else if (/我的卧室|峰儿/.test(room.name || '')) keys.push('mine');
            else if (/客厅/.test(room.name || '')) keys.push('living');
        }
        let list = null;
        for (const k of keys) { if (k && Array.isArray(roomAnchors[k])) { list = roomAnchors[k]; break; } }
        if (!list) list = roomAnchors.default || [];
        const types = pose === 'lie_close' ? ['bed', 'sofa'] : ['bed', 'sofa', 'chair'];
        return (list || []).find(a => a && types.includes(a.type)) || null;
    };
    const applyPairToList = (list, pairKey, fActor, mActor, targetRoomId) => {
        if (!fActor || !mActor || fActor === mActor) return;
        const def = PAIR_VRMA_CATALOG[pairKey] || {};
        const s = `${pairKey} ${def.label || ''}`;
        const pose = /lying|双躺|躺|kneel|跪/.test(s) ? 'lie_close' : (/sitting|坐/.test(s) ? 'sit_close' : 'stand_close');
        // 手动指定某对双人动作时，清掉全场其他残留 pairAction，确保 desiredPair 只命中这一对（不串到别的房间）
        for (const x of list) {
            if (x !== fActor && x !== mActor) {
                x.pairAction = '';
                x.pairFm = '';
                if (targetRoomId && x.roomId === targetRoomId) { x.pairRole = ''; x.pairPose = ''; }
            }
        }
        const tid = String(targetRoomId || fActor.roomId || '');
        for (const p of [fActor, mActor]) {
            const movedRoom = tid && p.roomId !== tid;
            if (tid) p.roomId = tid;
            if (movedRoom) { p.rx = 0.5; p.ry = 0.56; p.cover = ''; p.stageType = ''; }
            p.pairAction = pairKey;
            p.pairFm = p === fActor ? 'f' : 'm';
            p.pairRole = p === fActor ? 'front' : 'back';
            p.pairPose = pose;
            p.soloAction = ''; p.soloActionToken = ''; p.soloLoop = false;
        }
        mActor.rx = Number(fActor.rx) || 0.5;
        mActor.ry = Number(fActor.ry) || 0.6;
        const anc = findAnchorForPose(fActor.roomId, pose);
        if (anc) {
            fActor.rx = anc.rx; fActor.ry = anc.ry; fActor.stageType = anc.type || 'bed';
            mActor.stageType = fActor.stageType;
        } else if (pose !== 'stand_close') {
            const room = roomObjById.get(String(fActor.roomId));
            const sceneKey = room && String(room.scene || room.id || '');
            const sceneMap = { parents: 'bed', mine: 'bed', living: 'sofa', den: 'sofa' };
            const st = sceneMap[sceneKey] || '';
            if (st) { fActor.stageType = st; mActor.stageType = st; }
        }
    };

    let activePair = null; // { key, fName, mName }：用户手动指定后跨拍持续，直到显式结束或两人被剧情分开
    const lastSolo = new Map();
    const outSteps = baseSteps.map((base, i) => {
        const baseStep = base || {};
        const list = (Array.isArray(baseStep.actors) ? baseStep.actors : []).map(cloneActor);
        const edit = (edits[i] && typeof edits[i] === 'object') ? edits[i] : null;
        const out = { ...baseStep, actors: list, camera: baseStep.camera || '' };

        if (edit && edit.pairAction === '__none__') {
            for (const a of list) clearActorPair(a);
            activePair = null;
        } else if (edit && edit.pairAction && edit.pairAction !== '__auto__' && PAIR_VRMA_CATALOG[edit.pairAction]) {
            const key = edit.pairAction;
            const { fActor, mActor } = inferPairActorsForStep(list, {
                fName: edit.fName, mName: edit.mName,
                actorName: edit.actorName || baseStep.who || '', roomId: baseStep.roomId || '',
            }, cfg);
            if (fActor && mActor && fActor !== mActor) {
                applyPairToList(list, key, fActor, mActor, baseStep.roomId || fActor.roomId);
                activePair = { key, fName: fActor.name, mName: mActor.name };
            }
        } else if (activePair) {
            const fActor = list.find(a => a.name === activePair.fName);
            const mActor = list.find(a => a.name === activePair.mName);
            if (fActor && mActor && fActor.roomId === mActor.roomId) {
                applyPairToList(list, activePair.key, fActor, mActor, fActor.roomId);
            } else {
                activePair = null;
            }
        }

        // 单人动作与底姿势（双人动作已锁定的两人不再叠单人动作）
        if (edit) {
            if (edit.actorName) out.focusName = String(edit.actorName);
            let target = edit.actorName ? list.find(a => a.name === edit.actorName) : null;
            if (!target) {
                const leadName = baseStep.who || baseStep.speaker || '';
                target = leadName ? list.find(a => a.name === leadName) : null;
            }
            if (!target) {
                target = list.find(a => a.soloAction) || list[0];
            }
            if (edit.holdAction && target) {
                const prev = lastSolo.get(target.name);
                if (prev) {
                    target.soloAction = prev.soloAction;
                    target.soloActionToken = prev.soloActionToken;
                    target.soloLoop = prev.soloLoop;
                    target.soloState = prev.soloState;
                }
            } else if (edit.action && edit.action !== '__auto__' && target) {
                if (edit.action === '__none__') {
                    target.soloAction = ''; target.soloActionToken = ''; target.soloLoop = false;
                } else if (SOLO_ACTION_CATALOG[edit.action]) {
                    target.soloAction = edit.action;
                    target.soloActionExplicit = true;
                    target.soloActionToken = `edit:${i}:${edit.action}:${Number(edit.rev) || 0}`;
                    target.soloLoop = loopSet.has(edit.action);
                    const def = SOLO_ACTION_CATALOG[edit.action] || {};
                    if (def.thenState) target.soloState = def.thenState;
                }
            }
            if (edit.soloState && target && SOLO_STATE_CATALOG[edit.soloState]) target.soloState = edit.soloState;
            if (edit.camera !== undefined && edit.camera !== null && STORYBOARD_CAMERA_MODES.includes(String(edit.camera))) {
                out.camera = String(edit.camera);
            }
            if (Number.isFinite(Number(edit.durationMs))) {
                out.duration = Math.max(300, Math.min(60000, Math.round(Number(edit.durationMs))));
            }
            if (typeof edit.caption === 'string') {
                out.caption = edit.caption;
                if (edit.speech === undefined) {
                    const mQ = /[“"「]([\s\S]+?)[”"」]/.exec(edit.caption);
                    const spkCap = mQ ? mQ[1] : edit.caption.replace(/^[^：:]{1,12}[：:]/, '');
                    const spkActor = (out.speaker && list.find(a => a.name === out.speaker)) || (mQ && target);
                    if (spkActor) { spkActor.speech = spkCap.slice(0, 80); out.speech = spkActor.speech; }
                }
            }
            if (typeof edit.speech === 'string') {
                const spk = (out.speaker && list.find(a => a.name === out.speaker)) || target;
                if (spk) { spk.speech = edit.speech.slice(0, 80); out.speech = spk.speech; }
            }
        }

        const hasUserEdit = !!(edit && (describeStoryboardEdit(edit) || edit.rev));
        if (hasUserEdit) {
            out.baseReason = baseStep.reason || deriveStepReason(baseStep);
            out.reason = '手动修改：' + describeStoryboardEdit(edit);
            out.edited = true;
        } else if (edit && edit.holdAction) {
            out.reason = '手动设置：保持上一步动作与姿势';
            out.edited = true;
        } else if (!out.reason) {
            out.reason = deriveStepReason(out);
        }

        lastSolo.clear();
        for (const a of list) {
            lastSolo.set(a.name, { soloAction: a.soloAction || '', soloActionToken: a.soloActionToken || '', soloLoop: !!a.soloLoop, soloState: a.soloState || '' });
        }
        return out;
    });

    return {
        ...script,
        steps: outSteps,
        total: outSteps.length,
        totalMs: outSteps.reduce((n, s) => n + (Number(s.duration) || 0), 0),
        editedCount: outSteps.filter(s => s.edited).length,
    };
}

export function storyboardFingerprint(script) {
    const steps = (script && Array.isArray(script.steps)) ? script.steps : [];
    const text = [steps.length, ...[0, 1, 2, steps.length - 1].map(i => (steps[i] && steps[i].caption) || '')].join('|');
    let h = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return `sb_${(h >>> 0).toString(16)}_${steps.length}`;
}

const STORYBOARD_STORE_KEY = 'yy_map3d_storyboard_v1';
const STORYBOARD_MAX_ROUNDS = 20;

function defaultStorage() {
    try { return globalThis.localStorage || null; } catch (_) { return null; }
}
function readStoryboardStore(storage) {
    const st = storage || defaultStorage();
    if (!st) return {};
    try {
        const raw = st.getItem(STORYBOARD_STORE_KEY);
        if (!raw) return {};
        const obj = JSON.parse(raw);
        return obj && typeof obj === 'object' && !Array.isArray(obj) ? obj : {};
    } catch (_) { return {}; }
}
function writeStoryboardStore(obj, storage) {
    const st = storage || defaultStorage();
    if (!st) return false;
    try { st.setItem(STORYBOARD_STORE_KEY, JSON.stringify(obj)); return true; } catch (_) { return false; }
}

export function loadStoryboardEdits(fp, storage) {
    if (!fp) return {};
    const all = readStoryboardStore(storage);
    const item = all[fp];
    return item && item.edits && typeof item.edits === 'object' ? { ...item.edits } : {};
}

export function saveStoryboardEdits(fp, edits, storage) {
    if (!fp) return false;
    const clean = {};
    if (edits && typeof edits === 'object') {
        for (const [k, v] of Object.entries(edits)) {
            if (!v || typeof v !== 'object' || !Object.keys(v).length) continue;
            clean[String(Number(k))] = { ...v };
        }
    }
    const all = readStoryboardStore(storage);
    if (!Object.keys(clean).length) {
        if (!all[fp]) return true;
        delete all[fp];
        return writeStoryboardStore(all, storage);
    }
    const next = { ...all, [fp]: { edits: clean, updatedAt: Date.now() } };
    const keys = Object.keys(next).sort((a, b) => Number(next[b].updatedAt || 0) - Number(next[a].updatedAt || 0));
    for (const k of keys.slice(STORYBOARD_MAX_ROUNDS)) delete next[k];
    return writeStoryboardStore(next, storage);
}

export function clearStoryboardEdits(fp, storage) {
    return saveStoryboardEdits(fp, {}, storage);
}
