/**
 * 控件类型唯一事实来源（P2 · 前后端同源）
 *
 * 这里只放「纯数据」：类型键 / 行为类别 kind / 下拉排序 / 图标 / 名称 / 默认提示词 /
 * 是否常驻地图区 / 新建初始字段 / 世界生成说明。**不碰 DOM**，Node 里可直接导入。
 *
 * 三个消费方：
 *   1. 前端 src/widgets/builtin.js   —— 读 WIDGET_SPEC 注册到 registry，再挂 renderBody / editorFields；
 *      依赖上下文的初始字段放在 defaultsWithContext（不进后端 JSON）。
 *   2. 后端 engine/widget-spec.js    —— `npm run build` 时由 build/build-widget-spec.mjs
 *      调用 widgetSpecForBackend() 生成为 CommonJS 模块；后端 engine/widgetRegistry.js 读它。
 *   3. 后端 worldgen 默认提示词      —— prompt-presets.js 用每项的 worldgen 字段拼出可用类型清单。
 *
 * 新增控件类型：在这里加一项（type + kind + label + prompt + defaults），
 * 再到 render-body.js / editor-fields.js 补渲染函数，跑 `npm run build`；
 * 后端通过 widgetRegistry 自动认识新类型，不用再改后端类型清单。
 */
import { DEFAULT_HUD_HOME_MAP_PROMPT, DEFAULT_NODEMAP_PROMPT } from '../hudmap.js';
import { SCHEDULE_DEFAULT_CONFIG, SCHEDULE_DEFAULT_PROMPT, resolveScheduleCharactersForState, scheduleDefaultTrigger } from '../schedule.js';
import { DEFAULT_PAIR_CFG } from '../pairstage.js';

// 后端只需要认识 kind 来决定字段语义/指令，取值为：
//   meter（value/max/dangerBelow）| stat_block | counter | timer | list | inventory_grid |
//   homemap | nodemap | rules | pairstage | schedule
const STAT_BLOCK_PROMPT = '记录角色核心数值（好感 / 欲望 / 状态等）：剧情里关系或状态发生变化时，用控件的更新指令写回新值，并在叙事里表现出数值变化带来的态度差异。';
const PROGRESS_BAR_PROMPT = '核心进度条：剧情里的行动与后果会推进或拖慢它；接近上限 / 下限时在叙事里写出相应的机会或压力。';
const GAUGE_PROMPT = '风险 / 状态仪表：每次冒险举动或环境变化后增减数值；接近或越过危险线时本回合必须写出迫近的危机或失控感。';
const RELATIONSHIP_PROMPT = '关系进度条：按互动增减数值；跨过里程碑阶段时让角色态度发生对应的变化，并在描写里体现出来。';
const COUNTER_PROMPT = '计数器：记录某件可数的事（次数 / 剩余份额等）；每次发生就用控件指令加一或减一，并让剧情反映数量变化。';
const TIMER_PROMPT = '倒计时：用控件指令开始 / 重置倒计时；归零立刻演对应的后果并决定停下还是重新计时；未归零前用叙事维持紧迫感。';
const LIST_PROMPT = '线索 / 条目清单：发现新内容时添加简短条目，失效或解决后删除；最多保留 5 条，优先换掉已经用完的旧条目。';
const INVENTORY_PROMPT = '背包：角色获得、丢失或消耗物品时用控件指令增删；物品要在剧情里实际可用、可丢失。';
const RULES_PROMPT = '事件规则由程序按配置自动执行（值到阈值 → 选目标 → 做动作），不需要用 [widget] 更新这个控件。';
const PAIRSTAGE_PROMPT = '简易双人姿势舞台：只展示两人当前姿势，由玩家在控件里手动切换，不需要用提示词更新。';

/**
 * @typedef {object} WidgetSpecItem
 * @property {string} type        类型键（唯一）
 * @property {string} kind        行为类别（后端据此决定字段语义与 [widget] 指令）
 * @property {number} order       下拉排序
 * @property {string} icon        新建时的默认图标（数据字段，允许任意字符）
 * @property {string} label       下拉显示文案
 * @property {string} prompt      新建时的默认提示词
 * @property {boolean} pinned     是否常驻地图区
 * @property {object} defaults    新建初始字段（纯数据；与 ctx 无关的部分）
 * @property {(ctx: {state?: object, settings?: object}) => object} [defaultsWithContext]
 *                                依赖上下文的初始字段（只在前端用，不进后端 JSON）
 * @property {string} [worldgen]  世界生成时给模型的 config 形状说明（有这个字段的类型才会列进默认 worldgen 提示词）
 */

