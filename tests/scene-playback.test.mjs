// 当前场景播放：本轮回复分镜（移动 / 旁白 / 台词 / 收尾舞台）
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseHudHomeMapConfig, defaultHudHomeMapJson } from '../src/hudmap/config.js';
import { resolveMap3dView } from '../src/hudmap/map3d-data.js';
import { buildScenePlayback, readRoundReplyMessages, readRoundsFromChat } from '../src/hudmap/scene-playback.js';

function makeState(overrides = {}) {
    return {
        chatId: 'scene-playback-test', mode: 'game', playerName: '我',
        active: { location: '客厅', gameTime: { hour: 20, minute: 0 } },
        hud: {
            chars: [
                { name: '王秀兰', location: '客厅', speech: '', action: '' },
                { name: '峰儿', location: '客厅', speech: '', action: '' },
                { name: '王建国', location: '厨房', speech: '', action: '' },
            ],
            widgets: [{ id: 'homemap_1', type: 'homemap' }],
        },
        world: { npcs: [] },
        ...overrides,
    };
}

test('当前场景播放：turnMoves 先把移动者放回起点，再演移动、台词、旁白，最后回到最终舞台', () => {
    const state = makeState({
        turnMoves: [{ who: '王秀兰', fromRoom: 'parents', fromName: '主卧', toRoom: 'living', toName: '客厅', source: 'narration' }],
    });
    const cfg = parseHudHomeMapConfig('');
    const view = resolveMap3dView(state, cfg);
    const baseWxl = view.actors.find(a => a.name === '王秀兰');
    assert.equal(baseWxl.roomId, 'living');

    const script = buildScenePlayback(state, cfg, view, {
        messages: ['[王秀兰] [main] [angry]: 你过来。\n\n客厅的灯晃了一下，王秀兰把门带上。'],
    });
    assert.equal(script.ok, true);
    assert.equal(script.hasMoves, true);
    assert.equal(script.hasReply, true);

    const start = script.steps.find(s => s.kind === 'start');
    assert.ok(start && start.snap === true);
    assert.equal(start.actors.find(a => a.name === '王秀兰').roomId, 'parents', '起点回到移动前的主卧');

    const move = script.steps.find(s => s.kind === 'move');
    assert.ok(move, '应生成移动步骤');
    const mover = move.actors.find(a => a.name === '王秀兰');
    assert.equal(mover.roomId, 'living');
    assert.equal(mover.soloState, 'walk', '移动时切原地走底姿势');

    const dlg = script.steps.find(s => s.kind === 'dialogue');
    assert.ok(dlg);
    assert.equal(dlg.speaker, '王秀兰');
    assert.equal(dlg.speech, '你过来。');
    assert.equal(dlg.actors.find(a => a.name === '王秀兰').soloAction, 'angry', '表情 angry 触发对应单人动作');
    assert.match(dlg.caption, /王秀兰.*你过来/);

    const narr = script.steps.find(s => s.kind === 'narration');
    assert.ok(narr);
    assert.match(narr.caption, /客厅的灯晃了一下/);

    const final = script.steps[script.steps.length - 1];
    assert.equal(final.kind, 'final');
    assert.equal(final.actors.find(a => a.name === '王秀兰').roomId, 'living');
    // 不破坏原始 view 数据
    assert.equal(baseWxl.roomId, 'living');
    assert.equal(baseWxl.soloState, '');
});

test('当前场景播放：旁白里的引号台词会挂到被提到角色头上，动作词也会触发动作', () => {
    const state = makeState();
    const cfg = parseHudHomeMapConfig('');
    const view = resolveMap3dView(state, cfg);
    const script = buildScenePlayback(state, cfg, view, {
        messages: ['王秀兰站在客厅门口，压低声音：“别出声。”她摇了摇头。'],
    });
    const beat = script.steps.find(s => s.kind === 'narration');
    assert.ok(beat);
    const wxl = beat.actors.find(a => a.name === '王秀兰');
    assert.equal(wxl.speech, '别出声。');
    assert.equal(wxl.soloAction, 'shake');
});

