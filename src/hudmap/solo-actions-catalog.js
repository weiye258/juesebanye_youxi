// 演员台（D:\ai\live2d-pet\actor-stage.html）动作 / 姿势库的可迁移目录。
// 全部条目都保留：底姿势状态 + 头部/上身/全身叠加动作，路径相对言渊台 3D 资源服务（8760 端口）的 models/vrm 根。
const SW = 'actions/shapeweld/';
const BASE = 'actions/';

export const SOLO_STATE_CATALOG = {
    idle:      { label: '待机',     clip: '__idle__', keywords: ['待机', 'idle'] },
    stand:     { label: '站立',     type: 'procedural', keywords: ['站', '直立'] },
    relaxed:   { label: '放松站',   clip: SW + 'Weight_Shift_Idle.vrma', keywords: ['放松', '自然站姿'] },
    crossed:   { label: '抱臂',     clip: SW + 'Arms_Crossed_Idle.vrma', keywords: ['抱臂', '抱着手臂', '抱胸', '叉手'] },
    sit:       { label: '坐',       clip: SW + 'Sitting_Idle.vrma', keywords: ['坐', '坐着', '坐姿', 'sit', 'sitting'] },
    maleIdle:  { label: '自然站',   clip: SW + 'Male_Idle.vrma', keywords: ['男站', 'natural'] },
    catwalk:   { label: '猫步站',   clip: SW + 'Catwalk_Idle.vrma', keywords: ['猫步'] },
    happyIdle: { label: '开心待机', clip: SW + 'Male_HappyIdle.vrma', keywords: ['开心待机'] },
    happySway: { label: '开心摇摆', clip: SW + 'Happy.vrma', keywords: ['开心摇摆', '摇摆'] },
    walk:      { label: '原地走',   clip: SW + 'Standard_Walk.vrma', keywords: ['原地走', '踱步', '走动'] },
};

// mask: head 头颈 / arms 手臂 / upper 上身 / full 全身；group 相同会互相淡出交接
// thenState: 播完自动切回的底姿势；lockRoot: 全身动作锁住水平位移；loop: 循环
export const SOLO_ACTION_CATALOG = {
    nod:        { label: '点头',       clip: SW + 'Nod_Yes.vrma',          mask: 'head',  group: 'head' },
    shake:      { label: '摇头',       clip: SW + 'Shake_No.vrma',         mask: 'head',  group: 'head' },
    wave:       { label: '挥手',       clip: SW + 'Wave.vrma',             mask: 'arms',  group: 'body' },
    waveBoth:   { label: '双手挥',     clip: SW + 'Wave_Both_Hands.vrma',  mask: 'arms',  group: 'body' },
    bow:        { label: '鞠躬',       clip: SW + 'Bow.vrma',              mask: 'upper', group: 'body' },
    salute:     { label: '敬礼',       clip: SW + 'Salute.vrma',           mask: 'upper', group: 'body' },
    clap:       { label: '鼓掌',       clip: SW + 'Clap.vrma',             mask: 'upper', group: 'body' },
    shrug:      { label: '耸肩',       clip: SW + 'Shrug.vrma',            mask: 'upper', group: 'body' },
    laugh:      { label: '大笑',       clip: SW + 'Laugh.vrma',            mask: 'upper', group: 'body' },
    bashful:    { label: '害羞',       clip: SW + 'Bashful.vrma',          mask: 'upper', group: 'body' },
    thinking:   { label: '思考',       clip: SW + 'Thinking.vrma',         mask: 'upper', group: 'body' },
    surprised:  { label: '惊讶',       clip: SW + 'Surprised.vrma',        mask: 'upper', group: 'body' },
    facepalm:   { label: '捂脸',       clip: SW + 'Facepalm.vrma',         mask: 'upper', group: 'body' },
    angry:      { label: '生气',       clip: BASE + 'Angry.vrma',          mask: 'upper', group: 'body' },
    blush:      { label: '脸红',       clip: BASE + 'Blush.vrma',          mask: 'upper', group: 'body' },
    clapping2:  { label: '鼓掌·基础',  clip: BASE + 'Clapping.vrma',       mask: 'upper', group: 'body' },
    goodbye:    { label: '再见',       clip: BASE + 'Goodbye.vrma',        mask: 'upper', group: 'body' },
    lookAround: { label: '张望',       clip: BASE + 'LookAround.vrma',     mask: 'upper', group: 'body' },
    relax:      { label: '伸懒腰',     clip: BASE + 'Relax.vrma',           mask: 'upper', group: 'body' },
    sad:        { label: '难过',       clip: BASE + 'Sad.vrma',            mask: 'upper', group: 'body' },
    sleepy:     { label: '困倦',       clip: BASE + 'Sleepy.vrma',         mask: 'upper', group: 'body' },
    surprised2: { label: '惊讶·基础',  clip: BASE + 'Surprised.vrma',      mask: 'upper', group: 'body' },
    thinking2:  { label: '思考·基础',  clip: BASE + 'Thinking.vrma',        mask: 'upper', group: 'body' },
    jump:       { label: '跳一下',     clip: BASE + 'Jump.vrma',            mask: 'full',  group: 'body', lockRoot: true },
    sitDown:    { label: '坐下',       clip: SW + 'Sit_Down.vrma',         mask: 'full',  group: 'body', lockRoot: true, thenState: 'sit', fadeOut: 320, keywords: ['坐下', '坐下去'] },
    backflip:   { label: '后空翻',     clip: SW + 'Backflip.vrma',         mask: 'full',  group: 'body', lockRoot: true, fadeOut: 420 },
    runFlip:    { label: '助跑空翻',   clip: SW + 'Male_Run2Flip.vrma',   mask: 'full',  group: 'body', lockRoot: true, fadeOut: 420 },
    disco:      { label: '迪斯科',     clip: SW + 'Dance_Disco.vrma',      mask: 'full',  group: 'body', lockRoot: true, fadeOut: 420 },
    hiphop:     { label: '嘻哈舞',     clip: SW + 'Dance_Hip_Hop.vrma',    mask: 'full',  group: 'body', lockRoot: true, fadeOut: 420 },
    breakdance: { label: '地板舞↻',    clip: SW + 'Male_Breakdance.vrma',  mask: 'full',  group: 'body', lockRoot: true, loop: true },
    uprock:     { label: '街舞↻',      clip: SW + 'Bboy_Uprock.vrma',       mask: 'full',  group: 'body', lockRoot: true, loop: true },
    waveDance:  { label: '波浪舞↻',    clip: SW + 'Male_WaveDance.vrma',   mask: 'full',  group: 'body', lockRoot: true, loop: true },
    samba:      { label: '桑巴↻',      clip: SW + 'samba_dancing.vrma',    mask: 'full',  group: 'body', lockRoot: true, loop: true },
};

