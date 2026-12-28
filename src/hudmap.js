// HUD 家庭户型图插件（半景）
// 纯前端：读当前 state（当前地点 / 在场角色 / NPC 位置 / 时间）画一张家庭剖面户型图。
// 支持「门缝 / 磨砂玻璃 / 半帘 / 半开推拉门 / 熄灯」半景，以及：
//   - 漏字表现听清程度（□ 越多越听不清；听清度按半景方式配置）
//   - 家具遮挡（沙发 / 床 / 台面 / 浴缸沿 / 阳台矮墙挡住小人下半身，只露半个）
//   - 同屋两人以上时小人抖动（幅度 / 速度 / 触发人数可配置）
// 房间坐标、名字、关键词、漏音文本、effects 阈值都可以在「设置 → HUD 家庭户型图（半景插件）」里用 JSON 改。

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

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
    },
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
        { id: 'occ_bed', room: 'parents', name: '床与被子', blocks: ['下半身', '床内侧'], note: '床上的人被床沿和被子挡住下半身，只露上半身或小腿' },
        { id: 'occ_sofa', room: 'living', name: '沙发靠背', blocks: ['下半身'], note: '沙发上的人被靠背挡住下半身，只露头肩' },
        { id: 'occ_desk', room: 'study', name: '书桌', blocks: ['桌下'], note: '书桌挡住桌下的腿和身体' },
        { id: 'occ_counter', room: 'kitchen', name: '灶台台面', blocks: ['下半身'], note: '台面挡住灶台后的人下半身' },
        { id: 'occ_rack', room: 'laundry', name: '晾衣架', blocks: ['头部以下'], note: '晾衣架和衣物挡住头部以下' },
        { id: 'occ_car', room: 'garage', name: '车体', blocks: ['下半身'], note: '车体挡住车门旁的人下半身' },
        { id: 'occ_wardrobe', room: 'cloak', name: '衣柜门', blocks: ['半个身子'], note: '衣柜门只留出半个身位' },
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

export const DEFAULT_NODEMAP_PROMPT = '用 [map_update: new_location="地点名", connected_to="相邻地点", node_emoji="📍", description="一句话"] 更新/补全当前区域的节点地图（最多 6 个节点，名字尽量短）；玩家移动到新地点时在旁白里写清地点，并把新发现的地点连到已有节点上。';

// 找一个会话里正在使用的「节点地图」控件（type=nodemap）
export function nodemapWidget(state) {
    const list = (state && state.hud && state.hud.widgets) || [];
    return list.find(w => w && String(w.type || '').toLowerCase() === 'nodemap') || null;
}

export const DEFAULT_HUD_HOME_MAP_PROMPT = '用 [char: who="角色名", location="房间名"] 标出其他角色所在的房间；用 [time: location="房间名"] 切换玩家当前所在地点（房间名用户型图里的名字，如 客厅 / 父母卧室 / 我的卧室 / 浴室 / 厕所 / 厨房 / 阳台 / 走廊）。每回合人物进出、躲藏、换房间时都要如实更新位置；半景房间（门缝 / 磨砂 / 半开 / 半帘）只写在场角色能听到或看到的细节，听不清的声音用省略和模糊感表现。';

function cloneDefault() {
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

const clampNum = (v, d, min, max) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : d;
};

// 宽/高/坐标的兜底数字（parseHudHomeMapConfig 的 rooms 与 peepPoints 都要用，不能只定义在 rooms.map 里）
const mapCoord = (v, d) => (v != null && Number.isFinite(Number(v)) ? Number(v) : d);

