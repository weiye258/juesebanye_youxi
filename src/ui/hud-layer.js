// HUD 层（P3 从 ui.js 的 createUI 闭包拆出）
// 负责：倒计时本地运行时（每秒走字 / 归零写回）、旧版地图开关→控件迁移、HUD 卡片拖拽、
// 双人姿势舞台、作息控件修复、主渲染 applyHud（pills / 地图 / 户型图 / 左右栏控件 / 角色卡 / 时钟）。
import { esc } from '../core/dom.js';
import { icon } from './icons.js';
import { zhWeather } from '../zh.js';
import { renderHudHomeMap, homemapWidget, nodemapWidget, applyHudHomeMapSize } from '../hudmap.js';
import { mountHudHomeMap3d, unmountHudHomeMap3d } from '../hudmap/hudmap3d.js';
import { rulesWidget } from '../rules.js';
import { makeDraggable } from '../draggable.js';
import { pairPoseName, mountPairStage, DEFAULT_PAIR_CFG } from '../pairstage.js';
import { SCHEDULE_DEFAULT_PROMPT } from '../schedule.js';
import { widgetTypePrompt } from '../widgets/registry.js';
import { fmtTimer } from '../widgets/render-body.js';
import { pairPoseOptionsHtml } from '../widgets/editor-fields.js';
import { renderWidget, renderMap, renderCharCards, renderQuestCard, renderClocks } from './widgets-view.js';
import { syncFeatureWidgets } from '../widgets/feature-widgets.js';
import { isWidgetHidden } from '../domains/widget-tree.js';
import { shouldHidePageHud } from '../core/mode.js';

