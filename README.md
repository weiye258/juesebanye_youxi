# 言渊台 · Marinara 重构版（`yanyuantai`）

SillyTavern 第三方扩展（前端 + 可搭配 `plugins/marinara-engine` 后端插件运行，缺后端时自动降级到浏览器本地引擎）。
本目录是原版 `marinara-engine` 扩展的**独立重构副本**：命名空间、设置键、样式与构建均已分离，可与原版并存，但请勿同时启用两个（会挂两套界面）。

## 当前状态（P0 + P1 + P2 + P3）

| 阶段 | 内容 | 状态 |
|---|---|---|
| P0 | 独立命名空间（`yanyuantai`）、旧设置一次性迁移、删冗余产物、git 基线 `pre-refactor`、工程化脚手架 | ✅ |
| P1 | 设计变量 `tokens.css`、三套主题皮肤 `skin.css`、CSS 构建脚本、`core/dom.js` 工具去重、主题设置项 | ✅ |
| P2 | HUD 控件插件化（registry + `renderBody` 正文渲染 + `editorFields` 声明式表单；后端同源定义并入 P5） | ✅ 前端完成 |
| P3 | 巨文件拆分 + 状态收敛：`index.js` 3056→~593 行（装配根）；运行态进 `state/store.js`；一次性迁移改版本化迁移链；启动合并为 `bootOnce` 幂等；业务分 8 个域模块（`src/domains/*`）；`hudmap.js` / `schedule.js` 拆目录 + barrel；`ui.js` 2397→410 行（子模块在 `src/ui/`）；`gameui.js` 1044→343 行（子模块在 `src/gameui/`，运行态集中在 `gs`） | ✅ |
| P4 | 全界面按新组件库重排（图标、面板分组、移动端抽屉、可访问性） | ⏳ |
| P5 | 后端路由拆分 / 原子写 / 共享引擎同源构建 | ⏳ |

## 目录

