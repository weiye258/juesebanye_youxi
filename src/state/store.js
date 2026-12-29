// ─── 运行时状态容器（P3）───────────────────────────────────────────────────────────────
// 改造前这些可变状态都是 index.js 顶层的 let 闭包变量，拆分出去的 domains/* 模块拿不到，
// 只能把所有逻辑继续堆在 index.js 里。现在统一放进 rt（runtime）对象：
//   · index.js 里统一写 rt.state / rt.ui / rt.busy ……
//   · 拆分出去的模块 `import { rt } from '../state/store.js'` 直接读写同一份数据
//
// 注意：本文件只放「运行期会变化、且跨模块共享」的状态；纯常量与一次性迁移标记不放这里。
//
// 字段分组：
//   [会话]   state / recentEvents / cachedPresets / availableRulesets
//   [界面]   ui / gameUI / gameScreenDismissed
//   [生成]   quietDepth / quietCaptured / nextBusy / stGenerating / interruptedByPlayer / openingBusy
//   [调度]   pendingReply / repairingReplies / repairTimer
//   [弹窗]   hudInjectModalEl
//   [杂项]   busy

export const rt = {
    // 设置对象（extension_settings[MODULE] 的同一引用，index.js 启动时初始化）
    settings: null,

    // [会话] 当前聊天的引擎状态（null = 没有聊天 / 未同步）
    state: null,
    // [会话] 最近一次同步拿回来的事件列表（传给 ui.render 用于滚动事件条）
    recentEvents: [],
    // [会话] 服务端提示词预设缓存：{ [key]: template }
    cachedPresets: {},
    // [会话] 服务端可用规则集
    availableRulesets: [],

    // [界面] 主面板控制器 / 全屏游戏界面控制器（createUI / createGameUI 的返回值；功能插件 controller 在 core/features.js 里按 id 管理）
    ui: null,
    gameUI: null,
    // 玩家点了全屏游戏界面的「退出」→ 本聊天内不再自动弹出（可点右下角按钮重开）
    gameScreenDismissed: false,

    // [生成] 静默生成嵌套深度（> 0 时忽略酒馆的 GENERATION_* / MESSAGE_RECEIVED 事件）
    quietDepth: 0,
    // [生成] 静默生成期间捕获到的「最终发给大模型的消息」（见 captureFinalRequest）
    quietCaptured: null,
    // [生成] 主持回合流式预览开关（STREAM_TOKEN_RECEIVED 只在这期间更新全屏预览）
    streamPreviewActive: false,
    // [生成] 「让主持人继续」进行中
    nextBusy: false,
    // [生成] 酒馆正在流式生成（用于「下一步」栏的禁用状态）
    stGenerating: false,
    // [生成] 玩家点了中断
    interruptedByPlayer: false,
    // [生成] 开局「开始游戏」正在生成开场
    openingBusy: false,

    // [调度] 待处理的回复索引（防抖合并）
    pendingReply: null,
    // [调度] 正在修复未处理回合
    repairingReplies: false,
    // [调度] 修复定时器句柄
    repairTimer: null,

    // [弹窗] 户型图「插入事件」弹窗的 DOM 句柄
    hudInjectModalEl: null,

    // [杂项] 通用忙标志
    busy: false,
};

// 测试辅助：把所有字段恢复成初始值（不改 settings 引用之外的东西）
export function resetRuntimeForTests() {
    rt.state = null;
    rt.recentEvents = [];
    rt.cachedPresets = {};
    rt.availableRulesets = [];
    rt.ui = null;
    rt.gameUI = null;
    rt.gameScreenDismissed = false;
    rt.quietDepth = 0;
    rt.quietCaptured = null;
    rt.streamPreviewActive = false;
    rt.nextBusy = false;
    rt.stGenerating = false;
    rt.interruptedByPlayer = false;
    rt.openingBusy = false;
    rt.pendingReply = null;
    rt.repairingReplies = false;
    rt.repairTimer = null;
    rt.hudInjectModalEl = null;
    rt.busy = false;
}
