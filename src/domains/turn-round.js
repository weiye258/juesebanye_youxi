// 回合划分（纯函数）：聊天记录 → 最后「一轮」（玩家消息可选 + 主持人 / 旁白消息）的消息序号。
// 与全屏游戏界面「记录」弹窗（src/gameui/modals.js）里的划分规则一致，
// 「↶ 回退上一轮」与记录弹窗的「删除这一轮及之后」共用同一套 startIndex / aiIndex。
export function findLastRound(chat) {
    let pendingUser = null;
    let last = null;
    (Array.isArray(chat) ? chat : []).forEach((m, i) => {
        if (!m || m.is_system) return;
        const text = String(m.mes || '').trim();
        if (!text) return;
        if (m.is_user) {
            if (pendingUser) last = { aiIndex: -1, startIndex: pendingUser.index };
            pendingUser = { index: i };
            return;
        }
        last = { aiIndex: i, startIndex: pendingUser ? pendingUser.index : i };
        pendingUser = null;
    });
    if (pendingUser) last = { aiIndex: -1, startIndex: pendingUser.index };
    return last;
}
