'use strict';

const rulesets = require('./rulesets');
const stateUtil = require('./state');
const hud = require('./hud');
const perception = require('./perception');
const ruleEngine = require('./ruleEngine');
const presets = require('./prompt-presets');
const widgetTree = require('./widget-tree');

// 所有大段提示词都从 prompt-presets.js 读取（默认中文；设置页可改、可落盘、立即生效）。
const P = (key) => presets.get(key);

const SPEAKER_LINE_RULES = P('speakerLines');

function speakerLinesBlock(state) {
    if (state && state.speakerLines === false) return '';
    const custom = state && state.speakerLineRules ? String(state.speakerLineRules).trim() : '';
    return custom || P('speakerLines');
}

function hostDirectorWidget(state) {
    const widgets = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
    return widgets.find(w => w && w.type === 'host_director' && w.enabled !== false) || null;
}

function hostSupportScopeList(cfg) {
    return String((cfg && cfg.supportScope) || '').split(/[,，、\s]+/).map(s => s.trim()).filter(Boolean);
}

function hostCharCamps(cfg) {
    return (cfg && cfg.charCamps && typeof cfg.charCamps === 'object') ? cfg.charCamps : {};
}

function hostTrim(v) { return String(v == null ? '' : v).trim(); }

// 动态配角识别（默认开启，可在「下一拍调度」控件里关掉）：
// 副主持不必预先绑定配角名单——地图/在场角色里凡是不属于主阵营的（模型临时编出来的街坊、路人、店家等），
// 轮到他们接话时自动交给配角主持；主角团（群聊登场角色 / 阵营标了主阵营）仍归主主持。
const HOST_NON_CHAR_NAMES = new Set(['旁白', 'narrator', '系统', 'system', '玩家', '我', '你', '大家', '众人', '无', '—', '-', '所有人']);

function hostRosterNameSet(state) {
    const set = new Set();
    const members = (state && state.roster && Array.isArray(state.roster.members)) ? state.roster.members : [];
    for (const m of members) {
        const n = hostTrim(m && m.name);
        if (n) set.add(n);
    }
    return set;
}

function hostMainCampNameSet(state, cfg) {
    const camps = hostCharCamps(cfg);
    const set = new Set();
    for (const n of Object.keys(camps)) {
        const c = hostTrim(camps[n]);
        if (c === 'main' || c === '主阵营') set.add(n);
    }
    // 群聊登场角色默认是主阵营（除非阵营明确标成配角）；没有阵营字段的老存档也按主阵营算
    for (const n of hostRosterNameSet(state)) {
        const c = hostTrim(camps[n]);
        if (c !== 'support' && c !== '配角阵营') set.add(n);
    }
    return set;
}

function hostIsDynamicSupportOn(cfg) {
    return !(cfg && cfg.supportDynamic === false);
}

function hostIsDynamicSupport(state, cfg, name) {
    if (!hostIsDynamicSupportOn(cfg)) return false;
    const n = hostTrim(name);
    if (!n) return false;
    const camps = hostCharCamps(cfg);
    const camp = hostTrim(camps[n]);
    if (camp === 'main' || camp === '主阵营') return false;
    if (camp === 'support' || camp === '配角阵营') return true;
    if (hostSupportScopeList(cfg).includes(n)) return true;
    const supportHost = hostTrim(cfg.supportHostName) || '配角主持';
    const mainHost = hostTrim(cfg.mainHostName) || '主主持';
    const player = hostTrim(state && state.playerName);
    if (n === supportHost || n === mainHost || n === player) return false;
    if (HOST_NON_CHAR_NAMES.has(n)) return false;
    const mainCamp = hostMainCampNameSet(state, cfg);
    if (mainCamp.has(n)) return false;
    // 剩下的（不在主阵营 / 未入群聊角色表的临时配角）自动归配角主持
    return true;
}

function hostDirectorIsSupport(cfg, name, state) {
    const n = hostTrim(name);
    if (!n) return false;
    if (n === (hostTrim(cfg && cfg.supportHostName) || '配角主持')) return true;
    if (hostSupportScopeList(cfg).includes(n)) return true;
    const camps = hostCharCamps(cfg);
    const camp = hostTrim(camps[n]);
    if (camp === 'support' || camp === '配角阵营') return true;
    if (state && hostIsDynamicSupport(state, cfg, n)) return true;
    return false;
}

