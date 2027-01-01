// 3D 地图台数据层：把 state / 户型配置整理成 Three.js 进程能直接吃的房间、门、角色站位、旁白。
// 纯函数、不碰 DOM / Three.js，Node 测试可直接调用；浏览器端由 hudmap3d.js 挂载渲染。
import { matchRoom, resolveSelfRoom, roomOccupants, resolveHudPair } from './occupants.js';
import { assignSceneStage } from './stage.js';
import { inferPairPoseId } from './pose.js';
import { PAIR_VRMA_CATALOG } from './pair-actions-catalog.js';
import { getMapLive } from './live.js';
import { readChatMessages, cleanNarration, stripMapTags, resolveVisibleRoomIds } from './render.js';
import { roomSceneKey } from './room-scene.js';
import { findSoloState, findSoloAction, resolveSoloActionText, resolveSoloStateText } from './solo-actions-catalog.js';

// 言渊台 3D 资源服务（yanyuantai-3d-res） /api/info 里的全部 VRM（体积从几 MB 到 180MB 不等）
export const VRM_MODEL_OPTIONS = [
    { file: 'flower_full.vrm', label: '花梨 flower（轻量 10.9MB）' },
    { file: 'yuna_full.vrm', label: 'Yuna（轻量 22.3MB）' },
    { file: 'aliechka_full.vrm', label: 'Aliechka（27.6MB）' },
    { file: 'yinyuan_full.vrm', label: '音缘 yinyuan（65.9MB）' },
    { file: 'yaojiayin_full.vrm', label: '姚佳音（69.5MB）' },
    { file: 'houjou_map.vrm', label: '北条ロイ houjou_map（男性 96.2MB）' },
    { file: 'arisa_map.vrm', label: '有纱 arisa_map（98.7MB）' },
    { file: 'houjou_full.vrm', label: '北条ロイ houjou_full（男性 121.3MB）' },
    { file: 'feibi_full.vrm', label: '菲比 feibi（176.9MB）' },
    { file: 'reeva_full.vrm', label: 'Reeva（179.7MB）' },
];

// 未指定模型时按登场顺序轮流分配的默认模型（尽量先给轻量的，但自动分配时不重复）
const AUTO_MODEL_ORDER = [
    'flower_full.vrm', 'yuna_full.vrm', 'aliechka_full.vrm', 'yinyuan_full.vrm',
    'yaojiayin_full.vrm', 'houjou_map.vrm', 'arisa_map.vrm', 'houjou_full.vrm',
];

const AVATAR_PALETTE = [
    { color: '#c97890', hair: '#3a2825' },
    { color: '#6d87ad', hair: '#2c2421' },
    { color: '#70806d', hair: '#2d2723' },
    { color: '#b08b6a', hair: '#3d2e28' },
    { color: '#8b74b0', hair: '#33262f' },
    { color: '#5e9296', hair: '#2a2a2e' },
];

function normName(s) { return String(s || '').trim(); }

// 当前会话的下一拍调度 / 主持配置（主主持、配角阵营都在这里）
export function hostDirectorConfig(state) {
    const widgets = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
    const hw = widgets.find(w => w && w.type === 'host_director' && w.enabled !== false);
    return (hw && hw.config && typeof hw.config === 'object') ? hw.config : null;
}

// 配角主持阵营的角色名（副主持人名下角色；supportAvatars=false 时不生成 3D 小人）
export function supportCharacterNames(state) {
    const set = new Set();
    const cfg = hostDirectorConfig(state);
    if (!cfg) return set;
    const camps = (cfg.charCamps && typeof cfg.charCamps === 'object') ? cfg.charCamps : {};
    for (const [name, camp] of Object.entries(camps)) {
        const c = String(camp || '').trim().toLowerCase();
        if (!normName(name)) continue;
        if (c === 'support' || c.includes('配') || c === '副' || c === '辅助') set.add(normName(name));
    }
    for (const arrKey of ['supportChars', 'supportRoster', 'supportMembers']) {
        const arr = Array.isArray(cfg[arrKey]) ? cfg[arrKey] : [];
        for (const n of arr) {
            const name = normName(typeof n === 'string' ? n : (n && n.name));
            if (name) set.add(name);
        }
    }
    const scope = String(cfg.supportScope || '');
    for (const part of scope.split(/[,，、\s]+/)) {
        const name = part.trim();
        if (name && name !== '主主持') set.add(name);
    }
    // 玩家 / 主主持本人永远不算配角
    const mainName = normName(cfg.mainHostName);
    const playerName = normName(state && state.playerName);
    for (const n of [mainName, playerName, '我', '你']) if (n) set.delete(n);
    return set;
}

// 主 / 副主持人名下角色是否配 3D 小人（偷看中的旁观者始终不上台）
function isMainHostAvatar(state, cfg, name, self) {
    if (self) return true;
    const clean = normName(name);
    const playerName = normName(state && state.playerName);
    if (clean && (clean === playerName || clean === '我' || clean === '你')) return true;
    const m3 = (cfg && cfg.map3d) || {};
    if (supportCharacterNames(state).has(clean)) return m3.supportAvatars === true;
    return m3.mainAvatars !== false;
}

