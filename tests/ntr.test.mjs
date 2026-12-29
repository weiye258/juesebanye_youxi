// NTR 情景插件单测（已并入主持 + 地图系统）：
// 1) 配置只在控件 config 里归一化，默认从游戏角色推断观察者 / 隐秘双方；
// 2) 提示词走标准 HUD 控件通道并按主持人归属过滤；
// 3) [ntr: stat / stage] 由服务端解析并写回控件 config（参与快照）；
// 4) 不再有独立历史过滤 / 独立账本状态。
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import {
    normalizeConfig, resolveRoles, metricRows, summaryLine, stageLabel,
    DEFAULT_PROMPT, DEFAULT_TAG_GUIDE,
} from '../src/ntr/model.js';

const require = createRequire(import.meta.url);
const ntr = require('../server-plugin/engine/ntr.js');
const hud = require('../server-plugin/engine/hud.js');
const prompts = require('../server-plugin/engine/prompts.js');
const tags = require('../server-plugin/engine/tags.js');

function sampleGame(extra = {}) {
    return Object.assign({
        chatId: 'test-chat',
        mode: 'game',
        playerName: '峰儿',
        active: { turnNumber: 3, location: '母亲卧室', nextSpeaker: '王秀兰' },
        world: {
            name: '秀儿的欲望',
            locations: [{ name: '家中客厅' }, { name: '母亲卧室' }],
            npcs: [
                { name: '王建国', role: 'antagonist', location: '家中客厅' },
                { name: '刘婶', role: 'neutral', location: '楼下夜市' },
            ],
        },
        roster: { isGroup: true, members: [{ name: '峰儿' }, { name: '王秀兰' }, { name: '王建国' }] },
        hud: {
            chars: [
                { name: '王建国', location: '家中客厅' },
                { name: '王秀兰', location: '母亲卧室' },
            ],
            widgets: [
                {
                    id: 'ntr1', type: 'ntr_sim', label: 'NTR 模拟', icon: '👁', custom: true, kind: 'custom',
                    owner: '', prompt: DEFAULT_PROMPT, config: {},
                },
                {
                    id: 'host_director', type: 'host_director', label: '下一拍调度',
                    config: { hostControl: true, mainHostName: '主主持', supportHostName: '配角主持', supportScope: '王建国', charCamps: { 王建国: '配角阵营', 王秀兰: '主阵营' } },
                },
            ],
        },
    }, extra);
}

test('NTR 配置从游戏角色自动推断观察者 / 隐秘双方，并只保存在控件 config', () => {
    const st = sampleGame();
    const cfg = normalizeConfig({}, st);
    const roles = resolveRoles(st, cfg);
    assert.equal(roles.observer, '王建国', '反派 NPC 自动成为观察者');
    assert.equal(roles.pairA, '峰儿', '玩家默认是隐秘方 A');
    assert.equal(roles.pairB, '王秀兰', '其余登场角色默认是隐秘方 B');
    assert.equal(cfg.version, 2);
    assert.equal(cfg.stage, 'hidden');
    assert.equal(cfg.suspicionThreshold, 45);
    assert.equal(cfg.stats['王建国'].suspicion, 12);
    assert.equal(cfg.stats['王秀兰'].tension, 40);
    assert.equal(cfg.tagGuide, DEFAULT_TAG_GUIDE);

    // 手动覆盖
    const cfg2 = normalizeConfig({ observer: '王建国', pairA: '王秀兰', pairB: '峰儿', suspicionThreshold: 70, stage: 'glimpse', stats: { 王建国: { suspicion: 55 } } }, st);
    assert.equal(cfg2.stage, 'glimpse');
    assert.equal(cfg2.suspicionThreshold, 70);
    assert.equal(cfg2.stats['王建国'].suspicion, 55);
    const rows = metricRows(cfg2, st);
    assert.ok(rows.some(r => r.who === '王建国' && r.key === 'suspicion' && r.value === 55 && r.threshold === 70));
    assert.ok(rows.some(r => r.who === '王秀兰' && r.key === 'tension'));
    assert.ok(String(summaryLine({ config: cfg2 }, st)).includes('阶段 惊鸿一瞥'));

    // 配置序列化后仍可还原，不依赖 localStorage
    const raw = JSON.parse(JSON.stringify(cfg2));
    assert.equal(ntr.normalizeConfig(raw, st).stage, 'glimpse');
});

