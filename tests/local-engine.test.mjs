import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
    OUT_FILE, buildLocalEngineSource, listEngineModules,
    parseLocalEngineModules, resolveEngineDir,
} from '../build/build-local-engine.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const engineDir = resolveEngineDir();
const engineAvailable = fs.existsSync(path.join(engineDir, 'index.js'));
const backendTestsAvailable = engineAvailable && fs.existsSync(path.join(engineDir, 'tests/helpers.mjs'));

/** 在 Node 里执行本地引擎（内存 fs；无 IndexedDB 时自动降级为纯内存） */
function bootLocalEngine() {
    const code = fs.readFileSync(OUT_FILE, 'utf8');
    const ctx = {
        console, URL, URLSearchParams, Blob, TextEncoder, TextDecoder,
        setTimeout, clearTimeout, Promise, Uint8Array, ArrayBuffer,
        crypto: crypto.webcrypto,
    };
    ctx.globalThis = ctx;
    vm.createContext(ctx);
    vm.runInContext(code, ctx);
    return ctx.MarinaraLocalEngine;
}

test('vendor 本地引擎与后端源码同源（跑 npm run build 即可同步，禁止手改 vendor）', { skip: !engineAvailable && '找不到服务端插件目录' }, () => {
    const expected = buildLocalEngineSource(engineDir);
    const actual = fs.readFileSync(OUT_FILE, 'utf8');
    assert.equal(actual, expected, 'vendor/marinara-engine.local.js 与服务端源码不一致，请运行 npm run build');
});

test('vendor 里的模块清单与后端文件一一对应，且每个模块源码逐字一致', { skip: !engineAvailable && '找不到服务端插件目录' }, () => {
    const text = fs.readFileSync(OUT_FILE, 'utf8');
    const modules = parseLocalEngineModules(text);
    const expectedIds = listEngineModules(engineDir);
    assert.deepEqual(Object.keys(modules).sort(), expectedIds.sort());
    assert.ok(modules['index.js'] && modules['index.js'].includes("require('./routes/meta')"), 'index.js 只做路由注册');
    assert.ok(modules['engine/storage.js'] && modules['engine/storage.js'].includes('writeFileAtomic'));
    assert.ok(modules['engine/migrations.js'] && modules['engine/migrations.js'].includes('CURRENT_VERSION'));
    assert.ok(modules['routes/kit.js'] && modules['routes/kit.js'].includes('function guard'));
    for (const id of expectedIds) {
        const src = fs.readFileSync(path.join(engineDir, id), 'utf8').replace(/\r\n/g, '\n').trimEnd();
        assert.equal(modules[id], src, `模块 ${id} 与后端源码不一致`);
    }
});

test('本地引擎垫片具备原子写所需 fs API（copyFileSync / renameSync）', () => {
    const shim = fs.readFileSync(path.join(ROOT, 'build/local-engine-shim.js'), 'utf8');
    assert.match(shim, /copyFileSync:\s*function/);
    assert.match(shim, /renameSync:\s*function/);
    const out = fs.readFileSync(OUT_FILE, 'utf8');
    assert.ok(out.includes('copyFileSync: function') && out.includes('renameSync: function'));
});

test('本地引擎（离线）状态读写跑通，写入自动生成 .bak 备份，存档版本为当前迁移版本', async () => {
    const eng = bootLocalEngine();
    await eng.init();
    const chatId = `__local_test_${process.pid}_${Date.now()}`;
    const hash = crypto.createHash('sha256').update(chatId, 'utf8').digest('hex').slice(0, 32);
    const file = `/marinara/data/${hash}.json`;

    const status = await eng.call('GET', '/status');
    assert.equal(status.status, 200);
    assert.equal(status.data.ok, true);

    const mode1 = await eng.call('POST', '/mode', { chatId, mode: 'roleplay' });
    assert.equal(mode1.status, 200);
    assert.equal(mode1.data.mode, 'roleplay');
    const state1 = await eng.call('GET', `/state?chatId=${encodeURIComponent(chatId)}`);
    assert.equal(state1.data.state.mode, 'roleplay');
    assert.equal(eng._fs.existsSync(file), true);
    assert.equal(eng._fs.existsSync(`${file}.bak`), false, '首次写入没有旧文件可备份');

    const mode2 = await eng.call('POST', '/mode', { chatId, mode: 'game' });
    assert.equal(mode2.data.mode, 'game');
    assert.equal(eng._fs.existsSync(`${file}.bak`), true, '第二次写入应把旧存档备份为 .bak');
    const main = JSON.parse(eng._fs.readFileSync(file, 'utf8'));
    const bak = JSON.parse(eng._fs.readFileSync(`${file}.bak`, 'utf8'));
    assert.equal(main.mode, 'game');
    assert.equal(main.v, 3);
    assert.equal(bak.mode, 'roleplay');
    const leftovers = eng._fs.readdirSync('/marinara/data').filter(f => f.includes('.tmp-'));
    assert.equal(leftovers.length, 0, '不应残留临时文件');

    const ping = await eng.call('POST', '/schedule/action', { chatId, action: 'ping' });
    assert.equal(ping.data.ok, true);
    assert.equal(ping.data.supported, true);

    const bad = await eng.call('POST', '/mode', { chatId, mode: 'nope' });
    assert.equal(bad.status, 400);
    assert.equal(bad.data.ok, false);
});