```
manifest.json              扩展清单（display_name: 言渊台 · Marinara 重构版）
index.js                   引导 / 装配根（酒馆桥接 + 动态 import 缺失也不崩 + 创建各域 + 事件接线；~580 行）
src/
  state/store.js           ★ 运行期可变状态容器 rt（跨模块共享；原来的顶层 let 全在这里）
  core/
    dom.js                 DOM 工具（esc）
    conflict.js            双实例冲突判定 + 一键停用原版（写入 disabledExtensions）
    conflict-modal.js      双实例冲突提示弹框（DOM）
    settings-migrate.js    ★ 设置迁移链：MIGRATIONS[] + applySettingsMigrations(settings,{persist})，
                           老标记位（roleplayReplyUnlimitedMigrated / presetWidgetsSeeded…）仍识别，
                           迁移只追加不改旧条目，执行完写 settings.schemaVersion
    mode.js                hasGameScreenMode(st)（主持/扮演才启用游戏界面）
  domains/                 ★ 业务域（统一风格：createXxx(deps) 注入依赖 → 返回方法对象；不反向 import index）
    llm-log.js             createLlmLog({getChatId,getSettings,getUi,getTokenCountAsync,runQuiet})
                           → quietGenerate / captureFinalRequest / recordLlmLog / estimateTokens / llmLogKind
    prompts.js             回合提示词模板 + 默认提示词（nextTurnPrompt 等 6 个）
    tags.js                消息 / 标签兜底工具（stripInjected / messageText / gmGroupNudge /
                           stripKnownTagsFallback / hasRawExecTags / extractFallbackChoices）
    world.js               createWorld 装配根：润色 / 世界生成 / 控件库导入 / 创建会话
      world-polish.js      润色提示词与 polishWorld、updateChar、saveWidgets（顶层导出 HEAT_GUIDE）
      world-gen.js         世界生成提示词 / JSON 解析 / generateWorldData / generateWorldForChat（顶层导出 HEAT_EXTRA）
      world-preset-import.js  预置控件库导入与去重清洗（sanitizePresetWidgets 等）
      world-session.js     createMarinaraSession（酒馆新建聊天 / 群聊并挂上世界状态）
    preset-lib.js          createPresetLib：预置控件库与提示词预设弹窗、持久化
    session-ops.js         createSessionOps：模式切换 / 检查点与回退 / 世界与面板写回 / 掷骰 / 清空
    turns.js               createTurns 装配根：开局流程 / 剧情流 / 记录管理 / 下一步栏 / 场景资源
      turns-start.js       开局画面与开场 / 继续生成（dismissedStart / generateOpeningMessage / generateContinueMessage）
      turns-flow.js        剧情流（打断 / 导演指令 / 继续 / 玩家回合 / 选项 / 下一步栏 / 位置推断）
      turns-hud-inject.js  HUD 户型图「随时插入剧情」弹窗与全局点击委托
      turns-game-turn.js   主持模式输入拦截 + 记录弹窗的重新生成 / 删除这一轮
      turns-assets.js      场景资源自动生成（队列 / 重试）
    postprocess.js         createPostprocess：提示注入 / 引擎结果回写 / 回复清理 / 失败重试
    settings-panel.js      createSettingsPanel：总开关 / 启用状态应用 / 设置块绑定
  widgets/                 ★ 控件插件机制（P2）
    registry.js            控件类型注册表（纯函数，可单测）
    builtin.js             13 个内置类型的声明（默认值 / renderBody / editorFields）
    render-body.js         内置控件的 HUD 正文渲染（按类型独立函数）
    editor-fields.js       编辑弹窗的类型专属字段 + 户型图窥视点编辑器 DOM 辅助
  ui/                      ★ ui.js 拆出的子模块（P3）
    theme.js               主题控制（<html data-yy-theme>）
    widgets-view.js        renderWidget / renderMap / renderCharCards / renderQuestCard / renderClocks / widgetCollapsed / SPRITE_ALIASES
    hud-view.js            renderHud（面板「HUD」页）
    settings-view.js       renderSettings（面板「设置」页）+ openSettingsGroups
    widget-editor.js       createWidgetEditor 装配根：✎ 控件编辑 / 新建弹窗、阈值与地图事件行编辑器、
                           预置控件增删改、HUD 控件提示词列表（openWidgetList）
      widget-editor-state.js  弹窗运行态 wes（editorEl / editorDrag / widgetListModal / widgetListDrag）
      widget-form.js       表单 HTML 与触发行读写（THR_OP_OPTIONS / mapTriggerRowHtml / sendTriggerRowHtml / widgetEditorHtml）
      widget-editor-core.js  弹窗骨架 ensureEditor、打开 / 关闭 / 删除、blankWidget / newWidgetId / presetWidgetList
      widget-save.js       保存 saveWidgetEditor（表单 → 控件对象 + 校验 + 落盘）
      widget-list-modal.js HUD 控件提示词列表弹窗
      widget-preset-add.js 按预置库添加控件 addPresetWidget
    stage.js               createStageLayer(deps)：面板舞台层（背景 + 立绘 + 表情立绘解析）
    hud-layer.js           createHudLayer(deps)：倒计时运行时、地图控件迁移、HUD 卡片拖拽、双人姿势舞台、
                           作息控件修复、applyHud / stopTimers / migrateHudState
    panel-body.js          createPanelBody(deps)：面板各 tab 的 [data-mari-action] 点击、设置项 change、
                           单价输入防抖保存、聊天标记 / 文本覆盖、控件显隐勾选等事件绑定（bindBody）
    chrome.js              createChrome(deps)：工具栏拖动与模式菜单、面板折叠 togglePanel 与标题栏拖动、openTab
                           （共享的 activeTab / collapsed 放在宿主传进来的 uiState 对象上）
  gameui/                  ★ gameui.js 拆出的子模块（P3；gameui.js 保留 DOM 挂载 / 主点击委托 / 开关与 update 入口）
    state.js               createGameState(handlers)：全屏游戏界面共享运行态 gs（root/els/opened/lastState/
                           播放状态/计时器/弹窗状态 + getSettings/getState/getChat/visibleWidgets/R）
    util.js                clamp100 / fmtTimer / nl2br / periodLabel
    hud-view.js            createHudView(gs)：pills、地图区、四角图标、角色气泡、舞台、倒计时走字、角落弹层、applyMapZoom
    playback.js            createPlayback(gs, deps)：分段解析、打字机、下一步 / 自动播放 / 选项、回复完成后同步（syncFromChat）
    modals.js              createModals(gs, deps)：记录 / 背包 / 角色资料弹窗（openModal / closeModal）
  hudmap/                  ★ hudmap.js 拆出的子模块（P3；hudmap.js 为 barrel，对外 API 不变）
    config.js              默认地图数据 / 控件查找 / 配置解析 / 房间匹配
    occupants.js           房间占用与在场分布（matchRoom / roomOccupants / roomView）
    scene.js               家具前景后景 / 半景遮罩 / 小人 / 漏音 SVG
    size.js                尺寸记忆 / 拖拽缩放 / 全屏切换
    stagefx.js             舞台窥视特效
    render.js              主渲染 renderHudHomeMap
  schedule/                ★ schedule.js 拆出的子模块（P3；schedule.js 为 barrel，对外 API 不变）
    model.js               默认配置 / normalize / 时间换算 / 角色匹配
    gen.js                 AI 生成作息（提示词 + 解析校验 + 修复报告）
    runtime.js             scheduleSnapshot / readScheduleField / 提示词渲染 / HUD 卡片
    mapinfo.js             房间来源解析（家庭户型图 / 节点地图 / 自定义）
    panel.js               全屏可拖拽编辑面板（装配根，只导出 openSchedulePanel / closeSchedulePanel）
      panel-state.js       运行态 ps（panelEl / panelCtx / panelDraft / panelDragWindow）
      panel-view.js        HTML 渲染（时间轴 / 检查器 / AI / 提示词 / JSON / 整窗骨架）
      panel-actions.js     草稿与数据动作（保存 / 服务端 action / 拖动计算 / AI 生成）
      panel-wire.js        DOM 交互绑定 + 面板开关
  wizard/                  ★ wizard.js 拆出的子模块（P3；wizard.js 为装配根，仍导出 createWizard）
    constants.js           模式 / 题材 / 基调 / 尺度表 + opts / genParts / parseCustomHud / buildCustomHudTemplate
    state.js               向导运行态 wz（overlay / el / state / chars / busy 等 13 个字段）
    presets.js             预置 HUD 控件读取 / 勾选 / 归一化 / 防抖保存
    drag.js                向导卡片标题栏拖动（bindWizardDrag / restoreWizOffset）
    build.js               overlay 骨架构建 + 全部点击 / 输入 / 勾选事件
    render.js              步骤条、各步骤表单、HUD 控件清单 / 预置勾选、确认页摘要
    worldgen.js            一键生成完整世界 / AI 润色世界观
    flow.js                open / close / toggleChar / next / buildPayload
  styles/tokens.css        ★ 设计变量（三层：基础 / 语义 / 主题）
  styles/legacy.css        旧样式（待 P4 按组件迁出）
  styles/skin.css          ★ 幻夜皮肤层（只覆盖外观属性，不改布局）
  api.js commands.js segments.js rules.js hudmap.js schedule.js pairstage.js
  ui.js gameui.js wizard.js panels.js start.js nextbar.js draggable.js
  widget-presets.js zh.js
build/build.mjs            构建：tokens + legacy + skin → style.css
tests/                     单元测试（node --test）
dev/skin-preview.html      皮肤静态预览页（开发验色用）
vendor/                    前端本地引擎产物（勿手改）
style.css                  ★ 构建产物，请勿直接编辑
```

