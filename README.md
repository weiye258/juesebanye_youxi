# 言渊台 · Marinara 重构版（`yanyuantai`）

SillyTavern 第三方扩展（前端 + 可搭配 `plugins/marinara-engine` 后端插件运行，缺后端时自动降级到浏览器本地引擎）。
本目录是原版 `marinara-engine` 扩展的**独立重构副本**：命名空间、设置键、样式与构建均已分离，可与原版并存，但请勿同时启用两个（会挂两套界面）。

## 当前状态（P0 + P1 已完成）

| 阶段 | 内容 | 状态 |
|---|---|---|
| P0 | 独立命名空间（`yanyuantai`）、旧设置一次性迁移、删冗余产物、git 基线 `pre-refactor`、工程化脚手架 | ✅ |
| P1 | 设计变量 `tokens.css`、三套主题皮肤 `skin.css`、CSS 构建脚本、`core/dom.js` 工具去重、主题设置项 | ✅ |
| P2 | HUD 控件插件化（registry + `renderBody` 正文渲染 + `editorFields` 声明式表单；后端同源定义并入 P5） | ✅ 前端完成 |
| P3 | 巨文件拆分（`index.js` / `ui.js` / `schedule.js` / `gameui.js`）+ 状态收敛 | ⏳ |
| P4 | 全界面按新组件库重排（图标、面板分组、移动端抽屉、可访问性） | ⏳ |
| P5 | 后端路由拆分 / 原子写 / 共享引擎同源构建 | ⏳ |

## 目录

```
manifest.json              扩展清单（display_name: 言渊台 · Marinara 重构版）
index.js                   入口：酒馆桥接 + 生命周期 + 回合编排（P3 将拆为引导层）
src/
  core/dom.js              DOM 工具（esc / clamp100）
  widgets/                 ★ 控件插件机制（P2）
    registry.js            控件类型注册表（纯函数，可单测）
    builtin.js             13 个内置类型的声明（默认值 / renderBody / editorFields）
    render-body.js         内置控件的 HUD 正文渲染（按类型独立函数）
    editor-fields.js       编辑弹窗的类型专属字段 + 户型图窥视点编辑器 DOM 辅助
  ui/theme.js              主题控制（<html data-yy-theme>）
  styles/tokens.css        ★ 设计变量（三层：基础 / 语义 / 主题）
  styles/legacy.css        旧样式（待 P4 按组件迁出）
  styles/skin.css          ★ 幻夜皮肤层（只覆盖外观属性，不改布局）
  api.js commands.js segments.js rules.js schedule.js hudmap.js pairstage.js
  ui.js gameui.js wizard.js panels.js start.js nextbar.js draggable.js
  widget-presets.js zh.js
build/build.mjs            构建：tokens + legacy + skin → style.css
tests/                     单元测试（node --test）
dev/skin-preview.html      皮肤静态预览页（开发验色用）
vendor/                    前端本地引擎产物（勿手改）
style.css                  ★ 构建产物，请勿直接编辑
```

## 开发

需要 Node ≥ 20（本机在 `C:\Users\admin\AppData\Local\Programs\node-v22.20.0-win-x64`，当前 shell PATH 里没有 `node` 时可直接用全路径）。

**扩展目录内不放 `node_modules`**（`esbuild` / `eslint` 等开发依赖已移到 `D:\SillyTavern\yanyuantai-dev\`，那里有独立的 `package.json`、`node_modules`、`package-lock.json`、`eslint.config.js`；扩展目录只保留零依赖的 `build/`、`tests/` 与 `package.json` 脚本）。

```bash
npm run build     # 合并样式 → style.css（纯 node 内置模块，无需依赖）
npm run watch     # 监听 src/styles/*.css 自动重建
npm test          # node --test 跑 tests/*.test.mjs（纯 node 内置；含导入导出静态校验）
npm run lint      # 调用 ../yanyuantai-dev 里的 eslint（0 error / 18 warning 基线）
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
