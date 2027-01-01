// 3D 地图台：配置解析 / 只给主主持角色配小人 / 模型映射 / 房间布局与站位
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseHudHomeMapConfig, resolveHudHomeMapConfig, defaultHudHomeMapJson } from '../src/hudmap/config.js';
import { resolveMap3dView, layoutDisplayRooms, pickActorModel, resolvePairAction, collectStageCues, findStageAnchor, roomStageAnchors, VRM_MODEL_OPTIONS } from '../src/hudmap/map3d-data.js';
import { SOLO_STATE_CATALOG, SOLO_ACTION_CATALOG, findSoloState, findSoloAction, resolveSoloActionText, resolveSoloStateText } from '../src/hudmap/solo-actions-catalog.js';

function makeState(overrides = {}) {
    return {
        chatId: 'map3d-test', mode: 'game', playerName: '我',
        active: { location: '客厅', gameTime: { hour: 18, minute: 20 } },
        hud: {
            chars: [
                { name: '王秀兰', location: '客厅', speech: '今天回来得早呀。' },
                { name: '峰儿', location: '客厅' },
                { name: '王建国', location: '客厅' },
                { name: '陈婶', location: '厨房' },
                { name: '配角甲', location: '客厅', speech: '不该出现' },
            ],
            widgets: [
                { id: 'homemap_1', type: 'homemap' },
                { id: 'host_1', type: 'host_director', enabled: true, config: { mainHostName: '主主持', charCamps: { '配角甲': 'support' }, supportScope: '配角乙' } },
                { id: 'pairstage_1', type: 'pairstage', pairA: '王秀兰', pairB: '我' },
            ],
        },
        world: { npcs: [] },
        ...overrides,
    };
}

test('构建产物 style.css 已包含 3D 地图台样式（酒馆只加载根目录 style.css）', () => {
    const cssPath = fileURLToPath(new URL('../style.css', import.meta.url));
    const css = fs.readFileSync(cssPath, 'utf8');
    assert.ok(css.includes('.mari-hm3d-wrap'), '缺少 3D 外壳样式');
    assert.ok(css.includes('.mari-hm3d-view canvas.mari-hm3d-canvas'), '缺少 3D 画布尺寸约束样式');
    assert.ok(css.includes('height: 100% !important'), '缺少画布强制尺寸约束');
});

test('map3d 配置：默认开启 3D + VRM，旧配置缺省也补齐；自定义字段可落盘', () => {
    const def = parseHudHomeMapConfig('');
    assert.equal(def.map3d.enabled, true);
    assert.equal(def.map3d.avatarMode, 'vrm');
    assert.equal(def.map3d.mainAvatars, true);
    assert.equal(def.map3d.supportAvatars, false);
    assert.equal(def.map3d.wallHeight, 1.42);
    const raw = JSON.parse(defaultHudHomeMapJson());
    raw.map3d = {
        enabled: true, avatarMode: 'simple', resourceBase: 'http://127.0.0.1:9999/',
        models: { '王秀兰': 'yinyuan_full.vrm', '空': '' }, defaultModel: 'flower_full.vrm',
        mainAvatars: false, supportAvatars: true, wallHeight: 9,
    };
    const cfg = parseHudHomeMapConfig(JSON.stringify(raw));
    assert.equal(cfg.map3d.avatarMode, 'simple');
    assert.equal(cfg.map3d.resourceBase, 'http://127.0.0.1:9999');
    assert.deepEqual(cfg.map3d.models, { '王秀兰': 'yinyuan_full.vrm' });
    assert.equal(cfg.map3d.defaultModel, 'flower_full.vrm');
    assert.equal(cfg.map3d.mainAvatars, false);
    assert.equal(cfg.map3d.supportAvatars, true);
    assert.equal(cfg.map3d.wallHeight, 2.6, '墙高被夹在 0.8~2.6');
    // 兼容旧配置 mainHostOnly:false
    const legacy = JSON.parse(defaultHudHomeMapJson());
    legacy.map3d = { mainHostOnly: false };
    const lc = parseHudHomeMapConfig(JSON.stringify(legacy));
    assert.equal(lc.map3d.mainAvatars, true);
    assert.equal(lc.map3d.supportAvatars, true);
});

