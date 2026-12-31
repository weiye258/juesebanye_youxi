'use strict';

// 扮演模式回合策略（纯函数 + 显式状态写入，前后端与本地引擎打包共用）：
// 1. 程序锁定本拍唯一发言角色（玩家点名优先，其次手动指定，否则在清醒在场角色里轮转）；
// 2. 玩家明确说出的「XX 睡着了 / XX 离开了 / XX 醒了 / XX 回来了」事实优先于模型上一拍预告；
// 3. 以指定角色视角重写历史角色归属，杜绝「该王秀兰回、王建国乱入」。

const presets = require('./prompt-presets');

function normName(v) {
    return String(v || '').trim();
}

// 生成角色名别名（全名 + 长度 ≥ 2 的去姓短名），避免歧义短名误匹配
function aliasListFor(name, allNames) {
    const full = normName(name);
    const out = new Set();
    if (full) out.add(full);
    if (full.length >= 3) {
        const short = full.slice(-2);
        const conflicts = allNames.some(other => other !== full && normName(other).endsWith(short));
        if (!conflicts) out.add(short);
    }
    return Array.from(out).sort((a, b) => b.length - a.length);
}

function playerAliases(state) {
    const set = new Set();
    if (state && state.playerName) set.add(normName(state.playerName));
    try {
        const userName = state && state.userName;
        if (userName) set.add(normName(userName));
    } catch (_) { /* ignore */ }
    return set;
}

function collectCandidateNames(state, history) {
    const names = new Set();
    const push = (v) => { const n = normName(v); if (n) names.add(n); };
    if (state && state.roster && Array.isArray(state.roster.members)) {
        for (const m of state.roster.members) push(m && m.name);
    }
    if (state && state.hud && Array.isArray(state.hud.chars)) {
        for (const c of state.hud.chars) push(c && c.name);
    }
    if (state && Array.isArray(state.party)) for (const p of state.party) push(p && p.name);
    // 玩家消息的发言者名字排除掉；同时排除明显的旁白 / 主持人 / 系统名
    const nonChar = new Set(['旁白', '主持人', '系统', 'GM', 'gm', '旁白君']);
    const userNames = new Set();
    if (Array.isArray(history)) {
        for (const m of history) {
            if (m && (m.is_user || String(m.role || '').toLowerCase() === 'user')) {
                const n = normName(m.name);
                if (n) userNames.add(n);
            }
        }
    }
    const pNames = playerAliases(state);
    const clean = Array.from(names).filter(n => !nonChar.has(n) && !userNames.has(n) && !pNames.has(n));
    // 若 hud.chars / npcs 混进了非参演 NPC 而 roster 有明确名单，单聊时以 roster + hud.chars 合并为准（不强行裁掉 NPC，保留创意角色）
    return clean;
}

function findMentionInText(text, name, allNames) {
    const aliases = aliasListFor(name, allNames);
    for (const a of aliases) {
        const idx = String(text || '').lastIndexOf(a);
        if (idx >= 0) return idx + a.length;
    }
    return -1;
}

// 从玩家文本中抽取「谁睡着/谁离开/谁醒/谁回来」的显式事实
function extractPresenceFacts(text, candidates, playerName) {
    const src = String(text || '');
    if (!src.trim()) return {};
    const facts = {};
    const clauses = src.split(/[，。；;！!？?\n]+/).map(s => s.trim()).filter(Boolean);
    let lastMentioned = '';
    for (const clause of clauses) {
        // 找出本句里每个角色名的出现位置（取最后一次出现的位置作为「主语后谓语」起点）
        const pos = [];
        for (const name of candidates) {
            let best = -1;
            for (const alias of aliasListFor(name, candidates)) {
                const p = clause.lastIndexOf(alias);
                if (p >= 0) best = Math.max(best, p + alias.length);
            }
            if (best >= 0) pos.push({ name, end: best });
        }
        pos.sort((a, b) => a.end - b.end);
        let segments = pos.map((p, i) => ({
            name: p.name,
            text: clause.slice(p.end, i + 1 < pos.length ? pos[i + 1].end - 2 : clause.length),
        }));
        // 如果分句没有明确角色名，但出现了代词「他睡着了 / 她走了 / 他不在」等，绑定到上一分句最后提到的角色
        if (!segments.length && lastMentioned && /(他|她|TA|ta)/.test(clause) && /(睡着|睡了|睡了|走了|离开|不在|醒|回来)/.test(clause)) {
            // 只有代词后面紧跟状态词、或代词前没人名时才套用（简单保护：分句以代词/「叫」开头，或长度较短）
            if (/^(他|她|TA|ta|叫|让|把)/.test(clause) || clause.length <= 10) {
                segments = [{ name: lastMentioned, text: clause }];
            }
        }
        for (const s of segments) {
            const seg = s.text;
            const f = {};
            if (/(睡着|睡了|入睡|熟睡|睡熟|鼾声|呼呼大睡)/.test(seg) && !/(没睡|没睡着|未睡|装睡|假睡|难睡|失眠|睡不着|没有睡)/.test(seg)) {
                f.asleep = true;
            }
            if (/(醒了|醒来|睡醒|醒转|叫醒|吵醒|叫醒了|弄醒)/.test(seg) && !/(没醒|没叫醒|未醒|叫不醒)/.test(seg)) {
                f.asleep = false;
            }
            if (/(离开|走了|出门了|出去了|不在家|不在场|不在屋里|不在这|没来|躲起来)/.test(seg) && !/(没走|没有走|没离开|未离开)/.test(seg)) {
                f.present = false;
            }
            if (/^(回了|回来了|来了|到场|出现了|进屋了)/.test(seg) || /(已经回来|赶回来|回到了)/.test(seg)) {
                f.present = true;
            }
            if (Object.keys(f).length) {
                f.evidence = clause.slice(0, 60);
                facts[s.name] = Object.assign({}, facts[s.name] || {}, f);
            }
        }
        if (pos.length) lastMentioned = pos[pos.length - 1].name;
    }
    void playerName;
    return facts;
}

