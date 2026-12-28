// 作息调度台（P3 拆分后的 schedule 模块）纯函数单测：
// 时间换算 / 时间块跨度与跨午夜 / 命中与下一段 / 配置清洗 / 角色占位映射 / 快照偏差与动静。
import test from 'node:test';
import assert from 'node:assert/strict';
import {
    scheduleTimeToMinutes, scheduleMinutesToTime, scheduleGameMinutes,
    normalizeBlock, normalizeScheduleConfig, resolveScheduleCharactersForState,
    SCHEDULE_DEFAULT_CONFIG, SCHEDULE_COLORS,
} from '../src/schedule/model.js';
import {
    blockDuration, blockOccurrences, blockAt, nextBlockStart, scheduleSnapshot,
    scheduleNoiseWord, scheduleDoorLabel,
} from '../src/schedule/runtime.js';

test('时间换算：HH:MM ↔ 分钟，24:00 归一到 1440，非法值返回 NaN', () => {
    assert.equal(scheduleTimeToMinutes('08:30'), 510);
    assert.equal(scheduleTimeToMinutes('8'), 480);
    assert.equal(scheduleTimeToMinutes('24:00'), 1440);
    assert.ok(Number.isNaN(scheduleTimeToMinutes('25:00')));
    assert.ok(Number.isNaN(scheduleTimeToMinutes('')));
    assert.ok(Number.isNaN(scheduleTimeToMinutes('abc')));
    assert.equal(scheduleMinutesToTime(510), '08:30');
    assert.equal(scheduleMinutesToTime(0), '00:00');
    assert.equal(scheduleMinutesToTime(1440), '00:00', '跨天回绕');
    assert.equal(scheduleMinutesToTime(-30), '23:30', '负值回绕');
    assert.equal(scheduleMinutesToTime(59.6), '01:00', '四舍五入到分钟');
});

test('scheduleGameMinutes：按天/时/分算绝对分钟，非法值回落默认（第 1 天 08:00）', () => {
    assert.deepEqual(scheduleGameMinutes({ active: { gameTime: { day: 2, hour: 8, minute: 5 } } }),
        { day: 2, hour: 8, minute: 5, abs: 1440 + 485, time: '08:05' });
    assert.deepEqual(scheduleGameMinutes({}), { day: 1, hour: 8, minute: 0, abs: 480, time: '08:00' });
    assert.deepEqual(scheduleGameMinutes({ active: { gameTime: { day: 0, hour: 99, minute: -5 } } }),
        { day: 1, hour: 23, minute: 0, abs: 1380, time: '23:00' });
});

test('blockDuration：普通时段 / 跨午夜 / 24 小时整段', () => {
    assert.equal(blockDuration({ start: '09:00', end: '11:30' }), 150);
    assert.equal(blockDuration({ start: '23:00', end: '01:00' }), 120, '跨午夜');
    assert.equal(blockDuration({ start: '22:00', end: '24:00' }), 120);
    assert.equal(blockDuration({ start: '08:00', end: '08:00' }), 1440, '起止相同视为整天');
});

test('blockAt：跨午夜时间块在次日凌晨仍命中；enabled=false 的块不参与', () => {
    const night = { id: 'n', start: '23:00', end: '06:00', room: '主卧', action: '睡觉', enabled: true, noise: 0 };
    const off = { id: 'o', start: '00:00', end: '24:00', room: '客厅', action: '待机', enabled: false, noise: 10 };
    const char = { id: 'c', name: '甲', blocks: [night, off] };

    assert.equal(blockAt(char, 1440 + 90).block.id, 'n', '次日 01:30 命中 23:00–06:00');
    assert.equal(blockAt(char, 300).block.id, 'n', '当天 05:00 命中');
    assert.equal(blockAt(char, 360), null, '06:00 结束边界不命中');
    assert.equal(blockAt(char, 1400).block.id, 'n', '23:20 命中');
});

test('blockOccurrences / nextBlockStart：覆盖前后相邻日并给出最近的下一个时段', () => {
    const block = { id: 'b', start: '09:00', end: '10:00', room: '书房', action: '工作', noise: 15 };
    const char = { id: 'c', name: '甲', blocks: [block] };
    const occ = blockOccurrences(block, 1440 + 540 + 10);
    assert.equal(occ.length, 4, 'k = -1..2 共 4 个区间');
    assert.ok(occ.some(o => o.startAbs === 1440 + 540 && o.endAbs === 1440 + 600));

    const now = 1440 + 570;
    assert.equal(blockAt(char, now).block.action, '工作');
    const next = nextBlockStart(char, now);
    assert.ok(next, '有下一段');
    assert.equal(next.startAbs, 1440 + 1440 + 540, '下一段在明天 09:00');
    // 边界：刚好在 10:00 时不在块内，下一段仍是明天 09:00
    assert.equal(blockAt(char, 1440 + 600), null);
    assert.equal(nextBlockStart(char, 1440 + 600).startAbs, 1440 + 1440 + 540);
});

