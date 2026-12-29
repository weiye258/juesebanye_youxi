import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore, defaultData, normalizeData, STORE_KEY, emptyChatBucket } from '../src/hub/store.js';

function memStorage() {
    const m = new Map();
    return {
        map: m,
        getItem: (k) => (m.has(k) ? m.get(k) : null),
        setItem: (k, v) => { m.set(k, String(v)); },
        removeItem: (k) => { m.delete(k); },
    };
}

test('createStore：空环境返回默认数据', () => {
    const st = memStorage();
    const store = createStore(st);
    const d = store.read();
    assert.deepEqual(d, defaultData());
    assert.equal(d.v, 1);
    assert.equal(d.settings.enabled, true);
    assert.equal(d.settings.syncToAI, true);
    assert.equal(d.settings.hideTags, true);
    assert.ok(d.settings.rulesPrompt.includes('[秘语｜角色：X'), '默认档案协议提示词可编辑落盘');
    assert.deepEqual(d.chats, {});
});

test('createStore：写入后读回一致', () => {
    const st = memStorage();
    const store = createStore(st);
    const d = store.read();
    d.settings.syncToAI = false;
    d.scenes.push({ id: 'scene_x', icon: '🌊', title: '海边', place: '沙滩', time: '黄昏', atmo: '', start: '', builtin: false });
    assert.equal(store.write(d), true);
    const back = store.read();
    assert.equal(back.settings.syncToAI, false);
    assert.equal(back.scenes.length, 1);
    assert.equal(back.scenes[0].title, '海边');
    assert.ok(st.map.has(STORE_KEY));
});

test('createStore：坏 JSON 不崩，原文另存到 _corrupt 并回到默认数据', () => {
    const st = memStorage();
    st.setItem(STORE_KEY, '{不是合法的 json');
    const store = createStore(st);
    const d = store.read();
    assert.deepEqual(d, defaultData());
    assert.equal(st.getItem(STORE_KEY + '_corrupt'), '{不是合法的 json');
});

test('createStore：storage 抛异常时安全降级', () => {
    const broken = {
        getItem() { throw new Error('denied'); },
        setItem() { throw new Error('quota'); },
    };
    const store = createStore(broken);
    assert.deepEqual(store.read(), defaultData());
    assert.equal(store.write(defaultData()), false);
    const store2 = createStore(null);
    assert.deepEqual(store2.read(), defaultData());
    assert.equal(store2.write(defaultData()), false);
});

test('normalizeData：字段缺失/错类型全部兜住', () => {
    const d = normalizeData({
        settings: { enabled: false, syncToAI: 'x', hideTags: 0 },
        scenes: [{ title: '' }, null, { title: '有效', place: '书房', extra: '丢弃' }],
        phrases: [{ text: '' }, 'bad', { label: '靠近', text: '我靠近{{char}}' }],
        chats: {
            'chat-a': { activeChar: '林晚', activeSceneId: 'scene_study', profiles: { 林晚: { name: '林晚', stage: 2 } }, reviews: [{ id: 'rv_1', text: 'a' }, { noid: 1 }, 'x'] },
            'chat-b': '不是对象',
        },
    });
    assert.equal(d.settings.enabled, false);
    assert.equal(d.settings.syncToAI, true, '非 false 的值按默认 true');
    assert.equal(d.settings.hideTags, true);
    assert.equal(d.scenes.length, 1);
    assert.equal(d.scenes[0].title, '有效');
    assert.equal(d.scenes[0].extra, undefined);
    assert.equal(d.phrases.length, 1);
    assert.equal(d.phrases[0].label, '靠近');
    assert.equal(Object.keys(d.chats).length, 1);
    assert.equal(d.chats['chat-a'].activeChar, '林晚');
    assert.equal(d.chats['chat-a'].reviews.length, 1);
    assert.equal(d.chats['chat-a'].reviews[0].id, 'rv_1');
    assert.deepEqual(emptyChatBucket(), { activeChar: '', activeSceneId: '', profiles: {}, reviews: [] });
});