// 本拍在地图/在场数据里检测到的配角（供提示词与配角聊天上下文用）。
// 只取「当前在场」的角色（hud.chars 里 present !== false），且不属于主阵营；若本拍锁定的接话人本身就是配角但还没进地图，也补进来。
function hostDetectedSupportActors(state, cfg) {
    const out = [];
    const seen = new Set();
    const player = hostTrim(state && state.playerName);
    const mainHost = hostTrim(cfg && cfg.mainHostName) || '主主持';
    const supportHost = hostTrim(cfg && cfg.supportHostName) || '配角主持';
    const camps = hostCharCamps(cfg);
    const mainCamp = hostMainCampNameSet(state, cfg);
    const scope = hostSupportScopeList(cfg);
    const dynamicOn = hostIsDynamicSupportOn(cfg);
    const pick = c => ({
        name: hostTrim(c.name),
        room: hostTrim(c.location),
        mood: hostTrim(c.mood),
        look: hostTrim(c.look),
        outfit: hostTrim(c.outfit),
        thinks: hostTrim(c.thinks),
        present: c.present !== false,
        source: 'map',
    });
    const add = a => {
        if (!a || !a.name || seen.has(a.name)) return;
        seen.add(a.name);
        out.push(a);
    };
    const chars = (state && state.hud && Array.isArray(state.hud.chars)) ? state.hud.chars : [];
    for (const c of chars) {
        const n = hostTrim(c && c.name);
        if (!n || n === player || n === mainHost || n === supportHost) continue;
        if (c.present === false) continue;
        if (HOST_NON_CHAR_NAMES.has(n)) continue;
        const camp = hostTrim(camps[n]);
        if (camp === 'main' || camp === '主阵营') continue;
        const explicit = camp === 'support' || camp === '配角阵营' || scope.includes(n);
        if (!explicit && !dynamicOn) continue;
        if (!explicit && mainCamp.has(n)) continue;
        add(pick(c));
    }
    const next = hostTrim(state && state.active && state.active.nextSpeaker);
    if (next && !seen.has(next) && hostDirectorIsSupport(cfg, next, state)) {
        const hc = chars.find(c => c && hostTrim(c.name) === next);
        if (hc) add(pick(hc));
        else add({ name: next, room: '', mood: '', look: '', outfit: '', thinks: '', present: true, source: 'next' });
    }
    return out;
}

// 当前这一拍实际接话的主持人（用于写入消息署名 + 提示词）。
function currentHostInfo(state) {
    const widget = hostDirectorWidget(state);
    if (!widget) return null;
    const cfg = (widget.config && typeof widget.config === 'object') ? widget.config : {};
    if (cfg.hostControl === false) return null;
    const next = hostTrim(state.active && state.active.nextSpeaker);
    const isSupport = hostDirectorIsSupport(cfg, next, state);
    const name = String((isSupport ? cfg.supportHostName : cfg.mainHostName) || (isSupport ? '配角主持' : '主主持')).trim();
    const prompt = String((isSupport ? cfg.supportHostPrompt : cfg.mainHostPrompt) || '').trim();
    const detected = hostDetectedSupportActors(state, cfg);
    return { name, prompt, isSupport, next, cfg, scope: String(cfg.supportScope || '').trim(), detected };
}

// 解析一条配角历史聊天（只取该角色自己的发言，不把别人的秘密带进来）
function hostPlainLine(s) {
    return String(s == null ? '' : s)
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
        .replace(/[ \t]+/g, ' ')
        .trim();
}

