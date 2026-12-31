// 场景舞台：每个大众场景的家具遮挡矩形、双人藏身位、前景观察位与普通站位点（0~1 相对房间坐标）
// 这些数据存进 homeMapConfig.sceneStages，可编辑；服务端 perception 用同一份配置计算站位与视野遮挡。
// cover.kind 与 server-plugin/engine/perception.js 的遮挡语义一致：sofa / blanket / glass / wardrobe / furniture。

const rect = (rx, ry, rw, rh) => [rx, ry, rw, rh];
const cover = (id, name, kind, r, level, visClarity, partsVisible, partsHidden, text) => ({
    id, name, kind, rect: r, level, visClarity, partsVisible, partsHidden, text,
});

export const DEFAULT_SCENE_STAGES = {
    living: {
        covers: [
            cover('sofa_main', '沙发靠背', 'sofa', rect(0.18, 0.79, 0.32, 0.13), 'partial', 0.5, ['头部', '肩膀'], ['腰部以下', '手部'], '沙发靠背挡住腰部以下，只露出头和肩膀'),
            cover('sofa_side', '侧沙发靠背', 'sofa', rect(0.055, 0.26, 0.125, 0.44), 'partial', 0.5, ['头部', '肩膀'], ['腰部以下', '手部'], '侧沙发靠背挡住腰部以下，只露出头和肩膀'),
            cover('chair', '单人椅', 'furniture', rect(0.65, 0.13, 0.13, 0.17), 'partial', 0.55, ['头部', '上半身'], ['腰部以下'], '单人椅挡住下半身，只露出上半身'),
            cover('coffee_table', '茶几', 'furniture', rect(0.30, 0.46, 0.21, 0.14), 'partial', 0.6, ['头部', '肩膀'], ['腿部'], '茶几和桌沿挡住腿部，只露出上半身'),
        ],
        pair: { rx: 0.34, ry: 0.775, cover: 'sofa_main' },       // 双人贴在长沙发后面
        observer: { rx: 0.34, ry: 0.925, face: 'up' },            // 第三人站在沙发正前方居中
        spots: [
            { id: 'tv_side', label: '电视旁', rx: 0.78, ry: 0.86, zone: 'open' },
            { id: 'center', label: '茶几旁', rx: 0.57, ry: 0.69, zone: 'open' },
            { id: 'north', label: '客厅上侧', rx: 0.55, ry: 0.32, zone: 'open' },
            { id: 'chair_back', label: '单人椅后', rx: 0.70, ry: 0.115, cover: 'chair', zone: 'behind' },
            { id: 'side_sofa_back', label: '侧沙发后', rx: 0.195, ry: 0.48, cover: 'sofa_side', zone: 'behind' },
            { id: 'south_east', label: '客厅右下角', rx: 0.82, ry: 0.66, zone: 'open' },
        ],
    },
    parents: {
        covers: [
            cover('bed', '床上的毛毯与床沿', 'blanket', rect(0.06, 0.24, 0.34, 0.36), 'partial', 0.45, ['头部', '肩膀'], ['胸部以下'], '床上的毛毯盖到胸口，只露出头和肩，身体以下被毛毯和床沿挡住'),
            cover('wardrobe', '衣柜门', 'wardrobe', rect(0.74, 0.16, 0.16, 0.42), 'partial', 0.45, ['半身'], ['另一半身体'], '衣柜门只留出半个身位，只看到半个身子'),
            cover('nightstand', '床头柜', 'furniture', rect(0.05, 0.68, 0.12, 0.16), 'partial', 0.6, ['头部', '上半身'], ['腿部'], '床头柜挡住腿部，只露出上半身'),
        ],
        pair: { rx: 0.23, ry: 0.45, cover: 'bed' },
        observer: { rx: 0.55, ry: 0.64, face: 'left' },
        spots: [
            { id: 'aisle', label: '床边过道', rx: 0.55, ry: 0.40, zone: 'open' },
            { id: 'door_side', label: '卧室门口', rx: 0.66, ry: 0.78, zone: 'open' },
            { id: 'bed_foot', label: '床尾', rx: 0.23, ry: 0.74, zone: 'open' },
            { id: 'window_side', label: '窗边', rx: 0.60, ry: 0.22, zone: 'open' },
            { id: 'wardrobe_back', label: '衣柜后', rx: 0.82, ry: 0.66, cover: 'wardrobe', zone: 'behind' },
        ],
    },
    mine: {
        covers: [
            cover('bed', '床上的毛毯与床沿', 'blanket', rect(0.06, 0.26, 0.30, 0.34), 'partial', 0.45, ['头部', '肩膀'], ['胸部以下'], '床上的毛毯盖到胸口，只露出头和肩，身体以下被毛毯和床沿挡住'),
            cover('desk', '书桌', 'furniture', rect(0.68, 0.18, 0.22, 0.16), 'partial', 0.55, ['头部', '上半身'], ['桌下', '腿部'], '书桌挡住桌下的腿和身体，只露出上半身'),
            cover('wardrobe', '衣柜门', 'wardrobe', rect(0.74, 0.52, 0.14, 0.24), 'partial', 0.45, ['半身'], ['另一半身体'], '衣柜门只留出半个身位，只看到半个身子'),
        ],
        pair: { rx: 0.21, ry: 0.46, cover: 'bed' },
        observer: { rx: 0.52, ry: 0.68, face: 'left' },
        spots: [
            { id: 'center', label: '房间中央', rx: 0.52, ry: 0.48, zone: 'open' },
            { id: 'door_side', label: '卧室门口', rx: 0.60, ry: 0.78, zone: 'open' },
            { id: 'bed_foot', label: '床尾', rx: 0.24, ry: 0.74, zone: 'open' },
            { id: 'desk_side', label: '书桌旁', rx: 0.62, ry: 0.28, zone: 'open' },
            { id: 'wardrobe_back', label: '衣柜旁', rx: 0.84, ry: 0.86, cover: 'wardrobe', zone: 'behind' },
        ],
    },
    kitchen: {
        covers: [
            cover('counter_top', '灶台台面', 'furniture', rect(0.06, 0.14, 0.72, 0.12), 'partial', 0.5, ['头部', '肩膀'], ['腰部以下'], '灶台台面挡住腰部以下，只露出头和肩'),
            cover('counter_left', '灶台台面', 'furniture', rect(0.06, 0.26, 0.10, 0.48), 'partial', 0.5, ['头部', '肩膀'], ['腰部以下'], '灶台台面挡住腰部以下，只露出头和肩'),
            cover('fridge', '冰箱', 'wardrobe', rect(0.64, 0.20, 0.14, 0.26), 'partial', 0.5, ['头部', '肩膀'], ['腰部以下'], '冰箱挡住半个身子，只露出头和肩膀'),
            cover('island', '中岛台面', 'furniture', rect(0.32, 0.36, 0.24, 0.16), 'partial', 0.5, ['头部', '肩膀'], ['腰部以下'], '中岛台面挡住腰部以下，只露出头和肩'),
        ],
        pair: { rx: 0.44, ry: 0.335, cover: 'island' },
        observer: { rx: 0.44, ry: 0.64, face: 'up' },
        spots: [
            { id: 'door_side', label: '厨房门口', rx: 0.26, ry: 0.68, zone: 'open' },
            { id: 'right_floor', label: '右侧过道', rx: 0.62, ry: 0.72, zone: 'open' },
            { id: 'fridge_side', label: '冰箱旁', rx: 0.84, ry: 0.62, zone: 'open' },
            { id: 'left_floor', label: '水槽旁', rx: 0.26, ry: 0.42, zone: 'open' },
            { id: 'south', label: '操作台前', rx: 0.54, ry: 0.82, zone: 'open' },
        ],
    },
    dining: {
        covers: [
            cover('table', '餐桌', 'furniture', rect(0.24, 0.38, 0.36, 0.30), 'partial', 0.55, ['头部', '上半身'], ['桌下', '腿部'], '餐桌挡住桌下的腿和身体，只露出上半身'),
            cover('sideboard', '餐边柜', 'wardrobe', rect(0.78, 0.22, 0.16, 0.40), 'partial', 0.45, ['半身'], ['另一半身体'], '餐边柜挡住半个身位，只看到半个身子'),
        ],
        pair: { rx: 0.42, ry: 0.47, cover: 'table' },
        observer: { rx: 0.42, ry: 0.84, face: 'up' },
        spots: [
            { id: 'left_floor', label: '餐厅左侧', rx: 0.26, ry: 0.82, zone: 'open' },
            { id: 'right_floor', label: '餐厅右侧', rx: 0.58, ry: 0.82, zone: 'open' },
            { id: 'sideboard_side', label: '餐边柜旁', rx: 0.86, ry: 0.74, zone: 'open' },
            { id: 'north', label: '餐厅上侧', rx: 0.54, ry: 0.24, zone: 'open' },
            { id: 'west', label: '餐桌左侧', rx: 0.18, ry: 0.52, zone: 'open' },
        ],
    },
    study: {
        covers: [
            cover('desk_upper', '书桌', 'furniture', rect(0.06, 0.12, 0.50, 0.14), 'partial', 0.55, ['头部', '上半身'], ['桌下', '腿部'], '书桌挡住桌下的腿和身体，只露出上半身'),
            cover('bookshelf', '书架', 'wardrobe', rect(0.78, 0.20, 0.14, 0.36), 'partial', 0.45, ['半身'], ['另一半身体'], '书架挡住半个身位，只看到半个身子'),
        ],
        pair: { rx: 0.31, ry: 0.22, cover: 'desk_upper' },
        observer: { rx: 0.48, ry: 0.50, face: 'up' },
        spots: [
            { id: 'center', label: '书房中央', rx: 0.52, ry: 0.48, zone: 'open' },
            { id: 'door_side', label: '书房门口', rx: 0.58, ry: 0.76, zone: 'open' },
            { id: 'left_floor', label: '窗边', rx: 0.22, ry: 0.70, zone: 'open' },
            { id: 'table_side', label: '茶几旁', rx: 0.36, ry: 0.68, zone: 'open' },
            { id: 'shelf_back', label: '书架后', rx: 0.88, ry: 0.74, cover: 'bookshelf', zone: 'behind' },
        ],
    },
    bath: {
        covers: [
            cover('shower_glass', '磨砂玻璃', 'glass', rect(0.62, 0.14, 0.28, 0.52), 'blurred', 0.25, ['轮廓', '姿态'], ['五官', '表情', '细节'], '隔着磨砂玻璃只能看到模糊的轮廓和移动的色块，看不清脸和具体动作'),
            cover('bathtub', '浴缸边沿', 'furniture', rect(0.06, 0.44, 0.38, 0.28), 'partial', 0.5, ['头部', '肩膀'], ['腰部以下'], '浴缸边沿挡住腰部以下，只露出头和肩膀'),
        ],
        pair: { rx: 0.76, ry: 0.40, cover: 'shower_glass' },
        observer: { rx: 0.48, ry: 0.58, face: 'right' },
        spots: [
            { id: 'sink_side', label: '洗手台旁', rx: 0.30, ry: 0.40, zone: 'open' },
            { id: 'center', label: '浴室中央', rx: 0.50, ry: 0.74, zone: 'open' },
            { id: 'door_side', label: '浴室门口', rx: 0.30, ry: 0.84, zone: 'open' },
            { id: 'tub_side', label: '浴缸旁', rx: 0.44, ry: 0.66, zone: 'open' },
            { id: 'shower_front', label: '淋浴房前', rx: 0.60, ry: 0.80, zone: 'open' },
        ],
    },
    toilet: {
        covers: [
            cover('partition', '隔断柜', 'furniture', rect(0.66, 0.58, 0.24, 0.16), 'partial', 0.55, ['头部', '肩膀'], ['腰部以下'], '隔断柜挡住腰部以下，只露出头和肩膀'),
            cover('sink', '洗手台', 'furniture', rect(0.70, 0.26, 0.20, 0.14), 'partial', 0.55, ['头部', '肩膀'], ['腰部以下'], '洗手台挡住腰部以下，只露出头和肩'),
        ],
        pair: { rx: 0.78, ry: 0.565, cover: 'partition' },
        observer: { rx: 0.78, ry: 0.82, face: 'up' },
        spots: [
            { id: 'center', label: '客卫中央', rx: 0.34, ry: 0.62, zone: 'open' },
            { id: 'door_side', label: '客卫门口', rx: 0.34, ry: 0.84, zone: 'open' },
            { id: 'toilet_side', label: '马桶旁', rx: 0.32, ry: 0.44, zone: 'open' },
            { id: 'left_corner', label: '角落', rx: 0.22, ry: 0.72, zone: 'open' },
            { id: 'sink_side', label: '洗手台旁', rx: 0.52, ry: 0.36, zone: 'open' },
        ],
    },
    entry: {
        covers: [
            cover('shoe_cabinet', '鞋柜', 'furniture', rect(0.06, 0.16, 0.48, 0.13), 'partial', 0.55, ['头部', '肩膀'], ['腰部以下'], '鞋柜挡住腰部以下，只露出头和肩膀'),
            cover('bench', '换鞋凳', 'furniture', rect(0.68, 0.40, 0.22, 0.22), 'partial', 0.6, ['头部', '上半身'], ['腿部'], '换鞋凳挡住腿部，只露出上半身'),
        ],
        pair: { rx: 0.30, ry: 0.225, cover: 'shoe_cabinet' },
        observer: { rx: 0.30, ry: 0.42, face: 'up' },
        spots: [
            { id: 'hall_side', label: '玄关过道', rx: 0.56, ry: 0.64, zone: 'open' },
            { id: 'mat', label: '地垫旁', rx: 0.38, ry: 0.78, zone: 'open' },
            { id: 'bench_side', label: '换鞋凳旁', rx: 0.80, ry: 0.78, zone: 'open' },
            { id: 'center', label: '玄关中央', rx: 0.56, ry: 0.40, zone: 'open' },
            { id: 'north_east', label: '门口右侧', rx: 0.78, ry: 0.28, zone: 'open' },
        ],
    },
    balcony: {
        covers: [
            cover('cabinet', '阳台柜', 'furniture', rect(0.14, 0.14, 0.22, 0.18), 'partial', 0.5, ['头部', '肩膀'], ['腰部以下'], '阳台柜挡住腰部以下，只露出头和肩膀'),
            cover('planter', '花箱', 'furniture', rect(0.56, 0.14, 0.22, 0.18), 'partial', 0.5, ['头部', '肩膀'], ['腰部以下'], '花箱挡住下半身，只露出头和肩膀'),
        ],
        pair: { rx: 0.25, ry: 0.23, cover: 'cabinet' },
        observer: { rx: 0.25, ry: 0.54, face: 'up' },
        spots: [
            { id: 'center', label: '阳台中央', rx: 0.50, ry: 0.58, zone: 'open' },
            { id: 'rail_side', label: '栏杆边', rx: 0.40, ry: 0.84, zone: 'open' },
            { id: 'right_floor', label: '阳台右侧', rx: 0.80, ry: 0.64, zone: 'open' },
            { id: 'planter_side', label: '花箱旁', rx: 0.62, ry: 0.42, zone: 'open' },
            { id: 'corner', label: '角落', rx: 0.86, ry: 0.85, zone: 'open' },
        ],
    },
    cloak: {
        covers: [
            cover('wardrobe_top', '衣柜门', 'wardrobe', rect(0.06, 0.12, 0.88, 0.18), 'partial', 0.45, ['半身'], ['另一半身体'], '衣柜门只留出半个身位，只看到半个身子'),
            cover('wardrobe_side', '衣柜门', 'wardrobe', rect(0.06, 0.38, 0.16, 0.48), 'partial', 0.45, ['半身'], ['另一半身体'], '衣柜门只留出半个身位，只看到半个身子'),
            cover('dress_glass', '试衣镜', 'glass', rect(0.74, 0.42, 0.16, 0.36), 'blurred', 0.25, ['轮廓', '姿态'], ['五官', '表情', '细节'], '试衣镜映出模糊的轮廓，看不清细节'),
        ],
        pair: { rx: 0.50, ry: 0.215, cover: 'wardrobe_top' },
        observer: { rx: 0.50, ry: 0.58, face: 'up' },
        spots: [
            { id: 'center', label: '衣帽间中央', rx: 0.45, ry: 0.62, zone: 'open' },
            { id: 'door_side', label: '衣帽间门口', rx: 0.50, ry: 0.86, zone: 'open' },
            { id: 'right_floor', label: '镜子旁', rx: 0.62, ry: 0.48, zone: 'open' },
            { id: 'left_back', label: '衣架间', rx: 0.28, ry: 0.72, zone: 'open' },
            { id: 'south_east', label: '右下角', rx: 0.66, ry: 0.80, zone: 'open' },
        ],
    },
    storage: {
        covers: [
            cover('shelf_top', '货架', 'furniture', rect(0.06, 0.14, 0.88, 0.14), 'partial', 0.45, ['头部', '肩膀'], ['腰部以下'], '货架挡住腰部以下，只露出头和肩膀'),
            cover('shelf_mid', '货架', 'furniture', rect(0.06, 0.36, 0.88, 0.14), 'partial', 0.45, ['头部', '肩膀'], ['腰部以下'], '货架挡住腰部以下，只露出头和肩膀'),
            cover('boxes', '纸箱堆', 'furniture', rect(0.72, 0.50, 0.20, 0.36), 'partial', 0.5, ['头部', '肩膀'], ['腰部以下'], '纸箱堆挡住下半身，只露出头和肩'),
        ],
        pair: { rx: 0.40, ry: 0.21, cover: 'shelf_top' },
        observer: { rx: 0.40, ry: 0.74, face: 'up' },
        spots: [
            { id: 'left_floor', label: '储物间左侧', rx: 0.30, ry: 0.76, zone: 'open' },
            { id: 'center', label: '储物间中央', rx: 0.55, ry: 0.76, zone: 'open' },
            { id: 'mid_floor', label: '货架间', rx: 0.30, ry: 0.54, zone: 'open' },
            { id: 'right_floor', label: '纸箱旁', rx: 0.62, ry: 0.58, zone: 'open' },
            { id: 'corner', label: '角落', rx: 0.86, ry: 0.82, zone: 'open' },
        ],
    },
    laundry: {
        covers: [
            cover('washer', '洗衣机', 'furniture', rect(0.08, 0.24, 0.22, 0.30), 'partial', 0.5, ['头部', '肩膀'], ['腰部以下'], '洗衣机挡住下半身，只露出头和肩'),
            cover('rack', '晾衣架', 'furniture', rect(0.10, 0.64, 0.80, 0.08), 'partial', 0.35, ['头部'], ['头部以下'], '晾衣架和衣物挡住头部以下，只露出头'),
        ],
        pair: { rx: 0.50, ry: 0.61, cover: 'rack' },
        observer: { rx: 0.50, ry: 0.83, face: 'up' },
        spots: [
            { id: 'center', label: '洗衣房中央', rx: 0.50, ry: 0.46, zone: 'open' },
            { id: 'left_floor', label: '水盆旁', rx: 0.30, ry: 0.84, zone: 'open' },
            { id: 'right_floor', label: '洗衣机旁', rx: 0.70, ry: 0.84, zone: 'open' },
            { id: 'right_mid', label: '烘干机旁', rx: 0.86, ry: 0.56, zone: 'open' },
            { id: 'washer_side', label: '左侧过道', rx: 0.25, ry: 0.58, zone: 'open' },
        ],
    },
    den: {
        covers: [
            cover('sofa_den', '影音沙发', 'sofa', rect(0.20, 0.42, 0.40, 0.14), 'partial', 0.5, ['头部', '肩膀'], ['腰部以下'], '影音沙发靠背挡住腰部以下，只露出头和肩膀'),
            cover('equipment', '影音设备柜', 'wardrobe', rect(0.68, 0.36, 0.22, 0.36), 'partial', 0.45, ['半身'], ['另一半身体'], '影音设备柜挡住半个身位，只看到半个身子'),
        ],
        pair: { rx: 0.30, ry: 0.41, cover: 'sofa_den' },
        observer: { rx: 0.30, ry: 0.66, face: 'up' },
        spots: [
            { id: 'center', label: '影音室中央', rx: 0.51, ry: 0.68, zone: 'open' },
            { id: 'left_floor', label: '左侧地面', rx: 0.22, ry: 0.78, zone: 'open' },
            { id: 'right_floor', label: '地毯边', rx: 0.58, ry: 0.80, zone: 'open' },
            { id: 'sofa_mid', label: '沙发旁', rx: 0.55, ry: 0.52, zone: 'open' },
            { id: 'screen_side', label: '幕布旁', rx: 0.60, ry: 0.26, zone: 'open' },
        ],
    },
    garage: {
        covers: [
            cover('car', '车体', 'furniture', rect(0.10, 0.40, 0.58, 0.44), 'partial', 0.5, ['头部', '上半身'], ['腰部以下'], '车体挡住车门旁的人下半身'),
            cover('tool_shelf', '工具架', 'wardrobe', rect(0.76, 0.18, 0.16, 0.48), 'partial', 0.45, ['半身'], ['另一半身体'], '工具架挡住半个身位，只看到半个身子'),
        ],
        pair: { rx: 0.39, ry: 0.385, cover: 'car' },
        observer: { rx: 0.39, ry: 0.88, face: 'up' },
        spots: [
            { id: 'tool_side', label: '工具架旁', rx: 0.78, ry: 0.74, zone: 'open' },
            { id: 'left_floor', label: '车库左侧', rx: 0.20, ry: 0.88, zone: 'open' },
            { id: 'right_mid', label: '车头旁', rx: 0.66, ry: 0.70, zone: 'open' },
            { id: 'north', label: '车库后侧', rx: 0.30, ry: 0.30, zone: 'open' },
            { id: 'south_east', label: '卷帘门侧', rx: 0.78, ry: 0.88, zone: 'open' },
        ],
    },
    hall: {
        covers: [],
        pair: null,
        observer: null,
        spots: [
            { id: 'hall_left', label: '走廊左段', rx: 0.26, ry: 0.75, zone: 'open' },
            { id: 'hall_mid', label: '走廊中段', rx: 0.44, ry: 0.75, zone: 'open' },
            { id: 'hall_right', label: '走廊右段', rx: 0.62, ry: 0.75, zone: 'open' },
            { id: 'hall_far', label: '走廊尽头', rx: 0.80, ry: 0.75, zone: 'open' },
            { id: 'hall_west', label: '走廊拐角', rx: 0.12, ry: 0.75, zone: 'open' },
        ],
    },
};

