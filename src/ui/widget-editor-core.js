// 控件编辑弹窗 · 骨架与开关（ensureEditor 建 DOM + 事件委托、打开编辑/新建、关闭、删除）
import { makeDraggable } from '../draggable.js';
import { icon } from './icons.js';
import { defaultRuleConfigJson, hostRuleExampleJson, replyRuleExampleJson, isThresholdWidgetType } from '../rules.js';
import { SCHEDULE_DEFAULT_CONFIG, resolveScheduleCharactersForState } from '../schedule.js';
import { getWidgetType, widgetTypeDefaults } from '../widgets/registry.js';
import { statRowHtml, hmAddPeepPointText, hmSyncModularTextarea, hmApplyModularAction, hmRerenderModular, hmSyncPeepTextarea, hmSyncPeepEditorFromTextarea, hmSyncMap3dTextarea, hmSyncMap3dFromTextarea, hmMap3dModelRowHtml } from '../widgets/editor-fields.js';
import { wes } from './widget-editor-state.js';
import { trapDialog } from './a11y.js';

export function createWidgetEditorCore(deps) {
    const {
        getLastState, settings, handlers, applyHud, showToast, openScheduleFor,
        widgetEditorHtml, mapTriggerRowHtml, sendTriggerRowHtml, readMapTriggerRows, readSendTriggerRows, syncMapRow,
        saveWidgetEditor, refreshWidgetListModal,
    } = deps;

    function blankWidget(type = 'stat_block') {
        const w = { id: '', type, label: '', icon: '📊', position: 'hud_left', accent: '', config: {}, prompt: '', thresholds: [], mapTriggers: [], sendTriggers: [], parentId: '', aggregateChildren: true };
        Object.assign(w, widgetTypeDefaults(type, { state: getLastState(), settings }));
        const def = getWidgetType(type);
        if (def && def.custom) {
            w.custom = true;
            w.kind = 'custom';
            if (!w.config || typeof w.config !== 'object' || Array.isArray(w.config)) w.config = {};
            if (def.icon) w.icon = def.icon;
            if (def.label && !w.label) w.label = def.label;
            if (def.prompt && !w.prompt) w.prompt = def.prompt;
        }
        // 未注册的类型（历史数据或第三方卸载后残留）：退回「一个数值块」的兜底形态
        if (!def) {
            w.stats = [{ name: '数值', value: 50 }];
            w.valueHints = {};
        }
        return w;
    }
    function newWidgetId(type) {
        const base = String(type || 'widget').replace(/[^\w-]+/g, '_');
        return `${base}_${Date.now().toString(36)}${Math.floor(Math.random() * 90 + 10)}`;
    }
    function ensureEditor() {
        if (wes.editorEl) return wes.editorEl;
        wes.editorEl = document.createElement('div');
        wes.editorEl.id = 'mari-wg-editor';
        wes.editorEl.className = 'mari-wg-editor';
        wes.editorEl.hidden = true;
        wes.editorEl.innerHTML = `<div class="mari-wg-editor-card">
            <div class="mari-wg-editor-head"><b id="mari-wg-editor-title">编辑控件</b><button class="mari-wg-btn" data-wg-ed-close="1" title="关闭">${icon('x')}</button></div>
            <div class="mari-wg-editor-body" id="mari-wg-editor-body"></div>
            <div class="mari-wg-editor-foot">
                <button class="danger" data-wg-ed-del="1">删除控件</button>
                <span style="flex:1"></span>
                <button data-wg-ed-close="1">取消</button>
                <button class="primary" data-wg-ed-save="1">保存</button>
            </div>
        </div>`;
        document.body.appendChild(wes.editorEl);
        wes.editorDrag = makeDraggable(wes.editorEl.querySelector('.mari-wg-editor-head'), wes.editorEl.querySelector('.mari-wg-editor-card'), 'mari.winpos.wgeditor');
        wes.editorEl.addEventListener('click', e => {
            if (e.target === wes.editorEl || e.target.closest('[data-wg-ed-close]')) { closeWidgetEditor(); return; }
            if (e.target.closest('[data-wg-ed-save]')) { saveWidgetEditor(); return; }
            if (e.target.closest('[data-wg-ed-del]')) { deleteWidgetEditor(); return; }
            if (e.target.closest('[data-hm-peep-add]')) {
                const body = wes.editorEl.querySelector('#mari-wg-editor-body');
                const ta = body && body.querySelector('[data-wg-field="homeMapConfig"]');
                if (!body || !ta) return;
                hmSyncModularTextarea(body);
                hmSyncPeepTextarea(body);
                ta.value = hmAddPeepPointText(ta.value);
                hmRerenderModular(body);
                return;
            }
            const modActionEl = e.target.closest('[data-hm-house-add],[data-hm-house-copy],[data-hm-house-edit],[data-hm-house-del],[data-hm-place-add],[data-hm-place-del],[data-hm-part-add],[data-hm-part-del]');
            if (modActionEl) {
                const body = wes.editorEl.querySelector('#mari-wg-editor-body');
                if (!body) return;
                let action = '', payload = {};
                if (modActionEl.hasAttribute('data-hm-house-add')) action = 'house-add';
                else if (modActionEl.hasAttribute('data-hm-house-copy')) action = 'house-copy';
                else if (modActionEl.hasAttribute('data-hm-house-edit')) { action = 'house-edit'; payload.id = modActionEl.getAttribute('data-hm-house-edit'); }
                else if (modActionEl.hasAttribute('data-hm-house-del')) { action = 'house-del'; payload.id = modActionEl.getAttribute('data-hm-house-del'); }
                else if (modActionEl.hasAttribute('data-hm-place-add')) action = 'place-add';
                else if (modActionEl.hasAttribute('data-hm-place-del')) {
                    const row = modActionEl.closest('[data-hm-place-row]');
                    action = 'place-del'; payload.placeId = row ? row.dataset.placeId : '';
                } else if (modActionEl.hasAttribute('data-hm-part-add')) action = 'part-add';
                else if (modActionEl.hasAttribute('data-hm-part-del')) {
                    const row = modActionEl.closest('[data-hm-part-row]');
                    action = 'part-del'; payload.partId = row ? row.dataset.partId : '';
                }
                if (action) {
                    const res = hmApplyModularAction(body, action, payload, getLastState());
                    if (res && res.message) showToast(res.message);
                }
                return;
            }
            const delPeep = e.target.closest('[data-hm-peep-del]');
            if (delPeep) {
                const row = delPeep.closest('[data-hm-peep-row]');
                if (row) row.remove();
                const body = wes.editorEl.querySelector('#mari-wg-editor-body');
                hmSyncPeepTextarea(body);
                hmSyncPeepEditorFromTextarea(body);
                return;
            }
            if (e.target.closest('[data-hm3d-model-add]')) {
                const list = wes.editorEl.querySelector('[data-hm3d-model-list]');
                if (!list) return;
                const tmp = document.createElement('div');
                tmp.innerHTML = hmMap3dModelRowHtml('', '', true);
                const row = tmp.firstElementChild;
                if (row) list.appendChild(row);
                return;
            }
            const delHm3dRow = e.target.closest('[data-hm3d-model-del]');
            if (delHm3dRow) {
                const row = delHm3dRow.closest('[data-hm3d-model-row]');
                if (row) row.remove();
                hmSyncMap3dTextarea(wes.editorEl.querySelector('#mari-wg-editor-body'));
                return;
            }
            if (e.target.closest('[data-wg-ed-fillschedule]')) {
                const ta = wes.editorEl.querySelector('[data-wg-field="scheduleConfig"]');
                if (ta) ta.value = JSON.stringify(resolveScheduleCharactersForState(SCHEDULE_DEFAULT_CONFIG, getLastState()), null, 2);
                return;
            }
            if (e.target.closest('[data-wg-ed-openschedule]')) {
                const wid = wes.editorEl.dataset.wid;
                closeWidgetEditor();
                if (wid) openScheduleFor(wid);
                return;
            }
            if (e.target.closest('[data-wg-ed-fillmap]')) {
                const body = wes.editorEl.querySelector('#mari-wg-editor-body');
                if (body) hmApplyModularAction(body, 'fill-default', {}, getLastState());
                return;
            }
            if (e.target.closest('[data-wg-ed-fillrules]')) {
                const ta = wes.editorEl.querySelector('[data-wg-field="ruleConfig"]');
                const gameMode = !!(getLastState() && getLastState().mode === 'game');
                if (ta) ta.value = gameMode ? hostRuleExampleJson() : defaultRuleConfigJson();
                return;
            }
            if (e.target.closest('[data-wg-ed-addreply]')) {
                const ta = wes.editorEl.querySelector('[data-wg-field="ruleConfig"]');
                if (ta) {
                    let obj = null;
                    try { obj = JSON.parse(ta.value || '{}'); } catch (_) { obj = null; }
                    if (!obj || !Array.isArray(obj.rules)) {
                        try { obj = JSON.parse(defaultRuleConfigJson()); } catch (_) { obj = { version: 1, rules: [] }; }
                    }
                    let rule = JSON.parse(replyRuleExampleJson());
                    let id = rule.id, n = 2;
                    while (obj.rules.some(r => r && String(r.id || '') === id)) id = `${rule.id}_${n++}`;
                    rule.id = id;
                    obj.rules.push(rule);
                    ta.value = JSON.stringify(obj, null, 2);
                    showToast('已追加发送触发器示例规则：改 when.widget / 绑定角色 / 阈值 / 提示词即可');
                }
                return;
            }
            if (e.target.closest('[data-wg-ed-addmap]')) {
                const box = wes.editorEl.querySelector('.mari-wg-ed-thrs-map');
                if (box) {
                    const hint = box.querySelector('.mari-hint');
                    if (hint) hint.remove();
                    box.insertAdjacentHTML('beforeend', mapTriggerRowHtml({ type: wes.editorEl.dataset.wtype || 'gauge' }, {}));
                }
                return;
            }
            if (e.target.closest('[data-wg-ed-addsend]')) {
                const box = wes.editorEl.querySelector('.mari-wg-ed-thrs-send');
                if (box) {
                    const hint = box.querySelector('.mari-hint');
                    if (hint) hint.remove();
                    box.insertAdjacentHTML('beforeend', sendTriggerRowHtml({ type: wes.editorEl.dataset.wtype || 'gauge' }, {}));
                }
                return;
            }
            const delmap = e.target.closest('[data-wg-ed-delmap]');
            if (delmap) { const row = delmap.closest('[data-map-row]'); if (row) row.remove(); return; }
            const delsend = e.target.closest('[data-wg-ed-delsend]');
            if (delsend) { const row = delsend.closest('[data-send-row]'); if (row) row.remove(); return; }
            if (e.target.closest('[data-wg-ed-addstat]')) {
                const box = wes.editorEl.querySelector('.mari-wg-ed-stats');
                if (box) box.insertAdjacentHTML('beforeend', statRowHtml('', ''));
                return;
            }
            const del = e.target.closest('[data-wg-ed-delstat]');
            if (del) { const row = del.closest('.mari-wg-ed-stat'); if (row) row.remove(); }
        });
        wes.editorEl.addEventListener('input', e => {
            const body = wes.editorEl.querySelector('#mari-wg-editor-body');
            if (!body) return;
            if (e.target && e.target.matches && e.target.matches('[data-wg-field="homeMapConfig"]')) {
                hmSyncPeepEditorFromTextarea(body);
                hmSyncMap3dFromTextarea(body, getLastState());
                return;
            }
            if (e.target && e.target.closest && e.target.closest('[data-hm-modular]')) {
                hmSyncModularTextarea(body);
                return;
            }
            const pf = e.target && e.target.closest ? e.target.closest('[data-hm-peep]') : null;
            if (pf) {
                hmSyncPeepTextarea(body);
                const row = pf.closest('[data-hm-peep-row]');
                const nameEl = row && row.querySelector('[data-hm-peep="name"]');
                const titleEl = row && row.querySelector('[data-hm-peep-title]');
                if (nameEl && titleEl) titleEl.textContent = nameEl.value || '窥视点';
                return;
            }
            const hm3dField = e.target && e.target.closest ? e.target.closest('[data-hm3d-editor]') : null;
            if (hm3dField) hmSyncMap3dTextarea(body);
        });
        wes.editorEl.addEventListener('change', e => {
            const topBody = wes.editorEl.querySelector('#mari-wg-editor-body');
            if (e.target && e.target.matches && e.target.matches('[data-wg-field="homeMapConfig"]')) {
                if (topBody) { hmRerenderModular(topBody); hmSyncPeepEditorFromTextarea(topBody); hmSyncMap3dFromTextarea(topBody, getLastState()); }
                return;
            }
            if (e.target && e.target.closest && e.target.closest('[data-hm-modular]')) {
                if (!topBody) return;
                if (e.target.matches && e.target.matches('[data-hm-place="part"]')) {
                    const row = e.target.closest('[data-hm-place-row]');
                    const nameEl = row && row.querySelector('[data-hm-place="name"]');
                    if (nameEl) nameEl.value = '';
                }
                hmSyncModularTextarea(topBody);
                if (e.target.matches('[data-hm-house="default"]')) hmRerenderModular(topBody);
                return;
            }
            const hmPeepField = e.target && e.target.closest ? e.target.closest('[data-hm-peep]') : null;
            if (hmPeepField) {
                hmSyncPeepTextarea(wes.editorEl.querySelector('#mari-wg-editor-body'));
                return;
            }
            const hm3dField = e.target && e.target.closest ? e.target.closest('[data-hm3d-editor]') : null;
            if (hm3dField) {
                hmSyncMap3dTextarea(wes.editorEl.querySelector('#mari-wg-editor-body'));
                return;
            }
            const mapField = e.target.closest('[data-map-field]');
            if (mapField) {
                const row = mapField.closest('[data-map-row]');
                if (row) { syncMapRow(row); return; }
            }
            const sel = e.target.closest('[data-wg-type]');
            if (!sel || wes.editorEl.dataset.isNew !== '1') return;
            const body = wes.editorEl.querySelector('#mari-wg-editor-body');
            const fieldVal = k => {
                const inp = body.querySelector(`[data-wg-field="${k}"]`);
                return inp ? String(inp.value || '').trim() : '';
            };
            const prevLabel = fieldVal('label');
            const prevIcon = fieldVal('icon');
            const prevPos = fieldVal('position');
            const prevAccent = fieldVal('accent');
            const prevPrompt = fieldVal('prompt');
            const prevParent = fieldVal('parentId');
            const prevAggEl = body.querySelector('[data-wg-field="aggregateChildren"]');
            const prevAgg = prevAggEl ? !!prevAggEl.checked : true;
            const prevType = wes.editorEl.dataset.wtype || 'stat_block';
            const prevBlank = blankWidget(prevType);
            const nextType = sel.value;
            let draft = blankWidget(nextType);
            // 只保留用户在上一类型里真正改过的字段；切换类型时不要把上一类型的默认标题 / 图标 / 默认提示词盖到新类型上
            if (prevLabel && prevLabel !== prevBlank.label) draft.label = prevLabel;
            if (prevIcon && prevIcon !== prevBlank.icon) draft.icon = prevIcon;
            if (prevPos && prevPos !== prevBlank.position) draft.position = prevPos;
            if (prevAccent && prevAccent !== prevBlank.accent) draft.accent = prevAccent;
            if (prevPrompt && prevPrompt !== prevBlank.prompt) draft.prompt = prevPrompt;
            draft.parentId = prevParent;
            draft.aggregateChildren = prevAgg;
            // 只有旧类型本身支持阈值触发时才沿用旧表单里的触发行，否则保留新类型的默认示例触发
            if (isThresholdWidgetType(prevType)) {
                draft.mapTriggers = readMapTriggerRows(body);
                draft.sendTriggers = readSendTriggerRows(body);
                draft.thresholds = draft.sendTriggers;
            }
            wes.editorEl.dataset.wtype = nextType;
            body.innerHTML = widgetEditorHtml(draft, true, wes.editorEl.dataset.scope === 'preset' ? 'preset' : 'chat');
        });
        return wes.editorEl;
    }

    function presetWidgetList() {
        if (!Array.isArray(settings.presetWidgets)) settings.presetWidgets = [];
        return settings.presetWidgets;
    }
    async function openWidgetEditor(id, scope = 'chat') {
        if (!settings.enabled) return;
        const isPreset = scope === 'preset';
        if (!isPreset && !getLastState()) return;
        let list = isPreset ? presetWidgetList() : ((getLastState().hud && getLastState().hud.widgets) || []);
        // 打开编辑框前先拉一次服务端最新状态：避免浏览器缓存里的旧控件配置被显示出来，保存时又把新配置覆盖回去
        if (!isPreset && handlers.getState) {
            try {
                const fresh = await handlers.getState();
                if (fresh && fresh.hud && Array.isArray(fresh.hud.widgets)) list = fresh.hud.widgets;
            } catch (_) { /* ignore */ }
        }
        const w = list.find(x => x.id === id);
        if (!w) return;
        const ed = ensureEditor();
        ed.dataset.wid = id;
        ed.dataset.scope = isPreset ? 'preset' : 'chat';
        ed.dataset.isNew = '0';
        ed.dataset.wtype = w.type;
        ed.hidden = false;
        const delBtn = ed.querySelector('[data-wg-ed-del]');
        if (delBtn) delBtn.style.display = '';
        ed.querySelector('#mari-wg-editor-title').textContent = `${isPreset ? '编辑预置控件' : '编辑控件'} · ${w.label || w.id}`;
        ed.querySelector('#mari-wg-editor-body').innerHTML = widgetEditorHtml(w, false, scope);
        if (wes.editorDrag) wes.editorDrag.restore();
        if (wes.editorUntrap) { try { wes.editorUntrap(false); } catch (_) { /* ignore */ } }
        wes.editorUntrap = trapDialog(ed.querySelector('.mari-wg-editor-card'), { onClose: () => closeWidgetEditor() });
    }
    function openNewWidgetEditor(type = 'stat_block', scope = 'chat') {
        const isPreset = scope === 'preset';
        if (!settings.enabled || (!isPreset && !getLastState())) return;
        const ed = ensureEditor();
        ed.dataset.wid = '';
        ed.dataset.scope = isPreset ? 'preset' : 'chat';
        ed.dataset.isNew = '1';
        ed.dataset.wtype = type;
        ed.hidden = false;
        const delBtn = ed.querySelector('[data-wg-ed-del]');
        if (delBtn) delBtn.style.display = 'none';
        ed.querySelector('#mari-wg-editor-title').textContent = isPreset ? '新增预置 HUD 控件' : '新增 HUD 控件';
        ed.querySelector('#mari-wg-editor-body').innerHTML = widgetEditorHtml(blankWidget(type), true, scope);
        if (wes.editorDrag) wes.editorDrag.restore();
        if (wes.editorUntrap) { try { wes.editorUntrap(false); } catch (_) { /* ignore */ } }
        wes.editorUntrap = trapDialog(ed.querySelector('.mari-wg-editor-card'), { onClose: () => closeWidgetEditor() });
    }
    function closeWidgetEditor() {
        if (!wes.editorEl) return;
        if (wes.editorUntrap) { try { wes.editorUntrap(); } catch (_) { /* ignore */ } wes.editorUntrap = null; }
        wes.editorEl.hidden = true;
        wes.editorEl.dataset.wid = '';
        wes.editorEl.dataset.isNew = '0';
        wes.editorEl.dataset.scope = '';
    }

    async function deleteWidgetEditor() {
        const id = wes.editorEl && wes.editorEl.dataset.wid;
        const scope = wes.editorEl && wes.editorEl.dataset.scope === 'preset' ? 'preset' : 'chat';
        if (!id) return;
        if (scope === 'preset') {
            const next = presetWidgetList().filter(w => w.id !== id).map(w => (String(w.parentId || '') === id ? Object.assign({}, w, { parentId: '' }) : w));
            closeWidgetEditor();
            try {
                if (handlers.savePresetWidgets) await handlers.savePresetWidgets(next);
                showToast('预置控件已删除（创建世界时也不会再出现）');
            } catch (err) { showToast('Marinara: ' + (err && err.message ? err.message : err)); }
            return;
        }
        if (!getLastState()) return;
        const all = (getLastState().hud && getLastState().hud.widgets) || [];
        const removed = all.find(w => w.id === id);
        let next = all.filter(w => w.id !== id);
        if (removed && removed.type === 'homemap' && next.some(w => w && w.type === 'rules') && (!getLastState() || getLastState().mode !== 'game')) {
            showToast('扮演模式的事件规则依赖家庭户型图，请先删除事件规则控件再删户型图（或切到主持模式后删除）');
            return;
        }
        // 删除父控件时保留子控件，只把它们的归属清空变回独立控件（不误删配置）
        next = next.map(w => (w && String(w.parentId || '') === id ? Object.assign({}, w, { parentId: '' }) : w));
        closeWidgetEditor();
        try {
            if (handlers.saveWidgets) await handlers.saveWidgets(next);
            refreshWidgetListModal();
            // 删掉地图类控件后关掉旧的兼容开关，避免又被旧逻辑重新显示出来
            if (removed && (removed.type === 'homemap' || removed.type === 'nodemap' || removed.type === 'rules')) {
                const flagKey = removed.type === 'homemap' ? 'hudHomeMap' : removed.type === 'nodemap' ? 'hudNodeMap' : 'hudRuleEngine';
                if (settings[flagKey] !== false) {
                    settings[flagKey] = false;
                    await handlers.saveSettings();
                    if (getLastState()) applyHud(getLastState());
                    if (handlers.refreshGameUI) handlers.refreshGameUI();
                }
            }
            showToast('控件和它的提示词已删除');
        } catch (err) { showToast('Marinara: ' + (err && err.message ? err.message : err)); }
    }

    return { blankWidget, newWidgetId, presetWidgetList, openWidgetEditor, openNewWidgetEditor, closeWidgetEditor, deleteWidgetEditor };
}
