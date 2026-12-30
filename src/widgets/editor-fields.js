/**
 * 控件编辑弹窗的「类型专属字段」（P2 · 控件插件化第三步）
 *
 * 原先 widgetEditorHtml() 里 ~90 行的 if (w.type === 'xxx') 长链，
 * 现在拆成按类型注册的函数：（w, ctx）=> html，ctx = { settings, state, scope, isNew }。
 * builtin.js 把它们挂到类型定义的 editorFields 上，widgetEditorHtml 只负责
 * 所有类型共用的外壳字段（标题 / 图标 / 位置 / 主题色 / 绑定角色 / 阈值 / 提示词）。
 *
 * 同时把「家庭户型图窥视点结构化编辑」的 DOM 辅助函数从 ui.js 迁到这里，
 * ui.js 通过导入使用它们（编辑器事件处理仍留在 ui.js）。
 */
import { esc } from '../core/dom.js';
import { defaultHudHomeMapJson } from '../hudmap.js';
import { defaultRuleConfigJson, hostRuleExampleJson } from '../rules.js';
import { scheduleDefaultConfigJson, SCHEDULE_GEN_DEFAULT_PROMPT } from '../schedule.js';
import { PAIR_POSES, pairPoseName, DEFAULT_PAIR_CFG } from '../pairstage.js';

/** 数值块编辑器里的一行（名称 + 值 + 删除按钮） */
export function statRowHtml(name, value) {
    return `<div class="mari-wg-ed-stat">
            <input type="text" data-sf="name" placeholder="名称" value="${esc(name ?? '')}">
            <input type="text" data-sf="value" placeholder="数值或文字" value="${esc(value ?? '')}">
            <button type="button" data-wg-ed-delstat="1" title="删掉这一行">✕</button>
        </div>`;
}

/** 双人姿势下拉选项（静态姿势 + 双人运动两个分组） */
export function pairPoseOptionsHtml(selected, extraLabel = '') {
    const still = PAIR_POSES.filter(p => !p.motion);
    const moving = PAIR_POSES.filter(p => p.motion);
    const opt = p => `<option value="${esc(p.key)}" data-label="${esc(p.name)}" ${p.key === selected ? 'selected' : ''}>${esc(p.name)}</option>`;
    const extra = selected && !PAIR_POSES.some(p => p.key === selected)
        ? opt({ key: selected, name: extraLabel || selected }) : '';
    return extra
        + `<optgroup label="静态姿势">${still.map(opt).join('')}</optgroup>`
        + (moving.length ? `<optgroup label="双人运动（动态循环）">${moving.map(opt).join('')}</optgroup>` : '');
}

