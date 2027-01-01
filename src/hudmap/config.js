// HUD 家庭户型图（半景）· 配置常量与解析（P3 从 hudmap.js 拆出）
import { DEFAULT_MAP_PAIR_POSES, normalizePairPoses } from './pose.js';
import { naturalPointSlots } from './scene.js';
import { DEFAULT_SCENE_STAGES, normalizeSceneStages } from './stage.js';
import { roomSceneKey } from './room-scene.js';

// HUD 家庭户型图插件（半景）
// 纯前端：读当前 state（当前地点 / 在场角色 / NPC 位置 / 时间）画一张家庭剖面户型图。
// 支持「门缝 / 磨砂玻璃 / 半帘 / 半开推拉门 / 熄灯」半景，以及：
//   - 漏字表现听清程度（□ 越多越听不清；听清度按半景方式配置）
//   - 家具遮挡（沙发 / 床 / 台面 / 浴缸沿 / 阳台矮墙挡住小人下半身，只露半个）
//   - 同屋两人以上时小人抖动（幅度 / 速度 / 触发人数可配置）
// 房间坐标、名字、关键词、漏音文本、effects 阈值都可以在「设置 → HUD 家庭户型图（半景插件）」里用 JSON 改。


export const DEFAULT_HUD_HOME_MAP = {
    title: '家 · 半景大宅',
    subtitle: '门缝 / 磨砂 / 半帘 / 镜面 · 漏字越多听得越糊',
    effects: {
        occlude: true,              // 沙发/床/台面等遮挡小人，只露半个
        shake: true,                // 同屋多人时小人抖动
        shakeMinOccupants: 2,       // 同屋至少几人触发抖动
        shakeAmplitude: 1.15,       // 抖动幅度（SVG 坐标，约 1px）
        shakeSpeed: 0.55,           // 抖动一轮秒数，越小越快
        hear: true,                 // 显示漏音（漏字表现听清程度）
        hearMissingChar: '□',       // 听不清时补的漏字
        hearClarity: { open: 1, ajar: 0.62, frosted: 0.28, half: 0.5, curtain: 0.36, dark: 0.12 },
        // 同房间说话方式的基础清晰度（只影响同房对话；跨房间门 / 墙 / 窥视点逻辑保持现状）
        speech: { normal: 0.96, soft: 0.70, whisper: 0.45, closeWhisper: 0.78, shout: 1.0 },
        // 同房说话方式关键词（可编辑；程序按台词内容 / 台词类型判断 normal / soft / whisper / shout）
        speechKeywords: {
            whisper: ['耳语', '气声', '贴耳', '咬着耳朵', '悄声'],
            soft: ['低声', '小声', '轻声', '压低', '低语', '悄悄', '轻嗓'],
            shout: ['大声', '喊', '吼', '尖叫', '嚷', '高喊', '嗓门', '高声'],
        },
    },
    // 同房间声音发射源：电视 / 收音机 / 风扇 / 淋浴等。on / volume 为运行时状态，可在舞台面板或标签里改。
    emitters: [
        { id: 'tv_living', room: 'living', name: '电视', kind: 'tv', on: false, volume: 0.6, mask: 0.5 },
    ],
    // 阈值触发 / 窥视标记等由「事件规则插件」处理，不写死在户型图配置里；户型图只负责地图数据与显示。
    // 随时插入剧情：点户型图上的按钮（或直接点某个房间）→ 立刻让主持人在当前回合插入一件事，不消耗玩家回合。
    storyInject: {
        enabled: true,
        buttonLabel: '插入剧情',
        modalTitle: '随时插入剧情（不消耗玩家回合）',
        directiveName: 'Marinara 剧情插入',
        fallbackText: '（剧情发生了变化）',
        promptTemplate: '【剧情插入】玩家这一回合没有输入行动，但以下剧情/事件必须立刻在当前故事里发生：{{event}}\n发生/涉及地点：{{room}}。\n请主持人（GM）不要等待玩家行动，直接接续上一回合往下写：写出这件事如何发生、在场或附近角色的反应与局势变化；照常输出追踪标签（该移动/该换房间的角色用 [char: location="房间名"] 更新位置，有风险就掷骰），结尾用 [choices: ...] 给出玩家的下一步选项。不要替玩家决定行动或台词，也不要复述上一段。',
        presets: [
            { label: '主卧翻身', room: '主卧', text: '主卧床上的人翻了个身，含糊地咳嗽两声，像要醒过来。' },
            { label: '走廊脚步', room: '走廊', text: '走廊里传来拖鞋拖地的脚步声，有人正朝这边走来。' },
            { label: '客厅喊人', room: '客厅', text: '客厅里有人喊了玩家的名字，问他在做什么。' },
            { label: '手机震动', room: '我的卧室', text: '床头的手机突然震动起来，屏幕亮了一下又暗下去。' },
            { label: '主卫水停', room: '主卫', text: '主卫里的水声停了，门锁轻轻响了一下。' },
            { label: '玄关门响', room: '玄关', text: '玄关的入户门“咔哒”响了一声，有人推门进来。' },
        ],
    },
    // 地图只展示「上下文里出现过的房间」：当前房间 / 在场角色所在房间 / 本回合移动经过的房间 /
    // 窥视点两端 / 最近 N 条聊天消息里提到的房间。切到 all 才展示整张户型图。
    visibility: {
        mode: 'context',          // context | all
        maxRooms: 2,              // 上下文模式最多展示几个房间（默认 2；角色都同屋时只展示 1 间并铺满）
        compact: true,            // 多间可见但原本相距很远时，横向紧凑贴合铺满画布
        includeMentions: false,   // 是否因为最近正文提到房间名就额外展示（默认关，避免旁白提到的远处地点把地图拉散）
        recentMessages: 8,        // 扫描最近几条聊天消息里的房间名 / 关键词
        includeCurrent: true,
        includeOccupants: true,
        includeMoves: true,
        includePeeps: true,
    },
    // 3D 地图台：同一份 rooms/doors 配置用 Three.js 程序化生成剖面户型；
    // 角色可选简易积木小人或言渊台 3D 资源服务（自带 server 插件 yanyuantai-3d-res）里的 VRM 小人；主/副主持人名下角色可分别选择是否配小人。
    map3d: {
        enabled: true,            // false = 用回原 2D SVG 户型图
        avatarMode: 'vrm',        // simple = 代码积木小人；vrm = 现成 VRM + VRMA 待机动作
        resourceBase: 'http://127.0.0.1:8760',
        autoResource: true,      // 默认开启：自动连接言渊台 3D 资源服务（随酒馆启动）；手动填了非默认地址时以手填为准
        models: {},               // 角色名 → VRM 文件名；留空 = 自动按顺序分配不同模型
        defaultModel: '',         // 未指定角色统一使用的模型；留空 = 自动分配
        idleAction: 'idle_loop.vrma',
        mainAvatars: true,        // 给主主持人名下角色配 3D 小人
        supportAvatars: false,    // 副主持人名下角色也配 3D 小人（默认不上台；偷看中的旁观者仍不上台）
        wallHeight: 1.42,         // 3D 剖面墙高（米）
        // VRM 双人动作自动触发：同房两人命中双人位后，按「当前场景文字推断出的双人姿势 / 可配置规则」自动加载成对 VRMA。
        pairAuto: {
            enabled: true,
            // 场景双人姿势（pairPoses 的 id）→ 双人动作 key（资源在 /models/vrm/actions/pair|pair_ostim/）；留空 = 不自动播放
            poseActions: {
                stand_close: '',
                hug: 'pair_ostim_standing_hug',
                hold_hands: 'pair_ostim_standing_hand_holding_low',
                back_to_back: '',
                head_on_shoulder: 'pair_ostim_standing_cuddle_holding_head',
                wall_pin: 'pair_ostim_standing_holding',
                sit_close: 'pair_ostim_sitting',
                kneel_close: 'pair_ostim_standing_kneeling',
                lie_close: 'pair_ostim_both_lying',
                spoon: 'pair_ostim_sideways_idle',
            },
            // 额外场景规则（按顺序命中第一条）：{ action: 'pair_xxx', keywords: ['沙发', '坐着'], room: 'living(可空)', pose: 'sit_close(可空)' }
            rules: [],
            // 双人动作里 f / m 的身份：优先按角色名强制指定；其次按 maleModels 判断模型性别；都没有时 front=f、back=m
            roles: {},                 // 角色名 → 'f' | 'm'
            maleModels: ['houjou_map.vrm', 'houjou_full.vrm'],
            allowExplicitKey: true,    // 场景文字里直接写了 catalog 里的动作 key（如 pair_khs_f_n27）时自动命中
            allowCatalogMatch: true,   // 场景文字命中动作目录里的中文标签 / 关键词（如「沙发骑乘位」「后入位」）时自动命中
            // 适配到场景就随机选一种双人位：无需正文写具体动作词，两人关系已配好且场景姿势合适时按场景筛池随机抽一个
            scenePick: {
                enabled: true,
                applyToExplicitPose: false, // 显式 state.pairPose 时是否也随机；默认保留 poseActions 的固定映射
                applyToStageCue: true,      // 模型输出 [stage pose=...] 但没指定具体动作 key 时，同样按场景随机抽双人位
                poses: ['hug', 'wall_pin', 'sit_close', 'kneel_close', 'lie_close', 'spoon'],
                rooms: [],                 // 空 = 不限房间；可填房间 id / scene / 名称，只在指定房间随机
                anchorTypes: [],           // 空 = 不限落点类型；可填 bed / sofa / chair / wall / floor 等
                excludeKeywords: ['脱衣', 'undress', '手交', '口交', '舔', '乳交', '臀交', '尾交', '指交', '撸', '自慰', '拍臀', '抚摸', '摩擦', '挑逗', '吸血', 'drained', 'vampire', 'spank', 'handjob', 'blowjob', 'cunnilingus', 'fingering', 'groping', 'grinding', 'buttjob', 'tailjob', 'tease', 'masturbation'],
                // 姿势 → 场景筛选词（标签/关键词里命中任意一个才算匹配；配不出来时回退到未排除的整个双人位池）
                poseFilters: {
                    lie_close: ['正常位', '后入', '骑乘', '侧卧', '侧位', '躺', '卧', '寝', '床', '种付', '压制', '抱膝', '抱腰', '大跨腿', '抱腿', '搭腿', '俯卧', '趴卧', '压贴', '打桩', '立膝', '正坐', '背面坐位'],
                    spoon: ['侧卧', '侧位', '躺', '卧', '依偎'],
                    sit_close: ['椅子', '沙发', '坐位', '骑乘', '桌边', '坐'],
                    kneel_close: ['跪', '蹲'],
                    wall_pin: ['靠墙', '壁', '站立', '立位', '站抱'],
                    hug: ['站立', '站抱', '拥抱', '围栏', '泳池', '乒乓台站立'],
                },
                // 姿势 → 额外排除词，避免躺着却抽到椅子/靠墙等不合场景的动作
                poseExcludes: {
                    lie_close: ['椅子', '沙发', '桌边', '靠墙', '壁', '站立', '立位', '站抱', '泳池', '围栏', '乒乓台', '球网', '箱子', '香蕉船'],
                    spoon: ['椅子', '沙发', '桌边', '靠墙', '壁', '站立', '立位', '站抱', '泳池', '围栏', '乒乓台', '球网', '箱子', '香蕉船'],
                    sit_close: ['靠墙', '壁', '站立', '立位', '站抱', '泳池', '围栏', '乒乓台', '俯卧', '趴卧'],
                    kneel_close: ['椅子', '沙发', '桌边', '靠墙', '壁', '站立', '立位', '乒乓台'],
                    wall_pin: ['椅子', '沙发', '桌边', '床', '躺', '卧', '寝'],
                    hug: ['椅子', '沙发', '桌边', '床', '躺', '卧', '寝', '跪', '蹲'],
                },
                avoidRecent: 2,            // 同一对角色同一场景最近抽过的 N 个不连续重复
                chatKeywords: ['聊天', '说话', '交谈', '对话', '闲聊', '谈心', '聊着', '说着话', '唠嗑', '寒暄'], // 当前动作/旁白只是聊天时，不进入随机双人位，让两人面对面聊天
            },
        },
        // 舞台调度：地图交互锚点 + 模型 [stage: ...] 意图 → 3D 角色真实站位/动作（锚点可按房间 id 覆盖，位置为房间内 0~1）
        stage: {
            enabled: true,
            autoInfer: true,       // 没有显式 [stage] 时，按场景姿势给双人自动找匹配锚点（如坐贴→沙发）
            prompt: '用 [stage: who="角色名", room="房间名", at="沙发|床边|椅子|桌边|门后|窗边|墙边|空地", pose="站贴|坐贴|躺贴|拥抱|靠墙|跪贴", with="另一角色(可空)", cover="毛毯|沙发(可空)", act="简短动作描述"] 更新角色当前在房间里的具体站位和动作；角色移动、坐下、躺下、靠墙、拥抱、躲藏、盖毛毯时输出；同一角色只保留最新一条；没变化不用重复。',
            anchors: {
                living: [
                    { id: 'sofa', label: '沙发', type: 'sofa', rx: 0.46, ry: 0.84, face: 'up', capacity: 2, poses: ['stand_close', 'sit_close', 'lie_close', 'hug'], keywords: ['沙发', '坐着', '坐下', '并坐'] },
                    { id: 'table', label: '茶几边', type: 'table', rx: 0.46, ry: 0.58, face: 'down', capacity: 1, poses: ['stand_close'], keywords: ['茶几', '桌边'] },
                    { id: 'tv', label: '电视前', type: 'tv', rx: 0.5, ry: 0.16, face: 'up', capacity: 1, poses: ['stand_close'], keywords: ['电视'] },
                    { id: 'armchair', label: '扶手椅', type: 'chair', rx: 0.86, ry: 0.54, face: 'down', capacity: 1, poses: ['sit_close'], keywords: ['扶手椅', '单人椅'] },
                    { id: 'floor', label: '客厅空地', type: 'floor', rx: 0.58, ry: 0.62, face: 'up', capacity: 4, poses: ['stand_close', 'hug', 'kneel_close'], keywords: ['客厅中央', '空地', '地板'] },
                    { id: 'wall', label: '客厅墙边', type: 'wall', rx: 0.86, ry: 0.28, face: 'up', capacity: 2, poses: ['stand_close', 'wall_pin', 'hug'], keywords: ['墙边', '墙角', '靠墙'] },
                    { id: 'door', label: '客厅门后', type: 'door', rx: 0.12, ry: 0.44, face: 'up', capacity: 1, poses: ['stand_close'], keywords: ['门后', '门口'] },
                ],
                den: [
                    { id: 'sofa', label: '沙发', type: 'sofa', rx: 0.5, ry: 0.84, face: 'up', capacity: 2, poses: ['stand_close', 'sit_close', 'lie_close', 'hug'], keywords: ['沙发', '坐着', '坐下'] },
                    { id: 'table', label: '茶几边', type: 'table', rx: 0.5, ry: 0.56, face: 'down', capacity: 1, poses: ['stand_close'], keywords: ['茶几'] },
                    { id: 'floor', label: '空地', type: 'floor', rx: 0.58, ry: 0.62, face: 'up', capacity: 4, poses: ['stand_close', 'hug', 'kneel_close'], keywords: ['空地', '地板'] },
                    { id: 'door', label: '门后', type: 'door', rx: 0.12, ry: 0.5, face: 'up', capacity: 1, poses: ['stand_close'], keywords: ['门后', '门口'] },
                ],
                kitchen: [
                    { id: 'island', label: '岛台边', type: 'table', rx: 0.46, ry: 0.62, face: 'down', capacity: 2, poses: ['stand_close'], keywords: ['岛台', '中岛'] },
                    { id: 'counter', label: '灶台边', type: 'counter', rx: 0.45, ry: 0.18, face: 'down', capacity: 1, poses: ['stand_close'], keywords: ['灶台', '料理台', '水槽'] },
                    { id: 'fridge', label: '冰箱边', type: 'fridge', rx: 0.12, ry: 0.18, face: 'down', capacity: 1, poses: ['stand_close'], keywords: ['冰箱'] },
                    { id: 'table', label: '餐桌边', type: 'table', rx: 0.48, ry: 0.8, face: 'up', capacity: 2, poses: ['stand_close', 'sit_close'], keywords: ['餐桌', '吧台', '凳子'] },
                    { id: 'floor', label: '厨房空地', type: 'floor', rx: 0.38, ry: 0.68, face: 'up', capacity: 3, poses: ['stand_close', 'hug'], keywords: ['空地', '地板'] },
                    { id: 'door', label: '厨房门口', type: 'door', rx: 0.12, ry: 0.52, face: 'up', capacity: 1, poses: ['stand_close'], keywords: ['门后', '门口'] },
                ],
                parents: [
                    { id: 'bed', label: '床边', type: 'bed', rx: 0.5, ry: 0.44, face: 'up', capacity: 2, poses: ['stand_close', 'sit_close', 'lie_close', 'hug', 'kneel_close'], keywords: ['床', '床边', '床上', '躺'] },
                    { id: 'nightstand', label: '床头柜边', type: 'table', rx: 0.24, ry: 0.54, face: 'up', capacity: 1, poses: ['stand_close'], keywords: ['床头柜'] },
                    { id: 'wardrobe', label: '衣柜边', type: 'wardrobe', rx: 0.84, ry: 0.52, face: 'up', capacity: 1, poses: ['stand_close', 'wall_pin'], keywords: ['衣柜'] },
                    { id: 'bench', label: '床尾凳', type: 'chair', rx: 0.5, ry: 0.86, face: 'down', capacity: 1, poses: ['sit_close'], keywords: ['床尾凳', '凳子'] },
                    { id: 'floor', label: '卧室空地', type: 'floor', rx: 0.62, ry: 0.66, face: 'up', capacity: 3, poses: ['stand_close', 'hug', 'kneel_close'], keywords: ['空地', '地板'] },
                    { id: 'wall', label: '墙边', type: 'wall', rx: 0.82, ry: 0.28, face: 'up', capacity: 2, poses: ['stand_close', 'wall_pin', 'hug'], keywords: ['墙边', '墙角', '靠墙'] },
                    { id: 'door', label: '门后', type: 'door', rx: 0.12, ry: 0.64, face: 'up', capacity: 1, poses: ['stand_close'], keywords: ['门后', '门口'] },
                ],
                mine: [
                    { id: 'bed', label: '床边', type: 'bed', rx: 0.34, ry: 0.42, face: 'up', capacity: 2, poses: ['stand_close', 'sit_close', 'lie_close', 'hug', 'kneel_close'], keywords: ['床', '床边', '床上', '躺'] },
                    { id: 'desk', label: '书桌边', type: 'table', rx: 0.74, ry: 0.78, face: 'up', capacity: 1, poses: ['sit_close'], keywords: ['书桌', '桌子'] },
                    { id: 'chair', label: '椅子', type: 'chair', rx: 0.74, ry: 0.66, face: 'up', capacity: 1, poses: ['sit_close'], keywords: ['椅子', '凳'] },
                    { id: 'wardrobe', label: '衣柜边', type: 'wardrobe', rx: 0.12, ry: 0.52, face: 'down', capacity: 1, poses: ['stand_close'], keywords: ['衣柜'] },
                    { id: 'floor', label: '卧室空地', type: 'floor', rx: 0.56, ry: 0.62, face: 'up', capacity: 3, poses: ['stand_close', 'hug', 'kneel_close'], keywords: ['空地', '地板'] },
                    { id: 'door', label: '门后', type: 'door', rx: 0.14, ry: 0.7, face: 'up', capacity: 1, poses: ['stand_close'], keywords: ['门后', '门口'] },
                ],
                maid: [
                    { id: 'bed', label: '床边', type: 'bed', rx: 0.4, ry: 0.44, face: 'up', capacity: 2, poses: ['stand_close', 'sit_close', 'lie_close', 'hug'], keywords: ['床', '床边', '躺'] },
                    { id: 'desk', label: '书桌边', type: 'table', rx: 0.26, ry: 0.78, face: 'up', capacity: 1, poses: ['sit_close'], keywords: ['书桌'] },
                    { id: 'chair', label: '椅子', type: 'chair', rx: 0.26, ry: 0.66, face: 'up', capacity: 1, poses: ['sit_close'], keywords: ['椅子'] },
                    { id: 'floor', label: '空地', type: 'floor', rx: 0.58, ry: 0.62, face: 'up', capacity: 3, poses: ['stand_close', 'hug'], keywords: ['空地'] },
                    { id: 'door', label: '门后', type: 'door', rx: 0.14, ry: 0.68, face: 'up', capacity: 1, poses: ['stand_close'], keywords: ['门后'] },
                ],
                study: [
                    { id: 'desk', label: '书桌边', type: 'table', rx: 0.5, ry: 0.26, face: 'up', capacity: 1, poses: ['stand_close', 'sit_close'], keywords: ['书桌', '桌子'] },
                    { id: 'chair', label: '书桌椅', type: 'chair', rx: 0.5, ry: 0.4, face: 'up', capacity: 1, poses: ['sit_close'], keywords: ['椅子'] },
                    { id: 'armchair', label: '扶手椅', type: 'chair', rx: 0.2, ry: 0.8, face: 'down', capacity: 1, poses: ['sit_close'], keywords: ['扶手椅'] },
                    { id: 'floor', label: '空地', type: 'floor', rx: 0.56, ry: 0.64, face: 'up', capacity: 3, poses: ['stand_close', 'hug', 'kneel_close'], keywords: ['空地'] },
                    { id: 'door', label: '门后', type: 'door', rx: 0.14, ry: 0.66, face: 'up', capacity: 1, poses: ['stand_close'], keywords: ['门后'] },
                ],
                dining: [
                    { id: 'table', label: '餐桌边', type: 'table', rx: 0.5, ry: 0.5, face: 'up', capacity: 2, poses: ['stand_close', 'sit_close', 'hug'], keywords: ['餐桌', '桌边', '椅子'] },
                    { id: 'chair', label: '餐椅', type: 'chair', rx: 0.5, ry: 0.69, face: 'up', capacity: 1, poses: ['sit_close'], keywords: ['餐椅', '椅子'] },
                    { id: 'floor', label: '空地', type: 'floor', rx: 0.7, ry: 0.36, face: 'up', capacity: 3, poses: ['stand_close', 'hug'], keywords: ['空地'] },
                    { id: 'door', label: '门后', type: 'door', rx: 0.14, ry: 0.6, face: 'up', capacity: 1, poses: ['stand_close'], keywords: ['门后'] },
                ],
                bath: [
                    { id: 'tub', label: '浴缸边', type: 'bath', rx: 0.82, ry: 0.22, face: 'up', capacity: 2, poses: ['stand_close', 'sit_close', 'lie_close', 'hug'], keywords: ['浴缸', '泡澡'] },
                    { id: 'shower', label: '淋浴间', type: 'shower', rx: 0.82, ry: 0.76, face: 'up', capacity: 2, poses: ['stand_close', 'hug', 'wall_pin'], keywords: ['淋浴', '花洒', '浴室'] },
                    { id: 'sink', label: '洗手台', type: 'sink', rx: 0.28, ry: 0.2, face: 'up', capacity: 1, poses: ['stand_close'], keywords: ['洗手台', '镜子'] },
                    { id: 'floor', label: '浴室空地', type: 'floor', rx: 0.42, ry: 0.62, face: 'up', capacity: 2, poses: ['stand_close', 'hug'], keywords: ['空地'] },
                    { id: 'door', label: '门后', type: 'door', rx: 0.14, ry: 0.7, face: 'up', capacity: 1, poses: ['stand_close'], keywords: ['门后'] },
                ],
                toilet: [
                    { id: 'toilet', label: '马桶', type: 'toilet', rx: 0.4, ry: 0.22, face: 'up', capacity: 1, poses: ['sit_close'], keywords: ['马桶'] },
                    { id: 'sink', label: '洗手台', type: 'sink', rx: 0.74, ry: 0.2, face: 'up', capacity: 1, poses: ['stand_close'], keywords: ['洗手台'] },
                    { id: 'floor', label: '空地', type: 'floor', rx: 0.56, ry: 0.66, face: 'up', capacity: 1, poses: ['stand_close'], keywords: ['空地'] },
                    { id: 'door', label: '门后', type: 'door', rx: 0.14, ry: 0.7, face: 'up', capacity: 1, poses: ['stand_close'], keywords: ['门后'] },
                ],
                default: [
                    { id: 'sofa', label: '沙发', type: 'sofa', rx: 0.5, ry: 0.84, face: 'up', capacity: 2, poses: ['stand_close', 'sit_close', 'hug'], keywords: ['沙发'] },
                    { id: 'table', label: '桌边', type: 'table', rx: 0.5, ry: 0.58, face: 'down', capacity: 1, poses: ['stand_close', 'sit_close'], keywords: ['桌', '椅子'] },
                    { id: 'floor', label: '空地', type: 'floor', rx: 0.55, ry: 0.62, face: 'up', capacity: 4, poses: ['stand_close', 'hug', 'kneel_close'], keywords: ['空地', '地板'] },
                    { id: 'wall', label: '墙边', type: 'wall', rx: 0.84, ry: 0.3, face: 'up', capacity: 2, poses: ['stand_close', 'wall_pin', 'hug'], keywords: ['墙边', '靠墙'] },
                    { id: 'door', label: '门后', type: 'door', rx: 0.15, ry: 0.6, face: 'up', capacity: 1, poses: ['stand_close'], keywords: ['门后'] },
                ],
            },
        },
        // 场景播放链：把本轮回复拆成移动 / 动作 / 台词 / 旁白时间线；下面的规则全部可在控件编辑里改
        playback: {
            enabled: true,
            sentenceSplit: true,       // 旁白按句拆成多拍；关掉则整段一拍
            inferMoves: true,          // 按「谁 + 移动动词 + 房间名」推断旁白里的走位（可用 moveRules 指定）
            maxSteps: 64,
            // 旁白句里没有命中动作关键词时，给句中角色轮换的轻量待机动作；设为 [] 可关闭
            ambientActions: ['lookAround', 'nod', 'thinking'],
            // 人称代词 → 角色名（旁白里写「她/他/你/爸」时也能驱动对应角色；留空则只认角色名）
            pronouns: {},
            // 台词情绪标签 → 单人 VRM 动作
            expressionActions: {
                angry: 'angry', sad: 'sad', surprised: 'surprised', surprised2: 'surprised',
                laughing: 'laugh', laughing2: 'laugh', thinking: 'thinking', thinking2: 'thinking',
                nervous: 'bashful', shy: 'bashful', embarrassed: 'bashful', blushing: 'blush', blush: 'blush',
                crying: 'sad', fear: 'surprised', scared: 'surprised', excited: 'clap', happy: 'laugh', smug: 'nod',
            },
            // 旁白 / 台词关键词 → 单人动作（按句子里出现顺序排成动作链）
            actionRules: [
                { action: 'nod', keywords: ['点头', '颔首', '点了下头', '点了点头', '应了一声', '嗯了一声'] },
                { action: 'shake', keywords: ['摇头', '甩头', '摇了摇头', '摇了下头', '别过脸', '别开脸'] },
                { action: 'wave', keywords: ['挥手', '招手', '摆了摆手', '摆摆手', '招了招手', '挥了挥手', '挥了挥'] },
                { action: 'waveBoth', keywords: ['双手挥', '两只手一起挥'] },
                { action: 'bow', keywords: ['鞠躬', '弯了弯腰'] },
                { action: 'clap', keywords: ['鼓掌', '拍手', '拍了拍手'] },
                { action: 'shrug', keywords: ['耸肩', '摊手', '摊开手', '缩了缩', '缩手', '缩回手'] },
                { action: 'laugh', keywords: ['大笑', '笑出声', '笑出了声', '笑了一下', '笑了笑', '轻笑', '嗤笑', '冷笑', '憋笑', '咯咯', '噗嗤', '笑了'] },
                { action: 'bashful', keywords: ['害羞', '低下头', '垂下头', '垂下眼', '红着脸', '缩了回去', '缩了', '挠了一下', '挠了挠', '别开眼', '扭开脸', '抿着嘴'] },
                { action: 'blush', keywords: ['脸红', '红了脸', '脸一红', '脸颊发烫', '耳根红', '耳根发烫', '耳朵红了'] },
                { action: 'thinking', keywords: ['想了想', '思索', '琢磨', '沉吟', '歪着头', '歪头', '顿了顿', '迟疑', '犹豫', '沉默', '咬了咬唇', '抿了抿嘴'] },
                { action: 'surprised', keywords: ['惊讶', '一惊', '一愣', '怔住', '愣住', '瞪大眼', '一颤', '一抖', '吓了一跳', '一僵', '僵住', '浑身一僵', '心头一跳', '心头一紧'] },
                { action: 'facepalm', keywords: ['捂脸', '捂住脸', '扶额', '揉了揉眉心', '揉了揉太阳穴'] },
                { action: 'angry', keywords: ['生气', '皱眉', '蹙眉', '拧眉', '沉下脸', '沉着脸', '冷着脸', '瞪眼', '横了一眼', '板着脸', '咬牙', '咬了咬牙'] },
                { action: 'lookAround', keywords: ['张望', '环顾', '四下看', '左右看', '回头', '扭头', '看了看四周', '扫了一眼', '瞥了一眼', '瞥了', '打量', '四下打量', '目光扫', '抬眼', '看了眼'] },
                { action: 'relax', keywords: ['伸懒腰', '伸了个懒腰', '舒展', '抻腰', '舒了口气', '松了口气'] },
                { action: 'sleepy', keywords: ['打哈欠', '打了个哈欠', '打呵欠', '犯困', '困了', '迷迷糊糊', '半睡'] },
                { action: 'sad', keywords: ['难过', '低落', '叹了口气', '叹口气', '叹气', '眼眶发红', '鼻头一酸', '喉头一紧', '抽泣', '哽咽'] },
                { action: 'jump', keywords: ['跳起来', '蹦起来'] },
                { action: 'sitDown', keywords: ['坐下', '坐到', '坐在', '往床上一坐', '坐下去', '坐回', '一屁股坐下', '躺下', '躺进', '躺回', '坐起身', '坐起来'] },
            ],
            // 关键词 → 底姿势状态（持续到下一次状态变化）
            stateRules: [
                { state: 'stand', keywords: ['站起来', '起身', '站起', '直起身', '爬起身', '站着', '站在', '站到', '立在'] },
                { state: 'sit', keywords: ['坐着', '坐姿', '坐在', '坐在床上', '坐在床边', '坐好', '躺进', '躺在', '躺着', '躺下', '窝在', '半躺'] },
                { state: 'walk', keywords: ['走来走去', '来回走', '原地走', '踱步'] },
                { state: 'crossed', keywords: ['抱臂', '抱着手臂', '抱胸', '叉手', '双臂抱胸'] },
                { state: 'relaxed', keywords: ['靠着', '倚着', '靠墙', '放松站'] },
            ],
            moveVerbs: ['走到', '走进', '走向', '走出', '走回', '来到', '进了', '出了', '穿过', '回到', '返回', '退到', '退出来', '挪到', '挪去', '踱了出来', '踱出', '跑到', '冲进', '躲进', '上楼', '下楼', '离开了'],
            // 额外指定走位：[{ who:'角色名', keywords:['关键词'], room:'房间名或 id' }]
            moveRules: [],
            // 场景物件 → 房间：[{ keywords:['饮水机'], room:'客厅' }]
            placeRules: [],
            timing: {
                moveMs: 1800, actionMs: 1150,
                narrationBaseMs: 650, narrationCharMs: 65,
                dialogueBaseMs: 900, dialogueCharMs: 85, maxStepMs: 4200,
            },
            // 播放分镜默认不背着沙盘「自动推断」出来的双人动作（如 OStim·双躺），避免每拍都压着单人动作不放；改 true 恢复旧行为
            keepAutoPairInScript: false,
            // 每轮大模型回复解析完、地图刷新后自动开演本轮舞台（false 则只手动点「▶ 播放此轮」）
            autoPlayOnReply: true,
            // 需要在本拍持续循环演出的单人动作（如大笑/害羞/思考），避免 1 秒动作做完后剩下几秒干站着；本拍结束自动停
            loopSoloActions: ['laugh', 'bashful', 'blush', 'thinking', 'thinking2', 'angry', 'sad', 'lookAround', 'wave', 'clap', 'shrug', 'relax'],
            // 舞台近景镜头机位参数：全部可在本 JSON 里改并随控件配置落盘
            stageCamera: {
                enabled: true,            // 点「▶ 播放此轮」时是否默认推近景镜头（false 保持原全览俯视）
                defaultMode: 'auto',      // 打开舞台剧场默认机位：auto / closeup / pair / room / fp
                smooth: 5,                // 镜头平滑跟随速度（越大跟得越快）
                hideOtherRoomTags: true,  // 近景时隐藏非当前房间的名牌，让画面更干净
                boundsPad: 0.3,           // 近景镜头离房间墙边的最小水平内边距（米），防止机位飞出墙外看穿成纯黑
                minCamAboveFloor: 0.55,   // 近景镜头离本房间地面的最小高度（米），防止镜头钻到地板下面
                wallClearance: 0.25,      // 镜头与焦点之间隔有墙时，机位退回墙前的余量（米）
                avoidWalls: true,         // 近景机位自动夹在所在房间内部并避开中间墙体（防止黑屏/整屏怼墙）
                closeup: { dist: 2.15, height: 1.62, lookHeight: 1.22, yawDeg: 28, faceToFaceYawDeg: 62, fov: 38, sitHeight: 1.42, sitLookHeight: 0.86 },
                pair: { dist: 2.35, height: 1.42, lookHeight: 1.12, yawDeg: 28, fov: 36 },
                room: { distScale: 1.15, elevDeg: 38, thetaDeg: 10, fov: 36 },
            },
        },
    },
    // 可扩展双人姿势图（NTR 情景舞台 + 户型图同房双人）：改 id / label / mode / 站位即可新增姿势。
    pairPoses: DEFAULT_MAP_PAIR_POSES,
    // 大众场景站位与视野：每个场景的家具遮挡矩形、双人藏身位、前景观察位、普通站位点（0~1 相对坐标，可编辑）。
    sceneStages: DEFAULT_SCENE_STAGES,
    // 物理感知（扮演模式）：门、遮挡物、窥视点都由这里配置；程序按这些数据算「谁能看到什么、听到什么」。
    doors: [
        { id: 'd_entry_hall', a: 'entry', b: 'hall', state: 'open', label: '玄关-走廊' },
        { id: 'd_hall_parents', a: 'hall', b: 'parents', state: 'ajar', label: '主卧门' },
        { id: 'd_hall_cloak', a: 'hall', b: 'cloak', state: 'ajar', label: '衣帽间门' },
        { id: 'd_hall_bath', a: 'hall', b: 'bath', state: 'closed', label: '主卫磨砂门' },
        { id: 'd_hall_study', a: 'hall', b: 'study', state: 'ajar', label: '书房门' },
        { id: 'd_hall_mine', a: 'hall', b: 'mine', state: 'half', label: '我的卧室门' },
        { id: 'd_hall_balcony', a: 'hall', b: 'balcony', state: 'closed', label: '阳台门' },
        { id: 'd_hall_toilet', a: 'hall', b: 'toilet', state: 'ajar', label: '客卫门' },
        { id: 'd_hall_kitchen', a: 'hall', b: 'kitchen', state: 'half', label: '厨房推拉门' },
        { id: 'd_hall_dining', a: 'hall', b: 'dining', state: 'open', label: '餐厅口' },
        { id: 'd_hall_living', a: 'hall', b: 'living', state: 'open', label: '客厅屏风口' },
        { id: 'd_hall_guest', a: 'hall', b: 'guest', state: 'closed', label: '客房门' },
        { id: 'd_hall_storage', a: 'hall', b: 'storage', state: 'ajar', label: '储物间门' },
        { id: 'd_hall_laundry', a: 'hall', b: 'laundry', state: 'closed', label: '洗衣房门' },
        { id: 'd_hall_den', a: 'hall', b: 'den', state: 'half', label: '影音室双门' },
        { id: 'd_hall_maid', a: 'hall', b: 'maid', state: 'ajar', label: '佣人房门' },
        { id: 'd_hall_backporch', a: 'hall', b: 'backporch', state: 'open', label: '后廊口' },
        { id: 'd_parents_cloak', a: 'parents', b: 'cloak', state: 'ajar', label: '主卧-衣帽间暗门' },
        { id: 'd_parents_bath', a: 'parents', b: 'bath', state: 'ajar', label: '主卧-主卫内门' },
        { id: 'd_kitchen_dining', a: 'kitchen', b: 'dining', state: 'half', label: '厨房-餐厅推拉门' },
        { id: 'd_dining_living', a: 'dining', b: 'living', state: 'half', label: '餐厅-客厅推拉门' },
        { id: 'd_living_guest', a: 'living', b: 'guest', state: 'closed', label: '客厅-客房门' },
        { id: 'd_storage_laundry', a: 'storage', b: 'laundry', state: 'closed', label: '储物间-洗衣房' },
        { id: 'd_den_maid', a: 'den', b: 'maid', state: 'closed', label: '影音室-佣人房' },
        { id: 'd_backporch_laundry', a: 'backporch', b: 'laundry', state: 'closed', label: '后廊-洗衣房' },
        { id: 'd_backporch_garage', a: 'backporch', b: 'garage', state: 'ajar', label: '后廊-车库后门' },
    ],
    // 隐奸点：观察者房间 → 目标房间，能看到哪些部位 / 隔着什么 / 听清度。仿写或新增都可以。
    peepPoints: [
        { id: 'peep_parents_door', name: '主卧门缝', from: 'hall', to: 'parents', via: '门缝', level: 'partial', parts: ['床尾', '小腿', '半边肩'], visible: '门缝只露出床尾和半张床，能看见床沿和一截小腿，上半身被门板挡住', clarity: 0.62, sound: '轻点…别出声', x: 70, y: 77 },
        { id: 'peep_cloak_door', name: '衣帽间半掩门', from: 'hall', to: 'cloak', via: '半掩门', level: 'partial', parts: ['半个背影', '伸向衣柜的手'], visible: '衣帽间门半掩，只能看到半个背影和伸向衣柜的手', clarity: 0.55, sound: '窸窣…衣架轻响', x: 125, y: 77 },
        { id: 'peep_bath_frost', name: '主卫磨砂门', from: 'hall', to: 'bath', via: '磨砂玻璃', level: 'silhouette', parts: ['模糊人影'], visible: '磨砂玻璃后只有模糊人影和水汽，看不清脸和动作', clarity: 0.28, sound: '哗啦…嗯…', x: 177, y: 77 },
        { id: 'peep_study_door', name: '书房虚掩门', from: 'hall', to: 'study', via: '虚掩门', level: 'partial', parts: ['书桌一角', '半张侧脸'], visible: '书房门虚掩，能看到书桌一角和半张侧脸', clarity: 0.58, sound: '翻书…压低嗓音', x: 242, y: 77 },
        { id: 'peep_mine_door', name: '我的卧室半开门', from: 'hall', to: 'mine', via: '半开门', level: 'partial', parts: ['书桌', '床尾'], visible: '房门开着一条缝，能看到书桌和床尾', clarity: 0.62, sound: '别…进来…', x: 319, y: 77 },
        { id: 'peep_living_screen', name: '客厅屏风', from: 'hall', to: 'living', via: '半透屏风', level: 'partial', parts: ['沙发靠背上方', '头肩'], visible: '客厅与走廊之间隔着半通透屏风，只看到沙发靠背上方的头肩', clarity: 0.78, sound: '电视…低语', x: 300, y: 97 },
        { id: 'peep_balcony_parents', name: '主卧窗帘缝', from: 'balcony', to: 'parents', via: '窗帘缝', level: 'silhouette', parts: ['窗帘缝里的剪影'], visible: '从阳台隔着半拉窗帘，只能看到窗帘缝里一道晃动的剪影', clarity: 0.36, sound: '风…衣料摩擦', x: 70, y: 12 },
        { id: 'peep_balcony_mine', name: '次卧共墙窗缝', from: 'balcony', to: 'mine', via: '窗缝', level: 'partial', parts: ['书桌旁的侧影'], visible: '阳台与我的卧室共墙的窗缝能看到书桌旁的侧影', clarity: 0.38, sound: '窗缝…低语', x: 330, y: 12 },
        { id: 'peep_cloak_parents', name: '衣柜暗门缝', from: 'cloak', to: 'parents', via: '衣柜暗门缝', level: 'partial', parts: ['衣柜缝里的人影'], visible: '衣帽间衣柜后的暗门留了一条缝，能瞥见主卧床边的一截人影', clarity: 0.45, sound: '闷住的喘息', x: 100, y: 45 },
        { id: 'peep_bath_parents', name: '主卫镜面', from: 'bath', to: 'parents', via: '内门缝与镜面反射', level: 'partial', parts: ['镜子里床边一角'], visible: '主卫与主卧之间的门未关严，能从镜子里看到床边一角', clarity: 0.52, sound: '水声…含糊说话', x: 150, y: 45 },
        { id: 'peep_living_dining', name: '客餐厅推拉门', from: 'living', to: 'dining', via: '半开推拉门', level: 'partial', parts: ['餐桌一角', '上半身'], visible: '客餐厅之间的推拉门半开，能看到餐桌一角与坐着的人上半身', clarity: 0.5, sound: '碗筷…压低的说话', x: 252, y: 144 },
        { id: 'peep_dining_kitchen', name: '厨房传菜口', from: 'dining', to: 'kitchen', via: '半开推拉门', level: 'partial', parts: ['灶台边', '手'], visible: '厨房推拉门半开，只能看到灶台边的人影和手', clarity: 0.5, sound: '滋啦…炒菜', x: 178, y: 144 },
        { id: 'peep_living_guest', name: '客房门缝', from: 'living', to: 'guest', via: '门缝', level: 'partial', parts: ['床角', '背影'], visible: '客房的门留着一条缝，只能看到床角和半个背影', clarity: 0.58, sound: '床板…轻响', x: 352, y: 144 },
        { id: 'peep_hall_storage', name: '储物间门缝', from: 'hall', to: 'storage', via: '门缝', level: 'partial', parts: ['门缝里的脚边'], visible: '储物间门缝里只能看到一双脚边和堆高的纸箱', clarity: 0.4, sound: '纸箱摩擦…闷响', x: 42, y: 192 },
        { id: 'peep_hall_den', name: '影音室双门缝', from: 'hall', to: 'den', via: '半开双门', level: 'partial', parts: ['地毯一角', '小腿'], visible: '影音室双门半开，只能看到地毯一角和小腿', clarity: 0.5, sound: '音响…压抑的声音', x: 183, y: 192 },
        { id: 'peep_hall_maid', name: '佣人房门缝', from: 'hall', to: 'maid', via: '门缝', level: 'partial', parts: ['床角', '背影'], visible: '佣人房门缝里只能看到床角和晃动的背影', clarity: 0.58, sound: '布料…低喘', x: 260, y: 192 },
        { id: 'peep_backporch_laundry', name: '洗衣房气窗', from: 'backporch', to: 'laundry', via: '气窗', level: 'partial', parts: ['气窗下的头顶'], visible: '后廊气窗透出洗衣房里的头顶和晃动的人影，看不清下半身', clarity: 0.42, sound: '水盆…喘息', x: 264, y: 225 },
        { id: 'peep_backporch_garage', name: '车库后门', from: 'backporch', to: 'garage', via: '虚掩后门', level: 'partial', parts: ['晾衣架后的人影'], visible: '后廊与车库之间的后门虚掩，只看到晾衣架后晃动的人影', clarity: 0.38, sound: '工具轻碰…闷响', x: 356, y: 225 },
    ],
    // 家具遮挡：真正挡视线的地方（可由窥视点的 visible 文本引用，也可在提示词里看到）
    occluders: [
        { id: 'occ_bed', room: 'parents', name: '毛毯与床沿', kind: 'blanket', effect: 'partial', level: 'partial', visClarity: 0.45, blocks: ['下半身', '床内侧'], partsVisible: ['头部', '肩膀'], partsHidden: ['胸部以下'], text: '床上的毛毯盖到胸口，只露出头和肩，身体以下被毛毯和床沿挡住', note: '床上的人被床沿和被子挡住下半身，只露上半身或小腿' },
        { id: 'occ_sofa', room: 'living', name: '沙发靠背', kind: 'sofa', effect: 'partial', level: 'partial', visClarity: 0.5, blocks: ['下半身'], partsVisible: ['头部', '肩膀'], partsHidden: ['腰部以下', '手部'], text: '沙发靠背挡住腰部以下，只露出头和肩膀', note: '沙发上的人被靠背挡住下半身，只露头肩' },
        { id: 'occ_bath_glass', room: 'bath', name: '磨砂玻璃', kind: 'glass', effect: 'blurred', level: 'blurred', visClarity: 0.25, blocks: ['五官', '表情', '细节'], partsVisible: ['轮廓', '姿态'], partsHidden: ['五官', '表情', '细节'], text: '隔着磨砂玻璃只能看到模糊的轮廓和移动的色块，看不清脸和具体动作', note: '磨砂玻璃后只有模糊轮廓' },
        { id: 'occ_desk', room: 'study', name: '书桌', kind: 'furniture', effect: 'partial', level: 'partial', visClarity: 0.55, blocks: ['桌下'], partsVisible: ['头部', '上半身'], partsHidden: ['桌下', '腿部'], text: '书桌挡住桌下的腿和身体，只露出上半身', note: '书桌挡住桌下的腿和身体' },
        { id: 'occ_counter', room: 'kitchen', name: '灶台台面', kind: 'furniture', effect: 'partial', level: 'partial', visClarity: 0.5, blocks: ['下半身'], partsVisible: ['头部', '肩膀'], partsHidden: ['腰部以下'], text: '灶台台面挡住腰部以下，只露出头和肩', note: '台面挡住灶台后的人下半身' },
        { id: 'occ_rack', room: 'laundry', name: '晾衣架', kind: 'furniture', effect: 'partial', level: 'partial', visClarity: 0.35, blocks: ['头部以下'], partsVisible: ['头部'], partsHidden: ['头部以下'], text: '晾衣架和衣物挡住头部以下，只露出头', note: '晾衣架和衣物挡住头部以下' },
        { id: 'occ_car', room: 'garage', name: '车体', kind: 'furniture', effect: 'partial', level: 'partial', visClarity: 0.5, blocks: ['下半身'], partsVisible: ['头部', '上半身'], partsHidden: ['腰部以下'], text: '车体挡住车门旁的人下半身', note: '车体挡住车门旁的人下半身' },
        { id: 'occ_wardrobe', room: 'cloak', name: '衣柜门', kind: 'furniture', effect: 'partial', level: 'partial', visClarity: 0.45, blocks: ['半个身子'], partsVisible: ['半身'], partsHidden: ['另一半身体'], text: '衣柜门只留出半个身位，只看到半个身子', note: '衣柜门只留出半个身位' },
    ],
    rooms: [
        { id: 'parents', name: '主卧', x: 10, y: 14, w: 88, h: 62, scene: 'parents', privacy: 'ajar', privacyLabel: '门缝', keywords: ['主卧', '父母卧室', '父母', '爸妈', '爸爸', '妈妈'], peek: '门虚掩着，只露出床尾和半张床；被子挡着床上的人，只露上半身', sound: '轻点…别出声' },
        { id: 'cloak', name: '衣帽间', x: 102, y: 14, w: 46, h: 62, scene: 'cloak', privacy: 'ajar', privacyLabel: '半掩', keywords: ['衣帽间', '衣柜', '更衣室', '换衣间'], peek: '门半掩着，里面是一排衣柜和换了半截的身影', sound: '窸窣…衣架轻响' },
        { id: 'bath', name: '主卫', x: 152, y: 14, w: 50, h: 62, scene: 'bath', privacy: 'frosted', privacyLabel: '磨砂', keywords: ['主卫', '浴室', '洗澡', '浴缸', '磨砂'], peek: '磨砂玻璃后透出半道模糊人影和水汽', sound: '哗啦…嗯…' },
        { id: 'study', name: '书房', x: 206, y: 14, w: 72, h: 62, scene: 'study', privacy: 'ajar', privacyLabel: '虚掩', keywords: ['书房', '书桌', '办公桌'], peek: '门虚掩着，书桌和书架只露出一角', sound: '翻书…压低嗓音' },
        { id: 'mine', name: '我的卧室', x: 282, y: 14, w: 74, h: 62, scene: 'mine', privacy: 'half', privacyLabel: '半开', keywords: ['我的卧室', '我的房间', '自己房间', '自己的房间', '次卧', '儿童房', '峰儿', '我的'], peek: '房门开着一条缝，能看到书桌和床尾', sound: '别…进来…' },
        { id: 'balcony', name: '阳台', x: 360, y: 14, w: 50, h: 62, scene: 'balcony', privacy: 'curtain', privacyLabel: '半帘', keywords: ['阳台', '露台'], peek: '窗帘只拉了一半，外面晾着衣服', sound: '风…滴水…' },
        { id: 'hall', name: '走廊', x: 10, y: 80, w: 400, h: 18, scene: 'hall', privacy: 'open', privacyLabel: '', keywords: ['走廊', '过道'], peek: '感应灯下的一条长过道，两侧都是门', sound: '' },
        { id: 'entry', name: '玄关', x: 10, y: 102, w: 48, h: 84, scene: 'entry', privacy: 'open', privacyLabel: '', keywords: ['玄关', '门口', '入户', '鞋柜'], peek: '鞋柜和换鞋凳堵在门口，能看到进出的人', sound: '' },
        { id: 'toilet', name: '客卫', x: 62, y: 102, w: 46, h: 84, scene: 'toilet', privacy: 'ajar', privacyLabel: '门缝', keywords: ['客卫', '厕所', '马桶', '卫生间'], peek: '门没关严，洗手台只露出一角', sound: '哗啦…水声' },
        { id: 'kitchen', name: '厨房', x: 112, y: 102, w: 64, h: 84, scene: 'kitchen', privacy: 'half', privacyLabel: '半开', keywords: ['厨房', '灶台', '冰箱', '做饭'], peek: '推拉门半开，灶台和冰箱只看得见一半', sound: '滋啦…炒菜' },
        { id: 'dining', name: '餐厅', x: 180, y: 102, w: 70, h: 84, scene: 'dining', privacy: 'open', privacyLabel: '餐桌', keywords: ['餐厅', '餐桌', '饭厅'], peek: '餐桌椅摆得整齐，桌下视野被桌布挡住', sound: '碗筷…低语' },
        { id: 'living', name: '客厅', x: 254, y: 102, w: 96, h: 84, scene: 'living', privacy: 'open', privacyLabel: '沙发·屏风', keywords: ['客厅', '沙发', '电视', '起居室'], peek: '沙发正对电视，沙发上的人被靠背挡住下半身', sound: '电视…低语' },
        { id: 'guest', name: '客房', x: 354, y: 102, w: 56, h: 84, scene: 'mine', privacy: 'ajar', privacyLabel: '门缝', keywords: ['客房', '客卧', '次卧'], peek: '门缝里能看到床角和书桌', sound: '床板…轻响' },
        { id: 'storage', name: '储物间', x: 10, y: 194, w: 64, h: 62, scene: 'storage', privacy: 'ajar', privacyLabel: '门缝', keywords: ['储物间', '储藏间', '杂物间'], peek: '门缝里堆着纸箱，只能看到脚边', sound: '纸箱摩擦…闷响' },
        { id: 'laundry', name: '洗衣房', x: 78, y: 194, w: 60, h: 62, scene: 'laundry', privacy: 'curtain', privacyLabel: '半帘', keywords: ['洗衣房', '洗衣', '洗衣机'], peek: '半截门帘后面是洗衣机和水盆', sound: '水盆…喘息' },
        { id: 'den', name: '影音室', x: 142, y: 194, w: 82, h: 62, scene: 'den', privacy: 'half', privacyLabel: '半开', keywords: ['影音室', '视听室', '放映室'], peek: '双门半开，里面只亮着投影的蓝光', sound: '音响…压抑的声音' },
        { id: 'maid', name: '佣人房', x: 228, y: 194, w: 64, h: 62, scene: 'mine', privacy: 'ajar', privacyLabel: '门缝', keywords: ['佣人房', '保姆房', '阿姨房'], peek: '门缝里只能看到床角和背影', sound: '布料…低喘' },
        { id: 'backporch', name: '后廊', x: 296, y: 194, w: 58, h: 62, scene: 'balcony', privacy: 'curtain', privacyLabel: '半帘', keywords: ['后廊', '后门', '后院'], peek: '后廊挂着晾衣架，半截帘子挡着', sound: '风…衣袖摩擦' },
        { id: 'garage', name: '车库', x: 358, y: 194, w: 52, h: 62, scene: 'garage', privacy: 'half', privacyLabel: '卷帘', keywords: ['车库', '工具间'], peek: '卷帘门半开，车体挡住了车旁的人下半身', sound: '工具轻碰…闷响' },
    ],
};

