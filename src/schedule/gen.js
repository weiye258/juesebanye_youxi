// 多角色作息 · AI 生成作息：拼提示词 + 解析校验（P3 从 schedule.js 拆出）
// ─────────────────────────── AI 生成作息（前端：拼提示词 + 解析校验；模型调用走酒馆静默生成） ───────────────────────────

import { normText, normalizeScheduleConfig, SCHEDULE_GEN_DEFAULT_PROMPT, scheduleGameMinutes, scheduleTimeToMinutes, scheduleMinutesToTime, clamp, num, SCHEDULE_DEFAULT_CONFIG, normalizeBlock, SCHEDULE_COLORS } from './model.js';
import { scheduleMapInfo } from './mapinfo.js';

export function scheduleCharLookup(state, name) {
    const key = normText(name);
    const hud = (state && state.hud && Array.isArray(state.hud.chars)) ? state.hud.chars : [];
    const hc = hud.find(c => c && normText(c.name) === key) || null;
    const npcs = (state && state.world && Array.isArray(state.world.npcs)) ? state.world.npcs : [];
    const np = npcs.find(c => c && normText(c.name) === key) || null;
    return Object.assign({}, np || {}, hc || {});
}

export function buildScheduleGenPrompt(state, cfg, extra = '', templateOverride = '') {
    const c = normalizeScheduleConfig(cfg);
    const tpl = String(templateOverride || '').trim() || SCHEDULE_GEN_DEFAULT_PROMPT;
    const map = scheduleMapInfo(state, c);
    const rooms = map.rooms.slice();
    if (map.resolvedSource === 'homemap' && !rooms.includes('外出')) rooms.push('外出');
    const w = (state && state.world) || {};
    const worldLines = [
        w.name ? `世界名：${w.name}` : '',
        w.genre ? `题材：${w.genre}` : '',
        w.tone ? `基调：${w.tone}` : '',
        w.heat ? `尺度：${w.heat}` : '',
        w.overview ? `概述：${String(w.overview).slice(0, 1500)}` : '',
    ].filter(Boolean).join('\n') || '（未命名世界）';
    const playerName = String((state && state.playerName) || '').trim() || '玩家';
    const charLines = c.characters.map(ch => {
        const hc = scheduleCharLookup(state, ch.name);
        const bits = [`- ${ch.name}`];
        if (ch.role) bits.push(`身份/气质：${ch.role}`);
        if (hc.mood) bits.push(`当前心情：${String(hc.mood).slice(0, 60)}`);
        if (hc.outfit) bits.push(`衣着：${String(hc.outfit).slice(0, 100)}`);
        if (hc.look) bits.push(`外貌/状态：${String(hc.look).slice(0, 120)}`);
        if (hc.affection != null || hc.desire != null) bits.push(`对玩家 好感${hc.affection != null ? hc.affection : '-'} 欲望${hc.desire != null ? hc.desire : '-'}${hc.stage ? ` 关系「${hc.stage}」` : ''}`);
        if (hc.note) bits.push(`备注：${String(hc.note).slice(0, 150)}`);
        if (hc.location) bits.push(`当前位置：${String(hc.location).slice(0, 40)}`);
        return bits.join('；');
    }).join('\n') || '（无，请按世界与玩家设定生成一条主要角色轨）';
    const existingLines = c.characters.map(ch => {
        const bs = (ch.blocks || []).map(b => `${b.start}-${b.end} ${b.room || '?'}/${b.action || '?'}/动静${b.noise}${b.door ? `/门${b.door}` : ''}`).join('；');
        return `- ${ch.name}：${bs || '（空）'}`;
    }).join('\n').slice(0, 3000);
    const gm = scheduleGameMinutes(state);
    const loc = String((state && state.active && (state.active.location || state.active.room)) || '').trim();
    const curLocs = c.characters.map(ch => {
        const hc = scheduleCharLookup(state, ch.name);
        return `${ch.name}${hc.location ? `在${hc.location}` : '位置未记'}`;
    }).join('、');
    const vars = {
        world: worldLines,
        player: playerName,
        characters: charLines,
        map_label: `${map.label}（来源：${map.source === 'auto' ? '自动' : (map.source === 'custom' ? '自定义' : (map.source === 'homemap' ? '家庭户型图' : '节点地图'))}）`,
        rooms: rooms.length ? rooms.join('、') : '（没有可用房间，请只使用「外出」）',
        current_time: `第${gm.day}天 ${gm.time}${loc ? `，当前地点：${loc}` : ''}${curLocs ? `；各角色当前实际位置：${curLocs}` : ''}`,
        existing_schedule: existingLines || '（空）',
        extra: String(extra || '').trim() || '（无，按世界与角色自然安排）',
        language: String(w.language || '中文').trim() || '中文',
    };
    return tpl.replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (m, k) => (Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : m));
}