// 未手动指定模型时的自动分配记录：按角色名固定，避免换房间/换同行角色时同一个人的 VRM 模型跟着换（看起来像「换人」）
const autoModelByName = new Map();
// 角色模型：手动指定优先 → 统一默认模型 → 自动分配（同名角色跨回合保持不变，新角色尽量不重复）
export function pickActorModel(name, index, map3d) {
    const m = (map3d && map3d.models) || {};
    const clean = normName(name);
    let exact = m[clean];
    if (!exact) {
        const key = Object.keys(m).find(k => normName(k) === clean);
        if (key) exact = m[key];
    }
    if (exact) return exact;
    if (map3d && map3d.defaultModel) return map3d.defaultModel;
    const slot = clean || `#${index}`;
    if (autoModelByName.has(slot)) return autoModelByName.get(slot);
    const used = new Set(autoModelByName.values());
    let file = AUTO_MODEL_ORDER.find(f => !used.has(f));
    if (!file) file = AUTO_MODEL_ORDER[Math.abs(index) % AUTO_MODEL_ORDER.length];
    autoModelByName.set(slot, file);
    return file;
}

// 选两间房时的像素布局：原本紧贴的相邻房保留真实相对位置（墙和门能接上）；离得远的横向紧凑贴合
export function layoutDisplayRooms(visibleRooms, compact = true) {
    const list = (visibleRooms || []).map(r => ({ ...r, x: Number(r.x) || 0, y: Number(r.y) || 0, w: Number(r.w) || 198, h: Number(r.h) || 135 }));
    if (!list.length) return [];
    if (list.length === 1) return [{ ...list[0], x: 0, y: 0 }];
    const minX = Math.min(...list.map(r => r.x));
    const minY = Math.min(...list.map(r => r.y));
    if (compact && list.length === 2) {
        const [a, b] = [...list].sort((p, q) => p.x - q.x || p.y - q.y);
        const overlapX = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
        const overlapY = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
        const gapX = Math.max(a.x, b.x) - Math.min(a.x + a.w, b.x + b.w);
        const gapY = Math.max(a.y, b.y) - Math.min(a.y + a.h, b.y + b.h);
        const sideBySide = Math.abs(gapX) <= 3 && overlapY > 4;
        const stacked = Math.abs(gapY) <= 3 && overlapX > 4;
        if (!sideBySide && !stacked) {
            const H = Math.max(a.h, b.h);
            const gap = 10;
            return [
                { ...a, x: 0, y: (H - a.h) / 2 },
                { ...b, x: a.w + gap, y: (H - b.h) / 2 },
            ];
        }
    }
    return list.map(r => ({ ...r, x: r.x - minX, y: r.y - minY }));
}

// 场景随机抽双人位：同一轮/同一对角色稳定不闪烁，新回合重新随机，并避免最近连续重复
const SCENE_PICK_CACHE = new Map();
function hashPickSeed(str) {
    let h = 2166136261;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
}
function scenePickCandidates(pairPoseId, sp) {
    const filters = (sp.poseFilters && Array.isArray(sp.poseFilters[pairPoseId])) ? sp.poseFilters[pairPoseId] : [];
    const excludes = (Array.isArray(sp.excludeKeywords) ? sp.excludeKeywords : [])
        .concat((sp.poseExcludes && Array.isArray(sp.poseExcludes[pairPoseId])) ? sp.poseExcludes[pairPoseId] : [])
        .map(x => String(x || '').trim().toLowerCase()).filter(Boolean);
    const filterWords = filters.map(x => String(x || '').trim().toLowerCase()).filter(Boolean);
    const base = [];
    const matched = [];
    for (const [key, def] of Object.entries(PAIR_VRMA_CATALOG)) {
        if (!def) continue;
        const label = String(def.label || key);
        const kws = Array.isArray(def.keywords) ? def.keywords : [];
        const hay = (label + ' ' + kws.join(' ')).toLowerCase();
        if (excludes.some(w => hay.includes(w))) continue;
        base.push(key);
        if (filterWords.some(w => hay.includes(w))) matched.push(key);
    }
    return matched.length ? matched : base;
}
function scenePickPairAction(pairPoseId, room, anchorType, pairAuto, opts = {}) {
    const sp = pairAuto && pairAuto.scenePick;
    if (!sp || sp.enabled === false) return '';
    const poses = Array.isArray(sp.poses) && sp.poses.length ? sp.poses : ['hug', 'wall_pin', 'sit_close', 'kneel_close', 'lie_close', 'spoon'];
    if (!poses.includes(pairPoseId)) return '';
    const roomKeys = [room && room.id, room && room.scene, room && room.name].map(x => String(x || '').trim().toLowerCase()).filter(Boolean);
    const allowRooms = (Array.isArray(sp.rooms) ? sp.rooms : []).map(x => String(x || '').trim().toLowerCase()).filter(Boolean);
    if (allowRooms.length && !allowRooms.some(r => roomKeys.includes(r))) return '';
    const allowAnchors = (Array.isArray(sp.anchorTypes) ? sp.anchorTypes : []).map(x => String(x || '').trim().toLowerCase()).filter(Boolean);
    if (allowAnchors.length && !allowAnchors.includes(String(anchorType || '').toLowerCase())) return '';
    const candidates = scenePickCandidates(pairPoseId, sp);
    if (!candidates.length) return '';
    const seed = String(opts.seed || `${room && room.id}|${pairPoseId}`);
    const pickKey = `pick|${seed}`;
    if (SCENE_PICK_CACHE.has(pickKey)) {
        const cached = SCENE_PICK_CACHE.get(pickKey);
        if (candidates.includes(cached)) return cached;
    }
    const avoidN = Math.max(0, Math.min(10, Number(sp.avoidRecent) || 0));
    const recentKey = `recent|${String(opts.recentKey || `${room && room.id}|${pairPoseId}`)}`;
    const recent = avoidN ? (SCENE_PICK_CACHE.get(recentKey) || []) : [];
    let pool = avoidN ? candidates.filter(k => !recent.includes(k)) : candidates.slice();
    if (!pool.length) pool = candidates.slice();
    const picked = pool[hashPickSeed(seed) % pool.length];
    SCENE_PICK_CACHE.set(pickKey, picked);
    if (avoidN) SCENE_PICK_CACHE.set(recentKey, [picked, ...recent.filter(k => k !== picked)].slice(0, avoidN));
    if (SCENE_PICK_CACHE.size > 240) {
        const first = SCENE_PICK_CACHE.keys().next().value;
        SCENE_PICK_CACHE.delete(first);
    }
    return picked;
}

