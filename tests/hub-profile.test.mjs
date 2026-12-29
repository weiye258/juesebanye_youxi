import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
    createProfile, cloneProfile, normalizeProfile, applyParsedTag, setStat, stepStat, setStage,
    stepStage, addTag, removeTag, setNote, describeSummary, cleanName, cleanTag, DEFAULT_STATS,
} from '../src/hub/profile.js';
import { parseSecretTag, buildStateTag, parseSecretTags } from '../src/hub/tag.js';

function parsed(text) {
    const raw = buildStateTag({ name: '林晚', stage: 2, stats: { heart: 50, desire: 30, shame: 20, guard: 40 }, tags: {} });
    return parseSecretTag((text || raw).replace(/^\[秘语｜/, '').replace(/\]$/, ''));
}

test('createProfile：默认阶段 0、默认阵营为空、四项默认值、五类标签空数组', () => {
    const p = createProfile('林晚');
    assert.equal(p.camp, '');
    const withCamp = normalizeProfile({ name: '林晚', camp: '配角阵营' });
    assert.equal(withCamp.camp, '配角阵营');
    assert.equal(buildStateTag(Object.assign({}, p, { camp: '主阵营' })).includes('阵营：主阵营'), true);
    assert.equal(p.name, '林晚');
    assert.equal(p.stage, 0);
    assert.deepEqual(p.stats, DEFAULT_STATS);
    assert.deepEqual(Object.keys(p.tags), ['sensitive', 'prefer', 'taboo', 'outfit', 'other']);
    assert.deepEqual(p.tags.prefer, []);
    assert.equal(createProfile('   ').name, '未命名');
});

test('normalizeProfile：坏数据修复（clamp / 去重 / 截断 / 非数组清零）', () => {
    const p = normalizeProfile({
        name: '林晚', stage: 99,
        stats: { heart: 999, desire: -3, shame: 'abc', guard: 40 },
        tags: { prefer: ['被叫名字', '被叫名字', '', '  ', '新标签'], sensitive: '不是数组' },
        note: 'x'.repeat(999),
        history: Array.from({ length: 50 }, (_, i) => ({ t: i })),
    }, '林晚');
    assert.equal(p.stage, 4);
    assert.deepEqual(p.stats, { heart: 100, desire: 0, shame: 0, guard: 40 });
    assert.deepEqual(p.tags.prefer, ['被叫名字', '新标签']);
    assert.deepEqual(p.tags.sensitive, []);
    assert.equal(p.note.length, 600);
    assert.equal(p.history.length, 30);
    // 标签每类上限 12
    const many = normalizeProfile({ name: 'A', tags: { other: Array.from({ length: 30 }, (_, i) => 't' + i) } });
    assert.equal(many.tags.other.length, 12);
    assert.deepEqual(normalizeProfile(null, '凑').name, '凑');
});

test('applyParsedTag：阶段 + 数值增量 + 新标签 + 历史（不可变）', () => {
    const base = createProfile('林晚');
    const tag = parsed('角色：林晚｜阶段：暧昧｜心动+4 情欲+6 羞耻-2 戒备+1｜标签：偏好:被叫名字、敏感点:耳后');
    const r = applyParsedTag(base, tag, { source: 'ai', at: 1234 });
    assert.equal(r.touched, true);
    assert.equal(base.stage, 0, '原档案不被修改');
    assert.equal(r.profile.stage, 2);
    assert.deepEqual(r.profile.stats, { heart: 24, desire: 6, shame: 18, guard: 41 });
    assert.deepEqual(r.profile.tags.prefer, ['被叫名字']);
    assert.deepEqual(r.profile.tags.sensitive, ['耳后']);
    assert.equal(r.profile.updatedAt, 1234);
    assert.equal(r.profile.history.length, 1);
    assert.deepEqual(r.summary, {
        stageChanged: true, prevStage: 0, stage: 2,
        stats: { heart: 4, desire: 6, shame: -2, guard: 1 },
        labelsAdded: [{ kind: 'prefer', text: '被叫名字' }, { kind: 'sensitive', text: '耳后' }],
    });
    assert.equal(describeSummary(r.summary), '阶段 陌生 → 暧昧 · 心动+4 · 情欲+6 · 羞耻-2 · 戒备+1 · 新增偏好「被叫名字」 · 新增敏感点「耳后」');
});

test('applyParsedTag：clamp 边界、净变化为 0 不计、无变化不写历史', () => {
    const base = createProfile('林晚');
    base.stats.heart = 98; base.stats.desire = 2;
    const tag = parsed('角色：林晚｜阶段：陌生｜心动+10 情欲-10');
    const r = applyParsedTag(base, tag, { at: 5 });
    assert.equal(r.profile.stats.heart, 100);
    assert.equal(r.profile.stats.desire, 0);
    assert.deepEqual(r.summary.stats, { heart: 2, desire: -2 });
    assert.equal(r.summary.stageChanged, false);

    // 第一次加标签 → touched；同一标签再来一次 → 已存在不算变化
    const once = applyParsedTag(r.profile, parsed('角色：林晚｜阶段：陌生｜心动+0｜标签：偏好:被叫名字'), { at: 6 });
    assert.equal(once.touched, true);
    assert.deepEqual(once.profile.tags.prefer, ['被叫名字']);
    const same = applyParsedTag(once.profile, parsed('角色：林晚｜阶段：陌生｜心动+0｜标签：偏好:被叫名字'), { at: 7 });
    assert.equal(same.touched, false, '重复标签不产生变化也不写历史');
    assert.equal(same.profile.history.length, once.profile.history.length);
    // 纯 +0 无变化
    const dup = applyParsedTag(r.profile, parsed('角色：林晚｜阶段：陌生｜心动+0'), { at: 6 });
    assert.equal(dup.touched, false);
    assert.equal(dup.profile.history.length, r.profile.history.length);
});

