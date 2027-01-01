// 世界域 · Marinara 创建向导：在酒馆里真正新建聊天 / 群聊并挂上世界状态
import { api } from '../api.js';
import { resolveSelectedPresetWidgets, installPresetWidgets, writeRoleplayGreetings, applyGroupPolicy } from '../session-launcher.js';
import { defaultPresetWidgets } from '../widget-presets.js';

export function createWorldSession({ getContext, doNewChat, currentChatId, refresh, settings, addOneMessage, deleteLastMessage, generateContinueMessage }) {

async function createMarinaraSession(payload) {
    const c = getContext();
    const all = c.characters || [];
    const sel = (payload.characters || [])
        .map(p => all.find(ch => ch && ch.avatar === p.avatar))
        .filter(Boolean);
    if (!sel.length) throw new Error('没有找到所选角色卡，请刷新页面重试');

    // 关闭任何已打开的弹窗（酒馆自带的角色/群组面板会挡住新聊天）
    try { c.Popup && c.Popup.hide(); } catch (_) { /* ignore */ }

    let chatId = '';
    const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
    if (sel.length === 1) {
        const idx = all.findIndex(ch => ch && ch.avatar === sel[0].avatar);
        if (idx < 0) throw new Error('角色卡索引丢失');
        // 当前在群聊 / 正在保存时，酒馆切换可能慢半拍：重试并确认真的切到了目标角色的新聊天
        for (let attempt = 0; attempt < 30; attempt++) {
            try { await c.selectCharacterById(idx); } catch (_) { /* ignore */ }
            await doNewChat();
            await sleep(attempt === 0 ? 60 : 200);
            const live = getContext();
            const curCh = (live.characters || [])[live.characterId];
            chatId = currentChatId();
            if (chatId && !live.groupId && curCh && curCh.avatar === sel[0].avatar) break;
            chatId = '';
        }
        if (!chatId) throw new Error('新建单角色聊天失败：酒馆没有切到新聊天（可能当前聊天正在生成或保存），请稍后再点一次「创建并开局」');
    } else {
        const chatName = (c.humanizedDateTime && c.humanizedDateTime()) || String(Date.now());
        const headers = c.getRequestHeaders ? c.getRequestHeaders() : { 'Content-Type': 'application/json' };
        const res = await fetch('/api/groups/create', {
            method: 'POST',
            headers,
            body: JSON.stringify({
                name: payload.name || 'Marinara Group',
                members: sel.map(ch => ch.avatar),
                avatar_url: '',
                allow_self_responses: false,
                activation_strategy: 0,
                generation_mode: 0,
                disabled_members: [],
                fav: false,
                chat_id: chatName,
                chats: [chatName],
                auto_mode_delay: 5,
            }),
        });
        if (!res.ok) throw new Error('创建群聊失败：状态码 ' + res.status);
        const group = await res.json();
        // 刷新群组列表，让 openGroupById 能找到新群
        try {
            const allGroups = await fetch('/api/groups/all', { method: 'POST', headers: c.getRequestHeaders({ omitContentType: true }) }).then(r => r.json());
            const live = getContext();
            if (live.groups && Array.isArray(allGroups)) {
                live.groups.splice(0, live.groups.length, ...allGroups.map(g => (typeof g.id === 'number' ? Object.assign({}, g, { id: String(g.id) }) : g)));
            }
        } catch (_) { /* ignore */ }
        const gc = await import('/scripts/group-chats.js');
        // 已在群聊里新建群聊时，酒馆可能还在保存/生成旧群聊，openGroupById 会直接返回 false；
        // 这里重试并确认真的切到了新群 + 新聊天，避免把新状态写到旧群聊上。
        let openedOk = false;
        for (let attempt = 0; attempt < 40; attempt++) {
            const live = getContext();
            if (String(live.groupId || '') === String(group.id) && currentChatId() === chatName) { openedOk = true; break; }
            try { await gc.openGroupById(String(group.id)); } catch (err) { console.warn('[yanyuantai] openGroupById', err); }
            await sleep(attempt === 0 ? 80 : 180);
            const after = getContext();
            if (String(after.groupId || '') === String(group.id) && currentChatId() === chatName) { openedOk = true; break; }
        }
        if (!openedOk) throw new Error(`群聊「${group.name || payload.name || '新群聊'}」已经创建，但酒馆没能自动切过去（可能当前聊天还在保存 / 生成）。请等当前聊天结束后，到群聊列表打开它。`);
        chatId = currentChatId();
        if (!chatId) throw new Error('群聊已创建但打开失败，请到群聊列表里手动打开它');
    }
    if (!chatId) throw new Error('聊天创建后没有拿到 chatId');

    // 用干净的 /session/launch-setup 初始化本聊天引擎状态（默认不继承同名群旧世界、不污染 mode）
    const mode = payload.mode;
    await api.mode(chatId, mode);
    if (mode === 'game' && payload.rulesetId) {
        try { await api.selectRuleset(chatId, payload.rulesetId); } catch (err) { console.warn('[yanyuantai] selectRuleset failed', err); }
    }
    const worldSrc = Object.assign({}, payload.world || {});
    if (payload.playerName) worldSrc.playerName = payload.playerName;
    const memberNames = sel.map(ch => ch.name);
    const pName = payload.playerName || worldSrc.playerName || (getContext().name1 || '玩家');
    const memberObjs = sel.map(ch => ({ name: ch.name, avatar: ch.avatar }));
    // 先把本次选择的成员同步到新档（绝不沿用旧聊天 roster）；只有显式勾选 inheritTemplate 才继承同名群模板
    try {
        const gid = getContext().groupId || '';
        const grp = gid ? (getContext().groups || []).find(g => g && String(g.id) === String(gid)) : null;
        await api.syncRoster(chatId, {
            isGroup: sel.length > 1 || !!gid,
            groupName: (grp && grp.name) || payload.name || '',
            groupId: gid ? String(gid) : '',
            members: memberObjs,
            inheritTemplate: payload.inheritTemplate === true,
        });
    } catch (err) { console.warn('[yanyuantai] initial roster sync failed', err); }
    // 创建向导里的多主持人 / 阵营配置 → 写成会话里的「下一拍调度」控件（主持控制与提示词都从这里生效）。
    if (payload.mode === 'game' && payload.hosts && payload.hosts.main && payload.hosts.support) {
        const h = payload.hosts;
        const charCamps = {};
        const campMap = (h.camps && typeof h.camps === 'object') ? h.camps : {};
        for (const c of (payload.characters || [])) {
            const camp = campMap[c.name] === 'support' ? '配角阵营' : '主阵营';
            charCamps[c.name] = camp;
        }
        const hostWidget = {
            id: 'host_director', type: 'host_director', label: '下一拍调度', icon: '🎬',
            position: 'hud_left', accent: '#f59e0b', owner: String(h.main.name || '主主持'),
            custom: true, kind: 'custom',
            prompt: '下一拍调度控件：记录主主持与配角主持，并让模型结合当前剧情与插件信息判断下一拍由谁接话 / 哪个角色行动。',
            config: {
                hostControl: true,
                mainHostName: String(h.main.name || '主主持'),
                mainHostPrompt: String(h.main.prompt || ''),
                supportHostName: String(h.support.name || '配角主持'),
                supportHostPrompt: String(h.support.prompt || ''),
                supportScope: (h.support.chars || []).join('、'),
                supportDynamic: true,
                supportChatContext: true,
                supportChatMaxChars: 1200,
                supportChatActors: 4,
                charCamps,
                nextPrompt: '结合当前剧情、在场角色、控件状态与事件触发信息，判断下一拍由谁接话 / 谁行动。回合结尾单独写一个 [next: 角色名] 标签（只写一个名字，不要写解释）；如果下一拍属于配角范围，就写该配角名，由配角主持接话；否则写主要角色或留空，由主主持接话。',
            },
        };
        payload._hostWidget = hostWidget;
        const old = Array.isArray(worldSrc.hudWidgets) ? worldSrc.hudWidgets.filter(w => w && w.type !== 'host_director') : [];
        worldSrc.hudWidgets = old.concat([hostWidget]);
    }

    const presetLib = (Array.isArray(payload.presetWidgets) && payload.presetWidgets.length)
        ? payload.presetWidgets
        : ((settings && Array.isArray(settings.presetWidgets) && settings.presetWidgets.length) ? settings.presetWidgets : defaultPresetWidgets());
    const defaultIds = mode === 'game'
        ? ((settings && Array.isArray(settings.gameDefaultPresetIds)) ? settings.gameDefaultPresetIds : ['preset_bond', 'preset_homemap'])
        : ((settings && Array.isArray(settings.roleplayDefaultPresetIds)) ? settings.roleplayDefaultPresetIds : ['preset_bond', 'preset_homemap']);
    const presetIds = Array.isArray(payload.presetIds) ? payload.presetIds : defaultIds;
    const presetPack = mode === 'conversation' ? [] : resolveSelectedPresetWidgets(presetLib, presetIds, { playerName: pName, memberNames });
    if (payload._hostWidget) presetPack.unshift(payload._hostWidget);
    if (Array.isArray(worldSrc.hudWidgets) && payload.customHud) {
        // 用户在向导里自定义了 HUD JSON 时，尊重用户自定义控件（host_director 仍保留在最前）
        const customList = worldSrc.hudWidgets.filter(w => w && w.type !== 'host_director');
        presetPack.splice(0, presetPack.length, ...(payload._hostWidget ? [payload._hostWidget] : []), ...customList);
    }

    if (mode === 'game') {
        const sc = await api.launchSetup(chatId, {
            mode: 'game',
            keepWorld: payload.inheritTemplate === true,
            members: memberObjs,
            isGroup: sel.length > 1 || !!getContext().groupId,
            playerName: pName,
            playerIsParty: !!payload.playerIsParty,
            worldName: worldSrc.name || payload.name || '',
            genre: worldSrc.genre || '',
            tone: worldSrc.tone || '',
            setting: worldSrc.setting || '',
            heat: worldSrc.heat || 'adult',
            rating: worldSrc.rating || 'nsfw',
            difficulty: worldSrc.difficulty || '普通',
            overview: worldSrc.overview || '',
            playerGoals: payload.goals || '',
            gmMode: payload.gmMode || 'standalone',
            gmCharacterName: payload.gmCharacterName || '',
            gmPrompt: payload.gmPrompt || payload.goals || '',
            presetIds,
            enableCustomWidgets: !payload.customHud,
        });
        if (payload.diceEnabled) await api.editWorld(chatId, 'gm', { diceEnabled: true });
        await installPresetWidgets(api, chatId, (sc && sc.state) || null, presetPack);
        if (payload.rulesetId) { try { await api.selectRuleset(chatId, payload.rulesetId); } catch (_) {} }
        // Game 创建完成即停留在 setup 世界准备页（phase='setup'），由玩家生成/确认蓝图 JSON 后再点开始游戏
        if (getContext().groupId) await applyGroupPolicy(getContext().groupId, { activation_strategy: 2 });
    } else if (mode === 'roleplay') {
        const lockOn = payload.roleplaySpeakerLock !== false && (!settings || settings.roleplaySpeakerLock !== false);
        const sc = await api.launchSetup(chatId, {
            mode: 'roleplay',
            members: memberObjs,
            isGroup: sel.length > 1 || !!getContext().groupId,
            playerName: pName,
            roleplaySpeakerLock: lockOn,
            overview: worldSrc.overview || '',
            setting: payload.setting || '',
            heat: worldSrc.heat || 'adult',
        });
        await installPresetWidgets(api, chatId, (sc && sc.state) || null, presetPack);
        const ctx = Object.assign({}, getContext(), { addOneMessage: addOneMessage || getContext().addOneMessage });
        const openingMode = payload.openingMode || 'greeting';
        if (openingMode === 'ai' || openingMode === 'none') {
            // 清掉酒馆 doNewChat 自动写入的首条角色问候，保持干净 AI 开场 / 空白开场
            try {
                if (typeof deleteLastMessage === 'function') {
                    for (let i = 0; i < 10 && ctx.chat && ctx.chat.some(m => m && !m.is_user && !m.is_system); i++) {
                        await deleteLastMessage();
                    }
                }
            } catch (_) { /* ignore */ }
            try { if (ctx.saveChat) await ctx.saveChat(); } catch (_) {}
        }
        if (openingMode === 'greeting') {
            await writeRoleplayGreetings(ctx, {
                mode: 'greeting',
                allGreetings: !!payload.openingAllGreetings,
                preferredFirst: payload.preferredFirst || '',
                memberNames,
                userName: ctx.name1 || pName,
                playerName: pName,
            });
            // 开启发言锁定时把 rosters 同步进 presenceFacts 候选（launch-setup 已 ensureChar 到 hud.chars）
        } else if (openingMode === 'ai' && typeof generateContinueMessage === 'function') {
            await refresh();
            try {
                await generateContinueMessage(chatId, { targetSpeaker: payload.preferredFirst || undefined });
                try { sessionStorage.removeItem('mari.rp.openingFail.' + chatId); } catch (_) {}
            } catch (err) {
                // 不向上抛出，保证下方群发言策略（锁定时 2=MANUAL）依然落盘；留下可一键重试的恢复条
                try { sessionStorage.setItem('mari.rp.openingFail.' + chatId, '1'); } catch (_) {}
                console.warn('[yanyuantai] AI opening failed, retry banner shown', err);
                setTimeout(() => { try { window.dispatchEvent(new CustomEvent('mari-refresh-nextbar')); } catch (_) {} }, 300);
            }
        }
        if (getContext().groupId) {
            await applyGroupPolicy(getContext().groupId, { activation_strategy: lockOn ? 2 : 0 });
        }
    } else {
        // 对话模式（Conversation）：只装配对话提示词，不写世界/HUD，不进游戏状态机
        await api.launchSetup(chatId, {
            mode: 'conversation',
            members: memberObjs,
            isGroup: sel.length > 1 || !!getContext().groupId,
            playerName: pName,
            conversationPrompt: payload.conversationPrompt || '',
            conversationPromptEnabled: payload.conversationPromptEnabled !== false,
        });
        const ctx = Object.assign({}, getContext(), { addOneMessage: addOneMessage || getContext().addOneMessage });
        await writeRoleplayGreetings(ctx, { mode: 'greeting', allGreetings: false, memberNames, userName: ctx.name1 || pName, playerName: pName });
        if (getContext().groupId) await applyGroupPolicy(getContext().groupId, { activation_strategy: 0 });
    }

    await refresh();
    return { chatId };
}

    return { createMarinaraSession };
}
