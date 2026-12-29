import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { ROOT } from './helpers.mjs';

const require = createRequire(import.meta.url);
const spec = require(path.join(ROOT, 'engine/widget-spec.js'));
const registry = require(path.join(ROOT, 'engine/widgetRegistry.js'));
const hud = require(path.join(ROOT, 'engine/hud.js'));
const presets = require(path.join(ROOT, 'engine/prompt-presets.js'));

const KINDS = new Set(['meter', 'stat_block', 'counter', 'timer', 'list', 'inventory_grid', 'homemap', 'nodemap', 'rules', 'pairstage', 'schedule']);

test('engine/widget-spec.js：13 种类型结构完整，kind 合法，type 唯一', () => {
    assert.equal(spec.version, 1);
    assert.ok(Array.isArray(spec.types));
    assert.equal(spec.types.length, 13);
    const seen = new Set();
    for (const t of spec.types) {
        assert.equal(typeof t.type, 'string');
        assert.ok(!seen.has(t.type), '重复类型：' + t.type);
        seen.add(t.type);
        assert.ok(KINDS.has(t.kind), `未知 kind：${t.type} → ${t.kind}`);
        assert.equal(typeof t.order, 'number');
        assert.equal(typeof t.icon, 'string');
        assert.equal(typeof t.label, 'string');
        assert.ok(t.label.length > 0);
        assert.equal(typeof t.prompt, 'string');
        assert.equal(typeof t.pinned, 'boolean');
        assert.ok(t.defaults && typeof t.defaults === 'object' && !Array.isArray(t.defaults));
        assert.equal(typeof t.defaultsWithContext, 'undefined', '函数不能进后端规格');
    }
    // meter 是三种数值条合并的 kind
    assert.deepEqual(registry.widgetTypesOfKind('meter').sort(), ['gauge', 'progress_bar', 'relationship_meter']);
    // 世界生成类型：7 种
    const wg = spec.types.filter(t => t.worldgen).map(t => t.type).sort();
    assert.deepEqual(wg, ['counter', 'gauge', 'list', 'progress_bar', 'relationship_meter', 'stat_block', 'timer']);
});

test('widgetRegistry：类型清单与 kind 查询来自 widget-spec，不再手写', () => {
    assert.equal(registry.WIDGET_TYPES.size, 13);
    for (const t of spec.types) assert.ok(registry.WIDGET_TYPES.has(t.type));
    assert.equal(registry.widgetKind('gauge'), 'meter');
    assert.equal(registry.widgetKind('relationship_meter'), 'meter');
    assert.equal(registry.widgetKind('stat_block'), 'stat_block');
    assert.equal(registry.widgetKind('inventory_grid'), 'inventory_grid');
    assert.equal(registry.widgetKind('unknown_thing'), '');
    assert.equal(registry.isMeterType('gauge'), true);
    assert.equal(registry.isMeterType('counter'), false);
    assert.equal(registry.widgetTypeDef('rules').kind, 'rules');
    assert.equal(registry.widgetTypeDef('nope'), null);
    assert.deepEqual(hud.WIDGET_TYPES, registry.WIDGET_TYPES);
});

