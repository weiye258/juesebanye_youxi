// HUD 家庭户型图（半景）· 配置常量与解析（P3 从 hudmap.js 拆出）
import { DEFAULT_MAP_PAIR_POSES, normalizePairPoses } from './pose.js';
import { naturalPointSlots } from './scene.js';
import { DEFAULT_SCENE_STAGES, normalizeSceneStages } from './stage.js';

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
    entry: ['鞋柜后', '门厅暗处', '楼梯口'], storage: ['纸箱堆后', '架子侧', '角落'], laundry: ['洗衣机后', '晾衣架下', '门帘后'],
    den: ['沙发后', '幕布旁', '设备柜侧'], maid: ['床侧', '衣柜旁', '门后'], backporch: ['晾衣架后', '后门边', '栏杆角'],
    garage: ['车后', '工具架旁', '卷帘门侧'],
};
const BYSTANDER_POINT_LABELS = {
    parents: ['卧室门口', '窗边', '床尾过道'], living: ['客厅入口', '电视旁', '沙发边'], kitchen: ['厨房门口', '冰箱边', '水槽旁'],
    dining: ['餐厅入口', '餐桌旁', '厨房口'], bath: ['主卫门口', '镜前', '浴缸边'], toilet: ['客卫门口', '洗手台旁', '门边'],
    study: ['书房门口', '书桌旁', '窗边'], mine: ['卧室门口', '书桌旁', '床边'], guest: ['客房门边', '床尾', '窗边'],
    cloak: ['衣帽间门口', '镜前', '衣柜边'], balcony: ['阳台门口', '栏杆边', '窗边'], hall: ['走廊中段', '拐角', '门边'],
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
export function resolveHudHomeMapConfig(state, settings, widget) {
    const w = widget || homemapWidget(state);
    const raw = w && (w.homeMapConfig || (w.config && w.config.homeMapConfig));
    return parseHudHomeMapConfig(raw || (settings && settings.hudHomeMapConfig));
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

export function parseHudHomeMapConfig(raw) {
    if (!raw) return cloneDefault();
    try {
        const obj = typeof raw === 'string' ? JSON.parse(raw) : raw;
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
            const def = defRooms.find(d => d.id === r.id) || {};
            const num = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);
            const auto = layout.get(r) || null;
            const room = {
                id: String(r.id || def.id || `room_${i + 1}`),
                name: String(r.name).slice(0, 16),
                x: auto ? auto.x : num(r.x, def.x ?? 12),
                y: auto ? auto.y : num(r.y, def.y ?? 14),
                w: auto ? auto.w : num(r.w, def.w ?? 60),
                h: auto ? auto.h : num(r.h, def.h ?? 40),
                scene: String(r.scene || def.scene || r.id || 'living').slice(0, 20),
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
        return base;
    } catch (_) {
        return cloneDefault();
    }
}