export function createHudLayer(deps) {
    const { settings, handlers, hudRoot, hudEls, hiddenWidgets, blankWidget, newWidgetId, loadCollapsed, loadHiddenWidgets, showToast, getLastState } = deps;
    const timerRuntime = new Map();
    let timerInterval = null;

    // ── 倒计时：本地每秒走字，归零后写回服务端并提醒主持人演后果（Marinara 原版做法）──
    function syncTimers(widgets) {
        const timers = (widgets || []).filter(w => w && w.type === 'timer');
        const ids = new Set(timers.map(w => w.id));
        for (const id of Array.from(timerRuntime.keys())) if (!ids.has(id)) timerRuntime.delete(id);
        for (const w of timers) {
            const cur = timerRuntime.get(w.id);
            const sec = Math.max(0, Number(w.seconds) || 0);
            const run = w.running === true;
            if (!cur || cur.fromSeconds !== sec || cur.fromRunning !== run) {
                timerRuntime.set(w.id, { remaining: sec, running: run, fromSeconds: sec, fromRunning: run });
            }
        }
        paintTimers();
        if (!timerInterval) timerInterval = setInterval(tickTimers, 1000);
    }
    function paintTimers() {
        hudRoot.querySelectorAll('[data-timer-id]').forEach(el => {
            const rt = timerRuntime.get(el.dataset.timerId);
            if (!rt) return;
            el.textContent = `${rt.running ? '⏳' : '⏱'} ${fmtTimer(Math.max(0, rt.remaining))}`;
            el.classList.toggle('running', rt.running && rt.remaining > 0);
            el.classList.toggle('expired', !rt.running && rt.remaining <= 0);
        });
    }
    async function tickTimers() {
        if (!getLastState()) return;
        const expired = [];
        for (const [id, rt] of timerRuntime) {
            if (!rt.running || rt.remaining <= 0) continue;
            rt.remaining -= 1;
            if (rt.remaining <= 0) { rt.remaining = 0; rt.running = false; expired.push(id); }
        }
        paintTimers();
        if (!expired.length) return;
        const widgets = (getLastState().hud && getLastState().hud.widgets) || [];
        const next = widgets.map(w => expired.includes(w.id) ? Object.assign({}, w, { seconds: 0, running: false }) : w);
        for (const id of expired) {
            const w = widgets.find(x => x.id === id);
            if (w) showToast(`⏰ ${w.label || w.id} 倒计时归零`);
        }
        try { if (handlers.saveWidgets) await handlers.saveWidgets(next); }
        catch (err) { showToast('Marinara: 倒计时写回失败 ' + (err && err.message ? err.message : '')); }
    }

    // ── HUD 层（游戏界面）──
    const mapWidgetMigratedChats = new Set();
    // 旧版「家庭户型图 / 节点地图」是独立开关；现在它们都是 state.hud.widgets 里的正式控件。
    // 进入已有会话时如果还没迁移，自动补上对应控件（旧开关明确关掉的不迁移）。
    function maybeMigrateMapWidgets(state) {
        if (!state || !state.chatId) return;
        if (!state.mode || state.mode === 'conversation') return;
        if (mapWidgetMigratedChats.has(state.chatId)) return;
        mapWidgetMigratedChats.add(state.chatId);
        const toAdd = [];
        if (settings.hudHomeMap !== false && !homemapWidget(state)) {
            const def = blankWidget('homemap');
            def.id = newWidgetId('homemap');
            def.homeMapConfig = settings.hudHomeMapConfig || '';
            toAdd.push(def);
        }
        if (settings.hudNodeMap !== false && !nodemapWidget(state)) {
            const def = blankWidget('nodemap');
            def.id = newWidgetId('nodemap');
            toAdd.push(def);
        }
        if (settings.hudRuleEngine !== false && !rulesWidget(state)) {
            const mapForRule = homemapWidget(state) || toAdd.find(w => w && w.type === 'homemap');
            if (mapForRule || state.mode === 'game') {
                const def = blankWidget('rules');
                def.id = newWidgetId('rules');
                def.mapWidgetId = mapForRule ? String(mapForRule.id || '') : '';
                toAdd.push(def);
            }
        }
        if (!toAdd.length) return;
        state.hud = state.hud || {};
        // 放到最前面，避免超过 12 个时被服务端截断
        state.hud.widgets = toAdd.concat((state.hud.widgets) || []);
        // 已有事件规则控件但还没绑定地图时，顺手绑定当前会话的家庭户型图
        const curMap = toAdd.find(w => w && w.type === 'homemap') || homemapWidget(state);
        for (const w of (state.hud.widgets || [])) {
            if (w && w.type === 'rules' && !String(w.mapWidgetId || (w.config && w.config.mapWidgetId) || '').trim() && curMap) {
                w.mapWidgetId = String(curMap.id || '');
            }
        }
        if (handlers.saveWidgets) {
            handlers.saveWidgets(state.hud.widgets).catch(err => {
                showToast('Marinara: 迁移地图控件失败 ' + (err && err.message ? err.message : err));
            });
        }
    }

    // HUD 控件本身也能按住标题栏拖动（跨回合保留位置，存在浏览器本地；每个会话单独记）
    function wireHudWidgetDrags(chatId) {
        const cid = chatId || 'global';
        for (const container of [hudEls.bl, hudEls.r]) {
            if (!container) continue;
            container.querySelectorAll('.mari-wg[data-wg-id]').forEach(card => {
                const id = card.dataset.wgId;
                const head = card.querySelector('.mari-wg-head');
                if (!head || !id) return;
                const api = makeDraggable(head, card, `mari.wgtpos.${cid}.wg.${id}`);
                api.restore();
            });
        }
    }

    // ── 🎎 简易双人姿势舞台（纯 Canvas 2D，不加载模型；「双人物理模拟」自动显示）──
    function pairstageWidget(state) {
        const list = ((state && state.hud && state.hud.widgets) || []).filter(w => w && w.type === 'pairstage');
        if (list.length) return list[0];
        const worldName = String((state && state.world && state.world.name) || '');
        if (worldName.indexOf('双人物理') >= 0) {
            return {
                id: 'pairstage_auto', type: 'pairstage', label: '双人姿势', icon: '🎎',
                actorA: (state && state.playerName) || DEFAULT_PAIR_CFG.actorA,
                actorB: DEFAULT_PAIR_CFG.actorB, pose: DEFAULT_PAIR_CFG.pose, poseLabel: DEFAULT_PAIR_CFG.poseLabel,
                prompt: '', virtual: true,
            };
        }
        return null;
    }
    function pairOverrideKey(chatId, widgetId) { return `mari.pairstage.override.${chatId || 'global'}.${widgetId || 'auto'}`; }
    function readPairOverride(chatId, widgetId) {
        try { return JSON.parse(localStorage.getItem(pairOverrideKey(chatId, widgetId)) || '{}') || {}; } catch (_) { return {}; }
    }
    function writePairOverride(chatId, widgetId, patch) {
        try {
            const next = Object.assign({}, readPairOverride(chatId, widgetId), patch || {});
            localStorage.setItem(pairOverrideKey(chatId, widgetId), JSON.stringify(next));
            return next;
        } catch (_) { return patch || {}; }
    }
    function renderHudPairStage(state, baseWidget) {
        const host = hudEls.pairstage;
        if (!host) return;
        if (!baseWidget) { host.style.display = 'none'; return; }
        const chatId = state.chatId || 'global';
        const wid = String(baseWidget.id || 'pairstage_auto');
        const eff = Object.assign({}, baseWidget, readPairOverride(chatId, wid));
        const pose = String(eff.pose || DEFAULT_PAIR_CFG.pose);
        const poseLabel = String(eff.poseLabel || pairPoseName(pose) || pose);
        host.style.display = '';
        const sig = `${chatId}|${wid}`;
        if (host.dataset.pairSig !== sig) {
            host.dataset.pairSig = sig;
            host.dataset.pairFullscreen = '0';
            host.innerHTML = `<div class="mari-pair-card">
                <div class="mari-pair-head">
                    <b data-pair-title></b>
                    <span data-pair-sub></span>
                    <button class="mari-hm-fullbtn" data-pair-full="1" title="放大 / 还原双人姿势舞台">${icon('maximize')}</button>
                </div>
                <div class="mari-pair-stage"><canvas class="mari-pair-canvas" data-pair-canvas></canvas></div>
                <div class="mari-pair-foot">
                    <select class="mari-pair-pose" data-pair-pose title="切换双人姿势 / 动作">${pairPoseOptionsHtml(pose, poseLabel)}</select>
                    <em class="mari-pair-note">简易 2D</em>
                </div>
            </div>`;
            const handle = host.querySelector('.mari-pair-head');
            if (handle) {
                try { makeDraggable(handle, host, `mari.wgtpos.${chatId}.pairstage`, { fixWidth: true }).restore(); } catch (_) { /* ignore */ }
            }
            const full = host.querySelector('[data-pair-full]');
            if (full) {
                full.addEventListener('click', () => {
                    host.dataset.pairFullscreen = host.dataset.pairFullscreen === '1' ? '0' : '1';
                    full.innerHTML = host.dataset.pairFullscreen === '1' ? icon('minimize') : icon('maximize');
                });
            }
            const sel = host.querySelector('[data-pair-pose]');
            if (sel) {
                sel.addEventListener('change', () => {
                    const nextPose = String(sel.value || DEFAULT_PAIR_CFG.pose);
                    const nextLabel = pairPoseName(nextPose) || nextPose;
                    writePairOverride(chatId, wid, { pose: nextPose, poseLabel: nextLabel });
                    const sub = host.querySelector('[data-pair-sub]');
                    if (sub) sub.textContent = `${eff.actorA || 'A'} × ${eff.actorB || 'B'} · ${nextLabel}`;
                    const cv = host.querySelector('[data-pair-canvas]');
                    if (cv) { try { mountPairStage(cv, { pose: nextPose }); } catch (_) { /* ignore */ } }
                });
            }
        }
        const title = host.querySelector('[data-pair-title]');
        if (title) title.textContent = `${eff.icon || '🎎'} ${eff.label || '双人姿势'} · ${(state.world && state.world.name) || ''}`.replace(/\s+·\s*$/, '');
        const sub = host.querySelector('[data-pair-sub]');
        if (sub) sub.textContent = `${eff.actorA || 'A'} × ${eff.actorB || 'B'} · ${poseLabel}`;
        const sel = host.querySelector('[data-pair-pose]');
        if (sel && sel.value !== pose) sel.value = pose;
        const cv = host.querySelector('[data-pair-canvas]');
        if (cv) { try { mountPairStage(cv, { pose }); } catch (_) { /* ignore */ } }
        // 全屏游戏界面打开时，控件归属全屏地图区（与家庭户型图并列显示）
        if (document.body.classList.contains('mari-game-open')) {
            const gameHost = document.querySelector('#mari-game [data-el="pairstage"]');
            if (gameHost) {
                gameHost.style.display = '';
                if (host.parentElement !== gameHost) gameHost.appendChild(host);
            }
        }
    }

    const scheduleRepairTried = new Set();
    // 修复旧版「新增控件 → 切换类型为作息调度台」时把上一类型默认图标 / 提示词 / 触发字段带过来的问题
    function maybeRepairScheduleWidgets(state) {
        if (!state || !state.hud || !Array.isArray(state.hud.widgets)) return;
        const key = String(state.chatId || 'global');
        if (scheduleRepairTried.has(key)) return;
        let changed = false;
        for (const w of state.hud.widgets) {
            if (!w || w.type !== 'schedule') continue;
            const pt = String(w.prompt || '').trim();
            if (!pt || pt === widgetTypePrompt('stat_block')) {
                w.prompt = SCHEDULE_DEFAULT_PROMPT;
                if (!w.icon || w.icon === '📊') w.icon = '🕒';
                changed = true;
            }
            for (const arrKey of ['sendTriggers', 'thresholds']) {
                if (!Array.isArray(w[arrKey])) continue;
                for (const t of w[arrKey]) {
                    if (t && String(t.id || '') === 'sched_noise_peak' && !String(t.field || '').trim()) { t.field = 'noise'; changed = true; }
                }
            }
            if (!w.config || typeof w.config !== 'object') w.config = {};
            if (w.scheduleConfig && w.config.scheduleConfig !== w.scheduleConfig) { w.config.scheduleConfig = w.scheduleConfig; changed = true; }
        }
        if (!changed) return;
        scheduleRepairTried.add(key);
        try {
            Promise.resolve(handlers.saveWidgets ? handlers.saveWidgets(state.hud.widgets) : null).catch(() => { scheduleRepairTried.delete(key); });
        } catch (_) { scheduleRepairTried.delete(key); }
    }

    function applyHud(state) {
        const dismissed = typeof handlers.getGameScreenDismissed === 'function' && !!handlers.getGameScreenDismissed();
        const fullscreen = shouldHidePageHud(settings, state, dismissed);
        // 主持模式 / 开启全屏的扮演模式：HUD 控件只属于全屏游戏界面。
        // 全屏打开时由 body.mari-game-open 隐藏，退出全屏后普通酒馆页面同样不显示（只留右下角「游戏界面」入口可重开）。
        // 未启用全屏（关闭 gameScreen 或扮演模式未开 roleplayGameScreen）时才在普通页面显示 HUD。
        const show = settings.enabled && settings.showHud !== false && state && state.mode && state.mode !== 'conversation' && !fullscreen;
        // 显示时不写 inline display（桌面默认 block，手机窄屏样式表里把它改成 flex 竖排）；隐藏时写 none
        hudRoot.style.display = show ? '' : 'none';
        syncFeatureWidgets(settings.enabled, state);
        if (!show) return;
        loadHiddenWidgets(state.chatId);
        const allWidgets = (state.hud && state.hud.widgets) || [];
        // 隐藏按父子归属联动：父控件被隐藏 / 禁用时，子控件一起隐藏（子控件自己的勾选状态不变）
        const hiddenOf = w => isWidgetHidden(allWidgets, w, hiddenWidgets);
        const cid = state.chatId || 'global';
        const a = state.active || {};
        const t = a.gameTime || {};
        const hour = Number(t.hour) || 0;
        const hh = String(hour).padStart(2, '0');
        const mm = String(Number(t.minute) || 0).padStart(2, '0');
        const period = hour < 6 ? '凌晨' : hour < 12 ? '上午' : hour < 14 ? '中午' : hour < 18 ? '下午' : hour < 21 ? '傍晚' : '深夜';
        hudEls.pills.innerHTML = `
            <span class="mari-hud-pill">${icon('moon')} 第 ${esc(t.day || 1)} 天</span>
            <span class="mari-hud-pill">${icon('clock')} ${hh}:${mm} ${period}</span>
            <span class="mari-hud-pill">${icon('map-pin')} ${esc(a.location || a.whereYouAre || '未知地点')}</span>
            ${a.weather ? `<span class="mari-hud-pill">${esc(zhWeather(a.weather))}</span>` : ''}
        `;
        if (a.state === 'combat' && a.combat) {
            const enemies = (a.combat.enemies || []).slice(0, 3).join('、');
            hudEls.pills.innerHTML += `<span class="mari-hud-pill mari-hud-combat">${icon('swords')} 战斗中 · 第 ${esc(a.combat.round || 1)} 回合${enemies ? ` · ${esc(enemies)}` : ''}</span>`;
        }
        // 能走到这里说明当前不在全屏游戏界面承载模式，普通页面 HUD 的地图类控件按控件显隐正常显示
        const mapsInGameOnly = false;
        // 节点地图控件（type=nodemap）
        const nodeW = nodemapWidget(state);
        const showMap = !mapsInGameOnly && (nodeW ? !hiddenOf(nodeW) : settings.hudNodeMap !== false);
        hudEls.map.style.display = showMap ? '' : 'none';
        hudEls.map.innerHTML = showMap ? renderMap(a.map) : '';
        if (showMap) {
            const mapHandle = hudEls.map.querySelector('.mari-map-name');
            if (mapHandle) {
                const api = makeDraggable(mapHandle, hudEls.map, `mari.wgtpos.${cid}.nodemap`, { fixWidth: true, restoreWidth: true });
                api.restore();
            }
        }
        // 家庭户型图控件（type=homemap）
        if (hudEls.homemap) {
            const homeW = homemapWidget(state);
            const showHome = !mapsInGameOnly && (homeW ? !hiddenOf(homeW) : settings.hudHomeMap !== false);
            hudEls.homemap.style.display = showHome ? '' : 'none';
            hudEls.homemap.innerHTML = showHome ? renderHudHomeMap(state, settings, homeW) : '';
            if (showHome) {
                applyHudHomeMapSize(hudEls.homemap);
                const hmHandle = hudEls.homemap.querySelector('.mari-hm-head');
                if (hmHandle) {
                    const api = makeDraggable(hmHandle, hudEls.homemap, `mari.wgtpos.${cid}.homemap`, { fixWidth: true, restoreWidth: true });
                    api.restore();
                }
                mountHudHomeMap3d(hudEls.homemap, state, settings, homeW);
            } else {
                unmountHudHomeMap3d(hudEls.homemap);
            }
        }
        // 简易双人姿势舞台（type=pairstage；「双人物理模拟」即使还没有写入控件也自动显示；全屏游戏界面打开时归全屏地图区）
        if (hudEls.pairstage) {
            const pairBase = pairstageWidget(state);
            const showPair = !!(pairBase && !hiddenOf(pairBase));
            if (showPair) renderHudPairStage(state, pairBase);
            else { hudEls.pairstage.style.display = 'none'; }
        }
        loadCollapsed(state.chatId);
        const widgets = allWidgets.filter(w => w && w.type !== 'homemap' && w.type !== 'nodemap' && w.type !== 'pairstage' && !hiddenOf(w));
        const left = widgets.filter(w => w.position !== 'hud_right');
        const right = widgets.filter(w => w.position === 'hud_right');
        hudEls.bl.innerHTML = left.map(w => renderWidget(w, state)).join('') + renderClocks(state);
        hudEls.r.innerHTML = right.map(w => renderWidget(w, state)).join('') + renderCharCards(state) + renderQuestCard(state);
        hudEls.bl.style.display = hudEls.bl.innerHTML ? '' : 'none';
        hudEls.r.style.display = hudEls.r.innerHTML ? '' : 'none';
        wireHudWidgetDrags(state.chatId);
        syncTimers(widgets);
        syncFeatureWidgets(settings.enabled, state);
    }

    // 停掉倒计时定时器（总开关关闭 / 界面隐藏 / 卸载时调用）
    function stopTimers() {
        if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
    }

    // 旧版功能插件（秘语 Hub / NTR 模拟）收进统一控件体系：已有聊天若曾用过它们，进入时一次性补上对应控件。
    // 补过之后用户删除 / 隐藏都由控件列表决定，不会反复塞回来。
    function maybeMigrateFeatureWidgets(state) {
        if (!state || !state.chatId || !state.mode || state.mode === 'conversation') return;
        if (!state.hud || !Array.isArray(state.hud.widgets)) return;
        const key = `mari.featureWidgetMigrated.${state.chatId}`;
        try { if (localStorage.getItem(key)) return; } catch (_) { return; }
        try { localStorage.setItem(key, '1'); } catch (_) { /* ignore */ }
        let changed = false;
        const widgets = state.hud.widgets;
        // 秘语 Hub 仍有旧版 localStorage 档案兼容迁移；NTR 情景已并入主持 + 地图系统，不再检查 / 迁移旧本地状态
        const hasLegacy = () => {
            try { return !!localStorage.getItem('yyhub_v1'); } catch (_) { return false; }
        };
        if (hasLegacy() && !widgets.some(w => w && w.type === 'hub')) {
            const w = blankWidget('hub');
            w.id = newWidgetId('hub');
            widgets.push(w);
            changed = true;
        }
        if (!changed) return;
        try {
            Promise.resolve(handlers.saveWidgets ? handlers.saveWidgets(widgets) : null).catch(() => {});
        } catch (_) { /* ignore */ }
    }

    // 进会话时的一次性修补：旧地图开关→控件迁移 + 作息控件修复（render() 在 applyHud 之前调用）
    function migrateHudState(state) {
        maybeMigrateMapWidgets(state);
        maybeMigrateFeatureWidgets(state);
        maybeRepairScheduleWidgets(state);
    }

    return { applyHud, syncTimers, stopTimers, migrateHudState };
}
