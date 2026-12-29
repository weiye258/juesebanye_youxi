// 秘语 Hub · 标签协议（纯函数，浏览器与 Node 单测通用）
//
// 玩家发出的状态标签（由插件拼在用户消息末尾，模型可见）：
//   [秘语｜角色：林晚｜阶段：暧昧｜心动62 情欲40 羞耻25 戒备30｜标签：敏感点:耳后、偏好:被叫名字｜场景：深夜书房 · 独处（书房／深夜；只开一盏台灯）]
// AI 回复末尾按同格式回报变化量（带 + / - 为增量，不带符号为绝对值）：
//   [秘语｜角色：林晚｜阶段：亲密｜心动+4 情欲+6 羞耻-2 戒备+1｜标签：偏好:新发现的喜好]

export const STAGES = ['陌生', '试探', '暧昧', '亲密', '沉迷'];

export const STAT_DEFS = [
    { key: 'heart', label: '心动', color: 'var(--yyhub-heart, #ff7aa8)' },
    { key: 'desire', label: '情欲', color: 'var(--yyhub-desire, #ff5d5d)' },
    { key: 'shame', label: '羞耻', color: 'var(--yyhub-shame, #c084fc)' },
    { key: 'guard', label: '戒备', color: 'var(--yyhub-guard, #60a5fa)' },
];
export const STAT_KEYS = STAT_DEFS.map(d => d.key);

export const TAG_KINDS = [
    { key: 'sensitive', label: '敏感点' },
    { key: 'prefer', label: '偏好' },
    { key: 'taboo', label: '雷区' },
    { key: 'outfit', label: '衣着' },
    { key: 'other', label: '其他' },
];
export const TAG_KIND_KEYS = TAG_KINDS.map(k => k.key);

const STAGE_ALIASES = {
    陌生: 0, 初见: 0, 初识: 0, 不熟: 0, 陌生期: 0,
    试探: 1, 试探期: 1, 试探中: 1, 观望: 1,
    暧昧: 2, 暧昧期: 2, 暧昧中: 2, 拉扯: 2,
    亲密: 3, 亲密期: 3, 亲近: 3, 亲昵: 3,
    沉迷: 4, 沉迷期: 4, 痴迷: 4, 沉沦: 4, 依赖: 4, 上瘾: 4,
};

const STAT_ALIASES = {
    心动: 'heart', 心跳: 'heart', 好感: 'heart', 心动值: 'heart',
    情欲: 'desire', 欲望: 'desire', 性欲: 'desire', 情动: 'desire', 情欲值: 'desire',
    羞耻: 'shame', 害羞: 'shame', 羞: 'shame', 羞耻感: 'shame',
    戒备: 'guard', 警惕: 'guard', 防备: 'guard', 警觉: 'guard', 戒心: 'guard',
};

const KIND_ALIASES = {
    敏感: 'sensitive', 敏感点: 'sensitive', 敏感处: 'sensitive', 敏感带: 'sensitive',
    偏好: 'prefer', 喜欢: 'prefer', 癖好: 'prefer', 爱好: 'prefer',
    雷区: 'taboo', 禁忌: 'taboo', 讨厌: 'taboo', 接受不了: 'taboo',
    衣着: 'outfit', 服装: 'outfit', 穿搭: 'outfit', 穿着: 'outfit',
    其他: 'other', 特征: 'other', 标签: 'other',
};

export function clamp100(n) {
    const v = Number(n);
    if (!Number.isFinite(v)) return 0;
    return Math.max(0, Math.min(100, Math.round(v)));
}

export function clampStage(n) {
    const v = Math.round(Number(n));
    return Number.isFinite(v) ? Math.max(0, Math.min(STAGES.length - 1, v)) : 0;
}

export function stageIndex(value) {
    if (typeof value === 'number' && Number.isFinite(value)) return clampStage(value);
    const raw = String(value ?? '').replace(/[（(【\[].*?[）)】\]]/g, '').trim();
    if (!raw) return -1;
    if (/^[0-4]$/.test(raw)) return Number(raw);
    const s = raw.replace(/[：:].*$/, '').trim();
    if (Object.prototype.hasOwnProperty.call(STAGE_ALIASES, s)) return STAGE_ALIASES[s];
    return -1;
}

export function statKey(label) {
    const s = String(label ?? '').trim().replace(/[：:]$/, '');
    return Object.prototype.hasOwnProperty.call(STAT_ALIASES, s) ? STAT_ALIASES[s] : null;
}

export function tagKind(label) {
    const s = String(label ?? '').trim().replace(/[：:]$/, '');
    return Object.prototype.hasOwnProperty.call(KIND_ALIASES, s) ? KIND_ALIASES[s] : null;
}

