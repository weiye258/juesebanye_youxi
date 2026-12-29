// 控件手动编辑弹窗（装配根；P3 拆分）
//   widget-editor-state.js  运行态 wes（editorEl / editorDrag / widgetListModal / widgetListDrag）
//   widget-form.js          表单 HTML 与触发行读写（THR_OP_OPTIONS / 地图事件行 / 发送触发行 / widgetEditorHtml）
//   widget-editor-core.js   弹窗骨架 ensureEditor、打开 / 关闭 / 删除、blankWidget / newWidgetId
//   widget-save.js          保存 saveWidgetEditor（表单 → 控件对象 + 校验 + 落盘）
//   widget-list-modal.js    HUD 控件提示词列表弹窗
//   widget-preset-add.js    按预置库添加控件 addPresetWidget
import { createWidgetForm } from './widget-form.js';
import { createWidgetEditorCore } from './widget-editor-core.js';
import { createWidgetSave } from './widget-save.js';
import { createWidgetListModal } from './widget-list-modal.js';
import { createWidgetPresetAdd } from './widget-preset-add.js';

export function createWidgetEditor(deps) {
    const { getLastState, settings, handlers, applyHud, showToast, openScheduleFor } = deps;

    const form = createWidgetForm({ getLastState, settings });
    const { widgetEditorHtml, mapTriggerRowHtml, sendTriggerRowHtml, readMapTriggerRows, readSendTriggerRows, syncMapRow } = form;

    // core.ensureEditor 的事件要用 saveWidgetEditor（save）；save / core 又要 refreshWidgetListModal（listModal）—— 用箭头延迟引用
    let saveRef = null;
    let listRef = null;
    const core = createWidgetEditorCore({
        getLastState, settings, handlers, applyHud, showToast, openScheduleFor,
        widgetEditorHtml, mapTriggerRowHtml, sendTriggerRowHtml, readMapTriggerRows, readSendTriggerRows, syncMapRow,
        saveWidgetEditor: (...a) => saveRef.saveWidgetEditor(...a),
        refreshWidgetListModal: (...a) => listRef.refreshWidgetListModal(...a),
    });
    saveRef = createWidgetSave({
        getLastState, settings, handlers, showToast,
        blankWidget: core.blankWidget, newWidgetId: core.newWidgetId, closeWidgetEditor: core.closeWidgetEditor,
        presetWidgetList: core.presetWidgetList, readMapTriggerRows, readSendTriggerRows,
        refreshWidgetListModal: (...a) => listRef.refreshWidgetListModal(...a),
    });
    listRef = createWidgetListModal({ getLastState, settings, handlers, showToast, openWidgetEditor: core.openWidgetEditor });
    const presetAdd = createWidgetPresetAdd({
        getLastState, settings, handlers, showToast, blankWidget: core.blankWidget, newWidgetId: core.newWidgetId,
    });

    return {
        blankWidget: core.blankWidget,
        newWidgetId: core.newWidgetId,
        openWidgetEditor: core.openWidgetEditor,
        openNewWidgetEditor: core.openNewWidgetEditor,
        closeWidgetEditor: core.closeWidgetEditor,
        closeWidgetList: listRef.closeWidgetList,
        openWidgetList: listRef.openWidgetList,
        addPresetWidget: presetAdd.addPresetWidget,
    };
}
