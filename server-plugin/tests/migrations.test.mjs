import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, require, stateFileFor, testChatId, cleanupChat } from './helpers.mjs';

const migrations = require(path.join(ROOT, 'engine/migrations.js'));
const stateUtil = require(path.join(ROOT, 'engine/state.js'));

test('defaultState 使用当前存档版本号', () => {
    assert.equal(stateUtil.defaultState('x').v, migrations.CURRENT_VERSION);
});

test('migrateState：v1 旧存档升级到 v2，补齐 heat/rating 与 checkpoints，且不改动原对象', () => {
    const raw = { v: 1, chatId: 'c1', mode: 'roleplay', world: { name: '旧世界' } };
    const out = migrations.migrateState(raw);
    assert.equal(out.changed, true);
    assert.equal(out.from, 1);
    assert.deepEqual(out.applied, [2]);
    assert.equal(out.state.v, 2);
    assert.equal(out.state.world.name, '旧世界');
    assert.equal(out.state.world.heat, 'adult');
    assert.equal(out.state.world.rating, 'nsfw');
    assert.deepEqual(out.state.checkpoints, []);
    // 原对象保持干净（纯拷贝）
    assert.equal(raw.v, 1);
    assert.equal(raw.world.heat, undefined);
});

test('migrateState：已是 v2 的存档不跑迁移器，返回同一对象', () => {
    const raw = { v: 2, chatId: 'c2', world: { heat: 'sfw', rating: 'sfw' } };
    const out = migrations.migrateState(raw);
    assert.equal(out.changed, false);
    assert.equal(out.state, raw);
    assert.deepEqual(out.applied, []);
    assert.equal(out.state.world.heat, 'sfw', '用户显式设定的字段不能被覆盖');
});

test('migrateState：幂等（二次迁移结果一致）', () => {
    const once = migrations.migrateState({ v: 1, world: {} }).state;
    const twice = migrations.migrateState(once);
    assert.equal(twice.changed, false);
    assert.deepEqual(twice.state, once);
});

test('migrateState：比当前更高的版本不降级、不改写', () => {
    const raw = { v: 99, world: { heat: 'adult' }, futureField: true };
    const out = migrations.migrateState(raw);
    assert.equal(out.changed, false);
    assert.equal(out.state.v, 99);
    assert.equal(out.state.futureField, true);
});

test('loadState：旧 v1 存档读取时自动升级并写回，升级前的 v1 备份为 .bak', () => {
    const chatId = testChatId('migrate');
    const file = stateFileFor(chatId);
    try {
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, JSON.stringify({ v: 1, chatId, mode: 'game', world: { name: '旧世界' }, log: [] }), 'utf8');
        const loaded = stateUtil.loadState(chatId);
        assert.equal(loaded.v, 2);
        assert.equal(loaded.world.name, '旧世界');
        assert.equal(loaded.world.heat, 'adult');
        assert.equal(loaded.mode, 'game');
        const onDisk = JSON.parse(fs.readFileSync(file, 'utf8'));
        assert.equal(onDisk.v, 2);
        const bak = JSON.parse(fs.readFileSync(`${file}.bak`, 'utf8'));
        assert.equal(bak.v, 1, '.bak 应保留升级前的旧版本存档');
    } finally {
        cleanupChat(chatId);
    }
});

test('loadState：主存档损坏时从 .bak 救回；都损坏时隔离现场并返回默认状态', () => {
    const chatId = testChatId('corrupt');
    const file = stateFileFor(chatId);
    try {
        fs.mkdirSync(path.dirname(file), { recursive: true });
        // 先用 v2 存档 + 备份
        const good = Object.assign(stateUtil.defaultState(chatId), { mode: 'roleplay' });
        stateUtil.saveState(good);
        stateUtil.saveState(Object.assign(stateUtil.defaultState(chatId), { mode: 'game' })); // 这次会把 roleplay 备份到 .bak
        fs.writeFileSync(file, '{broken', 'utf8');
        const recovered = stateUtil.loadState(chatId);
        assert.equal(recovered.mode, 'roleplay', '应从 .bak 恢复上一次的内容');

        // 备份也破坏 → 隔离，不静默覆盖
        fs.writeFileSync(file, '{broken', 'utf8');
        fs.writeFileSync(`${file}.bak`, '{broken too', 'utf8');
        const fresh = stateUtil.loadState(chatId);
        assert.equal(fresh.mode, 'conversation');
        const bad = fs.readdirSync(path.dirname(file)).filter(f => f.includes(`${path.basename(file)}.corrupt-`));
        assert.equal(bad.length, 1, '损坏文件应被改名隔离保留');
    } finally {
        cleanupChat(chatId);
    }
});
