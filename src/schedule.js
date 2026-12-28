// 多角色作息 · 动静调度台（桶文件，P3 拆分后保留对外 API 不变）
// 实现已按职责拆到 src/schedule/ 下：
//   model.js    默认配置 / normalize / 时间换算 / 角色匹配
//   gen.js      AI 生成作息（提示词 + 解析校验 + 修复报告）
//   runtime.js  快照 scheduleSnapshot / readScheduleField / 提示词渲染 / HUD 卡片
//   mapinfo.js  房间来源解析（家庭户型图 / 节点地图 / 自定义）
//   panel.js    全屏可拖拽编辑面板（时间轴 / 检查器 / AI / 提示词 / JSON）
export {
    SCHEDULE_COLORS, SCHEDULE_DEFAULT_HOME_ROOMS, SCHEDULE_GEN_DEFAULT_PROMPT, SCHEDULE_DEFAULT_CONFIG, SCHEDULE_DEFAULT_PROMPT,
    scheduleDefaultConfigJson, scheduleDefaultTrigger, createDefaultScheduleWidget,
    scheduleTimeToMinutes, scheduleMinutesToTime, scheduleGameMinutes, normalizeScheduleConfig, parseScheduleConfig, resolveScheduleCharactersForState,
} from './schedule/model.js';
export { buildScheduleGenPrompt, parseScheduleGenerationOutput } from './schedule/gen.js';
export { scheduleNoiseWord, scheduleDoorLabel, scheduleSnapshot, readScheduleField, renderSchedulePrompt, scheduleBodyHtml } from './schedule/runtime.js';
export { scheduleMapInfo, resolveScheduleRooms } from './schedule/mapinfo.js';
export { openSchedulePanel, closeSchedulePanel } from './schedule/panel.js';