// 全角数字 / 正负号 → 半角（模型经常混用）
function halfWidth(s) {
    return String(s ?? '')
        .replace(/[＋]/g, '+')
        .replace(/[－−—–]/g, '-')
        .replace(/[０-９]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0));
}

/**
 * 解析一段状态数值：`心动+4 情欲-2 羞耻 30`
 * @returns {{key:string, op:'add'|'set', value:number}[]}
 */
export function parseStatsSegment(seg) {
    const src = halfWidth(seg);
    const out = [];
    const re = /([\u4e00-\u9fa5A-Za-z]{1,6})\s*([+-])?\s*(\d{1,3})/g;
    let m;
    while ((m = re.exec(src))) {
        const key = statKey(m[1]);
        if (!key) continue;
        const n = Number(m[3]);
        if (!Number.isFinite(n)) continue;
        const op = m[2] ? 'add' : 'set';
        out.push({ key, op, value: m[2] === '-' ? -n : n });
    }
    return out;
}

/**
 * 解析标签段：`敏感点:耳后、偏好:被叫名字 早上好`
 * 没写类别时归到 other；类别必须在别名表里，否则整段当文本。
 * @returns {{kind:string, text:string}[]}
 */
export function parseLabelsSegment(seg, opts = {}) {
    const max = Number.isFinite(Number(opts.max)) ? Number(opts.max) : 16;
    const out = [];
    const seen = new Set();
    const pushOne = (item) => {
        let s = String(item ?? '').trim().replace(/^[#·\-*•\s]+/, '').trim();
        if (!s) return;
        let kind = 'other';
        let text = s;
        const m = s.match(/^([^：:]{1,6})[：:]\s*([\s\S]+)$/);
        if (m) {
            const k = tagKind(m[1]);
            if (k) { kind = k; text = m[2].trim(); }
        }
        text = text.replace(/^[「『"'“”]+|[」』"'“”]+$/g, '').replace(/[。.;；]+$/g, '').trim().slice(0, 24);
        if (!text) return;
        const dedupe = kind + '\u0000' + text;
        if (seen.has(dedupe)) return;
        seen.add(dedupe);
        out.push({ kind, text });
    };
    const chunks = String(seg ?? '').trim().split(/[、;；，,]/).map(s => s.trim()).filter(Boolean);
    for (const chunk of chunks) {
        if (/[：:]/.test(chunk)) { pushOne(chunk); continue; }
        if (/\s/.test(chunk)) chunk.split(/\s+/).forEach(pushOne);
        else pushOne(chunk);
    }
    return out.slice(0, max);
}

/**
 * 解析 `[秘语｜…]` 内部内容（不含方括号）。
 * 所有字段都容错：无法识别的段直接忽略，不抛错。
 */
export function parseSecretTag(inner) {
    const out = { char: '', stage: -1, stats: [], labels: [], scene: '' };
    const segs = String(inner ?? '').split(/[｜|]/).map(s => s.trim()).filter(Boolean);
    for (const seg of segs) {
        const m = seg.match(/^([^：:]{1,8})\s*[：:]\s*([\s\S]*)$/);
        const key = m ? m[1].trim().toLowerCase() : '';
        const val = m ? m[2].trim() : '';
        if (m && ['角色', '人物', '对象', '名字', 'char', 'name'].includes(key)) {
            out.char = val.replace(/^[「『"'“]+|[」』"'”]+$/g, '').trim().slice(0, 24);
            continue;
        }
        if (m && ['阶段', '档位', '程度', 'stage'].includes(key)) {
            const i = stageIndex(val);
            if (i >= 0) out.stage = i;
            continue;
        }
        if (m && ['场景', '地点', 'scene'].includes(key)) {
            out.scene = val.slice(0, 160);
            continue;
        }
        if (m && ['标签', '标记', '特征', 'tags', 'label'].includes(key)) {
            out.labels.push(...parseLabelsSegment(val));
            continue;
        }
        if (m && ['状态', '数值', '四项', 'stats', 'stat'].includes(key)) {
            out.stats.push(...parseStatsSegment(val));
            continue;
        }
        // 没有冒号，或冒号前不是已知键：尝试当作裸数值段（如「心动+4 情欲+6」）
        const bare = parseStatsSegment(seg);
        if (bare.length) { out.stats.push(...bare); continue; }
        if (m) {
            const alt = parseStatsSegment(seg.replace(/[：:]/, ' '));
            if (alt.length) out.stats.push(...alt);
        }
    }
    // 标签去重
    const seen = new Set();
    out.labels = out.labels.filter(l => {
        const k = l.kind + '\u0000' + l.text;
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
    });
    return out;
}

// 允许 `[秘语｜…]` 或 `【秘语｜…】`，中间可有空格；不允许跨行
export const SECRET_TAG_RE = /[\[【]\s*秘\s*语\s*[：:｜|][^\]】\n]{1,800}[\]】]/g;

export function parseSecretTags(text) {
    const src = String(text ?? '');
    const out = [];
    const re = new RegExp(SECRET_TAG_RE.source, 'g');
    let m;
    while ((m = re.exec(src))) {
        const raw = m[0];
        const inner = raw.replace(/^[\[【]\s*秘\s*语\s*[：:｜|]?/, '').replace(/[\]】]$/, '');
        out.push({ raw, start: m.index, end: m.index + raw.length, ...parseSecretTag(inner) });
    }
    return out;
}

export function hasSecretTag(text) {
    return parseSecretTags(text).length > 0;
}

/**
 * 按标签区间把文本切成 `[{type:'text'|'tag', text}]`（用于渲染隐藏标签，不改原文）
 */
export function splitSecretText(text) {
    const src = String(text ?? '');
    const segs = parseSecretTags(src);
    const out = [];
    let last = 0;
    for (const s of segs) {
        if (s.start > last) out.push({ type: 'text', text: src.slice(last, s.start) });
        out.push({ type: 'tag', text: s.raw });
        last = s.end;
    }
    if (last < src.length) out.push({ type: 'text', text: src.slice(last) });
    return out;
}

export function stripSecretTags(text) {
    const src = String(text ?? '');
    const segs = parseSecretTags(src);
    if (!segs.length) return src;
    let out = '';
    let last = 0;
    for (const s of segs) {
        out += src.slice(last, s.start);
        last = s.end;
    }
    out += src.slice(last);
    return out.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

function cleanField(s, max) {
    return String(s ?? '').replace(/[\[\]【】｜|\r\n]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}

/**
 * 生成发给模型的角色状态标签
 */
export function buildStateTag(profile, opts = {}) {
    if (!profile || !profile.name) return '';
    const parts = [`角色：${cleanField(profile.name, 24)}`];
    const camp = cleanField(profile.camp, 24);
    if (camp) parts.push(`阵营：${camp}`);
    parts.push(`阶段：${STAGES[clampStage(profile.stage)]}`);
    const st = profile.stats || {};
    parts.push(STAT_DEFS.map(d => `${d.label}${clamp100(st[d.key])}`).join(' '));
    const labels = [];
    for (const k of TAG_KINDS) {
        for (const t of (profile.tags && profile.tags[k.key]) || []) {
            const text = cleanField(t, 24);
            if (text) labels.push(`${k.label}:${text}`);
        }
    }
    if (labels.length) parts.push('标签：' + labels.slice(0, 12).join('、'));
    const scene = cleanField(opts.sceneText, 90);
    if (scene) parts.push('场景：' + scene);
    return '[秘语｜' + parts.join('｜') + ']';
}

/**
 * 给酒馆扩展提示用的协议说明（由 setExtensionPrompt 注入，不改用户消息正文）
 * 默认文本是可在设置页编辑的默认值；支持 {{who}} / {{activeName}} 占位符。
 */
export const DEFAULT_HUB_RULES_PROMPT = [
    '【秘语 Hub · 私密档案协议（由言渊台 · 秘语 Hub 维护，不替代剧情与角色设定）】',
    '{{who}}玩家消息末尾形如 [秘语｜角色：X｜阶段：…｜心动nn 情欲nn 羞耻nn 戒备nn｜标签：敏感点:…、偏好:…｜场景：…] 的一段，是玩家为角色维护的亲密档案与当下场景，请把它当作已经成立的人物状态来写，不要在正文里复述、解释或提及这段标签本身。',
    '每次回复的最后，另起一行，严格用同样的格式回报变化：',
    '[秘语｜角色：X｜阶段：阶段名｜心动+2 情欲+3 羞耻-1 戒备+0｜标签：类别:新标签]',
    '说明：阶段从「陌生/试探/暧昧/亲密/沉迷」里选当前最贴切的一个；四项数值只写变化量（带 + 或 -；不写符号表示设为该值），范围 0-100；标签类别为 敏感点/偏好/雷区/衣着/其他，只在有新发现时写，没有就省略「标签」段；确实没有变化就写「+0」。',
    '这段标签会被插件读取并从界面上隐藏，不会出现在玩家看到的正文里。历史消息里的旧标签代表当时状态，以最新一条为准。',
].join('\n');

export function secretRulesText(activeName = '', template = '') {
    const tpl = String(template == null ? '' : template).trim() || DEFAULT_HUB_RULES_PROMPT;
    const who = activeName ? `玩家当前正在互动的角色是「${activeName}」。` : '';
    return tpl
        .replace(/\{\{\s*activeName\s*\}\}/g, String(activeName || ''))
        .replace(/\{\{\s*who\s*\}\}/g, who);
}
