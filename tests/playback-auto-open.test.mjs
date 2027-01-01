// 新回复处理后不要绕过统一的全屏判定直接弹回游戏界面：
// 扮演模式默认走普通页面、玩家退出过全屏等情况都必须由 index.syncGameScreen 决定。
import test from 'node:test';
import assert from 'node:assert/strict';
import { createPlayback } from '../src/gameui/playback.js';

test('onMessageProcessed: 新回复后只调用统一 syncGameScreen，不直接 setOpen(true)', () => {
    const calls = { syncGame: 0, setOpen: 0 };
    const gs = {
        handlers: {
            syncGameScreen: () => { calls.syncGame++; },
            isStartScreenOpen: () => false,
        },
        getSettings: () => ({ gameScreen: true }),
        getState: () => ({ mode: 'roleplay', chatId: 'c1' }),
        getChat: () => [],
        root: null, els: {}, opened: false, lastState: null, segments: [], activeIndex: 0,
    };
    const pb = createPlayback(gs, {
        closePop() {},
        setOpen() { calls.setOpen++; },
        refreshMap() {},
    });
    pb.onMessageProcessed('c1');
    assert.deepEqual(calls, { syncGame: 1, setOpen: 0 });
});