### 依赖注入约定（P3）

- 跨模块共享的运行期状态一律 `import { rt } from '../state/store.js'`（`rt.state` / `rt.ui` / `rt.gameUI` / `rt.busy` / `rt.quietDepth` …）。
- 域模块不 import `index.js`；需要的酒馆桥接与上层函数由 `createXxx(deps)` 注入。
- 两个域互相调用时（turns ↔ postprocess、world → preset-lib 的通知回调），在 `index.js` 组装处用箭头延迟转发，避免模块求值顺序导致的 TDZ。
- 新增一次性数据迁移：在 `settings-migrate.js` 的 `MIGRATIONS` 末尾加一条并 `SETTINGS_SCHEMA_VERSION +1`，不改旧条目。

## 开发

需要 Node ≥ 20（本机在 `C:\Users\admin\AppData\Local\Programs\node-v22.20.0-win-x64`，当前 shell PATH 里没有 `node` 时可直接用全路径）。

**扩展目录内不放 `node_modules`**（`esbuild` / `eslint` 等开发依赖已移到 `D:\SillyTavern\yanyuantai-dev\`，那里有独立的 `package.json`、`node_modules`、`package-lock.json`、`eslint.config.js`；扩展目录只保留零依赖的 `build/`、`tests/` 与 `package.json` 脚本）。

```bash
npm run build     # 合并样式 → style.css（纯 node 内置模块，无需依赖）
npm run watch     # 监听 src/styles/*.css 自动重建
npm test          # node --test 跑 tests/*.test.mjs（纯 node 内置；含导入导出静态校验）
npm run lint      # 调用 ../yanyuantai-dev 里的 eslint（0 error / 3 warning 基线）
```

改样式的规矩：**只改 `src/styles/*.css`，再 `npm run build`**；颜色一律用 `var(--yy-*)`，不要在业务样式里写死色值。

## 三套皮肤

`设置 → 🖥 界面与显示 → 界面主题`，或直接改 `<html data-yy-theme>`：

| id | 名称 | 气质 |
|---|---|---|
| `aurora` | 幻夜极光（默认） | 蓝 → 紫 → 青 极光渐变 |
| `sakura` | 绯夜樱雨 | 粉 → 紫 → 暖橙 |
| `ember` | 熔金余烬 | 琥珀 → 红 → 金 |

主题只覆盖 `--yy-accent* / --yy-bg* / --yy-aurora*` 等语义变量，组件与布局不随主题变化。

## 控件插件机制（P2）

新增一种 HUD 控件，只需给类型注册一份声明，不用改 `ui.js`：

```js
window.YanyuantaiWidgets.register({
    type: 'my_meter',            // 类型键（必填，唯一）
    label: '🧪 我的仪表',         // 编辑器下拉文案
    icon: '🧪',                  // 新建时的默认图标
    prompt: '……',               // 新建时的默认提示词
    pinned: false,               // true = 常驻左上角地图区（编辑器不显示「位置」）
    order: 200,                  // 下拉排序
    defaults: () => ({ value: 0, max: 100 }),   // 新建时的初始字段
    renderBody: ({ widget, accent }) => `<b>${widget.value}/${widget.max}</b>`,  // HUD 正文 HTML（可选，缺省显示 widget.value）
    editorFields: (w, ctx) => `<label>当前值<input type="number" data-wg-field="value" value="${w.value ?? 0}"></label>`, // 编辑弹窗专属字段（可选）
});
```

- 编辑器外壳字段（标题 / 图标 / 位置 / 主题色 / 绑定角色 / 阈值触发 / 提示词）由 `widgetEditorHtml` 统一提供。
- `ctx` 含水合上下文：`{ settings, state, scope, isNew }` 供 `defaults` / `editorFields` 使用。
- `src/widgets/*` 为纯数据 + 纯函数（不碰 DOM 事件），`tests/widgets*.test.mjs` 直接覆盖；`tests/imports.test.mjs` 静态校验所有本地 import 的命名导出存在（防「漏 export 导致整页不加载」）。

## 数据与兼容

- 设置键：`extension_settings['yanyuantai']`。首次启动若新键为空，会从旧键 `extension_settings['marinara-engine']` 深拷贝一份（旧键只读不动，留给原版扩展）。
- 后端接口仍走 `/api/plugins/marinara-engine`（P5 再拆命名空间）；后端存档文件位于 `plugins/marinara-engine/data/`，本次未改动其格式。
- 日志前缀：`[yanyuantai]`；设置块 DOM id：`#yanyuantai-settings`。
- 运行提醒：在酒馆「扩展管理」中**停用原版 `marinara-engine` 扩展**，只启用本副本，避免两套界面叠加。
- 双实例冲突自检（`src/core/conflict.js`）：若原版仍处于启用状态，副本加载时会检测到已挂载的 `#mari-toolbar` / `#mari-game`，暂停自身挂载并弹出「停用原版 · 启用言渊台」一键提示（写入 `extension_settings.disabledExtensions` 的 `third-party/marinara-engine` 并保存刷新），避免同名 DOM 抢占导致「退出游戏界面后点 🎮 游戏界面没反应」。副本 `loading_order` 设为 210，保证原版（200）先挂载以便检测。
