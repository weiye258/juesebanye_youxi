import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveHudHomeMapConfig } from '../src/hudmap/config.js';
import { buildScenePlayback, applyStoryboardEdits, storyboardFingerprint, loadStoryboardEdits, saveStoryboardEdits, clearStoryboardEdits } from '../src/hudmap/scene-playback.js';
import { storyboardRowModel } from '../src/hudmap/stage-studio.js';

function makeState() {
    const rooms = [
        { id: 'r_living', name: '客厅', scene: 'living', floor: 1, x: 0, y: 0, w: 10, h: 8, keywords: ['客厅', '沙发'] },
        { id: 'r_bed', name: '主卧', scene: 'bedroom', floor: 1, x: 10, y: 0, w: 8, h: 8, keywords: ['主卧', '卧室', '床'] },
    ];
    return {
        rooms,
        chatHistory: [
            { role: 'user', mes: '我进屋看看' },
            {
                role: 'ai', name: '王秀兰',
                mes: '王秀兰走进客厅，脸一红低下了头。\n王秀兰：“你怎么才来？”\n她朝我笑了笑，冲我挥手。',
                stageText: '王秀兰走进客厅，脸一红低下了头。\n王秀兰：“你怎么才来？”\n她朝我笑了笑，冲我挥手。',
            },
        ],
    };
}

function makeCfg(overrides) {
    const st = makeState();
    const settings = {};
    const widget = overrides ? { homeMapConfig: JSON.stringify({ rooms: st.rooms, map3d: { playback: overrides } }) } : {};
    return resolveHudHomeMapConfig(st, settings, widget);
}

test('playback 归一化包含 loopSoloActions 与 stageCamera，且支持控件 JSON 覆盖与范围夹取', () => {
    const c1 = makeCfg();
    assert.ok(Array.isArray(c1.map3d.playback.loopSoloActions));
    assert.ok(c1.map3d.playback.loopSoloActions.includes('bashful'));
    const sc = c1.map3d.playback.stageCamera;
    assert.equal(sc.enabled, true);
    assert.equal(sc.defaultMode, 'auto');
    assert.ok(sc.closeup.dist > 0 && sc.closeup.fov > 0 && sc.pair.dist > 0);

    const c2 = makeCfg({ stageCamera: { closeup: { dist: -5, height: 2.2, yawDeg: 45 }, defaultMode: 'pair', smooth: 999 }, loopSoloActions: ['wave'] });
    assert.equal(c2.map3d.playback.stageCamera.defaultMode, 'pair');
    assert.ok(c2.map3d.playback.stageCamera.closeup.dist >= 0.8, '过小距离被夹取到下限');
    assert.equal(c2.map3d.playback.stageCamera.closeup.height, 2.2);
    assert.equal(c2.map3d.playback.stageCamera.smooth, 30, '平滑度上限夹取到 30');
    assert.deepEqual(c2.map3d.playback.loopSoloActions, ['wave']);
});

test('buildScenePlayback 生成触发原因，循环动作池中的情绪动作带 soloLoop 且下一步可清除', () => {
    const st = makeState();
    const cfg = makeCfg();
    cfg.rooms = st.rooms;
    const view = {
        currentRoomId: 'r_living',
        actors: [
            { name: '王秀兰', roomId: 'r_living', rx: 0.5, ry: 0.5, soloAction: '', soloState: '' },
            { name: '我', roomId: 'r_living', rx: 0.3, ry: 0.6, soloAction: '', soloState: '', self: true },
        ],
    };
    const script = buildScenePlayback(st, cfg, view, {
        messages: ['王秀兰害羞。\n王秀兰：“你好。”'],
    });
    assert.ok(script.steps.length >= 2);
    for (const s of script.steps) assert.ok(typeof s.reason === 'string' && s.reason.length > 0, '每一步都有触发原因');
    const shyStep = script.steps.find(s => (s.actors || []).some(a => a.soloAction === 'bashful' && a.soloLoop));
    assert.ok(shyStep, 'bashful 命中 loopSoloActions 时开启本拍循环');
    for (const stp of script.steps) {
        for (const a of stp.actors || []) {
            assert.ok(a.soloAction || !a.soloLoop, '清空 soloAction 时必须同步清掉 soloLoop，不残留循环标记');
        }
    }
});