test('本地引擎：损坏主存档可从 .bak 自动恢复', async () => {
    const eng = bootLocalEngine();
    await eng.init();
    const chatId = `__local_recover_${process.pid}_${Date.now()}`;
    const hash = crypto.createHash('sha256').update(chatId, 'utf8').digest('hex').slice(0, 32);
    const file = `/marinara/data/${hash}.json`;
    await eng.call('POST', '/mode', { chatId, mode: 'roleplay' });
    await eng.call('POST', '/mode', { chatId, mode: 'game' });
    eng._fs.writeFileSync(file, '{broken', 'utf8');
    const state = await eng.call('GET', `/state?chatId=${encodeURIComponent(chatId)}`);
    assert.equal(state.status, 200);
    assert.equal(state.data.state.mode, 'roleplay', '主存档损坏时应从 .bak 读到上一次的 roleplay');
});

test('本地引擎（离线）与在线后端行为一致：同请求序列返回相同的关键结果', { skip: !backendTestsAvailable && '找不到服务端插件或其测试助手' }, async () => {
    const { createHarness, testChatId, cleanupChat } = await import(pathToFileURL(path.join(engineDir, 'tests/helpers.mjs')).href);
    const online = await createHarness();
    const offline = bootLocalEngine();
    await offline.init();
    const onlineChat = testChatId('parity');
    const offlineChat = `__local_parity_${process.pid}_${Date.now()}`;
    try {
        for (const [method, url, body0] of [
            ['GET', '/status', {}],
            ['POST', '/mode', { mode: 'roleplay' }],
            ['GET', '/state', {}],
            ['POST', '/char/update', { name: '甲', patch: { affection: 999, mood: '开心' } }],
            ['POST', '/mode', { mode: 'bad' }],
            ['POST', '/schedule/action', { action: 'ping' }],
            ['GET', '/state', {}],
        ]) {
            const bodyOn = { ...body0, chatId: onlineChat };
            const bodyOff = { ...body0, chatId: offlineChat };
            let urlOn = url;
            let urlOff = url;
            if (url === '/state') {
                urlOn = `/state?chatId=${encodeURIComponent(onlineChat)}`;
                urlOff = `/state?chatId=${encodeURIComponent(offlineChat)}`;
            }
            const a = await online.call(method, urlOn, bodyOn);
            const b = await offline.call(method, urlOff, bodyOff);
            assert.equal(b.status, a.status, `${method} ${url} 状态码不一致`);
            assert.equal(b.data.ok, a.data.ok, `${method} ${url} ok 不一致`);
            if (method === 'POST' && url === '/mode' && a.status === 200) assert.equal(b.data.mode, a.data.mode);
            if (method === 'POST' && url === '/char/update') {
                const ca = a.data.state.hud.chars.find(c => c.name === '甲');
                const cb = b.data.state.hud.chars.find(c => c.name === '甲');
                assert.equal(cb.affection, ca.affection);
                assert.equal(cb.mood, ca.mood);
            }
            if (method === 'GET' && url === '/state' && a.status === 200) assert.equal(b.data.state.mode, a.data.state.mode);
        }
    } finally {
        cleanupChat(onlineChat);
    }
});