export function parseModelJsonLoose(rawText) {
    let s = String(rawText == null ? '' : rawText).trim();
    s = s.replace(/^\s*```[a-zA-Z]*\s*/, '').replace(/```\s*$/, '').trim();
    const start = s.indexOf('{');
    const end = s.lastIndexOf('}');
    if (start < 0 || end <= start) throw new Error('模型没有返回 JSON 对象');
    let body = s.slice(start, end + 1);
    try { return JSON.parse(body); } catch (_) { /* try light repairs */ }
    body = body.replace(/[“”]/g, '"').replace(/,\s*([}\]])/g, '$1').replace(/\u0000/g, '');
    try { return JSON.parse(body); } catch (err) { throw new Error('返回的 JSON 解析失败：' + err.message); }
}

export function normalizeDoorValue(raw) {
    const s = String(raw == null ? '' : raw).trim().toLowerCase();
    if (['open', 'ajar', 'closed', 'locked'].includes(s)) return s;
    if (/锁/.test(s)) return 'locked';
    if (/虚掩|半开|留缝|门缝/.test(s)) return 'ajar';
    if (/关|闭/.test(s)) return 'closed';
    if (/开/.test(s)) return 'open';
    return '';
}

export function makeRoomMatcher(rooms) {
    const list = (Array.isArray(rooms) ? rooms : []).map(x => String(x == null ? '' : x).trim()).filter(Boolean);
    const aliases = {
        '卫生间': ['主卫', '客卫', '浴室'], '厕所': ['主卫', '客卫'], '洗手间': ['主卫', '客卫'], '浴室': ['主卫', '客卫'],
        '卧室': ['主卧', '我的卧室', '客房'], '次卧': ['客房', '我的卧室'], '父母卧室': ['主卧'], '爸妈卧室': ['主卧'], '爸妈房间': ['主卧'],
        '饭厅': ['餐厅'], '书房': ['书房'], '厨房': ['厨房'], '阳台': ['阳台'], '客厅': ['客厅', '家中客厅'], '屋里': ['客厅'],
    };
    return raw => {
        const s = String(raw == null ? '' : raw).trim();
        if (!s) { const to = list[0] || '客厅'; return { room: to, fixed: true, from: '（空）', to, missing: false }; }
        if (list.includes(s)) return { room: s, fixed: false, from: s, to: s, missing: false };
        const clean = s.replace(/[「」“”"'【】\s]/g, '').replace(/(房间里|房间内|房间里|里|内|中)$/, '');
        if (list.includes(clean)) return { room: clean, fixed: true, from: s, to: clean, missing: false };
        for (const [k, targets] of Object.entries(aliases)) {
            if (clean === k || clean.includes(k)) {
                const hit = targets.find(t => list.includes(t));
                if (hit) return { room: hit, fixed: true, from: s, to: hit, missing: false };
            }
        }
        const inc = list.filter(r => clean.includes(r) || r.includes(clean)).sort((a, b) => b.length - a.length);
        if (inc.length) return { room: inc[0], fixed: true, from: s, to: inc[0], missing: false };
        const to = list.includes('客厅') ? '客厅' : (list[0] || '客厅');
        return { room: to, fixed: true, from: s, to, missing: true };
    };
}

// 把模型给的块修成 00:00–24:00 连续、不重叠；补齐空档、裁掉重叠
export function repairGeneratedBlocks(rawBlocks, charId, fallbackRoom) {
    const segs = [];
    let dropped = 0;
    for (const b of (Array.isArray(rawBlocks) ? rawBlocks : [])) {
        if (!b || typeof b !== 'object') continue;
        const s = scheduleTimeToMinutes(b.start);
        let e = scheduleTimeToMinutes(b.end);
        if (!Number.isFinite(s) || !Number.isFinite(e) || s >= 1440) { dropped += 1; continue; }
        const endIs24 = String(b.end || '').trim() === '24:00' || e === 1440;
        if (endIs24) e = 1440;
        if (e <= s) {
            if (endIs24) { /* impossible since s<1440 */ }
            else if (e > 0) { // 跨午夜：拆成 [s,1440] + [0,e] 两段
                segs.push({ ...b, _s: s, _e: 1440 });
                segs.push({ ...b, _s: 0, _e: e });
            } else { // end === start → 丢弃
                dropped += 1;
            }
        } else {
            segs.push({ ...b, _s: s, _e: Math.min(1440, e) });
        }
    }
    segs.sort((a, b) => a._s - b._s || b._e - a._e);
    const out = [];
    let cursor = 0;
    let filled = 0;
    let trimmed = 0;
    const push = (s, e, base, isGap) => {
        if (e <= s) return;
        const night = (s < 6 * 60 || s >= 22 * 60);
        const b = base || {};
        out.push({
            id: '',
            start: scheduleMinutesToTime(s),
            end: e >= 1440 ? '24:00' : scheduleMinutesToTime(e),
            room: (isGap ? fallbackRoom : (b.room || fallbackRoom)) || '客厅',
            action: isGap ? (night ? '睡觉 / 休息' : '自由活动') : (b.action || '自由活动'),
            noise: isGap ? (night ? 5 : 15) : clamp(Math.round(num(b.noise, 15)), 0, 100),
            door: isGap ? (night ? 'closed' : 'open') : (b.door || ''),
            locked: isGap ? night : (b.locked === true || b.door === 'locked'),
            note: isGap ? '' : String(b.note || '').slice(0, 160),
            enabled: true,
        });
    };
    for (const seg of segs) {
        if (seg._s > cursor) { push(cursor, seg._s, null, true); filled += 1; }
        let s = Math.max(seg._s, cursor);
        if (seg._e <= s) { trimmed += 1; continue; }
        if (seg._s < cursor) trimmed += 1;
        push(s, seg._e, seg, false);
        cursor = seg._e;
    }
    if (cursor < 1440) { push(cursor, 1440, null, true); filled += 1; }
    if (!out.length) {
        push(0, 1440, null, true);
        filled += 1;
    }
    out.slice(0, 80).forEach((b, i) => { b.id = `${charId}_b${i + 1}`; });
    return { blocks: out.slice(0, 80), filled, trimmed, dropped };
}

// 解析并校验 AI 返回的作息 JSON：只保留当前角色、对齐所选地图房间、补齐 24h 连续时间轴
export function parseScheduleGenerationOutput(rawText, opts = {}) {
    let obj;
    try { obj = parseModelJsonLoose(rawText); } catch (err) { return { ok: false, error: err.message }; }
    let rawCfg = obj;
    if (obj && typeof obj.scheduleConfig === 'string' && obj.scheduleConfig.trim()) {
        try { rawCfg = JSON.parse(obj.scheduleConfig); } catch (_) { return { ok: false, error: 'scheduleConfig 字符串不是合法 JSON' }; }
    } else if (obj && obj.scheduleConfig && typeof obj.scheduleConfig === 'object') {
        rawCfg = obj.scheduleConfig;
    } else if (obj && obj.config && obj.config.scheduleConfig) {
        rawCfg = typeof obj.config.scheduleConfig === 'string' ? (() => { try { return JSON.parse(obj.config.scheduleConfig); } catch (_) { return null; } })() : obj.config.scheduleConfig;
    }
    if (!rawCfg || typeof rawCfg !== 'object') return { ok: false, error: '模型返回里没有可用的作息配置对象' };
    const rawChars = Array.isArray(rawCfg.characters) ? rawCfg.characters : (Array.isArray(obj.characters) ? obj.characters : []);
    if (!rawChars.length) return { ok: false, error: '模型返回的 JSON 缺少 characters 角色数组' };
    const baseCfg = normalizeScheduleConfig(opts.baseCfg || SCHEDULE_DEFAULT_CONFIG);
    const wanted = (Array.isArray(opts.characters) && opts.characters.length ? opts.characters : baseCfg.characters.map(c => ({ name: c.name, color: c.color, role: c.role })))
        .map(c => ({ name: String(c.name || '').trim(), color: /^#[0-9a-fA-F]{3,8}$/.test(String(c.color || '')) ? String(c.color) : '', role: String(c.role || '').trim() }))
        .filter(c => c.name);
    if (!wanted.length) return { ok: false, error: '当前作息配置里没有角色轨，先生成角色再试' };
    const roomList = (Array.isArray(opts.allowedRooms) && opts.allowedRooms.length)
        ? opts.allowedRooms.map(x => String(x || '').trim()).filter(Boolean)
        : scheduleMapInfo(opts.state || null, baseCfg).rooms.slice();
    if (opts.allowOut !== false && !roomList.includes('外出')) roomList.push('外出');
    const matchRoom = makeRoomMatcher(roomList);
    const baseByName = new Map(baseCfg.characters.map(c => [c.name, c]));
    const rawClean = rawChars.filter(c => c && typeof c === 'object');
    const byName = new Map();
    for (const rc of rawClean) {
        const nm = String(rc.name || '').trim();
        if (nm && !byName.has(nm)) byName.set(nm, rc);
    }
    const roomFixCounts = new Map();
    const reportFixes = [];
    const fixedRooms = [];
    let filledTotal = 0;
    let trimmedTotal = 0;
    let missingChars = [];
    let extraRemoved = 0;
    const outChars = [];
    for (const w of wanted) {
        let rc = byName.get(w.name) || null;
        let isMissing = false;
        if (!rc) {
            const loose = rawClean.find(x => { const nm = String(x.name || '').trim(); return nm && (nm.includes(w.name) || w.name.includes(nm)); });
            if (loose) rc = loose;
        }
        const baseCh = baseByName.get(w.name) || null;
        if (!rc) {
            isMissing = true;
            missingChars.push(w.name);
            rc = { name: w.name, role: (baseCh && baseCh.role) || w.role || '', color: (baseCh && baseCh.color) || w.color || '', blocks: (baseCh && baseCh.blocks) || [] };
        }
        const charId = `char_${outChars.length + 1}`;
        let rawBlocks = Array.isArray(rc.blocks) ? rc.blocks : [];
        const mapped = [];
        for (const rb of rawBlocks.slice(0, 80)) {
            if (!rb || typeof rb !== 'object') continue;
            const door = normalizeDoorValue(rb.door);
            const nb = normalizeBlock(Object.assign({}, rb, { door, locked: rb.locked === true || door === 'locked' }), mapped.length, charId);
            if (!nb) continue;
            const rm = matchRoom(nb.room);
            if (rm.fixed) {
                const key = `${rm.from}→${rm.to}`;
                roomFixCounts.set(key, (roomFixCounts.get(key) || 0) + 1);
                if (!fixedRooms.includes(key)) fixedRooms.push(key);
            }
            nb.room = rm.room;
            nb.door = normalizeDoorValue(nb.door) || nb.door;
            nb.locked = nb.locked === true || nb.door === 'locked';
            mapped.push(nb);
        }
        // 空档补齐时优先沿用该角色最常待的房间，否则用客厅/第一个地图房间
        let fallbackRoom = roomList.includes('客厅') ? '客厅' : (roomList[0] || '客厅');
        if (baseCh && Array.isArray(baseCh.blocks) && baseCh.blocks.length) {
            const cnt = new Map();
            baseCh.blocks.forEach(b => { const r = b.room; if (r) cnt.set(r, (cnt.get(r) || 0) + 1); });
            const top = [...cnt.entries()].sort((a, b) => b[1] - a[1])[0];
            if (top && roomList.includes(top[0])) fallbackRoom = top[0];
        }
        const repaired = repairGeneratedBlocks(mapped, charId, fallbackRoom);
        filledTotal += repaired.filled;
        trimmedTotal += repaired.trimmed + repaired.dropped;
        outChars.push({
            id: charId,
            name: w.name,
            color: /^#[0-9a-fA-F]{3,8}$/.test(String(rc.color || '')) ? String(rc.color) : ((baseCh && baseCh.color) || w.color || SCHEDULE_COLORS[outChars.length % SCHEDULE_COLORS.length]),
            role: String(rc.role || (baseCh && baseCh.role) || w.role || '').trim().slice(0, 40),
            blocks: repaired.blocks,
        });
    }
    // 模型多写的角色不计入
    const wantedSet = new Set(wanted.map(w => w.name));
    for (const rc of rawClean) {
        const nm = String(rc.name || '').trim();
        if (nm && !wantedSet.has(nm) && ![...wantedSet].some(w => w.includes(nm) || nm.includes(w))) extraRemoved += 1;
    }
    if (!fixedRooms.length) reportFixes.push('房间全部匹配所选地图');
    else reportFixes.push(`房间名对齐地图：${fixedRooms.slice(0, 5).map(x => x).join('、')}${fixedRooms.length > 5 ? ` 等 ${fixedRooms.length} 处` : ''}`);
    if (filledTotal) reportFixes.push(`补齐 ${filledTotal} 个 24h 空档`);
    if (trimmedTotal) reportFixes.push(`裁掉 ${trimmedTotal} 处重叠/无效时段`);
    if (missingChars.length) reportFixes.push(`保留原作息：${missingChars.join('、')}（模型漏了）`);
    if (extraRemoved) reportFixes.push(`忽略 ${extraRemoved} 个多余角色`);
    const cfg = normalizeScheduleConfig(Object.assign({}, baseCfg, { characters: outChars }));
    const reportLabel = opts.state ? scheduleMapInfo(opts.state, baseCfg).label : ((Array.isArray(opts.allowedRooms) && opts.allowedRooms.length) ? '所选地图' : '当前地图');
    return {
        ok: true,
        cfg,
        report: {
            summary: `按「${reportLabel}」生成 ${outChars.length} 条角色轨；${reportFixes.join('；')}`,
            missingChars, fixedRooms, filled: filledTotal, trimmed: trimmedTotal, extraRemoved,
        },
    };
}
