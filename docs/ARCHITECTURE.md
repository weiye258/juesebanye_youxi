# 架构与数据流（落地版）

> 详细目录清单、逐条约定见根目录 [README](../README.md)；本文只讲「东西怎么连起来」，便于改代码前先定位。
> 新增 HUD 控件看 [adding-a-widget.md](./adding-a-widget.md)。

## 1. 两个仓库

| 位置 | 是什么 | 依赖 / 运行环境 |
|---|---|---|
| `data/aser/extensions/yanyuantai` | 酒馆前端扩展「言渊台 · Marinara 重构版」（原生 ESM，无打包） | 浏览器；`build/` 构建产物 `style.css` 与 `vendor/marinara-engine.local.js` |
| `plugins/marinara-engine` | 酒馆服务端插件（CommonJS）。原版扩展与本副本共用同一份，**只加不改旧语义** | Node（酒馆进程内挂 `/api/plugins/marinara-engine`） |

红线：不改 `D:\SillyTavern` 本体、不改原版 `marinara-engine` 扩展目录、不改后端既有接口语义。

## 2. 请求主链路

```
UI 组件 / 域模块 (src/domains/*)
      │ 调 src/api.js 的 api.xxx(chatId, ...)
      ▼
api.request() ── 在线（默认）──▶ POST/GET /api/plugins/marinara-engine/*
      │                              routes/<域>.js（guard 包异常 → 500 {ok:false,error}）
      │                                   │  getState(req,res) 读存档
      │                                   ▼
      │                              engine/*.js（规则 / 标签 / 作息 / 提示词 / HUD …）
      │                                   │  publicSummary(state) 回传 + saveState
      │                                   ▼
      │                              engine/storage.js 原子写 data/<sha256(chatId)>.json
      │                              （旧档 .bak；读取坏档自动回退；迁移链 migrations.js 懒升级）
      │
      └─ 降级（首次请求 404 / 非 JSON / 手动 marinara_force_local='1'）
              ▼
        本地引擎 localRequest() → vendor/marinara-engine.local.js（同一批后端源码 + 垫片）
              │  fs 垫片落在浏览器（IndexedDB 持久化），接口语义与在线一致
              └─ window.MarinaraLocalEngine
```

- **API 降级**：一旦在线请求返回 404 或不是 JSON（酒馆没装/没启服务端插件），`api.js` 置 `remoteMissing = true`，之后全部走本地引擎，直到刷新页面。
- **状态字段**：后端所有响应里的 `state` 都是 `publicSummary(state)`（`routes/summary.js`），避免把大对象/内部字段漏给前端。
- **前端运行态**：跨模块可变状态集中在 `src/state/store.js` 的 `rt`（`rt.state` / `rt.ui` / `rt.gameUI` …）；域模块不 import `index.js`，依赖由 `createXxx(deps)` 注入或在 `index.js` 里用箭头延迟转发避免求值顺序问题。

## 3. 启动与装配

```
index.js       酒馆扩展入口：读设置（首次从旧键 marinara-engine 迁移设置）→ bootOnce()
  ├─ src/core/*         bridge（酒馆 API）/ store / bus / settings / dom / i18n / conflict
  ├─ src/state/store.js 运行态 rt
  ├─ src/ui.js          挂工具栏 / 面板 / 设置块（内部子模块 src/ui/*）
  ├─ src/gameui.js      全屏游戏界面（子模块 src/gameui/*）
  ├─ src/wizard/        开局向导（子模块；wizard.js 为装配根）
  └─ src/domains/*      业务域：turns / world / session-ops / postprocess / …
        每个域导出 createXxx(deps) 返回事件处理函数，由装配层注入给 UI
```

- `bootOnce` 幂等：重复加载只挂一次 DOM / 监听。
- 双实例自检（`src/core/conflict.js`）：若原版扩展仍启用，暂停挂载并弹「停用原版 · 启用言渊台」。
- 酒馆聊天状态（`state`）是按 `chatId` 存的一份 JSON（`v: 2`）；全局设置存在 `extension_settings['yanyuantai']`。

## 4. 控件类型同源链路（P2）

```
src/widgets/definitions.js  ←—— 唯一事实来源（纯数据 WIDGET_SPEC：type / kind / order / icon / label / prompt / pinned / defaults / worldgen）
   ├── 前端运行期 ▸ src/widgets/builtin.js 注册进 registry（+ render-body.js 正文渲染、editor-fields.js 编辑字段）
   │                 └─ ui.js 挂 window.YanyuantaiWidgets.register() 供第三方追加
   ├── 后端规格   ▸ npm run build → build/build-widget-spec.mjs → plugins/marinara-engine/engine/widget-spec.js
   │                 └─ engine/widgetRegistry.js（WIDGET_TYPES / widgetKind / isMeterType / widgetTypesOfKind / worldgenTypes）
   │                    ├─ engine/hud.js（normalizeWidget / applyWidgetUpdate 按 kind）
   │                    ├─ engine/ruleEngine.js（thresholdField 按 kind）
   │                    └─ engine/prompt-presets.js（世界生成默认提示词按 kind + worldgen）
   └── 本地引擎   ▸ npm run build → build/build-local-engine.mjs 把后端 index.js + engine/ + routes/ 整包打进 vendor
```