// ── 家庭户型图：窥视点（门缝 / 磨砂 / 半帘的悬停提示文案）结构化编辑 ──
const HM_PEEP_LEVELS = [['full', '清楚可见'], ['partial', '只看得到局部'], ['silhouette', '只有剪影'], ['sound_only', '只听得到声音'], ['none', '不可见']];
export function hmParseConfigText(text) {
    try {
        const obj = JSON.parse(String(text || ''));
        if (obj && typeof obj === 'object' && Array.isArray(obj.rooms)) return obj;
    } catch (_) { /* ignore */ }
    try { return JSON.parse(defaultHudHomeMapJson()); } catch (_) { return { rooms: [], peepPoints: [] }; }
}
function hmPeepRoomOptions(rooms, selected) {
    const list = Array.isArray(rooms) ? rooms : [];
    const sel = String(selected || '');
    const has = list.some(r => String(r && r.id) === sel);
    return (sel && !has ? `<option value="${esc(sel)}" selected>${esc(sel)}</option>` : '')
        + list.map(r => `<option value="${esc(r.id)}" ${String(r.id) === sel ? 'selected' : ''}>${esc(r.name || r.id)}</option>`).join('');
}
function hmPeepRowHtml(p, rooms) {
    const o = p || {};
    const level = String(o.level || 'partial');
    const levelOpts = HM_PEEP_LEVELS.map(([v, l]) => `<option value="${v}" ${level === v ? 'selected' : ''}>${l}</option>`).join('');
    const parts = Array.isArray(o.parts) ? o.parts.join('、') : String(o.parts || '');
    return `<div class="mari-hm-peep-row" data-hm-peep-row data-hm-peep-id="${esc(o.id || '')}">
        <div class="mari-hm-peep-row-head">
            <b>👁 <span data-hm-peep-title>${esc(o.name || o.via || '窥视点')}</span></b>
            <button type="button" data-hm-peep-del="1" title="删除这个窥视点">✕ 删除</button>
        </div>
        <div class="mari-hm-peep-grid">
            <label>名称<input type="text" data-hm-peep="name" value="${esc(o.name || '')}" placeholder="例如：主卧门缝"></label>
            <label>来源房间<select data-hm-peep="from">${hmPeepRoomOptions(rooms, o.from)}</select></label>
            <label>目标房间<select data-hm-peep="to">${hmPeepRoomOptions(rooms, o.to)}</select></label>
            <label>遮挡方式<input type="text" data-hm-peep="via" value="${esc(o.via || '门缝')}" placeholder="门缝 / 磨砂玻璃 / 窗帘缝"></label>
            <label>可见程度<select data-hm-peep="level">${levelOpts}</select></label>
            <label>听清度（0~1）<input type="number" step="0.05" min="0" max="1" data-hm-peep="clarity" value="${esc(o.clarity == null ? 0.5 : o.clarity)}"></label>
            <label>X 坐标<input type="number" step="1" data-hm-peep="x" value="${esc(o.x == null ? 0 : o.x)}"></label>
            <label>Y 坐标<input type="number" step="1" data-hm-peep="y" value="${esc(o.y == null ? 0 : o.y)}"></label>
            <label class="wide">能看到什么（悬停提示里「｜」后面的文案）<input type="text" data-hm-peep="visible" value="${esc(o.visible || '')}" placeholder="门缝只露出床尾和半张床……"></label>
            <label>漏音（听不清的声音）<input type="text" data-hm-peep="sound" value="${esc(o.sound || '')}"></label>
            <label>能看到的部位（逗号分隔）<input type="text" data-hm-peep="parts" value="${esc(parts)}"></label>
        </div>
    </div>`;
}
export function hmPeepEditorHtml(cfgText) {
    const obj = hmParseConfigText(cfgText);
    const rooms = Array.isArray(obj.rooms) ? obj.rooms : [];
    const peeps = Array.isArray(obj.peepPoints) ? obj.peepPoints : [];
    return `<div class="mari-hm-peep-list" data-hm-peep-list>${peeps.length
        ? peeps.map(p => hmPeepRowHtml(p, rooms)).join('')
        : '<div class="mari-hint">还没有窥视点，点下面按钮新增。</div>'}</div>
        <button type="button" data-hm-peep-add="1">+ 新增窥视点</button>`;
}
function hmReadPeepRows(body) {
    return Array.from(body.querySelectorAll('[data-hm-peep-row]')).map((row, i) => {
        const get = k => { const el = row.querySelector(`[data-hm-peep="${k}"]`); return el ? String(el.value || '').trim() : ''; };
        const parts = get('parts').split(/[,，、;；\r\n]+/).map(s => s.trim()).filter(Boolean);
        const clarity = Number(get('clarity'));
        const x = Number(get('x'));
        const y = Number(get('y'));
        const id = String(row.dataset.hmPeepId || '').trim() || `peep_${Date.now().toString(36)}_${i + 1}`;
        return {
            id,
            name: get('name') || get('via') || `窥视点${i + 1}`,
            from: get('from'),
            to: get('to'),
            via: get('via') || '门缝',
            level: get('level') || 'partial',
            parts,
            visible: get('visible'),
            clarity: Number.isFinite(clarity) ? Math.max(0, Math.min(1, clarity)) : 0.5,
            sound: get('sound'),
            x: Number.isFinite(x) ? x : 0,
            y: Number.isFinite(y) ? y : 0,
        };
    }).filter(p => p.from && p.to);
}
export function hmApplyPeepRows(cfgText, body) {
    if (!body || !body.querySelector('[data-hm-peep-list]')) return cfgText;
    let obj = null;
    try { obj = JSON.parse(String(cfgText || '')); } catch (_) { return cfgText; }
    if (!obj || typeof obj !== 'object') return cfgText;
    obj.peepPoints = hmReadPeepRows(body);
    return JSON.stringify(obj, null, 2);
}
export function hmSyncPeepTextarea(body) {
    const ta = body && body.querySelector('[data-wg-field="homeMapConfig"]');
    if (!ta) return;
    let obj = null;
    try { obj = JSON.parse(String(ta.value || '')); } catch (_) { obj = null; }
    if (!obj || typeof obj !== 'object') return;
    try {
        obj.peepPoints = hmReadPeepRows(body);
        ta.value = JSON.stringify(obj, null, 2);
    } catch (_) { /* ignore */ }
}
export function hmSyncPeepEditorFromTextarea(body) {
    const ta = body && body.querySelector('[data-wg-field="homeMapConfig"]');
    const box = body && body.querySelector('[data-hm-peep-editor]');
    if (!ta || !box) return;
    let obj = null;
    try { obj = JSON.parse(String(ta.value || '')); } catch (_) { obj = null; }
    if (!obj || typeof obj !== 'object') return;
    box.innerHTML = `<div class="mari-hm-peep-title"><b>👁 窥视点 / 门缝悬停提示（直接编辑）</b><span>悬停地图上的 ◉ 时显示的文案；保存后立即生效</span></div>${hmPeepEditorHtml(ta.value)}`;
}

