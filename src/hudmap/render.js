// HUD 户型图 · 主渲染 renderHudHomeMap（P3 从 hudmap.js 拆出）
import { esc } from '../core/dom.js';
import { resolveHudHomeMapConfig } from './config.js';
import { matchRoom, resolveSelfRoom, roomOccupants, roomView, resolveHudPair } from './occupants.js';
import { sceneLayers, occupantsSvg, privacyOverlay, soundLeakSvg, prefersReducedMotion } from './scene.js';
import { findStageRiskWidget, clampStageText, stagePeepFxSvg } from './stagefx.js';
import { getMapLive } from './live.js';
import { roomPointsSvg, roomHasBlurOccluder, doorsSvg } from './roomfx.js';
import { inferPairPoseId } from './pose.js';

export function readChatMessages() {
    let out = [];
    try {
        const sc = typeof window !== 'undefined' && window.SillyTavern;
        const ctx = sc && typeof sc.getContext === 'function' ? sc.getContext() : null;
        const chat = ctx && Array.isArray(ctx.chat) ? ctx.chat : [];
        out = chat.filter(m => m && !m.is_system).map(m => String(m.mes || m.content || '')).filter(Boolean);
    } catch (_) { out = []; }
    if (out.length) return out;
    // 群聊页面里 getContext().chat 可能为空：退回读聊天区最近的可见正文（排除思考块 / 选项按钮）
    try {
        if (typeof document === 'undefined') return out;
        const nodes = Array.from(document.querySelectorAll('#chat .mes')).slice(-10);
        for (const node of nodes) {
            const body = node.querySelector('.mes_text') || node;
            const copy = body.cloneNode(true);
            for (const junk of copy.querySelectorAll('details, pre, .mes_reasoning, .mes_reasoning_details, .reasoning, script, style, button, .mari-game-entry')) junk.remove();
            const text = String(copy.textContent || '').replace(/\s+/g, ' ').trim();
            if (text && node.getAttribute('is_system') !== 'true') out.push(text);
        }
    } catch (_) { /* ignore */ }
    return out;
}

export function cleanNarration(text) {
    return String(text || '')
        .replace(/^\s*旁白\s*[:：]\s*/g, '')
        .replace(/\s+/g, ' ')
        .trim();
}

