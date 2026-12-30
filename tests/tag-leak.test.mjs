// 模型标签漂移兜底：漏冒号、写成 [codes:…]、多参数换行、/widget_xxx 命令行都不能露进正文/记录
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { stripKnownTagsFallback, extractFallbackChoices, hasRawExecTags } from '../src/domains/tags.js';
const require = createRequire(import.meta.url);
const stateUtil = require('../server-plugin/engine/state.js');
const tags = require('../server-plugin/engine/tags.js');

function makeState() {
    const st = stateUtil.defaultState('tag-leak-test');
    st.mode = 'game';
    st.hud.widgets = [
        { id: 'risk_gauge', type: 'progress_bar', label: '暴露风险', value: 50, max: 100 },
        { id: 'timer_1', type: 'timer', label: '倒计时', seconds: 300 },
    ];
    return st;
}

test('任意写错的选项标签名（不靠别名表）都按竖线选项解析并从正文移除', () => {
    const st = makeState();
    const res = tags.processTurn(st, '她把剪刀放下。\n[codes:"先把剪洞的位置和法子商量定"|"隔着门板听一眼客厅动静"]');
    assert.deepEqual(res.choices, ['先把剪洞的位置和法子商量定', '隔着门板听一眼客厅动静']);
    assert.equal(res.text, '她把剪刀放下。');
    assert.ok(!res.text.includes('codes'));

    const st2 = makeState();
    const res2 = tags.processTurn(st2, '她笑了。\n[quux:"甲选项"|"乙选项"]');
    assert.deepEqual(res2.choices, ['甲选项', '乙选项']);
    assert.equal(res2.text, '她笑了。');
});

test('未知指令标签、漏闭括号残指令与普通方括号互不干扰', () => {
    const st = makeState();
    const raw = `她把[微笑]挂在脸上，又说[注：明天再来]。
[frobnicate who="刘成" mood="冷静"]
[oops broken=
foo="bar"]
[unclosed who="林婉秋"
mood="安静"
正文最后一句。`;
    const res = tags.processTurn(st, raw);
    assert.equal(res.text, '她把[微笑]挂在脸上，又说[注：明天再来]。\n\n正文最后一句。');
});

test('漏冒号 + 多行参数的 [char who=…] 也能解析并清理', () => {
    const st = makeState();
    const raw = `林婉秋看着他。
[char who="刘成" mood="平静·反常地清醒"
outfit="汗衫短裤"
look=""
thinks="峰儿长大了会扛事了。"]
[char who="林婉秋"
mood="惊魂稍定"
outfit=""
look=""
thinks=""]`;
    const res = tags.processTurn(st, raw);
    assert.equal(res.text, '林婉秋看着他。');
    const lc = st.hud.chars.find(c => c.name === '刘成');
    const lw = st.hud.chars.find(c => c.name === '林婉秋');
    assert.ok(lc && lc.mood === '平静·反常地清醒' && lc.outfit === '汗衫短裤');
    assert.ok(lw && lw.mood === '惊魂稍定');
    assert.ok(!/\[char\b/i.test(res.stageText || ''));
});

test('缺少角色名的 [bond] 与 /widget_xxx 命令行会清掉，不留在正文/记录里', () => {
    const st = makeState();
    const raw = `走廊尽头安静下来。
[bond who=
affection="+1"
desire="+2"
stage=""
note=""]
[time advance=
]
/widget_risk value=84
/widget_timer running=true seconds=120
[codes:"推开卧室门"|"先回客厅"]`;
    const res = tags.processTurn(st, raw);
    assert.equal(res.text, '走廊尽头安静下来。');
    assert.ok(!res.text.includes('[bond'));
    assert.ok(!res.text.includes('/widget_'));
    assert.ok(!String(res.stageText || '').includes('/widget_'));
    assert.deepEqual(res.choices, ['推开卧室门', '先回客厅']);
});

test('前端兜底按指令形状清理（不靠别名表）并兜底提取选项', () => {
    const raw = '正文行\n[codes:"A"|"B"]\n[chices:"甲"|"乙"]\n[char who="刘成" mood="平静"]\n[mystery foo="x"]\n/widget_risk value=84\n[time advance=]';
    const cleaned = stripKnownTagsFallback(raw);
    assert.equal(cleaned, '正文行');
    assert.equal(hasRawExecTags(raw), true);
    assert.deepEqual(extractFallbackChoices('[codes:"A"|"B"]'), ['A', 'B']);
    assert.deepEqual(extractFallbackChoices('[choices: "甲"|"乙"]'), ['甲', '乙']);
    assert.deepEqual(extractFallbackChoices('[whatever "一"|"二"]'), ['一', '二']);
    assert.equal(stripKnownTagsFallback('保留[微笑]和[注：说明]'), '保留[微笑]和[注：说明]');
    assert.equal(hasRawExecTags('保留[微笑]和[注：说明]'), false);
});