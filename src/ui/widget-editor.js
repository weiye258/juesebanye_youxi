// 控件手动编辑弹窗（P3 从 ui.js 的 createUI 闭包拆出）
// 负责：✎ 编辑/新建控件弹窗（含全部类型专属字段渲染与阈值/地图事件/发送触发行编辑器）、
// 删除控件、预置控件库的增删改、HUD 控件提示词列表弹窗（openWidgetList）。
// 通过 createWidgetEditor(deps) 注入宿主依赖；getLastState() 是实时读取宿主的最新 state。
import { esc } from '../core/dom.js';
import { makeDraggable } from '../draggable.js';
import { defaultPresetWidgets } from '../widget-presets.js';
import { defaultHudHomeMapJson } from '../hudmap.js';
import { defaultRuleConfigJson, hostRuleExampleJson, isThresholdWidgetType, replyRuleExampleJson } from '../rules.js';
import { pairPoseName, DEFAULT_PAIR_CFG } from '../pairstage.js';
import { SCHEDULE_DEFAULT_CONFIG, SCHEDULE_DEFAULT_PROMPT, resolveScheduleCharactersForState } from '../schedule.js';
import { getWidgetType, widgetTypeDefaults, widgetTypeOptions } from '../widgets/registry.js';
import { statRowHtml, hmParseConfigText, hmApplyPeepRows, hmSyncPeepTextarea, hmSyncPeepEditorFromTextarea } from '../widgets/editor-fields.js';

