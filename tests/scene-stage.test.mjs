// 大众场景舞台：家具站位、双人藏身位、前景观察位与基于位置的视野遮挡
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { DEFAULT_HUD_HOME_MAP, parseHudHomeMapConfig } from '../src/hudmap/config.js';
import { DEFAULT_SCENE_STAGES, normalizeSceneStages, assignSceneStage, coversAlongRay } from '../src/hudmap/stage.js';
import { renderHudHomeMap } from '../src/hudmap/render.js';
import { setMapLive, clearMapLive } from '../src/hudmap/live.js';
const require = createRequire(import.meta.url);
const perception = require('../server-plugin/engine/perception.js');
const stateUtil = require('../server-plugin/engine/state.js');

function roomState(roomName, extra = {}) {
    const st = stateUtil.defaultState('scene-stage-test');
    st.mode = 'game';
    st.playerName = '峰儿';
    st.active.location = roomName;
    st.hud.chars = [
        { name: '王秀兰', location: roomName, present: true },
        { name: '王建国', location: roomName, present: true },
    ];
    st.hud.widgets = [
        { id: 'hm1', type: 'homemap', homeMapConfig: '' },
        { id: 'ntr1', type: 'ntr_sim', pairA: '王秀兰', pairB: '峰儿', config: { pairA: '王秀兰', pairB: '峰儿' } },
    ];
    return Object.assign(st, extra);
}

test('默认场景舞台覆盖大众场景，前后端默认数据一致，可被 homeMapConfig 覆盖', () => {
    for (const scene of ['living', 'parents', 'mine', 'kitchen', 'dining', 'study', 'bath', 'toilet', 'entry', 'balcony', 'cloak', 'storage', 'laundry', 'den', 'garage']) {
        const s = DEFAULT_SCENE_STAGES[scene];
        assert.ok(s && s.covers.length >= 1, `${scene} 至少有一件现场遮挡家具`);
        assert.ok(s.pair && s.observer && s.spots.length >= 3, `${scene} 有双人位 / 前景观察位 / 普通站位`);
    }
    const cfg = perception.parseConfig(DEFAULT_HUD_HOME_MAP);
    assert.deepEqual(cfg.sceneStages, normalizeSceneStages(DEFAULT_SCENE_STAGES), '服务端默认舞台与前端一致');
    const custom = JSON.parse(JSON.stringify(DEFAULT_HUD_HOME_MAP));
    custom.sceneStages.living.pair.rx = 0.41;
    custom.sceneStages.living.covers[0].text = '自定义沙发遮挡文案';
    const parsed = parseHudHomeMapConfig(custom);
    assert.equal(parsed.sceneStages.living.pair.rx, 0.41);
    assert.equal(parsed.sceneStages.living.covers[0].text, '自定义沙发遮挡文案');
    const serverParsed = perception.parseConfig(custom);
    assert.equal(serverParsed.sceneStages.living.pair.rx, 0.41);
});

