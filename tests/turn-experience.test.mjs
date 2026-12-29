// 游玩体验新增的纯函数单测：
//   ruleEventRows（规则触发剧情事件展示行）/ nextBarHtml（下一步条含回退按钮）/ findLastRound（最后一轮划分）
import test from 'node:test';
import assert from 'node:assert/strict';
import { ruleEventRows } from '../src/rules.js';
import { nextBarHtml } from '../src/nextbar.js';
import { findLastRound } from '../src/domains/turn-round.js';

test('ruleEventRows：最新在前，type 转中文动作名，pending 标记，limit 生效', () => {
    const state = {
        ruleEvents: [
            { id: 'e1', ruleId: 'r1', ruleName: '风险规则', type: 'narrate', text: '风险值 85（阈值 80）', pending: false, createdAt: 1000 },
            { id: 'e2', ruleId: 'r2', ruleName: '回复规则', type: 'character_reply', who: '林夏', text: '主动开口', pending: true, createdAt: 2000 },
            null,
        ],
    };
    const rows = ruleEventRows(state, 8);
    assert.equal(rows.length, 2);
    assert.equal(rows[0].ruleName, '回复规则');
    assert.equal(rows[0].kindLabel, '角色回复');
    assert.equal(rows[0].who, '林夏');
    assert.equal(rows[0].pending, true);
    assert.equal(rows[0].text, '主动开口');
    assert.equal(rows[1].kindLabel, '旁白');
    assert.equal(rows[1].pending, false);
    assert.equal(rows[1].ruleName, '风险规则');
    assert.equal(ruleEventRows(state, 1).length, 1);
    assert.equal(ruleEventRows(state, 1)[0].kindLabel, '角色回复');
});

test('ruleEventRows：缺少 createdAt 时按原顺序倒序；无 ruleEvents 返回空数组', () => {
    const rows = ruleEventRows({ ruleEvents: [
        { ruleId: 'a', type: 'narrate', text: '第一条' },
        { ruleId: 'b', type: 'send_prompt', text: '第二条' },
    ] });
    assert.equal(rows[0].ruleId, 'b');
    assert.equal(rows[0].kindLabel, '发送提示词');
    assert.equal(rows[1].ruleId, 'a');
    assert.deepEqual(ruleEventRows(null), []);
    assert.deepEqual(ruleEventRows({}), []);
});

test('ruleEventRows：缺 type 的历史事件按旁白展示（旧 narrate 事件无 type 字段）', () => {
    const rows = ruleEventRows({ ruleEvents: [{ ruleId: 'old', ruleName: '旧规则', text: '旧事件', pending: true }] });
    assert.equal(rows[0].kind, 'narrate');
    assert.equal(rows[0].kindLabel, '旁白');
});

test('nextBarHtml：含选项与回退按钮；无 canRollback 不出回退；busy 时回退/继续禁用', () => {
    const html = nextBarHtml({ choices: ['开门', '转身离开'], mode: 'game', canRollback: true });
    assert.ok(html.includes('data-mari-next-rollback'));
    assert.ok(html.includes('回退上一轮'));
    assert.ok(html.includes('data-mari-next-continue'));
    assert.ok(html.includes('开门'));
    assert.ok(html.includes('data-mari-next-idx="1"'));

    const noRollback = nextBarHtml({ choices: ['A'], mode: 'game' });
    assert.equal(noRollback.includes('data-mari-next-rollback'), false);

    const roleplay = nextBarHtml({ choices: ['A'], mode: 'roleplay', canRollback: true });
    assert.equal(roleplay.includes('data-mari-next-continue'), false);
    assert.ok(roleplay.includes('data-mari-next-rollback'));

    const locked = nextBarHtml({ choices: ['A'], mode: 'game', canRollback: true, busy: true });
    assert.ok(/class="mari-next-rollback"[^>]*disabled/.test(locked), '生成中回退按钮禁用');
    assert.ok(/class="mari-next-continue"[^>]*disabled/.test(locked), '生成中继续按钮禁用');

    assert.equal(nextBarHtml({ mode: 'roleplay' }), '', '无选项、无继续、无回退 → 空');
});

test('findLastRound：玩家消息 + 旁白算一轮；纯旁白一轮；尾部孤立玩家消息；跳过空与 system', () => {
    assert.deepEqual(findLastRound([{ is_user: true, mes: '我推开门' }, { mes: '门后一片寂静' }]), { aiIndex: 1, startIndex: 0 });
    assert.deepEqual(findLastRound([{ mes: '开场白' }, { is_user: true, mes: '我坐下' }, { mes: '她看了你一眼' }]), { aiIndex: 2, startIndex: 1 });
    assert.deepEqual(findLastRound([{ mes: '单条旁白' }]), { aiIndex: 0, startIndex: 0 });
    assert.deepEqual(findLastRound([{ mes: '旁白' }, { is_user: true, mes: '还没回复的玩家消息' }]), { aiIndex: -1, startIndex: 1 });
    assert.deepEqual(
        findLastRound([{ is_user: true, mes: 'a' }, { mes: 'b' }, { is_system: true, mes: 'sys' }, { mes: '   ' }, null]),
        { aiIndex: 1, startIndex: 0 },
    );
    assert.equal(findLastRound([]), null);
    assert.equal(findLastRound(null), null);
});