export function parseHudHomeMapConfig(raw) {
    if (!raw) return cloneDefault();
    try {
        const obj = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (!obj || !Array.isArray(obj.rooms) || !obj.rooms.length) return cloneDefault();
        const base = cloneDefault();
        base.title = String(obj.title || base.title);
        base.subtitle = String(obj.subtitle || base.subtitle);
        const defEff = base.effects;
        const inEff = obj.effects && typeof obj.effects === 'object' ? obj.effects : {};
        const inClarity = inEff.hearClarity && typeof inEff.hearClarity === 'object' ? inEff.hearClarity : {};
        const clarity = {};
        for (const k of ['open', 'ajar', 'frosted', 'half', 'curtain', 'dark']) {
            clarity[k] = clampNum(inClarity[k], defEff.hearClarity[k], 0, 1);
        }
        base.effects = {
            occlude: inEff.occlude !== false,
            shake: inEff.shake !== false,
            shakeMinOccupants: Math.round(clampNum(inEff.shakeMinOccupants, defEff.shakeMinOccupants, 1, 4)),
            shakeAmplitude: clampNum(inEff.shakeAmplitude, defEff.shakeAmplitude, 0, 3),
            shakeSpeed: clampNum(inEff.shakeSpeed, defEff.shakeSpeed, 0.15, 3),
            hear: inEff.hear !== false,
            hearMissingChar: String(inEff.hearMissingChar || defEff.hearMissingChar).slice(0, 1),
            hearClarity: clarity,
        };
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
        base.rooms = obj.rooms.filter(r => r && r.name).map((r, i) => {
            const def = base.rooms.find(d => d.id === r.id) || {};
            const num = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);
            return {
                id: String(r.id || def.id || `room_${i + 1}`),
                name: String(r.name).slice(0, 16),
                x: num(r.x, def.x ?? 12),
                y: num(r.y, def.y ?? 14),
                w: num(r.w, def.w ?? 60),
                h: num(r.h, def.h ?? 40),
                scene: String(r.scene || def.scene || r.id || 'living').slice(0, 20),
                privacy: String(r.privacy || def.privacy || 'open').slice(0, 16),
                privacyLabel: String(r.privacyLabel != null ? r.privacyLabel : (def.privacyLabel || '')).slice(0, 12),
                keywords: Array.isArray(r.keywords) ? r.keywords.map(String).filter(Boolean) : (def.keywords || []),
                peek: String(r.peek || def.peek || '').slice(0, 120),
                sound: String(r.sound != null ? r.sound : (def.sound || '')).slice(0, 30),
                light: ['on', 'dim', 'off'].includes(String(r.light || '')) ? String(r.light) : 'on',
            };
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
        base.occluders = Array.isArray(obj.occluders) ? obj.occluders.filter(o => o && o.room).map((o, i) => ({
            id: String(o.id || `occ_${i + 1}`).slice(0, 40),
            room: String(o.room).slice(0, 40),
            name: String(o.name || '遮挡物').slice(0, 30),
            blocks: Array.isArray(o.blocks) ? o.blocks.map(String).filter(Boolean).slice(0, 6) : [],
            note: String(o.note || '').slice(0, 160),
        })).slice(0, 40) : [];
        return base;
    } catch (_) {
        return cloneDefault();
    }
}

function matchRoom(location, rooms) {
    const loc = String(location || '').trim().toLowerCase();
    if (!loc) return null;
    let best = null;
    let bestLen = 0;
    for (const r of rooms) {
        for (const k of (r.keywords || [])) {
            const key = String(k || '').trim().toLowerCase();
            if (!key) continue;
            if (loc.includes(key) && key.length > bestLen) { best = r; bestLen = key.length; }
        }
    }
    if (best) return best;
    if (loc.includes('卧室')) {
        if (/父|母|主卧|爸|妈/.test(loc)) return rooms.find(r => r.id === 'parents') || null;
        return rooms.find(r => r.id === 'mine') || null;
    }
    return null;
}

// 给设置页/剧情插入弹窗/引擎用：按地点名找户型图里的房间（匹配不到返回 null）
export function findHudHomeRoom(settings, location, state) {
    const cfg = resolveHudHomeMapConfig(state, settings);
    return matchRoom(location, cfg.rooms);
}

function roomOccupants(state, rooms, currentRoom) {
    const map = new Map(rooms.map(r => [r.id, []]));
    map.unknown = [];
    if (currentRoom) map.get(currentRoom.id).push({ name: '你', self: true, speech: (state && state.playerSpeech) || '', action: (state && state.playerAction) || '' });
    const npcLocation = new Map();
    for (const n of ((state && state.world && state.world.npcs) || [])) {
        if (!n || !n.name) continue;
        const key = String(n.name).trim().toLowerCase();
        if (n.location && !npcLocation.has(key)) npcLocation.set(key, String(n.location));
    }
    const seen = new Set();
    for (const c of ((state && state.hud && state.hud.chars) || [])) {
        if (!c || !c.name || c.present === false) continue;
        const key = String(c.name).trim().toLowerCase();
        if (key === '你' && currentRoom) { seen.add(key); continue; }
        const rawLoc = c.location || npcLocation.get(key) || '';
        const locRoom = matchRoom(rawLoc, rooms);
        // 位置没记录的角色不能默认塞进玩家房间（否则爸爸在客厅也会被画到主卧）；放进「未标位置」提示
        if (locRoom) map.get(locRoom.id).push({ name: String(c.name), self: false, known: true, speech: c.speech || c.lastSpeech || '', action: c.action || c.status || '', char: c });
        else map.unknown.push(String(c.name));
        seen.add(key);
    }
    for (const n of ((state && state.world && state.world.npcs) || [])) {
        if (!n || !n.name) continue;
        const key = String(n.name).trim().toLowerCase();
        if (seen.has(key)) continue;
        const room = matchRoom(n.location || '', rooms);
        if (room) {
            map.get(room.id).push({ name: String(n.name), self: false, known: true, npc: true, speech: n.speech || '', action: n.action || '' });
            seen.add(key);
        } else {
            map.unknown.push(String(n.name));
            seen.add(key);
        }
    }
    return map;
}

function roomView(room, isCurrent, occ, hour) {
    if (isCurrent) return 'open';
    let view = String(room.privacy || 'open');
    if (view === 'auto') {
        if (room.id === 'bath' || room.scene === 'bath') view = 'frosted';
        else if (room.scene === 'kitchen') view = 'half';
        else if (room.scene === 'balcony') view = 'curtain';
        else if (room.scene === 'parents' || room.scene === 'mine' || room.scene === 'toilet') view = 'ajar';
        else view = 'open';
    }
    if ((hour >= 23 || hour < 6) && !occ.length && view === 'open') view = 'dark';
    return view;
}

// 家具分「后景」和「前景遮挡」两层：后景画在人物后面，前景画在人物前面，用来挡住下半身。
function sceneLayers(room) {
    const { x, y, w, h } = room;
    const scene = room.scene || room.id;
    const back = [];
    const front = [];
    if (scene === 'parents') {
        back.push(`<rect x="${x + 10}" y="${y + 22}" width="${Math.max(28, w - 26)}" height="22" rx="2.5" fill="rgba(160,130,190,.36)" stroke="rgba(255,220,240,.38)" stroke-width="0.7"/>`);
        back.push(`<rect x="${x + 16}" y="${y + 25}" width="11" height="5" rx="1.5" fill="rgba(255,225,240,.42)"/>`);
        back.push(`<rect x="${x + 30}" y="${y + 25}" width="11" height="5" rx="1.5" fill="rgba(255,225,240,.42)"/>`);
        back.push(`<rect x="${x + w - 15}" y="${y + 19}" width="9" height="25" rx="1.5" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.2)" stroke-width="0.7"/>`);
        front.push(`<path d="M${x + 10} ${y + 35} Q${x + 28} ${y + 32} ${x + w - 16} ${y + 35} L${x + w - 16} ${y + 44} L${x + 10} ${y + 44} Z" fill="rgba(52,32,58,.96)" stroke="rgba(255,205,230,.34)" stroke-width="0.7"/>`);
        front.push(`<path d="M${x + 20} ${y + 37} Q${x + 34} ${y + 35.5} ${x + 45} ${y + 37}" fill="none" stroke="rgba(255,220,240,.2)" stroke-width="0.8"/>`);
    } else if (scene === 'bath') {
        back.push(`<path d="M${x + 14} ${y + 22} q4 -5 0 -9 M${x + 21} ${y + 22} q4 -5 0 -9 M${x + 28} ${y + 22} q4 -5 0 -9" fill="none" stroke="rgba(220,245,255,.34)" stroke-width="1"/>`);
        back.push(`<rect x="${x + 8}" y="${y + 32}" width="${w - 16}" height="11" rx="3" fill="rgba(160,220,255,.16)" stroke="rgba(210,240,255,.32)" stroke-width="0.7"/>`);
        back.push(`<line x1="${x + w / 2}" y1="${y + 16}" x2="${x + w / 2}" y2="${y + h - 4}" stroke="rgba(210,240,255,.24)" stroke-width="0.8" stroke-dasharray="2 2"/>`);
        front.push(`<rect x="${x + 8}" y="${y + 34}" width="${w - 16}" height="9" rx="3" fill="rgba(74,116,146,.94)" stroke="rgba(214,242,255,.55)" stroke-width="0.8"/>`);
        front.push(`<path d="M${x + 12} ${y + 37} q8 2 16 0" fill="none" stroke="rgba(235,250,255,.35)" stroke-width="0.7"/>`);
    } else if (scene === 'mine') {
        back.push(`<rect x="${x + 9}" y="${y + 22}" width="31" height="22" rx="2.5" fill="rgba(120,160,210,.3)" stroke="rgba(210,230,255,.36)" stroke-width="0.7"/>`);
        back.push(`<rect x="${x + 12}" y="${y + 25}" width="10" height="5" rx="1.5" fill="rgba(230,240,255,.4)"/>`);
        back.push(`<rect x="${x + w - 29}" y="${y + 22}" width="19" height="12" rx="1.5" fill="rgba(255,255,255,.1)" stroke="rgba(255,255,255,.25)" stroke-width="0.7"/>`);
        back.push(`<rect x="${x + w - 25}" y="${y + 25}" width="11" height="6" rx="1" fill="rgba(120,210,255,.45)"/>`);
        back.push(`<line x1="${x + w - 19}" y1="${y + 34}" x2="${x + w - 19}" y2="${y + 41}" stroke="rgba(255,255,255,.35)" stroke-width="1"/>`);
        front.push(`<rect x="${x + 9}" y="${y + 35}" width="31" height="9" rx="2" fill="rgba(34,48,72,.96)" stroke="rgba(180,215,255,.34)" stroke-width="0.7"/>`);
        front.push(`<path d="M${x + 15} ${y + 37} Q${x + 24} ${y + 36} ${x + 34} ${y + 37.5}" fill="none" stroke="rgba(210,230,255,.22)" stroke-width="0.8"/>`);
    } else if (scene === 'balcony') {
        back.push(`<line x1="${x + 6}" y1="${y + 26}" x2="${x + w - 6}" y2="${y + 26}" stroke="rgba(255,255,255,.28)" stroke-width="0.8"/>`);
        back.push(`<line x1="${x + 6}" y1="${y + 32}" x2="${x + w - 6}" y2="${y + 32}" stroke="rgba(255,255,255,.2)" stroke-width="0.8"/>`);
        back.push(`<path d="M${x + 16} ${y + 26} q-2 8 2 12 M${x + 27} ${y + 26} q-2 8 2 12" fill="none" stroke="rgba(255,210,230,.36)" stroke-width="1.2"/>`);
        back.push(`<circle cx="${x + w - 14}" cy="${y + 22}" r="5" fill="rgba(120,190,140,.32)"/>`);
        back.push(`<rect x="${x + w - 18}" y="${y + 26}" width="8" height="9" rx="1" fill="rgba(200,150,110,.35)"/>`);
        front.push(`<rect x="${x + 4}" y="${y + 40}" width="${w - 8}" height="9" rx="1.5" fill="rgba(38,30,52,.96)" stroke="rgba(255,205,230,.3)" stroke-width="0.7"/>`);
        front.push(`<line x1="${x + 16}" y1="${y + 40}" x2="${x + 16}" y2="${y + 49}" stroke="rgba(255,255,255,.12)" stroke-width="0.8"/><line x1="${x + 32}" y1="${y + 40}" x2="${x + 32}" y2="${y + 49}" stroke="rgba(255,255,255,.12)" stroke-width="0.8"/><line x1="${x + 48}" y1="${y + 40}" x2="${x + 48}" y2="${y + 49}" stroke="rgba(255,255,255,.12)" stroke-width="0.8"/>`);
    } else if (scene === 'hall') {
        back.push(`<line x1="${x + 12}" y1="${y + h / 2}" x2="${x + w - 12}" y2="${y + h / 2}" stroke="rgba(255,220,170,.32)" stroke-width="1.5" stroke-dasharray="5 4"/>`);
        back.push(`<circle cx="${x + w / 2}" cy="${y + h / 2}" r="2" fill="rgba(255,220,160,.7)"/>`);
    } else if (scene === 'toilet') {
        back.push(`<rect x="${x + 15}" y="${y + 32}" width="16" height="10" rx="2" fill="rgba(200,230,255,.25)" stroke="rgba(220,240,255,.38)" stroke-width="0.7"/>`);
        back.push(`<ellipse cx="${x + 23}" cy="${y + 47}" rx="8" ry="6" fill="rgba(200,230,255,.22)" stroke="rgba(220,240,255,.38)" stroke-width="0.7"/>`);
        back.push(`<rect x="${x + 8}" y="${y + 62}" width="28" height="10" rx="2" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.2)" stroke-width="0.7"/>`);
        back.push(`<circle cx="${x + 22}" cy="${y + 66}" r="2.2" fill="rgba(180,220,255,.35)"/>`);
        front.push(`<path d="M${x + 15} ${y + 47} q8 7 16 0 l0 4 q-8 6 -16 0 z" fill="rgba(52,72,94,.95)" stroke="rgba(220,240,255,.36)" stroke-width="0.7"/>`);
    } else if (scene === 'kitchen') {
        back.push(`<rect x="${x + w - 26}" y="${y + 28}" width="17" height="25" rx="1.5" fill="rgba(210,230,255,.18)" stroke="rgba(220,240,255,.34)" stroke-width="0.7"/>`);
        back.push(`<rect x="${x + 6}" y="${y + 50}" width="${w - 12}" height="10" rx="1.5" fill="rgba(190,158,124,.38)" stroke="rgba(255,225,190,.4)" stroke-width="0.7"/>`);
        back.push(`<circle cx="${x + 20}" cy="${y + 55}" r="4.2" fill="none" stroke="rgba(255,220,170,.55)" stroke-width="1"/>`);
        back.push(`<circle cx="${x + 34}" cy="${y + 55}" r="3.2" fill="none" stroke="rgba(255,220,170,.46)" stroke-width="0.8"/>`);
        back.push(`<path d="M${x + 44} ${y + 40} q10 5 16 0" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="1.5"/>`);
        front.push(`<rect x="${x + 6}" y="${y + 60}" width="${w - 12}" height="14" rx="1.5" fill="rgba(42,32,26,.96)" stroke="rgba(255,225,190,.3)" stroke-width="0.7"/>`);
        front.push(`<line x1="${x + 28}" y1="${y + 61}" x2="${x + 28}" y2="${y + 73}" stroke="rgba(255,255,255,.12)" stroke-width="0.8"/><line x1="${x + 44}" y1="${y + 61}" x2="${x + 44}" y2="${y + 73}" stroke="rgba(255,255,255,.12)" stroke-width="0.8"/>`);
    } else if (scene === 'living') {
        // 沙发靠背 / 电视墙 / 茶几（后景）
        back.push(`<rect x="${x + 12}" y="${y + 34}" width="56" height="15" rx="4" fill="rgba(224,90,138,.24)" stroke="rgba(255,180,210,.44)" stroke-width="0.8"/>`);
        back.push(`<line x1="${x + 33}" y1="${y + 35}" x2="${x + 33}" y2="${y + 48}" stroke="rgba(255,255,255,.16)" stroke-width="0.8"/>`);
        back.push(`<line x1="${x + 49}" y1="${y + 35}" x2="${x + 49}" y2="${y + 48}" stroke="rgba(255,255,255,.16)" stroke-width="0.8"/>`);
        back.push(`<rect x="${x + 78}" y="${y + 54}" width="26" height="13" rx="3" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.2)" stroke-width="0.7"/>`);
        back.push(`<rect x="${x + 85}" y="${y + 58}" width="9" height="4" rx="1" fill="rgba(255,255,255,.24)"/>`);
        back.push(`<rect x="${x + w - 30}" y="${y + 44}" width="22" height="23" rx="2" fill="rgba(80,170,255,.18)" stroke="rgba(160,220,255,.42)" stroke-width="0.8"/>`);
        back.push(`<rect x="${x + w - 26}" y="${y + 48}" width="14" height="12" rx="1.5" fill="rgba(120,200,255,.34)"/>`);
        back.push(`<line x1="${x + w - 19}" y1="${y + 67}" x2="${x + w - 19}" y2="${y + 74}" stroke="rgba(255,255,255,.35)" stroke-width="1.2"/>`);
        back.push(`<path d="M${x + w - 24} ${y + 50} l-18 18 l18 0 z" fill="rgba(120,200,255,.12)"/>`);
        // 沙发前座（前景遮挡：坐沙发上的人被挡住下半身，只露头和肩）
        front.push(`<rect x="${x + 12}" y="${y + 49}" width="56" height="20" rx="4" fill="rgba(58,31,48,.97)" stroke="rgba(255,180,210,.46)" stroke-width="0.8"/>`);
        front.push(`<line x1="${x + 33}" y1="${y + 50}" x2="${x + 33}" y2="${y + 67}" stroke="rgba(255,255,255,.15)" stroke-width="0.8"/>`);
        front.push(`<line x1="${x + 49}" y1="${y + 50}" x2="${x + 49}" y2="${y + 67}" stroke="rgba(255,255,255,.15)" stroke-width="0.8"/>`);
        front.push(`<path d="M${x + 16} ${y + 52} q10 -2 22 0 M${x + 38} ${y + 52} q8 -2 18 0" fill="none" stroke="rgba(255,210,230,.2)" stroke-width="0.8"/>`);
    } else if (scene === 'cloak') {
        back.push(`<rect x="${x + 5}" y="${y + 12}" width="${w - 10}" height="${h - 18}" rx="2" fill="rgba(150,120,190,.2)" stroke="rgba(230,205,255,.32)" stroke-width="0.7"/>`);
        for (let i = 0; i < 4; i++) back.push(`<line x1="${x + 8 + i * (w - 16) / 3}" y1="${y + 14}" x2="${x + 8 + i * (w - 16) / 3}" y2="${y + h - 8}" stroke="rgba(255,255,255,.14)" stroke-width="0.7"/>`);
        front.push(`<rect x="${x + 4}" y="${y + 30}" width="18" height="${h - 36}" rx="2" fill="rgba(58,38,72,.94)" stroke="rgba(255,205,230,.34)" stroke-width="0.7"/>`);
    } else if (scene === 'study') {
        back.push(`<rect x="${x + 6}" y="${y + 14}" width="${w - 12}" height="14" rx="1.5" fill="rgba(150,120,80,.32)" stroke="rgba(255,225,180,.34)" stroke-width="0.7"/>`);
        back.push(`<rect x="${x + 9}" y="${y + 17}" width="7" height="8" fill="rgba(230,200,160,.35)"/><rect x="${x + 18}" y="${y + 17}" width="7" height="8" fill="rgba(230,200,160,.25)"/>`);
        back.push(`<rect x="${x + 12}" y="${y + 34}" width="30" height="16" rx="1.5" fill="rgba(110,150,200,.26)" stroke="rgba(210,230,255,.34)" stroke-width="0.7"/>`);
        back.push(`<rect x="${x + 16}" y="${y + 37}" width="10" height="6" rx="1" fill="rgba(230,240,255,.35)"/>`);
        front.push(`<rect x="${x + 10}" y="${y + 44}" width="34" height="8" rx="1.5" fill="rgba(40,34,42,.95)" stroke="rgba(255,225,195,.3)" stroke-width="0.7"/>`);
    } else if (scene === 'dining') {
        back.push(`<rect x="${x + 10}" y="${y + 30}" width="${w - 20}" height="30" rx="5" fill="rgba(224,90,138,.2)" stroke="rgba(255,180,210,.38)" stroke-width="0.8"/>`);
        back.push(`<rect x="${x + 17}" y="${y + 35}" width="13" height="13" rx="2" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.2)" stroke-width="0.6"/>`);
        front.push(`<path d="M${x + 8} ${y + 46} L${x + w - 8} ${y + 46} L${x + w - 12} ${y + 60} L${x + 12} ${y + 60} Z" fill="rgba(56,32,50,.96)" stroke="rgba(255,190,220,.4)" stroke-width="0.7"/>`);
    } else if (scene === 'entry') {
        back.push(`<rect x="${x + 6}" y="${y + 20}" width="${w - 12}" height="14" rx="2" fill="rgba(120,90,70,.32)" stroke="rgba(255,220,180,.32)" stroke-width="0.7"/>`);
        back.push(`<rect x="${x + 8}" y="${y + 48}" width="${w - 16}" height="8" rx="2" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.2)" stroke-width="0.7"/>`);
        front.push(`<rect x="${x + 8}" y="${y + 54}" width="${w - 16}" height="12" rx="2" fill="rgba(48,34,28,.96)" stroke="rgba(255,220,190,.28)" stroke-width="0.7"/>`);
    } else if (scene === 'storage') {
        for (let i = 0; i < 3; i++) back.push(`<rect x="${x + 6}" y="${y + 16 + i * 15}" width="${w - 12}" height="10" rx="1" fill="rgba(160,130,100,.24)" stroke="rgba(255,225,190,.3)" stroke-width="0.7"/>`);
        back.push(`<rect x="${x + 10}" y="${y + 38}" width="14" height="12" rx="1" fill="rgba(190,160,120,.28)" stroke="rgba(255,225,190,.3)" stroke-width="0.6"/>`);
        front.push(`<rect x="${x + w - 26}" y="${y + 34}" width="20" height="24" rx="1.5" fill="rgba(54,42,32,.94)" stroke="rgba(255,220,180,.28)" stroke-width="0.7"/>`);
    } else if (scene === 'laundry') {
        back.push(`<circle cx="${x + 16}" cy="${y + 28}" r="8" fill="rgba(190,220,255,.18)" stroke="rgba(220,245,255,.36)" stroke-width="0.8"/><circle cx="${x + 16}" cy="${y + 28}" r="4" fill="rgba(200,235,255,.24)"/>`);
        back.push(`<line x1="${x + 6}" y1="${y + 44}" x2="${x + w - 6}" y2="${y + 44}" stroke="rgba(255,255,255,.22)" stroke-width="0.8"/>`);
        front.push(`<rect x="${x + 6}" y="${y + 46}" width="${w - 12}" height="10" rx="2" fill="rgba(36,46,64,.95)" stroke="rgba(180,220,255,.3)" stroke-width="0.7"/>`);
    } else if (scene === 'den') {
        back.push(`<rect x="${x + 8}" y="${y + 14}" width="${w - 16}" height="10" rx="2" fill="rgba(90,160,255,.18)" stroke="rgba(160,220,255,.34)" stroke-width="0.7"/>`);
        back.push(`<rect x="${x + 12}" y="${y + 32}" width="${w - 24}" height="6" rx="2" fill="rgba(224,90,138,.16)" stroke="rgba(255,180,210,.28)" stroke-width="0.6"/>`);
        front.push(`<rect x="${x + w - 30}" y="${y + 40}" width="20" height="12" rx="3" fill="rgba(52,34,64,.94)" stroke="rgba(255,205,230,.3)" stroke-width="0.7"/>`);
    } else if (scene === 'garage') {
        back.push(`<path d="M${x + 8} ${y + 38} l10 -10 l24 0 l8 10 z" fill="rgba(120,160,200,.22)" stroke="rgba(210,235,255,.36)" stroke-width="0.8"/>`);
        back.push(`<rect x="${x + 8}" y="${y + 38}" width="${w - 16}" height="13" rx="3" fill="rgba(100,140,190,.2)" stroke="rgba(210,235,255,.32)" stroke-width="0.7"/>`);
        front.push(`<rect x="${x + 8}" y="${y + 45}" width="${w - 16}" height="9" rx="3" fill="rgba(38,44,62,.96)" stroke="rgba(210,235,255,.28)" stroke-width="0.7"/>`);
    }
    return { back: back.join(''), front: front.join('') };
}

function privacyOverlay(room, view) {
    const { x, y, w, h } = room;
    if (view === 'frosted') {
        return `
            <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="rgba(170,220,255,.18)"/>
            <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="url(#hm-frost)" opacity=".8"/>
            <line x1="${x + 4}" y1="${y + 8}" x2="${x + 4}" y2="${y + h - 6}" stroke="rgba(220,245,255,.44)" stroke-width="1.2"/>
            <line x1="${x + w - 4}" y1="${y + 8}" x2="${x + w - 4}" y2="${y + h - 6}" stroke="rgba(220,245,255,.44)" stroke-width="1.2"/>`;
    }
    if (view === 'ajar') {
        return `
            <polygon points="${x + w * 0.46},${y} ${x + w},${y} ${x + w},${y + h} ${x + w * 0.58},${y + h}" fill="rgba(7,8,13,.78)"/>
            <line x1="${x + w * 0.46}" y1="${y + 4}" x2="${x + w * 0.58}" y2="${y + h - 4}" stroke="rgba(255,255,255,.16)" stroke-width="1"/>
            <polygon points="${x + w * 0.34},${y + h - 1} ${x + w * 0.44},${y + h - 1} ${x + w * 0.38},${y + h - 15}" fill="rgba(255,214,150,.32)"/>`;
    }
    if (view === 'half') {
        return `
            <rect x="${x + w * 0.55}" y="${y + 2}" width="${w * 0.42}" height="${h - 4}" rx="2" fill="rgba(9,10,15,.78)" stroke="rgba(255,255,255,.18)" stroke-width="0.8"/>
            <line x1="${x + w * 0.68}" y1="${y + 4}" x2="${x + w * 0.68}" y2="${y + h - 4}" stroke="rgba(255,255,255,.14)" stroke-width="0.8"/>
            <line x1="${x + w * 0.83}" y1="${y + 4}" x2="${x + w * 0.83}" y2="${y + h - 4}" stroke="rgba(255,255,255,.14)" stroke-width="0.8"/>`;
    }
    if (view === 'curtain') {
        return `
            <path d="M${x + 2} ${y + 2} L${x + w * 0.56} ${y + 2} Q${x + w * 0.44} ${y + h * 0.5} ${x + w * 0.52} ${y + h - 2} L${x + 2} ${y + h - 2} Z" fill="rgba(30,24,42,.78)"/>
            <path d="M${x + w * 0.16} ${y + 2} q-5 ${h * 0.46} 0 ${h - 4} M${x + w * 0.32} ${y + 2} q-5 ${h * 0.46} 0 ${h - 4} M${x + w * 0.47} ${y + 2} q-4 ${h * 0.46} 0 ${h - 4}" fill="none" stroke="rgba(255,210,230,.22)" stroke-width="1.1"/>`;
    }
    if (view === 'dark') {
        return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="rgba(5,6,10,.78)"/><circle cx="${x + w - 10}" cy="${y + 12}" r="2" fill="rgba(255,235,190,.38)"/>`;
    }
    return '';
}

function occupantSlots(room) {
    const { x, y, w, h } = room;
    const scene = room.scene || room.id;
    if (h < 26) {
        return { compact: true, items: [0, 1, 2].map(i => ({ cx: x + w * 0.45 + i * 16, cy: y + h - 4 })) };
    }
    const mk = (base, xs) => ({ compact: false, items: xs.map(cx => ({ cx, base })) });
    if (scene === 'parents') return mk(y + 44, [x + w * 0.36, x + w * 0.64, x + w * 0.50]);
    if (scene === 'bath') return mk(y + 41, [x + w * 0.38, x + w * 0.62]);
    if (scene === 'mine') return mk(y + 43, [x + 24, x + 38, x + 52]);
    if (scene === 'balcony') return mk(y + 47, [x + w * 0.64, x + w * 0.80, x + w * 0.55]);
    if (scene === 'toilet') return mk(y + 58, [x + w * 0.42, x + w * 0.62]);
    if (scene === 'kitchen') return mk(y + 68, [x + 16, x + 30]);
    if (scene === 'living') return mk(y + 54, [x + 28, x + 48, x + 62]);
    if (scene === 'cloak') return mk(y + 48, [x + 28, x + 36]);
    if (scene === 'study') return mk(y + 52, [x + 22, x + 38]);
    if (scene === 'dining') return mk(y + 58, [x + 24, x + 46]);
    if (scene === 'entry') return mk(y + 64, [x + 18, x + 32]);
    if (scene === 'storage') return mk(y + 54, [x + 20, x + 36]);
    if (scene === 'laundry') return mk(y + 56, [x + 22, x + 40]);
    if (scene === 'den') return mk(y + 56, [x + 26, x + 48]);
    if (scene === 'garage') return mk(y + 55, [x + 18, x + 34]);
    const start = x + 11;
    return mk(y + h - 9, [start, start + 15, start + 30]);
}

function prefersReducedMotion() {
    try {
        return typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (_) {
        return false;
    }
}

function tokenColor(o) {
    if (o.self) return '#e05a8a';
    if (o.npc) return '#5c7fa8';
    const palette = ['#c39a4a', '#5c7fa8', '#b06ab3', '#4aa88a', '#d07a5a', '#8a8ad0', '#c56a8b', '#7a9e4a'];
    return palette[hashPct(o.name || '?', 7) % palette.length];
}

function bubbleSvg(text, y, accent) {
    const raw = String(text || '').trim();
    if (!raw) return '';
    const chars = Array.from(raw);
    const short = chars.length > 18 ? chars.slice(0, 17).join('') + '…' : raw;
    const tw = Math.max(24, Math.min(126, Array.from(short).length * 6.05 + 10));
    const ty = y == null ? -30.5 : y;
    return `<g class="hm-bubble" filter="url(#hm-shadow)">
        <rect x="${(-tw / 2).toFixed(1)}" y="${ty}" width="${tw.toFixed(1)}" height="12" rx="4.5" fill="rgba(9,10,16,.94)" stroke="${accent || 'rgba(255,210,230,.55)'}" stroke-width="0.8"/>
        <path d="M-3 ${ty + 12} L0 ${ty + 16.5} L3 ${ty + 12} Z" fill="rgba(9,10,16,.94)" stroke="${accent || 'rgba(255,210,230,.55)'}" stroke-width="0.6"/>
        <text x="0" y="${ty + 8.3}" text-anchor="middle" font-size="6.1" font-weight="600" fill="#fff6fa">${esc(short)}</text>
    </g>`;
}

function occupantsSvg(list, room, view, cfg, shakeOn) {
    const shown = (list || []).slice(0, 3);
    if (!shown.length) return '';
    const slot = occupantSlots(room);
    const out = [];
    // 同一间房只显示一个对话气泡（优先显示非玩家角色），避免两个人气泡在窄房间里叠成一团
    const speechOwner = shown.find(o => !o.self && o.speech) || shown.find(o => o.speech) || null;
    shown.forEach((o, i) => {
        const pos = slot.items[Math.min(i, slot.items.length - 1)];
        if (!pos) return;
        const fill = tokenColor(o);
        const ch = String(o.name || '?').slice(0, 1);
        const opacity = o.known === false ? '.55' : '1';
        const blurBody = view === 'frosted' ? ' filter="url(#hm-blur)" opacity=".88"' : '';
        const delay = -((i * 0.17 + 0.05) % 0.5).toFixed(2);
        if (slot.compact) {
            out.push(`<g class="hm-occ ${o.self ? 'self' : ''}" transform="translate(${pos.cx.toFixed(1)},${pos.cy.toFixed(1)})" opacity="${opacity}"><g>`);
            if (shakeOn) out.push(`<animateTransform attributeName="transform" type="translate" values="0 0;${(1).toFixed(1)} ${(-0.6).toFixed(1)};${(-0.8).toFixed(1)} 0.4;0 0" dur="${cfg.effects.shakeSpeed}s" repeatCount="indefinite" begin="${delay}s"/>`);
            out.push(`<circle r="5.2" fill="${fill}" stroke="rgba(255,255,255,.64)" stroke-width="0.7"/><text y="2.1" text-anchor="middle" font-size="6" font-weight="700" fill="#fff">${esc(ch)}</text></g></g>`);
            return;
        }
        const a = Math.max(0.35, Number(cfg.effects.shakeAmplitude) || 1.15);
        const dur = Math.max(0.15, Number(cfg.effects.shakeSpeed) || 0.55);
        const values = `0 0;${a.toFixed(2)} ${(-a * 0.55).toFixed(2)};${(-a * 0.8).toFixed(2)} ${(a * 0.45).toFixed(2)};${(a * 0.35).toFixed(2)} ${(a * 0.2).toFixed(2)};0 0`;
        out.push(`<g class="hm-occ ${o.self ? 'self' : ''}" transform="translate(${pos.cx.toFixed(1)},${pos.base.toFixed(1)})" opacity="${opacity}"><g>`);
        if (shakeOn) out.push(`<animateTransform attributeName="transform" type="translate" values="${values}" dur="${dur}s" repeatCount="indefinite" begin="${delay}s"/>`);
        // 名字标签药丸（在地图上直接认出谁是谁）
        const nameShort = Array.from(String(o.name || '?')).slice(0, 4).join('');
        const nw = Math.max(15, nameShort.length * 6.1 + 6);
        out.push(`<g class="hm-name-tag"><rect x="${(-nw / 2).toFixed(1)}" y="1.8" width="${nw.toFixed(1)}" height="8.6" rx="3.4" fill="rgba(7,8,13,.86)" stroke="${fill}" stroke-opacity=".65" stroke-width="0.6"/><text x="0" y="8.1" text-anchor="middle" font-size="5.2" font-weight="700" fill="rgba(255,255,255,.94)">${esc(nameShort)}</text></g>`);
        if (o === speechOwner && o.speech) out.push(bubbleSvg(o.speech, -30.5, o.self ? 'rgba(255,150,195,.8)' : 'rgba(255,220,180,.65)'));
        // 小人：肩身 + 头（头里写名字首字）
        out.push(`<path d="M-6.2 -9.4 Q-6.6 -2.8 0 -1.1 Q6.6 -2.8 6.2 -9.4 Z" fill="${fill}" stroke="rgba(255,255,255,.55)" stroke-width="0.6"${blurBody}/>`);
        out.push(`<circle cx="0" cy="-13.2" r="5.1" fill="${fill}" stroke="rgba(255,255,255,.82)" stroke-width="0.85"/>`);
        out.push(`<text x="0" y="-11" text-anchor="middle" font-size="6.4" font-weight="800" fill="#fff">${esc(ch)}</text>`);
        if (o.action) out.push(`<text x="0" y="-20.2" text-anchor="middle" font-size="5.2" font-weight="700" fill="rgba(255,230,190,.9)">${esc(String(o.action).slice(0, 8))}</text>`);
        if (shakeOn) {
            const pulse = `dur="${(dur * 1.45).toFixed(2)}s" repeatCount="indefinite" begin="${delay}s"`;
            out.push(`<path d="M-8.8 -12.2 q-1.5 2.4 0 4.8 M8.8 -12.2 q1.5 2.4 0 4.8" fill="none" stroke="rgba(255,170,205,.78)" stroke-width="0.65" stroke-linecap="round" opacity="0"><animate attributeName="opacity" values=".1;.85;.1" ${pulse}/></path>`);
        }
        out.push(`</g></g>`);
    });
    return out.join('');
}

function hashPct(ch, i) {
    let h = (2166136261 ^ Math.imul(i + 1, 97)) >>> 0;
    for (const c of Array.from(String(ch))) {
        h ^= c.codePointAt(0) || 0;
        h = Math.imul(h, 16777619) >>> 0;
    }
    return (h >>> 0) % 100;
}

function leakChars(text, clarity, missing) {
    const c = Math.max(0, Math.min(1, Number(clarity)));
    const punct = /[，。…—、！？,.!?·\s]/;
    return Array.from(String(text || '')).map((ch, i) => {
        if (punct.test(ch)) return { ch, hole: false };
        if (c >= 1) return { ch, hole: false };
        const clear = c > 0 && (hashPct(ch, i) < c * 100);
        return clear ? { ch, hole: false } : { ch: missing || '□', hole: true };
    });
}

function soundLeakSvg(room, view, cfg) {
    const eff = cfg.effects || {};
    if (!eff.hear || view === 'open' || !room.sound) return '';
    const clarity = eff.hearClarity && Number.isFinite(Number(eff.hearClarity[view])) ? Number(eff.hearClarity[view]) : 0.45;
    const fs = room.w < 56 ? 5.0 : 5.6;
    const maxChars = Math.max(2, Math.floor((room.w - 13) / (fs * 0.92)));
    let parts = leakChars(room.sound, clarity, eff.hearMissingChar);
    if (parts.length > maxChars) parts = [...parts.slice(0, maxChars - 1), { ch: '…', hole: false }];
    const spans = parts.map(p => `<tspan fill="${p.hole ? 'rgba(255,198,226,.76)' : 'rgba(255,236,245,.96)'}" font-weight="${p.hole ? '700' : '600'}">${esc(p.ch)}</tspan>`).join('');
    return `<text x="${room.x + 5.5}" y="${room.y + room.h - 4.2}" font-size="${fs}" letter-spacing="0.2" opacity=".95"><tspan fill="rgba(255,150,195,.9)">♪</tspan>${spans}</text>`;
}

// 家庭户型图尺寸：按会话记住，拖右下角拉伸按钮自由调整长宽
const HM_MIN_W = 180;
const HM_MIN_H = 140;
function hmSizeKey(chatId) { return `mari.hm.size.${chatId || 'global'}`; }
function readHudHomeMapSize(chatId) {
    try {
        const s = JSON.parse(localStorage.getItem(hmSizeKey(chatId)) || 'null');
        if (s && Number.isFinite(s.w) && Number.isFinite(s.h)) return { w: Math.max(HM_MIN_W, s.w), h: Math.max(HM_MIN_H, s.h) };
    } catch (_) { /* ignore */ }
    return null;
}
export function saveHudHomeMapSize(chatId, w, h) {
    const size = { w: Math.round(Math.max(HM_MIN_W, Number(w) || 232)), h: Math.round(Math.max(HM_MIN_H, Number(h) || 190)) };
    try { localStorage.setItem(hmSizeKey(chatId), JSON.stringify(size)); } catch (_) { /* ignore */ }
    return size;
}
function setHmSvgFill(box, fill) {
    const svg = box && box.querySelector('.mari-hm-svg');
    if (svg) svg.setAttribute('preserveAspectRatio', fill ? 'none' : 'xMidYMid meet');
}
// 渲染完户型图后调用：把该聊天上次拉好的长宽应用到容器上（必须在 makeDraggable.restore() 之前调，让拖动夹取用对尺寸）
export function applyHudHomeMapSize(box) {
    if (!box) return;
    if (box.dataset.hmFullscreen === '1') { setHmSvgFill(box, true); return; }
    const card = box.querySelector('.mari-hm-card');
    if (!card) return;
    const chatId = card.dataset.hmChat || 'global';
    const s = readHudHomeMapSize(chatId);
    if (!s) return;
    const vw = (typeof window !== 'undefined' && window.innerWidth) || 1024;
    const vh = (typeof window !== 'undefined' && window.innerHeight) || 768;
    box.style.width = Math.min(s.w, Math.max(HM_MIN_W, vw - 12)) + 'px';
    box.style.height = Math.min(s.h, Math.max(HM_MIN_H, vh - 12)) + 'px';
    box.dataset.hmResized = '1';
    setHmSvgFill(box, true);
}
// 占满屏幕 / 还原：记住进入前的尺寸和位置，退出时原样恢复
export function toggleHudHomeMapFullscreen(box) {
    if (!box) return;
    if (box.dataset.hmFullscreen === '1') {
        delete box.dataset.hmFullscreen;
        const prev = box.__hmPrev || null;
        if (prev) {
            box.style.position = prev.position || '';
            box.style.left = prev.left || '';
            box.style.top = prev.top || '';
            box.style.right = prev.right || '';
            box.style.bottom = prev.bottom || '';
            box.style.width = prev.width || '';
            box.style.height = prev.height || '';
            box.style.maxWidth = prev.maxWidth || '';
            box.style.maxHeight = prev.maxHeight || '';
            box.style.margin = prev.margin || '';
            box.style.zIndex = prev.zIndex || '';
            if (prev.resized) box.dataset.hmResized = prev.resized; else delete box.dataset.hmResized;
            setHmSvgFill(box, !!prev.resized);
            box.__hmPrev = null;
        }
        if (box.__mariDrag && box.__mariDrag.api && box.__mariDrag.api.clampCurrent) box.__mariDrag.api.clampCurrent();
        return;
    }
    box.__hmPrev = {
        position: box.style.position,
        left: box.style.left,
        top: box.style.top,
        right: box.style.right,
        bottom: box.style.bottom,
        width: box.style.width,
        height: box.style.height,
        maxWidth: box.style.maxWidth,
        maxHeight: box.style.maxHeight,
        margin: box.style.margin,
        zIndex: box.style.zIndex,
        resized: box.dataset.hmResized || '',
    };
    box.dataset.hmFullscreen = '1';
    box.dataset.hmResized = '1';
    setHmSvgFill(box, true);
    box.style.position = 'fixed';
    box.style.left = '0';
    box.style.top = '0';
    box.style.right = '0';
    box.style.bottom = '0';
    box.style.width = '100vw';
    box.style.height = '100vh';
    box.style.maxWidth = '100vw';
    box.style.maxHeight = '100vh';
    box.style.margin = '0';
    box.style.zIndex = '99999';
}
if (typeof document !== 'undefined') {
    // 右下角拉伸把手：自由调整户型图容器长宽；框变大后 SVG 按比例填满，不再缩在小框里滚动
    document.addEventListener('pointerdown', e => {
        const handle = e.target && e.target.closest ? e.target.closest('[data-hm-resize]') : null;
        if (!handle) return;
        const card = handle.closest('.mari-hm-card');
        const box = card && card.parentElement;
        if (!card || !box) return;
        if (box.dataset.hmFullscreen === '1') return;
        e.preventDefault();
        e.stopPropagation();
        const rect = box.getBoundingClientRect();
        const chatId = card.dataset.hmChat || 'global';
        const startX = e.clientX;
        const startY = e.clientY;
        const startW = rect.width || box.offsetWidth || 232;
        const startH = rect.height || box.offsetHeight || 190;
        const vw = window.innerWidth || 1024;
        const vh = window.innerHeight || 768;
        const maxW = Math.max(HM_MIN_W, vw - Math.max(0, rect.left) - 6);
        const maxH = Math.max(HM_MIN_H, vh - Math.max(0, rect.top) - 6);
        let lastW = startW;
        let lastH = startH;
        box.dataset.hmResized = '1';
        box.dataset.hmResizing = '1';
        setHmSvgFill(box, true); // 放大后地图直接铺满整个框，不留黑边
        try { handle.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
        const onMove = ev => {
            if (ev.pointerId !== e.pointerId) return;
            lastW = Math.max(HM_MIN_W, Math.min(maxW, startW + (ev.clientX - startX)));
            lastH = Math.max(HM_MIN_H, Math.min(maxH, startH + (ev.clientY - startY)));
            box.style.width = Math.round(lastW) + 'px';
            box.style.height = Math.round(lastH) + 'px';
            if (ev.cancelable) ev.preventDefault();
        };
        const finish = ev => {
            if (ev && ev.pointerId !== e.pointerId) return;
            try { window.removeEventListener('pointermove', onMove); } catch (_) { /* ignore */ }
            try { window.removeEventListener('pointerup', finish); } catch (_) { /* ignore */ }
            try { window.removeEventListener('pointercancel', finish); } catch (_) { /* ignore */ }
            try { if (handle.hasPointerCapture && handle.hasPointerCapture(e.pointerId)) handle.releasePointerCapture(e.pointerId); } catch (_) { /* ignore */ }
            delete box.dataset.hmResizing;
            saveHudHomeMapSize(chatId, lastW, lastH);
            if (box.__mariDrag && box.__mariDrag.api && box.__mariDrag.api.clampCurrent) box.__mariDrag.api.clampCurrent();
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', finish);
        window.addEventListener('pointercancel', finish);
    }, true);
    // 顶栏「⛶」按钮：切换占满屏幕 / 还原
    document.addEventListener('click', e => {
        const btn = e.target && e.target.closest ? e.target.closest('[data-hm-fullscreen-btn]') : null;
        if (!btn) return;
        const card = btn.closest('.mari-hm-card');
        const box = card && card.parentElement;
        if (!box) return;
        e.preventDefault();
        e.stopPropagation();
        toggleHudHomeMapFullscreen(box);
    }, true);
    document.addEventListener('keydown', e => {
        if (e.key !== 'Escape') return;
        const box = document.querySelector('[data-hm-fullscreen="1"]');
        if (box) toggleHudHomeMapFullscreen(box);
    });
}

function findStageRiskWidget(state) {
    const widgets = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
    const meter = w => w && ['gauge', 'progress_bar', 'relationship_meter'].includes(String(w.type || ''));
    const nums = widgets.filter(meter).map(w => {
        const val = Number(w.value);
        if (!Number.isFinite(val)) return null;
        const max = Number(w.max) > 0 ? Number(w.max) : 100;
        const danger = Number.isFinite(Number(w.dangerBelow)) ? Number(w.dangerBelow) : null;
        const priority = /风险|暴露|警惕|怀疑|警觉|risk|alert|danger/i.test(String(w.label || '') + ' ' + String(w.id || '')) ? 100 : 0;
        return { widget: w, label: String(w.label || w.id || '风险'), value: val, max, danger, priority };
    }).filter(Boolean);
    if (!nums.length) return null;
    nums.sort((a, b) => b.priority - a.priority || (b.value / b.max) - (a.value / a.max));
    return nums[0];
}

function clampStageText(text, n) {
    const arr = Array.from(String(text || '').trim());
    return arr.length > n ? arr.slice(0, n - 1).join('') + '…' : arr.join('');
}

function stagePeepFxSvg(item, cfg, state, eff) {
    const p = item.p, fromRoom = item.fromRoom, toRoom = item.toRoom;
    const x = Number(p.x), y = Number(p.y);
    if (!toRoom || !Number.isFinite(x) || !Number.isFinite(y)) return '';
    const tx = toRoom.x + toRoom.w / 2;
    const ty = toRoom.y + toRoom.h * 0.56;
    let dx = tx - x, dy = ty - y;
    const len = Math.hypot(dx, dy) || 1;
    dx /= len; dy /= len;
    const nx = -dy, ny = dx;
    const spread = Math.max(24, Math.min(toRoom.w, toRoom.h) * 0.44);
    const cone = `M${x.toFixed(1)} ${y.toFixed(1)} L${(tx + nx * spread).toFixed(1)} ${(ty + ny * spread).toFixed(1)} L${(tx - nx * spread).toFixed(1)} ${(ty - ny * spread).toFixed(1)} Z`;
    const who = item.whoNames || '有人';
    const firstChar = ((state && state.hud && Array.isArray(state.hud.chars)) ? state.hud.chars : []).find(c => c && String(c.name) === String(item.actives[0] && item.actives[0].who));
    const fill = tokenColor({ name: who, self: false, npc: false });
    const watcherX = x;
    const watcherY = Math.min(y + 13, 95);
    const soundSrc = p.sound || toRoom.sound || '';
    let soundSvg = '';
    if (eff.hear && soundSrc) {
        const parts = leakChars(soundSrc, Math.max(0.12, Math.min(1, Number(p.clarity) || 0.55)), eff.hearMissingChar).slice(0, 12);
        const spans = parts.map(q => `<tspan fill="${q.hole ? 'rgba(255,198,226,.82)' : 'rgba(255,240,246,.98)'}" font-weight="${q.hole ? '800' : '700'}">${esc(q.ch)}</tspan>`).join('');
        soundSvg = `<g class="hm-stage-sound" filter="url(#hm-shadow)"><rect x="${(x + 10).toFixed(1)}" y="${(y + 4).toFixed(1)}" width="${Math.min(96, Math.max(38, parts.length * 5.6 + 14)).toFixed(1)}" height="12" rx="4" fill="rgba(12,10,20,.9)" stroke="rgba(255,150,195,.42)" stroke-width="0.7"/><text x="${(x + 16).toFixed(1)}" y="${(y + 12.4).toFixed(1)}" font-size="6.3" letter-spacing="0.2"><tspan fill="#ff8fbe">♪ </tspan>${spans}</text></g>`;
    }
    // 从上一个房间到窥视点的移动残影
    let trailSvg = '';
    const lastLoc = firstChar && (firstChar.lastLocation || firstChar.fromLocation);
    if (lastLoc) {
        const lastRoom = matchRoom(lastLoc, cfg.rooms);
        if (lastRoom && lastRoom.id !== fromRoom.id) {
            const fx = lastRoom.x + lastRoom.w / 2, fy = lastRoom.y + lastRoom.h / 2;
            const cx = (fx + x) / 2 + (x < fx ? -10 : 10);
            const cy = (fy + y) / 2 - 18;
            trailSvg = `<g class="hm-stage-trail">
                <path d="M${fx.toFixed(1)} ${fy.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="#ffb15c" stroke-width="1.25" stroke-dasharray="4 3" opacity=".7" marker-end="url(#hm-arrow)"><animate attributeName="stroke-dashoffset" values="14;0" dur="1.1s" repeatCount="indefinite"/></path>
                <rect x="${Math.max(6, ((fx + x) / 2 - 22)).toFixed(1)}" y="${Math.max(2, ((fy + y) / 2 - 15)).toFixed(1)}" width="48" height="10.5" rx="4" fill="rgba(24,16,10,.84)" stroke="rgba(255,177,92,.45)" stroke-width="0.6"/>
                <text x="${Math.max(30, (fx + x) / 2 + 2).toFixed(1)}" y="${Math.max(9.4, (fy + y) / 2 - 7.5).toFixed(1)}" text-anchor="middle" font-size="5.4" font-weight="700" fill="#ffd7a8">从${esc(lastRoom.name)}赶来</text>
            </g>`;
        }
    }
    return `<g class="hm-stage-peep-fx">
        <path d="${cone}" fill="url(#hm-cone)" opacity=".55"/>
        <line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${tx.toFixed(1)}" y2="${ty.toFixed(1)}" stroke="rgba(255,120,160,.65)" stroke-width="0.8" stroke-dasharray="3 2.5" opacity=".85"><animate attributeName="stroke-dashoffset" values="0;-11" dur="1.2s" repeatCount="indefinite"/></line>
        <rect x="${(toRoom.x - 1.6).toFixed(1)}" y="${(toRoom.y - 1.6).toFixed(1)}" width="${(toRoom.w + 3.2).toFixed(1)}" height="${(toRoom.h + 3.2).toFixed(1)}" rx="5.5" fill="rgba(255,42,90,.07)" stroke="#ff4d7d" stroke-width="1.9" filter="url(#hm-glow)"><animate attributeName="opacity" values=".5;1;.5" dur="1.5s" repeatCount="indefinite"/></rect>
        <rect x="${(toRoom.x - 0.4).toFixed(1)}" y="${(toRoom.y - 0.4).toFixed(1)}" width="${(toRoom.w + 0.8).toFixed(1)}" height="${(toRoom.h + 0.8).toFixed(1)}" rx="4.4" fill="none" stroke="rgba(255,190,210,.45)" stroke-width="0.6" stroke-dasharray="4 3"/>
        ${trailSvg}
        ${soundSvg}
        <g class="hm-stage-watcher" transform="translate(${watcherX.toFixed(1)},${watcherY.toFixed(1)})" filter="url(#hm-shadow)">
            <ellipse cx="0" cy="1" rx="7.5" ry="2.6" fill="rgba(0,0,0,.45)"/>
            <circle cx="0" cy="-11.8" r="7.6" fill="none" stroke="rgba(255,100,150,.8)" stroke-width="1"><animate attributeName="r" values="6.6;10.4;6.6" dur="1.5s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;.12;.9" dur="1.5s" repeatCount="indefinite"/></circle>
            <path d="M-5.8 -8.2 Q-6.1 -2 0 -0.6 Q6.1 -2 5.8 -8.2 Z" fill="${fill}" stroke="rgba(255,255,255,.62)" stroke-width="0.65"/>
            <circle cx="0" cy="-11.8" r="4.8" fill="${fill}" stroke="rgba(255,255,255,.88)" stroke-width="0.85"/>
            <text x="0" y="-9.8" text-anchor="middle" font-size="6.1" font-weight="800" fill="#fff">${esc(String(who).slice(0, 1))}</text>
            <rect x="-26" y="3.2" width="52" height="9" rx="3.4" fill="rgba(8,9,14,.9)" stroke="${fill}" stroke-opacity=".8" stroke-width="0.6"/>
            <text x="0" y="9.9" text-anchor="middle" font-size="5.2" font-weight="800" fill="#fff">${esc(clampStageText(who + '·' + p.name, 11))}</text>
        </g>
    </g>`;
}

export function renderHudHomeMap(state, settings, widget) {
    const cfg = resolveHudHomeMapConfig(state, settings, widget);
    const eff = cfg.effects;
    const chatId = (state && state.chatId) || 'global';
    const location = String((state && state.active && (state.active.location || state.active.whereYouAre)) || '').trim();
    const currentRoom = matchRoom(location, cfg.rooms);
    const occMap = roomOccupants(state, cfg.rooms, currentRoom);
    const hour = Number(state && state.active && state.active.gameTime && state.active.gameTime.hour);
    const hh = Number.isFinite(hour) ? hour : 20;
    const reduce = prefersReducedMotion();
    const peekList = (state && state.ruleEffects && Array.isArray(state.ruleEffects.peeks)) ? state.ruleEffects.peeks : [];
    const activePeekItems = (cfg.peepPoints || []).filter(p => Number(p.x) > 0 && Number(p.y) > 0).map(p => {
        const actives = peekList.filter(a => a && a.peepId === p.id);
        if (!actives.length) return null;
        const fromRoom = cfg.rooms.find(r => r.id === p.from) || null;
        const toRoom = cfg.rooms.find(r => r.id === p.to) || null;
        if (!toRoom) return null;
        const whoNames = Array.from(new Set(actives.map(a => String(a.who || '有人')))).join('、');
        return { p, fromRoom, toRoom, actives, whoNames };
    }).filter(Boolean);
    const activePeepIds = new Set(activePeekItems.map(x => x.p.id));
    const watcherNames = new Set(activePeekItems.flatMap(x => x.actives.map(a => String(a.who || ''))));
    const activeByToRoom = new Map();
    for (const item of activePeekItems) activeByToRoom.set(item.toRoom.id, item);
    const occFor = id => (occMap.get(id) || []).filter(o => !watcherNames.has(String(o.name)));
    const halfCount = cfg.rooms.filter(r => {
        const occ = occFor(r.id);
        const view = roomView(r, currentRoom && currentRoom.id === r.id, occ, hh);
        return view !== 'open';
    }).length;
    const risk = findStageRiskWidget(state);
    const riskVal = risk ? risk.value : null;
    const riskPct = risk ? Math.max(0, Math.min(100, (risk.value / risk.max) * 100)) : 0;
    const riskAlert = risk && (risk.value >= (risk.max * 0.7) || (risk.danger != null && risk.value <= risk.danger));
    const roomsHtml = cfg.rooms.map(room => {
        const isCurrent = !!(currentRoom && currentRoom.id === room.id);
        const occ = occFor(room.id);
        const view = roomView(room, isCurrent, occ, hh);
        const { x, y, w, h } = room;
        const labelW = Math.min(w - 8, Math.max(22, room.name.length * 7.8 + 10));
        const showSound = eff.hear && view !== 'open' && room.sound;
        const occText = occ.length ? ` · 在：${occ.map(o => o.name).join('、')}` : '';
        const soundText = showSound ? ` · 漏音：${room.sound}` : '';
        const badge = room.privacyLabel && view !== 'open' ? room.privacyLabel : '';
        const badgeW = badge ? Math.max(18, badge.length * 6.4 + 8) : 0;
        const peekHit = activeByToRoom.get(room.id);
        const peekParts = peekHit ? (peekHit.p.parts || []).slice(0, 2).join(' / ') : '';
        const peekChipText = peekParts ? `👁 ${peekParts}` : '';
        const peekChipW = peekParts ? Math.min(w - 6, Math.max(26, Array.from(peekChipText).length * 5.2 + 9)) : 0;
        const showBadge = !!badge && !peekParts && (labelW + badgeW + 8 <= w);
        const layers = sceneLayers(room);
        const shakeOn = eff.shake && !reduce && occ.length >= eff.shakeMinOccupants;
        const occSvg = occupantsSvg(occ, room, view, cfg, shakeOn);
        const layersSvg = eff.occlude
            ? `${layers.back}${occSvg}${layers.front}`
            : `${layers.back}${layers.front}${occSvg}`;
        return `<g class="mari-hm-room view-${esc(view)}${isCurrent ? ' current' : ''}" data-hm-room="${esc(room.id)}"${cfg.storyInject.enabled ? ' data-mari-hm-room="' + esc(room.id) + '" style="cursor:pointer"' : ''}>
            <title>${esc(room.name)}（${esc(viewLabel(view))}）${room.peek ? `：${esc(room.peek)}` : ''}${esc(occText)}${esc(soundText)}${cfg.storyInject.enabled ? ' · 点击可在这里插入剧情' : ''}</title>
            <rect class="mari-hm-room-base" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>
            ${layersSvg}
            ${privacyOverlay(room, view)}
            ${soundLeakSvg(room, view, cfg)}
            <rect x="${x + 4}" y="${y + 3}" width="${labelW}" height="10" rx="3" fill="rgba(8,9,14,.78)"/>
            <text x="${x + 8}" y="${y + 11}" font-size="${room.scene === 'hall' ? 7 : 8}" font-weight="700" fill="${isCurrent ? '#ffd0e2' : 'rgba(255,255,255,.94)'}">${esc(room.name)}</text>
            ${peekParts ? `<g class="hm-stage-parts" filter="url(#hm-shadow)"><rect x="${(x + w - peekChipW - 4).toFixed(1)}" y="${y + 3}" width="${peekChipW.toFixed(1)}" height="10" rx="3" fill="rgba(40,7,18,.94)" stroke="rgba(255,100,150,.85)" stroke-width="0.8"/><text x="${(x + w - 7).toFixed(1)}" y="${y + 10.5}" text-anchor="end" font-size="5.4" font-weight="800" fill="#ffd6e3">${esc(clampStageText(peekChipText, 14))}</text></g>` : ''}
            ${showBadge ? `<rect x="${x + w - badgeW - 4}" y="${y + 3}" width="${badgeW}" height="10" rx="3" fill="rgba(8,9,14,.58)"/><text x="${x + w - 5}" y="${y + 10.7}" text-anchor="end" font-size="6.2" fill="rgba(255,235,245,.82)">${esc(badge)}</text>` : ''}
            ${isCurrent ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="none" stroke="#ff8ab5" stroke-width="1.6"/>` : ''}
        </g>`;
    }).join('');
    const curText = currentRoom ? `${currentRoom.name}` : (location || '未知地点');
    const unknownNames = Array.from(occMap.unknown || []);
    const locText = `${location || curText}${unknownNames.length ? ` · 未标位置：${unknownNames.join('、')}` : ''}`;
    const vbW = Math.max(300, ...cfg.rooms.map(r => Number(r.x) + Number(r.w) + 12));
    const vbH = Math.max(196, ...cfg.rooms.map(r => Number(r.y) + Number(r.h) + 12));
    const TOP = 38;
    const BOTTOM = 28;
    const totalH = vbH + TOP + BOTTOM;
    const peeksHtml = (cfg.peepPoints || []).filter(p => Number(p.x) > 0 && Number(p.y) > 0 && !activePeepIds.has(p.id)).map(p => {
        const from = cfg.rooms.find(r => r.id === p.from);
        const to = cfg.rooms.find(r => r.id === p.to);
        const title = `👁 窥视点 · ${p.name}：${from ? from.name : p.from} → ${to ? to.name : p.to}（${viewLabel(p.level)}）${p.visible ? '｜' + p.visible : ''}`;
        return `<g class="mari-hm-peep" data-hm-peep="${esc(p.id)}"><circle cx="${Number(p.x)}" cy="${Number(p.y)}" r="3.8" fill="rgba(255,138,181,.12)" stroke="rgba(255,170,205,.48)" stroke-width="0.55"/><text x="${Number(p.x)}" y="${Number(p.y) + 1.5}" text-anchor="middle" font-size="4.8" fill="rgba(255,208,229,.8)">◉</text><title>${esc(title)}</title></g>`;
    }).join('');
    const stageFxHtml = activePeekItems.map(item => stagePeepFxSvg(item, cfg, state, eff)).join('');
    const firstPeek = activePeekItems[0] || null;
    const alertText = firstPeek
        ? `⚠ ${riskVal != null && riskAlert ? `${risk.label} ${riskVal} · ` : ''}${firstPeek.whoNames} 贴在${firstPeek.fromRoom ? firstPeek.fromRoom.name : ''}·${firstPeek.p.name}偷看！`
        : (riskVal != null && riskAlert ? `⚠ ${risk.label} ${riskVal} / ${risk.max} · 气氛紧张` : `🕯 ${curText} · 暂时风平浪静`);
    const alertShort = clampStageText(alertText, 34);
    const riskLabelShort = risk ? clampStageText(risk.label, 8) : '暴露风险';
    const riskPanelHtml = risk
        ? `<g class="hm-stage-risk${riskAlert ? ' alarm' : ''}">
            <rect x="${(vbW - 154).toFixed(1)}" y="8" width="144" height="24" rx="7" fill="rgba(12,8,15,.88)" stroke="${riskAlert ? 'rgba(255,86,120,.75)' : 'rgba(255,255,255,.18)'}" stroke-width="0.8"/>
            <text x="${(vbW - 146).toFixed(1)}" y="18.2" font-size="6.4" font-weight="800" fill="${riskAlert ? '#ffb3c2' : '#ffd9e7'}">${riskAlert ? '🚨 ' : ''}${esc(riskLabelShort)}</text>
            <text x="${(vbW - 18).toFixed(1)}" y="18.2" text-anchor="end" font-size="8.2" font-weight="900" fill="${riskAlert ? '#ff6b86' : '#fff'}">${esc(String(risk.value))}<tspan font-size="5.4" fill="rgba(255,255,255,.55)"> / ${esc(String(risk.max))}</tspan></text>
            <rect x="${(vbW - 146).toFixed(1)}" y="21.6" width="126" height="4.6" rx="2.3" fill="rgba(255,255,255,.12)"/>
            <rect x="${(vbW - 146).toFixed(1)}" y="21.6" width="${(126 * riskPct / 100).toFixed(1)}" height="4.6" rx="2.3" fill="url(#hm-risk-fill)">${riskAlert ? '<animate attributeName="opacity" values="1;.55;1" dur="1.15s" repeatCount="indefinite"/>' : ''}</rect>
        </g>`
        : '';
    const bannerW = Math.max(160, vbW - 170);
    const headerHtml = `<g class="hm-stage-top">
        <rect x="8" y="8" width="${bannerW.toFixed(1)}" height="24" rx="7" fill="rgba(22,8,15,.9)" stroke="${firstPeek ? 'rgba(255,80,120,.8)' : 'rgba(255,255,255,.14)'}" stroke-width="${firstPeek ? '1' : '0.7'}" ${firstPeek ? 'filter="url(#hm-glow)"' : ''}/>
        <text x="16" y="17.2" font-size="6" font-weight="800" letter-spacing="0.8" fill="${firstPeek ? '#ff7d9d' : 'rgba(255,220,235,.6)'}">${firstPeek ? 'LIVE · 地图演绎' : 'MAP STAGE'}</text>
        <text x="16" y="27.4" font-size="7.4" font-weight="800" fill="${firstPeek ? '#fff2f6' : 'rgba(255,255,255,.82)'}">${esc(alertShort)}</text>
        ${riskPanelHtml}
    </g>`;
    const captionText = clampStageText(state && (state.mapCaption || state.stageBeat) ? (state.mapCaption || state.stageBeat) : (firstPeek
        ? `${firstPeek.whoNames} 屏住呼吸贴在${firstPeek.p.name}外，${firstPeek.toRoom.name}里的两人还没发现……`
        : `${curText}。${riskVal != null ? risk.label + ' ' + riskVal + '/' + risk.max + '，' : ''}先看看谁在哪个房间，再决定下一步。`), 52);
    const captionHtml = `<g class="hm-stage-caption">
        <rect x="8" y="${(TOP + vbH + 5).toFixed(1)}" width="${(vbW - 16).toFixed(1)}" height="20" rx="6" fill="rgba(9,8,14,.92)" stroke="${firstPeek ? 'rgba(255,120,155,.45)' : 'rgba(255,255,255,.14)'}" stroke-width="0.7"/>
        <text x="16" y="${(TOP + vbH + 14.6).toFixed(1)}" font-size="5.5" font-weight="800" letter-spacing="0.6" fill="#ff8fb2">🎬 此刻</text>
        <text x="46" y="${(TOP + vbH + 18).toFixed(1)}" font-size="6.9" font-weight="600" fill="#fff3f7">${esc(captionText)}</text>
    </g>`;
    return `<div class="mari-hm-card" data-hm-chat="${esc(chatId)}">
        <div class="mari-hm-head"><b>🏠 ${esc(cfg.title)}</b><span>${esc(cfg.subtitle)}</span><button type="button" class="mari-hm-fullbtn" data-hm-fullscreen-btn="1" title="占满屏幕 / 还原（Esc 退出）">⛶</button></div>
        <div class="mari-hm-stage">
        <svg class="mari-hm-svg" viewBox="0 0 ${vbW} ${totalH}" style="aspect-ratio:${vbW} / ${totalH}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(cfg.title)}：${esc(curText)}">
            <defs>
                <radialGradient id="hm-stage-bg" cx="50%" cy="42%" r="75%">
                    <stop offset="0%" stop-color="rgba(44,28,54,.96)"/>
                    <stop offset="55%" stop-color="rgba(20,17,30,.98)"/>
                    <stop offset="100%" stop-color="rgba(8,8,14,1)"/>
                </radialGradient>
                <linearGradient id="hm-cone" x1="0" y1="1" x2="0" y2="0">
                    <stop offset="0%" stop-color="rgba(255,80,130,.62)"/>
                    <stop offset="65%" stop-color="rgba(255,110,160,.18)"/>
                    <stop offset="100%" stop-color="rgba(255,130,170,.02)"/>
                </linearGradient>
                <linearGradient id="hm-risk-fill" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#ffb347"/>
                    <stop offset="55%" stop-color="#ff5f7e"/>
                    <stop offset="100%" stop-color="#ff2d55"/>
                </linearGradient>
                <pattern id="hm-frost" width="4" height="4" patternUnits="userSpaceOnUse">
                    <rect width="4" height="4" fill="rgba(210,240,255,.05)"/>
                    <path d="M0 4 L4 0" stroke="rgba(225,248,255,.5)" stroke-width="0.8"/>
                    <circle cx="1" cy="1" r="0.5" fill="rgba(255,255,255,.55)"/>
                </pattern>
                <pattern id="hm-grid" width="14" height="14" patternUnits="userSpaceOnUse">
                    <path d="M14 0 L0 0 0 14" fill="none" stroke="rgba(255,255,255,.035)" stroke-width="0.6"/>
                </pattern>
                <filter id="hm-blur" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="1.6"/>
                </filter>
                <filter id="hm-glow" x="-40%" y="-40%" width="180%" height="180%">
                    <feGaussianBlur stdDeviation="2.2" result="b"/>
                    <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
                </filter>
                <filter id="hm-shadow" x="-30%" y="-30%" width="160%" height="160%">
                    <feDropShadow dx="0" dy="1.2" stdDeviation="1.4" flood-color="rgba(0,0,0,.7)"/>
                </filter>
                <marker id="hm-arrow" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                    <path d="M0 0 L8 4 L0 8 Z" fill="#ffb15c"/>
                </marker>
            </defs>
            <rect x="0" y="0" width="${vbW}" height="${totalH}" rx="11" fill="url(#hm-stage-bg)"/>
            <rect x="0" y="0" width="${vbW}" height="${totalH}" rx="11" fill="url(#hm-grid)"/>
            <rect x="0.6" y="0.6" width="${vbW - 1.2}" height="${totalH - 1.2}" rx="10.5" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="1"/>
            ${headerHtml}
            <g transform="translate(0,${TOP})">
                ${roomsHtml}
                ${peeksHtml}
                ${stageFxHtml}
            </g>
            ${captionHtml}
        </svg>
        </div>
        <div class="mari-hm-foot">
            <span>📍 ${esc(locText)}</span>
            ${peekList.length ? `<span style="color:#ff9dbd">👁 ${esc(peekList.map(p => `${p.who || '有人'}·${p.peepName || '窥视'}`).join(' / '))}</span>` : ''}
            <em>半景 ${halfCount} 间</em>
            ${cfg.storyInject.enabled ? `<button type="button" class="mari-hm-inject-btn" data-mari-hudmap-inject="1">🎬 ${esc(cfg.storyInject.buttonLabel)}</button>` : ''}
        </div>
        <div class="mari-hm-resize" data-hm-resize="1" title="按住拖动调整户型图大小；点右上角 ⛶ 占满屏幕" aria-label="拖动调整户型图大小"></div>
    </div>`;
}

function viewLabel(v) {
    return ({ open: '可见', ajar: '门缝半掩', frosted: '磨砂玻璃', half: '半开', curtain: '拉了一半窗帘', dark: '熄灯', full: '清楚可见', partial: '只看得到局部', silhouette: '只有剪影', sound_only: '只听得到声音', none: '不可见' })[v] || v;
}
