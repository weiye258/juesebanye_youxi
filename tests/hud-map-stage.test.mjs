// 户型图舞台：上下文房间过滤、房间活动点 / 门 / 遮挡视觉、顶部旁白与气泡、双人姿势图
import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_HUD_HOME_MAP, parseHudHomeMapConfig, defaultHudHomeMapJson } from '../src/hudmap/config.js';
import { renderHudHomeMap } from '../src/hudmap/render.js';
import { setMapLive, clearMapLive } from '../src/hudmap/live.js';
import { inferPairPoseId, pairPoseSvg, normalizePairPoses, DEFAULT_MAP_PAIR_POSES } from '../src/hudmap/pose.js';

function kitchenState(over = {}) {
    return {
        chatId: 'map-stage-test',
        mode: 'game',
        active: { location: '厨房', gameTime: { hour: 10, minute: 0 } },
        hud: {
            chars: [
                { name: '王秀兰', location: '厨房' },
                { name: '峰儿', location: '厨房' },
                { name: '王建国', location: '客厅' },
            ],
            widgets: [{ id: 'hm1', type: 'homemap', homeMapConfig: '' }],
        },
        ruleEffects: { peeks: [] },
        ...over,
    };
}

test('默认户型图放大且每个房间都有多个 NTR 点 / 第三者站位点，并保留门配置', () => {
    const cfg = parseHudHomeMapConfig(DEFAULT_HUD_HOME_MAP);
    assert.ok(cfg.rooms.length >= 19);
    assert.ok(cfg.doors.length >= 20);
    for (const r of cfg.rooms) {
        assert.ok(r.ntrPoints.length >= 3, `${r.name} 至少 3 个 NTR 点`);
        assert.ok(r.bystanderPoints.length >= 3, `${r.name} 至少 3 个第三者站位点`);
        for (const p of [...r.ntrPoints, ...r.bystanderPoints]) {
            assert.ok(p.rx >= 0 && p.rx <= 1 && p.ry >= 0 && p.ry <= 1);
        }
    }
    const living = cfg.rooms.find(r => r.id === 'living');
    assert.ok(living.w >= 120 && living.h >= 100, '客厅已放大');
});

test('parseHudHomeMapConfig：保留 visibility / pairPoses / 房间点位 / 遮挡物相对矩形', () => {
    const raw = JSON.parse(defaultHudHomeMapJson());
    raw.visibility = { mode: 'all', recentMessages: 3, includeCurrent: false };
    raw.pairPoses = [{ id: 'custom_sit', label: '靠坐', mode: 'sit', ax: 0.3, ay: 0.8, bx: 0.7, by: 0.8 }];
    raw.rooms[0].ntrPoints = [{ label: '自定义暗角', rx: 0.25, ry: 0.6 }];
    raw.rooms[0].bystanderPoints = [{ label: '自定义站位', rx: 0.7, ry: 0.4 }];
    raw.occluders[0].rx = 0.1; raw.occluders[0].ry = 0.2; raw.occluders[0].rw = 0.5; raw.occluders[0].rh = 0.3;
    const cfg = parseHudHomeMapConfig(raw);
    assert.equal(cfg.visibility.mode, 'all');
    assert.equal(cfg.visibility.recentMessages, 3);
    assert.equal(cfg.visibility.includeCurrent, false);
    assert.equal(cfg.pairPoses.length, 1);
    assert.equal(cfg.pairPoses[0].label, '靠坐');
    assert.equal(cfg.rooms[0].ntrPoints[0].label, '自定义暗角');
    assert.equal(cfg.rooms[0].bystanderPoints[0].label, '自定义站位');
    assert.equal(cfg.occluders[0].rw, 0.5);
    assert.equal(cfg.occluders[0].rh, 0.3);
});

test('只展示上下文里出现的房间，门也只在可见房间附近出现', () => {
    clearMapLive();
    setMapLive('map-stage-test', {
        narration: '厨房里水声哗哗，秀兰把峰儿拉到灶台边，压低声音让他别乱跑。',
        speeches: { '王秀兰': '小声点，别让他听见。', '峰儿': '妈，我害怕。' },
        contextText: '厨房 客厅 王秀兰 峰儿 王建国',
    });
    const state = kitchenState();
    const html = renderHudHomeMap(state, {}, state.hud.widgets[0]);
    assert.equal((html.match(/data-hm-room=/g) || []).length, 2, '只渲染厨房和客厅');
    assert.ok(html.includes('data-hm-room="kitchen"'));
    assert.ok(html.includes('data-hm-room="living"'));
    assert.ok(!html.includes('data-hm-room="garage"'));
    assert.ok((html.match(/data-hm-door=/g) || []).length >= 2, '可见房间墙上画出门');
    assert.ok((html.match(/data-hm-ntr-point=/g) || []).length >= 6, '可见房间显示 NTR 点');
    assert.ok((html.match(/data-hm-bystander-point=/g) || []).length >= 6, '可见房间显示第三者站位点');
    assert.ok(html.includes('🎬 旁白'));
    assert.ok(html.includes('厨房里水声哗哗'));
    assert.ok((html.match(/class="hm-bubble"/g) || []).length === 2, '同房两个角色头顶都有聊天气泡');
    assert.ok((html.match(/data-hm-pair-sticker=/g) || []).length === 1, '同房两人显示双人姿势贴图');
    assert.ok((html.match(/data-hm-occluder=/g) || []).length >= 2, '厨房 / 客厅遮挡物视觉存在');
    assert.ok(!/NaN|undefined/.test(html));
    clearMapLive();
});

test('visibility=all 时展示整张户型图，空状态不崩溃', () => {
    clearMapLive();
    const state = kitchenState();
    const allCfg = JSON.parse(defaultHudHomeMapJson());
    allCfg.visibility = { mode: 'all' };
    state.hud.widgets[0].homeMapConfig = JSON.stringify(allCfg);
    const html = renderHudHomeMap(state, {}, state.hud.widgets[0]);
    assert.equal((html.match(/data-hm-room=/g) || []).length, 19);
    const empty = renderHudHomeMap({ hud: { widgets: [] } }, {}, null);
    assert.ok(empty.includes('mari-hm-svg'));
    assert.ok(!/NaN|undefined/.test(empty));
});

test('双人姿势图：默认含站贴 / 坐贴 / 躺贴，可扩展自定义，能从文本推断', () => {
    const ids = DEFAULT_MAP_PAIR_POSES.map(p => p.id);
    assert.ok(ids.includes('stand_close') && ids.includes('sit_close') && ids.includes('lie_close'));
    assert.equal(inferPairPoseId('她靠在他肩上，两人站着贴在一起', DEFAULT_MAP_PAIR_POSES), 'head_on_shoulder');
    assert.equal(inferPairPoseId('两人坐在沙发上小声说话', DEFAULT_MAP_PAIR_POSES), 'sit_close');
    assert.equal(inferPairPoseId('躺在床上盖着被子', DEFAULT_MAP_PAIR_POSES), 'lie_close');
    const custom = normalizePairPoses([...DEFAULT_MAP_PAIR_POSES, { id: 'lap_sit', label: '坐怀', mode: 'sit', ax: 0.4, ay: 0.84, bx: 0.6, by: 0.84 }]);
    assert.ok(custom.some(p => p.id === 'lap_sit'));
    const svg = pairPoseSvg('lap_sit', custom, { aName: '王秀兰', bName: '王建国' });
    assert.ok(svg.includes('data-pair-pose-id="lap_sit"'));
    assert.ok(svg.includes('<svg'));
});