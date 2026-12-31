// HUD 控件父子归属（parentId）：规范化、树查询、宿主解析、隐藏联动、提示词汇总、事件规则按父链找地图
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import * as feTree from '../src/domains/widget-tree.js';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const hud = require(path.resolve(__dirname, '../server-plugin/engine/hud.js'));
const srvTree = require(path.resolve(__dirname, '../server-plugin/engine/widget-tree.js'));
const ruleEngine = require(path.resolve(__dirname, '../server-plugin/engine/ruleEngine.js'));
const stateEngine = require(path.resolve(__dirname, '../server-plugin/engine/state.js'));

test('normalizeWidgetParents：清掉缺失/自指/成环 parentId，旧事件规则 mapWidgetId 自动补归属', () => {
    const map = { id: 'map1', type: 'homemap', label: '地图' };
    const rules = { id: 'rules1', type: 'rules', label: '规则', mapWidgetId: 'map1' };
    const a = { id: 'a', type: 'counter', parentId: 'missing' };
    const self = { id: 'self', type: 'counter', parentId: 'self' };
    const c1 = { id: 'c1', type: 'counter', parentId: 'c2' };
    const c2 = { id: 'c2', type: 'counter', parentId: 'c1' };
    const child = { id: 'child', type: 'counter', parentId: 'map1' };
    const out = feTree.normalizeWidgetParents([map, rules, a, self, c1, c2, child]);
    const by = Object.fromEntries(out.map(w => [w.id, w]));
    assert.equal(by.rules1.parentId, 'map1');
    assert.equal(by.a.parentId, undefined);
    assert.equal(by.self.parentId, undefined);
    assert.ok(!by.c1.parentId || !by.c2.parentId, '循环引用要被断开');
    assert.equal(by.child.parentId, 'map1', '合法父子关系保留');
    // 原始对象不被修改
    assert.equal(a.parentId, 'missing');
    // 前后端同逻辑
    assert.deepEqual(srvTree.normalizeWidgetParents([map, rules, a, self, c1, c2, child]).map(w => w.parentId || ''), out.map(w => w.parentId || ''));
});

test('控件树查询：父子、祖先、后代、沿父链解析宿主控件、归属主持人继承', () => {
    const widgets = [
        { id: 'map', type: 'homemap', label: '地图', owner: '配角主持' },
        { id: 'rules', type: 'rules', label: '规则', parentId: 'map' },
        { id: 'gauge', type: 'gauge', label: '数值', parentId: 'rules' },
        { id: 'other', type: 'counter', label: '独立', owner: '主主持' },
    ];
    assert.deepEqual(feTree.childrenOf(widgets, 'map').map(w => w.id), ['rules']);
    assert.deepEqual(feTree.descendantsOf(widgets, 'map').map(w => w.id), ['rules', 'gauge']);
    assert.deepEqual(feTree.ancestorsOf(widgets, 'gauge').map(w => w.id), ['rules', 'map']);
    assert.equal(feTree.resolveHostWidget(widgets, 'gauge', ['homemap']).id, 'map');
    assert.equal(feTree.resolveHostWidget(widgets, 'other', ['homemap']), null);
    assert.equal(feTree.effectiveWidgetOwner(widgets, widgets[1]), '配角主持');
    assert.equal(feTree.effectiveWidgetOwner(widgets, widgets[3]), '主主持');
    assert.deepEqual(srvTree.orderWidgetsTree(widgets).map(x => [x.widget.id, x.depth]), [['map', 0], ['rules', 1], ['gauge', 2], ['other', 0]]);
});

