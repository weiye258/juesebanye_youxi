import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const serverRoot = path.resolve(process.cwd(), 'server-plugin');
let helpers = null;
try {
    require.resolve('express', { paths: [serverRoot] });
    helpers = await import(pathToFileURL(path.join(serverRoot, 'tests/helpers.mjs')).href);
} catch (_) { /* 无 express 时跳过在线后端集成测试 */ }

test('Game 开局状态机：setup → blueprint → ready → claim-start（只认领一次）', { skip: !helpers && '无 express' }, async () => {
    const { createHarness, testChatId, cleanupChat } = helpers;
    const h = await createHarness();
    const chatId = testChatId('launch_game');
    try {
        const s = await h.call('POST', '/session/launch-setup', {
            chatId, mode: 'game', worldName: '测试家庭', overview: '周五深夜的两层住宅', genre: '', tone: '',
            roleplaySpeakerLock: false,
        });
        assert.equal(s.status, 200);
        assert.equal(s.data.phase, 'setup');
        assert.equal(s.data.state.world.overview, '周五深夜的两层住宅');
        assert.equal(s.data.state.world.genre, '');

        // setup 阶段未允许直接 claim-start 返回 409
        const early = await h.call('POST', '/session/claim-start', { chatId, skipOpening: false });
        assert.equal(early.status, 409);

        const bp = await h.call('POST', '/session/apply-blueprint', {
            chatId,
            blueprint: JSON.stringify({
                name: '测试家庭蓝图',
                overview: '两层家庭住宅蓝图',
                locations: [{ name: '客厅' }, { name: '主卧' }],
            }),
        });
        assert.equal(bp.status, 200);
        assert.equal(bp.data.phase, 'ready');
        assert.equal(bp.data.state.world.name, '测试家庭蓝图');

        const c1 = await h.call('POST', '/session/claim-start', { chatId, skipOpening: false });
        assert.equal(c1.status, 200);
        assert.equal(c1.data.alreadyStarted, false);
        const c2 = await h.call('POST', '/session/claim-start', { chatId, skipOpening: false });
        assert.equal(c2.status, 200);
        assert.equal(c2.data.alreadyStarted, true, '刷新/双击再次 claim 不应重复触发开场');
    } finally {
        cleanupChat(chatId);
    }
});

test('同名群新聊天默认干净开局，不继承旧聊天世界；Roleplay 重置 HUD 控件', { skip: !helpers && '无 express' }, async () => {
    const { createHarness, testChatId, cleanupChat } = helpers;
    const h = await createHarness();
    const cA = testChatId('donor');
    const cB = testChatId('fresh');
    try {
        await h.call('POST', '/session/launch-setup', { chatId: cA, mode: 'game', worldName: '旧世界', overview: '旧世界概述' });
        await h.call('POST', '/session/apply-blueprint', {
            chatId: cA, blueprint: JSON.stringify({ name: '旧世界', overview: '旧世界概述' }),
        });
        await h.call('POST', '/roster/sync', { chatId: cA, isGroup: true, groupName: '王家群', members: [{ name: '王秀兰' }] });

        const r = await h.call('POST', '/roster/sync', { chatId: cB, isGroup: true, groupName: '王家群', members: [{ name: '王秀兰' }] });
        assert.equal(r.status, 200);
        assert.notEqual(r.data.state.world.name, '旧世界', '同名新群不应继承旧群世界名');

        const l = await h.call('POST', '/session/launch-setup', { chatId: cB, mode: 'roleplay', roleplaySpeakerLock: true });
        assert.equal(l.data.state.mode, 'roleplay');
        assert.equal(l.data.state.phase, 'active');
        assert.deepEqual(l.data.state.hud.widgets, []);
        assert.equal(l.data.state.roleplaySpeakerLock, true);
    } finally {
        cleanupChat(cA);
        cleanupChat(cB);
    }
});