const clamp01 = (v, d, lo = 0.04, hi = 0.96) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d;
};

function normSpot(raw, i, covers) {
    if (!raw || typeof raw !== 'object') return null;
    const id = String(raw.id || `spot_${i + 1}`).slice(0, 32);
    const coverId = raw.cover && covers.some(c => c.id === raw.cover) ? String(raw.cover) : '';
    return {
        id,
        label: String(raw.label || raw.name || `站位${i + 1}`).slice(0, 16),
        rx: clamp01(raw.rx, 0.5, 0.08, 0.92),
        ry: clamp01(raw.ry, 0.6, 0.12, 0.94),
        cover: coverId,
        zone: coverId ? (raw.zone === 'front' ? 'front' : 'behind') : 'open',
    };
}

export function normalizeSceneStages(raw) {
    const src = raw && typeof raw === 'object' ? raw : DEFAULT_SCENE_STAGES;
    const out = {};
    for (const key of Object.keys(src)) {
        const s = src[key];
        if (!s || typeof s !== 'object') continue;
        const covers = [];
        const seenC = new Set();
        for (const c of (Array.isArray(s.covers) ? s.covers : [])) {
            if (!c || typeof c !== 'object') continue;
            const r = Array.isArray(c.rect) ? c.rect.map(Number) : [Number(c.rx), Number(c.ry), Number(c.rw), Number(c.rh)];
            if (r.length < 4 || r.some(v => !Number.isFinite(v))) continue;
            let id = String(c.id || `cover_${covers.length + 1}`).trim().slice(0, 32);
            if (!id || seenC.has(id)) id = `cover_${covers.length + 1}`;
            seenC.add(id);
            const kind = ['sofa', 'blanket', 'glass', 'wardrobe', 'furniture'].includes(String(c.kind)) ? String(c.kind) : 'furniture';
            const level = kind === 'glass' ? 'blurred' : (['partial', 'blurred', 'silhouette'].includes(String(c.level)) ? String(c.level) : 'partial');
            covers.push({
                id,
                name: String(c.name || '遮挡物').slice(0, 20),
                kind,
                rect: [clamp01(r[0], 0.2, 0, 1), clamp01(r[1], 0.3, 0, 1), clamp01(r[2], 0.2, 0.01, 1), clamp01(r[3], 0.2, 0.01, 1)],
                level,
                visClarity: clamp01(c.visClarity, kind === 'glass' ? 0.25 : 0.5, 0, 1),
                partsVisible: Array.isArray(c.partsVisible) ? c.partsVisible.map(String).filter(Boolean).slice(0, 8) : [],
                partsHidden: Array.isArray(c.partsHidden) ? c.partsHidden.map(String).filter(Boolean).slice(0, 8) : [],
                text: String(c.text || c.note || '').slice(0, 240),
            });
        }
        const anchor = a => {
            if (!a || typeof a !== 'object') return null;
            const coverId = a.cover && seenC.has(String(a.cover)) ? String(a.cover) : '';
            return {
                rx: clamp01(a.rx, 0.5, 0.08, 0.92),
                ry: clamp01(a.ry, 0.6, 0.12, 0.94),
                cover: coverId,
                face: String(a.face || '').slice(0, 8),
            };
        };
        const spots = (Array.isArray(s.spots) ? s.spots : []).map((sp, i) => normSpot(sp, i, covers)).filter(Boolean);
        out[String(key).slice(0, 24)] = { covers, pair: anchor(s.pair), observer: anchor(s.observer), spots };
    }
    return out;
}

