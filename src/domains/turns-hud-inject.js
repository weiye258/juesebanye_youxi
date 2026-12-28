// 回合域 · HUD 家庭户型图「随时插入剧情」弹窗与全局点击委托
import { rt } from '../state/store.js';
import { icon } from '../ui/icons.js';
import { hasGameScreenMode } from '../core/mode.js';
import { findHudHomeRoom, resolveHudHomeMapConfig } from '../hudmap.js';
import { makeDraggable } from '../draggable.js';
import { trapDialog } from '../ui/a11y.js';

export function createTurnsHudInject({ settings, showToast, runDirective }) {

// ─── HUD 家庭户型图：随时插入剧情 ──────────────────────────────────────────────
// 点户型图上的「🎬 插入剧情」或任意房间 → 不用玩家先行动，立刻让主持人把指定事件写进当前回合并更新状态 / 选项。
function resolveHudInjectRoom(rooms, ref) {
    const r = String(ref || '').trim().toLowerCase();
    if (!r) return null;
    const list = Array.isArray(rooms) ? rooms : [];
    return list.find(x => String(x.id || '').toLowerCase() === r || String(x.name || '').toLowerCase() === r)
        || list.find(x => (x.keywords || []).some(k => r.includes(String(k).toLowerCase())))
        || null;
}

function buildHudInjectPrompt(cfg, eventText, room) {
    const si = cfg.storyInject || {};
    const cur = rt.state && rt.state.active ? String(rt.state.active.location || rt.state.active.whereYouAre || '') : '';
    const tpl = String(si.promptTemplate || '');
    return tpl
        .replace(/\{\{event\}\}/g, String(eventText || ''))
        .replace(/\{\{room\}\}/g, room ? String(room.name || '') : '')
        .replace(/\{\{current_location\}\}/g, cur);
}

async function runStoryInject(text, roomRef) {
    const t = String(text || '').trim();
    if (!t) { showToast('先写一段要插入的剧情'); return; }
    if (!settings.enabled) { showToast('Marinara 已关闭'); return; }
    if (!hasGameScreenMode(rt.state)) { showToast('只有主持模式 / 扮演模式才能插入剧情'); return; }
    const cfg = resolveHudHomeMapConfig(rt.state, settings);
    const si = cfg.storyInject || {};
    if (si.enabled === false) { showToast('HUD 插入剧情已在控件配置里关闭'); return; }
    if (rt.nextBusy || rt.stGenerating || rt.openingBusy || rt.busy) { showToast('还在写，等这一轮写完再插入剧情'); return; }
    const curLoc = rt.state.active ? String(rt.state.active.location || rt.state.active.whereYouAre || '') : '';
    const room = resolveHudInjectRoom(cfg.rooms, roomRef) || findHudHomeRoom(settings, curLoc, rt.state) || cfg.rooms[0] || null;
    const prompt = buildHudInjectPrompt(cfg, t, room);
    if (!prompt.trim()) return;
    await runDirective('story', {
        prompt,
        label: t.length > 18 ? `${t.slice(0, 18)}…` : t,
        name: si.directiveName || 'Marinara 剧情插入',
        fallbackText: si.fallbackText || '（剧情发生了变化）',
        injectText: t,
        injectRoom: room ? room.name : '',
    });
}

function closeHudMapInjectDialog() {
    if (rt.hudInjectUntrap) { try { rt.hudInjectUntrap(); } catch (_) { /* ignore */ } rt.hudInjectUntrap = null; }
    if (rt.hudInjectModalEl) {
        try { rt.hudInjectModalEl.remove(); } catch (_) { /* ignore */ }
        rt.hudInjectModalEl = null;
    }
}

function openHudMapInjectDialog(roomRef) {
    if (!settings.enabled) { showToast('Marinara 已关闭'); return; }
    if (!hasGameScreenMode(rt.state)) { showToast('只有主持模式 / 扮演模式才能插入剧情'); return; }
    const cfg = resolveHudHomeMapConfig(rt.state, settings);
    const si = cfg.storyInject || {};
    if (si.enabled === false) { showToast('HUD 插入剧情已在控件配置里关闭'); return; }
    closeHudMapInjectDialog();
    const curLoc = rt.state.active ? String(rt.state.active.location || rt.state.active.whereYouAre || '') : '';
    const current = resolveHudInjectRoom(cfg.rooms, roomRef) || findHudHomeRoom(settings, curLoc, rt.state) || cfg.rooms[0];
    const e = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const mask = document.createElement('div');
    mask.className = 'mari-hmi-mask';
    mask.innerHTML = `<div class="mari-hmi-box" role="dialog" aria-modal="true">
        <div class="mari-hmi-head"><b>${icon('clapperboard')} ${e(si.modalTitle || '随时插入剧情')}</b><button type="button" data-hmi="close" aria-label="关闭">${icon('x')}</button></div>
        <div class="mari-hmi-body">
            <div class="mari-hmi-hint">不消耗玩家回合：主持人会立刻把这件事接进当前剧情，并照常更新人物位置、倒计时、数值和下一步选项。可在设置 → HUD 控件里点「HUD 家庭户型图」的 ${icon('pencil')}，改它的 JSON 配置（<code>storyInject</code>）和提示词。</div>
            ${si.presets && si.presets.length ? `<div class="mari-hmi-presets">${si.presets.map((p, i) => `<button type="button" class="mari-hmi-preset" data-hmi-preset="${i}">${e(p.label)}</button>`).join('')}</div>` : ''}
            <div class="mari-hmi-row"><label>发生地点</label><select data-hmi="room">${cfg.rooms.map(r => `<option value="${e(r.id)}"${current && r.id === current.id ? ' selected' : ''}>${e(r.name)}</option>`).join('')}</select></div>
            <textarea class="mari-hmi-event" data-hmi="text" rows="4" placeholder="例如：父亲翻身醒了，在屋里喊了一声“谁在浴室？”"></textarea>
            <div class="mari-hmi-actions"><button type="button" data-hmi="cancel">取消</button><button type="button" class="primary" data-hmi="go">插入并续写</button></div>
        </div>
    </div>`;
    document.body.appendChild(mask);
    rt.hudInjectModalEl = mask;
    rt.hudInjectUntrap = trapDialog(mask, { onClose: () => closeHudMapInjectDialog(), initial: mask.querySelector('[data-hmi="text"]') });
    const box = mask.querySelector('.mari-hmi-box');
    const head = mask.querySelector('.mari-hmi-head');
    const ta = mask.querySelector('[data-hmi="text"]');
    const roomSel = mask.querySelector('[data-hmi="room"]');
    const goBtn = mask.querySelector('[data-hmi="go"]');
    const applyPreset = (idx) => {
        const p = si.presets && si.presets[idx];
        if (!p) return;
        ta.value = p.text || '';
        const target = resolveHudInjectRoom(cfg.rooms, p.room);
        if (target) roomSel.value = target.id;
        ta.focus();
    };
    if (si.presets && si.presets.length === 1) applyPreset(0);
    const closeBtn = mask.querySelector('[data-hmi="close"]');
    const cancelBtn = mask.querySelector('[data-hmi="cancel"]');
    if (closeBtn) closeBtn.addEventListener('click', closeHudMapInjectDialog);
    if (cancelBtn) cancelBtn.addEventListener('click', closeHudMapInjectDialog);
    mask.addEventListener('click', ev => { if (ev.target === mask) closeHudMapInjectDialog(); });
    mask.querySelectorAll('[data-hmi-preset]').forEach(btn => btn.addEventListener('click', () => applyPreset(Number(btn.getAttribute('data-hmi-preset')))));
    if (goBtn) goBtn.addEventListener('click', () => {
        const text = String(ta.value || '').trim();
        if (!text) { showToast('先写一段要插入的剧情'); ta.focus(); return; }
        const roomId = roomSel ? roomSel.value : '';
        closeHudMapInjectDialog();
        runStoryInject(text, roomId);
    });
    // 标题栏拖动（手机上也方便挪开输入），位置会记住
    const drag = makeDraggable(head, box, 'mari.winpos.hudinject');
    drag.restore();
    setTimeout(() => { try { ta.focus(); } catch (_) { /* ignore */ } }, 30);
}

document.addEventListener('click', e => {
    try {
        const btn = e.target && e.target.closest ? e.target.closest('[data-mari-hudmap-inject]') : null;
        if (btn) {
            e.preventDefault();
            e.stopPropagation();
            openHudMapInjectDialog();
            return;
        }
        const roomEl = e.target && e.target.closest ? e.target.closest('[data-mari-hm-room]') : null;
        if (roomEl) {
            e.preventDefault();
            e.stopPropagation();
            openHudMapInjectDialog(roomEl.getAttribute('data-mari-hm-room') || '');
        }
    } catch (_) { /* ignore */ }
}, true);

    return { resolveHudInjectRoom, buildHudInjectPrompt, runStoryInject, closeHudMapInjectDialog, openHudMapInjectDialog };
}
