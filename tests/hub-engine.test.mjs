import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../src/hub/store.js';
import { createEngine, reviewId } from '../src/hub/engine.js';
import { parseSecretTags, buildStateTag } from '../src/hub/tag.js';

function memStorage() {
    const m = new Map();
    return {
        map: m,
        getItem: (k) => (m.has(k) ? m.get(k) : null),
        setItem: (k, v) => { m.set(k, String(v)); },
    };
}

function setup(now = () => 1000) {
    const storage = memStorage();
    const store = createStore(storage);
    const engine = createEngine({ store, now });
    return { storage, store, engine };
}

test('snapshot：初始空数据 + 默认设置', () => {
    const { engine } = setup();
    const s = engine.snapshot('chat-a');
    assert.equal(s.chatKey, 'chat-a');
    assert.equal(s.activeChar, '');
    assert.equal(s.activeProfile, null);
    assert.deepEqual(s.profiles, []);
    assert.equal(s.activeScene, null);
    assert.equal(s.scenes.length, 3, '3 张内置情景');
    assert.equal(s.phrases.length, 8, '8 条内置短语');
    assert.deepEqual(s.reviews, []);
    assert.equal(s.settings.enabled, true);
    assert.equal(s.settings.syncToAI, true);
    assert.equal(s.settings.hideTags, true);
    assert.ok(s.settings.rulesPrompt.includes('秘语 Hub'), '默认带一份可编辑的档案协议提示词');
});

test('角色与数值：修改会落盘，新建引擎读回仍在；不同聊天互相独立', () => {
    const storage = memStorage();
    const store = createStore(storage);
    const e1 = createEngine({ store, now: () => 5 });
    e1.ensureChar('chat-a', '林晚');
    e1.setActiveChar('chat-a', '林晚');
    const r = e1.setStat('chat-a', '林晚', 'heart', 60);
    assert.equal(r.delta, 40);
    e1.stepStat('chat-a', '林晚', 'desire', 5);
    e1.setStage('chat-a', '林晚', 3);
    e1.stepStage('chat-a', '林晚', -1);
    e1.addTag('chat-a', '林晚', 'prefer', '被叫名字');
    e1.setNote('chat-a', '林晚', '备注');

    const e2 = createEngine({ store: createStore(storage) });
    const s = e2.snapshot('chat-a');
    assert.equal(s.activeChar, '林晚');
    assert.equal(s.activeProfile.stage, 2);
    assert.equal(s.activeProfile.stats.heart, 60);
    assert.equal(s.activeProfile.stats.desire, 5);
    assert.deepEqual(s.activeProfile.tags.prefer, ['被叫名字']);
    assert.equal(s.activeProfile.note, '备注');
    // 另一个聊天没有档案
    assert.deepEqual(e2.snapshot('chat-b').profiles, []);
    // snapshot 的 activeChar 如果不在档案里则回退到第一个
    e2.setActiveChar('chat-a', '不存在的人');
    assert.equal(e2.snapshot('chat-a').activeChar, '林晚');
});

test('removeChar：移除当前角色后 activeChar 切到别人', () => {
    const { engine } = setup();
    engine.ensureChar('c', '甲');
    engine.ensureChar('c', '乙');
    engine.setActiveChar('c', '甲');
    assert.equal(engine.removeChar('c', '甲'), true);
    const s = engine.snapshot('c');
    assert.equal(s.activeChar, '乙');
    assert.equal(s.profiles.length, 1);
    assert.equal(engine.removeChar('c', '甲'), false);
});

test('applyTagText：解析 AI 回复标签 → 更新数值/阶段/标签；缺角色名用 fallback；自动建新档案', () => {
    const { engine } = setup(() => 777);
    engine.setActiveChar('c', '林晚');
    const ai = '她轻轻靠了过来。\n[秘语｜角色：林晚｜阶段：暧昧｜心动+4 情欲+6 羞耻-2 戒备+1｜标签：偏好:被叫名字]';
    const res = engine.applyTagText('c', ai, '');
    assert.equal(res.tags, 1);
    assert.equal(res.applied.length, 1);
    assert.equal(res.applied[0].char, '林晚');
    assert.deepEqual(res.applied[0].summary.stats, { heart: 4, desire: 6, shame: -2, guard: 1 });
    const p = engine.snapshot('c').activeProfile;
    assert.equal(p.stage, 2);
    assert.equal(p.stats.heart, 24);
    assert.equal(p.updatedAt, 777);

    // fallback 角色名（标签里没有角色）
    const res2 = engine.applyTagText('c', '[秘语｜阶段：亲密｜心动+1]', '阿青');
    assert.equal(res2.applied[0].char, '阿青');
    assert.equal(engine.snapshot('c').profiles.find(x => x.name === '阿青').stage, 3);

    // 没有标签：原样无事
    const res3 = engine.applyTagText('c', '普通的回复，没有任何标签。', '林晚');
    assert.deepEqual(res3, { tags: 0, applied: [] });
});