test('applyParsedTag：绝对赋值（无符号）与历史只保留最近 30 条', () => {
    const first = applyParsedTag(createProfile('林晚'), parsed('角色：林晚｜心动 77 情欲 12'), { at: 1 });
    assert.equal(first.profile.stats.heart, 77);
    assert.equal(first.profile.stats.desire, 12);
    let p = first.profile;
    const before = p.stats.desire;
    for (let i = 0; i < 40; i++) {
        p = applyParsedTag(p, parsed('角色：林晚｜情欲+1'), { at: i + 2 }).profile;
    }
    assert.equal(p.stats.desire, before + 40);
    assert.equal(p.history.length, 30, '历史滚动保留最近 30 条');
});

test('setStat / stepStat / setStage / stepStage / addTag / removeTag / setNote', () => {
    const p = createProfile('林晚');
    const s1 = setStat(p, 'heart', 150);
    assert.equal(s1.value, 100); assert.equal(s1.changed, true); assert.equal(s1.delta, 80);
    const s2 = setStat(s1.profile, 'heart', 100);
    assert.equal(s2.changed, false); assert.equal(s2.delta, 0);
    assert.equal(setStat(p, '不认识', 10).changed, false);

    const st = stepStat(p, 'desire', 5);
    assert.equal(st.value, 5); assert.equal(st.delta, 5);
    const clamped = stepStat({ ...p, stats: { ...p.stats, guard: 98 } }, 'guard', 5);
    assert.equal(clamped.value, 100); assert.equal(clamped.delta, 2);

    const g = setStage(p, 3);
    assert.equal(g.to, 3); assert.equal(g.changed, true);
    assert.equal(stepStage(p, 1).to, 1);
    assert.equal(stepStage(p, -1).to, 0, '不回绕到负数');
    assert.equal(setStage(g.profile, 99).to, 4);

    const a1 = addTag(p, 'prefer', '  被叫名字 ');
    assert.equal(a1.added, true); assert.deepEqual(a1.profile.tags.prefer, ['被叫名字']);
    assert.equal(addTag(a1.profile, 'prefer', '被叫名字').added, false);
    assert.equal(addTag(a1.profile, '不存在类别', '别的').profile.tags.other[0], '别的');
    const r1 = removeTag(a1.profile, 'prefer', '被叫名字');
    assert.equal(r1.removed, true); assert.deepEqual(r1.profile.tags.prefer, []);
    assert.equal(removeTag(a1.profile, 'prefer', '根本没有').removed, false);

    const n = setNote(p, '喜欢早上喝咖啡');
    assert.equal(n.changed, true); assert.equal(n.profile.note, '喜欢早上喝咖啡');
    assert.equal(setNote(n.profile, '喜欢早上喝咖啡').changed, false);

    // 每类超过 12 个不再加
    let full = createProfile('林晚');
    for (let i = 0; i < 13; i++) full = addTag(full, 'other', '标签' + i).profile;
    assert.equal(full.tags.other.length, 12);
    assert.equal(addTag(full, 'other', '第13个').full, true);
});

test('cleanName / cleanTag / cloneProfile', () => {
    assert.equal(cleanName('  林   晚  '), '林 晚');
    assert.equal(cleanName('x'.repeat(60)).length, 24);
    assert.equal(cleanTag('  #标签。 '), '标签');
    const p = createProfile('林晚');
    const c = cloneProfile(p);
    c.tags.prefer.push('新');
    c.stats.heart = 99;
    assert.deepEqual(p.tags.prefer, []);
    assert.equal(p.stats.heart, DEFAULT_STATS.heart);
});

test('标签往返：buildStateTag 生成 → parseSecretTags 解析后应用', () => {
    const p = {
        name: '阿青', stage: 1,
        stats: { heart: 30, desire: 10, shame: 40, guard: 60 },
        tags: { sensitive: ['腰侧'], prefer: [], taboo: ['强迫'], outfit: ['白衬衫'], other: ['怕黑'] },
    };
    const raw = buildStateTag(p, { sceneText: '雨夜 · 回廊' });
    const [tag] = parseSecretTags(raw);
    assert.equal(tag.char, '阿青');
    assert.equal(tag.stage, 1);
    assert.deepEqual(tag.labels, [
        { kind: 'sensitive', text: '腰侧' },
        { kind: 'taboo', text: '强迫' },
        { kind: 'outfit', text: '白衬衫' },
        { kind: 'other', text: '怕黑' },
    ]);
    const r = applyParsedTag(createProfile('阿青'), tag, { at: 1 });
    assert.deepEqual(r.profile.tags.taboo, ['强迫']);
    assert.deepEqual(r.profile.stats, p.stats);
});
