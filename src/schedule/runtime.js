// 多角色作息 · 运行期：快照、字段读取、提示词渲染、HUD 卡片（P3 从 schedule.js 拆出）
import { esc } from '../core/dom.js';
import { scheduleTimeToMinutes, normText, parseScheduleConfig, scheduleGameMinutes, clamp, scheduleMinutesToTime, SCHEDULE_DEFAULT_PROMPT } from './model.js';

export function blockDuration(b) {
    const s = scheduleTimeToMinutes(b.start);
    let e = scheduleTimeToMinutes(b.end);
    if (e === 1440) e = 0;
    let d = e > s ? e - s : (e + 1440 - s);
    if (!Number.isFinite(d) || d <= 0) d = 1440;
    return d;
}
export function blockOccurrences(block, nowAbs) {
    const s = scheduleTimeToMinutes(block.start);
    const dur = blockDuration(block);
    const dayStart = Math.floor(nowAbs / 1440) * 1440;
    const out = [];
    for (let k = -1; k <= 2; k++) {
        const startAbs = dayStart + k * 1440 + s;
        out.push({ block, startAbs, endAbs: startAbs + dur });
    }
    return out;
}
export function blockAt(char, nowAbs) {
    let best = null;
    for (const b of (char.blocks || [])) {
        if (b.enabled === false) continue;
        for (const occ of blockOccurrences(b, nowAbs)) {
            if (nowAbs >= occ.startAbs && nowAbs < occ.endAbs) {
                if (!best || occ.startAbs > best.startAbs) best = occ;
            }
        }
    }
    return best;
}
export function nextBlockStart(char, nowAbs) {
    let best = null;
    for (const b of (char.blocks || [])) {
        if (b.enabled === false) continue;
        for (const occ of blockOccurrences(b, nowAbs)) {
            if (occ.startAbs <= nowAbs) continue;
            if (!best || occ.startAbs < best.startAbs) best = occ;
        }
    }
    return best;
}
export function charLocation(state, name) {
    const key = normText(name);
    const hudChars = (state && state.hud && Array.isArray(state.hud.chars)) ? state.hud.chars : [];
    const hc = hudChars.find(c => c && normText(c.name) === key);
    if (hc) return { location: String(hc.location || '').trim(), present: hc.present !== false };
    const npcs = (state && state.world && Array.isArray(state.world.npcs)) ? state.world.npcs : [];
    const np = npcs.find(c => c && normText(c.name) === key);
    if (np) return { location: String(np.location || np.room || '').trim(), present: np.present !== false };
    return { location: '', present: false };
}
export function runtimeOf(widget) {
    let rt = widget && widget.scheduleRuntime;
    if (typeof rt === 'string') { try { rt = JSON.parse(rt); } catch (_) { rt = {}; } }
    if (!rt || typeof rt !== 'object') rt = {};
    if (!Array.isArray(rt.deviations)) rt.deviations = [];
    if (!Array.isArray(rt.ignored)) rt.ignored = [];
    if (!rt.lastExpected || typeof rt.lastExpected !== 'object') rt.lastExpected = {};
    return rt;
}

export function scheduleNoiseWord(n) {
    const v = Number(n) || 0;
    if (v <= 8) return '几乎无声';
    if (v <= 20) return '轻微';
    if (v <= 40) return '中等';
    if (v <= 65) return '明显';
    return '很吵';
}
export function scheduleDoorLabel(door, locked) {
    if (locked) return '门锁着';
    if (door === 'open') return '门开着';
    if (door === 'ajar') return '门虚掩';
    if (door === 'closed') return '门关着';
    return '门状态未记';
}