test('normalizeBlock：清洗字段、截断长度、丢弃非法时间，24:00 保留为结束', () => {
    assert.equal(normalizeBlock({ start: 'bad', end: '10:00' }, 0, 'c1'), null);
    assert.equal(normalizeBlock({ start: '24:00', end: '24:00' }, 0, 'c1'), null, '开始于 24:00 的块无意义');
    const nb = normalizeBlock({ start: '7:5', end: '24:00', room: '  bedroom ', action: 'x'.repeat(200), noise: 150, door: 'locked' }, 2, 'c1');
    assert.equal(nb.id, 'c1_b3', '缺省 id 用角色 + 序号');
    assert.equal(nb.start, '07:05');
    assert.equal(nb.end, '24:00');
    assert.equal(nb.room, 'bedroom');
    assert.equal(nb.action.length, 80, '动作截断到 80 字');
    assert.equal(nb.noise, 100, '动静夹到 0..100');
    assert.equal(nb.door, 'locked');
    assert.equal(nb.locked, true, 'locked 门自动标记锁');
    assert.equal(nb.enabled, true);
    assert.equal(normalizeBlock({ start: '08:00', end: '09:00', door: 'bogus' }, 0, 'c1').door, '', '未知门状态清空');
});

test('normalizeScheduleConfig：默认值 / 排序 / 角色上限 / 房间去重 / 非法 JSON 回落默认角色', () => {
    const empty = normalizeScheduleConfig('');
    assert.equal(empty.version, 1);
    assert.equal(empty.stepMinutes, 10);
    assert.equal(empty.autoAdvance, true);
    assert.equal(empty.autoPlace, true);
    assert.equal(empty.lookaheadMinutes, 120);
    assert.equal(empty.mapSource, 'auto');
    assert.ok(Array.isArray(empty.rooms) && empty.rooms.length === 0);

    const cfg = normalizeScheduleConfig(JSON.stringify({
        stepMinutes: 999, lookaheadMinutes: 1, mapSource: 'bad',
        rooms: ['客厅', '客厅', ' 卧室 ', '', 'a'.repeat(80)],
        characters: [
            { id: 'x', name: '甲', color: 'bad', blocks: [{ start: '12:00', end: '13:00' }, { start: '08:00', end: '09:00' }] },
            { id: 'x', name: '乙', blocks: [{ start: '22:00', end: '06:00' }] },
            { name: '' },
        ],
    }));
    assert.equal(cfg.stepMinutes, 240, '步长夹到 1..240');
    assert.equal(cfg.lookaheadMinutes, 10, '前瞻夹到 10..720');
    assert.equal(cfg.mapSource, 'auto', '未知 mapSource 回落 auto');
    assert.deepEqual(cfg.rooms.slice(0, 2), ['客厅', '卧室']);
    assert.equal(cfg.rooms.length, 3, '重复与空房间去掉');
    assert.equal(cfg.rooms[2].length, 40, '房间名截断到 40 字');
    assert.equal(cfg.characters.length, 2, '空名角色被丢弃');
    assert.equal(cfg.characters[0].color, SCHEDULE_COLORS[0], '非法颜色回落调色板');
    assert.notEqual(cfg.characters[0].id, cfg.characters[1].id, '重复 id 自动加后缀区分');
    assert.deepEqual(cfg.characters[0].blocks.map(b => b.start), ['08:00', '12:00'], '块按开始时间排序');
});

test('resolveScheduleCharactersForState：占位角色映射到会话角色，多余占位轨丢弃，多角色继续补轨', () => {
    const cfg = normalizeScheduleConfig(SCHEDULE_DEFAULT_CONFIG);
    const state = { playerName: '玩家', hud: { chars: [{ name: '甲' }, { name: '乙' }] } };
    const out = resolveScheduleCharactersForState(cfg, state);
    assert.deepEqual(out.characters.map(c => c.name), ['甲', '乙']);
    assert.equal(out.characters[0].id, 'char_1');
    assert.equal(out.characters[0].blocks[0].id, 'char_1_b1', '块 id 随角色重编');

    const solo = resolveScheduleCharactersForState(cfg, { playerName: '玩家', hud: { chars: [{ name: '甲' }] } });
    assert.deepEqual(solo.characters.map(c => c.name), ['甲'], '单角色不留多余占位轨');

    const trio = resolveScheduleCharactersForState(cfg, { playerName: '玩家', hud: { chars: [{ name: '甲' }, { name: '乙' }, { name: '丙' }] } });
    assert.deepEqual(trio.characters.map(c => c.name), ['甲', '乙', '丙']);
    assert.equal(trio.characters[2].blocks.length, trio.characters[1].blocks.length, '第三轨复制模板');
    assert.equal(trio.characters[2].id, 'char_3');
});

