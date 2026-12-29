// 下一拍调度 / 多主持人：控件配置注入、[next:] 标签解析与临时主持资格
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const prompts = require('../server-plugin/engine/prompts.js');
const tags = require('../server-plugin/engine/tags.js');
const stateUtil = require('../server-plugin/engine/state.js');

function makeState() {
    const st = stateUtil.defaultState('host-director-test');
    st.mode = 'game';
    st.hud.widgets.push({
        id: 'host1', type: 'host_director', enabled: true, label: '下一拍调度',
        config: {
            hostControl: true,
            mainHostName: '主主持',
            mainHostPrompt: '主线由你把握。',
            supportHostName: '配角主持',
            supportHostPrompt: '你只负责配角。',
            supportScope: '苏晴、王秀兰',
            nextPrompt: '结合剧情选下一拍，结尾写 [next: 角色名]。',
        },
    });
    return st;
}

test('hostDirectorBlock: 默认主主持，指定配角范围内角色时切配角主持且仅本拍', () => {
    const st = makeState();
    let block = prompts.hostDirectorBlock(st);
    assert.ok(block.includes('本拍主持人：主主持'));
    assert.ok(block.includes('主线由你把握'));
    st.active.nextSpeaker = '王秀兰';
    block = prompts.hostDirectorBlock(st);
    assert.ok(block.includes('本拍主持人：配角主持'));
    assert.ok(block.includes('仅本次有发言资格'));
    assert.ok(block.includes('王秀兰'));
    assert.ok(!block.includes('本拍主持人：主主持'));
});

test('hostDirectorBlock: 只有阵营分配也能切配角主持，并分开列出两边阵营', () => {
    const st = makeState();
    st.hud.widgets[0].config.supportScope = '';
    st.hud.widgets[0].config.charCamps = { 王建国: 'main', 王秀兰: 'support' };
    st.active.nextSpeaker = '王秀兰';
    const block = prompts.hostDirectorBlock(st);
    assert.ok(block.includes('本拍主持人：配角主持'));
    assert.ok(block.includes('阵营分开'));
    assert.ok(block.includes('主阵营「主主持」：王建国'));
    assert.ok(block.includes('配角阵营「配角主持」：王秀兰'));
});

test('hud.normalizeWidget: 保存时保留 owner 与 host_director 配置', () => {
    const hud = require('../server-plugin/engine/hud.js');
    const gauge = hud.normalizeWidget({ id: 'g1', type: 'gauge', label: '心跳', value: 10, max: 100, owner: '配角主持' }, 0);
    assert.equal(gauge.owner, '配角主持');
    const hw = hud.normalizeWidget({
        id: 'host1', type: 'host_director', label: '下一拍调度', custom: true, kind: 'custom',
        config: { hostControl: true, mainHostName: '甲', supportHostName: '乙', supportScope: '王秀兰', nextPrompt: '选人' },
    }, 1);
    assert.equal(hw.type, 'host_director');
    assert.equal(hw.config.mainHostName, '甲');
    assert.equal(hw.config.supportHostName, '乙');
    assert.equal(hw.config.supportScope, '王秀兰');
});

test('buildTurnPrompt: 按控件归属过滤——主主持只带 main 控件，配角主持只带 support 控件', () => {
    const st = makeState();
    st.hud.widgets.push(
        { id: 'w_main', type: 'gauge', label: '主线危机', owner: '', prompt: '主线控件说明', value: 10, max: 100 },
        { id: 'w_sup', type: 'gauge', label: '配角心跳', owner: '配角主持', prompt: '配角控件说明', value: 20, max: 100 },
    );
    st.active.nextSpeaker = '';
    const mainOut = prompts.buildTurnPrompt(st, 'game');
    assert.ok(mainOut.includes('主线危机'));
    assert.ok(mainOut.includes('主线控件说明'));
    assert.ok(!mainOut.includes('配角心跳'));
    assert.ok(!mainOut.includes('配角控件说明'));

    st.active.nextSpeaker = '王秀兰';
    const supOut = prompts.buildTurnPrompt(st, 'game');
    assert.ok(supOut.includes('配角心跳'));
    assert.ok(supOut.includes('配角控件说明'));
    assert.ok(!supOut.includes('主线危机'));
    assert.ok(!supOut.includes('主线控件说明'));
});

test('hostDirectorBlock: 关掉主持控制或没有控件时不再注入主持块', () => {
    const st = makeState();
    st.hud.widgets[0].config.hostControl = false;
    assert.equal(prompts.hostDirectorBlock(st), '');
    st.hud.widgets = [];
    assert.equal(prompts.hostDirectorBlock(st), '');
});

