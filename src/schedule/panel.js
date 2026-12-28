// 多角色作息 · 全屏可拖拽编辑面板（时间轴 / 检查器 / AI 生成 / 提示词预览 / JSON 同步）（P3 从 schedule.js 拆出）
import { esc } from '../core/dom.js';
import { scheduleGameMinutes, pad2, scheduleTimeToMinutes, normalizeScheduleConfig, clone, parseScheduleConfig, clamp, scheduleMinutesToTime, SCHEDULE_COLORS } from './model.js';
import { buildScheduleGenPrompt, parseScheduleGenerationOutput } from './gen.js';
import { scheduleSnapshot, scheduleNoiseWord, renderSchedulePrompt } from './runtime.js';
import { resolveScheduleRooms, blockSegments, scheduleMapInfo, roomOptionsHtml, findWidgetInState } from './mapinfo.js';

let panelEl = null;
let panelCtx = null;
let panelDraft = null; // { widget, cfg, state, tab, selected:{charId, blockId}, dirty }
let panelDragWindow = null;

export function renderTimelineHtml() {
    const { cfg, state, selected } = panelDraft;
    const rooms = resolveScheduleRooms(state, cfg);
    const now = scheduleGameMinutes(state);
    const nowMin = now.hour * 60 + now.minute;
    const nowPct = nowMin / 1440 * 100;
    const snap = scheduleSnapshot(state, Object.assign({}, panelDraft.widget, { scheduleConfig: JSON.stringify(cfg) }));
    const snapByChar = new Map(snap.chars.map(c => [c.id, c]));
    const ticks = [];
    for (let h = 0; h <= 24; h += 2) {
        ticks.push(`<div class="mari-sched-tick ${h % 6 === 0 ? 'major' : ''}" style="left:${(h / 24 * 100).toFixed(3)}%"><span>${h === 24 ? '24' : pad2(h)}</span></div>`);
    }
    const grid = [];
    for (let h = 0; h <= 24; h += 2) grid.push(`<div class="mari-sched-gridline ${h % 6 === 0 ? 'major' : ''}" style="left:${(h / 24 * 100).toFixed(3)}%"></div>`);
    const rows = cfg.characters.map(ch => {
        const sn = snapByChar.get(ch.id) || { status: 'free', actualRoom: '' };
        const segsHtml = [];
        for (const b of ch.blocks) {
            if (b.enabled === false) continue;
            const isSel = selected && selected.charId === ch.id && selected.blockId === b.id;
            for (const seg of blockSegments(b)) {
                const left = seg.s / 1440 * 100;
                const width = Math.max(0.2, (seg.e - seg.s) / 1440 * 100);
                const isMain = seg.s === scheduleTimeToMinutes(b.start);
                const label = isMain ? `<span class="mari-sched-blk-act">${esc(b.action || '活动')}</span><span class="mari-sched-blk-meta">${esc(b.room || '未指定')} · 🔊${b.noise}${b.locked ? ' · 🔒' : ''}</span>` : '';
                segsHtml.push(`<div class="mari-sched-block ${isSel ? 'selected' : ''} ${isMain ? 'main' : 'wrap'}" data-char-id="${esc(ch.id)}" data-block-id="${esc(b.id)}" data-seg="${isMain ? 'main' : 'wrap'}" style="left:${left.toFixed(3)}%;width:${width.toFixed(3)}%;--c:${ch.color || '#4f8cff'}" title="${esc(b.start)}–${esc(b.end)} ${esc(b.room)} ${esc(b.action)} 动静${b.noise}">
                    ${isMain ? '<div class="mari-sched-rz-l" title="拖动调整开始时间"></div>' : ''}
                    <div class="mari-sched-blk-inner">${label}</div>
                    ${isMain && segsHtml.length >= 0 ? '<div class="mari-sched-rz-r" title="拖动调整结束时间"></div>' : ''}
                </div>`);
            }
        }
        const statusChip = sn.status === 'deviation'
            ? `<span class="mari-sched-st warn">实际在 ${esc(sn.actualRoom)}</span>`
            : (sn.status === 'unassigned' ? `<span class="mari-sched-st">位置未记</span>` : `<span class="mari-sched-st ok">按日程</span>`);
        return `<div class="mari-sched-row">
            <div class="mari-sched-rowlabel" style="--c:${ch.color || '#4f8cff'}">
                <div class="mari-sched-rowtop"><span class="dot"></span><span class="nm" title="${esc(ch.name)}">${esc(ch.name)}</span><button class="mari-sched-mini-btn" data-sched-add-block="${esc(ch.id)}" title="给该角色新增时段">＋时段</button></div>
                <div class="mari-sched-rowsub">${esc(ch.role || '')} ${statusChip}</div>
            </div>
            <div class="mari-sched-track" data-char-id="${esc(ch.id)}">
                ${grid.join('')}
                ${segsHtml.join('')}
                <div class="mari-sched-nowline" style="left:${nowPct.toFixed(3)}%"></div>
            </div>
        </div>`;
    }).join('');
    const genBanner = panelDraft.genReport
        ? `<div class="mari-sched-genbanner"><span>✨ AI 已生成作息并应用为草稿（还没保存）· ${esc(panelDraft.genReport.summary)}</span>${panelDraft.preGenCfg ? '<button class="mari-sched-mini-btn" data-sched-gen-undo>↩ 恢复生成前作息</button>' : ''}</div>`
        : '';
    return `
        <div class="mari-sched-tl">
            ${genBanner}
            <div class="mari-sched-ruler-wrap"><div class="mari-sched-ruler">${ticks.join('')}</div></div>
            <div class="mari-sched-rows">${rows || '<div class="mari-hint">还没有角色作息轨，点右侧「＋添加角色」</div>'}</div>
            <div class="mari-sched-tl-hint">提示：拖动时间块移动，拖左右边缘拉伸；双击轨道空白处新增时段；时间块吸附 ${Math.max(5, Math.min(cfg.stepMinutes, 15))} 分钟。当前 ${esc(now.time)}。</div>
        </div>`;
}

