import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
    STAGES, parseStatsSegment, parseLabelsSegment, parseSecretTag, parseSecretTags,
    hasSecretTag, splitSecretText, stripSecretTags, buildStateTag, secretRulesText,
    stageIndex, clamp100, clampStage, statKey, tagKind,
} from '../src/hub/tag.js';

test('parseStatsSegment：带符号是增量，不带符号是绝对值，全角符号也认', () => {
    const ops = parseStatsSegment('心动+4 情欲-2 羞耻 30 戒备－1');
    assert.deepEqual(ops, [
        { key: 'heart', op: 'add', value: 4 },
        { key: 'desire', op: 'add', value: -2 },
        { key: 'shame', op: 'set', value: 30 },
        { key: 'guard', op: 'add', value: -1 },
    ]);
});

test('parseStatsSegment：别名与全角数字', () => {
    const ops = parseStatsSegment('好感＋２，警惕 60，情欲＋0');
    assert.deepEqual(ops, [
        { key: 'heart', op: 'add', value: 2 },
        { key: 'guard', op: 'set', value: 60 },
        { key: 'desire', op: 'add', value: 0 },
    ]);
});

test('parseStatsSegment：不认识的词忽略，不抛错', () => {
    assert.deepEqual(parseStatsSegment('颜值+5 心动+1'), [{ key: 'heart', op: 'add', value: 1 }]);
    assert.deepEqual(parseStatsSegment(''), []);
    assert.deepEqual(parseStatsSegment(null), []);
});

test('parseLabelsSegment：类别别名、去重、未知类别归 other', () => {
    const items = parseLabelsSegment('敏感点:耳后、偏好:被叫名字、早上好、敏感带：耳后');
    assert.deepEqual(items, [
        { kind: 'sensitive', text: '耳后' },
        { kind: 'prefer', text: '被叫名字' },
        { kind: 'other', text: '早上好' },
    ]);
    // 第二遍「敏感带：耳后」与第一条重复被去掉
    assert.equal(items.length, 3);
});

test('parseSecretTag：解析完整状态标签（玩家发出格式）', () => {
    const tag = parseSecretTag('角色：林晚｜阶段：暧昧｜心动62 情欲40 羞耻25 戒备30｜标签：敏感点:耳后、偏好:被叫名字｜场景：深夜书房 · 独处（书房／深夜）');
    assert.equal(tag.char, '林晚');
    assert.equal(tag.stage, 2);
    assert.deepEqual(tag.stats, [
        { key: 'heart', op: 'set', value: 62 },
        { key: 'desire', op: 'set', value: 40 },
        { key: 'shame', op: 'set', value: 25 },
        { key: 'guard', op: 'set', value: 30 },
    ]);
    assert.deepEqual(tag.labels, [{ kind: 'sensitive', text: '耳后' }, { kind: 'prefer', text: '被叫名字' }]);
    assert.equal(tag.scene, '深夜书房 · 独处（书房／深夜）');
});

test('parseSecretTag：解析 AI 回报的变化量', () => {
    const tag = parseSecretTag('角色：林晚｜阶段：亲密｜心动+4 情欲+6 羞耻-2 戒备+1｜标签：偏好:新发现');
    assert.equal(tag.char, '林晚');
    assert.equal(tag.stage, 3);
    assert.deepEqual(tag.stats, [
        { key: 'heart', op: 'add', value: 4 },
        { key: 'desire', op: 'add', value: 6 },
        { key: 'shame', op: 'add', value: -2 },
        { key: 'guard', op: 'add', value: 1 },
    ]);
    assert.deepEqual(tag.labels, [{ kind: 'prefer', text: '新发现' }]);
});

test('parseSecretTag：容错——未知阶段/未知段/裸数值段/「状态」前缀', () => {
    assert.equal(parseSecretTag('角色：林晚｜阶段：乱七八糟').stage, -1);
    assert.deepEqual(parseSecretTag('角色：林晚｜胡言乱语｜心动+2').stats, [{ key: 'heart', op: 'add', value: 2 }]);
    assert.deepEqual(parseSecretTag('角色：林晚｜状态：情欲+3').stats, [{ key: 'desire', op: 'add', value: 3 }]);
    assert.deepEqual(parseSecretTag('角色：林晚｜警惕：60').stats, [{ key: 'guard', op: 'set', value: 60 }]);
    assert.equal(parseSecretTag('').char, '');
    assert.deepEqual(parseSecretTag('').stats, []);
});

test('parseSecretTags：方括号 / 【】 / 空格都认，返回位置区间', () => {
    const text = '她笑了。\n[秘语｜角色：林晚｜阶段：暧昧｜心动+2]\n结尾';
    const list = parseSecretTags(text);
    assert.equal(list.length, 1);
    assert.equal(list[0].raw, '[秘语｜角色：林晚｜阶段：暧昧｜心动+2]');
    assert.equal(text.slice(list[0].start, list[0].end), list[0].raw);
    assert.equal(parseSecretTags('【秘语｜角色：阿青｜阶段：试探】')[0].char, '阿青');
    assert.equal(parseSecretTags('（正文）[秘 语｜角色：阿青]')[0].char, '阿青');
    assert.equal(hasSecretTag('普通聊天'), false);
    assert.equal(hasSecretTag('[秘语者] 不是标签'), false);
});