export function stripMapTags(text) {
    return String(text || '')
        .replace(/\[[^\]\n]{0,220}\]/g, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/[*_`#]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
}

function wrapText(text, maxChars, maxLines) {
    const chars = Array.from(String(text || '').replace(/\s+/g, ' ').trim());
    const out = [];
    const limit = Math.max(6, Math.round(maxChars));
    for (let i = 0; i < chars.length && out.length < maxLines; i += limit) {
        const line = chars.slice(i, i + limit).join('');
        out.push(line);
    }
    if (chars.length > limit * maxLines && out.length) {
        const last = Array.from(out[out.length - 1]);
        if (last.length > 1) last[last.length - 1] = '…';
        out[out.length - 1] = last.join('');
    }
    return out;
}

function mentionedInText(room, text, charNames) {
    const s = String(text || '');
    if (!s) return false;
    const name = String(room.name || '').trim();
    if (name && name.length >= 2 && s.includes(name)) return true;
    for (const k of (room.keywords || [])) {
        const kw = String(k || '').trim();
        if (kw.length < 2) continue;
        if (kw === '我的') continue;
        if (charNames.has(kw.toLowerCase())) continue;
        if (s.includes(kw)) return true;
    }
    return false;
}

// 计算当前应显示的房间 id（2D 户型图和 3D 地图台共用同一套上下文筛选规则）：
// 当前房 + 主要角色所在房 → 本回合移动 / 窥视 → 可选正文提及；默认最多 maxRooms=2 间。
export function resolveVisibleRoomIds(state, cfg, opts = {}) {
    const rooms = (cfg && Array.isArray(cfg.rooms)) ? cfg.rooms : [];
    const vis = (cfg && cfg.visibility) || {};
    const maxRooms = Math.max(1, Math.min(6, Math.floor(Number(vis.maxRooms) || 2)));
    const visibleIds = new Set();
    if (vis.mode === 'all') {
        for (const r of rooms) visibleIds.add(r.id);
        return visibleIds;
    }
    const live = Object.prototype.hasOwnProperty.call(opts, 'live') ? opts.live : getMapLive((state && state.chatId) || 'global');
    const currentRoom = Object.prototype.hasOwnProperty.call(opts, 'currentRoom')
        ? opts.currentRoom
        : resolveSelfRoom(state, rooms, matchRoom(String((state && state.active && (state.active.location || state.active.whereYouAre)) || '').trim(), rooms));
    const occMap = Object.prototype.hasOwnProperty.call(opts, 'occMap')
        ? opts.occMap
        : roomOccupants(state, rooms, currentRoom);
    const chatMessages = opts.chatMessages || readChatMessages();
    const recentCount = Math.max(1, Number(cfg.visibility && cfg.visibility.recentMessages) || 8);
    const recentChat = chatMessages.slice(-recentCount).join('\n');
    const peekList = (state && state.ruleEffects && Array.isArray(state.ruleEffects.peeks)) ? state.ruleEffects.peeks : [];
    const activePeekIds = new Set(peekList.map(a => a && a.peepId).filter(Boolean));
    const addVisible = id => {
        if (!id || visibleIds.has(id) || visibleIds.size >= maxRooms) return;
        if (rooms.some(r => r.id === id)) visibleIds.add(id);
    };
    // 1) 当前所在房间最优先
    if (vis.includeCurrent !== false && currentRoom) addVisible(currentRoom.id);
    // 2) 本回合移动的起止房间优先于普通在场角色（保证场景播放能演到起点房）
    if (visibleIds.size < maxRooms && vis.includeMoves !== false) {
        for (const m of (Array.isArray(state && state.turnMoves) ? state.turnMoves : [])) {
            if (!m) continue;
            for (const key of ['fromRoom', 'toRoom']) if (m[key]) addVisible(m[key]);
        }
    }
    // 3) 主要角色所在的房间（按户型顺序补入；远处背景 NPC 不把地图拉远）
    if (visibleIds.size < maxRooms && vis.includeOccupants !== false) {
        for (const r of rooms) {
            const list = occMap.get(r.id);
            if (Array.isArray(list) && list.some(o => o && o.main)) addVisible(r.id);
        }
    }
    if (visibleIds.size < maxRooms && vis.includePeeps !== false) {
        const orderedPeeps = [...((cfg && cfg.peepPoints) || [])].sort((a, b) => Number(activePeekIds.has(b.id)) - Number(activePeekIds.has(a.id)));
        for (const p of orderedPeeps) {
            if (activePeekIds.has(p.id)) {
                addVisible(p.from);
                addVisible(p.to);
            }
        }
    }
    // 4) 正文仅提到房间名不再默认把房间拉出来（避免旁白提到「楼下夜市」就多一间）
    if (visibleIds.size < maxRooms && vis.includeMentions === true) {
        const contextText = [
            state && state.mapCaption, state && state.stageBeat,
            live && live.contextText, live && live.narration,
            recentChat,
        ].filter(Boolean).join('\n');
        const charNames = new Set();
        for (const c of ((state && state.hud && state.hud.chars) || [])) if (c && c.name) charNames.add(String(c.name).trim().toLowerCase());
        for (const n of ((state && state.world && state.world.npcs) || [])) if (n && n.name) charNames.add(String(n.name).trim().toLowerCase());
        if (state && state.playerName) charNames.add(String(state.playerName).trim().toLowerCase());
        charNames.add('你');
        if (contextText) {
            for (const r of rooms) if (!visibleIds.has(r.id) && visibleIds.size < maxRooms && mentionedInText(r, contextText, charNames)) visibleIds.add(r.id);
        }
    }
    // 没开局 / 空上下文（未知地点、暂无登场角色）时也只给一间默认房预览，不再把整套房子全部摊开
    const fallbackRoom = ['entry', 'living', 'hall'].map(sc => rooms.find(r => String(r.scene || '') === sc)).find(Boolean) || rooms[0];
    if (!visibleIds.size) {
        if (fallbackRoom) visibleIds.add(fallbackRoom.id);
    }
    for (const id of Array.from(visibleIds)) if (!rooms.some(r => r.id === id)) visibleIds.delete(id);
    if (!visibleIds.size) {
        if (fallbackRoom) visibleIds.add(fallbackRoom.id);
    }
    return visibleIds;
}

export function renderHudHomeMap(state, settings, widget) {
    const cfg = resolveHudHomeMapConfig(state, settings, widget);
    const eff = cfg.effects;
    const chatId = (state && state.chatId) || 'global';
    const live = getMapLive(chatId);
    const location = String((state && state.active && (state.active.location || state.active.whereYouAre)) || '').trim();
    const currentRoom = resolveSelfRoom(state, cfg.rooms, matchRoom(location, cfg.rooms));
    const occMap = roomOccupants(state, cfg.rooms, currentRoom);
    // 把当前播放到的角色台词塞进角色头顶气泡（播放器实时写入 live；没有时回退 state 里的 speech）
    if (live && live.speeches && typeof live.speeches === 'object') {
        for (const list of occMap.values()) {
            if (!Array.isArray(list)) continue;
            for (const o of list) {
                if (!o) continue;
                const key = o.self ? (live.speeches['你'] || live.speeches[(state && state.playerName) || '']) : live.speeches[o.name];
                if (key && !o.speech) o.speech = key;
            }
        }
    }
    const hour = Number(state && state.active && state.active.gameTime && state.active.gameTime.hour);
    const hh = Number.isFinite(hour) ? hour : 20;
    const reduce = prefersReducedMotion();
    const peekList = (state && state.ruleEffects && Array.isArray(state.ruleEffects.peeks)) ? state.ruleEffects.peeks : [];
    const activePeekItems = (cfg.peepPoints || []).filter(p => Number(p.x) > 0 && Number(p.y) > 0).map(p => {
        const actives = peekList.filter(a => a && a.peepId === p.id);
        if (!actives.length) return null;
        const fromRoom = cfg.rooms.find(r => r.id === p.from) || null;
        const toRoom = cfg.rooms.find(r => r.id === p.to) || null;
        if (!toRoom) return null;
        const whoNames = Array.from(new Set(actives.map(a => String(a.who || '有人')))).join('、');
        return { p, fromRoom, toRoom, actives, whoNames };
    }).filter(Boolean);
    const activePeepIds = new Set(activePeekItems.map(x => x.p.id));
    const watcherNames = new Set(activePeekItems.flatMap(x => x.actives.map(a => String(a.who || ''))));
    const activeByToRoom = new Map();
    for (const item of activePeekItems) activeByToRoom.set(item.toRoom.id, item);
    const occFor = id => (occMap.get(id) || []).filter(o => !watcherNames.has(String(o.name)));

    // ── 可见房间：当前房 + 主要角色所在房，最多 maxRooms 间（默认 2）；都同屋时只展示 1 间 ──
    const chatMessages = readChatMessages();
    const recentCount = Math.max(1, Number(cfg.visibility && cfg.visibility.recentMessages) || 8);
    const recentChat = chatMessages.slice(-recentCount).join('\n');

    const vis = cfg.visibility || {};
    const visibleIds = resolveVisibleRoomIds(state, cfg, { currentRoom, occMap, live, chatMessages });
    const visibleRooms = cfg.rooms.filter(r => visibleIds.has(r.id));
    // 两间房若原本相距很远或上下相隔，横向紧凑贴合，避免中间出现大片空白
    let displayRooms = visibleRooms;
    let compacted = false;
    if (vis.mode !== 'all' && vis.compact !== false && visibleRooms.length === 2) {
        const sorted = [...visibleRooms].sort((a, b) => (Number(a.x) - Number(b.x)) || (Number(a.y) - Number(b.y)));
        const [a, b] = sorted;
        const tightRow = Math.abs((Number(a.y) || 0) - (Number(b.y) || 0)) <= 8
            && (Number(b.x) || 0) >= (Number(a.x) || 0) + (Number(a.w) || 0) - 4
            && (Number(b.x) || 0) - ((Number(a.x) || 0) + (Number(a.w) || 0)) <= 24;
        if (!tightRow) {
            const H = Math.max(a.h, b.h);
            const gap = 10;
            displayRooms = [
                { ...a, x: 0, y: (H - a.h) / 2 },
                { ...b, x: a.w + gap, y: (H - b.h) / 2 },
            ];
            compacted = true;
        }
    }
    const originalById = new Map(cfg.rooms.map(r => [r.id, r]));
    const displayById = new Map(displayRooms.map(r => [r.id, r]));
    const remapPeepPoint = p => {
        if (!compacted) return p;
        const origFrom = originalById.get(p.from), origTo = originalById.get(p.to);
        const nf = displayById.get(p.from), nt = displayById.get(p.to);
        if (!origFrom || !nf) return null;
        const x0 = Number(p.x), y0 = Number(p.y);
        const inside = r => !!r && x0 >= r.x - 3 && x0 <= r.x + r.w + 3 && y0 >= r.y - 3 && y0 <= r.y + r.h + 3;
        if (!inside(origFrom) && origTo && nt && inside(origTo)) {
            return { ...p, x: nt.x + ((x0 - origTo.x) / (origTo.w || 1)) * nt.w, y: nt.y + ((y0 - origTo.y) / (origTo.h || 1)) * nt.h };
        }
        if (!inside(origFrom) && origTo && nt) {
            const ox1 = origFrom.x + origFrom.w / 2, oy1 = origFrom.y + origFrom.h / 2;
            const ox2 = origTo.x + origTo.w / 2, oy2 = origTo.y + origTo.h / 2;
            const nx1 = nf.x + nf.w / 2, ny1 = nf.y + nf.h / 2;
            const nx2 = nt.x + nt.w / 2, ny2 = nt.y + nt.h / 2;
            const dx = ox2 - ox1, dy = oy2 - oy1, len2 = dx * dx + dy * dy || 1;
            const t = Math.max(0, Math.min(1, ((x0 - ox1) * dx + (y0 - oy1) * dy) / len2));
            return { ...p, x: nx1 + (nx2 - nx1) * t, y: ny1 + (ny2 - ny1) * t };
        }
        return { ...p, x: nf.x + ((x0 - origFrom.x) / (origFrom.w || 1)) * nf.w, y: nf.y + ((y0 - origFrom.y) / (origFrom.h || 1)) * nf.h };
    };
    const displayCfg = compacted ? { ...cfg, rooms: displayRooms, peepPoints: (cfg.peepPoints || []).map(remapPeepPoint).filter(Boolean) } : cfg;
    const displayPeekItems = compacted
        ? activePeekItems.map(item => ({ ...item, p: remapPeepPoint(item.p) || item.p, fromRoom: displayById.get(item.fromRoom.id) || item.fromRoom, toRoom: displayById.get(item.toRoom.id) || item.toRoom }))
        : activePeekItems;
    const minX = Math.min(...displayRooms.map(r => Number(r.x) || 0));
    const minY = Math.min(...displayRooms.map(r => Number(r.y) || 0));
    const maxX = Math.max(...displayRooms.map(r => Number(r.x) + Number(r.w)));
    const maxY = Math.max(...displayRooms.map(r => Number(r.y) + Number(r.h)));
    const contentW = Math.max(20, maxX - minX);
    const contentH = Math.max(20, maxY - minY);
    const pad = 12;
    const vbW = Math.max(232, Math.round(contentW + pad * 2));
    const vbH = Math.max(162, Math.round(contentH + pad * 2));
    const offX = pad + Math.max(0, (vbW - contentW - pad * 2) / 2) - minX;
    const offY = pad + Math.max(0, (vbH - contentH - pad * 2) / 2) - minY;

    const halfCount = visibleRooms.filter(r => {
        const occ = occFor(r.id);
        const view = roomView(r, currentRoom && currentRoom.id === r.id, occ, hh);
        return view !== 'open';
    }).length;
    const risk = findStageRiskWidget(state);
    const riskVal = risk ? risk.value : null;
    const riskPct = risk ? Math.max(0, Math.min(100, (risk.value / risk.max) * 100)) : 0;
    const riskAlert = risk && (risk.value >= (risk.max * 0.7) || (risk.danger != null && risk.value <= risk.danger));

    // 双人姿势推断文本（同一间房 2 人以上时显示贴图）
    const pairSpeeches = live && live.speeches && typeof live.speeches === 'object' ? Object.values(live.speeches).join(' ') : '';
    const pairBaseText = [live && live.contextText, live && live.narration, state && state.mapCaption, state && state.stageBeat, pairSpeeches, recentChat].filter(Boolean).join(' ');
    const explicitPairPose = state && (state.pairPose || (state.active && state.active.pairPose));
    const hasExplicitPose = !!explicitPairPose && (cfg.pairPoses || []).some(p => p.id === explicitPairPose);

    const roomsHtml = displayRooms.map(room => {
        const isCurrent = !!(currentRoom && currentRoom.id === room.id);
        const occ = occFor(room.id);
        const view = roomView(room, isCurrent, occ, hh);
        const { x, y, w, h } = room;
        const labelName = (Number(room.floor) > 1 ? '二楼·' : '') + room.name;
        const labelW = Math.min(w - 8, Math.max(22, labelName.length * 7.8 + 10));
        const showSound = eff.hear && view !== 'open' && room.sound;
        const occText = occ.length ? ` · 在：${occ.map(o => o.name).join('、')}` : '';
        const soundText = showSound ? ` · 漏音：${room.sound}` : '';
        const badge = room.privacyLabel && view !== 'open' ? room.privacyLabel : '';
        const badgeW = badge ? Math.max(18, badge.length * 6.4 + 8) : 0;
        const peekHit = activeByToRoom.get(room.id);
        const peekParts = peekHit ? (peekHit.p.parts || []).slice(0, 2).join(' / ') : '';
        const peekChipText = peekParts ? `👁 ${peekParts}` : '';
        const peekChipW = peekParts ? Math.min(w - 6, Math.max(26, Array.from(peekChipText).length * 5.2 + 9)) : 0;
        const showBadge = !!badge && !peekParts && (labelW + badgeW + 8 <= w);
        const layers = sceneLayers(room);
        const shakeOn = eff.shake && !reduce && occ.length >= eff.shakeMinOccupants;
        // 同房双人姿势：不贴额外贴图，直接让两个角色小人前后贴靠并抖动（pairA 在前、pairB 在后）
        const pair = resolveHudPair(occ, state);
        const pairPose = pair ? {
            poseId: hasExplicitPose ? explicitPairPose : inferPairPoseId(pairBaseText + ' ' + occ.map(o => `${o.speech || ''} ${o.action || ''}`).join(' '), cfg.pairPoses),
            frontName: pair.front.name,
            backName: pair.back.name,
        } : null;
        const occSvgRaw = occupantsSvg(occ, room, view, cfg, shakeOn, pairPose ? { pose: pairPose } : {});
        const blurByOccluder = roomHasBlurOccluder(room.id, cfg.occluders);
        const occSvg = blurByOccluder && occSvgRaw ? `<g filter="url(#hm-blur)" opacity=".9">${occSvgRaw}</g>` : occSvgRaw;
        const pointsSvg = roomPointsSvg(room);
        // 不画额外遮挡线：NTR 点 / 第三者站位点先画，现场家具压在上面自然遮住半个；
        // 角色小人仍然画在家具之上，不会被家具或点位盖住。
        const layersSvg = `${pointsSvg}${layers.back}${layers.front}${occSvg}`;
        return `<g class="mari-hm-room view-${esc(view)}${isCurrent ? ' current' : ''}" data-hm-room="${esc(room.id)}"${cfg.storyInject.enabled ? ' data-mari-hm-room="' + esc(room.id) + '" style="cursor:pointer"' : ''}>
            <title>${esc(room.name)}（${esc(viewLabel(view))}）${room.peek ? `：${esc(room.peek)}` : ''}${esc(occText)}${esc(soundText)}${cfg.storyInject.enabled ? ' · 点击可在这里插入剧情' : ''}</title>
            <rect class="mari-hm-room-base" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>
            ${layersSvg}
            ${privacyOverlay(room, view)}
            ${soundLeakSvg(room, view, cfg)}
            <rect x="${x + 4}" y="${y + 3}" width="${labelW}" height="10" rx="3" fill="rgba(8,9,14,.78)"/>
            <text x="${x + 8}" y="${y + 11}" font-size="${room.scene === 'hall' ? 7 : 8}" font-weight="700" fill="${isCurrent ? '#ffd0e2' : 'rgba(255,255,255,.94)'}">${esc(labelName)}</text>
            ${peekParts ? `<g class="hm-stage-parts" filter="url(#hm-shadow)"><rect x="${(x + w - peekChipW - 4).toFixed(1)}" y="${y + 3}" width="${peekChipW.toFixed(1)}" height="10" rx="3" fill="rgba(40,7,18,.94)" stroke="rgba(255,100,150,.85)" stroke-width="0.8"/><text x="${(x + w - 7).toFixed(1)}" y="${y + 10.5}" text-anchor="end" font-size="5.4" font-weight="800" fill="#ffd6e3">${esc(clampStageText(peekChipText, 14))}</text></g>` : ''}
            ${showBadge ? `<rect x="${x + w - badgeW - 4}" y="${y + 3}" width="${badgeW}" height="10" rx="3" fill="rgba(8,9,14,.58)"/><text x="${x + w - 5}" y="${y + 10.7}" text-anchor="end" font-size="6.2" fill="rgba(255,235,245,.82)">${esc(badge)}</text>` : ''}
            ${isCurrent ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="none" stroke="#ff8ab5" stroke-width="1.6"/>` : ''}
        </g>`;
    }).join('');

    const curText = currentRoom ? `${currentRoom.name}` : (location || '未知地点');
    const unknownNames = Array.from(occMap.unknown || []);
    const locText = `${location || curText}${unknownNames.length ? ` · 未标位置：${unknownNames.join('、')}` : ''}`;
    const moveByWho = new Map();
    for (const m of (Array.isArray(state && state.turnMoves) ? state.turnMoves : [])) {
        if (!m || !m.who) continue;
        if (!moveByWho.has(m.who)) moveByWho.set(m.who, []);
        moveByWho.get(m.who).push(m);
    }
    const moveText = Array.from(moveByWho.entries()).map(([who, list]) => {
        const start = list[0].fromName || list[0].fromRoom || '未知';
        const steps = list.map(m => m.toName || m.toRoom || '未知');
        return `${who} ${[start, ...steps].join('→')}`;
    }).join(' · ');
    const TOP = 70;
    const BOTTOM = 28;
    const totalH = vbH + TOP + BOTTOM;
    const doorsHtml = doorsSvg(visibleIds, displayCfg, compacted ? { rooms: displayRooms, origRooms: cfg.rooms } : undefined);
    const peeksHtml = (displayCfg.peepPoints || []).filter(p => Number(p.x) > 0 && Number(p.y) > 0 && visibleIds.has(p.from) && visibleIds.has(p.to) && !activePeepIds.has(p.id)).map(p => {
        const from = displayById.get(p.from), to = displayById.get(p.to);
        const title = `👁 窥视点 · ${p.name}：${from ? from.name : p.from} → ${to ? to.name : p.to}（${viewLabel(p.level)}）${p.visible ? '｜' + p.visible : ''}`;
        return `<g class="mari-hm-peep" data-hm-peep="${esc(p.id)}"><circle cx="${Number(p.x)}" cy="${Number(p.y)}" r="3.8" fill="rgba(255,138,181,.12)" stroke="rgba(255,170,205,.48)" stroke-width="0.55"/><text x="${Number(p.x)}" y="${Number(p.y) + 1.5}" text-anchor="middle" font-size="4.8" fill="rgba(255,208,229,.8)">◉</text><title>${esc(title)}</title></g>`;
    }).join('');
    const stageFxHtml = displayPeekItems.map(item => stagePeepFxSvg(item, displayCfg, state, eff)).join('');
    const firstPeek = displayPeekItems[0] || null;
    const alertText = firstPeek
        ? `⚠ ${riskVal != null && riskAlert ? `${risk.label} ${riskVal} · ` : ''}${firstPeek.whoNames} 贴在${firstPeek.fromRoom ? firstPeek.fromRoom.name : ''}·${firstPeek.p.name}偷看！`
        : (riskVal != null && riskAlert ? `⚠ ${risk.label} ${riskVal} / ${risk.max} · 气氛紧张` : `🕯 ${curText} · 暂时风平浪静`);
    const riskW = Math.min(144, Math.max(92, vbW * 0.31));
    const bannerW = Math.max(96, vbW - (risk ? riskW + 26 : 16));
    const alertShort = clampStageText(alertText, Math.max(12, Math.min(34, Math.floor(bannerW / 6.4))));
    const riskLabelShort = risk ? clampStageText(risk.label, 8) : '暴露风险';
    const riskPanelHtml = risk
        ? `<g class="hm-stage-risk${riskAlert ? ' alarm' : ''}">
            <rect x="${(vbW - riskW - 8).toFixed(1)}" y="7" width="${riskW.toFixed(1)}" height="22" rx="7" fill="rgba(12,8,15,.88)" stroke="${riskAlert ? 'rgba(255,86,120,.75)' : 'rgba(255,255,255,.18)'}" stroke-width="0.8"/>
            <text x="${(vbW - riskW).toFixed(1)}" y="16.2" font-size="6.2" font-weight="800" fill="${riskAlert ? '#ffb3c2' : '#ffd9e7'}">${riskAlert ? '🚨 ' : ''}${esc(riskLabelShort)}</text>
            <text x="${(vbW - 14).toFixed(1)}" y="16.2" text-anchor="end" font-size="7.8" font-weight="900" fill="${riskAlert ? '#ff6b86' : '#fff'}">${esc(String(risk.value))}<tspan font-size="5" fill="rgba(255,255,255,.55)"> / ${esc(String(risk.max))}</tspan></text>
            <rect x="${(vbW - riskW).toFixed(1)}" y="19.4" width="${(riskW - 16).toFixed(1)}" height="4.4" rx="2.2" fill="rgba(255,255,255,.12)"/>
            <rect x="${(vbW - riskW).toFixed(1)}" y="19.4" width="${((riskW - 16) * riskPct / 100).toFixed(1)}" height="4.4" rx="2.2" fill="url(#hm-risk-fill)">${riskAlert ? '<animate attributeName="opacity" values="1;.55;1" dur="1.15s" repeatCount="indefinite"/>' : ''}</rect>
        </g>`
        : '';
    const headerHtml = `<g class="hm-stage-top">
        <rect x="8" y="6" width="${bannerW.toFixed(1)}" height="23" rx="7" fill="rgba(22,8,15,.9)" stroke="${firstPeek ? 'rgba(255,80,120,.8)' : 'rgba(255,255,255,.14)'}" stroke-width="${firstPeek ? '1' : '0.7'}" ${firstPeek ? 'filter="url(#hm-glow)"' : ''}/>
        <text x="15" y="14.2" font-size="5.8" font-weight="800" letter-spacing="0.7" fill="${firstPeek ? '#ff7d9d' : 'rgba(255,220,235,.6)'}">${firstPeek ? 'LIVE · 地图演绎' : 'MAP STAGE'}</text>
        <text x="15" y="24.4" font-size="7" font-weight="800" fill="${firstPeek ? '#fff2f6' : 'rgba(255,255,255,.82)'}">${esc(alertShort)}</text>
        ${riskPanelHtml}
    </g>`;

    // ── 地图最上方旁白条（收起叙述后看地图也知道发生了什么）──
    const latestMsg = chatMessages.length ? stripMapTags(chatMessages[chatMessages.length - 1]) : '';
    const narrationRaw = cleanNarration(
        (live && live.narration) || (state && (state.mapCaption || state.stageBeat))
        || (firstPeek ? `${firstPeek.whoNames} 屏住呼吸贴在${firstPeek.p.name}外，${firstPeek.toRoom.name}里的两人还没发现……`
            : (latestMsg ? latestMsg.slice(0, 140) : `${curText}。${riskVal != null ? risk.label + ' ' + riskVal + '/' + risk.max + '，' : ''}先看看谁在哪个房间，再决定下一步。`))
    );
    const narrMaxChars = Math.max(12, Math.floor((vbW - 30) / 6.6));
    const narrLines = wrapText(narrationRaw, narrMaxChars, 2);
    const narrationHtml = `<g class="hm-stage-narration">
        <title>旁白：${esc(narrationRaw)}</title>
        <rect x="8" y="31" width="${(vbW - 16).toFixed(1)}" height="34" rx="7" fill="rgba(9,9,16,.9)" stroke="${firstPeek ? 'rgba(255,120,155,.42)' : 'rgba(255,255,255,.14)'}" stroke-width="0.7"/>
        <rect x="8" y="31" width="3" height="34" rx="1.5" fill="${firstPeek ? '#ff7d9d' : '#ff9ec4'}"/>
        <text x="16" y="39.2" font-size="5.2" font-weight="800" letter-spacing="0.5" fill="#ff9ec4">🎬 旁白</text>
        <text x="16" y="48.4" font-size="6.5" font-weight="600" fill="${narrLines.length ? '#fff3f7' : 'rgba(255,255,255,.5)'}">${esc(narrLines[0] || '')}</text>
        ${narrLines[1] ? `<text x="16" y="57.2" font-size="6.2" font-weight="500" fill="rgba(255,240,247,.86)">${esc(narrLines[1])}</text>` : ''}
    </g>`;

    const captionText = clampStageText(firstPeek
        ? `${firstPeek.whoNames} 贴在${firstPeek.p.name}外偷看`
        : `${curText}。${riskVal != null ? risk.label + ' ' + riskVal + '/' + risk.max + '，' : ''}先看谁在哪个房间，再决定下一步。`, 46);
    const captionHtml = `<g class="hm-stage-caption">
        <rect x="8" y="${(TOP + vbH + 4).toFixed(1)}" width="${(vbW - 16).toFixed(1)}" height="19" rx="6" fill="rgba(9,8,14,.92)" stroke="${firstPeek ? 'rgba(255,120,155,.45)' : 'rgba(255,255,255,.14)'}" stroke-width="0.7"/>
        <text x="16" y="${(TOP + vbH + 12.8).toFixed(1)}" font-size="5.4" font-weight="800" letter-spacing="0.5" fill="#ff8fb2">此刻</text>
        <text x="38" y="${(TOP + vbH + 15.5).toFixed(1)}" font-size="6.2" font-weight="600" fill="#fff3f7">${esc(captionText)}</text>
    </g>`;
    const scopeNote = vis.mode === 'all' ? `全部 ${visibleRooms.length} 间` : `上下文 ${visibleRooms.length}/${cfg.rooms.length} 间`;
    return `<div class="mari-hm-card" data-hm-chat="${esc(chatId)}">
        <div class="mari-hm-head"><b>🏠 ${esc(cfg.title)}</b><span>${esc(cfg.subtitle)}</span><button type="button" class="mari-hm-fullbtn" data-hm-fullscreen-btn="1" title="占满屏幕 / 还原（Esc 退出）">⛶</button></div>
        <div class="mari-hm-stage">
        <svg class="mari-hm-svg" viewBox="0 0 ${vbW} ${totalH}" style="aspect-ratio:${vbW} / ${totalH}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(cfg.title)}：${esc(curText)}">
            <defs>
                <radialGradient id="hm-stage-bg" cx="50%" cy="42%" r="75%">
                    <stop offset="0%" stop-color="rgba(44,28,54,.96)"/>
                    <stop offset="55%" stop-color="rgba(20,17,30,.98)"/>
                    <stop offset="100%" stop-color="rgba(8,8,14,1)"/>
                </radialGradient>
                <linearGradient id="hm-cone" x1="0" y1="1" x2="0" y2="0">
                    <stop offset="0%" stop-color="rgba(255,80,130,.62)"/>
                    <stop offset="65%" stop-color="rgba(255,110,160,.18)"/>
                    <stop offset="100%" stop-color="rgba(255,130,170,.02)"/>
                </linearGradient>
                <linearGradient id="hm-risk-fill" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#ffb347"/>
                    <stop offset="55%" stop-color="#ff5f7e"/>
                    <stop offset="100%" stop-color="#ff2d55"/>
                </linearGradient>
                <pattern id="hm-frost" width="4" height="4" patternUnits="userSpaceOnUse">
                    <rect width="4" height="4" fill="rgba(210,240,255,.05)"/>
                    <path d="M0 4 L4 0" stroke="rgba(225,248,255,.5)" stroke-width="0.8"/>
                    <circle cx="1" cy="1" r="0.5" fill="rgba(255,255,255,.55)"/>
                </pattern>
                <pattern id="hm-grid" width="14" height="14" patternUnits="userSpaceOnUse">
                    <path d="M14 0 L0 0 0 14" fill="none" stroke="rgba(255,255,255,.035)" stroke-width="0.6"/>
                </pattern>
                <filter id="hm-blur" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="1.6"/>
                </filter>
                <filter id="hm-glow" x="-40%" y="-40%" width="180%" height="180%">
                    <feGaussianBlur stdDeviation="2.2" result="b"/>
                    <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
                </filter>
                <filter id="hm-shadow" x="-30%" y="-30%" width="160%" height="160%">
                    <feDropShadow dx="0" dy="1.2" stdDeviation="1.4" flood-color="rgba(0,0,0,.7)"/>
                </filter>
                <marker id="hm-arrow" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                    <path d="M0 0 L8 4 L0 8 Z" fill="#ffb15c"/>
                </marker>
            </defs>
            <rect x="0" y="0" width="${vbW}" height="${totalH}" rx="11" fill="url(#hm-stage-bg)"/>
            <rect x="0" y="0" width="${vbW}" height="${totalH}" rx="11" fill="url(#hm-grid)"/>
            <rect x="0.6" y="0.6" width="${vbW - 1.2}" height="${totalH - 1.2}" rx="10.5" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="1"/>
            ${headerHtml}
            ${narrationHtml}
            <g transform="translate(${offX.toFixed(1)},${(TOP + offY).toFixed(1)})">
                <g class="hm-rooms">${roomsHtml}</g>
                <g class="hm-doors">${doorsHtml}</g>
                ${peeksHtml}
                ${stageFxHtml}
            </g>
            ${captionHtml}
        </svg>
        </div>
        <div class="mari-hm-foot">
            <span>📍 ${esc(locText)}</span>
            ${moveText ? `<span class="mari-hm-moves" title="本回合移动路径">🧭 ${esc(moveText)}</span>` : ''}
            ${peekList.length ? `<span style="color:#ff9dbd">👁 ${esc(peekList.map(p => `${p.who || '有人'}·${p.peepName || '窥视'}`).join(' / '))}</span>` : ''}
            <em>${esc(scopeNote)} · 半景 ${halfCount} 间</em>
            ${cfg.storyInject.enabled ? `<button type="button" class="mari-hm-inject-btn" data-mari-hudmap-inject="1">🎬 ${esc(cfg.storyInject.buttonLabel)}</button>` : ''}
        </div>
        <div class="mari-hm-resize" data-hm-resize="1" title="按住拖动调整户型图大小；点右上角 ⛶ 占满屏幕" aria-label="拖动调整户型图大小"></div>
    </div>`;
}

export function viewLabel(v) {
    return ({ open: '可见', ajar: '门缝半掩', frosted: '磨砂玻璃', half: '半开', curtain: '拉了一半窗帘', dark: '熄灯', full: '清楚可见', partial: '只看得到局部', silhouette: '只有剪影', sound_only: '只听得到声音', none: '不可见' })[v] || v;
}