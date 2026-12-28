// 多角色作息 · 全屏可拖拽编辑面板（装配根；P3 拆分）
//   panel-state.js    运行态 ps（panelEl / panelCtx / panelDraft / panelDragWindow）
//   panel-view.js     HTML 渲染（时间轴 / 检查器 / AI / 提示词 / JSON / 整窗骨架）
//   panel-actions.js  草稿与数据动作（保存 / action / 拖动计算 / AI 生成）
//   panel-wire.js     DOM 交互绑定 + 面板开关
import { createPanelActions } from './panel-actions.js';
import { createPanelWire } from './panel-wire.js';

let wire = null;
const actions = createPanelActions({ renderPanel: (...a) => wire.renderPanel(...a) });
wire = createPanelWire(actions);

export const { openSchedulePanel, closeSchedulePanel } = wire;
