// 预置控件库 / 提示词预设的弹窗与持久化（P3 从 index.js 搬出）
// 与设置页、创建向导读写同一份 settings.presetWidgets 与提示词预设。
import { api } from '../api.js';
import { rt } from '../state/store.js';
import { esc } from '../core/dom.js';
import { makeDraggable } from '../draggable.js';

export function createPresetLib(deps = {}) {
    const {
        settings, saveSettings, showToast, sanitizePresetWidgets,
    } = deps;

// ── 🧩 预置 HUD 控件库（独立附加设置：随时可增删改；创建世界时只把勾选的整份拼进提示词并原样加入） ──
const presetWidgetListeners = new Set();
function notifyPresetWidgetsChanged() {
    for (const fn of Array.from(presetWidgetListeners)) {
        try { fn(); } catch (_) { /* ignore */ }
    }
}
function savePluginPresetWidgets(list) {
    settings.presetWidgets = sanitizePresetWidgets(list);
    saveSettings();
    notifyPresetWidgetsChanged();
    if (rt.ui) { try { rt.ui.render(rt.state, rt.recentEvents); } catch (_) { /* ignore */ } }
    return settings.presetWidgets;
}
function openPresetWidgetsModal() {
    const old = document.getElementById('mari-preset-widgets-modal');
    if (old) old.remove();
    return new Promise(resolve => {
        const modal = document.createElement('div');
        modal.id = 'mari-preset-widgets-modal';
        modal.innerHTML = `<div class="mari-presets-card" role="dialog" aria-label="预置 HUD 控件库">
            <div class="mari-presets-card-head">
                <b>🧩 预置 HUD 控件库（展示 / 查看 / 修改 / 增删）</b>
                <div class="mari-presets-card-btns">
                    <button type="button" data-pw-add="1">＋ 新增预置控件</button>
                    <button type="button" data-pw-close="1">关闭</button>
                </div>
            </div>
            <div class="mari-hint">这里和设置页、创建向导读写同一份预置控件库，负责新增 / 查看 / 修改 / 删除；创建世界时在向导「世界」步骤勾选要加入哪些控件（勾选只在向导那边做）。点「✎ 编辑」可改标题、数值、类型和生成逻辑 prompt。</div>
            <div class="mari-presets-card-body" id="mari-pm-list"></div>
        </div>`;
        document.body.appendChild(modal);
        try { makeDraggable(modal.querySelector('.mari-presets-card-head'), modal.querySelector('.mari-presets-card'), 'mari.winpos.presetwidgets').restore(); } catch (_) { /* ignore */ }
        const listBox = modal.querySelector('#mari-pm-list');
        const renderList = () => {
            try {
                const list = Array.isArray(settings.presetWidgets) ? settings.presetWidgets : [];
                if (!list.length) {
                    listBox.innerHTML = '<div class="mari-hint" style="padding:18px 4px">还没有预置控件。点右上角「＋ 新增预置控件」创建一个（弹窗里可选类型、标题、数值和生成逻辑 prompt）；不想要的控件点 ✎ 编辑后可删除。创建世界时在向导「世界」步骤勾选要加入的控件。</div>';
                    return;
                }
                listBox.innerHTML = list.map(w => {
                    if (!w || typeof w !== 'object') return '';
                    const prompt = String(w.prompt || '').trim();
                    return `<div class="mari-hud-prompt-item" data-pw-id="${esc(w.id)}">
                        <div class="mari-hud-prompt-head">
                            <b>${esc((w.icon || '') + ' ' + (w.label || w.id))}</b>
                            <em>${esc(w.type || '')}${prompt ? '' : ' · 还没有生成逻辑'}</em>
                            <span style="flex:1"></span>
                            <button type="button" data-pw-edit="${esc(w.id)}">✎ 编辑</button>
                        </div>
                        <div class="mari-hint" style="margin:0">生成逻辑：${esc(prompt || '（还没有填写）')}</div>
                    </div>`;
                }).join('');
            } catch (err) {
                listBox.innerHTML = `<div class="mari-hint" style="padding:18px 4px;color:#ff8a8a">预置控件列表渲染出错：${esc(err && err.message ? err.message : err)}</div>`;
            }
        };
        presetWidgetListeners.add(renderList);
        let closed = false;
        const finish = async () => {
            if (closed) return;
            closed = true;
            presetWidgetListeners.delete(renderList);
            modal.remove();
            resolve();
        };
        modal.addEventListener('click', async e => {
            if (e.target === modal || (e.target.closest && e.target.closest('[data-pw-close]'))) { await finish(); return; }
            if (e.target.closest && e.target.closest('[data-pw-add]')) {
                if (rt.ui && rt.ui.openNewWidgetEditor) rt.ui.openNewWidgetEditor('stat_block', 'preset');
                return;
            }
            const ed = e.target.closest && e.target.closest('[data-pw-edit]');
            if (ed) { if (rt.ui) rt.ui.openWidgetEditor(ed.dataset.pwEdit, 'preset'); return; }
        });
        const onKey = e => {
            if (e.key === 'Escape') { document.removeEventListener('keydown', onKey); finish(); }
        };
        document.addEventListener('keydown', onKey);
        renderList();
    });
}

// 建世界 / 开局前也能改提示词预设：独立弹窗（不依赖 Marinara 面板是否已渲染）
function openPromptPresetsModal(focusHudGroup = false) {
    const old = document.getElementById('mari-presets-modal');
    if (old) old.remove();
    const modal = document.createElement('div');
    modal.id = 'mari-presets-modal';
    modal.innerHTML = `<div class="mari-presets-card" role="dialog" aria-label="提示词预设">
        <div class="mari-presets-card-head">
            <b>🎛 提示词预设（发给模型的大段说明，全部可改、自动保存、默认中文）</b>
            <div class="mari-presets-card-btns">
                <button type="button" data-presets-reset-all>全部恢复默认</button>
                <button type="button" data-presets-close>✕ 关闭</button>
            </div>
        </div>
        <div class="mari-hint">建世界之前就能在这里改：世界生成、主持总规则、尺度准则、台词格式等。改完点每项的「保存这一项」立即生效（不用重启）；带 {{占位符}} 的预设请保留占位符。和 HUD 控件有关的全局规则全部集中在「HUD 控件」分组。</div>
        <div class="mari-presets-card-body" id="mari-prompt-presets"><div class="mari-hint">正在读取预设…</div></div>
    </div>`;
    document.body.appendChild(modal);
    makeDraggable(modal.querySelector('.mari-presets-card-head'), modal.querySelector('.mari-presets-card'), 'mari.winpos.presets').restore();
    const close = () => modal.remove();
    modal.addEventListener('click', async (e) => {
        if (e.target === modal || e.target.closest('[data-presets-close]')) { close(); return; }
        if (e.target.closest('[data-presets-reset-all]')) {
            try { await resetAllPromptPresets(); } catch (err) { showToast('恢复失败：' + err.message); }
        }
    });
    const onKey = (e) => { if (e.key === 'Escape') { document.removeEventListener('keydown', onKey, true); close(); } };
    document.addEventListener('keydown', onKey, true);
    loadPromptPresets(modal.querySelector('#mari-prompt-presets')).then(() => {
        if (!focusHudGroup) return;
        const groups = [...modal.querySelectorAll('.mari-preset-group')];
        const hud = groups.find(g => /HUD 控件/.test(String((g.querySelector('.mari-preset-group-title') || {}).textContent || '')));
        if (hud && hud.scrollIntoView) hud.scrollIntoView({ block: 'start' });
    }).catch(err => {
        const box = modal.querySelector('#mari-prompt-presets');
        if (box) box.innerHTML = `<div class="mari-hint">读取预设失败：${String((err && err.message) || err)}</div>`;
    });
    return modal;
}

async function loadPromptPresets(container) {
    if (!container) return;
    const escHtml = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const render = (data) => {
        if (data && data.presets) rt.cachedPresets = data.presets;
        const presets = (data && data.presets) || {};
        const defaults = (data && data.defaults) || {};
        const meta = (data && data.meta) || [];
        const overridden = new Set((data && data.overridden) || []);
        const groups = [];
        for (const item of meta) {
            let g = groups.find(x => x.name === item.group);
            if (!g) { g = { name: item.group, items: [] }; groups.push(g); }
            g.items.push(item);
        }
        container.innerHTML = groups.map(g => `
            <div class="mari-preset-group"><div class="mari-preset-group-title">${escHtml(g.name)}</div>
            ${g.items.map(item => {
                const changed = overridden.has(item.key);
                return `<div class="mari-preset-item" data-preset-key="${escHtml(item.key)}">
                    <div class="mari-preset-title">${escHtml(item.title)}${changed ? ' <span class="mari-preset-badge">已改</span>' : ''}</div>
                    <div class="mari-preset-desc">${escHtml(item.desc || '')}</div>
                    <textarea rows="${item.key === 'worldgenSetupTemplate' || item.key === 'gmStableRules' || item.key === 'speakerLines' ? 10 : 4}">${escHtml(presets[item.key] != null ? presets[item.key] : defaults[item.key] || '')}</textarea>
                    <div class="mari-preset-actions">
                        <button type="button" data-preset-save="${escHtml(item.key)}">保存这一项</button>
                        <button type="button" data-preset-reset="${escHtml(item.key)}" ${changed ? '' : 'disabled'}>恢复这一项的默认</button>
                    </div>
                </div>`;
            }).join('')}</div>`).join('');
        container.querySelectorAll('[data-preset-save]').forEach(btn => btn.addEventListener('click', async () => {
            const key = btn.dataset.presetSave;
            const ta = container.querySelector(`.mari-preset-item[data-preset-key="${CSS.escape(key)}"] textarea`);
            try {
                const res = await api.savePromptPreset(key, ta ? ta.value : '');
                render(res);
                showToast('预设已保存并立即生效');
            } catch (err) { showToast('保存失败：' + err.message); }
        }));
        container.querySelectorAll('[data-preset-reset]').forEach(btn => btn.addEventListener('click', async () => {
            const key = btn.dataset.presetReset;
            try {
                const res = await api.resetPromptPreset(key);
                render(res);
                showToast('这一项已恢复默认');
            } catch (err) { showToast('恢复失败：' + err.message); }
        }));
    };
    const data = await api.promptPresets();
    render(data);
    return data;
}

async function resetAllPromptPresets() {
    const data = await api.resetPromptPreset('');
    showToast('全部提示词预设已恢复默认');
    const box = document.querySelector('#mari-prompt-presets');
    if (box) await loadPromptPresets(box);
    return data;
}

    return {
        presetWidgetListeners,
        notifyPresetWidgetsChanged,
        savePluginPresetWidgets,
        openPresetWidgetsModal,
        openPromptPresetsModal,
        loadPromptPresets,
        resetAllPromptPresets,
    };
}