test('NTR 提示词走标准 HUD 控件通道：动态读取 state 位置 / 下一拍，并按主持人归属过滤', () => {
    const st = sampleGame();
    st.hud.widgets[0].config = normalizeConfig({ stage: 'hinted' }, st);
    const ownerMain = prompts.hudWidgetsForHost(st);
    assert.ok(ownerMain.some(w => w.type === 'ntr_sim'), '下一拍王秀兰（主阵营）→ 主主持回合带 NTR 控件');
    st.active.nextSpeaker = '王建国'; // 下一拍配角主持
    const ownerSupport = prompts.hudWidgetsForHost(st);
    // 王建国属于配角范围 → 当前是配角主持回合，主主持名下 NTR 控件不应发给配角主持
    assert.ok(!ownerSupport.some(w => w.type === 'ntr_sim'), '配角主持回合不应收到主主持名下的 NTR 控件');

    st.active.nextSpeaker = '王秀兰';
    const line = hud.widgetPromptLines(st).find(x => x && x.includes('NTR 模拟'));
    assert.ok(line, '主主持回合应渲染 NTR 控件行');
    assert.ok(line.includes('阶段：已有风声'));
    assert.ok(line.includes('观察者：王建国'));
    assert.ok(line.includes('王秀兰') && line.includes('母亲卧室'));
    assert.ok(line.includes('本拍接话 / 视角：王秀兰'));
    assert.ok(line.includes('状态同步标签'));
    assert.ok(!line.includes('按当前视角过滤发给模型的历史'), '旧版独立过滤说明不应再出现');
});

test('[ntr: stat / stage] 由服务端解析：写回控件 config、剥离标签、达到阈值自动进「起疑」，回退随 state 快照', () => {
    const st = sampleGame();
    st.hud.widgets[0].config = normalizeConfig({ suspicionThreshold: 20 }, st);
    const res = tags.processTurn(st, '客厅里传来一声响。\n[ntr: stat, who=王建国, key=suspicion, delta=+10]\n[ntr: stage, name=glimpse]');
    assert.ok(!res.text.includes('[ntr:'), 'NTR 标签应从正文剥离');
    assert.ok(res.cards.some(c => c.type === 'ntr'));
    const cfg = st.hud.widgets[0].config;
    assert.equal(cfg.version, 2);
    assert.equal(cfg.stats['王建国'].suspicion, 22, '12 + 10 = 22');
    assert.equal(cfg.stage, 'suspected', '达到阈值 20 自动从 glimpse 升到 suspected');
    assert.equal(st.active.nextSpeaker, '', '未写 [next] 时下一拍清空，回主主持');

    // 未知角色 / 未知数值被拒绝且不破坏状态
    const bad = ntr.applyTag(st, 'stat, who=不存在, key=suspicion, delta=+5');
    assert.equal(bad.ok, false);
    const bad2 = ntr.applyTag(st, 'move, who=王建国, room=母亲卧室');
    assert.equal(bad2.ok, false);
    assert.ok(String(bad2.reason).includes('[char: location'));
});

test('旧 NTR 控件迁移：旧默认提示词与空 config 自动升为 v2，不改观察者等用户设置', () => {
    const st = sampleGame();
    st.hud.widgets[0].prompt = 'NTR 模拟控件：按当前视角过滤发给模型的历史（听清 / 漏字 / 只听到动静 / 完全没感知），注入可编辑的前置规则，并在模型回复后解析结构化标签更新记录、声音传播、忍耐 / 克制 / 起疑与遮挡地图舞台。控件存在即启用；详细规则与阈值在控件的编辑框里改。';
    st.hud.widgets[0].config = {};
    assert.equal(ntr.migrateNtrWidgets(st), true);
    assert.equal(st.hud.widgets[0].config.version, 2);
    assert.equal(st.hud.widgets[0].prompt, DEFAULT_PROMPT);
    assert.equal(st.hud.widgets[0].config.stats['王建国'].suspicion, 12);

    // 用户自己改过的提示词不覆盖
    const st2 = sampleGame();
    st2.hud.widgets[0].prompt = '我自己写的情景提示词';
    st2.hud.widgets[0].config = { version: 2 };
    assert.equal(ntr.migrateNtrWidgets(st2), false);
    assert.equal(st2.hud.widgets[0].prompt, '我自己写的情景提示词');
});

test('阶段文案与导出常量稳定', () => {
    assert.equal(stageLabel('hidden'), '完全隐蔽');
    assert.equal(stageLabel('confront'), '对质');
    assert.equal(ntr.STAGE_ORDER.join(','), 'hidden,hinted,glimpse,suspected,confront');
});