// 同房声学（说话方式 / 电视掩蔽）+ 视觉遮挡（沙发 / 毛毯 / 磨砂玻璃）+ 台词气泡舞台
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { DEFAULT_HUD_HOME_MAP, parseHudHomeMapConfig } from '../src/hudmap/config.js';
const require = createRequire(import.meta.url);
const perception = require('../server-plugin/engine/perception.js');
const stateUtil = require('../server-plugin/engine/state.js');
const tags = require('../server-plugin/engine/tags.js');

function makeLivingState() {
    const st = stateUtil.defaultState('same-room-test');
    st.mode = 'game';
    st.playerName = '峰儿';
    st.active.location = '客厅';
    st.hud.chars = [
        { name: '王秀兰', location: '客厅', present: true },
        { name: '王建国', location: '客厅', present: true },
    ];
    return st;
}

test('parseHudHomeMapConfig：保留电视发射源 / 同房说话清晰度 / 遮挡新字段', () => {
    const parsed = parseHudHomeMapConfig(DEFAULT_HUD_HOME_MAP);
    assert.ok(parsed.effects.speech.normal >= 0.95);
    assert.ok(parsed.effects.speech.soft < parsed.effects.speech.normal);
    assert.ok(Array.isArray(parsed.effects.speechKeywords.soft) && parsed.effects.speechKeywords.soft.includes('小声'));
    assert.equal(parsed.emitters[0].id, 'tv_living');
    assert.equal(parsed.emitters[0].room, 'living');
    const sofa = parsed.occluders.find(o => o.id === 'occ_sofa');
    assert.equal(sofa.kind, 'sofa');
    assert.equal(sofa.level, 'partial');
    assert.ok(sofa.partsVisible.includes('头部'));
    const glass = parsed.occluders.find(o => o.id === 'occ_bath_glass');
    assert.equal(glass.kind, 'glass');
    assert.equal(glass.level, 'blurred');
    // 服务端 parseConfig 也能读到同一套配置
    const cfg = perception.parseConfig(DEFAULT_HUD_HOME_MAP);
    assert.ok(cfg.emitters.some(e => e.id === 'tv_living'));
    assert.ok(cfg.occluders.some(o => o.kind === 'glass'));
});

test('同房声学：电视声掩蔽正常说话，小声 / 耳语在安静时也会漏字；跨房间逻辑不变', () => {
    const st = makeLivingState();
    const normalHistory = [
        { role: 'user', content: '[choice: 坐过去]' },
        { role: 'assistant', content: '客厅里，王秀兰把遥控器放下：“你回来啦。”' },
    ];
    // 电视关：正常说话听得清
    let r = perception.filterRoleplayHistory(st, normalHistory, DEFAULT_HUD_HOME_MAP, {
        allowGame: true, viewer: '王秀兰', narratorMode: true, ignoreGroupNudge: true,
    });
    assert.equal(r.meta.changed, 0);
    // 电视开：正常说话也会被盖住一部分
    st.soundState = { emitters: { tv_living: { on: true, volume: 0.6 } } };
    r = perception.filterRoleplayHistory(st, normalHistory, DEFAULT_HUD_HOME_MAP, {
        allowGame: true, viewer: '王秀兰', narratorMode: true, ignoreGroupNudge: true,
    });
    assert.ok(r.meta.changed >= 1);
    assert.ok(String(r.history.at(-1).content).includes('□'));
    // 电视关 + 小声说：按轻声清晰度漏字
    st.soundState = { emitters: { tv_living: { on: false, volume: 0.6 } } };
    const softHistory = [
        { role: 'assistant', content: '客厅里，王秀兰凑近他小声说：“别让你爸听见。”' },
    ];
    r = perception.filterRoleplayHistory(st, softHistory, DEFAULT_HUD_HOME_MAP, {
        allowGame: true, viewer: '王秀兰', narratorMode: true, ignoreGroupNudge: true,
    });
    assert.ok(r.meta.changed >= 1);
    assert.ok(String(r.history[0].content).includes('□'));
    // 电视开 + 耳语：掩蔽叠加后更糊（听清度更低）
    const cfg = perception.parseConfig(DEFAULT_HUD_HOME_MAP);
    const stTvOn = { ...st, soundState: { emitters: { tv_living: { on: true, volume: 0.6 } } } };
    const quiet = perception.sameRoomSpeechClarity(cfg, { soundState: { emitters: {} } }, 'living', 'whisper');
    const tvOn = perception.sameRoomSpeechClarity(cfg, stTvOn, 'living', 'whisper');
    assert.ok(tvOn < quiet);
    // 跨房间仍按门 / 墙：不看同房电视
    const farHistory = [{ role: 'assistant', content: '客厅里，王秀兰说：“你回来啦。”' }];
    const rFar = perception.filterRoleplayHistory({
        ...st,
        active: { ...st.active, location: '厨房' },
        hud: { chars: [{ name: '王秀兰', location: '客厅', present: true }] },
        soundState: { emitters: { tv_living: { on: true, volume: 1 } } },
    }, farHistory, DEFAULT_HUD_HOME_MAP, {
        allowGame: true, viewer: '王秀兰', narratorMode: true, ignoreGroupNudge: true,
    });
    assert.ok(rFar.meta.changed === 0 || String(rFar.history[0].content).includes('□'));
});

