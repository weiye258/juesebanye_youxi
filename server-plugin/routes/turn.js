'use strict';

// 回合链路：提示词拼装 / 生成前准备 / 生成后解析 / 快照回退 / 掷骰 / 导演注入 / 舞台
const { getState, logEvent, brief, guard } = require('./kit');
const { publicSummary } = require('./summary');
const stateUtil = require('../engine/state');
const rulesets = require('../engine/rulesets');
const tags = require('../engine/tags');
const prompts = require('../engine/prompts');
const perception = require('../engine/perception');
const ruleEngine = require('../engine/ruleEngine');
const scheduleEngine = require('../engine/schedule');
const { settingsLine, modeLabel } = require('../engine/report');

function registerTurnRoutes(router) {
    router.post('/prompt', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const part = String((req.body && req.body.part) || 'both');
        const mode = String((req.body && req.body.mode) || state.mode);
        const mapCfg = (req.body && req.body.homeMapConfig) || '';
        res.json({
            ok: true,
            stable: (part === 'both' || part === 'stable') ? prompts.buildStablePrompt(state, mode) : '',
            turn: (part === 'both' || part === 'turn') ? prompts.buildTurnPrompt(state, mode, { homeMapConfig: mapCfg }) : '',
            director: (part === 'both' || part === 'director') ? prompts.buildDirectorInjection(state) : '',
        });
    }));

    router.post('/turn/prepare', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const mode = state.mode === 'game' ? 'game' : 'roleplay';
        // 作息调度台：生成前把当前时间对应的角色位置同步好（首次补全位置；剧情造成的位置差异记为偏差，不瞬移）
        try {
            const sw = scheduleEngine.findWidget(state);
            if (sw) {
                const sr = scheduleEngine.syncNow(state, sw);
                if (sr.changed) stateUtil.saveState(state);
                if (sr.moved && sr.moved.length) logEvent(`作息调度台：${sr.moved.map(m => `${m.char} ${m.from || '未记录'}→${m.to}`).join('、')}`);
            }
        } catch (err) {
            logEvent(`作息调度台同步失败：${err && err.message ? err.message : err}`);
        }
        const mapCfg = (req.body && req.body.homeMapConfig) || '';
        const rawHistory = (req.body && Array.isArray(req.body.history)) ? req.body.history : null;
        let historyOut;
        let ctxMeta = null;
        let viewer = '';
        // 扮演模式：按「当前生成角色 / 在场角色能否听到」过滤历史对话（听不清漏字、听不到留空）。
        if (mode === 'roleplay' && rawHistory) {
            try {
                const quietMode = !!(req.body && req.body.quietMode);
                // 插件自己的静默生成 = 旁白 / 主持人在写整个场景：历史原文完整保留给旁白，另给在场角色各算一份「实际听到的历史」。
                // 只有真正的单角色回复（酒馆群聊直接抽某个角色卡回复）才按该角色听觉裁剪历史。
                const filtered = perception.filterRoleplayHistory(state, rawHistory, mapCfg, { narratorMode: quietMode, ignoreGroupNudge: quietMode });
                historyOut = filtered.history;
                ctxMeta = filtered.meta;
                viewer = filtered.viewer || '';
            } catch (err) {
                logEvent(`历史听觉过滤失败：${err && err.message ? err.message : err}`);
            }
        }
        const stable = prompts.buildStablePrompt(state, mode);
        const scenePresent = ctxMeta && Array.isArray(ctxMeta.present) ? ctxMeta.present : null;
        const hideQuests = !!(ctxMeta && (ctxMeta.viewer || (scenePresent && scenePresent.length)));
        const turnParts = [prompts.buildTurnPrompt(state, mode, {
            homeMapConfig: mapCfg,
            viewer,
            sceneDetailNames: viewer ? null : scenePresent,
            hideQuests,
        })];
        if (mode === 'roleplay' && ctxMeta) {
            const iso = perception.buildContextIsolationBlock(state, mapCfg, ctxMeta);
            if (iso) turnParts.push(iso);
        }
        turnParts.push(prompts.buildDirectorInjection(state));
        const turn = turnParts.filter(Boolean).join('\n\n');
        // 事件规则投喂一次即可；角色位置、窥视标记等由程序改状态，后续回合的感知卡会自动延续
        if (ruleEngine.markRuleEventsDelivered(state)) stateUtil.saveState(state);
        logEvent(`本聊天生效设置 → ${settingsLine(state)}`);
        logEvent(`生成前注入提示词 → ${modeLabel(mode)}模式｜固定层 ${stable.length} 字 + 回合层 ${turn.length} 字${state.world.overview ? '（含世界概述）' : '（世界概述为空）'}｜世界「${state.world.name || '未命名'}」`);
        if (ctxMeta) {
            if (ctxMeta.mode === 'narrator' && ctxMeta.knowledge) {
                logEvent(`听觉上下文隔离 → 旁白模式（完整历史保留不截断）｜在场 ${(ctxMeta.present || []).join('、') || '无'}｜已为 ${Object.keys(ctxMeta.knowledge).join('、') || '无'} 生成角色专属听觉历史（漏字「${ctxMeta.missingChar || '□'}」）`);
            } else {
                logEvent(`听觉上下文隔离 → ${ctxMeta.viewer ? `视角 ${ctxMeta.viewer}` : `在场 ${(ctxMeta.audience || []).join('、')}`}｜改写 ${ctxMeta.changed || 0} 段（模糊 ${ctxMeta.masked || 0}，听不到 ${ctxMeta.hidden || 0}，漏字「${ctxMeta.missingChar || '□'}」）`);
            }
        }
        logEvent(`注入内容开头 → 固定层「${brief(stable)}」｜回合层「${brief(turn)}」`);
        res.json({
            ok: true,
            mode,
            stable,
            turn,
            history: historyOut,
            contextMeta: ctxMeta || undefined,
            tagManual: state.diceEnabled === true ? prompts.gmFullTagManual(state) : prompts.gmLightTagManual(state),
            state: publicSummary(state),
        });
    }));

    router.post('/turn/process', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const text = String((req.body && req.body.text) || '');
        if (!text) { res.json({ ok: true, text: '', cards: [], effects: [] }); return; }
        // 记录本回合开始前的站位，供「听觉上下文隔离」判断这一回合谁在场、谁隔着墙。
        const preScene = {
            mode: state.mode,
            playerName: state.playerName,
            active: JSON.parse(JSON.stringify(state.active || {})),
            hud: { chars: JSON.parse(JSON.stringify((state.hud && state.hud.chars) || [])) },
            world: { npcs: JSON.parse(JSON.stringify((state.world && state.world.npcs) || [])) },
        };
        const preTurnClock = state.active && state.active.gameTime ? JSON.stringify(state.active.gameTime) : '';
        const result = tags.processTurn(state, text, { seed: req.body.seed, cursor: req.body.cursor });
        // 作息调度台：回合推进（模型没用 [time advance] 改动时间时按设置自动走表）→ 按日程跟走 / 记录位置偏差
        try {
            const sw = scheduleEngine.findWidget(state);
            if (sw) {
                const postClock = state.active && state.active.gameTime ? JSON.stringify(state.active.gameTime) : '';
                const timeChanged = postClock !== preTurnClock;
                const sr = scheduleEngine.afterTurn(state, { timeChanged });
                if (sr) {
                    if (sr.advanced) logEvent(`作息调度台：自动推进 ${sr.stepMinutes} 分钟 → ${stateUtil.formatTime(state)}`);
                    if (sr.moved && sr.moved.length) logEvent(`作息调度台：${sr.moved.map(m => `${m.char} ${m.from || '未记录'}→${m.to}（${m.reason}）`).join('、')}`);
                    if (sr.deviations && sr.deviations.length) logEvent(`作息调度台：位置偏差 ${sr.deviations.map(d => `${d.char}实际在${d.actual}（日程${d.expected}）`).join('、')}`);
                }
            }
        } catch (err) {
            logEvent(`作息调度台回合推进失败：${err && err.message ? err.message : err}`);
        }
        // 事件规则插件（阈值触发器）：值变化后按设置页保存的规则通用执行 when → who → actions
        let ruleEvents = [];
        try {
            const ruleCfgRaw = (req.body && req.body.ruleConfig) || ruleEngine.readStateRuleConfig(state) || '';
            ruleEvents = ruleEngine.applyRuleTrigger(state, ruleCfgRaw, (req.body && req.body.homeMapConfig) || '');
            for (const ev of ruleEvents) {
                if (ev.type === 'move_to_peep') logEvent(`规则触发：${ev.ruleName} → ${ev.who} ${ev.fromRoomName}→${ev.toRoomName}（${ev.peepName}）`);
                else if (ev.type === 'move_to_room') logEvent(`规则触发：${ev.ruleName} → ${ev.who} 移动到 ${ev.toRoomName}`);
                else if (ev.type === 'character_reply') logEvent(`发送触发器：${ev.ruleName} → ${ev.who} 主动回复（${ev.auto === false ? '等下次发送' : '自动续写'}）`);
                else if (ev.type === 'send_prompt') logEvent(`发送触发器：${ev.ruleName} → 提示词 → 模型（${ev.auto === false ? '等下次发送' : '自动续写'}）`);
                else if (ev.type === 'narrate') logEvent(`阈值提示注入：${ev.ruleName} → ${String(ev.text || '').slice(0, 160)}`);
            }
        } catch (err) {
            logEvent(`事件规则执行失败：${err && err.message ? err.message : err}`);
        }
        // 开场（第 0 回合）已由模型写出并解析完，清掉开场标记，之后按正常回合推进。
        if (state.active && state.active.openingPending) {
            state.active.openingPending = false;
            logEvent('开场场景已生成并解析（TURN 0）');
        }
        // 上一轮已经展示过「倒计时归零」提示，这轮模型看完并演出后清掉。
        if (Array.isArray(state.hud.expiredTimers) && state.hud.expiredTimers.length) state.hud.expiredTimers = [];
        // 扮演模式：把本回合的发生地点 / 当时每个角色的站位记进听力账本，下一轮按能否听到过滤历史。
        try {
            const rec = perception.recordTurn(state, (req.body && req.body.homeMapConfig) || '', {
                text: result.text,
                input: req.body && req.body.playerAction,
                preState: preScene,
            });
            if (rec) logEvent(`听力账本 → 记录第 ${(state.roleplayMemory && state.roleplayMemory.turns || []).length} 段（场景：${rec.roomName || '未知'}），在场：${(rec.participants || []).join('、') || '无'}`);
        } catch (err) {
            logEvent(`听力账本记录失败：${err && err.message ? err.message : err}`);
        }
        stateUtil.saveState(state);
        const tagCount = Array.isArray(result.tagsSeen) ? result.tagsSeen.length : 0;
        const errCount = Array.isArray(result.errors) ? result.errors.length : 0;
        logEvent(`解析回复 → 识别 ${tagCount} 个标签，生成 ${(result.cards || []).length} 张卡片${errCount ? `，${errCount} 个标签执行失败` : ''}`);
        res.json({
            ok: true,
            text: result.text,
            stageText: result.stageText,
            cards: result.cards,
            effects: result.effects,
            choices: result.choices,
            qte: result.qte,
            scene: result.scene,
            private: result.private,
            errors: result.errors,
            tagsSeen: result.tagsSeen,
            nextCursor: result.nextCursor,
            stateChanged: result.stateChanged,
            ruleEvents: ruleEvents.length ? ruleEvents : undefined,
            state: publicSummary(state),
        });
    }));

    router.post('/turn/snapshot', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const key = Number(req.body && req.body.key);
        if (!Number.isFinite(key) || key < 0) { res.status(400).json({ ok: false, error: '消息序号无效' }); return; }
        const ok = stateUtil.saveTurnSnap(state.chatId, key, state);
        res.json({ ok: true, key: Math.floor(key), saved: !!ok });
    }));

    router.get('/turn/snapshots', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const data = stateUtil.loadTurnSnaps(state.chatId);
        res.json({ ok: true, keys: Object.keys(data.snaps).map(Number).sort((a, b) => a - b) });
    }));

    router.post('/turn/rollback', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const key = Number(req.body && req.body.key);
        if (!Number.isFinite(key) || key < 0) { res.status(400).json({ ok: false, error: '消息序号无效' }); return; }
        const r = stateUtil.rollbackTurnSnap(state, key);
        if (!r.ok) { res.json({ ok: true, rolledBack: false, reason: r.reason || '' }); return; }
        stateUtil.saveState(state);
        logEvent(`删除 / 重生成记录 → 状态已回退到第 ${r.key} 条消息之前`);
        res.json({ ok: true, rolledBack: true, state: publicSummary(state) });
    }));

    router.post('/roll', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const body = req.body || {};
        const result = rulesets.resolveCheck(state, body, {});
        if (!result.ok) { res.status(400).json(result); return; }
        stateUtil.addLog(state, 'dice', result.card, result);
        stateUtil.saveState(state);
        logEvent(`手动掷骰 → ${result.who || ''} ${result.expression || ''}${result.total != null ? ` = ${result.total}` : ''}`);
        res.json({ ok: true, result });
    }));

    router.post('/opening/clear', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        state.active.openingPending = false;
        stateUtil.saveState(state);
        res.json({ ok: true, state: publicSummary(state) });
    }));

    router.post('/director/push', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const style = String((req.body && req.body.style) || 'natural');
        state.director.pushStory = state.director.pushStory && state.director.pushStory.style === style ? null : { style, armedAt: new Date().toISOString() };
        stateUtil.saveState(state);
        res.json({ ok: true, pushStory: state.director.pushStory });
    }));

    router.post('/director/plot', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const patch = (req.body && req.body.secretPlot) || {};
        Object.assign(state.director.secretPlot, patch);
        stateUtil.saveState(state);
        res.json({ ok: true, secretPlot: state.director.secretPlot });
    }));

    router.post('/stage', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const patch = (req.body && req.body.stage) || {};
        if (patch.background != null) state.stage.background = String(patch.background).slice(0, 600);
        if (Array.isArray(patch.sprites)) state.stage.sprites = patch.sprites.slice(0, 12).map(s => ({ name: String(s.name || '').slice(0, 80), side: s.side === 'right' ? 'right' : 'left', expression: String(s.expression || '').slice(0, 40), url: String(s.url || '').slice(0, 600), size: Math.max(20, Math.min(100, Number(s.size) || 60)), opacity: Math.max(0.1, Math.min(1, Number(s.opacity) || 1)) }));
        stateUtil.saveState(state);
        res.json({ ok: true, stage: state.stage });
    }));
}

module.exports = { registerTurnRoutes };
