import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import {
    WIDGET_SPEC, widgetSpecForBackend, worldgenWidgetTypes, widgetKindOf, isMeterWidgetType,
} from '../src/widgets/definitions.js';
import {
    registerWidgetType, listWidgetTypes, getWidgetType, widgetTypeOptions, widgetTypeDefaults,
    __resetWidgetRegistry,
} from '../src/widgets/registry.js';
import { registerBuiltinWidgetTypes, __resetBuiltinWidgetTypesForTest } from '../src/widgets/builtin.js';
import { buildWidgetSpecSource, specFileFor } from '../build/build-widget-spec.mjs';
import { resolveEngineDir } from '../build/build-local-engine.mjs';

const engineDir = resolveEngineDir();
const specPath = specFileFor(engineDir);
const backendAvailable = fs.existsSync(specPath);
const require = createRequire(import.meta.url);
const KINDS = new Set(['meter', 'stat_block', 'counter', 'timer', 'list', 'inventory_grid', 'homemap', 'nodemap', 'rules', 'pairstage', 'schedule', 'custom']);

test('definitions：16 种类型，type 唯一，kind 合法，order 唯一且递增', () => {
    const types = WIDGET_SPEC.types;
    assert.equal(types.length, 16);
    const names = new Set(types.map(t => t.type));
    assert.equal(names.size, 16);
    const orders = types.map(t => t.order);
    assert.equal(new Set(orders).size, 16);
    assert.deepEqual([...orders].sort((a, b) => a - b), orders);
    for (const t of types) {
        assert.ok(KINDS.has(t.kind), `未知 kind：${t.type} → ${t.kind}`);
        assert.equal(typeof t.label, 'string');
        assert.ok(t.label.length > 0);
        assert.equal(typeof t.icon, 'string');
        assert.equal(typeof t.prompt, 'string');
        assert.equal(typeof t.pinned, 'boolean');
        assert.ok(t.defaults && typeof t.defaults === 'object' && !Array.isArray(t.defaults), t.type + ' defaults 应为对象');
    }
    assert.deepEqual(types.filter(t => t.pinned).map(t => t.type).sort(), ['homemap', 'nodemap', 'pairstage', 'rules']);
});

test('definitions：defaults 纯数据可序列化；函数型初始值只放 defaultsWithContext', () => {
    const backend = widgetSpecForBackend();
    assert.equal(backend.version, 1);
    assert.equal(backend.types.length, 16);
    const roundTrip = JSON.parse(JSON.stringify(backend));
    assert.deepEqual(roundTrip, backend);
    for (const t of backend.types) {
        assert.equal(typeof t.kind, 'string');
        assert.equal(typeof t.defaults, 'object');
        assert.equal(JSON.stringify(t).includes('function'), false, t.type + ' 后端规格不应含函数');
        const sys = widgetSpecForBackend(); // 每次都是新的深拷贝
        assert.notEqual(sys.types[0].defaults, backend.types[0].defaults);
    }
    // 世界生成说明：7 种类型按 order 升序
    const wg = worldgenWidgetTypes();
    assert.equal(wg.length, 7);
    const orders = wg.map(w => WIDGET_SPEC.types.find(t => t.type === w.type).order);
    assert.deepEqual([...orders].sort((a, b) => a - b), orders);
    assert.ok(wg.every(w => typeof w.worldgen === 'string' && w.worldgen.includes('config = {')));
});