test('hud.normalizeWidget：全部 13 种类型保留，字段默认与未知类型回退不变', () => {
    for (const t of spec.types) {
        const w = hud.normalizeWidget({ id: 'w_' + t.type, type: t.type, label: t.label });
        assert.equal(w.type, t.type, t.type + ' 应保留类型');
    }
    // meter：默认 max 100、clamp 到 [0, max]
    const g = hud.normalizeWidget({ id: 'g', type: 'gauge', value: 150, max: 100, dangerBelow: 20 });
    assert.equal(g.value, 100);
    assert.equal(g.max, 100);
    // counter / timer
    assert.equal(hud.normalizeWidget({ id: 'c', type: 'counter' }).count, 0);
    assert.equal(hud.normalizeWidget({ id: 't', type: 'timer', seconds: 30, running: true }).seconds, 30);
    // 未知类型按字段猜
    assert.equal(hud.normalizeWidget({ type: 'weird', items: ['a'] }).type, 'list');
    assert.equal(hud.normalizeWidget({ type: 'weird', stats: [{ name: 'x', value: 1 }] }).type, 'stat_block');
    assert.equal(hud.normalizeWidget({ type: 'weird', seconds: 9 }).type, 'timer');
    assert.equal(hud.normalizeWidget({ type: 'weird', count: 2 }).type, 'counter');
    assert.equal(hud.normalizeWidget({ type: 'weird', max: 10 }).type, 'progress_bar');
    assert.equal(hud.normalizeWidget({ type: 'weird' }).type, 'counter');
    // 专用类型
    const rules = hud.normalizeWidget({ id: 'r', type: 'rules', ruleConfig: { rules: [] } });
    assert.equal(typeof rules.ruleConfig, 'string');
    const sc = hud.normalizeWidget({ id: 'sc', type: 'schedule' });
    assert.equal(sc.icon, '🕒');
    assert.equal(sc.position, 'hud_left');
    assert.equal(hud.normalizeWidget({ id: 'ps', type: 'pairstage' }).icon, '🎎');
});

test('hud.normalizeWidget：自定义控件（custom:true）保留 type / config / 自定义字段，不按未知类型回退', () => {
    const w = hud.normalizeWidget({
        id: 'mood_board_1', type: 'mood_board', custom: true, kind: 'custom', label: '心情板', icon: '😊',
        prompt: '心情变化时更新', noted: '顶层自定义字段',
        config: { mood: 60, tags: ['平静', '期待'], nested: { phase: 'chill' }, promptLine: '心情 60 / 平静' },
        value: 60,
        sendTriggers: [{ id: 't1', field: 'mood', op: '>=', value: 70, prompt: '心情高涨' }],
    }, 0);
    assert.equal(w.type, 'mood_board');
    assert.equal(w.custom, true);
    assert.equal(w.kind, 'custom');
    assert.equal(w.config.mood, 60);
    assert.deepEqual(w.config.tags, ['平静', '期待']);
    assert.equal(w.config.nested.phase, 'chill');
    assert.equal(w.mood, 60);
    assert.equal(w.noted, '顶层自定义字段');
    assert.equal(w.promptLine, '心情 60 / 平静');
    assert.equal(w.sendTriggers.length, 1);

    const lines = hud.widgetPromptLines({ hud: { widgets: [w] } });
    assert.equal(lines.length, 1);
    assert.ok(lines[0].includes('mood_board'));
    assert.ok(lines[0].includes('提示词：心情变化时更新'));
    assert.ok(lines[0].includes('控件摘要：心情 60 / 平静'));

    // 旧行为保留：没有 custom 标记的未知类型仍按字段猜内置类型
    assert.equal(hud.normalizeWidget({ type: 'weird', items: ['a'] }).type, 'list');
});

test('hud.widgetBrief：按 kind 生成摘要，覆盖全部类型', () => {
    assert.equal(hud.widgetBrief({ type: 'gauge', value: 30, max: 100, dangerBelow: 20 }), '30/100 (危险线 20)');
    assert.equal(hud.widgetBrief({ type: 'progress_bar', value: 10, max: 50 }), '10/50');
    assert.equal(hud.widgetBrief({ type: 'stat_block', stats: [{ name: '好感', value: 60 }] }), '好感 60');
    assert.equal(hud.widgetBrief({ type: 'list', items: ['钥匙', '地图'] }), '钥匙 / 地图');
    assert.equal(hud.widgetBrief({ type: 'timer', seconds: 65, running: false }), '65 秒');
    assert.equal(hud.widgetBrief({ type: 'timer', seconds: 65, running: true }), '65 秒（计时中）');
    assert.equal(hud.widgetBrief({ type: 'counter', count: 7 }), '7');
    assert.equal(hud.widgetBrief({ type: 'inventory_grid', contents: [{ name: '刀', quantity: 2 }] }), '刀×2');
    assert.equal(hud.widgetBrief({ type: 'homemap' }), '半景家庭户型图');
    assert.equal(hud.widgetBrief({ type: 'nodemap' }), '节点地图（当前区域地点节点与连线）');
    assert.ok(hud.widgetBrief({ type: 'rules' }).startsWith('事件规则插件'));
    assert.equal(hud.widgetBrief({ type: 'pairstage', actorA: '甲', actorB: '乙', poseLabel: '拥抱' }), '双人姿势（甲 × 乙 · 拥抱）');
    assert.equal(hud.widgetBrief({ type: 'schedule' }), '多角色作息时间轴 / 动静调度台');
    assert.equal(hud.widgetBrief({ type: 'custom_x', value: 'hi' }), 'hi');
});

