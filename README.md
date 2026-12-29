# 言渊台 · Marinara 重构版（`yanyuantai`）

SillyTavern 第三方扩展（前端 + 可搭配 `plugins/marinara-engine` 后端插件运行，缺后端时自动降级到浏览器本地引擎）。
本目录是原版 `marinara-engine` 扩展的**独立重构副本**：命名空间、设置键、样式与构建均已分离，可与原版并存，但请勿同时启用两个（会挂两套界面）。

## 当前状态（P0 + P1 + P2 + P3 + P4 + P5 + P6）

| 阶段 | 内容 | 状态 |
|---|---|---|
| P0 | 独立命名空间（`yanyuantai`）、旧设置一次性迁移、删冗余产物、git 基线 `pre-refactor`、工程化脚手架 | ✅ |
| P1 | 设计变量 `tokens.css`、三套主题皮肤 `skin.css`、CSS 构建脚本、`core/dom.js` 工具去重、主题设置项 | ✅ |
| P2 | HUD 控件插件化：registry + `renderBody` 正文渲染 + `editorFields` 声明式表单；控件规格单一事实来源 `src/widgets/definitions.js` → 构建同步为后端 `engine/widget-spec.js`（`engine/widgetRegistry.js` 供 hud / ruleEngine / prompt-presets 读 kind 与世界生成清单，后端不再手写类型表）；前端阈值字段 / 保存分流 / meter 判断也统一走 `widgetKindOf(type)`（`rules.js`、`widget-save.js`、`stagefx.js`、`hud-view.js`、`widgets-view.js`、`wizard/render.js`） | ✅ |
| P3 | 巨文件拆分 + 状态收敛：`index.js` 3056→~593 行（装配根）；运行态进 `state/store.js`；一次性迁移改版本化迁移链；启动合并为 `bootOnce` 幂等；业务分 8 个域模块（`src/domains/*`）；`hudmap.js` / `schedule.js` 拆目录 + barrel；`ui.js` 2397→410 行（子模块在 `src/ui/`）；`gameui.js` 1044→343 行（子模块在 `src/gameui/`，运行态集中在 `gs`） | ✅ |
| P4 | 视觉组件化：Lucide 内联 SVG 图标系统 `src/ui/icons.js`（界面 emoji 全替换，控件数据自身的 `icon` 字段保持任意字符兼容）；a11y 统一 `src/ui/a11y.js`（弹窗焦点陷阱 / Esc 弹窗栈 / 焦点归还）；z-index 阶梯 token（`--yy-z-*`）；面板 8 个 tab 并 3 组（状态 / 剧情 / 系统）；移动端（≤768px）底部抽屉 + 遮罩 + HUD 横向胶囊条；`:focus-visible` 统一焦点环；危险操作统一走 ConfirmDialog；Toast 右上角堆叠 | ✅ |
| P5 | 后端与收尾：`plugins/marinara-engine` 路由按域拆到 `routes/*.js`（41 个路由，`index.js` 只剩 34 行注册）+ `routes/kit.js` 的 `guard` 统一 500 JSON 契约；`engine/storage.js` 原子写（临时文件 + rename）+ `.bak` 备份 + 损坏隔离；`engine/migrations.js` 状态迁移链（`v1 → v2` 自动升级）；`build/build-local-engine.mjs` 把后端 `index.js + engine/ + routes/` 同源打进 `vendor/marinara-engine.local.js`（垫片补 `copyFileSync` / `renameSync`）；后端 `tests/` 37 条（含规则引擎阈值触发）、扩展单测 67 条（含作息时间 / 偏差）；`shot10` 离线端到端回归 | ✅ |
| P6 | 真正可扩展化：① 控件注册接口补齐 `editorFields` / `saveWidget`(别名 `save`) / `toPrompt` / 阈值字段约定；保存时自动把非宿主 `data-wg-field` 收进 `widget.config`，`renderBody` / `editorFields` 拿到合并后的视图，阈值触发器支持自定义字段（含 `config.<字段>` 点路径）；② 后端 `hud.js` / `ruleEngine.js` 对 `custom:true`（或 `kind:'custom'`）控件原样保留 `type` / `config` / 顶层自定义字段并支持阈值读取，`widgetPromptLines` 自动追加 `控件摘要：config.promptLine`；③ 新增功能插件注册表 `src/core/features.js`：`registerFeature / getFeature / initFeatures / setFeaturesHostEnabled / featureSettingsGroups / bindFeatureSettings`，支持 `init(ctx)` 返回 controller（`boot/destroy/setHostEnabled`）与设置页折叠分组（`settings.html(ctx) + bind(root, ctx)`），晚注册自动初始化；④ 秘语 Hub 迁入 `src/hub/feature.js` 注册为 `id:'hub'` 功能插件，核心删除所有 Hub 硬编码接线；全局暴露 `window.YanyuantaiFeatures`；新增 `tests/features.test.mjs`、`tests/widget-custom.test.mjs`，后端新增 custom normalize / 阈值测试；`shot16`、`shot17` 端到端验收 | ✅ |
| NTR 情景 | 已并入主持 + 地图系统（2026-12-29 重做）：① NTR 不再是独立小引擎——删除独立场景 / 独立记录账本 / 独立 viewer / 历史二次过滤 / localStorage 状态，角色位置、下一拍视角、漏字与历史裁剪全部复用主持调度 + 户型感知 + 酒馆历史；② 只保留控件 `config`（观察者 / 隐秘双方 / 起疑阈值 / 阶段 / 三组数值 / 标签说明）与通用提示词，随游戏存档落盘并参与快照回退；默认观察者自动取反派（《秀儿的欲望》= 王建国），隐秘双方默认玩家 + 其余登场角色（峰儿 / 王秀兰）；③ 提示词走标准 HUD 控件通道（`hud.widgetPromptLines`），动态拼入当前阶段、角色位置、下一拍视角与数值，只随控件归属的主持人下发；模型回复里的 `[ntr: stat / stage]` 由服务端 `engine/tags.js` 解析并写回控件 `config`（标签自动剥离，起疑达阈值自动进 `suspected`）；④ 前端面板展示当前情景 / 数值 ±5 / 阶段切换，并用 `/ntr/view` 复用 `perception.filterRoleplayHistory` 投影酒馆历史（只读预览，不改写历史）；⑤ `tests/ntr.test.mjs` 6 条 + 真实存档提示词验证（主主持带 NTR 块、配角主持不带） | ✅ |
| 统一控件 | 言渊台只有一套控件体系：秘语 Hub 与 NTR 模拟已作为内置控件类型收进 `src/widgets/definitions.js`（`hub` / `ntr_sim`，`kind:'custom'`），可在「设置 → HUD 控件」快捷添加、与普通控件一样勾选隐藏 / 编辑 / 删除，并补进预置控件库；设置表单在各自控件编辑框里（`src/hub/settings-html.js`、`ntrSettingsHtml`），不再是独立「插件管理」分组；引擎仍由 `src/core/features.js` 启动，但只有当前会话 `state.hud.widgets` 里存在且未隐藏对应控件时才运行（`src/widgets/feature-widgets.js` 同步 hostEnabled，删控件即停用并隐藏悬浮按钮）；全局可编辑「控件融入提示词」挪到 HUD 控件分组（`data-setting="pluginIntegrationPrompt"`，清空即不注入），`src/core/plugin-prompt.js` 自动拼在 Hub 协议 / NTR 规则最前面；窗口拖动缩放沿用 `src/floating-panel.js`；`tests/plugin-manager.test.mjs` + `shot22-widget-unify-e2e.mjs` 端到端验收（当前测试 147 条） | ✅ |
| 体验 | 游玩反馈（v2.0.0 之后）：数值差值气泡（本回合 `+N/-N` 短暂显示在控件 / 角色卡数值旁）+ 面板状态页「近期变化」；规则触发「剧情事件」列表（规则名 / 动作类型 / 注入文本 / 待注入或已注入，`state.ruleEvents` + 后端事件补 `type`）；「↶ 回退上一轮」（下一步条 + 全屏游戏界面，确认弹窗后回退数值与聊天，复用记录弹窗同一套逻辑）；`tests/delta.test.mjs` + `tests/turn-experience.test.mjs`；`shot13` 体验端到端 | ✅ |