// 场景文字 → 自动选择 VRM 双人动作 key（全部来自 map3d.pairAuto 配置，不写死动作映射）
export function resolvePairAction(room, occ, pairPoseId, sceneText, pairAuto, opts = {}) {
    const pa = pairAuto && typeof pairAuto === 'object' ? pairAuto : null;
    if (!pa || pa.enabled === false) return '';
    const text = String(sceneText || '');
    if (pa.allowExplicitKey !== false) {
        const m = text.match(/\b(pair_[a-z0-9_]+)\b/i);
        if (m) return m[1].toLowerCase();
    }
    const roomKeys = [room && room.id, room && room.scene, room && room.name].map(x => String(x || '')).filter(Boolean);
    const rules = Array.isArray(pa.rules) ? pa.rules : [];
    for (const r of rules) {
        if (!r || !r.action) continue;
        if (r.pose && r.pose !== pairPoseId) continue;
        if (r.room && !roomKeys.includes(r.room)) continue;
        let hit = false;
        if (r.pattern) {
            try { hit = new RegExp(r.pattern, 'i').test(text); } catch (_) { hit = false; }
        }
        if (!hit) {
            const words = Array.isArray(r.keywords) ? r.keywords : [];
            hit = words.some(w => w && text.includes(w));
        }
        if (hit) return r.action;
    }
    // 当前动作只是聊天：不按动作目录关键词猜双人位，也不随机抽双人动作 / 回退 poseActions，让地图里两人保持面对面聊天
    const sp = pa.scenePick && typeof pa.scenePick === 'object' ? pa.scenePick : null;
    const chatWords = (sp && Array.isArray(sp.chatKeywords) ? sp.chatKeywords : [])
        .map(x => String(x || '').trim()).filter(Boolean);
    const localText = String((opts && opts.localText) || '');
    const chatHit = !!(opts && opts.allowScenePick && chatWords.length && localText && chatWords.some(w => localText.includes(w)));
    if (pa.allowCatalogMatch !== false && !chatHit) {
        let bestKey = '';
        let bestLen = 0;
        for (const [key, def] of Object.entries(PAIR_VRMA_CATALOG)) {
            if (!def) continue;
            const words = [def.label].concat(Array.isArray(def.keywords) ? def.keywords : []).filter(Boolean);
            for (const rawW of words) {
                const w = String(rawW || '').trim();
                if (!w) continue;
                let hit = false;
                if (/^[a-zA-Z0-9_ ]+$/.test(w)) {
                    try { hit = new RegExp(`(^|[^a-zA-Z0-9_])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-zA-Z0-9_]|$)`, 'i').test(text); } catch (_) { hit = false; }
                } else {
                    hit = text.includes(w);
                }
                if (hit && w.length > bestLen) { bestKey = key; bestLen = w.length; }
            }
        }
        if (bestKey) return bestKey;
    }
    if (chatHit) return '';
    // 场景合适 → 按场景姿势随机抽一个适配的双人位（无需正文写具体动作词）
    if (opts && opts.allowScenePick) {
        const picked = scenePickPairAction(pairPoseId, room, opts.anchorType, pa, opts);
        if (picked) return picked;
    }
    const map = (pa.poseActions && typeof pa.poseActions === 'object') ? pa.poseActions : {};
    return String(map[pairPoseId] || '').trim();
}

