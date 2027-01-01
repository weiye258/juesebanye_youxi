'use strict';

// 回合链路：提示词拼装 / 生成前准备 / 生成后解析 / 快照回退 / 掷骰 / 导演注入 / 舞台
const { getState, logEvent, brief, guard } = require('./kit');
const { publicSummary } = require('./summary');
const stateUtil = require('../engine/state');
const rulesets = require('../engine/rulesets');
const tags = require('../engine/tags');
const prompts = require('../engine/prompts');
const perception = require('../engine/perception');
const turnPolicy = require('../engine/turn-policy');
const promptPresets = require('../engine/prompt-presets');
const movement = require('../engine/movement');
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

    // 手动切换下一拍由谁主持 / 锁定哪个接话角色（下一拍调度控件上的下拉框调用）
    router.post('/host/next', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const widgets = (state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
        const hw = widgets.find(w => w && w.type === 'host_director' && w.enabled !== false);
        if (!hw) { res.json({ ok: false, error: '当前会话没有下一拍调度控件' }); return; }
        const raw = String((req.body && req.body.nextSpeaker) || '').trim().slice(0, 60);
        const cfg = (hw.config && typeof hw.config === 'object') ? hw.config : {};
        const known = new Set();
        for (const m of ((state.roster && state.roster.members) || [])) if (m && m.name) known.add(String(m.name));
        for (const c of ((state.hud && state.hud.chars) || [])) if (c && c.name) known.add(String(c.name));
        for (const n of String(cfg.supportScope || '').split(/[,，、\s]+/)) if (n.trim()) known.add(n.trim());
        for (const n of Object.keys((cfg.charCamps && typeof cfg.charCamps === 'object') ? cfg.charCamps : {})) known.add(n);
        if (raw && !known.has(raw)) { res.json({ ok: false, error: `下一拍角色「${raw}」不在当前登场角色里` }); return; }
        if (!state.active || typeof state.active !== 'object') state.active = {};
        state.active.nextSpeaker = raw;
        if (raw) hw.config = Object.assign({}, cfg, { lastNext: raw });
        const hostInfo = prompts.currentHostInfo(state);
        const hostName = hostInfo ? hostInfo.name : '主主持';
        stateUtil.addLog(state, 'host', raw ? `手动切换下一拍：${hostName}（接话 ${raw}）` : `手动切换下一拍：${hostName}（不锁定角色）`);
        stateUtil.saveState(state);
        logEvent(`下一拍主持手动切换 → ${hostName}${raw ? `（接话：${raw}）` : '（不锁定角色）'}`);
        res.json({ ok: true, nextSpeaker: raw, hostName, state: publicSummary(state) });
    }));

    // NTR 情景面板的记录投影：直接复用地图感知 / 当前接话视角过滤酒馆历史（只读预览，不另存账本）
    router.post('/ntr/view', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const messages = Array.isArray(req.body && req.body.messages) ? req.body.messages.slice(-40) : [];
        const requestedRaw = req.body && req.body.viewer;
        const requested = typeof requestedRaw === 'string' ? requestedRaw.trim() : '';
        const next = String((state.active && state.active.nextSpeaker) || '').trim();
        const viewer = requested === '__all__' ? '' : ((requested && requested !== '__auto__') ? requested : next);
        const widgets = (state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
        const mapW = widgets.find(w => w && w.type === 'homemap');
        const mapCfg = (req.body && req.body.homeMapConfig) || (mapW && mapW.homeMapConfig) || '';
        let filtered = { history: messages, meta: null, viewer };
        try {
            filtered = perception.filterRoleplayHistory(state, messages, mapCfg, {
                allowGame: true,
                viewer,
                narratorMode: !viewer,
                ignoreGroupNudge: true,
            });
        } catch (err) {
            logEvent(`NTR 记录投影失败：${err && err.message ? err.message : err}`);
        }
        let scene = null;
        try {
            scene = perception.buildSceneView(state, mapCfg, {
                viewer: filtered.viewer || viewer,
                messages,
            });
        } catch (err) {
            logEvent(`NTR 同房舞台计算失败：${err && err.message ? err.message : err}`);
        }
        res.json({ ok: true, viewer: filtered.viewer || viewer, history: filtered.history || messages, meta: filtered.meta || null, scene });
    }));

    // 同房声源（电视等）运行时开关 / 音量：写入 state.soundState，参与回合快照回退
    router.post('/ntr/sound', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const id = String((req.body && req.body.emitter) || '').trim().slice(0, 40);
        if (!id) { res.status(400).json({ ok: false, error: '缺少声源 id' }); return; }
        if (!state.soundState || typeof state.soundState !== 'object') state.soundState = {};
        if (!state.soundState.emitters || typeof state.soundState.emitters !== 'object') state.soundState.emitters = {};
        const cur = state.soundState.emitters[id] && typeof state.soundState.emitters[id] === 'object' ? state.soundState.emitters[id] : {};
        if (req.body && req.body.on !== undefined) cur.on = !!req.body.on;
        if (req.body && req.body.volume !== undefined && Number.isFinite(Number(req.body.volume))) {
            cur.volume = Math.max(0, Math.min(1, Number(req.body.volume)));
        }
        state.soundState.emitters[id] = cur;
        stateUtil.saveState(state);
        logEvent(`同房声源 → ${id} ${cur.on === false ? '关' : '开'}${cur.volume != null ? `（音量 ${Math.round(Number(cur.volume) * 100)}%）` : ''}`);
        res.json({ ok: true, emitter: id, soundState: state.soundState });
    }));

    router.post('/turn/prepare', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const b = req.body || {};
        // 对话模式（Conversation）：只注入对话专用提示词，不改历史、不跑世界/感知/HUD、不注入游戏标签
        if (state.mode === 'conversation') {
            if (state.conversationPromptEnabled === false) {
                res.json({ ok: true, mode: 'conversation', disabled: true, stable: '', turn: '', history: undefined, state: publicSummary(state) });
                return;
            }
            const userName = String(state.playerName || '玩家');
            const rawPrompt = String(state.conversationPrompt || '').trim() || promptPresets.get('conversationRules');
            const stable = rawPrompt.replace(/\{\{\s*(user|player)\s*\}\}/g, userName);
            res.json({ ok: true, mode: 'conversation', disabled: false, stable, turn: '', state: publicSummary(state) });
            return;
        }
        const mode = state.mode === 'game' ? 'game' : 'roleplay';
        const speakerLockActive = mode === 'roleplay' && b.speakerLock === true;
        const targetSpeaker = String(b.targetSpeaker || '').trim();
        if (speakerLockActive && b.lastUserText && b.recordFacts !== false) {
            const names = turnPolicy.collectCandidateNames(state, Array.isArray(b.history) ? b.history : []);
            const applied = turnPolicy.applyPresenceFactsToState(state, turnPolicy.extractPresenceFacts(String(b.lastUserText), names, state.playerName));
            if (applied.length) stateUtil.saveState(state);
        }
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
        const hostNow = mode === 'game' ? prompts.currentHostInfo(state) : null;
        // 规则事件归属：默认属于主主持；只有规则/作息控件显式归给配角主持时，配角回合才投喂并消费。
        let includeRuleEvents = true;
        if (hostNow && hostNow.isSupport) {
            const widgets = (state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
            const hw = widgets.find(w => w && w.type === 'host_director' && w.enabled !== false);
            const hcfg = (hw && hw.config && typeof hw.config === 'object') ? hw.config : {};
            const supportName = String(hcfg.supportHostName || '配角主持').trim() || '配角主持';
            const camps = (hcfg.charCamps && typeof hcfg.charCamps === 'object') ? hcfg.charCamps : {};
            const ownerIsSupport = owner => {
                const o = String(owner || '').trim();
                return !!o && (o === supportName || o === '配角主持' || o === '副主持' || o.startsWith('配角')
                    || camps[o] === 'support' || camps[o] === '配角阵营');
            };
            includeRuleEvents = widgets.some(w => w && w.enabled !== false
                && (w.type === 'rules' || w.type === 'schedule') && ownerIsSupport(w.owner));
        }
        // 发送前也评估一次阈值规则：手动改数值 / 上一回合外部改动，能在本回合提示词里立即生效，不必等模型先回一轮。
        if (includeRuleEvents) {
            try {
                const preRuleCfg = (req.body && req.body.ruleConfig) || ruleEngine.readStateRuleConfig(state) || '';
                ruleEngine.applyRuleTrigger(state, preRuleCfg, mapCfg);
            } catch (err) {
                logEvent(`生成前事件规则执行失败：${err && err.message ? err.message : err}`);
            }
        }
        const rawHistory = (req.body && Array.isArray(req.body.history)) ? req.body.history : null;
        let historyOut;
        let ctxMeta = null;
        let viewer = '';
        // 扮演模式，或主持模式且地图声音感知开启（mapSound）：按「当前生成角色 / 在场角色能否听到」处理历史对话（听不清漏字、听不到留空）。
        const mapSound = !!(mode === 'game' && req.body && req.body.mapSound);
        if ((mode === 'roleplay' || mapSound || speakerLockActive) && rawHistory) {
            try {
                if (speakerLockActive) {
                    const filtered = perception.filterRoleplayHistory(state, rawHistory, mapCfg, {
                        viewer: targetSpeaker || undefined,
                        narratorMode: !targetSpeaker,
                        ignoreGroupNudge: true,
                    });
                    ctxMeta = filtered.meta;
                    viewer = (filtered.meta && filtered.meta.viewer) || targetSpeaker || filtered.viewer || '';
                    const effSpeaker = targetSpeaker || viewer || '';
                    historyOut = turnPolicy.rewriteHistoryForSpeaker(filtered.history, effSpeaker, state.playerName);
                    viewer = effSpeaker;
                } else if (mapSound) {
                    // 主持模式 + 地图声音：本拍由 active.nextSpeaker 决定按谁的听觉裁剪历史；
                    // 若它不在角色名单里（例如纯旁白回合），则保留完整历史，只给在场角色算「没听清/没听到」例外。
                    const nextSpeaker = String((state.active && state.active.nextSpeaker) || '').trim();
                    const filtered = perception.filterRoleplayHistory(state, rawHistory, mapCfg, {
                        allowGame: true,
                        viewer: nextSpeaker,
                        narratorMode: true,
                        ignoreGroupNudge: true,
                    });
                    historyOut = filtered.history;
                    ctxMeta = filtered.meta;
                    viewer = filtered.viewer || '';
                } else {
                    // 插件自己的静默生成 = 旁白 / 主持人在写整个场景：历史原文完整保留给旁白，另给在场角色各算一份「实际听到的历史」。
                    // 只有真正的单角色回复（酒馆群聊直接抽某个角色卡回复）才按该角色听觉裁剪历史。
                    const quietMode = !!(req.body && req.body.quietMode) || mapSound;
                    const filtered = perception.filterRoleplayHistory(state, rawHistory, mapCfg, { narratorMode: quietMode, ignoreGroupNudge: quietMode });
                    historyOut = filtered.history;
                    ctxMeta = filtered.meta;
                    viewer = filtered.viewer || '';
                }
            } catch (err) {
                logEvent(`历史听觉过滤失败：${err && err.message ? err.message : err}`);
            }
        }
        const stable = prompts.buildStablePrompt(state, mode);
        const scenePresent = ctxMeta && Array.isArray(ctxMeta.present) ? ctxMeta.present : null;
        const hideQuests = !!(ctxMeta && (ctxMeta.viewer || (scenePresent && scenePresent.length)));
        const viewerRoom = (ctxMeta && ctxMeta.viewerRoom) || '';
        // 配角主持回合：把地图/在场检测到的配角（不要求预先绑定名单）自己的历史聊天与状态存进本拍上下文。
        let supportContext = '';
        if (mode === 'game') {
            try {
                supportContext = prompts.buildSupportContextBlock(state, { history: rawHistory || [] });
            } catch (err) {
                logEvent(`配角聊天上下文注入失败：${err && err.message ? err.message : err}`);
            }
        }
        const turnParts = [];
        if (speakerLockActive && targetSpeaker) {
            const spDecision = turnPolicy.resolveNextSpeaker(state, { history: rawHistory || [], preferredName: targetSpeaker });
            turnParts.push(turnPolicy.buildSpeakerLockBlock(targetSpeaker, spDecision.blocked, state.playerName));
            if (spDecision.blocked.length) logEvent(`扮演发言锁定 → 本拍锁「${targetSpeaker}」，屏蔽：${spDecision.blocked.map(x => x.name + '(' + x.reason + ')').join('、')}`);
        }
        turnParts.push(prompts.buildTurnPrompt(state, mode, {
            homeMapConfig: mapCfg,
            viewer,
            viewerRoom,
            sceneDetailNames: viewer ? null : scenePresent,
            hideQuests,
            includeRuleEvents,
            supportContextBlock: supportContext,
        }));
        if ((mode === 'roleplay' || mapSound) && ctxMeta) {
            const iso = perception.buildContextIsolationBlock(state, mapCfg, ctxMeta);
            if (iso) turnParts.push(iso);
        }
        turnParts.push(prompts.buildDirectorInjection(state, { viewer }));
        const turn = turnParts.filter(Boolean).join('\n\n');
        // 事件规则投喂一次即可；角色位置、窥视标记等由程序改状态，后续回合的感知卡会自动延续
        if (includeRuleEvents && ruleEngine.markRuleEventsDelivered(state)) stateUtil.saveState(state);
        logEvent(`本聊天生效设置 → ${settingsLine(state)}`);
        const hostLog = hostNow ? `｜本拍主持：${hostNow.isSupport ? '配角主持' : '主主持'}「${hostNow.name}」${hostNow.next ? `（下一拍：${hostNow.next}）` : ''}` : '';
        logEvent(`生成前注入提示词 → ${modeLabel(mode)}模式${hostLog}｜固定层 ${stable.length} 字 + 回合层 ${turn.length} 字${state.world.overview ? '（含世界概述）' : '（世界概述为空）'}｜世界「${state.world.name || '未命名'}」`);
        if (ctxMeta) {
            if (ctxMeta.mode === 'narrator' && ctxMeta.knowledge) {
                logEvent(`听觉上下文隔离 → 旁白模式（完整历史保留不截断）｜在场 ${(ctxMeta.present || []).join('、') || '无'}｜已为 ${Object.keys(ctxMeta.knowledge).join('、') || '无'} 生成角色专属听觉历史（漏字「${ctxMeta.missingChar || '□'}」）`);
            } else {
                logEvent(`听觉上下文隔离 → ${ctxMeta.viewer ? `视角 ${ctxMeta.viewer}` : `在场 ${(ctxMeta.audience || []).join('、')}`}｜改写 ${ctxMeta.changed || 0} 段（模糊 ${ctxMeta.masked || 0}，听不到 ${ctxMeta.hidden || 0}，漏字「${ctxMeta.missingChar || '□'}」）`);
            }
        }
        logEvent(`注入内容开头 → 固定层「${brief(stable)}」｜回合层「${brief(turn)}」${supportContext ? '｜已注入配角聊天上下文' : ''}`);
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
        if (state.mode === 'conversation' && !(req.body && req.body.force)) {
            res.json({ ok: true, text, cards: [], effects: [], state: publicSummary(state), skipped: true });
            return;
        }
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
        // 本回合移动轨迹：从原始正文识别「走进厨房 / 晃回客厅」等位移，再与最终 [char]/规则站位对账，
        // 供 HUD 地图展示同回合内的进出路径（模型只在结尾写一条最终位置时也能看到中途移动）。
        try {
            const moves = movement.inferTurnMoves(state, (req.body && req.body.homeMapConfig) || '', text, preScene);
            const moveText = movement.formatMoves(moves);
            if (moveText) logEvent(`回合移动 → ${moveText}`);
        } catch (err) {
            state.turnMoves = [];
            logEvent(`回合移动解析失败：${err && err.message ? err.message : err}`);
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