function hostActorChatLines(history, name, maxChars) {
    const n = hostTrim(name);
    if (!n || !Array.isArray(history)) return '';
    const prefixes = [`[${n}]`, `[${n} `, `【${n}】`, `${n}:`, `${n}：`, `${n} `];
    const out = [];
    for (const m of history) {
        if (!m) continue;
        if (m.is_user || m.role === 'user') continue;
        const raw = typeof m.content === 'string' ? m.content : (typeof m.mes === 'string' ? m.mes : '');
        if (!raw) continue;
        const mname = hostTrim(m.name || m.speaker);
        if (mname === n) {
            const txt = hostPlainLine(raw);
            if (txt) out.push(txt);
            continue;
        }
        for (const ln0 of String(raw).split(/\r?\n/)) {
            const ln = hostPlainLine(ln0);
            if (!ln) continue;
            if (!prefixes.some(p => ln.startsWith(p))) continue;
            // 跳过纯标签行（[char ...] / [next ...] 等）
            if (/^\[(?:next|char|presence|time|widget|stage|choice)\b/i.test(ln)) continue;
            out.push(ln);
        }
    }
    let text = out.join('\n');
    if (maxChars > 0 && text.length > maxChars) text = text.slice(-maxChars);
    return text;
}

function buildSupportContextBlock(state, opts = {}) {
    const widget = hostDirectorWidget(state);
    if (!widget) return '';
    const cfg = (widget.config && typeof widget.config === 'object') ? widget.config : {};
    if (cfg.hostControl === false) return '';
    if (cfg.supportChatContext === false) return '';
    const info = currentHostInfo(state);
    if (!info || !info.isSupport) return '';
    const actors = Array.isArray(info.detected) ? info.detected.slice() : [];
    if (!actors.length) return '';
    const next = hostTrim(info.next);
    actors.sort((a, b) => (a.name === next ? -1 : 0) - (b.name === next ? -1 : 0));
    const maxActors = Math.max(1, Math.min(6, Math.round(Number(cfg.supportChatActors) || 4)));
    const maxChars = Math.max(200, Math.min(4000, Math.round(Number(cfg.supportChatMaxChars) || 1200)));
    const history = Array.isArray(opts && opts.history) ? opts.history : [];
    const picked = actors.slice(0, maxActors);
    const lines = ['<support_context>'];
    lines.push(`【配角聊天上下文】本拍由配角主持「${info.name}」接手下列在地图/在场检测到的配角（不要求预先绑定名单）：${picked.map(a => `${a.name}${a.room ? `（${a.room}）` : ''}`).join('、')}。`);
    lines.push('下面只记录这些配角自己的状态与历史聊天，用来保持人设、口吻和记忆连续；不要把配角私下知道的事写成主阵营角色已经知道。');
    for (const a of picked) {
        lines.push(`—— 配角「${a.name}」——`);
        const meta = [];
        if (a.room) meta.push(`位置：${a.room}`);
        if (a.mood) meta.push(`心情：${a.mood}`);
        if (a.look) meta.push(`状态：${a.look}`);
        if (a.outfit) meta.push(`衣着：${a.outfit}`);
        if (a.thinks) meta.push(`内心：${a.thinks}`);
        if (meta.length) lines.push(`当前状态：${meta.join('｜')}`);
        const chat = hostActorChatLines(history, a.name, maxChars);
        if (chat) lines.push(`历史聊天节选：\n${chat}`);
        else lines.push('历史聊天节选：（暂无该配角的历史聊天，按当前场景自然演绎）');
    }
    lines.push('</support_context>');
    return lines.join('\n');
}

const HOST_LOCK_PROMPT_DEFAULT = '【本拍硬锁定】本拍唯一允许接话和行动的角色是「{{next}}」。本拍只写玩家本轮输入的动作，以及「{{next}}」的台词、动作与神态；其他角色一律不得新增台词、动作、心理、进场、靠近、递东西或打断，只能保持上一拍的位置与状态，即使同处一室也只作为静止背景。玩家本轮明确说某人已经睡着、离开、不在场时，这句话就是既成事实，优先级高于上一拍的任何预告（例如“马上端面过来”这类尚未发生的事一律作废）：不得让他醒来、出现、进屋、出声或被选为下一拍，并写 [presence: who="角色名" present="no"] 记录；只有玩家明确叫醒 / 召回才能再出场。';

function ownerIsSupport(owner, cfg) {
    const o = String(owner || '').trim();
    const support = String(cfg.supportHostName || '配角主持').trim();
    return o === support || o === '配角主持' || o === '副主持' || o.startsWith('配角');
}

// 按控件归属过滤：主主持只带自己名下的控件，配角主持只带配角名下的控件；没填归属默认算主主持。
function hudWidgetsForHost(state) {
    const widgets = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
    const info = currentHostInfo(state);
    if (!info) return widgets;
    return widgets.filter(w => {
        if (!w || w.type === 'host_director') return false;
        // 子控件自己没填归属时跟随最近父控件的归属主持人
        const owner = widgetTree.effectiveWidgetOwner(widgets, w);
        if (!owner) return !info.isSupport;
        const isSup = ownerIsSupport(owner, info.cfg);
        return info.isSupport ? isSup : !isSup;
    });
}

function hostDirectorBlock(state) {
    const info = currentHostInfo(state);
    if (!info) return '';
    const cfg = info.cfg;
    const lines = [];
    const detected = Array.isArray(info.detected) ? info.detected : [];
    const detectedNames = detected.map(a => a.name);
    const dynamicOn = hostIsDynamicSupportOn(cfg);
    lines.push('<host_director>');
    const scopeDisplay = info.scope || (detectedNames.length ? detectedNames.join('、') : info.name);
    lines.push(`本拍主持人：${info.name}${info.isSupport ? '（配角主持，仅本次有发言资格，范围为：' + scopeDisplay + '）' : '（主主持）'}`);
    if (info.next) lines.push(`上一拍调度已指定本拍接话 / 行动对象：${info.next}`);
    if (info.prompt) lines.push(`主持人提示词：\n${info.prompt.slice(0, 3000)}`);
    const main = String(cfg.mainHostName || '主主持').trim();
    const support = String(cfg.supportHostName || '配角主持').trim();
    lines.push(`主持人分工：主主持「${main}」负责主线与大部分剧情；配角主持「${support}」负责配角范围（${info.scope || '未配置'}），只在轮到这些角色接话时由本拍临时获得发言资格。${dynamicOn ? '未预先写入名单的临时配角由地图/在场自动检测，轮到他们时同样交给配角主持接手。' : ''}`);
    const camps = (cfg.charCamps && typeof cfg.charCamps === 'object') ? cfg.charCamps : {};
    const mainCamp = Object.keys(camps).filter(n => camps[n] === 'main' || camps[n] === '主阵营');
    const supportCamp = Object.keys(camps).filter(n => camps[n] === 'support' || camps[n] === '配角阵营');
    if (mainCamp.length || supportCamp.length) {
        lines.push(`阵营分开（不要混用两边的角色与信息）：主阵营「${main}」：${mainCamp.join('、') || '无'}；配角阵营「${support}」：${supportCamp.join('、') || '无'}。`);
    }
    if (detected.length) {
        lines.push(`地图/在场检测到的配角（未归主阵营，不需预先绑定名单）：${detected.map(a => `${a.name}${a.room ? `（${a.room}）` : ''}`).join('、')}。轮到他们接话时由配角主持「${support}」接手，不在主主持笔下代写。`);
    }
    const scopeNames = String(cfg.supportScope || '').split(/[,，、\s]+/).map(s => s.trim()).filter(Boolean);
    const allowed = [...new Set(info.isSupport ? [...scopeNames, ...supportCamp, ...detectedNames] : mainCamp)];
    if (info.isSupport && allowed.length) {
        lines.push(`【配角主持本拍资格】只允许写负责范围内的角色：${allowed.join('、')}。严禁代写范围外角色（如主阵营角色）的台词、动作、神态或心理；范围外角色即使同处一室，也只能作为静止背景，本拍不能让他们开口、做新动作、靠近、递东西或打断。`);
    } else if (!info.isSupport && allowed.length) {
        lines.push(`【主主持本拍范围】主写主阵营角色：${allowed.join('、')}。配角阵营角色（${supportCamp.join('、') || '未配置'}）不归主主持代笔：严禁写他们的台词、动作、神态、心理，也不要安排他们进屋、靠近、递东西、开口或打断本拍；他们只能保持上一拍的位置与状态。除非玩家本回合明确点名召见某个配角，否则本拍不能让他出场。`);
    }
    if (!info.isSupport && detectedNames.length) {
        lines.push(`【主主持本拍范围·动态配角】地图/在场检测到的配角：${detectedNames.join('、')} 由配角主持「${support}」负责；本拍不归主主持代笔，严禁写他们的台词、动作、神态或心理，也不要让他们开口、做新动作、靠近、递东西或打断（只能保持上一拍的位置与状态）。除非玩家本回合明确点名召见某个配角。`);
    }
    if (info.next) {
        const lockPrompt = String(cfg.lockPrompt || '').trim() || HOST_LOCK_PROMPT_DEFAULT;
        lines.push(lockPrompt.split('{{next}}').join(info.next));
    } else {
        lines.push('【玩家输入优先】玩家本轮明确说出的既成事实（某人已经睡着、离开、不在场、正在别处忙）优先于上一拍预告；不得为了制造冲突让已睡着 / 离开的角色本拍醒来、进屋、接话或被选为下一拍。');
    }
    lines.push('台词与动作约定：角色自己的台词、动作、神态打包写在同一个台词段里（如 `[角色名] [main] [表情]: 动作/神态 + “台词”`），程序会把这一段归到该角色名下；其余场景叙述、旁白与未归属角色的内容交给主持人。');
    const nextPrompt = String(cfg.nextPrompt || '').trim() || '结合当前剧情、在场角色、控件状态与事件触发信息，判断下一拍由谁接话 / 谁行动；回合结尾单独写一个 [next: 角色名] 标签（只写一个名字）。';
    lines.push(`下一拍调度：\n${nextPrompt.slice(0, 2000)}`);
    lines.push('</host_director>');
    return lines.join('\n');
}

function normalizeHeat(state) {
    const heat = String((state.world && state.world.heat) || '').toLowerCase();
    if (['plain', 'warm', 'adult', 'intense'].includes(heat)) return heat;
    const rating = String((state.world && state.world.rating) || '').toLowerCase();
    return rating === 'sfw' ? 'warm' : 'adult';
}

function ratingBlock(state) {
    const heat = normalizeHeat(state);
    const nsfw = heat === 'adult' || heat === 'intense';
    const parts = [nsfw ? P('ratingNsfw') : P('ratingSfw')];
    if (heat === 'warm') parts.push(P('heatWarm'));
    if (heat === 'intense') parts.push(P('heatIntense'));
    return parts.join('\n');
}

function trackerTagLines(state = {}) {
    // HUD 控件更新标签单独成项（设置页「HUD 控件」分组可改），这里拼回每回合的追踪标签里。
    const lines = [P('trackerTagLinesBase'), P('widgetTagLines')];
    lines.push(state && state.autoChoices === false ? P('choicesOptionalLine') : P('choicesTagLine'));
    lines.push(P('sessionEndLine'));
    return lines.join('\n');
}

function trackerTagsManual(state = {}) {
    return `追踪与场景指令 —— 在变化发生的地方就地写出这些标签。引擎会执行它们并把它们从可见回复里剥掉；正文里绝对不要提到标签语法：
${trackerTagLines(state)}`;
}

function gmLightTagManual(state = {}) {
    const lightDice = state.lightDice !== false;
    const diceBlock = lightDice ? `\n${P('proactiveDiceRule')}\n${P('lightDiceLines')}` : '';
    return `${P('lightCommandsHeader')}${diceBlock}
本聊天只适用这些标签：
${trackerTagLines(state)}`;
}

function gmFullTagManual(state = {}) {
    return presets.tpl('fullCommands', { tracker_tags: trackerTagLines(state) });
}

function sheetBlock(state, ruleset) {
    const lines = [];
    for (const member of state.party) {
        rulesets.ensureSheet(state, member.name, ruleset);
        const s = member.sheet;
        const attr = ruleset.attributes.map(a => `${a.id} ${s.attributes[a.id]}`).join(' ');
        const pools = ruleset.pools.map(p => {
            const e = s.pools[p.id];
            return `${p.label} ${e.value}/${e.max}${e.temp ? ` (+${e.temp})` : ''}`;
        }).join(' | ');
        const cond = s.conditions.length ? ` 状态：${s.conditions.join('、')}` : '';
        lines.push(`- ${member.name}: ${attr} | ${pools}${cond}`);
    }
    return lines.join('\n');
}

function bagLines(state) {
    const lines = [];
    for (const [who, items] of Object.entries(state.inventory || {})) {
        if (!Array.isArray(items) || !items.length) continue;
        const text = items.map(i => `${i.name}${i.count > 1 ? ` x${i.count}` : ''}${i.fake ? ' [赝品]' : ''}`).join('、');
        lines.push(`- ${who}: ${text}`);
    }
    return lines.join('\n');
}

// 在场角色 / 关系追踪块（Character Tracker + Relationship Tracker）
function charsBlock(state, opts = {}) {
    const chars = Array.isArray(state.hud.chars) ? state.hud.chars : [];
    const present = chars.filter(c => c.present !== false);
    if (!present.length) return '';
    const viewer = opts && opts.viewer ? String(opts.viewer) : '';
    const detailNames = Array.isArray(opts && opts.sceneDetailNames) ? opts.sceneDetailNames.map(String) : null;
    return present.map(c => {
        // 单角色视角：只给当前生成角色自己的完整信息；同场旁白视角：只给当前房间在场 NPC 的详细信息。
        // 不在场 / 其他角色的内心、备注、好感等私密数据不能进提示词，只保留名字。
        if (viewer && c.name !== viewer) return `- ${c.name}`;
        if (!viewer && detailNames && !detailNames.includes(String(c.name))) return `- ${c.name}`;
        const bits = [];
        if (c.stage) bits.push(`关系：${c.stage}`);
        bits.push(`好感 ${Number(c.affection) || 0}/100`);
        bits.push(`欲望 ${Number(c.desire) || 0}/100`);
        if (c.mood) bits.push(`心情：${c.mood}`);
        if (c.outfit) bits.push(`衣着：${c.outfit}`);
        if (c.look) bits.push(`状态：${c.look}`);
        if (c.thinks) bits.push(`内心：${c.thinks}`);
        if (c.note) bits.push(`备注：${c.note}`);
        return `- ${c.name}｜${bits.join('｜')}`;
    }).join('\n');
}

// 任务清单（Quest Tracker）
function questBlock(state) {
    const quests = Array.isArray(state.journal && state.journal.quests) ? state.journal.quests : [];
    if (!quests.length) return '';
    return quests.map(q => {
        if (typeof q === 'string') return `- ${q}`;
        const status = q.done ? '[已完成]' : '[进行中]';
        const objectives = Array.isArray(q.objectives) && q.objectives.length
            ? `（${q.objectives.map(o => `${o.done ? '✓' : '○'} ${o.text || o}`).join('；')}）`
            : '';
        return `- ${status} ${q.title || q.text || '未命名任务'}${q.text && q.text !== q.title ? `：${q.text}` : ''}${objectives}`;
    }).join('\n');
}

function mapBlock(state, opts = {}) {
    const map = state.active && state.active.map;
    if (!map || !Array.isArray(map.nodes) || !map.nodes.length) return '';
    const markCurrent = opts.markCurrent !== false;
    return map.nodes.map(n => {
        const links = (n.connections || []).length ? ` ↔ ${(n.connections || []).join('、')}` : '';
        const cur = markCurrent && map.current && String(map.current).toLowerCase() === String(n.name).toLowerCase() ? ' [当前]' : '';
        return `- ${n.name}${cur}${n.type ? ` (${n.type})` : ''}${links}`;
    }).join('\n');
}

function stageFactsBlock(state, viewer) {
    const list = Array.isArray(state.active && state.active.stageCues) ? state.active.stageCues : [];
    if (!list.length) return '';
    const v = String(viewer || '').trim().toLowerCase();
    const rows = list.filter(c => {
        if (!c || !c.who) return false;
        if (!v) return true;
        const who = String(c.who).trim().toLowerCase();
        const partner = String(c.with || '').trim().toLowerCase();
        return who === v || partner === v;
    });
    if (!rows.length) return '';
    return '当前舞台事实（地图 / 3D 舞台正在按这些站位与动作演出，写剧情时保持画面一致）：\n' + rows.map(c => {
        const bits = [];
        if (c.room) bits.push(`房间 ${c.room}`);
        if (c.at) bits.push(`站位 ${c.at}`);
        if (c.pose) bits.push(`姿势 ${c.pose}`);
        if (c.with) bits.push(`搭档 ${c.with}`);
        if (c.cover) bits.push(`遮挡 ${c.cover}`);
        if (c.act) bits.push(`动作 ${c.act}`);
        return `- ${c.who}${bits.length ? '：' + bits.join('，') : ''}`;
    }).join('\n');
}

function buildStablePrompt(state, mode) {
    const ruleset = rulesets.getRuleset(state);
    if (mode === 'roleplay') {
        const parts = [P('roleplayRules'), `${P('gmMomentumRules')}\n${trackerTagsManual(state)}`, ratingBlock(state)];
        const roster = state.roster || {};
        if (roster.isGroup && Array.isArray(roster.members) && roster.members.length) {
            parts.push(`群聊登场角色（${roster.groupName || '群聊'}，共 ${roster.members.length} 张角色卡）：${roster.members.map(m => m.name).join('、')}
${P('roleplayGroupNote')}`);
        } else {
            parts.push(P('roleplaySingleNote'));
        }
        if (state.world.overview) parts.push(`世界观：\n${state.world.overview.slice(0, 4000)}`);
        if (state.stage.background) parts.push(`当前背景：${state.stage.background}`);
        return parts.join('\n\n');
    }
    const parts = [`<instructions>\n${P('gmStableRules')}\n${P('gmMomentumRules')}\n</instructions>`, ratingBlock(state)];
    const speakerBlock = speakerLinesBlock(state);
    if (speakerBlock) parts.push(speakerBlock);
    const diceOn = state.diceEnabled === true;
    parts.push(diceOn ? gmFullTagManual(state) : gmLightTagManual(state));
    if (state.gmInstructions) parts.push(`本局特别要求：\n${state.gmInstructions.slice(0, 4000)}`);
    if (state.gmPrompt) parts.push(`自定义主持提示词：\n${state.gmPrompt.slice(0, 6000)}`);
    if (diceOn) {
        parts.push(`规则书：${ruleset.name}（${ruleset.id}@${ruleset.version}）。检定方式：${ruleset.resolution.kind} ${ruleset.resolution.dice.count}d${ruleset.resolution.dice.sides}。`);
        const ladder = Object.entries(ruleset.difficultyLadder || {}).map(([k, v]) => `${k}=${v}`).join('，');
        parts.push(`难度阶梯：${ladder}`);
    }
    return parts.join('\n\n');
}

function buildTurnPrompt(state, mode, opts = {}) {
    const ruleset = rulesets.getRuleset(state);
    const a = state.active;
    const w = state.world;
    const viewer = opts && opts.viewer ? String(opts.viewer) : '';
    const chars = charsBlock(state, opts);
    const hostWidgets = mode === 'game' ? hudWidgetsForHost(state) : ((state.hud && state.hud.widgets) || []);
    // 前端已按上下文拼好的当前房子配置优先用于提示词的房间列表（否则会一直报默认房子的房间名）
    const promptMapRaw = opts && opts.homeMapConfig
        ? (typeof opts.homeMapConfig === 'string' ? opts.homeMapConfig : JSON.stringify(opts.homeMapConfig))
        : '';
    const promptWidgets = promptMapRaw
        ? hostWidgets.map(x => (x && String(x.type || '').toLowerCase() === 'homemap' ? Object.assign({}, x, { homeMapConfig: promptMapRaw }) : x))
        : hostWidgets;
    const widgets = hud.widgetPromptLines(Object.assign({}, state, { hud: Object.assign({}, state.hud, { widgets: promptWidgets }) })).join('\n');
    const quests = questBlock(state);
    const map = mapBlock(state, { markCurrent: !viewer });

    if (mode === 'roleplay') {
        const parts = [];
        const roster = state.roster || {};
        if (roster.isGroup && Array.isArray(roster.members) && roster.members.length) {
            parts.push(`登场的群聊角色：${roster.members.map(m => m.name).join('、')}`);
        }
        parts.push(`场景：${a.location || '未设定'} | ${stateUtil.formatTime(state)} | 天气：${a.weather}`);
        // 户型物理感知：每个在场角色只看得到 / 听得到自己的那部分；没有感知到的内容不能知道。
        // 单角色生成（只以 X 的身份回复）时只注入 X 自己的感知，不泄露别人的位置 / 感知。
        const perceptionBlock = perception.buildPerceptionBlock(state, opts && opts.homeMapConfig, { viewer });
        if (perceptionBlock) parts.push(perceptionBlock);
        const stageFactsRoleplay = stageFactsBlock(state, viewer);
        if (stageFactsRoleplay) parts.push(stageFactsRoleplay);
        const ruleEventsBlock = ruleEngine.buildRuleEventsBlock(state);
        if (ruleEventsBlock) parts.push(ruleEventsBlock);
        if (chars) parts.push(`在场角色（追踪）：\n${chars}`);
        if (quests && !viewer && !opts.hideQuests) parts.push(`任务：\n${quests}`);
        if (map) parts.push(`地图（已标出当前位置）：\n${map}`);
        if (widgets) parts.push(`HUD 控件：\n${widgets}`);
        let whispers = (state.journal && state.journal.whispers) || [];
        if (viewer) whispers = whispers.filter(x => x && (x.target === viewer || x.from === viewer));
        else if (opts.hideQuests || opts.sceneDetailNames) whispers = [];
        if (whispers.length) {
            parts.push(`私下低语（每条只有被点名的对象知道，不是全群都知道的）：\n${whispers.slice(-6).map(x => `- → ${x.target}: ${String(x.text || '').slice(0, 200)}`).join('\n')}`);
        }
        if (Object.keys(state.hud.trackers || {}).length) parts.push(`追踪表：${JSON.stringify(state.hud.trackers)}`);
        if (state.stage.sprites && state.stage.sprites.length) {
            const sprites = viewer ? state.stage.sprites.filter(s => s && s.name === viewer) : state.stage.sprites;
            if (sprites.length) parts.push(`舞台立绘：${sprites.map(s => `${s.name}（${s.side || 'left'}${s.expression ? `，${s.expression}` : ''}）`).join('；')}`);
        }
        if (state.director.pushStory) {
            parts.push(state.director.pushStory.style === 'random' ? P('directorPushRandom') : P('directorPushNatural'));
        }
        if (state.director.secretPlot.enabled && state.director.secretPlot.arc && !opts.hideQuests) {
            parts.push(`隐藏的长期主线（不要揭晓）：${state.director.secretPlot.arc.slice(0, 2000)}`);
        }
        return parts.join('\n\n');
    }

    const diceOn = state.diceEnabled === true;
    const lines = [];
    lines.push(`<scene_state>`);
    lines.push(`第 ${a.sessionNumber} 场 · 第 ${a.turnNumber} 回合 · 状态：${a.state} · 时间：${stateUtil.formatTime(state)} · 天气：${a.weather}`);
    if (viewer) {
        // 单角色视角：只给当前接话角色知道的场景信息；玩家所在房间、隐藏主线、其他角色私下经历都不能进提示词。
        const vr = String((opts && opts.viewerRoom) || '').trim();
        lines.push(`视角：${viewer}${vr ? `（所在：${vr}）` : ''}`);
        lines.push(`地点：${vr || '未知（以视角角色实际感知为准）'}`);
    } else {
        lines.push(`地点：${a.location || '未知'}${a.whereYouAre ? ` —— ${a.whereYouAre}` : ''}`);
    }
    lines.push(`世界：${w.name || '未命名'} | 类型：${w.genre} | 设定：${w.setting || '未设定'} | 基调：${w.tone} | 难度：${w.difficulty} | 尺度：${heatLabel(normalizeHeat(state))}（${w.rating}）`);
    lines.push(`玩家：${state.playerName}${state.playerIsParty ? '（统御整支队伍）' : ''} | 主持身份：${state.gmMode}${state.gmCharacterName ? `（${state.gmCharacterName}）` : ''}`);
    const roster = state.roster || {};
    if (roster.isGroup && Array.isArray(roster.members) && roster.members.length) {
        lines.push(`聊天类型：群聊（${roster.groupName || '未命名'}） | 登场角色：${roster.members.map(m => m.name).join('、')}`);
    }
    if (!viewer) {
        if (w.overview) lines.push(`世界观总览（既定事实）：\n${w.overview.slice(0, 3000)}`);
        if (w.storyArc) lines.push(`隐藏的故事主线（不要揭晓）：\n${w.storyArc.slice(0, 2000)}`);
        if (w.plotTwists && w.plotTwists.length) lines.push(`隐藏的剧情转折（不要揭晓）：\n${w.plotTwists.join('；').slice(0, 1200)}`);
        if (w.campaignPlan) lines.push(`战役规划：\n${w.campaignPlan.slice(0, 1500)}`);
        if (w.openingSituation) lines.push(`开局情境：${String(w.openingSituation).slice(0, 500)}`);
        if (w.encounterPrinciples && w.encounterPrinciples.length) lines.push(`遭遇原则：${w.encounterPrinciples.join('；').slice(0, 600)}`);
        if (w.factions && w.factions.length) lines.push(`隐藏派系（不要揭晓秘密）：\n${w.factions.map(f => `- ${f.name}${f.description ? `：${f.description}` : ''}`).join('\n').slice(0, 1500)}`);
        if (w.partyArcs && w.partyArcs.length) lines.push(`隐藏的队伍角色线（不要揭晓；让它们随剧情浮现）：\n${w.partyArcs.map(a2 => `- ${a2.name}：${a2.arc}${a2.goal ? `（目标：${a2.goal}）` : ''}`).join('\n').slice(0, 2000)}`);
    }
    if (w.characterCards && w.characterCards.length) {
        const cards = viewer ? w.characterCards.filter(c => c && c.name === viewer) : w.characterCards;
        if (cards.length) lines.push(`队伍 / 玩家角色卡：\n${cards.map(c => `- ${c.name}${c.class ? ` [${c.class}]` : ''}${c.shortDescription ? `：${c.shortDescription}` : ''}${c.extra && c.extra.voice ? `｜口吻：${c.extra.voice}` : ''}${c.extra && c.extra.personalStake ? `｜牵挂：${c.extra.personalStake}` : ''}`).join('\n').slice(0, 2000)}`);
    }
    if (chars) lines.push(`在场角色（追踪）：\n${chars}`);
    if (quests && !viewer && !opts.hideQuests) lines.push(`任务：\n${quests}`);
    if (map) lines.push(`地图${viewer ? '（户型布局）' : '（已标出当前位置）'}：\n${map}`);
    if (widgets) lines.push(`HUD 控件：\n${widgets}`);
    const ruleEventsBlock = (opts && opts.includeRuleEvents === false) ? '' : ruleEngine.buildRuleEventsBlock(state);
    if (ruleEventsBlock) lines.push(ruleEventsBlock);
    const expiredTimers = (state.hud && Array.isArray(state.hud.expiredTimers)) ? state.hud.expiredTimers : [];
    if (expiredTimers.length) {
        lines.push(`刚走完的倒计时（时机已到——本回合把后果演出来，然后按剧情让计时器停下或重新计时）：\n${expiredTimers.slice(-6).map(t => `- ${t.label || t.id}`).join('\n')}`);
    }
    if (diceOn) {
        const sheet = sheetBlock(state, ruleset);
        if (sheet) lines.push(`队伍角色卡：\n${sheet}`);
        const bag = bagLines(state);
        if (bag) lines.push(`背包：\n${bag}`);
        if (Object.keys(state.coins || {}).length) lines.push(`钱币：${JSON.stringify(state.coins)}`);
    }
    if (state.clocks.length) lines.push(`进度时钟：${state.clocks.map(c => `${c.name} ${c.now}/${c.size}${c.failure ? `（失败：${c.failure}）` : ''}`).join('；')}`);
    if (w.npcs.length) {
        lines.push(`已知 NPC：${w.npcs.map(n => `${n.name}${n.reputation != null ? `（声望 ${n.reputation}）` : ''}${!viewer && n.notes ? `：${n.notes}` : ''}`).join('；').slice(0, 2000)}`);
    }
    if (a.combat) lines.push(`战斗中：第 ${a.combat.round || 1} 轮${a.combat.enemies ? ` | 敌人：${a.combat.enemies.join('、')}` : ''}`);
    if (!viewer && a.perceptionHints) lines.push(`感知：${a.perceptionHints}`);
    if (!viewer && a.encounterHint) lines.push(`遭遇提示：${a.encounterHint}`);
    const whispers2 = ((state.journal && state.journal.whispers) || []).filter(x => x && (!viewer || x.target === viewer || x.from === viewer));
    if (whispers2.length) lines.push(`私下低语（只有被点名的对象知道）：\n${whispers2.slice(-6).map(x => `- → ${x.target}: ${String(x.text || '').slice(0, 200)}`).join('\n')}`);
    if (!viewer && state.sessionSummaries.length) {
        const last = state.sessionSummaries[state.sessionSummaries.length - 1];
        lines.push(`上一场摘要：\n${String(last.summary || '').slice(0, 2000)}`);
    }
    const hostBlock = hostDirectorBlock(state);
    if (hostBlock) lines.push(hostBlock);
    const supportContext = (opts && opts.supportContextBlock) ? String(opts.supportContextBlock) : '';
    if (supportContext) lines.push(supportContext);
    const stageFacts = stageFactsBlock(state, viewer);
    if (stageFacts) lines.push(stageFacts);
    lines.push('</scene_state>');
    if (viewer) {
        const perceptionBlock = perception.buildPerceptionBlock(state, opts && opts.homeMapConfig, { viewer });
        if (perceptionBlock) lines.push(perceptionBlock);
    }
    if (a.openingPending && !viewer) {
        const openingSituation = w.openingSituation
            ? `从开局情境出发：${String(w.openingSituation).slice(0, 500)}\n`
            : '';
        const choicesLine = state.autoChoices !== false
            ? '- 结尾写 [choices: "…"|"…"|"…"]，给出 2~4 个玩家接下来可以做的具体行动（界面会显示成一键「下一步」按钮）。'
            : '';
        lines.push('<opening_scene>');
        lines.push(presets.tpl('openerScene', { opening_situation: openingSituation, choices_line: choicesLine }).replace(/\n{3,}/g, '\n\n').trim());
        lines.push('</opening_scene>');
    }
    return lines.join('\n');
}

function heatLabel(heat) {
    return { plain: '清淡', warm: '暧昧', adult: '成人向', intense: '浓烈' }[heat] || heat;
}

function buildDirectorInjection(state, opts = {}) {
    const parts = [];
    const push = state.director.pushStory;
    if (push) parts.push(push.style === 'random' ? P('directorPushRandom') : P('directorPushNatural'));
    // 单角色视角回合不再下发秘密主线，避免模型把主持层的隐藏真相当成角色已知信息。
    const plot = state.director.secretPlot;
    if (!opts.viewer && plot.enabled && plot.arc) parts.push(`[导演 · 秘密主线 · 隐藏] ${plot.arc.slice(0, 1200)}`);
    return parts.join('\n');
}

module.exports = {
    speakerLinesBlock,
    currentHostInfo,
    hostDirectorIsSupport,
    hostDetectedSupportActors,
    buildSupportContextBlock,
    hudWidgetsForHost,
    hostDirectorBlock,
    normalizeHeat,
    ratingBlock,
    trackerTagLines,
    trackerTagsManual,
    gmLightTagManual,
    gmFullTagManual,
    charsBlock,
    questBlock,
    mapBlock,
    buildStablePrompt,
    buildTurnPrompt,
    buildDirectorInjection,
};

// 兼容旧导出名（动态读取，保证设置页改完立即生效）
const compat = {
    GM_STABLE_RULES: 'gmStableRules',
    SPEAKER_LINE_RULES: 'speakerLines',
    GM_MOMENTUM_RULES: 'gmMomentumRules',
    GM_TAG_MANUAL: 'fullCommands',
    GM_LIGHT_TAG_MANUAL: 'lightCommandsHeader',
    TRACKER_TAGS_MANUAL: 'trackerTagLinesBase',
    ROLEPLAY_STABLE_RULES: 'roleplayRules',
    RATING_SFW: 'ratingSfw',
    RATING_NSFW: 'ratingNsfw',
};
for (const [name, key] of Object.entries(compat)) {
    Object.defineProperty(module.exports, name, { enumerable: true, get: () => P(key) });
}