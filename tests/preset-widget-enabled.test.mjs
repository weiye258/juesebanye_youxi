// 预置控件装进会话时必须转成 enabled=true：预置库里的 enabled 只表示向导勾选态，
// 否则会把 enabled=false 克隆进聊天存档，服务端跳过它、界面却显示它。
import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveSelectedPresetWidgets, installPresetWidgets } from '../src/session-launcher.js';

test('resolveSelectedPresetWidgets：被勾选加入会话的预置控件一律 enabled=true', () => {
    const lib = [
        { id: 'preset_bond', type: 'stat_block', label: '好感', enabled: false },
        { id: 'preset_hub', type: 'hub', label: '秘语 Hub', custom: true, kind: 'custom', enabled: false },
        { id: 'preset_ntr', type: 'ntr_sim', label: 'NTR 模拟', custom: true, kind: 'custom', enabled: false },
    ];
    const out = resolveSelectedPresetWidgets(lib, ['preset_bond', 'preset_hub']);
    assert.deepEqual(out.map(w => w.id), ['preset_bond', 'preset_hub']);
    assert.ok(out.every(w => w.enabled === true), '加入会话的预置控件必须为启用状态');
});

test('installPresetWidgets：即使调用方传入 enabled=false 的控件，保存前也纠正为 enabled=true', async () => {
    let saved = null;
    const api = { saveWidgets: async (_chatId, list) => { saved = list; } };
    const state = { hud: { widgets: [{ id: 'old', type: 'counter', label: '旧控件' }] } };
    await installPresetWidgets(api, 'chat1', state, [
        { id: 'preset_hub', type: 'hub', label: '秘语 Hub', enabled: false },
    ]);
    assert.equal(saved.length, 2);
    assert.equal(saved[0].id, 'preset_hub');
    assert.equal(saved[0].enabled, true);
});