// ── 默认户型图放大 + 每个房间补齐 NTR 点 / 第三者站位点（都写进配置对象，可在控件 JSON 里改）──
const NTR_POINT_LABELS = {
    parents: ['床边暗角', '衣柜后', '床尾侧'], living: ['沙发后', '屏风边', '茶几侧'], kitchen: ['冰箱旁', '灶台后', '餐桌边'],
    dining: ['餐边柜后', '桌下侧', '酒柜旁'], bath: ['浴帘后', '洗手台侧', '门后'], toilet: ['门后', '洗手台侧', '角落'],
    study: ['书架后', '书桌侧', '门后'], mine: ['床后', '书桌下', '衣柜旁'], guest: ['床侧', '窗帘后', '门后'],
    cloak: ['衣柜深处', '试衣镜后', '衣架间'], balcony: ['晾衣架后', '窗帘边', '角落'], hall: ['转角', '门后', '灯影下'],
    outside: ['摊位后', '老槐树后', '暗巷口'], stairs: ['楼梯转角', '梯下储物角', '扶手边'],
    entry: ['鞋柜后', '门厅暗处', '楼梯口'], storage: ['纸箱堆后', '架子侧', '角落'], laundry: ['洗衣机后', '晾衣架下', '门帘后'],
    den: ['沙发后', '幕布旁', '设备柜侧'], maid: ['床侧', '衣柜旁', '门后'], backporch: ['晾衣架后', '后门边', '栏杆角'],
    garage: ['车后', '工具架旁', '卷帘门侧'],
};
const BYSTANDER_POINT_LABELS = {
    parents: ['卧室门口', '窗边', '床尾过道'], living: ['客厅入口', '电视旁', '沙发边'], kitchen: ['厨房门口', '冰箱边', '水槽旁'],
    dining: ['餐厅入口', '餐桌旁', '厨房口'], bath: ['主卫门口', '镜前', '浴缸边'], toilet: ['客卫门口', '洗手台旁', '门边'],
    study: ['书房门口', '书桌旁', '窗边'], mine: ['卧室门口', '书桌旁', '床边'], guest: ['客房门边', '床尾', '窗边'],
    cloak: ['衣帽间门口', '镜前', '衣柜边'], balcony: ['阳台门口', '栏杆边', '窗边'], hall: ['走廊中段', '拐角', '门边'],
    outside: ['夜市入口', '摊位旁', '树下'], stairs: ['楼梯口', '扶手旁', '转角平台'],
    entry: ['玄关门口', '鞋柜边', '换鞋凳旁'], storage: ['储物间门口', '纸箱边', '架子旁'], laundry: ['洗衣房门口', '水盆边', '洗衣机旁'],
    den: ['影音室门口', '地毯边', '音响旁'], maid: ['佣人房门口', '床尾', '窗边'], backporch: ['后廊入口', '栏杆边', '后门旁'],
    garage: ['车库门口', '车头旁', '工具架边'],
};
const NTR_POINT_SLOTS = [[0.2, 0.68], [0.82, 0.32], [0.5, 0.8]];
const BYSTANDER_POINT_SLOTS = [[0.14, 0.84], [0.86, 0.78], [0.5, 0.16]];

