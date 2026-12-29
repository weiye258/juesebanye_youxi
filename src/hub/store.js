// 秘语 Hub · 存储层（localStorage 封装，容错 + 版本号；storage 可注入以便单测）
import { cleanScene, cleanPhrase } from './catalog.js';
import { DEFAULT_HUB_RULES_PROMPT } from './tag.js';

export const STORE_KEY = 'yyhub_v1';
export const SCHEMA_VERSION = 1;

export function emptyChatBucket() {
    return { activeChar: '', activeSceneId: '', profiles: {}, reviews: [] };
}

export function defaultData() {
    return {
        v: SCHEMA_VERSION,
        settings: { enabled: true, syncToAI: true, hideTags: true, rulesPrompt: DEFAULT_HUB_RULES_PROMPT },
        scenes: [],
        phrases: [],
        chats: {},
    };
}

function isObj(v) {
    return !!v && typeof v === 'object' && !Array.isArray(v);
}

/**
 * 把任意来源（localStorage 旧数据 / 导入文件）净化成可用数据；缺字段补默认，坏条目丢弃。
 */
export function normalizeData(raw) {
    const d = defaultData();
    if (!isObj(raw)) return d;

    const s = isObj(raw.settings) ? raw.settings : {};
    d.settings.enabled = s.enabled !== false;
    d.settings.syncToAI = s.syncToAI !== false;
    d.settings.hideTags = s.hideTags !== false;
    d.settings.rulesPrompt = (typeof s.rulesPrompt === 'string' && s.rulesPrompt.trim()) ? s.rulesPrompt : DEFAULT_HUB_RULES_PROMPT;

    d.scenes = Array.isArray(raw.scenes) ? raw.scenes.map(cleanScene).filter(Boolean) : [];
    d.phrases = Array.isArray(raw.phrases) ? raw.phrases.map(cleanPhrase).filter(Boolean) : [];

    const chats = isObj(raw.chats) ? raw.chats : {};
    for (const key of Object.keys(chats)) {
        const b = chats[key];
        if (!isObj(b)) continue;
        d.chats[key] = {
            activeChar: String(b.activeChar || '').slice(0, 24),
            activeSceneId: String(b.activeSceneId || '').slice(0, 40),
            profiles: isObj(b.profiles) ? b.profiles : {},
            reviews: Array.isArray(b.reviews) ? b.reviews.filter(r => isObj(r) && typeof r.id === 'string').slice(-200) : [],
        };
    }
    return d;
}

export function createStore(storage, key = STORE_KEY) {
    return {
        key,
        read() {
            if (!storage) return defaultData();
            let txt = null;
            try { txt = storage.getItem(key); } catch (_) { txt = null; }
            if (!txt) return defaultData();
            try {
                return normalizeData(JSON.parse(txt));
            } catch (_) {
                // 坏数据不静默丢弃：另存一份原文，再从空数据开始
                try { storage.setItem(key + '_corrupt', txt); } catch (__) { /* ignore */ }
                return defaultData();
            }
        },
        write(data) {
            if (!storage) return false;
            try {
                storage.setItem(key, JSON.stringify(data));
                return true;
            } catch (_) {
                return false;
            }
        },
    };
}