test('hud.widgetPromptLines：按 kind 输出可更新控件的指令，rules 不发', () => {
    const widgets = [
        hud.normalizeWidget({ id: 'risk', type: 'gauge', label: '风险', value: 10, max: 100, dangerBelow: 20 }),
        hud.normalizeWidget({ id: 'bond', type: 'stat_block', label: '好感', stats: [{ name: '好感', value: 50 }], valueHints: { 阶段: '陌生 | 亲近' } }),
        hud.normalizeWidget({ id: 'clues', type: 'list', label: '线索', items: ['钥匙'] }),
        hud.normalizeWidget({ id: 'bag', type: 'inventory_grid', label: '背包', slots: 6 }),
        hud.normalizeWidget({ id: 'timer', type: 'timer', label: '倒计时', seconds: 60 }),
        hud.normalizeWidget({ id: 'cnt', type: 'counter', label: '次数', count: 2 }),
        hud.normalizeWidget({ id: 'rel', type: 'relationship_meter', label: '关系', value: 40, max: 100, milestones: [{ at: 0, label: '陌生' }, { at: 70, label: '亲近' }] }),
        hud.normalizeWidget({ id: 'map', type: 'nodemap', label: '节点地图' }),
        hud.normalizeWidget({ id: 'hm', type: 'homemap', label: '户型图', homeMapConfig: JSON.stringify({ rooms: [{ name: '客厅' }, { name: '主卧' }] }) }),
        hud.normalizeWidget({ id: 'rules', type: 'rules', label: '事件规则' }),
        hud.normalizeWidget({ id: 'ps', type: 'pairstage', label: '双人姿势', actorA: '甲', actorB: '乙' }),
    ];
    const lines = hud.widgetPromptLines({ hud: { widgets } });
    assert.equal(lines.length, widgets.length - 1, 'rules 控件不发');
    const all = lines.join('\n');
    assert.ok(!all.includes('[rules]'), '事件规则不能出现在可更新列表里');
    assert.ok(all.includes('低于 20 进入危险（变红告警）'));
    assert.ok(all.includes('用 [widget: risk, value: n] 更新（0~100）'));
    assert.ok(all.includes('用 [widget: bond, stat: "名字", value: 新值] 更新某人'));
    assert.ok(all.includes('可选值：阶段=陌生 | 亲近'));
    assert.ok(all.includes('用 [widget: clues, add: "条目"] / [widget: clues, remove: "条目"] 增删（最多保留 5 条）'));
    assert.ok(all.includes('背包（6 格）；用 [widget: bag, add: "物品"] / [widget: bag, remove: "物品"] 增删'));
    assert.ok(all.includes('用 [widget: timer, running: true, seconds: 60] 开始/重置倒计时'));
    assert.ok(all.includes('用 [widget: cnt, count: n] 更新'));
    assert.ok(all.includes('里程碑：0=陌生 / 70=亲近'));
    assert.ok(all.includes('用 [map_update: new_location="地点名"'));
    assert.ok(all.includes('半景家庭户型图（房间：客厅、主卧）'));
    assert.ok(all.includes('用 [char: who="角色名", location="房间名"]'));
    assert.ok(all.includes('双人姿势舞台（展示中：甲 × 乙'));
});