function baseScriptForEdit() {
    return {
        ok: true,
        steps: [
            { kind: 'start', label: '开场', caption: '开始', duration: 1200, reason: '开场', roomId: 'r_living', actors: [
                { name: '秀兰', roomId: 'r_living', rx: 0.4, ry: 0.5, pairAction: 'pair_old', pairRole: 'front', pairFm: 'f' },
                { name: '我', roomId: 'r_living', rx: 0.6, ry: 0.5, model: 'houjou_map.vrm', pairAction: '', pairRole: '', pairFm: '' },
                { name: '阿晴', roomId: 'r_living', rx: 0.5, ry: 0.3, pairAction: 'pair_other', pairRole: 'front', pairFm: 'f' },
            ] },
            { kind: 'narration', label: '旁白', caption: '她看着我。', duration: 2600, reason: '旁白自动', roomId: 'r_living', who: '秀兰', actors: [
                { name: '秀兰', roomId: 'r_living', rx: 0.4, ry: 0.5, soloAction: '', soloLoop: false },
                { name: '我', roomId: 'r_living', rx: 0.6, ry: 0.5, model: 'houjou_map.vrm', soloAction: '' },
                { name: '阿晴', roomId: 'r_living', rx: 0.5, ry: 0.3, soloAction: '' },
            ] },
            { kind: 'dialogue', label: '秀兰', caption: '秀兰：“走吧。”', duration: 3000, reason: '台词', roomId: 'r_living', who: '秀兰', speaker: '秀兰', speech: '走吧。', actors: [
                { name: '秀兰', roomId: 'r_living', rx: 0.4, ry: 0.5, soloAction: 'nod', soloActionToken: 't1', soloLoop: false },
                { name: '我', roomId: 'r_living', rx: 0.6, ry: 0.5, model: 'houjou_map.vrm', soloAction: '' },
                { name: '阿晴', roomId: 'r_living', rx: 0.5, ry: 0.3, soloAction: '' },
            ] },
            { kind: 'narration', label: '旁白', caption: '两人一起回屋。', duration: 2800, reason: '旁白2', roomId: 'r_living', actors: [
                { name: '秀兰', roomId: 'r_living', rx: 0.4, ry: 0.5, soloAction: '' },
                { name: '我', roomId: 'r_living', rx: 0.6, ry: 0.5, model: 'houjou_map.vrm', soloAction: '' },
                { name: '阿晴', roomId: 'r_living', rx: 0.5, ry: 0.3, soloAction: '' },
            ] },
        ],
    };
}

test('applyStoryboardEdits：双人动作选定后持续演出、清理同房第三人残留、指定解除后停止', () => {
    const cfg = makeCfg();
    cfg.rooms = [{ id: 'r_living', name: '客厅', scene: 'living', x: 0, y: 0, w: 10, h: 8 }];
    const base = baseScriptForEdit();
    const key = 'pair_ostim_standing_hug';
    const next = applyStoryboardEdits(base, {
        1: { pairAction: key, actorName: '秀兰', partnerName: '我' },
        3: { pairAction: '__none__' },
    }, cfg);
    const s1 = next.steps[1].actors;
    const f1 = s1.find(a => a.name === '秀兰');
    const m1 = s1.find(a => a.name === '我');
    const other1 = s1.find(a => a.name === '阿晴');
    assert.equal(f1.pairAction, key);
    assert.equal(f1.pairFm, 'f');
    assert.equal(m1.pairAction, key);
    assert.equal(m1.pairFm, 'm');
    assert.equal(m1.roomId, f1.roomId);
    assert.equal(other1.pairAction, '', '同房第三人自动推断的双人配对被清理，避免抢 desiredPair');

    // 第 2 步没再指定 pairAction，但持续演出这一对
    const s2 = next.steps[2].actors;
    assert.equal(s2.find(a => a.name === '秀兰').pairAction, key);
    assert.equal(s2.find(a => a.name === '我').pairAction, key);

    // 第 3 步显式结束，之后不再复活
    const s3 = next.steps[3].actors;
    assert.ok(s3.every(a => !a.pairAction));
    assert.equal(next.steps[1].edited, true);
    assert.match(next.steps[1].reason, /手动修改/);
    // 原 script 未被改动
    assert.equal(base.steps[1].actors[0].pairAction, undefined);
});

