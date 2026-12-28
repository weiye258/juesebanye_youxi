// 向导运行态集中对象（原 createWizard 闭包里的 13 个可变 let，P3 拆出；模块内用 wz.x 访问）
export function createWizardState() {
    return {
        overlay: null,
        el: {},
        state: null,
        chars: [],
        charsReady: false,
        busy: false,
        polishing: false,
        generating: false,
        presetSaveTimer: null,
        wizCard: null,
        wizHead: null,
        wizDrag: null,
        wizOff: { x: 0, y: 0 },
        untrap: null,
    };
}