test('hud.applyWidgetUpdate：stat_block / meter / list / inventory / timer / counter 行为不变', () => {
    const risk = hud.normalizeWidget({ id: 'risk', type: 'gauge', label: '风险', value: 10, max: 100, dangerBelow: 20 });
    const bond = hud.normalizeWidget({ id: 'bond', type: 'stat_block', label: '好感', stats: [{ name: '好感', value: 50 }] });
    const clues = hud.normalizeWidget({ id: 'clues', type: 'list', label: '线索', items: [] });
    const bag = hud.normalizeWidget({ id: 'bag', type: 'inventory_grid', label: '背包', slots: 8 });
    const timer = hud.normalizeWidget({ id: 'timer', type: 'timer', label: '倒计时', seconds: 0 });
    const cnt = hud.normalizeWidget({ id: 'cnt', type: 'counter', label: '次数', count: 0 });
    const state = { hud: { widgets: [risk, bond, clues, bag, timer, cnt] } };

    // meter clamp
    let res = hud.applyWidgetUpdate(state, { id: 'risk', value: 150 }, '');
    assert.equal(res.ok, true);
    assert.equal(risk.value, 100);
    assert.ok(res.text.includes('风险: 10 → 100/100'));

    // stat_block 更新已有项与新增项
    res = hud.applyWidgetUpdate(state, { id: 'bond', stat: '好感', value: 70 }, '');
    assert.equal(bond.stats.find(s => s.name === '好感').value, 70);
    res = hud.applyWidgetUpdate(state, { id: 'bond', stat: '欲望', value: 30 }, '');
    assert.equal(bond.stats.find(s => s.name === '欲望').value, 30);
    res = hud.applyWidgetUpdate(state, { id: 'bond', stat: '欲望', delta: 5 }, '');
    assert.equal(bond.stats.find(s => s.name === '欲望').value, 35);

    // list：最多保留 5 条
    for (let i = 1; i <= 6; i++) hud.applyWidgetUpdate(state, { id: 'clues', add: '线索' + i }, '');
    assert.deepEqual(clues.items, ['线索2', '线索3', '线索4', '线索5', '线索6']);
    res = hud.applyWidgetUpdate(state, { id: 'clues', remove: '线索3' }, '');
    assert.ok(!clues.items.includes('线索3'));

    // inventory：重复添加数量 +1
    hud.applyWidgetUpdate(state, { id: 'bag', add: '药' }, '');
    hud.applyWidgetUpdate(state, { id: 'bag', add: '药' }, '');
    assert.equal(bag.contents[0].quantity, 2);
    hud.applyWidgetUpdate(state, { id: 'bag', remove: '药' }, '');
    assert.equal(bag.contents.length, 0);

    // timer / counter
    hud.applyWidgetUpdate(state, { id: 'timer', seconds: 45, running: true }, '');
    assert.equal(timer.seconds, 45);
    assert.equal(timer.running, true);
    hud.applyWidgetUpdate(state, { id: 'timer', running: 'false' }, '');
    assert.equal(timer.running, false);
    hud.applyWidgetUpdate(state, { id: 'cnt', count: 9 }, '');
    assert.equal(cnt.count, 9);

    // 未知 id
    res = hud.applyWidgetUpdate(state, { id: 'nope', value: 1 }, '');
    assert.equal(res.ok, false);
    assert.ok(res.reason.includes('没有这个 HUD 控件'));
});

test('prompt-presets：worldgen 默认提示词的类型清单由 widget-spec 生成', () => {
    const lines = presets.DEFAULTS.worldgenWidgetTypes.split('\n');
    for (const t of registry.worldgenTypes()) {
        assert.ok(lines.includes(`  ${t.type}: ${t.worldgen}`), `缺类型行：${t.type}`);
    }
    const enumLine = presets.DEFAULTS.worldgenWidgetSchema.split('\n').find(l => l.includes('"type":'));
    const expectedEnum = registry.worldgenTypes().map(t => t.type).join('|');
    assert.ok(enumLine.includes(`"type": "${expectedEnum}"`), enumLine);
});