## GitHub 发布仓库

`https://github.com/weiye258/juesebanye_youxi` 是发布仓库（旧版「角色扮演游戏插件」仓库的延续，已并入 v2 重构版历史）：

- 仓库根 = 本扩展（`manifest.json` / `index.js` / `style.css` / `src/` / `vendor/` / `build/` / `tests/`）
- `server-plugin/` = 后端 `plugins/marinara-engine` 的源码镜像（只含已跟踪源码，不含 `data/` 运行数据），随扩展一起发布
- `install.sh` = 手机 Termux / Linux 安装脚本（复制扩展文件到酒馆扩展目录）

本地开发仍是两个独立仓库（`data/aser/extensions/yanyuantai` + `plugins/marinara-engine`），发布时把后端已跟踪文件导出覆盖 `server-plugin/` 后一起推送。默认后端路径 `../../../../plugins/marinara-engine` 不存在时，`npm run build` / `npm test` 自动回退到 `server-plugin/`（也可用 `--engine=<dir>` / `YY_ENGINE_DIR` 指定）。

## 目录

```
manifest.json              扩展清单（display_name: 言渊台 · Marinara 重构版）
install.sh                 手机 Termux / Linux 安装脚本（复制根扩展文件到酒馆扩展目录）
server-plugin/             ★ 后端 plugins/marinara-engine 的源码镜像（GitHub 发布用；本地开发不读它）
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
    plugin-prompt.js       ★ 全局插件融入提示词：默认值 / 读取 / 包在功能插件规则最前面
  floating-panel.js        ★ 通用浮窗：拖动位置 + 八向缩放 + 几何落盘（功能插件窗口共用）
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
    turn-round.js         findLastRound：聊天里最后「一轮」的消息序号（回退上一轮 / 记录弹窗共用同一套划分；纯函数）
    postprocess.js         createPostprocess：提示注入 / 引擎结果回写 / 回复清理 / 失败重试
    settings-panel.js      createSettingsPanel：总开关 / 启用状态应用 / 设置块绑定
  widgets/                 ★ 控件插件机制（P2）
    definitions.js         ★ 控件类型唯一事实来源（纯数据：type / kind / order / icon / label / prompt / pinned / defaults / worldgen）
    registry.js            控件类型注册表（纯函数，可单测）
    builtin.js             注册适配层：注册 definitions 的类型并挂 renderBody / editorFields
    render-body.js         内置控件的 HUD 正文渲染（按类型独立函数）
    editor-fields.js       编辑弹窗的类型专属字段 + 户型图窥视点编辑器 DOM 辅助
    delta.js               ★ 数值变化反馈（纯函数 + 内存状态）：收集可比较数值 / 差值 / 气泡 TTL / 近期变化
  ui/                      ★ ui.js 拆出的子模块（P3）
    icons.js               ★ 图标系统（P4）：Lucide 内联 SVG 注册表 ICONS + icon(name, opts) / hasIcon / ICON_NAMES
    a11y.js                ★ 可访问性（P4）：trapDialog(root, {onClose, initial, autoFocus}) 焦点陷阱 + Esc 弹窗栈 + 焦点归还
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
  hub/                     ★ 秘语 Hub（言渊台内置功能模块：角色亲密档案 / 情景卡 / 意图短语 / 高光回顾；独立浮动按钮 + 侧滑抽屉，不依赖言渊台皮肤组件；数据在 localStorage `yyhub_v1`，设置入口在面板「设置 → 秘语 Hub」）
    controller.js          装配：数据引擎 + 酒馆桥接 + 独立抽屉 UI + AI 回复 `[秘语｜…]` 标签处理（随言渊台启动，不再作为独立酒馆扩展）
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
  ntr/                     ★ NTR 情景插件（已并入主持 + 地图系统：配置随控件 config、提示词走标准 HUD 通道、[ntr] 服务端解析）
    model.js               前端纯函数：默认角色推断 / config 归一化 / 数值与摘要（无独立账本 / 无 localStorage）
    controller.js          轻量控制器：读写当前控件 config、手动 ±5 / 切阶段、调用 /ntr/view 投影酒馆历史、控件编辑表单 HTML
    ui.js                  浮动按钮 + 可拖动缩放抽屉：当前情景 / 阶段与数值 / 视角过滤记录投影（只读）
    feature.js             注册到功能插件注册表（仅负责面板启停）
  server-plugin/engine/ntr.js  后端 NTR 情景纯函数：renderPrompt（随归属主持人下发）、applyTag（stat / stage 写回控件 config）、旧控件迁移
  styles/tokens.css        ★ 设计变量（三层：基础 / 语义 / 主题；含 --yy-z-* 层级阶梯与 --yy-dur-* 动效 token）
  styles/hub.css           ★ 秘语 Hub 独立界面样式（#yyhub- / .yyhub- 前缀，只取酒馆主题变量 --SmartTheme*，不依赖言渊台皮肤）
  styles/ntr.css           ★ NTR 模拟独立界面样式（#yy-ntr- / .yy-ntr- 前缀：悬浮按钮、抽屉、地图舞台与泄露/剪影动效）
  styles/floating.css      ★ 通用浮窗拉伸手柄样式（.yy-float-rs-*，供 floating-panel.js 使用）
  styles/legacy.css       旧样式（组件样式逐步迁出；根级浮层的 z-index 已统一引用 --yy-z-*；含插件管理嵌套分组样式）
  styles/skin.css          ★ 幻夜皮肤层（只覆盖外观属性，不改布局）
  api.js commands.js segments.js rules.js hudmap.js schedule.js pairstage.js
  ui.js gameui.js wizard.js panels.js start.js nextbar.js draggable.js
  widget-presets.js zh.js
build/build.mjs            构建总入口：style.css（tokens + legacy + skin）+ 控件规格同步 + 本地离线引擎
build/build-widget-spec.mjs   ★ 控件规格同源（P2）：src/widgets/definitions.js → 后端 engine/widget-spec.js
build/build-local-engine.mjs  ★ 同源构建（P5）：后端 index.js + engine/ + routes/ → vendor/marinara-engine.local.js
build/local-engine-shim.js    ★ 本地引擎运行时垫片源（fs / path / crypto / express / Buffer 的浏览器实现；含 copyFileSync / renameSync）
build/local-engine-boot.js    ★ 本地引擎启动器（模块加载器 + 假 express router + __call 请求分发）
tests/                     单元测试（node --test，144 条；含导入导出静态校验、图标注册表校验、控件规格同源校验、本地引擎同源校验、作息时间与偏差、规则引擎阈值触发、数值差值、剧情事件行 / 回退轮次、秘语 Hub 标签协议 / 档案 / 存储 / 引擎、功能插件注册表、插件管理 / 全局插件融入提示词、自定义控件注册/保存/阈值、NTR 模拟场景/声音传播/遮挡/视角上下文/功能钩子、NTR 真实游戏适配/自动换角/跨房间物理）
docs/ARCHITECTURE.md       架构与数据流（请求链路 / 同源构建 / 持久化与迁移 / 约定速查 / 测试矩阵）
docs/adding-a-widget.md    ★ 新增 HUD 控件教程（内置路线 + 第三方运行时注册 + 常见坑）
dev/skin-preview.html      皮肤静态预览页（开发验色用）
vendor/                    本地离线引擎（勿手改；改后端后 npm run build 同源重建，见 P5 约定）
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
npm run build     # 样式 → style.css，并同源重建 vendor 本地引擎（纯 node 内置模块，无需依赖；--no-engine 只建样式）
npm run watch     # 监听 src/styles/*.css 自动重建
npm test          # node --test 跑 tests/*.test.mjs（纯 node 内置，当前 144 条；含导入导出静态校验 + 图标注册表校验 + 控件规格同源校验 + 本地引擎同源校验 + 作息时间与偏差 + 数值差值 + 剧情事件行 / 回退轮次 + 秘语 Hub + 功能注册表 / 自定义控件 + NTR 模拟）
npm run lint      # 调用 ../yanyuantai-dev 里的 eslint（0 error / 3 warning 基线）
```

