// 退出全屏游戏界面后，普通酒馆页面不再残留 HUD 控件：
// 全屏游戏界面承载 HUD 的模式（主持模式 / 勾选了全屏的扮演模式）一律不在普通页面显示 #mari-hud。
import test from 'node:test';
import assert from 'node:assert/strict';
import { usesFullScreenGameUI } from '../src/core/mode.js';

test('主持模式默认由全屏游戏界面承载 HUD（退出后普通页面也不显示控件）', () => {
    assert.equal(usesFullScreenGameUI({ gameScreen: true }, { mode: 'game' }), true);
    assert.equal(usesFullScreenGameUI({}, { mode: 'game' }), true);
});

test('关闭全屏游戏界面开关时，主持模式回退到普通页面 HUD', () => {
    assert.equal(usesFullScreenGameUI({ gameScreen: false }, { mode: 'game' }), false);
});

test('扮演模式默认走普通页面 HUD，只有勾选 roleplayGameScreen 才走全屏', () => {
    assert.equal(usesFullScreenGameUI({ gameScreen: true }, { mode: 'roleplay' }), false);
    assert.equal(usesFullScreenGameUI({ gameScreen: true, roleplayGameScreen: false }, { mode: 'roleplay' }), false);
    assert.equal(usesFullScreenGameUI({ gameScreen: true, roleplayGameScreen: true }, { mode: 'roleplay' }), true);
    assert.equal(usesFullScreenGameUI({ gameScreen: false, roleplayGameScreen: true }, { mode: 'roleplay' }), false);
});

test('对话模式 / 无状态不走全屏游戏界面', () => {
    assert.equal(usesFullScreenGameUI({ gameScreen: true }, { mode: 'conversation' }), false);
    assert.equal(usesFullScreenGameUI({ gameScreen: true }, null), false);
});
