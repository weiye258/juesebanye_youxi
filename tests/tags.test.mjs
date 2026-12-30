// tags：消息 / 标签兜底工具的行为测试
import test from 'node:test';
import assert from 'node:assert/strict';
import {
    stripInjected, messageText, gmGroupNudge, stripKnownTagsFallback,
    hasRawExecTags, extractFallbackChoices, GROUP_NUDGE_RE,
} from '../src/domains/tags.js';
import { rt } from '../src/state/store.js';

test('hasRawExecTags: 识别 [choices: / 【dice： 以及未知名字的机器指令，普通正文不误报', () => {
    assert.equal(hasRawExecTags('一段普通叙事。'), false);
    assert.equal(hasRawExecTags('[choices: "A"|"B"]'), true);
    assert.equal(hasRawExecTags('【dice：1d20】'), true);
    // 未知标签名同样按机器指令形状识别（不靠别名表），普通中文方括号不误报
    assert.equal(hasRawExecTags('文本 [not_a_tag: x]'), true);
    assert.equal(hasRawExecTags('文本 [微笑] 和 [注：明天再来]'), false);
});

test('stripKnownTagsFallback: 去掉指令标签与 emote，压缩多余空行', () => {
    const raw = '[skill_check: 力量 15]\n他推开了门。\n\n[dice: 1d20]\n\n\n\n[emote happy] 好的。\n[choices: "进去"|"离开"]';
    const out = stripKnownTagsFallback(raw);
    assert.ok(!/skill_check|dice|choices|emote/.test(out), '不应残留任何指令标签: ' + out);
    assert.ok(out.includes('他推开了门。'));
    assert.ok(out.includes('好的。'));
    assert.ok(!/\n{3,}/.test(out), '不应有 3 连空行');
});

test('extractFallbackChoices: 解析竖线分隔的选项，去引号，最多 8 个', () => {
    assert.deepEqual(extractFallbackChoices('[choices: "进去看看"|"转身就走"]'), ['进去看看', '转身就走']);
    assert.deepEqual(extractFallbackChoices('【choices：“左”｜“右”】'), ['左', '右']);
    assert.deepEqual(extractFallbackChoices('没有选项'), []);
    assert.equal(extractFallbackChoices('[choices: ' + Array.from({ length: 12 }, (_, i) => `选项${i}`).join('|') + ']').length, 8);
});

test('stripInjected: 去掉 _mari 注入与旧版全知感知卡，保留正常消息', () => {
    const chat = [
        { role: 'system', content: 'stable', _mari: 'stable' },
        { role: 'system', content: '旧注入 <perception_map> 内容' },
        { role: 'user', content: '你好' },
    ];
    const out = stripInjected(chat);
    assert.equal(out.length, 1);
    assert.equal(out[0].content, '你好');
    assert.equal(stripInjected(null), null);
});

test('messageText: 兼容字符串 content 与分段数组', () => {
    assert.equal(messageText({ content: 'abc' }), 'abc');
    assert.equal(messageText({ content: [{ type: 'text', text: 'a' }, { type: 'image' }, { text: 'b' }] }), 'a  b');
    assert.equal(messageText(null), '');
});

test('GROUP_NUDGE_RE + gmGroupNudge: 默认重写群推提示，支持自定义模板', () => {
    const m = GROUP_NUDGE_RE.exec('[Write the next reply only as 小明].');
    assert.ok(m);
    assert.equal(m[1], '小明');
    const zh = GROUP_NUDGE_RE.exec('[只以 王建国 的身份写下一段回复。]');
    assert.ok(zh, '中文版群推提示也要识别');
    assert.equal(zh[2], '王建国');
    const prev = rt.settings;
    try {
        rt.settings = { groupGmNudge: '' };
        const def = gmGroupNudge('小明', { world: { name: '测试世界' } });
        assert.ok(def.includes('小明') && def.includes('主持人'));
        rt.settings = { groupGmNudge: '以主持人身份继续，{{char}} 在世界 {{world}}' };
        assert.equal(gmGroupNudge('小明。', { world: { name: '测试世界' } }), '以主持人身份继续，小明 在世界 测试世界');
    } finally {
        rt.settings = prev;
    }
});
