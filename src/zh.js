// 界面上看到什么统一由这里翻译：状态/数据里存的值可能还是英文（兼容旧存档），显示一律转中文。
const pick = (map, value, fallback = '—') => {
    const key = String(value == null ? '' : value).trim();
    if (!key) return fallback;
    return map[key] ?? map[key.toLowerCase()] ?? key;
};

const TONE = { heroic: '英雄冒险', dark: '黑暗', cozy: '温馨', comedy: '喜剧', mystery: '悬疑', epic: '宏大史诗', romantic: '浪漫' };
const DIFFICULTY = { easy: '简单', normal: '普通', hard: '困难', lethal: '致命' };
const STATE = { exploration: '探索', dialogue: '对话', combat: '战斗', travel_rest: '行进休整' };
const WEATHER = {
    clear: '晴朗', sunny: '晴朗', cloudy: '多云', overcast: '阴天', rain: '下雨', rainy: '下雨',
    storm: '暴风雨', stormy: '暴风雨', snow: '下雪', snowy: '下雪', fog: '起雾', foggy: '起雾',
    windy: '大风', mist: '薄雾', thunderstorm: '雷暴',
};
const ATTR = { STR: '力量', DEX: '敏捷', CON: '体质', INT: '智力', WIS: '感知', CHA: '魅力' };
const POOL = { hp: '生命', stamina: '体力', mana: '法力', mp: '法力' };
const CONDITION = {
    poisoned: '中毒', stunned: '眩晕', prone: '倒地', blinded: '致盲',
    charmed: '魅惑', frightened: '恐惧', exhausted: '力竭', wounded: '受伤',
};
const LOG_TYPE = {
    world: '世界', mode: '模式', roster: '名单', ruleset: '规则集', checkpoint: '检查点', dice: '掷骰',
    sheet: '角色', state: '状态', reputation: '声望', party: '队伍', map: '地图', clock: '时钟',
    choices: '选项', qte: '限时反应', session: '场次', inventory: '物品', whisper: '私语',
    tag: '标签', refused: '被拒绝', story: '剧情', director: '导演', stage: '舞台', battle: '战斗',
};
const RULESET_NAME = { "Marinara's own rules": 'Marinara 自定规则', 'Marinara d20 Core': 'Marinara d20 核心规则' };
const CHECKPOINT_LABEL = { 'Manual checkpoint': '手动检查点', 'World created': '创建世界', 'Session end': '场次结束' };
const MODE = { conversation: '已关闭', roleplay: '扮演', game: '主持' };

export const zhTone = v => pick(TONE, v);
export const zhDifficulty = v => pick(DIFFICULTY, v, '普通');
export const zhState = v => pick(STATE, v, '探索');
export const zhWeather = v => pick(WEATHER, v);
export const zhAttr = v => pick(ATTR, v);
export const zhPool = v => pick(POOL, v);
export const zhCondition = v => pick(CONDITION, v);
export const zhLogType = v => pick(LOG_TYPE, v);
export const zhMode = v => pick(MODE, v, '已关闭');
export const zhSide = v => (String(v).toLowerCase() === 'right' ? '右侧' : '左侧');
export const zhStyle = v => (String(v).toLowerCase() === 'random' ? '随机事件' : String(v).toLowerCase() === 'natural' ? '自然推进' : pick({}, v, '未启用'));
export const zhCheckpointLabel = v => CHECKPOINT_LABEL[v] ?? pick({}, v);
export const zhRulesetName = v => RULESET_NAME[v] ?? pick({}, v);