test('当前场景播放：读不到聊天文本时回退到地图旁白，按钮仍可播放', () => {
    const state = makeState();
    const cfg = parseHudHomeMapConfig('');
    const view = resolveMap3dView(state, cfg);
    const script = buildScenePlayback(state, cfg, view, { messages: [] });
    assert.equal(script.ok, true);
    assert.ok(script.steps.some(s => s.kind === 'narration'), '回退旁白步骤');
    assert.equal(script.steps[script.steps.length - 1].kind, 'final');
});

test('当前场景播放：readRoundReplyMessages 只收集最后一条用户消息之后的 AI 回复，优先用标准台词源文本', () => {
    const prev = globalThis.window;
    globalThis.window = {
        SillyTavern: {
            getContext: () => ({
                chat: [
                    { is_user: true, mes: '旧问题' },
                    { is_user: false, mes: '旧回复' },
                    { is_user: true, mes: '这轮问题' },
                    { is_user: false, mes: '干净正文', extra: { mariStageText: '[王秀兰] [main] [smug]: 这轮台词' } },
                    { is_user: false, mes: '第二段回复' },
                ],
            }),
        },
    };
    try {
        const msgs = readRoundReplyMessages();
        assert.deepEqual(msgs, ['[王秀兰] [main] [smug]: 这轮台词', '第二段回复']);
    } finally {
        if (prev === undefined) delete globalThis.window;
        else globalThis.window = prev;
    }
});

test('历史轮次：聊天记录按「用户消息 → AI 回复」分组，本轮在前并可回放旧轮次', () => {
    const chat = [
        { is_user: true, mes: '第一轮问题' },
        { is_user: false, mes: '干净第一轮', extra: { mariStageText: '[王秀兰] [main]: 第一轮台词' } },
        { is_user: true, mes: '第二轮问题' },
        { is_user: false, mes: '第二轮回复' },
        { is_user: true, mes: '第三轮问题' },
        { is_user: false, mes: '第三轮回复A' },
        { is_user: false, mes: '第三轮回复B' },
    ];
    const rounds = readRoundsFromChat(chat);
    assert.equal(rounds.length, 3);
    assert.deepEqual(rounds.map(r => r.label), ['本轮', '上一轮', '上上轮']);
    assert.deepEqual(rounds[0].messages, ['第三轮回复A', '第三轮回复B']);
    assert.deepEqual(rounds[1].messages, ['第二轮回复']);
    assert.deepEqual(rounds[2].messages, ['[王秀兰] [main]: 第一轮台词']);
    assert.equal(rounds[2].preview, '第一轮问题');
});

test('历史轮次播放：不套用当前回合的 turnMoves，旁白和台词仍逐个演，结束提示为历史回放', () => {
    const state = makeState({
        turnMoves: [{ who: '王秀兰', fromRoom: 'parents', fromName: '主卧', toRoom: 'living', toName: '客厅' }],
    });
    const cfg = parseHudHomeMapConfig('');
    const view = resolveMap3dView(state, cfg);
    const oldMessages = ['[王秀兰] [main] [happy]: 旧轮次的台词。\n\n旧轮次的旁白。'];
    const script = buildScenePlayback(state, cfg, view, {
        messages: oldMessages,
        turnMoves: [],
        historical: true,
    });
    assert.equal(script.ok, true);
    assert.equal(script.hasMoves, false, '历史轮次不套用当前 turnMoves');
    assert.equal(script.steps[0].label, '历史回放');
    const dlg = script.steps.find(s => s.kind === 'dialogue');
    assert.ok(dlg);
    assert.equal(dlg.speech, '旧轮次的台词。');
    assert.ok(script.steps.some(s => s.kind === 'narration' && s.caption.includes('旧轮次的旁白')));
    assert.equal(script.steps[script.steps.length - 1].caption, '历史轮次回放结束');
});

test('3D 地图样式包含播放按钮高亮态与轮次选择框', () => {
    const css = fs.readFileSync(fileURLToPath(new URL('../style.css', import.meta.url)), 'utf8');
    assert.ok(css.includes('.mari-hm3d-bar button.is-on'), '缺少播放按钮高亮样式');
    assert.ok(css.includes('.mari-hm3d-bar select'), '缺少轮次选择框样式');
});

