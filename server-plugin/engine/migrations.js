'use strict';

// 存档（state）版本迁移链。
// 读取旧存档时按版本逐级升级：每个迁移器只负责把一个旧版本推进到对应版本，输入/输出都是普通对象。
// 规则：迁移器必须幂等（重复执行结果一致）、不得删除用户已有字段，只做补齐与格式规整。

const CURRENT_VERSION = 3;

const MIGRATIONS = [
    {
        version: 2,
        title: 'v1 → v2：补齐早期存档的 heat / rating 默认值，规整检查点数组',
        up(raw) {
            if (!raw.world || typeof raw.world !== 'object') raw.world = {};
            // 旧存档没有 heat 字段（当年默认写成 SFW）；统一迁移到成人向默认值，与 defaultState 保持一致。
            if (raw.world.heat == null) {
                raw.world.heat = 'adult';
                raw.world.rating = 'nsfw';
            }
            if (!Array.isArray(raw.checkpoints)) raw.checkpoints = [];
            return raw;
        },
    },
    {
        version: 3,
        title: 'v2 → v3：修复被旧版服务端退化成 counter 的事件规则 / 家庭户型图等 HUD 控件，并合并重复空壳规则',
        up(raw) {
            if (!raw.hud || typeof raw.hud !== 'object') raw.hud = {};
            if (!Array.isArray(raw.hud.widgets)) raw.hud.widgets = [];
            try {
                const hud = require('./hud');
                const fixed = hud.normalizeLegacyWidgetTypes(raw.hud.widgets);
                raw.hud.widgets = fixed.widgets;
            } catch (_) { /* 保留原始控件，交给上层兜底 */ }
            return raw;
        },
    },
];

/** 读取存档里记录的版本号；没写或非法时视为最早的 v1（旧存档都没有 v 字段以外的信息） */
function versionOf(raw) {
    const v = Number(raw && raw.v);
    return Number.isFinite(v) && v >= 1 ? Math.floor(v) : 1;
}

/**
 * 执行迁移链。
 * 返回 { state, from, to, changed, applied }：
 *   from    存档原版本
 *   applied 本次实际执行过的迁移器版本号列表
 *   changed 是否有升级发生（用于决定要不要落盘）
 * 版本号高于当前（来自更新版本的存档）时不降级、不改动内容。
 */
function migrateState(raw) {
    if (!raw || typeof raw !== 'object') {
        return { state: raw, from: 0, to: CURRENT_VERSION, changed: false, applied: [] };
    }
    const from = versionOf(raw);
    if (from >= CURRENT_VERSION) {
        return { state: raw, from, to: CURRENT_VERSION, changed: false, applied: [] };
    }
    const state = JSON.parse(JSON.stringify(raw));
    const applied = [];
    for (const m of MIGRATIONS) {
        if (from < m.version) {
            const next = m.up(state);
            if (next && typeof next === 'object') Object.assign(state, next);
            applied.push(m.version);
        }
    }
    state.v = CURRENT_VERSION;
    return { state, from, to: CURRENT_VERSION, changed: applied.length > 0, applied };
}

module.exports = { CURRENT_VERSION, MIGRATIONS, versionOf, migrateState };
