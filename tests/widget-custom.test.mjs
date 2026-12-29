// P6 自定义控件 API 单测：注册 custom 类型 / editorFields / saveWidget / toPrompt / config 合并视图 / 阈值字段
import test from 'node:test';
import assert from 'node:assert/strict';
import {
    registerWidgetType, getWidgetType, __resetWidgetRegistry, customWidgetView,
} from '../src/widgets/registry.js';
import { renderWidgetBodyFromRegistry } from '../src/widgets/render-body.js';
import { isThresholdWidgetType, thresholdFieldKey } from '../src/rules.js';

test('注册 custom 控件：normalize 保留 editorFields / saveWidget / toPrompt / kind=custom', () => {
    __resetWidgetRegistry();
    const def = registerWidgetType({
        type: 'mood_board',
        label: '😊 心情板',
        icon: '😊',
        kind: 'custom',
        defaults: () => ({ config: { mood: 60 } }),
        renderBody: ({ widget }) => `<b>${widget.mood}</b>`,
        editorFields: (w) => `<input data-wg-field="mood" value="${w.mood}">`,
        saveWidget: () => true,
        toPrompt: (w) => '心情 ' + w.mood,
    });
    assert.equal(def.custom, true);
    assert.equal(def.kind, 'custom');
    assert.equal(typeof def.editorFields, 'function');
    assert.equal(typeof def.saveWidget, 'function');
    assert.equal(typeof def.toPrompt, 'function');
    assert.equal(getWidgetType('mood_board').custom, true);
    assert.equal(getWidgetType('mood_board').label, '😊 心情板');
    __resetWidgetRegistry();
});

test('customWidgetView：把 widget.config 合并到顶层供插件读取，宿主字段优先', () => {
    const view = customWidgetView({ id: 'w1', type: 'mood_board', custom: true, label: '心情板', config: { mood: 72, label: '不应覆盖', tags: ['a'] } });
    assert.equal(view.mood, 72);
    assert.equal(view.label, '心情板');
    assert.deepEqual(view.tags, ['a']);
    assert.deepEqual(view.config, { mood: 72, label: '不应覆盖', tags: ['a'] });
});

test('renderWidgetBodyFromRegistry：自定义控件 renderBody 能读到 config 里的字段', () => {
    __resetWidgetRegistry();
    registerWidgetType({
        type: 'mood_board',
        kind: 'custom',
        renderBody: ({ widget }) => `<span class="mood">${widget.mood}/${widget.config.mood}</span>`,
    });
    const html = renderWidgetBodyFromRegistry({ id: 'w1', type: 'mood_board', custom: true, config: { mood: 88 } }, '#fff', '', null);
    assert.equal(html, '<span class="mood">88/88</span>');
    __resetWidgetRegistry();
});

test('custom 控件支持阈值：isThresholdWidgetType / thresholdFieldKey 按注册信息与 field 生效', () => {
    __resetWidgetRegistry();
    registerWidgetType({ type: 'mood_board', kind: 'custom' });
    assert.equal(isThresholdWidgetType('mood_board'), true);
    assert.equal(thresholdFieldKey({ id: 'w1', type: 'mood_board', custom: true }, { field: 'mood' }), 'mood');
    assert.equal(thresholdFieldKey({ id: 'w1', type: 'mood_board', custom: true }, {}), 'value');
    // 可显式关闭阈值（例如纯展示型插件控件）
    registerWidgetType({ type: 'mood_static', kind: 'custom', thresholds: false });
    assert.equal(isThresholdWidgetType('mood_static'), false);
    __resetWidgetRegistry();
});