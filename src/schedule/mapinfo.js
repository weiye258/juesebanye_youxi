// 多角色作息 · 地图与房间来源解析（家庭户型图 / 节点地图 / 自定义）（P3 从 schedule.js 拆出）
import { esc } from '../core/dom.js';
import { parseHudHomeMapConfig } from '../hudmap/config.js';
import { SCHEDULE_DEFAULT_HOME_ROOMS, scheduleTimeToMinutes } from './model.js';

export function findWidgetInState(state, id) {
    const list = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
    return id ? list.find(w => w && String(w.id) === String(id)) : list.find(w => w && w.type === 'schedule');
}

// 调度台的「地图配置」：决定 AI 生成作息和房间下拉使用哪份地图的房间
export function scheduleMapInfo(state, cfg) {
    const rawCfg = cfg && typeof cfg === 'object' ? cfg : {};
    const widgets = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
    const hm = widgets.find(w => w && w.type === 'homemap');
    let homeRooms = [];
    if (hm) {
        try {
            const hc = parseHudHomeMapConfig(hm.homeMapConfig != null ? hm.homeMapConfig : (hm.config && hm.config.homeMapConfig));
            (Array.isArray(hc.rooms) ? hc.rooms : []).forEach(r => {
                const name = String(r && (r.name || r.id) || '').trim().slice(0, 40);
                if (name && !homeRooms.includes(name)) homeRooms.push(name);
            });
        } catch (_) { /* ignore */ }
    }
    if (!homeRooms.length) homeRooms = SCHEDULE_DEFAULT_HOME_ROOMS.slice();
    const nodeRooms = [];
    const nodes = (state && state.active && state.active.map && Array.isArray(state.active.map.nodes)) ? state.active.map.nodes : [];
    nodes.forEach(n => {
        const name = String(n && (n.name || n.label) || '').trim().slice(0, 40);
        if (name && !nodeRooms.includes(name)) nodeRooms.push(name);
    });
    const hasHome = !!hm || !nodeRooms.length;
    const source = ['auto', 'homemap', 'nodemap', 'custom'].includes(String(rawCfg.mapSource || '')) ? String(rawCfg.mapSource) : 'auto';
    let resolvedSource = 'homemap';
    let rooms = [];
    let label = '';
    if (source === 'custom') {
        resolvedSource = 'custom';
        rooms = (Array.isArray(rawCfg.rooms) ? rawCfg.rooms : []).map(x => String(x == null ? '' : x).trim().slice(0, 40)).filter(Boolean);
        rooms = rooms.filter((r, i) => rooms.indexOf(r) === i);
        if (!rooms.length) rooms = homeRooms.slice();
        label = '自定义房间列表';
    } else if (source === 'nodemap') {
        if (nodeRooms.length) { resolvedSource = 'nodemap'; rooms = nodeRooms.slice(); label = '当前节点地图'; }
        else { resolvedSource = 'homemap'; rooms = homeRooms.slice(); label = '节点地图暂无地点，改用家庭户型图'; }
    } else if (source === 'homemap') {
        resolvedSource = 'homemap'; rooms = homeRooms.slice(); label = '家庭户型图（家 · 半景大宅）';
    } else {
        if (hasHome) { resolvedSource = 'homemap'; rooms = homeRooms.slice(); label = '自动：家庭户型图'; }
        else { resolvedSource = 'nodemap'; rooms = nodeRooms.slice(); label = '自动：节点地图'; }
    }
    return { source, resolvedSource, label, rooms, homeRooms, nodeRooms };
}

export function resolveScheduleRooms(state, cfg) {
    return scheduleMapInfo(state, cfg).rooms.slice();
}

export function extractRooms(state) {
    return scheduleMapInfo(state, null).rooms.slice();
}
export function roomOptionsHtml(rooms, cur) {
    const opts = rooms.slice();
    if (cur && !opts.includes(cur)) opts.unshift(cur);
    return opts.map(r => `<option value="${esc(r)}" ${r === cur ? 'selected' : ''}>${esc(r)}</option>`).join('');
}

export function blockSegments(b) {
    const s = scheduleTimeToMinutes(b.start);
    let e = scheduleTimeToMinutes(b.end);
    if (!Number.isFinite(s) || !Number.isFinite(e)) return [];
    if (e === 1440) return [{ s, e: 1440 }];
    if (e > s) return [{ s, e }];
    // 跨午夜：拆成 [start,1440] + [0,end]
    return [{ s, e: 1440 }, { s: 0, e }];
}
