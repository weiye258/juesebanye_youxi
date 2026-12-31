import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHubController } from '../src/hub/controller.js';
import { runFeatureHooks, __resetFeatures } from '../src/core/features.js';

function memStorage() {
    const m = new Map();
    return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) };
}

function setupHarness({ rawChat = [], chatKey = 'c1' } = {}) {
    __resetFeatures();
    const handlers = {};
    let saved = 0;
    const bridge = {
        init: async () => true,
        chatKey: () => chatKey,
        legacyChatKeys: () => [],
        rawChat: () => rawChat,
        saveChat: () => { saved++; return true; },
        setPromptRules: () => {},
        getContext: () => ({ name1: '玩家' }),
        on: (ev, cb) => { handlers[ev] = cb; },
        chatMessages: () => [],
        chatCharNames: () => ['林晚'],
    };
    const uiStub = {
        mounted: false, opened: false, flashed: [],
        setHostEnabled() {}, setSettingsHook() {}, startObserver() {},
        mount() { this.mounted = true; return true; },
        refresh() {}, hideTagsNow() {},
        open() { this.opened = true; }, close() {}, destroy() {},
        flashApplied(a) { this.flashed.push(...a); },
        isOpen() { return this.opened; },
    };
    const storage = memStorage();
    const ctrl = createHubController({
        getHostEnabled: () => true,
        storage,
        doc: null,
        win: null,
        createBridgeFn: () => bridge,
        createUiFn: () => uiStub,
    });
    return { ctrl, uiStub, rawChat, getSaved: () => saved };
}

test('beforePrompt：无档案也注入协议与当前角色初始档案，统一 chatKey，syncToAI=false 时不注入', async () => {
    const h = setupHarness({ chatKey: 'group:42' });
    await h.ctrl.boot();
    const chat = [{ role: 'user', content: '你好' }];
    await runFeatureHooks('beforePrompt', { chat, chatId: 'some-other-file-id' });
    const sys = chat.find(m => m && m._mari === 'hub');
    assert.ok(sys, '无档案时也注入了 hub 协议');
    assert.ok(sys.content.includes('王秀兰') === false);
    assert.ok(sys.content.includes('角色：'), '包含当前角色状态标签');
    assert.equal(h.ctrl.getSettings().syncToAI, true);

    // 当前聊天已被 activeStateLine 自动建档（取聊天默认角色前，可显式设置）
    h.ctrl.setSetting('syncToAI', false);
    const chat2 = [{ role: 'user', content: '再来' }];
    await runFeatureHooks('beforePrompt', { chat: chat2, chatId: 'other' });
    assert.ok(!chat2.some(m => m && m._mari === 'hub'), '关闭 syncToAI 不注入');
    h.ctrl.destroy();
});

test('reconcileChat：同一标签重复触发只加一次；落盘 extra 后模拟刷新不重加', async () => {
    const now = new Date().toISOString();
    const rawChat = [{ name: '林晚', is_user: false, is_system: false, mes: '她靠近了。\n[秘语｜角色：林晚｜心动+4 情欲+3]', send_date: now }];
    const h = setupHarness({ rawChat, chatKey: 'c1' });
    await h.ctrl.boot();
    const { engine } = h.ctrl._debug();

    h.ctrl.reconcileChat();
    const after1 = engine.snapshot('c1').profiles.find(p => p.name === '林晚');
    assert.equal(after1.stats.heart, 24, '初始 20 + 4');

    // 连续多次事件/扫描（模拟 RENDERED、延迟复查、刷新触发）
    for (let i = 0; i < 5; i++) h.ctrl.reconcileChat();
    const afterMany = engine.snapshot('c1').profiles.find(p => p.name === '林晚');
    assert.equal(afterMany.stats.heart, 24, '重复扫描不会重复加');
    assert.equal(afterMany.stats.desire, 3);

    // 消息对象里的 extra.yyhubSeen 已持久化（即便换一个全新 localStorage 重载聊天，也不会因重渲染重复加分）
    assert.ok(Array.isArray(rawChat[0].extra.yyhubSeen) && rawChat[0].extra.yyhubSeen.length > 0, '消费收据已写入消息 extra');
    const freshStorage = memStorage();
    const bridge = {
        init: async () => true, chatKey: () => 'c1', legacyChatKeys: () => [], rawChat: () => rawChat,
        saveChat: () => true, setPromptRules: () => {}, getContext: () => ({ name1: '玩家' }), on: () => {},
        chatMessages: () => [], chatCharNames: () => ['林晚'],
    };
    const uiStub = { setHostEnabled() {}, setSettingsHook() {}, startObserver() {}, mount: () => true, refresh() {}, hideTagsNow() {}, open() {}, destroy() {}, flashApplied() {} };
    const ctrl2 = createHubController({ getHostEnabled: () => true, storage: freshStorage, doc: null, win: null, createBridgeFn: () => bridge, createUiFn: () => uiStub });
    await ctrl2.boot();
    ctrl2.reconcileChat();
    assert.equal(ctrl2._debug().engine.snapshot('c1').profiles.length, 0, '已有消费收据的历史标签不会因重新加载被重加');
    ctrl2.destroy();
    h.ctrl.destroy();
});

test('首次基线保护：历史多条旧增量不会被重算，只有近期最后一条补消费', async () => {
    const oldDate = new Date(Date.now() - 3600 * 1000).toISOString();
    const recent = new Date().toISOString();
    const rawChat = [
        { name: '林晚', is_user: false, mes: '旧1\n[秘语｜角色：林晚｜心动+10]', send_date: oldDate },
        { name: '林晚', is_user: false, mes: '旧2\n[秘语｜角色：林晚｜心动+10]', send_date: oldDate },
        { name: '林晚', is_user: false, mes: '最新\n[秘语｜角色：林晚｜心动+5]', send_date: recent },
    ];
    const h = setupHarness({ rawChat, chatKey: 'c-baseline' });
    await h.ctrl.boot();
    h.ctrl.reconcileChat();
    const prof = h.ctrl._debug().engine.snapshot('c-baseline').profiles.find(p => p.name === '林晚');
    assert.equal(prof.stats.heart, 25, '只补最后一条近期 +5，不补历史两条 +10');
    h.ctrl.destroy();
});