test('只给主主持人名下角色配小人：配角阵营与偷看中的旁观者不进 3D 角色表', () => {
    const state = makeState();
    state.ruleEffects = { peeks: [{ who: '王建国', peepId: 'p1' }] };
    const cfg = resolveHudHomeMapConfig(state, {}, state.hud.widgets[0]);
    const view = resolveMap3dView(state, cfg);
    const names = view.actors.map(a => a.name);
    assert.ok(names.includes('我'));
    assert.ok(names.includes('王秀兰'));
    assert.ok(names.includes('峰儿'));
    assert.ok(names.includes('陈婶'));
    assert.ok(!names.includes('配角甲'), '配角阵营不应进 3D 地图');
    assert.ok(!names.includes('王建国'), '正在偷看的旁观者不应站在房间里');
    assert.deepEqual(view.skippedSupport.sort(), ['配角甲']);
    // 开启「副主持人也配小人」后配角阵营进地图，但偷看中的旁观者仍不上台
    cfg.map3d.supportAvatars = true;
    const withSupport = resolveMap3dView(state, cfg);
    assert.ok(withSupport.actors.some(a => a.name === '配角甲'));
    assert.ok(!withSupport.actors.some(a => a.name === '王建国'));
    assert.deepEqual(withSupport.skippedSupport, []);
    // 关掉主主持人小人不影响玩家自己
    cfg.map3d.mainAvatars = false;
    const noMain = resolveMap3dView(state, cfg);
    assert.ok(noMain.actors.some(a => a.name === '我'));
    assert.ok(!noMain.actors.some(a => a.name === '王秀兰'));
});

test('角色模型：手动映射优先，其次统一默认，最后按顺序自动分配不同模型', () => {
    const models = { '王秀兰': 'yinyuan_full.vrm' };
    assert.equal(pickActorModel('王秀兰', 2, { models }), 'yinyuan_full.vrm');
    assert.equal(pickActorModel('峰儿', 2, { models, defaultModel: 'flower_full.vrm' }), 'flower_full.vrm');
    const a = pickActorModel('峰儿', 0, { models: {} });
    const b = pickActorModel('王建国', 1, { models: {} });
    assert.notEqual(a, b, '自动分配尽量各不相同');
    assert.ok(VRM_MODEL_OPTIONS.some(o => o.file === a));
    assert.ok(VRM_MODEL_OPTIONS.some(o => o.file === b));
});

test('3D 房间布局：相邻两间保留原有相对位置（门墙能接上），远离两间横向紧凑', () => {
    const a = { id: 'living', x: 100, y: 100, w: 198, h: 135 };
    const b = { id: 'kitchen', x: 298, y: 100, w: 198, h: 135 };
    const near = layoutDisplayRooms([b, a]);
    assert.equal(near.find(r => r.id === 'living').x, 0);
    assert.equal(near.find(r => r.id === 'kitchen').x, 198);
    const far = { id: 'garage', x: 900, y: 400, w: 198, h: 135 };
    const compacted = layoutDisplayRooms([a, far]);
    const la = compacted.find(r => r.id === 'living');
    const lg = compacted.find(r => r.id === 'garage');
    assert.equal(la.x, 0);
    assert.equal(lg.x, la.w + 10, '远离房间横向紧凑贴合');
    assert.equal(la.y, lg.y, '两间房垂直居中对齐');
    // 紧凑后不再共享墙面，两房之间的门不再绘制
    const state = makeState();
    const cfg = resolveHudHomeMapConfig(state, {}, state.hud.widgets[0]);
    cfg.rooms = cfg.rooms.map(r => r.id === 'living' ? { ...r, x: 0, y: 0 } : r.id === 'kitchen' ? { ...r, x: 900, y: 500 } : r);
    const view = resolveMap3dView(state, cfg);
    assert.equal(view.doors.some(d => [d.a, d.b].includes('living') && [d.a, d.b].includes('kitchen')), false);
});

test('3D 视角：跟随上下文只展示当前房/主要角色所在房（默认最多 2 间）、同房双人位前后错开、有台词的角色带气泡文本', () => {
    const state = makeState();
    const cfg = resolveHudHomeMapConfig(state, {}, state.hud.widgets[0]);
    const view = resolveMap3dView(state, cfg);
    assert.equal(view.displayRooms.length, 2, '3D 地图默认最多展示 2 间相关房间');
    assert.equal(view.visibleIds.size, 2);
    assert.ok(view.visibleIds.has('living') && view.visibleIds.has('kitchen'), '当前客厅 + 主要角色陈婶所在厨房');
    assert.equal(view.scopeNote, `上下文 2/${cfg.rooms.length} 间`);
    // 切换成「全部房间」模式才整套展开
    cfg.visibility = { ...(cfg.visibility || {}), mode: 'all' };
    const allView = resolveMap3dView(state, cfg);
    assert.equal(allView.displayRooms.length, cfg.rooms.length, 'visibility=all 时展开整套户型');
    assert.equal(allView.scopeNote, `全部 ${cfg.rooms.length} 间`);
    const front = view.actors.find(a => a.name === '王秀兰');
    const back = view.actors.find(a => a.name === '我');
    assert.equal(front.pairRole, 'front');
    assert.equal(back.pairRole, 'back');
    assert.ok(front.rx > back.rx, '前后位在 3D 里错开一点避免穿模');
    assert.ok(front.speech.includes('今天回来得早'));
    assert.ok(view.narration.length > 0);
});