test('播放链 v2：旁白拆句、代词走位、多动作拍、同动作重播令牌', () => {
    const state = makeState({
        hud: {
            chars: [
                { name: '王秀兰', location: '主卧', speech: '', action: '' },
                { name: '峰儿', location: '主卧', speech: '', action: '' },
                { name: '王建国', location: '厨房', speech: '', action: '' },
            ],
            widgets: [{ id: 'homemap_1', type: 'homemap' }],
        },
    });
    const cfg = parseHudHomeMapConfig('');
    cfg.map3d.playback = {
        ...cfg.map3d.playback,
        pronouns: { '她': '王秀兰', '你': '峰儿' },
    };
    const view = resolveMap3dView(state, cfg);
    const script = buildScenePlayback(state, cfg, view, {
        messages: ['王秀兰往床上一坐，低下头：“别出声。”\n\n你走到客厅门口。她摇了摇头。'],
        turnMoves: [],
    });
    // ① 多动作：sitDown 单独成拍，bashful 与台词同拍，气泡挂在王秀兰头上
    const gesture = script.steps.find(s => s.kind === 'gesture' && s.action === 'sitDown');
    assert.ok(gesture, '坐下应先单独成一拍');
    assert.equal(gesture.actors.find(a => a.name === '王秀兰').soloActionToken.length > 0, true);
    const dlgNarr = script.steps.find(s => s.kind === 'narration' && s.speaker === '王秀兰');
    assert.ok(dlgNarr);
    assert.equal(dlgNarr.actors.find(a => a.name === '王秀兰').speech, '别出声。');
    assert.equal(dlgNarr.actors.find(a => a.name === '王秀兰').soloAction, 'bashful');
    assert.equal(dlgNarr.actors.find(a => a.name === '王秀兰').soloState, 'sit', '坐下的后续底姿势保留到下一拍');
    // ② 代词走位：你=峰儿，从主卧走到客厅
    const move = script.steps.find(s => s.kind === 'move' && s.who === '峰儿');
    assert.ok(move, '应把「你走到客厅」推断成峰儿移动');
    assert.equal(move.roomId, 'living');
    assert.equal(move.actors.find(a => a.name === '峰儿').soloState, 'walk');
    // ③ 代词动作：她摇了摇头 → 王秀兰 shake
    const shakeStep = script.steps.find(s => s.kind === 'narration' && s.actors.some(a => a.name === '王秀兰' && a.soloAction === 'shake'));
    assert.ok(shakeStep, '代词「她」应映射到王秀兰并触发摇头');
    // ④ 连续两次点头：动作令牌不同，运行时才会强制重播
    const twice = buildScenePlayback(state, cfg, view, { messages: ['王秀兰点了点头。王秀兰点了点头。'], turnMoves: [] });
    const nods = twice.steps.filter(s => s.kind === 'narration' && s.actors.some(a => a.name === '王秀兰' && a.soloAction === 'nod'));
    assert.equal(nods.length, 2);
    const tok1 = nods[0].actors.find(a => a.name === '王秀兰').soloActionToken;
    const tok2 = nods[1].actors.find(a => a.name === '王秀兰').soloActionToken;
    assert.ok(tok1 && tok2 && tok1 !== tok2, '同一动作连续出现也必须给不同重播令牌');
});

