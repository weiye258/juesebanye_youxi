// 秘语 Hub · 领域引擎（数据读写 + 业务规则；不碰 DOM、不碰 localStorage，便于单测）
import { defaultData, emptyChatBucket, normalizeData } from './store.js';
import {
    createProfile, normalizeProfile, cleanName, applyParsedTag,
    setStat as setProfileStat, stepStat as stepProfileStat, setStage as setProfileStage,
    stepStage as stepProfileStage, addTag as addProfileTag, removeTag as removeProfileTag,
    setNote as setProfileNote, setCamp as setProfileCamp, DEFAULT_STATS,
} from './profile.js';
import {
    parseSecretTags, hasSecretTag, buildStateTag, secretRulesText, stripSecretTags,
} from './tag.js';
import {
    DEFAULT_SCENES, DEFAULT_PHRASES, cleanScene, cleanPhrase, sceneText,
} from './catalog.js';

export function reviewId(char, text) {
    const s = `${char || ''}\u0000${String(text || '').slice(0, 160)}`;
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
    return 'rv_' + h.toString(36);
}

function uid(prefix) {
    const t = Date.now().toString(36);
    const r = Math.random().toString(36).slice(2, 6);
    return `${prefix}_${t}${r}`;
}

export function createEngine({ store, now = () => Date.now() } = {}) {
    let data = store ? store.read() : defaultData();

    const persist = () => { if (store) store.write(data); };

    function bucket(chatKey) {
        const key = String(chatKey || 'default');
        if (!data.chats[key]) data.chats[key] = emptyChatBucket();
        const b = data.chats[key];
        if (!b.profiles || typeof b.profiles !== 'object') b.profiles = {};
        if (!Array.isArray(b.reviews)) b.reviews = [];
        return b;
    }

    function profileOf(chatKey, name, { create = false } = {}) {
        const n = cleanName(name);
        if (!n) return null;
        const b = bucket(chatKey);
        if (!b.profiles[n]) {
            if (!create) return null;
            b.profiles[n] = createProfile(n);
            persist();
        } else if (!b.profiles[n].name) {
            b.profiles[n] = normalizeProfile(b.profiles[n], n);
        }
        return b.profiles[n];
    }

    function saveProfile(chatKey, name, profile) {
        const b = bucket(chatKey);
        // 桶的 key 就是角色名的唯一事实来源；强制覆盖 name，避免标签解析 / 归一化把名字写歪后存到别的键下。
        const key = cleanName(name);
        if (!key) return profile;
        const p = { ...profile, name: key };
        b.profiles[key] = p;
        persist();
        return p;
    }

    function sceneList() {
        return [...DEFAULT_SCENES, ...(data.scenes || [])];
    }

    function phraseList() {
        return [...DEFAULT_PHRASES, ...(data.phrases || [])];
    }

    function findScene(id) {
        if (!id) return null;
        return sceneList().find(s => s.id === id) || null;
    }

    function getSettings() {
        return { ...data.settings };
    }

    function setActiveScene(chatKey, sceneId) {
        const b = bucket(chatKey);
        const id = String(sceneId || '');
        b.activeSceneId = id && findScene(id) ? id : '';
        persist();
        return b.activeSceneId;
    }

    function snapshot(chatKey) {
        const key = String(chatKey || 'default');
        const b = bucket(key);
        const profiles = Object.keys(b.profiles).map(n => normalizeProfile(b.profiles[n], n));
        const activeChar = profiles.some(p => p.name === b.activeChar) ? b.activeChar : (profiles[0] ? profiles[0].name : '');
        const activeProfile = profiles.find(p => p.name === activeChar) || null;
        const activeScene = findScene(b.activeSceneId);
        return {
            chatKey: key,
            settings: { ...data.settings },
            activeChar,
            activeProfile,
            profiles,
            activeScene,
            scenes: sceneList(),
            phrases: phraseList(),
            reviews: b.reviews.map(r => ({ ...r })),
        };
    }

    return {
        getSettings,
        snapshot,
        sceneList,
        phraseList,
        findScene,

        ensureChar(chatKey, name) {
            return profileOf(chatKey, name, { create: true });
        },

        setActiveChar(chatKey, name) {
            const n = cleanName(name);
            const b = bucket(chatKey);
            b.activeChar = n;
            persist();
            return n;
        },

        removeChar(chatKey, name) {
            const n = cleanName(name);
            const b = bucket(chatKey);
            if (!n || !b.profiles[n]) return false;
            delete b.profiles[n];
            if (b.activeChar === n) b.activeChar = Object.keys(b.profiles)[0] || '';
            persist();
            return true;
        },

        setStat(chatKey, name, key, value) {
            const cur = profileOf(chatKey, name, { create: true });
            const r = setProfileStat(cur, key, value);
            if (r.changed) saveProfile(chatKey, name, r.profile);
            return r;
        },

        stepStat(chatKey, name, key, step) {
            const cur = profileOf(chatKey, name, { create: true });
            const r = stepProfileStat(cur, key, step);
            if (r.changed) saveProfile(chatKey, name, r.profile);
            return r;
        },

        setStage(chatKey, name, index) {
            const cur = profileOf(chatKey, name, { create: true });
            const r = setProfileStage(cur, index);
            if (r.changed) saveProfile(chatKey, name, r.profile);
            return r;
        },

        stepStage(chatKey, name, dir) {
            const cur = profileOf(chatKey, name, { create: true });
            const r = stepProfileStage(cur, dir);
            if (r.changed) saveProfile(chatKey, name, r.profile);
            return r;
        },

        addTag(chatKey, name, kind, text) {
            const cur = profileOf(chatKey, name, { create: true });
            const r = addProfileTag(cur, kind, text);
            if (r.added) saveProfile(chatKey, name, r.profile);
            return r;
        },

        removeTag(chatKey, name, kind, text) {
            const cur = profileOf(chatKey, name, { create: true });
            const r = removeProfileTag(cur, kind, text);
            if (r.removed) saveProfile(chatKey, name, r.profile);
            return r;
        },

        setNote(chatKey, name, note) {
            const cur = profileOf(chatKey, name, { create: true });
            const r = setProfileNote(cur, note);
            if (r.changed) saveProfile(chatKey, name, r.profile);
            return r;
        },

        setCamp(chatKey, name, camp) {
            const cur = profileOf(chatKey, name, { create: true });
            const r = setProfileCamp(cur, camp);
            if (r.changed) saveProfile(chatKey, name, r.profile);
            return r;
        },

        /**
         * 扫描一段 AI 回复里的 `[秘语｜…]` 标签并写回档案。
         * @returns {{tags:number, applied:{char:string, summary:object}[]}}
         */
        applyTagText(chatKey, text, fallbackChar = '') {
            const tags = parseSecretTags(text);
            const applied = [];
            if (!tags.length) return { tags: 0, applied };
            const b = bucket(chatKey);
            for (const t of tags) {
                const name = cleanName(t.char) || cleanName(fallbackChar) || b.activeChar;
                if (!name) continue;
                const cur = profileOf(chatKey, name, { create: true });
                const { profile, summary, touched } = applyParsedTag(cur, t, { source: 'ai', at: now() });
                if (touched) {
                    saveProfile(chatKey, name, profile);
                    applied.push({ char: name, summary });
                }
                if (!b.activeChar) { b.activeChar = name; persist(); }
            }
            return { tags: tags.length, applied };
        },

        setActiveScene,

        toggleScene(chatKey, sceneId) {
            const b = bucket(chatKey);
            return setActiveScene(chatKey, b.activeSceneId === sceneId ? '' : sceneId);
        },

        saveScene(raw) {
            const cleaned = cleanScene(raw);
            if (!cleaned) return null;
            if (cleaned.id) {
                const i = data.scenes.findIndex(s => s.id === cleaned.id);
                if (i >= 0) {
                    data.scenes[i] = cleaned;
                    persist();
                    return cleaned;
                }
            }
            cleaned.id = uid('scene');
            data.scenes.push(cleaned);
            persist();
            return cleaned;
        },

        removeScene(id) {
            const i = data.scenes.findIndex(s => s.id === id);
            if (i < 0) return false;
            data.scenes.splice(i, 1);
            for (const key of Object.keys(data.chats)) {
                if (data.chats[key] && data.chats[key].activeSceneId === id) data.chats[key].activeSceneId = '';
            }
            persist();
            return true;
        },

        addPhrase(raw) {
            const cleaned = cleanPhrase(raw);
            if (!cleaned) return null;
            cleaned.id = uid('ph');
            data.phrases.push(cleaned);
            persist();
            return cleaned;
        },

        removePhrase(id) {
            const i = data.phrases.findIndex(p => p.id === id);
            if (i < 0) return false;
            data.phrases.splice(i, 1);
            persist();
            return true;
        },

        toggleReview(chatKey, msg) {
            const b = bucket(chatKey);
            const char = String((msg && msg.char) || '');
            const rawText = String((msg && msg.text) || '');
            const id = reviewId(char, rawText);
            const i = b.reviews.findIndex(r => r.id === id);
            if (i >= 0) {
                b.reviews.splice(i, 1);
                persist();
                return { starred: false, id };
            }
            b.reviews.push({
                id,
                mesid: Number(msg && msg.mesid) || 0,
                char,
                text: stripSecretTags(rawText).slice(0, 240),
                ts: now(),
            });
            if (b.reviews.length > 200) b.reviews = b.reviews.slice(-200);
            persist();
            return { starred: true, id };
        },

        isStarred(chatKey, msg) {
            if (!msg) return false;
            const id = reviewId(String(msg.char || ''), String(msg.text || ''));
            return bucket(chatKey).reviews.some(r => r.id === id);
        },

        removeReview(chatKey, id) {
            const b = bucket(chatKey);
            const i = b.reviews.findIndex(r => r.id === id);
            if (i < 0) return false;
            b.reviews.splice(i, 1);
            persist();
            return true;
        },

        setSetting(key, value) {
            if (!Object.prototype.hasOwnProperty.call(data.settings, key)) return false;
            if (typeof data.settings[key] === 'boolean') data.settings[key] = !!value;
            else data.settings[key] = String(value == null ? '' : value);
            persist();
            return true;
        },

        clearChat(chatKey) {
            const key = String(chatKey || 'default');
            data.chats[key] = emptyChatBucket();
            persist();
        },

        exportJson() {
            return JSON.stringify(data, null, 2);
        },

        importJson(text) {
            let raw;
            try { raw = JSON.parse(String(text || '')); }
            catch (_) { return { ok: false, error: '不是合法的 JSON 文件' }; }
            if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, error: '文件内容不是秘语 Hub 数据' };
            const looksOurs = ['settings', 'scenes', 'phrases', 'chats'].some(k => Object.prototype.hasOwnProperty.call(raw, k));
            if (!looksOurs) return { ok: false, error: '文件里没有秘语 Hub 的字段（settings / scenes / phrases / chats）' };
            data = normalizeData(raw);
            persist();
            return { ok: true };
        },

        /** 解析当前聊天激活的情景对象（可能为 null） */
        activeSceneOf(chatKey) {
            return findScene(bucket(chatKey).activeSceneId);
        },

        /**
         * 拼出真正要发给 AI 的文本：行动正文 +（可选）角色状态标签。
         * @returns {{text:string, tagged:boolean}}
         */
        composeOutgoing(chatKey, body, opts = {}) {
            const text = String(body || '').trim();
            if (!text) return { text: '', tagged: false };
            const withTag = opts.withTag !== false;
            if (!withTag || !data.settings.syncToAI) return { text, tagged: false };
            if (hasSecretTag(text)) return { text, tagged: true };
            const b = bucket(chatKey);
            const prof = b.activeChar ? b.profiles[b.activeChar] : null;
            if (!prof) return { text, tagged: false };
            const scene = findScene(b.activeSceneId);
            const tag = buildStateTag(prof, { sceneText: scene ? sceneText(scene) : '' });
            return { text: tag ? `${text}\n${tag}` : text, tagged: !!tag };
        },

        /** 给 setExtensionPrompt 用的协议说明（同步关闭或无档案时返回空字符串） */
        rulesText(chatKey) {
            if (!data.settings.syncToAI) return '';
            const b = bucket(chatKey);
            const name = b.activeChar || '';
            const prof = name ? b.profiles[name] : null;
            if (!prof) return '';
            return secretRulesText(name, data.settings.rulesPrompt);
        },
    };
}

export { DEFAULT_STATS };