test('3D 视角：未知地点且暂无登场角色时也只显示一间默认房，不摊开整套户型', () => {
    const state = makeState();
    state.active = { location: '未知地点', gameTime: { hour: 8, minute: 0 } };
    state.hud = { chars: [], widgets: state.hud.widgets };
    state.turnMoves = [];
    const cfg = resolveHudHomeMapConfig(state, {}, state.hud.widgets[0]);
    const view = resolveMap3dView(state, cfg);
    assert.equal(view.displayRooms.length, 1, '空上下文只留一间房预览');
    assert.equal(view.visibleIds.size, 1);
    assert.ok(view.visibleIds.has('entry'), '默认取玄关作预览');
    assert.equal(view.scopeNote, `上下文 1/${cfg.rooms.length} 间`);
});

test('3D 视角：玩家位置以角色档案为准，不因 active.location 陈旧被钉在旧房间', () => {
    const state = makeState();
    state.active.location = '客厅';
    state.hud.chars.push({ name: '我', location: '主卧' });
    state.hud.chars.find(c => c.name === '王秀兰').location = '主卧';
    const cfg = resolveHudHomeMapConfig(state, {}, state.hud.widgets[0]);
    const view = resolveMap3dView(state, cfg);
    assert.equal(view.currentRoomId, 'parents');
    assert.equal(view.curText, '主卧');
    assert.ok(view.actors.some(a => a.name === '我' && a.roomId === 'parents'));
    assert.ok(view.actors.some(a => a.name === '王秀兰' && a.roomId === 'parents'));
});

test('VRM 双人动作自动触发：场景姿势→成对动作、关键词规则覆盖、显式 key、f/m 身份', () => {
    const state = makeState();
    state.pairPose = 'sit_close';
    state.hud.chars[0].speech = '我们在沙发上坐一会儿。';
    const cfg = resolveHudHomeMapConfig(state, {}, state.hud.widgets[0]);
    const view = resolveMap3dView(state, cfg);
    const wxl = view.actors.find(a => a.name === '王秀兰');
    const me = view.actors.find(a => a.name === '我');
    assert.equal(wxl.pairPose, 'sit_close');
    assert.equal(wxl.pairAction, 'pair_ostim_sitting');
    assert.equal(me.pairAction, 'pair_ostim_sitting');
    assert.deepEqual([wxl.pairFm, me.pairFm].sort(), ['f', 'm']);
    assert.equal(wxl.pairFm, 'f', 'front 默认 f');
    assert.equal(me.pairFm, 'm', 'back 默认 m');
    // 关键词规则优先于 poseActions，并支持限定房间
    cfg.map3d.pairAuto.poseActions.sit_close = '';
    cfg.map3d.pairAuto.rules = [{ action: 'pair_khs_f_n27', keywords: ['沙发'], room: 'living' }];
    assert.equal(resolveMap3dView(state, cfg).actors.find(a => a.name === '王秀兰').pairAction, 'pair_khs_f_n27');
    cfg.map3d.pairAuto.rules = [{ action: 'pair_khs_f_n27', keywords: ['沙发'], room: 'kitchen' }];
    assert.equal(resolveMap3dView(state, cfg).actors.find(a => a.name === '王秀兰').pairAction, '', '房间不匹配不触发');
    // 场景文字里直接写动作 key 也能触发
    cfg.map3d.pairAuto.rules = [];
    state.hud.chars[0].speech = '开始 pair_ostim_standing_hug';
    assert.equal(resolveMap3dView(state, cfg).actors.find(a => a.name === '王秀兰').pairAction, 'pair_ostim_standing_hug');
    // 关闭自动触发后不再返回 pairAction
    cfg.map3d.pairAuto.enabled = false;
    assert.equal(resolveMap3dView(state, cfg).actors.find(a => a.name === '王秀兰').pairAction, '');
    // 自定义规则配置可解析落盘
    const raw = JSON.parse(defaultHudHomeMapJson());
    raw.map3d.pairAuto = { enabled: true, poseActions: { sit_close: '' }, rules: [{ action: 'pair_khs_f_00', keywords: ['床边'], room: 'parents' }], roles: { '王秀兰': 'm' }, maleModels: ['custom_m.vrm'], allowExplicitKey: false };
    const parsed = parseHudHomeMapConfig(JSON.stringify(raw));
    assert.equal(parsed.map3d.pairAuto.poseActions.sit_close, '');
    assert.equal(parsed.map3d.pairAuto.rules[0].action, 'pair_khs_f_00');
    assert.equal(parsed.map3d.pairAuto.roles['王秀兰'], 'm');
    assert.deepEqual(parsed.map3d.pairAuto.maleModels, ['custom_m.vrm']);
    assert.equal(parsed.map3d.pairAuto.allowExplicitKey, false);
    assert.ok(resolvePairAction({ id: 'living', scene: 'living', name: '客厅' }, [], 'sit_close', '沙发', parsed.map3d.pairAuto) === '');
});

