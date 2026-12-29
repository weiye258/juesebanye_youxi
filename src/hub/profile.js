// 秘语 Hub · 角色亲密档案模型（纯函数）
// 档案结构：
// {
//   name, stage(0-4), stats:{heart,desire,shame,guard}(0-100),
//   tags:{sensitive[],prefer[],taboo[],outfit[],other[]},
//   note, updatedAt, history:[{t,by,stageChanged,prevStage,stage,stats:{k:delta},labelsAdded:[{kind,text}]}]
// }
import {
    STAGES, STAT_KEYS, STAT_DEFS, TAG_KINDS, TAG_KIND_KEYS, clamp100, clampStage, stageIndex,
} from './tag.js';

export const DEFAULT_STATS = { heart: 20, desire: 0, shame: 20, guard: 40 };
export const MAX_TAGS_PER_KIND = 12;
export const HISTORY_LIMIT = 30;

export function cleanName(s) {
    return String(s ?? '').replace(/[\s\u3000]+/g, ' ').trim().slice(0, 24);
}

export function cleanTag(s) {
    return String(s ?? '')
        .replace(/[\r\n]+/g, ' ')
        .replace(/^[#·\s]+/, '')
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/[。.;；,，]+$/g, '')
        .trim()
        .slice(0, 24);
}

function emptyTags() {
    const o = {};
    for (const k of TAG_KIND_KEYS) o[k] = [];
    return o;
}

export function createProfile(name) {
    return {
        name: cleanName(name) || '未命名',
        camp: '',
        stage: 0,
        stats: { ...DEFAULT_STATS },
        tags: emptyTags(),
        note: '',
        updatedAt: 0,
        history: [],
    };
}

export function cloneProfile(p) {
    const tags = {};
    for (const k of TAG_KIND_KEYS) tags[k] = Array.isArray(p.tags && p.tags[k]) ? [...p.tags[k]] : [];
    return {
        name: p.name,
        camp: String(p.camp || ''),
        stage: p.stage,
        stats: { ...DEFAULT_STATS, ...(p.stats || {}) },
        tags,
        note: p.note || '',
        updatedAt: p.updatedAt || 0,
        history: Array.isArray(p.history) ? p.history.map(h => ({ ...h, stats: h.stats ? { ...h.stats } : undefined, labelsAdded: Array.isArray(h.labelsAdded) ? h.labelsAdded.map(l => ({ ...l })) : undefined })) : [],
    };
}

export function normalizeProfile(raw, fallbackName = '') {
    const base = createProfile((raw && raw.name) || fallbackName);
    if (!raw || typeof raw !== 'object') return base;
    base.camp = String(raw.camp ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, 24);
    base.stage = clampStage(raw.stage);
    for (const k of STAT_KEYS) {
        base.stats[k] = raw.stats && raw.stats[k] !== undefined ? clamp100(raw.stats[k]) : DEFAULT_STATS[k];
    }
    for (const k of TAG_KIND_KEYS) {
        const arr = raw.tags && Array.isArray(raw.tags[k]) ? raw.tags[k] : [];
        const seen = new Set();
        base.tags[k] = [];
        for (const t of arr) {
            const s = cleanTag(t);
            if (!s || seen.has(s)) continue;
            seen.add(s);
            base.tags[k].push(s);
            if (base.tags[k].length >= MAX_TAGS_PER_KIND) break;
        }
    }
    base.note = String(raw.note ?? '').slice(0, 600);
    base.updatedAt = Number(raw.updatedAt) || 0;
    base.history = Array.isArray(raw.history) ? raw.history.slice(-HISTORY_LIMIT).filter(h => h && typeof h === 'object').map(h => ({ ...h })) : [];
    return base;
}

/**
 * 把解析出的标签应用到档案上（不可变：返回新档案）
 * @returns {{profile:object, summary:object, touched:boolean}}
 */
export function applyParsedTag(profile, parsed, opts = {}) {
    const p = cloneProfile(profile);
    const summary = { stageChanged: false, prevStage: p.stage, stage: p.stage, stats: {}, labelsAdded: [] };
    if (!parsed || typeof parsed !== 'object') return { profile: p, summary, touched: false };

    if (Number.isInteger(parsed.stage) && parsed.stage >= 0 && parsed.stage !== p.stage) {
        summary.prevStage = p.stage;
        summary.stage = parsed.stage;
        summary.stageChanged = true;
        p.stage = clampStage(parsed.stage);
    }

    const rawDeltas = {};
    for (const op of parsed.stats || []) {
        if (!op || !STAT_KEYS.includes(op.key)) continue;
        const cur = p.stats[op.key];
        const next = clamp100(op.op === 'set' ? op.value : cur + Number(op.value || 0));
        if (next !== cur) {
            rawDeltas[op.key] = (rawDeltas[op.key] || 0) + (next - cur);
            p.stats[op.key] = next;
        }
    }
    for (const k of Object.keys(rawDeltas)) {
        if (rawDeltas[k] !== 0) summary.stats[k] = rawDeltas[k];
    }

    for (const lb of parsed.labels || []) {
        if (!lb) continue;
        const kind = TAG_KIND_KEYS.includes(lb.kind) ? lb.kind : 'other';
        const text = cleanTag(lb.text);
        if (!text) continue;
        if (p.tags[kind].includes(text)) continue;
        if (p.tags[kind].length >= MAX_TAGS_PER_KIND) continue;
        p.tags[kind].push(text);
        summary.labelsAdded.push({ kind, text });
    }

    const touched = summary.stageChanged || Object.keys(summary.stats).length > 0 || summary.labelsAdded.length > 0;
    if (touched) {
        p.updatedAt = Number(opts.at) || 0;
        p.history.push({
            t: p.updatedAt,
            by: opts.source || 'ai',
            stageChanged: summary.stageChanged,
            prevStage: summary.prevStage,
            stage: p.stage,
            stats: { ...summary.stats },
            labelsAdded: summary.labelsAdded.map(l => ({ ...l })),
        });
        if (p.history.length > HISTORY_LIMIT) p.history = p.history.slice(-HISTORY_LIMIT);
    }
    return { profile: p, summary, touched };
}

export function setStat(profile, key, value) {
    if (!STAT_KEYS.includes(key)) return { profile, changed: false, delta: 0, value: 0 };
    const p = cloneProfile(profile);
    const prev = p.stats[key];
    const next = clamp100(value);
    p.stats[key] = next;
    return { profile: p, changed: next !== prev, delta: next - prev, value: next };
}

export function stepStat(profile, key, step) {
    if (!STAT_KEYS.includes(key)) return { profile, changed: false, delta: 0, value: 0 };
    const cur = profile.stats[key] ?? 0;
    return setStat(profile, key, cur + Number(step || 0));
}

export function setStage(profile, index) {
    const p = cloneProfile(profile);
    const prev = p.stage;
    const next = clampStage(index);
    p.stage = next;
    return { profile: p, changed: next !== prev, from: prev, to: next };
}

export function stepStage(profile, dir) {
    return setStage(profile, (profile.stage ?? 0) + (Number(dir) < 0 ? -1 : 1));
}

export function addTag(profile, kind, text) {
    const k = TAG_KIND_KEYS.includes(kind) ? kind : 'other';
    const t = cleanTag(text);
    if (!t) return { profile, added: false };
    const p = cloneProfile(profile);
    if (p.tags[k].includes(t)) return { profile: p, added: false };
    if (p.tags[k].length >= MAX_TAGS_PER_KIND) return { profile: p, added: false, full: true };
    p.tags[k].push(t);
    return { profile: p, added: true };
}

export function removeTag(profile, kind, text) {
    const k = TAG_KIND_KEYS.includes(kind) ? kind : 'other';
    const t = cleanTag(text);
    const p = cloneProfile(profile);
    const i = p.tags[k].indexOf(t);
    if (i < 0) return { profile: p, removed: false };
    p.tags[k].splice(i, 1);
    return { profile: p, removed: true };
}

export function setNote(profile, note) {
    const p = cloneProfile(profile);
    const next = String(note ?? '').slice(0, 600);
    const changed = next !== p.note;
    p.note = next;
    return { profile: p, changed };
}

/** 设置角色阵营（主阵营 / 配角阵营 / 第三方等自由文本） */
export function setCamp(profile, camp) {
    const p = cloneProfile(profile);
    const next = String(camp ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, 24);
    const changed = next !== p.camp;
    p.camp = next;
    return { profile: p, changed };
}

/** 把一次更新摘要转成一行中文（历史记录 / toast 用） */
export function describeSummary(summary) {
    if (!summary) return '';
    const bits = [];
    if (summary.stageChanged) bits.push(`阶段 ${STAGES[clampStage(summary.prevStage)]} → ${STAGES[clampStage(summary.stage)]}`);
    for (const d of STAT_DEFS) {
        const v = summary.stats && summary.stats[d.key];
        if (v) bits.push(`${d.label}${v > 0 ? '+' : ''}${v}`);
    }
    for (const l of summary.labelsAdded || []) {
        const kindLabel = (TAG_KINDS.find(k => k.key === l.kind) || TAG_KINDS[TAG_KINDS.length - 1]).label;
        bits.push(`新增${kindLabel}「${l.text}」`);
    }
    return bits.join(' · ');
}

export { stageIndex };
