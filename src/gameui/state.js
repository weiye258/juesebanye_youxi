// 全屏游戏界面（gameui）共享运行态对象（P3 拆分：把 createGameUI 闭包里的可变状态集中到 gs）
// 主闭包与子模块（hud-view / playback / modals）共用同一个 gs 对象读写。
import { isWidgetHidden, normalizeLegacyWidgetTypes } from '../domains/widget-tree.js';

export function createGameState(handlers) {
    const getSettings = () => (handlers.getSettings ? handlers.getSettings() : {}) || {};
    const getState = () => (handlers.getState ? handlers.getState() : null);
    const getChat = () => (handlers.getChat ? handlers.getChat() : []) || [];
    // 与 ui.js 共用同一份「隐藏控件」选择（localStorage: mari.hiddenWidgets.<chatId>）
    function hiddenSet(state) {
        const set = new Set();
        const chatId = state && state.chatId;
        if (!chatId) return set;
        try { JSON.parse(localStorage.getItem(`mari.hiddenWidgets.${chatId}`) || '[]').forEach(id => set.add(String(id))); } catch (_) { /* ignore */ }
        return set;
    }
    function ensureWidgetTypes(state) {
        if (!state || !state.hud || !Array.isArray(state.hud.widgets)) return state;
        const fixed = normalizeLegacyWidgetTypes(state.hud.widgets);
        if (fixed.changed) state.hud.widgets = fixed.widgets;
        return state;
    }
    function visibleWidgets(state) {
        ensureWidgetTypes(state);
        const hidden = hiddenSet(state);
        const all = ((state && state.hud && state.hud.widgets) || []);
        return all.filter(w => w && w.type !== 'homemap' && w.type !== 'nodemap' && w.type !== 'pairstage' && !isWidgetHidden(all, w, hidden));
    }
    const R = {
        renderWidget: handlers.renderWidget,
        renderWidgetBody: handlers.renderWidgetBody,
        renderMap: handlers.renderMap,
        renderCharCards: handlers.renderCharCards,
        renderQuestCard: handlers.renderQuestCard,
        renderClocks: handlers.renderClocks,
    };

    return {
        handlers, getSettings, getState, getChat, hiddenSet, ensureWidgetTypes, visibleWidgets, R,
        // DOM 与界面开关
        root: null,
        els: {},
        opened: false,
        lastState: null,
        popKind: '',
        modalKind: '',
        modalDrag: null,
        addingSchedule: false,
        // 播放状态
        chatIdx: -1,
        segments: [],
        activeIndex: 0,
        typedLen: 0,
        typing: false,
        typeTimer: null,
        autoPlay: false,
        autoTimer: null,
        showChoices: false,
        generating: false,
        mapZoom: 1,
        mapLocked: false,
        // 「记录」里删除 / 重新生成按钮的两段式确认：{ key, timer }
        histConfirm: null,
        // 当前聊天已存数值快照的消息序号（null = 还没向服务端问过）；没快照的旧轮次在「记录」里标「旧记录·无快照」
        histSnapKeys: null,
        // HUD 计时器本地倒计时（与 ui.js 的 HUD 计时器同规则）
        timerRuntime: new Map(),
        tickTimer: null,
    };
}
