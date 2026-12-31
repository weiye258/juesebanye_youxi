// 开局画面（start.js）的显示条件（纯函数，便于单测）
// 背景：刷新/切群聊时，旧聊天状态的响应可能晚到；若只判断 phase，会把别的聊天（甚至无世界名的旧游戏档）
// 的 ready 状态套在当前群聊上，弹出「未命名世界」。这里统一守住 chatId 匹配与「已游玩」两个条件。

export function startPhaseOf(st) {
    if (st && st.phase) return st.phase;
    // 旧存档没有 phase 字段（早年没有 setup/ready 状态机）：不再按 turn=0 猜成 ready，
    // 一律视为已进入会话，避免刷新后弹出无意义的「未命名世界」。
    return 'active';
}

export function startScreenAllowed({ enabled, openingBusy, state, chatId, dismissed, chat } = {}) {
    if (!enabled) return false; // 总开关关了就不弹开局画面
    if (openingBusy || !state || state.mode !== 'game') return false;
    if (!chatId) return false;
    // 只允许「当前聊天自己的状态」触发开局画面
    if (String(state.chatId || '') !== String(chatId)) return false;
    if (dismissed && typeof dismissed.has === 'function' && dismissed.has(chatId)) return false;
    const phase = startPhaseOf(state);
    if (phase !== 'setup' && phase !== 'ready') return false;
    // 聊天里已经有玩家发言 = 已经开局游玩过；即使 phase 陈旧/丢失，也不再弹开局画面
    if (Array.isArray(chat) && chat.some(m => m && m.is_user && !m.is_system && String(m.mes || '').trim())) return false;
    return true;
}