function makeRoomPointList(room, kind) {
    const scene = room.scene || room.id;
    const labels = (kind === 'ntr' ? NTR_POINT_LABELS : BYSTANDER_POINT_LABELS);
    const slots = scene === 'hall'
        ? (kind === 'ntr' ? NTR_POINT_SLOTS : BYSTANDER_POINT_SLOTS)
        : naturalPointSlots(scene, kind);
    const names = labels[scene] || labels[room.id] || (kind === 'ntr' ? ['暗角', '门后', '窗边'] : ['门口', '角落', '过道']);
    return slots.map(([rx, ry], i) => ({
        id: `${kind}_${room.id}_${i + 1}`,
        label: names[i] || `点${i + 1}`,
        rx, ry,
    }));
}

// ── 统一房型标准（C 方厅）：22×15 格 / 房间 198×135，走廊 2 格宽 18，标准门开在离墙 7 格处 ──
// 两排房间沿中央走廊上下对齐：主屋（客厅/厨房/卧室等 12 间）+ 后勤翼（储物/洗衣/影音/佣人/车库）。
// 坐标固定不随旧比例缩放；每个房间都补齐 3 个 NTR 点 / 3 个第三者站位点。
const STD_G = 9;
const STD_W = 22 * STD_G;          // 198
const STD_H = 15 * STD_G;          // 135
const STD_CORRIDOR = 2 * STD_G;    // 18
const STD_X = 12;
const STD_Y = 12;
const STD_BLOCK_GAP = 42;
const STD_SLOTS = {
    // 主屋 · 走廊上方 6 间
    parents: [0, 0, 0], cloak: [0, 0, 1], bath: [0, 0, 2],
    mine: [0, 0, 3], study: [0, 0, 4], guest: [0, 0, 5],
    // 主屋 · 走廊下方 6 间（客厅 C 方厅 L 型围合）
    entry: [0, 1, 0], living: [0, 1, 1], kitchen: [0, 1, 2],
    dining: [0, 1, 3], toilet: [0, 1, 4], balcony: [0, 1, 5],
    // 后勤翼 · 走廊上方 3 间
    storage: [1, 0, 0], laundry: [1, 0, 1], den: [1, 0, 2],
    // 后勤翼 · 走廊下方 2 间
    garage: [1, 1, 0], maid: [1, 1, 1],
};
const STD_DOORS = [
    // 主屋走廊 → 各房间（门位统一：离房间左墙 7 格，宽 2 格）
    { id: 'd_entry_hall', a: 'entry', b: 'hall', state: 'open', label: '玄关-走廊' },
    { id: 'd_hall_living', a: 'living', b: 'hall', state: 'open', label: '客厅门' },
    { id: 'd_hall_kitchen', a: 'kitchen', b: 'hall', state: 'half', label: '厨房推拉门' },
    { id: 'd_hall_dining', a: 'dining', b: 'hall', state: 'open', label: '餐厅门' },
    { id: 'd_hall_toilet', a: 'toilet', b: 'hall', state: 'ajar', label: '客卫门' },
    { id: 'd_hall_balcony', a: 'balcony', b: 'hall', state: 'closed', label: '阳台门' },
    { id: 'd_hall_parents', a: 'hall', b: 'parents', state: 'ajar', label: '主卧门' },
    { id: 'd_hall_cloak', a: 'hall', b: 'cloak', state: 'ajar', label: '衣帽间门' },
    { id: 'd_hall_bath', a: 'hall', b: 'bath', state: 'closed', label: '主卫磨砂门' },
    { id: 'd_hall_mine', a: 'hall', b: 'mine', state: 'half', label: '我的卧室门' },
    { id: 'd_hall_study', a: 'study', b: 'hall', state: 'ajar', label: '书房门' },
    { id: 'd_hall_guest', a: 'hall', b: 'guest', state: 'closed', label: '客房门' },
    // 主屋相邻房间内门
    { id: 'd_entry_living', a: 'entry', b: 'living', state: 'open', label: '玄关-客厅' },
    { id: 'd_kitchen_dining', a: 'kitchen', b: 'dining', state: 'half', label: '厨房-餐厅推拉门' },
    { id: 'd_dining_toilet', a: 'dining', b: 'toilet', state: 'closed', label: '餐厅-客卫' },
    { id: 'd_parents_cloak', a: 'parents', b: 'cloak', state: 'ajar', label: '主卧-衣帽间暗门' },
    { id: 'd_cloak_bath', a: 'cloak', b: 'bath', state: 'ajar', label: '衣帽间-主卫' },
    // 后勤翼走廊 → 各房间
    { id: 'd_backporch_storage', a: 'storage', b: 'backporch', state: 'ajar', label: '储物间门' },
    { id: 'd_backporch_laundry', a: 'laundry', b: 'backporch', state: 'closed', label: '洗衣房门' },
    { id: 'd_backporch_den', a: 'den', b: 'backporch', state: 'half', label: '影音室双门' },
    { id: 'd_backporch_garage', a: 'garage', b: 'backporch', state: 'ajar', label: '车库门' },
    { id: 'd_backporch_maid', a: 'maid', b: 'backporch', state: 'ajar', label: '佣人房门' },
    // 后勤翼内部 / 两翼连接
    { id: 'd_storage_laundry', a: 'storage', b: 'laundry', state: 'ajar', label: '储物间-洗衣房' },
    { id: 'd_garage_maid', a: 'garage', b: 'maid', state: 'closed', label: '车库-佣人房' },
    { id: 'd_hall_backporch', a: 'hall', b: 'backporch', state: 'open', label: '走廊-后廊' },
];