/** @type {{ version: number, types: WidgetSpecItem[] }} */
export const WIDGET_SPEC = {
    version: 1,
    types: [
        {
            type: 'stat_block', kind: 'stat_block', order: 10, icon: '📊', pinned: false,
            label: '📊 数值块（一行行名字 + 数值，如 好感 50 / 欲望 30）',
            prompt: STAT_BLOCK_PROMPT,
            defaults: { stats: [{ name: '数值', value: 50 }], valueHints: {} },
            worldgen: 'config = { stats: [{ name: 字符串, value: 字符串|数字 }] }',
        },
        {
            type: 'progress_bar', kind: 'meter', order: 20, icon: '▰', pinned: false,
            label: '▰ 进度条（当前值 / 上限）',
            prompt: PROGRESS_BAR_PROMPT,
            defaults: { value: 50, max: 100, dangerBelow: null, milestones: [] },
            worldgen: 'config = { startingValue: 数字, value: 数字, max: 数字 }',
        },
        {
            type: 'gauge', kind: 'meter', order: 30, icon: '⚠️', pinned: false,
            label: '⚠️ 仪表（带危险线，如 风险值）',
            prompt: GAUGE_PROMPT,
            defaults: { value: 10, max: 100, dangerBelow: 20, milestones: [] },
            worldgen: 'config = { startingValue: 数字, value: 数字, max: 数字, dangerBelow?: 数字 }',
        },
        {
            type: 'relationship_meter', kind: 'meter', order: 40, icon: '💗', pinned: false,
            label: '💗 关系条（带阶段里程碑）',
            prompt: RELATIONSHIP_PROMPT,
            defaults: {
                value: 50, max: 100, dangerBelow: null,
                milestones: [{ at: 0, label: '陌生' }, { at: 30, label: '暧昧' }, { at: 70, label: '亲近' }],
            },
            worldgen: 'config = { startingValue: 数字, value: 数字, max: 数字, milestones?: [{ at: 数字, label: 字符串 }] }',
        },
        {
            type: 'counter', kind: 'counter', order: 50, icon: '🔢', pinned: false,
            label: '🔢 计数器（单个数字）',
            prompt: COUNTER_PROMPT,
            defaults: { count: 0 },
            worldgen: 'config = { count: 数字 }',
        },
        {
            type: 'timer', kind: 'timer', order: 60, icon: '⏳', pinned: false,
            label: '⏳ 倒计时（可每秒自动走）',
            prompt: TIMER_PROMPT,
            defaults: { seconds: 60, running: false },
            worldgen: 'config = { seconds: 数字, running: 布尔 }',
        },
        {
            type: 'list', kind: 'list', order: 70, icon: '📝', pinned: false,
            label: '📝 清单（多行条目）',
            prompt: LIST_PROMPT,
            defaults: { items: [] },
            worldgen: 'config = { items: 字符串[] }',
        },
        {
            type: 'inventory_grid', kind: 'inventory_grid', order: 80, icon: '🎒', pinned: false,
            label: '🎒 背包（格子 + 分类 + 物品）',
            prompt: INVENTORY_PROMPT,
            defaults: { slots: 8, categories: [], contents: [] },
        },
        {
            type: 'homemap', kind: 'homemap', order: 90, icon: '🏠', pinned: true,
            label: '🏠 HUD 家庭户型图（半景：房间 / 遮挡 / 漏字听感 / 随时插入剧情）',
            prompt: HUD_HOME_MAP_PROMPT(),
            defaults: { label: 'HUD 家庭户型图', icon: '🏠', prompt: HUD_HOME_MAP_PROMPT(), homeMapConfig: '' },
            defaultsWithContext: (ctx) => ({
                label: 'HUD 家庭户型图',
                icon: '🏠',
                prompt: HUD_HOME_MAP_PROMPT(),
                homeMapConfig: ctx && ctx.settings ? ctx.settings.hudHomeMapConfig : '',
            }),
        },
        {
            type: 'nodemap', kind: 'nodemap', order: 100, icon: '🗺', pinned: true,
            label: '🗺 节点地图（当前区域地点节点与连线，可拖到任意位置）',
            prompt: NODEMAP_PROMPT(),
            defaults: { label: '节点地图', icon: '🗺', prompt: NODEMAP_PROMPT() },
        },
        {
            type: 'rules', kind: 'rules', order: 110, icon: '⚡', pinned: true,
            label: '⚡ 事件规则（阈值触发器：值到阈值 → 选目标 → 移动/窥视/改控件/旁白）',
            prompt: RULES_PROMPT,
            defaults: {
                label: '事件规则（阈值触发）', icon: '⚡', position: 'hud_right', accent: '#fbbf24',
                mapWidgetId: '', ruleConfig: '', prompt: RULES_PROMPT,
            },
        },
        {
            type: 'pairstage', kind: 'pairstage', order: 120, icon: '🎎', pinned: true,
            label: '🎎 双人姿势（简易 2D 小人舞台：本地 Canvas 绘制，不加载模型）',
            prompt: PAIRSTAGE_PROMPT,
            defaults: {
                label: '双人姿势', icon: '🎎', position: 'hud_left',
                actorA: '', actorB: '',
                pose: PAIR_POSE(), poseLabel: PAIR_POSE_LABEL(),
                prompt: PAIRSTAGE_PROMPT,
            },
        },
        {
            type: 'schedule', kind: 'schedule', order: 130, icon: '🕒', pinned: false,
            label: '🕒 多角色作息 · 动静调度台（24h 时间轴 / 角色轨 / 房间·动作·动静·门状态 / 地图同步 / 阈值触发）',
            prompt: SCHEDULE_PROMPT(),
            defaults: scheduleDefaults(),
            defaultsWithContext: scheduleDefaultsWithContext,
        },
        // 秘语 Hub / NTR 模拟：与普通控件同属一套控件体系（可插入 / 删除 / 编辑 / 预置库勾选）。
        // 走 custom 类型：后端原样保留 config 与自定义字段；详细设置仍由各自控制器保存（在控件编辑框里直接改）。
        {
            type: 'hub', kind: 'custom', custom: true, order: 140, icon: '💬', pinned: false,
            label: '💬 秘语 Hub（亲密档案 / 情景卡 / 意图短语 / 高光回顾）',
            prompt: HUB_WIDGET_PROMPT(),
            defaults: {
                label: '秘语 Hub', icon: '💬', position: 'hud_right', accent: '#f472b6',
                prompt: HUB_WIDGET_PROMPT(), custom: true, kind: 'custom', config: {},
            },
        },
        {
            // 下一拍调度 / 多主持人：存主主持、配角主持与「下一拍谁接话」的规则。
            // 放在统一控件体系里，删掉或关掉主持控制就回到酒馆原生发言逻辑。
            type: 'host_director', kind: 'custom', custom: true, order: 145, icon: '🎬', pinned: false,
            label: '🎬 下一拍调度（多主持人 / 谁接话）',
            prompt: HOST_DIRECTOR_PROMPT(),
            defaults: {
                label: '下一拍调度', icon: '🎬', position: 'hud_left', accent: '#f59e0b',
                prompt: HOST_DIRECTOR_PROMPT(), custom: true, kind: 'custom',
                config: {
                    hostControl: true,
                    mainHostName: '主主持',
                    mainHostPrompt: '',
                    supportHostName: '配角主持',
                    supportHostPrompt: '',
                    supportScope: '',
                    supportDynamic: true,
                    supportChatContext: true,
                    supportChatMaxChars: 1200,
                    supportChatActors: 4,
                    lockPrompt: '',
                    nextPrompt: '结合当前剧情、在场角色、控件状态与事件触发信息，判断下一拍由谁接话 / 谁行动。回合结尾单独写一个 [next: 角色名] 标签（只写一个名字，不要写解释）；如果下一拍属于配角范围，就写该配角名，由配角主持接话；否则写主要角色或留空，由主主持接话。',
                },
            },
        },
        {
            type: 'ntr_sim', kind: 'custom', custom: true, order: 150, icon: '👁', pinned: false,
            label: '👁 NTR 模拟（视角记录 / 声音传播 / 遮挡地图 / 上下文检查器）',
            prompt: NTR_WIDGET_PROMPT(),
            defaults: {
                label: 'NTR 模拟', icon: '👁', position: 'hud_right', accent: '#a855f7',
                prompt: NTR_WIDGET_PROMPT(), custom: true, kind: 'custom', config: {},
            },
        },
    ],
};