// ── 各类型专属字段 ──

function meterFields(w) {
    return `<label>当前值<input type="number" step="any" data-wg-field="value" value="${esc(w.value ?? 0)}"></label>
                <label>上限<input type="number" min="1" data-wg-field="max" value="${esc(w.max ?? 100)}"></label>
                <label>危险线（低于它变红，可留空）<input type="number" step="any" data-wg-field="dangerBelow" value="${w.dangerBelow == null ? '' : esc(w.dangerBelow)}"></label>
                ${w.type === 'relationship_meter' ? `<label>里程碑（每行一条：数值=阶段名，如 30=暧昧）<textarea rows="4" data-wg-field="milestones" placeholder="0=陌生&#10;30=暧昧&#10;70=恋人">${esc((w.milestones || []).map(m => `${m.at}=${m.label}`).join('\n'))}</textarea></label>` : ''}`;
}

function counterFields(w) {
    return `<label>数值<input type="number" data-wg-field="count" value="${esc(w.count ?? 0)}"></label>`;
}

function timerFields(w) {
    return `<label>剩余秒数<input type="number" min="0" data-wg-field="seconds" value="${esc(w.seconds ?? 0)}"></label>
                <label class="mari-wg-ed-check"><input type="checkbox" data-wg-field="running" ${w.running ? 'checked' : ''}> 正在倒数（勾上后每秒真走，归零会通知主持人演后果）</label>`;
}

function listFields(w) {
    return `<label>条目（每行一条，最多保留 5 条）<textarea rows="5" data-wg-field="items">${esc((w.items || []).join('\n'))}</textarea></label>`;
}

function statBlockFields(w) {
    const rows = (w.stats || []).map(s => statRowHtml(s.name, s.value)).join('');
    const hints = Object.entries(w.valueHints || {}).map(([k, v]) => `${k}=${v}`).join('\n');
    return `<div class="mari-wg-ed-stats">${rows}</div>
                <button type="button" data-wg-ed-addstat="1">+ 增加一行</button>
                <label>可选值提示（每行：名称=选项1 | 选项2，可留空）<textarea rows="3" data-wg-field="valueHints" placeholder="stage=陌生 | 暧昧 | 亲近">${esc(hints)}</textarea></label>`;
}

function inventoryFields(w) {
    const contents = (w.contents || []).map(c => `${c.name} | ${c.quantity > 1 ? c.quantity : 1} | ${c.slot || ''}`).join('\n');
    return `<label>格子数（1~16）<input type="number" min="1" max="16" data-wg-field="slots" value="${esc(w.slots ?? 8)}"></label>
                <label>分类（逗号分隔，如 随身, 衣柜）<input type="text" data-wg-field="categories" value="${esc((w.categories || []).join(', '))}"></label>
                <label>物品（每行：名称 | 数量 | 分类）<textarea rows="5" data-wg-field="contents">${esc(contents)}</textarea></label>`;
}