改样式的规矩：**只改 `src/styles/*.css`，再 `npm run build`**；颜色一律用 `var(--yy-*)`，不要在业务样式里写死色值。

### P2 约定（控件类型同源）

- **唯一事实来源**：控件类型的元数据（`type` / 行为类别 `kind` / `order` / `icon` / `label` / `prompt` / `pinned` / 新建默认字段 `defaults` / 世界生成说明 `worldgen`）只写在 `src/widgets/definitions.js`。前端 `builtin.js` 只是注册适配层（再挂 `render-body.js` / `editor-fields.js` 的渲染函数）；依赖上下文的初始值放 `defaultsWithContext`（只在前端用，不进后端 JSON）。
- **同步到后端**：`npm run build` 会先跑 `build/build-widget-spec.mjs`，把 `widgetSpecForBackend()` 写成 `plugins/marinara-engine/engine/widget-spec.js`（CommonJS，自动生成、勿手改），再重建本地引擎（vendor）；也可以单独 `node build/build-widget-spec.mjs [--engine=<dir>]`。`tests/widget-spec.test.mjs` 逐字比对后端文件与源，忘记同步即单测失败（找不到后端时自动跳过）。
- **后端怎么用**：`engine/widgetRegistry.js` 从规格派生 `WIDGET_TYPES` 集合、`widgetKind(type)`、`isMeterType(type)`、`widgetTypesOfKind(kind)`、`worldgenTypes()`；`hud.js` / `ruleEngine.js` 用 `kind` 判断字段语义与 `[widget]` 指令，`prompt-presets.js` 的默认 `worldgenWidgetTypes` / `worldgenWidgetSchema` 类型清单由规格生成。后端不要再手写控件类型数组或 `progress_bar || gauge || relationship_meter` 这类判断。
- **前端也按 `kind` 判定**：`definitions.js` 导出 `widgetKindOf(type)` / `isMeterWidgetType(type)`；`src/rules.js`（可阈值类型 / `thresholdFieldKey`）、`src/ui/widget-save.js`（meter 字段保存）、`src/hudmap/stagefx.js`、`src/gameui/hud-view.js`、`src/ui/widgets-view.js`、`src/wizard/render.js` 都改用它，不要再写 `progress_bar || gauge || relationship_meter` 这类清单。
- **新增控件类型**（保姆教程：[docs/adding-a-widget.md](docs/adding-a-widget.md)）：在 `definitions.js` 加一项（`type` + `kind` + 文案 + `prompt` + `defaults`，需要世界生成再加 `worldgen`）→ 在 `render-body.js` / `editor-fields.js` 补渲染 → `npm run build` → 更新测试计数。后端无需改类型清单即可 `normalizeWidget` 认识新类型（**在线后端需重启酒馆后才读到新 `widget-spec.js`**）；若要新的字段语义，优先扩展 `kind` 并同步 `hud.js` / `ruleEngine.js` 的 `kind` 分支。

