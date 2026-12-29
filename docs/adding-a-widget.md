# 新增一种 HUD 控件（20 分钟教程）

言渊台的内置控件类型是**前后端同源**的：一份声明写在扩展里，`npm run build` 自动同步给服务端插件与离线引擎。
按本文走一遍，不碰 `ui.js`、不碰后端类型清单，新控件就能出现在「新建控件」下拉、编辑器、HUD、世界生成提示词与规则阈值里。

---

## 先选路线

| 需求 | 走哪条 |
|---|---|
| 想给游戏加一种新玩法控件，随扩展一起发布 | **路线 A：内置控件**（改 3~4 个文件 + `npm run build`） |
| 只是自己另一个扩展 / 用户脚本想临时加一种控件，不想动仓库 | **路线 B：第三方运行时注册（`custom` 控件）**（只改前端注册 + 后端 `custom` 持久化，不参与世界生成） |

---

## 路线 A：内置控件（推荐）

以新增一个「心情条」`mood_bar` 为例——它复用 `meter`（数值条）行为，所以后端一行不用改。

### 第 1 步 · 写声明：`src/widgets/definitions.js`

在 `WIDGET_SPEC.types` 数组里按 `order` 插入一项（`order` 决定下拉排序，保持唯一递增）：

```js
{
    type: 'mood_bar',                 // 类型键：唯一、小写蛇形
    kind: 'meter',                    // 行为类别，决定后端语义（见下表）
    order: 45,                        // 下拉排序（内置目前 10~90）
    icon: '😊',                       // 新建时的默认图标（数据字段，任意 emoji/字符）
    pinned: false,                    // true = 常驻左上角地图区（编辑器不显示「位置」）
    label: '😊 心情条（当前值 / 上限）',
    prompt: '心情条：剧情里的互动与事件会改变它；快见底时在叙事里写出低落或烦躁，快满时写出雀跃；用控件指令写回新值。',
    defaults: { value: 60, max: 100, dangerBelow: 20, milestones: [] },
    worldgen: 'config = { startingValue: 数字, value: 数字, max: 数字 }',   // 可选：有它才会进世界生成的默认提示词
}
```

`kind` 只能从已有类别里选，否则后端不认识：

| kind | 含义 | 关键字段 | 后端行为（hud / ruleEngine） |
|---|---|---|---|
| `meter` | 数值条 / 仪表 / 关系条 | `value` / `max` / `dangerBelow` | 可阈值触发；`[widget]` 改 value/max；`valueHints` 等提示词按数值渲染 |
| `stat_block` | 多行名称 + 数值 | `stats: [{name, value}]` / `valueHints` | 阈值可用 `stats.<名字>`；`[widget]` 可改单个子项 |
| `counter` | 计数器 | `count` | 阈值字段 `count` |
| `timer` | 倒计时 | `seconds` / `running` | 阈值字段 `seconds`；归零提示 |
| `list` | 条目清单 | `items: string[]` | 阈值字段 `items.length` |
| `inventory_grid` | 背包格子 | `slots` / `categories` / `contents` | 阈值字段 `contents.length` |
| `homemap` / `nodemap` | 户型图 / 节点图 | `homeMapConfig` / 节点 JSON | 由专属模块渲染（不走 `renderBody`） |
| `rules` | 事件规则 | `ruleConfig` | 引擎读 `rules` 控件里的规则 |
| `pairstage` | 双人姿势舞台 | `actorA/actorB/pose` | 专属 Canvas 渲染 |
| `schedule` | 作息调度台 | `scheduleConfig` | 按 `readScheduleField` 读字段 |

> 想要一种**全新的行为**（比如 `crafting` 合成台），不要硬套现有 `kind`：先在 `definitions.js` 加 kind 名，同步扩展后端 `engine/hud.js` 的 `kind` 分支、`engine/ruleEngine.js` 的 `thresholdField`（若可阈值触发），以及两边测试的 `KINDS` 集合。后端 `engine/widgetRegistry.js` 不用改——它从规格派生。

### 第 2 步 · 正文渲染：`src/widgets/render-body.js`

在文件里加一个纯函数（只返回 HTML 字符串、不绑事件、不碰 DOM），并挂进 `builtinRenderBodies` 表：

```js
function renderMoodBar({ widget, accent }) {
    const max = Number(widget.max) || 100;
    const v = Math.max(0, Math.min(max, Number(widget.value) || 0));
    const pct = max > 0 ? Math.round(v / max * 100) : 0;
    const danger = widget.dangerBelow != null && v < Number(widget.dangerBelow);
    return `<div class="mari-wg-bar ${danger ? 'danger' : ''}"><i style="width:${pct}%;background:${accent}"></i></div>
        <div class="mari-wg-mood">${esc(v)}/${esc(max)}${danger ? ' · 很低落' : ''}</div>`;
}

export const builtinRenderBodies = {
    // ……原有条目……
    mood_bar: renderMoodBar,
};
```

