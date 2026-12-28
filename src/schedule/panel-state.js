// 作息面板运行态（原 schedule/panel.js 的模块级 let，拆出后各子模块通过 ps.x 读写）
export const ps = {
    panelEl: null,
    panelCtx: null,
    panelDraft: null, // { widget, cfg, state, tab, selected:{charId, blockId}, dirty, genBusy, genReport, ... }
    panelDragWindow: null,
    panelUntrap: null,
};
