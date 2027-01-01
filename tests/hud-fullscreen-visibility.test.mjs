// 退出全屏游戏界面后，普通酒馆页面不再残留 HUD 控件：
// 全屏游戏界面承载 HUD 的模式（主持模式 / 勾选了全屏的扮演模式）一律不在普通页面显示 #mari-hud。
import test from 'node:test';
import assert from 'node:assert/strict';
import { usesFullScreenGameUI, shouldHidePageHud } from '../src/core/mode.js';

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

test('扮演模式临时点开全屏再退出后，普通页面同样隐藏 HUD（不依赖 roleplayGameScreen 开关）', () => {
    const rp = { mode: 'roleplay' };
    const s = { gameScreen: true, roleplayGameScreen: false };
    assert.equal(shouldHidePageHud(s, rp, false), false, '未进过全屏时扮演模式普通页面仍显示 HUD');
    assert.equal(shouldHidePageHud(s, rp, true), true, '退出过全屏后应隐藏 HUD');
    assert.equal(shouldHidePageHud({ gameScreen: false, roleplayGameScreen: true }, rp, true), true, '退出过全屏后即使关了全屏开关也不残留 HUD');
    assert.equal(shouldHidePageHud({ gameScreen: true, roleplayGameScreen: true }, rp, false), true, '勾选全屏的扮演模式普通页面不显示 HUD');
});
