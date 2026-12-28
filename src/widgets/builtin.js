/**
 * 内置控件类型定义（13 种）。
 *
 * 每个类型声明：type（键）/ label（下拉文案）/ icon / prompt（新建默认提示词）/
 * pinned（常驻地图区，编辑弹窗里不显示「位置」）/ order（下拉顺序）/
 * defaults(ctx)（新建初始字段）/ renderBody(ctx)（HUD 正文怎么画）/
 * editorFields(w, ctx)（编辑弹窗里的专属字段，见 editor-fields.js）。
 * blankWidget 在 ui.js 里 = base 字段 + 这里的 defaults；编辑器的类型下拉 = widgetTypeOptions()。
 */
import { registerWidgetType } from './registry.js';
import { builtinRenderBodies } from './render-body.js';
import { editorFieldRenderers } from './editor-fields.js';
import { DEFAULT_HUD_HOME_MAP_PROMPT, DEFAULT_NODEMAP_PROMPT } from '../hudmap.js';
import { SCHEDULE_DEFAULT_CONFIG, SCHEDULE_DEFAULT_PROMPT, resolveScheduleCharactersForState, scheduleDefaultTrigger } from '../schedule.js';
import { DEFAULT_PAIR_CFG } from '../pairstage.js';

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

let registered = false;

/** 仅用于测试：重置「已注册」标志，配合 __resetWidgetRegistry() 重新注册内置类型 */
export function __resetBuiltinWidgetTypesForTest() {
    registered = false;
}