### P4 约定（图标 / 层级 / 可访问性）

- **图标**：界面图标统一 `import { icon } from './ui/icons.js'`，用 `icon('name', { size, cls })` 生成 24×24 描边 SVG（`currentColor`、`aria-hidden`、`class="yy-ic"`）；未知名降级为 `circle`。新增名字须同时进 `ICONS` 注册表——`tests/icons.test.mjs` 会扫描 `src/**` 里 `icon('…')` 的引用，写错即测试失败。**控件数据自身的 `icon` 字段仍允许任意字符/emoji**（用户数据，不替换），只有界面调试图标走注册表。
- **层级**：根级浮层只用 `tokens.css` 的 `--yy-z-*`（HUD 60 → 面板 9985 → 游戏 100060 → 弹窗 100xxx → Toast 100450 → 工具栏 2147483000 → 插入弹窗 / 致命错误）；组件内部的局部叠放（地图节点、时间块等）继续用小整数。新增弹层先在这里取档，不写魔数。
- **弹窗可访问性**：打开的弹窗（含动态创建的）一律 `const untrap = trapDialog(root, { onClose, initial })`，关闭时调 `untrap()`（归还焦点）；Esc 只关当前栈顶，Tab 在弹窗内循环，嵌套弹窗（如面板上再开确认框）自动入栈出栈。手写 `keydown Escape` 的监听不要再加。
- **移动端**（`max-width: 768px`）：面板是底部抽屉（`#mari-panel:not(.collapsed)` + `#mari-panel-backdrop`，`body.mari-sheet-open` 时隐藏工具栏 / 游戏按钮 / 下一步条），点遮罩、`Esc` 或右上角「−」收起；HUD 左右两栏改为横向滑动胶囊条。窄屏下禁用面板标题栏拖动。
- **`html { height: 100% }`**（`skin.css` 首行）：酒馆 `style.css` 给 `html` 设了 `translateZ(0)`，窄屏下 `body` 是 `position:fixed`，不撑高 `html` 的话所有 `position:fixed` 浮层（抽屉 / 遮罩 / HUD / 弹窗）的包含块高度会塌成 0。
- **Toast / 确认框**：`showToast(msg, { kind, duration })` 在 `#mari-toast` 内追加 `.mari-toast-item`（右上角堆叠，最多 4 条，点击可提前关闭）；危险操作不要用 `window.confirm`，统一 `await mariConfirm(title, lines, okText)`（`src/domains/session-ops.js` 导出，自带焦点陷阱）。
- **焦点环**：`skin.css` 给本扩展容器内的可聚焦元素统一 `:focus-visible` 描边（`--yy-accent` 2px + 2px offset）；表单控件保留自己的光晕。`prefers-reduced-motion` 下抽屉 / Toast 动画关闭。

