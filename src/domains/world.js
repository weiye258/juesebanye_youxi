// 世界域（装配根；P3 拆分）：世界观润色 / 完整世界生成 / 预置控件库导入 / 创建会话
//   world-polish.js         润色 + updateChar / saveWidgets（顶层导出 HEAT_GUIDE）
//   world-gen.js            世界生成提示词 / JSON 解析 / 生成与落库（顶层导出 HEAT_EXTRA）
//   world-preset-import.js  预置控件库导入 / 去重清洗
//   world-session.js        createMarinaraSession（酒馆新建聊天 / 群聊）
import { HEAT_GUIDE, createWorldPolish } from './world-polish.js';
import { HEAT_EXTRA, createWorldGen } from './world-gen.js';
import { createWorldPresetImport } from './world-preset-import.js';
import { createWorldSession } from './world-session.js';

export function createWorld(deps = {}) {
    const {
        getContext, doNewChat, llm, currentChatId, presetTpl, refresh, refreshPresetCache,
        saveSettings, settings, showToast, notifyPresetWidgetsChanged,
    } = deps;

    const polish = createWorldPolish({ getContext, presetTpl, llm, currentChatId, showToast });
    const gen = createWorldGen({ getContext, llm, currentChatId, presetTpl, refresh, refreshPresetCache, showToast });
    const presetImport = createWorldPresetImport({ notifyPresetWidgetsChanged, settings, saveSettings });
    const session = createWorldSession({ getContext, doNewChat, currentChatId, refresh, settings, addOneMessage: deps.addOneMessage, deleteLastMessage: deps.deleteLastMessage, generateContinueMessage: deps.generateContinueMessage });

    return {
        HEAT_GUIDE, HEAT_EXTRA,
        buildWorldPolishPrompt: polish.buildWorldPolishPrompt,
        polishWorld: polish.polishWorld,
        updateChar: polish.updateChar,
        saveWidgets: polish.saveWidgets,
        ...gen,
        ...presetImport,
        ...session,
    };
}
