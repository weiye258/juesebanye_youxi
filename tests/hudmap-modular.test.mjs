import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import {
    defaultHudHomeMapJson, parseHudHomeMapConfig, modularizeHudHomeMap,
    pickHouseByText, resolveHudHomeMapConfig,
} from '../src/hudmap/config.js';

const require = createRequire(import.meta.url);
const hudmapServer = require('../server-plugin/engine/hudmap-config.js');
const perception = require('../server-plugin/engine/perception.js');

function sampleModular() {
    const flat = parseHudHomeMapConfig(defaultHudHomeMapJson());
    const mod = modularizeHudHomeMap(flat);
    mod.houses.push({
        id: 'house_old', name: '老宅', keywords: ['乡下', '老屋'], default: false, autoDoors: true,
        rooms: [
            { id: 'old_kitchen', part: 'kitchen', name: '老灶房', x: 40, y: 40, w: 160, h: 110, floor: 1 },
            { id: 'old_room', part: 'parents', name: '老里屋', x: 200, y: 40, w: 150, h: 110, floor: 1 },
        ],
        doors: [], peepPoints: [], occluders: [], emitters: [],
    });
    return mod;
}

test('旧扁平户型自动迁移成房间配件 + 默认房子，解析结果与原户型房间一致', () => {
    const flat = parseHudHomeMapConfig(defaultHudHomeMapJson());
    const mod = modularizeHudHomeMap(flat);
    assert.equal(mod.version, 2);
    assert.ok(mod.roomParts.length > 0);
    assert.equal(mod.houses.length, 1);
    assert.ok(mod.houses[0].default);
    assert.equal(mod.houses[0].rooms.length, flat.rooms.length);
    const parsed = parseHudHomeMapConfig(JSON.stringify(mod), { contextText: '' });
    assert.equal(parsed.rooms.length, flat.rooms.length);
    assert.deepEqual(parsed.rooms.map(r => r.name), flat.rooms.map(r => r.name));
    assert.ok(parsed.roomParts.length > 0);
    assert.equal(parsed.activeHouseId, mod.houses[0].id);
});

test('上下文提到哪套房子就拼哪套，没提到用默认房子', () => {
    const mod = sampleModular();
    const raw = JSON.stringify(mod);
    const def = parseHudHomeMapConfig(raw, { contextText: '晚上在客厅看电视' });
    assert.equal(def.activeHouseId, 'house_main');
    assert.ok(def.rooms.length > 2);
    const old = parseHudHomeMapConfig(raw, { contextText: '周末回到乡下老宅，进了老灶房' });
    assert.equal(old.activeHouseId, 'house_old');
    assert.equal(old.title, '老宅');
    assert.deepEqual(old.rooms.map(r => r.name), ['老灶房', '老里屋']);
    // 两间房相邻，自动补门
    assert.ok(old.doors.length >= 1);
    // 越靠后的提及优先：先提老宅再提回家，最后应该选默认房子（名字叫“默认房子”不出现 → 但老宅别名已出现，仍选老宅）
    const later = parseHudHomeMapConfig(raw, { contextText: '老宅的事先放一边，先回老屋拿东西' });
    assert.equal(later.activeHouseId, 'house_old');
});

test('多套房子时默认房子按 default 标记选，不按数组顺序', () => {
    const mod = sampleModular();
    mod.houses[0].default = false;
    mod.houses.find(h => h.id === 'house_old').default = true;
    const parsed = parseHudHomeMapConfig(JSON.stringify(mod), { contextText: '普通聊天' });
    assert.equal(parsed.activeHouseId, 'house_old');
});

test('resolved 配置序列化后再解析不会被默认房子覆盖（保持前端选中的房子）', () => {
    const mod = sampleModular();
    const raw = JSON.stringify(mod);
    const picked = parseHudHomeMapConfig(raw, { contextText: '回到老宅' });
    assert.equal(picked.activeHouseId, 'house_old');
    const serialized = JSON.stringify(picked);
    const again = parseHudHomeMapConfig(serialized, { contextText: '现在在客厅' });
    assert.equal(again.activeHouseId, 'house_old');
    assert.deepEqual(again.rooms.map(r => r.name), ['老灶房', '老里屋']);
    const srv = hudmapServer.resolveMapConfig(serialized);
    assert.equal(srv.activeHouseId, 'house_old');
    assert.deepEqual(srv.rooms.map(r => r.name), ['老灶房', '老里屋']);
});

test('服务端兜底解析模块化存储：默认房子/别名匹配，且感知能读取房间', () => {
    const mod = sampleModular();
    const raw = JSON.stringify(mod);
    const srvDef = hudmapServer.resolveMapConfig(raw);
    assert.equal(srvDef.activeHouseId, 'house_main');
    assert.ok(hudmapServer.mapRoomNames(raw).includes('客厅'));
    const srvOld = hudmapServer.resolveMapConfig(raw, { contextText: '老宅的厨房' });
    assert.equal(srvOld.activeHouseId, 'house_old');
    assert.deepEqual(hudmapServer.mapRoomNames(raw, { contextText: '老宅' }), ['老灶房', '老里屋']);
    const cfg = perception.parseConfig(raw);
    assert.ok(cfg && cfg.rooms.length > 2);
    const oldCfg = perception.parseConfig(JSON.stringify({
        ...mod, houses: mod.houses.map(h => ({ ...h })),
    }));
    assert.ok(oldCfg && oldCfg.rooms.length > 0);
});

test('resolveHudHomeMapConfig 会自动读取 state 文本并匹配房子别名', () => {
    const mod = sampleModular();
    const state = {
        hud: { widgets: [{ id: 'hm1', type: 'homemap', homeMapConfig: JSON.stringify(mod) }] },
        active: { location: '乡下老宅 客厅' },
    };
    const cfg = resolveHudHomeMapConfig(state, {});
    assert.equal(cfg.activeHouseId, 'house_old');
    assert.deepEqual(cfg.rooms.map(r => r.name), ['老灶房', '老里屋']);
});

test('pickHouseByText：单字通用词不误判，别名可匹配', () => {
    const houses = [
        { id: 'a', name: '家', keywords: [] },
        { id: 'b', name: '老宅', keywords: ['乡下'] },
    ];
    assert.equal(pickHouseByText(houses, '今天回家'), '');
    assert.equal(pickHouseByText(houses, '去乡下看看'), 'b');
});