## 后端插件（P5）

服务端插件在独立目录：`D:/SillyTavern/plugins/marinara-engine`（自己的 git 仓库，也被原版扩展共用——只加不改旧语义）。

```
plugins/marinara-engine/
  index.js              入口：只做 router.use(json) + 注册各域路由（~34 行）
  routes/
    kit.js              公共件：getState(req,res) / guard(handler) / bad(res,msg) / logEvent / brief
    summary.js          publicSummary(state)：所有响应的 state 字段统一来源
    meta.js             status / state / widgets/existing / reset / import / mode
    world.js            world/init / worldgen/prompt / world/edit
    turn.js             prompt / turn/prepare / turn/process / snapshot / rollback / roll / director / stage / opening
    session.js          roster/sync / char/update / widgets/save / schedule/action / party/sheet / checkpoint / session
    rulesets.js         ruleset/*（含规则集文件读写）
    presets.js          prompts/presets* / llm-log/* / log
    assets.js           assets/generate / asset/:key/:file
  engine/
    storage.js          ★ writeFileAtomic / writeJsonAtomic / readJsonWithBackup / quarantineCorrupt
    migrations.js       ★ 存档迁移链：CURRENT_VERSION + MIGRATIONS[]
    widget-spec.js      ★ 自动生成（勿手改）：控件类型规格，来自扩展 src/widgets/definitions.js
    widgetRegistry.js   ★ 控件类型运行时查询：WIDGET_TYPES / widgetKind / isMeterType / worldgenTypes
    template.js         新聊天继承同群组设置的逻辑
    state.js …          原有引擎（state / tags / prompts / perception / ruleEngine / schedule / hud / world …）
  tests/                node --test（37 条：storage / migrations / routes 契约 / widgets 控件行为 / rules 阈值触发）
  eslint.config.mjs    后端 lint 配置（CommonJS + Node 全局）
  package.json         提供 "npm test" 与 "npm run lint"（lint 用 yanyuantai-dev 里装的 eslint）
```

