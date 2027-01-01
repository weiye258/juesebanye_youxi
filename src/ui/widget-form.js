// 控件编辑弹窗 · 表单 HTML 与触发行读写（地图事件行 / 发送触发行的渲染与解析、整张表单 widgetEditorHtml）
import { esc } from '../core/dom.js';
import { icon } from './icons.js';
import { isThresholdWidgetType } from '../rules.js';
import { getWidgetType, widgetTypeOptions, widgetTypeShortName, customWidgetView } from '../widgets/registry.js';
import { descendantsOf, widgetParentId } from '../domains/widget-tree.js';

export function createWidgetForm({ getLastState, settings }) {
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
        const wDef = w ? getWidgetType(w.type) : null;
        const isCustom = !!(wDef && wDef.custom);
        const mapFieldInput = (isStat || isCustom)
            ? `<input type="text" data-map-field="field" value="${esc(t.field || '')}" placeholder="${isStat ? '比较哪项（如：力量；留空=第一项）' : '数值字段（如：mood；留空=value）'}">`
            : '';
        return `<div class="mari-wg-ed-thr" data-map-row="1" data-map-id="${esc(id)}">
            <div class="mari-wg-ed-thr-line">
                <span class="mari-wg-ed-thr-when">当数值</span>
                ${mapFieldInput}
                <select data-map-field="op">${opOpts}</select>
                <input type="number" step="any" data-map-field="value" value="${t.value == null ? '' : esc(t.value)}" placeholder="阈值">
                <select data-map-field="action" title="条件满足时在地图上执行什么（不调用模型）">
                    <option value="move_to_peep" ${action === 'move_to_peep' ? 'selected' : ''}>到窥视点偷看</option>
                    <option value="move_to_room" ${action === 'move_to_room' ? 'selected' : ''}>移动到房间</option>
                    <option value="set_widget" ${action === 'set_widget' ? 'selected' : ''}>修改另一个控件</option>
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
                <button type="button" data-wg-ed-delmap="1" title="删掉这条地图事件">${icon('x')}</button>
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
        const wDef = w ? getWidgetType(w.type) : null;
        const isCustom = !!(wDef && wDef.custom);
        const fieldInput = isStat
            ? `<input type="text" data-send-field="field" value="${esc(t.field || '')}" placeholder="比较哪项（如：力量；留空=第一项）">`
            : isCustom
                ? `<input type="text" data-send-field="field" value="${esc(t.field || '')}" placeholder="数值字段（如：mood；留空=value）">`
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
                <button type="button" data-wg-ed-delsend="1" title="删掉这条发送触发">${icon('x')}</button>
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
        const extraView = (typeDef && typeDef.custom) ? customWidgetView(w) : w;
        const extra = (typeDef && typeof typeDef.editorFields === 'function')
            ? typeDef.editorFields(extraView, { settings, state: getLastState(), scope, isNew })
            : '';
        const isHome = w.type === 'homemap';
        const isPair = w.type === 'pairstage';
        const isNode = w.type === 'nodemap';
        const isRule = w.type === 'rules';
        const isHost = w.type === 'host_director';
        const isSchedule = w.type === 'schedule';
        const showThr = isThresholdWidgetType(w.type);
        const mapList = Array.isArray(w.mapTriggers) ? w.mapTriggers : [];
        const sendList = (Array.isArray(w.sendTriggers) && w.sendTriggers.length) ? w.sendTriggers : (Array.isArray(w.thresholds) ? w.thresholds : []);
        const thrSection = showThr
            ? `<div class="mari-wg-ed-thr-wrap map">
                <div class="mari-wg-ed-thr-head"><b>${icon('eye')} 地图事件触发（条件满足只改地图，不发给模型）</b><button type="button" data-wg-ed-addmap="1">+ 新增地图事件</button></div>
                <div class="mari-wg-ed-thrs mari-wg-ed-thrs-map">${mapList.length ? mapList.map(t => mapTriggerRowHtml(w, t)).join('') : '<div class="mari-hint">还没有地图事件。例：暴露风险 ≥ 70 → 最近角色到窥视点偷看；或怀疑值 ≥ 60 → 王建国移动到走廊；或危险值 ≥ 80 → 把另一个控件加 10。只改变地图 / 控件状态，不调用模型。</div>'}</div>
                <div class="mari-hint">条件满足时程序立刻在地图上执行：角色移动到房间 / 到窥视点偷看（自动把对方房间设为玩家所在房间，留空即可）/ 改另一个控件。提示词或角色回复请写进下面的「发送触发」。</div>
            </div>
            <div class="mari-wg-ed-thr-wrap send">
                <div class="mari-wg-ed-thr-head"><b>${icon('send')} 发送触发（条件满足才把提示词发给大模型）</b><button type="button" data-wg-ed-addsend="1">+ 新增发送触发</button></div>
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
        const ownerNames = (() => {
            const set = new Set(['主主持', '配角主持']);
            const st = getLastState() || {};
            for (const w of ((st.hud && st.hud.widgets) || [])) {
                const o = String((w && w.owner) || '').trim();
                if (o) set.add(o);
            }
            return Array.from(set).slice(0, 12);
        })();
        const ownerField = `<label>控件归属（哪个主持人 / 阵营维护这个控件；留空 = 主主持）<input type="text" data-wg-field="owner" list="mari-wg-owners" value="${esc(w.owner || '')}" placeholder="主主持 / 配角主持"><datalist id="mari-wg-owners">${ownerNames.map(n => `<option value="${esc(n)}">`).join('')}</datalist></label>`;
        const boundCharField = (scope !== 'preset' && !isRule && !isHost)
            ? `<label>绑定角色（可选；发送触发器的 who.mode="bound" 会读它）<input type="text" data-wg-field="boundChar" list="mari-wg-bound-chars" value="${esc(w.boundChar || '')}" placeholder="例如：王秀兰"><datalist id="mari-wg-bound-chars">${charNames.map(n => `<option value="${esc(n)}">`).join('')}</datalist></label>`
            : '';
        // 所属父控件：只表示归属（树形展示 / 父隐藏子跟随 / 提示词汇总 / 业务沿父链找宿主），子控件仍独立渲染、独立定位
        const stateWidgets = scope === 'preset' ? [] : (((getLastState() && getLastState().hud && getLastState().hud.widgets) || []).filter(x => x && x.id));
        const blockedParentIds = new Set([String(w.id || '')].concat(descendantsOf(stateWidgets, w.id).map(x => String(x.id))));
        const parentCandidates = stateWidgets.filter(x => !blockedParentIds.has(String(x.id)));
        const curParentId = widgetParentId(w);
        const parentField = scope === 'preset'
            ? ''
            : `<label>所属父控件（可选；子控件仍独立显示、独立拖动和定位，只是挂在父控件名下管理）
                    <select data-wg-field="parentId">
                        <option value="" ${!curParentId ? 'selected' : ''}>无（独立控件）</option>
                        ${parentCandidates.map(p => `<option value="${esc(p.id)}" ${curParentId === String(p.id) ? 'selected' : ''}>${esc((p.icon || '') + ' ' + (p.label || p.id))}（${esc(widgetTypeShortName(p.type))}${p.id !== p.label ? ' · ' + esc(p.id) : ''}）</option>`).join('')}
                    </select></label>
                <label title="作为父控件时生效：提示词里把子控件的提示词缩进汇总在自己的说明下面；关闭后子控件按独立控件输出">提示词并入子控件
                    <span style="display:flex;align-items:center;gap:6px;min-height:30px"><input type="checkbox" data-wg-field="aggregateChildren" ${w.aggregateChildren === false ? '' : 'checked'} style="width:auto"> <span style="font-weight:400;opacity:.8">开 = 子控件提示词缩进汇总在本控件下面</span></span></label>`;
        const promptPlaceholder = isHome
            ? '留空 = 仅用内置说明：用 [char: who="角色名", location="房间名"] 更新角色所在房间、[time: location="房间名"] 切换玩家位置'
            : isPair
                ? '双人姿势控件只展示当前姿势，不需要用提示词更新；这里可以留一句给模型看的说明（例如：两人正拥抱在一起）。'
                : isSchedule
                ? '天气 / 作息模板：支持 {{time}} 当前时间、{{step}} 推进、{{noise}} 动静、{{present}} 在场、{{char_schedules}} 角色快照、{{upcoming_events}} 即将触发、{{deviations}} 偏差；留空 = 使用内置默认模板'
                : isNode
                ? '留空 = 仅用内置说明：用 [map_update: new_location="地点名", connected_to="相邻地点", node_emoji="📍"] 补全并连接地点'
                : '写给主持人 / 模型看的说明：这个控件代表什么、什么时候更新、归零 / 危险 / 达到阈值会触发什么剧情。开局前可在开始画面「HUD 控件提示词」里看和改，开局后每回合都会随控件发给主持人。留空 = 只用上面的内置更新规则';
        return `<div class="mari-wg-ed-grid">
                ${isNew ? `<label>控件类型<select data-wg-type>${typeOpts}</select></label>` : ''}
                <label>标题<input type="text" data-wg-field="label" value="${esc(w.label || '')}" placeholder="${isNew ? '例如：好感 / 风险值 / 家庭户型图' : ''}"></label>
                <label>图标（一个 emoji）<input type="text" data-wg-field="icon" value="${esc(w.icon || '')}"></label>
                ${isPinnedMap ? '' : `<label>位置<select data-wg-field="position">${posOpts}</select></label>`}
                <label>主题色（#hex，可留空）<input type="text" data-wg-field="accent" value="${esc(w.accent || '')}" placeholder="#e05a8a"></label>
                ${ownerField}
                ${parentField}
                ${boundCharField}
            </div>
            <div class="mari-wg-ed-grid">${extra}</div>
            ${thrSection}
            ${isSchedule ? `<datalist id="mari-wg-thr-sched-fields"><option value="noise"><option value="maxNoise"><option value="totalNoise"><option value="deviations"><option value="conflicts"><option value="minutesToNext"><option value="events"></datalist>` : ''}
            ${isRule ? '' : `<div class="mari-wg-ed-grid">
                <label>提示词（这个控件的生成 / 运行逻辑；预置控件在「管理预置控件」和创建向导里看和改，会话控件在开始画面「${icon('puzzle')} HUD 控件提示词」里看和改；开局和之后每回合都会随控件发给主持人；删除控件时一起移除）
                    <textarea rows="${isSchedule ? 9 : 4}" data-wg-field="prompt" placeholder="${esc(promptPlaceholder)}">${esc(w.prompt || '')}</textarea></label>
            </div>`}`;
    }

    return { mapTriggerRowHtml, readMapTriggerRows, sendTriggerRowHtml, readSendTriggerRows, syncMapRow, widgetEditorHtml };
}
