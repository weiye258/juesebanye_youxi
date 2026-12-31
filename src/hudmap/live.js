// 户型图舞台的「实时文本」临时仓（不写存档）：
// 由全屏叙述播放器在切段 / 打字完成时写入当前旁白、角色台词气泡、当前段上下文；
// renderHudHomeMap 读取它，把旁白放进地图顶部、把台词挂到角色头顶，并在叙述收起时仍能看懂地图上发生了什么。
const LIVE_BY_CHAT = new Map();

export function setMapLive(chatId, patch) {
    const key = String(chatId || 'global');
    const prev = LIVE_BY_CHAT.get(key) || {};
    const next = Object.assign({}, prev, patch || {});
    LIVE_BY_CHAT.set(key, next);
    return next;
}

export function getMapLive(chatId) {
    return LIVE_BY_CHAT.get(String(chatId || 'global')) || {};
}

export function clearMapLive(chatId) {
    if (chatId == null) LIVE_BY_CHAT.clear();
    else LIVE_BY_CHAT.delete(String(chatId));
}