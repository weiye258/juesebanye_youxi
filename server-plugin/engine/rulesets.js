'use strict';

const dice = require('./dice');
const stateUtil = require('./state');

const ATTRIBUTE_MODIFIER = value => Math.floor((Number(value) - 10) / 2);

// 界面/卡片里显示的技能与状态中文名（规则内部 id 仍是英文，模型写标签时也用英文）。
const SKILL_ZH = {
    acrobatics: '杂技', athletics: '运动', deception: '欺瞒', history: '历史', insight: '洞察',
    intimidation: '威吓', investigation: '调查', medicine: '医疗', nature: '自然', perception: '察觉',
    persuasion: '说服', religion: '宗教', 'sleight of hand': '巧手', stealth: '隐匿', survival: '生存',
};
const CONDITION_ZH = {
    poisoned: '中毒', stunned: '眩晕', prone: '倒地', blinded: '致盲',
    charmed: '魅惑', frightened: '恐惧', exhausted: '力竭', wounded: '受伤',
};
const skillLabel = name => SKILL_ZH[String(name || '').trim().toLowerCase()] || String(name || '');
const conditionLabel = name => CONDITION_ZH[String(name || '').trim().toLowerCase()] || String(name || '');

const DEFAULT_RULESET = {
    id: 'marinara/d20-core',
    version: 1,
    name: 'Marinara 自定规则',
    description: '内置的 d20 检定：六项属性加简单的资源池。',
    resolution: { kind: 'dice-sum', dice: { count: 1, sides: 20 } },
    attributes: [
        { id: 'STR', label: '力量', default: 10 },
        { id: 'DEX', label: '敏捷', default: 10 },
        { id: 'CON', label: '体质', default: 10 },
        { id: 'INT', label: '智力', default: 10 },
        { id: 'WIS', label: '感知', default: 10 },
        { id: 'CHA', label: '魅力', default: 10 },
    ],
    skills: [
        { id: 'Acrobatics', attribute: 'DEX' }, { id: 'Athletics', attribute: 'STR' },
        { id: 'Deception', attribute: 'CHA' }, { id: 'History', attribute: 'INT' },
        { id: 'Insight', attribute: 'WIS' }, { id: 'Intimidation', attribute: 'CHA' },
        { id: 'Investigation', attribute: 'INT' }, { id: 'Medicine', attribute: 'WIS' },
        { id: 'Nature', attribute: 'INT' }, { id: 'Perception', attribute: 'WIS' },
        { id: 'Persuasion', attribute: 'CHA' }, { id: 'Religion', attribute: 'INT' },
        { id: 'Sleight of Hand', attribute: 'DEX' }, { id: 'Stealth', attribute: 'DEX' },
        { id: 'Survival', attribute: 'WIS' },
    ],
    pools: [
        { id: 'hp', label: '生命值', max: 20, base: 20 },
        { id: 'stamina', label: '体力值', max: 10, base: 10 },
        { id: 'mana', label: '法力值', max: 10, base: 10 },
    ],
    tracks: [],
    conditions: ['poisoned', 'stunned', 'prone', 'blinded', 'charmed', 'frightened', 'exhausted', 'wounded'],
    difficultyLadder: { trivial: 5, easy: 8, routine: 10, hard: 15, desperate: 20 },
    rests: ['short', 'long'],
};