function applyStandardHouseLayout(map) {
    const byId = new Map((map.rooms || []).map(r => [r.id, r]));
    for (const r of map.rooms || []) {
        if (r.id === 'hall') {
            Object.assign(r, { x: STD_X, y: STD_Y + STD_H, w: 6 * STD_W, h: STD_CORRIDOR });
            continue;
        }
        if (r.id === 'backporch') {
            const topY = STD_Y + (STD_H + STD_CORRIDOR + STD_H) + STD_BLOCK_GAP;
            Object.assign(r, { x: STD_X, y: topY + STD_H, w: 3 * STD_W, h: STD_CORRIDOR, scene: 'hall', privacy: 'open', privacyLabel: '' });
            continue;
        }
        const slot = STD_SLOTS[r.id];
        if (!slot) continue;
        const [block, row, col] = slot;
        const x = STD_X + col * STD_W;
        let y;
        if (block === 0) y = row === 0 ? STD_Y : (STD_Y + STD_H + STD_CORRIDOR);
        else {
            const topY = STD_Y + (STD_H + STD_CORRIDOR + STD_H) + STD_BLOCK_GAP;
            y = row === 0 ? topY : (topY + STD_H + STD_CORRIDOR);
        }
        Object.assign(r, { x, y, w: STD_W, h: STD_H });
    }
    map.doors = STD_DOORS.map(d => Object.assign({}, d));
    // 窥视点坐标跟随新布局：走廊门缝点落在标准门中，其他取两房间中点
    const roomOf = id => byId.get(id);
    for (const p of map.peepPoints || []) {
        const a = roomOf(p.from), b = roomOf(p.to);
        if (!a || !b) continue;
        const stdDoor = (room, corridor) => {
            if (!room || !corridor) return null;
            if (Math.abs((room.y + room.h) - corridor.y) < 2 || Math.abs(room.y - (corridor.y + corridor.h)) < 2) {
                return { x: Math.round(room.x + room.w * (8 / 22)), y: Math.round((room.y + room.h === corridor.y) ? corridor.y : room.y + room.h) };
            }
            return null;
        };
        const door = stdDoor(a, b) || stdDoor(b, a);
        if (door) { p.x = door.x; p.y = door.y; }
        else { p.x = Math.round((a.x + a.w / 2 + b.x + b.w / 2) / 2); p.y = Math.round((a.y + a.h / 2 + b.y + b.h / 2) / 2); }
    }
    for (const r of map.rooms || []) {
        r.ntrPoints = makeRoomPointList(r, 'ntr');
        r.bystanderPoints = makeRoomPointList(r, 'bystander');
    }
}
applyStandardHouseLayout(DEFAULT_HUD_HOME_MAP);

