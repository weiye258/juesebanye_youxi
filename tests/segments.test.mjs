import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSpeakerLine, parseGameSegments, stripSpeakerTagsFromText } from '../src/segments.js';

test('parseSpeakerLine：完整台词行（名字 / 类型 / 表情 / 内容）', () => {
    const seg = parseSpeakerLine('[林晚] [main] [smug]: "你来了。"');
    assert.equal(seg.type, 'dialogue');
    assert.equal(seg.speaker, '林晚');
    assert.equal(seg.partyType, 'main');
    assert.equal(seg.expression, 'smug');
    assert.equal(seg.content, '你来了。');
});

test('parseSpeakerLine：引擎指令标签与普通旁白不当台词', () => {
    assert.equal(parseSpeakerLine('[widget: value=3]'), null);
    assert.equal(parseSpeakerLine('普通旁白一行'), null);
});

test('parseSpeakerLine：耳语目标与动作行', () => {
    const whisper = parseSpeakerLine('[周予安] [whisper:林晚]: 别出声');
    assert.equal(whisper.partyType, 'whisper');
    assert.equal(whisper.whisperTarget, '林晚');

    const action = parseSpeakerLine('[林晚] [action]: 轻轻拉上窗帘');
    assert.equal(action.partyType, 'action');
    assert.equal(action.content, '轻轻拉上窗帘');
});

test('parseGameSegments：旁白 / 台词 / 骰子分段', () => {
    const segs = parseGameSegments('雨下得很大。\n\n[林晚] [main] [smug]: 你来了。\n> 🎲 感知检定 DC 12 = 15');
    assert.deepEqual(segs.map(s => s.type), ['narration', 'dialogue', 'dice']);
    assert.equal(segs[1].speaker, '林晚');
});

test('stripSpeakerTagsFromText：清理裸露标签并报告 changed', () => {
    const r = stripSpeakerTagsFromText('[林晚] [main] [smug]: 你来了。');
    assert.equal(r.changed, true);
    assert.ok(!/\[(main|smug)\]/.test(r.text));
    assert.ok(r.text.includes('你来了'));
});

test('stripSpeakerTagsFromText：纯旁白不改动', () => {
    const r = stripSpeakerTagsFromText('窗外的雨一直下。');
    assert.equal(r.changed, false);
    assert.equal(r.text, '窗外的雨一直下。');
});