function normalizeRuleset(input) {
    if (!input || typeof input !== 'object') return null;
    const id = String(input.id || '').trim();
    if (!/^[A-Za-z0-9_./-]{1,80}$/.test(id)) return null;
    const version = Number(input.version) || 1;
    const attributes = Array.isArray(input.attributes) && input.attributes.length
        ? input.attributes.filter(a => a && typeof a.id === 'string' && /^[A-Za-z0-9_-]{1,20}$/.test(a.id))
            .map(a => ({ id: a.id, label: String(a.label || a.id).slice(0, 40), default: Number(a.default) || 10 }))
        : DEFAULT_RULESET.attributes;
    const skills = Array.isArray(input.skills) && input.skills.length
        ? input.skills.filter(s => s && typeof s.id === 'string')
            .map(s => ({ id: String(s.id).slice(0, 60), attribute: String(s.attribute || attributes[0].id).slice(0, 20) }))
        : DEFAULT_RULESET.skills;
    const pools = Array.isArray(input.pools) && input.pools.length
        ? input.pools.filter(p => p && typeof p.id === 'string')
            .map(p => ({ id: String(p.id).slice(0, 40), label: String(p.label || p.id).slice(0, 40), max: Math.max(1, Math.min(10000, Number(p.max) || 10)), base: Math.max(0, Math.min(10000, Number(p.base ?? p.max) || 10)) }))
        : DEFAULT_RULESET.pools;
    const kind = input.resolution && ['dice-sum', 'dice-pool', 'roll-against', 'dice-highest'].includes(input.resolution.kind)
        ? input.resolution.kind : 'dice-sum';
    const diceCfg = input.resolution && input.resolution.dice && typeof input.resolution.dice === 'object'
        ? input.resolution.dice : { count: 1, sides: 20 };
    return {
        id,
        version,
        name: String(input.name || id).slice(0, 100),
        description: String(input.description || '').slice(0, 600),
        resolution: {
            kind,
            dice: {
                count: Math.max(1, Math.min(dice.MAX_DICE, Number(diceCfg.count) || 1)),
                sides: Math.max(2, Math.min(dice.MAX_SIDES, Number(diceCfg.sides) || 20)),
            },
        },
        attributes,
        skills,
        pools,
        tracks: Array.isArray(input.tracks) ? input.tracks.filter(t => t && typeof t.id === 'string').map(t => ({ id: String(t.id).slice(0, 40), label: String(t.label || t.id).slice(0, 40), max: Math.max(1, Number(t.max) || 5) })) : [],
        conditions: Array.isArray(input.conditions) ? input.conditions.map(c => String(c).slice(0, 40)).filter(Boolean) : DEFAULT_RULESET.conditions,
        difficultyLadder: Object.assign({}, DEFAULT_RULESET.difficultyLadder, input.difficultyLadder || {}),
        rests: Array.isArray(input.rests) && input.rests.length ? input.rests.map(r => String(r).slice(0, 30)) : DEFAULT_RULESET.rests,
    };
}

function getRuleset(state) {
    return (state.ruleset && state.ruleset.definition) || DEFAULT_RULESET;
}

function ensureSheet(state, memberName, ruleset) {
    const member = stateUtil.findPartyMember(state, memberName);
    if (!member) return null;
    if (!member.sheet || typeof member.sheet !== 'object') member.sheet = { attributes: {}, skills: {}, pools: {}, tracks: {}, conditions: [], notes: {} };
    const sheet = member.sheet;
    if (!sheet.attributes || typeof sheet.attributes !== 'object') sheet.attributes = {};
    if (!sheet.skills || typeof sheet.skills !== 'object') sheet.skills = {};
    if (!sheet.pools || typeof sheet.pools !== 'object') sheet.pools = {};
    if (!sheet.tracks || typeof sheet.tracks !== 'object') sheet.tracks = {};
    if (!Array.isArray(sheet.conditions)) sheet.conditions = [];
    if (!sheet.notes || typeof sheet.notes !== 'object') sheet.notes = {};
    for (const attr of ruleset.attributes) {
        if (sheet.attributes[attr.id] == null) sheet.attributes[attr.id] = attr.default;
    }
    for (const pool of ruleset.pools) {
        if (sheet.pools[pool.id] == null) sheet.pools[pool.id] = { value: pool.base, max: pool.max, temp: 0 };
        else if (typeof sheet.pools[pool.id] === 'number') sheet.pools[pool.id] = { value: sheet.pools[pool.id], max: pool.max, temp: 0 };
    }
    if (!member.live || typeof member.live !== 'object') member.live = { state: '', prepares: [], usedAbilities: [] };
    return member;
}