function isBlockedFromSpeaking(state, name) {
    const facts = (state && state.presenceFacts) || {};
    const f = facts[name];
    if (f) {
        if (f.asleep === true) return '睡着了';
        if (f.present === false) return '不在场 / 已离开';
    }
    const c = state && state.hud && Array.isArray(state.hud.chars) ? state.hud.chars.find(x => x && x.name === name) : null;
    if (c) {
        if (c.asleep === true) return '睡着了';
        if (c.present === false) return '不在场 / 已离开';
    }
    return '';
}

function applyPresenceFactsToState(state, facts) {
    if (!state || !facts || typeof facts !== 'object') return [];
    if (!state.presenceFacts || typeof state.presenceFacts !== 'object') state.presenceFacts = {};
    if (!Array.isArray(state.hud.chars)) state.hud.chars = [];
    const changed = [];
    for (const [name, f] of Object.entries(facts)) {
        if (!name || !f || typeof f !== 'object') continue;
        const prev = state.presenceFacts[name] || {};
        const next = Object.assign({}, prev);
        if (f.asleep === true || f.asleep === false) next.asleep = f.asleep;
        if (f.present === true || f.present === false) next.present = f.present;
        if (next.asleep === true) next.present = true; // 睡着的在家/在场，只是不能醒来行动（除非玩家指定）
        next.evidence = String(f.evidence || prev.evidence || '').slice(0, 120);
        next.updatedAt = new Date().toISOString();
        state.presenceFacts[name] = next;
        // 同步到 HUD 角色追踪，使地图与感知卡一致
        let c = state.hud.chars.find(x => x && x.name === name);
        if (!c) {
            c = { name, location: '', mood: '', outfit: '', present: true, note: '' };
            state.hud.chars.push(c);
        }
        if (typeof next.asleep === 'boolean') c.asleep = next.asleep;
        if (typeof next.present === 'boolean') c.present = next.present;
        changed.push(name);
    }
    return changed;
}