```bash
cd D:/SillyTavern/plugins/marinara-engine && npm test && npm run lint   # 37 条后端单测 + lint（0 error / 11 warning 基线）
# 扩展侧：cd D:/SillyTavern/data/aser/extensions/yanyuantai && npm run build && npm test   # 会同步控件规格并重建 vendor，校验 144 条
```

### P5 约定（后端 / 持久化 / 本地引擎）

- **新增后端接口**：在 `routes/<域>.js` 里写 `router.post('/x', guard((req, res) => { ... }))`（`guard` 自动捕获同步抛错与 async reject，统一回 500 `{ ok:false, error }`）；需要状态时 `const state = getState(req, res); if (!state) return;`；400 用 `bad(res, '原因')`；响应的 `state` 一律 `publicSummary(state)`；控制台事件日志用 `logEvent('...')`。不要在 `index.js` 里加路由。
- **JSON 写盘**：所有存档 / 快照 / 日志 / 预设 / 规则集写入走 `engine/storage.js` 的 `writeJsonAtomic`（临时文件 → 旧文件备份成 `.bak` → `renameSync` 原子替换），不要直接 `fs.writeFileSync`；读取用 `readJsonWithBackup`（主文件坏了自动回退 `.bak`）；主文件与备份都坏时用 `quarantineCorrupt` 改名成 `.corrupt-<时间戳>` 保留现场，不静默覆盖。`saveState` 的重试循环保留。
- **存档版本迁移**：`engine/migrations.js` 的 `MIGRATIONS` 末尾追加新条目（`version = CURRENT_VERSION + 1`，幂等、只补缺不删字段），并把 `CURRENT_VERSION +1`；`loadState` 读取旧存档时逐级升级，升级后自动写回（写入前旧版本已备份为 `.bak`）。已是新版或更高版本的存档原样保留。
- **本地引擎同源构建**：`vendor/marinara-engine.local.js` 由 `build/build-local-engine.mjs` 从后端（默认 `../../../../plugins/marinara-engine`，可 `--engine=<dir>` 或 `YY_ENGINE_DIR` 覆盖）逐文件打包生成，**禁止手改 vendor**。改完后端后跑一次 `npm run build`（或 `node build/build-local-engine.mjs`）；`tests/local-engine.test.mjs` 会逐字比对 vendor 与后端源码，忘记重建即测试失败（找不到后端时该组测试自动跳过）。后端用到的新 `fs` API 需同步补到 `build/local-engine-shim.js`（目前支持 existsSync / statSync / readFileSync / writeFileSync / mkdirSync / unlinkSync / readdirSync / copyFileSync / renameSync）。`parseLocalEngineModules` 可用于测试解析 vendor 里的模块。
- **本地模式**：`localStorage.marinara_force_local = '1'` 强制走浏览器本地引擎（IndexedDB）；`shot10.mjs` 是离线端到端回归（不发任何 `/api/plugins/marinara-engine` 请求、写入生成 `.bak`、刷新后 IndexedDB 恢复）。