test('buildTurnPrompt: 主持模式包含下一拍调度与主持分工', () => {
    const st = makeState();
    st.active.nextSpeaker = '王秀兰';
    const out = prompts.buildTurnPrompt(st, 'game');
    assert.ok(out.includes('<host_director>'));
    assert.ok(out.includes('本拍主持人：配角主持'));
    assert.ok(out.includes('结合剧情选下一拍'));
    assert.ok(out.includes('[next: 角色名]'));
});

test('processTurn: [next:] 不落进正文，写入下一拍并在未再指定时清空', () => {
    const st = makeState();
    const r1 = tags.processTurn(st, '她看了一眼窗外。[next: 王秀兰]');
    assert.equal(r1.text, '她看了一眼窗外。');
    assert.equal(r1.nextSpeaker, '王秀兰');
    assert.equal(st.active.nextSpeaker, '王秀兰');
    assert.equal(st.hud.widgets[0].config.lastNext, '王秀兰');

    const r2 = tags.processTurn(st, '只是安静地倒了杯水。');
    assert.equal(r2.nextSpeaker, undefined);
    assert.equal(st.active.nextSpeaker, '');
    assert.equal(st.hud.widgets[0].config.lastNext, '王秀兰');
});

test('hostDirectorBlock: 配角主持只写负责范围角色，不能代写主阵营，并锁定本拍接话对象', () => {
    const st = makeState();
    st.hud.widgets[0].config.supportScope = '王建国';
    st.hud.widgets[0].config.charCamps = { 王建国: '配角阵营', 王秀兰: '主阵营' };
    st.active.nextSpeaker = '王建国';
    const block = prompts.hostDirectorBlock(st);
    assert.ok(block.includes('只允许写负责范围内的角色：王建国'));
    assert.ok(block.includes('严禁代写范围外角色'));
    assert.ok(block.includes('本拍锁定') && block.includes('王建国'));
});

test('buildTurnPrompt: 单角色视角只下发该角色知道的信息，隐藏主线/任务/其他角色私密数据不进提示词', () => {
    const st = makeState();
    st.playerName = '峰儿';
    st.active.location = '母亲卧室';
    st.active.map = {
        current: '母亲卧室',
        nodes: [
            { name: '母亲卧室', type: 'building', connections: ['家中客厅'] },
            { name: '家中客厅', type: 'building', connections: ['母亲卧室'] },
        ],
    };
    st.world.overview = '世界观秘密概述';
    st.world.storyArc = '隐藏主线秘密';
    st.world.plotTwists = ['隐藏转折秘密'];
    st.world.partyArcs = [{ name: '王秀兰', arc: '秀兰隐藏线', goal: '秀兰秘密目标' }];
    st.world.characterCards = [
        { name: '王建国', shortDescription: '建国卡面', extra: { voice: '粗嗓', personalStake: '建国牵挂' } },
        { name: '王秀兰', shortDescription: '秀兰私密卡', extra: { voice: '东北口音', personalStake: '秀兰牵挂' } },
    ];
    st.journal.quests = [{ title: '铁盒的秘密', text: '秀兰私密任务', done: false }];
    st.journal.whispers = [
        { from: '王秀兰', target: '峰儿', text: '秀兰对峰儿私语' },
        { from: '峰儿', target: '王建国', text: '给建国的话' },
    ];
    st.hud.chars = [
        { name: '王建国', present: true, look: '歪在客厅沙发上', mood: '醉' },
        { name: '王秀兰', present: true, look: '在卧室里', mood: '紧张', thinks: '秀兰隐秘内心' },
    ];
    st.world.npcs = [{ name: '刘婶', reputation: 10, notes: '刘婶秘密备注' }];

    const out = prompts.buildTurnPrompt(st, 'game', { viewer: '王建国', viewerRoom: '客厅' });
    assert.ok(out.includes('视角：王建国（所在：客厅）'));
    assert.ok(out.includes('建国牵挂') && out.includes('歪在客厅沙发上'));
    assert.ok(out.includes('给建国的话'));
    assert.ok(!out.includes('母亲卧室 —— 家中客厅'));
    assert.ok(!out.includes('[当前]'));
    assert.ok(!out.includes('世界观秘密概述'));
    assert.ok(!out.includes('隐藏主线秘密'));
    assert.ok(!out.includes('隐藏转折秘密'));
    assert.ok(!out.includes('秀兰隐藏线'));
    assert.ok(!out.includes('铁盒的秘密'));
    assert.ok(!out.includes('秀兰私密卡'));
    assert.ok(!out.includes('秀兰隐秘内心'));
    assert.ok(!out.includes('秀兰对峰儿私语'));
    assert.ok(!out.includes('刘婶秘密备注'));

    const full = prompts.buildTurnPrompt(st, 'game');
    assert.ok(full.includes('隐藏主线秘密'));
    assert.ok(full.includes('铁盒的秘密'));
    assert.ok(full.includes('[当前]'));
    assert.ok(full.includes('秀兰隐秘内心'));
});