/**
 * 舞台剧场工作台（近景演绎 + 分镜时间轴可编辑）
 * - 挂在 document.body 的独立 fixed 浮层，不随地图卡片 innerHTML 重挂而丢焦点或丢草稿。
 * - 复用地图已有的 Three.js controller（setDom 把 canvas 与气泡 overlay 借进剧场，关闭即归还），不另起 WebGL 上下文。
 * - 分镜修改实时重放（applyStoryboardEdits），防抖自动落盘到 localStorage（按轮次指纹），可一键恢复自动推断。
 * - 镜头距离/高度/平滑度等参数统一在「控件编辑 → 地图 3D → 播放链 stageCamera」中修改并落盘。
 */
import { SOLO_ACTION_CATALOG } from './solo-actions-catalog.js';
import { PAIR_VRMA_CATALOG } from './pair-actions-catalog.js';
import { readRoundOptions, applyStoryboardEdits, storyboardFingerprint, loadStoryboardEdits, saveStoryboardEdits, clearStoryboardEdits, inferPairActorsForStep } from './scene-playback.js';

const STAGE_CAMERA_MODE_LABELS = { auto: '智能跟拍', closeup: '角色特写', pair: '双人近景', room: '房间中景', fp: '第一人称', panorama: '沙盘全景' };
const KIND_BADGE = { start: '开场', move: '走位', dialogue: '台词', gesture: '动作', narration: '旁白', final: '收尾' };

const studio = {
    open: false, hostEl: null, rt: null, controller: null,
    rootEl: null, viewBox: null, overlay: null, listEl: null, hudBar: null, summaryEl: null, roundSelect: null,
    mode: 'auto', roundIdx: 0,
    baseScript: null, script: null, edits: {}, fp: '',
    selectedIdx: 0, lastUiIdx: -1, lastUiPreview: false, lastUiTotal: -1,
    pollTimer: 0, saveTimer: 0, waitCtrlTimer: 0, editSeq: 0, keyHandler: null, loading: false,
};

export function isStageStudioOpen() {
    return !!studio.open;
}

export function getStageStudioState() {
    return {
        open: studio.open, roundIdx: studio.roundIdx, mode: studio.mode,
        total: studio.script ? studio.script.steps.length : 0,
        editedCount: Object.keys(studio.edits).length,
        selectedIdx: studio.selectedIdx, fp: studio.fp,
        steps: studio.script ? studio.script.steps : [],
        edits: JSON.parse(JSON.stringify(studio.edits || {})),
    };
}

/* ── 纯函数：某一行下拉的默认选中与展示文案（可单测） ── */
export function storyboardRowModel(step, editsForRow = {}, cfg = {}) {
    const actors = (step && Array.isArray(step.actors)) ? step.actors : [];
    const edit = editsForRow && typeof editsForRow === 'object' ? editsForRow : {};
    const firstName = String((step && (step.speaker || step.who)) || '').split(/[、,，\s]+/)[0];
    const defaultActor = edit.actorName
        || (actors.find(a => a.soloAction) || {}).name
        || ((actors.find(a => a.name === firstName) || {}).name)
        || (actors[0] && actors[0].name)
        || '';
    const target = actors.find(a => a.name === defaultActor) || actors[0] || null;
    const curAct = (edit.action && edit.action !== '__auto__' && edit.action !== '__none__') ? edit.action : (target && target.soloAction) || '';
    const curActLabel = edit.action === '__none__' ? '无动作（本步清空）'
        : edit.action && edit.action !== '__auto__' ? ((SOLO_ACTION_CATALOG[edit.action] || {}).label || edit.action)
            : (curAct && SOLO_ACTION_CATALOG[curAct] ? `剧本/当前：${SOLO_ACTION_CATALOG[curAct].label}` : '剧本动作（当前无指派）');

    const pairActors = actors.filter(a => a.pairAction);
    const curPair = (edit.pairAction && edit.pairAction !== '__auto__' && edit.pairAction !== '__none__') ? edit.pairAction : (pairActors[0] && pairActors[0].pairAction) || '';
    const curPairLabel = edit.pairAction === '__none__' ? '无双人动作（结束）'
        : edit.pairAction && edit.pairAction !== '__auto__' ? ((PAIR_VRMA_CATALOG[edit.pairAction] || {}).label || edit.pairAction)
            : (curPair && PAIR_VRMA_CATALOG[curPair] ? `剧本/持续：${PAIR_VRMA_CATALOG[curPair].label}` : '双人动作（跟随剧本）');

    const roomId = (step && step.roomId) || (target && target.roomId) || '';
    const { fActor, mActor } = inferPairActorsForStep(actors, {
        fName: edit.fName, mName: edit.mName,
        actorName: edit.actorName || defaultActor, roomId,
    }, cfg);
    const effectiveCam = (step && step.camera) || (edit.camera != null ? edit.camera : '') || '';

    return {
        defaultActor, curAct, curActLabel, curPair, curPairLabel,
        fName: fActor ? fActor.name : '', mName: mActor ? mActor.name : '',
        camera: edit.camera != null ? String(edit.camera) : (step && step.camera ? String(step.camera) : ''),
        effectiveCamera: effectiveCam,
        durationSec: (((step && Number(step.duration)) || 3000) / 1000).toFixed(1),
        reason: (step && step.reason) || '',
        edited: !!(step && step.edited) || Object.keys(edit).length > 0,
    };
}

function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

