// 作息面板 · DOM 交互绑定与开关（时间轴拖动 / 检查器 / 顶栏按钮 / 标签 / 面板打开与收起）
import { parseScheduleConfig, normalizeScheduleConfig, clone, clamp, scheduleTimeToMinutes, scheduleMinutesToTime, SCHEDULE_COLORS } from './model.js';
import { scheduleNoiseWord } from './runtime.js';
import { scheduleMapInfo, blockSegments, findWidgetInState } from './mapinfo.js';
import { panelHtml } from './panel-view.js';
import { ps } from './panel-state.js';
import { trapDialog } from '../ui/a11y.js';
import { mariConfirm } from '../domains/session-ops.js';

export function createPanelWire(actions) {
    const {
        getDraftBlock, doSave, reloadPanelState, doAction, addBlockForChar,
        syncBlockVisualDuringDrag, applyDragDelta, runScheduleGeneration, cfgFind,
    } = actions;

function wireTimelineInteractions(win) {
    const { cfg } = ps.panelDraft;
    const snapStep = Math.max(5, Math.min(cfg.stepMinutes, 15));
    // 点击 / 拖动时间块
    win.querySelectorAll('.mari-sched-block').forEach(el => {
        const charId = el.dataset.charId;
        const blockId = el.dataset.blockId;
        const isWrap = el.dataset.seg !== 'main';
        const track = el.closest('.mari-sched-track');
        el.addEventListener('pointerdown', ev => {
            if (ev.button !== 0) return;
            ev.stopPropagation();
            ps.panelDraft.selected = { charId, blockId };
            const got = getDraftBlock();
            if (!got) return;
            if (isWrap) {
                // 跨午夜的第二段只用于选中编辑，拖动请用主段
                renderPanel();
                return;
            }
            const orig = clone(got.b);
            const mode = ev.target.classList.contains('mari-sched-rz-l') ? 'resize-l'
                : (ev.target.classList.contains('mari-sched-rz-r') ? 'resize-r' : 'move');
            const rect = track.getBoundingClientRect();
            const pxPerMin = rect.width / 1440;
            const startX = ev.clientX;
            let moved = false;
            el.setPointerCapture && el.setPointerCapture(ev.pointerId);
            const onMove = e => {
                const deltaMin = (e.clientX - startX) / pxPerMin;
                if (Math.abs(e.clientX - startX) > 3) moved = true;
                applyDragDelta(got.b, orig, deltaMin, mode, snapStep);
                // 视觉实时更新
                const segs = blockSegments(got.b);
                const mainSeg = segs[0];
                el.style.left = (mainSeg.s / 1440 * 100).toFixed(3) + '%';
                el.style.width = (Math.max(0.2, (mainSeg.e - mainSeg.s) / 1440 * 100)).toFixed(3) + '%';
                syncBlockVisualDuringDrag(el, got.b, mode);
            };
            const onUp = () => {
                window.removeEventListener('pointermove', onMove);
                window.removeEventListener('pointerup', onUp);
                if (moved) {
                    ps.panelDraft.dirty = true;
                    // 规范化时间并重绘
                    const fixed = normalizeScheduleConfig(ps.panelDraft.cfg);
                    ps.panelDraft.cfg = fixed;
                }
                renderPanel();
            };
            window.addEventListener('pointermove', onMove);
            window.addEventListener('pointerup', onUp);
        });
    });
    // 双击空白轨新增
    win.querySelectorAll('.mari-sched-track').forEach(track => {
        track.addEventListener('dblclick', ev => {
            if (ev.target.closest('.mari-sched-block')) return;
            const rect = track.getBoundingClientRect();
            const pct = clamp((ev.clientX - rect.left) / rect.width, 0, 1);
            const min = Math.round((pct * 1440) / snapStep) * snapStep;
            addBlockForChar(track.dataset.charId, min);
        });
    });
}

function wireInspector(win) {
    const got = getDraftBlock();
    win.querySelectorAll('[data-sched-blk]').forEach(inp => {
        const key = inp.dataset.schedBlk;
        const apply = () => {
            if (!got) return;
            const b = got.b;
            if (key === 'locked') b.locked = !!inp.checked;
            else if (key === 'noise') {
                b.noise = clamp(Math.round(Number(inp.value) || 0), 0, 100);
                const val = win.querySelector('[data-sched-noise-val]');
                if (val) val.textContent = String(b.noise);
                const fld = inp.closest('.mari-sched-fld');
                if (fld) fld.querySelector('span').innerHTML = `动静 <b data-sched-noise-val>${b.noise}</b>（0 几乎无声 / 100 很吵，${scheduleNoiseWord(b.noise)}）`;
            } else if (key === 'start' || key === 'end') {
                const v = String(inp.value || '').trim();
                const tm = scheduleTimeToMinutes(v);
                if (!Number.isFinite(tm) || (key === 'start' && tm >= 1440) || (key === 'end' && tm > 1440)) {
                    ps.panelCtx.toast('时间格式应为 HH:MM（结束可填 24:00）');
                    renderPanel();
                    return;
                }
                b[key] = (key === 'end' && tm === 1440) ? '24:00' : scheduleMinutesToTime(tm);
            } else {
                b[key] = String(inp.value || '');
            }
            got.ch.blocks.sort((a, c) => scheduleTimeToMinutes(a.start) - scheduleTimeToMinutes(c.start));
            ps.panelDraft.dirty = true;
            if (key !== 'note') renderPanel();
        };
        if (inp.tagName === 'SELECT' || inp.type === 'checkbox') inp.addEventListener('change', apply);
        else inp.addEventListener('change', apply);
    });
    const dupBtn = win.querySelector('[data-sched-dup-block]');
    if (dupBtn) dupBtn.addEventListener('click', () => {
        if (!got) return;
        const nb = clone(got.b);
        nb.id = `${got.ch.id}_b${Date.now().toString(36)}${Math.floor(Math.random() * 100)}`;
        nb.action = (nb.action || '时段') + '（副本）';
        got.ch.blocks.push(nb);
        got.ch.blocks.sort((a, c) => scheduleTimeToMinutes(a.start) - scheduleTimeToMinutes(c.start));
        ps.panelDraft.selected = { charId: got.ch.id, blockId: nb.id };
        ps.panelDraft.dirty = true;
        renderPanel();
    });
    const delBtn = win.querySelector('[data-sched-del-block]');
    if (delBtn) delBtn.addEventListener('click', () => {
        if (!got) return;
        got.ch.blocks = got.ch.blocks.filter(x => x.id !== got.b.id);
        ps.panelDraft.selected = null;
        ps.panelDraft.dirty = true;
        renderPanel();
    });
    // 角色轨管理
    win.querySelectorAll('[data-sched-char-name]').forEach(inp => {
        inp.addEventListener('change', () => {
            const ch = cfgFind(inp.dataset.schedCharName);
            const v = String(inp.value || '').trim().slice(0, 40);
            if (!ch || !v) { renderPanel(); return; }
            ch.name = v; ps.panelDraft.dirty = true; renderPanel();
        });
    });
    win.querySelectorAll('[data-sched-char-color]').forEach(inp => {
        inp.addEventListener('change', () => {
            const ch = cfgFind(inp.dataset.schedCharColor);
            if (!ch) return;
            ch.color = inp.value; ps.panelDraft.dirty = true; renderPanel();
        });
    });
    win.querySelectorAll('[data-sched-del-char]').forEach(btn => btn.addEventListener('click', () => {
        const { cfg } = ps.panelDraft;
        if (cfg.characters.length <= 1) { ps.panelCtx.toast('至少保留一个角色轨'); return; }
        const ch = cfgFind(btn.dataset.schedDelChar);
        if (!ch) return;
        cfg.characters = cfg.characters.filter(c => c.id !== ch.id);
        ps.panelDraft.selected = null;
        ps.panelDraft.dirty = true;
        renderPanel();
    }));
    const addChar = win.querySelector('[data-sched-add-char]');
    if (addChar) addChar.addEventListener('click', () => {
        const { cfg } = ps.panelDraft;
        if (cfg.characters.length >= 10) { ps.panelCtx.toast('最多 10 个角色轨'); return; }
        const idx = cfg.characters.length;
        const id = `char_${idx + 1}_${Date.now().toString(36).slice(-3)}`;
        const color = SCHEDULE_COLORS[idx % SCHEDULE_COLORS.length];
        cfg.characters.push({
            id, name: `角色${idx + 1}`, color, role: '',
            blocks: [
                { id: `${id}_sleep`, start: '00:00', end: '07:00', room: '主卧', action: '睡觉', noise: 5, door: 'closed', locked: false, note: '', enabled: true },
                { id: `${id}_day`, start: '07:00', end: '23:00', room: '客厅', action: '自由活动', noise: 25, door: 'open', locked: false, note: '', enabled: true },
                { id: `${id}_night`, start: '23:00', end: '24:00', room: '主卧', action: '睡觉', noise: 5, door: 'closed', locked: false, note: '', enabled: true },
            ],
        });
        ps.panelDraft.dirty = true;
        renderPanel();
    });
    // 配置项
    win.querySelectorAll('[data-sched-cfg]').forEach(inp => {
        inp.addEventListener('change', () => {
            const key = inp.dataset.schedCfg;
            const { cfg } = ps.panelDraft;
            if (inp.type === 'checkbox') cfg[key] = !!inp.checked;
            else {
                const v = Number(inp.value);
                if (!Number.isFinite(v)) { renderPanel(); return; }
                if (key === 'stepMinutes') cfg.stepMinutes = clamp(Math.round(v), 1, 240);
                else if (key === 'lookaheadMinutes') cfg.lookaheadMinutes = clamp(Math.round(v), 10, 720);
                else if (key === 'baselineNoise') cfg.baselineNoise = clamp(Math.round(v), 0, 100);
            }
            ps.panelDraft.dirty = true;
            renderPanel();
        });
    });
    // 地图与房间配置（AI 生成作息和房间下拉都依赖这里）
    const mapSourceSel = win.querySelector('[data-sched-map-source]');
    if (mapSourceSel) mapSourceSel.addEventListener('change', () => {
        const prev = scheduleMapInfo(ps.panelDraft.state, ps.panelDraft.cfg).rooms.slice();
        const v = ['auto', 'homemap', 'nodemap', 'custom'].includes(mapSourceSel.value) ? mapSourceSel.value : 'auto';
        ps.panelDraft.cfg.mapSource = v;
        if (v === 'custom') {
            const cur = Array.isArray(ps.panelDraft.cfg.rooms) ? ps.panelDraft.cfg.rooms.filter(Boolean) : [];
            ps.panelDraft.cfg.rooms = cur.length ? cur : prev;
        }
        ps.panelDraft.dirty = true;
        ps.panelDraft.genReport = null;
        ps.panelDraft.genError = '';
        ps.panelDraft.genPromptDirty = false;
        ps.panelDraft.genPrompt = '';
        renderPanel();
    });
    win.querySelectorAll('[data-sched-map-rooms]').forEach(ta => ta.addEventListener('change', () => {
        const raw = String(ta.value || '').split(/[\n,，、;；]+/).map(s => s.trim().slice(0, 40)).filter(Boolean);
        const uniq = raw.filter((x, i) => raw.indexOf(x) === i).slice(0, 80);
        ps.panelDraft.cfg.mapSource = 'custom';
        ps.panelDraft.cfg.rooms = uniq;
        ps.panelDraft.dirty = true;
        ps.panelDraft.genReport = null;
        ps.panelDraft.genError = '';
        ps.panelDraft.genPromptDirty = false;
        ps.panelDraft.genPrompt = '';
        renderPanel();
    }));
    const mapEditBtn = win.querySelector('[data-sched-map-edit]');
    if (mapEditBtn) mapEditBtn.addEventListener('click', () => {
        if (ps.panelDraft.cfg.mapSource === 'custom') {
            const ta = win.querySelector('[data-sched-map-rooms]');
            if (ta) { ta.focus(); if (ta.select) ta.select(); }
            return;
        }
        const info = scheduleMapInfo(ps.panelDraft.state, ps.panelDraft.cfg);
        ps.panelDraft.cfg.mapSource = 'custom';
        ps.panelDraft.cfg.rooms = info.rooms.slice();
        ps.panelDraft.dirty = true;
        ps.panelDraft.genReport = null;
        ps.panelDraft.genPromptDirty = false;
        ps.panelDraft.genPrompt = '';
        renderPanel();
    });
    // 偏差处理（走服务端 action）
    win.querySelectorAll('[data-sched-resolve]').forEach(btn => btn.addEventListener('click', () => {
        doAction('resolveDeviation', { id: btn.dataset.schedResolve, ignore: btn.dataset.ignore === '1' });
    }));
}

function wirePanelEvents(win) {
    // tabs
    win.querySelectorAll('[data-sched-tab]').forEach(btn => btn.addEventListener('click', () => {
        ps.panelDraft.tab = btn.dataset.schedTab;
        renderPanel();
    }));
    // header actions
    win.querySelectorAll('[data-sched-close]').forEach(el => el.addEventListener('click', async ev => {
        ev.preventDefault();
        if (ps.panelDraft.dirty) {
            if (!(await mariConfirm('关闭作息面板', ['时间轴有未保存修改，确定关闭吗？'], '放弃修改并关闭'))) return;
        }
        closeSchedulePanel();
    }));
    win.querySelectorAll('[data-sched-act]').forEach(btn => btn.addEventListener('click', () => {
        doAction(btn.dataset.schedAct, {});
    }));
    win.querySelectorAll('[data-sched-advance]').forEach(btn => btn.addEventListener('click', () => {
        doAction('advance', { minutes: Number(btn.dataset.schedAdvance) || 0 });
    }));
    const saveBtn = win.querySelector('[data-sched-save]');
    if (saveBtn) saveBtn.addEventListener('click', () => doSave('时间轴已保存'));
    const editTpl = win.querySelector('[data-sched-edit-template]');
    if (editTpl) editTpl.addEventListener('click', () => {
        if (ps.panelDraft.dirty) { ps.panelCtx.toast('先保存时间轴，再编辑提示词模板'); return; }
        const id = ps.panelDraft.widget.id;
        closeSchedulePanel();
        if (ps.panelCtx && ps.panelCtx.openWidgetEditor) ps.panelCtx.openWidgetEditor(id);
    });
    const applyJson = win.querySelector('[data-sched-apply-json]');
    if (applyJson) applyJson.addEventListener('click', () => {
        const ta = win.querySelector('#mari-sched-json-area');
        try {
            const obj = JSON.parse(ta.value);
            if (!obj || !Array.isArray(obj.characters) || !obj.characters.length) throw new Error('需要包含非空 characters 数组');
            ps.panelDraft.cfg = normalizeScheduleConfig(obj);
            ps.panelDraft.selected = null;
            ps.panelDraft.tab = 'timeline';
            ps.panelDraft.dirty = true;
            renderPanel();
            ps.panelCtx.toast('已应用到时间轴，检查后点「保存时间轴」');
        } catch (err) {
            ps.panelCtx.toast('作息 JSON 格式不对：' + (err && err.message ? err.message : err));
        }
    });
    // header drag
    const head = win.querySelector('[data-sched-win-drag]');
    if (head) {
        head.addEventListener('pointerdown', ev => {
            if (ev.target.closest('button, input, select, textarea')) return;
            const rect = win.getBoundingClientRect();
            const offX = ev.clientX - rect.left;
            const offY = ev.clientY - rect.top;
            win.style.transform = 'none';
            win.style.left = rect.left + 'px';
            win.style.top = rect.top + 'px';
            win.style.width = rect.width + 'px';
            win.style.height = rect.height + 'px';
            const onMove = e => {
                const nx = clamp(e.clientX - offX, 0, Math.max(0, window.innerWidth - 160));
                const ny = clamp(e.clientY - offY, 0, Math.max(0, window.innerHeight - 60));
                win.style.left = nx + 'px';
                win.style.top = ny + 'px';
            };
            const onUp = () => {
                window.removeEventListener('pointermove', onMove);
                window.removeEventListener('pointerup', onUp);
            };
            window.addEventListener('pointermove', onMove);
            window.addEventListener('pointerup', onUp);
        });
    }
    // bottom-right resize handle
    const rz = win.querySelector('.mari-sched-resize');
    if (rz) {
        rz.addEventListener('pointerdown', ev => {
            ev.preventDefault();
            const rect = win.getBoundingClientRect();
            if (win.style.transform !== 'none') {
                win.style.transform = 'none';
                win.style.left = rect.left + 'px';
                win.style.top = rect.top + 'px';
            }
            const sw = rect.width, sh = rect.height, sx = ev.clientX, sy = ev.clientY;
            const onMove = e => {
                win.style.width = clamp(sw + e.clientX - sx, 680, window.innerWidth - 16) + 'px';
                win.style.height = clamp(sh + e.clientY - sy, 420, window.innerHeight - 16) + 'px';
            };
            const onUp = () => {
                window.removeEventListener('pointermove', onMove);
                window.removeEventListener('pointerup', onUp);
            };
            window.addEventListener('pointermove', onMove);
            window.addEventListener('pointerup', onUp);
        });
    }
    if (ps.panelDraft.tab === 'timeline') {
        wireTimelineInteractions(win);
        wireInspector(win);
    }
    if (ps.panelDraft.tab === 'ai') {
        win.querySelectorAll('[data-sched-gen-extra]').forEach(el => el.addEventListener('change', () => {
            ps.panelDraft.genExtra = String(el.value || '');
            if (!ps.panelDraft.genPromptDirty) { ps.panelDraft.genPrompt = ''; }
            renderPanel();
        }));
        win.querySelectorAll('[data-sched-gen-prompt]').forEach(el => el.addEventListener('input', () => {
            ps.panelDraft.genPrompt = String(el.value || '');
            ps.panelDraft.genPromptDirty = true;
        }));
        win.querySelectorAll('[data-sched-gen-refresh]').forEach(btn => btn.addEventListener('click', () => {
            ps.panelDraft.genPromptDirty = false;
            ps.panelDraft.genPrompt = '';
            ps.panelDraft.genError = '';
            renderPanel();
        }));
        win.querySelectorAll('[data-sched-gen-gomap]').forEach(btn => btn.addEventListener('click', () => {
            ps.panelDraft.tab = 'timeline';
            renderPanel();
        }));
        win.querySelectorAll('[data-sched-gen-run]').forEach(btn => btn.addEventListener('click', () => { runScheduleGeneration(); }));
    }
    win.querySelectorAll('[data-sched-gen-undo]').forEach(btn => btn.addEventListener('click', () => {
        if (!ps.panelDraft || !ps.panelDraft.preGenCfg) return;
        ps.panelDraft.cfg = normalizeScheduleConfig(clone(ps.panelDraft.preGenCfg));
        ps.panelDraft.preGenCfg = null;
        ps.panelDraft.genReport = null;
        ps.panelDraft.genError = '';
        ps.panelDraft.selected = null;
        ps.panelDraft.dirty = true;
        renderPanel();
        if (ps.panelCtx && ps.panelCtx.toast) ps.panelCtx.toast('已恢复生成前的作息草稿（未保存）');
    }));
}

function renderPanel() {
    if (!ps.panelEl || !ps.panelDraft) return;
    // 保留窗口位置/尺寸
    const oldWin = ps.panelEl.querySelector('#mari-sched-win');
    const pos = oldWin ? { left: oldWin.style.left, top: oldWin.style.top, width: oldWin.style.width, height: oldWin.style.height, transform: oldWin.style.transform } : null;
    ps.panelEl.innerHTML = panelHtml();
    const win = ps.panelEl.querySelector('#mari-sched-win');
    if (win && pos) {
        if (pos.left) win.style.left = pos.left;
        if (pos.top) win.style.top = pos.top;
        if (pos.width) win.style.width = pos.width;
        if (pos.height) win.style.height = pos.height;
        if (pos.transform) win.style.transform = pos.transform;
    }
    if (win) wirePanelEvents(win);
    const backdrop = ps.panelEl.querySelector('.mari-sched-backdrop');
    if (backdrop) backdrop.addEventListener('click', async () => {
        if (!ps.panelDraft) return;
        if (ps.panelDraft.dirty) { if (!(await mariConfirm('关闭作息面板', ['时间轴有未保存修改，确定关闭吗？'], '放弃修改并关闭'))) return; }
        closeSchedulePanel();
    });
    syncPanelTrap(false);
}

function syncPanelTrap(focus) {
    if (ps.panelUntrap) { try { ps.panelUntrap(false); } catch (_) { /* ignore */ } ps.panelUntrap = null; }
    if (!ps.panelEl) return;
    const win = ps.panelEl.querySelector('#mari-sched-win');
    if (!win) return;
    ps.panelUntrap = trapDialog(win, {
        autoFocus: !!focus,
        onClose: async () => {
            if (ps.panelDraft && ps.panelDraft.dirty) { if (!(await mariConfirm('关闭作息面板', ['时间轴有未保存修改，确定关闭吗？'], '放弃修改并关闭'))) return; }
            closeSchedulePanel();
        },
    });
}

async function openSchedulePanel(widgetId, ctx) {
    ps.panelCtx = ctx || {};
    let state = null;
    try { state = ps.panelCtx.getState ? ps.panelCtx.getState() : null; } catch (_) { state = null; }
    if (!state && ps.panelCtx.getStateAsync) { try { state = await ps.panelCtx.getStateAsync(); } catch (_) { state = null; } }
    let widget = findWidgetInState(state, widgetId);
    if (!widget && ps.panelCtx.findWidget) widget = ps.panelCtx.findWidget(widgetId);
    if (!widget) { if (ps.panelCtx.toast) ps.panelCtx.toast('找不到作息调度台控件，请先添加 / 刷新'); return; }
    const cfg = parseScheduleConfig(widget.scheduleConfig);
    ps.panelDraft = {
        widget: clone(widget), cfg, state, tab: 'timeline', selected: null, dirty: false,
        genExtra: '', genPrompt: '', genPromptDirty: false, genBusy: false, genError: '', genReport: null, preGenCfg: null,
        genToken: `${Date.now()}_${Math.random().toString(36).slice(2)}`,
    };
    if (!ps.panelEl) {
        ps.panelEl = document.createElement('div');
        ps.panelEl.id = 'mari-schedule-panel';
        document.body.appendChild(ps.panelEl);
    }
    ps.panelEl.style.display = 'block';
    renderPanel();
    // 如果从未初始化过 runtime，静默 sync 一次（补全位置/记录偏差），不阻断打开
    try {
        const hasRun = widget.scheduleRuntime && typeof widget.scheduleRuntime === 'object' && widget.scheduleRuntime.lastSyncAbs;
        if (!hasRun && ps.panelCtx.scheduleAction) {
            await ps.panelCtx.scheduleAction(widget.id, 'sync', {});
            await reloadPanelState();
            ps.panelDraft.cfg = parseScheduleConfig(ps.panelDraft.widget.scheduleConfig);
            renderPanel();
        }
    } catch (_) { /* ignore */ }
    syncPanelTrap(true);
}

function closeSchedulePanel() {
    if (ps.panelUntrap) { try { ps.panelUntrap(); } catch (_) { /* ignore */ } ps.panelUntrap = null; }
    if (ps.panelEl) ps.panelEl.style.display = 'none';
    if (ps.panelEl) ps.panelEl.innerHTML = '';
    ps.panelDraft = null;
    ps.panelCtx = null;
}

    return { wireTimelineInteractions, wireInspector, wirePanelEvents, renderPanel, openSchedulePanel, closeSchedulePanel };
}
