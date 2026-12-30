import test from 'node:test';
import assert from 'node:assert/strict';
import {
    DEFAULT_PLUGIN_INTEGRATION_PROMPT, pluginIntegrationPrompt, withPluginIntegrationPrompt,
} from '../src/core/plugin-prompt.js';
import { registerFeature, initFeatures, __resetFeatures } from '../src/core/features.js';
import { renderSettings, renderWidgetControls } from '../src/ui/settings-view.js';
import { createNtrController } from '../src/ntr/controller.js';
import { isFeatureWidgetActive, FEATURE_WIDGET_TYPES } from '../src/widgets/feature-widgets.js';

test('plugin-prompt：默认文本 / 自定义 / 清空 / 前缀拼接', () => {
    assert.ok(DEFAULT_PLUGIN_INTEGRATION_PROMPT.includes('这是插件融入'));
    assert.ok(DEFAULT_PLUGIN_INTEGRATION_PROMPT.includes('合理更新数值'));
    // 没有字段 → 默认
    assert.equal(pluginIntegrationPrompt({}), DEFAULT_PLUGIN_INTEGRATION_PROMPT);
    // 自定义文本
    const s = { pluginIntegrationPrompt: '  自定义融入提示  ' };
    assert.equal(pluginIntegrationPrompt(s), '自定义融入提示');
    assert.equal(withPluginIntegrationPrompt('插件规则块', s), '自定义融入提示\n\n插件规则块');
    // 清空 → 不加前缀
    assert.equal(withPluginIntegrationPrompt('插件规则块', { pluginIntegrationPrompt: '   ' }), '插件规则块');
    // 插件规则为空 → 仍然为空（不单独塞提示词）
    assert.equal(withPluginIntegrationPrompt('', s), '');
});

test('features：所有插件通过 init ctx 拿到统一的插件融入提示词包装', async () => {
    __resetFeatures();
    const seen = [];
    registerFeature({
        id: 'p1',
        init(ctx) {
            seen.push(typeof ctx.withPluginIntegrationPrompt);
            seen.push(ctx.withPluginIntegrationPrompt('P1 规则'));
            seen.push(ctx.pluginIntegrationPrompt());
            return {};
        },
    });
    const settings = { pluginIntegrationPrompt: '全局前缀' };
    await initFeatures({ settings });
    assert.equal(seen[0], 'function');
    assert.equal(seen[1], '全局前缀\n\nP1 规则');
    assert.equal(seen[2], '全局前缀');

    // 设置清空后动态生效（插件每次拼提示词时调用）
    settings.pluginIntegrationPrompt = '';
    const only = [];
    registerFeature({ id: 'p2', init(ctx) { only.push(ctx.withPluginIntegrationPrompt('P2 规则')); return {}; } });
    await initFeatures({ settings });
    assert.equal(only[0], 'P2 规则');
    __resetFeatures();
});

test('settings-view：控件设置已从设置页摘到独立「控件」页，预置控件库不再在设置页展示', () => {
    const settings = { pluginIntegrationPrompt: DEFAULT_PLUGIN_INTEGRATION_PROMPT, presetWidgets: [{ id: 'p_x', type: 'list', label: '预置X', prompt: 'P' }] };
    const settingsHtml = renderSettings(settings, [], null);
    // 设置页不再有「插件管理」「HUD 控件」分组，也不展示预置控件库
    assert.ok(!settingsHtml.includes('data-set-group="plugin-manager"'));
    assert.ok(!settingsHtml.includes('data-set-group="hud"'));
    assert.ok(!settingsHtml.includes('预置 HUD 控件库'));
    assert.ok(!settingsHtml.includes('data-preset-widget-edit="p_x"'));
    assert.ok(!settingsHtml.includes('data-setting="pluginIntegrationPrompt"'));

    const state = { chatId: 'c', hud: { widgets: [{ id: 'w1', type: 'list', label: '控件一', items: [] }] } };
    const controlsHtml = renderWidgetControls(settings, state);
    // 新「控件」页承接当前会话控件管理 + 控件融入提示词 + 快捷添加 Hub / NTR
    assert.ok(controlsHtml.includes('data-hud-widget="w1"'));
    assert.ok(controlsHtml.includes('data-mari-action="add-widget"'));
    assert.ok(controlsHtml.includes('data-setting="pluginIntegrationPrompt"'));
    assert.ok(controlsHtml.includes('data-preset="hub"'));
    assert.ok(controlsHtml.includes('data-preset="ntr"'));
    // 预置库展示块已按要求删除，创建世界时在向导里选
    assert.ok(!controlsHtml.includes('预置 HUD 控件库'));
    assert.ok(!controlsHtml.includes('data-preset-widget-edit'));
    // 作息调度台的 AI 生成提示词已放进作息控件编辑框，不再散在控件页外面
    assert.ok(!controlsHtml.includes('scheduleGenPrompt'));
});

test('功能控件：只有 state.hud.widgets 里存在对应类型控件时才激活', () => {
    assert.deepEqual(FEATURE_WIDGET_TYPES, { hub: 'hub', 'ntr-sim': 'ntr_sim' });
    assert.equal(isFeatureWidgetActive('hub', { chatId: 'c', hud: { widgets: [] } }), false);
    const st = { chatId: 'c', hud: { widgets: [{ id: 'h1', type: 'hub' }, { id: 'n1', type: 'ntr_sim' }] } };
    assert.equal(isFeatureWidgetActive('hub', st), true);
    assert.equal(isFeatureWidgetActive('ntr-sim', st), true);
    assert.equal(isFeatureWidgetActive('ntr-sim', { chatId: 'c', hud: { widgets: [{ id: 'h1', type: 'hub' }] } }), false);
});

test('NTR 轻量控制器：配置直接读写控件 config，改阶段 / 数值后落盘到 saveWidgets（不再用 localStorage）', async () => {
    const rt = {
        state: {
            chatId: 'test-chat',
            mode: 'game',
            playerName: '峰儿',
            active: { nextSpeaker: '王秀兰' },
            world: { npcs: [{ name: '王建国', role: 'antagonist' }] },
            hud: {
                chars: [{ name: '王建国', location: '客厅' }, { name: '王秀兰', location: '主卧' }],
                widgets: [{ id: 'ntr1', type: 'ntr_sim', label: 'NTR 模拟', prompt: '旧提示词', config: {} }],
            },
        },
    };
    let saved = null;
    const handlers = {
        saveWidgets: async (widgets) => {
            saved = widgets;
            rt.state = Object.assign({}, rt.state, { hud: Object.assign({}, rt.state.hud, { widgets }) });
            return { ok: true, state: rt.state };
        },
    };
    const controller = createNtrController({ rt, handlers, doc: null, win: null, getHostEnabled: () => true });
    const cfg = controller.getConfig();
    assert.equal(cfg.version, 2);
    assert.equal(cfg.stats['王建国'].suspicion, 12);

    await controller.setStage('glimpse');
    assert.equal(saved[0].config.stage, 'glimpse');
    assert.equal(saved[0].config.version, 2);

    await controller.adjustStat('王建国', 'suspicion', 5);
    assert.equal(saved[0].config.stats['王建国'].suspicion, 17);
    assert.equal(rt.state.hud.widgets[0].config.stats['王建国'].suspicion, 17);

    // 手动加起疑到阈值也应和服务端标签一样自动进入「起疑」阶段
    await controller.adjustStat('王建国', 'suspicion', 30);
    assert.equal(saved[0].config.stats['王建国'].suspicion, 47);
    assert.equal(saved[0].config.stage, 'suspected');
});