export function scheduleSnapshot(state, widget) {
    const cfg = parseScheduleConfig(widget && widget.scheduleConfig);
    const rt = runtimeOf(widget);
    const g = scheduleGameMinutes(state);
    const nowAbs = g.abs;
    const chars = [];
    const upcoming = [];
    const roomNoise = {};
    let maxNoise = 0, totalNoise = 0;
    for (const ch of cfg.characters) {
        const occ = blockAt(ch, nowAbs);
        const block = occ ? occ.block : null;
        const expectedRoom = block ? block.room : '';
        const loc = charLocation(state, ch.name);
        const actualRoom = loc.location || '';
        let status = 'free';
        if (block) status = !actualRoom ? 'unassigned' : (normText(actualRoom) === normText(expectedRoom) ? 'on_track' : 'deviation');
        const noise = block ? clamp(block.noise, 0, 100) : 0;
        if (block) {
            maxNoise = Math.max(maxNoise, noise);
            totalNoise += noise;
            const rk = actualRoom || expectedRoom || '未知';
            roomNoise[rk] = Math.max(roomNoise[rk] || 0, noise);
        }
        const nextOcc = nextBlockStart(ch, nowAbs);
        const next = nextOcc ? {
            at: scheduleMinutesToTime(((nextOcc.startAbs % 1440) + 1440) % 1440),
            inMinutes: Math.max(0, Math.round(nextOcc.startAbs - nowAbs)),
            room: nextOcc.block.room, action: nextOcc.block.action, noise: nextOcc.block.noise,
        } : null;
        if (next && next.inMinutes <= cfg.lookaheadMinutes) upcoming.push(Object.assign({ char: ch.name, charColor: ch.color }, next));
        let deviation = null;
        if (block && status === 'deviation') {
            const sk = `${ch.id || ch.name}@${block.id}`;
            const ignoredKey = `${sk}|${normText(actualRoom)}`;
            if (!rt.ignored.includes(ignoredKey)) {
                const stored = rt.deviations.find(d => !d.resolved && normText(d.char) === normText(ch.name) && normText(d.actual) === normText(actualRoom));
                deviation = stored || {
                    id: '', char: ch.name, actual: actualRoom, expected: expectedRoom, slotKey: sk,
                    reason: `实际在「${actualRoom}」，日程应在「${expectedRoom}」`, computed: true,
                };
            }
        }
        chars.push({
            id: ch.id, name: ch.name, color: ch.color, role: ch.role, block, expectedRoom, actualRoom,
            present: loc.present, status, noise, door: block ? block.door : '', locked: block ? !!block.locked : false,
            action: block ? block.action : '', note: block ? block.note : '', next, deviation,
        });
    }
    upcoming.sort((a, b) => a.inMinutes - b.inMinutes);
    const deviations = chars.filter(c => c.deviation).map(c => c.deviation);
    const presentNames = [];
    const hudChars = (state && state.hud && Array.isArray(state.hud.chars)) ? state.hud.chars : [];
    for (const c of hudChars) if (c && c.present !== false && c.name && !presentNames.includes(c.name)) presentNames.push(c.name);
    if (state && state.playerName && !presentNames.includes(state.playerName)) presentNames.unshift(state.playerName);
    for (const c of chars) if (c.actualRoom && c.present && !presentNames.includes(c.name)) presentNames.push(c.name);
    return {
        time: g, timeText: `第${g.day}天 ${g.time}`, stepMinutes: cfg.stepMinutes, paused: rt.paused === true,
        lookaheadMinutes: cfg.lookaheadMinutes, chars, roomNoise, maxNoise, totalNoise,
        upcoming: upcoming.slice(0, 8), minUpcoming: upcoming.length ? upcoming[0].inMinutes : null,
        deviations, presentNames, cfg,
        runtimeDeviations: rt.deviations,
    };
}

export function readScheduleField(widget, field, state) {
    const f = String(field || 'noise').trim();
    const snap = scheduleSnapshot(state || {}, widget);
    const low = f.toLowerCase();
    if (!low || low === 'noise' || low === 'maxnoise' || low === 'max_noise') return snap.maxNoise;
    if (low === 'totalnoise' || low === 'total_noise') return snap.totalNoise;
    if (low === 'deviations' || low === 'conflicts') return snap.deviations.length;
    if (low === 'minutestonext' || low === 'minutes_to_next' || low === 'minutes') return snap.minUpcoming == null ? 9999 : snap.minUpcoming;
    if (low === 'events' || low === 'upcoming') return snap.upcoming.length;
    const dot = f.indexOf('.');
    if (dot > 0) {
        const prefix = f.slice(0, dot).toLowerCase();
        const rest = f.slice(dot + 1).trim();
        if (prefix === 'noise' || prefix === 'char') {
            const name = prefix === 'char' ? rest.split('.').pop() : rest;
            const c = snap.chars.find(x => normText(x.name) === normText(name) || normText(x.id) === normText(name));
            return c ? c.noise : null;
        }
        if (prefix === 'roomnoise' || prefix === 'room') {
            const hit = Object.entries(snap.roomNoise).find(([r]) => normText(r) === normText(rest));
            return hit ? hit[1] : 0;
        }
        if (prefix === 'minutes') {
            const c = snap.chars.find(x => normText(x.name) === normText(rest) || normText(x.id) === normText(rest));
            return c && c.next ? c.next.inMinutes : 9999;
        }
        if (prefix === 'deviations') return snap.deviations.filter(d => normText(d.char) === normText(rest)).length;
        if (prefix === 'present') {
            const c = snap.chars.find(x => normText(x.name) === normText(rest) || normText(x.id) === normText(rest));
            return c && c.present ? 1 : 0;
        }
    }
    return null;
}

