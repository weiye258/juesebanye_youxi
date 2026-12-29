// P6 功能插件注册表单测：注册顺序 / 初始化 / 总开关联动 / 设置页分组 / 晚注册自动初始化 / 销毁重置
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    registerFeature, getFeature, getFeatureController, listFeatures,
    initFeatures, setFeaturesHostEnabled,
    destroyFeatures, __resetFeatures,
} from '../src/core/features.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('registerFeature：校验 id / order 排序 / 默认值', () => {
    __resetFeatures();
    assert.throws(() => registerFeature(null), /需要传入功能定义对象/);
    assert.throws(() => registerFeature({}), /缺少 id/);
    const b = registerFeature({ id: 'b', label: 'B 功能', order: 20 });
    const a = registerFeature({ id: 'a', order: 10 });
    assert.equal(b.label, 'B 功能');
    assert.equal(a.label, 'a');
    assert.equal(a.order, 10);
    assert.equal(getFeature('a').id, 'a');
    assert.equal(getFeature('missing'), null);
    assert.deepEqual(listFeatures().map(f => f.id), ['a', 'b']);
    __resetFeatures();
});

test('initFeatures：依次 init + boot，controller 可取；单个功能抛错不影响其他功能', async () => {
    __resetFeatures();
    const log = [];
    registerFeature({
        id: 'good',
        order: 1,
        init(ctx) {
            log.push('init:good:' + ctx.tag);
            return {
                boot() { log.push('boot:good'); },
                setHostEnabled(v) { log.push('host:' + v); },
            };
        },
    });
    registerFeature({
        id: 'bad',
        order: 2,
        init() { throw new Error('boom'); },
    });
    registerFeature({
        id: 'after',
        order: 3,
        init() { log.push('init:after'); return null; },
    });

    await initFeatures({ tag: 'T' });
    assert.ok(getFeatureController('good'));
    assert.equal(getFeatureController('bad'), null);
    assert.equal(log.includes('boot:good'), true);
    assert.equal(log.includes('init:after'), true, 'bad 抛错后 after 仍应初始化');
    assert.deepEqual(log.filter(x => x.startsWith('init:')), ['init:good:T', 'init:after']);

    setFeaturesHostEnabled(false);
    setFeaturesHostEnabled(true);
    assert.equal(log.includes('host:false'), true);
    assert.equal(log.includes('host:true'), true);

    __resetFeatures();
});

test('晚注册：initFeatures 之后再 registerFeature 会自动初始化', async () => {
    __resetFeatures();
    await initFeatures({ tag: 'late' });
    let inited = null;
    registerFeature({
        id: 'late-feature',
        init(ctx) { inited = ctx.tag; return { boot() {} }; },
    });
    await new Promise(r => setTimeout(r, 10));
    assert.equal(inited, 'late');
    assert.ok(getFeatureController('late-feature'));
    __resetFeatures();
});

test('destroyFeatures：调用 controller.destroy 并清空 controller', async () => {
    __resetFeatures();
    let destroyed = 0;
    registerFeature({ id: 'd', init() { return { destroy() { destroyed++; } }; } });
    await initFeatures({});
    destroyFeatures();
    assert.equal(destroyed, 1);
    assert.equal(getFeatureController('d'), null);
    __resetFeatures();
});

test('源码守卫：核心不再硬编码秘语 Hub 的具体设置 / 开关（都通过功能注册表接入）', () => {
    const indexSrc = fs.readFileSync(path.join(ROOT, 'index.js'), 'utf8');
    const settingsViewSrc = fs.readFileSync(path.join(ROOT, 'src/ui/settings-view.js'), 'utf8');
    const panelBodySrc = fs.readFileSync(path.join(ROOT, 'src/ui/panel-body.js'), 'utf8');
    assert.equal(indexSrc.includes('createHubController'), false);
    assert.equal(indexSrc.includes('data-hub-setting'), false);
    assert.equal(settingsViewSrc.includes('data-hub-setting'), false);
    assert.equal(panelBodySrc.includes('data-hub-setting'), false);
    assert.ok(indexSrc.includes('./src/hub/feature.js'));
});