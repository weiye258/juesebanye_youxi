// 三模式会话装配辅助（对齐原版「共享底座 + 各自装配」）：
// 预置控件包解析（含作息角色占位替换、规则绑定地图、去重装配）、角色卡 first_mes + 备选 swipes 写入、群策略按模式设置。
import { parseScheduleConfig, resolveScheduleCharactersForState } from './schedule.js';

function clone(v) { return JSON.parse(JSON.stringify(v)); }

// 把本次勾选的预置 ID 列表转成可直接交给 HUD 的控件列表
export function resolveSelectedPresetWidgets(presetLibrary, selectedIds, ctxInfo = {}) {
    const lib = Array.isArray(presetLibrary) ? presetLibrary : [];
    const wanted = new Set(Array.isArray(selectedIds) ? selectedIds.map(String) : []);
    const raw = lib.filter(w => w && wanted.has(String(w.id)));
    const playerName = String(ctxInfo.playerName || '').trim();
    const members = Array.isArray(ctxInfo.memberNames) ? ctxInfo.memberNames.filter(Boolean) : [];
    const out = raw.map(w => {
        const c = clone(w);
        // 预置库里的 enabled 表示「向导里有没有勾选」（保存时统一落成 false），
        // 既然这个预置被选中加入本会话，装进会话的控件就必须是启用状态，
        // 否则服务端会按 enabled=false 跳过它，游戏界面却还显示它。
        c.enabled = true;
        if (c.type === 'schedule') {
            try {
                const cfg = resolveScheduleCharactersForState(parseScheduleConfig(c.scheduleConfig), {
                    playerName,
                    hud: { chars: [] },
                    roster: { members: members.map(name => ({ name })) },
                });
                c.scheduleConfig = JSON.stringify(cfg, null, 2);
            } catch (_) { /* 保持原配置 */ }
        }
        return c;
    });
    // 规则控件若没写绑定地图，自动指向本次控件包里的家庭户型图（与原向导 bindRuleMap 一致）
    const mapWidget = out.find(w => w.type === 'homemap' || w.type === 'nodemap');
    if (mapWidget) {
        for (const w of out) {
            if (w.type !== 'rules') continue;
            if (!w.mapWidgetId) w.mapWidgetId = mapWidget.id || '';
            if (w.ruleConfig) {
                try {
                    const rc = JSON.parse(w.ruleConfig);
                    if (rc && typeof rc === 'object' && !rc.mapWidgetId) {
                        rc.mapWidgetId = mapWidget.id || '';
                        w.ruleConfig = JSON.stringify(rc);
                    }
                } catch (_) { /* ignore */ }
            }
        }
    }
    return out;
}

// 把预置控件装进当前会话（预置优先排前，按 id 去重；保留已有的其他控件直到凑满上限 12）
export async function installPresetWidgets(api, chatId, state, presetWidgets, modeLabelText) {
    if (!Array.isArray(presetWidgets) || !presetWidgets.length || !chatId) return;
    // 写进聊天会话的预置控件一律视为启用（预置库里的 enabled 只是向导勾选态）
    const enabledWidgets = presetWidgets.map(w => (w && typeof w === 'object') ? Object.assign({}, w, { enabled: true }) : w);
    const cur = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
    const ids = new Set(enabledWidgets.map(w => String(w && w.id || '')).filter(Boolean));
    const keyOf = w => `${w && w.type}|${w && (w.label || w.id)}`;
    const keys = new Set(enabledWidgets.map(keyOf));
    const rest = cur.filter(w => w && !ids.has(String(w.id || '')) && !keys.has(keyOf(w)));
    const next = [...enabledWidgets, ...rest].slice(0, 12);
    await api.saveWidgets(chatId, next);
    return next.length;
}

function replaceMacros(text, charName, userName) {
    return String(text || '')
        .replace(/\{\{\s*user\s*\}\}/gi, userName || '玩家')
        .replace(/\{\{\s*charIfNotGroup\s*\}\}/gi, charName || '')
        .replace(/\{\{\s*char\s*\}\}/gi, charName || '');
}

function findCard(characters, name) {
    const list = Array.isArray(characters) ? characters : [];
    return list.find(c => c && String(c.name || '').trim() === name)
        || list.find(c => c && String(c.name || '').trim().toLowerCase() === name.toLowerCase())
        || null;
}

export function buildGreetingMessage(card, userName, playerName) {
    const charName = String(card.name || '').trim();
    const user = String(userName || '').trim() || playerName || '玩家';
    const rawFirst = String(card.first_mes || (card.data && card.data.first_mes) || '').trim();
    const firstMes = replaceMacros(rawFirst, charName, user);
    const alts = (card.data && Array.isArray(card.data.alternate_greetings))
        ? card.data.alternate_greetings.map(g => replaceMacros(String(g || '').trim(), charName, user)).filter(Boolean)
        : [];
    const now = new Date().toISOString();
    const msg = {
        name: charName,
        is_user: false,
        is_system: false,
        send_date: now,
        mes: firstMes,
        extra: { mariGreeting: true },
    };
    const swipes = [firstMes, ...alts.filter(g => g && g !== firstMes)].filter(Boolean);
    if (swipes.length > 1 || alts.length) {
        msg.swipes = swipes.length ? swipes : [''];
        msg.swipe_id = 0;
        msg.swipe_info = msg.swipes.map(() => ({ send_date: now, extra: {} }));
    }
    return msg.mes ? msg : null;
}