export function renderSchedulePrompt(widget, state, cfgOverride) {
    const template = String((widget && widget.prompt) || '').trim() || SCHEDULE_DEFAULT_PROMPT;
    const w = Object.assign({}, widget, { scheduleConfig: cfgOverride ? JSON.stringify(cfgOverride) : (widget && widget.scheduleConfig) });
    const snap = scheduleSnapshot(state, w);
    const cfg = snap.cfg;
    const roomNoiseText = Object.keys(snap.roomNoise).length
        ? Object.entries(snap.roomNoise).sort((a, b) => b[1] - a[1]).map(([r, n]) => `${r} ${n}（${scheduleNoiseWord(n)}）`).join('、') + `；峰值 ${snap.maxNoise}，基线 ${cfg.baselineNoise}`
        : `无人在活动，基线 ${cfg.baselineNoise}`;
    const charLines = snap.chars.map(c => {
        const status = c.status === 'deviation' ? `；⚠ 实际在「${c.actualRoom}」，与日程不符` : (c.status === 'unassigned' ? '；位置未记录' : '');
        let line = c.block
            ? `- ${c.name}：现在在【${c.expectedRoom || '未指定'}】${c.action || '活动'}（动静 ${c.noise} ${scheduleNoiseWord(c.noise)}，${scheduleDoorLabel(c.door, c.locked)}${c.note ? '；' + c.note : ''}）${status}`
            : `- ${c.name}：当前时段没有固定日程（自由活动）${status}`;
        if (c.next) line += `；下一段：${c.next.at} → ${c.next.room || '未指定'}：${c.next.action || '活动'}（动静 ${c.next.noise}）`;
        return line;
    });
    const upcomingLines = snap.upcoming.length
        ? snap.upcoming.map(u => `- ${u.inMinutes} 分钟后（${u.at}）${u.char} → ${u.room || '未指定'}：${u.action || '活动'}（动静 ${u.noise}，${scheduleNoiseWord(u.noise)}）`)
        : ['- 时间窗内没有角色换场'];
    const devLines = snap.deviations.length
        ? snap.deviations.map(d => `- ${d.char}：实际在「${d.actual}」，日程应在「${d.expected}」${d.reason && !/^实际在/.test(d.reason) ? `（原因：${d.reason}）` : ''}——不要把他瞬移回日程位置，按实际位置演，并保留造成偏差的原因`)
        : ['- 无（所有角色都在日程位置）'];
    const vars = {
        '{{time}}': snap.timeText,
        '{{step}}': `${cfg.stepMinutes} 分钟 / 回合${cfg.autoAdvance && !snap.paused ? '（自动推进）' : '（不自动推进）'}`,
        '{{noise}}': roomNoiseText,
        '{{noise_max}}': String(snap.maxNoise),
        '{{present}}': snap.presentNames.length ? snap.presentNames.join('、') : '无',
        '{{char_schedules}}': charLines.length ? charLines.join('\n') : '- 暂无角色作息',
        '{{upcoming_events}}': upcomingLines.join('\n'),
        '{{deviations}}': devLines.join('\n'),
    };
    let out = template;
    for (const [k, v] of Object.entries(vars)) out = out.split(k).join(v);
    return out;
}