function homemapFields(w, ctx) {
    const settings = (ctx && ctx.settings) || {};
    const cfgRaw = w.homeMapConfig != null ? w.homeMapConfig : (settings.hudHomeMapConfig || '');
    const cfgShown = String(cfgRaw || '').trim() ? cfgRaw : defaultHudHomeMapJson();
    return `<div class="mari-hint">HUD 家庭户型图会显示在左上角地图区：墙上半景房间（门缝 / 磨砂 / 半开 / 半帘）、漏字听感、沙发/床/台面遮挡、同屋多人动作抖动，并支持随时点房间「插入剧情」。下面框里显示的就是当前生效的户型 JSON：没改过时直接显示内置默认配置，可以在它上面改房间名 / 坐标 / 关键词 / 漏音 sound / effects / storyInject，改完点保存即可；想恢复默认点「填入默认户型 JSON」。同房声学与遮挡也在同一份 JSON 里配置：<code>emitters</code>（电视等声源：房间 / 开关 / 音量 / 掩蔽系数）、<code>effects.speech</code>（普通 / 轻声 / 耳语 / 贴耳 / 大声的基础清晰度）、<code>effects.speechKeywords</code>（识别小声 / 耳语 / 喊的触发词）、<code>occluders</code>（沙发 / 毛毯 / 磨砂玻璃等的遮挡部位、等级 visClarity 与文案，可用 rx/ry/rw/rh 调遮挡物在房间内的位置大小）。新增：<code>visibility</code>（只显示上下文出现过的房间：mode=context/all、recentMessages、是否含在场/移动/窥视房间）、每个房间的 <code>ntrPoints</code> 与 <code>bystanderPoints</code>（NTR 点 / 第三者站位点，rx/ry 0~1）、<code>pairPoses</code>（双人姿势表：id / label / mode=stand|sit|lie|kneel|wall / ax,ay,bx,by 站位，可自行加条目）。</div>
                <label>户型 JSON 配置（当前生效内容；可直接改）
                    <textarea data-wg-field="homeMapConfig" rows="14" spellcheck="false" style="font-family:ui-monospace,Consolas,monospace;font-size:12px;white-space:pre">${esc(cfgShown)}</textarea></label>
                <div><button type="button" data-wg-ed-fillmap="1">填入默认户型 JSON</button></div>
                <div class="mari-hm-peep-editor" data-hm-peep-editor="1">
                    <div class="mari-hm-peep-title"><b>👁 窥视点 / 门缝悬停提示（直接编辑）</b><span>悬停地图上的 ◉ 时显示的文案；保存后立即生效</span></div>
                    ${hmPeepEditorHtml(cfgShown)}
                </div>`;
}

function nodemapFields() {
    return `<div class="mari-hint">节点地图显示在当前会话左上角：节点来自当前区域的 <code>active.map</code>（主持人用 [map_update] 增补/连接地点），支持「锁定地图 / 再生成一张地图 / 缩放」。按住地图标题「🗺 地图名」可以把整个节点地图控件拖到任意位置。它的提示词也在下面，可改让主持人怎么补地点。</div>`;
}