/**
 * 写入角色卡开场白（对齐原版 finishWizard 的 first_mes + swipes，但不重复写已有消息）。
 * opts = { mode: 'greeting' | 'none', allGreetings: boolean, preferredFirst: string, userName: string, playerName: string }
 */
export async function writeRoleplayGreetings(ctx, opts = {}) {
    if (!ctx || !Array.isArray(ctx.chat)) return { written: 0 };
    if (opts.mode === 'none') return { written: 0 };
    const userName = opts.userName || (ctx.name1) || '玩家';
    const playerName = opts.playerName || userName;
    let names = Array.isArray(opts.memberNames) ? opts.memberNames.slice() : [];
    if (!names.length && Array.isArray(ctx.characters)) {
        // 单聊兜底：当前角色
        const idx = Number(ctx.characterId);
        const cur = Number.isFinite(idx) && ctx.characters[idx] ? ctx.characters[idx] : null;
        if (cur && cur.name) names = [cur.name];
    }
    if (!names.length) return { written: 0 };
    let targets = names;
    if (!opts.allGreetings) {
        const first = opts.preferredFirst && names.includes(opts.preferredFirst) ? opts.preferredFirst : names[0];
        targets = [first];
    }
    let written = 0;
    for (const name of targets) {
        const card = findCard(ctx.characters, name);
        if (!card) continue;
        const msg = buildGreetingMessage(card, userName, playerName);
        if (!msg) continue;
        // 若聊天里已经有这个角色的一条消息（例如酒馆 doNewChat 自动写入的 first_mes），
        // 只在「全聊天还没有别的角色/玩家发言」的干净开场状态下补 swipes 和宏文本，绝不重复塞消息。
        const nonSysCount = ctx.chat.filter(m => m && !m.is_system && !m.is_user).length;
        const userCount = ctx.chat.filter(m => m && m.is_user).length;
        const existing = nonSysCount <= 1 && userCount === 0
            ? ctx.chat.find(m => m && !m.is_user && !m.is_system && String(m.name || '').trim() === msg.name)
            : null;
        if (existing) {
            const now = new Date().toISOString();
            existing.mes = msg.mes;
            existing.swipes = (msg.swipes && msg.swipes.length ? msg.swipes : [msg.mes]);
            existing.swipe_id = 0;
            existing.swipe_info = existing.swipes.map(() => ({ send_date: now, extra: {} }));
            existing.extra = Object.assign({}, existing.extra || {}, { mariGreeting: true });
            continue;
        }
        // 如果本聊天已经有了别的开场白（且没要求全部写），不再叠床架屋
        const hasAnyCharMsg = ctx.chat.some(m => m && !m.is_user && !m.is_system && String(m.name || '').trim());
        if (hasAnyCharMsg && !opts.allGreetings && written === 0) continue;
        ctx.chat.push(msg);
        try { if (typeof ctx.addOneMessage === 'function') ctx.addOneMessage(msg); } catch (_) { /* ignore */ }
        written += 1;
    }
    if (written > 0 || targets.length) {
        try { if (typeof ctx.saveChat === 'function') await ctx.saveChat(); } catch (_) { /* ignore */ }
    }
    return { written };
}

// 按模式设置酒馆群聊激活/生成策略，避免写死 activation_strategy:0 后靠事后正则补救
export async function applyGroupPolicy(groupId, policy = {}) {
    if (!groupId) return false;
    try {
        const m = await import('/scripts/group-chats.js');
        const st = await import('/scripts/st-context.js');
        const ctx = st.getContext();
        const group = (ctx.groups || m.groups || []).find(g => g && String(g.id) === String(groupId));
        if (!group) return false;
        let changed = false;
        if (policy.activation_strategy !== undefined && Number(group.activation_strategy) !== Number(policy.activation_strategy)) {
            group.activation_strategy = Number(policy.activation_strategy);
            changed = true;
        }
        if (policy.generation_mode !== undefined && Number(group.generation_mode) !== Number(policy.generation_mode)) {
            group.generation_mode = Number(policy.generation_mode);
            changed = true;
        }
        if (policy.allow_self_responses !== undefined && group.allow_self_responses !== policy.allow_self_responses) {
            group.allow_self_responses = !!policy.allow_self_responses;
            changed = true;
        }
        if (changed) await m.editGroup(group.id, true, false);
        return changed;
    } catch (err) {
        console.warn('[marinara] applyGroupPolicy failed', err);
        return false;
    }
}