test('scheduleSnapshot：在岗 on_track / 位置偏差 deviation / 无位置 unassigned，并汇总下一段与动静', () => {
    const cfg = JSON.stringify({
        stepMinutes: 10, lookaheadMinutes: 60,
        characters: [{
            id: 'c1', name: '甲', color: '#4f8cff',
            blocks: [
                { id: 'b1', start: '08:00', end: '10:00', room: '书房', action: '工作', noise: 20, door: 'closed' },
                { id: 'b2', start: '10:00', end: '11:00', room: '厨房', action: '做饭', noise: 45, door: 'open' },
            ],
        }],
    });
    const widget = { id: 'w1', type: 'schedule', scheduleConfig: cfg, scheduleRuntime: { deviations: [] } };
    const state = {
        active: { gameTime: { day: 1, hour: 8, minute: 30 } },
        hud: { chars: [{ name: '甲', location: '书房', present: true }] },
    };

    const onTrack = scheduleSnapshot(state, widget);
    const c1 = onTrack.chars[0];
    assert.equal(c1.status, 'on_track');
    assert.equal(c1.block.id, 'b1');
    assert.equal(c1.deviation, null);
    assert.equal(onTrack.deviations.length, 0);
    assert.equal(onTrack.timeText, '第1天 08:30');
    assert.equal(onTrack.maxNoise, 20);
    assert.deepEqual(onTrack.roomNoise, { '书房': 20 });
    assert.equal(onTrack.upcoming.length, 0, '下一段在 90 分钟后（08:30 → 10:00），超出 60 分钟前瞻所以不列');
    assert.equal(onTrack.minUpcoming, null);
    assert.deepEqual(onTrack.presentNames, ['甲']);

    // 09:30 → 下一段 10:00 在 30 分钟前瞻内
    state.active.gameTime = { day: 1, hour: 9, minute: 30 };
    const soon = scheduleSnapshot(state, widget);
    assert.equal(soon.upcoming.length, 1);
    assert.equal(soon.upcoming[0].inMinutes, 30);
    assert.equal(soon.upcoming[0].room, '厨房');
    assert.equal(soon.minUpcoming, 30);

    // 实际在厨房 → 偏差
    state.hud.chars[0].location = '厨房';
    const dev = scheduleSnapshot(state, widget);
    assert.equal(dev.chars[0].status, 'deviation');
    assert.equal(dev.chars[0].deviation.expected, '书房');
    assert.equal(dev.chars[0].deviation.actual, '厨房');
    assert.equal(dev.deviations.length, 1);
    assert.ok(dev.chars[0].deviation.reason.includes('书房'));

    // 忽略列表里的偏差不报
    const ignored = JSON.parse(JSON.stringify(widget));
    ignored.scheduleRuntime.ignored = ['c1@b1|厨房'];
    assert.equal(scheduleSnapshot(state, ignored).deviations.length, 0);

    // 位置未记录 → unassigned（不算偏差）
    state.hud.chars[0].location = '';
    const un = scheduleSnapshot(state, widget);
    assert.equal(un.chars[0].status, 'unassigned');
    assert.equal(un.deviations.length, 0);
});

test('scheduleNoiseWord / scheduleDoorLabel 文案分档', () => {
    assert.equal(scheduleNoiseWord(0), '几乎无声');
    assert.equal(scheduleNoiseWord(8), '几乎无声');
    assert.equal(scheduleNoiseWord(9), '轻微');
    assert.equal(scheduleNoiseWord(20), '轻微');
    assert.equal(scheduleNoiseWord(40), '中等');
    assert.equal(scheduleNoiseWord(65), '明显');
    assert.equal(scheduleNoiseWord(66), '很吵');
    assert.equal(scheduleDoorLabel('open', false), '门开着');
    assert.equal(scheduleDoorLabel('ajar', false), '门虚掩');
    assert.equal(scheduleDoorLabel('closed', false), '门关着');
    assert.equal(scheduleDoorLabel('closed', true), '门锁着');
    assert.equal(scheduleDoorLabel('', false), '门状态未记');
});
