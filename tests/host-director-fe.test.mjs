// 前端下一拍调度共用判定：动态配角与地图检测，与服务端提示词逻辑保持一致
import test from 'node:test';
import assert from 'node:assert/strict';
import { hostDirectorIsSupport, hostDirectorDetectedActors } from '../src/domains/host-director.js';

test('hostDirectorIsSupport: 动态配角识别与前端下拉分组一致', () => {
    const state = {
        playerName: '峰儿',
        roster: { isGroup: true, members: [{ name: '王建国' }] },
        hud: { chars: [{ name: '王建国', present: true }, { name: '刘婶', present: true, location: '厨房' }] },
    };
    const cfg = { mainHostName: '主主持', supportHostName: '配角主持', supportScope: '', charCamps: { 王建国: '主阵营' } };
    assert.equal(hostDirectorIsSupport(cfg, '刘婶', state), true);
    assert.equal(hostDirectorIsSupport(cfg, '王建国', state), false);
    assert.equal(hostDirectorIsSupport(cfg, '峰儿', state), false);
    assert.equal(hostDirectorIsSupport(cfg, '旁白', state), false);
    const detected = hostDirectorDetectedActors(state, cfg);
    assert.ok(detected.some(a => a.name === '刘婶' && a.room === '厨房'));
    assert.ok(!detected.some(a => a.name === '王建国'));
    cfg.supportDynamic = false;
    assert.equal(hostDirectorIsSupport(cfg, '刘婶', state), false);
    assert.equal(hostDirectorDetectedActors(state, cfg).length, 0);
});
