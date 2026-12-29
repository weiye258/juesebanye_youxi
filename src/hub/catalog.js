// 秘语 Hub · 情景卡与意图短语目录（内置常量 + 清洗函数，纯函数）
export const DEFAULT_SCENES = [
    {
        id: 'scene_study', icon: '🌙', title: '深夜书房 · 独处',
        place: '书房', time: '深夜', atmo: '只开一盏台灯，门虚掩着', start: '空气很安静，彼此都能听见呼吸',
        builtin: true,
    },
    {
        id: 'scene_hotel', icon: '🏨', title: '出差合住 · 一室',
        place: '旅馆房间', time: '夜里', atmo: '只有一张大床，窗外在下雨', start: '刚洗完澡，头发还湿着',
        builtin: true,
    },
    {
        id: 'scene_corridor', icon: '🌧️', title: '雨后回廊',
        place: '老宅回廊', time: '雨后黄昏', atmo: '空气潮湿，四下无人', start: '并肩躲雨，距离很近',
        builtin: true,
    },
];

export const DEFAULT_PHRASES = [
    { id: 'ph_approach', icon: '➜', label: '靠近一步', text: '我往{{char}}身边靠近了一步，声音压低。', builtin: true },
    { id: 'ph_flirt', icon: '💫', label: '撩拨', text: '我看着{{char}}，故意用带笑的语气撩拨了一句。', builtin: true },
    { id: 'ph_probe', icon: '🤚', label: '试探触碰', text: '我试探着碰了碰{{char}}的手，看{{char}}的反应。', builtin: true },
    { id: 'ph_whisper', icon: '🤫', label: '耳语', text: '我凑到{{char}}耳边，轻声说了一句只有{{char}}听得见的话。', builtin: true },
    { id: 'ph_give', icon: '🤝', label: '递东西', text: '我把手里的东西递给{{char}}，指尖短暂相触。', builtin: true },
    { id: 'ph_praise', icon: '✨', label: '夸赞', text: '我认真地看着{{char}}，夸了一句。', builtin: true },
    { id: 'ph_gaze', icon: '👁️', label: '沉默注视', text: '我没有说话，只是静静看着{{char}}。', builtin: true },
    { id: 'ph_stepback', icon: '↩️', label: '退开半步', text: '我后退半步，和{{char}}拉开了一点距离。', builtin: true },
];

function str(v, max) {
    return String(v ?? '').replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}

export function cleanScene(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const title = str(raw.title, 30);
    if (!title) return null;
    return {
        id: str(raw.id, 40) || '',
        icon: str(raw.icon, 4) || '🎬',
        title,
        place: str(raw.place, 24) || '未定地点',
        time: str(raw.time, 24) || '未定时间',
        atmo: str(raw.atmo, 80),
        start: str(raw.start, 80),
        builtin: false,
    };
}

export function cleanPhrase(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const text = str(raw.text, 160);
    if (!text) return null;
    return {
        id: str(raw.id, 40) || '',
        icon: str(raw.icon, 4) || '💬',
        label: str(raw.label, 16) || text.slice(0, 10),
        text,
        builtin: false,
    };
}

/** 把 `{{char}}` 换成当前角色名 */
export function resolveTemplate(text, charName) {
    return String(text ?? '').replace(/\{\{\s*char\s*\}\}/gi, charName || '对方');
}

/** 情景卡的一行摘要：`深夜书房 · 独处（书房／深夜；只开一盏台灯，门虚掩着；空气很安静）` */
export function sceneText(scene) {
    if (!scene) return '';
    const bits = [scene.place, scene.time].filter(Boolean).join('／');
    const extra = [scene.atmo, scene.start].filter(Boolean).join('；');
    const inner = [bits, extra].filter(Boolean).join('；');
    return inner ? `${scene.title}（${inner}）` : scene.title;
}

export { str as cleanFieldText };
