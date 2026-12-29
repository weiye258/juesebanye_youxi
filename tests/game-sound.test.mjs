// 主持模式 + 地图声音：按 active.nextSpeaker（本拍接话角色）的听觉裁剪历史，听不清的对话漏字
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { DEFAULT_HUD_HOME_MAP } from '../src/hudmap/config.js';
const require = createRequire(import.meta.url);
const perception = require('../server-plugin/engine/perception.js');
const stateUtil = require('../server-plugin/engine/state.js');

function makeGameState() {
    const st = stateUtil.defaultState('game-sound-test');
    st.mode = 'game';
    st.playerName = '峰儿';
    st.active.location = '厨房';
    st.hud.chars = [
        { name: '王建国', location: '父母卧室', present: true },
        { name: '王秀兰', location: '厨房', present: true },
    ];
    return st;
}

test('filterRoleplayHistory: 主持模式指定在场外的 nextSpeaker 时按该角色听觉漏字', () => {
    const st = makeGameState();
    const history = [
        { role: 'user', content: '[choice: 把西瓜喂到她嘴边]' },
        { role: 'assistant', content: '厨房里，王秀兰靠着峰儿的胳膊小声说：“甜不甜？”王建国在卧室里没有出声。' },
    ];
    const r = perception.filterRoleplayHistory(st, history, DEFAULT_HUD_HOME_MAP, {
        allowGame: true,
        viewer: '王建国',
        narratorMode: true,
        ignoreGroupNudge: true,
    });
    assert.equal(r.viewer, '王建国');
    assert.equal(r.meta.mode, 'character');
    assert.ok(r.meta.changed >= 1);
    const all = r.history.map(m => String(m.content)).join('\n');
    assert.ok(all.includes('□'));
    assert.ok(!all.includes('把西瓜喂到她嘴边'));
    const iso = perception.buildContextIsolationBlock(st, DEFAULT_HUD_HOME_MAP, r.meta);
    assert.ok(iso.includes('当前生成角色：王建国'));
    assert.ok(iso.includes('场景：主卧'));
    assert.ok(!iso.includes('当前生成角色：王建国（场景：厨房）'));
});

test('filterRoleplayHistory: 同房间普通说话听得清；小声说话按轻声清晰度漏字', () => {
    const st = makeGameState();
    const history = [
        { role: 'user', content: '[choice: 把西瓜喂到她嘴边]' },
        { role: 'assistant', content: '厨房里，王秀兰靠着峰儿的胳膊说：“甜不甜？”' },
    ];
    const r = perception.filterRoleplayHistory(st, history, DEFAULT_HUD_HOME_MAP, {
        allowGame: true,
        viewer: '王秀兰',
        narratorMode: true,
        ignoreGroupNudge: true,
    });
    assert.equal(r.viewer, '王秀兰');
    assert.equal(r.meta.changed, 0);
    assert.ok(String(r.history[0].content).includes('把西瓜喂到她嘴边'));

    const soft = perception.filterRoleplayHistory(st, [
        { role: 'user', content: '[choice: 把西瓜喂到她嘴边]' },
        { role: 'assistant', content: '厨房里，王秀兰靠着峰儿的胳膊小声说：“甜不甜？”' },
    ], DEFAULT_HUD_HOME_MAP, {
        allowGame: true,
        viewer: '王秀兰',
        narratorMode: true,
        ignoreGroupNudge: true,
    });
    assert.ok(soft.meta.changed >= 1, '小声说应该被同房轻声清晰度漏字');
    const softAssistant = soft.history.find(m => m && m.role === 'assistant');
    assert.ok(softAssistant && String(softAssistant.content).includes('□'));
});

test('filterRoleplayHistory: 旧账本把远处角色列进参与者，也不能让他直接听清', () => {
    const st = makeGameState();
    st.active.location = '厕所';
    st.hud.chars = [
        { name: '王建国', location: '客厅', present: true },
        { name: '王秀兰', location: '厕所', present: true },
    ];
    const content = '厕所里，王秀兰贴着峰儿耳边说：“千万别让你爸听见。”';
    st.roleplayMemory = {
        turns: [{
            preview: content,
            room: 'toilet',
            charRooms: { 峰儿: 'toilet', 王建国: 'living', 王秀兰: 'toilet' },
            // 旧扮演模式账本会把正文里提到的名字都列成 participants
            participants: ['峰儿', '王秀兰', '王建国'],
        }],
    };
    const history = [
        { role: 'user', content: '[choice: 把西瓜喂到她嘴边]' },
        { role: 'assistant', content },
    ];
    const r = perception.filterRoleplayHistory(st, history, DEFAULT_HUD_HOME_MAP, {
        allowGame: true,
        viewer: '王建国',
        narratorMode: true,
        ignoreGroupNudge: true,
    });
    const all = r.history.map(m => String(m.content)).join('\n');
    assert.ok(all.includes('□'));
    assert.ok(!all.includes('千万别让你爸听见'));
});

test('recordTurn: 主持模式也记账，但在场只按地图位置算，不按长文里出现名字算', () => {
    const st = makeGameState();
    const rec = perception.recordTurn(st, DEFAULT_HUD_HOME_MAP, {
        text: '厨房里王秀兰和峰儿说话，王建国在卧室里翻身。',
        preState: st,
    });
    assert.ok(rec);
    assert.equal(rec.roomName, '厨房');
    assert.ok(rec.participants.includes('王秀兰'));
    assert.ok(!rec.participants.includes('王建国'));
});