export const DEFAULT_NODEMAP_PROMPT = '用 [map_update: new_location="地点名", connected_to="相邻地点", node_emoji="📍", description="一句话"] 更新/补全当前区域的节点地图（最多 6 个节点，名字尽量短）；玩家移动到新地点时在旁白里写清地点，并把新发现的地点连到已有节点上。';

// 找一个会话里正在使用的「节点地图」控件（type=nodemap）
export function nodemapWidget(state) {
    const list = (state && state.hud && state.hud.widgets) || [];
    return list.find(w => w && String(w.type || '').toLowerCase() === 'nodemap') || null;
}

export const DEFAULT_HUD_HOME_MAP_PROMPT = '用 [char: who="角色名", location="房间名"] 标出其他角色所在的房间；用 [time: location="房间名"] 切换玩家当前所在地点（房间名用户型图里的名字，如 客厅 / 父母卧室 / 我的卧室 / 浴室 / 厕所 / 厨房 / 阳台 / 走廊）。每回合人物进出、躲藏、换房间时都要如实更新位置；半景房间（门缝 / 磨砂 / 半开 / 半帘）只写在场角色能听到或看到的细节，听不清的声音用省略和模糊感表现。';

export function cloneDefault() {
    return JSON.parse(JSON.stringify(DEFAULT_HUD_HOME_MAP));
}

// 找一个会话里正在使用的「HUD 家庭户型图」控件（type=homemap）
export function homemapWidget(state) {
    const list = (state && state.hud && state.hud.widgets) || [];
    return list.find(w => w && String(w.type || '').toLowerCase() === 'homemap') || null;
}

// 户型图配置优先级：控件自己的 homeMapConfig > 设置页旧 hudHomeMapConfig > 内置默认
// opts.contextText 可显式传最近剧情文本；不传时自动读取最近聊天消息（按房子名字/别名匹配）
export function resolveHudHomeMapConfig(state, settings, widget, opts) {
    const w = widget || homemapWidget(state);
    const raw = w && (w.homeMapConfig || (w.config && w.config.homeMapConfig));
    const o = opts && typeof opts === 'object' ? opts : {};
    const contextText = o.contextText != null ? String(o.contextText) : collectHudHomeMapContextText(state);
    return parseHudHomeMapConfig(raw || (settings && settings.hudHomeMapConfig), {
        contextText,
        fallbackHouseId: o.fallbackHouseId,
    });
}

export function defaultHudHomeMapJson() {
    return JSON.stringify(cloneDefault(), null, 2);
}

export const clampNum = (v, d, min, max) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : d;
};

// 宽/高/坐标的兜底数字（parseHudHomeMapConfig 的 rooms 与 peepPoints 都要用，不能只定义在 rooms.map 里）
// 自定义 / 测试户型 JSON 里如果房间没写坐标，不能全部叠在 (12,14)：
// 全部没写时按「客厅居中、其他房间环绕」的网格自动排一张紧凑户型图；只少部分没写时把缺的放到不重叠的空位。
function layoutCustomRooms(rawRooms, _defRooms) {
    const out = new Map();
    const rooms = (rawRooms || []).filter(r => r && r.name);
    const hasBox = r => ['x', 'y', 'w', 'h'].every(k => r[k] != null && Number.isFinite(Number(r[k])));
    const missing = rooms.filter(r => !hasBox(r));
    if (!missing.length) return out;
    // 统一房型：自定义户型缺坐标时也按 22×15 格（198×135）标准房间排布，不再缩成小格子
    // 统一房型：自定义户型缺坐标时也按 22×15 格（198×135）标准房间排布，不再缩成小格子
    const boxFor = () => ({ w: STD_W, h: STD_H });
    if (missing.length >= rooms.length * 0.5) {
        const hub = rooms.find(r => /客厅|living/i.test(`${r.id || ''} ${r.name || ''}`)) || rooms[0];
        const ringSlots = [];
        for (let row = 0; row < Math.ceil(rooms.length / 3) + 1; row++) {
            if (row === 0) ringSlots.push([1, 0], [0, 0], [2, 0]);
            else ringSlots.push([1, row], [0, row], [2, row]);
        }
        const ordered = [hub, ...rooms.filter(r => r !== hub)];
        const sameRowTop = new Map();
        const colStep = STD_W;
        const rowStep = STD_H + STD_CORRIDOR + 6;
        ordered.forEach((r, i) => {
            const [col, row] = ringSlots[i] || [i % 3, Math.floor(i / 3)];
            const sz = boxFor(r);
            const x = 16 + col * colStep;
            const y = 16 + row * rowStep;
            // 同一行按最高房间对齐，保证墙与门能接上
            sameRowTop.set(row, Math.max(sameRowTop.get(row) || 0, y + sz.h));
            out.set(r, { x, y, w: sz.w, h: sz.h, row, bottom: y + sz.h });
        });
        for (const pos of out.values()) {
            if (pos && pos.row != null) { pos.y = (sameRowTop.get(pos.row) || pos.bottom) - pos.h; }
        }
        return out;
    }
    // 少部分房间缺坐标：放到现有户型下方不重叠的位置
    let maxBottom = 0;
    for (const r of rooms) if (hasBox(r)) maxBottom = Math.max(maxBottom, Number(r.y) + Number(r.h));
    let cursorX = 16;
    let rowY = maxBottom + 24;
    for (const r of missing) {
        const sz = boxFor(r);
        if (cursorX + sz.w > 16 + 3 * STD_W) { cursorX = 16; rowY += STD_H + STD_CORRIDOR + 6; }
        out.set(r, { x: cursorX, y: rowY, w: sz.w, h: sz.h });
        cursorX += STD_W;
    }
    return out;
}

export const mapCoord = (v, d) => (v != null && Number.isFinite(Number(v)) ? Number(v) : d);

function parseRoomPoints(raw, room, def, kind) {
    if (Array.isArray(raw) && raw.length) {
        return raw.filter(p => p && (p.label || p.name || p.rx != null || p.x != null)).map((p, i) => {
            const scene = room.scene || room.id;
            const slot = scene === 'hall'
                ? (kind === 'ntr' ? NTR_POINT_SLOTS : BYSTANDER_POINT_SLOTS)[i % 3]
                : naturalPointSlots(scene, kind)[i % 3];
            const rxRaw = p.rx != null ? p.rx : (p.x != null && room.w ? Number(p.x) / room.w : null);
            const ryRaw = p.ry != null ? p.ry : (p.y != null && room.h ? Number(p.y) / room.h : null);
            return {
                id: String(p.id || `${kind}_${room.id}_${i + 1}`).slice(0, 48),
                label: String(p.label || p.name || `点${i + 1}`).slice(0, 20),
                rx: rxRaw != null && Number.isFinite(Number(rxRaw)) ? clampNum(rxRaw, slot[0], 0.04, 0.96) : slot[0],
                ry: ryRaw != null && Number.isFinite(Number(ryRaw)) ? clampNum(ryRaw, slot[1], 0.06, 0.94) : slot[1],
            };
        }).slice(0, 12);
    }
    const defList = def && Array.isArray(def[kind === 'ntr' ? 'ntrPoints' : 'bystanderPoints'])
        ? def[kind === 'ntr' ? 'ntrPoints' : 'bystanderPoints']
        : null;
    if (defList && defList.length) return defList.map(p => Object.assign({}, p));
    return makeRoomPointList({ id: room.id, scene: room.scene }, kind);
}