const STAGE_STUDIO_CSS = `
.yy-ss-root{position:fixed;inset:12px;z-index:2147483640 !important;display:flex;flex-direction:column;background:#111722;color:#e6edf3;border:1px solid #334155;border-radius:12px;box-shadow:0 22px 70px rgba(0,0,0,.65);font:13px/1.45 "Segoe UI","Microsoft YaHei",sans-serif;overflow:hidden}
.yy-ss-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:9px 12px;background:#182131;border-bottom:1px solid #2b3648}
.yy-ss-title{font-weight:700;font-size:15px;color:#f8fafc;display:flex;align-items:center;gap:8px}
.yy-ss-sub{color:#94a3b8;font-size:12px}
.yy-ss-modes{display:inline-flex;gap:3px;background:#0d1320;padding:3px;border-radius:8px;border:1px solid #2b3648;flex-wrap:wrap}
.yy-ss-modes button{border:0;background:transparent;color:#cbd5e1;padding:4px 9px;border-radius:5px;cursor:pointer;font-size:12px}
.yy-ss-modes button.is-on{background:#2563eb;color:#fff;font-weight:600}
.yy-ss-close{margin-left:auto;background:#263248;color:#e2e8f0;border:1px solid #3b4a63;border-radius:7px;padding:4px 11px;cursor:pointer;font-size:12px}
.yy-ss-close:hover{background:#374665}
.yy-ss-body{flex:1;min-height:0;display:flex}
.yy-ss-left{flex:1;min-width:0;display:flex;flex-direction:column;background:#070b12;position:relative}
.yy-ss-viewwrap{flex:1;min-height:0;position:relative;overflow:hidden;background:radial-gradient(circle at 50% 35%,#172033,#0a0f1a)}
.yy-ss-viewwrap canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.yy-ss-viewwrap .mari-hm3d-overlay{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.yy-ss-hudbar{position:absolute;left:12px;top:10px;right:12px;display:flex;flex-direction:column;gap:4px;pointer-events:none;z-index:5}
.yy-ss-hudtop{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;background:rgba(13,18,30,.84);border:1px solid rgba(59,130,246,.35);color:#e2e8f0;padding:5px 10px;border-radius:8px;font-size:12px;width:fit-content;max-width:100%;backdrop-filter:blur(4px)}
.yy-ss-hudtop b{color:#7dd3fc}
.yy-ss-hudreason{background:rgba(13,18,30,.78);color:#cbd5e1;padding:4px 9px;border-radius:6px;font-size:12px;width:fit-content;max-width:95%}
.yy-ss-ctrlbar{display:flex;align-items:center;gap:8px;padding:8px 12px;background:#131b29;border-top:1px solid #263247;flex-wrap:wrap}
.yy-ss-ctrlbar button{background:#1f2b3f;color:#e2e8f0;border:1px solid #334155;border-radius:6px;padding:5px 12px;cursor:pointer;font-size:12px}
.yy-ss-ctrlbar button.is-primary{background:#2563eb;border-color:#3b82f6;color:#fff;font-weight:600}
.yy-ss-ctrlbar button:hover{filter:brightness(1.15)}
.yy-ss-ctrlinfo{margin-left:auto;color:#94a3b8;font-size:12px}
.yy-ss-right{width:468px;flex:none;display:flex;flex-direction:column;border-left:1px solid #2b3648;background:#0e1521;min-height:0}
.yy-ss-tool{display:flex;align-items:center;gap:8px;padding:8px 10px;border-bottom:1px solid #263247;flex-wrap:wrap;background:#121a28}
.yy-ss-summary{font-size:12px;color:#cbd5e1;flex:1}
.yy-ss-tool button{background:#1f2b3f;color:#e2e8f0;border:1px solid #334155;border-radius:6px;padding:3px 9px;cursor:pointer;font-size:12px}
.yy-ss-list{flex:1;overflow-y:auto;padding:8px 9px 20px;display:flex;flex-direction:column;gap:7px}
.yy-ss-list::-webkit-scrollbar{width:8px}.yy-ss-list::-webkit-scrollbar-thumb{background:#2b3a52;border-radius:4px}
.yy-ss-row{border:1px solid #263247;background:#141d2c;border-radius:8px;padding:7px 8px;display:flex;flex-direction:column;gap:5px;cursor:pointer;transition:border-color .12s}
.yy-ss-row:hover{border-color:#3b4f70}
.yy-ss-row.is-sel{border-color:#60a5fa;box-shadow:0 0 0 1px rgba(96,165,250,.35)}
.yy-ss-row.is-active{border-color:#34d399;background:#12282a;box-shadow:0 0 0 1px rgba(52,211,153,.45)}
.yy-ss-r1{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.yy-ss-num{font-weight:700;color:#7dd3fc;font-size:12px;min-width:26px}
.yy-ss-kind{font-size:11px;padding:1px 6px;border-radius:4px;background:#22314a;color:#bfdbfe}
.yy-ss-kind.dialogue{background:#3b2f16;color:#fcd34d}.yy-ss-kind.move{background:#142f3b;color:#67e8f9}.yy-ss-kind.gesture{background:#2c2140;color:#d8b4fe}
.yy-ss-edmark{font-size:11px;color:#fbbf24;margin-left:auto}
.yy-ss-reason{font-size:11.5px;color:#94a3b8;line-height:1.35;word-break:break-all}
.yy-ss-row.is-active .yy-ss-reason,.yy-ss-row.is-edited .yy-ss-reason{color:#cbd5e1}
.yy-ss-cap{width:100%;box-sizing:border-box;background:#0b111c;color:#e2e8f0;border:1px solid #2a364b;border-radius:5px;padding:4px 6px;font-size:12px;font-family:inherit}
.yy-ss-cap:focus{outline:none;border-color:#60a5fa}
.yy-ss-sels{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.yy-ss-sels label{font-size:11px;color:#94a3b8;display:inline-flex;align-items:center;gap:3px}
.yy-ss-sels select,.yy-ss-sels input[type=number]{background:#0b111c;color:#e2e8f0;border:1px solid #2a364b;border-radius:5px;padding:3px 4px;font-size:12px;max-width:100%;outline:none}
.yy-ss-sels select:focus,.yy-ss-sels input:focus{border-color:#60a5fa}
.yy-ss-sels select[data-ss-field=action]{width:128px}
.yy-ss-sels select[data-ss-field=actorName]{width:92px}
.yy-ss-sels select[data-ss-field=camera]{width:92px}
.yy-ss-sels select[data-ss-field=pairAction]{width:168px}
.yy-ss-sels select[data-ss-field=fName],.yy-ss-sels select[data-ss-field=mName]{width:74px}
.yy-ss-foot{display:flex;align-items:center;gap:7px;flex-wrap:wrap;font-size:11px;color:#94a3b8}
.yy-ss-foot button{background:#1c273a;color:#dbeafe;border:1px solid #31415d;border-radius:5px;padding:2px 8px;font-size:11.5px;cursor:pointer}
.yy-ss-foot button:hover{background:#2a3b58}
.yy-ss-foot input[type=number]{width:52px;background:#0b111c;color:#e2e8f0;border:1px solid #2a364b;border-radius:4px;padding:2px 4px;font-size:11.5px}
.yy-ss-foot label{display:inline-flex;align-items:center;gap:3px;cursor:pointer}
.yy-ss-tip{font-size:11px;color:#64748b;padding:0 2px}
@media(max-width:980px){.yy-ss-body{flex-direction:column}.yy-ss-left{flex:1.1;min-height:240px}.yy-ss-right{width:100%;flex:1;border-left:0;border-top:1px solid #2b3648}}
`;

