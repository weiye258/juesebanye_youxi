// settings-migrate：版本化迁移链的行为测试
import test from 'node:test';
import assert from 'node:assert/strict';
import { applySettingsMigrations, MIGRATIONS, SETTINGS_SCHEMA_VERSION } from '../src/core/settings-migrate.js';

test('全新用户：5 条迁移按顺序全跑一遍，只持久化一次，预置控件库被填满且 id 不冲突', () => {
    const settings = { presetWidgets: [] };
    let persisted = 0;
    const applied = applySettingsMigrations(settings, { persist: () => { persisted++; } });
    assert.equal(applied.length, MIGRATIONS.length);
    assert.equal(persisted, 1);
    assert.equal(settings.roleplayReplyTokens, 0, '旧版默认 600 tokens 迁成不限制');
    assert.ok(settings.presetWidgets.length >= 8, '内置通用控件都被放进预置库');
    const ids = settings.presetWidgets.map(w => w.id);
    assert.equal(new Set(ids).size, ids.length, '控件 id 不重复');
    assert.ok(settings.presetWidgets.some(w => w.type === 'rules'));
    assert.ok(settings.presetWidgets.some(w => w.type === 'schedule'));
    for (const m of MIGRATIONS) assert.equal(settings[m.legacyFlag], true);
    assert.equal(settings.settingsSchemaVersion, SETTINGS_SCHEMA_VERSION);
});

test('已迁移用户（旧标记位都在）：不重复跑、不改数据、不落盘', () => {
    const settings = {
        roleplayReplyTokens: 600,
        presetWidgets: [{ id: 'mine', type: 'list', label: '我的清单', prompt: '用户自己的控件', items: [] }],
        settingsSchemaVersion: SETTINGS_SCHEMA_VERSION,
    };
    for (const m of MIGRATIONS) settings[m.legacyFlag] = true;
    let persisted = 0;
    const applied = applySettingsMigrations(settings, { persist: () => { persisted++; } });
    assert.deepEqual(applied, []);
    assert.equal(persisted, 0);
    assert.equal(settings.roleplayReplyTokens, 600, '旧标记位存在时按「用户自己改过」处理，不再覆盖');
    assert.equal(settings.presetWidgets.length, 1, '预置库不被再次导入');
});

test('无提示词的脏控件被一次性清理，有提示词的保留', () => {
    const settings = {
        presetWidgets: [
            { id: 'junk', type: 'list', label: '脏控件', items: [] },
            { id: 'ok', type: 'list', label: '正常控件', prompt: '提示词', items: [] },
        ],
    };
    applySettingsMigrations(settings, {});
    const ids = settings.presetWidgets.map(w => w.id);
    assert.ok(!ids.includes('junk'));
    assert.ok(ids.includes('ok'));
});

test('用户自定义的回复上限不被覆盖', () => {
    const settings = { presetWidgets: [], roleplayReplyTokens: 1200 };
    applySettingsMigrations(settings, {});
    assert.equal(settings.roleplayReplyTokens, 1200);
});

test('同类型控件已存在时不重复塞入（rules/schedule）', () => {
    // 模拟老用户库里已经有 rules / schedule 同类型控件：对应的 seed 迁移还没跑，也不会再塞第二份
    const settings = {
        roleplayReplyUnlimitedMigrated: true,
        presetWidgetsSeeded: true,
        presetWidgetsJunkCleaned: true,
        presetWidgets: [
            { id: 'my_rules', type: 'rules', label: '我的规则', prompt: '有提示词' },
            { id: 'my_sched', type: 'schedule', label: '我的作息', prompt: '有提示词' },
        ],
    };
    applySettingsMigrations(settings, {});
    assert.equal(settings.presetWidgets.filter(w => w.type === 'rules').length, 1);
    assert.equal(settings.presetWidgets.filter(w => w.type === 'schedule').length, 1);
    // 本次新增的 hub / ntr_sim 预置也会被补进来，各一份
    assert.equal(settings.presetWidgets.filter(w => w.type === 'hub').length, 1);
    assert.equal(settings.presetWidgets.filter(w => w.type === 'ntr_sim').length, 1);
    assert.equal(settings.presetWidgets.length, 4);
});

test('坏输入不抛异常', () => {
    assert.deepEqual(applySettingsMigrations(null), []);
    assert.deepEqual(applySettingsMigrations('x'), []);
});