test('舞台调度：房间交互锚点、[stage] 意图落到站位/双人动作、无效锚点与姿势回退有日志', () => {
    const def = parseHudHomeMapConfig('');
    assert.ok(def.map3d.stage.enabled);
    assert.ok(Array.isArray(def.map3d.stage.anchors.living));
    assert.ok(findStageAnchor({ id: 'living', scene: 'living', name: '客厅' }, def.map3d.stage, '沙发').id === 'sofa');
    assert.ok(roomStageAnchors({ id: 'living', scene: 'living' }, def.map3d.stage).some(a => a.type === 'floor'));

    const state = makeState();
    state.active.stageCues = [
        { who: '王秀兰', room: '客厅', at: '沙发', pose: 'sit_close', with: '我', act: '并排坐着' },
    ];
    const cfg = resolveHudHomeMapConfig(state, {}, state.hud.widgets[0]);
    const view = resolveMap3dView(state, cfg);
    const wxl = view.actors.find(a => a.name === '王秀兰');
    const me = view.actors.find(a => a.name === '我');
    const sofa = def.map3d.stage.anchors.living.find(a => a.id === 'sofa');
    assert.ok(Math.abs(wxl.ry - sofa.ry) < 0.001 && Math.abs(me.ry - sofa.ry) < 0.001, '两人都落到沙发锚点');
    assert.equal(wxl.pairRole, 'front');
    assert.equal(me.pairRole, 'back');
    assert.ok(/^pair_/.test(wxl.pairAction), '场景合适时应随机抽到一个双人位动作');
    assert.equal(wxl.pairAction, me.pairAction);
    assert.ok(view.stageLog.some(l => l.who === '王秀兰' && l.at === 'sofa' && l.label === '沙发' && l.pose === 'sit_close' && l.with === '我'));

    // 当前动作只是聊天：不随机抽双人位，保持面对面坐聊（pairAction 为空，但两人仍配对坐同一锚点）
    state.active.stageCues = [{ who: '王秀兰', room: '客厅', at: '沙发', pose: 'sit_close', with: '我', act: '并排坐在沙发上聊天' }];
    const vChat = resolveMap3dView(state, resolveHudHomeMapConfig(state, {}, state.hud.widgets[0]));
    const chatA = vChat.actors.find(a => a.name === '王秀兰');
    const chatB = vChat.actors.find(a => a.name === '我');
    assert.equal(chatA.pairPose, 'sit_close');
    assert.equal(chatA.pairRole, 'front');
    assert.equal(chatB.pairRole, 'back');
    assert.equal(chatA.pairAction, '');
    assert.equal(chatB.pairAction, '');

    // 姿势不被锚点支持时回退到该锚点允许的姿势并写日志
    state.active.stageCues = [{ who: '王秀兰', at: '扶手椅', pose: 'lie_close', act: '侧躺' }];
    const v2 = resolveMap3dView(state, resolveHudHomeMapConfig(state, {}, state.hud.widgets[0]));
    const log2 = v2.stageLog.find(l => l.who === '王秀兰');
    assert.equal(log2.pose, 'sit_close');
    assert.ok(log2.note.includes('不支持'));
    // 无效锚点自动兜底并记日志
    state.active.stageCues = [{ who: '王秀兰', at: '不存在的锚点', pose: 'stand_close' }];
    const v3 = resolveMap3dView(state, resolveHudHomeMapConfig(state, {}, state.hud.widgets[0]));
    const log3 = v3.stageLog.find(l => l.who === '王秀兰');
    assert.ok(log3.note.includes('未找到锚点'));
    // collectStageCues 同一角色保留最新一条
    const cues = collectStageCues({ active: { stageCues: [{ who: '王秀兰', at: '沙发' }, { who: '王秀兰', at: '床边', pose: 'lie_close' }] } });
    assert.equal(cues.length, 1);
    assert.equal(cues[0].at, '床边');
    // stage 配置可解析落盘
    const raw = JSON.parse(defaultHudHomeMapJson());
    raw.map3d.stage = { enabled: false, autoInfer: false, prompt: '自定义舞台提示词', anchors: { living: [{ id: 'sofa', label: '沙发', type: 'sofa', rx: 0.4, ry: 0.8, face: 'up', capacity: 2, poses: ['sit_close'], keywords: ['沙发'] }] } };
    const pc = parseHudHomeMapConfig(JSON.stringify(raw));
    assert.equal(pc.map3d.stage.enabled, false);
    assert.equal(pc.map3d.stage.autoInfer, false);
    assert.equal(pc.map3d.stage.prompt, '自定义舞台提示词');
    assert.equal(pc.map3d.stage.anchors.living.length, 1);
});