function ensureStyle() {
    if (typeof document === 'undefined') return;
    if (document.getElementById('yy-stage-studio-style')) return;
    const st = document.createElement('style');
    st.id = 'yy-stage-studio-style';
    st.textContent = STAGE_STUDIO_CSS;
    document.head.appendChild(st);
}

/* ── DOM 与交互 ── */
function shellHtml() {
    const modes = ['auto', 'closeup', 'pair', 'room', 'fp', 'panorama'].map(m =>
        `<button type="button" data-ss-act="mode" data-ss-mode="${m}" title="${esc(STAGE_CAMERA_MODE_LABELS[m])}">${esc(STAGE_CAMERA_MODE_LABELS[m])}</button>`).join('');
    return `
    <div class="yy-ss-head">
      <div class="yy-ss-title">🎬 舞台剧场 <span class="yy-ss-sub">近景演绎 · 分镜可改即看</span></div>
      <select data-ss-round="1" class="yy-ss-cap" style="width:auto;padding:3px 8px" title="选择要回放的轮次"></select>
      <div class="yy-ss-modes">${modes}</div>
      <label style="font-size:12px;color:#94a3b8;display:inline-flex;align-items:center;gap:4px" title="手动指定特写跟谁；近景画面内可用鼠标左键拖动旋转视角、滚轮缩放、双击回正">看谁
        <select data-ss-focus="1" class="yy-ss-cap" style="width:auto;padding:3px 6px"></select>
      </label>
      <button type="button" class="yy-ss-close" data-ss-act="close" title="关闭舞台并归还视口给地图（Esc）">✕ 关闭</button>
    </div>
    <div class="yy-ss-body">
      <div class="yy-ss-left">
        <div class="yy-ss-viewwrap" data-ss-viewwrap="1">
          <div class="yy-ss-hudbar">
            <div class="yy-ss-hudtop" data-ss-hudtop="1">正在准备舞台…</div>
            <div class="yy-ss-hudreason" data-ss-hudreason="1">镜头拖动旋转 · 滚轮调远近 · 双击回正机位；镜头距离/高度参数在「控件编辑 → 地图3D → playback.stageCamera」修改并落盘</div>
          </div>
        </div>
        <div class="yy-ss-ctrlbar">
          <button type="button" class="is-primary" data-ss-act="play-all">▶ 从头播放</button>
          <button type="button" data-ss-act="play-from">▶ 从选中步播</button>
          <button type="button" data-ss-act="stop">⏸ 停止</button>
          <span class="yy-ss-ctrlinfo" data-ss-playinfo="1">未播放</span>
        </div>
      </div>
      <div class="yy-ss-right">
        <div class="yy-ss-tool">
          <span class="yy-ss-summary" data-ss-summary="1"></span>
          <button type="button" data-ss-act="reset-edits" title="清除本轮所有手动修改，恢复程序自动推断分镜">恢复自动分镜</button>
        </div>
        <div class="yy-ss-list" data-ss-list="1"></div>
      </div>
    </div>`;
}

function getPbCfg() {
    return (studio.rt && studio.rt.cfg && studio.rt.cfg.map3d && studio.rt.cfg.map3d.playback) || {};
}

function rebuildScript() {
    const cfg = (studio.rt && studio.rt.cfg) || {};
    studio.script = applyStoryboardEdits(studio.baseScript || { steps: [] }, studio.edits, cfg);
}

function scheduleSave() {
    if (studio.saveTimer) clearTimeout(studio.saveTimer);
    studio.saveTimer = setTimeout(() => {
        studio.saveTimer = 0;
        try { saveStoryboardEdits(studio.fp, studio.edits); } catch (_) {}
    }, 350);
}

function fillRoundOptions() {
    if (!studio.roundSelect || !studio.rt) return;
    const opts = readRoundOptions();
    const list = opts && opts.length ? opts : [{ label: '本轮' }];
    studio.roundSelect.innerHTML = list.map((o, i) => `<option value="${i}">${esc(o.label || (i === 0 ? '本轮' : `前${i}轮`))}</option>`).join('');
    const maxIdx = list.length - 1;
    if (studio.roundIdx > maxIdx) studio.roundIdx = maxIdx;
    studio.roundSelect.value = String(studio.roundIdx);
}