test('applyTagText：无变化不发摘要；一条回复多标签都处理', () => {
    const { engine } = setup();
    engine.setActiveChar('c', '林晚');
    const noop = engine.applyTagText('c', '[秘语｜角色：林晚｜阶段：陌生｜心动+0]', '');
    assert.equal(noop.tags, 1);
    assert.deepEqual(noop.applied, []);
    const multi = engine.applyTagText('c', '[秘语｜角色：林晚｜心动+1] 和 [秘语｜角色：阿青｜情欲+2]', '');
    assert.equal(multi.tags, 2);
    assert.equal(multi.applied.length, 2);
    assert.equal(engine.snapshot('c').profiles.length, 2);
});

test('composeOutgoing：附带状态标签、情景、开关与已有标签保护', () => {
    const { engine } = setup();
    engine.setActiveChar('c', '林晚');
    engine.ensureChar('c', '林晚');
    engine.setStat('c', '林晚', 'heart', 62);
    engine.setStat('c', '林晚', 'desire', 40);
    engine.setStat('c', '林晚', 'shame', 25);
    engine.setStat('c', '林晚', 'guard', 30);
    engine.addTag('c', '林晚', 'sensitive', '耳后');

    const out = engine.composeOutgoing('c', '我靠近她。', { withTag: true });
    assert.equal(out.tagged, true);
    assert.ok(out.text.startsWith('我靠近她。\n[秘语｜角色：林晚｜阶段：陌生'));
    assert.ok(out.text.includes('心动62 情欲40 羞耻25 戒备30'));
    assert.ok(out.text.includes('标签：敏感点:耳后'));
    const [tag] = parseSecretTags(out.text);
    assert.equal(tag.char, '林晚');

    // 激活情景 → 标签带「场景」
    engine.setActiveScene('c', 'scene_study');
    const withScene = engine.composeOutgoing('c', '我靠近她。', { withTag: true });
    assert.ok(withScene.text.includes('场景：深夜书房 · 独处（书房／深夜；只开一盏台灯，门虚掩着；空气很安静，彼此都能听见呼吸）'));

    // withTag=false 或全局 syncToAI 关闭 → 不带标签
    assert.equal(engine.composeOutgoing('c', '我靠近她。', { withTag: false }).text, '我靠近她。');
    engine.setSetting('syncToAI', false);
    const noSync = engine.composeOutgoing('c', '我靠近她。', { withTag: true });
    assert.equal(noSync.tagged, false);
    assert.equal(noSync.text, '我靠近她。');
    engine.setSetting('syncToAI', true);

    // 文本里已经有标签就不重复加
    const manual = engine.composeOutgoing('c', '我在她耳边说话。\n[秘语｜角色：林晚｜心动+1]', { withTag: true });
    assert.equal(manual.text, '我在她耳边说话。\n[秘语｜角色：林晚｜心动+1]');
    assert.equal(manual.tagged, true);

    // 空文本
    assert.deepEqual(engine.composeOutgoing('c', '   ', { withTag: true }), { text: '', tagged: false });

    // 没有档案 → 不附带
    assert.equal(engine.composeOutgoing('别的聊天', '你好', { withTag: true }).text, '你好');
});

test('rulesText：可自定义档案协议提示词，setSetting 保持字符串类型', () => {
    const { engine } = setup();
    const chatKey = 'chat-rules';
    engine.ensureChar(chatKey, '林晚');
    engine.setActiveChar(chatKey, '林晚');
    assert.equal(engine.setSetting('rulesPrompt', '自定义协议：{{who}}角色={{activeName}}'), true);
    assert.equal(engine.getSettings().rulesPrompt, '自定义协议：{{who}}角色={{activeName}}');
    assert.equal(engine.rulesText(chatKey), '自定义协议：玩家当前正在互动的角色是「林晚」。角色=林晚');
});