test('applyStoryboardEdits：仅指定 fName 时自动补齐 mName；单人动作/holdAction/镜头/时长/气泡同步', () => {
    const cfg = makeCfg();
    cfg.rooms = [{ id: 'r_living', name: '客厅', scene: 'living', x: 0, y: 0, w: 10, h: 8 }];
    const base = baseScriptForEdit();
    const key = 'pair_ostim_standing_hug';
    const n1 = applyStoryboardEdits(base, { 0: { pairAction: key, fName: '秀兰' } }, cfg);
    const f1 = n1.steps[0].actors.find(a => a.pairFm === 'f');
    const m1 = n1.steps[0].actors.find(a => a.pairFm === 'm');
    assert.equal(f1.name, '秀兰');
    assert.ok(m1 && m1.name !== '秀兰', 'mName 自动补齐且不与 fName 重复');

    // 改单人动作 + 下一步 holdAction 保持 + 第 2 步 camera/duration/caption 自动改气泡
    const n2 = applyStoryboardEdits(base, {
        1: { actorName: '秀兰', action: 'wave' },
        2: { holdAction: true },
        3: { camera: 'closeup', durationMs: 5000, caption: '秀兰：“今晚月色不错”' },
    }, cfg);
    const w1 = n2.steps[1].actors.find(a => a.name === '秀兰');
    const w2 = n2.steps[2].actors.find(a => a.name === '秀兰');
    assert.equal(w1.soloAction, 'wave');
    assert.equal(w1.soloLoop, true, 'wave 在默认 loopSoloActions 中');
    assert.equal(w2.soloAction, 'wave', 'holdAction 保持上一步动作');
    assert.equal(w2.soloActionToken, w1.soloActionToken, '保持时不换 token，避免每步从头重播');
    assert.equal(n2.steps[3].camera, 'closeup');
    assert.equal(n2.steps[3].duration, 5000);
    assert.equal(n2.steps[3].actors.find(a => a.name === '秀兰').speech, '今晚月色不错');
    assert.equal(n2.totalMs, n2.steps.reduce((s, x) => s + x.duration, 0));
});

test('storyboard 分镜编辑按轮次指纹持久化（读写、隔离、清空、坏 JSON 容错）', () => {
    const mem = new Map();
    const storage = { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, v) };
    const b1 = baseScriptForEdit();
    const fp1 = storyboardFingerprint(b1);
    const b2 = { steps: [{ caption: '完全不同的一轮' }] };
    const fp2 = storyboardFingerprint(b2);
    assert.notEqual(fp1, fp2);

    saveStoryboardEdits(fp1, { 1: { action: 'wave' }, 2: { holdAction: true } }, storage);
    saveStoryboardEdits(fp2, { 0: { camera: 'pair' } }, storage);
    assert.deepEqual(loadStoryboardEdits(fp1, storage), { 1: { action: 'wave' }, 2: { holdAction: true } });
    assert.deepEqual(loadStoryboardEdits(fp2, storage), { 0: { camera: 'pair' } });

    clearStoryboardEdits(fp1, storage);
    assert.deepEqual(loadStoryboardEdits(fp1, storage), {});
    assert.deepEqual(loadStoryboardEdits(fp2, storage), { 0: { camera: 'pair' } }, '清空一轮不影响另一轮');

    storage.setItem('yy_map3d_storyboard_v1', '{bad json');
    assert.deepEqual(loadStoryboardEdits(fp2, storage), {}, '坏 JSON 容错为空对象');
});

test('storyboardRowModel：行模型给出当前动作/双人姿势标签与互不相同的男女位默认人选', () => {
    const cfg = makeCfg();
    const step = baseScriptForEdit().steps[0];
    const m = storyboardRowModel(step, { pairAction: 'pair_ostim_standing_hug' }, cfg);
    assert.ok(m.curPair === 'pair_ostim_standing_hug');
    assert.ok(m.fName && m.mName && m.fName !== m.mName);
    assert.ok(m.curPairLabel.includes('OStim') || m.curPairLabel.length > 0);
});