export function sceneStageFor(sceneStages, sceneId) {
    const map = sceneStages && typeof sceneStages === 'object' ? sceneStages : DEFAULT_SCENE_STAGES;
    const key = String(sceneId || '').trim();
    if (map[key]) return map[key];
    // 客房 / 佣人房复用 mine 布局；未知场景用通用卧室布局（不硬造遮挡）
    if (['guest', 'maid', 'child', 'bedroom'].includes(key) && map.mine) return map.mine;
    if (map.mine) return map.mine;
    return { covers: [], pair: null, observer: null, spots: [] };
}

export function coverById(stageDef, id) {
    if (!stageDef || !id) return null;
    return (stageDef.covers || []).find(c => c.id === id) || null;
}

function segRectHit(ax, ay, bx, by, r) {
    const [rx, ry, rw, rh] = r;
    let t0 = 0, t1 = 1;
    const dx = bx - ax, dy = by - ay;
    const p = [-dx, dx, -dy, dy];
    const q = [ax - rx, rx + rw - ax, ay - ry, ry + rh - ay];
    for (let i = 0; i < 4; i++) {
        if (Math.abs(p[i]) < 1e-9) {
            if (q[i] < 0) return null;
        } else {
            const t = q[i] / p[i];
            if (p[i] < 0) { if (t > t1) return null; if (t > t0) t0 = t; }
            else { if (t < t0) return null; if (t < t1) t1 = t; }
        }
    }
    return t0 <= t1 ? { t0, t1 } : null;
}

