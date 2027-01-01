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
import { defaultHudHomeMapJson, parseHudHomeMapConfig, modularizeHudHomeMap } from '../hudmap.js';
import { VRM_MODEL_OPTIONS } from '../hudmap/map3d-data.js';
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
        if (obj && typeof obj === 'object') {
            if (Array.isArray(obj.houses) && obj.houses.length) {
                return parseHudHomeMapConfig(obj, { contextText: '', fallbackHouseId: obj.editorHouseId || obj.activeHouseId });
            }
            if (Array.isArray(obj.rooms)) {
                if (!obj.rooms.length) return obj;
                return parseHudHomeMapConfig(obj, { contextText: '', fallbackHouseId: obj.editorHouseId || obj.activeHouseId });
            }
        }
    } catch (_) { /* ignore */ }
    try { return parseHudHomeMapConfig(null); } catch (_) { return { rooms: [], peepPoints: [] }; }
}
function hmRawConfigObj(text) {
    let obj = null;
    try { obj = JSON.parse(String(text || '')); } catch (_) { obj = null; }
    if (obj && typeof obj === 'object' && Array.isArray(obj.houses) && obj.houses.length) return obj;
    return modularizeHudHomeMap(hmParseConfigText(text));
}
function hmActiveHouseOfObj(obj) {
    if (!obj || typeof obj !== 'object') return null;
    if (Array.isArray(obj.houses) && obj.houses.length) {
        const id = String(obj.editorHouseId || obj.activeHouseId || '').trim();
        return obj.houses.find(h => h && String(h.id) === id)
            || obj.houses.find(h => h && h.default)
            || obj.houses[0];
    }
    return obj;
}
export function hmModularConfigTextFromRaw(rawText) {
    return JSON.stringify(modularizeHudHomeMap(hmParseConfigText(rawText)), null, 2);
}
export function hmAddPeepPointText(cfgText) {
    const obj = hmRawConfigObj(cfgText);
    const flat = hmParseConfigText(cfgText);
    const house = hmActiveHouseOfObj(obj);
    if (!house) return cfgText;
    if (!Array.isArray(house.peepPoints)) house.peepPoints = [];
    const rooms = Array.isArray(flat.rooms) ? flat.rooms : [];
    const from = (rooms[0] && rooms[0].id) || '';
    const to = (rooms[1] && rooms[1].id) || from;
    let id = `peep_${Date.now().toString(36)}`, n = 2;
    while (house.peepPoints.some(p => p && String(p.id || '') === id)) id = `peep_${Date.now().toString(36)}_${n++}`;
    house.peepPoints.push({ id, name: '新窥视点', from, to, via: '门缝', level: 'partial', parts: [], visible: '', clarity: 0.5, sound: '', x: 0, y: 0 });
    return JSON.stringify(obj, null, 2);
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
    const house = hmActiveHouseOfObj(obj);
    if (house) house.peepPoints = hmReadPeepRows(body);
    else obj.peepPoints = hmReadPeepRows(body);
    return JSON.stringify(obj, null, 2);
}
export function hmSyncPeepTextarea(body) {
    const ta = body && body.querySelector('[data-wg-field="homeMapConfig"]');
    if (!ta) return;
    let obj = null;
    try { obj = JSON.parse(String(ta.value || '')); } catch (_) { obj = null; }
    if (!obj || typeof obj !== 'object') return;
    try {
        const house = hmActiveHouseOfObj(obj);
        if (house) house.peepPoints = hmReadPeepRows(body);
        else obj.peepPoints = hmReadPeepRows(body);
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

// ── 地图台 3D / 小人设置（VRM 模型映射 + 简易/VRM 切换）──
const HM3D_DEFAULT_RESOURCE = 'http://127.0.0.1:8760';

function hmMap3dCharacterNames(cfgObj, state) {
    const names = [];
    const push = n => { const s = String(n || '').trim(); if (s && !names.includes(s)) names.push(s); };
    const st = state || {};
    push(st.playerName);
    for (const c of ((st.hud && Array.isArray(st.hud.chars)) ? st.hud.chars : [])) push(c && c.name);
    const models = cfgObj && cfgObj.map3d && cfgObj.map3d.models;
    if (models && typeof models === 'object') for (const k of Object.keys(models)) push(k);
    if (!names.length) push('我');
    return names;
}
function hmModelOptionsHtml(selected, allowAuto) {
    const sel = String(selected || '').trim();
    const opts = [];
    if (allowAuto) opts.push(`<option value="">自动分配（尽量各不相同）</option>`);
    if (sel && !VRM_MODEL_OPTIONS.some(o => o.file === sel)) opts.push(`<option value="${esc(sel)}" selected>${esc(sel)}（自定义/服务端已有）</option>`);
    for (const o of VRM_MODEL_OPTIONS) opts.push(`<option value="${esc(o.file)}"${o.file === sel ? ' selected' : ''}>${esc(o.label)}</option>`);
    return opts.join('');
}
export function hmMap3dModelRowHtml(name, model, removable = false) {
    return `<div class="mari-hm3d-model-row" data-hm3d-model-row="1">
        <input type="text" data-hm3d-model-name="1" value="${esc(name || '')}" placeholder="角色名">
        <select data-hm3d-model="1">${hmModelOptionsHtml(model, true)}</select>
        ${removable ? '<button type="button" data-hm3d-model-del="1" title="删掉这一行">✕</button>' : ''}
    </div>`;
}
export function hmMap3dEditorHtml(cfgText, state) {
    const obj = hmParseConfigText(cfgText);
    const m3 = (obj && obj.map3d && typeof obj.map3d === 'object') ? obj.map3d : {};
    const enabled = m3.enabled !== false;
    const avatarMode = m3.avatarMode === 'simple' ? 'simple' : 'vrm';
    const mode = !enabled ? '2d' : (avatarMode === 'simple' ? '3d-simple' : '3d-vrm');
    const resourceBase = String(m3.resourceBase != null ? m3.resourceBase : HM3D_DEFAULT_RESOURCE);
    const defaultModel = String(m3.defaultModel || '');
    const mainAvatars = m3.mainAvatars !== false;
    const supportAvatars = m3.supportAvatars === true || (m3.supportAvatars === undefined && m3.mainHostOnly === false);
    const wallHeight = Number.isFinite(Number(m3.wallHeight)) ? Number(m3.wallHeight) : 1.42;
    const models = (m3.models && typeof m3.models === 'object') ? m3.models : {};
    const names = hmMap3dCharacterNames(obj, state);
    const rows = names.map(n => hmMap3dModelRowHtml(n, models[n] || '', false)).join('');
    const defObj = hmParseConfigText(defaultHudHomeMapJson());
    const pairAuto = (m3.pairAuto && typeof m3.pairAuto === 'object' && !Array.isArray(m3.pairAuto))
        ? m3.pairAuto : ((defObj.map3d && defObj.map3d.pairAuto) || {});
    const pairAutoJson = JSON.stringify(pairAuto, null, 2);
    const stageCfg = (m3.stage && typeof m3.stage === 'object' && !Array.isArray(m3.stage))
        ? m3.stage : ((defObj.map3d && defObj.map3d.stage) || {});
    const stageJson = JSON.stringify(stageCfg, null, 2);
    const playbackCfg = (m3.playback && typeof m3.playback === 'object' && !Array.isArray(m3.playback))
        ? m3.playback : ((defObj.map3d && defObj.map3d.playback) || {});
    const playbackJson = JSON.stringify(playbackCfg, null, 2);
    const idleAction = String(m3.idleAction || 'idle_loop.vrma');
    return `<div class="mari-hm-peep-title"><b>🧍 地图台 3D / 小人（主 / 副主持人可分别选择是否配小人）</b><span>改完点保存立即生效；旧的 2D 户型图仍保留作回退</span></div>
        <label>地图台形态
            <select data-hm3d="mode">
                <option value="2d"${mode === '2d' ? ' selected' : ''}>2D 户型图（原版 SVG）</option>
                <option value="3d-simple"${mode === '3d-simple' ? ' selected' : ''}>3D 地图台 · 简易积木小人（秒开，不加载模型）</option>
                <option value="3d-vrm"${mode === '3d-vrm' ? ' selected' : ''}>3D 地图台 · VRM 小人 + VRMA 待机动作</option>
            </select>
        </label>
        <label>待机动作 VRMA 文件名（资源服务 /models/vrm/ 下）
            <input type="text" data-hm3d="idleAction" value="${esc(idleAction)}" placeholder="idle_loop.vrma">
        </label>
        <label class="mari-wg-ed-check"><input type="checkbox" data-hm3d="autoResource"${m3.autoResource !== false ? ' checked' : ''}> 自动连接言渊台 3D 资源服务（推荐，开启后一般不用手动填地址）</label>
        <label>VRM 资源服务地址（yanyuantai-3d）
            <input type="text" data-hm3d="resourceBase" value="${esc(resourceBase)}" placeholder="${esc(HM3D_DEFAULT_RESOURCE)}"><div class="mari-hint" style="margin-top:4px">言渊台自带的 3D 资源服务（插件 <code>yanyuantai-3d-res</code>，端口 8760），不依赖其它插件：把资源包（含 <code>models</code> 文件夹）放到手机存储根目录的 <code>yanyuantai-3d</code> 文件夹（旧名 <code>house-state-3d</code> 也能识别），跑过 <code>install.sh</code> 后重启一次酒馆，插件会自动拉起资源服务并在这里自动找到它。需要连接另一台电脑/服务器时，把上方「自动连接」关掉或在框里直接填它的地址（如 <code>http://192.168.1.10:8760</code>）。</div>
        </label>
        <label class="mari-wg-ed-check"><input type="checkbox" data-hm3d="mainAvatars"${mainAvatars ? ' checked' : ''}> 给主主持人名下角色配 3D 小人</label>
        <label class="mari-wg-ed-check"><input type="checkbox" data-hm3d="supportAvatars"${supportAvatars ? ' checked' : ''}> 副主持人名下角色也配 3D 小人（配角阵营角色上台；偷看中的旁观者仍不上台）</label>
        <label>未指定模型的角色统一用
            <select data-hm3d="defaultModel">${hmModelOptionsHtml(defaultModel, true)}</select>
        </label>
        <label>3D 剖面墙高（米，0.8–2.6）
            <input type="number" step="0.02" min="0.8" max="2.6" data-hm3d="wallHeight" value="${esc(wallHeight)}">
        </label>
        <div class="mari-hm3d-model-list" data-hm3d-model-list="1">
            <div class="mari-hm3d-model-title"><b>角色 → VRM 模型</b><span>留空 = 自动按登场顺序分配不同模型；可点下面按钮给还没登场的角色预先指定</span></div>
            ${rows}
        </div>
        <div><button type="button" data-hm3d-model-add="1">+ 给角色指定 VRM 模型</button></div>
        <details class="mari-hm3d-adv">
        <summary>高级：双人动作自动触发 / 舞台调度 / 场景播放链规则（默认收起，点开可改）</summary>
        <label>VRM 双人动作自动触发（pairAuto：enabled、poseActions 场景姿势→动作 key、scenePick 场景合适随机抽双人位 {enabled, poses, rooms, anchorTypes, poseFilters, poseExcludes, excludeKeywords, chatKeywords 聊天豁免词, avoidRecent}、rules 关键词规则 [{action,keywords,room,pose}]、roles 角色→f/m、maleModels、allowExplicitKey、allowCatalogMatch）
            <textarea rows="10" data-hm3d="pairAuto" spellcheck="false">${esc(pairAutoJson)}</textarea>
        </label>
        <div class="mari-hint">舞台调度（stage：enabled、autoInfer、prompt 舞台标签提示词、anchors 按房间 scene/房间 id 配置交互锚点 [{id,label,type,rx,ry,face,capacity,poses,keywords}]）。模型用 <code>[stage: who="角色名", room="房间名", at="沙发", pose="sit_close", with="搭档", cover="毛毯", act="动作"]</code> 输出意图；程序按锚点映射成真实站位、移动过渡和双人动作。</div>
        <label>舞台调度（stage JSON：enabled、autoInfer、prompt → 模型 [stage: …] 提示词、anchors 房间交互锚点）
            <textarea rows="12" data-hm3d="stage" spellcheck="false">${esc(stageJson)}</textarea>
        </label>
        <div class="mari-hint">场景播放链（playback JSON：enabled、autoPlayOnReply 每轮生成完自动开演、sentenceSplit 旁白按句拆拍、inferMoves 旁白自动推断走位、pronouns 人称代词→角色名如「她/他/你/爸」、actionRules 关键词→单人动作、stateRules 关键词→底姿势、moveVerbs 移动动词、moveRules 指定谁往哪走、placeRules 物件→房间、expressionActions 台词情绪→动作、timing 各拍时长、<b>loopSoloActions 本拍内循环动作池</b>、<b>stageCamera 舞台近景镜头参数</b>：enabled 点播放时推近景、defaultMode 默认机位 auto/closeup/pair/room/fp、smooth 平滑度、hideOtherRoomTags 隐藏别屋名牌、closeup/pair/room 各自的 dist 距离、height 相机高度、lookHeight 注视高度、yawDeg 偏角、closeup.faceToFaceYawDeg 两人近距离聊天时特写的侧拍偏角、fov 视野角）。舞台剧场里逐条手改的分镜会自动按轮次保存在本浏览器，点「恢复自动分镜」清除。</div>
        <label>场景播放链（playback JSON：播放分镜拆句、动作规则、走位规则与节奏）
            <textarea rows="16" data-hm3d="playback" spellcheck="false">${esc(playbackJson)}</textarea>
        </label>
        </details>
        <div class="mari-hint">双人动作资源：把成对 VRMA 放到资源服务 <code>models/vrm/actions/pair/</code> 和 <code>models/vrm/actions/pair_ostim/</code>。动作 key 可直接写场景文字里（如 <code>pair_khs_f_n27</code>），也可以填在 poseActions / rules 里；同房两人命中双人位后自动换成成对动作并共享同一站位，其余角色保持待机。</div>`;
}
export function hmReadMap3dFields(body) {
    const box = body && body.querySelector('[data-hm3d-editor]');
    if (!box) return null;
    const val = k => { const el = box.querySelector(`[data-hm3d="${k}"]`); return el ? String(el.value || '').trim() : ''; };
    const mode = val('mode') || '3d-vrm';
    const models = {};
    box.querySelectorAll('[data-hm3d-model-row]').forEach(row => {
        const nameEl = row.querySelector('[data-hm3d-model-name]');
        const sel = row.querySelector('[data-hm3d-model]');
        const name = nameEl ? String(nameEl.value || '').trim() : '';
        const file = sel ? String(sel.value || '').trim() : '';
        if (name && file) models[name] = file;
    });
    const wh = Number(val('wallHeight'));
    let pairAuto;
    const paRaw = val('pairAuto');
    if (paRaw) {
        try {
            const parsed = JSON.parse(paRaw);
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) pairAuto = parsed;
        } catch (_) { pairAuto = undefined; /* 语法错误时保留原配置，避免保存时被静默重置 */ }
    }
    let stageCfg;
    const stRaw = val('stage');
    if (stRaw) {
        try {
            const parsed = JSON.parse(stRaw);
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) stageCfg = parsed;
        } catch (_) { stageCfg = undefined; }
    }
    let playbackCfg;
    const pbRaw = val('playback');
    if (pbRaw) {
        try {
            const parsed = JSON.parse(pbRaw);
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) playbackCfg = parsed;
        } catch (_) { playbackCfg = undefined; }
    }
    return {
        enabled: mode !== '2d',
        avatarMode: mode === '3d-simple' ? 'simple' : 'vrm',
        resourceBase: (() => { const v = val('resourceBase'); return (!v || v === 'http://127.0.0.1:8752') ? HM3D_DEFAULT_RESOURCE : v; })(),
        autoResource: (() => { const el = box.querySelector('[data-hm3d="autoResource"]'); return el ? !!el.checked : true; })(),
        models,
        defaultModel: val('defaultModel'),
        idleAction: val('idleAction') || 'idle_loop.vrma',
        mainAvatars: (() => { const el = box.querySelector('[data-hm3d="mainAvatars"]'); return el ? !!el.checked : true; })(),
        supportAvatars: (() => { const el = box.querySelector('[data-hm3d="supportAvatars"]'); return el ? !!el.checked : false; })(),
        wallHeight: Number.isFinite(wh) ? Math.max(0.8, Math.min(2.6, wh)) : 1.42,
        pairAuto,
        stage: stageCfg,
        playback: playbackCfg,
    };
}
export function hmApplyMap3dFields(cfgText, body) {
    const fields = hmReadMap3dFields(body);
    if (!fields) return cfgText;
    let obj = null;
    try { obj = JSON.parse(String(cfgText || '')); } catch (_) { return cfgText; }
    if (!obj || typeof obj !== 'object') return cfgText;
    const oldMap3d = obj.map3d && typeof obj.map3d === 'object' && !Array.isArray(obj.map3d) ? obj.map3d : {};
    const next = { ...fields };
    if (next.pairAuto === undefined) {
        if (oldMap3d.pairAuto !== undefined) next.pairAuto = oldMap3d.pairAuto;
        else delete next.pairAuto;
    }
    if (next.stage === undefined) {
        if (oldMap3d.stage !== undefined) next.stage = oldMap3d.stage;
        else delete next.stage;
    }
    if (next.playback === undefined) {
        if (oldMap3d.playback !== undefined) next.playback = oldMap3d.playback;
        else delete next.playback;
    }
    obj.map3d = next;
    return JSON.stringify(obj, null, 2);
}
export function hmSyncMap3dTextarea(body) {
    const ta = body && body.querySelector('[data-wg-field="homeMapConfig"]');
    if (!ta) return;
    const next = hmApplyMap3dFields(ta.value, body);
    if (next !== ta.value) ta.value = next;
}
export function hmSyncMap3dFromTextarea(body, state) {
    const ta = body && body.querySelector('[data-wg-field="homeMapConfig"]');
    const box = body && body.querySelector('[data-hm3d-editor]');
    if (!ta || !box) return;
    let obj = null;
    try { obj = JSON.parse(String(ta.value || '')); } catch (_) { obj = null; }
    if (!obj || typeof obj !== 'object') return;
    box.innerHTML = hmMap3dEditorHtml(ta.value, state || null);
}

