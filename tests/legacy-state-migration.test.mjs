import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { APP_BUILD, STATE_SCHEMA_VERSION } from '../src/version.js';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const migrations = require(path.resolve(__dirname, '../server-plugin/engine/migrations.js'));
const stateEngine = require(path.resolve(__dirname, '../server-plugin/engine/state.js'));
const hud = require(path.resolve(__dirname, '../server-plugin/engine/hud.js'));
const buildInfo = require(path.resolve(__dirname, '../server-plugin/engine/buildInfo.js'));

test('版本常量：前端页面、服务端插件与存档 schema 版本保持一致', () => {
    assert.equal(buildInfo.BUILD_ID, APP_BUILD);
    assert.equal(buildInfo.STATE_SCHEMA_VERSION, STATE_SCHEMA_VERSION);
    assert.equal(migrations.CURRENT_VERSION, STATE_SCHEMA_VERSION);
});

test('v2 旧存档 fixture：迁移到 v3 修复被降级的控件、去重空壳规则，并保留未来未知控件', () => {
    const fixture = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/legacy-state-v2.json'), 'utf8'));
    const mig = migrations.migrateState(fixture);
    assert.equal(mig.from, 2);
    assert.equal(mig.to, 3);
    assert.deepEqual(mig.applied, [3]);
    assert.equal(mig.state.v, 3);
    assert.deepEqual(mig.state.hud.widgets.map(w => `${w.id}:${w.type}`), [
        'rules_legacy_1:rules',
        'homemap_legacy_1:homemap',
        'future_widget_1:future_panel',
        'schedule_legacy_1:schedule',
    ]);
    const map = mig.state.hud.widgets.find(w => w.id === 'homemap_legacy_1');
    assert.equal(JSON.parse(map.homeMapConfig).title, '旧版户型');
});

test('loadState 读入 v2 旧存档 fixture 后自动落盘为 v3，坏控件不会继续留在 footprint 分组', () => {
    const fixture = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/legacy-state-v2.json'), 'utf8'));
    const chatId = '__tmp_legacy_fixture_' + Date.now();
    fixture.chatId = chatId;
    const file = path.join(__dirname, '../server-plugin/data', crypto.createHash('sha256').update(chatId, 'utf8').digest('hex').slice(0, 32) + '.json');
    try {
        fs.writeFileSync(file, JSON.stringify(fixture), 'utf8');
        const loaded = stateEngine.loadState(chatId);
        assert.equal(loaded.v, 3);
        assert.deepEqual(loaded.hud.widgets.map(w => `${w.id}:${w.type}`), [
            'rules_legacy_1:rules',
            'homemap_legacy_1:homemap',
            'future_widget_1:future_panel',
            'schedule_legacy_1:schedule',
        ]);
        const saved = JSON.parse(fs.readFileSync(file, 'utf8'));
        assert.equal(saved.v, 3);
        assert.equal(saved.hud.widgets.filter(w => w.type === 'rules').length, 1);
        assert.equal(saved.hud.widgets.find(w => w.id === 'future_widget_1').custom, true);
    } finally {
        for (const f of [file, file + '.bak']) { try { fs.unlinkSync(f); } catch (_) { /* ignore */ } }
    }
});

test('normalizeWidget：未来未知类型原样保留为自定义控件，不再静默降级成 counter', () => {
    const w = hud.normalizeWidget({ id: 'future', type: 'future_panel', label: '未来面板', foo: 'bar', config: { note: 'keep' } });
    assert.equal(w.type, 'future_panel');
    assert.equal(w.custom, true);
    assert.equal(w.note, 'keep');
    const legacy = hud.normalizeWidget({ id: 'r', type: 'counter', label: '事件规则（阈值触发）', count: 0 });
    assert.equal(legacy.type, 'rules');
});