// 给同房双人分配 f/m 身份（对应成对 VRMA 的 __f / __m 片段）：
// 角色名强制 roles 优先 → maleModels 判断性别 → 都没有时 front=f、back=m
export function assignPairRoles(actors, pairAuto) {
    const pa = pairAuto && typeof pairAuto === 'object' ? pairAuto : {};
    const roles = pa.roles && typeof pa.roles === 'object' ? pa.roles : {};
    const maleModels = Array.isArray(pa.maleModels) ? pa.maleModels : [];
    const groups = new Map();
    for (const a of (actors || [])) {
        if (!a || !a.pairAction || !a.pairRole) continue;
        const gk = `${a.roomId}|${a.pairAction}`;
        if (!groups.has(gk)) groups.set(gk, []);
        groups.get(gk).push(a);
    }
    for (const list of groups.values()) {
        if (list.length < 2) continue;
        const explicit = list.map(a => roles[a.name]);
        const maleByModel = list.map(a => maleModels.includes(a.model));
        const maleCount = maleByModel.filter(Boolean).length;
        list.forEach((a, i) => {
            let fm = explicit[i];
            if (fm !== 'f' && fm !== 'm') {
                if (maleCount === 1) fm = maleByModel[i] ? 'm' : 'f';
                else fm = a.pairRole === 'front' ? 'f' : 'm';
            }
            a.pairFm = fm;
        });
        // 若两人被分到同一身份（都 f 或都 m），按 pairRole 兜底成一对 f/m
        const hasF = list.some(a => a.pairFm === 'f');
        const hasM = list.some(a => a.pairFm === 'm');
        if (!hasF || !hasM) {
            const front = list.find(a => a.pairRole === 'front') || list[0];
            const back = list.find(a => a !== front) || list[1];
            if (front) front.pairFm = 'f';
            if (back) back.pairFm = 'm';
        }
    }
    return actors;
}

// ── 舞台调度：把模型 [stage: ...] 意图 / 自动推断落成房间锚点上的真实站位与双人动作 ──
export function collectStageCues(state) {
    const raw = [];
    const cand = [state && state.active && state.active.stageCues, state && state.stageCues];
    for (const c of cand) {
        if (Array.isArray(c)) raw.push(...c);
        else if (c && typeof c === 'object') raw.push(...Object.values(c));
    }
    const byWho = new Map();
    for (const r of raw) {
        if (!r || typeof r !== 'object') continue;
        const who = String(r.who || r.name || '').trim().slice(0, 40);
        if (!who) continue;
        byWho.set(normName(who), {
            who,
            room: String(r.room || r.location || '').trim().slice(0, 40),
            at: String(r.at || r.anchor || r.spot || '').trim().slice(0, 40),
            pose: String(r.pose || '').trim().slice(0, 32),
            with: String(r.with || r.partner || '').trim().slice(0, 40),
            cover: String(r.cover || '').trim().slice(0, 40),
            act: String(r.act || r.actionText || '').trim().slice(0, 120),
            action: String(r.action || '').trim().slice(0, 80),
            role: String(r.role || '').trim().toLowerCase(),
            face: String(r.face || '').trim().toLowerCase(),
        });
    }
    return Array.from(byWho.values());
}

export function roomStageAnchors(room, stage) {
    if (!room || !stage || !stage.anchors) return [];
    const a = stage.anchors;
    const key = roomSceneKey(room);
    return a[room.id] || a[room.scene] || a[key] || a.default || [];
}

export function findStageAnchor(room, stage, at) {
    const list = roomStageAnchors(room, stage);
    const q = String(at || '').trim().toLowerCase();
    if (!q) return null;
    return list.find(a => a.id.toLowerCase() === q || a.label.toLowerCase() === q || a.type.toLowerCase() === q
        || (a.keywords || []).some(k => q.includes(String(k).toLowerCase()) || String(k).toLowerCase().includes(q))) || null;
}

export function findAnchorForPose(room, stage, pose) {
    if (!pose) return null;
    const list = roomStageAnchors(room, stage);
    return list.find(a => !a.poses || !a.poses.length || a.poses.includes(pose)) || null;
}

