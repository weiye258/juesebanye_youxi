// 主持回复按角色拆分：角色台词/动作归各自名下，其余归主持人
import test from 'node:test';
import assert from 'node:assert/strict';
import { splitHostReply } from '../src/domains/split-reply.js';
import { findLastRound, groupRounds } from '../src/domains/turn-round.js';

const members = [
    { name: '王秀兰', avatar: '王秀兰.png' },
    { name: '王建国', avatar: '王建国.png' },
];

test('splitHostReply: 叙述归主持，角色台词与动作按角色合并，并带角色头像', () => {
    const stageText = [
        '客厅里静了一瞬。',
        '[王秀兰] [main] [shy]: 她攥着衣角，低声说：“别过来。”',
        '[王建国] [main]: 站在门口没动。',
        '[王秀兰] [action]: 又往后退了半步。',
        '窗外的风吹动窗帘。',
    ].join('\n');
    const parts = splitHostReply({ stageText, text: 'clean', hostName: '主主持', members });
    assert.deepEqual(parts.map(p => p.name), ['主主持', '王秀兰', '王建国']);
    assert.equal(parts[0].mes, '客厅里静了一瞬。\n窗外的风吹动窗帘。');
    assert.equal(parts[1].mes, '她攥着衣角，低声说：“别过来。”\n又往后退了半步。');
    assert.ok(parts[1].force_avatar.startsWith('/thumbnail?type=avatar&file='));
    assert.ok(decodeURIComponent(parts[1].force_avatar).includes('王秀兰.png'));
    assert.equal(parts[2].mes, '站在门口没动。');
});

test('splitHostReply: 没有台词行时整段归主持人，不拆身份', () => {
    const parts = splitHostReply({ stageText: '纯叙述的一段。', text: '纯叙述的一段。', hostName: '配角主持', members });
    assert.equal(parts.length, 1);
    assert.equal(parts[0].name, '配角主持');
    assert.equal(parts[0].role, 'host');
    assert.equal(parts[0].mes, '纯叙述的一段。');
});

test('splitHostReply: 本拍锁定角色时丢弃其他角色的台词段', () => {
    const stageText = [
        '卧室里静了一瞬。',
        '[王秀兰] [main]: 她压低声音：“别过来。”',
        '[王建国] [main]: 他端着碗推门进来。',
    ].join('\n');
    const parts = splitHostReply({ stageText, text: 'clean', hostName: '主主持', lockedSpeaker: '王秀兰', members });
    assert.deepEqual(parts.map(p => p.name), ['主主持', '王秀兰']);
    assert.equal(parts[0].mes, '卧室里静了一瞬。');
    assert.equal(parts[1].mes, '她压低声音：“别过来。”');
});

test('splitHostReply: 非群聊成员角色仍归自己名下，但没有头像', () => {
    const parts = splitHostReply({
        stageText: '[邻居] [main]: 探头看了一眼。',
        text: 'x', hostName: '主主持', members,
    });
    assert.equal(parts.length, 1);
    assert.equal(parts[0].name, '邻居');
    assert.equal(parts[0].force_avatar, undefined);
});

test('findLastRound: 拆分出来的角色片段和收尾主持消息算同一轮，沿用同一个快照键', () => {
    const chat = [
        { is_user: true, mes: '进去' },
        { is_user: false, mes: '旁白', extra: { mariSplit: true, mariSplitStart: 2 } },
        { is_user: false, mes: '王秀兰', extra: { mariSplit: true, mariSplitStart: 2, mariTurn: { kind: 'player' }, mariSnapKey: 2 } },
    ];
    assert.deepEqual(findLastRound(chat), { aiIndex: 2, startIndex: 0 });
    const rounds = groupRounds(chat);
    assert.equal(rounds.length, 1);
    assert.equal(rounds[0].user.content, '进去');
    assert.deepEqual(rounds[0].parts.map(p => p.text), ['旁白', '王秀兰']);
    assert.deepEqual(rounds[0].parts.map(p => p.index), [1, 2]);
});