function resolveNextSpeaker(state, opts = {}) {
    const history = Array.isArray(opts.history) ? opts.history : [];
    const candidates = collectCandidateNames(state, history);
    const allKnown = Array.from(new Set([...candidates, ...Object.keys((state && state.presenceFacts) || {})])).filter(Boolean);
    const blocked = [];
    const available = [];
    for (const name of allKnown) {
        const why = isBlockedFromSpeaking(state, name);
        if (why) blocked.push({ name, reason: why });
        else available.push(name);
    }
    // 候选顺序稳定：优先按 roster / candidates 的出场顺序，而不是 presenceFacts 键顺序
    const orderedAvailable = [
        ...candidates.filter(n => available.includes(n)),
        ...available.filter(n => !candidates.includes(n)),
    ];

    let speaker = '';
    let reason = '';
    const preferred = normName(opts.preferredName);
    const lastUserText = String(opts.lastUserText || '');

    // 1) 玩家最新话里明确点名（@名字 或 句中叫名字）
    if (lastUserText) {
        const atMatch = lastUserText.match(/@([^\s@，。；;！!？?]+)/);
        if (atMatch) {
            const hit = orderedAvailable.find(n => aliasListFor(n, allKnown).some(a => atMatch[1].includes(a) || a.includes(atMatch[1])));
            if (hit) { speaker = hit; reason = '玩家 @ 点名'; }
        }
        if (!speaker) {
            let best = null;
            for (const n of orderedAvailable) {
                const endIdx = findMentionInText(lastUserText, n, allKnown);
                if (endIdx >= 0) {
                    const tail = lastUserText.slice(endIdx, endIdx + 8);
                    const directAddress = /^(你|说|呢|在吗|别|快|来|怎么|干什么|干嘛|喂)/.test(tail) ? 2 : 1;
                    const score = endIdx + directAddress * 10000; // 点名称呼（名字+你/说/呢）权重最高，否则取最后提到的
                    if (!best || score > best.score) best = { name: n, score };
                }
            }
            if (best) { speaker = best.name; reason = '玩家提到该角色'; }
        }
        // 玩家点名了一个正睡着的人但没说要叫醒他：提示并锁给其他在场的人？不——尊重玩家锁定，但由前端提示；这里仍按程序优先级只从可行动里选。
    }

    // 2) 手动指定（界面下拉框 / 参数传入）
    if (!speaker && preferred && orderedAvailable.includes(preferred)) {
        speaker = preferred;
        reason = '指定发言角色';
    }

    // 3) 自动轮转（上次发言者后面一位在场清醒角色）
    if (!speaker && orderedAvailable.length) {
        let lastSpeaker = '';
        for (let i = history.length - 1; i >= 0; i--) {
            const m = history[i];
            if (!m || m.is_user || m.is_system) continue;
            const role = String(m.role || '').toLowerCase();
            if (role === 'assistant' || role === '') {
                const nm = normName(m.name || (m.content && typeof m.content === 'string' ? '' : ''));
                if (nm && orderedAvailable.includes(nm)) { lastSpeaker = nm; break; }
            }
        }
        if (lastSpeaker) {
            const idx = orderedAvailable.indexOf(lastSpeaker);
            speaker = orderedAvailable[(idx + 1) % orderedAvailable.length];
            reason = '按在场顺序轮换';
        } else {
            speaker = orderedAvailable[0];
            reason = '首位在场角色';
        }
    }

    return { speaker, reason, available: orderedAvailable, blocked };
}

function buildSpeakerLockBlock(speaker, blocked, userName) {
    const forbidden = Array.isArray(blocked) && blocked.length
        ? blocked.map(b => `${b.name}（${b.reason}）`).join('、')
        : '无（其余参演角色均在场清醒，但本拍只准当前锁定角色说话，其他角色也不要插嘴接话）';
    // 其他在场未锁定的角色也不能本拍接话——在模板里已写明「只准唯一锁定角色」，forbidden 再单独强调睡着/不在场者
    return presets.tpl('roleplaySpeakerLock', {
        speaker,
        user: userName || '玩家',
        forbidden,
    });
}

// 把过滤后的聊天历史改写为「以 speaker 为唯一 assistant 视角」的对话序列
function rewriteHistoryForSpeaker(history, speaker, playerName) {
    if (!Array.isArray(history)) return undefined;
    const out = [];
    const pName = playerName || '玩家';
    for (const m of history) {
        if (!m) continue;
        const role = String(m.role || '').toLowerCase();
        const content = String(m.content ?? m.mes ?? '').trim();
        if (!content) continue;
        if (role === 'system' || m.is_system) {
            out.push({ role: 'system', content });
            continue;
        }
        if (m.is_user || role === 'user') {
            const nm = String(m.name || '').trim();
            const prefix = nm && nm !== pName && nm !== 'user' ? `【${nm}】` : `【${pName}】`;
            out.push({ role: 'user', name: nm || undefined, content: content.startsWith('【') ? content : `${prefix}${content}` });
            continue;
        }
        // assistant（其他角色 / 旁白）
        const metaNm = (m.extra && (m.extra.mariCharacter || (m.extra.mariTurn && m.extra.mariTurn.speaker))) || '';
        const nm = String(metaNm || m.name || '').trim();
        const effective = nm;
        if (effective === speaker || nm === speaker) {
            out.push({ role: 'assistant', name: speaker, content });
        } else {
            out.push({ role: 'user', content: `【${nm || '场景旁白'}】${content}` });
        }
    }
    return out;
}

module.exports = {
    aliasListFor,
    collectCandidateNames,
    extractPresenceFacts,
    applyPresenceFactsToState,
    isBlockedFromSpeaking,
    resolveNextSpeaker,
    buildSpeakerLockBlock,
    rewriteHistoryForSpeaker,
};
