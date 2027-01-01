// 向导流程：打开 / 关闭 / 选角色 / 下一步（校验 → 按需自动生成世界 → 提交创建）/ 组装创建 payload
import { parseScheduleConfig, resolveScheduleCharactersForState } from '../schedule.js';
import { parseCustomHud } from './constants.js';
import { trapDialog } from '../ui/a11y.js';

const DRAFT_KEY_PREFIX = 'mari.wiz.draft.v3.';
function loadModeDraft(mode) {
    try { const raw = localStorage.getItem(DRAFT_KEY_PREFIX + mode); return raw ? JSON.parse(raw) : null; } catch (_) { return null; }
}
function saveModeDraft(state) {
    if (!state || !state.mode) return;
    try {
        const pw = Array.isArray(state.presetWidgets) ? state.presetWidgets.map(w => ({ id: w.id, enabled: w.enabled !== false, prompt: w.prompt })) : [];
        const clone = Object.assign({}, state, { presetWidgets: pw });
        localStorage.setItem(DRAFT_KEY_PREFIX + state.mode, JSON.stringify(clone));
    } catch (_) { /* ignore */ }
}
function clearModeDraft(mode) {
    try { localStorage.removeItem(DRAFT_KEY_PREFIX + mode); } catch (_) { /* ignore */ }
}

function freshStateForMode(mode, readPresetWidgets, presetIdsDefault, rulesetId) {
    const lib = readPresetWidgets();
    const wanted = new Set((presetIdsDefault || []).map(String));
    return {
        step: 0, mode, name: '', avatars: [], playerName: '',
        worldName: '', genre: '', tone: '', difficulty: '普通', language: '中文',
        overview: '', goals: '', rulesetId: rulesetId || '',
        heat: 'adult', extra: '', polishMsg: '', polishErr: '', genMsg: '', genErr: '',
        worldgen: null, diceEnabled: false, autoGenWorld: false,
        mainHostName: '主主持', mainHostPrompt: '', supportHostName: '配角主持', supportHostPrompt: '',
        extraSupportChars: '', camps: {},
        customHud: false, customHudText: '', inheritTemplate: false,
        // 预置勾选状态按当前模式默认包初始化（用户后续可逐项改，独立保存到本模式草稿）
        presetWidgets: lib.map(w => Object.assign({}, w, { enabled: mode === 'conversation' ? false : (wanted.size ? wanted.has(String(w.id)) : w.enabled !== false) })),
        genPresetIds: [],
        // 扮演模式专属
        openingMode: 'greeting', openingAllGreetings: false, preferredFirst: '', roleplaySpeakerLock: true, setting: '',
        // 对话模式专属
        conversationPrompt: '', conversationPromptEnabled: true,
    };
}