test('前端注册表与 definitions 一致：顺序 / 文案 / 提示词 / 初始字段', () => {
    __resetWidgetRegistry();
    __resetBuiltinWidgetTypesForTest();
    registerBuiltinWidgetTypes();
    const registered = listWidgetTypes();
    assert.deepEqual(registered.map(t => t.type), WIDGET_SPEC.types.map(t => t.type));
    for (const def of WIDGET_SPEC.types) {
        const reg = getWidgetType(def.type);
        assert.equal(reg.order, def.order);
        assert.equal(reg.label, def.label);
        assert.equal(reg.prompt, def.prompt);
        assert.equal(reg.pinned, def.pinned);
        assert.equal(typeof reg.editorFields, 'function', def.type + ' 应有 editorFields');
    }
    assert.deepEqual(widgetTypeOptions()[0], ['stat_block', WIDGET_SPEC.types[0].label]);

    // 初始字段：静态部分 + ctx 覆盖
    const gauge = widgetTypeDefaults('gauge', {});
    assert.equal(gauge.value, 10);
    assert.equal(gauge.max, 100);
    assert.equal(gauge.dangerBelow, 20);
    const inv = widgetTypeDefaults('inventory_grid', {});
    assert.equal(inv.slots, 8);
    const hm = widgetTypeDefaults('homemap', { settings: { hudHomeMapConfig: '{"rooms":[]}' } });
    assert.equal(hm.homeMapConfig, '{"rooms":[]}');
    const hmDefault = widgetTypeDefaults('homemap', {});
    assert.equal(hmDefault.homeMapConfig, '');
    const sc = widgetTypeDefaults('schedule', { state: null });
    assert.ok(sc.scheduleConfig.length > 10);
    assert.equal(sc.sendTriggers, sc.thresholds);
    assert.ok(sc.sendTriggers.length >= 1);

    // 每次新建默认值都是独立对象（互不共享引用）
    const a = widgetTypeDefaults('relationship_meter', {});
    const b = widgetTypeDefaults('relationship_meter', {});
    a.milestones[0].label = '改过';
    assert.notEqual(b.milestones[0].label, '改过');

    // 第三方仍可追加自定义类型，不影响内置
    registerWidgetType({ type: 'my_meter', label: '🧪 试验控件', order: 999, defaults: () => ({ value: 1 }) });
    assert.equal(widgetTypeDefaults('my_meter', {}).value, 1);
    assert.equal(widgetTypeOptions().at(-1)[0], 'my_meter');
});

test('widgetKindOf / isMeterWidgetType：按类型查 kind，未知类型返回空（前端按 kind 判断的唯一入口）', () => {
    assert.equal(widgetKindOf('gauge'), 'meter');
    assert.equal(widgetKindOf('PROGRESS_BAR'), 'meter', '大小写不敏感');
    assert.equal(widgetKindOf('counter'), 'counter');
    assert.equal(widgetKindOf('schedule'), 'schedule');
    assert.equal(widgetKindOf('not_a_type'), '');
    assert.equal(widgetKindOf(null), '');
    assert.equal(isMeterWidgetType('relationship_meter'), true);
    assert.equal(isMeterWidgetType('stat_block'), false);
    assert.equal(isMeterWidgetType('my_meter'), false, '未注册的第三方类型不算内置 meter');
});

test('后端 engine/widget-spec.js 与 definitions 导出逐字一致（跑 npm run build 可同步）', { skip: !backendAvailable && '找不到服务端插件 engine/widget-spec.js' }, () => {
    const expected = buildWidgetSpecSource();
    const actual = fs.readFileSync(specPath, 'utf8');
    assert.equal(actual.replace(/\r\n/g, '\n').trimEnd(), expected.replace(/\r\n/g, '\n').trimEnd());
});

test('后端 widgetRegistry 与前端同一批类型、kind 与 worldgen 顺序', { skip: !backendAvailable && '找不到服务端插件引擎' }, () => {
    const registry = require(path.join(engineDir, 'engine/widgetRegistry.js'));
    const spec = require(specPath);
    assert.equal(registry.WIDGET_TYPES.size, WIDGET_SPEC.types.length);
    for (const def of WIDGET_SPEC.types) {
        assert.ok(registry.WIDGET_TYPES.has(def.type), `后端缺类型：${def.type}`);
        assert.equal(registry.widgetKind(def.type), def.kind);
        assert.equal(registry.isMeterType(def.type), def.kind === 'meter');
        assert.equal(registry.widgetTypeDef(def.type).label, def.label);
    }
    assert.equal(registry.widgetKind('not_a_type'), '');
    assert.deepEqual(registry.worldgenTypes().map(t => t.type), worldgenWidgetTypes().map(t => t.type));
    assert.equal(spec.version, WIDGET_SPEC.version);
});