test('隐藏联动：父控件隐藏/禁用时子控件跟随隐藏，子控件隐藏不影响父控件', () => {
    const widgets = [
        { id: 'map', type: 'homemap' },
        { id: 'rules', type: 'rules', parentId: 'map' },
        { id: 'gauge', type: 'gauge', parentId: 'rules' },
    ];
    assert.equal(feTree.isWidgetHidden(widgets, 'gauge', new Set(['map'])), true);
    assert.equal(feTree.isWidgetHidden(widgets, 'map', new Set(['gauge'])), false);
    assert.equal(feTree.isWidgetHidden(widgets, 'rules', new Set()), false);
    assert.equal(srvTree.isWidgetHidden(widgets, 'gauge', new Set(['map'])), true);
    const disabled = widgets.map(w => (w.id === 'rules' ? Object.assign({}, w, { enabled: false }) : w));
    assert.equal(feTree.isWidgetHidden(disabled, 'gauge', new Set()), true);
    // 控件自身 enabled=false（未启用）时也不显示，而不是只在有子控件时生效
    assert.equal(feTree.isWidgetHidden(disabled, 'rules', new Set()), true);
});

test('未启用的插件控件不出现在游戏界面：enabled=false 或秘语 Hub 关闭「启用秘语 Hub」都隐藏', () => {
    const widgets = [
        { id: 'hub', type: 'hub', label: '秘语 Hub' },
        { id: 'ntr', type: 'ntr_sim', label: 'NTR 模拟', enabled: false },
        { id: 'map', type: 'homemap', label: '地图' },
    ];
    const prevLs = globalThis.localStorage;
    try {
        globalThis.localStorage = { getItem: () => null };
        assert.equal(feTree.isWidgetHidden(widgets, 'ntr', new Set()), true, 'enabled=false 的插件控件隐藏');
        assert.equal(feTree.isWidgetHidden(widgets, 'hub', new Set()), false, 'Hub 默认启用时显示');
        globalThis.localStorage = { getItem: k => k === 'yyhub_v1' ? JSON.stringify({ settings: { enabled: false } }) : null };
        assert.equal(feTree.isWidgetHidden(widgets, 'hub', new Set()), true, 'Hub 关闭启用开关后隐藏');
        globalThis.localStorage = { getItem: k => k === 'yyhub_v1' ? JSON.stringify({ settings: { enabled: true } }) : null };
        assert.equal(feTree.isWidgetHidden(widgets, 'hub', new Set()), false, 'Hub 启用开关打开时显示');
    } finally {
        if (prevLs === undefined) delete globalThis.localStorage; else globalThis.localStorage = prevLs;
    }
});

test('提示词汇总：父控件默认把子控件提示词缩进汇总，关掉汇总后子控件独立输出，事件规则不发给模型', () => {
    const state = {
        hud: {
            widgets: [
                { id: 'map', type: 'homemap', label: '地图', icon: '🏠', homeMapConfig: '{"rooms":[{"name":"客厅"}]}' },
                { id: 'rules', type: 'rules', label: '规则', parentId: 'map' },
                { id: 'gauge', type: 'gauge', label: '警惕', value: 10, max: 100, parentId: 'rules' },
                { id: 'counter', type: 'counter', label: '线索数', count: 2, parentId: 'map' },
            ],
        },
    };
    const lines = hud.widgetPromptLines(state);
    const mapIdx = lines.findIndex(l => l.includes('[map]'));
    const gaugeIdx = lines.findIndex(l => l.includes('[gauge]'));
    const rulesIdx = lines.findIndex(l => l.includes('[rules]'));
    assert.ok(mapIdx >= 0 && gaugeIdx === mapIdx + 1, '子控件提示词紧跟父控件并缩进汇总');
    assert.match(lines[gaugeIdx], /^ {2}- \[gauge\]/);
    assert.match(lines[gaugeIdx], /归属父控件：\[map\] 地图/);
    assert.equal(rulesIdx, -1, '事件规则不进提示词');
    const counterLine = lines.find(l => l.includes('[counter]'));
    assert.ok(counterLine && counterLine.startsWith('  ') && counterLine.includes('归属父控件：[map] 地图'), '多级子控件也汇总在父控件下面');

    // 父控件关闭「提示词并入子控件」
    state.hud.widgets[0].aggregateChildren = false;
    const lines2 = hud.widgetPromptLines(state);
    assert.ok(lines2.find(l => l.includes('[map]')).startsWith('- '));
    assert.ok(lines2.some(l => l.includes('[gauge]') && !l.startsWith(' ')), '关闭汇总后子控件独立成顶级行');
    assert.ok(lines2.some(l => l.includes('[counter]') && !l.startsWith(' ')), '关闭汇总后直接子控件也独立成顶级行');
});

