// 全屏界面角落分组：功能型控件不能兜底塞进「热度 / 状态」
import test from 'node:test';
import assert from 'node:assert/strict';
import { groupCornerWidgets, shouldShowCornerButton } from '../src/gameui/hud-view.js';

test('groupCornerWidgets: 只有数值型 meter 进入热度/状态，功能控件不混入', () => {
    const widgets = [
        { id: 'mood', type: 'gauge', label: '秀兰的心情' },
        { id: 'risk', type: 'gauge', label: '暴露风险' },
        { id: 'bar', type: 'progress_bar', label: '进度' },
        { id: 'rel', type: 'relationship_meter', label: '关系' },
        { id: 'ntr', type: 'ntr_sim', label: 'NTR 模拟' },
        { id: 'host', type: 'host_director', label: '下一拍调度' },
        { id: 'hub', type: 'hub', label: '秘语 Hub' },
        { id: 'rules', type: 'rules', label: '事件规则' },
        { id: 'timer', type: 'timer', label: '倒计时' },
        { id: 'sched', type: 'schedule', label: '作息' },
        { id: 'bag', type: 'list', label: '背包' },
        { id: 'home', type: 'homemap', label: 'HUD 家庭户型图' },
        { id: 'ntr_legacy', type: 'custom', custom: true, kind: 'custom', label: '旧 NTR 控件' },
        { id: 'unknown_plugin', type: 'my_plugin', custom: true, label: '未登记插件' },
    ];
    const g = groupCornerWidgets(widgets);
    assert.deepEqual(g.heat.map(w => w.id), ['mood', 'risk', 'bar']);
    assert.deepEqual(g.plugins.map(w => w.id), ['ntr', 'host', 'hub', 'ntr_legacy', 'unknown_plugin']);
    assert.deepEqual(g.bond.map(w => w.id), ['rel']);
    assert.deepEqual(g.foot.map(w => w.id), ['bag']);
    assert.deepEqual(g.rules.map(w => w.id), ['rules']);
    assert.deepEqual(g.timer.map(w => w.id), ['timer']);
    assert.deepEqual(g.schedule.map(w => w.id), ['sched']);
    assert.ok(!g.foot.some(w => w.id === 'ntr' || w.id === 'home'));
});

test('shouldShowCornerButton: 会话未添加事件规则控件时不显示「事件规则」角落入口', () => {
    assert.equal(shouldShowCornerButton('rules', []), false);
    assert.equal(shouldShowCornerButton('rules', undefined), false);
    assert.equal(shouldShowCornerButton('rules', [{ id: 'r', type: 'rules' }]), true);
    assert.equal(shouldShowCornerButton('schedule', []), true, '作息入口保留一键添加能力');
    assert.equal(shouldShowCornerButton('bond', []), true);
});