// ── 模块化地图：房间配件池（roomParts） + 可拼装房子（houses） ──
// 一套地图 = 全局规则（map3d/effects/visibility/pairPoses/sceneStages/storyInject）
//            + 全局房间配件池（可被多套房子复用）
//            + 多套房子（每套 = 房间摆放 rooms + 门 doors + 窥视点 peepPoints + 遮挡 occluders + 声源 emitters）
// 运行时解析：上下文提到哪套房子的名字/别名，就拼装哪套；没提到时用默认房子（再退第一套）。
const MOD_HOUSE_ID_RE = /[^\w\u4e00-\u9fa5-]+/g;
function modSafeId(s, prefix, used) {
    let base = String(s == null ? '' : s).trim().replace(MOD_HOUSE_ID_RE, '_').replace(/^_+|_+$/g, '').slice(0, 40) || prefix;
    let id = base, n = 2;
    while (used && used.has(id)) id = `${base}_${n++}`;
    if (used) used.add(id);
    return id;
}
function modToTextList(v) {
    if (Array.isArray(v)) return v.map(x => String(x == null ? '' : x).trim()).filter(Boolean).slice(0, 24);
    return String(v == null ? '' : v).split(/[,，、;；\r\n]+/).map(x => x.trim()).filter(Boolean).slice(0, 24);
}
function modNum(v) {
    if (v === '' || v == null) return undefined;
    const n = Number(v);
    return Number.isFinite(n) ? n : undefined;
}
function modRoomPartFromRoom(r, id) {
    const o = r || {};
    return {
        id,
        name: String(o.name || id || '房间').slice(0, 16),
        scene: String(o.scene || o.id || 'living').slice(0, 20),
        privacy: String(o.privacy || 'open').slice(0, 16),
        privacyLabel: String(o.privacyLabel || '').slice(0, 12),
        keywords: modToTextList(o.keywords),
        peek: String(o.peek || '').slice(0, 120),
        sound: String(o.sound || '').slice(0, 30),
    };
}
export function normalizeRoomPart(p, i, used) {
    const o = p && typeof p === 'object' ? p : {};
    const id = modSafeId(o.id || `part_${i + 1}`, `part_${i + 1}`, used);
    return modRoomPartFromRoom(o, id);
}
function normalizePlacement(pl, i, partIds, usedRoomIds) {
    const o = pl && typeof pl === 'object' ? pl : {};
    const part = String(o.part || o.partId || '').trim();
    const id = modSafeId(o.id || part || `room_${i + 1}`, `room_${i + 1}`, usedRoomIds);
    const out = { part: part || id, id };
    if (o.name != null && String(o.name).trim()) out.name = String(o.name).trim().slice(0, 16);
    for (const k of ['x', 'y', 'w', 'h', 'x3d', 'y3d']) {
        const n = modNum(o[k]);
        if (n !== undefined) out[k] = n;
    }
    const fl = modNum(o.floor);
    if (fl !== undefined) out.floor = Math.min(3, Math.max(1, Math.round(fl)));
    if (o.light && ['on', 'dim', 'off'].includes(String(o.light))) out.light = String(o.light);
    // 兼容旧写法：直接写房间字段、没写 part 的摆放
    if (!part) {
        if (!out.name && o.name) out.name = String(o.name).slice(0, 16);
    }
    return out;
}
function normalizeHouse(h, i, partIds, usedHouseIds) {
    const o = h && typeof h === 'object' ? h : {};
    const id = modSafeId(o.id || `house_${i + 1}`, `house_${i + 1}`, usedHouseIds);
    const usedRoomIds = new Set();
    const rawRooms = Array.isArray(o.rooms) ? o.rooms : (Array.isArray(o.placements) ? o.placements : []);
    const rooms = rawRooms.filter(r => r && typeof r === 'object').map((r, j) => normalizePlacement(r, j, partIds, usedRoomIds));
    const out = {
        id,
        name: String(o.name || o.title || (i === 0 ? '默认房子' : `房子${i + 1}`)).trim().slice(0, 24) || `房子${i + 1}`,
        keywords: modToTextList(o.keywords),
        default: !!o.default,
        autoDoors: o.autoDoors !== false && (!Array.isArray(o.doors) || !o.doors.length),
        rooms,
        doors: Array.isArray(o.doors) ? o.doors.filter(d => d && d.a && d.b).map((d, j) => ({ ...d, id: String(d.id || `door_${j + 1}`).slice(0, 40) })).slice(0, 80) : [],
        peepPoints: Array.isArray(o.peepPoints) ? o.peepPoints.filter(p => p && (p.from || p.to)) : [],
        occluders: Array.isArray(o.occluders) ? o.occluders.filter(x => x && (x.room || x.id)) : [],
        emitters: Array.isArray(o.emitters) ? o.emitters.filter(x => x && (x.room || x.id)) : [],
    };
    if (o.subtitle != null) out.subtitle = String(o.subtitle).slice(0, 80);
    return out;
}
export function normalizeRoomParts(list) {
    const used = new Set();
    return (Array.isArray(list) ? list : []).filter(p => p && typeof p === 'object').slice(0, 96)
        .map((p, i) => normalizeRoomPart(p, i, used));
}
export function normalizeHouses(list, partIds) {
    const used = new Set();
    const houses = (Array.isArray(list) ? list : []).filter(h => h && typeof h === 'object').slice(0, 24)
        .map((h, i) => normalizeHouse(h, i, partIds, used));
    // 只允许一套默认房子
    let seenDefault = false;
    for (const h of houses) {
        if (h.default && !seenDefault) seenDefault = true;
        else if (h.default) h.default = false;
    }
    if (houses.length && !seenDefault) houses[0].default = true;
    return houses;
}
function deriveAutoDoors(rooms) {
    const valid = (rooms || []).filter(r => r && ['x', 'y', 'w', 'h'].every(k => Number.isFinite(Number(r[k]))));
    const pairs = [];
    const GAP = 10;
    for (let i = 0; i < valid.length; i++) {
        for (let j = i + 1; j < valid.length; j++) {
            const a = valid[i], b = valid[j];
            const ax1 = Number(a.x), ay1 = Number(a.y), ax2 = ax1 + Number(a.w), ay2 = ay1 + Number(a.h);
            const bx1 = Number(b.x), by1 = Number(b.y), bx2 = bx1 + Number(b.w), by2 = by1 + Number(b.h);
            const oy1 = Math.max(ay1, by1), oy2 = Math.min(ay2, by2);
            const ox1 = Math.max(ax1, bx1), ox2 = Math.min(ax2, bx2);
            // 左右相邻：竖墙重叠
            const gapV = Math.max(bx1 - ax2, ax1 - bx2);
            if (gapV >= -GAP && gapV <= GAP && oy2 - oy1 >= 20) {
                pairs.push({ i, j, d: Math.max(0, gapV), ax: Math.round((ax2 + bx1) / 2), y: Math.round((oy1 + oy2) / 2) });
                continue;
            }
            // 上下相邻：横墙重叠
            const gapH = Math.max(by1 - ay2, ay1 - by2);
            if (gapH >= -GAP && gapH <= GAP && ox2 - ox1 >= 20) {
                pairs.push({ i, j, d: Math.max(0, gapH), x: Math.round((ox1 + ox2) / 2), ay: Math.round((ay2 + by1) / 2) });
            }
        }
    }
    pairs.sort((p, q) => p.d - q.d);
    return pairs.slice(0, 60).map((p, k) => ({
        id: `auto_door_${k + 1}`,
        a: String(valid[p.i].id), b: String(valid[p.j].id),
        state: 'closed', label: '',
        ...(p.x != null ? { x: p.x, y: p.ay } : { x: p.ax, y: p.y }),
    }));
}
export function pickHouseByText(houses, contextText) {
    const text = String(contextText || '');
    if (!text.trim()) return '';
    const lower = text.toLowerCase();
    let bestId = '', bestPos = -1, bestLen = 0;
    for (const h of (Array.isArray(houses) ? houses : [])) {
        if (!h || !h.id) continue;
        const terms = new Set([h.name, ...(Array.isArray(h.keywords) ? h.keywords : []), h.id]
            .map(x => String(x == null ? '' : x).trim()).filter(Boolean));
        for (const term of terms) {
            const t = term.toLowerCase();
            if (!t) continue;
            // 太短的通用词（如「家」「房」）避免误判：至少 2 个字或带区分度的 ASCII/数字
            if (t.length < 2 && !h.keywords.includes(term)) continue;
            const idx = lower.lastIndexOf(t);
            if (idx > bestPos || (idx === bestPos && idx >= 0 && term.length > bestLen)) {
                bestId = h.id; bestPos = idx; bestLen = term.length;
            }
        }
    }
    return bestPos >= 0 ? bestId : '';
}
export function collectHudHomeMapContextText(state) {
    const parts = [];
    try {
        const st = typeof window !== 'undefined' && window.SillyTavern && typeof window.SillyTavern.getContext === 'function'
            ? window.SillyTavern.getContext() : null;
        const chat = st && Array.isArray(st.chat) ? st.chat : null;
        if (chat && chat.length) {
            const recent = chat.slice(-14);
            let text = recent.map(m => {
                const who = m && m.name ? `${m.name}：` : '';
                const body = m && (m.mes != null ? m.mes : (m.message != null ? m.message : m.content));
                return who + String(body == null ? '' : body).slice(0, 1200);
            }).join('\n');
            if (text.length > 10000) text = text.slice(-10000);
            parts.push(text);
        }
    } catch (_) { /* ignore */ }
    const s = state || {};
    const act = s.active || {};
    if (act.location || act.whereYouAre) parts.push(String(act.location || '') + ' ' + String(act.whereYouAre || ''));
    if (Array.isArray(s.recentEvents)) {
        parts.push(s.recentEvents.slice(-20).map(e => (e && typeof e === 'object') ? String(e.text || e.summary || e.content || '') : String(e || '')).join('\n'));
    }
    return parts.join('\n');
}
/**
 * 把模块化配置解析成一套当前生效的扁平配置对象 + 模块原始数据。
 * contextText：最近剧情文本（用于匹配房子名字/别名）；没给就按默认房子。
 */
export function resolveModularConfigObject(rawObj, opts) {
    const o = rawObj && typeof rawObj === 'object' ? rawObj : {};
    const roomParts = normalizeRoomParts(o.roomParts);
    const houses = normalizeHouses(o.houses, new Set(roomParts.map(p => p.id)));
    if (!houses.length) return null;
    const contextText = opts && opts.contextText != null ? String(opts.contextText) : '';
    const fallbackId = opts && opts.fallbackHouseId && houses.some(h => h.id === String(opts.fallbackHouseId)) ? String(opts.fallbackHouseId) : '';
    const pickedByText = pickHouseByText(houses, contextText);
    const defaultHouse = houses.find(h => h.default) || houses[0];
    const house = houses.find(h => h.id === pickedByText)
        || (fallbackId ? houses.find(h => h.id === fallbackId) : null)
        || defaultHouse;
    const partMap = new Map(roomParts.map(p => [p.id, p]));
    const usedIds = new Set();
    const rooms = house.rooms.map((pl, idx) => {
        const part = partMap.get(pl.part) || {};
        let id = modSafeId(pl.id || pl.part || part.id || `room_${idx + 1}`, `room_${idx + 1}`, usedIds);
        const r = {
            id,
            name: String(pl.name || part.name || id).slice(0, 16),
            scene: String(part.scene || pl.scene || '').slice(0, 20),
            privacy: String(part.privacy || pl.privacy || 'open').slice(0, 16),
            privacyLabel: String(part.privacyLabel != null ? part.privacyLabel : (pl.privacyLabel || '')).slice(0, 12),
            keywords: Array.isArray(part.keywords) && part.keywords.length ? part.keywords.slice() : (Array.isArray(pl.keywords) ? pl.keywords.slice() : []),
            peek: String(part.peek != null && part.peek !== '' ? part.peek : (pl.peek || '')).slice(0, 120),
            sound: String(part.sound != null && part.sound !== '' ? part.sound : (pl.sound || '')).slice(0, 30),
            light: ['on', 'dim', 'off'].includes(String(pl.light || '')) ? String(pl.light) : 'on',
        };
        for (const k of ['x', 'y', 'w', 'h', 'floor', 'x3d', 'y3d']) {
            if (pl[k] != null && Number.isFinite(Number(pl[k]))) r[k] = Number(pl[k]);
        }
        return r;
    });
    // 房间缺坐标的自动排版，保证自动门也能按相邻关系生成
    if (rooms.length) {
        const missing = rooms.some(r => !['x', 'y', 'w', 'h'].every(k => Number.isFinite(Number(r[k]))));
        if (missing) {
            const autoLayout = layoutCustomRooms(rooms, []);
            for (const r of rooms) {
                const pos = autoLayout.get(r);
                if (pos) { r.x = pos.x; r.y = pos.y; r.w = pos.w; r.h = pos.h; }
            }
        }
    }
    let doors = Array.isArray(house.doors) ? house.doors.slice() : [];
    if (!doors.length && house.autoDoors) doors = deriveAutoDoors(rooms);
    const roomIdSet = new Set(rooms.map(r => r.id));
    const emitters = (Array.isArray(house.emitters) && house.emitters.length
        ? house.emitters
        : (Array.isArray(o.emitters) ? o.emitters : [])).filter(e => e && e.room && roomIdSet.has(String(e.room)));
    const flat = {
        ...o,
        title: String(house.name || o.title || '').slice(0, 80) || o.title,
        subtitle: String(house.subtitle != null ? house.subtitle : (o.subtitle || '')).slice(0, 120),
        rooms,
        doors,
        peepPoints: Array.isArray(house.peepPoints) ? house.peepPoints.slice() : [],
        occluders: Array.isArray(house.occluders) ? house.occluders.slice() : [],
        emitters,
    };
    return { flat, roomParts, houses, activeHouseId: house.id, activeHouseName: house.name, pickedByText };
}
/** 给编辑器和保存用：把任意（旧扁平 / 新模块化）配置整理成一份模块化配置对象 */
export function modularizeHudHomeMap(cfg) {
    const c = cfg && typeof cfg === 'object' ? cfg : parseHudHomeMapConfig(cfg);
    // 已有模块化数据：保留，但把当前生效房子的摆放坐标回填（缺坐标的自动排版结果给 UI 显示）
    if (Array.isArray(c.roomParts) && Array.isArray(c.houses) && c.houses.length) {
        const roomParts = normalizeRoomParts(c.roomParts);
        const houses = normalizeHouses(c.houses, new Set(roomParts.map(p => p.id)));
        const editorId = String(c.editorHouseId || c.activeHouseId || '').trim();
        const active = houses.find(h => h.id === editorId) || houses.find(h => h.default) || houses[0];
        if (active && active.id === c.activeHouseId && Array.isArray(c.rooms) && c.rooms.length) {
            const byId = new Map(c.rooms.map(r => [String(r.id), r]));
            active.rooms = active.rooms.map(pl => {
                const r = byId.get(String(pl.id));
                if (!r) return pl;
                const next = { ...pl };
                for (const k of ['x', 'y', 'w', 'h', 'floor', 'x3d', 'y3d']) {
                    if (next[k] == null && r[k] != null && Number.isFinite(Number(r[k]))) next[k] = Number(r[k]);
                }
                return next;
            });
        }
        return buildModularOutput(c, roomParts, houses, active ? active.id : (houses[0] && houses[0].id));
    }
    // 旧扁平配置 → 自动迁移成「一套默认房子 + 对应房间配件」
    const parts = [];
    const usedPartIds = new Set();
    for (const r of (Array.isArray(c.rooms) ? c.rooms : [])) {
        if (!r || !r.name) continue;
        const id = modSafeId(r.id || r.name, `part_${parts.length + 1}`, usedPartIds);
        parts.push(modRoomPartFromRoom(r, id));
    }
    const roomParts = normalizeRoomParts(parts);
    const usedRoomIds = new Set();
    const rooms = (Array.isArray(c.rooms) ? c.rooms : []).filter(r => r && r.name).map((r, i) => {
        const part = roomParts[i] || roomParts[0];
        const pl = normalizePlacement({
            id: r.id, part: part ? part.id : '', name: r.name,
            x: r.x, y: r.y, w: r.w, h: r.h, floor: r.floor, x3d: r.x3d, y3d: r.y3d, light: r.light,
        }, i, new Set(roomParts.map(p => p.id)), usedRoomIds);
        return pl;
    });
    const house = normalizeHouse({
        id: 'house_main',
        name: String(c.title || '默认房子').slice(0, 24) || '默认房子',
        subtitle: c.subtitle || '',
        keywords: [],
        default: true,
        autoDoors: !(Array.isArray(c.doors) && c.doors.length),
        rooms,
        doors: c.doors, peepPoints: c.peepPoints, occluders: c.occluders, emitters: c.emitters,
    }, 0, new Set(roomParts.map(p => p.id)), new Set());
    return buildModularOutput(c, roomParts, [house], house.id);
}
function buildModularOutput(c, roomParts, houses, editorHouseId) {
    const active = houses.find(h => h.id === editorHouseId) || houses.find(h => h.default) || houses[0];
    const activeRooms = new Set((active && Array.isArray(active.rooms) ? active.rooms : []).map(p => String(p.id || p.part)));
    return {
        version: 2,
        title: active ? active.name : (c.title || ''),
        subtitle: active && active.subtitle != null ? active.subtitle : (c.subtitle || ''),
        editorHouseId: active ? active.id : '',
        roomParts,
        houses,
        visibility: c.visibility,
        map3d: c.map3d,
        effects: c.effects,
        storyInject: c.storyInject,
        pairPoses: c.pairPoses,
        sceneStages: c.sceneStages,
        // 兼容旧读取点（比如还没升级的代码只读顶层 rooms）：顶层放当前生效房子的平铺信息
        rooms: active && active.id === c.activeHouseId && Array.isArray(c.rooms) ? c.rooms.filter(r => r && activeRooms.has(String(r.id))) : [],
        peepPoints: active ? active.peepPoints : (c.peepPoints || []),
        occluders: active ? active.occluders : (c.occluders || []),
        emitters: active ? active.emitters : (c.emitters || []),
    };
}