test('事件规则作用地图：显式 mapWidgetId 优先，其次所属父控件链上的家庭户型图，最后第一张', () => {
    const mkMap = (id, raw) => ({ id, type: 'homemap', label: id, homeMapConfig: JSON.stringify(raw) });
    const mapA = mkMap('mapA', { rooms: [{ name: 'A' }] });
    const mapB = mkMap('mapB', { rooms: [{ name: 'B' }] });
    const rulesParentB = { id: 'rules1', type: 'rules', label: '规则', parentId: 'mapB', mapWidgetId: '' };
    let res = ruleEngine.readRulesMapConfig({ hud: { widgets: [mapA, mapB, rulesParentB] } });
    assert.match(res.raw, /"B"/, '没填 mapWidgetId 时用父控件地图 B');
    rulesParentB.mapWidgetId = 'mapA';
    res = ruleEngine.readRulesMapConfig({ hud: { widgets: [mapA, mapB, rulesParentB] } });
    assert.match(res.raw, /"A"/, '显式 mapWidgetId 优先于父控件');
    const rulesNoBinding = { id: 'rules1', type: 'rules', label: '规则', mapWidgetId: '' };
    res = ruleEngine.readRulesMapConfig({ hud: { widgets: [mapA, mapB, rulesNoBinding] } });
    assert.match(res.raw, /"A"/, '都没有绑定时退回第一张地图');
});

test('normalizeWidget 保留 parentId / aggregateChildren（默认 true）', () => {
    const w1 = hud.normalizeWidget({ id: 'g', type: 'gauge', label: '数值', parentId: 'map1' });
    assert.equal(w1.parentId, 'map1');
    assert.equal(w1.aggregateChildren, true);
    const w2 = hud.normalizeWidget({ id: 'm', type: 'homemap', label: '地图', aggregateChildren: false });
    assert.equal(w2.aggregateChildren, false);
    // 户型 JSON 含 3D 配置后可能超过旧 30000 字上限，不能再被截断成非法 JSON
    const bigJson = JSON.stringify({ rooms: [{ name: '房间' }], pad: 'x'.repeat(60000) });
    const w3 = hud.normalizeWidget({ id: 'm2', type: 'homemap', label: '地图2', homeMapConfig: bigJson });
    assert.equal(w3.homeMapConfig, bigJson);
    assert.doesNotThrow(() => JSON.parse(w3.homeMapConfig));
});

test('旧版把 rules / homemap 退化成 counter 后：按标题纠正类型，重复空壳规则合并为一条', () => {
    const legacy = [
        { id: 'r1', type: 'counter', label: '事件规则（阈值触发）', icon: '⚡', count: 0 },
        { id: 'r2', type: 'counter', label: '事件规则（阈值触发）', icon: '⚡', count: 0 },
        { id: 'r3', type: 'counter', label: '事件规则（阈值触发）', icon: '⚡', count: 0 },
        { id: 'm1', type: 'counter', label: 'HUD 家庭户型图', icon: '🏠', count: 0 },
        { id: 's1', type: 'schedule', label: '多角色作息 · 动静调度台' },
    ];
    const res = hud.normalizeLegacyWidgetTypes(legacy);
    assert.equal(res.changed, true);
    assert.deepEqual(res.widgets.map(w => `${w.id}:${w.type}`), ['r1:rules', 'm1:homemap', 's1:schedule']);
    const fe = feTree.normalizeLegacyWidgetTypes(legacy);
    assert.deepEqual(fe.widgets.map(w => `${w.id}:${w.type}`), ['r1:rules', 'm1:homemap', 's1:schedule']);
    assert.equal(hud.normalizeWidget({ id: 'x', type: 'counter', label: 'HUD 家庭户型图' }).type, 'homemap');
    assert.equal(hud.normalizeWidget({ id: 'y', label: '事件规则（阈值触发）' }).type, 'rules');
    assert.equal(hud.normalizeWidget({ id: 'n', type: 'counter', label: '金币' }).type, 'counter');
});

