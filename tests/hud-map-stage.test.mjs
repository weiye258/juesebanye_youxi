// 户型图舞台：上下文房间过滤、房间活动点 / 门 / 遮挡视觉、顶部旁白与气泡、双人姿势图
import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_HUD_HOME_MAP, parseHudHomeMapConfig, defaultHudHomeMapJson } from '../src/hudmap/config.js';
import { renderHudHomeMap } from '../src/hudmap/render.js';
import { setMapLive, clearMapLive } from '../src/hudmap/live.js';
import { inferPairPoseId, pairPoseSvg, normalizePairPoses, DEFAULT_MAP_PAIR_POSES } from '../src/hudmap/pose.js';
import { matchRoom } from '../src/hudmap/occupants.js';
import { sceneCoverRects } from '../src/hudmap/scene.js';

function kitchenState(over = {}) {
    return {
        chatId: 'map-stage-test',
        mode: 'game',
        playerName: '峰儿',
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
    // C 方厅统一房型：普通房间全部 22×15 格（198×135），走廊 2 格宽（18）
    const regular = cfg.rooms.filter(r => r.scene !== 'hall');
    for (const r of regular) {
        assert.equal(r.w, 198, `${r.name} 标准宽 22 格`);
        assert.equal(r.h, 135, `${r.name} 标准高 15 格`);
    }
    const corridors = cfg.rooms.filter(r => r.scene === 'hall');
    assert.ok(corridors.length >= 1 && corridors.every(r => r.h === 18), '走廊统一 2 格宽');
    const livingRoom = regular.find(r => r.id === 'living');
    const kitchenRoom = regular.find(r => r.id === 'kitchen');
    assert.equal(livingRoom.x + livingRoom.w, kitchenRoom.x, '客厅与厨房贴着同一列标准网格');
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
    assert.ok((html.match(/data-hm-pair-role=/g) || []).length === 2, '同房两人直接前后贴靠成对，不贴额外大贴图');
    assert.ok(!html.includes('data-hm-pair-sticker'), '不再画挡住房间的双人姿势贴图');
    assert.ok(html.includes('data-hm-pair-role="front"') && html.includes('data-hm-pair-role="back"'), '区分前位与后位');
    assert.ok(/class="hm-occ-body"[\s\S]*?<animateTransform/.test(html), '双人小人带抖动动画');
    assert.ok(!html.includes('data-hm-occluder='), '不再画独立遮挡物/遮挡线');
    assert.ok(!html.includes('hm-occluder-line'), '不再画两点之间的竖线');
    // 自然遮挡：点位先画、现场家具后画压住半个点，角色仍在家具上层
    const kStart = html.indexOf('data-hm-room="kitchen"');
    const kEnd = html.indexOf('data-hm-room=', kStart + 1);
    const kitchenSvg = kStart >= 0 ? html.slice(kStart, kEnd > kStart ? kEnd : html.length) : '';
    const frontFurnitureIdx = kitchenSvg.indexOf('rgba(42,32,26');
    const ntrIdx = kitchenSvg.indexOf('data-hm-ntr-point=');
    const byIdx = kitchenSvg.indexOf('data-hm-bystander-point=');
    const kitchenOccIdx = kitchenSvg.indexOf('hm-occ ');
    assert.ok(ntrIdx >= 0 && byIdx >= 0 && frontFurnitureIdx >= 0 && kitchenOccIdx >= 0, '厨房点位、家具和角色都存在');
    assert.ok(ntrIdx < frontFurnitureIdx && byIdx < frontFurnitureIdx, '点位先画，现场家具压在上面形成自然遮挡');
    assert.ok(frontFurnitureIdx < kitchenOccIdx, '当家具在角色下面，不会把角色整个人遮住');
    // 默认每个非走廊房间的点位都落在现场家具边线上（会被家具遮住一半）
    for (const r of DEFAULT_HUD_HOME_MAP.rooms) {
        if (r.scene === 'hall') continue;
        const rects = sceneCoverRects(r.scene || r.id);
        for (const p of [...r.ntrPoints, ...r.bystanderPoints]) {
            const onEdge = rects.some(q => {
                const withinX = p.rx >= q.rx - 1e-6 && p.rx <= q.rx + q.rw + 1e-6;
                const withinY = p.ry >= q.ry - 1e-6 && p.ry <= q.ry + q.rh + 1e-6;
                const nearTop = Math.abs(p.ry - q.ry) < 1e-6;
                const nearBottom = Math.abs(p.ry - (q.ry + q.rh)) < 1e-6;
                const nearLeft = Math.abs(p.rx - q.rx) < 1e-6;
                const nearRight = Math.abs(p.rx - (q.rx + q.rw)) < 1e-6;
                return withinX && withinY && (nearTop || nearBottom || nearLeft || nearRight);
            });
            assert.ok(onEdge, `${r.name} 的点位应贴在家具边缘`);
        }
    }
    assert.ok((html.match(/class="hm-occ /g) || []).length >= 2, '厨房角色小人正常渲染');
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

test('自定义户型缺坐标时自动排布不重叠；房间名可直接匹配角色位置', () => {
    const raw = {
        rooms: [
            { id: 'living', name: '客厅', keywords: ['家中客厅'] },
            { id: 'dining', name: '餐厅', keywords: ['饭厅'] },
            { id: 'kitchen', name: '厨房', keywords: [] },
            { id: 'master', name: '主卧', keywords: ['母亲卧室'] },
            { id: 'mine', name: '峰儿房间', keywords: [] },
        ],
        doors: [{ id: 'd1', a: 'living', b: 'kitchen', state: 'open' }, { id: 'd2', a: 'living', b: 'master', state: 'closed' }],
    };
    const cfg = parseHudHomeMapConfig(raw);
    assert.equal(matchRoom('厨房', cfg.rooms)?.id, 'kitchen');
    assert.equal(matchRoom('母亲卧室', cfg.rooms)?.id, 'master');
    assert.equal(matchRoom('主卧门口', cfg.rooms)?.id, 'master');
    for (let i = 0; i < cfg.rooms.length; i++) {
        const a = cfg.rooms[i];
        assert.ok(a.x >= 0 && a.y >= 0 && a.w >= 60 && a.h >= 60);
        for (let j = i + 1; j < cfg.rooms.length; j++) {
            const b = cfg.rooms[j];
            const overlap = !(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y);
            assert.ok(!overlap, `${a.name} 与 ${b.name} 不应重叠`);
        }
    }
});

test('只有主角所在 / 上下文提到的房间才显示，远处背景 NPC 不把地图拉远', () => {
    clearMapLive();
    const state = kitchenState();
    state.hud.chars = [
        { name: '王秀兰', location: '厨房', speech: '离灶台远点儿' }, { name: '王建国', location: '厨房' }, { name: '峰儿', location: '厨房' },
    ];
    state.world = { npcs: [{ name: '刘婶', location: '楼下夜市' }, { name: '小赵', location: '楼下夜市' }] };
    const html = renderHudHomeMap(state, {}, state.hud.widgets[0]);
    assert.equal((html.match(/data-hm-room=/g) || []).length, 1, '只显示当前厨房');
    assert.ok(html.includes('data-hm-room="kitchen"'));
    assert.ok(!html.includes('data-hm-room="market"'));
    assert.ok(html.includes('未标位置') === false, '厨房三个角色都已定位');
    assert.ok((html.match(/hm-bubble/g) || []).length >= 1);
    clearMapLive();
});

test('可见房间最多两间、同屋只展示一间并紧凑铺满（旁白提到楼下夜市也不拉出）', () => {
    clearMapLive();
    const raw = {
        title: '半景大宅',
        rooms: [
            { id: 'living', name: '客厅' }, { id: 'dining', name: '餐厅' }, { id: 'kitchen', name: '厨房' },
            { id: 'master', name: '主卧' }, { id: 'mine', name: '峰儿房间' },
            { id: 'master_bath', name: '主卫' }, { id: 'guest_bath', name: '客卫' }, { id: 'guest', name: '客房' },
            { id: 'study', name: '书房' }, { id: 'market', name: '楼下夜市' }, { id: 'tree', name: '楼下老槐树' },
        ],
        doors: [{ id: 'd1', a: 'kitchen', b: 'living', state: 'open' }],
        peepPoints: [],
    };
    const state = kitchenState({
        active: { location: '厨房', gameTime: { hour: 20, minute: 0 } },
        hud: {
            chars: [
                { name: '王秀兰', location: '厨房' }, { name: '峰儿', location: '厨房' }, { name: '王建国', location: '厨房' },
            ],
            widgets: [{ id: 'hm1', type: 'homemap', homeMapConfig: JSON.stringify(raw) }],
        },
    });
    setMapLive('map-stage-test', {
        narration: '厨房里锅还在咕嘟响，楼下的夜市正热闹，客厅的电视没关。',
        contextText: '厨房 客厅 楼下夜市',
        speeches: { '王秀兰': '小点声。' },
    });
    const html = renderHudHomeMap(state, {}, state.hud.widgets[0]);
    assert.equal((html.match(/data-hm-room=/g) || []).length, 1, '三人都只在厨房，只展示厨房一间');
    assert.ok(html.includes('data-hm-room="kitchen"'));
    assert.ok(!html.includes('data-hm-room="market"'), '旁白提到楼下夜市也不展示');
    assert.ok(!html.includes('data-hm-room="tree"'), '旁白提到楼下老槐树也不展示');
    assert.ok(!html.includes('data-hm-room="living"'), '客厅没人不在当前房，不因正文提到而展示');
    // 单间铺满：viewBox 仅包住这一间标准房（198×135 + 边距），不留远处空档
    assert.match(html, /viewBox="0 0 232 260"/);
    clearMapLive();
});

test('主要角色分处两间远房时只展示这两间并横向紧凑贴合，不留大片空白', () => {
    clearMapLive();
    const raw = {
        title: '半景大宅',
        rooms: [
            { id: 'living', name: '客厅' }, { id: 'dining', name: '餐厅' }, { id: 'kitchen', name: '厨房' },
            { id: 'master', name: '主卧' }, { id: 'mine', name: '峰儿房间' },
            { id: 'master_bath', name: '主卫' }, { id: 'guest_bath', name: '客卫' }, { id: 'guest', name: '客房' },
            { id: 'study', name: '书房' }, { id: 'market', name: '楼下夜市' }, { id: 'tree', name: '楼下老槐树' },
        ],
        doors: [{ id: 'd1', a: 'kitchen', b: 'master', state: 'closed' }],
        peepPoints: [],
    };
    const state = kitchenState({
        active: { location: '厨房', gameTime: { hour: 21, minute: 0 } },
        hud: {
            chars: [
                { name: '王秀兰', location: '主卧' }, { name: '峰儿', location: '厨房' }, { name: '王建国', location: '厨房' },
            ],
            widgets: [{ id: 'hm1', type: 'homemap', homeMapConfig: JSON.stringify(raw) }],
        },
    });
    setMapLive('map-stage-test', { narration: '楼下夜市传来叫卖声。', contextText: '厨房 主卧 楼下夜市' });
    const html = renderHudHomeMap(state, {}, state.hud.widgets[0]);
    assert.equal((html.match(/data-hm-room=/g) || []).length, 2, '只展示厨房和主卧');
    assert.ok(html.includes('data-hm-room="kitchen"') && html.includes('data-hm-room="master"'));
    assert.ok(!html.includes('data-hm-room="market"') && !html.includes('data-hm-room="living"'));
    // 两间标准房横向紧凑：内容宽 198+10+198=406，加 24 边距 = 430
    assert.match(html, /viewBox="0 0 430 260"/);
    const bases = [...html.matchAll(/<rect class="mari-hm-room-base" x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)]
        .map(m => ({ x: Number(m[1]), y: Number(m[2]), w: Number(m[3]) })).sort((a, b) => a.x - b.x);
    assert.equal(bases.length, 2);
    assert.ok(Math.abs(bases[0].y - bases[1].y) < 1, '两间房对齐同一行');
    const gap = bases[1].x - (bases[0].x + bases[0].w);
    assert.ok(gap >= 0 && gap <= 14, `两间房紧贴（间隙 ${gap}），没有原户型的远距离空档`);
    clearMapLive();
});

test('玩家角色档案不重复画成「你 + 峰儿」两个人', () => {
    clearMapLive();
    const state = kitchenState({ playerName: '峰儿' });
    const html = renderHudHomeMap(state, {}, state.hud.widgets[0]);
    const tokens = [...html.matchAll(/<g class="hm-name-tag"[^>]*>[\s\S]*?<text[^>]*>([^<]+)<\/text>/g)].map(m => m[1]);
    assert.deepEqual(tokens.sort(), ['峰儿', '王建国', '王秀兰'].sort());
    clearMapLive();
});

test('双人姿势：按 NTR 配置女前男后直接摆角色小人，带角色动作与抖动，不贴图遮挡', () => {
    clearMapLive();
    const state = kitchenState({ playerName: '峰儿' });
    state.hud.chars = [
        { name: '王秀兰', location: '厨房' }, { name: '峰儿', location: '厨房' },
    ];
    state.hud.widgets = [
        { id: 'hm1', type: 'homemap', homeMapConfig: '' },
        { id: 'ntr1', type: 'ntr_sim', pairA: '王秀兰', pairB: '峰儿', config: { pairA: '王秀兰', pairB: '峰儿' } },
    ];
    setMapLive('map-stage-test', { narration: '他从后面贴着她，两人站在灶台边轻轻晃动。', contextText: '厨房 王秀兰 峰儿' });
    const html = renderHudHomeMap(state, {}, state.hud.widgets[0]);
    const back = (html.match(/<g class="hm-occ[^"]*" data-hm-name="([^"]+)" data-hm-pair-role="back"/) || [])[1];
    const front = (html.match(/<g class="hm-occ[^"]*" data-hm-name="([^"]+)" data-hm-pair-role="front"/) || [])[1];
    assert.equal(front, '王秀兰', '女在前');
    assert.equal(back, '峰儿', '男在后');
    assert.equal((html.match(/data-hm-pair-sticker/g) || []).length, 0);
    assert.ok(html.includes('data-hm-pair-pose="stand_close"'), '默认女前男后站贴');
    assert.ok(html.includes('class="hm-occ-body"'));
    clearMapLive();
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