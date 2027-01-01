// 3D 地图台挂载层：renderHudHomeMap 仍先产出原 2D SVG（保证回退 / 测试 / 导出不变），
// 浏览器里若 map3d.enabled !== false，就把 .mari-hm-stage 原地替换成 Three.js 画布，并把小人与气泡挂进去。
// 同一宿主元素复用同一个 WebGL controller：状态更新重建 HTML 时只把 canvas / 名牌迁回新容器，不重复加载 VRM。
import { resolveHudHomeMapConfig } from './config.js';
import { resolveMap3dView } from './map3d-data.js';
import { buildScenePlayback, readRoundReplyMessages, readRoundOptions } from './scene-playback.js';
import { openStageStudio, notifyStageStudioMount, isStageStudioOpen, closeStageStudio } from './stage-studio.js';
import { resolveMap3dResourceBase } from './res-service.js';

let sceneModulePromise = null;
function loadSceneModule() {
    if (!sceneModulePromise) {
        sceneModulePromise = import('../../vendor/hudmap3d.bundle.js').catch(err => {
            sceneModulePromise = null;
            throw err;
        });
    }
    return sceneModulePromise;
}

let pendingAutoPlay = null;
let pendingAutoPlayTimer = 0;
function findVisibleMap3dRuntime() {
    if (typeof document === 'undefined') return null;
    let host = null;
    try {
        const list = Array.from(document.querySelectorAll('.mari-game-homemap, .mari-hud-homemap'));
        for (const el of list) {
            const rt = el && el.__yyHm3d;
            if (!rt || rt.dead) continue;
            const r = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
            if (r && (r.width < 20 || r.height < 20)) continue;
            if (rt.controller && typeof rt.autoPlayLatest === 'function') return rt;
            if (!host) host = rt;
        }
    } catch (_) {}
    return host;
}
function flushPendingAutoPlay() {
    if (!pendingAutoPlay) return true;
    const rt = findVisibleMap3dRuntime();
    if (!rt) return false;
    const pb = rt.cfg && rt.cfg.map3d && rt.cfg.map3d.playback;
    if (pb && (pb.enabled === false || pb.autoPlayOnReply === false)) { pendingAutoPlay = null; return true; }
    if (isStageStudioOpen()) { pendingAutoPlay = null; return true; }
    if (!rt.controller || typeof rt.autoPlayLatest !== 'function') return false;
    const res = rt.autoPlayLatest();
    if (res === 'not-ready' || res === 'no-view') return false;
    pendingAutoPlay = null;
    return true;
}
/** 每轮模型回复解析完、地图刷新后调用：等地图 controller 就绪自动开演本轮（只播一次） */
export function requestMap3dAutoPlay(chatId) {
    pendingAutoPlay = { chatId: String(chatId || ''), startedAt: Date.now() };
    if (pendingAutoPlayTimer) { try { clearTimeout(pendingAutoPlayTimer); } catch (_) {} pendingAutoPlayTimer = 0; }
    const tick = () => {
        pendingAutoPlayTimer = 0;
        if (!pendingAutoPlay) return;
        if (flushPendingAutoPlay()) return;
        if (Date.now() - (pendingAutoPlay.startedAt || 0) > 15000) { pendingAutoPlay = null; return; }
        pendingAutoPlayTimer = setTimeout(tick, 300);
    };
    pendingAutoPlayTimer = setTimeout(tick, 300);
}
function controllerSig(m) {
    return JSON.stringify({
        avatarMode: m.avatarMode,
        resourceBase: m.resourceBase,
        models: m.models || {},
        defaultModel: m.defaultModel || '',
        idleAction: m.idleAction || '',
        wallHeight: m.wallHeight,
    });
}