function switchRound(idx, opts = {}) {
    if (!studio.rt) return;
    studio.roundIdx = Math.max(0, Number(idx) || 0);
    if (studio.roundSelect) studio.roundSelect.value = String(studio.roundIdx);
    const base = (typeof studio.rt.buildRoundScript === 'function')
        ? studio.rt.buildRoundScript(studio.roundIdx)
        : { steps: [] };
    studio.baseScript = base && Array.isArray(base.steps) ? base : { steps: [] };
    studio.fp = storyboardFingerprint(studio.baseScript);
    try { studio.edits = loadStoryboardEdits(studio.fp); } catch (_) { studio.edits = {}; }
    studio.selectedIdx = 0;
    studio.lastUiIdx = -1;
    rebuildScript();
    if (studio.listEl) renderList();
    refreshSummary();
    const wantStep = Math.max(0, Math.min((studio.script.steps || []).length - 1, Number(opts.previewIndex) || 0));
    if (studio.script.steps.length) previewAt(wantStep, { scroll: false, openStage: true });
}

function renderList() {
    if (!studio.listEl || !studio.script) return;
    const cfg = (studio.rt && studio.rt.cfg) || {};
    const actorsList = ((studio.baseScript && studio.baseScript.rooms) || null);
    void actorsList;
    const steps = studio.script.steps || [];
    studio.listEl.innerHTML = steps.map((step, i) => rowHtml(step, i, cfg)).join('');
    highlightSelection(true);
}

function rowHtml(step, i, cfg) {
    const m = storyboardRowModel(step, studio.edits[i], cfg);
    const actors = Array.isArray(step.actors) ? step.actors : [];
    const actorOpts = actors.map(a => `<option value="${esc(a.name)}" ${a.name === m.defaultActor ? 'selected' : ''}>${esc(a.name)}</option>`).join('');
    const soloOpts = [
        `<option value="__auto__"${!studio.edits[i]?.action ? ' selected' : ''}>剧本动作（当前: ${esc(m.curAct && SOLO_ACTION_CATALOG[m.curAct] ? SOLO_ACTION_CATALOG[m.curAct].label : '无') }）</option>`,
        `<option value="__none__"${studio.edits[i]?.action === '__none__' ? ' selected' : ''}>无动作（清空）</option>`,
        ...Object.entries(SOLO_ACTION_CATALOG).map(([k, d]) => `<option value="${esc(k)}" ${studio.edits[i]?.action === k ? 'selected' : ''}>${esc(d.label)}</option>`),
    ].join('');
    // 常见非露骨双人编排姿势置顶，完整动作库全部保留在下拉里可选
    const preferredKeys = ['pair_ostim_standing_hug', 'pair_ostim_standing_hand_holding_low', 'pair_ostim_standing_hand_holding_high', 'pair_ostim_lying_cuddling', 'pair_pose_hug', 'pair_pose_hug_from_behind', 'pair_pose_cuddle', 'pair_pose_lie_face_to_face'];
    const used = new Set();
    const pairGroupsHtml = [];
    const preferredOpts = preferredKeys.filter(k => PAIR_VRMA_CATALOG[k]).map(k => { used.add(k); return `<option value="${k}" ${studio.edits[i]?.pairAction === k ? 'selected' : ''}>${esc(PAIR_VRMA_CATALOG[k].label || k)}</option>`; }).join('');
    if (preferredOpts) pairGroupsHtml.push(`<optgroup label="常用编排姿势">${preferredOpts}</optgroup>`);
    const allOpts = Object.keys(PAIR_VRMA_CATALOG).filter(k => !used.has(k)).map(k =>
        `<option value="${esc(k)}" ${studio.edits[i]?.pairAction === k ? 'selected' : ''}>${esc(PAIR_VRMA_CATALOG[k].label || k)}</option>`).join('');
    pairGroupsHtml.push(`<optgroup label="完整双人动作库（全部可选）">${allOpts}</optgroup>`);
    const pairOpts = `<option value="__auto__"${!studio.edits[i]?.pairAction ? ' selected' : ''}>${esc(m.curPairLabel)}</option>`
        + `<option value="__none__"${studio.edits[i]?.pairAction === '__none__' ? ' selected' : ''}>结束双人动作</option>` + pairGroupsHtml.join('');

    const camOpts = [['', '镜头：跟随全局'], ['auto', '镜头：智能'], ['closeup', '镜头：特写'], ['pair', '镜头：双人近景'], ['room', '镜头：房间中景'], ['fp', '镜头：第一人称']]
        .map(([v, t]) => `<option value="${v}" ${m.camera === v ? 'selected' : ''}>${t}</option>`).join('');
    const fNameOpts = actors.map(a => `<option value="${esc(a.name)}"${a.name === m.fName ? ' selected' : ''}>${esc(a.name)}</option>`).join('');
    const mNameOpts = actors.map(a => `<option value="${esc(a.name)}"${a.name === m.mName ? ' selected' : ''}>${esc(a.name)}</option>`).join('');
    const kindLabel = KIND_BADGE[step.kind] || '片段';
    return `<div class="yy-ss-row${m.edited ? ' is-edited' : ''}" data-ss-row="${i}">
      <div class="yy-ss-r1">
        <span class="yy-ss-num">#${i + 1}</span>
        <span class="yy-ss-kind ${esc(step.kind || '')}">${kindLabel}</span>
        ${step.label && step.label !== kindLabel && step.kind !== 'narration' ? `<span style="font-size:11px;color:#cbd5e1">${esc(String(step.label).slice(0, 16))}</span>` : ''}
        ${m.edited ? '<span class="yy-ss-edmark">✎ 已手改</span>' : ''}
      </div>
      <div class="yy-ss-reason" title="${esc(step.baseReason || step.reason || '')}">${esc(m.reason)}</div>
      <input type="text" class="yy-ss-cap" data-ss-field="caption" value="${esc(step.caption || '')}" title="改这一步显示的文字；若含引号会同步更新说话人头顶气泡" />
      <div class="yy-ss-sels">
        <label>谁<select data-ss-field="actorName">${actorOpts}</select></label>
        <label>动作<select data-ss-field="action">${soloOpts}</select></label>
        <select data-ss-field="camera" title="这一步的镜头机位">${camOpts}</select>
      </div>
      <div class="yy-ss-sels">
        <select data-ss-field="pairAction" title="选择双人动作后从本步起持续演出，直到某步选「结束双人动作」或两人分开">${pairOpts}</select>
      </div>
      <div class="yy-ss-sels">
        <label title="双人动作中的女位角色">女位<select data-ss-field="fName">${fNameOpts}</select></label>
        <label title="双人动作中的男位角色">男位<select data-ss-field="mName">${mNameOpts}</select></label>
        <span style="font-size:11px;color:#64748b">（选了上方双人动作时生效，可随时换人或结束）</span>
      </div>
      <div class="yy-ss-foot">
        <label>时长 <input type="number" min="0.3" max="60" step="0.2" data-ss-field="durationSec" value="${m.durationSec}" />s</label>
        <label title="本步不打断上一拍正在做的动作和底姿势"><input type="checkbox" data-ss-field="holdAction" ${studio.edits[i]?.holdAction ? 'checked' : ''} />保持上步动作</label>
        <button type="button" data-ss-act="preview-step" data-ss-idx="${i}" title="停住自动播放，立刻把舞台摆成这一步的画面">定格此步</button>
        <button type="button" data-ss-act="play-this-from" data-ss-idx="${i}" title="从这一步开始往后播放（使用最新修改）">从此步播</button>
      </div>
    </div>`;
}