export function applyStageCues(actors, state, cfg, roomById, sceneText) {
    const stage = cfg && cfg.map3d && cfg.map3d.stage;
    const pairAuto = cfg && cfg.map3d && cfg.map3d.pairAuto;
    const poses = (cfg && cfg.pairPoses) || [];
    const logs = [];
    if (!stage || stage.enabled === false || !Array.isArray(actors) || !actors.length) return logs;
    for (const a of actors) {
        delete a.stageCue;
        a.stageAt = '';
        a.stageLabel = '';
        a.stageType = '';
    }
    const cues = collectStageCues(state);
    const byName = new Map(actors.map(a => [normName(a.name), a]));
    const roomOf = a => roomById.get(a.roomId);
    if (cues.length) {
        for (const cue of cues) {
            const a = byName.get(normName(cue.who));
            if (!a) continue;
            const room = roomOf(a);
            if (!room) continue;
            if (cue.room) {
                const rn = normName(cue.room);
                const ok = [room.id, room.name, room.scene].some(x => normName(x) === rn)
                    || (room.name && (cue.room.includes(room.name) || room.name.includes(cue.room)));
                if (!ok) continue;
            }
            let note = '';
            let effPose = cue.pose;
            if (effPose && !poses.some(p => p.id === effPose)) {
                const inferred = inferPairPoseId(effPose, poses);
                if (inferred) effPose = inferred;
                else { note = `姿势「${cue.pose}」未定义`; effPose = ''; }
            }
            let anchor = findStageAnchor(room, stage, cue.at);
            if (!anchor && cue.at) note += `；未找到锚点「${cue.at}」`;
            if (!anchor && effPose) anchor = findAnchorForPose(room, stage, effPose);
            if (!anchor) anchor = findStageAnchor(room, stage, 'floor') || roomStageAnchors(room, stage)[0] || null;
            if (!anchor) {
                logs.push({ who: a.name, room: room.name || room.id, ok: false, note: note || '房间没有配置舞台锚点' });
                continue;
            }
            if (effPose && anchor.poses && anchor.poses.length && !anchor.poses.includes(effPose)) {
                const fb = anchor.poses.find(p => poses.some(x => x.id === p)) || '';
                note += `；${anchor.label}不支持「${effPose}」→回退「${fb || '站姿'}」`;
                effPose = fb;
            }
            a.rx = anchor.rx;
            a.ry = anchor.ry;
            if (anchor.face) a.faceUp = anchor.face === 'up';
            if (cue.face === 'up' || cue.face === 'down') a.faceUp = cue.face === 'up';
            if (cue.cover || anchor.cover) a.cover = cue.cover || anchor.cover;
            a.stageAt = anchor.id;
            a.stageLabel = anchor.label;
            a.stageType = anchor.type || '';
            a.stageCue = cue;
            // 演员台单人动作/底姿势：显式 @动作 / @姿势 优先，其次从 act 文本里识别
            const explicitState = cue.pose ? (findSoloState(cue.pose) || {}).id : '';
            const explicitAction = cue.action ? ((findSoloAction(cue.action) || {}).id || resolveSoloActionText(cue.action)) : '';
            const actState = resolveSoloStateText(cue.act);
            const actAction = resolveSoloActionText(cue.act);
            if (explicitState || actState) a.soloState = explicitState || actState;
            if (explicitAction || actAction) { a.soloAction = explicitAction || actAction; a.soloActionExplicit = true; }
            if (effPose && poses.some(p => p.id === effPose)) {
                a.pairPose = effPose;
                let act = '';
                if (cue.action && PAIR_VRMA_CATALOG[cue.action]) act = cue.action;
                else if (cue.act && PAIR_VRMA_CATALOG[cue.act.trim()]) act = cue.act.trim();
                if (!act) {
                    const spCfg = pairAuto && pairAuto.scenePick;
                    const allowPick = !!(spCfg && spCfg.enabled !== false && spCfg.applyToStageCue !== false);
                    const cueTurn = state && (state.turn != null ? state.turn : (state.turnCount != null ? state.turnCount : (state.round != null ? state.round : '')));
                    act = resolvePairAction(room, [], effPose, [cue.act, sceneText].filter(Boolean).join(' '), pairAuto, {
                        allowScenePick: allowPick,
                        anchorType: anchor.type || '',
                        seed: [room.id || '', a.name || '', cue.with || '', effPose, cueTurn, String(sceneText || '').slice(0, 120)].join('|'),
                        recentKey: [room.id || '', a.name || '', cue.with || ''].join('|'),
                        localText: [cue.act, (state && state.mapCaption), (state && state.stageBeat)].filter(Boolean).join(' '),
                    });
                }
                a.pairAction = act || '';
                if (cue.with) a.pairRole = cue.role === 'back' ? 'back' : 'front';
                else if (cue.role === 'front' || cue.role === 'back') a.pairRole = cue.role;
                else if (!a.pairRole) a.pairRole = 'front';
            }
            if (cue.with) {
                const b = byName.get(normName(cue.with));
                if (b && b !== a && b.roomId === a.roomId) {
                    // 同一房间如果原本舞台占位配给了别人，先让出双人位
                    for (const x of actors) {
                        if (x.roomId === a.roomId && x !== a && x !== b && x.pairRole) {
                            x.pairRole = ''; x.pairAction = ''; x.pairPose = '';
                        }
                    }
                    b.rx = anchor.rx;
                    b.ry = anchor.ry;
                    b.faceUp = a.faceUp;
                    if (cue.cover || anchor.cover) b.cover = cue.cover || anchor.cover;
                    b.stageAt = anchor.id;
                    b.stageLabel = anchor.label;
                    b.stageType = anchor.type || '';
                    b.stageCue = cue;
                    if (effPose && poses.some(p => p.id === effPose)) {
                        b.pairPose = effPose;
                        b.pairAction = a.pairAction || '';
                        b.pairRole = cue.role === 'back' ? 'front' : 'back';
                    }
                } else if (b && b !== a) {
                    note += `；搭档「${cue.with}」不在同一房间`;
                }
            }
            logs.push({ who: a.name, room: room.name || room.id, at: anchor.id, label: anchor.label, pose: effPose || '', action: a.pairAction || '', with: cue.with || '', note: note.trim(), ok: true });
        }
    }
    if (stage.autoInfer !== false) {
        const doneRooms = new Set();
        for (const a of actors) {
            if (!a.pairRole || doneRooms.has(a.roomId)) continue;
            const room = roomOf(a);
            if (!room) continue;
            const mates = actors.filter(x => x.roomId === a.roomId && x.pairRole);
            if (mates.length < 2) continue;
            if (mates.some(m => m.stageCue)) { doneRooms.add(a.roomId); continue; }
            const pairPose = a.pairPose || '';
            if (!pairPose) continue;
            const anchor = findAnchorForPose(room, stage, pairPose);
            if (!anchor || (anchor.poses && anchor.poses.length && !anchor.poses.includes(pairPose))) continue;
            for (const m of mates) {
                m.rx = anchor.rx;
                m.ry = anchor.ry;
                m.faceUp = anchor.face === 'up';
                m.stageAt = anchor.id;
                m.stageLabel = anchor.label;
                m.stageType = anchor.type || '';
            }
            doneRooms.add(a.roomId);
            logs.push({ who: mates.map(m => m.name).join(' × '), room: room.name || room.id, at: anchor.id, label: anchor.label, pose: pairPose, action: (mates.find(m => m.pairAction) || {}).pairAction || '', note: '自动推断' });
        }
    }
    // 单人动作链：没有显式 @动作 的角色，从人物动作文本里自动识别底姿势 / 叠加动作
    for (const a of actors) {
        if (!a) continue;
        if (!a.soloState) {
            const st = resolveSoloStateText(a.action);
            if (st) a.soloState = st;
        }
        if (!a.soloState && a.pairPose) {
            const st2 = resolveSoloStateText(a.pairPose);
            if (st2) a.soloState = st2;
        }
        if (!a.soloAction) {
            const act = resolveSoloActionText(a.action);
            if (act) a.soloAction = act;
        }
    }
    // 开局/默认状态兜底：没有真正落在床/沙发/椅子上的角色一律站姿待机，
    // 避免「坐/躺」动作直接播在空地板上，模型被椅子高度差拉进地面。
    const FURNITURE_ANCHOR_TYPES = new Set(['bed', 'sofa', 'chair']);
    const poseDefs = new Map((cfg && Array.isArray(cfg.pairPoses) ? cfg.pairPoses : []).map(p => [p.id, p]));
    for (const a of actors) {
        if (!a) continue;
        const pdef = a.pairPose ? poseDefs.get(a.pairPose) : null;
        const pmode = pdef ? String(pdef.mode || '') : '';
        const onFurniture = FURNITURE_ANCHOR_TYPES.has(String(a.stageType || ''));
        if ((pmode === 'sit' || pmode === 'lie') && !onFurniture) {
            a.pairPose = '';
            a.pairAction = '';
            if (a.soloState === 'sit') a.soloState = 'stand';
        }
        if (a.soloState === 'sit' && !onFurniture) a.soloState = 'stand';
    }
    // 3D 双人静态站位轻微前后错开（有双人动作时由场景按动作 root 对齐）
    for (const a of actors) {
        if (a.pairRole === 'front') a.rx += 0.012;
        else if (a.pairRole === 'back') a.rx -= 0.012;
    }
    return logs;
}