// ── 模块化地图编辑器：房间配件池 + 多套房子拼装（替代大 JSON 主编辑） ──
const HM_SCENE_OPTIONS = [
    ['living', '客厅'], ['parents', '主卧'], ['mine', '次卧 / 我的房间'], ['bedroom', '卧室'],
    ['kitchen', '厨房'], ['dining', '餐厅'], ['bath', '浴室'], ['toilet', '厕所'],
    ['study', '书房'], ['balcony', '阳台'], ['hall', '走廊'], ['stairs', '楼梯间'],
    ['storage', '杂物间'], ['entry', '玄关'], ['outside', '室外 / 楼下'], ['other', '其他'],
];
const HM_PRIVACY_OPTIONS = [
    ['open', '开放（一眼看全）'], ['half', '半开 / 半帘'], ['ajar', '门虚掩'],
    ['frosted', '磨砂遮挡'], ['closed', '关门'],
];
function hmNumVal(v) { return (v == null || v === '' || !Number.isFinite(Number(v))) ? '' : String(Number(v)); }
function hmHouseRowHtml(h, activeId, isDefault) {
    const id = esc(h.id || '');
    const active = String(h.id) === String(activeId);
    return `<div class="mari-hm-house-row${active ? ' is-active' : ''}" data-hm-house-row="1" data-house-id="${id}">
        <button type="button" class="mari-hm-house-edit${active ? ' primary' : ''}" data-hm-house-edit="${id}" title="切换到这套房子编辑">${active ? '✎ 正在编辑' : '编辑'}</button>
        <input type="text" data-hm-house="name" value="${esc(h.name || '')}" placeholder="房子名（上下文提到它会切到这套）">
        <input type="text" data-hm-house="keywords" value="${esc((h.keywords || []).join('、'))}" placeholder="别名 / 触发词（逗号分隔，如：老宅、乡下家）">
        <label class="mari-wg-ed-check" title="上下文没提到任何房子时，默认拼装这套"><input type="checkbox" data-hm-house="default"${isDefault ? ' checked' : ''}> 默认</label>
        <button type="button" data-hm-house-del="${id}" title="删掉这套房子">✕</button>
    </div>`;
}
function hmPlaceRowHtml(pl, i, parts) {
    const pid = esc(pl.id || '');
    const partId = String(pl.part || '');
    const opts = parts.map(p => `<option value="${esc(p.id)}"${String(p.id) === partId ? ' selected' : ''}>${esc(p.name || p.id)}（${esc(p.id)}）</option>`).join('');
    const extraOpt = partId && !parts.some(p => String(p.id) === partId) ? `<option value="${esc(partId)}" selected>${esc(partId)}（配件不存在）</option>` : '';
    const floors = [1, 2, 3].map(f => `<option value="${f}"${Number(pl.floor || 1) === f ? ' selected' : ''}>${f}楼</option>`).join('');
    return `<div class="mari-hm-place-row" data-hm-place-row="1" data-place-id="${pid}">
        <b class="mari-hm-place-no">${i + 1}</b>
        <select data-hm-place="part" title="选房间配件（配件含名称/场景/隐私/关键词/漏音，可复用）">${opts}${extraOpt}</select>
        <input type="text" data-hm-place="name" value="${esc(pl.name || '')}" placeholder="房间名（留空用配件名）">
        <input type="number" step="1" data-hm-place="x" value="${esc(hmNumVal(pl.x))}" placeholder="X" title="2D 户型 X 坐标（画布 800 宽；留空自动排版）">
        <input type="number" step="1" data-hm-place="y" value="${esc(hmNumVal(pl.y))}" placeholder="Y" title="2D 户型 Y 坐标（留空自动排版）">
        <input type="number" step="1" data-hm-place="w" value="${esc(hmNumVal(pl.w))}" placeholder="宽" title="房间宽（留空自动）">
        <input type="number" step="1" data-hm-place="h" value="${esc(hmNumVal(pl.h))}" placeholder="高" title="房间高（留空自动）">
        <select data-hm-place="floor" title="楼层">${floors}</select>
        <button type="button" data-hm-place-del="1" title="从这套房子里移除这间房（不删配件）">移除</button>
    </div>`;
}
function hmPartRowHtml(p) {
    const sceneOpts = HM_SCENE_OPTIONS.map(([v, l]) => `<option value="${esc(v)}"${v === String(p.scene || '') ? ' selected' : ''}>${esc(l)}</option>`).join('');
    const privOpts = HM_PRIVACY_OPTIONS.map(([v, l]) => `<option value="${esc(v)}"${v === String(p.privacy || 'open') ? ' selected' : ''}>${esc(l)}</option>`).join('');
    return `<div class="mari-hm-part-row" data-hm-part-row="1" data-part-id="${esc(p.id || '')}">
        <div class="mari-hm-part-head"><b>🧩 ${esc(p.name || p.id)}</b><span class="mari-hint">配件 ID：${esc(p.id)}</span>
            <button type="button" data-hm-part-del="1" title="删掉这个配件（没房子用才能删）">✕ 删除配件</button></div>
        <div class="mari-hm-part-grid">
            <label>配件名<input type="text" data-hm-part="name" value="${esc(p.name || '')}" placeholder="例如：厨房"></label>
            <label>场景类型<select data-hm-part="scene">${sceneOpts}</select></label>
            <label>隐私 / 门状态<select data-hm-part="privacy">${privOpts}</select></label>
            <label>关键词（识别上下文 / 角色移动）<input type="text" data-hm-part="keywords" value="${esc((p.keywords || []).join('、'))}" placeholder="厨房、灶台、冰箱"></label>
            <label>窥视/半景描述<input type="text" data-hm-part="peek" value="${esc(p.peek || '')}" placeholder="推拉门半开，只看得见灶台"></label>
            <label>漏音 / 环境声<input type="text" data-hm-part="sound" value="${esc(p.sound || '')}" placeholder="滋啦…炒菜"></label>
        </div>
    </div>`;
}
export function hmModularEditorHtml(cfgText) {
    const obj = hmRawConfigObj(cfgText);
    const parts = Array.isArray(obj.roomParts) ? obj.roomParts : [];
    const houses = Array.isArray(obj.houses) ? obj.houses : [];
    const editorId = String(obj.editorHouseId || '').trim();
    const active = houses.find(h => h && String(h.id) === editorId) || houses.find(h => h && h.default) || houses[0] || { id: '', name: '', rooms: [] };
    const activeId = active.id || '';
    const rooms = Array.isArray(active.rooms) ? active.rooms : [];
    return `<div class="mari-hm-modular" data-hm-modular="1" data-hm-active-house="${esc(activeId)}">
        <div class="mari-hm-sec-head"><b>🏠 房子拼装（上下文提到哪套就拼哪套）</b>
            <span>给每套房子写名字和别名；最近剧情里出现名字/别名就自动用那套。没提到时用勾了「默认」的那套。</span></div>
        <div class="mari-hm-house-list" data-hm-house-list="1">${houses.map(h => hmHouseRowHtml(h, activeId, !!(h.default || (!houses.some(x => x.default) && h === houses[0])))).join('')}</div>
        <div class="mari-hm-house-actions">
            <button type="button" data-hm-house-add="1">+ 新建房子（带一间新房间）</button>
            <button type="button" data-hm-house-copy="1">+ 复制当前房子</button>
            <span class="mari-hint">当前正在编辑：<b>${esc(active.name || active.id || '（还没有房子）')}</b></span>
        </div>
        <div class="mari-hm-sec-head" style="margin-top:10px"><b>🚪 「${esc(active.name || '当前房子')}」的房间摆放</b>
            <span>同一间房可在多套房里复用；点房间的「移除」只是不在这套房摆它。</span></div>
        <div class="mari-hm-place-list" data-hm-place-list="1">${rooms.length
            ? rooms.map((pl, i) => hmPlaceRowHtml(pl, i, parts)).join('')
            : '<div class="mari-hint">这套房子还没有房间，点下面「放一间新房」。</div>'}</div>
        <div><button type="button" data-hm-place-add="1">+ 放一间新房（自动建新配件并摆进来）</button></div>
        <details class="mari-hm-part-pool"${parts.length <= 8 ? ' open' : ''}>
            <summary>🧩 房间配件池（${parts.length} 个；改配件会同步到所有用到它的房子）</summary>
            <div data-hm-part-list="1">${parts.map(hmPartRowHtml).join('') || '<div class="mari-hint">还没有配件。</div>'}</div>
            <div><button type="button" data-hm-part-add="1">+ 新建房间配件（不摆进房子）</button></div>
        </details>
        <div class="mari-hm-reset-row"><button type="button" data-wg-ed-fillmap="1">恢复内置默认地图</button></div>
        <details class="mari-hm-raw-adv">
            <summary>高级：完整配置（默认收起，一般不用看；漏音/遮挡/场景舞台等仍保留在这里可改）</summary>
            <label>完整配置
                <textarea data-wg-field="homeMapConfig" rows="8" spellcheck="false" style="font-family:ui-monospace,Consolas,monospace;font-size:12px;white-space:pre">${esc(cfgText)}</textarea></label>
        </details>
    </div>`;
}
function hmReadPartRows(body) {
    return Array.from(body.querySelectorAll('[data-hm-part-row]')).map((row, i) => {
        const get = k => { const el = row.querySelector(`[data-hm-part="${k}"]`); return el ? String(el.value || '').trim() : ''; };
        const id = String(row.dataset.partId || '').trim() || `part_${Date.now().toString(36)}_${i + 1}`;
        return {
            id,
            name: get('name') || `房间${i + 1}`,
            scene: get('scene') || 'living',
            privacy: get('privacy') || 'open',
            keywords: get('keywords').split(/[,，、;；\r\n]+/).map(s => s.trim()).filter(Boolean),
            peek: get('peek'),
            sound: get('sound'),
        };
    });
}
function hmReadPlacements(body, oldRooms) {
    const oldList = Array.isArray(oldRooms) ? oldRooms : [];
    return Array.from(body.querySelectorAll('[data-hm-place-row]')).map((row, i) => {
        const get = k => { const el = row.querySelector(`[data-hm-place="${k}"]`); return el ? String(el.value || '').trim() : ''; };
        const id = String(row.dataset.placeId || '').trim() || `room_${Date.now().toString(36)}_${i + 1}`;
        const old = oldList.find(r => r && String(r.id) === id) || {};
        const out = {};
        for (const k of Object.keys(old)) {
            if (!['id', 'part', 'name', 'x', 'y', 'w', 'h', 'floor'].includes(k)) out[k] = old[k];
        }
        out.id = id;
        out.part = get('part') || old.part || id;
        const name = get('name');
        if (name) out.name = name.slice(0, 16);
        for (const k of ['x', 'y', 'w', 'h']) {
            const raw = get(k);
            if (raw !== '' && Number.isFinite(Number(raw))) out[k] = Number(raw);
        }
        const fl = Number(get('floor'));
        out.floor = Number.isFinite(fl) ? Math.min(3, Math.max(1, Math.round(fl))) : 1;
        return out;
    });
}
function hmReadHouseRows(body, oldHouses, activeId) {
    const oldList = Array.isArray(oldHouses) ? oldHouses : [];
    return Array.from(body.querySelectorAll('[data-hm-house-row]')).map((row, i) => {
        const id = String(row.dataset.houseId || '').trim() || `house_${i + 1}`;
        const old = oldList.find(h => h && String(h.id) === id) || {};
        const nameEl = row.querySelector('[data-hm-house="name"]');
        const kwEl = row.querySelector('[data-hm-house="keywords"]');
        const defEl = row.querySelector('[data-hm-house="default"]');
        const h = { ...old, id };
        h.name = String((nameEl && nameEl.value) || old.name || `房子${i + 1}`).trim().slice(0, 24) || `房子${i + 1}`;
        h.keywords = String((kwEl && kwEl.value) || '').split(/[,，、;；\r\n]+/).map(s => s.trim()).filter(Boolean).slice(0, 24);
        h.default = !!(defEl && defEl.checked);
        if (String(id) === String(activeId)) h.rooms = hmReadPlacements(body, old.rooms);
        else if (!Array.isArray(h.rooms)) h.rooms = [];
        return h;
    });
}
export function hmSyncModularTextarea(body) {
    const ta = body && body.querySelector('[data-wg-field="homeMapConfig"]');
    const mod = body && body.querySelector('[data-hm-modular]');
    if (!ta || !mod) return;
    const obj = hmRawConfigObj(ta.value);
    const activeId = String(mod.dataset.hmActiveHouse || obj.editorHouseId || '').trim();
    const oldParts = Array.isArray(obj.roomParts) ? obj.roomParts : [];
    const newParts = hmReadPartRows(body).map(p => {
        const old = oldParts.find(x => x && String(x.id) === p.id) || {};
        return { ...old, ...p };
    });
    const houses = hmReadHouseRows(body, obj.houses, activeId);
    if (newParts.length) obj.roomParts = newParts;
    if (houses.length) {
        let defSeen = false;
        for (const h of houses) {
            if (h.default && !defSeen) defSeen = true;
            else if (h.default) h.default = false;
        }
        if (!defSeen) houses[0].default = true;
        obj.houses = houses;
    }
    obj.editorHouseId = activeId || (obj.houses && obj.houses[0] && obj.houses[0].id) || '';
    ta.value = JSON.stringify(obj, null, 2);
}
export function hmRerenderModular(body) {
    const ta = body && body.querySelector('[data-wg-field="homeMapConfig"]');
    const mod = body && body.querySelector('[data-hm-modular]');
    if (!ta || !mod) return;
    const oldPool = mod.querySelector('.mari-hm-part-pool');
    const wasPoolOpen = !!(oldPool && oldPool.open);
    const tmp = document.createElement('div');
    tmp.innerHTML = hmModularEditorHtml(ta.value);
    const next = tmp.firstElementChild;
    if (next) {
        mod.replaceWith(next);
        if (wasPoolOpen) {
            const newPool = next.querySelector('.mari-hm-part-pool');
            if (newPool) newPool.open = true;
        }
    }
    hmSyncPeepEditorFromTextarea(body);
}
export function hmRerenderMapEditor(body, state) {
    hmRerenderModular(body);
    hmSyncMap3dFromTextarea(body, state || null);
}
function hmUid(prefix, used) {
    const id = `${prefix}_${Date.now().toString(36)}${Math.floor(Math.random() * 900 + 100)}`;
    if (used && used.has(id)) return hmUid(prefix, used);
    return id;
}
function hmNewPart(used, patch) {
    const id = hmUid('part', used);
    return { id, name: '新房间', scene: 'living', privacy: 'open', keywords: [], peek: '', sound: '', ...(patch || {}) };
}
/**
 * 执行模块化地图的一个操作：先同步所有局部编辑器回 JSON，再改数据并重绘。
 * 返回 { ok, message? }，失败时给提示。
 */