test('读档时自动把旧版 counter 规则的控件恢复为 rules / homemap 并落盘', () => {
    const chatId = '__tmp_legacy_widget_' + Date.now();
    const file = path.join(__dirname, '../server-plugin/data', crypto.createHash('sha256').update(chatId, 'utf8').digest('hex').slice(0, 32) + '.json');
    try {
        const s = stateEngine.defaultState(chatId);
        s.hud.widgets = [
            { id: 'r1', type: 'rules', label: '事件规则（阈值触发）' },
            { id: 'm1', type: 'homemap', label: 'HUD 家庭户型图' },
        ];
        stateEngine.saveState(s);
        const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
        raw.hud.widgets = [
            { id: 'r1', type: 'counter', label: '事件规则（阈值触发）', count: 0 },
            { id: 'r2', type: 'counter', label: '事件规则（阈值触发）', count: 0 },
            { id: 'm1', type: 'counter', label: 'HUD 家庭户型图', count: 0 },
        ];
        fs.writeFileSync(file, JSON.stringify(raw), 'utf8');
        const loaded = stateEngine.loadState(chatId);
        assert.deepEqual(loaded.hud.widgets.map(w => `${w.id}:${w.type}`), ['r1:rules', 'm1:homemap']);
        const saved = JSON.parse(fs.readFileSync(file, 'utf8'));
        assert.deepEqual(saved.hud.widgets.map(w => `${w.id}:${w.type}`), ['r1:rules', 'm1:homemap']);
    } finally {
        for (const f of [file, file + '.bak']) { try { fs.unlinkSync(f); } catch (_) { /* ignore */ } }
    }
});

test('存档里户型 JSON 被旧版截断损坏时，从 .bak 恢复上一份可用户型配置并保留备份', () => {
    const chatId = '__tmp_hm_recover_' + Date.now();
    const good = JSON.stringify({ title: '好户型', rooms: [{ id: 'a', name: '客厅' }] });
    const file = path.join(__dirname, '../server-plugin/data', crypto.createHash('sha256').update(chatId, 'utf8').digest('hex').slice(0, 32) + '.json');
    const bak = file + '.bak';
    try {
        const s = stateEngine.defaultState(chatId);
        s.hud.widgets = [{ id: 'homemap_t', type: 'homemap', label: '地图', homeMapConfig: good, config: { homeMapConfig: good } }];
        stateEngine.saveState(s);
        stateEngine.saveState(s); // 第二次保存生成 .bak（仍是好配置）
        const main = JSON.parse(fs.readFileSync(file, 'utf8'));
        const full = main.hud.widgets[0].homeMapConfig;
        main.hud.widgets[0].homeMapConfig = full.slice(0, Math.floor(full.length / 2));
        fs.writeFileSync(file, JSON.stringify(main), 'utf8');
        const loaded = stateEngine.loadState(chatId);
        assert.equal(loaded.hud.widgets[0].homeMapConfig, good);
        assert.equal(JSON.parse(fs.readFileSync(bak, 'utf8')).hud.widgets[0].homeMapConfig, good);
    } finally {
        for (const f of [file, bak]) { try { fs.unlinkSync(f); } catch (_) { /* ignore */ } }
    }
});
