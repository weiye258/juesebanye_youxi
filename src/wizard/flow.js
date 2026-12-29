// 向导流程：打开 / 关闭 / 选角色 / 下一步（校验 → 按需自动生成世界 → 提交创建）/ 组装创建 payload
import { parseScheduleConfig, resolveScheduleCharactersForState } from '../schedule.js';
import { parseCustomHud } from './constants.js';
import { trapDialog } from '../ui/a11y.js';

export function createWizardFlow(deps) {
    const {
        wz, render, setErr, steps, restoreWizOffset, getCharacters, getRulesets, readPresetWidgets,
        persistPresetWidgetsNow, wizardWidgets, generateWorld, build, onCreate, toast,
    } = deps;

    function toggleChar(avatar) {
        const i = wz.state.avatars.indexOf(avatar);
        if (i >= 0) wz.state.avatars.splice(i, 1);
        else wz.state.avatars.push(avatar);
    }

    function open() {
        if (!wz.overlay) build();
        wz.chars = [];
        wz.charsReady = false;
        wz.state = {
            step: 0, mode: 'roleplay', name: '', avatars: [], playerName: '',
            worldName: '', genre: '奇幻', tone: '英雄冒险', difficulty: '普通', language: '中文',
            overview: '', goals: '', rulesetId: ((getRulesets() || [])[0] || {}).id || '',
            heat: 'adult', extra: '', polishMsg: '', polishErr: '', genMsg: '', genErr: '',
            worldgen: null, diceEnabled: false, autoGenWorld: true,
            mainHostName: '主主持', mainHostPrompt: '', supportHostName: '配角主持', supportHostPrompt: '',
            extraSupportChars: '', camps: {},
            customHud: false, customHudText: '',
            presetWidgets: readPresetWidgets(),
            genPresetIds: [],
        };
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
        // 主持模式：还没生成世界蓝图时，先自动按 Marinara 原版流程生成一次（失败就停在这里，方便重试）。
        if (wz.state.mode === 'game' && !wz.state.worldgen && wz.state.autoGenWorld) {
            wz.el.next.disabled = true;
            wz.el.next.textContent = '正在生成世界蓝图…';
            setErr('');
            await generateWorld();
            if (!wz.state.worldgen) {
                wz.el.next.disabled = false;
                wz.el.next.textContent = '创建并开局';
                setErr('自动生成世界蓝图失败（见「世界」步骤里的错误信息）。再点一次「创建并开局」可重试；也可以取消勾选上面的自动生成，直接创建后在「世界」面板里补生成。');
                return;
            }
            // 生成完先停住：确认页核对世界与控件名单，再点一次「创建并开局」
            wz.state.genMsg = (wz.state.genMsg || '') + ' 已停在确认页：确认无误后再点一次「创建并开局」。';
            render();
            return;
        }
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
            if (wz.untrap) { try { wz.untrap(); } catch (_) { /* ignore */ } wz.untrap = null; }
            if (wz.overlay) wz.overlay.hidden = true;
            toast && toast('Marinara 会话已创建');
        } catch (err) {
            wz.busy = false;
            wz.el.next.disabled = false;
            wz.el.next.textContent = '创建并开局';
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
            genre: (wz.state.genre || '').trim() || '奇幻',
            tone: wz.state.tone,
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
        return {
            mode,
            name,
            avatars: sel.map(c => c.avatar),
            characters: sel.map(c => ({ avatar: c.avatar, name: c.name })),
            playerName: wz.state.playerName.trim(),
            world,
            goals: wz.state.goals.trim(),
            rulesetId: wz.state.rulesetId,
            diceEnabled: !!wz.state.diceEnabled,
            hosts,
        };
    }

    return { open, close, toggleChar, next, buildPayload };
}
