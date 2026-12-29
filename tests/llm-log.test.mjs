// llm-log：静默生成包装 + 请求捕获 + 日志条目生成的行为测试
import test from 'node:test';
import assert from 'node:assert/strict';
import { createLlmLog } from '../src/domains/llm-log.js';
import { rt, resetRuntimeForTests } from '../src/state/store.js';
import { api } from '../src/api.js';

function makeDeps(over = {}) {
    return {
        getChatId: () => 'chat-1',
        getSettings: () => ({ llmLogEnabled: true }),
        getUi: () => null,
        getTokenCountAsync: async s => s.length,
        runQuiet: async () => '模型输出',
        ...over,
    };
}

test('llmLogKind: 按静默生成名称归类', () => {
    const llm = createLlmLog(makeDeps());
    assert.equal(llm.llmLogKind('Marinara 开场场景'), '开场场景');
    assert.equal(llm.llmLogKind('Marinara 玩家回合'), '玩家回合');
    assert.equal(llm.llmLogKind('Marinara 下一步'), '让主持人继续');
    assert.equal(llm.llmLogKind('重绘地图'), '重绘地图');
    assert.equal(llm.llmLogKind('战斗遭遇'), '战斗遭遇');
    assert.equal(llm.llmLogKind('世界蓝图'), '世界生成');
    assert.equal(llm.llmLogKind('润色'), '世界观润色');
    assert.equal(llm.llmLogKind('别的什么'), '语言模型调用');
});

test('hostLabelFromMessages: 日志主持人以真实发给模型的提示词为准，不跟着过期状态跑', () => {
    const llm = createLlmLog(makeDeps());
    const main = llm.hostLabelFromMessages([
        { role: 'system', content: '其它内容' },
        { role: 'system', content: '<host_director>\n本拍主持人：主主持（主主持）\n上一拍调度指定的下一拍接话 / 行动对象：王秀兰\n' },
    ]);
    assert.deepEqual(main, { role: 'main', roleLabel: '主主持', name: '主主持', next: '王秀兰' });
    const sup = llm.hostLabelFromMessages([
        { role: 'system', content: '本拍主持人：配角主持（配角主持，仅本次有发言资格，范围为：王建国）\n上一拍调度指定的下一拍接话 / 行动对象：王建国\n' },
    ]);
    assert.deepEqual(sup, { role: 'support', roleLabel: '配角主持', name: '配角主持', next: '王建国' });
    assert.equal(llm.hostLabelFromMessages([{ role: 'user', content: '普通输入' }]), null);
});

test('estimateTokens: 空串 0；分词器返回非数字给 null；抛错给 null', async () => {
    const llm = createLlmLog(makeDeps({ getTokenCountAsync: async s => (s === 'bad' ? NaN : s.length) }));
    assert.equal(await llm.estimateTokens(''), 0);
    assert.equal(await llm.estimateTokens(null), 0);
    assert.equal(await llm.estimateTokens('abc'), 3);
    assert.equal(await llm.estimateTokens('bad'), null);
    const llm2 = createLlmLog(makeDeps({ getTokenCountAsync: async () => { throw new Error('x'); } }));
    assert.equal(await llm2.estimateTokens('abc'), null);
});

test('quietGenerate: 嵌套深度正确回落，异常照常抛出且深度不泄漏', async () => {
    resetRuntimeForTests();
    const llm = createLlmLog(makeDeps({
        getSettings: () => ({ llmLogEnabled: false }),
        runQuiet: async () => { assert.equal(rt.quietDepth, 1); return 'ok'; },
    }));
    assert.equal(await llm.quietGenerate({ quietPrompt: 'p' }), 'ok');
    assert.equal(rt.quietDepth, 0);
    const llmErr = createLlmLog(makeDeps({ getSettings: () => ({ llmLogEnabled: false }), runQuiet: async () => { throw new Error('boom'); } }));
    await assert.rejects(() => llmErr.quietGenerate({ quietPrompt: 'p' }), /boom/);
    assert.equal(rt.quietDepth, 0, '异常路径也要回落');
});

