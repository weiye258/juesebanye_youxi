// 全屏游戏界面 · HUD 数据渲染与角落弹层（P3 从 src/gameui.js 拆出）
// 负责：圆角控件摘要 widgetSummary / 分组 cornerGroups、左上 pills（天数·时段·地点）、地图区（节点图 / 家庭户型图 / 双人姿势）、
// 四角图标与拖动、角色气泡、舞台背景与立绘、倒计时同步与走字、角落弹层 openPop / closePop / renderPop、地图缩放 applyMapZoom。
import { esc } from '../core/dom.js';
import { icon } from '../ui/icons.js';
import { exprZh } from '../segments.js';
import { renderHudHomeMap, homemapWidget, nodemapWidget, applyHudHomeMapSize } from '../hudmap.js';
import { mountHudHomeMap3d, unmountHudHomeMap3d } from '../hudmap/hudmap3d.js';
import { ruleWidgetStatus } from '../rules.js';
import { scheduleSnapshot } from '../schedule.js';
import { makeDraggable } from '../draggable.js';
import { clamp100, fmtTimer, periodLabel } from './util.js';
import { widgetKindOf } from '../widgets/definitions.js';
import { isWidgetHidden } from '../domains/widget-tree.js';

// 角落入口是否显示：事件规则是可选控件，会话里没有添加（或已隐藏/禁用）时不能显示空入口
export function shouldShowCornerButton(kind, widgets) {
    const n = Array.isArray(widgets) ? widgets.length : 0;
    if (kind === 'rules') return n > 0;
    return true;
}

export function groupCornerWidgets(widgets) {
    const groups = { bond: [], foot: [], heat: [], timer: [], schedule: [], rules: [], plugins: [] };
    for (const w of (Array.isArray(widgets) ? widgets : [])) {
        if (!w) continue;
        const t = w.type;
        const kind = widgetKindOf(t);
        const stageOnly = t === 'homemap' || t === 'nodemap' || t === 'pairstage';
        const customPlugin = kind === 'custom' || w.custom === true || w.kind === 'custom' || t === 'ntr_sim' || t === 'hub' || t === 'host_director';
        if (t === 'rules') groups.rules.push(w);
        else if (t === 'timer') groups.timer.push(w);
        else if (t === 'schedule') groups.schedule.push(w);
        else if (t === 'stat_block' || t === 'relationship_meter') groups.bond.push(w);
        else if (t === 'list' || t === 'inventory_grid' || t === 'counter') groups.foot.push(w);
        else if (kind === 'meter') groups.heat.push(w);
        else if (customPlugin) groups.plugins.push(w);
        // 地图 / 双人姿势有独立舞台区域；custom 插件控件（NTR 模拟 / 下一拍调度 / 秘语 Hub）各自单独出入口，
        // 绝不能再落进「足迹 / 物品」分组；未来未登记的新插件类型也走独立入口，避免从全屏界面消失。
        else if (!stageOnly && kind !== 'homemap' && kind !== 'nodemap' && kind !== 'pairstage') groups.plugins.push(w);
    }
    return groups;
}