// 这些常量从各自的领域模块取（函数包装后延迟引用，模块加载顺序无关；都是纯常量，Node 可导入）。
function HUD_HOME_MAP_PROMPT() { return DEFAULT_HUD_HOME_MAP_PROMPT; }
function NODEMAP_PROMPT() { return DEFAULT_NODEMAP_PROMPT; }
function SCHEDULE_PROMPT() { return SCHEDULE_DEFAULT_PROMPT; }
function HUB_WIDGET_PROMPT() { return '秘语 Hub 控件：维护角色亲密档案 / 情景卡 / 意图短语 / 高光回顾，并按可编辑的档案协议让模型在回复末尾回报阶段与数值变化。控件存在即启用；详细协议与开关在控件的编辑框里改。'; }
function NTR_WIDGET_PROMPT() { return 'NTR 模拟控件：按当前视角过滤发给模型的历史（听清 / 漏字 / 只听到动静 / 完全没感知），注入可编辑的前置规则，并在模型回复后解析结构化标签更新记录、声音传播、忍耐 / 克制 / 起疑与遮挡地图舞台。控件存在即启用；详细规则与阈值在控件的编辑框里改。'; }
function HOST_DIRECTOR_PROMPT() { return '下一拍调度控件：记录主主持与配角主持，并让模型结合当前剧情与插件信息判断下一拍由谁接话 / 哪个角色行动。存在即启用，可在控件编辑框里开关主持控制与修改提示词。'; }
export const HOST_LOCK_PROMPT_DEFAULT = '【本拍硬锁定】本拍唯一允许接话和行动的角色是「{{next}}」。本拍只写玩家本轮输入的动作，以及「{{next}}」的台词、动作与神态；其他角色一律不得新增台词、动作、心理、进场、靠近、递东西或打断，只能保持上一拍的位置与状态，即使同处一室也只作为静止背景。玩家本轮明确说某人已经睡着、离开、不在场时，这句话就是既成事实，优先级高于上一拍的任何预告（例如“马上端面过来”这类尚未发生的事一律作废）：不得让他醒来、出现、进屋、出声或被选为下一拍，并写 [presence: who="角色名" present="no"] 记录；只有玩家明确叫醒 / 召回才能再出场。';
function PAIR_POSE() { return DEFAULT_PAIR_CFG.pose; }
function PAIR_POSE_LABEL() { return DEFAULT_PAIR_CFG.poseLabel; }