test('streamGenerate: 走普通生成时也维护 quietDepth / 流式预览开关并回落', async () => {
    resetRuntimeForTests();
    const llm = createLlmLog(makeDeps({
        getSettings: () => ({ llmLogEnabled: false }),
        runNormal: async () => {
            assert.equal(rt.quietDepth, 1);
            assert.equal(rt.streamPreviewActive, true);
            return '流式输出';
        },
    }));
    assert.equal(await llm.streamGenerate({ quietPrompt: 'p', quietName: 'Marinara 玩家回合' }), '流式输出');
    assert.equal(rt.quietDepth, 0);
    assert.equal(rt.streamPreviewActive, false);
    const llmErr = createLlmLog(makeDeps({
        getSettings: () => ({ llmLogEnabled: false }),
        runNormal: async () => { throw new Error('stream boom'); },
    }));
    await assert.rejects(() => llmErr.streamGenerate({ quietPrompt: 'p' }), /stream boom/);
    assert.equal(rt.quietDepth, 0);
    assert.equal(rt.streamPreviewActive, false);
    resetRuntimeForTests();
});

test('captureFinalRequest: 只在静默生成期间记录；chat 拍 messages，prompt 拍整段文本', () => {
    resetRuntimeForTests();
    const llm = createLlmLog(makeDeps());
    llm.captureFinalRequest('chat', [{ role: 'user', content: 'hi' }]);
    assert.equal(rt.quietCaptured, null, '非静默生成时不记录');
    rt.quietDepth = 1;
    llm.captureFinalRequest('chat', [{ role: 'user', content: [{ type: 'text', text: 'hi' }] }]);
    assert.deepEqual(rt.quietCaptured, [{ role: 'user', content: JSON.stringify([{ type: 'text', text: 'hi' }]) }]);
    llm.captureFinalRequest('prompt', '整段提示词');
    assert.deepEqual(rt.quietCaptured, [{ role: 'text', content: '整段提示词' }]);
    llm.captureFinalRequest('chat', 'not-array');
    assert.deepEqual(rt.quietCaptured, [{ role: 'text', content: '整段提示词' }], '非法输入不覆盖已有捕获');
    rt.quietDepth = 0;
    resetRuntimeForTests();
});

test('recordLlmLog: 写入日志条目（tokens/缓存命中估算/请求消息）', async () => {
    resetRuntimeForTests();
    const appended = [];
    const origAppend = api.llmLogAppend, origList = api.llmLogList;
    api.llmLogAppend = async (chatId, entry) => { appended.push({ chatId, entry }); };
    api.llmLogList = async () => ({ entries: [] });
    try {
        const llm = createLlmLog(makeDeps());
        const captured = [{ role: 'system', content: 'abc' }];
        await llm.recordLlmLog({ quietName: 'Marinara 玩家回合', quietPrompt: 'p' }, '回复', captured, 12, null);
        assert.equal(appended.length, 1);
        const { chatId, entry } = appended[0];
        assert.equal(chatId, 'chat-1');
        assert.equal(entry.kind, '玩家回合');
        assert.equal(entry.ok, true);
        assert.equal(entry.promptTokens, 3 + 4);
        assert.equal(entry.completionTokens, 2);
        assert.equal(entry.totalTokens, 3 + 4 + 2);
        assert.equal(entry.cachedTokens, null, '第一次请求没有前缀可比');
        assert.equal(entry.captured, true);
        // 第二次相同请求 → 开头完全命中（同一聊天上一次请求存在内存里）
        await llm.recordLlmLog({ quietName: 'Marinara 玩家回合' }, '回复', captured, 10, null);
        assert.equal(appended[1].entry.cachedTokens, 3 + 4);
        // 关闭日志 → 不写
        const off = createLlmLog(makeDeps({ getSettings: () => ({ llmLogEnabled: false }) }));
        await off.recordLlmLog({ quietName: 'x' }, 'y', captured, 1, null);
        assert.equal(appended.length, 2);
        // 失败记录带 error、ok=false
        await llm.recordLlmLog({ quietName: 'x' }, '', captured, 1, new Error('模型连不上'));
        assert.equal(appended[2].entry.ok, false);
        assert.ok(appended[2].entry.error.includes('模型连不上'));
    } finally {
        api.llmLogAppend = origAppend;
        api.llmLogList = origList;
        resetRuntimeForTests();
    }
});
