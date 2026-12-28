// 作息面板 · 视图渲染（时间轴 / 检查器 / AI 生成 / 提示词 / JSON / 整窗骨架）
import { esc } from '../core/dom.js';
import { icon } from '../ui/icons.js';
import { scheduleGameMinutes, pad2, scheduleTimeToMinutes } from './model.js';
import { buildScheduleGenPrompt } from './gen.js';
import { scheduleSnapshot, scheduleNoiseWord, renderSchedulePrompt } from './runtime.js';
import { blockSegments, scheduleMapInfo, roomOptionsHtml } from './mapinfo.js';
import { ps } from './panel-state.js';

export function renderTimelineHtml() {
    const { cfg, state, selected } = ps.panelDraft;
    const now = scheduleGameMinutes(state);
    const nowMin = now.hour * 60 + now.minute;
    const nowPct = nowMin / 1440 * 100;
    const snap = scheduleSnapshot(state, Object.assign({}, ps.panelDraft.widget, { scheduleConfig: JSON.stringify(cfg) }));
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
                const label = isMain ? `<span class="mari-sched-blk-act">${esc(b.action || '活动')}</span><span class="mari-sched-blk-meta">${esc(b.room || '未指定')} · ${icon('volume-2', { size: 12 })}${b.noise}${b.locked ? ' · ' + icon('lock', { size: 12 }) : ''}</span>` : '';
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
    const genBanner = ps.panelDraft.genReport
        ? `<div class="mari-sched-genbanner"><span>${icon('sparkles')} AI 已生成作息并应用为草稿（还没保存）· ${esc(ps.panelDraft.genReport.summary)}</span>${ps.panelDraft.preGenCfg ? `<button class="mari-sched-mini-btn" data-sched-gen-undo>${icon('refresh-ccw')} 恢复生成前作息</button>` : ''}</div>`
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
    const { cfg, state, selected } = ps.panelDraft;
    const map = scheduleMapInfo(state, cfg);
    const rooms = map.rooms;
    const mapRoomsForCustom = (Array.isArray(cfg.rooms) && cfg.rooms.length ? cfg.rooms : map.rooms).join('\n');
    const snap = scheduleSnapshot(state, Object.assign({}, ps.panelDraft.widget, { scheduleConfig: JSON.stringify(cfg) }));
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
                <div class="mari-sched-insp-title">${icon('map')} 地图与房间 <button class="mari-sched-mini-btn" data-sched-map-edit="${cfg.mapSource === 'custom' ? '1' : '0'}">${cfg.mapSource === 'custom' ? '编辑自定义房间' : icon('pencil') + ' 改成自定义'}</button></div>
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
                <div class="mari-sched-hint">每行 / 逗号分隔一个房间名。AI 生成作息和房间下拉都会按这里的列表来；想用地图里的房间，切回上面「家庭户型图 / 当前节点地图」即可。</div>` : `<div class="mari-sched-hint">AI 生成作息和房间下拉都按这份地图的原文房间名，生成结果会自动对齐；你重画地图 / 换地图后，切一下来源或点「${icon('sparkles')} AI 生成作息」就能跟着新地图配合。</div>`}
            </div>
            <div class="mari-sched-insp-sec">
                <div class="mari-sched-insp-title">位置偏差 <span class="mari-sched-badge ${snap.deviations.length ? 'warn' : ''}">${snap.deviations.length}</span></div>
                ${devs || '<div class="mari-sched-insp-empty small">所有角色都在日程位置</div>'}
            </div>
        </div>`;
}