export function hmApplyModularAction(body, action, payload, state) {
    const ta = body && body.querySelector('[data-wg-field="homeMapConfig"]');
    if (!ta) return { ok: false, message: '没有找到地图配置' };
    hmSyncMap3dTextarea(body);
    hmSyncPeepTextarea(body);
    hmSyncModularTextarea(body);
    if (action === 'fill-default') {
        ta.value = hmModularConfigTextFromRaw(defaultHudHomeMapJson());
        hmRenderAllMapEditorSections(body, state);
        return { ok: true };
    }
    const obj = hmRawConfigObj(ta.value);
    if (!Array.isArray(obj.roomParts)) obj.roomParts = [];
    if (!Array.isArray(obj.houses)) obj.houses = [];
    const houses = obj.houses;
    let editorId = String(obj.editorHouseId || '').trim();
    if (!houses.some(h => String(h.id) === editorId)) {
        const def = houses.find(h => h && h.default) || houses[0];
        editorId = def ? String(def.id) : '';
    }
    const activeIndex = () => Math.max(0, houses.findIndex(h => String(h.id) === editorId));
    const activeHouse = () => houses[activeIndex()] || null;
    const p = payload || {};
    if (action === 'house-add') {
        const usedParts = new Set(obj.roomParts.map(x => x && x.id));
        const usedHouses = new Set(houses.map(x => x && x.id));
        const part = hmNewPart(usedParts, { name: '新房间', scene: 'living' });
        const houseId = hmUid('house', usedHouses);
        const usedRooms = new Set();
        const roomId = hmUid('room', usedRooms);
        obj.roomParts.push(part);
        houses.push({
            id: houseId, name: '新房子', keywords: [], default: houses.length === 0,
            autoDoors: true, rooms: [{ id: roomId, part: part.id, name: '新房间' }],
            doors: [], peepPoints: [], occluders: [], emitters: [],
        });
        editorId = houseId;
    } else if (action === 'house-copy') {
        const src = activeHouse();
        if (!src) return { ok: false, message: '还没有可复制的房子' };
        const usedHouses = new Set(houses.map(x => x && x.id));
        const idMap = new Map();
        const usedRooms = new Set();
        const copy = JSON.parse(JSON.stringify(src));
        copy.id = hmUid('house', usedHouses);
        copy.name = `${src.name || '房子'} 副本`.slice(0, 24);
        copy.default = false;
        copy.rooms = (Array.isArray(copy.rooms) ? copy.rooms : []).map(pl => {
            const nid = hmUid('room', usedRooms);
            if (pl.id) idMap.set(String(pl.id), nid);
            return { ...pl, id: nid };
        });
        copy.doors = (Array.isArray(copy.doors) ? copy.doors : []).map(d => ({
            ...d, a: idMap.get(String(d.a)) || d.a, b: idMap.get(String(d.b)) || d.b,
        }));
        copy.peepPoints = (Array.isArray(copy.peepPoints) ? copy.peepPoints : []).map(x => ({
            ...x, from: idMap.get(String(x.from)) || x.from, to: idMap.get(String(x.to)) || x.to,
        }));
        for (const key of ['occluders', 'emitters']) {
            copy[key] = (Array.isArray(copy[key]) ? copy[key] : []).map(x => ({
                ...x, room: idMap.get(String(x.room)) || x.room,
            }));
        }
        houses.push(copy);
        editorId = copy.id;
    } else if (action === 'house-edit') {
        const id = String(p.id || '').trim();
        if (!houses.some(h => String(h.id) === id)) return { ok: false, message: '房子不存在' };
        editorId = id;
    } else if (action === 'house-del') {
        const id = String(p.id || '').trim();
        if (houses.length <= 1) return { ok: false, message: '至少要留一套房子' };
        const idx = houses.findIndex(h => String(h.id) === id);
        if (idx < 0) return { ok: false, message: '房子不存在' };
        houses.splice(idx, 1);
        if (!houses.some(h => h.default)) houses[0].default = true;
        if (String(editorId) === id) editorId = (houses.find(h => h.default) || houses[0]).id;
    } else if (action === 'place-add') {
        const house = activeHouse();
        if (!house) return { ok: false, message: '请先新建一套房子' };
        const usedParts = new Set(obj.roomParts.map(x => x && x.id));
        const part = hmNewPart(usedParts);
        obj.roomParts.push(part);
        if (!Array.isArray(house.rooms)) house.rooms = [];
        const usedRooms = new Set(house.rooms.map(x => x && x.id));
        house.rooms.push({ id: hmUid('room', usedRooms), part: part.id, name: part.name });
    } else if (action === 'place-del') {
        const house = activeHouse();
        if (!house) return { ok: false, message: '没有正在编辑的房子' };
        const pid = String(p.placeId || '').trim();
        house.rooms = (Array.isArray(house.rooms) ? house.rooms : []).filter(pl => String(pl.id) !== pid);
    } else if (action === 'part-add') {
        const usedParts = new Set(obj.roomParts.map(x => x && x.id));
        obj.roomParts.push(hmNewPart(usedParts));
    } else if (action === 'part-del') {
        const pid = String(p.partId || '').trim();
        const usedBy = houses.find(h => (h.rooms || []).some(pl => String(pl.part) === pid));
        if (usedBy) return { ok: false, message: `这个配件正被「${usedBy.name || usedBy.id}」使用，先在那套房里移除对应房间` };
        obj.roomParts = obj.roomParts.filter(x => String(x.id) !== pid);
    } else {
        return { ok: false, message: '未知操作' };
    }
    obj.editorHouseId = editorId;
    ta.value = JSON.stringify(obj, null, 2);
    hmRerenderMapEditor(body, state);
    return { ok: true };
}
export function hmRenderAllMapEditorSections(body, state) {
    hmRerenderModular(body);
    hmSyncMap3dFromTextarea(body, state || null);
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
    const rawText = String(cfgRaw || '').trim();
    let brokenRaw = false;
    if (rawText) {
        try {
            const o = JSON.parse(rawText);
            if (!o || typeof o !== 'object' || Array.isArray(o)) brokenRaw = true;
        } catch (_) { brokenRaw = true; }
    }
    const cfgShown = hmModularConfigTextFromRaw(rawText ? cfgRaw : defaultHudHomeMapJson());
    const brokenHint = brokenRaw
        ? `<div class="mari-hint" style="color:#ffb86b;font-weight:600">⚠ 当前存档里的户型配置不是完整 JSON（旧版保存时可能被截断），下面已回退显示默认户型；重新选择地图/模型后点保存即可修复覆盖。</div>`
        : '';
    return `<div class="mari-hint">户型图改成了<b>「房间配件 + 房子」拼装</b>：先建房间配件（名字 / 场景 / 隐私 / 关键词 / 漏音），再把配件摆进不同房子；每套房子可以写名字和别名，最近剧情提到哪套就自动拼装哪套，没提到时用默认房子。主界面不再显示大段 JSON（完整配置收在最下面的「高级」里，需要时再展开）。</div>
                ${brokenHint}
                ${hmModularEditorHtml(cfgShown)}
                <div class="mari-hm-peep-editor" data-hm-peep-editor="1">
                    <div class="mari-hm-peep-title"><b>👁 窥视点 / 门缝悬停提示（直接编辑）</b><span>当前编辑的房子的窥视点；悬停地图上的 ◉ 时显示的文案，保存后立即生效</span></div>
                    ${hmPeepEditorHtml(cfgShown)}
                </div>
                <div class="mari-hm3d-editor" data-hm3d-editor="1">${hmMap3dEditorHtml(cfgShown, ctx && ctx.state)}</div>`;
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
                                <option value="" ${!pickedMapId ? 'selected' : ''}>不显式绑定（优先跟随所属父控件里的地图；主持模式可留空）</option>
                                ${maps.map(m => `<option value="${esc(m.id)}" ${pickedMapId === String(m.id) ? 'selected' : ''}>${esc((m.icon || '🏠') + ' ' + (m.label || m.id))}（${esc(m.id)}）</option>`).join('')}
                            </select></label></div>`
                : `<div class="mari-hint">当前是主持模式：只有一个主持人模型，事件规则只执行 <b>narrate</b>（把事件提示塞进主持人下一轮）和 <b>set_widget</b>；不需要家庭户型图，地图移动 / 门缝窥视 / 角色主动回复只在扮演模式执行。</div>`)
            : (maps.length
                ? `<div class="mari-wg-ed-grid"><label>作用地图（角色移动 / 门缝窥视依赖它；只能选当前会话已有的家庭户型图）
                            <select data-wg-field="mapWidgetId">
                                <option value="" ${!pickedMapId ? 'selected' : ''}>自动（所属父控件里的家庭户型图 → 当前会话第一张家庭户型图）</option>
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
