// 规则引擎（阈值触发器）单测：覆盖 when 条件判定、三种触发模式、主持模式动作过滤、事件交付与清除。
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { ROOT } from './helpers.mjs';

const require = createRequire(import.meta.url);
const rules = require(path.join(ROOT, 'engine/ruleEngine.js'));

function gameState(widgets, extra = {}) {
    return Object.assign({
        mode: 'game',
        hud: { widgets, chars: [] },
        active: { gameTime: { day: 1, hour: 8, minute: 0 } },
    }, extra);
}

const gauge = (value, extra = {}) => Object.assign({ id: 'g1', type: 'gauge', label: '风险值', value, max: 100, dangerBelow: 20 }, extra);
const narrateRule = (over = {}) => Object.assign({
    id: 'r1', name: '风险过高', enabled: true,
    when: { widget: 'g1', field: 'value', op: '>=', value: 70, mode: 'enter' },
    actions: [{ type: 'narrate', prompt: '风险值到了 {{value}}（阈值 {{threshold}}）' }],
}, over);

/** 只留纯 JSON 字符串的 ruleConfig（与设置页保存形态一致） */
const cfgOf = (...list) => JSON.stringify({ version: 1, rules: list });

test('自定义控件：按规则里写的字段读取 config 数值并触发发送事件', () => {
    const custom = {
        id: 'moodw', type: 'mood_board', custom: true, label: '心情板', config: { mood: 80 },
        sendTriggers: [{ id: 't1', field: 'mood', op: '>=', value: 70, prompt: '心情高涨 {{value}}' }],
    };
    const state = gameState([custom], { mode: 'roleplay' });
    const events = rules.applyRuleTrigger(state, '');
    assert.equal(events.length, 1);
    assert.ok(JSON.stringify(events[0]).includes('80'));
});

test('parseConfig：非法输入回退为空规则，合法输入保留 rules', () => {
    assert.deepEqual(rules.parseConfig('').rules, []);
    assert.deepEqual(rules.parseConfig('{bad json').rules, []);
    assert.deepEqual(rules.parseConfig('{"rules":"x"}').rules, []);
    const ok = rules.parseConfig(cfgOf(narrateRule()));
    assert.equal(ok.rules.length, 1);
    assert.equal(ok.rules[0].id, 'r1');
});

test('enter 模式：越过阈值触发一次，保持高值不重复触发，回落重臂后可再次触发', () => {
    const state = gameState([gauge(50)]);
    const cfg = cfgOf(narrateRule({ when: { widget: 'g1', field: 'value', op: '>=', value: 70, mode: 'enter', rearmBelow: 60 } }));

    assert.equal(rules.applyRuleTrigger(state, cfg).length, 0, '未达阈值不触发');

    state.hud.widgets[0].value = 75;
    const first = rules.applyRuleTrigger(state, cfg);
    assert.equal(first.length, 1);
    assert.equal(first[0].type, 'narrate');
    assert.equal(first[0].text, '风险值到了 75（阈值 70）');
    assert.ok(state.ruleState.r1.active);
    assert.equal(state.ruleEvents.length, 1);
    assert.equal(state.ruleEvents[0].type, 'narrate', '落盘到 state.ruleEvents 的事件也带 type（面板「剧情事件」区靠它区分动作类型）');

    assert.equal(rules.applyRuleTrigger(state, cfg).length, 0, '仍在高位不重复触发');

    state.hud.widgets[0].value = 55;
    rules.applyRuleTrigger(state, cfg);
    assert.equal(state.ruleState.r1.active, false, '回落到 rearmBelow 以下重臂');
    assert.equal(state.ruleEvents.length, 0, '重臂时清除该规则尚未交付的事件（clearRuleEffects）');

    state.hud.widgets[0].value = 90;
    const again = rules.applyRuleTrigger(state, cfg);
    assert.equal(again.length, 1, '重臂后再次越过阈值应重新触发');
    assert.equal(again[0].text, '风险值到了 90（阈值 70）');
});

test('enter 模式：未配 rearmBelow 时回落到阈值以下即重臂', () => {
    const state = gameState([gauge(50)]);
    const cfg = cfgOf(narrateRule());
    state.hud.widgets[0].value = 70;
    assert.equal(rules.applyRuleTrigger(state, cfg).length, 1, '等号也算满足 >=');
    state.hud.widgets[0].value = 69;
    rules.applyRuleTrigger(state, cfg);
    assert.equal(state.ruleState.r1.active, false);
    state.hud.widgets[0].value = 71;
    assert.equal(rules.applyRuleTrigger(state, cfg).length, 1);
});

test('level 模式：每次满足条件都触发', () => {
    const state = gameState([gauge(80)]);
    const cfg = cfgOf(narrateRule({ id: 'lv', when: { widget: 'g1', field: 'value', op: '>', value: 50, mode: 'level' } }));
    assert.equal(rules.applyRuleTrigger(state, cfg).length, 1);
    assert.equal(rules.applyRuleTrigger(state, cfg).length, 1);
    state.hud.widgets[0].value = 50;
    assert.equal(rules.applyRuleTrigger(state, cfg).length, 0, '严格大于不满足等于');
});