- 入参 `ctx = { widget, accent, icon, state }`；只写 HTML，样式用 `style.css` 里已有的 `mari-wg-*` 类或新加 `--yy-*` 变量。
- 不写 `renderBody` 也能跑（会兜底显示 `widget.value`），但测试 `tests/widgets-render.test.mjs` 建议每个新类型都有正文渲染。
- 文案字符注意转义：统一 `esc()`（来自 `../core/dom.js`），别直接拼用户数据。
- 专属图形（像户型图 / 姿势舞台）不走这张表：`renderWidgetBody` 之外另有渲染入口，需要时参照 `homemap` 的接法。

### 第 3 步 · 编辑弹窗字段：`src/widgets/editor-fields.js`

`editorFieldRenderers` 里给新类型挂一个 `(w, ctx) => html`。如果字段和现有 meter 一样（当前值 / 上限 / 危险线），直接复用文件里已写好的 `meterFields`：

```js
export const editorFieldRenderers = {
    // ……原有条目……
    mood_bar: meterFields,
};
```

- 字段控件用 `data-wg-field="<字段名>"` 标记，名字必须和控件对象上的字段一致；`ctx = { settings, state, scope, isNew }`。
- 外壳字段（标题 / 图标 / 位置 / 主题色 / 绑定角色 / 阈值触发 / 提示词）由 `widgetEditorHtml` 统一提供，不用重复写——除非该类型像 `rules` / `schedule` 一样不能配阈值。

### 第 4 步 · 保存逻辑：`src/ui/widget-save.js`

保存时每个类型有一段字段收集：

- **复用 `meter` 字段**：已在 `widgetKindOf(next.type) === 'meter'` 分支里（`value/max/dangerBelow`，关系条额外 `milestones`），**不用改**。
- **复用 `counter` / `timer` / `list` / `stat_block` / `inventory_grid`**：这些分支目前仍按类型名判断；新类型要复用的话，把那个 `else if` 一起改成 `widgetKindOf(next.type) === 'counter'` 这类写法。
- **有全新专属字段**：在这里加一个分支，从 `val('字段名')` 读取并写到 `next`（同时写一份到 `next.config` 保持一致），校验失败 `showToast` + `return`。

字段名不匹配、或 `editorFields` 渲染了字段但这里没收集，表现就是「保存后值丢了」。

### 第 5 步 · 构建与测试

```bash
npm run build   # 同步 engine/widget-spec.js + 重建 vendor 本地引擎 + style.css
npm test        # 144 条（新增类型本身不增加条数，但要把断言里的类型计数改掉）
```

必须同步更新的测试：

| 文件 | 为什么要改 |
|---|---|
| `tests/widget-spec.test.mjs` | 里面写死了「13 种类型」「7 种 worldgen」；新增后改数字（若加了 `worldgen` 则两处都加） |
| `tests/widgets.test.mjs` | 断言了类型列表 / 排序，把新类型加进去 |
| `tests/widgets-render.test.mjs` | 把新类型加进 `viaBody`（渲染）或专属集合；`builtinRenderBodies` / `editorFieldRenderers` 数量会 +1 |
| `plugins/marinara-engine/tests/widgets.test.mjs` | 后端同样断言了 13 与 7，改数字 |
| `tests/widgets.test.mjs`（可选） | 补一条 `defaults` / 渲染断言 |

顺手查漏：

- `npm run lint`：0 error 基线（当前 3 warning）不能涨。
- 浏览器里刷新扩展 → 新建控件下拉出现新类型 → 新建 → 改值 → 保存 → 刷新后仍在 → 折叠/展开正常。
- 若加了 `worldgen`：向导「世界」步骤的生成提示词里应出现新类型的 config 形状。
- 若可阈值触发：编辑器底部「阈值触发」行能选字段；`tests/widget-spec.test.mjs` 的 `widgetKindOf` 断言仍通过。

> **为什么后端不用改？**
> `npm run build` 时 `build/build-widget-spec.mjs` 把 `definitions.js` 的纯数据导出为 `plugins/marinara-engine/engine/widget-spec.js`。
> 后端 `engine/widgetRegistry.js` 读它得到 `WIDGET_TYPES` / `widgetKind()` / `worldgenTypes()`；`hud.js`、`ruleEngine.js`、`prompt-presets.js` 全部按 `kind` 工作，所以只要 `kind` 是已有类别，后端自动认识 `mood_bar`——包括 `normalizeWidget`、`[widget]` 更新指令、阈值触发、世界生成清单。
> `tests/widget-spec.test.mjs` 与 `tests/local-engine.test.mjs` 会逐字比对生成物与源码，忘记 `npm run build` 单测直接红。

