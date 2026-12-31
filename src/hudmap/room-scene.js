// 房间 id / 名称 → 标准 3D 场景与舞台锚点键。
// 世界生成或旧版自定义户型常把房间起成 master / master_bath / 峰儿房间 等，
// 只有统一解析到这里，主卧才会命中带床的 parents 配方与床/床头柜锚点。
const SCENE_BY_ID = {
    parents: 'parents', parent: 'parents', master: 'parents', master_bedroom: 'parents',
    masterbedroom: 'parents', mainbedroom: 'parents', primarybedroom: 'parents',
    cloak: 'cloak', cloakroom: 'cloak', wardrobe: 'cloak',
    bath: 'bath', masterbath: 'bath', master_bath: 'bath', masterbathroom: 'bath', ensuite: 'bath',
    study: 'study', office: 'study', library: 'study',
    mine: 'mine', myroom: 'mine', bedroom: 'mine', kidroom: 'mine', childroom: 'mine', children: 'mine',
    balcony: 'balcony', backporch: 'balcony', porch: 'balcony', terrace: 'balcony',
    hall: 'hall', corridor: 'hall', hallway: 'hall',
    entry: 'entry', entrance: 'entry', foyer: 'entry',
    toilet: 'toilet', guest_bath: 'toilet', guestbath: 'toilet', guestbathroom: 'toilet', wc: 'toilet', restroom: 'toilet',
    kitchen: 'kitchen',
    dining: 'dining', diningroom: 'dining',
    living: 'living', livingroom: 'living', lounge: 'living',
    guest: 'mine', guestroom: 'mine',
    storage: 'storage', storeroom: 'storage',
    laundry: 'laundry', utility: 'laundry',
    den: 'den', theater: 'den', cinema: 'den', media: 'den',
    maid: 'maid', maidroom: 'maid',
    garage: 'garage',
    outside: 'outside', market: 'outside', tree: 'outside', street: 'outside', yard: 'outside',
    stairs: 'stairs', staircase: 'stairs', stair: 'stairs',
};

const SCENE_BY_NAME = [
    [/主卧|父母卧室|母亲卧室|爸妈卧室|父母房|主卧室/, 'parents'],
    [/主卫|主浴室|主人浴室/, 'bath'],
    [/客卫|公共卫生间|卫生间|厕所|马桶/, 'toilet'],
    [/峰儿房间|我的卧室|我的房间|次卧|儿童房|孩子房/, 'mine'],
    [/客房|客卧/, 'mine'],
    [/衣帽间|更衣室|衣柜间/, 'cloak'],
    [/书房|办公房/, 'study'],
    [/厨房/, 'kitchen'],
    [/餐厅|饭厅/, 'dining'],
    [/客厅|起居室/, 'living'],
    [/阳台|露台/, 'balcony'],
    [/后廊|后院/, 'balcony'],
    [/走廊|过道/, 'hall'],
    [/玄关|门厅|入户/, 'entry'],
    [/储物间|储藏间|杂物间/, 'storage'],
    [/洗衣房/, 'laundry'],
    [/影音室|视听室|放映室/, 'den'],
    [/佣人房|保姆房|阿姨房/, 'maid'],
    [/车库|工具间/, 'garage'],
    [/楼梯|梯间/, 'stairs'],
    [/楼下|夜市|老槐|街|院子|户外/, 'outside'],
];

export function roomSceneKey(room) {
    if (!room) return 'default';
    const id = String(room.id || '').trim().toLowerCase();
    const scene = String(room.scene || '').trim().toLowerCase();
    for (const cand of [scene, id]) {
        if (cand && SCENE_BY_ID[cand]) return SCENE_BY_ID[cand];
    }
    const text = `${room.id || ''} ${room.name || ''}`;
    for (const [re, key] of SCENE_BY_NAME) {
        if (re.test(text)) return key;
    }
    if (scene && scene !== 'default' && scene !== 'auto') return scene;
    return id || 'default';
}