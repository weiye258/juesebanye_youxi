// 游戏模式判定（P3 从 index.js 抽出的小工具，turns / postprocess / 设置页 / index 都要用）
// 只有主持（game）与扮演（roleplay）模式才有全屏游戏界面 / 回合推进；对话（conversation）等于关闭。
export function hasGameScreenMode(st) {
    return !!st && (st.mode === 'game' || st.mode === 'roleplay');
}