export function createWidgetEditor(deps) {
    const { getLastState, settings, handlers, applyHud, showToast, openScheduleFor } = deps;
    let editorEl = null;
    let editorDrag = null;

    // ── ✎ 控件手动编辑弹窗（对应 Marinara 的铅笔编辑器），新增控件也走这里 ──
    // 控件类型、默认图标 / 提示词 / 初始字段统一由 src/widgets/registry.js 提供（内置定义见 src/widgets/builtin.js）。

    function blankWidget(type = 'stat_block') {
        const w = { id: '', type, label: '', icon: '📊', position: 'hud_left', accent: '', config: {}, prompt: '', thresholds: [], mapTriggers: [], sendTriggers: [] };
        Object.assign(w, widgetTypeDefaults(type, { state: getLastState(), settings }));
        // 未注册的类型（历史数据或第三方卸载后残留）：退回「一个数值块」的兜底形态
        if (!getWidgetType(type)) {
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
        if (editorEl) return editorEl;
        editorEl = document.createElement('div');
        editorEl.id = 'mari-wg-editor';
        editorEl.className = 'mari-wg-editor';
        editorEl.hidden = true;
        editorEl.innerHTML = `<div class="mari-wg-editor-card">
            <div class="mari-wg-editor-head"><b id="mari-wg-editor-title">编辑控件</b><button class="mari-wg-btn" data-wg-ed-close="1" title="关闭">✕</button></div>
            <div class="mari-wg-editor-body" id="mari-wg-editor-body"></div>
            <div class="mari-wg-editor-foot">
                <button class="danger" data-wg-ed-del="1">删除控件</button>
                <span style="flex:1"></span>
                <button data-wg-ed-close="1">取消</button>
                <button class="primary" data-wg-ed-save="1">保存</button>
            </div>
        </div>`;
        document.body.appendChild(editorEl);
        editorDrag = makeDraggable(editorEl.querySelector('.mari-wg-editor-head'), editorEl.querySelector('.mari-wg-editor-card'), 'mari.winpos.wgeditor');
        editorEl.addEventListener('click', e => {
            if (e.target === editorEl || e.target.closest('[data-wg-ed-close]')) { closeWidgetEditor(); return; }
            if (e.target.closest('[data-wg-ed-save]')) { saveWidgetEditor(); return; }
            if (e.target.closest('[data-wg-ed-del]')) { deleteWidgetEditor(); return; }
            if (e.target.closest('[data-hm-peep-add]')) {
                const body = editorEl.querySelector('#mari-wg-editor-body');
                const ta = body && body.querySelector('[data-wg-field="homeMapConfig"]');
                if (!body || !ta) return;
                hmSyncPeepTextarea(body);
                let obj = null;
                try { obj = JSON.parse(String(ta.value || '')); } catch (_) { obj = null; }
                if (!obj || typeof obj !== 'object') obj = hmParseConfigText(defaultHudHomeMapJson());
                if (!Array.isArray(obj.peepPoints)) obj.peepPoints = [];
                const rooms = Array.isArray(obj.rooms) ? obj.rooms : [];
                const from = (rooms[0] && rooms[0].id) || '';
                const to = (rooms[1] && rooms[1].id) || from;
                let id = `peep_${Date.now().toString(36)}`, n = 2;
                while (obj.peepPoints.some(p => p && String(p.id || '') === id)) id = `peep_${Date.now().toString(36)}_${n++}`;
                obj.peepPoints.push({ id, name: '新窥视点', from, to, via: '门缝', level: 'partial', parts: [], visible: '', clarity: 0.5, sound: '', x: 0, y: 0 });
                ta.value = JSON.stringify(obj, null, 2);
                hmSyncPeepEditorFromTextarea(body);
                return;
            }
            const delPeep = e.target.closest('[data-hm-peep-del]');
            if (delPeep) {
                const row = delPeep.closest('[data-hm-peep-row]');
                if (row) row.remove();
                const body = editorEl.querySelector('#mari-wg-editor-body');
                hmSyncPeepTextarea(body);
                hmSyncPeepEditorFromTextarea(body);
                return;
            }
            if (e.target.closest('[data-wg-ed-fillschedule]')) {
                const ta = editorEl.querySelector('[data-wg-field="scheduleConfig"]');
                if (ta) ta.value = JSON.stringify(resolveScheduleCharactersForState(SCHEDULE_DEFAULT_CONFIG, getLastState()), null, 2);
                return;
            }
            if (e.target.closest('[data-wg-ed-openschedule]')) {
                const wid = editorEl.dataset.wid;
                closeWidgetEditor();
                if (wid) openScheduleFor(wid);
                return;
            }
            if (e.target.closest('[data-wg-ed-fillmap]')) {
                const ta = editorEl.querySelector('[data-wg-field="homeMapConfig"]');
                if (ta) ta.value = defaultHudHomeMapJson();
                hmSyncPeepEditorFromTextarea(editorEl.querySelector('#mari-wg-editor-body'));
                return;
            }
            if (e.target.closest('[data-wg-ed-fillrules]')) {
                const ta = editorEl.querySelector('[data-wg-field="ruleConfig"]');
                const gameMode = !!(getLastState() && getLastState().mode === 'game');
                if (ta) ta.value = gameMode ? hostRuleExampleJson() : defaultRuleConfigJson();
                return;
            }
            if (e.target.closest('[data-wg-ed-addreply]')) {
                const ta = editorEl.querySelector('[data-wg-field="ruleConfig"]');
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
                const box = editorEl.querySelector('.mari-wg-ed-thrs-map');
                if (box) {
                    const hint = box.querySelector('.mari-hint');
                    if (hint) hint.remove();
                    box.insertAdjacentHTML('beforeend', mapTriggerRowHtml({ type: editorEl.dataset.wtype || 'gauge' }, {}));
                }
                return;
            }
            if (e.target.closest('[data-wg-ed-addsend]')) {
                const box = editorEl.querySelector('.mari-wg-ed-thrs-send');
                if (box) {
                    const hint = box.querySelector('.mari-hint');
                    if (hint) hint.remove();
                    box.insertAdjacentHTML('beforeend', sendTriggerRowHtml({ type: editorEl.dataset.wtype || 'gauge' }, {}));
                }
                return;
            }
            const delmap = e.target.closest('[data-wg-ed-delmap]');
            if (delmap) { const row = delmap.closest('[data-map-row]'); if (row) row.remove(); return; }
            const delsend = e.target.closest('[data-wg-ed-delsend]');
            if (delsend) { const row = delsend.closest('[data-send-row]'); if (row) row.remove(); return; }
            if (e.target.closest('[data-wg-ed-addstat]')) {
                const box = editorEl.querySelector('.mari-wg-ed-stats');
                if (box) box.insertAdjacentHTML('beforeend', statRowHtml('', ''));
                return;
            }
            const del = e.target.closest('[data-wg-ed-delstat]');
            if (del) { const row = del.closest('.mari-wg-ed-stat'); if (row) row.remove(); }
        });
        editorEl.addEventListener('input', e => {
            const body = editorEl.querySelector('#mari-wg-editor-body');
            if (!body) return;
            if (e.target && e.target.matches && e.target.matches('[data-wg-field="homeMapConfig"]')) {
                hmSyncPeepEditorFromTextarea(body);
                return;
            }
            const pf = e.target && e.target.closest ? e.target.closest('[data-hm-peep]') : null;
            if (pf) {
                hmSyncPeepTextarea(body);
                const row = pf.closest('[data-hm-peep-row]');
                const nameEl = row && row.querySelector('[data-hm-peep="name"]');
                const titleEl = row && row.querySelector('[data-hm-peep-title]');
                if (nameEl && titleEl) titleEl.textContent = nameEl.value || '窥视点';
            }
        });
        editorEl.addEventListener('change', e => {
            const hmPeepField = e.target && e.target.closest ? e.target.closest('[data-hm-peep]') : null;
            if (hmPeepField) {
                hmSyncPeepTextarea(editorEl.querySelector('#mari-wg-editor-body'));
                return;
            }
            const mapField = e.target.closest('[data-map-field]');
            if (mapField) {
                const row = mapField.closest('[data-map-row]');
                if (row) { syncMapRow(row); return; }
            }
            const sel = e.target.closest('[data-wg-type]');
            if (!sel || editorEl.dataset.isNew !== '1') return;
            const body = editorEl.querySelector('#mari-wg-editor-body');
            const fieldVal = k => {
                const inp = body.querySelector(`[data-wg-field="${k}"]`);
                return inp ? String(inp.value || '').trim() : '';
            };
            const prevLabel = fieldVal('label');
            const prevIcon = fieldVal('icon');
            const prevPos = fieldVal('position');
            const prevAccent = fieldVal('accent');
            const prevPrompt = fieldVal('prompt');
            const prevType = editorEl.dataset.wtype || 'stat_block';
            const prevBlank = blankWidget(prevType);
            const nextType = sel.value;
            let draft = blankWidget(nextType);
            // 只保留用户在上一类型里真正改过的字段；切换类型时不要把上一类型的默认标题 / 图标 / 默认提示词盖到新类型上
            if (prevLabel && prevLabel !== prevBlank.label) draft.label = prevLabel;
            if (prevIcon && prevIcon !== prevBlank.icon) draft.icon = prevIcon;
            if (prevPos && prevPos !== prevBlank.position) draft.position = prevPos;
            if (prevAccent && prevAccent !== prevBlank.accent) draft.accent = prevAccent;
            if (prevPrompt && prevPrompt !== prevBlank.prompt) draft.prompt = prevPrompt;
            // 只有旧类型本身支持阈值触发时才沿用旧表单里的触发行，否则保留新类型的默认示例触发
            if (isThresholdWidgetType(prevType)) {
                draft.mapTriggers = readMapTriggerRows(body);
                draft.sendTriggers = readSendTriggerRows(body);
                draft.thresholds = draft.sendTriggers;
            }
            editorEl.dataset.wtype = nextType;
            body.innerHTML = widgetEditorHtml(draft, true, editorEl.dataset.scope === 'preset' ? 'preset' : 'chat');
        });
        return editorEl;
    }
    const THR_OP_OPTIONS = [['>=', '≥ 大于等于'], ['>', '> 大于'], ['<=', '≤ 小于等于'], ['<', '< 小于'], ['==', '= 等于'], ['!=', '≠ 不等于']];
    function syncMapRow(row) {
        if (!row) return;
        const get = k => { const el = row.querySelector(`[data-map-field="${k}"]`); return el ? String(el.value || '') : ''; };
        const action = get('action') || 'move_to_peep';
        const whoMode = get('whoMode') || 'nearest';
        const show = (sel, on) => { const el = row.querySelector(sel); if (el) el.hidden = !on; };
        show('[data-map-field="whoMode"]', action !== 'set_widget');
        show('[data-map-field="whoName"]', action !== 'set_widget' && whoMode === 'name');
        show('[data-map-field="room"]', action === 'move_to_peep' || action === 'move_to_room');
        show('[data-map-field="setWidget"]', action === 'set_widget');
        show('[data-map-field="setOp"]', action === 'set_widget');
        show('[data-map-field="setValue"]', action === 'set_widget');
    }
    function mapTriggerRowHtml(w, t = {}) {
        const op = String(t.op || '>=');
        const id = String(t.id || `mth_${Date.now().toString(36)}${Math.floor(Math.random() * 90 + 10)}`);
        const opOpts = THR_OP_OPTIONS.map(([v, label]) => `<option value="${v}" ${v === op ? 'selected' : ''}>${label}</option>`).join('');
        const action = String(t.action || 'move_to_peep');
        const whoMode = String(t.whoMode || 'nearest');
        const setOp = String(t.setOp || 'add');
        const isStat = String((w && w.type) || '').toLowerCase() === 'stat_block';
        return `<div class="mari-wg-ed-thr" data-map-row="1" data-map-id="${esc(id)}">
            <div class="mari-wg-ed-thr-line">
                <span class="mari-wg-ed-thr-when">当数值</span>
                ${isStat ? `<input type="text" data-map-field="field" value="${esc(t.field || '')}" placeholder="比较哪项（如：力量；留空=第一项）">` : ''}
                <select data-map-field="op">${opOpts}</select>
                <input type="number" step="any" data-map-field="value" value="${t.value == null ? '' : esc(t.value)}" placeholder="阈值">
                <select data-map-field="action" title="条件满足时在地图上执行什么（不调用模型）">
                    <option value="move_to_peep" ${action === 'move_to_peep' ? 'selected' : ''}>👁 到窥视点偷看</option>
                    <option value="move_to_room" ${action === 'move_to_room' ? 'selected' : ''}>🚶 移动到房间</option>
                    <option value="set_widget" ${action === 'set_widget' ? 'selected' : ''}>🎚 修改另一个控件</option>
                </select>
                <select data-map-field="whoMode" title="谁执行这个地图动作">
                    <option value="nearest" ${whoMode === 'nearest' ? 'selected' : ''}>最近 / 最近的合适角色</option>
                    <option value="bound" ${whoMode === 'bound' ? 'selected' : ''}>绑定角色</option>
                    <option value="name" ${whoMode === 'name' ? 'selected' : ''}>指定角色</option>
                    <option value="all" ${whoMode === 'all' ? 'selected' : ''}>所有合适角色</option>
                </select>
                <input type="text" data-map-field="whoName" value="${esc(t.whoName || '')}" placeholder="角色名（指定角色时填）" ${whoMode === 'name' && action !== 'set_widget' ? '' : 'hidden'}>
                <input type="text" data-map-field="room" value="${esc(t.room || '')}" placeholder="${action === 'move_to_room' ? '目标房间名' : '目标房间（留空=玩家房间）'}" ${action === 'move_to_peep' || action === 'move_to_room' ? '' : 'hidden'}>
                <input type="text" data-map-field="setWidget" value="${esc(t.setWidget || '')}" placeholder="控件 id 或标题" ${action === 'set_widget' ? '' : 'hidden'}>
                <select data-map-field="setOp" title="怎么改那个控件" ${action === 'set_widget' ? '' : 'hidden'}>
                    <option value="add" ${setOp === 'add' ? 'selected' : ''}>+ 增加</option>
                    <option value="sub" ${setOp === 'sub' ? 'selected' : ''}>- 减少</option>
                    <option value="set" ${setOp === 'set' ? 'selected' : ''}>设为</option>
                </select>
                <input type="number" step="any" data-map-field="setValue" value="${t.setValue == null ? '' : esc(t.setValue)}" placeholder="数值" ${action === 'set_widget' ? '' : 'hidden'}>
                <button type="button" data-wg-ed-delmap="1" title="删掉这条地图事件">✕</button>
            </div>
        </div>`;
    }
    function readMapTriggerRows(body) {
        const rows = Array.from(body.querySelectorAll('[data-map-row]'));
        const out = [];
        rows.forEach((row, i) => {
            const get = k => { const el = row.querySelector(`[data-map-field="${k}"]`); return el ? String(el.value == null ? '' : el.value).trim() : ''; };
            const rawVal = get('value');
            if (rawVal === '') return;
            const value = Number(rawVal);
            if (!Number.isFinite(value)) return;
            let op = get('op') || '>=';
            if (op === '=') op = '==';
            if (!['>', '>=', '<', '<=', '==', '!='].includes(op)) op = '>=';
            const action = ['move_to_peep', 'move_to_room', 'set_widget'].includes(get('action')) ? get('action') : 'move_to_peep';
            const whoMode = ['nearest', 'bound', 'name', 'all'].includes(get('whoMode')) ? get('whoMode') : 'nearest';
            const setOp = ['add', 'sub', 'set'].includes(get('setOp')) ? get('setOp') : 'add';
            const setRaw = get('setValue');
            const setValue = Number(setRaw);
            out.push({
                id: row.dataset.mapId || `mth_${Date.now().toString(36)}_${i + 1}`,
                field: get('field').slice(0, 60),
                op, value, action, whoMode,
                whoName: get('whoName').slice(0, 60),
                room: get('room').slice(0, 40),
                setWidget: get('setWidget').slice(0, 80),
                setOp,
                setValue: setRaw !== '' && Number.isFinite(setValue) ? setValue : 0,
                enabled: true,
            });
        });
        return out.slice(0, 12);
    }
    function sendTriggerRowHtml(w, t = {}) {
        const op = String(t.op || '>=');
        const id = String(t.id || `thr_${Date.now().toString(36)}${Math.floor(Math.random() * 90 + 10)}`);
        const opOpts = THR_OP_OPTIONS.map(([v, label]) => `<option value="${v}" ${v === op ? 'selected' : ''}>${label}</option>`).join('');
        const isStat = String((w && w.type) || '').toLowerCase() === 'stat_block';
        const isSched = String((w && w.type) || '').toLowerCase() === 'schedule';
        const fieldInput = isStat
            ? `<input type="text" data-send-field="field" value="${esc(t.field || '')}" placeholder="比较哪项（如：力量；留空=第一项）">`
            : isSched
                ? `<input type="text" data-send-field="field" value="${esc(t.field || 'noise')}" placeholder="字段：noise / maxNoise / noise.角色名 / minutes.角色名" list="mari-wg-thr-sched-fields">`
                : '';
        return `<div class="mari-wg-ed-thr" data-send-row="1" data-send-id="${esc(id)}">
            <div class="mari-wg-ed-thr-line">
                <span class="mari-wg-ed-thr-when">当数值</span>
                ${fieldInput}
                <select data-send-field="op">${opOpts}</select>
                <input type="number" step="any" data-send-field="value" value="${t.value == null ? '' : esc(t.value)}" placeholder="阈值">
                <label class="mari-wg-ed-check"><input type="checkbox" data-send-field="auto" ${t.auto === false ? '' : 'checked'}> 满足后自动续写（仅扮演模式）</label>
                <button type="button" data-wg-ed-delsend="1" title="删掉这条发送触发">✕</button>
            </div>
            <textarea rows="2" data-send-field="prompt" placeholder="条件为 true 时即将发给大模型的提示词；可用 {{value}} {{threshold}} {{opLabel}} {{widgetLabel}} {{boundChar}} 占位符">${esc(t.prompt || '')}</textarea>
        </div>`;
    }
    function readSendTriggerRows(body) {
        const rows = Array.from(body.querySelectorAll('[data-send-row]'));
        const out = [];
        rows.forEach((row, i) => {
            const get = k => { const el = row.querySelector(`[data-send-field="${k}"]`); return el ? String(el.value == null ? '' : el.value).trim() : ''; };
            const rawVal = get('value');
            if (rawVal === '') return;
            const value = Number(rawVal);
            if (!Number.isFinite(value)) return;
            let op = get('op') || '>=';
            if (op === '=') op = '==';
            if (!['>', '>=', '<', '<=', '==', '!='].includes(op)) op = '>=';
            const promptEl = row.querySelector('[data-send-field="prompt"]');
            const autoEl = row.querySelector('[data-send-field="auto"]');
            out.push({
                id: row.dataset.sendId || `thr_${Date.now().toString(36)}_${i + 1}`,
                field: get('field').slice(0, 60),
                op, value,
                prompt: promptEl ? String(promptEl.value || '').slice(0, 2000) : '',
                auto: autoEl ? !!autoEl.checked : true,
                enabled: true,
            });
        });
        return out.slice(0, 12);
    }
function widgetEditorHtml(w, isNew = false, scope = 'chat') {
        const typeOpts = widgetTypeOptions().map(([v, label]) => `<option value="${v}" ${v === w.type ? 'selected' : ''}>${label}</option>`).join('');
        const posOpts = `<option value="hud_left" ${w.position === 'hud_right' ? '' : 'selected'}>左下角</option><option value="hud_right" ${w.position === 'hud_right' ? 'selected' : ''}>右侧</option>`;
        const typeDef = getWidgetType(w.type);
        const extra = (typeDef && typeof typeDef.editorFields === 'function')
            ? typeDef.editorFields(w, { settings, state: getLastState(), scope, isNew })
            : '';
        const isHome = w.type === 'homemap';
        const isPair = w.type === 'pairstage';
        const isNode = w.type === 'nodemap';
        const isRule = w.type === 'rules';
        const isSchedule = w.type === 'schedule';
        const showThr = isThresholdWidgetType(w.type);
        const mapList = Array.isArray(w.mapTriggers) ? w.mapTriggers : [];
        const sendList = (Array.isArray(w.sendTriggers) && w.sendTriggers.length) ? w.sendTriggers : (Array.isArray(w.thresholds) ? w.thresholds : []);
        const thrSection = showThr
            ? `<div class="mari-wg-ed-thr-wrap map">
                <div class="mari-wg-ed-thr-head"><b>👁 地图事件触发（条件满足只改地图，不发给模型）</b><button type="button" data-wg-ed-addmap="1">+ 新增地图事件</button></div>
                <div class="mari-wg-ed-thrs mari-wg-ed-thrs-map">${mapList.length ? mapList.map(t => mapTriggerRowHtml(w, t)).join('') : '<div class="mari-hint">还没有地图事件。例：暴露风险 ≥ 70 → 最近角色到窥视点偷看；或怀疑值 ≥ 60 → 王建国移动到走廊；或危险值 ≥ 80 → 把另一个控件加 10。只改变地图 / 控件状态，不调用模型。</div>'}</div>
                <div class="mari-hint">条件满足时程序立刻在地图上执行：角色移动到房间 / 到窥视点偷看（自动把对方房间设为玩家所在房间，留空即可）/ 改另一个控件。提示词或角色回复请写进下面的「发送触发」。</div>
            </div>
            <div class="mari-wg-ed-thr-wrap send">
                <div class="mari-wg-ed-thr-head"><b>📨 发送触发（条件满足才把提示词发给大模型）</b><button type="button" data-wg-ed-addsend="1">+ 新增发送触发</button></div>
                <div class="mari-wg-ed-thrs mari-wg-ed-thrs-send">${sendList.length ? sendList.map(t => sendTriggerRowHtml(w, t)).join('') : '<div class="mari-hint">还没有发送触发。条件为 true 时才会把文本框里的提示词发给模型（扮演模式可按勾选自动续写；主持模式在主持人下一轮注入）。提示词可用 {{value}} 当前值、{{threshold}} 阈值、{{opLabel}} 比较符、{{widgetLabel}} 控件名、{{boundChar}} 绑定角色 占位符。</div>'}</div>
                <div class="mari-hint">条件变回不满足后才会再次触发。${scope === 'preset' ? '预置库会保存两类触发模板；绑定角色等会话信息创建后再填。' : ''}</div>
            </div>`
            : '';
        const isPinnedMap = !!(typeDef && typeDef.pinned) || isHome || isNode || isRule || isPair;
        const charNames = scope === 'preset' || isRule ? [] : (() => {
            const set = new Set();
            const st = getLastState() || {};
            for (const c of ((st.hud && st.hud.chars) || [])) if (c && c.name) set.add(String(c.name));
            for (const c of ((st.roster && st.roster.members) || [])) if (c && c.name) set.add(String(c.name));
            return Array.from(set).slice(0, 30);
        })();
        const boundCharField = (scope !== 'preset' && !isRule)
            ? `<label>绑定角色（可选；发送触发器的 who.mode="bound" 会读它）<input type="text" data-wg-field="boundChar" list="mari-wg-bound-chars" value="${esc(w.boundChar || '')}" placeholder="例如：王秀兰"><datalist id="mari-wg-bound-chars">${charNames.map(n => `<option value="${esc(n)}">`).join('')}</datalist></label>`
            : '';
        const promptPlaceholder = isHome
            ? '留空 = 仅用内置说明：用 [char: who="角色名", location="房间名"] 更新角色所在房间、[time: location="房间名"] 切换玩家位置'
            : isPair
                ? '双人姿势控件只展示当前姿势，不需要用提示词更新；这里可以留一句给模型看的说明（例如：两人正拥抱在一起）。'
                : isSchedule
                ? '天气 / 作息模板：支持 {{time}} 当前时间、{{step}} 推进、{{noise}} 动静、{{present}} 在场、{{char_schedules}} 角色快照、{{upcoming_events}} 即将触发、{{deviations}} 偏差；留空 = 使用内置默认模板'
                : isNode
                ? '留空 = 仅用内置说明：用 [map_update: new_location="地点名", connected_to="相邻地点", node_emoji="📍"] 补全并连接地点'
                : '写给主持人 / 模型看的说明：这个控件代表什么、什么时候更新、归零 / 危险 / 达到阈值会触发什么剧情。开局前可在开始画面「🧩 HUD 控件提示词」里看和改，开局后每回合都会随控件发给主持人。留空 = 只用上面的内置更新规则';
        return `<div class="mari-wg-ed-grid">
                ${isNew ? `<label>控件类型<select data-wg-type>${typeOpts}</select></label>` : ''}
                <label>标题<input type="text" data-wg-field="label" value="${esc(w.label || '')}" placeholder="${isNew ? '例如：好感 / 风险值 / 家庭户型图' : ''}"></label>
                <label>图标（一个 emoji）<input type="text" data-wg-field="icon" value="${esc(w.icon || '')}"></label>
                ${isPinnedMap ? '' : `<label>位置<select data-wg-field="position">${posOpts}</select></label>`}
                <label>主题色（#hex，可留空）<input type="text" data-wg-field="accent" value="${esc(w.accent || '')}" placeholder="#e05a8a"></label>
                ${boundCharField}
            </div>
            <div class="mari-wg-ed-grid">${extra}</div>
            ${thrSection}
            ${isSchedule ? `<datalist id="mari-wg-thr-sched-fields"><option value="noise"><option value="maxNoise"><option value="totalNoise"><option value="deviations"><option value="conflicts"><option value="minutesToNext"><option value="events"></datalist>` : ''}
            ${isRule ? '' : `<div class="mari-wg-ed-grid">
                <label>提示词（这个控件的生成 / 运行逻辑；预置控件在「管理预置控件」和创建向导里看和改，会话控件在开始画面「🧩 HUD 控件提示词」里看和改；开局和之后每回合都会随控件发给主持人；删除控件时一起移除）
                    <textarea rows="${isSchedule ? 9 : 4}" data-wg-field="prompt" placeholder="${esc(promptPlaceholder)}">${esc(w.prompt || '')}</textarea></label>
            </div>`}`;
    }
    function presetWidgetList() {
        if (!Array.isArray(settings.presetWidgets)) settings.presetWidgets = [];
        return settings.presetWidgets;
    }
    function openWidgetEditor(id, scope = 'chat') {
        if (!settings.enabled) return;
        const isPreset = scope === 'preset';
        if (!isPreset && !getLastState()) return;
        const list = isPreset ? presetWidgetList() : ((getLastState().hud && getLastState().hud.widgets) || []);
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
        if (editorDrag) editorDrag.restore();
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
        if (editorDrag) editorDrag.restore();
    }
    function closeWidgetEditor() {
        if (!editorEl) return;
        editorEl.hidden = true;
        editorEl.dataset.wid = '';
        editorEl.dataset.isNew = '0';
        editorEl.dataset.scope = '';
    }

    // ── 🧩 HUD 控件提示词列表（开局前「开始画面」就能打开，和控件编辑器共用同一个 prompt 字段）──
    const WIDGET_TYPE_ZH = { progress_bar: '进度条', gauge: '仪表', relationship_meter: '关系条', counter: '计数器', stat_block: '数值块', list: '清单', inventory_grid: '背包', timer: '倒计时', homemap: '家庭户型图', nodemap: '节点地图', rules: '事件规则', pairstage: '双人姿势', schedule: '作息调度台' };
    let widgetListModal = null;
    let widgetListDrag = null;

    function widgetListRowsHtml() {
        const widgets = (getLastState() && getLastState().hud && getLastState().hud.widgets) || [];
        if (!widgets.length) return '<div class="mari-hint">当前世界还没有 HUD 控件。点右下角「＋ 新增控件」或在向导里让 AI 生成。</div>';
        return widgets.map(w => {
            const prompt = String(w.prompt || '').trim();
            if (w.type === 'rules') {
                return `<div class="mari-hud-prompt-item" data-wl-id="${esc(w.id || '')}">
                    <div class="mari-hud-prompt-head">
                        <b>${esc((w.icon || '⚡') + ' ' + (w.label || w.id))}</b>
                        <em>事件规则 · 阈值触发器（HUD 显示触发状态与进度，后台执行）</em>
                        <span style="flex:1"></span>
                        <button type="button" data-wl-edit="${esc(w.id || '')}" title="打开完整控件编辑框修改事件规则 JSON">✎ 完整编辑</button>
                    </div>
                    <div class="mari-hint">触发条件（when）→ 目标（who）→ 动作（actions）全部在「完整编辑」的事件规则 JSON 里；这里不再重复一份提示词。</div>
                </div>`;
            }
            return `<div class="mari-hud-prompt-item" data-wl-id="${esc(w.id)}">
                <div class="mari-hud-prompt-head">
                    <b>${esc((w.icon || '') + ' ' + (w.label || w.id))}</b>
                    <em>${esc(WIDGET_TYPE_ZH[w.type] || w.type || '')}${prompt ? '' : ' · 还没有提示词（当前只用内置更新规则）'}</em>
                    <span style="flex:1"></span>
                    <button type="button" data-wl-edit="${esc(w.id)}" title="打开完整控件编辑框（标题 / 数值 / 提示词等）">✎ 完整编辑</button>
                </div>
                <textarea rows="3" data-wl-prompt="${esc(w.id)}" placeholder="写这个控件的生成 / 运行逻辑：它代表什么、什么时候更新、归零 / 危险 / 达到阈值会触发什么剧情">${esc(w.prompt || '')}</textarea>
                <div class="mari-hud-prompt-actions">
                    <button type="button" class="primary" data-wl-save="${esc(w.id)}">保存提示词</button>
                </div>
            </div>`;
        }).join('');
    }

    function refreshWidgetListModal() {
        if (!widgetListModal || !widgetListModal.isConnected) return;
        const box = widgetListModal.querySelector('#mari-hud-list-body');
        if (!box) return;
        const top = box.scrollTop;
        box.innerHTML = widgetListRowsHtml();
        box.scrollTop = top;
    }

    function closeWidgetList() {
        if (!widgetListModal) return;
        try { widgetListModal.remove(); } catch (_) { /* ignore */ }
        widgetListModal = null;
        widgetListDrag = null;
    }

    function openWidgetList() {
        if (!settings.enabled) return;
        if (!getLastState()) { showToast('还没有 Marinara 世界，先创建或打开一个会话'); return; }
        closeWidgetList();
        const modal = document.createElement('div');
        modal.id = 'mari-hud-list-modal';
        modal.innerHTML = `<div class="mari-presets-card mari-hud-list-card" role="dialog" aria-label="HUD 控件提示词">
            <div class="mari-presets-card-head">
                <b>🧩 HUD 控件提示词（开局前可看可改；开局和之后每回合都会随控件发给主持人）</b>
                <div class="mari-presets-card-btns">
                    <button type="button" data-wl-close>✕ 关闭</button>
                </div>
            </div>
            <div class="mari-hint">这里和控件的 ✎ 编辑框是同一个「提示词」字段：模型设计控件时的生成逻辑会写在这里，不满意直接改；开局前改好，开场就会按新说明演；中途改了下一回合立即生效。点「✎ 完整编辑」还能改标题、数值等。</div>
            <div class="mari-presets-card-body" id="mari-hud-list-body">${widgetListRowsHtml()}</div>
        </div>`;
        document.body.appendChild(modal);
        widgetListModal = modal;
        widgetListDrag = makeDraggable(modal.querySelector('.mari-presets-card-head'), modal.querySelector('.mari-hud-list-card'), 'mari.winpos.hudlist');
        widgetListDrag.restore();
        const onKey = (e) => { if (e.key === 'Escape') { document.removeEventListener('keydown', onKey, true); closeWidgetList(); } };
        document.addEventListener('keydown', onKey, true);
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

    async function deleteWidgetEditor() {
        const id = editorEl && editorEl.dataset.wid;
        const scope = editorEl && editorEl.dataset.scope === 'preset' ? 'preset' : 'chat';
        if (!id) return;
        if (scope === 'preset') {
            const next = presetWidgetList().filter(w => w.id !== id);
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
        const next = all.filter(w => w.id !== id);
        if (removed && removed.type === 'homemap' && next.some(w => w && w.type === 'rules') && (!getLastState() || getLastState().mode !== 'game')) {
            showToast('扮演模式的事件规则依赖家庭户型图，请先删除事件规则控件再删户型图（或切到主持模式后删除）');
            return;
        }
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
    async function addPresetWidget(kind) {
        if (!settings.enabled || !getLastState()) { showToast('先进入一个 Marinara 会话，再添加 HUD 控件'); return; }
        let presets = {};
        for (const p of defaultPresetWidgets()) presets[String(p.id || '').replace(/^preset_/, '')] = p;
        const def = presets[kind];
        if (!def) return;
        const widgets = (getLastState().hud && getLastState().hud.widgets) || [];
        if (widgets.length >= 12) { showToast('HUD 控件最多 12 个，先删掉不用的'); return; }
        if (def.type === 'homemap' && widgets.some(w => w.type === 'homemap')) { showToast('已经有 HUD 家庭户型图控件了，点 ✎ 改它的 JSON / 提示词就行'); return; }
        if (def.type === 'nodemap' && widgets.some(w => w.type === 'nodemap')) { showToast('已经有节点地图控件了，点 ✎ 改它的提示词就行'); return; }
        if (def.type === 'rules' && widgets.some(w => w.type === 'rules')) { showToast('已经有事件规则控件了，点 ✎ 改它的规则 JSON 就行'); return; }
        if (def.type === 'schedule' && widgets.some(w => w.type === 'schedule')) { showToast('已经有作息调度台控件了，点「展开调度台」编辑时间轴就行'); return; }
        if (def.type === 'rules') {
            const mapW = widgets.find(w => w && w.type === 'homemap');
            if (!mapW && getLastState().mode !== 'game') { showToast('扮演模式的事件规则依赖家庭户型图：请先添加 / 勾选 HUD 家庭户型图控件再添加事件规则（主持模式可不用地图）'); return; }
        }
        const w = Object.assign(blankWidget(def.type), def);
        w.id = newWidgetId(def.type);
        w.config = {};
        if (def.type === 'homemap') { w.homeMapConfig = def.homeMapConfig || ''; settings.hudHomeMap = true; try { await handlers.saveSettings(); } catch (_) { /* ignore */ } }
        if (def.type === 'nodemap') { settings.hudNodeMap = true; try { await handlers.saveSettings(); } catch (_) { /* ignore */ } }
        if (def.type === 'rules') {
            const mapW = widgets.find(x => x && x.type === 'homemap');
            w.ruleConfig = def.ruleConfig || '';
            w.mapWidgetId = mapW ? String(mapW.id) : '';
            settings.hudRuleEngine = true;
            try { await handlers.saveSettings(); } catch (_) { /* ignore */ }
        }
        if (def.type === 'schedule') {
            const cfg = resolveScheduleCharactersForState(def.scheduleConfig || SCHEDULE_DEFAULT_CONFIG, getLastState());
            w.scheduleConfig = JSON.stringify(cfg, null, 2);
            w.prompt = def.prompt || SCHEDULE_DEFAULT_PROMPT;
            w.config = { scheduleConfig: w.scheduleConfig };
        }
        try {
            if (handlers.saveWidgets) await handlers.saveWidgets(widgets.concat(w));
            showToast(w.type === 'schedule' ? '已添加作息调度台：已自动套用当前会话角色与默认作息，点卡片「展开调度台 ⛶」可改时间轴（不配也能直接用）' : `已添加控件：${w.label}`);
        } catch (err) { showToast('Marinara: ' + (err && err.message ? err.message : err)); }
    }
    async function saveWidgetEditor() {
        const ed = editorEl;
        const scope = ed && ed.dataset.scope === 'preset' ? 'preset' : 'chat';
        if (!ed || (scope !== 'preset' && !getLastState())) return;
        const id = ed.dataset.wid;
        const widgets = scope === 'preset' ? presetWidgetList() : ((getLastState().hud && getLastState().hud.widgets) || []);
        const isNew = ed.dataset.isNew === '1';
        const idx = isNew ? -1 : widgets.findIndex(x => x.id === id);
        if (!isNew && idx < 0) { closeWidgetEditor(); return; }
        const body = ed.querySelector('#mari-wg-editor-body');
        const bodyType = body.querySelector('[data-wg-type]');
        const orig = isNew ? blankWidget(bodyType ? bodyType.value : (ed.dataset.wtype || 'counter')) : widgets[idx];
        const val = k => {
            const el = body.querySelector(`[data-wg-field="${k}"]`);
            return el ? String(el.value || '').trim() : '';
        };
        const next = JSON.parse(JSON.stringify(orig));
        if (isNew) {
            next.id = newWidgetId(next.type);
            next.label = val('label') || '新控件';
            next.icon = val('icon') || '📊';
            if (widgets.some(w => w.id === next.id)) next.id = newWidgetId(next.type);
        } else {
            next.label = val('label') || next.label;
            next.icon = val('icon');
        }
        next.position = val('position') === 'hud_right' ? 'hud_right' : 'hud_left';
        next.accent = val('accent');
        next.prompt = body.querySelector('[data-wg-field="prompt"]') ? val('prompt').slice(0, 2000) : String(next.prompt || '');
        next.config = Object.assign({}, next.config || {});
        if (isThresholdWidgetType(next.type)) {
            next.mapTriggers = readMapTriggerRows(body);
            next.sendTriggers = readSendTriggerRows(body);
            next.thresholds = next.sendTriggers;
            if (next.config) { delete next.config.mapTriggers; delete next.config.sendTriggers; delete next.config.thresholds; }
        } else {
            next.mapTriggers = [];
            next.sendTriggers = [];
            next.thresholds = [];
            if (next.config) { delete next.config.mapTriggers; delete next.config.sendTriggers; delete next.config.thresholds; }
        }
        if (next.type !== 'rules' && scope !== 'preset' && body.querySelector('[data-wg-field="boundChar"]')) {
            next.boundChar = val('boundChar').slice(0, 60);
            next.config.boundChar = next.boundChar;
        } else if (next.type !== 'rules' && scope === 'preset') {
            next.boundChar = '';
            delete next.config.boundChar;
        }
        if (next.type === 'rules') {
            next.mapTriggers = [];
            next.sendTriggers = [];
            next.thresholds = [];
            if (next.config) { delete next.config.mapTriggers; delete next.config.sendTriggers; delete next.config.thresholds; }
            next.ruleConfig = val('ruleConfig');
            if (scope !== 'preset') {
                const maps = widgets.filter(w => w && w.type === 'homemap');
                const isGameMode = !!(getLastState() && getLastState().mode === 'game');
                if (!maps.length && !isGameMode) { showToast('扮演模式的事件规则依赖家庭户型图：请先添加 HUD 家庭户型图控件再保存（主持模式可不用地图）'); return; }
                const chosenMapId = val('mapWidgetId');
                if (isGameMode) {
                    // 主持模式：地图可选；没选或会话里没有地图就留空
                    const chosenMap = chosenMapId ? maps.find(m => String(m.id) === chosenMapId) : null;
                    next.mapWidgetId = chosenMap ? String(chosenMap.id) : '';
                    if (next.mapWidgetId) next.config.mapWidgetId = next.mapWidgetId; else delete next.config.mapWidgetId;
                } else {
                    const chosenMap = chosenMapId ? maps.find(m => String(m.id) === chosenMapId) : maps[0];
                    if (!chosenMap) { showToast('所选作用地图不存在，请重新选择当前会话里的家庭户型图'); return; }
                    next.mapWidgetId = String(chosenMap.id);
                    next.config.mapWidgetId = next.mapWidgetId;
                }
            } else {
                next.mapWidgetId = '';
                if (next.config) delete next.config.mapWidgetId;
            }
            if (next.ruleConfig) {
                try {
                    const obj = JSON.parse(next.ruleConfig);
                    if (!obj || !Array.isArray(obj.rules)) throw new Error('需要包含 rules 数组');
                    for (const r of obj.rules) {
                        if (!r || typeof r !== 'object') throw new Error('rules 里每一项必须是对象');
                        if (!r.when || typeof r.when !== 'object') throw new Error(`规则「${r.name || r.id || '?'}」缺少 when`);
                        if (!Array.isArray(r.actions) || !r.actions.length) throw new Error(`规则「${r.name || r.id || '?'}」缺少 actions`);
                    }
                } catch (err) {
                    showToast('事件规则 JSON 格式不对：' + err.message);
                    return;
                }
            }
            next.config.ruleConfig = next.ruleConfig;
            next.position = 'hud_right';
        } else if (next.type === 'homemap') {
            let hmText = val('homeMapConfig');
            if (body.querySelector('[data-hm-peep-list]')) hmText = hmApplyPeepRows(hmText, body);
            next.homeMapConfig = hmText;
            if (next.homeMapConfig) {
                try {
                    const obj = JSON.parse(next.homeMapConfig);
                    if (!obj || !Array.isArray(obj.rooms) || !obj.rooms.length) throw new Error('缺少 rooms 数组');
                } catch (err) {
                    showToast('户型配置 JSON 格式不对（需要包含 rooms 数组）：' + err.message);
                    return;
                }
            }
            next.config.homeMapConfig = next.homeMapConfig;
            next.position = 'hud_left';
        } else if (next.type === 'schedule') {
            let scText = val('scheduleConfig');
            if (!scText) scText = JSON.stringify(resolveScheduleCharactersForState(SCHEDULE_DEFAULT_CONFIG, getLastState()), null, 2);
            try {
                const obj = JSON.parse(scText);
                if (!obj || !Array.isArray(obj.characters) || !obj.characters.length) throw new Error('需要包含非空 characters 数组');
            } catch (err) {
                showToast('作息 JSON 格式不对：' + err.message);
                return;
            }
            next.scheduleConfig = scText;
            next.config.scheduleConfig = scText;
            next.position = 'hud_left';
            if (!next.icon) next.icon = '🕒';
        } else if (next.type === 'pairstage') {
            next.actorA = (val('actorA') || '').trim().slice(0, 40);
            next.actorB = (val('actorB') || '').trim().slice(0, 40);
            const poseSel = body.querySelector('[data-wg-field="pose"]');
            if (poseSel) {
                next.pose = String(poseSel.value || DEFAULT_PAIR_CFG.pose).slice(0, 60);
                const opt = poseSel.options[poseSel.selectedIndex];
                next.poseLabel = String((opt && opt.dataset.label) || pairPoseName(next.pose) || next.pose).slice(0, 40);
            } else {
                next.pose = next.pose || DEFAULT_PAIR_CFG.pose;
            }
            next.position = 'hud_left';
        } else if (next.type === 'progress_bar' || next.type === 'gauge' || next.type === 'relationship_meter') {
            const v = Number(val('value'));
            next.value = Number.isFinite(v) ? v : 0;
            const m = Number(val('max'));
            next.max = Number.isFinite(m) && m > 0 ? m : 100;
            const db = val('dangerBelow');
            next.dangerBelow = db === '' ? null : (Number.isFinite(Number(db)) ? Number(db) : null);
            Object.assign(next.config, { value: next.value, max: next.max, dangerBelow: next.dangerBelow });
            if (next.type === 'relationship_meter') {
                next.milestones = val('milestones').split(/\r?\n/).map(line => line.trim()).filter(Boolean).map(line => {
                    const m2 = /^([^=:：]+)[=:：](.+)$/.exec(line);
                    if (!m2) return null;
                    const at = Number(m2[1].trim());
                    if (!Number.isFinite(at)) return null;
                    return { at, label: m2[2].trim().slice(0, 60) };
                }).filter(Boolean);
                next.config.milestones = next.milestones;
            }
        } else if (next.type === 'counter') {
            next.count = Math.round(Number(val('count')) || 0);
            next.config.count = next.count;
        } else if (next.type === 'timer') {
            next.seconds = Math.max(0, Math.round(Number(val('seconds')) || 0));
            const cb = body.querySelector('[data-wg-field="running"]');
            next.running = !!(cb && cb.checked);
            Object.assign(next.config, { seconds: next.seconds, running: next.running });
        } else if (next.type === 'list') {
            next.items = val('items').split(/\r?\n/).map(s => s.trim()).filter(Boolean).slice(0, 8);
            next.config.items = next.items;
        } else if (next.type === 'stat_block') {
            const stats = [];
            body.querySelectorAll('.mari-wg-ed-stat').forEach(row => {
                const name = (row.querySelector('[data-sf="name"]')?.value || '').trim();
                const raw = (row.querySelector('[data-sf="value"]')?.value || '').trim();
                if (!name) return;
                const v = (raw !== '' && /^-?\d+(\.\d+)?$/.test(raw)) ? Number(raw) : raw;
                stats.push({ name: name.slice(0, 60), value: v });
            });
            const hints = {};
            val('valueHints').split(/\r?\n/).map(s => s.trim()).filter(Boolean).forEach(line => {
                const m2 = /^([^=:：]+)[=:：](.+)$/.exec(line);
                if (m2) hints[m2[1].trim().slice(0, 60)] = m2[2].trim().slice(0, 200);
            });
            next.stats = stats;
            next.valueHints = hints;
            Object.assign(next.config, { stats, valueHints: hints });
        } else if (next.type === 'inventory_grid') {
            next.slots = Math.max(1, Math.min(16, Math.round(Number(val('slots')) || 8)));
            next.categories = val('categories').split(/[,，\r\n]+/).map(s => s.trim()).filter(Boolean).slice(0, 12);
            next.contents = val('contents').split(/\r?\n/).map(s => s.trim()).filter(Boolean).map(line => {
                const parts = line.split('|').map(x => x.trim());
                if (!parts[0]) return null;
                return { name: parts[0].slice(0, 80), quantity: Math.max(1, Math.round(Number(parts[1]) || 1)), slot: (parts[2] || '').slice(0, 40) };
            }).filter(Boolean).slice(0, 30);
            Object.assign(next.config, { slots: next.slots, categories: next.categories, contents: next.contents });
        }
        if (scope === 'preset') {
            if (isNew) next.enabled = true;
            else next.enabled = orig.enabled !== false;
        }
        const nextWidgets = idx < 0 ? widgets.concat(next) : widgets.map((x, i) => i === idx ? next : x);
        closeWidgetEditor();
        if (scope === 'preset') {
            try {
                if (handlers.savePresetWidgets) await handlers.savePresetWidgets(nextWidgets);
                showToast(idx < 0 ? `已新增预置控件：${next.label}（创建世界前记得勾选它）` : '预置控件已保存');
            } catch (err) { showToast('Marinara: ' + (err && err.message ? err.message : err)); }
            return;
        }
        try {
            if (handlers.saveWidgets) await handlers.saveWidgets(nextWidgets);
            refreshWidgetListModal();
            showToast(idx < 0 ? `已新增控件：${next.label}` : '控件已保存');
        } catch (err) { showToast('Marinara: ' + (err && err.message ? err.message : err)); }
    }

    return { blankWidget, newWidgetId, openWidgetEditor, openNewWidgetEditor, closeWidgetEditor, closeWidgetList, openWidgetList, addPresetWidget };
}