function rulesFields(w, ctx) {
    const state = (ctx && ctx.state) || null;
    const scope = (ctx && ctx.scope) || 'chat';
    const rcRaw = w.ruleConfig != null ? w.ruleConfig : ((w.config && w.config.ruleConfig) || '');
    const isGameMode = !!(state && state.mode === 'game');
    const rcShown = String(rcRaw || '').trim() ? rcRaw : (isGameMode ? hostRuleExampleJson() : defaultRuleConfigJson());
    const maps = ((state && state.hud && state.hud.widgets) || []).filter(x => x && x.type === 'homemap');
    const pickedMapId = String(w.mapWidgetId != null ? w.mapWidgetId : ((w.config && w.config.mapWidgetId) || '')).trim();
    const mapPicker = scope === 'preset'
        ? `<div class="mari-hint">预置库只保存规则模板；具体作用地图在创建会话后的「当前会话的 HUD 控件」里逐会话绑定。</div>`
        : isGameMode
            ? (maps.length
                ? `<div class="mari-wg-ed-grid"><label>作用地图（可选；主持模式只执行 narrate / set_widget，地图动作仅切回扮演模式时生效）
                            <select data-wg-field="mapWidgetId">
                                <option value="" ${!pickedMapId ? 'selected' : ''}>不绑定（主持模式可留空）</option>
                                ${maps.map(m => `<option value="${esc(m.id)}" ${pickedMapId === String(m.id) ? 'selected' : ''}>${esc((m.icon || '🏠') + ' ' + (m.label || m.id))}（${esc(m.id)}）</option>`).join('')}
                            </select></label></div>`
                : `<div class="mari-hint">当前是主持模式：只有一个主持人模型，事件规则只执行 <b>narrate</b>（把事件提示塞进主持人下一轮）和 <b>set_widget</b>；不需要家庭户型图，地图移动 / 门缝窥视 / 角色主动回复只在扮演模式执行。</div>`)
            : (maps.length
                ? `<div class="mari-wg-ed-grid"><label>作用地图（角色移动 / 门缝窥视依赖它；只能选当前会话已有的家庭户型图）
                            <select data-wg-field="mapWidgetId">
                                <option value="" ${!pickedMapId ? 'selected' : ''}>自动（当前会话第一张家庭户型图）</option>
                                ${maps.map(m => `<option value="${esc(m.id)}" ${pickedMapId === String(m.id) ? 'selected' : ''}>${esc((m.icon || '🏠') + ' ' + (m.label || m.id))}（${esc(m.id)}）</option>`).join('')}
                            </select></label></div>`
                : `<div class="mari-hint" style="color:#ff9a9a">当前会话没有 HUD 家庭户型图控件：事件规则的移动 / 门缝窥视动作无法生效，也无法保存。请先添加「🏠 家庭户型图」控件。</div>`);
    const modeHint = isGameMode
        ? '当前是 <b>主持模式</b>：只执行 <b>narrate</b>（事件提示，下一轮由主持人自然演出，不自动续写）和 <b>set_widget</b>；地图移动、门缝窥视与 character_reply 会被忽略。'
        : '当前是 <b>扮演模式</b>：支持全部动作——move_to_peep / move_to_room / set_widget / narrate / character_reply（绑定角色主动回复，auto 可自动续写一回合）。';
    return `${mapPicker}<div class="mari-hint">事件规则插件（阈值触发器）在游戏 HUD 上显示 ⚡ 图标、当前值 / 阈值进度和是否已触发；后台按配置执行动作。规则流程：<b>when</b> 值满足条件 → <b>who</b> 目标是谁 → <b>actions</b> 做什么。${modeHint}<br>控件、角色、房间、窥视点全部在下面 JSON 里改；默认内容：${isGameMode ? '主持模式阈值提示示例（narrate 事件提示）' : '内置门缝窥视规则（警惕值/暴露风险 ≥ 70 → 最近角色到门口窥视）'}。</div>
                <label>事件规则 JSON 配置（当前生效内容；可直接改）
                    <textarea data-wg-field="ruleConfig" rows="16" spellcheck="false" style="font-family:ui-monospace,Consolas,monospace;font-size:12px;white-space:pre">${esc(rcShown)}</textarea></label>
                <div style="display:flex;gap:6px;flex-wrap:wrap">
                    <button type="button" data-wg-ed-fillrules="1" title="${isGameMode ? '主持模式：阈值到点只给主持人塞事件提示（narrate）' : '扮演模式的门缝窥视规则'}" >${isGameMode ? '填入主持模式阈值提示规则 JSON' : '填入默认门缝窥视规则 JSON'}</button>
                    ${isGameMode ? '' : `<button type="button" data-wg-ed-addreply="1" title="只在扮演模式生效">追加发送触发器示例规则（仅扮演模式生效）</button>`}
                </div>`;
}