export function createWizardFlow(deps) {
    const {
        wz, render, setErr, steps, restoreWizOffset, getCharacters, getRulesets, readPresetWidgets,
        persistPresetWidgetsNow, wizardWidgets, generateWorld, build, onCreate, toast,
    } = deps;
    const getPresetDefaults = typeof deps.getPresetDefaults === 'function' ? deps.getPresetDefaults : () => ({});

    function persistDraft() { saveModeDraft(wz.state); }

    function newDraftFor(mode) {
        const defs = getPresetDefaults() || {};
        const ids = mode === 'game' ? (defs.gameDefaultPresetIds || ['preset_bond', 'preset_homemap']) : (defs.roleplayDefaultPresetIds || ['preset_bond', 'preset_homemap']);
        return freshStateForMode(mode, readPresetWidgets, ids, ((getRulesets() || [])[0] || {}).id || '');
    }

    function toggleChar(avatar) {
        const i = wz.state.avatars.indexOf(avatar);
        if (i >= 0) wz.state.avatars.splice(i, 1);
        else wz.state.avatars.push(avatar);
    }

    function applyDraftListDefaults(st) {
        // 草稿里已存 presetWidgets 的 enabled 保留；预置库里后来新增的控件补进去
        const lib = readPresetWidgets();
        const prev = Array.isArray(st.presetWidgets) ? st.presetWidgets : [];
        const prevMap = new Map(prev.map(w => [String(w.id), w]));
        st.presetWidgets = lib.map(w => {
            const old = prevMap.get(String(w.id));
            if (!old) return w;
            return Object.assign({}, w, { enabled: old.enabled !== false, prompt: old.prompt != null ? old.prompt : w.prompt });
        });
        if (!Array.isArray(st.avatars)) st.avatars = [];
        return st;
    }

    function switchMode(mode) {
        const m = ['game', 'roleplay', 'conversation'].includes(mode) ? mode : 'roleplay';
        if (wz.state) saveModeDraft(wz.state);
        const saved = loadModeDraft(m);
        wz.state = applyDraftListDefaults(saved && saved.mode === m ? Object.assign(newDraftFor(m), saved) : newDraftFor(m));
        render();
    }

    function resetDraft() {
        const m = wz.state.mode;
        clearModeDraft(m);
        wz.state = newDraftFor(m);
        render();
        toast && toast('已重置当前模式草稿');
    }

    function open(initialMode) {
        if (!wz.overlay) build();
        wz.chars = [];
        wz.charsReady = false;
        const m = ['game', 'roleplay', 'conversation'].includes(initialMode) ? initialMode : 'roleplay';
        const saved = loadModeDraft(m);
        wz.state = applyDraftListDefaults(saved && saved.mode === m ? Object.assign(newDraftFor(m), saved) : newDraftFor(m));
        wz.busy = false;
        wz.polishing = false;
        wz.generating = false;
        wz.overlay.hidden = false;
        render();
        if (wz.untrap) { try { wz.untrap(false); } catch (_) { /* ignore */ } }
        wz.untrap = trapDialog(wz.overlay, { onClose: () => close(), initial: wz.overlay.querySelector('.mari-wiz-card') });
        requestAnimationFrame(() => { try { restoreWizOffset(); } catch (_) { /* ignore */ } });
        // 角色卡可能是异步加载的（刚进酒馆时），拿到后再补渲染一次
        Promise.resolve()
            .then(() => getCharacters())
            .then(list => {
                const next = (list || []).filter(c => c && c.name && c.avatar);
                wz.charsReady = true;
                if (!wz.overlay || wz.overlay.hidden || !wz.state) return;
                wz.chars = next;
                // 角色列表变化时保留已选中的 avatar（仍存在的）
                wz.state.avatars = wz.state.avatars.filter(a => next.some(c => c.avatar === a));
                render();
            })
            .catch(() => { wz.charsReady = true; if (wz.state) render(); });
    }

    function close() {
        if (wz.busy || wz.polishing || wz.generating) return;
        if (wz.untrap) { try { wz.untrap(); } catch (_) { /* ignore */ } wz.untrap = null; }
        if (wz.overlay) wz.overlay.hidden = true;
    }

    async function next() {
        if (wz.busy || wz.polishing || wz.generating || !wz.state) return;
        const st = steps();
        const cur = st[wz.state.step].key;
        if (cur === 'basics' && !wz.state.avatars.length) { setErr('至少勾选一个角色卡'); return; }
        if (cur === 'world' && wz.state.mode !== 'conversation' && wz.state.customHud) {
            const ph = parseCustomHud(wz.state.customHudText);
            if (!ph.ok) { setErr(ph.error); return; }
        }
        if (wz.state.step < st.length - 1) { wz.state.step++; render(); return; }
        // 对齐 Marinara 原版三模式骨架：Game 蓝图不在创建前阻塞生成，而是在创建后的「世界准备（Setup）」页生成/编辑/确认后再开始游戏。
        saveModeDraft(wz.state);
        // submit
        wz.busy = true;
        wz.el.next.disabled = true;
        wz.el.next.textContent = '创建中…';
        setErr('');
        try {
            await persistPresetWidgetsNow();
            const payload = buildPayload();
            await onCreate(payload);
            wz.busy = false;
            clearModeDraft(payload.mode);
            if (wz.untrap) { try { wz.untrap(); } catch (_) { /* ignore */ } wz.untrap = null; }
            if (wz.overlay) wz.overlay.hidden = true;
            toast && toast('Marinara 会话已创建');
        } catch (err) {
            wz.busy = false;
            wz.el.next.disabled = false;
            wz.el.next.textContent = wz.state.mode === 'game' ? '创建并进入准备' : '创建并开局';
            setErr(err && err.message ? err.message : String(err));
        }
    }

    function buildPayload() {
        const sel = wz.chars.filter(c => wz.state.avatars.includes(c.avatar));
        const mode = wz.state.mode;
        const autoName = `${sel.map(c => c.name).join('、')} · ${mode === 'game' ? '冒险' : mode === 'roleplay' ? '扮演' : '对话'}`;
        const name = wz.state.name.trim() || autoName;
        const world = {
            name: wz.state.worldName.trim() || name,
            genre: (wz.state.genre || '').trim(),
            tone: wz.state.tone || '',
            difficulty: wz.state.difficulty,
            language: wz.state.language,
            heat: wz.state.heat,
            rating: (wz.state.heat === 'adult' || wz.state.heat === 'intense') ? 'nsfw' : 'sfw',
            overview: wz.state.overview.trim(),
        };
        const gen = wz.state.worldgen;
        if (gen) {
            // 原样带上 Marinara 原版 setup JSON 字段（服务端 initWorld 原生识别 blueprint / startingMap / startingNpcs 等）。
            const nativeKeys = ['storyArc', 'plotTwists', 'startingMap', 'startingNpcs', 'partyArcs', 'characterCards', 'artStylePrompt', 'blueprint', 'hudWidgets', 'pressureClocks', 'quests', 'factions'];
            for (const k of nativeKeys) {
                if (gen[k] !== undefined) world[k] = gen[k];
            }
            if (!wz.state.worldName.trim() && (gen.worldName || gen.name)) world.name = String(gen.worldName || gen.name).slice(0, 120);
            if (!world.overview && gen.worldOverview) world.overview = String(gen.worldOverview).slice(0, 4000);
        }
        // 本次创建最终带上的 HUD 控件：自定义 JSON 覆盖；否则 = 勾选的预置控件（原样，排前）+ AI 生成的其他控件（去重）。
        const gwFinal = wizardWidgets();
        // 作息调度台的预置角色轨用「角色A / 角色B」占位，创建时自动对应当前选中的角色 / 玩家
        const resolveScheduleWidgets = (list) => (Array.isArray(list) ? list : []).map(w => {
            if (!w || w.type !== 'schedule') return w;
            try {
                const cfg = resolveScheduleCharactersForState(parseScheduleConfig(w.scheduleConfig), {
                    playerName: wz.state.playerName.trim(),
                    roster: { members: sel.map(c => ({ name: c.name })) },
                });
                return Object.assign({}, w, { scheduleConfig: JSON.stringify(cfg, null, 2) });
            } catch (_) { return w; }
        });
        if (wz.state.customHud) {
            if (gwFinal.source === 'custom' && !gwFinal.error && gwFinal.list.length) world.hudWidgets = resolveScheduleWidgets(gwFinal.list);
        } else {
            // 只要生成过世界或动过预置勾选，就按“当前勾选预置 + AI 其他”的最终列表覆盖（哪怕为空），
            // 避免用户取消勾选 / 删除预置后，生成结果里回显的旧控件又被 blueprint 带回来。
            const touchedPresets = (wz.state.presetWidgets || []).length || (wz.state.genPresetIds || []).length;
            if (wz.state.worldgen || touchedPresets) {
                world.hudWidgets = resolveScheduleWidgets(gwFinal.list);
                if (world.blueprint && typeof world.blueprint === 'object') world.blueprint.hudWidgets = world.hudWidgets;
            }
        }
        const camps = (wz.state.camps && typeof wz.state.camps === 'object') ? wz.state.camps : {};
        const mainChars = sel.filter(c => camps[c.avatar] !== 'support').map(c => c.name);
        const extraSupport = String(wz.state.extraSupportChars || '').split(/[,，、\s]+/).map(s => s.trim()).filter(Boolean);
        const supportChars = sel.filter(c => camps[c.avatar] === 'support').map(c => c.name).concat(extraSupport);
        const hosts = mode === 'game' ? {
            main: { name: wz.state.mainHostName.trim() || '主主持', prompt: wz.state.mainHostPrompt.trim(), chars: mainChars },
            support: { name: wz.state.supportHostName.trim() || '配角主持', prompt: wz.state.supportHostPrompt.trim(), chars: supportChars },
            camps: Object.fromEntries(sel.map(c => [c.name, camps[c.avatar] === 'support' ? 'support' : 'main'])),
        } : null;
        // 本次勾选要加入的预置控件 ID（conversation 不带 HUD 预置）
        const presetIds = mode === 'conversation' ? [] : (wz.state.presetWidgets || []).filter(w => w && w.enabled !== false).map(w => String(w.id));
        return {
            mode,
            name,
            avatars: sel.map(c => c.avatar),
            characters: sel.map(c => ({ avatar: c.avatar, name: c.name })),
            playerName: wz.state.playerName.trim(),
            world,
            setting: wz.state.setting || '',
            goals: wz.state.goals.trim(),
            rulesetId: wz.state.rulesetId,
            diceEnabled: !!wz.state.diceEnabled,
            hosts,
            presetIds,
            presetWidgets: wz.state.presetWidgets || [],
            customHud: !!wz.state.customHud,
            openingMode: wz.state.openingMode || 'greeting',
            openingAllGreetings: !!wz.state.openingAllGreetings,
            preferredFirst: (wz.state.preferredFirst || '').trim(),
            roleplaySpeakerLock: wz.state.roleplaySpeakerLock !== false,
            conversationPrompt: wz.state.conversationPrompt || '',
            conversationPromptEnabled: wz.state.conversationPromptEnabled !== false,
            playerIsParty: !!wz.state.playerIsParty,
            inheritTemplate: !!wz.state.inheritTemplate,
        };
    }

    return { open, close, toggleChar: (avatar) => { toggleChar(avatar); persistDraft(); }, next, buildPayload, switchMode, resetDraft, persistDraft };
}