export function createHudView(gs) {
    const { handlers, getState, getSettings, hiddenSet, visibleWidgets, R } = gs;

    function applyMapZoom() {
        if (!gs.els.map) return;
        gs.els.map.style.setProperty('--mari-map-zoom', String(gs.mapZoom));
    }

    // ── HUD 数据渲染 ──
    function widgetSummary(w, state) {
        if (!w) return '—';
        if (w.type === 'schedule') {
            const snap = scheduleSnapshot(state || getState() || {}, w);
            return `${snap.time.time} 动${snap.maxNoise}`;
        }
        if (widgetKindOf(w.type) === 'meter') return String(w.value ?? '—');
        if (w.type === 'stat_block') {
            const first = (w.stats || [])[0];
            return first ? `${first.name} ${first.value}` : '—';
        }
        if (w.type === 'counter') return String(w.count ?? 0);
        if (w.type === 'list') return String((w.items || []).length);
        if (w.type === 'inventory_grid') return String((w.items || []).length);
        if (w.type === 'timer') {
            const rt = gs.timerRuntime.get(w.id);
            return rt ? fmtTimer(rt.remaining) : fmtTimer(w.seconds);
        }
        if (w.type === 'rules') {
            const st = ruleWidgetStatus(getState() || gs.lastState, w);
            if (st.mapMissing) return '缺地图';
            if (st.boundMissing) return '缺角色';
            if (st.gameIgnored) return '不适用';
            if (st.active) return '已触发';
            if (st.primary) return st.primary.valueText ? `${st.primary.valueText}` : '待命';
            return '未配置';
        }
        return String(w.value ?? '—');
    }

    function cornerGroups(state) {
        return groupCornerWidgets(visibleWidgets(state));
    }

    function renderPills(state) {
        const a = (state && state.active) || {};
        const t = a.gameTime || {};
        const hh = String(Number(t.hour) || 0).padStart(2, '0');
        const mm = String(Number(t.minute) || 0).padStart(2, '0');
        let html = `<span class="mari-game-pill">${icon('moon')} 第 ${esc(t.day || 1)} 天</span>
            <span class="mari-game-pill">${icon('clock')} ${hh}:${mm} ${periodLabel(t.hour)}</span>
            <span class="mari-game-pill">${icon('map-pin')} ${esc(a.location || a.whereYouAre || '未知地点')}</span>`;
        if (a.weather) html += `<span class="mari-game-pill">${icon('cloud-sun')} ${esc(a.weather)}</span>`;
        if (a.state === 'combat' && a.combat) {
            const enemies = (a.combat.enemies || []).slice(0, 3).join('、');
            html += `<span class="mari-game-pill combat">${icon('swords')} 战斗中 · 第 ${esc(a.combat.round || 1)} 回合${enemies ? ` · ${esc(enemies)}` : ''}</span>`;
        }
        if (gs.els.pills) gs.els.pills.innerHTML = html;
    }

    function renderMapBox(state) {
        if (!gs.els.map) return;
        gs.ensureWidgetTypes(state);
        const st = getSettings();
        const cid = (state && state.chatId) || 'global';
        // 节点地图控件（type=nodemap）
        const nodeW = nodemapWidget(state);
        const hidden = hiddenSet(state);
        const allWidgets = (state && state.hud && state.hud.widgets) || [];
        const showNodes = nodeW ? !isWidgetHidden(allWidgets, nodeW, hidden) : st.hudNodeMap !== false;
        const map = state && state.active && state.active.map;
        if (gs.els.nodemap) gs.els.nodemap.style.display = showNodes ? '' : 'none';
        gs.els.map.style.display = showNodes ? '' : 'none';
        const html = showNodes && R.renderMap ? R.renderMap(map) : '';
        gs.els.map.innerHTML = html || (showNodes ? `<div class="mari-game-map-empty">${icon('map')} 地图未探索</div>` : '');
        const ctl = gs.root && gs.root.querySelector('.mari-game-mapctl');
        if (ctl) ctl.style.display = showNodes ? '' : 'none';
        if (showNodes && gs.els.nodemap) {
            const mapHandle = gs.els.map.querySelector('.mari-map-name');
            if (mapHandle) {
                const api = makeDraggable(mapHandle, gs.els.nodemap, `mari.wgtpos.${cid}.nodemap`, { fixWidth: true, restoreWidth: true });
                api.restore();
            }
        }
        if (gs.els.homemap) {
            const homeW = homemapWidget(state);
            const showHome = homeW ? !isWidgetHidden(allWidgets, homeW, hidden) : st.hudHomeMap !== false;
            gs.els.homemap.style.display = showHome ? '' : 'none';
            gs.els.homemap.innerHTML = showHome ? renderHudHomeMap(state, st, homeW) : '';
            if (showHome) {
                applyHudHomeMapSize(gs.els.homemap);
                const hmHandle = gs.els.homemap.querySelector('.mari-hm-head');
                if (hmHandle) {
                    const api = makeDraggable(hmHandle, gs.els.homemap, `mari.wgtpos.${cid}.homemap`, { fixWidth: true, restoreWidth: true });
                    api.restore();
                }
                // 3D 地图台：2D SVG 已生成，若 map3d.enabled !== false 则原地换成 Three.js 场景 + 小人
                mountHudHomeMap3d(gs.els.homemap, state, st, homeW);
            } else {
                unmountHudHomeMap3d(gs.els.homemap);
            }
        }
        if (gs.els.pairstage) {
            // 双人姿势控件本体由 ui.js 渲染在 #mari-hud-pairstage；全屏时挪进地图区显示（纯 Canvas，无重资源）
            const pairHost = document.getElementById('mari-hud-pairstage');
            const showPair = !!(pairHost && pairHost.querySelector('.mari-pair-card') && pairHost.style.display !== 'none');
            gs.els.pairstage.style.display = showPair ? '' : 'none';
            if (pairHost && showPair) {
                if (pairHost.parentElement !== gs.els.pairstage) gs.els.pairstage.appendChild(pairHost);
                pairHost.style.display = '';
            }
        }
        applyMapZoom();
    }

    function renderCorners(state) {
        if (!gs.els.corners) return;
        // 正在拖动某个圆角控件时不要重建 DOM（每秒倒计时刷新会打断拖动）
        if (gs.els.corners.querySelector('[data-floating-dragging="1"]')) return;
        const groups = cornerGroups(state);
        const chars = ((state && state.hud && state.hud.chars) || []).filter(c => c.present !== false);
        const mapNodes = ((state && state.active && state.active.map && state.active.map.nodes) || []);
        const defined = [
            { kind: 'bond', icon: icon('heart'), title: '羁绊 / 关系', widgets: groups.bond,
              fallback: chars.length ? `${chars[0].name.slice(0, 1)} ${clamp100(chars[0].affection)}` : '—' },
            { kind: 'foot', icon: icon('map-pin'), title: '足迹 / 物品', widgets: groups.foot,
              fallback: mapNodes.length ? `${mapNodes.filter(n => n.discovered !== false).length}/${mapNodes.length}` : '—' },
            { kind: 'heat', icon: icon('flame'), title: '热度 / 状态', widgets: groups.heat,
              fallback: chars.length ? String(Math.max(...chars.map(c => clamp100(c.desire)))) : '—' },
            { kind: 'timer', icon: icon('clock'), title: '倒计时 / 时间', widgets: groups.timer,
              fallback: (() => { const t = (state && state.active && state.active.gameTime) || {}; return `${String(Number(t.hour) || 0).padStart(2, '0')}:${String(Number(t.minute) || 0).padStart(2, '0')}`; })() },
            { kind: 'schedule', icon: icon('clock'), title: groups.schedule && groups.schedule.length ? '多角色作息 / 动静调度台' : '多角色作息 / 动静调度台（点击自动为当前会话添加）', widgets: groups.schedule,
              fallback: groups.schedule && groups.schedule.length ? '未配置' : '点此添加' },
            { kind: 'rules', icon: icon('zap'), title: '事件规则 / 阈值触发器', widgets: groups.rules,
              fallback: '未配置' },
            // 插件型控件（NTR 模拟 / 下一拍调度 / 秘语 Hub 等）每个都是独立插件，各自一个入口，不合并成组
            ...groups.plugins.map(w => ({
                kind: `widget:${w.id}`,
                icon: `<span class="mari-gcorner-emoji">${esc(w.icon || '✨')}</span>`,
                title: w.label || w.type,
                widgets: [w],
                summary: () => w.label || w.type,
            })),
        ];
        gs.els.corners.innerHTML = defined.filter(d => shouldShowCornerButton(d.kind, d.widgets)).map(d => {
            const summary = typeof d.summary === 'function' ? d.summary(d.widgets, state) : (d.widgets.length ? widgetSummary(d.widgets[0], state) : d.fallback);
            const extra = d.widgets.length > 1 ? `<i>+${d.widgets.length - 1}</i>` : '';
            const triggered = d.kind === 'rules' && d.widgets.some(w => ruleWidgetStatus(state, w).active);
            const mapMissing = d.kind === 'rules' && d.widgets.some(w => ruleWidgetStatus(state, w).mapMissing);
            return `<button class="mari-gcorner ${gs.popKind === d.kind ? 'active' : ''} ${triggered ? 'triggered' : ''} ${mapMissing ? 'missing-map' : ''}" data-hud="${d.kind}" title="${esc(d.title)}">${d.icon}<b>${esc(summary)}</b>${extra}</button>`;
        }).join('');
        // 右侧每个圆角控件按钮都可以直接拖到任意位置（短点击仍然打开弹层），位置按会话记住
        const cid = (state && state.chatId) || 'global';
        gs.els.corners.querySelectorAll('.mari-gcorner').forEach(btn => {
            const kind = btn.dataset.hud;
            if (!kind) return;
            const api = makeDraggable(btn, btn, `mari.wgtpos.${cid}.corner.${kind}`, { allowClick: true, ignore: '' });
            api.restore();
        });
    }

    function renderBubble(state) {
        const b = gs.root && gs.root.querySelector('.mari-game-bubble');
        if (!b) return;
        const chars = ((state && state.hud && state.hud.chars) || []).filter(c => c.present !== false);
        if (!chars.length) { b.innerHTML = `${icon('user')} 角色`; return; }
        const parts = chars.slice(0, 2).map(c => `${c.name.slice(0, 1)} ${clamp100(c.affection)}`);
        b.innerHTML = `${icon('user')} ${parts.join(' · ')}${chars.length > 2 ? ` +${chars.length - 2}` : ''}`;
        b.title = chars.map(c => `${c.name}：好感 ${clamp100(c.affection)} · 欲望 ${clamp100(c.desire)}${c.stage ? ` · ${c.stage}` : ''}`).join('\n');
    }

    function renderStage(state) {
        if (gs.els.bg) {
            const bg = state && state.stage && state.stage.background ? String(state.stage.background) : '';
            gs.els.bg.style.backgroundImage = bg ? `url("${bg.replace(/"/g, '%22')}")` : '';
            gs.els.bg.classList.toggle('combat', !!(state && state.active && state.active.state === 'combat'));
        }
        if (gs.els.sprites) {
            const sprites = (state && state.stage && state.stage.sprites) || [];
            const npcs = (state && state.world && state.world.npcs) || [];
            const avatarOf = (name) => {
                const k = String(name || '').trim().toLowerCase();
                const n = npcs.find(x => x && String(x.name || '').trim().toLowerCase() === k);
                return n && n.avatarUrl ? String(n.avatarUrl) : '';
            };
            gs.els.sprites.innerHTML = sprites.slice(0, 4).map(s => {
                const av = avatarOf(s.name);
                return `
                <div class="mari-game-sprite ${esc(s.side || 'left')}${av ? ' has-face' : ''}">
                    ${av ? `<span class="mari-game-sprite-face" style="background-image:url('${esc(av).replace(/'/g, '%27')}')"></span>` : ''}
                    <span class="mari-game-sprite-info"><b>${esc(s.name || '')}</b>${s.expression ? `<em>${esc(exprZh(s.expression))}</em>` : ''}</span>
                </div>`;
            }).join('');
        }
    }

    function syncTimers(state) {
        const widgets = visibleWidgets(state);
        const timers = widgets.filter(w => w && w.type === 'timer');
        const ids = new Set(timers.map(w => w.id));
        for (const id of Array.from(gs.timerRuntime.keys())) if (!ids.has(id)) gs.timerRuntime.delete(id);
        for (const w of timers) {
            const cur = gs.timerRuntime.get(w.id);
            const sec = Math.max(0, Number(w.seconds) || 0);
            const run = w.running === true;
            if (!cur || cur.fromSeconds !== sec || cur.fromRunning !== run) {
                gs.timerRuntime.set(w.id, { remaining: sec, running: run, fromSeconds: sec, fromRunning: run });
            }
        }
    }

    function paintTimers() {
        if (!gs.root) return;
        gs.root.querySelectorAll('[data-gtimer]').forEach(el => {
            const rt = gs.timerRuntime.get(el.getAttribute('data-gtimer'));
            if (!rt) return;
            el.textContent = `${rt.running ? '⏳' : '⏱'} ${fmtTimer(rt.remaining)}`;
            el.classList.toggle('running', rt.running && rt.remaining > 0);
            el.classList.toggle('expired', !rt.running && rt.remaining <= 0);
        });
        renderCorners(gs.lastState);
        if (gs.popKind === 'timer') renderPop();
    }

    async function tickTimers() {
        if (!gs.opened || !gs.lastState) return;
        const expired = [];
        for (const [id, rt] of gs.timerRuntime) {
            if (!rt.running || rt.remaining <= 0) continue;
            rt.remaining -= 1;
            if (rt.remaining <= 0) { rt.remaining = 0; rt.running = false; expired.push(id); }
        }
        paintTimers();
        if (!expired.length) return;
        const widgets = (gs.lastState.hud && gs.lastState.hud.widgets) || [];
        const next = widgets.map(w => expired.includes(w.id) ? Object.assign({}, w, { seconds: 0, running: false }) : w);
        for (const id of expired) {
            const w = widgets.find(x => x.id === id);
            if (w && handlers.showToast) handlers.showToast(`⏰ ${w.label || w.id} 倒计时归零`);
        }
        try { if (handlers.saveWidgets) await handlers.saveWidgets(next); } catch (_) { /* ignore */ }
    }

    // ── 角落弹层 ──
    function openPop(kind) {
        gs.popKind = kind;
        renderCorners(gs.lastState);
        renderPop();
    }
    function closePop() {
        gs.popKind = '';
        if (gs.els.pop) { gs.els.pop.hidden = true; gs.els.pop.innerHTML = ''; }
        if (gs.els.corners) gs.els.corners.querySelectorAll('.mari-gcorner').forEach(b => b.classList.remove('active'));
    }
    function renderPop() {
        if (!gs.els.pop) return;
        if (gs.els.pop.dataset.floatingDragging === '1') return;
        if (!gs.popKind) { gs.els.pop.hidden = true; return; }
        const state = gs.lastState || getState();
        if (!state) { gs.els.pop.hidden = true; return; }
        const groups = cornerGroups(state);
        const titles = { bond: `${icon('heart')} 羁绊 / 关系`, foot: `${icon('map-pin')} 足迹 / 物品`, heat: `${icon('flame')} 热度 / 状态`, timer: `${icon('clock')} 倒计时 / 时间`, schedule: `${icon('clock')} 多角色作息 / 动静调度台`, rules: `${icon('zap')} 事件规则 / 阈值触发器` };
        let widgets = groups[gs.popKind] || [];
        let headTitle = titles[gs.popKind] || '';
        if (String(gs.popKind || '').startsWith('widget:')) {
            const wid = String(gs.popKind).slice(7);
            widgets = visibleWidgets(state).filter(w => w && String(w.id) === wid);
            const w0 = widgets[0];
            headTitle = w0 ? `${esc(w0.icon || '✨')} ${esc(w0.label || w0.type || '插件')}` : '插件';
        }
        if (gs.popKind === 'rules' && !widgets.length) { gs.els.pop.hidden = true; return; }
        if (gs.popKind === 'schedule' && !widgets.length) {
            gs.els.pop.innerHTML = `<div class="mari-game-pop-head"><span>${titles.schedule}</span><button data-g="closepop">${icon('x')}</button></div><div class="mari-game-pop-empty">当前会话还没有作息调度台。</div>`;
            gs.els.pop.hidden = false;
            const emptyClose = gs.els.pop.querySelector('[data-g="closepop"]');
            if (emptyClose) emptyClose.addEventListener('click', () => closePop(), { once: true });
            return;
        }
        let html = `<div class="mari-game-pop-head"><span>${headTitle || titles[gs.popKind] || ''}</span><button data-g="closepop">${icon('x')}</button></div>`;
        if (widgets.length && R.renderWidget) {
            html += widgets.map(w => R.renderWidget(w, state)).join('');
            // timer 控件里的 data-timer-id 在弹层里不会被 ui.js 的 paintTimers 命中（它只管 hudRoot），补上 data-gtimer 文本刷新
            if (gs.popKind === 'timer') {
                html = html.replace(/data-timer-id="([^"]*)"/g, 'data-timer-id="$1" data-gtimer="$1"');
            }
        } else if (gs.popKind === 'bond') {
            html += R.renderCharCards ? (R.renderCharCards(state) || '<div class="mari-game-pop-empty">还没有角色资料（主持人用 [char]/[bond] 标签更新后会出现）</div>') : '';
        } else if (gs.popKind === 'foot') {
            const nodes = (state.active && state.active.map && state.active.map.nodes) || [];
            html += nodes.length ? `<div class="mari-game-pop-list">${nodes.map(n => `<div class="mari-game-pop-row"><b>${esc(n.emoji || '📍')} ${esc(n.name)}</b>${n.discovered === false ? '<span>未发现</span>' : ''}</div>`).join('')}</div>` : '<div class="mari-game-pop-empty">还没有地点</div>';
        } else if (gs.popKind === 'heat') {
            html += R.renderClocks ? (R.renderClocks(state) || '') : '';
            html += '<div class="mari-game-pop-empty">还没有热度 / 状态类控件（主持人用 [widget: …] 或世界生成时会自带）</div>';
        } else if (gs.popKind === 'timer') {
            const t = state.active && state.active.gameTime || {};
            html += `<div class="mari-game-pop-row"><b>${icon('clock')} 第 ${esc(t.day || 1)} 天 ${String(Number(t.hour) || 0).padStart(2, '0')}:${String(Number(t.minute) || 0).padStart(2, '0')}</b><span>${periodLabel(t.hour)}</span></div><div class="mari-game-pop-empty">还没有倒计时控件（主持人用 [widget: id, running: true, seconds: 600] 可创建）</div>`;
        }
        gs.els.pop.innerHTML = html;
        gs.els.pop.hidden = false;
        const popHead = gs.els.pop.querySelector('.mari-game-pop-head');
        if (popHead) {
            const api = makeDraggable(popHead, gs.els.pop, 'mari.winpos.gamepop');
            api.restore();
        }
        const closeBtn = gs.els.pop.querySelector('[data-g="closepop"]');
        if (closeBtn) closeBtn.addEventListener('click', () => closePop(), { once: true });
    }

    return {
        applyMapZoom, widgetSummary, cornerGroups, renderPills, renderMapBox, renderCorners, renderBubble, renderStage,
        syncTimers, paintTimers, tickTimers, openPop, closePop, renderPop,
    };
}
