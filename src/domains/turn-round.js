// 回合划分（纯函数）：聊天记录 → 每一轮（玩家消息可选 + 主持人 / 旁白 + 拆分出来的角色片段）。
// 与全屏游戏界面「记录」弹窗、「↶ 回退上一轮」共用同一套 startIndex / aiIndex。
export function groupRounds(chat) {
    const rounds = [];
    let pending = null;
    const flushPending = () => {
        if (!pending) return;
        if (pending.user) {
            rounds.push({ user: pending.user, aiIndex: -1, startIndex: pending.user.index, parts: [] });
        } else if (pending.parts.length) {
            const last = pending.parts[pending.parts.length - 1];
            rounds.push({ user: null, aiIndex: last.index, startIndex: pending.parts[0].index, parts: pending.parts.slice() });
        }
        pending = null;
    };
    (Array.isArray(chat) ? chat : []).forEach((m, i) => {
        if (!m || m.is_system) return;
        const text = String(m.mes || '').trim();
        if (!text) return;
        if (m.is_user) {
            flushPending();
            pending = { user: { index: i, content: text }, parts: [] };
            return;
        }
        if (!pending) pending = { user: null, parts: [] };
        const ex = m.extra || {};
        pending.parts.push({ index: i, name: String(m.name || '').trim(), text });
        // 主持回复按角色拆成多条时：前面的角色片段并入后面带 mariTurn 的收尾消息，不各自算一轮。
        if (ex.mariSplit && !ex.mariTurn) return;
        const splitStart = Number(ex.mariSplitStart);
        const startIndex = pending.user ? pending.user.index : (Number.isFinite(splitStart) ? splitStart : pending.parts[0].index);
        rounds.push({ user: pending.user, aiIndex: i, startIndex, parts: pending.parts.slice() });
        pending = null;
    });
    flushPending();
    return rounds;
}

export function findLastRound(chat) {
    const rounds = groupRounds(chat);
    if (!rounds.length) return null;
    const last = rounds[rounds.length - 1];
    return { aiIndex: last.aiIndex, startIndex: last.startIndex };
}