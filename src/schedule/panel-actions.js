// 作息面板 · 草稿与数据动作（保存 / 服务端 action / 时段增删与拖动计算 / AI 生成作息）
import { normalizeScheduleConfig, clone, parseScheduleConfig, clamp, scheduleTimeToMinutes, scheduleMinutesToTime } from './model.js';
import { parseScheduleGenerationOutput } from './gen.js';
import { scheduleMapInfo, findWidgetInState } from './mapinfo.js';
import { currentScheduleGenPrompt } from './panel-view.js';
import { ps } from './panel-state.js';
import { mariConfirm } from '../domains/session-ops.js';

export function createPanelActions({ renderPanel }) {
function getDraftBlock() {
    const { cfg, selected } = ps.panelDraft;
    if (!selected) return null;
    const ch = cfg.characters.find(c => c.id === selected.charId);
    const b = ch && ch.blocks.find(x => x.id === selected.blockId);
    return ch && b ? { ch, b } : null;
}

function saveDraftToWidget() {
    const cfg = normalizeScheduleConfig(ps.panelDraft.cfg);
    ps.panelDraft.cfg = cfg;
    const nextWidget = clone(ps.panelDraft.widget);
    nextWidget.scheduleConfig = JSON.stringify(cfg);
    nextWidget.config = Object.assign({}, nextWidget.config || {}, { scheduleConfig: nextWidget.scheduleConfig });
    return nextWidget;
}

async function doSave(reason = '') {
    if (!ps.panelCtx) return;
    const nextWidget = saveDraftToWidget();
    const nextWidgets = ((ps.panelDraft.state && ps.panelDraft.state.hud && ps.panelDraft.state.hud.widgets) || []).map(w => String(w.id) === String(nextWidget.id) ? nextWidget : w);
    try {
        await ps.panelCtx.saveWidgets(nextWidgets);
        ps.panelDraft.widget = nextWidget;
        ps.panelDraft.dirty = false;
        ps.panelDraft.genReport = null;
        ps.panelDraft.genError = '';
        ps.panelDraft.preGenCfg = null;
        try { await ps.panelCtx.scheduleAction(nextWidget.id, 'sync', {}); } catch (_) { /* ignore */ }
        await reloadPanelState();
        if (reason) ps.panelCtx.toast(reason);
        renderPanel();
    } catch (err) {
        ps.panelCtx.toast('保存失败：' + (err && err.message ? err.message : err));
    }
}

async function reloadPanelState() {
    if (!ps.panelCtx) return;
    try {
        const st = await ps.panelCtx.getState();
        if (st && st.hud && st.hud.widgets) {
            const w = findWidgetInState(st, ps.panelDraft.widget.id);
            if (w) {
                ps.panelDraft.state = st;
                ps.panelDraft.widget = clone(w);
            }
        }
    } catch (_) { /* ignore */ }
}

async function doAction(action, payload) {
    if (!ps.panelCtx) return;
    if (ps.panelDraft.dirty && action !== 'sync') {
        ps.panelCtx.toast('时间轴有未保存修改：先保存时间轴，再操作时间 / 偏差');
        return;
    }
    try {
        await ps.panelCtx.scheduleAction(ps.panelDraft.widget.id, action, payload || {});
        await reloadPanelState();
        // 重新按服务端保存的配置刷新 draft（避免旧草稿覆盖服务端状态）
        ps.panelDraft.cfg = parseScheduleConfig(ps.panelDraft.widget.scheduleConfig);
        renderPanel();
    } catch (err) {
        ps.panelCtx.toast('操作失败：' + (err && err.message ? err.message : err));
    }
}

function addBlockForChar(charId, startMin) {
    const { cfg } = ps.panelDraft;
    const ch = cfg.characters.find(c => c.id === charId);
    if (!ch) return;
    if (ch.blocks.length >= 80) { ps.panelCtx.toast('一个角色最多 80 个时段'); return; }
    const s = clamp(Math.round((startMin == null ? 8 * 60 : startMin) / 5) * 5, 0, 1435);
    const b = {
        id: `${ch.id}_b${Date.now().toString(36)}${Math.floor(Math.random() * 100)}`,
        start: scheduleMinutesToTime(s), end: scheduleMinutesToTime(Math.min(1440, s + 60) % 1440 || 0),
        room: '', action: '新时段', noise: 15, door: '', locked: false, note: '', enabled: true,
    };
    if (s + 60 >= 1440) b.end = '24:00';
    ch.blocks.push(b);
    ch.blocks.sort((a, c) => scheduleTimeToMinutes(a.start) - scheduleTimeToMinutes(c.start));
    ps.panelDraft.selected = { charId, blockId: b.id };
    ps.panelDraft.dirty = true;
    renderPanel();
}

function syncBlockVisualDuringDrag(el, b, mode) {
    const inner = el.querySelector('.mari-sched-blk-inner');
    if (!inner) return;
    const meta = inner.querySelector('.mari-sched-blk-meta');
    if (meta) meta.textContent = `${b.room || '未指定'} · 动静 ${b.noise}${b.locked ? ' · 已锁定' : ''}`;
    el.title = `${b.start}–${b.end} ${b.room} ${b.action} 动静${b.noise}`;
}

function applyDragDelta(b, orig, deltaMin, mode, snapStep) {
    let s = scheduleTimeToMinutes(orig.start);
    let e = scheduleTimeToMinutes(orig.end);
    const endIs24 = String(orig.end).trim() === '24:00';
    let endAbs = (endIs24 || e === 1440) ? 1440 : (e > s ? e : e + 1440);
    const dur = endAbs - s;
    if (mode === 'move') {
        const maxStart = 1440 - Math.min(dur, 1440);
        const ns = clamp(Math.round((s + deltaMin) / snapStep) * snapStep, 0, Math.max(0, maxStart));
        const endAbsNew = ns + dur;
        b.start = scheduleMinutesToTime(ns);
        b.end = endAbsNew >= 1440 ? (endAbsNew === 1440 ? '24:00' : scheduleMinutesToTime(endAbsNew % 1440)) : scheduleMinutesToTime(endAbsNew);
    } else if (mode === 'resize-r') {
        const baseEnd = e === 1440 || endIs24 ? 1440 : (e > s ? e : e + 1440);
        // 拉伸右边缘：结束时间跟随鼠标，限制在 [start + 吸附步长, 24:00]
        const ne = clamp(Math.round((baseEnd + deltaMin) / snapStep) * snapStep, s + snapStep, 1440);
        b.end = ne >= 1440 ? '24:00' : scheduleMinutesToTime(ne);
    } else if (mode === 'resize-l') {
        const maxStart = Math.min(1439, endAbs - snapStep);
        const ns = clamp(Math.round((s + deltaMin) / snapStep) * snapStep, 0, Math.max(0, maxStart));
        b.start = scheduleMinutesToTime(ns);
        // end 保持绝对位置：若原 end 跨午夜（end <= 新 start），保持原 end 写法
        b.end = String(orig.end).trim() === '24:00' ? '24:00' : scheduleMinutesToTime(e);
    }
}

async function runScheduleGeneration() {
    if (!ps.panelDraft || ps.panelDraft.genBusy) return;
    if (!ps.panelCtx || typeof ps.panelCtx.generateSchedule !== 'function') {
        ps.panelDraft.genError = '当前页面还没接入模型生成接口（请手动重启酒馆 / 重新加载扩展后重试）';
        ps.panelDraft.tab = 'ai';
        renderPanel();
        return;
    }
    const ta = document.querySelector('#mari-schedule-panel [data-sched-gen-prompt]');
    const prompt = String(ta ? ta.value : ((ps.panelDraft.genPromptDirty && ps.panelDraft.genPrompt) ? ps.panelDraft.genPrompt : currentScheduleGenPrompt())).trim();
    if (!prompt) {
        ps.panelDraft.genError = '生成提示词为空：先点「按当前地图 / 角色重算提示词」，或手动填写提示词';
        renderPanel();
        return;
    }
    if (ps.panelDraft.dirty && !(await mariConfirm('生成新作息会覆盖当前草稿', ['时间轴有未保存修改，生成新作息会先覆盖当前草稿（生成后可以用「恢复生成前作息」撤回）。继续吗？'], '继续生成'))) return;
    const token = ps.panelDraft.genToken;
    const beforeSnapshot = clone(ps.panelDraft.cfg);
    ps.panelDraft.genBusy = true;
    ps.panelDraft.genError = '';
    ps.panelDraft.genPrompt = prompt;
    ps.panelDraft.genPromptDirty = true;
    renderPanel();
    try {
        const raw = await ps.panelCtx.generateSchedule(prompt);
        if (!ps.panelDraft || ps.panelDraft.genToken !== token) return;
        const charList = ps.panelDraft.cfg.characters.map(c => ({ name: c.name, color: c.color, role: c.role }));
        const map = scheduleMapInfo(ps.panelDraft.state, ps.panelDraft.cfg);
        const allowed = map.rooms.slice();
        if (map.resolvedSource === 'homemap' && !allowed.includes('外出')) allowed.push('外出');
        const parsed = parseScheduleGenerationOutput(raw, { baseCfg: ps.panelDraft.cfg, characters: charList, allowedRooms: allowed, state: ps.panelDraft.state });
        ps.panelDraft.genBusy = false;
        if (!parsed.ok) {
            ps.panelDraft.genError = parsed.error || '模型返回内容解析失败';
            ps.panelDraft.genReport = null;
            renderPanel();
            if (ps.panelCtx && ps.panelCtx.toast) ps.panelCtx.toast('生成结果无法解析，已保留原作息：' + ps.panelDraft.genError);
            return;
        }
        ps.panelDraft.preGenCfg = beforeSnapshot;
        ps.panelDraft.cfg = parsed.cfg;
        ps.panelDraft.selected = null;
        ps.panelDraft.dirty = true;
        ps.panelDraft.genReport = parsed.report || { summary: '已生成' };
        ps.panelDraft.tab = 'timeline';
        renderPanel();
        if (ps.panelCtx && ps.panelCtx.toast) ps.panelCtx.toast('已生成并应用到时间轴草稿（还没保存），检查后点「保存时间轴」');
    } catch (err) {
        if (!ps.panelDraft || ps.panelDraft.genToken !== token) return;
        ps.panelDraft.genBusy = false;
        ps.panelDraft.genError = '模型调用失败：' + (err && err.message ? err.message : String(err));
        renderPanel();
        if (ps.panelCtx && ps.panelCtx.toast) ps.panelCtx.toast(ps.panelDraft.genError);
    }
}

function cfgFind(charId) {
    return (ps.panelDraft && ps.panelDraft.cfg && ps.panelDraft.cfg.characters.find(c => c.id === charId)) || null;
}

    return {
        getDraftBlock, saveDraftToWidget, doSave, reloadPanelState, doAction, addBlockForChar,
        syncBlockVisualDuringDrag, applyDragDelta, runScheduleGeneration, cfgFind,
    };
}