function shellHtml() {
    return `<div class="mari-hm3d-wrap">
        <div class="mari-hm3d-narr"><b data-hm3d-narr-label>🎬 旁白</b><span data-hm3d-narr></span></div>
        <div class="mari-hm3d-view">
            <div class="mari-hm3d-overlay" data-hm3d-overlay="1"></div>
            <div class="mari-hm3d-narrbubble" data-hm3d-narrbubble="1"><b>旁白</b><span data-hm3d-narrbubble-text="1"></span></div>
            <div class="mari-hm3d-topline"><span class="mari-hm3d-badge">3D 地图台</span><span data-hm3d-loc></span></div>
            <div class="mari-hm3d-stage" data-hm3d-stage="1" hidden></div>
            <div class="mari-hm3d-legend" style="position:absolute;right:7px;bottom:30px;z-index:4;display:flex;align-items:center;gap:8px;padding:2px 6px;border-radius:4px;background:rgba(10,9,16,.6);font-size:8px;color:rgba(255,255,255,.82);pointer-events:none"><span><b style="color:#ff4d5a">●</b> NTR点</span><span><b style="color:#4da3ff">●</b> 第三方点</span></div>
                <div class="mari-hm3d-bar">
                <span class="mari-hm3d-status" data-hm3d-status="1">3D 场景加载中…</span>
                <select data-hm3d-round="1" title="选择要重演的轮次（老轮次按聊天记录重演，站位用当前布局）"><option value="0">本轮</option></select>
                <button type="button" data-hm3d-studio="1" style="background:#2563eb;color:#fff;border-color:#3b82f6;font-weight:600" title="打开近景剧场：大画面跟拍 + 分镜时间轴逐条改动作/双人配对/镜头，改动自动保存">🎬 舞台剧场</button>
                <button type="button" data-hm3d-play="1" title="一键重演所选轮次：旁白、角色台词、表情动作按顺序播放">▶ 播放此轮</button>
                <button type="button" data-hm3d-fp="1" title="用你角色的眼睛看房间：拖动转视角，滚轮调视野">第一人称</button>
                <button type="button" data-hm3d-follow="1" title="第三人称跟随：镜头跟着你的角色，拖动绕视角，滚轮调距离">第三人称跟随</button>
                <button type="button" data-hm3d-reset="1" title="回到默认俯视镜头">重置视角</button>
                <button type="button" data-hm3d-reload="1" title="重新加载 VRM 小人（资源服务离线时也会重新探活）">重载 VRM</button>
            </div>
        </div>
    </div>`;
}

export function unmountHudHomeMap3d(hostEl) {
    if (isStageStudioOpen()) closeStageStudio();
    const rt = hostEl && hostEl.__yyHm3d;
    if (!rt) return;
    rt.dead = true;
    try { if (rt.controller) rt.controller.dispose(); } catch (_) {}
    rt.controller = null;
    try { delete hostEl.__yyHm3d; } catch (_) { hostEl.__yyHm3d = null; }
}