test('rulesText：同步开启时无档案也输出协议（防冷启动死循环）；关闭 syncToAI 才不输出', () => {
    const { engine } = setup();
    const txt0 = engine.rulesText('c');
    assert.ok(txt0.includes('秘语 Hub'));
    engine.setActiveChar('c', '林晚');
    engine.ensureChar('c', '林晚');
    const txt = engine.rulesText('c');
    assert.ok(txt.includes('林晚'));
    assert.ok(txt.includes('[秘语｜角色：X｜阶段：阶段名'));
    engine.setSetting('syncToAI', false);
    assert.equal(engine.rulesText('c'), '');
    assert.equal(engine.activeStateLine('c'), '');
});

test('activeStateLine 与 mergeChatBucket：无档案自动建档并给状态标签；旧桶迁移合并且不重复', () => {
    const { engine } = setup();
    const line = engine.activeStateLine('new-chat', '王秀兰');
    assert.ok(line.includes('[秘语｜角色：王秀兰｜'));
    assert.equal(engine.snapshot('new-chat').activeChar, '王秀兰');

    engine.setStat('old-key', '王秀兰', 'heart', 88);
    engine.ensureChar('old-key', '王建国');
    engine.setActiveChar('old-key', '王建国');
    assert.ok(engine.mergeChatBucket('old-key', 'new-chat'));
    assert.equal(engine.mergeChatBucket('old-key', 'new-chat'), false, '旧桶删除后第二次迁移不再触发');
    const s = engine.snapshot('new-chat');
    assert.equal(s.activeChar, '王秀兰', '目标桶已有 activeChar 不被旧桶覆盖');
    assert.equal(s.profiles.find(p => p.name === '王秀兰').stats.heart, 88, '旧桶角色档案保留');
    assert.ok(s.profiles.some(p => p.name === '王建国'), '旧桶独有角色合并进来');
});

test('多实例并发写同一 localStorage 不互相覆盖对方新增角色', () => {
    const mem = new Map();
    const storage = { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) };
    const store = createStore(storage);
    const e1 = createEngine({ store });
    const e2 = createEngine({ store });
    e1.ensureChar('c', '角色甲');
    e2.ensureChar('c', '角色乙');
    assert.ok(e1.snapshot('c').profiles.some(p => p.name === '角色甲') && e1.snapshot('c').profiles.some(p => p.name === '角色乙'));
});

test('情景卡：内置 + 自定义增改删；激活 / 取消 / 删除激活项自动清空', () => {
    const { engine } = setup();
    engine.setActiveChar('c', '林晚');
    engine.ensureChar('c', '林晚');
    engine.toggleScene('c', 'scene_study');
    assert.equal(engine.snapshot('c').activeScene.id, 'scene_study');
    assert.ok(engine.composeOutgoing('c', '行动', { withTag: true }).text.includes('场景：'));
    engine.toggleScene('c', 'scene_study');
    assert.equal(engine.snapshot('c').activeScene, null);

    const added = engine.saveScene({ icon: '🌊', title: '海边', place: '沙滩', time: '黄昏', atmo: '浪声很近', start: '脚边是湿沙' });
    assert.ok(added && added.id.startsWith('scene_'));
    assert.equal(epoch(added.id), true);
    assert.equal(engine.sceneList().length, 4);
    assert.equal(engine.snapshot('c').scenes.length, 4);
    // 更新
    const upd = engine.saveScene({ id: added.id, title: '海边 · 深夜', place: '沙滩', time: '深夜' });
    assert.equal(upd.id, added.id);
    assert.equal(engine.sceneList().length, 4);
    assert.equal(engine.findScene(added.id).title, '海边 · 深夜');
    // 无效返回 null
    assert.equal(engine.saveScene({ title: '  ' }), null);
    // 删除激活项 → 激活状态被清空
    engine.setActiveScene('c', added.id);
    assert.equal(engine.removeScene(added.id), true);
    assert.equal(engine.snapshot('c').activeScene, null);
    assert.equal(engine.removeScene('scene_not_exist'), false);
    // 设不存在的场景 → 空
    assert.equal(engine.setActiveScene('c', 'scene_not_exist'), '');
});

function epoch(id) { return typeof id === 'string' && id.length > 6; }

test('意图短语：内置 8 条 + 自定义增删', () => {
    const { engine } = setup();
    const added = engine.addPhrase({ icon: '🔥', label: '贴近', text: '我贴近{{char}}，气息落在耳边。' });
    assert.ok(added && added.id.startsWith('ph_'));
    assert.equal(engine.phraseList().length, 9);
    assert.equal(engine.addPhrase({ text: '   ' }), null);
    assert.equal(engine.removePhrase(added.id), true);
    assert.equal(engine.removePhrase(added.id), false);
    assert.equal(engine.phraseList().length, 8);
});

