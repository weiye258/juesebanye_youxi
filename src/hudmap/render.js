// HUD 户型图 · 主渲染 renderHudHomeMap（P3 从 hudmap.js 拆出）
import { esc } from '../core/dom.js';
import { resolveHudHomeMapConfig } from './config.js';
import { matchRoom, roomOccupants, roomView } from './occupants.js';
import { sceneLayers, occupantsSvg, privacyOverlay, soundLeakSvg, prefersReducedMotion } from './scene.js';
import { findStageRiskWidget, clampStageText, stagePeepFxSvg } from './stagefx.js';

export function renderHudHomeMap(state, settings, widget) {
    const cfg = resolveHudHomeMapConfig(state, settings, widget);
    const eff = cfg.effects;
    const chatId = (state && state.chatId) || 'global';
    const location = String((state && state.active && (state.active.location || state.active.whereYouAre)) || '').trim();
    const currentRoom = matchRoom(location, cfg.rooms);
    const occMap = roomOccupants(state, cfg.rooms, currentRoom);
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
    const halfCount = cfg.rooms.filter(r => {
        const occ = occFor(r.id);
        const view = roomView(r, currentRoom && currentRoom.id === r.id, occ, hh);
        return view !== 'open';
    }).length;
    const risk = findStageRiskWidget(state);
    const riskVal = risk ? risk.value : null;
    const riskPct = risk ? Math.max(0, Math.min(100, (risk.value / risk.max) * 100)) : 0;
    const riskAlert = risk && (risk.value >= (risk.max * 0.7) || (risk.danger != null && risk.value <= risk.danger));
    const roomsHtml = cfg.rooms.map(room => {
        const isCurrent = !!(currentRoom && currentRoom.id === room.id);
        const occ = occFor(room.id);
        const view = roomView(room, isCurrent, occ, hh);
        const { x, y, w, h } = room;
        const labelW = Math.min(w - 8, Math.max(22, room.name.length * 7.8 + 10));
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
        const occSvg = occupantsSvg(occ, room, view, cfg, shakeOn);
        const layersSvg = eff.occlude
            ? `${layers.back}${occSvg}${layers.front}`
            : `${layers.back}${layers.front}${occSvg}`;
        return `<g class="mari-hm-room view-${esc(view)}${isCurrent ? ' current' : ''}" data-hm-room="${esc(room.id)}"${cfg.storyInject.enabled ? ' data-mari-hm-room="' + esc(room.id) + '" style="cursor:pointer"' : ''}>
            <title>${esc(room.name)}（${esc(viewLabel(view))}）${room.peek ? `：${esc(room.peek)}` : ''}${esc(occText)}${esc(soundText)}${cfg.storyInject.enabled ? ' · 点击可在这里插入剧情' : ''}</title>
            <rect class="mari-hm-room-base" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>
            ${layersSvg}
            ${privacyOverlay(room, view)}
            ${soundLeakSvg(room, view, cfg)}
            <rect x="${x + 4}" y="${y + 3}" width="${labelW}" height="10" rx="3" fill="rgba(8,9,14,.78)"/>
            <text x="${x + 8}" y="${y + 11}" font-size="${room.scene === 'hall' ? 7 : 8}" font-weight="700" fill="${isCurrent ? '#ffd0e2' : 'rgba(255,255,255,.94)'}">${esc(room.name)}</text>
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
    const vbW = Math.max(300, ...cfg.rooms.map(r => Number(r.x) + Number(r.w) + 12));
    const vbH = Math.max(196, ...cfg.rooms.map(r => Number(r.y) + Number(r.h) + 12));
    const TOP = 38;
    const BOTTOM = 28;
    const totalH = vbH + TOP + BOTTOM;
    const peeksHtml = (cfg.peepPoints || []).filter(p => Number(p.x) > 0 && Number(p.y) > 0 && !activePeepIds.has(p.id)).map(p => {
        const from = cfg.rooms.find(r => r.id === p.from);
        const to = cfg.rooms.find(r => r.id === p.to);
        const title = `👁 窥视点 · ${p.name}：${from ? from.name : p.from} → ${to ? to.name : p.to}（${viewLabel(p.level)}）${p.visible ? '｜' + p.visible : ''}`;
        return `<g class="mari-hm-peep" data-hm-peep="${esc(p.id)}"><circle cx="${Number(p.x)}" cy="${Number(p.y)}" r="3.8" fill="rgba(255,138,181,.12)" stroke="rgba(255,170,205,.48)" stroke-width="0.55"/><text x="${Number(p.x)}" y="${Number(p.y) + 1.5}" text-anchor="middle" font-size="4.8" fill="rgba(255,208,229,.8)">◉</text><title>${esc(title)}</title></g>`;
    }).join('');
    const stageFxHtml = activePeekItems.map(item => stagePeepFxSvg(item, cfg, state, eff)).join('');
    const firstPeek = activePeekItems[0] || null;
    const alertText = firstPeek
        ? `⚠ ${riskVal != null && riskAlert ? `${risk.label} ${riskVal} · ` : ''}${firstPeek.whoNames} 贴在${firstPeek.fromRoom ? firstPeek.fromRoom.name : ''}·${firstPeek.p.name}偷看！`
        : (riskVal != null && riskAlert ? `⚠ ${risk.label} ${riskVal} / ${risk.max} · 气氛紧张` : `🕯 ${curText} · 暂时风平浪静`);
    const alertShort = clampStageText(alertText, 34);
    const riskLabelShort = risk ? clampStageText(risk.label, 8) : '暴露风险';
    const riskPanelHtml = risk
        ? `<g class="hm-stage-risk${riskAlert ? ' alarm' : ''}">
            <rect x="${(vbW - 154).toFixed(1)}" y="8" width="144" height="24" rx="7" fill="rgba(12,8,15,.88)" stroke="${riskAlert ? 'rgba(255,86,120,.75)' : 'rgba(255,255,255,.18)'}" stroke-width="0.8"/>
            <text x="${(vbW - 146).toFixed(1)}" y="18.2" font-size="6.4" font-weight="800" fill="${riskAlert ? '#ffb3c2' : '#ffd9e7'}">${riskAlert ? '🚨 ' : ''}${esc(riskLabelShort)}</text>
            <text x="${(vbW - 18).toFixed(1)}" y="18.2" text-anchor="end" font-size="8.2" font-weight="900" fill="${riskAlert ? '#ff6b86' : '#fff'}">${esc(String(risk.value))}<tspan font-size="5.4" fill="rgba(255,255,255,.55)"> / ${esc(String(risk.max))}</tspan></text>
            <rect x="${(vbW - 146).toFixed(1)}" y="21.6" width="126" height="4.6" rx="2.3" fill="rgba(255,255,255,.12)"/>
            <rect x="${(vbW - 146).toFixed(1)}" y="21.6" width="${(126 * riskPct / 100).toFixed(1)}" height="4.6" rx="2.3" fill="url(#hm-risk-fill)">${riskAlert ? '<animate attributeName="opacity" values="1;.55;1" dur="1.15s" repeatCount="indefinite"/>' : ''}</rect>
        </g>`
        : '';
    const bannerW = Math.max(160, vbW - 170);
    const headerHtml = `<g class="hm-stage-top">
        <rect x="8" y="8" width="${bannerW.toFixed(1)}" height="24" rx="7" fill="rgba(22,8,15,.9)" stroke="${firstPeek ? 'rgba(255,80,120,.8)' : 'rgba(255,255,255,.14)'}" stroke-width="${firstPeek ? '1' : '0.7'}" ${firstPeek ? 'filter="url(#hm-glow)"' : ''}/>
        <text x="16" y="17.2" font-size="6" font-weight="800" letter-spacing="0.8" fill="${firstPeek ? '#ff7d9d' : 'rgba(255,220,235,.6)'}">${firstPeek ? 'LIVE · 地图演绎' : 'MAP STAGE'}</text>
        <text x="16" y="27.4" font-size="7.4" font-weight="800" fill="${firstPeek ? '#fff2f6' : 'rgba(255,255,255,.82)'}">${esc(alertShort)}</text>
        ${riskPanelHtml}
    </g>`;
    const captionText = clampStageText(state && (state.mapCaption || state.stageBeat) ? (state.mapCaption || state.stageBeat) : (firstPeek
        ? `${firstPeek.whoNames} 屏住呼吸贴在${firstPeek.p.name}外，${firstPeek.toRoom.name}里的两人还没发现……`
        : `${curText}。${riskVal != null ? risk.label + ' ' + riskVal + '/' + risk.max + '，' : ''}先看看谁在哪个房间，再决定下一步。`), 52);
    const captionHtml = `<g class="hm-stage-caption">
        <rect x="8" y="${(TOP + vbH + 5).toFixed(1)}" width="${(vbW - 16).toFixed(1)}" height="20" rx="6" fill="rgba(9,8,14,.92)" stroke="${firstPeek ? 'rgba(255,120,155,.45)' : 'rgba(255,255,255,.14)'}" stroke-width="0.7"/>
        <text x="16" y="${(TOP + vbH + 14.6).toFixed(1)}" font-size="5.5" font-weight="800" letter-spacing="0.6" fill="#ff8fb2">🎬 此刻</text>
        <text x="46" y="${(TOP + vbH + 18).toFixed(1)}" font-size="6.9" font-weight="600" fill="#fff3f7">${esc(captionText)}</text>
    </g>`;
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
            <g transform="translate(0,${TOP})">
                ${roomsHtml}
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
            <em>半景 ${halfCount} 间</em>
            ${cfg.storyInject.enabled ? `<button type="button" class="mari-hm-inject-btn" data-mari-hudmap-inject="1">🎬 ${esc(cfg.storyInject.buttonLabel)}</button>` : ''}
        </div>
        <div class="mari-hm-resize" data-hm-resize="1" title="按住拖动调整户型图大小；点右上角 ⛶ 占满屏幕" aria-label="拖动调整户型图大小"></div>
    </div>`;
}

export function viewLabel(v) {
    return ({ open: '可见', ajar: '门缝半掩', frosted: '磨砂玻璃', half: '半开', curtain: '拉了一半窗帘', dark: '熄灯', full: '清楚可见', partial: '只看得到局部', silhouette: '只有剪影', sound_only: '只听得到声音', none: '不可见' })[v] || v;
}