// 视线从 a 指向 b 时，哪些现场家具挡在路径上（返回按相交顺序排列的 cover 列表）
export function coversAlongRay(stageDef, a, b) {
    if (!stageDef || !a || !b) return [];
    const out = [];
    for (const c of (stageDef.covers || [])) {
        if (segRectHit(a.rx, a.ry, b.rx, b.ry, c.rect)) out.push(c);
    }
    return out;
}

// 目标位置被哪件家具遮挡：由点位自带的 cover 决定（前景观察位和普通空地不会被误判成被挡）；
// coversAlongRay 用于校验观察者→目标的视线路径是否真的穿过对应家具矩形。
export function resolveStageCover(stageDef, viewerPos, targetPos) {
    if (!stageDef || !targetPos) return null;
    return targetPos.cover ? coverById(stageDef, targetPos.cover) : null;
}

// 给同一房间的人分配站位：双人优先用 pair 藏身位，其余第一人站到 observer 前景位，再依次用普通站位点
export function assignSceneStage(sceneStages, sceneId, people, pairInfo) {
    const stageDef = sceneStageFor(sceneStages, sceneId);
    const list = Array.isArray(people) ? people.filter(Boolean) : [];
    if (!list.length) return { stageDef, placements: [] };
    const placements = list.map((p, i) => ({ index: i, name: String((p && p.name) || '').trim() }));
    const byName = name => placements.find(p => p.name === String(name || '').trim());
    let front = pairInfo && pairInfo.frontName ? byName(pairInfo.frontName) : null;
    let back = pairInfo && pairInfo.backName ? byName(pairInfo.backName) : null;
    if ((!front || !back || front === back) && placements.length >= 2) {
        front = placements[0];
        back = placements[1];
    }
    const used = new Set();
    if (stageDef.pair && front && back && front !== back) {
        const a = stageDef.pair;
        Object.assign(front, { rx: a.rx, ry: a.ry, cover: a.cover, zone: a.cover ? 'behind' : 'open', spotId: 'pair', spotLabel: '双人藏身位', pairRole: 'front', face: 'down' });
        Object.assign(back, { rx: a.rx, ry: a.ry, cover: a.cover, zone: a.cover ? 'behind' : 'open', spotId: 'pair', spotLabel: '双人藏身位', pairRole: 'back', face: 'down' });
        used.add(front.index); used.add(back.index);
    }
    const rest = placements.filter(p => !used.has(p.index));
    const spots = Array.isArray(stageDef.spots) ? stageDef.spots.slice() : [];
    let spotIdx = 0;
    if (stageDef.observer && rest.length) {
        const o = rest.shift();
        const ob = stageDef.observer;
        Object.assign(o, { rx: ob.rx, ry: ob.ry, cover: ob.cover || '', zone: 'front', spotId: 'observer', spotLabel: '前景观察位', observer: true, face: ob.face || 'up' });
    }
    for (const p of rest) {
        const sp = spots[spotIdx++ % Math.max(1, spots.length)];
        if (sp) Object.assign(p, { rx: sp.rx, ry: sp.ry, cover: sp.cover || '', zone: sp.zone || 'open', spotId: sp.id, spotLabel: sp.label, face: '' });
        else Object.assign(p, { rx: 0.18 + (p.index % 4) * 0.18, ry: 0.68 + Math.floor(p.index / 4) * 0.12, cover: '', zone: 'open', spotId: `fallback_${p.index}`, spotLabel: '普通站位', face: '' });
    }
    // 单人时直接用第一个普通站位点，避免被当成双人位
    for (const p of placements) {
        if (p.rx == null) Object.assign(p, { rx: 0.5, ry: 0.7, cover: '', zone: 'open', spotId: 'default', spotLabel: '房间中央', face: '' });
    }
    return { stageDef, placements };
}