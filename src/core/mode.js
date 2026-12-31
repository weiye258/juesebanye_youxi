// 游戏模式判定（P3 从 index.js 抽出的小工具，turns / postprocess / 设置页 / index 都要用）
// 只有主持（game）与扮演（roleplay）模式才有全屏游戏界面 / 回合推进；对话（conversation）等于关闭。
export function hasGameScreenMode(st) {
    return !!st && (st.mode === 'game' || st.mode === 'roleplay');
}

// 当前会话是否属于「由全屏游戏界面承载 HUD 控件」的情况：
// 主持模式默认走全屏；扮演模式只有勾选了 roleplayGameScreen 才走全屏（否则保留普通页面 HUD）。
// 走全屏时，普通页面的 #mari-hud 一律隐藏——退出全屏后也不再把控件铺回酒馆聊天页。
export function usesFullScreenGameUI(settings, st) {
    if (!settings || settings.gameScreen === false || !hasGameScreenMode(st)) return false;
    if (st.mode === 'game') return true;
    return settings.roleplayGameScreen === true;
}

// 普通酒馆页面的 HUD 是否应隐藏：除「该模式默认由全屏承载」外，只要玩家手动退出过全屏游戏界面
// （哪怕扮演模式没勾 roleplayGameScreen、是点右下角按钮临时进的全屏），在重新打开全屏或切换会话/模式前也不再显示控件。
export function shouldHidePageHud(settings, st, dismissed) {
    if (dismissed) return true;
    return usesFullScreenGameUI(settings, st);
}