export function mountHudHomeMap3d(hostEl, state, settings, widget) {
    if (!hostEl || typeof document === 'undefined') return;
    const card = hostEl.querySelector ? hostEl.querySelector('.mari-hm-card') : null;
    if (!card) { unmountHudHomeMap3d(hostEl); return; }
    const cfg = resolveHudHomeMapConfig(state, settings, widget);
    const m3 = cfg.map3d;
    if (!m3 || m3.enabled === false) { unmountHudHomeMap3d(hostEl); return; }
    const stage = card.querySelector('.mari-hm-stage');
    if (!stage) return;

    // 1) 原地替换成 3D 壳（保留卡片头/脚、全屏按钮、拖拽尺寸手柄的原有 DOM 结构）
    stage.classList.add('mari-hm-stage3d');
    stage.innerHTML = shellHtml();
    const viewEl = stage.querySelector('.mari-hm3d-view');
    const overlayEl = stage.querySelector('[data-hm3d-overlay]');
    const narrEl = stage.querySelector('[data-hm3d-narr]');
    const narrLabelEl = stage.querySelector('[data-hm3d-narr-label]');
    const narrBubbleTextEl = stage.querySelector('[data-hm3d-narrbubble-text]');
    const locEl = stage.querySelector('[data-hm3d-loc]');
    const statusEl = stage.querySelector('[data-hm3d-status]');
    const stagePanelEl = stage.querySelector('[data-hm3d-stage]');
    const btnPlay = stage.querySelector('[data-hm3d-play]');
    const btnStudio = stage.querySelector('[data-hm3d-studio]');
    const roundSelect = stage.querySelector('[data-hm3d-round]');
    const btnFp = stage.querySelector('[data-hm3d-fp]');
    const btnFollow = stage.querySelector('[data-hm3d-follow]');
    const btnReset = stage.querySelector('[data-hm3d-reset]');
    const btnReload = stage.querySelector('[data-hm3d-reload]');
    const syncFpButton = () => {
        if (btnFp) {
            const on = !!(rt.controller && rt.controller.isFirstPerson && rt.controller.isFirstPerson());
            btnFp.textContent = on ? '退出第一人称' : '第一人称';
            btnFp.classList.toggle('is-on', on);
            btnFp.style.borderColor = on ? '#ff8ab5' : '';
            btnFp.style.color = on ? '#fff' : '';
        }
        if (btnFollow) {
            const onF = !!(rt.controller && rt.controller.isThirdPersonFollow && rt.controller.isThirdPersonFollow());
            btnFollow.textContent = onF ? '退出跟随' : '第三人称跟随';
            btnFollow.classList.toggle('is-on', onF);
            btnFollow.style.borderColor = onF ? '#8ad8ff' : '';
            btnFollow.style.color = onF ? '#fff' : '';
        }
    };

    let rt = hostEl.__yyHm3d;
    if (!rt || rt.dead) {
        rt = {
            dead: false, controller: null, sig: '', loading: false, pending: null, roundIndex: 0, roundOptions: [],
            ui: { viewEl, overlayEl, statusEl, narrEl, narrLabelEl, statusText: '3D 场景加载中…', statusTone: 'normal' },
            errors: [],
        };
        hostEl.__yyHm3d = rt;
    } else {
        rt.ui = { viewEl, overlayEl, statusEl, narrEl, narrLabelEl, statusText: rt.ui.statusText || '', statusTone: rt.ui.statusTone || 'normal' };
    }
    const setNarr = (text, label) => {
        const clean = String(text == null ? '' : text);
        rt.ui.narration = clean;
        rt.ui.narrLabel = label || '🎬 旁白';
        if (rt.ui.narrEl) rt.ui.narrEl.textContent = clean || '（暂时没有旁白）';
        if (rt.ui.narrLabelEl) rt.ui.narrLabelEl.textContent = rt.ui.narrLabel;
        if (narrBubbleTextEl) narrBubbleTextEl.textContent = clean || '（暂时没有旁白）';
    };
    const syncPlayButton = () => {
        if (!btnPlay) return;
        const on = !!(rt.controller && rt.controller.isPlaying && rt.controller.isPlaying());
        btnPlay.textContent = on ? '⏹ 停止播放' : '▶ 播放此轮';
        btnPlay.classList.toggle('is-on', on);
        btnPlay.style.borderColor = on ? '#ff8ab5' : '';
        btnPlay.style.color = on ? '#fff' : '';
        if (roundSelect) roundSelect.disabled = on || !(rt.roundOptions && rt.roundOptions.length);
        try { syncFpButton(); } catch (_) {}
    };
    rt.ui.syncPlay = syncPlayButton;
    const paintRoundOptions = (force = false) => {
        if (!roundSelect) return;
        const rounds = readRoundOptions();
        const sig = rounds.map(r => `${r.label}|${r.preview || ''}|${(r.messages || []).length}`).join('~');
        if (!force && rt.roundSig === sig && Array.isArray(rt.roundOptions) && rt.roundOptions.length === rounds.length && rt.roundOptions.length > 0) return;
        rt.roundOptions = rounds;
        rt.roundSig = sig;
        roundSelect.innerHTML = '';
        if (!rounds.length) {
            const opt = document.createElement('option');
            opt.value = '0';
            opt.textContent = '本轮';
            roundSelect.appendChild(opt);
            roundSelect.disabled = true;
            rt.roundIndex = 0;
            return;
        }
        rounds.forEach((r, i) => {
            const opt = document.createElement('option');
            opt.value = String(i);
            opt.textContent = r.label || (i === 0 ? '本轮' : `前${i}轮`);
            if (r.preview) opt.title = r.preview;
            roundSelect.appendChild(opt);
        });
        const want = Math.max(0, Math.min(rounds.length - 1, Number(rt.roundIndex) || 0));
        roundSelect.value = String(want);
        rt.roundIndex = want;
        roundSelect.disabled = !!(rt.controller && rt.controller.isPlaying && rt.controller.isPlaying());
    };
    const refreshRoundOptions = () => {
        if (rt.controller && rt.controller.isPlaying && rt.controller.isPlaying()) return;
        paintRoundOptions();
    };
    paintRoundOptions(true);
    if (roundSelect) {
        roundSelect.addEventListener('pointerdown', refreshRoundOptions);
        roundSelect.addEventListener('focus', refreshRoundOptions);
        roundSelect.addEventListener('change', () => {
            rt.roundIndex = Math.max(0, Number(roundSelect.value) || 0);
            if (btnPlay) btnPlay.title = rt.roundIndex === 0
                ? '一键重演这一轮回复：角色移动、旁白、台词和动作按顺序播放'
                : '重演选中的历史轮次：按聊天记录播放旁白、台词和动作（站位用当前布局）';
        });
    }
    const paintStatus = (text, tone) => {
        rt.ui.statusText = text;
        rt.ui.statusTone = tone || 'normal';
        if (!/^(▶ 场景播放|⏸ 定格预览)/.test(String(text || ''))) {
            rt.lastIdleStatus = { text, tone: rt.ui.statusTone };
        }
        if (rt.ui.statusEl) {
            rt.ui.statusEl.textContent = text;
            rt.ui.statusEl.style.color = tone === 'err' ? '#ff9d9d' : tone === 'ok' ? '#a9e6c4' : '#ffd0a8';
        }
    };
    if (rt.ui.statusText) paintStatus(rt.ui.statusText, rt.ui.statusTone);
    rt.hostEl = hostEl;
    rt.cfg = cfg;
    rt.currentState = state;
    rt.homeViewEl = viewEl;
    rt.homeOverlayEl = overlayEl;
    rt.buildRoundScript = (roundIdx = 0) => {
        const st = rt.currentState || state || {};
        const v = rt.lastView || view;
        const rounds = (rt.roundOptions && rt.roundOptions.length) ? rt.roundOptions : readRoundOptions();
        const round = rounds[roundIdx] || null;
        const historical = roundIdx > 0;
        const messages = round ? round.messages : readRoundReplyMessages();
        const s = buildScenePlayback(st, rt.cfg, v, {
            messages,
            turnMoves: historical ? [] : undefined,
            historical,
        });
        return { ...s, roundLabel: (round && round.label) || (roundIdx === 0 ? '本轮' : `前${roundIdx}轮`) };
    };

    // 2) 数据层
    const view = resolveMap3dView(state, cfg);
    rt.lastView = view;
    rt.baseNarration = view.narration || '';
    if (narrEl) narrEl.textContent = view.narration || '（暂时没有旁白）';
    if (locEl) {
        const hidden = view.skippedSupport && view.skippedSupport.length ? ` · 配角阵营不上台：${view.skippedSupport.join('、')}` : '';
        const avatarTag = m3.avatarMode === 'simple' ? '简易小人' : 'VRM 小人';
        locEl.textContent = `${view.curText} · ${view.scopeNote} · ${avatarTag} ${view.actors.length} 人${hidden}`;
    }
    const paintStageLog = (v) => {
        if (!stagePanelEl) return;
        const logs = Array.isArray(v.stageLog) ? v.stageLog : [];
        if (!logs.length) { stagePanelEl.hidden = true; stagePanelEl.textContent = ''; return; }
        stagePanelEl.hidden = false;
        stagePanelEl.textContent = '舞台调度\n' + logs.slice(0, 8).map(l => {
            const who = l.who || '?';
            const room = l.room || '';
            const where = l.label ? `${room}·${l.label}` : (l.at || room || '');
            const bits = [];
            if (l.pose) bits.push(`姿势 ${l.pose}`);
            if (l.action) bits.push(`动作 ${l.action}`);
            if (l.with) bits.push(`搭档 ${l.with}`);
            if (l.note) bits.push(l.note);
            return `${l.ok === false ? '⚠ ' : ''}${who} → ${where}${bits.length ? `｜${bits.join('，')}` : ''}`;
        }).join('\n');
    };
    paintStageLog(view);

    // 3) 按钮
    function startRoundPlayback(idx, opts = {}) {
        if (!rt.controller) return 'not-ready';
        if (rt.controller.isPlaying && rt.controller.isPlaying()) {
            rt.controller.stopPlayback();
            if (!opts.restart) {
                syncPlayButton();
                setNarr(rt.baseNarration || formatNarrationFallback(), '🎬 旁白');
                return 'stopped';
            }
        }
        const script = rt.buildRoundScript(idx);
        if (!script.ok || !script.steps.length) {
            paintStatus('这一轮还没有可播放的剧情', 'normal');
            return 'empty';
        }
        const scCfg = (rt.cfg.map3d && rt.cfg.map3d.playback && rt.cfg.map3d.playback.stageCamera) || {};
        const keepFp = !!(rt.controller.isFirstPerson && rt.controller.isFirstPerson());
        if (scCfg.enabled !== false && rt.controller.setStageCamera && !keepFp) {
            rt.controller.setStageCamera({ on: true, mode: scCfg.defaultMode || 'auto', keepOffset: false, resetOffset: true });
        }
        const started = rt.controller.playScene(script, {
            onStep: (step) => {
                if (rt.dead) return;
                setNarr(step.caption || '', `▶ ${step.label || '场景'}`);
                if (rt.ui && typeof rt.ui.syncPlay === 'function') rt.ui.syncPlay();
            },
            onDone: () => {
                if (rt.dead) return;
                setNarr(rt.baseNarration || formatNarrationFallback(), '🎬 旁白');
                if (rt.ui && typeof rt.ui.syncPlay === 'function') rt.ui.syncPlay();
            },
            onInterrupt: () => {
                if (rt.dead) return;
                if (rt.ui && typeof rt.ui.syncPlay === 'function') rt.ui.syncPlay();
            },
        });
        if (!started) {
            paintStatus('3D 场景还没准备好，请稍后再试', 'normal');
            return 'failed';
        }
        syncPlayButton();
        return 'started';
    }
    rt.autoPlayLatest = () => {
        if (!rt.controller) return 'not-ready';
        paintRoundOptions();
        rt.roundIndex = 0;
        if (roundSelect) roundSelect.value = '0';
        return startRoundPlayback(0, { restart: true });
    };
    if (btnPlay) {
        btnPlay.addEventListener('click', () => {
            if (!rt.controller) { paintStatus('3D 场景还在初始化，请稍等', 'normal'); return; }
            if (rt.controller.isPlaying && rt.controller.isPlaying()) {
                startRoundPlayback(0, { restart: false });
                return;
            }
            paintRoundOptions();
            const idx = Math.max(0, Number(roundSelect && roundSelect.value) || 0);
            startRoundPlayback(idx, { restart: false });
        });
    }
    function formatNarrationFallback() { return '（暂时没有旁白）'; }
    if (btnFp) {
        btnFp.addEventListener('click', () => {
            if (!rt.controller) { paintStatus('3D 场景还在初始化，请稍等', 'normal'); return; }
            rt.controller.toggleFirstPerson();
            syncFpButton();
        });
    }
    if (btnFollow) {
        btnFollow.addEventListener('click', () => {
            if (!rt.controller) { paintStatus('3D 场景还在初始化，请稍等', 'normal'); return; }
            if (rt.controller.toggleThirdPersonFollow) rt.controller.toggleThirdPersonFollow();
            syncFpButton();
        });
    }
    if (btnStudio) {
        btnStudio.addEventListener('click', () => {
            openStageStudio(hostEl);
        });
    }
    if (btnReset) btnReset.addEventListener('click', () => {
        if (rt.controller) {
            if (rt.controller.setStageCamera) rt.controller.setStageCamera({ on: false });
            if (rt.controller.fitPanorama) rt.controller.fitPanorama();
            else rt.controller.resetCamera();
            syncFpButton();
        }
    });
    if (btnReload) {
        btnReload.addEventListener('click', () => {
            if (m3.avatarMode === 'simple') {
                paintStatus('当前是简易小人；在控件编辑的「地图台 3D / 小人」里切到 VRM 再重载', 'normal');
                return;
            }
            if (!rt.controller) { paintStatus('3D 场景还在初始化，请稍等再重载', 'normal'); return; }
            paintStatus('正在检测 3D 资源服务…');
            resolveMap3dResourceBase({ configuredBase: m3.resourceBase, autoResource: m3.autoResource !== false, force: true }).then(r => {
                if (rt.dead) return;
                const curBase = rt.resolvedResourceBase || m3.resourceBase;
                if (r && r.base && r.base !== curBase) {
                    rt.pendingForcedBase = r.base;
                    rt.resolvedResourceBase = r.base;
                    rt.sig = '';
                    if (rt.controller) { try { rt.controller.dispose(); } catch (_) {} rt.controller = null; }
                    mountHudHomeMap3d(hostEl, state, settings, widget);
                    return;
                }
                if (rt.controller) rt.controller.reloadVrm();
            }).catch(() => { if (rt.controller) rt.controller.reloadVrm(); });
        });
    }

    const sig = controllerSig(m3);
    const applyToController = () => {
        if (!rt.controller || rt.dead) return;
        if (isStageStudioOpen()) {
            // 剧场接管舞台期间：只记录最新 view，不用沙盘 setView 覆盖剧场里的定格/播放机位
            notifyStageStudioMount(rt);
            return;
        }
        rt.controller.setDom(viewEl, overlayEl);
        rt.controller.setView(view);
        notifyStageStudioMount(rt);
    };

    // 4) 配置变更（切换简易/VRM、模型映射、资源地址等）→ 重建 controller
    if (rt.controller && rt.sig !== sig) {
        try { rt.controller.dispose(); } catch (_) {}
        rt.controller = null;
        rt.sig = '';
    }
    const syncPlaybackUi = () => {
        const pinfo = rt.controller && rt.controller.getPlaybackInfo ? rt.controller.getPlaybackInfo() : null;
        if (pinfo) setNarr(pinfo.caption || '', `▶ ${pinfo.label || '场景'}`);
        else setNarr(rt.baseNarration || formatNarrationFallback(), '🎬 旁白');
        syncPlayButton();
    };
    if (rt.controller) {
        applyToController();
        notifyStageStudioMount(rt);
        syncFpButton();
        syncPlaybackUi();
        // 重挂时若播放已被定格/停止但 statusText 还残留「▶ 场景播放 X/Y」，恢复为真实待机状态文字
        const isPlayingNow = !!(rt.controller.isPlaying && rt.controller.isPlaying());
        if (!isPlayingNow && /^(▶ 场景播放|⏸ 定格预览)/.test(String(rt.ui.statusText || ''))) {
            if (rt.lastIdleStatus && rt.lastIdleStatus.text) paintStatus(rt.lastIdleStatus.text, rt.lastIdleStatus.tone);
            else if (rt.ui.statusText && typeof rt.controller.getDebug === 'function') paintStatus('舞台就绪', 'normal');
        }
        paintStatus(rt.ui.statusText, rt.ui.statusTone);
        return;
    }

    // 5) 首次加载 Three.js + VRM bundle（静态 import 动态化，避免拖慢页面启动 / Node 测试）
    const token = (rt.token = (rt.token || 0) + 1);
    const wantSig = sig;
    paintStatus('3D 场景加载中…');
    Promise.all([
        loadSceneModule(),
        Promise.resolve(rt.pendingForcedBase || null).then(forced => { rt.pendingForcedBase = null; return resolveMap3dResourceBase({ configuredBase: forced || m3.resourceBase, autoResource: forced ? false : (m3.autoResource !== false) }); }).catch(() => ({ base: m3.resourceBase })),
    ]).then(([mod, resInfo]) => {
        if (rt.dead || rt.token !== token) return;
        if (hostEl.__yyHm3d !== rt) return;
        try {
            const effectiveCfg = (resInfo && resInfo.base && resInfo.base !== cfg.map3d.resourceBase)
                ? Object.assign({}, cfg, { map3d: Object.assign({}, cfg.map3d, { resourceBase: resInfo.base }) })
                : cfg;
            rt.resolvedResourceBase = effectiveCfg.map3d.resourceBase;
            if (rt.cfg && rt.cfg.map3d) rt.cfg.map3d.resourceBase = effectiveCfg.map3d.resourceBase;
            const controller = mod.createMap3dController({
                container: viewEl,
                overlay: overlayEl,
                cfg: effectiveCfg,
                onStatus: (text, tone) => {
                    if (rt.dead) return;
                    paintStatus(text, tone);
                },
            });
            rt.controller = controller;
            rt.sig = wantSig;
            applyToController();
            notifyStageStudioMount(rt);
            syncFpButton();
            syncPlaybackUi();
        } catch (err) {
            console.warn('[map3d] 3D 地图初始化失败', err);
            paintStatus('3D 初始化失败：' + ((err && err.message) || err) + '（刷新或点重置视角前请查看控制台）', 'err');
        }
    }).catch(err => {
        if (rt.dead || rt.token !== token) return;
        console.warn('[map3d] 3D 资源包加载失败', err);
        paintStatus('3D 资源包加载失败：' + ((err && err.message) || err), 'err');
    });
}