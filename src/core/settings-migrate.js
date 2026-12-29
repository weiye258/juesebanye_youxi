// 设置迁移链（P3）：把原本散在 index.js 里的 5 段「一次性 if 标记迁移」收拢成有序迁移表。
//
// 设计：
//   · 每个迁移有唯一 id + 旧的布尔标记名（legacyFlag）。老用户已经跑过、布尔标记为 true 的直接跳过，
//     不会重复执行；新用户从第一条开始按顺序跑一遍。
//   · 每条迁移的 run() 只改 settings 对象，不做 IO；持久化由调用方传入的 persist() 统一在最后做一次
//     （原来每条迁移各调一次 saveSettings()，会触发多次防抖落盘）。
//   · 迁移只会往前追加，不改已有条目；settings.settingsSchemaVersion 记录当前已到哪一版。
//
// 新增一次性数据修正时的做法：在 MIGRATIONS 末尾追加一条 { id, legacyFlag, run(settings) }，并给
// SETTINGS_SCHEMA_VERSION +1，不要修改或删除旧条目。
import { defaultPresetWidgets } from '../widget-presets.js';

export const SETTINGS_SCHEMA_VERSION = 3;

// 往预置控件库里补一个默认控件（若同类型控件已存在则跳过；id 冲突时自动加 _2/_3 后缀）
function seedDefaultWidget(settings, type) {
    const def = defaultPresetWidgets().find(w => w && w.type === type);
    if (!def || settings.presetWidgets.some(w => w && w.type === type)) return;
    let id = def.id;
    let n = 2;
    const ids = new Set(settings.presetWidgets.map(w => String((w && w.id) || '')));
    while (ids.has(id)) id = `${def.id}_${n++}`;
    def.id = id;
    settings.presetWidgets.push(def);
}

export const MIGRATIONS = [
    {
        // 扮演模式不再硬编码字数上限：旧版默认的 600 tokens 迁成 0（不限制，跟随酒馆 / 模型自己的回复长度；篇幅交给提示词控制）。
        id: 'roleplayReplyUnlimited',
        legacyFlag: 'roleplayReplyUnlimitedMigrated',
        run(settings) {
            if (Number(settings.roleplayReplyTokens) === 600 || settings.roleplayReplyTokens == null) settings.roleplayReplyTokens = 0;
        },
    },
    {
        // 预置控件库首次迁移：把插件内置的通用控件（风险值 / 背包 / 好感欲望 / 倒计时 / 线索 / 家庭户型图 / 节点地图）放进库，不等聊天记录。
        id: 'presetWidgetsSeeded',
        legacyFlag: 'presetWidgetsSeeded',
        run(settings) {
            const seenKeys = new Set(settings.presetWidgets.map(w => `${String((w && w.type) || '')}|${String((w && (w.label || w.id)) || '').trim()}`));
            const seenIds = new Set(settings.presetWidgets.map(w => String((w && w.id) || '')));
            for (const w of defaultPresetWidgets()) {
                const key = `${String(w.type || '')}|${String(w.label || w.id || '').trim()}`;
                if (seenKeys.has(key)) continue;
                let id = w.id;
                let n = 2;
                while (seenIds.has(id)) id = `${w.id}_${n++}`;
                w.id = id;
                seenKeys.add(key);
                seenIds.add(id);
                settings.presetWidgets.push(w);
            }
        },
    },
    {
        // 一次性清理：早期版本会自动把会话/世界生成的无提示词控件同步进预置库，导致库里混入不属于当前游戏、也没有生成逻辑的脏控件。
        // 只清一次；之后预置库只通过设置页/控件库手动增删改，不再自动从会话导入。
        id: 'presetWidgetsJunkCleaned',
        legacyFlag: 'presetWidgetsJunkCleaned',
        run(settings) {
            settings.presetWidgets = settings.presetWidgets.filter(w => w && String(w.prompt || '').trim());
        },
    },
    {
        // 事件规则插件作为新增预置控件补进已有用户的预置库（只补一次；之后用户自己删了就不再塞回来）
        id: 'presetWidgetsRulesSeeded',
        legacyFlag: 'presetWidgetsRulesSeeded',
        run(settings) { seedDefaultWidget(settings, 'rules'); },
    },
    {
        // 作息调度台预置控件补进已有用户的预置库（只补一次；之后用户自己删了就不再塞回来）
        id: 'presetWidgetsScheduleSeeded',
        legacyFlag: 'presetWidgetsScheduleSeeded',
        run(settings) { seedDefaultWidget(settings, 'schedule'); },
    },
    {
        // 秘语 Hub / NTR 模拟收进统一控件体系：补进预置控件库（只补一次；之后用户自己删了就不再塞回来）
        id: 'presetWidgetsFeatureWidgetsSeeded',
        legacyFlag: 'presetWidgetsFeatureWidgetsSeeded',
        run(settings) {
            seedDefaultWidget(settings, 'hub');
            seedDefaultWidget(settings, 'ntr_sim');
        },
    },
];

/**
 * 按顺序执行尚未跑过的设置迁移。
 * @param {object} settings 已合并 DEFAULT_SETTINGS 的设置对象（原地修改）
 * @param {{ persist?: Function }} [hooks] persist: 有迁移实际执行时调用一次，用于落盘
 * @returns {string[]} 本次实际执行的迁移 id 列表（测试用）
 */
export function applySettingsMigrations(settings, hooks = {}) {
    if (!settings || typeof settings !== 'object') return [];
    if (!Array.isArray(settings.presetWidgets)) settings.presetWidgets = [];
    const applied = [];
    for (const m of MIGRATIONS) {
        if (settings[m.legacyFlag]) continue;
        try { m.run(settings); } catch (err) { console.warn('[yanyuantai] settings migration failed:', m.id, err); }
        settings[m.legacyFlag] = true;
        applied.push(m.id);
    }
    if (applied.length) {
        settings.settingsSchemaVersion = SETTINGS_SCHEMA_VERSION;
        try { if (typeof hooks.persist === 'function') hooks.persist(); } catch (_) { /* ignore */ }
    } else if (!settings.settingsSchemaVersion) {
        settings.settingsSchemaVersion = SETTINGS_SCHEMA_VERSION;
    }
    return applied;
}