test('cross 模式：只在由不满足变为满足的那个回合触发', () => {
    const state = gameState([gauge(40)]);
    const cfg = cfgOf(narrateRule({ id: 'cr', when: { widget: 'g1', field: 'value', op: '>=', value: 60, mode: 'cross' } }));
    assert.equal(rules.applyRuleTrigger(state, cfg).length, 0, '起点不满足');
    state.hud.widgets[0].value = 65;
    assert.equal(rules.applyRuleTrigger(state, cfg).length, 1, '上穿阈值触发');
    assert.equal(rules.applyRuleTrigger(state, cfg).length, 0, '持续满足不再触发');
    state.hud.widgets[0].value = 50;
    assert.equal(rules.applyRuleTrigger(state, cfg).length, 0);
    state.hud.widgets[0].value = 70;
    assert.equal(rules.applyRuleTrigger(state, cfg).length, 1, '再次上穿重新触发');
});

test('stat_block 用 stats.<名字> 读子项；非数值子项不参与数值阈值', () => {
    const stat = { id: 'sb', type: 'stat_block', label: '角色状态', stats: [{ name: '好感', value: 45 }, { name: '情绪', value: '紧张' }] };
    const state = gameState([stat]);
    const cfg = cfgOf(
        { id: 's1', name: '好感达标', when: { widget: 'sb', field: 'stats.好感', op: '>=', value: 40, mode: 'level' }, actions: [{ type: 'narrate', prompt: '好感 {{value}}' }] },
        { id: 's2', name: '情绪是文字', when: { widget: 'sb', field: 'stats.情绪', op: '==', value: '紧张', mode: 'level' }, actions: [{ type: 'narrate', prompt: '情绪={{value}}' }] },
        { id: 's3', name: '不存在子项', when: { widget: 'sb', field: 'stats.不存在', op: '>=', value: 0, mode: 'level' }, actions: [{ type: 'narrate' }] },
    );
    const fired = rules.applyRuleTrigger(state, cfg);
    assert.deepEqual(fired.map(f => f.ruleId), ['s1'], '阈值判定只读数值字段，文字子项 / 不存在的子项都跳过');
    assert.equal(fired[0].text, '好感 45');
});

test('主持模式忽略地图动作，只保留 narrate / set_widget / send_prompt', () => {
    const state = gameState([gauge(90), { id: 'fx', type: 'counter', label: '计数', count: 1 }]);
    const cfg = cfgOf({
        id: 'mix', name: '混合动作',
        when: { widget: 'g1', field: 'value', op: '>=', value: 80, mode: 'level' },
        actions: [
            { type: 'move_to_room', room: '走廊' },
            { type: 'narrate', prompt: '旁白' },
            { type: 'set_widget', widget: 'fx', op: 'add', value: 2 },
            { type: 'character_reply', prompt: '角色开口' },
        ],
    });
    const fired = rules.applyRuleTrigger(state, cfg);
    assert.deepEqual(fired.map(f => f.type), ['narrate']);
    assert.equal(state.hud.widgets[1].count, 3, 'set_widget 在主持模式应生效');
});

test('禁用的规则、缺失的控件、非 game/roleplay 模式都不触发', () => {
    const base = [
        { id: 'r1', name: '停用', enabled: false, when: { widget: 'g1', field: 'value', op: '>=', value: 0 }, actions: [{ type: 'narrate' }] },
        { id: 'r2', name: '控件不存在', when: { widget: 'nope', field: 'value', op: '>=', value: 0 }, actions: [{ type: 'narrate' }] },
    ];
    const state = gameState([gauge(99)]);
    assert.equal(rules.applyRuleTrigger(state, cfgOf(...base)).length, 0);
    const chat = gameState([gauge(99)]);
    chat.mode = 'chat';
    assert.equal(rules.applyRuleTrigger(chat, cfgOf(narrateRule())).length, 0, '非 game/roleplay 模式直接返回');
});

test('规则事件：buildRuleEventsBlock 生成块，markRuleEventsDelivered 标记后不再输出', () => {
    const state = gameState([gauge(85)]);
    const cfg = cfgOf(narrateRule());
    assert.equal(rules.buildRuleEventsBlock(state), '', '没有事件时返回空串');

    rules.applyRuleTrigger(state, cfg);
    const block = rules.buildRuleEventsBlock(state);
    assert.match(block, /^<rule_event>/);
    assert.ok(block.includes('风险值到了 85（阈值 70）'));
    assert.ok(block.includes('</rule_event>'));
    assert.ok(block.includes('主持人'));

    assert.equal(rules.markRuleEventsDelivered(state), true);
    assert.equal(state.ruleEvents[0].pending, false);
    assert.equal(rules.buildRuleEventsBlock(state), '');
    assert.equal(rules.markRuleEventsDelivered(state), false, '没有未交付事件时返回 false');
});

test('clearRuleEffects：清除指定规则的窥视效果与未交付事件（重臂时调用）', () => {
    const state = gameState([gauge(85)]);
    state.ruleEffects = { peeks: [{ ruleId: 'r1', who: '甲' }, { ruleId: 'other', who: '乙' }] };
    const cfg = cfgOf(narrateRule());
    rules.applyRuleTrigger(state, cfg);
    assert.equal(rules.clearRuleEffects(state, 'r1'), undefined);
    assert.deepEqual(state.ruleEffects.peeks.map(p => p.ruleId), ['other']);
    assert.equal(state.ruleEvents.filter(e => e.ruleId === 'r1' && e.pending).length, 0);
});