function refreshRowFields(i) {
    if (!studio.listEl || !studio.script) return;
    const row = studio.listEl.querySelector(`[data-ss-row="${i}"]`);
    const step = studio.script.steps[i];
    if (!row || !step) return;
    const cfg = (studio.rt && studio.rt.cfg) || {};
    const m = storyboardRowModel(step, studio.edits[i], cfg);
    row.classList.toggle('is-edited', m.edited);
    const mark = row.querySelector('.yy-ss-edmark');
    const r1 = row.querySelector('.yy-ss-r1');
    if (m.edited && !mark && r1) {
        const s = document.createElement('span'); s.className = 'yy-ss-edmark'; s.textContent = '✎ 已手改'; r1.appendChild(s);
    } else if (!m.edited && mark) mark.remove();
    const rEl = row.querySelector('.yy-ss-reason');
    if (rEl) { rEl.textContent = m.reason; rEl.title = step.baseReason || m.reason; }
    const setSel = (field, val) => {
        const el = row.querySelector(`[data-ss-field="${field}"]`);
        if (!el) return;
        if (el.type === 'checkbox') el.checked = !!val;
        else el.value = val;
    };
    setSel('actorName', m.defaultActor);
    setSel('action', studio.edits[i]?.action || '__auto__');
    setSel('pairAction', studio.edits[i]?.pairAction || '__auto__');
    setSel('camera', m.camera);
    setSel('fName', m.fName);
    setSel('mName', m.mName);
    setSel('durationSec', m.durationSec);
}

function refreshSummary() {
    if (!studio.summaryEl || !studio.script) return;
    const n = studio.script.steps.length;
    const sec = ((studio.script.totalMs || 0) / 1000).toFixed(1);
    const edited = studio.script.steps.filter(s => s.edited).length;
    studio.summaryEl.textContent = `共 ${n} 步 · 约 ${sec}s` + (edited ? ` · 手改 ${edited} 步` : ' · 全自动');
}

function highlightSelection(scroll = false) {
    if (!studio.listEl) return;
    const rows = studio.listEl.querySelectorAll('[data-ss-row]');
    for (const r of rows) {
        const i = Number(r.getAttribute('data-ss-row'));
        r.classList.toggle('is-sel', i === studio.selectedIdx);
    }
    if (scroll) scrollRowIntoView(studio.selectedIdx);
}