test('Roleplay 发言锁定：玩家说睡着后跳过该角色、历史改写为锁定视角、醒来恢复候选', { skip: !helpers && '无 express' }, async () => {
    const { createHarness, testChatId, cleanupChat } = helpers;
    const h = await createHarness();
    const chatId = testChatId('rp_lock');
    try {
        await h.call('POST', '/session/launch-setup', { chatId, mode: 'roleplay', roleplaySpeakerLock: true });
        await h.call('POST', '/roster/sync', {
            chatId, isGroup: true, groupName: '家庭',
            members: [{ name: '王秀兰' }, { name: '王建国' }],
        });
        const p1 = await h.call('POST', '/turn/policy', {
            chatId, lastUserText: '王建国睡着了，我看着他。',
            history: [{ role: 'user', name: '玩家', content: '晚安' }],
        });
        assert.equal(p1.status, 200);
        assert.ok(p1.data.appliedFacts.includes('王建国'));
        assert.equal(p1.data.decision.speaker, '王秀兰');
        assert.ok(p1.data.decision.blocked.some(b => b.name === '王建国' && b.reason.includes('睡')));

        const prep = await h.call('POST', '/turn/prepare', {
            chatId, speakerLock: true, targetSpeaker: '王秀兰', lastUserText: '',
            history: [
                { role: 'user', name: '玩家', content: '晚安' },
                { role: 'assistant', name: '王建国', content: '哼，我先睡了。' },
                { role: 'assistant', name: '王秀兰', content: '晚安，老公。' },
            ],
        });
        assert.equal(prep.status, 200);
        assert.ok(Array.isArray(prep.data.history));
        const jg = prep.data.history.find(m => m.content.includes('我先睡了'));
        assert.equal(jg.role, 'user', '其他角色发言必须改写成 user 视角');
        assert.ok(jg.content.startsWith('【王建国】'));
        const xl = prep.data.history.find(m => m.content.includes('晚安，老公'));
        assert.equal(xl.role, 'assistant');
        assert.ok(prep.data.turn.includes('<speaker_lock>') && prep.data.turn.includes('王秀兰'));

        const p2 = await h.call('POST', '/turn/policy', { chatId, lastUserText: '王建国醒了，我叫醒了他', history: [] });
        assert.ok(!p2.data.decision.blocked.some(b => b.name === '王建国'), '醒来事实优先，解除睡着拦截');
    } finally {
        cleanupChat(chatId);
    }
});

test('Conversation 模式：注入对话提示词、不写游戏控件、默认跳过游戏标签解析', { skip: !helpers && '无 express' }, async () => {
    const { createHarness, testChatId, cleanupChat } = helpers;
    const h = await createHarness();
    const chatId = testChatId('conv');
    try {
        await h.call('POST', '/session/launch-setup', {
            chatId, mode: 'conversation', playerName: '峰儿',
            conversationPrompt: '自定义聊天规则：你是{{user}}的好友。', conversationPromptEnabled: true,
        });
        const prep = await h.call('POST', '/turn/prepare', { chatId });
        assert.equal(prep.status, 200);
        assert.equal(prep.data.mode, 'conversation');
        assert.ok(prep.data.stable.includes('自定义聊天规则：你是峰儿的好友。'));

        const proc = await h.call('POST', '/turn/process', { chatId, text: '在吗 <bond>好感+10</bond>' });
        assert.equal(proc.data.skipped, true);
        assert.equal(proc.data.text, '在吗 <bond>好感+10</bond>');

        await h.call('POST', '/session/launch-setup', {
            chatId, mode: 'conversation', conversationPromptEnabled: false,
        });
        const prepOff = await h.call('POST', '/turn/prepare', { chatId });
        assert.equal(prepOff.data.disabled, true);
    } finally {
        cleanupChat(chatId);
    }
});

test('显式 members 隔离旧聊天名单，rp-lock 接口同步开关状态', { skip: !helpers && '无 express' }, async () => {
    const { createHarness, testChatId, cleanupChat } = helpers;
    const h = await createHarness();
    const cA = testChatId('old_roster');
    const cB = testChatId('new_roster');
    try {
        await h.call('POST', '/roster/sync', {
            chatId: cA, isGroup: true, groupName: '旧群', members: [{ name: '王建国' }, { name: '王秀兰' }],
        });
        await h.call('POST', '/session/launch-setup', { chatId: cA, mode: 'roleplay' });
        const l = await h.call('POST', '/session/launch-setup', {
            chatId: cB, mode: 'roleplay', roleplaySpeakerLock: true,
            members: [{ name: '王秀兰' }], isGroup: false,
        });
        assert.equal(l.status, 200);
        const names = (l.data.state.roster.members || []).map(m => m.name);
        assert.ok(names.includes('王秀兰') && !names.includes('王建国'), '显式 members 时不残留旧聊天成员');
        const off = await h.call('POST', '/session/rp-lock', { chatId: cB, enabled: false });
        assert.equal(off.data.roleplaySpeakerLock, false);
        const st = await h.call('GET', '/state?chatId=' + encodeURIComponent(cB), {});
        assert.equal(st.data.state.roleplaySpeakerLock, false);
    } finally {
        cleanupChat(cA); cleanupChat(cB);
    }
});

test('历史改写识别消息 extra.mariCharacter 作为真实说话人', () => {
    const tpLib = require(path.join(serverRoot, 'engine/turn-policy.js'));
    const out = tpLib.rewriteHistoryForSpeaker([
        { role: 'assistant', name: '旁白', content: '秀兰抬头看他', extra: { mariCharacter: '王秀兰' } },
        { role: 'assistant', name: '王建国', content: '我在旁边打呼噜' },
    ], '王秀兰', '玩家');
    assert.equal(out[0].role, 'assistant');
    assert.equal(out[1].role, 'user');
});
