import test from 'node:test';
import assert from 'node:assert/strict';
import {
    registerWidgetType,
    getWidgetType,
    listWidgetTypes,
    widgetTypeOptions,
    widgetTypePrompt,
    widgetTypeDefaults,
    __resetWidgetRegistry,
} from '../src/widgets/registry.js';
import { registerBuiltinWidgetTypes } from '../src/widgets/builtin.js';

test('内置 16 种控件类型按 order 注册，下拉选项与旧版一致', () => {
    __resetWidgetRegistry();
    registerBuiltinWidgetTypes();
    const types = listWidgetTypes().map(t => t.type);
    assert.deepEqual(types, [
        'stat_block', 'progress_bar', 'gauge', 'relationship_meter', 'counter', 'timer',
        'list', 'inventory_grid', 'homemap', 'nodemap', 'rules', 'pairstage', 'schedule',
        'hub', 'host_director', 'ntr_sim',
    ]);
    const opts = widgetTypeOptions();
    assert.equal(opts.length, 16);
    assert.deepEqual(opts[0], ['stat_block', '📊 数值块（一行行名字 + 数值，如 好感 50 / 欲望 30）']);
    assert.ok(opts[12][1].startsWith('🕒 多角色作息'));
    assert.ok(opts[13][1].includes('秘语 Hub'));
    assert.ok(opts[14][1].includes('下一拍调度'));
    assert.ok(opts[15][1].includes('NTR 模拟'));
});

test('默认提示词与初始字段由类型定义提供', () => {
    assert.ok(widgetTypePrompt('gauge').includes('风险 / 状态仪表'));
    assert.equal(widgetTypePrompt('no_such_type'), '');
    assert.equal(getWidgetType('gauge').type, 'gauge');
    assert.equal(getWidgetType('no_such_type'), null);
    const g = widgetTypeDefaults('gauge', {});
    assert.equal(g.value, 10);
    assert.equal(g.max, 100);
    assert.equal(g.dangerBelow, 20);
    const rel = widgetTypeDefaults('relationship_meter', {});
    assert.equal(rel.value, 50);
    assert.deepEqual(rel.milestones.map(m => m.label), ['陌生', '暧昧', '亲近']);
    const inv = widgetTypeDefaults('inventory_grid', {});
    assert.equal(inv.slots, 8);
    assert.deepEqual(inv.items ?? widgetTypeDefaults('list', {}).items, []);
});

test(' homemap / schedule 的默认值走 ctx（settings 与 state）', () => {
    const hm = widgetTypeDefaults('homemap', { settings: { hudHomeMapConfig: '{"rooms":[]}' } });
    assert.equal(hm.label, 'HUD 家庭户型图');
    assert.equal(hm.homeMapConfig, '{"rooms":[]}');
    const sc = widgetTypeDefaults('schedule', { state: null });
    assert.ok(sc.scheduleConfig.length > 10, 'schedule 应生成默认作息 JSON');
    assert.equal(sc.sendTriggers, sc.thresholds, 'schedule 的发送触发与阈值共享同一数组');
    assert.ok(sc.sendTriggers.length >= 1);
});

test('pinned 标记：常驻地图区的类型（户型图/节点地图/事件规则/双人姿势）', () => {
    const pinned = listWidgetTypes().filter(t => t.pinned).map(t => t.type).sort();
    assert.deepEqual(pinned, ['homemap', 'nodemap', 'pairstage', 'rules'].sort());
});

test('registerWidgetType: 第三方可追加类型，缺 type 抛错', () => {
    registerWidgetType({ type: 'my_meter', label: '🧪 试验控件', order: 999, defaults: () => ({ value: 1 }) });
    assert.ok(widgetTypeOptions().some(([v, l]) => v === 'my_meter' && l === '🧪 试验控件'));
    assert.equal(widgetTypeDefaults('my_meter', {}).value, 1);
    assert.equal(widgetTypeOptions().at(-1)[0], 'my_meter');
    assert.throws(() => registerWidgetType({ label: '缺 type' }), /缺少 type/);
    assert.throws(() => registerWidgetType(null), /类型定义对象/);
});