function scrollRowIntoView(i) {
    if (!studio.listEl) return;
    const row = studio.listEl.querySelector(`[data-ss-row="${i}"]`);
    if (row && typeof row.scrollIntoView === 'function') {
        try { row.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (_) { row.scrollIntoView(); }
    }
}

function previewAt(i, opts = {}) {
    if (!studio.controller || !studio.script || !studio.script.steps[i]) return false;
    const idx = Math.max(0, Math.min(studio.script.steps.length - 1, i));
    studio.selectedIdx = idx;
    const ok = studio.controller.previewStep(studio.script.steps[idx], {
        index: idx, total: studio.script.steps.length,
        useStageCamera: studio.mode !== 'panorama',
    });
    highlightSelection(true);
    if (opts.openStage && studio.mode === 'panorama' && studio.controller.getStageCamera) {
        studio.controller.setStageCamera({ on: false });
    }
    refreshHud();
    return ok;
}

function playFrom(startIndex = 0) {
    if (!studio.controller || !studio.script || !studio.script.steps.length) return false;
    studio.selectedIdx = Math.max(0, Math.min(studio.script.steps.length - 1, startIndex));
    if (studio.mode === 'panorama') {
        studio.controller.setStageCamera({ on: false });
        studio.controller.fitPanorama();
    } else {
        if (studio.controller.isFirstPerson && studio.controller.isFirstPerson() && studio.mode !== 'fp') studio.controller.setFirstPerson(false);
        studio.controller.setStageCamera({ on: studio.mode !== 'fp', mode: studio.mode === 'fp' ? 'fp' : studio.mode, keepOffset: true, resetOffset: true });
    }
    const ok = studio.controller.playScene(studio.script.steps, {
        onStep: () => { refreshHud(); },
        onDone: () => { refreshHud(); },
        keepStageCameraOnEnd: true,
    }, { startIndex: studio.selectedIdx });
    studio.lastUiIdx = -1;
    refreshHud();
    return ok;
}

function applyMode(mode) {
    if (!studio.controller) return;
    studio.mode = mode;
    studio.rootEl && studio.rootEl.querySelectorAll('[data-ss-mode]').forEach(btn => {
        btn.classList.toggle('is-on', btn.getAttribute('data-ss-mode') === mode);
    });
    if (mode === 'panorama') {
        studio.controller.setStageCamera({ on: false });
        studio.controller.fitPanorama();
    } else if (mode === 'fp') {
        studio.controller.setStageCamera({ mode: 'fp' });
        studio.controller.setFirstPerson(true);
    } else {
        if (studio.controller.isFirstPerson && studio.controller.isFirstPerson()) studio.controller.setFirstPerson(false);
        studio.controller.setStageCamera({ on: true, mode, keepOffset: true, ...(studio.curFocusName ? { focusName: studio.curFocusName } : {}) });
    }
    const fSel = studio.rootEl && studio.rootEl.querySelector('select[data-ss-focus]');
    if (fSel && studio.curFocusName) fSel.value = studio.curFocusName;
    refreshHud();
}

function syncFocusOptions() {
    const root = studio.rootEl;
    if (!root || !studio.controller) return;
    const sel = root.querySelector('select[data-ss-focus]');
    if (!sel) return;
    const view = studio.rt && studio.rt.lastView;
    const names = ((view && view.actors) || []).map(a => a.name).filter(Boolean);
    for (const s of (studio.controller.getDebug ? (studio.controller.getDebug().engines || []) : [])) {
        if (s.name && !names.includes(s.name)) names.push(s.name);
    }
    const sig = names.join('|');
    if (sel.getAttribute('data-sig') !== sig) {
        sel.innerHTML = names.map(n => `<option value="${esc(n)}">${esc(n)}</option>`).join('');
        sel.setAttribute('data-sig', sig);
    }
    const cur = studio.curFocusName || (studio.controller.getStageCamera && studio.controller.getStageCamera().curFocusName) || '';
    if (cur && names.includes(cur)) sel.value = cur;
    else if (names.length) { studio.curFocusName = names[0]; sel.value = names[0]; }
}

function refreshHud() {
    if (!studio.controller) return;
    syncFocusOptions();
    const info = studio.controller.getPlaybackInfo();
    const stCam = studio.controller.getStageCamera ? studio.controller.getStageCamera() : { curMode: '', mode: studio.mode };
    const modeText = stCam.mode === 'fp' || (studio.mode === 'fp' && studio.controller.isFirstPerson && studio.controller.isFirstPerson())
        ? '第一人称' : (STAGE_CAMERA_MODE_LABELS[stCam.curMode] || STAGE_CAMERA_MODE_LABELS[studio.mode] || studio.mode);
    const hudTop = studio.rootEl && studio.rootEl.querySelector('[data-ss-hudtop]');
    const hudReason = studio.rootEl && studio.rootEl.querySelector('[data-ss-hudreason]');
    const playInfo = studio.rootEl && studio.rootEl.querySelector('[data-ss-playinfo]');
    if (info) {
        if (studio.lastUiIdx !== info.idx || studio.lastUiPreview !== !!info.preview || studio.lastUiTotal !== info.total) {
            studio.lastUiIdx = info.idx; studio.lastUiPreview = !!info.preview; studio.lastUiTotal = info.total;
            if (!info.preview) {
                studio.selectedIdx = info.idx;
                highlightSelection(true);
            } else {
                for (const r of studio.listEl.querySelectorAll('[data-ss-row]')) {
                    r.classList.toggle('is-active', Number(r.getAttribute('data-ss-row')) === info.idx);
                }
            }
            if (hudReason && studio.script && studio.script.steps[info.idx]) {
                hudReason.textContent = studio.script.steps[info.idx].reason || '';
            }
        }
        if (hudTop) hudTop.innerHTML = `<b>${info.preview ? '⏸ 定格预览' : '▶ 演出中'} ${info.idx + 1}/${info.total}</b><span>机位：${esc(modeText)}</span><span>${esc(info.label || '')}</span>`;
        if (playInfo) playInfo.textContent = `${info.preview ? '定格在' : '播放到'}第 ${info.idx + 1} 步 / 共 ${info.total} 步`;
    } else {
        if (hudTop) hudTop.innerHTML = `<b>待机</b><span>机位：${esc(STAGE_CAMERA_MODE_LABELS[studio.mode] || modeText)}</span><span>点「定格此步」或「从头播放」看近景演出</span>`;
        if (playInfo) playInfo.textContent = '未播放';
        for (const r of studio.listEl ? studio.listEl.querySelectorAll('.is-active') : []) r.classList.remove('is-active');
    }
}

function applyFieldChange(idx, field, el) {
    if (!studio.script || !studio.script.steps[idx]) return;
    studio.selectedIdx = idx;
    const cur = { ...(studio.edits[idx] || {}) };
    if (field === 'durationSec') {
        const ms = Math.round((Number(el.value) || 0) * 1000);
        if (ms >= 300 && ms <= 60000) cur.durationMs = ms; else delete cur.durationMs;
    } else if (field === 'holdAction') {
        if (el.checked) cur.holdAction = true; else delete cur.holdAction;
    } else if (field === 'camera') {
        if (el.value) cur.camera = el.value; else delete cur.camera;
    } else if (field === 'caption') {
        cur.caption = String(el.value || '');
    } else if (field === 'action' || field === 'pairAction') {
        if (el.value && el.value !== '__auto__') cur[field] = el.value; else delete cur[field];
    } else {
        if (el.value) cur[field] = el.value; else delete cur[field];
    }
    if (Object.keys(cur).length) studio.edits[idx] = cur;
    else delete studio.edits[idx];

    // 用户选定双人动作时，直接把该行下拉上当前显示的女/男位人选一起写入，保证「眼睛看到谁就是谁」
    if (field === 'pairAction' && cur.pairAction && cur.pairAction !== '__none__') {
        const row = el.closest('[data-ss-row]');
        const fSel = row && row.querySelector('select[data-ss-field="fName"]');
        const mSel = row && row.querySelector('select[data-ss-field="mName"]');
        if (fSel && fSel.value) cur.fName = fSel.value;
        if (mSel && mSel.value) cur.mName = mSel.value;
        if (cur.fName && cur.fName === cur.mName) {
            const rowStep = studio.baseScript && studio.baseScript.steps[idx];
            const other = ((rowStep && rowStep.actors) || []).find(a => a.name !== cur.fName);
            if (other) cur.mName = other.name;
        }
    }

    rebuildScript();
    // 播放中热更新后续步骤；未播放则立即定格刷新被编辑这一步的画面
    if (studio.controller && studio.controller.isPlaying && studio.controller.isPlaying()) {
        studio.controller.updatePlaybackSteps(studio.script.steps);
    } else if (field !== 'caption' || document.activeElement !== el) {
        previewAt(idx, { keepScroll: true });
    }
    scheduleSave();
    refreshRowFields(idx);
    refreshSummary();
    highlightSelection(false);
    refreshHud();
}

function bindEvents() {
    const root = studio.rootEl;
    root.addEventListener('change', e => {
        const el = e.target;
        if (!el) return;
        if (el.hasAttribute('data-ss-round')) { switchRound(Number(el.value) || 0, { previewIndex: 1 }); return; }
        if (el.hasAttribute('data-ss-focus')) {
            const name = String(el.value || '');
            studio.curFocusName = name;
            if (studio.controller && name) {
                studio.controller.setStageCamera({ focusName: name });
                applyMode(studio.mode === 'pair' ? 'pair' : 'closeup');
            }
            return;
        }
        const field = el.getAttribute('data-ss-field');
        if (!field) return;
        const row = el.closest('[data-ss-row]');
        const idx = row ? Number(row.getAttribute('data-ss-row')) : studio.selectedIdx;
        applyFieldChange(idx, field, el);
    });
    root.addEventListener('input', e => {
        const el = e.target;
        if (!el || el.getAttribute('data-ss-field') !== 'caption') return;
        const row = el.closest('[data-ss-row]');
        const idx = row ? Number(row.getAttribute('data-ss-row')) : studio.selectedIdx;
        // 输入文案时只更新内存与剧本文本，不重建输入框，失焦/回车后再定格
        studio.edits[idx] = { ...(studio.edits[idx] || {}), caption: String(el.value || '') };
        scheduleSave();
    });
    root.addEventListener('keydown', e => {
        if (e.key === 'Enter' && e.target && e.target.getAttribute('data-ss-field') === 'caption') {
            e.preventDefault();
            try { e.target.blur(); } catch (_) {}
            const row = e.target.closest('[data-ss-row]');
            const idx = row ? Number(row.getAttribute('data-ss-row')) : studio.selectedIdx;
            applyFieldChange(idx, 'caption', e.target);
        }
    });
    root.addEventListener('click', e => {
        const btn = e.target && e.target.closest('[data-ss-act]');
        if (btn) {
            const act = btn.getAttribute('data-ss-act');
            if (act === 'close') { closeStageStudio(); return; }
            if (act === 'mode') { applyMode(btn.getAttribute('data-ss-mode') || 'auto'); return; }
            if (act === 'play-all') { playFrom(0); return; }
            if (act === 'play-from') { playFrom(studio.selectedIdx); return; }
            if (act === 'stop') { studio.controller && studio.controller.stopPlayback && studio.controller.stopPlayback(); refreshHud(); return; }
            if (act === 'preview-step') { previewAt(Number(btn.getAttribute('data-ss-idx')) || 0); return; }
            if (act === 'play-this-from') { playFrom(Number(btn.getAttribute('data-ss-idx')) || 0); return; }
            if (act === 'reset-edits') {
                studio.edits = {};
                try { clearStoryboardEdits(studio.fp); } catch (_) {}
                rebuildScript();
                renderList();
                refreshSummary();
                previewAt(0, { openStage: true });
                return;
            }
        }
        const row = e.target && e.target.closest('[data-ss-row]');
        if (row && !(e.target && (e.target.tagName === 'SELECT' || e.target.tagName === 'INPUT' || e.target.tagName === 'OPTION'))) {
            studio.selectedIdx = Number(row.getAttribute('data-ss-row')) || 0;
            highlightSelection(false);
            previewAt(studio.selectedIdx);
        }
    });
    studio.keyHandler = (e) => {
        if (!studio.open || e.key !== 'Escape') return;
        if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA')) return;
        e.preventDefault();
        closeStageStudio();
    };
    window.addEventListener('keydown', studio.keyHandler);
}

function attachControllerToStudio(controller) {
    if (!controller || !studio.viewBox || !studio.overlay) return;
    studio.controller = controller;
    controller.setDom(studio.viewBox, studio.overlay);
    applyMode(studio.mode);
}

export function openStageStudio(hostEl, opts = {}) {
    if (typeof document === 'undefined') return false;
    const rt = hostEl && hostEl.__yyHm3d;
    if (!rt) return false;
    ensureStyle();
    if (studio.open) {
        studio.hostEl = hostEl; studio.rt = rt;
        if (opts.roundIdx != null) switchRound(opts.roundIdx, { previewIndex: 1 });
        else switchRound(studio.roundIdx, { previewIndex: studio.selectedIdx });
        if (opts.autoPlay !== false) playFrom(0);
        return true;
    }
    studio.open = true;
    studio.hostEl = hostEl;
    studio.rt = rt;
    const defaultMode = String((getPbCfg().stageCamera && getPbCfg().stageCamera.defaultMode) || 'auto');
    studio.mode = defaultMode;
    studio.roundIdx = Number(opts.roundIdx) || 0;

    const rootEl = document.createElement('div');
    rootEl.className = 'yy-ss-root';
    rootEl.innerHTML = shellHtml();
    document.body.appendChild(rootEl);
    studio.rootEl = rootEl;
    studio.viewBox = rootEl.querySelector('[data-ss-viewwrap]');
    studio.listEl = rootEl.querySelector('[data-ss-list]');
    studio.summaryEl = rootEl.querySelector('[data-ss-summary]');
    studio.roundSelect = rootEl.querySelector('[data-ss-round]');
    studio.overlay = document.createElement('div');
    studio.overlay.className = 'mari-hm3d-overlay';
    studio.viewBox.appendChild(studio.overlay);

    bindEvents();
    fillRoundOptions();

    const startWithController = (controller) => {
        if (!studio.open || !controller || studio.pollTimer) return false;
        attachControllerToStudio(controller);
        switchRound(studio.roundIdx, { previewIndex: 0 });
        if (opts.autoPlay !== false) {
            const firstAct = (studio.script && studio.script.steps || []).findIndex(s => s.kind !== 'start');
            playFrom(firstAct > 0 ? firstAct : 0);
        }
        studio.pollTimer = setInterval(() => { if (studio.open) refreshHud(); }, 180);
        return true;
    };

    if (rt.controller) {
        startWithController(rt.controller);
    } else {
        rootEl.querySelector('[data-ss-hudtop]').textContent = '正在加载 3D 场景与模型，请稍候…';
        let waited = 0;
        studio.waitCtrlTimer = setInterval(() => {
            waited += 300;
            if (!studio.open) { clearInterval(studio.waitCtrlTimer); studio.waitCtrlTimer = 0; return; }
            const c = rt.controller || (studio.rt && studio.rt.controller);
            if (c) {
                clearInterval(studio.waitCtrlTimer); studio.waitCtrlTimer = 0;
                startWithController(c);
            } else if (waited >= 30000) {
                clearInterval(studio.waitCtrlTimer); studio.waitCtrlTimer = 0;
                const topEl = studio.rootEl && studio.rootEl.querySelector('[data-ss-hudtop]');
                if (topEl) topEl.textContent = '3D 场景加载超时，请确认言渊台 3D 资源服务（8760 端口）在线后点「重载 VRM」再试';
            }
        }, 300);
    }
    return true;
}

export function closeStageStudio() {
    if (!studio.open) return false;
    studio.open = false;
    if (studio.pollTimer) { clearInterval(studio.pollTimer); studio.pollTimer = 0; }
    if (studio.waitCtrlTimer) { clearInterval(studio.waitCtrlTimer); studio.waitCtrlTimer = 0; }
    if (studio.saveTimer) {
        clearTimeout(studio.saveTimer); studio.saveTimer = 0;
        try { saveStoryboardEdits(studio.fp, studio.edits); } catch (_) {}
    }
    if (studio.keyHandler && typeof window !== 'undefined') {
        try { window.removeEventListener('keydown', studio.keyHandler); } catch (_) {}
        studio.keyHandler = null;
    }
    const controller = studio.controller;
    const rt = studio.rt;
    studio.controller = null;
    try {
        if (controller) {
            if (controller.stopPlayback) controller.stopPlayback(); // 停播放/清定格 previewState 并恢复沙盘视图
            controller.setFirstPerson(false);
            controller.setStageCamera({ on: false });
            let homeV = rt && rt.homeViewEl;
            const homeO = (rt && rt.homeOverlayEl) || (homeV && homeV.querySelector('[data-hm3d-overlay]'));
            if ((!homeV || !document.contains(homeV)) && rt && rt.hostEl && typeof document !== 'undefined') {
                homeV = rt.hostEl.querySelector('.mari-hm3d-view') || homeV;
            }
            if (homeV && typeof document !== 'undefined' && document.contains(homeV)) {
                controller.setDom(homeV, homeO || homeV);
            }
            if (rt && rt.lastView && controller.setView) controller.setView(rt.lastView);
            controller.fitPanorama && controller.fitPanorama();
        }
    } catch (_) {}
    try { if (rt && rt.ui && typeof rt.ui.syncPlay === 'function') rt.ui.syncPlay(); } catch (_) {}
    if (studio.rootEl && studio.rootEl.parentNode) studio.rootEl.parentNode.removeChild(studio.rootEl);
    studio.rootEl = null;
    studio.hostEl = null; studio.rt = null;
    studio.baseScript = null; studio.script = null; studio.edits = {};
    return true;
}

// 每次 HUD 重挂地图卡片时调用：剧场开着则把新卡片的容器更新为归还目标，并保证 canvas 留在剧场不被小窗抢走
export function notifyStageStudioMount(rt) {
    if (!studio.open || !rt) return;
    studio.rt = rt;
    studio.hostEl = rt.hostEl || studio.hostEl;
    const c = rt.controller;
    if (!c) return;
    const hadController = studio.controller === c;
    if (!hadController) {
        studio.controller = c;
        try { c.setDom(studio.viewBox, studio.overlay); } catch (_) {}
        if (studio.script && studio.script.steps && studio.script.steps.length) {
            if (!c.isPlaying || !c.isPlaying()) {
                const i = Math.min(studio.selectedIdx, studio.script.steps.length - 1);
                c.previewStep(studio.script.steps[i], { index: i, total: studio.script.steps.length, useStageCamera: studio.mode !== 'panorama' });
            }
        }
    } else if (studio.viewBox && typeof document !== 'undefined') {
        // 确认画布还在剧场容器里（不在则迁回），不重新摆姿势以免打断正在播的动画
        if (!studio.viewBox.querySelector('canvas') && studio.overlay) {
            try { c.setDom(studio.viewBox, studio.overlay); } catch (_) {}
        }
    }
    refreshSummary();
    refreshHud();
}
