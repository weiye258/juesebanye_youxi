// 回合内移动识别：模型只在结尾写最终位置时，仍能从正文 + 对账记录本回合进出路径
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { DEFAULT_HUD_HOME_MAP } from '../src/hudmap/config.js';
const require = createRequire(import.meta.url);
const stateUtil = require('../server-plugin/engine/state.js');
const tags = require('../server-plugin/engine/tags.js');
const movement = require('../server-plugin/engine/movement.js');
const perception = require('../server-plugin/engine/perception.js');

function makeState() {
    const st = stateUtil.defaultState('move-test');
    st.mode = 'game';
    st.playerName = '峰儿';
    st.active.location = '母亲卧室';
    st.hud.chars = [
        { name: '王秀兰', location: '母亲卧室', present: true },
        { name: '王建国', location: '家中客厅', present: true },
    ];
    return st;
}

function clonePre(st) {
    return {
        mode: st.mode,
        playerName: st.playerName,
        active: JSON.parse(JSON.stringify(st.active)),
        hud: { chars: JSON.parse(JSON.stringify(st.hud.chars)) },
        world: { npcs: JSON.parse(JSON.stringify(st.world.npcs)) },
    };
}

test('inferTurnMoves：能从「进来…晃回客厅」识别王建国 客厅→厨房→客厅，并补王秀兰/玩家净移动', () => {
    const st = makeState();
    const pre = clonePre(st);
    const raw = `旁白：厨房里飘着水汽。
王建国: [action] [neutral]: 你爸端着烟进来拎水壶，目光在你们之间转了一圈。
王秀兰: [action] [nervous]: 秀兰立刻扬起嗓门，往厨房门口挡了挡。
王建国: [action] [thinking]: 他盯了秀兰两秒，拎着水壶晃回客厅去了。
王秀兰: [main] [smile]: “没事，我跟他闹着玩呢。”
[time: advance="8" weather="晨雾渐散" location="厨房"]
[char: who="王秀兰" location="厨房"]
[char: who="王建国" location="家中客厅"]`;
    tags.processTurn(st, raw);
    const moves = movement.inferTurnMoves(st, DEFAULT_HUD_HOME_MAP, raw, pre);
    const wjg = moves.filter(m => m.who === '王建国').map(m => `${m.fromRoom}->${m.toRoom}`);
    assert.deepEqual(wjg, ['living->kitchen', 'kitchen->living']);
    assert.ok(moves.some(m => m.who === '王秀兰' && m.fromRoom === 'parents' && m.toRoom === 'kitchen'));
    assert.ok(moves.some(m => m.who === '峰儿' && m.fromRoom === 'parents' && m.toRoom === 'kitchen'));
    assert.equal(movement.formatMoves(moves).includes('王建国 客厅→厨房→客厅'), true);
});

test('台词里的「跟进去 / 去 / 回」不会被误判成角色移动', () => {
    const st = makeState();
    st.active.location = '客厅';
    st.hud.chars = [
        { name: '王秀兰', location: '客厅', present: true },
        { name: '王建国', location: '客厅', present: true },
    ];
    const pre = clonePre(st);
    const raw = `[王秀兰] [main] [angry]: "瞅啥瞅！孩子渴了倒杯水，你眼珠子恨不得跟进去……回头再算账！"
[王建国] [side] [thinking]: "喝水。大清早的，一个俩的往厨房钻，去了就别回来。"
[time: advance="5" location="厨房"]
[char: who="峰儿" location="厨房"]
[char: who="王秀兰" location="客厅"]
[char: who="王建国" location="客厅"]`;
    tags.processTurn(st, raw);
    const moves = movement.inferTurnMoves(st, DEFAULT_HUD_HOME_MAP, raw, pre);
    assert.equal(moves.some(m => m.who === '王秀兰'), false, '王秀兰只在台词里说到进去，不应产生移动');
    assert.equal(moves.some(m => m.who === '王建国'), false, '王建国只在台词里说到去/回，不应产生移动');
    assert.ok(moves.some(m => m.who === '峰儿' && m.fromRoom === 'living' && m.toRoom === 'kitchen'));
});

test('台词行兼容：名字后多一个冒号（王建国: [action] [neutral]: …）也能识别，不再输出双冒号', () => {
    const st = makeState();
    const res = tags.processTurn(st, '王建国: [action] [neutral]: 你爸端着烟进来拎水壶。\n王秀兰: [main] [nervous]: “没事。”');
    assert.ok(!/王建国:\s*[:：]/.test(res.text));
    assert.ok(res.text.includes('王建国（平静）：你爸端着烟进来拎水壶。'));
    assert.ok(String(res.stageText || '').includes('[王建国] [action] [neutral]: 你爸端着烟进来拎水壶。'));
    assert.ok(Array.isArray(res.speakerLines) && res.speakerLines.some(s => s.name === '王建国' && s.type === 'action'));
});

test('感知块包含移动标签提醒与电视声源开关说明（emitter id 来自户型图配置）', () => {
    const st = makeState();
    const block = perception.buildPerceptionBlock(st, DEFAULT_HUD_HOME_MAP, {});
    assert.ok(block.includes('【移动标签】'));
    assert.ok(block.includes('同回合'));
    assert.ok(block.includes('【同房声源】'));
    assert.ok(block.includes('tv_living'));
    assert.ok(block.includes('[ambient: emitter="声源id"'));
});
