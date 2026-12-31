// NTR 情景插件 · 界面层（浮动按钮 + 可拖动 / 可缩放抽屉）
// 只展示当前游戏状态 + 控件配置，并提供手动微调阶段 / 数值；记录区直接调用服务端 perception 投影酒馆历史。
// 不再维护独立演示场景、独立地图舞台、独立账本或独立视角。

import {
    STAGE_ORDER, STAGE_NAMES,
    normalizeConfig, resolveRoles, metricRows, hostInfoNow, locOf,
} from './model.js';
import { makeFloatingPanel } from '../floating-panel.js';
import { makeDraggable } from '../draggable.js';
import { resolveHudHomeMapConfig } from '../hudmap/config.js';
import { inferPairPoseId, pairPoseSvg, pairPoseLabel } from '../hudmap/pose.js';

export function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

export function createNtrUI({ actions, doc = document, win = window } = {}) {
    let mounted = false;
    let hostEnabled = true;
    let fabEl = null;
    let drawerEl = null;
    let stageEl = null;
    let stageBodyEl = null;
    let backdropEl = null;
    let toastEl = null;
    let toastTimer = 0;
    let fabDrag = null;
    let drawerPanel = null;
    let stagePanel = null;
    let openState = false;
    let stageOpen = false;
    let viewerChoice = '__auto__';
    let projection = null;
    let projectionLoading = false;
    let projectionError = '';
    let projectionSeq = 0;

    function toast(msg) {
        if (!toastEl) return;
        toastEl.textContent = String(msg || '');
        toastEl.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => { try { toastEl.classList.remove('show'); } catch (_) { /* ignore */ } }, 2400);
    }

    function mount() {
        if (mounted || !doc || !doc.body) return false;
        mounted = true;
        fabEl = doc.createElement('button');
        fabEl.id = 'yy-ntr-fab';
        fabEl.type = 'button';
        fabEl.title = '打开 NTR 情景面板（复用主持 / 地图感知 / 酒馆历史）';
        fabEl.innerHTML = '<span>NTR</span>';
        fabEl.addEventListener('click', () => setOpen(!openState));
        doc.body.appendChild(fabEl);

        backdropEl = doc.createElement('div');
        backdropEl.id = 'yy-ntr-backdrop';
        backdropEl.addEventListener('click', () => setOpen(false));
        doc.body.appendChild(backdropEl);

        drawerEl = doc.createElement('aside');
        drawerEl.id = 'yy-ntr-drawer';
        drawerEl.setAttribute('aria-label', 'NTR 情景面板');
        drawerEl.addEventListener('click', onClick);
        drawerEl.addEventListener('change', onChange);
        doc.body.appendChild(drawerEl);

        // 同房情景舞台：独立浮窗（可拖动 / 缩放 / 记忆位置），不再挤在 NTR 面板里
        stageEl = doc.createElement('aside');
        stageEl.id = 'yy-ntr-stage';
        stageEl.setAttribute('aria-label', '同房情景舞台');
        stageEl.hidden = true;
        stageEl.innerHTML = `<div class="yy-ntr-stage-head">
                <b>🎭 同房情景舞台</b>
                <span class="yy-ntr-stage-badge">独立窗口</span>
                <button type="button" data-ntr-act="refresh-stage" title="刷新舞台与投影">↻</button>
                <button type="button" data-ntr-act="close-stage" title="收起舞台窗口">×</button>
            </div>
            <div class="yy-ntr-stage-body" data-ntr-stage></div>`;
        stageBodyEl = stageEl.querySelector('[data-ntr-stage]');
        stageEl.addEventListener('click', onClick);
        stageEl.addEventListener('change', onChange);
        doc.body.appendChild(stageEl);

        toastEl = doc.createElement('div');
        toastEl.id = 'yy-ntr-toast';
        doc.body.appendChild(toastEl);

        try {
            fabDrag = makeDraggable(fabEl, fabEl, 'mari.pluginpos.ntr.fab', { allowClick: true, ignore: '', keepTransform: true });
            fabDrag.restore();
            fabEl.addEventListener('dblclick', (ev) => { ev.preventDefault(); fabDrag.reset(); });
        } catch (_) { /* ignore */ }
        try {
            drawerPanel = makeFloatingPanel(drawerEl, 'mari.plugingeo.ntr.drawer', { handle: '.yy-ntr-drawer-head', minW: 320, minH: 260 });
        } catch (_) { /* ignore */ }
        try {
            stagePanel = makeFloatingPanel(stageEl, 'mari.plugingeo.ntr.stage', { handle: '.yy-ntr-stage-head', minW: 320, minH: 220 });
        } catch (_) { /* ignore */ }

        render();
        try { if (drawerPanel) drawerPanel.restore(); } catch (_) { /* ignore */ }
        return true;
    }

    function setOpen(v) {
        openState = !!v;
        if (drawerEl) drawerEl.classList.toggle('open', openState);
        if (backdropEl) backdropEl.classList.toggle('open', openState);
        if (openState) {
            try { if (drawerPanel) drawerPanel.sync(); } catch (_) { /* ignore */ }
            render();
            loadProjection();
        }
    }

    function open() { setOpen(true); }

    function setStageOpen(v) {
        if (!stageEl) return;
        const open = !!v;
        const widget = actions && actions.getWidget ? actions.getWidget() : null;
        const state = actions && actions.getState ? actions.getState() : null;
        if (open && (!widget || !state)) {
            toast('当前会话还没有 NTR 情景控件');
            return;
        }
        stageOpen = open;
        stageEl.hidden = !stageOpen;
        stageEl.classList.toggle('open', stageOpen);
        if (!stageOpen) return;
        try { if (stagePanel) stagePanel.restore(); } catch (_) { /* ignore */ }
        renderStageOnly();
        loadProjection();
    }

    function setHostEnabled(on) {
        hostEnabled = !!on;
        const display = hostEnabled ? '' : 'none';
        for (const el of [fabEl, drawerEl, stageEl, backdropEl]) if (el) el.style.display = display;
        if (hostEnabled && mounted) { render(); if (stageOpen) renderStageOnly(); }
    }

    function refresh() {
        if (!mounted) return;
        render();
        if (stageOpen) renderStageOnly();
        if (openState || stageOpen) loadProjection();
    }

    // 收到新消息 / 生成结束 / 后处理完成时调用：只刷新投影与舞台，不重建整个抽屉，避免滚动位置被顶掉
    function refreshProjection() {
        if (!mounted) return;
        if (stageOpen) renderStageOnly();
        if (openState || stageOpen) loadProjection();
    }

    async function loadProjection() {
        if (!actions || typeof actions.loadProjection !== 'function') return;
        const seq = ++projectionSeq;
        projectionLoading = true;
        projectionError = '';
        renderProjectionOnly();
        let next = null;
        try {
            next = await actions.loadProjection(viewerChoice);
        } catch (err) {
            projectionError = err && err.message ? err.message : String(err);
        }
        // 同时触发多次刷新时只认最后一次，避免旧请求晚回来把最新投影覆盖掉
        if (seq !== projectionSeq) return;
        if (next) {
            if (next.error) projectionError = String(next.error);
            projection = next;
        }
        projectionLoading = false;
        renderProjectionOnly();
    }

    function bubbleHtml(b) {
        const cls = ['yy-ntr-sbubble'];
        if (b.whisper) cls.push('whisper');
        if (b.tvMasked) cls.push('tv');
        if (!b.heard) cls.push('inaudible');
        if (b.masked) cls.push('masked');
        const tags = [];
        if (!b.heard) tags.push('听不清');
        else if (b.tvMasked && b.masked) tags.push('电视掩蔽');
        else if (b.whisper) tags.push(b.mode === 'whisper' ? '耳语' : '轻声');
        return `<div class="${cls.join(' ')}" title="听清度 ${Math.round((Number(b.clarity) || 0) * 100)}%">
            ${b.expression ? `<i class="yy-ntr-sbubble-expr">${esc(b.expression)}</i>` : ''}
            <span>${esc(b.heard ? b.maskedText : '……')}</span>
            ${tags.length ? `<em>${esc(tags.join(' · '))}</em>` : ''}
        </div>`;
    }

    function stageHtml() {
        if (projectionLoading && !(projection && projection.scene)) return '<div class="yy-ntr-hint">正在计算同房情景舞台…</div>';
        if (projectionError) return `<div class="yy-ntr-hint">舞台加载失败：${esc(projectionError)}</div>`;
        const scene = projection && projection.scene;
        if (!scene) return '<div class="yy-ntr-hint">暂无可展示的同房舞台（需要会话户型图、角色位置或正在进行的回合）。</div>';
        const room = scene.room || {};
        const chars = Array.isArray(scene.characters) ? scene.characters : [];
        const bubbles = Array.isArray(scene.bubbles) ? scene.bubbles : [];
        const emitters = Array.isArray(scene.emitters) ? scene.emitters : [];
        const bySpeaker = new Map();
        for (const b of bubbles) {
            if (!b || !b.speaker) continue;
            if (!bySpeaker.has(b.speaker)) bySpeaker.set(b.speaker, []);
            bySpeaker.get(b.speaker).push(b);
        }
        const viewerLabel = scene.viewer ? `${scene.viewer} 视角` : '全知 / 旁白预览';
        const activeEmit = emitters.filter(e => e.on && e.kind !== 'none').map(e => e.name);
        const headMask = scene.maskPct > 0
            ? `<span class="yy-ntr-sstage-mask">${esc(activeEmit.join('、') || '声源')}掩蔽约 ${scene.maskPct}%</span>`
            : '<span class="yy-ntr-sstage-quiet">同房环境安静</span>';

        const actorsHtml = chars.map(c => {
            const vis = c.visibility || {};
            const level = vis.level || 'full';
            const occs = Array.isArray(vis.occluders) ? vis.occluders : [];
            const occKinds = occs.map(o => o.kind).filter(Boolean);
            const coverOcc = occs.find(o => o.kind !== 'glass') || occs[0] || null;
            const blurIt = !!vis.blurred || level === 'blurred' || occKinds.includes('glass');
            const cls = ['yy-ntr-actor', `vis-${level}`];
            if (blurIt) cls.push('blur-it');
            if (c.isPlayer) cls.push('is-player');
            const bs = bySpeaker.get(c.name) || [];
            const bubblesHtml = bs.length ? `<div class="yy-ntr-sbubbles">${bs.map(bubbleHtml).join('')}</div>` : '';
            const visibleParts = Array.isArray(vis.partsVisible) ? vis.partsVisible : [];
            const hiddenParts = Array.isArray(vis.partsHidden) ? vis.partsHidden : [];
            let cap = '';
            if (level === 'none') cap = '看不见（只能听到声音）';
            else if (visibleParts.length) cap = `可见：${visibleParts.join('、')}`;
            else if (vis.via) cap = vis.via;
            const stageSpot = c.stage && c.stage.spotLabel ? c.stage.spotLabel : '';
            if (stageSpot) cap = `${stageSpot}${cap ? ' · ' + cap : ''}`;
            const coverHtml = (level === 'partial' || level === 'none') && coverOcc
                ? `<i class="yy-ntr-cover kind-${esc(coverOcc.kind || 'furniture')}"><em>${esc(coverOcc.name || '遮挡')}</em></i>` : '';
            const frostHtml = blurIt ? '<i class="yy-ntr-frost"></i>' : '';
            const darkHtml = level === 'silhouette' ? '<i class="yy-ntr-dark"></i>' : '';
            return `<div class="${cls.join(' ')}">
                ${bubblesHtml}
                <div class="yy-ntr-figure" title="${esc(vis.text || vis.visible || '')}">
                    <span class="yy-ntr-face">${esc(String(c.name || '?').slice(0, 1))}</span>
                    <span class="yy-ntr-figure-name">${esc(c.name || '')}</span>
                    ${frostHtml}${coverHtml}${darkHtml}
                </div>
                <div class="yy-ntr-actor-cap">${esc(cap)}${hiddenParts.length ? `（遮挡：${esc(hiddenParts.slice(0, 3).join('、'))}）` : ''}</div>
            </div>`;
        }).join('');

        const emitterHtml = emitters.length ? `<div class="yy-ntr-sstage-emitters">${emitters.map(e => {
            const pct = Math.round((Number(e.volume) || 0) * 100);
            return `<div class="yy-ntr-emitter-row">
                <button type="button" class="yy-ntr-emitter-btn${e.on ? ' on' : ''}" data-ntr-emitter-toggle="${esc(e.id)}" data-ntr-emitter-next="${e.on ? '0' : '1'}" title="开关${esc(e.name)}">
                    <span class="yy-ntr-tv-ico" aria-hidden="true"></span>${esc(e.name)}：${e.on ? '开' : '关'}${e.on ? `（掩蔽约 ${Math.round((Number(e.effectiveMask) || 0) * 100)}%）` : ''}
                </button>
                <input type="range" min="0" max="100" step="5" value="${pct}" data-ntr-emitter-vol="${esc(e.id)}" title="${esc(e.name)}音量">
                <span class="yy-ntr-em-conv">${pct}%</span>
            </div>`;
        }).join('')}</div>` : '';

        const occNotes = [];
        for (const o of (scene.occluders || [])) {
            const t = o && (o.text || o.note);
            if (t && !occNotes.includes(t)) occNotes.push(t);
        }
        if (scene.maskPct > 0) occNotes.unshift(`同房声源掩蔽约 ${scene.maskPct}%：听不清的字用「□」代替`);
        const stateNow = actions && actions.getState ? actions.getState() : null;
        const mapCfg = resolveHudHomeMapConfig(stateNow || {}, null);
        const pairText = [
            bubbles.map(b => b && (b.maskedText || b.text || b.content || '')).join(' '),
            chars.map(c => c && (c.name || '')).join(' '),
            stateNow && stateNow.mapCaption, stateNow && stateNow.stageBeat,
        ].filter(Boolean).join(' ');
        const pairPoseId = inferPairPoseId(pairText, mapCfg.pairPoses);
        const pairPoseHtml = chars.length >= 2
            ? `<div class="yy-ntr-pairstage" data-ntr-pair-pose="${esc(pairPoseId)}">
                <div class="yy-ntr-pairstage-head"><b>🎎 双人姿势 · ${esc(pairPoseLabel(pairPoseId, mapCfg.pairPoses))}</b><span>${esc(chars[0].name || 'A')} × ${esc(chars[1].name || 'B')}</span></div>
                ${pairPoseSvg(pairPoseId, mapCfg.pairPoses, { aName: chars[0].name, bName: chars[1].name, className: 'yy-ntr-pair-svg' })}
            </div>`
            : '';
        const moveByWho = new Map();
        for (const m of (Array.isArray(stateNow && stateNow.turnMoves) ? stateNow.turnMoves : [])) {
            if (!m || !m.who) continue;
            if (!moveByWho.has(m.who)) moveByWho.set(m.who, []);
            moveByWho.get(m.who).push(m);
        }
        const moveText = Array.from(moveByWho.entries()).map(([who, list]) => {
            const start = list[0].fromName || list[0].fromRoom || '未知';
            return `${who} ${[start, ...list.map(m => m.toName || m.toRoom || '未知')].join('→')}`;
        }).join(' · ');
        const footHtml = `${moveText ? `<div class="yy-ntr-sstage-moves">🧭 本回合移动：${esc(moveText)}</div>` : ''}${occNotes.length ? `<div class="yy-ntr-sstage-notes">${occNotes.slice(0, 4).map(t => `<div>· ${esc(t)}</div>`).join('')}</div>` : ''}`;
        return `<div class="yy-ntr-sstage">
            <div class="yy-ntr-sstage-head">
                <b>${esc(room.name || '当前房间')}</b>
                <span class="yy-ntr-sstage-view">${esc(viewerLabel)}</span>
                ${headMask}
            </div>
            <div class="yy-ntr-sstage-room light-${esc(room.light || 'on')}">
                ${pairPoseHtml}
                <div class="yy-ntr-sstage-actors">${actorsHtml || '<div class="yy-ntr-hint">当前房间里没有可展示的角色。</div>'}</div>
            </div>
            ${emitterHtml}
            ${footHtml}
        </div>`;
    }

    function statRowsHtml(cfg, state) {
        const rows = metricRows(cfg, state);
        if (!rows.length) return '<div class="yy-ntr-hint">当前游戏里还没识别到角色，无法显示观察者 / 隐秘双方数值。</div>';
        return rows.map(r => {
            const pct = Math.max(0, Math.min(100, r.value / r.max * 100));
            const th = r.threshold != null ? ` title="阈值 ${r.threshold}"` : '';
            return `<div class="yy-ntr-metric-row" data-ntr-metric="${esc(r.who)}|${esc(r.key)}">
                <div class="yy-ntr-metric-head"><span>${esc(r.label)} <small>${esc(r.roleLabel)}</small></span><span>${r.value}/100${r.threshold != null ? ` <small>阈值 ${r.threshold}</small>` : ''}</span></div>
                <div class="yy-ntr-bar"${th}><i class="${r.warn ? 'warn' : ''}" style="width:${pct.toFixed(1)}%"></i>${r.threshold != null ? `<u style="left:${Math.max(0, Math.min(100, r.threshold))}%"></u>` : ''}</div>
                <div class="yy-ntr-metric-actions">
                    <button type="button" data-ntr-stat="${esc(r.who)}|${esc(r.key)}|-5">−5</button>
                    <button type="button" data-ntr-stat="${esc(r.who)}|${esc(r.key)}|+5">+5</button>
                </div>
            </div>`;
        }).join('');
    }

    function projectionHtml() {
        if (projectionLoading) return '<div class="yy-ntr-hint">正在按当前视角投影酒馆历史…</div>';
        if (projectionError) return `<div class="yy-ntr-hint">投影失败：${esc(projectionError)}</div>`;
        const pv = projection;
        if (!pv || !Array.isArray(pv.history) || !pv.history.length) return '<div class="yy-ntr-hint">暂无历史记录。</div>';
        const story = pv.history.filter(m => m && String(m.role || '').toLowerCase() !== 'system').slice(-12);
        if (!story.length) return '<div class="yy-ntr-hint">暂无历史记录。</div>';
        const meta = pv.meta || {};
        const bits = [];
        if (pv.viewer) bits.push(`视角：${pv.viewer}`);
        else bits.push('视角：全知 / 旁白');
        if (meta.changed) bits.push(`改写 ${meta.changed} 段`);
        if (meta.masked) bits.push(`模糊 ${meta.masked} 段`);
        if (meta.hidden) bits.push(`听不到 ${meta.hidden} 段`);
        if (meta.mode === 'narrator' && meta.knowledge) bits.push(`角色听觉例外：${Object.keys(meta.knowledge).join('、') || '无'}`);
        return `<div class="yy-ntr-hint">${esc(bits.join(' ｜ '))}</div>
            <div class="yy-ntr-reclist">${story.map(m => {
                const role = String(m.role || '').toLowerCase();
                const tag = role === 'user' ? (m.name || '玩家') : '故事 / 角色';
                const content = String(m.content == null ? '' : (typeof m.content === 'string' ? m.content : (Array.isArray(m.content) ? m.content.map(x => x && x.text || '').join(' ') : '')));
                const masked = content.includes('□') || content.includes('听不清') || content.includes('听不到');
                return `<div class="yy-ntr-rec-item ${masked ? 'partial' : ''}"><span class="yy-ntr-rec-tag">${esc(tag)}</span><p>${esc(content.slice(0, 600))}</p></div>`;
            }).join('')}</div>`;
    }

    function renderStageOnly() {
        if (!stageBodyEl) return;
        stageBodyEl.innerHTML = stageHtml();
        try { if (stagePanel && stageOpen) stagePanel.sync(); } catch (_) { /* ignore */ }
    }

    function renderProjectionOnly() {
        if (drawerEl) {
            const box = drawerEl.querySelector('[data-ntr-projection]');
            if (box) {
                box.innerHTML = projectionHtml();
                // 记录投影按时间正序展示，默认滚到最底部让最新回合始终可见
                const list = box.querySelector('.yy-ntr-reclist');
                if (list) list.scrollTop = list.scrollHeight;
            }
        }
        renderStageOnly();
    }

    function render() {
        if (!drawerEl) return;
        const widget = actions && actions.getWidget ? actions.getWidget() : null;
        const state = actions && actions.getState ? actions.getState() : null;
        if (!widget || !state) {
            if (stageEl) { stageOpen = false; stageEl.hidden = true; stageEl.classList.remove('open'); }
            drawerEl.innerHTML = `<div class="yy-ntr-drawer-head"><div><b>NTR 情景</b><small>依附主持 + 地图系统</small></div><button type="button" data-ntr-act="close" title="关闭">×</button></div>
                <div class="yy-ntr-drawer-body"><div class="yy-ntr-empty">当前会话还没有 NTR 情景控件。请先在「控件」页添加「NTR 模拟」控件。</div></div>`;
            try { if (drawerPanel) drawerPanel.sync(); } catch (_) { /* ignore */ }
            return;
        }
        const cfg = normalizeConfig(widget.config, state);
        const roles = resolveRoles(state, cfg);
        const host = hostInfoNow(state);
        const next = host.next;
        const nextLoc = locOf(state, next);
        const roleHint = next
            ? (next === roles.observer ? '观察者视角：只演他看到 / 听到的' : ((next === roles.pairA || next === roles.pairB) ? '隐秘方视角：知道自己那一份秘密' : '按主持与户型感知裁剪视角'))
            : '未锁定接话角色（主主持按全局推进）';
        const views = [
            ['__auto__', `当前接话视角${next ? `（${next}）` : '（自动）'}`],
            ['__all__', '全知 / 旁白预览（不影响生成）'],
            ...roles.names.map(n => [n, `${n} 视角`]),
        ];
        const stageOpts = STAGE_ORDER.map(k => `<option value="${k}"${k === cfg.stage ? ' selected' : ''}>${esc(STAGE_NAMES[k])}</option>`).join('');
        const actorRows = [roles.observer, roles.pairA, roles.pairB].filter(Boolean).map((n, i) => {
            const role = i === 0 ? '观察者' : (i === 1 ? '隐秘方 A' : '隐秘方 B');
            const loc = locOf(state, n);
            return `<div class="yy-ntr-actor-row"><span>${esc(role)}：${esc(n)}${n === next ? '（下一拍）' : ''}</span><span>${esc(loc || '位置未知')}</span></div>`;
        }).join('');

        drawerEl.innerHTML = `<div class="yy-ntr-drawer-head">
                <div><b>👁 NTR 情景</b><small>依附主持调度 / 户型感知 / 酒馆历史</small></div>
                <button type="button" data-ntr-act="close" title="关闭">×</button>
            </div>
            <div class="yy-ntr-drawer-body">
                <div class="yy-ntr-toolbar">
                    <button type="button" class="yy-ntr-primary" data-ntr-act="refresh">刷新状态与投影</button>
                    <span class="yy-ntr-hint" style="align-self:center">控件归属：${esc(widget.owner || '主主持')}（只随该主持人下发提示词）</span>
                </div>

                <div class="yy-ntr-sec">
                    <h4>同房情景舞台（沙发 / 毛毯 / 磨砂玻璃 / 电视声 / 台词气泡）</h4>
                    <div class="yy-ntr-toolbar">
                        <button type="button" class="yy-ntr-primary" data-ntr-act="open-stage">${stageOpen ? '聚焦情景舞台窗口' : '展开情景舞台（独立窗口）'}</button>
                        ${stageOpen ? '<button type="button" data-ntr-act="close-stage">收起舞台</button>' : ''}
                    </div>
                    <div class="yy-ntr-hint">情景舞台在独立浮窗中显示，可拖动、缩放并记住位置，不再挤在本面板里。舞台由服务端 perception 按当前视角确定性计算：沙发 / 毛毯只露局部、磨砂玻璃模糊、电视声与轻声 / 耳语让台词漏字（□）。全知预览只改展示，不改生成。电视声源可用舞台按钮开关，也可由模型写 <code>[ambient: emitter="tv_living", on=true, volume=0.6]</code>；数值与遮挡规则在户型图控件的 JSON（emitters / effects.speech / occluders）里改。</div>
                </div>

                <div class="yy-ntr-sec">
                    <h4>当前情景（来自游戏 state）</h4>
                    <div class="yy-ntr-scene-line">第 ${Number(state.active && state.active.turnNumber) || 0} 回合 · 地点：${esc((state.active && state.active.location) || '未知')} · 下一拍主持：${esc(host.hostName)}${next ? `（${esc(next)}${nextLoc ? ` · ${esc(nextLoc)}` : ''}）` : '（不锁定角色）'}</div>
                    <div class="yy-ntr-hint">${esc(roleHint)}。生成时的历史裁剪 / 漏字由主持下一拍 + 户型感知统一处理，本面板不维护独立视角。</div>
                    <div class="yy-ntr-actors">${actorRows || '<div class="yy-ntr-hint">未识别到角色。</div>'}</div>
                </div>

                <div class="yy-ntr-sec">
                    <h4>阶段与数值（随控件保存 / 快照回退）</h4>
                    <label class="yy-ntr-field">当前阶段<select data-ntr-act="stage">${stageOpts}</select></label>
                    ${statRowsHtml(cfg, state)}
                    <div class="yy-ntr-hint">模型用 <code>[ntr: stat, who=角色名, key=suspicion, delta=+8]</code> / <code>[ntr: stage, name=hinted]</code> 同步；也可以在这里手动 ±5。观察者起疑达到 ${cfg.suspicionThreshold} 会自动升为「起疑」。</div>
                </div>

                <div class="yy-ntr-sec">
                    <h4>记录投影（复用地形感知过滤酒馆历史，只读）</h4>
                    <label class="yy-ntr-field">预览视角
                        <select data-ntr-viewer>${views.map(([v, label]) => `<option value="${esc(v)}"${v === viewerChoice ? ' selected' : ''}>${esc(label)}</option>`).join('')}</select>
                    </label>
                    <div class="yy-ntr-hint">这里只做展示：不改写酒馆历史，也不作为独立账本发给模型。真正的历史裁剪由生成前的 perception 统一执行。</div>
                    <div data-ntr-projection>${projectionHtml()}</div>
                </div>

                <div class="yy-ntr-hint">情景提示词、观察者 / 隐秘双方 / 阈值 / 标签说明都在控件的 ✎ 编辑框里改；提示词随控件归属的主持人下发。</div>
            </div>`;
        const plist = drawerEl.querySelector('.yy-ntr-reclist');
        if (plist) plist.scrollTop = plist.scrollHeight;
        try { if (drawerPanel) drawerPanel.sync(); } catch (_) { /* ignore */ }
    }

    function onClick(e) {
        const emBtn = e.target && e.target.closest ? e.target.closest('[data-ntr-emitter-toggle]') : null;
        if (emBtn) {
            const id = emBtn.getAttribute('data-ntr-emitter-toggle');
            const on = emBtn.getAttribute('data-ntr-emitter-next') === '1';
            if (actions && typeof actions.setEmitter === 'function') {
                Promise.resolve(actions.setEmitter(id, { on })).then(() => loadProjection()).catch(err => toast('声源切换失败：' + (err && err.message ? err.message : err)));
            }
            return;
        }
        const btn = e.target && e.target.closest ? e.target.closest('[data-ntr-act], [data-ntr-stat]') : null;
        if (!btn) return;
        const act = btn.getAttribute('data-ntr-act');
        if (act === 'close') { setOpen(false); return; }
        if (act === 'open-stage') { setStageOpen(true); render(); return; }
        if (act === 'close-stage') { setStageOpen(false); render(); return; }
        if (act === 'refresh-stage') { loadProjection(); return; }
        if (act === 'refresh') { refresh(); return; }
        const stat = btn.getAttribute('data-ntr-stat');
        if (stat) {
            const [who, key, delta] = stat.split('|');
            if (actions && typeof actions.adjustStat === 'function') {
                Promise.resolve(actions.adjustStat(who, key, Number(delta) || 0)).then(() => render()).catch(err => toast('调整失败：' + (err && err.message ? err.message : err)));
            }
        }
    }

    function onChange(e) {
        const t = e.target;
        if (!t) return;
        if (t.matches && t.matches('[data-ntr-emitter-vol]')) {
            const id = t.getAttribute('data-ntr-emitter-vol');
            const volume = Math.max(0, Math.min(1, Number(t.value) / 100));
            if (actions && typeof actions.setEmitter === 'function') {
                Promise.resolve(actions.setEmitter(id, { volume })).then(() => loadProjection()).catch(err => toast('音量调整失败：' + (err && err.message ? err.message : err)));
            }
            return;
        }
        if (t.matches && t.matches('[data-ntr-act="stage"]')) {
            const stage = t.value;
            if (actions && typeof actions.setStage === 'function') {
                Promise.resolve(actions.setStage(stage)).then(() => render()).catch(err => toast('修改阶段失败：' + (err && err.message ? err.message : err)));
            }
            return;
        }
        if (t.matches && t.matches('[data-ntr-viewer]')) {
            viewerChoice = t.value || '__auto__';
            loadProjection();
        }
    }

    function destroy() {
        for (const el of [fabEl, backdropEl, drawerEl, stageEl, toastEl]) {
            try { if (el && el.parentNode) el.parentNode.removeChild(el); } catch (_) { /* ignore */ }
        }
        mounted = false;
        openState = false;
        stageOpen = false;
        fabEl = drawerEl = stageEl = stageBodyEl = backdropEl = toastEl = null;
        stagePanel = null;
        projectionSeq += 1;
    }

    return { mount, open, setOpen, setStageOpen, setHostEnabled, refresh, refreshProjection, render, destroy };
}