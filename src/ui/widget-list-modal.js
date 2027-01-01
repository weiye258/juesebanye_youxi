// HUD 控件提示词列表弹窗（开局前「开始画面」可打开；与控件编辑框共用同一个 prompt 字段）
import { esc } from '../core/dom.js';
import { icon } from './icons.js';
import { makeDraggable } from '../draggable.js';
import { wes } from './widget-editor-state.js';
import { trapDialog } from './a11y.js';
import { widgetTypeShortName } from '../widgets/registry.js';
import { orderWidgetsTree } from '../domains/widget-tree.js';

export function createWidgetListModal({ getLastState, settings, handlers, showToast, openWidgetEditor }) {



    function widgetListRowsHtml() {
        const widgets = (getLastState() && getLastState().hud && getLastState().hud.widgets) || [];
        if (!widgets.length) return '<div class="mari-hint">当前世界还没有 HUD 控件。点右下角「＋ 新增控件」或在向导里让 AI 生成。</div>';
        return orderWidgetsTree(widgets).map(({ widget: w, depth, parent }) => {
            const prompt = String(w.prompt || '').trim();
            const indent = depth > 0 ? ` style="margin-left:${Math.min(depth, 4) * 16}px;border-left:2px solid rgba(255,255,255,.18);padding-left:6px"` : '';
            const parentTag = parent ? ` · 属于「${esc(parent.label || parent.id)}」` : '';
            if (w.type === 'rules') {
                return `<div class="mari-hud-prompt-item" data-wl-id="${esc(w.id || '')}"${indent}>
                    <div class="mari-hud-prompt-head">
                        <b>${depth > 0 ? '<span style="opacity:.55">↳ </span>' : ''}${esc((w.icon || '⚡') + ' ' + (w.label || w.id))}</b>
                        <em>事件规则 · 阈值触发器（HUD 显示触发状态与进度，后台执行）${parentTag}</em>
                        <span style="flex:1"></span>
                        <button type="button" data-wl-edit="${esc(w.id || '')}" title="打开完整控件编辑框修改事件规则 JSON">${icon('pencil')} 完整编辑</button>
                    </div>
                    <div class="mari-hint">触发条件（when）→ 目标（who）→ 动作（actions）全部在「完整编辑」的事件规则 JSON 里；这里不再重复一份提示词。</div>
                </div>`;
            }
            return `<div class="mari-hud-prompt-item" data-wl-id="${esc(w.id)}"${indent}>
                <div class="mari-hud-prompt-head">
                    <b>${depth > 0 ? '<span style="opacity:.55">↳ </span>' : ''}${esc((w.icon || '') + ' ' + (w.label || w.id))}</b>
                    <em>${esc(widgetTypeShortName(w.type))}${prompt ? '' : ' · 还没有提示词（当前只用内置更新规则）'}${parentTag}</em>
                    <span style="flex:1"></span>
                    <button type="button" data-wl-edit="${esc(w.id)}" title="打开完整控件编辑框（标题 / 数值 / 提示词等）">${icon('pencil')} 完整编辑</button>
                </div>
                <textarea rows="3" data-wl-prompt="${esc(w.id)}" placeholder="写这个控件的生成 / 运行逻辑：它代表什么、什么时候更新、归零 / 危险 / 达到阈值会触发什么剧情">${esc(w.prompt || '')}</textarea>
                <div class="mari-hud-prompt-actions">
                    <button type="button" class="primary" data-wl-save="${esc(w.id)}">保存提示词</button>
                </div>
            </div>`;
        }).join('');
    }

    function refreshWidgetListModal() {
        if (!wes.widgetListModal || !wes.widgetListModal.isConnected) return;
        const box = wes.widgetListModal.querySelector('#mari-hud-list-body');
        if (!box) return;
        const top = box.scrollTop;
        box.innerHTML = widgetListRowsHtml();
        box.scrollTop = top;
    }

    function closeWidgetList() {
        if (!wes.widgetListModal) return;
        if (wes.widgetListUntrap) { try { wes.widgetListUntrap(); } catch (_) { /* ignore */ } wes.widgetListUntrap = null; }
        try { wes.widgetListModal.remove(); } catch (_) { /* ignore */ }
        wes.widgetListModal = null;
        wes.widgetListDrag = null;
    }

    function openWidgetList() {
        if (!settings.enabled) return;
        if (!getLastState()) { showToast('还没有 Marinara 世界，先创建或打开一个会话'); return; }
        closeWidgetList();
        const modal = document.createElement('div');
        modal.id = 'mari-hud-list-modal';
        modal.innerHTML = `<div class="mari-presets-card mari-hud-list-card" role="dialog" aria-label="HUD 控件提示词">
            <div class="mari-presets-card-head">
                <b>${icon('puzzle')} HUD 控件提示词（开局前可看可改；开局和之后每回合都会随控件发给主持人）</b>
                <div class="mari-presets-card-btns">
                    <button type="button" data-wl-close>${icon('x')} 关闭</button>
                </div>
            </div>
            <div class="mari-hint">这里和控件的 ${icon('pencil')} 编辑框是同一个「提示词」字段：模型设计控件时的生成逻辑会写在这里，不满意直接改；开局前改好，开场就会按新说明演；中途改了下一回合立即生效。点「${icon('pencil')} 完整编辑」还能改标题、数值等。</div>
            <div class="mari-presets-card-body" id="mari-hud-list-body">${widgetListRowsHtml()}</div>
        </div>`;
        document.body.appendChild(modal);
        wes.widgetListModal = modal;
        wes.widgetListDrag = makeDraggable(modal.querySelector('.mari-presets-card-head'), modal.querySelector('.mari-hud-list-card'), 'mari.winpos.hudlist');
        wes.widgetListDrag.restore();
        wes.widgetListUntrap = trapDialog(modal, { onClose: closeWidgetList });
        modal.addEventListener('click', async (e) => {
            if (e.target === modal || e.target.closest('[data-wl-close]')) { closeWidgetList(); return; }
            const editBtn = e.target.closest('[data-wl-edit]');
            if (editBtn) { openWidgetEditor(editBtn.dataset.wlEdit); return; }
            const saveBtn = e.target.closest('[data-wl-save]');
            if (saveBtn) {
                const id = saveBtn.dataset.wlSave;
                const widgets = (getLastState() && getLastState().hud && getLastState().hud.widgets) || [];
                const item = modal.querySelector(`.mari-hud-prompt-item[data-wl-id="${CSS.escape(id)}"]`);
                const ta = item && item.querySelector('[data-wl-prompt]');
                if (!ta) return;
                const nextPrompt = String(ta.value || '').trim().slice(0, 2000);
                const next = widgets.map(w => w.id === id ? Object.assign({}, w, { prompt: nextPrompt }) : w);
                saveBtn.disabled = true;
                try {
                    if (handlers.saveWidgets) await handlers.saveWidgets(next);
                    refreshWidgetListModal();
                    showToast('提示词已保存');
                } catch (err) {
                    saveBtn.disabled = false;
                    showToast('Marinara: ' + (err && err.message ? err.message : err));
                }
            }
        });
    }

    return { widgetListRowsHtml, refreshWidgetListModal, closeWidgetList, openWidgetList };
}