// schedule 的纯数据默认：占位角色 + 默认作息 + 一条示例动静触发（与 ctx.state 无关）
function scheduleDefaults() {
    const triggers = defaultScheduleTriggers();
    return {
        label: '多角色作息 · 动静调度台',
        icon: '🕒',
        position: 'hud_left',
        accent: '#38bdf8',
        scheduleConfig: JSON.stringify(SCHEDULE_DEFAULT_CONFIG, null, 2),
        prompt: SCHEDULE_PROMPT(),
        sendTriggers: triggers,
        thresholds: triggers,
    };
}

function defaultScheduleTriggers() { return [scheduleDefaultTrigger()]; }

// schedule 带上下文：按当前会话角色重排作息轨，sendTriggers 与 thresholds 必须是同一个数组
function scheduleDefaultsWithContext(ctx) {
    const cfg = resolveScheduleCharactersForState(SCHEDULE_DEFAULT_CONFIG, ctx && ctx.state);
    const triggers = defaultScheduleTriggers();
    return {
        label: '多角色作息 · 动静调度台',
        icon: '🕒',
        position: 'hud_left',
        accent: '#38bdf8',
        scheduleConfig: JSON.stringify(cfg, null, 2),
        prompt: SCHEDULE_PROMPT(),
        sendTriggers: triggers,
        thresholds: triggers,
    };
}

/**
 * 导出给后端的最小 JSON（剔除函数与字段 defaultsWithContext；深拷贝避免后端改到源对象）。
 * 后端 engine/widgetRegistry.js 依赖：type / kind / order / icon / label / prompt / pinned / defaults / worldgen。
 */
export function widgetSpecForBackend() {
    return {
        version: WIDGET_SPEC.version,
        types: WIDGET_SPEC.types.map(def => {
            const out = {
                type: def.type,
                kind: def.kind,
                order: def.order,
                icon: def.icon,
                label: def.label,
                prompt: def.prompt,
                pinned: !!def.pinned,
                custom: !!def.custom,
                defaults: def.defaults ? JSON.parse(JSON.stringify(def.defaults)) : {},
            };
            if (def.worldgen) out.worldgen = def.worldgen;
            return out;
        }),
    };
}

/** 世界生成支持的类型（有 worldgen 字段的），按 order 排序 */
export function worldgenWidgetTypes() {
    return WIDGET_SPEC.types
        .filter(t => t.worldgen)
        .sort((a, b) => a.order - b.order)
        .map(t => ({ type: t.type, worldgen: t.worldgen }));
}

/**
 * 按类型键查行为类别 kind（大小写不敏感）；未知类型返回 ''。
 * 前端各处需要「按 kind 判断」而不想硬编码类型清单时统一走这里（与后端 widgetRegistry.widgetKind 同义）。
 */
export function widgetKindOf(type) {
    const key = String(type || '').trim().toLowerCase();
    const def = WIDGET_SPEC.types.find(t => t.type === key);
    return def ? String(def.kind || '') : '';
}

/** 该类型是否数值条（meter：value / max / dangerBelow）——等价于 kind === 'meter' */
export function isMeterWidgetType(type) {
    return widgetKindOf(type) === 'meter';
}
