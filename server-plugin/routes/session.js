'use strict';

// 场次与存档操作：角色同步 / 角色追踪 / 控件保存 / 作息调度 / 队伍卡 / 检查点 / 场次起止
const { getState, logEvent, guard } = require('./kit');
const { publicSummary } = require('./summary');
const stateUtil = require('../engine/state');
const hud = require('../engine/hud');
const widgetTree = require('../engine/widget-tree');
const rulesets = require('../engine/rulesets');
const world = require('../engine/world');
const scheduleEngine = require('../engine/schedule');
const { findTemplateState, applyTemplateState } = require('../engine/template');
const { settingsLine } = require('../engine/report');

function registerSessionRoutes(router) {
    router.post('/roster/sync', guard((req, res) => {
        const chatId = stateUtil.safeChatId(req.body && req.body.chatId);
        if (!chatId) { res.status(400).json({ ok: false, error: '聊天 ID 无效' }); return; }
        const existed = stateUtil.stateExists(chatId);
        const state = stateUtil.loadState(chatId);
        if (!state) { res.status(500).json({ ok: false, error: '读取状态失败' }); return; }
        const b = req.body || {};
        const isGroup = !!b.isGroup;
        const groupName = String(b.groupName || '').slice(0, 120);
        const groupId = String(b.groupId || '').slice(0, 80);
        const members = Array.isArray(b.members)
            ? b.members.slice(0, 40).map(m => ({
                name: String((m && m.name) || '').trim().slice(0, 80),
                avatar: String((m && m.avatar) || '').slice(0, 200),
            })).filter(m => m.name)
            : [];
        let inherited = null;
        // 默认干净开局：不再因同群名自动继承旧聊天的世界 / 模式（避免旧剧情串进新档）；只有用户显式勾选「继承模板」才继承
        if (!existed && isGroup && b.inheritTemplate === true) {
            const donor = findTemplateState(groupName, groupId, chatId);
            if (donor) {
                applyTemplateState(state, donor);
                inherited = { world: state.world.name || '', mode: state.mode, fromChatId: donor.chatId };
                logEvent(`新聊天继承设置 ← 同群组最近一份设置（来源聊天 ${donor.chatId}）`);
                logEvent(`继承后生效设置 → ${settingsLine(state)}`);
            }
        }
        const prev = state.roster || { isGroup: false, groupName: '', members: [] };
        const prevNames = (prev.members || []).map(m => m.name).join('|');
        const nextNames = members.map(m => m.name).join('|');
        // 把酒馆角色 / 群聊成员同步成「在场角色追踪」条目（Character Tracker 的初始名单）。
        if (Array.isArray(state.hud.chars)) {
            for (const m of members) {
                const entry = stateUtil.ensureChar(state, m.name);
                if (entry) entry.present = true;
            }
        }
        const changed = !!prev.isGroup !== isGroup || (prev.groupName || '') !== groupName || prevNames !== nextNames;
        if (!changed && !inherited) {
            state.roster = Object.assign({}, state.roster || {}, { groupId: groupId || (state.roster && state.roster.groupId) || '' });
            res.json({ ok: true, roster: state.roster, state: publicSummary(state) });
            return;
        }
        state.roster = { isGroup, groupName, groupId, members, updatedAt: new Date().toISOString() };
        // Group chat: each cast member gets a stage sprite slot (cap 12, never overrides existing entries).
        if (isGroup && members.length) {
            const sprites = Array.isArray(state.stage.sprites) ? state.stage.sprites : [];
            const known = new Set(sprites.map(s => String(s.name)));
            for (const m of members) {
                if (sprites.length >= 12) break;
                if (known.has(m.name)) continue;
                sprites.push({ name: m.name, side: sprites.length % 2 ? 'right' : 'left', expression: '', url: '', size: 60, opacity: 1 });
                known.add(m.name);
            }
            state.stage.sprites = sprites;
        }
        stateUtil.addLog(state, 'roster', isGroup
            ? `群聊：${groupName || '未命名'}（${members.length} 人：${members.map(m => m.name).join('、')}）`
            : '单角色聊天');
        stateUtil.saveState(state);
        logEvent(isGroup ? `角色同步 → 群聊「${groupName || '未命名'}」共 ${members.length} 人：${members.map(m => m.name).join('、')}` : '角色同步 → 单角色聊天');
        res.json({ ok: true, inherited, roster: state.roster, state: publicSummary(state) });
    }));

    router.post('/char/update', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const b = req.body || {};
        const name = String(b.name || '').trim().slice(0, 80);
        if (!name) { res.status(400).json({ ok: false, error: '缺少角色名' }); return; }
        const entry = stateUtil.ensureChar(state, name);
        const patch = b.patch && typeof b.patch === 'object' ? b.patch : {};
        const limits = { mood: 60, look: 300, outfit: 200, thinks: 300, stage: 40, note: 300, location: 40 };
        for (const [k, max] of Object.entries(limits)) {
            if (patch[k] !== undefined) entry[k] = String(patch[k] == null ? '' : patch[k]).slice(0, max);
        }
        for (const k of ['affection', 'desire']) {
            if (patch[k] !== undefined) {
                const n = Number(patch[k]);
                if (Number.isFinite(n)) entry[k] = Math.max(0, Math.min(100, Math.round(n)));
            }
        }
        if (patch.present !== undefined) entry.present = !!patch.present;
        entry.updatedAt = new Date().toISOString();
        stateUtil.addLog(state, 'char', `手动修改角色追踪：${entry.name}`);
        stateUtil.saveState(state);
        res.json({ ok: true, state: publicSummary(state) });
    }));

    router.post('/widgets/save', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const incoming = Array.isArray(req.body && req.body.widgets) ? req.body.widgets : null;
        if (!incoming) { res.status(400).json({ ok: false, error: '缺少 widgets 列表' }); return; }
        // 户型配置必须是完整合法 JSON：旧版服务端曾把它截断到 30000 字导致保存后 JSON 损坏、地图消失。
        // 这里宁可拒绝保存并保留当前可用配置，也绝不把非法/超长截断的 JSON 写进存档。
        for (const w of incoming) {
            if (!w || String(w.type || '') !== 'homemap') continue;
            const rawHm = w.homeMapConfig != null ? w.homeMapConfig : (w.config && w.config.homeMapConfig);
            if (rawHm == null || rawHm === '') continue;
            if (typeof rawHm === 'string' || typeof rawHm === 'number') {
                const text = String(rawHm);
                if (text.length > 1500000) { res.status(413).json({ ok: false, error: `户型配置太大（${text.length} 字，上限 1500000 字），未保存，当前配置保持不变` }); return; }
                try {
                    const obj = JSON.parse(text);
                    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new Error('必须是 JSON 对象');
                } catch (err) {
                    res.status(400).json({ ok: false, error: `户型配置 JSON 格式不对：${err.message}（未保存，当前配置保持不变）` });
                    return;
                }
            }
        }
        const before = Array.isArray(state.hud.widgets) ? state.hud.widgets : [];
        let next = incoming.slice(0, 12).map((w, i) => hud.normalizeWidget(w, i)).filter(Boolean);
        // 父子归属校验：清掉指向不存在 / 自指 / 成环的 parentId；旧事件规则只有 mapWidgetId 时自动补归属
        next = widgetTree.normalizeWidgetParents(next);
        // 旧页面缓存可能带着很久以前的控件列表回来保存（host_director 还是初始的空配置）。
        // 如果它提交的主持人配置是「全空 + 关掉主持控制」而服务端已有有效配置，保留服务端配置，避免旧缓存把主/副主持覆盖没。
        const oldHost = before.find(w => w && w.type === 'host_director');
        const oldCfg = oldHost && oldHost.config && typeof oldHost.config === 'object' ? oldHost.config : {};
        const oldHasHost = !!(oldCfg.mainHostName || oldCfg.supportHostName || oldCfg.mainHostPrompt || oldCfg.supportHostPrompt || (oldCfg.charCamps && Object.keys(oldCfg.charCamps).length));
        const hostIdx = next.findIndex(w => w && w.type === 'host_director');
        if (oldHost && hostIdx < 0) {
            next.push(hud.normalizeWidget(Object.assign({}, oldHost), next.length));
            stateUtil.addLog(state, 'widget', '旧页面提交的控件列表缺少主持人控件，已保留现有主持人配置');
        } else if (oldHasHost && hostIdx >= 0) {
            const inc = next[hostIdx];
            const ic = inc.config && typeof inc.config === 'object' ? inc.config : {};
            const incHasHost = !!(ic.mainHostName || ic.supportHostName || ic.mainHostPrompt || ic.supportHostPrompt || (ic.charCamps && Object.keys(ic.charCamps).length));
            if (!incHasHost && ic.hostControl === false) {
                const keep = Object.assign({}, inc, {
                    config: JSON.parse(JSON.stringify(oldCfg)),
                    owner: inc.owner || oldHost.owner || '',
                });
                next[hostIdx] = hud.normalizeWidget(keep, hostIdx);
                stateUtil.addLog(state, 'widget', '已忽略旧页面提交的空主持人配置，保留现有主/副主持设置');
            }
        }
        const fired = hud.expiredTimersBetween(before, next);
        state.hud.widgets = next;
        if (fired.length) {
            state.hud.expiredTimers = (Array.isArray(state.hud.expiredTimers) ? state.hud.expiredTimers : []).concat(fired).slice(-8);
            for (const f of fired) stateUtil.addLog(state, 'widget', `倒计时归零：${f.label}`);
        }
        stateUtil.addLog(state, 'widget', `HUD 控件已更新（${next.length} 个）`);
        stateUtil.saveState(state);
        logEvent(`HUD 控件更新 → 共 ${next.length} 个${fired.length ? `，倒计时归零：${fired.map(f => f.label).join('、')}` : ''}`);
        res.json({ ok: true, state: publicSummary(state), expired: fired });
    }));

    router.post('/schedule/action', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        try {
            const b = req.body || {};
            // 能力探测：前端保存 schedule 控件前先 ping，旧版服务端插件没有这个路由 → 前端会提示重启酒馆而不是写坏控件
            if (String(b.action || '') === 'ping') { res.json({ ok: true, supported: true }); return; }
            const result = scheduleEngine.applyAction(state, String(b.widgetId || ''), String(b.action || ''), b);
            if (!result.ok) { res.status(400).json(result); return; }
            stateUtil.saveState(state);
            if (b.action === 'advance' || b.action === 'setTime') {
                logEvent(`作息调度台：时间 → ${stateUtil.formatTime(state)}${Array.isArray(result.moved) && result.moved.length ? `，按日程移动 ${result.moved.map(m => `${m.char}→${m.to}`).join('、')}` : ''}`);
            } else if (b.action === 'resolveDeviation' || b.action === 'resolveAll') {
                logEvent(`作息调度台：${b.ignore === true ? '忽略' : '归位'}位置偏差`);
            }
            res.json({ ok: true, scheduleResult: result, state: publicSummary(state) });
        } catch (err) {
            res.json({ ok: false, error: String(err && err.message || err) });
        }
    }));

    router.post('/party/sheet', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const name = String((req.body && req.body.name) || state.playerName || '').trim();
        if (!name) { res.status(400).json({ ok: false, error: '缺少名字' }); return; }
        const ruleset = rulesets.getRuleset(state);
        if (!stateUtil.findPartyMember(state, name)) state.party.push({ name, characterId: '', sheet: {}, live: {}, notes: '' });
        const member = rulesets.ensureSheet(state, name, ruleset);
        const patch = (req.body && req.body.sheet) || {};
        if (patch.attributes && typeof patch.attributes === 'object') Object.assign(member.sheet.attributes, patch.attributes);
        if (patch.skills && typeof patch.skills === 'object') Object.assign(member.sheet.skills, patch.skills);
        if (patch.pools && typeof patch.pools === 'object') {
            for (const [k, v] of Object.entries(patch.pools)) {
                if (typeof v === 'number') member.sheet.pools[k] = { value: v, max: (member.sheet.pools[k] && member.sheet.pools[k].max) || v, temp: 0 };
                else if (v && typeof v === 'object') member.sheet.pools[k] = Object.assign({ value: 0, max: 10, temp: 0 }, v);
            }
        }
        if (Array.isArray(patch.conditions)) member.sheet.conditions = patch.conditions;
        stateUtil.saveState(state);
        res.json({ ok: true, member });
    }));

    router.post('/checkpoint/create', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const cp = stateUtil.createCheckpoint(state, (req.body && req.body.label) || '', (req.body && req.body.scope) || 'manual', { chatIndex: req.body && req.body.chatIndex });
        stateUtil.saveState(state);
        logEvent(`检查点已保存 → 「${cp.label}」（第 ${cp.turnNumber} 回合）`);
        res.json({ ok: true, checkpoint: { id: cp.id, label: cp.label, createdAt: cp.createdAt, turnNumber: cp.turnNumber, chatIndex: cp.chatIndex } });
    }));

    router.post('/checkpoint/restore', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const info = stateUtil.restoreCheckpoint(state, String((req.body && req.body.id) || ''));
        if (!info) { res.status(404).json({ ok: false, error: '找不到该检查点' }); return; }
        // 聊天记录会被裁回检查点当时的位置：之后的每轮数值快照一并作废
        let prunedSnapshots = 0;
        try { if (info.chatIndex != null) prunedSnapshots = stateUtil.pruneTurnSnapsFrom(state.chatId, info.chatIndex); } catch (err) { console.warn('[marinara-engine] prune snapshots on restore', err && err.message); }
        stateUtil.saveState(state);
        logEvent(`检查点已恢复 → 「${info.label}」${info.chatIndex != null ? `（聊天记录回退到第 ${info.chatIndex} 条之前）` : '（仅数值，未记录聊天位置）'}`);
        res.json({ ok: true, state: publicSummary(state), checkpoint: info, prunedSnapshots });
    }));

    router.post('/session/end', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        world.endSession(state, (req.body && req.body.summary) || '', { chatIndex: req.body && req.body.chatIndex });
        res.json({ ok: true, state: publicSummary(state) });
    }));

    router.post('/session/start', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        state.active.state = 'exploration';
        state.active.combat = null;
        state.active.turnNumber = 0;
        stateUtil.addLog(state, 'session', `第 ${state.active.sessionNumber} 场开始`);
        stateUtil.saveState(state);
        res.json({ ok: true, state: publicSummary(state) });
    }));
}

module.exports = { registerSessionRoutes };