test('播放链配置：自定义关键词规则与设置页 playback 编辑入口都生效', () => {
    const raw = JSON.parse(defaultHudHomeMapJson());
    raw.map3d = raw.map3d || {};
    raw.map3d.playback = {
        pronouns: { '秀兰': '王秀兰' },
        actionRules: [{ action: 'wave', keywords: ['抬了抬手'] }],
        moveRules: [{ who: '王秀兰', keywords: ['挪去门口'], room: '客厅' }],
        timing: { moveMs: 1400, actionMs: 900 },
    };
    const cfg = parseHudHomeMapConfig(JSON.stringify(raw));
    assert.deepEqual(cfg.map3d.playback.actionRules, [{ action: 'wave', keywords: ['抬了抬手'] }]);
    assert.equal(cfg.map3d.playback.pronouns['秀兰'], '王秀兰');
    assert.equal(cfg.map3d.playback.timing.moveMs, 1400);
    const state = makeState({
        hud: {
            chars: [
                { name: '王秀兰', location: '主卧', speech: '', action: '' },
                { name: '峰儿', location: '客厅', speech: '', action: '' },
                { name: '王建国', location: '厨房', speech: '', action: '' },
            ],
            widgets: [{ id: 'homemap_1', type: 'homemap' }],
        },
    });
    const view = resolveMap3dView(state, cfg);
    const script = buildScenePlayback(state, cfg, view, { messages: ['秀兰挪去门口，抬了抬手。'], turnMoves: [] });
    assert.ok(script.steps.some(s => s.kind === 'move' && s.roomId === 'living'), 'moveRules 应驱动走位');
    assert.ok(script.steps.some(s => s.kind === 'narration' && s.actors.some(a => a.soloAction === 'wave')), '自定义 actionRules 应触发动作');
    const src = fs.readFileSync(fileURLToPath(new URL('../src/widgets/editor-fields.js', import.meta.url)), 'utf8');
    assert.ok(src.includes('data-hm3d="playback"'), '控件编辑里应有 playback JSON 编辑框');
});
test('播放链 v2：动作按分句主语归属、开场保留底姿势站位，无关键词旁白补待机动作', () => {
    const raw = JSON.parse(defaultHudHomeMapJson());
    raw.map3d.playback = {
        ...(raw.map3d.playback || {}),
        pronouns: { '她': '王秀兰', '你': '峰儿' },
        ambientActions: ['lookAround'],
    };
    const cfg = parseHudHomeMapConfig(JSON.stringify(raw));
    const state = makeState({
        hud: {
            chars: [
                { name: '王秀兰', location: '主卧', speech: '', action: '坐在床边' },
                { name: '峰儿', location: '客厅', speech: '', action: '站在茶几旁' },
            ],
            widgets: [{ id: 'homemap_1', type: 'homemap' }],
        },
    });
    const view = resolveMap3dView(state, cfg);
    const base = view.actors.find(a => a.name === '王秀兰');
    assert.equal(base.soloState, 'sit');
    const script = buildScenePlayback(state, cfg, view, {
        messages: ['她顺着你的手躺进被窝，手指头挠了一下，又缩了回去。\n\n她靠在门边，屋里静得很。'],
        turnMoves: [],
    });
    // ① 开场继承本回合原有站位和坐姿，不把所有人清回房间中央站直
    const start = script.steps[0].actors.find(a => a.name === '王秀兰');
    assert.equal(start.soloState, 'sit');
    assert.ok(Math.abs(start.rx - base.rx) < 0.001 && Math.abs(start.ry - base.ry) < 0.001, '开场应保留原站位锚点');
    // ② 主语是「她」：躺下/害羞算王秀兰，不应因为「你的手」更靠近动词就算到峰儿头上
    const gesture = script.steps.find(s => s.kind === 'gesture');
    assert.equal(gesture.actors.find(a => a.name === '王秀兰').soloAction, 'sitDown');
    assert.notEqual(gesture.actors.find(a => a.name === '峰儿').soloAction, 'sitDown');
    assert.ok(script.steps.some(s => s.kind === 'narration' && s.actors.some(a => a.name === '王秀兰' && a.soloAction === 'bashful')));
    // ③ 没有命中关键词但句中出现角色的旁白，补一个可配置的待机动作
    const ambient = script.steps.filter(s => s.kind === 'narration' && s.actors.some(a => a.name === '王秀兰' && a.soloAction === 'lookAround'));
    assert.equal(ambient.length, 1);
    // ④ 把待机动作关掉后不再补
    cfg.map3d.playback.ambientActions = [];
    const quiet = buildScenePlayback(state, cfg, view, { messages: ['她靠在门边，屋里静得很。'], turnMoves: [] });
    assert.equal(quiet.steps.some(s => s.actors.some(a => a.soloAction === 'lookAround')), false);
});