function norm(s) { return String(s == null ? '' : s).trim().toLowerCase().replace(/[\s_\-·↻()（）]/g, ''); }

export function findSoloState(name) {
    const q = norm(name);
    if (!q) return null;
    for (const [id, def] of Object.entries(SOLO_STATE_CATALOG)) {
        if (norm(id) === q || norm(def.label) === q) return { id, def };
    }
    return null;
}

export function findSoloAction(name) {
    const q = norm(name);
    if (!q) return null;
    for (const [id, def] of Object.entries(SOLO_ACTION_CATALOG)) {
        if (norm(id) === q || norm(def.label) === q) return { id, def };
    }
    return null;
}

// 从动作文本里找最长命中的动作名 / 关键词；未命中返回空
export function resolveSoloActionText(text) {
    const raw = String(text || '').trim();
    if (!raw) return '';
    const q = norm(raw);
    let best = '', bestLen = 0;
    for (const [id, def] of Object.entries(SOLO_ACTION_CATALOG)) {
        const words = [id, def.label].concat(Array.isArray(def.keywords) ? def.keywords : []).map(norm).filter(Boolean);
        for (const w of words) {
            if (w && q.includes(w) && w.length > bestLen) { best = id; bestLen = w.length; }
        }
    }
    return best;
}

export function resolveSoloStateText(text) {
    const raw = String(text || '').trim();
    if (!raw) return '';
    const exact = findSoloState(raw);
    if (exact) return exact.id;
    const q = norm(raw);
    let best = '', bestLen = 0;
    for (const [id, def] of Object.entries(SOLO_STATE_CATALOG)) {
        const words = [def.label].concat(Array.isArray(def.keywords) ? def.keywords : []).map(norm).filter(Boolean);
        for (const w of words) {
            if (w && q.includes(w) && w.length > bestLen) { best = id; bestLen = w.length; }
        }
    }
    return best;
}

export function soloStateUrl(def, resourceBase, idleAction) {
    if (!def || !def.clip) return '';
    if (def.clip === '__idle__') return `${resourceBase}/models/vrm/${encodeURIComponent(idleAction || 'idle_loop.vrma')}`;
    return `${resourceBase}/models/vrm/${def.clip.split('/').map(encodeURIComponent).join('/')}`;
}

export function soloActionUrl(def, resourceBase) {
    if (!def || !def.clip) return '';
    return `${resourceBase}/models/vrm/${def.clip.split('/').map(encodeURIComponent).join('/')}`;
}