export function resolveMap3dView(state, cfg) {
    const chatId = (state && state.chatId) || 'global';
    const live = getMapLive(chatId);
    const rooms = Array.isArray(cfg && cfg.rooms) ? cfg.rooms : [];
    const location = String((state && state.active && (state.active.location || state.active.whereYouAre)) || '').trim();
    const currentRoom = resolveSelfRoom(state, rooms, matchRoom(location, rooms));
    const occMap = roomOccupants(state, rooms, currentRoom);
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

    // 主 / 副主持人名下角色按配置上台；偷看中的旁观者不进 3D 小人
    const support = supportCharacterNames(state);
    const peekList = (state && state.ruleEffects && Array.isArray(state.ruleEffects.peeks)) ? state.ruleEffects.peeks : [];
    const watcherNames = new Set();
    for (const a of peekList) if (a && a.who) watcherNames.add(normName(a.who));
    const skippedSupport = new Set();
    const occFor = id => (occMap.get(id) || []).filter(o => {
        if (!o) return false;
        const name = normName(o.name);
        if (watcherNames.has(name) && !o.self) return false;
        if (!isMainHostAvatar(state, cfg, name, o.self)) { skippedSupport.add(name); return false; }
        return true;
    });

    // 3D 地图台和 2D 户型图共用同一套「上下文可见房间」筛选：默认只显示当前房 + 主要角色所在房（最多 maxRooms 间），
    // 不再把整套房子所有房间都摊开；两间相距远的房间照样横向紧凑贴合。
    const chatMessages = readChatMessages();
    const visibleIds = resolveVisibleRoomIds(state, cfg, { currentRoom, occMap, live, chatMessages });
    // 二楼房间在 3D 中与一楼并排展示：同一套 x3d/y3d 户型，二楼整体向右平移一个房体宽度，
    // 避免两层叠在同一位置导致俯视时墙、家具、房名和角色全部互相遮挡。
    const FLOOR_3D_SPREAD_X = 820;
    const visibleRooms = rooms.filter(r => visibleIds.has(r.id)).map(r => {
        const fl = Math.max(1, Math.round(Number(r.floor) || 1));
        return {
            ...r,
            x: (r.x3d != null ? Number(r.x3d) : r.x) + (fl - 1) * FLOOR_3D_SPREAD_X,
            y: r.y3d != null ? Number(r.y3d) : r.y,
            floor: fl,
            // 并排剖透视里上下层已经横向摊开，渲染时全部落地，不再把二楼抬到 2.9m 悬空
            renderFloor: 1,
        };
    });
    const displayRooms = layoutDisplayRooms(visibleRooms, true);

    // 只保留两间可见房之间的门，并映射到紧凑/真实布局
    const origById = new Map(visibleRooms.map(r => [r.id, r]));
    const dispById = new Map(displayRooms.map(r => [r.id, r]));
    const doors = [];
    const rawDoors = (cfg.doors && typeof cfg.doors === 'object') ? cfg.doors : {};
    for (const [key, d] of Object.entries(rawDoors)) {
        if (!d) continue;
        const a = typeof d === 'string' ? d.split('-')[0] : (d.a || key.split('-')[0]);
        const b = typeof d === 'string' ? d.split('-')[1] : (d.b || key.split('-')[1]);
        if (!visibleIds.has(a) || !visibleIds.has(b)) continue;
        const da = dispById.get(a), db = dispById.get(b);
        const oa = origById.get(a), ob = origById.get(b);
        if (!da || !db || !oa || !ob) continue;
        // 紧凑重排后两间房不再共享墙面 → 这扇门在 3D 里没有意义，不画
        const sameRel = Math.abs((oa.x - da.x) - (ob.x - db.x)) < 2 && Math.abs((oa.y - da.y) - (ob.y - db.y)) < 2;
        if (!sameRel) continue;
        const stateVal = typeof d === 'object' && d.state ? String(d.state) : 'closed';
        doors.push({ key, a, b, state: stateVal });
    }

    // 双人动作场景文字：和 2D 户型图同一套来源（旁白 / 台词 / 最近剧情），再按房间补上在场角色台词与动作
    const recentCount = Math.max(1, Number(cfg.visibility && cfg.visibility.recentMessages) || 8);
    const recentChat = chatMessages.slice(-recentCount).join('\n');
    const pairSpeeches = live && live.speeches && typeof live.speeches === 'object' ? Object.values(live.speeches).join(' ') : '';
    const pairBaseText = [live && live.contextText, live && live.narration, state && state.mapCaption, state && state.stageBeat, pairSpeeches, recentChat].filter(Boolean).join(' ');
    const explicitPairPose = state && (state.pairPose || (state.active && state.active.pairPose));
    const hasExplicitPose = !!explicitPairPose && (cfg.pairPoses || []).some(p => p.id === explicitPairPose);
    const pairAuto = cfg.map3d && cfg.map3d.pairAuto;

    // 角色站位：复用 2D 户型图的场景舞台配置（同房双人/前景位/站位点/遮罩语义一致）
    const actors = [];
    let actorIndex = 0;
    const roomLabelData = [];
    for (const room of displayRooms) {
        const occ = occFor(room.id);
        const pair = resolveHudPair(occ, state);
        const pairInfo = pair ? { frontName: normName(pair.front && pair.front.name), backName: normName(pair.back && pair.back.name) } : null;
        const occText = occ.map(o => `${o.name || ''} ${o.speech || ''} ${o.action || ''}`).join(' ');
        // 只有「明确指定姿势 / 明确配置了双人关系（NTR 控件 pairA/pairB）」时才让文本自动推断双人姿势；
        // 否则同房两人只是普通站位，不能因为旁白/台词里出现「坐」「躺」就被自动拉成双人坐/躺动作。
        const allowInferPairPose = hasExplicitPose || !!(pair && pair.source && pair.source !== 'auto');
        const pairPoseId = pair ? (hasExplicitPose ? explicitPairPose : (allowInferPairPose ? inferPairPoseId(pairBaseText + ' ' + occText, cfg.pairPoses) : '')) : '';
        let pairAction = '';
        if (pair && pairPoseId) {
            const anchorForPose = findAnchorForPose(room, cfg && cfg.map3d && cfg.map3d.stage, pairPoseId);
            const spCfg = pairAuto && pairAuto.scenePick;
            const allowScenePick = hasExplicitPose ? !!(spCfg && spCfg.applyToExplicitPose === true) : true;
            const pairKey = [pair.front && pair.front.name, pair.back && pair.back.name].filter(Boolean).join('×');
            const turnMarker = [
                state && (state.turn != null ? state.turn : (state.turnCount != null ? state.turnCount : (state.round != null ? state.round : ''))),
                chatMessages.length, state && state.day, state && state.time,
            ].join(':');
            pairAction = resolvePairAction(room, occ, pairPoseId, pairBaseText + ' ' + occText, pairAuto, {
                allowScenePick,
                anchorType: anchorForPose ? (anchorForPose.type || '') : '',
                seed: [chatId || 'global', turnMarker, room.id || '', pairKey, pairPoseId].join('|'),
                recentKey: [chatId || 'global', room.id || '', pairKey].join('|'),
                localText: [occText, (live && live.narration), (state && state.mapCaption), (state && state.stageBeat)].filter(Boolean).join(' '),
            });
        }
        const sceneId = room.scene || room.id;
        const { placements } = assignSceneStage(cfg.sceneStages || {}, sceneId, occ, pairInfo);
        roomLabelData.push({ id: room.id, name: room.name || room.id, scene: sceneId, floor: room.floor || 1, isCurrent: !!(currentRoom && currentRoom.id === room.id) });
        for (const p of placements) {
            const person = occ[p.index] || {};
            let rx = p.rx != null ? Number(p.rx) : 0.5;
            const ry = p.ry != null ? Number(p.ry) : 0.7;
            // 双人位在 2D 是精确重叠；3D 里前后各让 0.22m，既贴在一起又不会模型穿模
            if (p.pairRole === 'front') rx += 0.028;
            else if (p.pairRole === 'back') rx -= 0.028;
            const name = normName(person.name) || p.name || `角色${actorIndex + 1}`;
            const pal = AVATAR_PALETTE[actorIndex % AVATAR_PALETTE.length];
            actors.push({
                name,
                self: !!person.self,
                roomId: room.id,
                rx, ry,
                pairRole: p.pairRole || '',
                pairPose: p.pairRole ? pairPoseId : '',
                pairAction: p.pairRole ? pairAction : '',
                cover: p.cover || '',
                faceUp: p.face === 'up',
                speech: String(person.speech || '').trim(),
                action: String(person.action || '').trim(),
                soloState: '',
                soloAction: '',
                soloActionExplicit: false,
                color: person.color || pal.color,
                hair: person.hair || pal.hair,
                model: '',
                modelAuto: true,
            });
            actorIndex++;
        }
    }
    const stageLog = applyStageCues(actors, state, cfg, dispById, pairBaseText);
    // 自动分配模型时优先「我」（玩家）→ 当前房 → 其余可见角色，避免第一个加载的房客抢走模型顺序
    if (actors.length) {
        const currentId = currentRoom ? currentRoom.id : '';
        const ordered = [...actors].sort((a, b) => (Number(b.self) - Number(a.self))
            || (Number(b.roomId === currentId) - Number(a.roomId === currentId)));
        const manual = (cfg.map3d && cfg.map3d.models) || {};
        const hasDefault = !!(cfg.map3d && cfg.map3d.defaultModel);
        ordered.forEach((a, i) => {
            const exactKey = Object.keys(manual).find(k => normName(k) === a.name);
            const manualFile = exactKey ? manual[exactKey] : '';
            a.model = pickActorModel(a.name, i, cfg.map3d);
            a.modelAuto = !manualFile && !hasDefault;
        });
        assignPairRoles(actors, cfg.map3d && cfg.map3d.pairAuto);
    }

    const curText = currentRoom ? currentRoom.name : (String((state && state.active && state.active.location) || '').trim() || '未知地点');
    const latestMsg = chatMessages.length ? stripMapTags(chatMessages[chatMessages.length - 1]) : '';
    const narrationRaw = cleanNarration(
        (live && live.narration) || (state && (state.mapCaption || state.stageBeat))
        || (latestMsg ? latestMsg.slice(0, 160) : `${curText}。先看看谁在哪个房间，再决定下一步。`)
    );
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

    return {
        chatId,
        location,
        currentRoomId: currentRoom ? currentRoom.id : '',
        curText,
        visibleIds,
        visibleRooms,
        displayRooms,
        doors,
        actors,
        roomLabels: roomLabelData,
        narration: narrationRaw,
        moveText,
        stageLog,
        stageCues: collectStageCues(state),
        skippedSupport: Array.from(skippedSupport),
        compacted: visibleRooms.length === 2 && (!cfg.visibility || (cfg.visibility.mode !== 'all' && cfg.visibility.compact !== false)),
        scopeNote: (cfg.visibility && cfg.visibility.mode === 'all')
            ? `全部 ${visibleRooms.length} 间`
            : `上下文 ${visibleRooms.length}/${rooms.length} 间`,
    };
}