export function renderPromptTabHtml() {
    const { widget, cfg, state } = ps.panelDraft;
    const text = renderSchedulePrompt(widget, state, cfg);
    return `
        <div class="mari-sched-prompttab">
            <div class="mari-sched-promptbar">
                <span>这是当前时间下实际会注入大模型的完整提示词（模板 + 实时计算的作息快照）。</span>
                <button class="mari-sched-btn" data-sched-edit-template>${icon('pencil')} 编辑提示词模板</button>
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
    const tpl = ps.panelCtx && typeof ps.panelCtx.getScheduleGenPrompt === 'function' ? ps.panelCtx.getScheduleGenPrompt() : '';
    return buildScheduleGenPrompt(ps.panelDraft.state, ps.panelDraft.cfg, ps.panelDraft.genExtra || '', tpl);
}

export function renderAiTabHtml() {
    const { state, cfg } = ps.panelDraft;
    const map = scheduleMapInfo(state, cfg);
    const rooms = map.rooms.slice();
    if (map.resolvedSource === 'homemap' && !rooms.includes('外出')) rooms.push('外出');
    const promptText = (ps.panelDraft.genPromptDirty && ps.panelDraft.genPrompt) ? ps.panelDraft.genPrompt : currentScheduleGenPrompt();
    const busy = !!ps.panelDraft.genBusy;
    return `
        <div class="mari-sched-aitab">
            <div class="mari-sched-aicard">
                <div class="mari-sched-ainote">${icon('sparkles')} 让模型按当前世界设定、角色资料、所选地图房间和已有作息，生成一份 24 小时连续作息 JSON。程序会自动校验：角色名必须对得上、房间名对齐所选地图、补齐空档、裁掉重叠。生成结果只进时间轴草稿（不自动保存），你检查 / 拖动修改后再点「保存时间轴」。</div>
                <div class="mari-sched-aicur">当前地图：<b>${esc(map.label)}</b> · ${rooms.length} 个房间：${esc(rooms.slice(0, 18).join('、'))}${rooms.length > 18 ? '…' : ''}
                    <button class="mari-sched-mini-btn" data-sched-gen-gomap>改地图来源</button></div>
                <label class="mari-sched-fld"><span>这次想让模型怎么排（可选，只影响本次生成）</span>
                    <textarea data-sched-gen-extra rows="2" placeholder="例如：王秀兰晚上洗完澡在卧室；王建国下午常喝醉在客厅；给两人留一些容易独处 / 会被打断的时段">${esc(ps.panelDraft.genExtra || '')}</textarea></label>
                <div class="mari-sched-promptbar">
                    <span>发给模型的完整生成提示词（可临时改；想永久改默认模板请到 设置 → HUD 控件 → 作息调度台 · AI 生成作息提示词）</span>
                    <button class="mari-sched-btn" data-sched-gen-refresh>${icon('refresh-cw')} 按当前地图 / 角色重算提示词</button>
                </div>
                <textarea class="mari-sched-genprompt" data-sched-gen-prompt rows="13" spellcheck="false" ${busy ? 'disabled' : ''}>${esc(promptText)}</textarea>
                ${ps.panelDraft.genError ? `<div class="mari-sched-genmsg error">${icon('alert-triangle')} ${esc(ps.panelDraft.genError)}</div>` : ''}
                ${ps.panelDraft.genReport ? `<div class="mari-sched-genmsg ok">${icon('circle-check')} 上次生成结果：${esc(ps.panelDraft.genReport.summary)}</div>` : ''}
                <div class="mari-sched-btnrow">
                    <button class="mari-sched-btn primary" data-sched-gen-run ${busy ? 'disabled' : ''}>${busy ? icon('clock') + ' 模型正在生成作息…' : icon('sparkles') + ' 让模型生成作息'}</button>
                    ${ps.panelDraft.preGenCfg ? `<button class="mari-sched-btn" data-sched-gen-undo>${icon('refresh-ccw')} 恢复生成前作息</button>` : ''}
                </div>
                <div class="mari-sched-hint">生成会用当前酒馆连接的模型静默跑一次（不写入聊天记录，可在设置 → 日志里看请求）；失败或 JSON 不合法时保留当前作息不动。</div>
            </div>
        </div>`;
}

export function renderJsonTabHtml() {
    const { cfg } = ps.panelDraft;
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
    const { widget, cfg, state, tab, dirty } = ps.panelDraft;
    const snap = scheduleSnapshot(state, Object.assign({}, widget, { scheduleConfig: JSON.stringify(cfg) }));
    const tabs = [['timeline', '时间轴编辑'], ['ai', `${icon('sparkles')} AI 生成作息`], ['prompt', '发给模型的提示词'], ['json', '作息 JSON']];
    return `
        <div class="mari-sched-backdrop" data-sched-close></div>
        <div class="mari-sched-win" id="mari-sched-win">
            <div class="mari-sched-head" data-sched-win-drag>
                <div class="mari-sched-title">${icon('clock')} 多角色作息 · 动静调度台 ${dirty ? '<span class="mari-sched-dirty">● 未保存</span>' : ''}</div>
                <div class="mari-sched-clock">
                    <span class="mari-sched-clocktxt">${esc(snap.timeText)}</span>
                    <span class="mari-sched-pausedflag">${snap.paused ? icon('pause') + ' 已暂停走表' : icon('play') + ' 自动走表'}</span>
                </div>
                <div class="mari-sched-headbtns">
                    <button class="mari-sched-btn" data-sched-act="pause">${snap.paused ? icon('play') + ' 继续走表' : icon('pause') + ' 暂停走表'}</button>
                    <button class="mari-sched-btn" data-sched-advance="-5">-5分</button>
                    <button class="mari-sched-btn" data-sched-advance="${cfg.stepMinutes}">+${cfg.stepMinutes}分</button>
                    <button class="mari-sched-btn" data-sched-advance="30">+30分</button>
                    <button class="mari-sched-btn primary" data-sched-save>${icon('save')} 保存时间轴</button>
                    <button class="mari-sched-btn" data-sched-close title="关闭">${icon('x')}</button>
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