test('客厅三人：双人贴沙发后、建国站沙发正前方居中，地图带场景站位标记', () => {
    clearMapLive();
    const state = {
        chatId: 'scene-stage-test',
        mode: 'game',
        playerName: '峰儿',
        active: { location: '客厅', gameTime: { hour: 10, minute: 0 } },
        hud: {
            chars: [
                { name: '王秀兰', location: '客厅' },
                { name: '峰儿', location: '客厅' },
                { name: '王建国', location: '客厅' },
            ],
            widgets: [
                { id: 'hm1', type: 'homemap', homeMapConfig: '' },
                { id: 'ntr1', type: 'ntr_sim', pairA: '王秀兰', pairB: '峰儿', config: { pairA: '王秀兰', pairB: '峰儿' } },
            ],
        },
        ruleEffects: { peeks: [] },
    };
    setMapLive('scene-stage-test', { narration: '沙发后面，两人贴在一起，王建国站在沙发前面。', contextText: '客厅 王秀兰 峰儿 王建国' });
    const html = renderHudHomeMap(state, {}, state.hud.widgets[0]);
    const xiuTag = (html.match(/<g class="hm-occ[^>]*data-hm-name="王秀兰"[^>]*>/) || [])[0] || '';
    const fengTag = (html.match(/<g class="hm-occ[^>]*data-hm-name="峰儿"[^>]*>/) || [])[0] || '';
    const jianTag = (html.match(/<g class="hm-occ[^>]*data-hm-name="王建国"[^>]*>/) || [])[0] || '';
    assert.ok(xiuTag.includes('data-hm-spot="pair"') && xiuTag.includes('data-hm-cover="sofa_main"'), '秀兰在沙发后双人位');
    assert.ok(fengTag.includes('data-hm-spot="pair"') && fengTag.includes('data-hm-cover="sofa_main"'), '峰儿在沙发后双人位');
    assert.ok(jianTag.includes('data-hm-spot="observer"') && jianTag.includes('data-hm-zone="front"') && jianTag.includes('data-hm-observer="1"'), '建国在前景观察位');
    assert.ok(!jianTag.includes('data-hm-cover='), '前景观察位不被家具遮挡');
    clearMapLive();
});

test('视野由位置和家具决定：客厅三人建国看两人只露头肩，看自己完整；单人站空地不误套沙发', () => {
    const st = roomState('客厅');
    const viewerScene = perception.buildSceneView(st, DEFAULT_HUD_HOME_MAP, { viewer: '王建国' });
    const xiu = viewerScene.characters.find(c => c.name === '王秀兰');
    const feng = viewerScene.characters.find(c => c.name === '峰儿');
    const jian = viewerScene.characters.find(c => c.name === '王建国');
    assert.equal(xiu.visibility.level, 'partial');
    assert.ok(xiu.visibility.occluders.some(o => o.kind === 'sofa'));
    assert.equal(xiu.stage.spot, 'pair');
    assert.equal(feng.visibility.level, 'partial');
    assert.equal(jian.visibility.level, 'full');
    assert.equal(jian.stage.spot, 'observer');
    // 反过来：沙发后面的两人看站在沙发正前方的建国，应该是完整可见的（不能被同一张沙发误判）
    const pairScene = perception.buildSceneView(st, DEFAULT_HUD_HOME_MAP, { viewer: '王秀兰' });
    const jianFromPair = pairScene.characters.find(c => c.name === '王建国');
    assert.equal(jianFromPair.visibility.level, 'full');
    assert.ok(!jianFromPair.visibility.occluders.length);

    // 单人（无同房双人/第三人）：站在普通空地，不应被旧沙发遮挡误伤
    const solo = stateUtil.defaultState('solo-stage');
    solo.mode = 'game';
    solo.playerName = '峰儿';
    solo.active.location = '客厅';
    solo.hud.chars = [];
    const soloScene = perception.buildSceneView(solo, DEFAULT_HUD_HOME_MAP, { viewer: '峰儿' });
    const self = soloScene.characters.find(c => c.name === '峰儿');
    assert.ok(self && self.visibility.level === 'full');
    assert.ok(!self.visibility.occluders.length);
});

test('厨房和主卧按各自家具遮挡：中岛台面挡下半身、床上毛毯盖到胸口，且视线确实穿过家具矩形', () => {
    const kitchen = roomState('厨房');
    const kScene = perception.buildSceneView(kitchen, DEFAULT_HUD_HOME_MAP, { viewer: '王建国' });
    const xiu = kScene.characters.find(c => c.name === '王秀兰');
    const jian = kScene.characters.find(c => c.name === '王建国');
    assert.equal(xiu.visibility.level, 'partial');
    assert.ok(xiu.visibility.occluders.some(o => o.name === '中岛台面'));
    assert.ok(String(xiu.visibility.visible).includes('中岛台面'));
    assert.equal(jian.visibility.level, 'full');
    const cfg = perception.parseConfig(DEFAULT_HUD_HOME_MAP);
    const pairPos = xiu.stage;
    const hits = coversAlongRay(cfg.sceneStages.kitchen, jian.stage, pairPos);
    assert.ok(hits.some(c => c.id === 'island'), '建国→秀兰的视线穿过中岛台面');

    const parents = roomState('主卧');
    const pScene = perception.buildSceneView(parents, DEFAULT_HUD_HOME_MAP, { viewer: '王建国' });
    const xiuP = pScene.characters.find(c => c.name === '王秀兰');
    assert.equal(xiuP.visibility.level, 'partial');
    assert.ok(xiuP.visibility.occluders.some(o => o.kind === 'blanket'));
    assert.ok(xiuP.visibility.partsVisible.includes('头部'));
    assert.ok(xiuP.visibility.partsHidden.includes('胸部以下'));
});

test('自定义场景舞台站位可覆盖默认值（assignSceneStage 按配置生效）', () => {
    const custom = normalizeSceneStages(DEFAULT_SCENE_STAGES);
    custom.living.pair = { rx: 0.68, ry: 0.42, cover: 'coffee_table', face: 'down' };
    const people = [{ name: '王秀兰' }, { name: '峰儿' }, { name: '王建国' }];
    const { placements } = assignSceneStage(custom, 'living', people, { frontName: '王秀兰', backName: '峰儿' });
    assert.equal(placements[0].rx, 0.68);
    assert.equal(placements[0].cover, 'coffee_table');
    assert.equal(placements[2].spotId, 'observer');
});