function skillModifier(member, skillName, ruleset) {
    const skill = ruleset.skills.find(s => s.id.toLowerCase() === String(skillName || '').trim().toLowerCase());
    if (!skill || !member) return { found: false, modifier: 0, attribute: '', proficient: false };
    const attrValue = Number(member.sheet.attributes[skill.attribute]);
    const attrMod = Number.isFinite(attrValue) ? ATTRIBUTE_MODIFIER(attrValue) : 0;
    const proficient = Number(member.sheet.skills[skill.id]) > 0 || member.sheet.skills[skill.id] === true;
    const profBonus = proficient ? 2 : 0;
    return { found: true, modifier: attrMod + profBonus, attribute: skill.attribute, proficient };
}

/** Resolve [skill_check: ...] / [dice: ...] without trusting any numbers the model wrote. */
function resolveCheck(state, params, options = {}) {
    const ruleset = getRuleset(state);
    const who = params.who || state.playerName || (state.party[0] && state.party[0].name) || '玩家';
    const member = ensureSheet(state, who, ruleset);
    const skillName = params.skill || params.ability || '';
    const ladder = ruleset.difficultyLadder || DEFAULT_RULESET.difficultyLadder;
    const dc = Number(params.dc != null ? params.dc : ladder[String(params.difficulty || '').toLowerCase()]);
    const expression = params.dice || params.roll || null;

    let result;
    if (expression) {
        const rolled = dice.rollExpression(expression, { seed: options.seed, cursor: options.cursor });
        if (!rolled) return { ok: false, reason: '骰子表达式无效' };
        result = { kind: 'dice', who, expression, rolls: rolled.rolls, flat: rolled.flat, total: rolled.total, cursor: rolled.cursor };
    } else {
        let die;
        if (params.rolls != null && /^\d+$/.test(String(params.rolls).trim())) {
            die = { value: Math.max(1, Math.min(20, Number(params.rolls))), mode: 'player', discarded: null };
        } else {
            die = dice.rollD20({ mode: params.adv ? 'adv' : params.dis ? 'dis' : 'normal', seed: options.seed, cursor: options.cursor });
        }
        const mod = skillName ? skillModifier(member, skillName, ruleset) : { found: false, modifier: 0 };
        const attribute = params.attribute || mod.attribute || '';
        const attrMod = attribute && member ? ATTRIBUTE_MODIFIER(Number(member.sheet.attributes[attribute]) || 10) : 0;
        const modifier = skillName && mod.found ? mod.modifier : attrMod;
        const total = die.value + modifier;
        const hasDc = Number.isFinite(dc) && dc > 0;
        result = {
            kind: 'check', who, skill: skillName || attribute || '基础检定', attribute,
            die: die.value, mode: die.mode, discarded: die.discarded,
            modifier, total, dc: hasDc ? dc : null,
            success: hasDc ? total >= dc : null,
            degree: hasDc ? (total - dc) : null,
            cursor: die.cursor,
        };
    }
    result.card = formatCheckCard(result);
    return Object.assign({ ok: true }, result);
}

function formatCheckCard(r) {
    if (r.kind === 'dice') {
        const detail = r.rolls.map(t => `${t.count}d${t.sides}[${t.values.join(',')}]`).join(' + ');
        return `**掷骰 · ${r.who}** ${r.expression} → ${detail}${r.flat ? ` ${r.flat > 0 ? '+' : ''}${r.flat}` : ''} = **${r.total}**`;
    }
    const bits = [`d20：${r.die}`];
    if (r.mode === 'adv' || r.mode === 'dis') bits.push(`${r.mode === 'adv' ? '优势' : '劣势'} [${(r.discarded || []).join(', ')}]`);
    if (r.modifier) bits.push(`${r.modifier > 0 ? '+' : ''}${r.modifier}`);
    let line = `**检定 · ${r.who}** ${skillLabel(r.skill)}：${bits.join(' ')} = **${r.total}**`;
    if (r.dc != null) line += ` 对抗难度 ${r.dc} → **${r.success ? '成功' : '失败'}**`;
    return line;
}

