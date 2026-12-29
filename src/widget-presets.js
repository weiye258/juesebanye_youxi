// 内置预置 HUD 控件库：插件本来就有的几类通用控件（风险值 / 背包 / 好感欲望 / 倒计时 / 线索 / 家庭户型图 / 节点地图）。
// 这是唯一一份默认定义：设置页展示 / 修改的是它落盘后的副本，向导勾选也是从落盘后的预置库读取。
// 用户改过 / 删过之后以落盘的 settings.presetWidgets 为准，不会每次启动重置回默认。
import { DEFAULT_HUD_HOME_MAP_PROMPT, DEFAULT_NODEMAP_PROMPT } from './hudmap.js';
import { SCHEDULE_DEFAULT_CONFIG, SCHEDULE_DEFAULT_PROMPT } from './schedule.js';

export const BUILTIN_PRESET_WIDGETS = [
    {
        id: 'preset_bond', type: 'stat_block', label: '好感 / 欲望', icon: '💗', position: 'hud_left', accent: '#e05a8a',
        stats: [{ name: '好感', value: 50 }, { name: '欲望', value: 30 }], valueHints: {},
        prompt: '记录角色核心数值（好感 / 欲望 / 状态等）。每次亲密互动、试探、冲突、冷落或满足后，按剧情给对应角色 ±1~10，并在叙事里表现出数值变化带来的态度差异；用 [widget: preset_bond, stat: "角色名", value: 新值] 写回。',
    },
    {
        id: 'preset_risk', type: 'gauge', label: '暴露风险值', icon: '⚠️', position: 'hud_right', accent: '#ef4444',
        value: 10, max: 100, dangerBelow: 20,
        prompt: '暴露 / 失控风险仪表：每次冒险举动、发出声响、逗留或脱身成功按尺度 ±5~20；低于 20 只是紧张，接近或超过 80 时本回合必须写出迫近的危机或失控感；用 [widget: preset_risk, value: 新值] 写回。',
    },
    {
        id: 'preset_timer', type: 'timer', label: '倒计时', icon: '⏳', position: 'hud_left', accent: '#f59e0b',
        seconds: 60, running: false,
        prompt: '倒计时：剧情进入需要限时的场景（有人靠近、即将回来、机会窗口）时，用 [widget: preset_timer, running: true, seconds: 剩余秒数] 开始或重置；归零立刻演对应的后果并决定停下还是重新计时；未归零前用叙事维持紧迫感，暂时安全时用 running: false 暂停。',
    },
    {
        id: 'preset_notes', type: 'list', label: '线索清单', icon: '📝', position: 'hud_right', accent: '#60a5fa',
        items: [],
        prompt: '线索 / 条目清单：发现新线索或把线索关联起来时用控件指令 add 简短条目，线索被证伪、用完或解决后 remove；最多保留 5 条，优先换掉已经用完的旧条目。',
    },
    {
        id: 'preset_bag', type: 'inventory_grid', label: '背包', icon: '🎒', position: 'hud_left', accent: '#a78bfa',
        slots: 8, categories: ['随身'], contents: [],
        prompt: '背包：角色获得、丢失或消耗物品时用控件指令增删；物品要在剧情里实际可用、可丢失，也可当作推进关系或脱身的道具。',
    },
    {
        id: 'preset_homemap', type: 'homemap', label: 'HUD 家庭户型图', icon: '🏠', position: 'hud_left', accent: '#ff8ab5',
        prompt: DEFAULT_HUD_HOME_MAP_PROMPT, homeMapConfig: '',
    },
    {
        id: 'preset_nodemap', type: 'nodemap', label: '节点地图', icon: '🗺', position: 'hud_left', accent: '#7dd3fc',
        prompt: DEFAULT_NODEMAP_PROMPT,
    },
    {
        id: 'preset_schedule', type: 'schedule', label: '多角色作息 · 动静调度台', icon: '🕒', position: 'hud_left', accent: '#38bdf8',
        scheduleConfig: JSON.stringify(SCHEDULE_DEFAULT_CONFIG, null, 2),
        prompt: SCHEDULE_DEFAULT_PROMPT,
        sendTriggers: [
            {
                id: 'sched_noise_peak', field: 'noise', op: '>=', value: 55, enabled: true, auto: true,
                prompt: '【作息调度台 · 动静阈值】{{widgetLabel}} 的当前动静峰值到了 {{value}}（阈值 {{threshold}}）。本轮必须让附近角色对这个动静做出与位置相符的反应：听见的人可以停下手里的动作、皱眉、朝声源看或问一句；隔着关门的角色只能觉得「隐约有声音」，不能知道具体发生了什么。',
            },
        ],
    },
    {
        id: 'preset_rules', type: 'rules', label: '事件规则（阈值触发）', icon: '⚡', position: 'hud_right', accent: '#fbbf24',
        mapWidgetId: '', ruleConfig: '', prompt: '事件规则由程序按配置自动执行（值到阈值 → 选目标 → 做动作），不需要用 [widget] 更新这个控件。支持地图动作（move_to_peep / move_to_room）、改控件（set_widget）、注入事件（narrate）和让绑定角色主动回复（character_reply；角色来自被监控控件的「绑定角色」或 who.names）。',
    },
    {
        id: 'preset_hub', type: 'hub', custom: true, kind: 'custom', label: '秘语 Hub', icon: '💬', position: 'hud_right', accent: '#f472b6',
        prompt: '秘语 Hub 控件：维护角色亲密档案 / 情景卡 / 意图短语 / 高光回顾，并按可编辑的档案协议让模型在回复末尾回报阶段与数值变化。控件存在即启用；详细协议与开关在控件的编辑框里改。',
        config: {},
    },
    {
        id: 'preset_ntr', type: 'ntr_sim', custom: true, kind: 'custom', label: 'NTR 模拟', icon: '👁', position: 'hud_right', accent: '#a855f7',
        prompt: 'NTR 情景插件：围绕「观察者被蒙在鼓里」的隐秘关系线来演。观察者只知道自己在场看见 / 听见的部分；隐秘双方的互动、位置与漏音按户型声学自动处理，不要替任何角色补全他不知道的真相。重点写隐秘方的紧张、克制、试探，以及观察者的怀疑、察觉与逼近；用 [ntr: stat / stage] 同步数值与阶段变化，不要把这些标签写进正文。角色位置 / 视角 / 漏字 / 历史记录全部复用主持调度、户型感知与酒馆历史；详细阈值、观察者 / 隐秘双方、标签说明在控件的编辑框里改。',
        config: {},
    },
];

export function defaultPresetWidgets() {
    return BUILTIN_PRESET_WIDGETS.map(w => JSON.parse(JSON.stringify(w)));
}