test('stripSecretTags 与 splitSecretText：只去标签，正文原样', () => {
    const text = '她把杯子放下。\n[秘语｜角色：林晚｜阶段：暧昧｜心动+2]\n\n然后看向你。';
    assert.equal(stripSecretTags(text), '她把杯子放下。\n\n然后看向你。');
    const segs = splitSecretText('A[秘语｜角色：林晚｜心动+1]B');
    assert.deepEqual(segs.map(s => s.type), ['text', 'tag', 'text']);
    assert.equal(segs[1].text, '[秘语｜角色：林晚｜心动+1]');
    assert.equal(stripSecretTags('没有标签'), '没有标签');
});

test('buildStateTag：与解析器往返一致；场景与标签按格式输出', () => {
    const profile = {
        name: '林晚', stage: 2,
        stats: { heart: 62, desire: 40, shame: 25, guard: 30 },
        tags: { sensitive: ['耳后'], prefer: ['被叫名字'], taboo: [], outfit: [], other: [] },
    };
    const raw = buildStateTag(profile, { sceneText: '深夜书房 · 独处（书房／深夜）' });
    assert.equal(raw, '[秘语｜角色：林晚｜阶段：暧昧｜心动62 情欲40 羞耻25 戒备30｜标签：敏感点:耳后、偏好:被叫名字｜场景：深夜书房 · 独处（书房／深夜）]');
    const back = parseSecretTag(raw.replace(/^\[秘语｜/, '').replace(/\]$/, ''));
    assert.equal(back.char, '林晚');
    assert.equal(back.stage, 2);
    assert.deepEqual(back.stats.map(s => [s.key, s.value]), [['heart', 62], ['desire', 40], ['shame', 25], ['guard', 30]]);
    assert.deepEqual(back.labels, [{ kind: 'sensitive', text: '耳后' }, { kind: 'prefer', text: '被叫名字' }]);
    // 空标签 / 无场景时省略对应段
    const bare = buildStateTag({ name: '林晚', stage: 0, stats: { heart: 0, desire: 0, shame: 0, guard: 0 }, tags: {} });
    assert.ok(!bare.includes('标签：'));
    assert.ok(!bare.includes('场景：'));
    assert.equal(buildStateTag({ name: '' }), '');
});

test('buildStateTag：字段里的方括号/竖线会被清掉，不会破坏标签边界', () => {
    const raw = buildStateTag({ name: '阿|青', stage: 1, stats: { heart: 1, desire: 2, shame: 3, guard: 4 }, tags: { prefer: ['[被叫]名字'] } });
    assert.equal(parseSecretTags(raw).length, 1);
    assert.equal(parseSecretTags(raw)[0].char.length > 0, true);
});

test('stageIndex / statKey / tagKind / clamp 边界', () => {
    assert.equal(stageIndex('陌生'), 0);
    assert.equal(stageIndex('暧昧期'), 2);
    assert.equal(stageIndex('沉迷'), 4);
    assert.equal(stageIndex('亲密（阶段3）'), 3);
    assert.equal(stageIndex('3'), 3);
    assert.equal(stageIndex('不存在'), -1);
    assert.equal(stageIndex(99), 4);
    assert.equal(statKey('好感'), 'heart');
    assert.equal(statKey('性欲'), 'desire');
    assert.equal(statKey('不认识'), null);
    assert.equal(tagKind('敏感点'), 'sensitive');
    assert.equal(tagKind('穿搭'), 'outfit');
    assert.equal(tagKind('乱写'), null);
    assert.equal(clamp100('80'), 80);
    assert.equal(clamp100(999), 100);
    assert.equal(clamp100(-5), 0);
    assert.equal(clamp100('abc'), 0);
    assert.equal(clampStage(-3), 0);
    assert.equal(clampStage(9), STAGES.length - 1);
});

test('secretRulesText：包含格式示例与角色名，并支持自定义模板占位符', () => {
    const txt = secretRulesText('林晚');
    assert.ok(txt.includes('林晚'));
    assert.ok(txt.includes('[秘语｜角色：X｜阶段：阶段名｜心动+2 情欲+3 羞耻-1 戒备+0｜标签：类别:新标签]'));
    assert.ok(txt.includes('陌生/试探/暧昧/亲密/沉迷'));
    assert.ok(secretRulesText('').includes('秘语 Hub'));
    const custom = secretRulesText('林晚', '自定义协议：当前 {{activeName}}。{{who}}末尾写 [秘语｜角色：{{activeName}}]');
    assert.equal(custom, '自定义协议：当前 林晚。玩家当前正在互动的角色是「林晚」。末尾写 [秘语｜角色：林晚]');
    assert.ok(secretRulesText('林晚', '   ').includes('秘语 Hub'), '空模板回退默认');
});