test('回顾收藏：toggleReview / isStarred / removeReview；存去标签后的文本', () => {
    const { engine } = setup(() => 500);
    const msg = { mesid: 3, char: '林晚', text: '她笑了。\n[秘语｜角色：林晚｜心动+2]' };
    assert.equal(engine.isStarred('c', msg), false);
    const r1 = engine.toggleReview('c', msg);
    assert.equal(r1.starred, true);
    assert.equal(r1.id, reviewId('林晚', msg.text));
    assert.equal(engine.isStarred('c', msg), true);
    const rev = engine.snapshot('c').reviews[0];
    assert.equal(rev.mesid, 3);
    assert.equal(rev.char, '林晚');
    assert.equal(rev.text, '她笑了。', '收藏文本去掉了秘语标签');
    assert.equal(rev.ts, 500);
    const r2 = engine.toggleReview('c', msg);
    assert.equal(r2.starred, false);
    assert.equal(engine.snapshot('c').reviews.length, 0);
    engine.toggleReview('c', msg);
    assert.equal(engine.removeReview('c', r1.id), true);
    assert.equal(engine.removeReview('c', r1.id), false);
});

test('设置 / 清空 / 导出导入', () => {
    const { engine } = setup();
    assert.equal(engine.setSetting('syncToAI', false), true);
    assert.equal(engine.setSetting('不存在', true), false);
    assert.equal(engine.getSettings().syncToAI, false);

    engine.setActiveChar('c', '林晚');
    engine.ensureChar('c', '林晚');
    engine.setStat('c', '林晚', 'heart', 70);
    engine.toggleReview('c', { mesid: 1, char: '林晚', text: '高光' });
    const json = engine.exportJson();
    const exported = JSON.parse(json);
    assert.equal(exported.chats.c.profiles['林晚'].stats.heart, 70);
    assert.equal(exported.chats.c.reviews.length, 1);

    // 清空聊天
    engine.clearChat('c');
    assert.deepEqual(engine.snapshot('c').profiles, []);
    assert.equal(engine.snapshot('c').reviews.length, 0);

    // 导入还原
    const imp = engine.importJson(json);
    assert.deepEqual(imp, { ok: true });
    assert.equal(engine.snapshot('c').profiles[0].stats.heart, 70);
    assert.equal(engine.getSettings().syncToAI, false);

    // 导入失败情形
    assert.equal(engine.importJson('不是 json').ok, false);
    assert.equal(engine.importJson('{"foo":1}').ok, false);
    assert.equal(engine.importJson('[1,2,3]').ok, false);
});

test('快照会对存储里的坏档案做归一化', () => {
    const { engine } = setup();
    engine.importJson(JSON.stringify({
        v: 1,
        settings: {},
        chats: {
            c: {
                activeChar: '林晚',
                profiles: { 林晚: { name: '林晚', stage: 99, stats: { heart: 999, desire: 'x' }, tags: { prefer: ['a', 'a'] } } },
                reviews: [],
                activeSceneId: '',
            },
        },
    }));
    const p = engine.snapshot('c').activeProfile;
    assert.equal(p.stage, 4);
    assert.equal(p.stats.heart, 100);
    assert.equal(p.stats.desire, 0);
    assert.deepEqual(p.tags.prefer, ['a']);
    assert.deepEqual(Object.keys(p.tags), ['sensitive', 'prefer', 'taboo', 'outfit', 'other']);
});

test('buildStateTag 与 composeOutgoing 的输出能被解析器完整读回', () => {
    const { engine } = setup();
    engine.setActiveChar('c', '林晚');
    engine.ensureChar('c', '林晚');
    engine.setStage('c', '林晚', 2);
    engine.setStat('c', '林晚', 'heart', 62);
    engine.addTag('c', '林晚', 'prefer', '被叫名字');
    engine.setActiveScene('c', 'scene_hotel');
    const out = engine.composeOutgoing('c', '我坐到了床边。', { withTag: true });
    const [tag] = parseSecretTags(out.text);
    assert.equal(tag.char, '林晚');
    assert.equal(tag.stage, 2);
    assert.deepEqual(tag.stats.find(x => x.key === 'heart'), { key: 'heart', op: 'set', value: 62 });
    assert.deepEqual(tag.labels, [{ kind: 'prefer', text: '被叫名字' }]);
    assert.ok(tag.scene.includes('出差合住'));
    assert.ok(out.text.includes(buildStateTag(engine.snapshot('c').activeProfile, { sceneText: tag.scene })));
});
