// 世界域 · Marinara 创建向导：在酒馆里真正新建聊天 / 群聊并挂上世界状态
import { api } from '../api.js';

export function createWorldSession({ getContext, doNewChat, currentChatId, refresh }) {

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

    await api.mode(chatId, payload.mode);
    if (payload.mode === 'game' && payload.rulesetId) {
        try { await api.selectRuleset(chatId, payload.rulesetId); } catch (err) { console.warn('[yanyuantai] selectRuleset failed', err); }
    }
    const worldSrc = Object.assign({}, payload.world || {});
    if (payload.playerName) worldSrc.playerName = payload.playerName;
    if (payload.mode === 'game') worldSrc.party = sel.map(ch => ch.name);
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
                charCamps,
                nextPrompt: '结合当前剧情、在场角色、控件状态与事件触发信息，判断下一拍由谁接话 / 谁行动。回合结尾单独写一个 [next: 角色名] 标签（只写一个名字，不要写解释）；如果下一拍属于配角范围，就写该配角名，由配角主持接话；否则写主要角色或留空，由主主持接话。',
            },
        };
        const old = Array.isArray(worldSrc.hudWidgets) ? worldSrc.hudWidgets.filter(w => w && w.type !== 'host_director') : [];
        worldSrc.hudWidgets = old.concat([hostWidget]);
    }
    if (payload.mode !== 'conversation') await api.initWorld(chatId, worldSrc);
    if (payload.mode === 'game') {
        if (payload.diceEnabled) await api.editWorld(chatId, 'gm', { diceEnabled: true });
        if (payload.goals) await api.editWorld(chatId, 'gm', { gmPrompt: payload.goals });
    }
    await refresh();
    return { chatId };
}

    return { createMarinaraSession };
}
