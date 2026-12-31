'use strict';

// 自动生成，请勿手改：由 yanyuantai 扩展 build/build-widget-spec.mjs 生成。
// 源头：src/widgets/definitions.js（npm run build 时同步，或直接运行 node build/build-widget-spec.mjs）。
module.exports = {
    "version": 1,
    "types": [
        {
            "type": "stat_block",
            "kind": "stat_block",
            "order": 10,
            "icon": "📊",
            "label": "📊 数值块（一行行名字 + 数值，如 好感 50 / 欲望 30）",
            "prompt": "记录角色核心数值（好感 / 欲望 / 状态等）：剧情里关系或状态发生变化时，用控件的更新指令写回新值，并在叙事里表现出数值变化带来的态度差异。",
            "pinned": false,
            "custom": false,
            "defaults": {
                "stats": [
                    {
                        "name": "数值",
                        "value": 50
                    }
                ],
                "valueHints": {}
            },
            "worldgen": "config = { stats: [{ name: 字符串, value: 字符串|数字 }] }"
        },
        {
            "type": "progress_bar",
            "kind": "meter",
            "order": 20,
            "icon": "▰",
            "label": "▰ 进度条（当前值 / 上限）",
            "prompt": "核心进度条：剧情里的行动与后果会推进或拖慢它；接近上限 / 下限时在叙事里写出相应的机会或压力。",
            "pinned": false,
            "custom": false,
            "defaults": {
                "value": 50,
                "max": 100,
                "dangerBelow": null,
                "milestones": []
            },
            "worldgen": "config = { startingValue: 数字, value: 数字, max: 数字 }"
        },
        {
            "type": "gauge",
            "kind": "meter",
            "order": 30,
            "icon": "⚠️",
            "label": "⚠️ 仪表（带危险线，如 风险值）",
            "prompt": "风险 / 状态仪表：每次冒险举动或环境变化后增减数值；接近或越过危险线时本回合必须写出迫近的危机或失控感。",
            "pinned": false,
            "custom": false,
            "defaults": {
                "value": 10,
                "max": 100,
                "dangerBelow": 20,
                "milestones": []
            },
            "worldgen": "config = { startingValue: 数字, value: 数字, max: 数字, dangerBelow?: 数字 }"
        },
        {
            "type": "relationship_meter",
            "kind": "meter",
            "order": 40,
            "icon": "💗",
            "label": "💗 关系条（带阶段里程碑）",
            "prompt": "关系进度条：按互动增减数值；跨过里程碑阶段时让角色态度发生对应的变化，并在描写里体现出来。",
            "pinned": false,
            "custom": false,
            "defaults": {
                "value": 50,
                "max": 100,
                "dangerBelow": null,
                "milestones": [
                    {
                        "at": 0,
                        "label": "陌生"
                    },
                    {
                        "at": 30,
                        "label": "暧昧"
                    },
                    {
                        "at": 70,
                        "label": "亲近"
                    }
                ]
            },
            "worldgen": "config = { startingValue: 数字, value: 数字, max: 数字, milestones?: [{ at: 数字, label: 字符串 }] }"
        },
        {
            "type": "counter",
            "kind": "counter",
            "order": 50,
            "icon": "🔢",
            "label": "🔢 计数器（单个数字）",
            "prompt": "计数器：记录某件可数的事（次数 / 剩余份额等）；每次发生就用控件指令加一或减一，并让剧情反映数量变化。",
            "pinned": false,
            "custom": false,
            "defaults": {
                "count": 0
            },
            "worldgen": "config = { count: 数字 }"
        },
        {
            "type": "timer",
            "kind": "timer",
            "order": 60,
            "icon": "⏳",
            "label": "⏳ 倒计时（可每秒自动走）",
            "prompt": "倒计时：用控件指令开始 / 重置倒计时；归零立刻演对应的后果并决定停下还是重新计时；未归零前用叙事维持紧迫感。",
            "pinned": false,
            "custom": false,
            "defaults": {
                "seconds": 60,
                "running": false
            },
            "worldgen": "config = { seconds: 数字, running: 布尔 }"
        },
        {
            "type": "list",
            "kind": "list",
            "order": 70,
            "icon": "📝",
            "label": "📝 清单（多行条目）",
            "prompt": "线索 / 条目清单：发现新内容时添加简短条目，失效或解决后删除；最多保留 5 条，优先换掉已经用完的旧条目。",
            "pinned": false,
            "custom": false,
            "defaults": {
                "items": []
            },
            "worldgen": "config = { items: 字符串[] }"
        },
        {
            "type": "inventory_grid",
            "kind": "inventory_grid",
            "order": 80,
            "icon": "🎒",
            "label": "🎒 背包（格子 + 分类 + 物品）",
            "prompt": "背包：角色获得、丢失或消耗物品时用控件指令增删；物品要在剧情里实际可用、可丢失。",
            "pinned": false,
            "custom": false,
            "defaults": {
                "slots": 8,
                "categories": [],
                "contents": []
            }
        },
        {
            "type": "homemap",
            "kind": "homemap",
            "order": 90,
            "icon": "🏠",
            "label": "🏠 HUD 家庭户型图（半景：房间 / 遮挡 / 漏字听感 / 随时插入剧情）",
            "prompt": "用 [char: who=\"角色名\", location=\"房间名\"] 标出其他角色所在的房间；用 [time: location=\"房间名\"] 切换玩家当前所在地点（房间名用户型图里的名字，如 客厅 / 父母卧室 / 我的卧室 / 浴室 / 厕所 / 厨房 / 阳台 / 走廊）。每回合人物进出、躲藏、换房间时都要如实更新位置；半景房间（门缝 / 磨砂 / 半开 / 半帘）只写在场角色能听到或看到的细节，听不清的声音用省略和模糊感表现。",
            "pinned": true,
            "custom": false,
            "defaults": {
                "label": "HUD 家庭户型图",
                "icon": "🏠",
                "prompt": "用 [char: who=\"角色名\", location=\"房间名\"] 标出其他角色所在的房间；用 [time: location=\"房间名\"] 切换玩家当前所在地点（房间名用户型图里的名字，如 客厅 / 父母卧室 / 我的卧室 / 浴室 / 厕所 / 厨房 / 阳台 / 走廊）。每回合人物进出、躲藏、换房间时都要如实更新位置；半景房间（门缝 / 磨砂 / 半开 / 半帘）只写在场角色能听到或看到的细节，听不清的声音用省略和模糊感表现。",
                "homeMapConfig": ""
            }
        },
        {
            "type": "nodemap",
            "kind": "nodemap",
            "order": 100,
            "icon": "🗺",
            "label": "🗺 节点地图（当前区域地点节点与连线，可拖到任意位置）",
            "prompt": "用 [map_update: new_location=\"地点名\", connected_to=\"相邻地点\", node_emoji=\"📍\", description=\"一句话\"] 更新/补全当前区域的节点地图（最多 6 个节点，名字尽量短）；玩家移动到新地点时在旁白里写清地点，并把新发现的地点连到已有节点上。",
            "pinned": true,
            "custom": false,
            "defaults": {
                "label": "节点地图",
                "icon": "🗺",
                "prompt": "用 [map_update: new_location=\"地点名\", connected_to=\"相邻地点\", node_emoji=\"📍\", description=\"一句话\"] 更新/补全当前区域的节点地图（最多 6 个节点，名字尽量短）；玩家移动到新地点时在旁白里写清地点，并把新发现的地点连到已有节点上。"
            }
        },
        {
            "type": "rules",
            "kind": "rules",
            "order": 110,
            "icon": "⚡",
            "label": "⚡ 事件规则（阈值触发器：值到阈值 → 选目标 → 移动/窥视/改控件/旁白）",
            "prompt": "事件规则由程序按配置自动执行（值到阈值 → 选目标 → 做动作），不需要用 [widget] 更新这个控件。",
            "pinned": true,
            "custom": false,
            "defaults": {
                "label": "事件规则（阈值触发）",
                "icon": "⚡",
                "position": "hud_right",
                "accent": "#fbbf24",
                "mapWidgetId": "",
                "ruleConfig": "",
                "prompt": "事件规则由程序按配置自动执行（值到阈值 → 选目标 → 做动作），不需要用 [widget] 更新这个控件。"
            }
        },
        {
            "type": "pairstage",
            "kind": "pairstage",
            "order": 120,
            "icon": "🎎",
            "label": "🎎 双人姿势（简易 2D 小人舞台：本地 Canvas 绘制，不加载模型）",
            "prompt": "简易双人姿势舞台：只展示两人当前姿势，由玩家在控件里手动切换，不需要用提示词更新。",
            "pinned": true,
            "custom": false,
            "defaults": {
                "label": "双人姿势",
                "icon": "🎎",
                "position": "hud_left",
                "actorA": "",
                "actorB": "",
                "pose": "standing_holding",
                "poseLabel": "站立拥抱",
                "prompt": "简易双人姿势舞台：只展示两人当前姿势，由玩家在控件里手动切换，不需要用提示词更新。"
            }
        },
        {
            "type": "schedule",
            "kind": "schedule",
            "order": 130,
            "icon": "🕒",
            "label": "🕒 多角色作息 · 动静调度台（24h 时间轴 / 角色轨 / 房间·动作·动静·门状态 / 地图同步 / 阈值触发）",
            "prompt": "【多角色作息 · 动静调度台】\n以下内容由程序计算，是当前场景的硬事实，不要自行改时间、改位置或补写不存在的日程。\n\n当前时间：{{time}}\n回合推进：{{step}}\n当前动静：{{noise}}\n当前在场：{{present}}\n\n角色作息快照：\n{{char_schedules}}\n\n即将触发：\n{{upcoming_events}}\n\n当前位置 / 日程偏差：\n{{deviations}}\n\n写作要求：\n1. 当前时段正在发生的事必须体现在正文里：角色在应在的位置做对应的事；到了切换时间再出场、离场或换房间，不要无故瞬移。\n2. 角色可以临时改变计划，但必须写出原因；改动后的安排视为新的作息，不要嘴上说去厨房、下一段人还在卧室。\n3. 还没到时间的未来日程属于幕后安排，不要提前剧透；只有角色主动说出来或剧情明确揭示时才能让玩家知道。\n4. 动静值和门状态会影响角色听见什么：听不到的角色不能对相关内容作出反应，不能把隔壁的动静当成自己看见的。\n5. 实际位置和日程冲突时，按“偏差”里给出的原因演，不要当作没发生。\n6. 只写剧情正文和角色对话，不要输出时间轴 JSON、控件字段或系统说明。",
            "pinned": false,
            "custom": false,
            "defaults": {
                "label": "多角色作息 · 动静调度台",
                "icon": "🕒",
                "position": "hud_left",
                "accent": "#38bdf8",
                "scheduleConfig": "{\n  \"version\": 1,\n  \"stepMinutes\": 10,\n  \"autoAdvance\": true,\n  \"autoPlace\": true,\n  \"lookaheadMinutes\": 120,\n  \"baselineNoise\": 10,\n  \"mapSource\": \"auto\",\n  \"rooms\": [],\n  \"characters\": [\n    {\n      \"id\": \"char_a\",\n      \"name\": \"角色A\",\n      \"color\": \"#4f8cff\",\n      \"role\": \"主要角色\",\n      \"blocks\": [\n        {\n          \"id\": \"a_sleep\",\n          \"start\": \"00:00\",\n          \"end\": \"06:30\",\n          \"room\": \"主卧\",\n          \"action\": \"睡觉\",\n          \"noise\": 5,\n          \"door\": \"closed\",\n          \"locked\": true,\n          \"note\": \"睡得很沉，闹钟响之前不会主动出门\"\n        },\n        {\n          \"id\": \"a_wash\",\n          \"start\": \"06:30\",\n          \"end\": \"08:00\",\n          \"room\": \"客卫\",\n          \"action\": \"洗漱\",\n          \"noise\": 20,\n          \"door\": \"ajar\",\n          \"locked\": false,\n          \"note\": \"水声、电动牙刷声\"\n        },\n        {\n          \"id\": \"a_morning\",\n          \"start\": \"08:00\",\n          \"end\": \"12:00\",\n          \"room\": \"客厅\",\n          \"action\": \"看早间新闻 / 喝茶\",\n          \"noise\": 30,\n          \"door\": \"open\",\n          \"locked\": false,\n          \"note\": \"电视开着，偶尔自言自语\"\n        },\n        {\n          \"id\": \"a_lunch\",\n          \"start\": \"12:00\",\n          \"end\": \"13:00\",\n          \"room\": \"餐厅\",\n          \"action\": \"吃午饭\",\n          \"noise\": 25,\n          \"door\": \"open\",\n          \"locked\": false,\n          \"note\": \"\"\n        },\n        {\n          \"id\": \"a_afternoon\",\n          \"start\": \"13:00\",\n          \"end\": \"17:00\",\n          \"room\": \"客厅\",\n          \"action\": \"午休 / 看报\",\n          \"noise\": 25,\n          \"door\": \"open\",\n          \"locked\": false,\n          \"note\": \"偶尔起身倒水\"\n        },\n        {\n          \"id\": \"a_cook\",\n          \"start\": \"17:00\",\n          \"end\": \"19:00\",\n          \"room\": \"厨房\",\n          \"action\": \"做晚饭\",\n          \"noise\": 45,\n          \"door\": \"ajar\",\n          \"locked\": false,\n          \"note\": \"抽油烟机、锅铲声\"\n        },\n        {\n          \"id\": \"a_evening\",\n          \"start\": \"19:00\",\n          \"end\": \"22:30\",\n          \"room\": \"客厅\",\n          \"action\": \"看晚间电视\",\n          \"noise\": 30,\n          \"door\": \"open\",\n          \"locked\": false,\n          \"note\": \"\"\n        },\n        {\n          \"id\": \"a_night\",\n          \"start\": \"22:30\",\n          \"end\": \"24:00\",\n          \"room\": \"主卧\",\n          \"action\": \"睡觉\",\n          \"noise\": 5,\n          \"door\": \"closed\",\n          \"locked\": true,\n          \"note\": \"房门反锁\"\n        }\n      ]\n    },\n    {\n      \"id\": \"char_b\",\n      \"name\": \"角色B\",\n      \"color\": \"#ff6f91\",\n      \"role\": \"主要角色\",\n      \"blocks\": [\n        {\n          \"id\": \"b_sleep\",\n          \"start\": \"00:00\",\n          \"end\": \"07:00\",\n          \"room\": \"客房\",\n          \"action\": \"睡觉\",\n          \"noise\": 5,\n          \"door\": \"closed\",\n          \"locked\": false,\n          \"note\": \"\"\n        },\n        {\n          \"id\": \"b_wash\",\n          \"start\": \"07:00\",\n          \"end\": \"08:30\",\n          \"room\": \"主卫\",\n          \"action\": \"洗漱 / 化妆\",\n          \"noise\": 20,\n          \"door\": \"closed\",\n          \"locked\": true,\n          \"note\": \"吹风机声\"\n        },\n        {\n          \"id\": \"b_breakfast\",\n          \"start\": \"08:30\",\n          \"end\": \"09:30\",\n          \"room\": \"餐厅\",\n          \"action\": \"吃早饭\",\n          \"noise\": 20,\n          \"door\": \"open\",\n          \"locked\": false,\n          \"note\": \"\"\n        },\n        {\n          \"id\": \"b_work\",\n          \"start\": \"09:30\",\n          \"end\": \"12:00\",\n          \"room\": \"书房\",\n          \"action\": \"处理工作 / 上网\",\n          \"noise\": 15,\n          \"door\": \"closed\",\n          \"locked\": false,\n          \"note\": \"键盘声，不太注意客厅\"\n        },\n        {\n          \"id\": \"b_lunch\",\n          \"start\": \"12:00\",\n          \"end\": \"13:30\",\n          \"room\": \"餐厅\",\n          \"action\": \"吃午饭\",\n          \"noise\": 25,\n          \"door\": \"open\",\n          \"locked\": false,\n          \"note\": \"\"\n        },\n        {\n          \"id\": \"b_rest\",\n          \"start\": \"13:30\",\n          \"end\": \"16:30\",\n          \"room\": \"客房\",\n          \"action\": \"午睡\",\n          \"noise\": 5,\n          \"door\": \"closed\",\n          \"locked\": false,\n          \"note\": \"\"\n        },\n        {\n          \"id\": \"b_chores\",\n          \"start\": \"16:30\",\n          \"end\": \"19:00\",\n          \"room\": \"客厅\",\n          \"action\": \"收拾屋子 / 看综艺\",\n          \"noise\": 35,\n          \"door\": \"open\",\n          \"locked\": false,\n          \"note\": \"音乐声\"\n        },\n        {\n          \"id\": \"b_dinner\",\n          \"start\": \"19:00\",\n          \"end\": \"20:30\",\n          \"room\": \"餐厅\",\n          \"action\": \"吃晚饭\",\n          \"noise\": 25,\n          \"door\": \"open\",\n          \"locked\": false,\n          \"note\": \"\"\n        },\n        {\n          \"id\": \"b_shower\",\n          \"start\": \"20:30\",\n          \"end\": \"21:30\",\n          \"room\": \"主卫\",\n          \"action\": \"洗澡\",\n          \"noise\": 55,\n          \"door\": \"closed\",\n          \"locked\": true,\n          \"note\": \"持续水声\"\n        },\n        {\n          \"id\": \"b_night\",\n          \"start\": \"21:30\",\n          \"end\": \"24:00\",\n          \"room\": \"客房\",\n          \"action\": \"刷手机 / 准备睡\",\n          \"noise\": 5,\n          \"door\": \"closed\",\n          \"locked\": false,\n          \"note\": \"\"\n        }\n      ]\n    }\n  ]\n}",
                "prompt": "【多角色作息 · 动静调度台】\n以下内容由程序计算，是当前场景的硬事实，不要自行改时间、改位置或补写不存在的日程。\n\n当前时间：{{time}}\n回合推进：{{step}}\n当前动静：{{noise}}\n当前在场：{{present}}\n\n角色作息快照：\n{{char_schedules}}\n\n即将触发：\n{{upcoming_events}}\n\n当前位置 / 日程偏差：\n{{deviations}}\n\n写作要求：\n1. 当前时段正在发生的事必须体现在正文里：角色在应在的位置做对应的事；到了切换时间再出场、离场或换房间，不要无故瞬移。\n2. 角色可以临时改变计划，但必须写出原因；改动后的安排视为新的作息，不要嘴上说去厨房、下一段人还在卧室。\n3. 还没到时间的未来日程属于幕后安排，不要提前剧透；只有角色主动说出来或剧情明确揭示时才能让玩家知道。\n4. 动静值和门状态会影响角色听见什么：听不到的角色不能对相关内容作出反应，不能把隔壁的动静当成自己看见的。\n5. 实际位置和日程冲突时，按“偏差”里给出的原因演，不要当作没发生。\n6. 只写剧情正文和角色对话，不要输出时间轴 JSON、控件字段或系统说明。",
                "sendTriggers": [
                    {
                        "id": "sched_noise_peak",
                        "field": "noise",
                        "op": ">=",
                        "value": 55,
                        "enabled": true,
                        "auto": true,
                        "prompt": "【作息调度台 · 动静阈值】{{widgetLabel}} 的当前动静峰值到了 {{value}}（阈值 {{threshold}}）。本轮必须让附近角色对这个动静做出与位置相符的反应：听见的人可以停下手里的动作、皱眉、朝声源看或问一句；隔着关门的角色只能觉得「隐约有声音」，不能知道具体发生了什么。"
                    }
                ],
                "thresholds": [
                    {
                        "id": "sched_noise_peak",
                        "field": "noise",
                        "op": ">=",
                        "value": 55,
                        "enabled": true,
                        "auto": true,
                        "prompt": "【作息调度台 · 动静阈值】{{widgetLabel}} 的当前动静峰值到了 {{value}}（阈值 {{threshold}}）。本轮必须让附近角色对这个动静做出与位置相符的反应：听见的人可以停下手里的动作、皱眉、朝声源看或问一句；隔着关门的角色只能觉得「隐约有声音」，不能知道具体发生了什么。"
                    }
                ]
            }
        },
        {
            "type": "hub",
            "kind": "custom",
            "order": 140,
            "icon": "💬",
            "label": "💬 秘语 Hub（亲密档案 / 情景卡 / 意图短语 / 高光回顾）",
            "prompt": "秘语 Hub 控件：维护角色亲密档案 / 情景卡 / 意图短语 / 高光回顾，并按可编辑的档案协议让模型在回复末尾回报阶段与数值变化。控件存在即启用；详细协议与开关在控件的编辑框里改。",
            "pinned": false,
            "custom": true,
            "defaults": {
                "label": "秘语 Hub",
                "icon": "💬",
                "position": "hud_right",
                "accent": "#f472b6",
                "prompt": "秘语 Hub 控件：维护角色亲密档案 / 情景卡 / 意图短语 / 高光回顾，并按可编辑的档案协议让模型在回复末尾回报阶段与数值变化。控件存在即启用；详细协议与开关在控件的编辑框里改。",
                "custom": true,
                "kind": "custom",
                "config": {}
            }
        },
        {
            "type": "host_director",
            "kind": "custom",
            "order": 145,
            "icon": "🎬",
            "label": "🎬 下一拍调度（多主持人 / 谁接话）",
            "prompt": "下一拍调度控件：记录主主持与配角主持，并让模型结合当前剧情与插件信息判断下一拍由谁接话 / 哪个角色行动。存在即启用，可在控件编辑框里开关主持控制与修改提示词。",
            "pinned": false,
            "custom": true,
            "defaults": {
                "label": "下一拍调度",
                "icon": "🎬",
                "position": "hud_left",
                "accent": "#f59e0b",
                "prompt": "下一拍调度控件：记录主主持与配角主持，并让模型结合当前剧情与插件信息判断下一拍由谁接话 / 哪个角色行动。存在即启用，可在控件编辑框里开关主持控制与修改提示词。",
                "custom": true,
                "kind": "custom",
                "config": {
                    "hostControl": true,
                    "mainHostName": "主主持",
                    "mainHostPrompt": "",
                    "supportHostName": "配角主持",
                    "supportHostPrompt": "",
                    "supportScope": "",
                    "supportDynamic": true,
                    "supportChatContext": true,
                    "supportChatMaxChars": 1200,
                    "supportChatActors": 4,
                    "lockPrompt": "",
                    "nextPrompt": "结合当前剧情、在场角色、控件状态与事件触发信息，判断下一拍由谁接话 / 谁行动。回合结尾单独写一个 [next: 角色名] 标签（只写一个名字，不要写解释）；如果下一拍属于配角范围，就写该配角名，由配角主持接话；否则写主要角色或留空，由主主持接话。"
                }
            }
        },
        {
            "type": "ntr_sim",
            "kind": "custom",
            "order": 150,
            "icon": "👁",
            "label": "👁 NTR 模拟（视角记录 / 声音传播 / 遮挡地图 / 上下文检查器）",
            "prompt": "NTR 模拟控件：按当前视角过滤发给模型的历史（听清 / 漏字 / 只听到动静 / 完全没感知），注入可编辑的前置规则，并在模型回复后解析结构化标签更新记录、声音传播、忍耐 / 克制 / 起疑与遮挡地图舞台。控件存在即启用；详细规则与阈值在控件的编辑框里改。",
            "pinned": false,
            "custom": true,
            "defaults": {
                "label": "NTR 模拟",
                "icon": "👁",
                "position": "hud_right",
                "accent": "#a855f7",
                "prompt": "NTR 模拟控件：按当前视角过滤发给模型的历史（听清 / 漏字 / 只听到动静 / 完全没感知），注入可编辑的前置规则，并在模型回复后解析结构化标签更新记录、声音传播、忍耐 / 克制 / 起疑与遮挡地图舞台。控件存在即启用；详细规则与阈值在控件的编辑框里改。",
                "custom": true,
                "kind": "custom",
                "config": {}
            }
        }
    ]
};