function pairstageFields(w) {
    const curPose = String(w.pose || DEFAULT_PAIR_CFG.pose);
    const curLabel = w.poseLabel || pairPoseName(curPose) || curPose;
    return `<div class="mari-hint">简易 2D 双人姿势舞台：纯本地 Canvas 画的简笔小人，不加载 VRM / 模型，体积很小。会像家庭户型图一样常驻左上角地图区，可拖动、点 ⛶ 放大，底部下拉随时换姿势。选「双人运动」里的姿势会自动循环播放动作。</div>
                <label>角色 A 名字（左侧蓝衣）<input type="text" data-wg-field="actorA" value="${esc(w.actorA || '')}" placeholder="例如：峰儿"></label>
                <label>角色 B 名字（右侧粉衣）<input type="text" data-wg-field="actorB" value="${esc(w.actorB || '')}" placeholder="例如：王秀兰"></label>
                <label>姿势 / 动作<select data-wg-field="pose">${pairPoseOptionsHtml(curPose, curLabel)}</select></label>`;
}

function scheduleFields(w, ctx) {
    const scope = (ctx && ctx.scope) || 'chat';
    const isNew = !!(ctx && ctx.isNew);
    const scRaw = w.scheduleConfig != null ? w.scheduleConfig : ((w.config && w.config.scheduleConfig) || '');
    const scShown = String(scRaw || '').trim() ? scRaw : scheduleDefaultConfigJson();
    const genRaw = String((ctx && ctx.settings && ctx.settings.scheduleGenPrompt) || '');
    const genShown = genRaw.trim() ? genRaw : SCHEDULE_GEN_DEFAULT_PROMPT;
    return `<div class="mari-hint">多角色作息 · 动静调度台：24 小时时间轴上每个角色一条彩色作息轨，每个时间块设置房间 / 动作 / 动静值（0~100）/ 门状态 / 是否反锁 / 备注。程序按当前游戏时间算出每个角色应在位置、当前动静与下一段事件，并自动注入提示词；角色位置会按日程跟随（只在上—时段也在日程位置时自动换房），剧情把人带到别处则记为「位置偏差」而不是瞬移。点下面「打开图形时间轴」可拖拽时间块、拉伸时长、双击空白轨道新增时段；展开面板里还能实时预览最终提示词。</div>
                <div style="display:flex;gap:6px;flex-wrap:wrap">
                    ${scope === 'preset' || isNew ? '' : `<button type="button" data-wg-ed-openschedule="1">🕒 打开图形时间轴（先保存本页修改）</button>`}
                    <button type="button" data-wg-ed-fillschedule="1">填入默认作息 JSON（角色自动对应当前会话）</button>
                </div>
                <label>作息 JSON 配置（角色轨 / 时间块 / 推进设置；也可在图形时间轴里改）
                    <textarea data-wg-field="scheduleConfig" rows="14" spellcheck="false" style="font-family:ui-monospace,Consolas,monospace;font-size:12px;white-space:pre">${esc(scShown)}</textarea></label>
                <label>🕒 作息调度台 · AI 生成作息提示词（已填入当前生效模板，可直接在这里改并随控件保存落盘；清空则回退内置默认。可用占位符：<code>{{world}}</code> <code>{{player}}</code> <code>{{characters}}</code> <code>{{map_label}}</code> <code>{{rooms}}</code> <code>{{current_time}}</code> <code>{{existing_schedule}}</code> <code>{{extra}}</code> <code>{{language}}</code>）
                    <textarea data-schedule-gen-prompt rows="10" spellcheck="false">${esc(genShown)}</textarea></label>`;
}

/** 类型 → editorFields(w, ctx) 渲染函数；builtin.js 里逐个挂到类型定义上 */
export const editorFieldRenderers = {
    stat_block: statBlockFields,
    progress_bar: meterFields,
    gauge: meterFields,
    relationship_meter: meterFields,
    counter: counterFields,
    timer: timerFields,
    list: listFields,
    inventory_grid: inventoryFields,
    homemap: homemapFields,
    nodemap: nodemapFields,
    rules: rulesFields,
    pairstage: pairstageFields,
    schedule: scheduleFields,
};
