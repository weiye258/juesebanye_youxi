import test from 'node:test';
import assert from 'node:assert/strict';
import {
    disableLegacyAndEnableCopy,
    hasDuplicateInstances,
    LEGACY_EXT_KEY,
    COPY_MODULE_KEY,
} from '../src/core/conflict.js';

test('disableLegacyAndEnableCopy: 停用原版并把副本总开关打开', () => {
    const es = {
        disabledExtensions: ['third-party/sound-forest-TTS'],
        'marinara-engine': { enabled: true },
        yanyuantai: { enabled: false, uiTheme: 'aurora' },
    };
    const changed = disableLegacyAndEnableCopy(es);
    assert.equal(changed, true);
    assert.ok(es.disabledExtensions.includes(LEGACY_EXT_KEY));
    assert.ok(es.disabledExtensions.includes('third-party/sound-forest-TTS'), '其他已停用扩展不受影响');
    assert.equal(es.yanyuantai.enabled, true);
    assert.equal(es.yanyuantai.uiTheme, 'aurora', '副本其他设置保留');
    assert.equal(es['marinara-engine'].enabled, true, '不改写原版自己的设置块');
});

test('disableLegacyAndEnableCopy: 幂等，重复调用不产生重复项', () => {
    const es = { disabledExtensions: [], yanyuantai: { enabled: false } };
    disableLegacyAndEnableCopy(es);
    const again = disableLegacyAndEnableCopy(es);
    assert.equal(again, false);
    assert.equal(es.disabledExtensions.filter(x => x === LEGACY_EXT_KEY).length, 1);
});

test('disableLegacyAndEnableCopy: 坏输入不抛异常', () => {
    assert.equal(disableLegacyAndEnableCopy(null), false);
    assert.equal(disableLegacyAndEnableCopy(undefined), false);
    assert.equal(disableLegacyAndEnableCopy('x'), false);
});

test('hasDuplicateInstances: 单套挂载（toolbar 1 + game 1）不算重复，同 id 出现两个才算', () => {
    const doc = (counts) => ({
        querySelectorAll: sel => new Array(counts[sel] || 0).fill({}),
    });
    assert.equal(hasDuplicateInstances(doc({})), false);
    assert.equal(hasDuplicateInstances(doc({ '#mari-toolbar': 1 })), false);
    assert.equal(hasDuplicateInstances(doc({ '#mari-toolbar': 1, '#mari-game': 1 })), false, '单实例正常状态：各 1 个');
    assert.equal(hasDuplicateInstances(doc({ '#mari-toolbar': 2, '#mari-game': 1 })), true);
    assert.equal(hasDuplicateInstances(doc({ '#mari-toolbar': 1, '#mari-game': 2 })), true);
    assert.equal(hasDuplicateInstances(null), false);
});

test('常量与酒馆扩展管理器键名一致', () => {
    assert.equal(LEGACY_EXT_KEY, 'third-party/marinara-engine');
    assert.equal(COPY_MODULE_KEY, 'yanyuantai');
});