## 三套皮肤

`设置 → 🖥 界面与显示 → 界面主题`，或直接改 `<html data-yy-theme>`：

| id | 名称 | 气质 |
|---|---|---|
| `aurora` | 幻夜极光（默认） | 蓝 → 紫 → 青 极光渐变 |
| `sakura` | 绯夜樱雨 | 粉 → 紫 → 暖橙 |
| `ember` | 熔金余烬 | 琥珀 → 红 → 金 |

主题只覆盖 `--yy-accent* / --yy-bg* / --yy-aurora*` 等语义变量，组件与布局不随主题变化。

## 控件插件机制（P2）

完整教程（含字段语义表、测试要改哪里、常见坑）见 [docs/adding-a-widget.md](docs/adding-a-widget.md)。两种加控件的方式：

### 内置控件（随扩展发布，前后端同源）

1. `src/widgets/definitions.js` 的 `WIDGET_SPEC.types` 加一项（`type` / `kind` / `order` / `icon` / `label` / `prompt` / `pinned` / `defaults`，可选 `worldgen`；依赖上下文的初始值放 `defaultsWithContext`）。
2. `src/widgets/render-body.js` 的 `builtinRenderBodies` 挂正文渲染 `({ widget, accent, icon, state }) => html`（纯函数，只返回 HTML）。
3. `src/widgets/editor-fields.js` 的 `editorFieldRenderers` 挂编辑字段 `(w, ctx) => html`（字段用 `data-wg-field="…"` 标记；复用 meter 字段可直接写 `my_type: meterFields`）。
4. `npm run build`：同步后端 `engine/widget-spec.js`（`hud.js` / `ruleEngine.js` / `prompt-presets.js` 通过 `widgetRegistry` 按 `kind` 认识新类型，复用已有 `kind` 时后端不用改）并重建本地引擎。新增专属字段时在 `src/ui/widget-save.js` 加一段保存分支。
5. 更新测试里的类型计数：`tests/widget-spec.test.mjs`（13 种 / 7 种 worldgen）、`tests/widgets.test.mjs`、`tests/widgets-render.test.mjs`、后端 `tests/widgets.test.mjs`。

现有 13 种内置控件都走这条路；`kind` 取值与后端行为对应见教程表格与 `src/widgets/definitions.js` 顶部注释。

### 第三方运行时注册（自定义 `custom` 控件，不改仓库）