/** Apply one [sheet:] operation. Returns { ok, reason?, changes }. No partial writes on failure. */
function applySheetOp(state, params) {
    const ruleset = getRuleset(state);
    const who = params.who === 'party' ? 'party' : (params.who || state.playerName || (state.party[0] && state.party[0].name));
    const op = String(params.op || '').toLowerCase();
    const member = who === 'party' ? null : ensureSheet(state, who, ruleset);
    if (who !== 'party' && !member) return { ok: false, reason: `未找到角色卡：${who}` };
    const sheet = member ? member.sheet : null;
    const changes = [];

    const pool = ruleset.pools.find(p => p.id.toLowerCase() === String(params.pool || '').toLowerCase());
    const track = ruleset.tracks.find(t => t.id.toLowerCase() === String(params.track || '').toLowerCase());
    const amount = Number(params.amount);
    const by = Number(params.by);

    switch (op) {
        case 'spend':
        case 'restore':
        case 'damage':
        case 'temp': {
            if (!pool) return { ok: false, reason: '未知的属性池' };
            const entry = sheet ? sheet.pools[pool.id] : (state.hud.trackers[pool.id] || { value: pool.base, max: pool.max, temp: 0 });
            if (!Number.isFinite(amount) || amount < 0) return { ok: false, reason: '数值无效' };
            const before = entry.value;
            if (op === 'spend' && before - amount < 0) return { ok: false, reason: `${pool.label}不足` };
            if (op === 'spend') entry.value = Math.max(0, before - amount);
            else if (op === 'restore' || op === 'heal') entry.value = Math.min(entry.max, before + amount);
            else if (op === 'damage') {
                const absorbed = Math.min(entry.temp || 0, amount);
                entry.temp = (entry.temp || 0) - absorbed;
                entry.value = Math.max(0, before - (amount - absorbed));
            } else if (op === 'temp') entry.temp = Math.max(0, Math.min(entry.max, amount));
            if (!sheet) state.hud.trackers[pool.id] = entry;
            changes.push(`${who}.${pool.label}: ${before} → ${entry.value}`);
            break;
        }
        case 'track': {
            if (!track) return { ok: false, reason: '未知的进度条' };
            const cur = Number(sheet.tracks[track.id] || 0);
            const next = params.to != null ? Math.max(0, Math.min(track.max, Number(params.to) || 0)) : Math.max(0, Math.min(track.max, cur + (Number.isFinite(by) ? by : 1)));
            sheet.tracks[track.id] = next;
            changes.push(`${who}.${track.label}：${cur} → ${next}`);
            break;
        }
        case 'condition': {
            const cond = String(params.condition || '').trim();
            const on = String(params.state || 'on').toLowerCase() !== 'off';
            if (!cond || cond.length > 40) return { ok: false, reason: '状态无效' };
            const idx = sheet.conditions.findIndex(c => c.toLowerCase() === cond.toLowerCase());
            if (on && idx < 0) sheet.conditions.push(cond);
            else if (!on && idx >= 0) sheet.conditions.splice(idx, 1);
            changes.push(`${who}：${on ? '获得状态' : '移除状态'}「${conditionLabel(cond)}」`);
            break;
        }
        case 'state': {
            const val = String(params.state || '').trim();
            if (!val || val.length > 40) return { ok: false, reason: '状态值无效' };
            member.live.state = val;
            changes.push(`${who} 的状态 → ${val}`);
            break;
        }
        case 'note': {
            const field = String(params.field || 'general').slice(0, 40);
            const value = String(params.value ?? '').slice(0, 2000);
            if (value) sheet.notes[field] = value;
            else delete sheet.notes[field];
            changes.push(`${who} 的备注「${field}」${value ? '已保存' : '已清除'}`);
            break;
        }
        case 'rest': {
            const rest = String(params.rest || 'short').slice(0, 30);
            if (!ruleset.rests.includes(rest)) return { ok: false, reason: `未知的休息类型：${rest}` };
            const mult = rest === 'long' ? 1 : 0.5;
            for (const p of ruleset.pools) {
                const entry = sheet.pools[p.id];
                const before = entry.value;
                entry.value = Math.min(entry.max, Math.round(before + (entry.max - before) * mult));
                if (entry.value !== before) changes.push(`${who}.${p.label}: ${before} → ${entry.value}`);
            }
            break;
        }
        case 'pass': {
            const days = Math.max(0, Math.min(365, Number(params.days) || 1));
            stateUtil.advanceTime(state, days * 1440);
            if (params.resting === 'yes') {
                for (const p of ruleset.pools) {
                    const entry = sheet.pools[p.id];
                    entry.value = entry.max;
                }
            }
            changes.push(`${who}：过了 ${days} 天`);
            break;
        }
        case 'use': {
            const name = String(params.name || '').trim();
            if (!name) return { ok: false, reason: '缺少能力名称' };
            const costPool = params.pool ? ruleset.pools.find(p => p.id.toLowerCase() === String(params.pool).toLowerCase()) : ruleset.pools.find(p => p.id === 'mana') || ruleset.pools[0];
            if (costPool) {
                const entry = sheet.pools[costPool.id];
                if (entry.value < 1) return { ok: false, reason: `${costPool.label}不足` };
                entry.value -= 1;
                changes.push(`${who} 使用了「${name}」（-1 ${costPool.label}）`);
            }
            break;
        }
        case 'prepare':
        case 'unprepare': {
            const name = String(params.name || '').trim();
            if (!name) return { ok: false, reason: '缺少能力名称' };
            const list = member.live.prepares || [];
            const idx = list.findIndex(x => x.toLowerCase() === name.toLowerCase());
            if (op === 'prepare' && idx < 0) list.push(name);
            else if (op === 'unprepare' && idx >= 0) list.splice(idx, 1);
            member.live.prepares = list;
            changes.push(`${who}：${op === 'prepare' ? '准备' : '取消准备'}「${name}」`);
            break;
        }
        case 'advance': {
            if (params.ability != null && member) {
                const attr = ruleset.attributes.find(a => a.id.toLowerCase() === String(params.ability).toLowerCase());
                if (!attr) return { ok: false, reason: '未知属性' };
                const cur = Number(member.sheet.attributes[attr.id]) || attr.default;
                const next = params.to != null ? Number(params.to) : cur + (Number.isFinite(by) ? by : 1);
                member.sheet.attributes[attr.id] = Math.max(1, Math.min(30, next));
                changes.push(`${who}.${attr.label || attr.id}：${cur} → ${member.sheet.attributes[attr.id]}`);
            } else if (params.skill != null && member) {
                const key = String(params.skill);
                member.sheet.skills[key] = params.tier != null ? String(params.tier).slice(0, 30) : true;
                changes.push(`${who} 的技能「${skillLabel(key)}」→ ${member.sheet.skills[key]}`);
            } else if (params.field != null) {
                const key = String(params.field).slice(0, 40);
                const target = member ? member.sheet : state.hud.trackers;
                const cur = Number(target[key] || 0);
                target[key] = params.to != null ? Number(params.to) : cur + (Number.isFinite(by) ? by : 0);
                changes.push(`${who} 的「${key}」→ ${target[key]}`);
            } else return { ok: false, reason: '缺少成长目标' };
            break;
        }
        default:
            return { ok: false, reason: `不支持的角色卡操作：${op}` };
    }
    return { ok: true, who, op, changes };
}

module.exports = {
    DEFAULT_RULESET,
    normalizeRuleset,
    getRuleset,
    ensureSheet,
    skillModifier,
    resolveCheck,
    formatCheckCard,
    applySheetOp,
    ATTRIBUTE_MODIFIER,
};