export function parseHudHomeMapConfig(raw, opts) {
    if (!raw) return cloneDefault();
    try {
        let obj = typeof raw === 'string' ? JSON.parse(raw) : raw;
        let modularMeta = null;
        if (obj && typeof obj === 'object' && Array.isArray(obj.houses) && obj.houses.length) {
            const alreadyResolved = Array.isArray(obj.rooms) && obj.rooms.length && obj.activeHouseId
                && obj.houses.some(h => h && String(h.id) === String(obj.activeHouseId));
            const resolved = alreadyResolved ? {
                flat: obj,
                roomParts: normalizeRoomParts(obj.roomParts),
                houses: normalizeHouses(obj.houses, new Set(normalizeRoomParts(obj.roomParts).map(p => p.id))),
                activeHouseId: String(obj.activeHouseId),
                activeHouseName: String(obj.activeHouseName || ''),
            } : resolveModularConfigObject(obj, opts);
            if (resolved) {
                obj = resolved.flat;
                modularMeta = {
                    roomParts: resolved.roomParts,
                    houses: resolved.houses,
                    activeHouseId: resolved.activeHouseId,
                    activeHouseName: resolved.activeHouseName,
                };
            }
        }
        if (!obj || !Array.isArray(obj.rooms) || !obj.rooms.length) return cloneDefault();
        const base = cloneDefault();
        base.title = String(obj.title || base.title);
        base.subtitle = String(obj.subtitle || base.subtitle);
        const defEff = base.effects;
        const defPairPoses = base.pairPoses;
        const inEff = obj.effects && typeof obj.effects === 'object' ? obj.effects : {};
        const inClarity = inEff.hearClarity && typeof inEff.hearClarity === 'object' ? inEff.hearClarity : {};
        const clarity = {};
        for (const k of ['open', 'ajar', 'frosted', 'half', 'curtain', 'dark']) {
            clarity[k] = clampNum(inClarity[k], defEff.hearClarity[k], 0, 1);
        }
        const defVis = base.visibility;
        const inVis = obj.visibility && typeof obj.visibility === 'object' ? obj.visibility : {};
        base.visibility = {
            mode: String(inVis.mode || defVis.mode) === 'all' ? 'all' : 'context',
            maxRooms: Math.round(clampNum(inVis.maxRooms, defVis.maxRooms, 1, 6)),
            compact: inVis.compact !== false,
            includeMentions: inVis.includeMentions === true,
            recentMessages: Math.round(clampNum(inVis.recentMessages, defVis.recentMessages, 1, 40)),
            includeCurrent: inVis.includeCurrent !== false,
            includeOccupants: inVis.includeOccupants !== false,
            includeMoves: inVis.includeMoves !== false,
            includePeeps: inVis.includePeeps !== false,
        };
        const def3d = base.map3d;
        const in3d = obj.map3d && typeof obj.map3d === 'object' && !Array.isArray(obj.map3d) ? obj.map3d : {};
        const models = {};
        if (in3d.models && typeof in3d.models === 'object' && !Array.isArray(in3d.models)) {
            for (const [k, v] of Object.entries(in3d.models).slice(0, 80)) {
                const name = String(k || '').trim().slice(0, 40);
                const file = String(v || '').trim().slice(0, 120);
                if (name && file) models[name] = file;
            }
        }
        base.map3d = {
            enabled: in3d.enabled !== false,
            avatarMode: String(in3d.avatarMode || def3d.avatarMode) === 'simple' ? 'simple' : 'vrm',
            resourceBase: String(in3d.resourceBase != null ? in3d.resourceBase : def3d.resourceBase).trim().replace(/\/+$/, '').slice(0, 300) || def3d.resourceBase,
            autoResource: in3d.autoResource !== false,
            models,
            defaultModel: String(in3d.defaultModel || '').trim().slice(0, 120),
            idleAction: String(in3d.idleAction || def3d.idleAction).trim().slice(0, 200) || def3d.idleAction,
            mainAvatars: in3d.mainAvatars !== false,
            // 兼容旧配置：mainHostOnly:false 等价于副主持人也配小人；新配置用 supportAvatars 显式控制
            supportAvatars: in3d.supportAvatars === true || (in3d.supportAvatars === undefined && in3d.mainHostOnly === false),
            wallHeight: clampNum(in3d.wallHeight, def3d.wallHeight, 0.8, 2.6),
            pairAuto: (() => {
                const defP = def3d.pairAuto || {};
                const inP = in3d.pairAuto && typeof in3d.pairAuto === 'object' && !Array.isArray(in3d.pairAuto) ? in3d.pairAuto : {};
                const poseActions = { ...(defP.poseActions || {}) };
                if (inP.poseActions && typeof inP.poseActions === 'object' && !Array.isArray(inP.poseActions)) {
                    for (const [pose, act] of Object.entries(inP.poseActions).slice(0, 40)) {
                        const k = String(pose || '').trim().slice(0, 40);
                        if (k) poseActions[k] = String(act || '').trim().slice(0, 80);
                    }
                }
                const rules = [];
                const rawRules = Array.isArray(inP.rules) ? inP.rules : [];
                for (const r of rawRules.slice(0, 40)) {
                    if (!r || typeof r !== 'object') continue;
                    const action = String(r.action || '').trim().slice(0, 80);
                    const keywords = (Array.isArray(r.keywords) ? r.keywords : (r.keywords ? [r.keywords] : []))
                        .map(x => String(x || '').trim().slice(0, 40)).filter(Boolean).slice(0, 24);
                    const pattern = String(r.pattern || '').trim().slice(0, 200);
                    if (!action || (!keywords.length && !pattern)) continue;
                    rules.push({
                        action,
                        keywords,
                        pattern,
                        room: String(r.room || '').trim().slice(0, 40),
                        pose: String(r.pose || '').trim().slice(0, 40),
                    });
                }
                const roles = {};
                if (inP.roles && typeof inP.roles === 'object' && !Array.isArray(inP.roles)) {
                    for (const [n, v] of Object.entries(inP.roles).slice(0, 40)) {
                        const name = String(n || '').trim().slice(0, 40);
                        const role = String(v || '').trim().toLowerCase();
                        if (name && (role === 'f' || role === 'm')) roles[name] = role;
                    }
                }
                const maleModels = (Array.isArray(inP.maleModels) ? inP.maleModels : (defP.maleModels || []))
                    .map(x => String(x || '').trim().slice(0, 120)).filter(Boolean).slice(0, 40);
                const defSP = defP.scenePick || {};
                const inSP = inP.scenePick && typeof inP.scenePick === 'object' && !Array.isArray(inP.scenePick) ? inP.scenePick : {};
                const spList = (v, fb, max) => {
                    const arr = v === undefined ? (Array.isArray(fb) ? fb : []) : (Array.isArray(v) ? v : (v ? [v] : []));
                    return arr.map(x => String(x || '').trim().slice(0, 40)).filter(Boolean).slice(0, max);
                };
                const spKeyMap = (v, fb, maxKeys, maxWords) => {
                    const out = {};
                    const base = fb && typeof fb === 'object' ? fb : {};
                    for (const [k, list] of Object.entries(base).slice(0, maxKeys)) out[String(k).slice(0, 40)] = spList(list, [], maxWords);
                    if (v && typeof v === 'object' && !Array.isArray(v)) {
                        for (const [k, list] of Object.entries(v).slice(0, maxKeys)) out[String(k || '').trim().slice(0, 40)] = spList(list, [], maxWords);
                    }
                    return out;
                };
                const scenePick = {
                    enabled: inSP.enabled !== false,
                    applyToExplicitPose: inSP.applyToExplicitPose === true,
                    applyToStageCue: inSP.applyToStageCue !== false,
                    poses: spList(inSP.poses, defSP.poses, 24),
                    rooms: spList(inSP.rooms, defSP.rooms, 40),
                    anchorTypes: spList(inSP.anchorTypes, defSP.anchorTypes, 24),
                    excludeKeywords: spList(inSP.excludeKeywords, defSP.excludeKeywords, 80),
                    poseFilters: spKeyMap(inSP.poseFilters, defSP.poseFilters, 24, 60),
                    poseExcludes: spKeyMap(inSP.poseExcludes, defSP.poseExcludes, 24, 60),
                    avoidRecent: Math.round(clampNum(inSP.avoidRecent, defSP.avoidRecent != null ? defSP.avoidRecent : 2, 0, 10)),
                    chatKeywords: spList(inSP.chatKeywords, defSP.chatKeywords, 40),
                };
                return {
                    enabled: inP.enabled !== false,
                    poseActions,
                    rules,
                    roles,
                    maleModels,
                    allowExplicitKey: inP.allowExplicitKey !== false,
                    allowCatalogMatch: inP.allowCatalogMatch !== false,
                    scenePick,
                };
            })(),
            stage: (() => {
                const defS = def3d.stage || {};
                const inS = in3d.stage && typeof in3d.stage === 'object' && !Array.isArray(in3d.stage) ? in3d.stage : {};
                const anchorsOut = {};
                const srcAnchors = inS.anchors && typeof inS.anchors === 'object' && !Array.isArray(inS.anchors) ? inS.anchors : (defS.anchors || {});
                for (const [roomKey, list] of Object.entries(srcAnchors).slice(0, 40)) {
                    const key = String(roomKey || '').trim().slice(0, 40);
                    if (!key || !Array.isArray(list)) continue;
                    const arr = [];
                    for (const a of list.slice(0, 24)) {
                        if (!a || typeof a !== 'object') continue;
                        const id = String(a.id || a.type || `anchor_${arr.length + 1}`).trim().slice(0, 32);
                        if (!id) continue;
                        arr.push({
                            id,
                            label: String(a.label || id).trim().slice(0, 24),
                            type: String(a.type || 'floor').trim().slice(0, 24),
                            rx: clampNum(a.rx, 0.5, 0.06, 0.94),
                            ry: clampNum(a.ry, 0.6, 0.1, 0.96),
                            face: a.face === 'down' ? 'down' : 'up',
                            capacity: Math.round(clampNum(a.capacity, 1, 1, 8)),
                            cover: String(a.cover || '').trim().slice(0, 40),
                            poses: (Array.isArray(a.poses) ? a.poses : []).map(x => String(x || '').trim().slice(0, 32)).filter(Boolean).slice(0, 16),
                            keywords: (Array.isArray(a.keywords) ? a.keywords : (a.keywords ? [a.keywords] : [])).map(x => String(x || '').trim().slice(0, 24)).filter(Boolean).slice(0, 16),
                        });
                    }
                    if (arr.length) anchorsOut[key] = arr;
                }
                if (!Object.keys(anchorsOut).length) {
                    for (const [k, list] of Object.entries(defS.anchors || {})) anchorsOut[k] = JSON.parse(JSON.stringify(list));
                }
                return {
                    enabled: inS.enabled !== false,
                    autoInfer: inS.autoInfer !== false,
                    prompt: String(inS.prompt != null ? inS.prompt : (defS.prompt || '')).trim().slice(0, 2000),
                    anchors: anchorsOut,
                };
            })(),
            playback: (() => {
                const defP = def3d.playback || {};
                const inP = in3d.playback && typeof in3d.playback === 'object' && !Array.isArray(in3d.playback) ? in3d.playback : {};
                const kwList = (v, max = 24) => (Array.isArray(v) ? v : (v ? [v] : []))
                    .map(x => String(x == null ? '' : x).trim().slice(0, 40)).filter(Boolean).slice(0, max);
                const normRules = (raw, defList, kind) => {
                    const src = Array.isArray(raw) ? raw : (Array.isArray(defList) ? defList : []);
                    const out = [];
                    for (const r of src.slice(0, 80)) {
                        if (!r || typeof r !== 'object') continue;
                        const keywords = kwList(r.keywords);
                        const id = String(r[kind] || '').trim().slice(0, 40);
                        if (!id || !keywords.length) continue;
                        out.push({ [kind]: id, keywords });
                    }
                    return out;
                };
                const actionRules = normRules(inP.actionRules, defP.actionRules, 'action');
                const stateRules = normRules(inP.stateRules, defP.stateRules, 'state');
                const srcVerbs = Array.isArray(inP.moveVerbs) ? inP.moveVerbs : (defP.moveVerbs || []);
                const moveVerbs = srcVerbs.map(x => String(x || '').trim().slice(0, 20)).filter(Boolean).slice(0, 80);
                const moveRules = [];
                for (const r of (Array.isArray(inP.moveRules) ? inP.moveRules : (defP.moveRules || [])).slice(0, 60)) {
                    if (!r || typeof r !== 'object') continue;
                    const who = String(r.who || '').trim().slice(0, 24);
                    const keywords = kwList(r.keywords, 16);
                    const room = String(r.room || '').trim().slice(0, 40);
                    if (!who || !keywords.length || !room) continue;
                    moveRules.push({ who, keywords, room });
                }
                const placeRules = [];
                for (const r of (Array.isArray(inP.placeRules) ? inP.placeRules : (defP.placeRules || [])).slice(0, 60)) {
                    if (!r || typeof r !== 'object') continue;
                    const keywords = kwList(r.keywords, 16);
                    const room = String(r.room || '').trim().slice(0, 40);
                    if (!keywords.length || !room) continue;
                    placeRules.push({ keywords, room });
                }
                const pronouns = {};
                const srcPr = inP.pronouns && typeof inP.pronouns === 'object' && !Array.isArray(inP.pronouns) ? inP.pronouns : (defP.pronouns || {});
                for (const [k, v] of Object.entries(srcPr).slice(0, 40)) {
                    const kk = String(k || '').trim().slice(0, 12);
                    const vv = String(v || '').trim().slice(0, 24);
                    if (kk && vv) pronouns[kk] = vv;
                }
                const expressionActions = {};
                const defE = defP.expressionActions || {};
                const inE = inP.expressionActions && typeof inP.expressionActions === 'object' && !Array.isArray(inP.expressionActions) ? inP.expressionActions : {};
                for (const [k, v] of Object.entries({ ...defE, ...inE }).slice(0, 60)) {
                    const kk = String(k || '').trim().toLowerCase().slice(0, 24);
                    if (kk) expressionActions[kk] = String(v || '').trim().slice(0, 40);
                }
                const defT = defP.timing || {};
                const inT = inP.timing && typeof inP.timing === 'object' && !Array.isArray(inP.timing) ? inP.timing : {};
                const timing = {
                    moveMs: Math.round(clampNum(inT.moveMs, defT.moveMs ?? 1800, 600, 6000)),
                    actionMs: Math.round(clampNum(inT.actionMs, defT.actionMs ?? 1150, 400, 4000)),
                    narrationBaseMs: Math.round(clampNum(inT.narrationBaseMs, defT.narrationBaseMs ?? 650, 200, 4000)),
                    narrationCharMs: clampNum(inT.narrationCharMs, defT.narrationCharMs ?? 65, 10, 200),
                    dialogueBaseMs: Math.round(clampNum(inT.dialogueBaseMs, defT.dialogueBaseMs ?? 900, 200, 4000)),
                    dialogueCharMs: clampNum(inT.dialogueCharMs, defT.dialogueCharMs ?? 85, 10, 200),
                    maxStepMs: Math.round(clampNum(inT.maxStepMs, defT.maxStepMs ?? 4200, 800, 12000)),
                };
                const ambientActions = (Array.isArray(inP.ambientActions) ? inP.ambientActions : (defP.ambientActions || []))
                    .map(x => String(x || '').trim().slice(0, 40)).filter(Boolean).slice(0, 12);
                const loopSoloActions = (Array.isArray(inP.loopSoloActions) ? inP.loopSoloActions : (defP.loopSoloActions || []))
                    .map(x => String(x || '').trim().slice(0, 40)).filter(Boolean).slice(0, 40);
                const defC = defP.stageCamera || {};
                const inC = inP.stageCamera && typeof inP.stageCamera === 'object' && !Array.isArray(inP.stageCamera) ? inP.stageCamera : {};
                const subCam = (key, defs, mins, maxs) => {
                    const d = defC[key] || {};
                    const v = inC[key] && typeof inC[key] === 'object' && !Array.isArray(inC[key]) ? inC[key] : {};
                    const out = {};
                    for (const k of Object.keys(defs)) out[k] = clampNum(v[k], d[k] ?? defs[k], mins[k], maxs[k]);
                    return out;
                };
                const stageCamera = {
                    enabled: inC.enabled != null ? inC.enabled !== false : defC.enabled !== false,
                    defaultMode: ['auto', 'closeup', 'pair', 'room', 'fp'].includes(String(inC.defaultMode || defC.defaultMode)) ? String(inC.defaultMode || defC.defaultMode) : 'auto',
                    smooth: clampNum(inC.smooth, defC.smooth ?? 5, 0.5, 30),
                    hideOtherRoomTags: inC.hideOtherRoomTags != null ? inC.hideOtherRoomTags !== false : defC.hideOtherRoomTags !== false,
                    boundsPad: clampNum(inC.boundsPad, defC.boundsPad ?? 0.3, 0.05, 1.2),
                    minCamAboveFloor: clampNum(inC.minCamAboveFloor, defC.minCamAboveFloor ?? 0.55, 0.2, 2.5),
                    wallClearance: clampNum(inC.wallClearance, defC.wallClearance ?? 0.25, 0.05, 1),
                    avoidWalls: inC.avoidWalls != null ? inC.avoidWalls !== false : defC.avoidWalls !== false,
                    closeup: subCam('closeup',
                        { dist: 2.15, height: 1.62, lookHeight: 1.22, yawDeg: 28, faceToFaceYawDeg: 62, fov: 38, sitHeight: 1.42, sitLookHeight: 0.86 },
                        { dist: 0.8, height: 0.3, lookHeight: 0.1, yawDeg: -180, faceToFaceYawDeg: 0, fov: 20, sitHeight: 0.3, sitLookHeight: 0.1 },
                        { dist: 8, height: 4, lookHeight: 3, yawDeg: 180, faceToFaceYawDeg: 180, fov: 85, sitHeight: 3, sitLookHeight: 2.5 }),
                    pair: subCam('pair',
                        { dist: 2.75, height: 1.6, lookHeight: 1.02, yawDeg: 55, fov: 40 },
                        { dist: 1, height: 0.4, lookHeight: 0.1, yawDeg: -180, fov: 20 },
                        { dist: 10, height: 5, lookHeight: 3, yawDeg: 180, fov: 85 }),
                    room: subCam('room',
                        { distScale: 1.15, elevDeg: 38, thetaDeg: 10, fov: 36 },
                        { distScale: 0.5, elevDeg: 10, thetaDeg: -180, fov: 20 },
                        { distScale: 3, elevDeg: 80, thetaDeg: 180, fov: 80 }),
                };
                return {
                    enabled: inP.enabled !== false,
                    sentenceSplit: inP.sentenceSplit !== false,
                    inferMoves: inP.inferMoves !== false,
                    keepAutoPairInScript: inP.keepAutoPairInScript === true,
                    autoPlayOnReply: inP.autoPlayOnReply !== false,
                    maxSteps: Math.round(clampNum(inP.maxSteps, defP.maxSteps ?? 64, 8, 120)),
                    ambientActions,
                    loopSoloActions,
                    stageCamera,
                    pronouns,
                    expressionActions,
                    actionRules,
                    stateRules,
                    moveVerbs,
                    moveRules,
                    placeRules,
                    timing,
                };
            })(),
        };
        base.pairPoses = normalizePairPoses(obj.pairPoses && Array.isArray(obj.pairPoses) ? obj.pairPoses : defPairPoses);
        base.sceneStages = normalizeSceneStages(obj.sceneStages || obj.stages || base.sceneStages);
        base.effects = {
            occlude: inEff.occlude !== false,
            shake: inEff.shake !== false,
            shakeMinOccupants: Math.round(clampNum(inEff.shakeMinOccupants, defEff.shakeMinOccupants, 1, 4)),
            shakeAmplitude: clampNum(inEff.shakeAmplitude, defEff.shakeAmplitude, 0, 3),
            shakeSpeed: clampNum(inEff.shakeSpeed, defEff.shakeSpeed, 0.15, 3),
            hear: inEff.hear !== false,
            hearMissingChar: String(inEff.hearMissingChar || defEff.hearMissingChar).slice(0, 1),
            hearClarity: clarity,
            speech: {},
            speechKeywords: {},
        };
        const inSpeech = inEff.speech && typeof inEff.speech === 'object' ? inEff.speech : {};
        for (const k of ['normal', 'soft', 'whisper', 'closeWhisper', 'shout']) {
            base.effects.speech[k] = clampNum(inSpeech[k], defEff.speech[k], 0, 1);
        }
        const inKw = inEff.speechKeywords && typeof inEff.speechKeywords === 'object' ? inEff.speechKeywords : {};
        for (const k of ['whisper', 'soft', 'shout']) {
            const src = Array.isArray(inKw[k]) ? inKw[k] : defEff.speechKeywords[k];
            base.effects.speechKeywords[k] = src.map(s => String(s || '').trim()).filter(Boolean).slice(0, 24);
        }
        const defSI = base.storyInject;
        const inSI = obj.storyInject && typeof obj.storyInject === 'object' ? obj.storyInject : {};
        const presets = Array.isArray(inSI.presets) ? inSI.presets
            .filter(p => p && (p.text || p.label))
            .map(p => ({
                label: String(p.label || p.text || '事件').slice(0, 20),
                room: String(p.room || '').slice(0, 16),
                text: String(p.text || p.label || '').slice(0, 500),
            }))
            .filter(p => p.text)
            .slice(0, 16)
            : defSI.presets;
        base.storyInject = {
            enabled: inSI.enabled !== false,
            buttonLabel: String(inSI.buttonLabel || defSI.buttonLabel).slice(0, 12),
            modalTitle: String(inSI.modalTitle || defSI.modalTitle).slice(0, 40),
            directiveName: String(inSI.directiveName || defSI.directiveName).slice(0, 40),
            fallbackText: String(inSI.fallbackText || defSI.fallbackText).slice(0, 80),
            promptTemplate: String(inSI.promptTemplate || defSI.promptTemplate).slice(0, 2000),
            presets,
        };
        const defRooms = base.rooms;
        const layout = layoutCustomRooms(obj.rooms, defRooms);
        base.rooms = obj.rooms.filter(r => r && r.name).map((r, i) => {
            const sceneKey = roomSceneKey(r);
            const def = defRooms.find(d => d.id === r.id) || defRooms.find(d => d.scene === sceneKey) || {};
            const num = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);
            const auto = layout.get(r) || null;
            const room = {
                id: String(r.id || def.id || `room_${i + 1}`),
                name: String(r.name).slice(0, 16),
                x: auto ? auto.x : num(r.x, def.x ?? 12),
                y: auto ? auto.y : num(r.y, def.y ?? 14),
                w: auto ? auto.w : num(r.w, def.w ?? 60),
                h: auto ? auto.h : num(r.h, def.h ?? 40),
                // 二楼及以上：2D 里另起一块平面展示，3D 里按 x3d/y3d 与一楼叠起来
                floor: Math.round(clampNum(r.floor, def.floor || 1, 1, 3)),
                x3d: (r.x3d != null && Number.isFinite(Number(r.x3d))) ? Number(r.x3d) : null,
                y3d: (r.y3d != null && Number.isFinite(Number(r.y3d))) ? Number(r.y3d) : null,
                scene: String(sceneKey || def.scene || r.id || 'living').slice(0, 20),
                privacy: String(r.privacy || def.privacy || 'open').slice(0, 16),
                privacyLabel: String(r.privacyLabel != null ? r.privacyLabel : (def.privacyLabel || '')).slice(0, 12),
                keywords: Array.isArray(r.keywords) ? r.keywords.map(String).filter(Boolean) : (def.keywords || []),
                peek: String(r.peek || def.peek || '').slice(0, 120),
                sound: String(r.sound != null ? r.sound : (def.sound || '')).slice(0, 30),
                light: ['on', 'dim', 'off'].includes(String(r.light || '')) ? String(r.light) : 'on',
            };
            room.ntrPoints = parseRoomPoints(r.ntrPoints, room, def, 'ntr');
            room.bystanderPoints = parseRoomPoints(r.bystanderPoints, room, def, 'bystander');
            return room;
        });
        if (!base.rooms.length) return cloneDefault();
        // 旧版自定义户型没有这些字段时不套用新默认（避免引用不存在的房间）
        base.doors = Array.isArray(obj.doors) ? obj.doors.filter(d => d && d.a && d.b).map((d, i) => ({
            id: String(d.id || `door_${i + 1}`).slice(0, 40),
            a: String(d.a).slice(0, 40),
            b: String(d.b).slice(0, 40),
            state: ['open', 'ajar', 'half', 'closed', 'locked'].includes(String(d.state || '')) ? String(d.state) : 'closed',
            label: String(d.label || '').slice(0, 30),
        })).slice(0, 80) : [];
        base.peepPoints = Array.isArray(obj.peepPoints) ? obj.peepPoints.filter(p => p && p.from && p.to).map((p, i) => ({
            id: String(p.id || `peep_${i + 1}`).slice(0, 40),
            name: String(p.name || p.via || `窥视点${i + 1}`).slice(0, 30),
            from: String(p.from).slice(0, 40),
            to: String(p.to).slice(0, 40),
            via: String(p.via || '门缝').slice(0, 24),
            level: ['full', 'partial', 'silhouette', 'sound_only', 'none'].includes(String(p.level || '')) ? String(p.level) : 'partial',
            parts: Array.isArray(p.parts) ? p.parts.map(String).filter(Boolean).slice(0, 8) : [],
            visible: String(p.visible || '').slice(0, 240),
            clarity: clampNum(p.clarity, 0.5, 0, 1),
            sound: String(p.sound || '').slice(0, 60),
            x: mapCoord(p.x, 0),
            y: mapCoord(p.y, 0),
        })).slice(0, 60) : [];
        const defEmitters = base.emitters || [];
        const srcEmitters = Array.isArray(obj.emitters) ? obj.emitters : defEmitters;
        base.emitters = srcEmitters.filter(e => e && e.id && e.room).map((e, i) => {
            const d = defEmitters.find(x => x.id === e.id) || {};
            const kind = ['tv', 'radio', 'fan', 'shower', 'music', 'other'].includes(String(e.kind || '')) ? String(e.kind) : String(d.kind || 'other');
            return {
                id: String(e.id || `emitter_${i + 1}`).slice(0, 40),
                room: String(e.room).slice(0, 40),
                name: String(e.name || d.name || '声源').slice(0, 30),
                kind,
                on: e.on != null ? !!e.on : !!d.on,
                volume: clampNum(e.volume, d.volume != null ? d.volume : 0.5, 0, 1),
                mask: clampNum(e.mask, d.mask != null ? d.mask : 0.5, 0, 1),
            };
        }).slice(0, 24);
        const defOccluders = base.occluders || [];
        const srcOccluders = Array.isArray(obj.occluders) ? obj.occluders : defOccluders;
        const OCC_LEVELS = ['partial', 'blurred', 'silhouette', 'none'];
        base.occluders = srcOccluders.filter(o => o && o.room).map((o, i) => {
            const d = defOccluders.find(x => x.id === o.id) || {};
            const kind = String(o.kind || d.kind || 'furniture').slice(0, 20);
            let level = String(o.level || d.level || '').toLowerCase();
            if (!OCC_LEVELS.includes(level)) level = (kind === 'glass' || kind === 'curtain') ? 'blurred' : 'partial';
            const blocks = Array.isArray(o.blocks) ? o.blocks : (Array.isArray(d.blocks) ? d.blocks : []);
            const partsVisible = Array.isArray(o.partsVisible) ? o.partsVisible : (Array.isArray(d.partsVisible) ? d.partsVisible : []);
            const partsHidden = Array.isArray(o.partsHidden) ? o.partsHidden : (Array.isArray(d.partsHidden) ? d.partsHidden : blocks);
            const appliesFrom = Array.isArray(o.appliesFrom) ? o.appliesFrom : (Array.isArray(d.appliesFrom) ? d.appliesFrom : ['same']);
            const targets = Array.isArray(o.targets) ? o.targets : (Array.isArray(d.targets) ? d.targets : []);
            return {
                id: String(o.id || `occ_${i + 1}`).slice(0, 40),
                room: String(o.room).slice(0, 40),
                name: String(o.name || d.name || '遮挡物').slice(0, 30),
                kind: kind.slice(0, 20),
                effect: String(o.effect || d.effect || level).slice(0, 20),
                level,
                visClarity: clampNum(o.visClarity, d.visClarity != null ? d.visClarity : (level === 'blurred' ? 0.25 : 0.45), 0, 1),
                blocks: blocks.map(String).filter(Boolean).slice(0, 6),
                partsVisible: partsVisible.map(String).filter(Boolean).slice(0, 8),
                partsHidden: partsHidden.map(String).filter(Boolean).slice(0, 8),
                appliesFrom: appliesFrom.map(String).filter(Boolean).slice(0, 8),
                targets: targets.map(String).filter(Boolean).slice(0, 12),
                text: String(o.text || d.text || o.note || '').slice(0, 240),
                note: String(o.note || d.note || '').slice(0, 160),
                // 相对房间的遮挡物矩形（0~1）；不填时由渲染器按 kind 给默认位置
                rx: o.rx != null && Number.isFinite(Number(o.rx)) ? clampNum(o.rx, 0, 0, 0.9) : null,
                ry: o.ry != null && Number.isFinite(Number(o.ry)) ? clampNum(o.ry, 0, 0, 0.9) : null,
                rw: o.rw != null && Number.isFinite(Number(o.rw)) ? clampNum(o.rw, 0, 0.05, 1) : null,
                rh: o.rh != null && Number.isFinite(Number(o.rh)) ? clampNum(o.rh, 0, 0.05, 1) : null,
            };
        }).slice(0, 40);
        if (modularMeta) {
            base.roomParts = modularMeta.roomParts;
            base.houses = modularMeta.houses;
            base.activeHouseId = modularMeta.activeHouseId;
            base.activeHouseName = modularMeta.activeHouseName;
            const editId = obj.editorHouseId ? String(obj.editorHouseId) : '';
            base.editorHouseId = modularMeta.houses.some(h => h.id === editId) ? editId : modularMeta.activeHouseId;
        }
        return base;
    } catch (_) {
        return cloneDefault();
    }
}
