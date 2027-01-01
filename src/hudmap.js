// HUD 家庭户型图（半景）· 桶文件（P3 拆分后保留对外 API 不变）
// 实现已按职责拆到 src/hudmap/ 下：
//   config.js     默认地图数据 / 控件查找 / 配置解析 / 房间匹配
//   occupants.js  房间占用与在场分布
//   scene.js      家具后景前景、半景遮罩、小人、漏音
//   size.js       尺寸记忆、拖拽缩放、全屏切换
//   stagefx.js    舞台窥视特效
//   render.js     主渲染 renderHudHomeMap
export { DEFAULT_HUD_HOME_MAP, DEFAULT_NODEMAP_PROMPT, DEFAULT_HUD_HOME_MAP_PROMPT, nodemapWidget, homemapWidget, resolveHudHomeMapConfig, defaultHudHomeMapJson, parseHudHomeMapConfig, modularizeHudHomeMap, normalizeRoomParts, normalizeHouses, pickHouseByText, collectHudHomeMapContextText } from './hudmap/config.js';
export { findHudHomeRoom } from './hudmap/occupants.js';
export { saveHudHomeMapSize, applyHudHomeMapSize, toggleHudHomeMapFullscreen } from './hudmap/size.js';
export { renderHudHomeMap } from './hudmap/render.js';
