import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { ROOT, require, createHarness, testChatId, cleanupChat } from './helpers.mjs';

const { guard } = require(path.join(ROOT, 'routes/kit.js'));

test('路由注册数量为 41，入口文件不再直接定义路由', async () => {
    const { routes } = await createHarness();
    assert.equal(routes.length, 41);
    assert.equal(new Set(routes.map(r => `${r.method} ${r.pattern}`)).size, 41);
});

test('/status 契约：ok + id + rulesets', async () => {
    const { call } = await createHarness();
    const r = await call('GET', '/status');
    assert.equal(r.status, 200);
    assert.equal(r.data.ok, true);
    assert.equal(r.data.id, 'marinara-engine');
    assert.ok(Array.isArray(r.data.rulesets) && r.data.rulesets.length >= 1);
});

test('错误契约：无效 chatId / 无效模式返回 400 { ok:false, error }', async () => {
    const { call } = await createHarness();
    const noId = await call('GET', '/state');
    assert.equal(noId.status, 400);
    assert.equal(noId.data.ok, false);
    assert.equal(typeof noId.data.error, 'string');

    const chatId = testChatId('route');
    try {
        const badMode = await call('POST', '/mode', { chatId, mode: 'nonsense' });
        assert.equal(badMode.status, 400);
        assert.equal(badMode.data.ok, false);
    } finally {
        cleanupChat(chatId);
    }
});

test('状态契约：/mode 切换 + /char/update + /state 回读', async () => {
    const { call } = await createHarness();
    const chatId = testChatId('flow');
    try {
        const mode = await call('POST', '/mode', { chatId, mode: 'roleplay' });
        assert.equal(mode.status, 200);
        assert.equal(mode.data.mode, 'roleplay');
        assert.equal(typeof mode.data.stable, 'string');
        assert.equal(typeof mode.data.turn, 'string');

        const ch = await call('POST', '/char/update', { chatId, name: '甲', patch: { affection: 999, mood: '开心' } });
        assert.equal(ch.status, 200);
        const entry = ch.data.state.hud.chars.find(c => c.name === '甲');
        assert.ok(entry, '新角色应被 ensureChar 建档');
        assert.equal(entry.affection, 100);
        assert.equal(entry.mood, '开心');

        const state = await call('GET', `/state?chatId=${encodeURIComponent(chatId)}`);
        assert.equal(state.status, 200);
        assert.equal(state.data.state.mode, 'roleplay');
    } finally {
        cleanupChat(chatId);
    }
});

test('/schedule/action ping 能力探测', async () => {
    const { call } = await createHarness();
    const chatId = testChatId('sched');
    try {
        const r = await call('POST', '/schedule/action', { chatId, action: 'ping' });
        assert.equal(r.status, 200);
        assert.deepEqual(r.data, { ok: true, supported: true });
    } finally {
        cleanupChat(chatId);
    }
});

test('guard：同步抛错与异步 reject 都统一成 500 { ok:false, error }', async () => {
    const seen = [];
    const res = { headersSent: false, status(c) { this.code = c; return this; }, json(d) { seen.push({ code: this.code, data: d }); } };
    guard(() => { throw new Error('boom-sync'); })({}, res);
    await guard(async () => { throw new Error('boom-async'); })({}, res);
    assert.equal(seen.length, 2);
    assert.deepEqual(seen[0], { code: 500, data: { ok: false, error: 'boom-sync' } });
    assert.deepEqual(seen[1], { code: 500, data: { ok: false, error: 'boom-async' } });
});

test('guard：成功返回的 async handler 不被吞掉', async () => {
    const { call } = await createHarness();
    // /worldgen/prompt 走 async 路径，返回统一 ok 结构
    const r = await call('POST', '/worldgen/prompt', { genre: '奇幻', setting: '浮空城' });
    await new Promise(ok => setTimeout(ok, 10));
    assert.equal(r.status, 200);
    assert.equal(r.data.ok, true);
    assert.equal(typeof r.data.system, 'string');
});