test('同房视觉遮挡：沙发只露局部、毛毯遮胸口、磨砂玻璃模糊', () => {
    const st = makeLivingState();
    const cfg = perception.parseConfig(DEFAULT_HUD_HOME_MAP);
    const roomById = new Map(cfg.rooms.map(r => [r.id, r]));
    const sofaRes = perception.observe(cfg, 'living', 'living', roomById.get('living'), null, { state: st, targetName: '王秀兰' });
    assert.equal(sofaRes.level, 'partial');
    assert.equal(sofaRes.occluded, true);
    assert.ok(sofaRes.occluders.some(o => o.kind === 'sofa'));
    assert.ok(String(sofaRes.visible).includes('沙发'));

    const parentsRes = perception.observe(cfg, 'parents', 'parents', roomById.get('parents'), null, { state: st, targetName: '王秀兰' });
    assert.equal(parentsRes.level, 'partial');
    assert.ok(parentsRes.occluders.some(o => o.kind === 'blanket'));
    assert.ok(parentsRes.partsVisible.includes('头部'));

    const glassRes = perception.observe(cfg, 'bath', 'bath', roomById.get('bath'), null, { state: st, targetName: '王秀兰' });
    assert.equal(glassRes.level, 'blurred');
    assert.equal(glassRes.blurred, true);
    assert.ok(glassRes.occluders.some(o => o.kind === 'glass'));
});

test('回合声音快照：recordTurn 写入 sound，之后关掉电视仍按当时掩蔽回放', () => {
    const st = makeLivingState();
    st.soundState = { emitters: { tv_living: { on: true, volume: 0.6 } } };
    const text = '客厅里，王秀兰把遥控器放下：“你回来啦。”';
    const rec = perception.recordTurn(st, DEFAULT_HUD_HOME_MAP, { text, preState: st });
    assert.ok(rec && rec.sound);
    assert.ok(rec.sound.roomMask > 0.25 && rec.sound.roomMask < 0.35);
    assert.ok(rec.sound.emitters.some(e => e.id === 'tv_living' && e.on === true));
    // 现在关掉电视，历史回放仍应按账本里当时的掩蔽漏字
    st.soundState = { emitters: { tv_living: { on: false, volume: 0.6 } } };
    const r = perception.filterRoleplayHistory(st, [{ role: 'assistant', content: text }], DEFAULT_HUD_HOME_MAP, {
        allowGame: true, viewer: '王秀兰', narratorMode: true, ignoreGroupNudge: true,
    });
    assert.ok(r.meta.changed >= 1);
    assert.ok(String(r.history[0].content).includes('□'));
});

test('buildSceneView：返回同房角色遮挡、电视状态与按视角漏字的台词气泡', () => {
    const st = makeLivingState();
    st.soundState = { emitters: { tv_living: { on: true, volume: 0.6 } } };
    const scene = perception.buildSceneView(st, DEFAULT_HUD_HOME_MAP, {
        viewer: '峰儿',
        messages: [{ role: 'assistant', name: '王秀兰', content: '她压低声音说：“别让你爸听见。”' }],
    });
    assert.ok(scene);
    assert.equal(scene.room.name, '客厅');
    assert.equal(scene.viewer, '峰儿');
    assert.equal(scene.maskPct, 30);
    assert.ok(scene.emitters.some(e => e.id === 'tv_living' && e.on === true));
    const actor = scene.characters.find(c => c.name === '王秀兰');
    assert.ok(actor);
    assert.equal(actor.visibility.level, 'partial');
    assert.ok(actor.visibility.occluders.some(o => o.kind === 'sofa'));
    assert.ok(scene.bubbles.length >= 1);
    const b = scene.bubbles.find(x => x.speaker === '王秀兰');
    assert.ok(b);
    assert.equal(b.mode, 'soft');
    assert.equal(b.tvMasked, true);
    assert.ok(b.maskedText.includes('□'));
    assert.equal(b.maskedText === b.content, false);
});

test('ambient 标签：可开关同房声源并写入 soundState', () => {
    const st = stateUtil.defaultState('ambient-test');
    tags.processTurn(st, '[ambient: emitter="tv_living", on=true, volume=0.7]');
    assert.equal(st.soundState.emitters.tv_living.on, true);
    assert.equal(st.soundState.emitters.tv_living.volume, 0.7);
    tags.processTurn(st, '[ambient: emitter=tv_living, on=false]');
    assert.equal(st.soundState.emitters.tv_living.on, false);
});