// 数值变化反馈（src/widgets/delta.js）纯函数单测：
// 收集范围 / 差值计算 / 首帧基线不算变化 / 气泡 TTL / 近期变化顺序 / 切换聊天清空。
import test from 'node:test';
import assert from 'node:assert/strict';
import {
    collectDeltaValues, diffDeltaValues, trackDeltas, deltaFor, recentDeltas,
    resetDeltaTracker, fmtDelta,
} from '../src/widgets/delta.js';

function makeState(patch = {}) {
    return Object.assign({
        chatId: 'chat-a',
        hud: {
            widgets: [
                { id: 'g1', type: 'gauge', label: '风险值', value: 40, max: 100 },
                { id: 'c1', type: 'counter', label: '线索', count: 2 },
                { id: 't1', type: 'timer', label: '倒计时', seconds: 90 },
                { id: 's1', type: 'stat_block', label: '角色状态', stats: [{ name: '好感', value: 55 }, { name: '情绪', value: '紧张' }] },
                { id: 'l1', type: 'list', label: '背包', items: ['钥匙'] },
                { id: 'r1', type: 'rules', label: '规则' },
            ],
            chars: [{ name: '林夏', affection: 30, desire: 10 }],
        },
    }, patch);
}

test('collectDeltaValues：widget 主数值 / counter / timer / stat_block 数值项 / 角色好感欲望，跳过非数值控件', () => {
    const m = collectDeltaValues(makeState());
    assert.equal(m.get('widget:g1').value, 40);
    assert.equal(m.get('widget:c1').value, 2);
    assert.equal(m.get('widget:t1').value, 90);
    assert.equal(m.get('stat:s1:好感').value, 55);
    assert.equal(m.get('stat:s1:好感').label, '角色状态 · 好感');
    assert.equal(m.has('stat:s1:情绪'), false, '字符串子项不参与数值比较');
    assert.equal(m.has('widget:l1'), false);
    assert.equal(m.has('widget:r1'), false);
    assert.equal(m.get('char:林夏:affection').value, 30);
    assert.equal(m.get('char:林夏:affection').label, '林夏 · 好感');
    assert.equal(m.get('char:林夏:desire').value, 10);
});

test('collectDeltaValues：骰子模式收集队伍骰池；空状态返回空表', () => {
    const m = collectDeltaValues(makeState({
        diceEnabled: true,
        party: [{ name: '林夏', sheet: { pools: { hp: { value: 8, max: 10 }, san: { value: 6, max: 6 } } } }],
    }));
    assert.equal(m.get('pool:林夏:hp').value, 8);
    assert.equal(m.get('pool:林夏:san').value, 6);
    assert.equal(collectDeltaValues(null).size, 0);
    assert.equal(collectDeltaValues({}).size, 0);
});

test('diffDeltaValues：只报变化的键、新增键不算变化、0 变化忽略', () => {
    const prev = collectDeltaValues(makeState());
    const st2 = makeState();
    st2.hud.widgets[0].value = 45;            // +5
    st2.hud.widgets[3].stats[0].value = 50;   // -5
    st2.hud.widgets.push({ id: 'g2', type: 'gauge', label: '新增', value: 10 }); // 新键：不算变化
    const next = collectDeltaValues(st2);
    const got = diffDeltaValues(prev, next);
    assert.deepEqual(got.map(x => x.key).sort(), ['stat:s1:好感', 'widget:g1']);
    const g1 = got.find(x => x.key === 'widget:g1');
    assert.equal(g1.delta, 5);
    assert.equal(g1.from, 40);
    assert.equal(g1.to, 45);
    assert.equal(g1.label, '风险值');
    assert.equal(got.find(x => x.key === 'stat:s1:好感').delta, -5);
    assert.equal(got.some(x => x.key === 'widget:c1'), false);
    assert.deepEqual(diffDeltaValues(null, next), []);
});

test('trackDeltas：首帧只记基线不冒气泡；第二帧变化 → deltaFor 有效，TTL 过期后返回 null', () => {
    resetDeltaTracker();
    const t0 = 1_000_000;
    assert.deepEqual(trackDeltas(makeState(), t0), [], '首帧不产生变化');
    assert.equal(deltaFor('widget:g1', t0), null);
    const st2 = makeState();
    st2.hud.widgets[0].value = 47;
    const diffs = trackDeltas(st2, t0 + 1000);
    assert.equal(diffs.length, 1);
    assert.equal(diffs[0].key, 'widget:g1');
    assert.equal(diffs[0].delta, 7);
    assert.equal(diffs[0].from, 40);
    assert.equal(diffs[0].to, 47);
    assert.equal(deltaFor('widget:g1', t0 + 1500), 7);
    assert.equal(deltaFor('widget:g1', t0 + 3600), null, 'TTL 2600ms 过期');
    // 状态没变再 track：不产生新变化
    assert.deepEqual(trackDeltas(st2, t0 + 4000), []);
});

test('recentDeltas：最新在前；切换 chatId 清空气泡与近期变化', () => {
    resetDeltaTracker();
    const t = 2_000_000;
    trackDeltas(makeState(), t);
    const st2 = makeState();
    st2.hud.widgets[0].value = 45;
    st2.hud.chars[0].affection = 35;
    trackDeltas(st2, t + 1000);
    const rec = recentDeltas();
    assert.equal(rec.length, 2);
    assert.equal(rec[0].at, t + 1000);
    assert.deepEqual(rec.map(r => r.key).sort(), ['char:林夏:affection', 'widget:g1']);
    assert.equal(deltaFor('widget:g1', t + 1200), 5);
    assert.equal(deltaFor('char:林夏:affection', t + 1200), 5);
    // 切换聊天：清空
    trackDeltas(makeState({ chatId: 'chat-b' }), t + 2000);
    assert.equal(recentDeltas().length, 0);
    assert.equal(deltaFor('widget:g1', t + 2100), null);
});

test('fmtDelta：正负号与一位小数取整', () => {
    assert.equal(fmtDelta(5), '+5');
    assert.equal(fmtDelta(-3), '-3');
    assert.equal(fmtDelta(1.25), '+1.3');
    assert.equal(fmtDelta(0), '');
    assert.equal(fmtDelta('x'), '');
});