/** 注册全部内置控件类型（幂等；ui.js 模块加载时调用一次） */
export function registerBuiltinWidgetTypes() {
    if (registered) return;
    registered = true;

    registerWidgetType({
        type: 'stat_block', order: 10, icon: '📊',
        label: '📊 数值块（一行行名字 + 数值，如 好感 50 / 欲望 30）',
        prompt: STAT_BLOCK_PROMPT,
        defaults: () => ({ stats: [{ name: '数值', value: 50 }], valueHints: {} }),
        renderBody: builtinRenderBodies.stat_block,
        editorFields: editorFieldRenderers.stat_block,
    });

    registerWidgetType({
        type: 'progress_bar', order: 20, icon: '▰',
        label: '▰ 进度条（当前值 / 上限）',
        prompt: PROGRESS_BAR_PROMPT,
        defaults: () => ({ value: 50, max: 100, dangerBelow: null, milestones: [] }),
        renderBody: builtinRenderBodies.progress_bar,
        editorFields: editorFieldRenderers.progress_bar,
    });

    registerWidgetType({
        type: 'gauge', order: 30, icon: '⚠️',
        label: '⚠️ 仪表（带危险线，如 风险值）',
        prompt: GAUGE_PROMPT,
        defaults: () => ({ value: 10, max: 100, dangerBelow: 20, milestones: [] }),
        renderBody: builtinRenderBodies.gauge,
        editorFields: editorFieldRenderers.gauge,
    });

    registerWidgetType({
        type: 'relationship_meter', order: 40, icon: '💗',
        label: '💗 关系条（带阶段里程碑）',
        prompt: RELATIONSHIP_PROMPT,
        defaults: () => ({
            value: 50, max: 100, dangerBelow: null,
            milestones: [{ at: 0, label: '陌生' }, { at: 30, label: '暧昧' }, { at: 70, label: '亲近' }],
        }),
        renderBody: builtinRenderBodies.relationship_meter,
        editorFields: editorFieldRenderers.relationship_meter,
    });

    registerWidgetType({
        type: 'counter', order: 50, icon: '🔢',
        label: '🔢 计数器（单个数字）',
        prompt: COUNTER_PROMPT,
        defaults: () => ({ count: 0 }),
        renderBody: builtinRenderBodies.counter,
        editorFields: editorFieldRenderers.counter,
    });

    registerWidgetType({
        type: 'timer', order: 60, icon: '⏳',
        label: '⏳ 倒计时（可每秒自动走）',
        prompt: TIMER_PROMPT,
        defaults: () => ({ seconds: 60, running: false }),
        renderBody: builtinRenderBodies.timer,
        editorFields: editorFieldRenderers.timer,
    });

    registerWidgetType({
        type: 'list', order: 70, icon: '📝',
        label: '📝 清单（多行条目）',
        prompt: LIST_PROMPT,
        defaults: () => ({ items: [] }),
        renderBody: builtinRenderBodies.list,
        editorFields: editorFieldRenderers.list,
    });

    registerWidgetType({
        type: 'inventory_grid', order: 80, icon: '🎒',
        label: '🎒 背包（格子 + 分类 + 物品）',
        prompt: INVENTORY_PROMPT,
        defaults: () => ({ slots: 8, categories: [], contents: [] }),
        renderBody: builtinRenderBodies.inventory_grid,
        editorFields: editorFieldRenderers.inventory_grid,
    });

    registerWidgetType({
        type: 'homemap', order: 90, icon: '🏠', pinned: true,
        label: '🏠 HUD 家庭户型图（半景：房间 / 遮挡 / 漏字听感 / 随时插入剧情）',
        prompt: DEFAULT_HUD_HOME_MAP_PROMPT,
        defaults: (ctx) => ({
            label: 'HUD 家庭户型图',
            icon: '🏠',
            prompt: DEFAULT_HUD_HOME_MAP_PROMPT,
            homeMapConfig: ctx.settings ? ctx.settings.hudHomeMapConfig : '',
        }),
        editorFields: editorFieldRenderers.homemap,
    });

    registerWidgetType({
        type: 'nodemap', order: 100, icon: '🗺', pinned: true,
        label: '🗺 节点地图（当前区域地点节点与连线，可拖到任意位置）',
        prompt: DEFAULT_NODEMAP_PROMPT,
        defaults: () => ({ label: '节点地图', icon: '🗺', prompt: DEFAULT_NODEMAP_PROMPT }),
        editorFields: editorFieldRenderers.nodemap,
    });

    registerWidgetType({
        type: 'rules', order: 110, icon: '⚡', pinned: true,
        label: '⚡ 事件规则（阈值触发器：值到阈值 → 选目标 → 移动/窥视/改控件/旁白）',
        prompt: RULES_PROMPT,
        defaults: () => ({
            label: '事件规则（阈值触发）',
            icon: '⚡',
            position: 'hud_right',
            accent: '#fbbf24',
            mapWidgetId: '',
            ruleConfig: '',
            prompt: RULES_PROMPT,
        }),
        renderBody: builtinRenderBodies.rules,
        editorFields: editorFieldRenderers.rules,
    });

    registerWidgetType({
        type: 'pairstage', order: 120, icon: '🎎', pinned: true,
        label: '🎎 双人姿势（简易 2D 小人舞台：本地 Canvas 绘制，不加载模型）',
        prompt: PAIRSTAGE_PROMPT,
        defaults: () => ({
            label: '双人姿势',
            icon: '🎎',
            position: 'hud_left',
            actorA: '',
            actorB: '',
            pose: DEFAULT_PAIR_CFG.pose,
            poseLabel: DEFAULT_PAIR_CFG.poseLabel,
            prompt: PAIRSTAGE_PROMPT,
        }),
        editorFields: editorFieldRenderers.pairstage,
    });

    registerWidgetType({
        type: 'schedule', order: 130, icon: '🕒', pinned: false,
        label: '🕒 多角色作息 · 动静调度台（24h 时间轴 / 角色轨 / 房间·动作·动静·门状态 / 地图同步 / 阈值触发）',
        prompt: SCHEDULE_DEFAULT_PROMPT,
        defaults: (ctx) => {
            const cfg = resolveScheduleCharactersForState(SCHEDULE_DEFAULT_CONFIG, ctx.state);
            const triggers = [scheduleDefaultTrigger()];
            return {
                label: '多角色作息 · 动静调度台',
                icon: '🕒',
                position: 'hud_left',
                accent: '#38bdf8',
                scheduleConfig: JSON.stringify(cfg, null, 2),
                prompt: SCHEDULE_DEFAULT_PROMPT,
                sendTriggers: triggers,
                thresholds: triggers,
            };
        },
        renderBody: builtinRenderBodies.schedule,
        editorFields: editorFieldRenderers.schedule,
    });
}
