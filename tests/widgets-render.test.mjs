import test from 'node:test';
import assert from 'node:assert/strict';
import {
    registerWidgetType,
    getWidgetType,
    listWidgetTypes,
    __resetWidgetRegistry,
} from '../src/widgets/registry.js';
import { registerBuiltinWidgetTypes, __resetBuiltinWidgetTypesForTest } from '../src/widgets/builtin.js';
import { builtinRenderBodies, renderWidgetBodyFromRegistry } from '../src/widgets/render-body.js';
import { editorFieldRenderers, hmPeepEditorHtml, pairPoseOptionsHtml, statRowHtml } from '../src/widgets/editor-fields.js';

const setup = () => {
    __resetWidgetRegistry();
    __resetBuiltinWidgetTypesForTest();
    registerBuiltinWidgetTypes();
};

test('渲染与编辑字段：每个内置类型的声明齐全', () => {
    setup();
    const types = listWidgetTypes().map(t => t.type);
    // HUD 正文：户型图 / 节点地图 / 双人姿势由各自模块专门渲染，不走 renderWidgetBody
    const viaBody = ['stat_block', 'progress_bar', 'gauge', 'relationship_meter', 'counter', 'timer', 'list', 'inventory_grid', 'rules', 'schedule'];
    for (const t of viaBody) {
        const def = getWidgetType(t);
        assert.equal(typeof def.renderBody, 'function', t + ' 应有 renderBody');
    }
    for (const t of ['homemap', 'nodemap', 'pairstage']) {
        assert.equal(typeof getWidgetType(t).renderBody, 'undefined', t + ' 不走 renderWidgetBody');
    }
    for (const t of types) {
        const def = getWidgetType(t);
        assert.equal(typeof def.editorFields, 'function', t + ' 应有 editorFields');
        const html = def.editorFields({ id: 'w1', type: t, value: 50, max: 100, count: 2, seconds: 60, items: [], stats: [], slots: 8, contents: [], categories: [] }, { settings: {}, state: null, scope: 'chat', isNew: false });
        assert.equal(typeof html, 'string');
        assert.ok(html.length > 0, t + ' 编辑字段不应为空');
    }
    assert.equal(Object.keys(builtinRenderBodies).length, 10);
    assert.equal(Object.keys(editorFieldRenderers).length, 13);
});

test('renderWidgetBodyFromRegistry：按类型产出对应正文', () => {
    setup();
    const timer = renderWidgetBodyFromRegistry({ id: 't1', type: 'timer', seconds: 65, running: false }, '#fff', '', null);
    assert.ok(timer.includes('⏱ 01:05'), timer);
    const counter = renderWidgetBodyFromRegistry({ id: 'c1', type: 'counter', count: 7 }, '#f00', '', null);
    assert.ok(counter.includes('>7<'));
    const gauge = renderWidgetBodyFromRegistry({ id: 'g1', type: 'gauge', value: 30, max: 100, dangerBelow: 20 }, '#0f0', '', null);
    assert.ok(gauge.includes('mari-wg-ring'));
    const stat = renderWidgetBodyFromRegistry({ id: 's1', type: 'stat_block', stats: [{ name: '好感', value: 60 }] }, '#0ff', '', null);
    assert.ok(stat.includes('好感'));
    const rel = renderWidgetBodyFromRegistry({ id: 'r1', type: 'relationship_meter', value: 40, max: 100, milestones: [{ at: 0, label: '陌生' }, { at: 30, label: '暧昧' }] }, '#f0f', '', null);
    assert.ok(rel.includes('暧昧'), rel);
    const list = renderWidgetBodyFromRegistry({ id: 'l1', type: 'list', items: ['钥匙'] }, '#fff', '', null);
    assert.ok(list.includes('钥匙'));
    // 未注册类型 / 无 renderBody 的类型 → 兜底纯文本
    assert.ok(renderWidgetBodyFromRegistry({ type: 'nope', value: 'hi' }, '#fff', '', null).includes('mari-wg-plain'));
    assert.ok(renderWidgetBodyFromRegistry({ type: 'homemap', value: 'x' }, '#fff', '', null).includes('mari-wg-plain'));
});

test('第三方类型可用 renderBody 接管正文渲染', () => {
    setup();
    registerWidgetType({
        type: 'my_meter', order: 999,
        renderBody: ({ widget, accent }) => `<span class="custom" style="color:${accent}">${widget.value}</span>`,
    });
    const html = renderWidgetBodyFromRegistry({ id: 'm1', type: 'my_meter', value: '42%' }, '#123456', '', null);
    assert.equal(html, '<span class="custom" style="color:#123456">42%</span>');
});