export function miniBarHtml(snap, cfg) {
    const nowPct = (snap.time.hour * 60 + snap.time.minute) / 1440 * 100;
    const rows = cfg.characters.slice(0, 6).map(ch => {
        const segs = [];
        for (const b of ch.blocks) {
            if (b.enabled === false) continue;
            const s = scheduleTimeToMinutes(b.start);
            let e = scheduleTimeToMinutes(b.end);
            if (!Number.isFinite(s) || !Number.isFinite(e)) continue;
            if (e === 1440) e = 0;
            const dur = e > s ? e - s : (e + 1440 - s);
            const color = ch.color || '#4f8cff';
            const alpha = b.locked ? 0.5 : 0.8;
            if (s + dur <= 1440) {
                segs.push(`<div class="mari-sched-mini-seg" style="left:${(s / 1440 * 100).toFixed(3)}%;width:${(dur / 1440 * 100).toFixed(3)}%;background:${color};opacity:${alpha}" title="${esc(ch.name)} ${esc(b.start)}-${esc(b.end)} ${esc(b.action)}"></div>`);
            } else {
                segs.push(`<div class="mari-sched-mini-seg" style="left:${(s / 1440 * 100).toFixed(3)}%;width:${((1440 - s) / 1440 * 100).toFixed(3)}%;background:${color};opacity:${alpha}" title="${esc(ch.name)} ${esc(b.start)}-${esc(b.end)} ${esc(b.action)}"></div>`);
                segs.push(`<div class="mari-sched-mini-seg" style="left:0%;width:${((s + dur - 1440) / 1440 * 100).toFixed(3)}%;background:${color};opacity:${alpha}"></div>`);
            }
        }
        return `<div class="mari-sched-mini-row">${segs.join('')}</div>`;
    }).join('');
    return `
        <div class="mari-sched-mini">
            <div class="mari-sched-mini-rows">${rows}</div>
            <div class="mari-sched-mini-now" style="left:${nowPct.toFixed(3)}%"></div>
            <div class="mari-sched-mini-ticks"><span>0</span><span>6</span><span>12</span><span>18</span><span>24</span></div>
        </div>`;
}

export function scheduleBodyHtml(widget, state) {
    const cfg = parseScheduleConfig(widget && widget.scheduleConfig);
    const snap = scheduleSnapshot(state, widget);
    const charsHtml = snap.chars.map(c => {
        const dev = c.status === 'deviation';
        const roomText = c.status === 'deviation' ? `${c.actualRoom} ⚠ 日程:${c.expectedRoom}` : (c.actualRoom || c.expectedRoom || '位置未记');
        const next = c.next ? `<span class="mari-sched-next" title="下一段：${esc(c.next.room)} ${esc(c.next.action)}">${c.next.inMinutes}分后→${esc(c.next.room || '换场')}</span>` : '';
        return `<div class="mari-sched-chip ${dev ? 'dev' : ''}" style="--c:${c.color || '#4f8cff'}">
            <span class="dot"></span>
            <span class="nm">${esc(c.name)}</span>
            <span class="loc">${esc(roomText)}</span>
            <span class="act">${esc(c.action || '自由活动')}</span>
            <span class="nz" title="动静">${c.block ? c.noise : '-'}</span>
            <span class="nzbar"><i style="width:${c.block ? c.noise : 0}%"></i></span>
            ${next}
        </div>`;
    }).join('');
    const devs = snap.deviations.length
        ? `<div class="mari-sched-devline">⚠ ${snap.deviations.map(d => `${esc(d.char)} 在「${esc(d.actual)}」（日程：${esc(d.expected)}）`).join('；')}</div>`
        : '';
    const paused = snap.paused ? `<span class="mari-sched-paused">已暂停走表</span>` : '';
    return `
        <div class="mari-sched-body" data-sched-widget="${esc(widget.id)}">
            <div class="mari-sched-body-top">
                <div class="mari-sched-nowtxt">🕒 ${esc(snap.timeText)} ${paused}</div>
                <button class="mari-sched-open-btn" data-sched-open="${esc(widget.id)}" title="展开 24 小时时间轴编辑">展开调度台 ⛶</button>
            </div>
            ${miniBarHtml(snap, cfg)}
            <div class="mari-sched-chips">${charsHtml || '<div class="mari-hint">还没有角色作息轨，点「展开调度台」添加</div>'}</div>
            ${devs}
        </div>`;
}
