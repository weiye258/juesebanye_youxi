// Marinara 创建向导 —— 对齐原版 Marinara Engine 的 "New Chat" 创建流程
// 原版：扮演 5 步（名字&连接 → 预设 → 人格&角色 → 世界书 → 代理）
//       主持 7 步（连接 → 世界 → 队伍 → 目标 → 世界书 → 特性 → GM）
// 酒馆版简化成可执行的核心步骤：模式 → 角色 → 世界 → 规则&目标 → 确认
// 确认后由 index.js 在酒馆里真正建聊天/群聊，并把 Marinara 状态挂上去。
//
// P3 拆分（本文件只做装配）：常量 → wizard/constants.js · 运行态 wz → wizard/state.js ·
// 预置控件 → wizard/presets.js · 拖动 → wizard/drag.js · 渲染 → wizard/render.js ·
// 世界生成 → wizard/worldgen.js · 流程 → wizard/flow.js · 骨架 + 事件 → wizard/build.js。
import { createWizardState } from './wizard/state.js';
import { createWizardPresets } from './wizard/presets.js';
import { createWizardDrag } from './wizard/drag.js';
import { createWizardRender } from './wizard/render.js';
import { createWizardWorldgen } from './wizard/worldgen.js';
import { createWizardBuild } from './wizard/build.js';
import { createWizardFlow } from './wizard/flow.js';

export function createWizard({ getCharacters, getRulesets, onCreate, onPolishWorld, onGenerateWorld, onOpenPresets, getPresetWidgets, savePresetWidgets, onOpenPresetWidgets, getPresetDefaults, toast }) {
    const wz = createWizardState();

    const presets = createWizardPresets({ wz, getPresetWidgets, savePresetWidgets });
    const { readPresetWidgets, selectedPresets, persistPresetWidgetsNow, schedulePresetWidgetsSave } = presets;

    const drag = createWizardDrag(wz);
    const { restoreWizOffset, bindWizardDrag } = drag;

    const view = createWizardRender({ wz, getRulesets, selectedPresets });
    const { render, setErr, steps, bindRuleMap, wizardWidgets } = view;

    const worldgen = createWizardWorldgen({ wz, render, persistPresetWidgetsNow, selectedPresets, bindRuleMap, onGenerateWorld, onPolishWorld });
    const { generateWorld, polishWorld } = worldgen;

    // flow.open() 需要 build()，而 build() 里的事件又调用 flow 的 close / toggleChar / next：用 buildFn 延迟引用。
    let buildFn = null;
    const flow = createWizardFlow({
        wz, render, setErr, steps, restoreWizOffset, getCharacters, getRulesets, readPresetWidgets, persistPresetWidgetsNow,
        wizardWidgets, generateWorld, build: (...a) => buildFn(...a), onCreate, getPresetDefaults, toast,
    });
    const builder = createWizardBuild({
        wz, bindWizardDrag, close: flow.close, render, toggleChar: flow.toggleChar, polishWorld, generateWorld,
        persistPresetWidgetsNow, readPresetWidgets, schedulePresetWidgetsSave, wizardWidgets, next: flow.next, toast,
        onOpenPresets, onOpenPresetWidgets,
        switchMode: flow.switchMode, resetDraft: flow.resetDraft, persistDraft: flow.persistDraft,
    });
    buildFn = builder.build;

    return { open: flow.open, close: flow.close };
}
