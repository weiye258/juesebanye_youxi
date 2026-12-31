// 开局画面误弹修复：旧存档 phase 缺省不再当作 ready；开局画面必须匹配当前聊天且未游玩过
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startPhaseOf, startScreenAllowed } from '../src/domains/start-guard.js';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const stateUtil = require(path.resolve(__dirname, '../server-plugin/engine/state.js'));
const { publicSummary } = require(path.resolve(__dirname, '../server-plugin/routes/summary.js'));

function legacyGameState(chatId) {
    const st = stateUtil.defaultState(chatId);
    st.mode = 'game';
    st.phase = '';
    st.startClaimed = false;
    st.world.name = '';
    st.active.turnNumber = 0;
    return st;
}

test('旧主持模式存档缺 phase：状态摘要与前端都不再判成 ready，不会弹「未命名世界」', () => {
    const st = legacyGameState('王秀兰 - 2026-12-25@21h03m37s823ms');
    const pub = publicSummary(st);
    assert.equal(pub.phase, 'active');
    assert.equal(startPhaseOf(pub), 'active');
    const ok = startScreenAllowed({
        enabled: true, openingBusy: false, state: pub,
        chatId: '王秀兰 - 2026-12-25@21h03m37s823ms', dismissed: new Set(),
        chat: [{ chat_metadata: {} }],
    });
    assert.equal(ok, false);
});

test('显式 setup / ready 仍正常弹出；必须匹配当前聊天且没有玩家发言', () => {
    const base = stateUtil.defaultState('chat-A');
    base.mode = 'game';
    base.world.name = '测试世界';
    const ready = publicSummary(Object.assign({}, base, { phase: 'ready' }));
    assert.equal(ready.phase, 'ready');
    const allow = (over) => startScreenAllowed(Object.assign({
        enabled: true, openingBusy: false, state: ready, chatId: 'chat-A', dismissed: new Set(), chat: [],
    }, over || {}));
    assert.equal(allow(), true, '匹配当前聊天的新档 ready 应弹开局画面');
    assert.equal(allow({ state: ready, chatId: 'chat-B' }), false, '别的聊天的状态不能弹到当前聊天上');
    assert.equal(allow({ chat: [{ is_user: false, mes: '角色问候' }] }), true, '只有角色开场白还不算游玩过');
    assert.equal(allow({ chat: [{ is_user: true, mes: '我推门进去' }] }), false, '已有玩家发言说明游玩过，不再弹开局画面');
    assert.equal(allow({ dismissed: new Set(['chat-A']) }), false);
    assert.equal(allow({ enabled: false }), false);
    assert.equal(allow({ openingBusy: true }), false);
    const setup = publicSummary(Object.assign({}, base, { phase: 'setup' }));
    assert.equal(allow({ state: setup }), true, 'setup 阶段仍应进入世界准备页');
});