test('editorFieldRenderers：各类型的专属字段内容正确', () => {
    setup();
    const gaugeHtml = editorFieldRenderers.gauge({ type: 'gauge', value: 10, max: 100 }, {});
    assert.ok(gaugeHtml.includes('data-wg-field="dangerBelow"'));
    assert.ok(!gaugeHtml.includes('data-wg-field="milestones"'));
    const relHtml = editorFieldRenderers.relationship_meter({ type: 'relationship_meter', milestones: [{ at: 30, label: '暧昧' }] }, {});
    assert.ok(relHtml.includes('data-wg-field="milestones"'));
    assert.ok(relHtml.includes('30=暧昧'));

    const rulesGame = editorFieldRenderers.rules({ type: 'rules', ruleConfig: '' }, { state: { mode: 'game', hud: { widgets: [] } }, scope: 'chat' });
    assert.ok(rulesGame.includes('主持模式'));
    const rulesRole = editorFieldRenderers.rules({ type: 'rules', ruleConfig: '' }, { state: { mode: 'chat', hud: { widgets: [{ id: 'hm1', type: 'homemap', label: '户型图' }] } }, scope: 'chat' });
    assert.ok(rulesRole.includes('扮演模式'));
    assert.ok(rulesRole.includes('data-wg-field="mapWidgetId"'));

    const schedNew = editorFieldRenderers.schedule({ type: 'schedule', scheduleConfig: '' }, { scope: 'chat', isNew: true });
    assert.ok(schedNew.includes('data-wg-field="scheduleConfig"'));
    assert.ok(schedNew.includes('data-schedule-gen-prompt'), '作息调度台控件编辑框里应包含 AI 生成作息提示词');
    assert.ok(!schedNew.includes('data-wg-ed-openschedule'));
    const schedOld = editorFieldRenderers.schedule({ type: 'schedule', scheduleConfig: '{"characters":[]}' }, { scope: 'chat', isNew: false });
    assert.ok(schedOld.includes('data-wg-ed-openschedule'));

    const pair = editorFieldRenderers.pairstage({ type: 'pairstage', actorA: 'A', actorB: 'B', pose: 'holding_hands' }, {});
    assert.ok(pair.includes('data-wg-field="pose"'));
    assert.ok(pair.includes('data-wg-field="actorA"'));
    const hm = editorFieldRenderers.homemap({ type: 'homemap', homeMapConfig: '' }, { settings: {} });
    assert.ok(hm.includes('data-wg-field="homeMapConfig"'));
    assert.ok(hm.includes('data-hm-peep-editor'));
    assert.ok(editorFieldRenderers.nodemap({ type: 'nodemap' }, {}).includes('节点地图显示在当前会话左上角'));
    assert.equal(editorFieldRenderers.no_such_type, undefined);
});

test('窥视点编辑器与辅助 HTML（从 ui.js 迁出后行为不变）', () => {
    assert.ok(hmPeepEditorHtml(JSON.stringify({ rooms: [], peepPoints: [] })).includes('还没有窥视点'));
    // 空串走内置默认户型（自带窥视点），应渲染出窥视点行
    assert.ok(hmPeepEditorHtml('').includes('data-hm-peep-row'));
    const withPeep = hmPeepEditorHtml(JSON.stringify({
        rooms: [{ id: 'bed', name: '主卧' }, { id: 'hall', name: '走廊' }],
        peepPoints: [{ id: 'p1', name: '主卧门缝', from: 'hall', to: 'bed', via: '门缝', level: 'partial', clarity: 0.4, x: 1, y: 2, parts: ['床尾'], visible: '床尾', sound: '呜咽' }],
    }));
    assert.ok(withPeep.includes('data-hm-peep-row'));
    assert.ok(withPeep.includes('主卧门缝'));
    const posed = pairPoseOptionsHtml('holding_hands', '');
    assert.ok(posed.includes('optgroup label="静态姿势"'));
    assert.ok(posed.includes('optgroup label="双人运动（动态循环）"'));
    assert.ok(posed.includes('value="holding_hands" data-label="牵手" selected'));
    const row = statRowHtml('好感', 50);
    assert.ok(row.includes('value="好感"') && row.includes('value="50"'));
});