export function renderInspectorHtml() {
    const { cfg, state, selected } = panelDraft;
    const map = scheduleMapInfo(state, cfg);
    const rooms = map.rooms;
    const mapRoomsForCustom = (Array.isArray(cfg.rooms) && cfg.rooms.length ? cfg.rooms : map.rooms).join('\n');
    const snap = scheduleSnapshot(state, Object.assign({}, panelDraft.widget, { scheduleConfig: JSON.stringify(cfg) }));
    let blockCard = `<div class="mari-sched-insp-empty">点击时间轴上的时间块进行编辑<br>或双击空白轨道新增时段</div>`;
    if (selected) {
        const ch = cfg.characters.find(c => c.id === selected.charId);
        const b = ch && ch.blocks.find(x => x.id === selected.blockId);
        if (ch && b) {
            const doors = [['', '未记录'], ['open', '开着'], ['ajar', '虚掩'], ['closed', '关着'], ['locked', '锁着']];
            blockCard = `
                <div class="mari-sched-insp-title"><span class="dot" style="background:${ch.color}"></span>${esc(ch.name)} 的时段</div>
                <label class="mari-sched-fld"><span>动作</span><input data-sched-blk="action" value="${esc(b.action)}" placeholder="睡觉 / 做饭 / 看新闻…"></label>
                <label class="mari-sched-fld"><span>房间</span><input data-sched-blk="room" list="mari-sched-rooms" value="${esc(b.room)}" placeholder="主卧 / 客厅…"></label>
                <datalist id="mari-sched-rooms">${roomOptionsHtml(rooms, '')}</datalist>
                <div class="mari-sched-fld2">
                    <label class="mari-sched-fld"><span>开始</span><input data-sched-blk="start" value="${esc(b.start)}" placeholder="HH:MM"></label>
                    <label class="mari-sched-fld"><span>结束</span><input data-sched-blk="end" value="${esc(b.end)}" placeholder="HH:MM 或 24:00"></label>
                </div>
                <div class="mari-sched-fld"><span>动静 <b data-sched-noise-val>${b.noise}</b>（0 几乎无声 / 100 很吵，${scheduleNoiseWord(b.noise)}）</span>
                    <input type="range" min="0" max="100" step="1" value="${b.noise}" data-sched-blk="noise">
                </div>
                <div class="mari-sched-fld2">
                    <label class="mari-sched-fld"><span>门状态</span><select data-sched-blk="door">${doors.map(([v, l]) => `<option value="${v}" ${String(b.door || '') === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
                    <label class="mari-sched-check"><input type="checkbox" data-sched-blk="locked" ${b.locked ? 'checked' : ''}> 房门反锁</label>
                </div>
                <label class="mari-sched-fld"><span>备注 / 给模型的细节</span><textarea data-sched-blk="note" rows="2" placeholder="例如：抽油烟机很响，听不见客厅说话">${esc(b.note)}</textarea></label>
                <div class="mari-sched-btnrow">
                    <button class="mari-sched-btn" data-sched-dup-block>复制时段</button>
                    <button class="mari-sched-btn danger" data-sched-del-block>删除时段</button>
                </div>`;
        }
    }
    const charList = cfg.characters.map(ch => `
        <div class="mari-sched-charrow" data-char-id="${esc(ch.id)}">
            <input type="color" value="${/^#[0-9a-fA-F]{6}$/.test(ch.color) ? ch.color : '#4f8cff'}" data-sched-char-color="${esc(ch.id)}" title="轨道颜色">
            <input data-sched-char-name="${esc(ch.id)}" value="${esc(ch.name)}" placeholder="角色名">
            <span class="mari-sched-char-n">${ch.blocks.length} 段</span>
            <button class="mari-sched-mini-btn danger" data-sched-del-char="${esc(ch.id)}" title="删除这个角色轨">删除</button>
        </div>`).join('');
    const devs = snap.deviations.map((d, i) => `
        <div class="mari-sched-devcard">
            <div><b>${esc(d.char)}</b> 实际在「${esc(d.actual)}」，日程应在「${esc(d.expected)}」</div>
            ${d.id ? `<div class="mari-sched-devbtns"><button class="mari-sched-mini-btn" data-sched-resolve="${esc(d.id)}" data-ignore="0">归位到日程房间</button><button class="mari-sched-mini-btn" data-sched-resolve="${esc(d.id)}" data-ignore="1">忽略本次</button></div>` : '<div class="mari-sched-devbtns"><span class="mari-sched-devnote">保存并同步后会生成可处理记录</span></div>'}
        </div>`).join('');
    return `
        <div class="mari-sched-insp">
            <div class="mari-sched-insp-sec">${blockCard}</div>
            <div class="mari-sched-insp-sec">
                <div class="mari-sched-insp-title">角色轨管理 <button class="mari-sched-mini-btn" data-sched-add-char>＋添加角色</button></div>
                <div class="mari-sched-charlist">${charList || '<div class="mari-hint">暂无角色轨</div>'}</div>
            </div>
            <div class="mari-sched-insp-sec">
                <div class="mari-sched-insp-title">当前时间与设置</div>
                <div class="mari-sched-setgrid">
                    <label class="mari-sched-fld"><span>每回合推进（分钟）</span><input type="number" min="1" max="240" data-sched-cfg="stepMinutes" value="${cfg.stepMinutes}"></label>
                    <label class="mari-sched-fld"><span>预告未来（分钟）</span><input type="number" min="10" max="720" data-sched-cfg="lookaheadMinutes" value="${cfg.lookaheadMinutes}"></label>
                    <label class="mari-sched-fld"><span>房间基础动静</span><input type="number" min="0" max="100" data-sched-cfg="baselineNoise" value="${cfg.baselineNoise}"></label>
                </div>
                <label class="mari-sched-check"><input type="checkbox" data-sched-cfg="autoAdvance" ${cfg.autoAdvance ? 'checked' : ''}> 每回合自动推进时钟</label>
                <label class="mari-sched-check"><input type="checkbox" data-sched-cfg="autoPlace" ${cfg.autoPlace ? 'checked' : ''}> 角色跟着日程换房（仅当上一时段也在日程位置时）</label>
            </div>
            <div class="mari-sched-insp-sec">
                <div class="mari-sched-insp-title">🗺 地图与房间 <button class="mari-sched-mini-btn" data-sched-map-edit="${cfg.mapSource === 'custom' ? '1' : '0'}">${cfg.mapSource === 'custom' ? '编辑自定义房间' : '✏ 改成自定义'}</button></div>
                <label class="mari-sched-fld"><span>房间来源（AI 生成作息 / 房间下拉都用这份地图）</span>
                    <select data-sched-map-source>
                        <option value="auto" ${cfg.mapSource === 'auto' ? 'selected' : ''}>自动（有户型图用户型图，否则节点地图）</option>
                        <option value="homemap" ${cfg.mapSource === 'homemap' ? 'selected' : ''}>家庭户型图（家 · 半景大宅）</option>
                        <option value="nodemap" ${cfg.mapSource === 'nodemap' ? 'selected' : ''}>当前节点地图</option>
                        <option value="custom" ${cfg.mapSource === 'custom' ? 'selected' : ''}>自定义房间列表</option>
                    </select>
                </label>
                <div class="mari-sched-mapmeta">当前使用：<b>${esc(map.label)}</b> · ${rooms.length} 个房间${map.resolvedSource === 'homemap' ? '（另允许「外出」）' : ''}</div>
                <div class="mari-sched-roomchips">${rooms.map(r => `<span>${esc(r)}</span>`).join('')}${map.resolvedSource === 'homemap' ? '<span class="dim">外出</span>' : ''}</div>
                ${cfg.mapSource === 'custom' ? `<textarea class="mari-sched-maprooms" data-sched-map-rooms rows="3" spellcheck="false" placeholder="每行一个房间名，例如：主卧&#10;客厅&#10;厨房">${esc(mapRoomsForCustom)}</textarea>
                <div class="mari-sched-hint">每行 / 逗号分隔一个房间名。AI 生成作息和房间下拉都会按这里的列表来；想用地图里的房间，切回上面「家庭户型图 / 当前节点地图」即可。</div>` : `<div class="mari-sched-hint">AI 生成作息和房间下拉都按这份地图的原文房间名，生成结果会自动对齐；你重画地图 / 换地图后，切一下来源或点「✨ AI 生成作息」就能跟着新地图配合。</div>`}
            </div>
            <div class="mari-sched-insp-sec">
                <div class="mari-sched-insp-title">位置偏差 <span class="mari-sched-badge ${snap.deviations.length ? 'warn' : ''}">${snap.deviations.length}</span></div>
                ${devs || '<div class="mari-sched-insp-empty small">所有角色都在日程位置</div>'}
            </div>
        </div>`;
}

export function renderPromptTabHtml() {
    const { widget, cfg, state } = panelDraft;
    const text = renderSchedulePrompt(widget, state, cfg);
    return `
        <div class="mari-sched-prompttab">
            <div class="mari-sched-promptbar">
                <span>这是当前时间下实际会注入大模型的完整提示词（模板 + 实时计算的作息快照）。</span>
                <button class="mari-sched-btn" data-sched-edit-template>✎ 编辑提示词模板</button>
            </div>
            <pre class="mari-sched-promptpre" id="mari-sched-prompt-pre">${esc(text)}</pre>
            <div class="mari-sched-placeholders">
                <b>可用占位符：</b>
                <code>{{time}}</code> 当前游戏时间 ·
                <code>{{step}}</code> 每回合推进 ·
                <code>{{noise}}</code> 当前房间动静 ·
                <code>{{noise_max}}</code> 峰值动静 ·
                <code>{{present}}</code> 在场角色 ·
                <code>{{char_schedules}}</code> 每角色当前时段/下一段 ·
                <code>{{upcoming_events}}</code> 预告即将触发 ·
                <code>{{deviations}}</code> 位置偏差
            </div>
        </div>`;
}

export function currentScheduleGenPrompt() {
    const tpl = panelCtx && typeof panelCtx.getScheduleGenPrompt === 'function' ? panelCtx.getScheduleGenPrompt() : '';
    return buildScheduleGenPrompt(panelDraft.state, panelDraft.cfg, panelDraft.genExtra || '', tpl);
}

export function renderAiTabHtml() {
    const { state, cfg } = panelDraft;
    const map = scheduleMapInfo(state, cfg);
    const rooms = map.rooms.slice();
    if (map.resolvedSource === 'homemap' && !rooms.includes('外出')) rooms.push('外出');
    const promptText = (panelDraft.genPromptDirty && panelDraft.genPrompt) ? panelDraft.genPrompt : currentScheduleGenPrompt();
    const busy = !!panelDraft.genBusy;
    return `
        <div class="mari-sched-aitab">
            <div class="mari-sched-aicard">
                <div class="mari-sched-ainote">✨ 让模型按当前世界设定、角色资料、所选地图房间和已有作息，生成一份 24 小时连续作息 JSON。程序会自动校验：角色名必须对得上、房间名对齐所选地图、补齐空档、裁掉重叠。生成结果只进时间轴草稿（不自动保存），你检查 / 拖动修改后再点「保存时间轴」。</div>
                <div class="mari-sched-aicur">当前地图：<b>${esc(map.label)}</b> · ${rooms.length} 个房间：${esc(rooms.slice(0, 18).join('、'))}${rooms.length > 18 ? '…' : ''}
                    <button class="mari-sched-mini-btn" data-sched-gen-gomap>改地图来源</button></div>
                <label class="mari-sched-fld"><span>这次想让模型怎么排（可选，只影响本次生成）</span>
                    <textarea data-sched-gen-extra rows="2" placeholder="例如：王秀兰晚上洗完澡在卧室；王建国下午常喝醉在客厅；给两人留一些容易独处 / 会被打断的时段">${esc(panelDraft.genExtra || '')}</textarea></label>
                <div class="mari-sched-promptbar">
                    <span>发给模型的完整生成提示词（可临时改；想永久改默认模板请到 设置 → HUD 控件 → 作息调度台 · AI 生成作息提示词）</span>
                    <button class="mari-sched-btn" data-sched-gen-refresh>↺ 按当前地图 / 角色重算提示词</button>
                </div>
                <textarea class="mari-sched-genprompt" data-sched-gen-prompt rows="13" spellcheck="false" ${busy ? 'disabled' : ''}>${esc(promptText)}</textarea>
                ${panelDraft.genError ? `<div class="mari-sched-genmsg error">⚠ ${esc(panelDraft.genError)}</div>` : ''}
                ${panelDraft.genReport ? `<div class="mari-sched-genmsg ok">✅ 上次生成结果：${esc(panelDraft.genReport.summary)}</div>` : ''}
                <div class="mari-sched-btnrow">
                    <button class="mari-sched-btn primary" data-sched-gen-run ${busy ? 'disabled' : ''}>${busy ? '⏳ 模型正在生成作息…' : '✨ 让模型生成作息'}</button>
                    ${panelDraft.preGenCfg ? '<button class="mari-sched-btn" data-sched-gen-undo>↩ 恢复生成前作息</button>' : ''}
                </div>
                <div class="mari-sched-hint">生成会用当前酒馆连接的模型静默跑一次（不写入聊天记录，可在设置 → 日志里看请求）；失败或 JSON 不合法时保留当前作息不动。</div>
            </div>
        </div>`;
}

export function renderJsonTabHtml() {
    const { cfg } = panelDraft;
    return `
        <div class="mari-sched-jsontab">
            <div class="mari-sched-promptbar">
                <span>直接编辑完整作息 JSON（角色轨 / 时间块 / 动静 / 门状态 / 推进设置）。改完点「应用 JSON」回到时间轴预览，再点保存。</span>
                <button class="mari-sched-btn" data-sched-apply-json>应用 JSON 到时间轴</button>
            </div>
            <textarea class="mari-sched-jsonarea" id="mari-sched-json-area" spellcheck="false">${esc(JSON.stringify(cfg, null, 2))}</textarea>
        </div>`;
}

export function panelHtml() {
    const { widget, cfg, state, tab, dirty } = panelDraft;
    const snap = scheduleSnapshot(state, Object.assign({}, widget, { scheduleConfig: JSON.stringify(cfg) }));
    const tabs = [['timeline', '时间轴编辑'], ['ai', '✨ AI 生成作息'], ['prompt', '发给模型的提示词'], ['json', '作息 JSON']];
    return `
        <div class="mari-sched-backdrop" data-sched-close></div>
        <div class="mari-sched-win" id="mari-sched-win">
            <div class="mari-sched-head" data-sched-win-drag>
                <div class="mari-sched-title">🕒 多角色作息 · 动静调度台 ${dirty ? '<span class="mari-sched-dirty">● 未保存</span>' : ''}</div>
                <div class="mari-sched-clock">
                    <span class="mari-sched-clocktxt">${esc(snap.timeText)}</span>
                    <span class="mari-sched-pausedflag">${snap.paused ? '⏸ 已暂停走表' : '▶ 自动走表'}</span>
                </div>
                <div class="mari-sched-headbtns">
                    <button class="mari-sched-btn" data-sched-act="pause">${snap.paused ? '▶ 继续走表' : '⏸ 暂停走表'}</button>
                    <button class="mari-sched-btn" data-sched-advance="-5">-5分</button>
                    <button class="mari-sched-btn" data-sched-advance="${cfg.stepMinutes}">+${cfg.stepMinutes}分</button>
                    <button class="mari-sched-btn" data-sched-advance="30">+30分</button>
                    <button class="mari-sched-btn primary" data-sched-save>💾 保存时间轴</button>
                    <button class="mari-sched-btn" data-sched-close title="关闭">✕</button>
                </div>
            </div>
            <div class="mari-sched-tabs">
                ${tabs.map(([k, l]) => `<button class="mari-sched-tab ${tab === k ? 'active' : ''}" data-sched-tab="${k}">${l}</button>`).join('')}
                <div class="mari-sched-headtip">当前 ${esc(snap.timeText)} · 峰值动静 ${snap.maxNoise} · 偏差 ${snap.deviations.length}${dirty ? ' · 记得保存' : ''}</div>
            </div>
            <div class="mari-sched-main">
                ${tab === 'timeline' ? `<div class="mari-sched-tlwrap">${renderTimelineHtml()}${renderInspectorHtml()}</div>` : (tab === 'prompt' ? renderPromptTabHtml() : (tab === 'json' ? renderJsonTabHtml() : renderAiTabHtml()))}
            </div>
            <div class="mari-sched-resize" title="拖动调整窗口大小"></div>
        </div>`;
}

export function getDraftBlock() {
    const { cfg, selected } = panelDraft;
    if (!selected) return null;
    const ch = cfg.characters.find(c => c.id === selected.charId);
    const b = ch && ch.blocks.find(x => x.id === selected.blockId);
    return ch && b ? { ch, b } : null;
}

export function saveDraftToWidget() {
    const cfg = normalizeScheduleConfig(panelDraft.cfg);
    panelDraft.cfg = cfg;
    const nextWidget = clone(panelDraft.widget);
    nextWidget.scheduleConfig = JSON.stringify(cfg);
    nextWidget.config = Object.assign({}, nextWidget.config || {}, { scheduleConfig: nextWidget.scheduleConfig });
    return nextWidget;
}

export async function doSave(reason = '') {
    if (!panelCtx) return;
    const nextWidget = saveDraftToWidget();
    const nextWidgets = ((panelDraft.state && panelDraft.state.hud && panelDraft.state.hud.widgets) || []).map(w => String(w.id) === String(nextWidget.id) ? nextWidget : w);
    try {
        await panelCtx.saveWidgets(nextWidgets);
        panelDraft.widget = nextWidget;
        panelDraft.dirty = false;
        panelDraft.genReport = null;
        panelDraft.genError = '';
        panelDraft.preGenCfg = null;
        try { await panelCtx.scheduleAction(nextWidget.id, 'sync', {}); } catch (_) { /* ignore */ }
        await reloadPanelState();
        if (reason) panelCtx.toast(reason);
        renderPanel();
    } catch (err) {
        panelCtx.toast('保存失败：' + (err && err.message ? err.message : err));
    }
}

export async function reloadPanelState() {
    if (!panelCtx) return;
    try {
        const st = await panelCtx.getState();
        if (st && st.hud && st.hud.widgets) {
            const w = findWidgetInState(st, panelDraft.widget.id);
            if (w) {
                panelDraft.state = st;
                panelDraft.widget = clone(w);
            }
        }
    } catch (_) { /* ignore */ }
}

export async function doAction(action, payload) {
    if (!panelCtx) return;
    if (panelDraft.dirty && action !== 'sync') {
        panelCtx.toast('时间轴有未保存修改：先保存时间轴，再操作时间 / 偏差');
        return;
    }
    try {
        await panelCtx.scheduleAction(panelDraft.widget.id, action, payload || {});
        await reloadPanelState();
        // 重新按服务端保存的配置刷新 draft（避免旧草稿覆盖服务端状态）
        panelDraft.cfg = parseScheduleConfig(panelDraft.widget.scheduleConfig);
        renderPanel();
    } catch (err) {
        panelCtx.toast('操作失败：' + (err && err.message ? err.message : err));
    }
}

export function addBlockForChar(charId, startMin) {
    const { cfg } = panelDraft;
    const ch = cfg.characters.find(c => c.id === charId);
    if (!ch) return;
    if (ch.blocks.length >= 80) { panelCtx.toast('一个角色最多 80 个时段'); return; }
    const snap = ch.blocks;
    const s = clamp(Math.round((startMin == null ? 8 * 60 : startMin) / 5) * 5, 0, 1435);
    const b = {
        id: `${ch.id}_b${Date.now().toString(36)}${Math.floor(Math.random() * 100)}`,
        start: scheduleMinutesToTime(s), end: scheduleMinutesToTime(Math.min(1440, s + 60) % 1440 || 0),
        room: '', action: '新时段', noise: 15, door: '', locked: false, note: '', enabled: true,
    };
    if (s + 60 >= 1440) b.end = '24:00';
    ch.blocks.push(b);
    ch.blocks.sort((a, c) => scheduleTimeToMinutes(a.start) - scheduleTimeToMinutes(c.start));
    panelDraft.selected = { charId, blockId: b.id };
    panelDraft.dirty = true;
    renderPanel();
}

export function syncBlockVisualDuringDrag(el, b, mode) {
    const inner = el.querySelector('.mari-sched-blk-inner');
    if (!inner) return;
    const act = inner.querySelector('.mari-sched-blk-act');
    const meta = inner.querySelector('.mari-sched-blk-meta');
    if (meta) meta.textContent = `${b.room || '未指定'} · 🔊${b.noise}${b.locked ? ' · 🔒' : ''}`;
    el.title = `${b.start}–${b.end} ${b.room} ${b.action} 动静${b.noise}`;
}

export function applyDragDelta(b, orig, deltaMin, mode, snapStep) {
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

export function wireTimelineInteractions(win) {
    const { cfg } = panelDraft;
    const snapStep = Math.max(5, Math.min(cfg.stepMinutes, 15));
    // 点击 / 拖动时间块
    win.querySelectorAll('.mari-sched-block').forEach(el => {
        const charId = el.dataset.charId;
        const blockId = el.dataset.blockId;
        const isWrap = el.dataset.seg !== 'main';
        const track = el.closest('.mari-sched-track');
        el.addEventListener('pointerdown', ev => {
            if (ev.button !== 0) return;
            ev.stopPropagation();
            panelDraft.selected = { charId, blockId };
            const got = getDraftBlock();
            if (!got) return;
            if (isWrap) {
                // 跨午夜的第二段只用于选中编辑，拖动请用主段
                renderPanel();
                return;
            }
            const orig = clone(got.b);
            const mode = ev.target.classList.contains('mari-sched-rz-l') ? 'resize-l'
                : (ev.target.classList.contains('mari-sched-rz-r') ? 'resize-r' : 'move');
            const rect = track.getBoundingClientRect();
            const pxPerMin = rect.width / 1440;
            const startX = ev.clientX;
            let moved = false;
            el.setPointerCapture && el.setPointerCapture(ev.pointerId);
            const onMove = e => {
                const deltaMin = (e.clientX - startX) / pxPerMin;
                if (Math.abs(e.clientX - startX) > 3) moved = true;
                applyDragDelta(got.b, orig, deltaMin, mode, snapStep);
                // 视觉实时更新
                const segs = blockSegments(got.b);
                const mainSeg = segs[0];
                el.style.left = (mainSeg.s / 1440 * 100).toFixed(3) + '%';
                el.style.width = (Math.max(0.2, (mainSeg.e - mainSeg.s) / 1440 * 100)).toFixed(3) + '%';
                syncBlockVisualDuringDrag(el, got.b, mode);
            };
            const onUp = () => {
                window.removeEventListener('pointermove', onMove);
                window.removeEventListener('pointerup', onUp);
                if (moved) {
                    panelDraft.dirty = true;
                    // 规范化时间并重绘
                    const fixed = normalizeScheduleConfig(panelDraft.cfg);
                    panelDraft.cfg = fixed;
                }
                renderPanel();
            };
            window.addEventListener('pointermove', onMove);
            window.addEventListener('pointerup', onUp);
        });
    });
    // 双击空白轨新增
    win.querySelectorAll('.mari-sched-track').forEach(track => {
        track.addEventListener('dblclick', ev => {
            if (ev.target.closest('.mari-sched-block')) return;
            const rect = track.getBoundingClientRect();
            const pct = clamp((ev.clientX - rect.left) / rect.width, 0, 1);
            const min = Math.round((pct * 1440) / snapStep) * snapStep;
            addBlockForChar(track.dataset.charId, min);
        });
    });
}

export function wireInspector(win) {
    const got = getDraftBlock();
    win.querySelectorAll('[data-sched-blk]').forEach(inp => {
        const key = inp.dataset.schedBlk;
        const apply = () => {
            if (!got) return;
            const b = got.b;
            if (key === 'locked') b.locked = !!inp.checked;
            else if (key === 'noise') {
                b.noise = clamp(Math.round(Number(inp.value) || 0), 0, 100);
                const val = win.querySelector('[data-sched-noise-val]');
                if (val) val.textContent = String(b.noise);
                const fld = inp.closest('.mari-sched-fld');
                if (fld) fld.querySelector('span').innerHTML = `动静 <b data-sched-noise-val>${b.noise}</b>（0 几乎无声 / 100 很吵，${scheduleNoiseWord(b.noise)}）`;
            } else if (key === 'start' || key === 'end') {
                const v = String(inp.value || '').trim();
                const tm = scheduleTimeToMinutes(v);
                if (!Number.isFinite(tm) || (key === 'start' && tm >= 1440) || (key === 'end' && tm > 1440)) {
                    panelCtx.toast('时间格式应为 HH:MM（结束可填 24:00）');
                    renderPanel();
                    return;
                }
                b[key] = (key === 'end' && tm === 1440) ? '24:00' : scheduleMinutesToTime(tm);
            } else {
                b[key] = String(inp.value || '');
            }
            got.ch.blocks.sort((a, c) => scheduleTimeToMinutes(a.start) - scheduleTimeToMinutes(c.start));
            panelDraft.dirty = true;
            if (key !== 'note') renderPanel();
        };
        if (inp.tagName === 'SELECT' || inp.type === 'checkbox') inp.addEventListener('change', apply);
        else inp.addEventListener('change', apply);
    });
    const dupBtn = win.querySelector('[data-sched-dup-block]');
    if (dupBtn) dupBtn.addEventListener('click', () => {
        if (!got) return;
        const nb = clone(got.b);
        nb.id = `${got.ch.id}_b${Date.now().toString(36)}${Math.floor(Math.random() * 100)}`;
        nb.action = (nb.action || '时段') + '（副本）';
        got.ch.blocks.push(nb);
        got.ch.blocks.sort((a, c) => scheduleTimeToMinutes(a.start) - scheduleTimeToMinutes(c.start));
        panelDraft.selected = { charId: got.ch.id, blockId: nb.id };
        panelDraft.dirty = true;
        renderPanel();
    });
    const delBtn = win.querySelector('[data-sched-del-block]');
    if (delBtn) delBtn.addEventListener('click', () => {
        if (!got) return;
        got.ch.blocks = got.ch.blocks.filter(x => x.id !== got.b.id);
        panelDraft.selected = null;
        panelDraft.dirty = true;
        renderPanel();
    });
    // 角色轨管理
    win.querySelectorAll('[data-sched-char-name]').forEach(inp => {
        inp.addEventListener('change', () => {
            const ch = cfgFind(inp.dataset.schedCharName);
            const v = String(inp.value || '').trim().slice(0, 40);
            if (!ch || !v) { renderPanel(); return; }
            ch.name = v; panelDraft.dirty = true; renderPanel();
        });
    });
    win.querySelectorAll('[data-sched-char-color]').forEach(inp => {
        inp.addEventListener('change', () => {
            const ch = cfgFind(inp.dataset.schedCharColor);
            if (!ch) return;
            ch.color = inp.value; panelDraft.dirty = true; renderPanel();
        });
    });
    win.querySelectorAll('[data-sched-del-char]').forEach(btn => btn.addEventListener('click', () => {
        const { cfg } = panelDraft;
        if (cfg.characters.length <= 1) { panelCtx.toast('至少保留一个角色轨'); return; }
        const ch = cfgFind(btn.dataset.schedDelChar);
        if (!ch) return;
        cfg.characters = cfg.characters.filter(c => c.id !== ch.id);
        panelDraft.selected = null;
        panelDraft.dirty = true;
        renderPanel();
    }));
    const addChar = win.querySelector('[data-sched-add-char]');
    if (addChar) addChar.addEventListener('click', () => {
        const { cfg } = panelDraft;
        if (cfg.characters.length >= 10) { panelCtx.toast('最多 10 个角色轨'); return; }
        const idx = cfg.characters.length;
        const id = `char_${idx + 1}_${Date.now().toString(36).slice(-3)}`;
        const color = SCHEDULE_COLORS[idx % SCHEDULE_COLORS.length];
        cfg.characters.push({
            id, name: `角色${idx + 1}`, color, role: '',
            blocks: [
                { id: `${id}_sleep`, start: '00:00', end: '07:00', room: '主卧', action: '睡觉', noise: 5, door: 'closed', locked: false, note: '', enabled: true },
                { id: `${id}_day`, start: '07:00', end: '23:00', room: '客厅', action: '自由活动', noise: 25, door: 'open', locked: false, note: '', enabled: true },
                { id: `${id}_night`, start: '23:00', end: '24:00', room: '主卧', action: '睡觉', noise: 5, door: 'closed', locked: false, note: '', enabled: true },
            ],
        });
        panelDraft.dirty = true;
        renderPanel();
    });
    // 配置项
    win.querySelectorAll('[data-sched-cfg]').forEach(inp => {
        inp.addEventListener('change', () => {
            const key = inp.dataset.schedCfg;
            const { cfg } = panelDraft;
            if (inp.type === 'checkbox') cfg[key] = !!inp.checked;
            else {
                const v = Number(inp.value);
                if (!Number.isFinite(v)) { renderPanel(); return; }
                if (key === 'stepMinutes') cfg.stepMinutes = clamp(Math.round(v), 1, 240);
                else if (key === 'lookaheadMinutes') cfg.lookaheadMinutes = clamp(Math.round(v), 10, 720);
                else if (key === 'baselineNoise') cfg.baselineNoise = clamp(Math.round(v), 0, 100);
            }
            panelDraft.dirty = true;
            renderPanel();
        });
    });
    // 地图与房间配置（AI 生成作息和房间下拉都依赖这里）
    const mapSourceSel = win.querySelector('[data-sched-map-source]');
    if (mapSourceSel) mapSourceSel.addEventListener('change', () => {
        const prev = scheduleMapInfo(panelDraft.state, panelDraft.cfg).rooms.slice();
        const v = ['auto', 'homemap', 'nodemap', 'custom'].includes(mapSourceSel.value) ? mapSourceSel.value : 'auto';
        panelDraft.cfg.mapSource = v;
        if (v === 'custom') {
            const cur = Array.isArray(panelDraft.cfg.rooms) ? panelDraft.cfg.rooms.filter(Boolean) : [];
            panelDraft.cfg.rooms = cur.length ? cur : prev;
        }
        panelDraft.dirty = true;
        panelDraft.genReport = null;
        panelDraft.genError = '';
        panelDraft.genPromptDirty = false;
        panelDraft.genPrompt = '';
        renderPanel();
    });
    win.querySelectorAll('[data-sched-map-rooms]').forEach(ta => ta.addEventListener('change', () => {
        const raw = String(ta.value || '').split(/[\n,，、;；]+/).map(s => s.trim().slice(0, 40)).filter(Boolean);
        const uniq = raw.filter((x, i) => raw.indexOf(x) === i).slice(0, 80);
        panelDraft.cfg.mapSource = 'custom';
        panelDraft.cfg.rooms = uniq;
        panelDraft.dirty = true;
        panelDraft.genReport = null;
        panelDraft.genError = '';
        panelDraft.genPromptDirty = false;
        panelDraft.genPrompt = '';
        renderPanel();
    }));
    const mapEditBtn = win.querySelector('[data-sched-map-edit]');
    if (mapEditBtn) mapEditBtn.addEventListener('click', () => {
        if (panelDraft.cfg.mapSource === 'custom') {
            const ta = win.querySelector('[data-sched-map-rooms]');
            if (ta) { ta.focus(); if (ta.select) ta.select(); }
            return;
        }
        const info = scheduleMapInfo(panelDraft.state, panelDraft.cfg);
        panelDraft.cfg.mapSource = 'custom';
        panelDraft.cfg.rooms = info.rooms.slice();
        panelDraft.dirty = true;
        panelDraft.genReport = null;
        panelDraft.genPromptDirty = false;
        panelDraft.genPrompt = '';
        renderPanel();
    });
    // 偏差处理（走服务端 action）
    win.querySelectorAll('[data-sched-resolve]').forEach(btn => btn.addEventListener('click', () => {
        doAction('resolveDeviation', { id: btn.dataset.schedResolve, ignore: btn.dataset.ignore === '1' });
    }));
}

export async function runScheduleGeneration() {
    if (!panelDraft || panelDraft.genBusy) return;
    if (!panelCtx || typeof panelCtx.generateSchedule !== 'function') {
        panelDraft.genError = '当前页面还没接入模型生成接口（请手动重启酒馆 / 重新加载扩展后重试）';
        panelDraft.tab = 'ai';
        renderPanel();
        return;
    }
    const ta = document.querySelector('#mari-schedule-panel [data-sched-gen-prompt]');
    const prompt = String(ta ? ta.value : ((panelDraft.genPromptDirty && panelDraft.genPrompt) ? panelDraft.genPrompt : currentScheduleGenPrompt())).trim();
    if (!prompt) {
        panelDraft.genError = '生成提示词为空：先点「按当前地图 / 角色重算提示词」，或手动填写提示词';
        renderPanel();
        return;
    }
    if (panelDraft.dirty && !window.confirm('时间轴有未保存修改，生成新作息会先覆盖当前草稿（生成后可以用「恢复生成前作息」撤回）。继续吗？')) return;
    const widgetId = panelDraft.widget.id;
    const token = panelDraft.genToken;
    const beforeSnapshot = clone(panelDraft.cfg);
    panelDraft.genBusy = true;
    panelDraft.genError = '';
    panelDraft.genPrompt = prompt;
    panelDraft.genPromptDirty = true;
    renderPanel();
    try {
        const raw = await panelCtx.generateSchedule(prompt);
        if (!panelDraft || panelDraft.genToken !== token) return;
        const charList = panelDraft.cfg.characters.map(c => ({ name: c.name, color: c.color, role: c.role }));
        const map = scheduleMapInfo(panelDraft.state, panelDraft.cfg);
        const allowed = map.rooms.slice();
        if (map.resolvedSource === 'homemap' && !allowed.includes('外出')) allowed.push('外出');
        const parsed = parseScheduleGenerationOutput(raw, { baseCfg: panelDraft.cfg, characters: charList, allowedRooms: allowed, state: panelDraft.state });
        panelDraft.genBusy = false;
        if (!parsed.ok) {
            panelDraft.genError = parsed.error || '模型返回内容解析失败';
            panelDraft.genReport = null;
            renderPanel();
            if (panelCtx && panelCtx.toast) panelCtx.toast('生成结果无法解析，已保留原作息：' + panelDraft.genError);
            return;
        }
        panelDraft.preGenCfg = beforeSnapshot;
        panelDraft.cfg = parsed.cfg;
        panelDraft.selected = null;
        panelDraft.dirty = true;
        panelDraft.genReport = parsed.report || { summary: '已生成' };
        panelDraft.tab = 'timeline';
        renderPanel();
        if (panelCtx && panelCtx.toast) panelCtx.toast('已生成并应用到时间轴草稿（还没保存），检查后点「保存时间轴」');
    } catch (err) {
        if (!panelDraft || panelDraft.genToken !== token) return;
        panelDraft.genBusy = false;
        panelDraft.genError = '模型调用失败：' + (err && err.message ? err.message : String(err));
        renderPanel();
        if (panelCtx && panelCtx.toast) panelCtx.toast(panelDraft.genError);
    }
}

export function cfgFind(charId) {
    return (panelDraft && panelDraft.cfg && panelDraft.cfg.characters.find(c => c.id === charId)) || null;
}

export function wirePanelEvents(win) {
    // tabs
    win.querySelectorAll('[data-sched-tab]').forEach(btn => btn.addEventListener('click', () => {
        panelDraft.tab = btn.dataset.schedTab;
        renderPanel();
    }));
    // header actions
    win.querySelectorAll('[data-sched-close]').forEach(el => el.addEventListener('click', ev => {
        ev.preventDefault();
        if (panelDraft.dirty) {
            if (!window.confirm('时间轴有未保存修改，确定关闭吗？')) return;
        }
        closeSchedulePanel();
    }));
    win.querySelectorAll('[data-sched-act]').forEach(btn => btn.addEventListener('click', () => {
        doAction(btn.dataset.schedAct, {});
    }));
    win.querySelectorAll('[data-sched-advance]').forEach(btn => btn.addEventListener('click', () => {
        doAction('advance', { minutes: Number(btn.dataset.schedAdvance) || 0 });
    }));
    const saveBtn = win.querySelector('[data-sched-save]');
    if (saveBtn) saveBtn.addEventListener('click', () => doSave('时间轴已保存'));
    const editTpl = win.querySelector('[data-sched-edit-template]');
    if (editTpl) editTpl.addEventListener('click', () => {
        if (panelDraft.dirty) { panelCtx.toast('先保存时间轴，再编辑提示词模板'); return; }
        const id = panelDraft.widget.id;
        closeSchedulePanel();
        if (panelCtx && panelCtx.openWidgetEditor) panelCtx.openWidgetEditor(id);
    });
    const applyJson = win.querySelector('[data-sched-apply-json]');
    if (applyJson) applyJson.addEventListener('click', () => {
        const ta = win.querySelector('#mari-sched-json-area');
        try {
            const obj = JSON.parse(ta.value);
            if (!obj || !Array.isArray(obj.characters) || !obj.characters.length) throw new Error('需要包含非空 characters 数组');
            panelDraft.cfg = normalizeScheduleConfig(obj);
            panelDraft.selected = null;
            panelDraft.tab = 'timeline';
            panelDraft.dirty = true;
            renderPanel();
            panelCtx.toast('已应用到时间轴，检查后点「保存时间轴」');
        } catch (err) {
            panelCtx.toast('作息 JSON 格式不对：' + (err && err.message ? err.message : err));
        }
    });
    // header drag
    const head = win.querySelector('[data-sched-win-drag]');
    if (head) {
        head.addEventListener('pointerdown', ev => {
            if (ev.target.closest('button, input, select, textarea')) return;
            const rect = win.getBoundingClientRect();
            const offX = ev.clientX - rect.left;
            const offY = ev.clientY - rect.top;
            win.style.transform = 'none';
            win.style.left = rect.left + 'px';
            win.style.top = rect.top + 'px';
            win.style.width = rect.width + 'px';
            win.style.height = rect.height + 'px';
            const onMove = e => {
                const nx = clamp(e.clientX - offX, 0, Math.max(0, window.innerWidth - 160));
                const ny = clamp(e.clientY - offY, 0, Math.max(0, window.innerHeight - 60));
                win.style.left = nx + 'px';
                win.style.top = ny + 'px';
            };
            const onUp = () => {
                window.removeEventListener('pointermove', onMove);
                window.removeEventListener('pointerup', onUp);
            };
            window.addEventListener('pointermove', onMove);
            window.addEventListener('pointerup', onUp);
        });
    }
    // bottom-right resize handle
    const rz = win.querySelector('.mari-sched-resize');
    if (rz) {
        rz.addEventListener('pointerdown', ev => {
            ev.preventDefault();
            const rect = win.getBoundingClientRect();
            if (win.style.transform !== 'none') {
                win.style.transform = 'none';
                win.style.left = rect.left + 'px';
                win.style.top = rect.top + 'px';
            }
            const sw = rect.width, sh = rect.height, sx = ev.clientX, sy = ev.clientY;
            const onMove = e => {
                win.style.width = clamp(sw + e.clientX - sx, 680, window.innerWidth - 16) + 'px';
                win.style.height = clamp(sh + e.clientY - sy, 420, window.innerHeight - 16) + 'px';
            };
            const onUp = () => {
                window.removeEventListener('pointermove', onMove);
                window.removeEventListener('pointerup', onUp);
            };
            window.addEventListener('pointermove', onMove);
            window.addEventListener('pointerup', onUp);
        });
    }
    if (panelDraft.tab === 'timeline') {
        wireTimelineInteractions(win);
        wireInspector(win);
    }
    if (panelDraft.tab === 'ai') {
        win.querySelectorAll('[data-sched-gen-extra]').forEach(el => el.addEventListener('change', () => {
            panelDraft.genExtra = String(el.value || '');
            if (!panelDraft.genPromptDirty) { panelDraft.genPrompt = ''; }
            renderPanel();
        }));
        win.querySelectorAll('[data-sched-gen-prompt]').forEach(el => el.addEventListener('input', () => {
            panelDraft.genPrompt = String(el.value || '');
            panelDraft.genPromptDirty = true;
        }));
        win.querySelectorAll('[data-sched-gen-refresh]').forEach(btn => btn.addEventListener('click', () => {
            panelDraft.genPromptDirty = false;
            panelDraft.genPrompt = '';
            panelDraft.genError = '';
            renderPanel();
        }));
        win.querySelectorAll('[data-sched-gen-gomap]').forEach(btn => btn.addEventListener('click', () => {
            panelDraft.tab = 'timeline';
            renderPanel();
        }));
        win.querySelectorAll('[data-sched-gen-run]').forEach(btn => btn.addEventListener('click', () => { runScheduleGeneration(); }));
    }
    win.querySelectorAll('[data-sched-gen-undo]').forEach(btn => btn.addEventListener('click', () => {
        if (!panelDraft || !panelDraft.preGenCfg) return;
        panelDraft.cfg = normalizeScheduleConfig(clone(panelDraft.preGenCfg));
        panelDraft.preGenCfg = null;
        panelDraft.genReport = null;
        panelDraft.genError = '';
        panelDraft.selected = null;
        panelDraft.dirty = true;
        renderPanel();
        if (panelCtx && panelCtx.toast) panelCtx.toast('已恢复生成前的作息草稿（未保存）');
    }));
}

export function renderPanel() {
    if (!panelEl || !panelDraft) return;
    // 保留窗口位置/尺寸
    const oldWin = panelEl.querySelector('#mari-sched-win');
    const pos = oldWin ? { left: oldWin.style.left, top: oldWin.style.top, width: oldWin.style.width, height: oldWin.style.height, transform: oldWin.style.transform } : null;
    panelEl.innerHTML = panelHtml();
    const win = panelEl.querySelector('#mari-sched-win');
    if (win && pos) {
        if (pos.left) win.style.left = pos.left;
        if (pos.top) win.style.top = pos.top;
        if (pos.width) win.style.width = pos.width;
        if (pos.height) win.style.height = pos.height;
        if (pos.transform) win.style.transform = pos.transform;
    }
    if (win) wirePanelEvents(win);
    const backdrop = panelEl.querySelector('.mari-sched-backdrop');
    if (backdrop) backdrop.addEventListener('click', () => {
        if (!panelDraft) return;
        if (panelDraft.dirty) { if (!window.confirm('时间轴有未保存修改，确定关闭吗？')) return; }
        closeSchedulePanel();
    });
}

export async function openSchedulePanel(widgetId, ctx) {
    panelCtx = ctx || {};
    let state = null;
    try { state = panelCtx.getState ? panelCtx.getState() : null; } catch (_) { state = null; }
    if (!state && panelCtx.getStateAsync) { try { state = await panelCtx.getStateAsync(); } catch (_) { state = null; } }
    let widget = findWidgetInState(state, widgetId);
    if (!widget && panelCtx.findWidget) widget = panelCtx.findWidget(widgetId);
    if (!widget) { if (panelCtx.toast) panelCtx.toast('找不到作息调度台控件，请先添加 / 刷新'); return; }
    const cfg = parseScheduleConfig(widget.scheduleConfig);
    panelDraft = {
        widget: clone(widget), cfg, state, tab: 'timeline', selected: null, dirty: false,
        genExtra: '', genPrompt: '', genPromptDirty: false, genBusy: false, genError: '', genReport: null, preGenCfg: null,
        genToken: `${Date.now()}_${Math.random().toString(36).slice(2)}`,
    };
    if (!panelEl) {
        panelEl = document.createElement('div');
        panelEl.id = 'mari-schedule-panel';
        document.body.appendChild(panelEl);
    }
    panelEl.style.display = 'block';
    renderPanel();
    // 如果从未初始化过 runtime，静默 sync 一次（补全位置/记录偏差），不阻断打开
    try {
        const hasRun = widget.scheduleRuntime && typeof widget.scheduleRuntime === 'object' && widget.scheduleRuntime.lastSyncAbs;
        if (!hasRun && panelCtx.scheduleAction) {
            await panelCtx.scheduleAction(widget.id, 'sync', {});
            await reloadPanelState();
            panelDraft.cfg = parseScheduleConfig(panelDraft.widget.scheduleConfig);
            renderPanel();
        }
    } catch (_) { /* ignore */ }
}

export function closeSchedulePanel() {
    if (panelEl) panelEl.style.display = 'none';
    if (panelEl) panelEl.innerHTML = '';
    panelDraft = null;
    panelCtx = null;
}