---

## 路线 B：第三方运行时注册（`custom` 控件）

适用于不想改本仓库、只在运行时追加控件类型的扩展 / 用户脚本。关键是登记 `custom: true`（或 `kind: 'custom'`），后端才会按“原样保存自定义字段”的 `custom` 分支处理：

```js
window.YanyuantaiWidgets.register({
    type: 'mood_board',
    kind: 'custom',
    custom: true,
    label: '🧪 心情板',
    icon: '🧪',
    prompt: '用 mood 表示心情值，剧情变化时更新。',
    order: 200,                       // 内置 10~90，第三方默认 100+
    defaults: () => ({ config: { mood: 50, note: '平静' } }),
    // 编辑弹窗专属字段：用 data-wg-field 标记；保存时会自动把非宿主字段收进 widget.config（数字 / 勾选 / 文本自动识别）
    editorFields: (w) => `<label>心情值<input type="number" data-wg-field="mood" value="${w.mood ?? 50}"></label>`,
    // 可选保存钩子（别名 save）：可校验 / 派生字段；return false 中止保存；helpers = { num, text, bool, val }
    saveWidget: ({ next, helpers }) => { next.config.mood = helpers.num('mood', 50); },
    // 可选：保存时生成摘要写入 config.promptLine，后端会把它作为「控件摘要：…」附进控件提示词
    toPrompt: (w) => `当前心情：${w.mood}`,
    // 正文渲染收到的是合并了 config 的视图（customWidgetView(w)：config 字段可直接 w.mood 读）
    renderBody: ({ widget, accent }) => `<b>心情 ${widget.mood} · ${widget.note || ''}</b>`,
});
window.YanyuantaiWidgets.list();      // 已注册类型
window.YanyuantaiWidgets.get('mood_board');
window.YanyuantaiWidgets.options();   // 下拉选项 [type, label]
```

行为说明与边界：

- **数据存储**：自定义字段统一存进 `widget.config`（同时后端会把 `config` 合并到顶层方便读取）；`renderBody` / `editorFields` 拿到的 `widget` 已经合并视图。
- **后端持久化**：`hud.js` 的 `normalizeWidget` 识别 `custom:true` 或 `kind:'custom'`，保留 `type`、`config` 与顶层自定义字段（白名单保护 + 过滤原型污染键；JSON 超 60000 字符时只保留 `promptLine`）；`widgetPromptLines` 追加 `控件摘要：…`。
- **阈值触发**：`isThresholdWidgetType` 对 `custom` 默认返回 true（除非注册时传 `thresholds: false`）；`thresholdFieldKey` 默认 `value`，规则里的 `field` 可写顶层字段或 `config.<字段>` / 点路径；后端 `ruleEngine.js` 的 `readWidgetField` 同样支持这几种读法。
- **不参与世界生成清单**：服务端 `widgetRegistry.js` / 离线引擎 `widget-spec.js` 仍以内置 `definitions.js` 为准，运行时的 custom 类型不会自动列进世界生成提示词；需要世界生成请走路线 A 或在宿主扩展里自行拼装提示词。
- **刷新后需重新注册**：custom 类型定义只在运行时存在，宿主扩展应在每次页面加载初始化时调用 `register`（控件实例本身的 `type/config/自定义字段` 已由后端存档保留，不会丢）。

---

## 常见坑

1. **改完 `definitions.js` 忘了 `npm run build`** → `tests/widget-spec.test.mjs` 报「后端 engine/widget-spec.js 与 definitions 导出逐字一致」失败；在线后端也仍不认识新类型。
2. **`label` 与 `icon` 重复 emoji**：`label` 习惯带 emoji（下拉文案），编辑器标题行的图标用 `icon` 字段；两者保持一致即可。
3. **`defaults` 里放了函数**：`defaults` 必须是纯 JSON（要进后端规格）；依赖上下文的初始值放 `defaultsWithContext(ctx)`，它只在前端生效、不会进后端 JSON（`tests/widget-spec.test.mjs` 会检查）。
4. **`order` 撞了**：`order` 必须唯一且递增（测试会查），否则下拉排序不稳定。
5. **没有 `editorFields`**：保存时类型专属字段为空、只能改标题提示词；`tests/widget-spec.test.mjs` 会断言每个内置类型都有 `editorFields`。
6. **HUD 渲染抛异常**：`renderWidgetBodyFromRegistry` 会 catch 并兜底显示 `widget.value`，控制台有 `控件正文渲染失败` 警告——先看这条日志。
7. **样式写死颜色**：新控件样式请加到 `src/styles/` 并只用 `var(--yy-*)` 变量，然后 `npm run build` 合并进 `style.css`。