前端按地判定也统一走 `widgetKindOf(type)`（`rules.js` 的阈值字段、`widget-save.js` 保存分流、`stagefx.js` / `hud-view.js` / `widgets-view.js` / `wizard/render.js` 的 meter 判断），不再手写 `progress_bar || gauge || relationship_meter`。

构建物都**不要手改**，改源码后 `npm run build`：

| 产物 | 来源 | 校验单测 |
|---|---|---|
| `style.css` | `src/styles/{tokens,legacy,skin}.css` 顺序拼接 | — |
| `plugins/marinara-engine/engine/widget-spec.js` | `src/widgets/definitions.js` | `tests/widget-spec.test.mjs` |
| `vendor/marinara-engine.local.js` | 后端 `index.js` + `engine/` + `routes/` 全部模块 + `build/local-engine-shim.js` | `tests/local-engine.test.mjs` |

## 5. 持久化与迁移（P5）

- 后端所有 JSON 写入走 `engine/storage.js`：`writeJsonAtomic`（临时文件 → 旧档 `.bak` → `renameSync`）；读 `readJsonWithBackup`（主档坏→`.bak`；两者都坏→`quarantineCorrupt` 改名 `.corrupt-<ts>` 保留现场）。
- 存档版本在 `engine/migrations.js`：`CURRENT_VERSION` 与 `MIGRATIONS`；读档时 `migrateState(raw)` 逐级升级并写回，版本更高时不降级。当前 `v1 → v2` 补 `world.heat/rating` 与 `checkpoints`。
- 数据位置：在线主存储是服务端磁盘 `plugins/marinara-engine/data/`（按 `sha256(chatId)` 命名；`assets/`、`rulesets/`、`snapshots/`、`llm-logs/` 同目录）；浏览器 IndexedDB 只在本地引擎模式使用，是离线兜底。

## 6. 界面约定速查（P4）

- 颜色 / 间距 / 圆角 / 动效 / 层级：只用 `src/styles/tokens.css` 的 `--yy-*` 变量；根级浮层 `z-index` 取 `--yy-z-*` 档位。
- 图标：`icon(name)` → `src/ui/icons.js` 内联 SVG 注册表；控件数据的 `icon` 字段仍是任意字符。
- 弹窗可访问性：`trapDialog(root, { onClose, initial })` 统一焦点陷阱 / Esc 栈 / 焦点归还。
- 危险操作：`mariConfirm(...)`；提示：`showToast(msg, { kind, duration })`（右上角堆叠）。
- 主题：`<html data-yy-theme>` = `aurora` / `sakura` / `ember`（`src/ui/theme.js` + `tokens.css`）。

## 7. 测试与回归

| 层 | 命令 | 覆盖 |
|---|---|---|
| 扩展单测 | `cd data/aser/extensions/yanyuantai && npm test` | 77 条：segments / tags / widgets / 渲染 / 图标 / imports 静态校验 / 冲突 / 设置迁移 / 本地引擎与规格同源 / 作息时间与偏差 / 数值差值 / 剧情事件行与回退轮次 |
| 扩展 lint | `npm run lint` | ESLint，基线 0 error / 3 warning |
| 后端单测 | `cd plugins/marinara-engine && npm test` | 37 条：routes 契约 / storage / migrations / widgets / ruleEngine 阈值触发 |
| 后端 lint | `cd plugins/marinara-engine && npm run lint` | 自带 `eslint.config.mjs`，基线 0 error / 11 warning |
| 浏览器回归 | `D:/SillyTavern/yanyuantai-dev/shot5..13.mjs`（需酒馆运行 + `_yy_cookie.txt`） | shot5 控件注册表/编辑器、shot6 游戏界面与弹窗、shot7 向导、shot8 作息面板、shot9 窄屏抽屉/焦点/Toast、shot10 离线端到端、shot11 冒烟（设置抽屉展开/收起 / 设置保存刷新保留 / 总开关 / 检查点 / 规则触发）、shot12 设置抽屉外观截图、shot13 游玩体验（数值差值气泡 / 剧情事件区 / 回退上一轮按钮与确认弹窗） |
| 构建 | `npm run build` | 样式合并 + 控件规格同步 + 本地引擎重建 |