test('自定义户型房间别名：master 主卧映射到 parents 场景并拿到床/床头柜锚点', () => {
    const raw = JSON.parse(defaultHudHomeMapJson());
    raw.rooms = [
        { id: 'living', name: '客厅', keywords: ['客厅'] },
        { id: 'master', name: '主卧', keywords: ['主卧', '母亲卧室'] },
        { id: 'master_bath', name: '主卫', keywords: ['主卫'] },
        { id: 'guest_bath', name: '客卫', keywords: ['客卫'] },
        { id: 'mine', name: '峰儿房间', keywords: ['峰儿'] },
    ];
    const cfg = parseHudHomeMapConfig(JSON.stringify(raw));
    const byId = Object.fromEntries(cfg.rooms.map(r => [r.id, r]));
    assert.equal(byId.master.scene, 'parents');
    assert.equal(byId.master_bath.scene, 'bath');
    assert.equal(byId.guest_bath.scene, 'toilet');
    assert.equal(byId.mine.scene, 'mine');
    const anchors = roomStageAnchors(byId.master, cfg.map3d.stage);
    assert.ok(anchors.some(a => a.id === 'bed'));
    assert.equal(findStageAnchor(byId.master, cfg.map3d.stage, '床边').id, 'bed');
});

test('演员台动作姿势链：底姿势与叠加动作全量迁入，文本能识别挥手 / 坐姿，pair pose 不误判为单人状态', () => {
    assert.ok(Object.keys(SOLO_ACTION_CATALOG).length >= 30);
    assert.ok(Object.keys(SOLO_STATE_CATALOG).length >= 9);
    assert.equal(findSoloState('sit_close'), null);
    assert.equal(findSoloAction('wave').id, 'wave');
    assert.equal(resolveSoloActionText('她抬起手挥了挥手'), 'wave');
    assert.equal(resolveSoloStateText('坐在床边'), 'sit');
    assert.equal(resolveSoloStateText('站在窗边'), 'stand');
    assert.ok(SOLO_ACTION_CATALOG.breakdance.loop);
    assert.equal(SOLO_ACTION_CATALOG.sitDown.thenState, 'sit');
});

test('3D 舞台把人物动作文本与 [stage] 动作落成单人底姿势 / 叠加动作', () => {
    const state = makeState();
    state.active.location = '主卧';
    state.hud.chars = [{ name: '王秀兰', location: '主卧', action: '坐在床边挥手' }];
    const cfg = resolveHudHomeMapConfig(state, {}, state.hud.widgets[0]);
    const view = resolveMap3dView(state, cfg);
    const a = view.actors.find(x => x.name === '王秀兰');
    assert.equal(a.soloState, 'sit');
    assert.equal(a.soloAction, 'wave');
    state.hud.chars[0].action = '站着';
    state.active.stageCues = [{ who: '王秀兰', room: '主卧', action: 'nod', act: '' }];
    const view2 = resolveMap3dView(state, cfg);
    const b = view2.actors.find(x => x.name === '王秀兰');
    assert.equal(b.soloState, 'stand');
    assert.equal(b.soloAction, 'nod');
});