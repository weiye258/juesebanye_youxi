// 下一拍调度（多主持人）的前端共用判定：与服务端 server-plugin/engine/prompts.js 的规则保持一致。
// 动态配角：副主持不必预先绑定配角名单，地图/在场角色里不属于主阵营的临时配角（模型新编的路人、店家、街坊等）
// 轮到接话时自动归配角主持；群聊登场角色与阵营标「主阵营」的角色仍归主主持。

const NON_CHAR_NAMES = new Set(['旁白', 'narrator', '系统', 'system', '玩家', '我', '你', '大家', '众人', '无', '—', '-', '所有人']);

function trim(v) { return String(v == null ? '' : v).trim(); }

export function hostDirectorCamps(cfg) {
    return (cfg && cfg.charCamps && typeof cfg.charCamps === 'object') ? cfg.charCamps : {};
}

export function hostDirectorScopeList(cfg) {
    return String((cfg && cfg.supportScope) || '').split(/[,，、\s]+/).map(s => s.trim()).filter(Boolean);
}

function rosterNameSet(state) {
    const set = new Set();
    const members = (state && state.roster && Array.isArray(state.roster.members)) ? state.roster.members : [];
    for (const m of members) {
        const n = trim(m && m.name);
        if (n) set.add(n);
    }
    return set;
}

function mainCampNameSet(state, cfg) {
    const camps = hostDirectorCamps(cfg);
    const set = new Set();
    for (const n of Object.keys(camps)) {
        const c = trim(camps[n]);
        if (c === 'main' || c === '主阵营') set.add(n);
    }
    for (const n of rosterNameSet(state)) {
        const c = trim(camps[n]);
        if (c !== 'support' && c !== '配角阵营') set.add(n);
    }
    return set;
}

export function hostDirectorIsSupport(cfg, name, state) {
    const n = trim(name);
    if (!n) return false;
    const supportHost = trim(cfg && cfg.supportHostName) || '配角主持';
    if (n === supportHost) return true;
    if (hostDirectorScopeList(cfg).includes(n)) return true;
    const camps = hostDirectorCamps(cfg);
    const camp = trim(camps[n]);
    if (camp === 'support' || camp === '配角阵营') return true;
    if (!cfg || cfg.supportDynamic === false) return false;
    if (camp === 'main' || camp === '主阵营') return false;
    const mainHost = trim(cfg.mainHostName) || '主主持';
    const player = trim(state && state.playerName);
    if (n === mainHost || n === player) return false;
    if (NON_CHAR_NAMES.has(n)) return false;
    if (mainCampNameSet(state, cfg).has(n)) return false;
    return true;
}

export function hostDirectorDetectedActors(state, cfg) {
    const out = [];
    const seen = new Set();
    const player = trim(state && state.playerName);
    const mainHost = trim(cfg && cfg.mainHostName) || '主主持';
    const supportHost = trim(cfg && cfg.supportHostName) || '配角主持';
    const camps = hostDirectorCamps(cfg);
    const scope = hostDirectorScopeList(cfg);
    const mainCamp = mainCampNameSet(state, cfg);
    const dynamicOn = !cfg || cfg.supportDynamic !== false;
    const add = (name, hc) => {
        if (!name || seen.has(name)) return;
        seen.add(name);
        out.push({
            name,
            room: trim(hc && hc.location),
            mood: trim(hc && hc.mood),
            look: trim(hc && hc.look),
            outfit: trim(hc && hc.outfit),
            thinks: trim(hc && hc.thinks),
        });
    };
    for (const c of ((state && state.hud && state.hud.chars) || [])) {
        const n = trim(c && c.name);
        if (!n || n === player || n === mainHost || n === supportHost) continue;
        if (c.present === false) continue;
        if (NON_CHAR_NAMES.has(n)) continue;
        const camp = trim(camps[n]);
        if (camp === 'main' || camp === '主阵营') continue;
        const explicit = camp === 'support' || camp === '配角阵营' || scope.includes(n);
        if (!explicit && !dynamicOn) continue;
        if (!explicit && mainCamp.has(n)) continue;
        add(n, c);
    }
    const next = trim(state && state.active && state.active.nextSpeaker);
    if (next && !seen.has(next) && hostDirectorIsSupport(cfg, next, state)) {
        const hc = ((state && state.hud && state.hud.chars) || []).find(c => c && trim(c.name) === next);
        add(next, hc || null);
    }
    return out;
}