```js
window.YanyuantaiWidgets.register({
    type: 'mood_board',          // 类型键（必填，唯一）
    kind: 'custom',              // 建议显式写 custom:true / kind:'custom'
    custom: true,
    label: '😊 心情板',           // 编辑器下拉文案
    icon: '😊',                  // 新建时的默认图标
    prompt: '心情板：用 mood 表示心情值，剧情变化时更新。', // 新建时的默认提示词
    pinned: false,               // true = 常驻左上角地图区（编辑器不显示「位置」）
    order: 200,                  // 下拉排序（内置 10~90，第三方默认 100）
    defaults: () => ({ config: { mood: 50, note: '平静' } }),
    renderBody: ({ widget }) => `<b>心情 ${widget.mood}</b>`, // 收到的是合并了 config 的视图
    editorFields: (w) => `<label>心情值<input type="number" data-wg-field="mood" value="${w.mood ?? 50}"></label>`,
    saveWidget: ({ next, helpers }) => { next.config.mood = helpers.num('mood', 50); }, // 可选；返回 false 可中止保存
    toPrompt: (w) => `当前心情：${w.mood}`, // 可选；保存时写入 config.promptLine 并随控件发给模型
});
```

- 编辑器外壳字段（标题 / 图标 / 位置 / 主题色 / 绑定角色 / 阈值触发 / 提示词）由 `widgetEditorHtml` 统一提供；`editorFields` 里的 `data-wg-field` 字段会自动收进 `widget.config`（数字/勾选/文本自动识别类型），`saveWidget` 可再校验或派生字段，`toPrompt` 生成摘要写入 `config.promptLine`。
- **后端会原样保存 custom 控件**：`hud.js` 的 `normalizeWidget` 对 `custom:true` / `kind:'custom'` 保留 `type`、`config` 与顶层自定义字段（超长时只保留 `promptLine`），`widgetPromptLines` 自动追加 `控件摘要：…`；`ruleEngine.js` 阈值字段可读顶层、`config[field]` 或点路径；`thresholdFieldKey` 对 custom 默认字段为 `value`，可用地图 / 发送触发器。未标 custom 的未知类型仍走旧的兜底推断以兼容历史数据。
- **仍属前端运行时类型**：世界生成提示词不会自动列它（世界生成清单来自内置 `definitions.js` 规格）；刷新后需由宿主扩展重新 `register`（建议在扩展初始化时注册）。
- `window.YanyuantaiWidgets` 暴露 `register / get / list / options`；`window.YanyuantaiFeatures` 暴露 `register / get / list / destroy` 供功能插件注册（详见 `src/core/features.js` 与 `src/hub/feature.js` 示例）；功能插件流水线可注册发送前 / 生成后钩子（`registerFeatureHook('beforePrompt' | 'afterEngineProcess', fn)`，由 `src/domains/postprocess.js` 调用）；NTR 情景已并入主持 + 地图系统，不再注册独立钩子 / 不暴露独立 `window.YanyuantaiNTR` 引擎，面板与设置全部在控件体系内。
- `src/widgets/*` 为纯数据 + 纯函数（不碰 DOM 事件），`tests/widgets*.test.mjs` 直接覆盖；`tests/imports.test.mjs` 静态校验所有本地 import 的命名导出存在（防「漏 export 导致整页不加载」）。

## 数据与兼容

- 设置键：`extension_settings['yanyuantai']`。首次启动若新键为空，会从旧键 `extension_settings['marinara-engine']` 深拷贝一份（旧键只读不动，留给原版扩展）。
- 后端接口仍走 `/api/plugins/marinara-engine`（服务端插件目录 `D:/SillyTavern/plugins/marinara-engine`；路由/存储/迁移已在 P5 按域拆分并加原子写）。存档文件位于该插件的 `data/`，状态版本 `v: 2`：读到 v1 旧存档会自动迁移并写回（迁移前的旧文件保留为 `.bak`），损坏主存档自动回退 `.bak`。
- 日志前缀：`[yanyuantai]`；设置块 DOM id：`#yanyuantai-settings`。
- 运行提醒：在酒馆「扩展管理」中**停用原版 `marinara-engine` 扩展**，只启用本副本，避免两套界面叠加。
- 双实例冲突自检（`src/core/conflict.js`）：若原版仍处于启用状态，副本加载时会检测到已挂载的 `#mari-toolbar` / `#mari-game`，暂停自身挂载并弹出「停用原版 · 启用言渊台」一键提示（写入 `extension_settings.disabledExtensions` 的 `third-party/marinara-engine` 并保存刷新），避免同名 DOM 抢占导致「退出游戏界面后点 🎮 游戏界面没反应」。副本 `loading_order` 设为 210，保证原版（200）先挂载以便检测。
