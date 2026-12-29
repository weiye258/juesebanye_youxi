/**
 * 内置控件类型（13 种）的注册适配层（P2 · 前后端同源）。
 *
 * 类型元数据（type / kind / label / icon / prompt / order / pinned / 初始字段）唯一来源是
 * src/widgets/definitions.js；这里只负责把它们注册进 registry，并挂上：
 *   - renderBody    HUD 正文渲染（render-body.js）
 *   - editorFields  编辑弹窗专属字段（editor-fields.js）
 * 新增控件：改 definitions.js、在两张渲染表里补函数，再 npm run build。
 */
import { registerWidgetType } from './registry.js';
import { WIDGET_SPEC } from './definitions.js';
import { builtinRenderBodies } from './render-body.js';
import { editorFieldRenderers } from './editor-fields.js';
import { featureTypeHooks } from './feature-types.js';

let registered = false;

/** 仅用于测试：重置「已注册」标志，配合 __resetWidgetRegistry() 重新注册内置类型 */
export function __resetBuiltinWidgetTypesForTest() {
    registered = false;
}

/** 每次新建都返回独立对象；带上下文的初始字段由 definitions.js 的 defaultsWithContext 补 */
function defaultsFor(def) {
    return (ctx) => {
        const base = def.defaults ? JSON.parse(JSON.stringify(def.defaults)) : {};
        if (typeof def.defaultsWithContext === 'function') {
            Object.assign(base, def.defaultsWithContext(ctx || {}) || {});
        }
        return base;
    };
}

/** 注册全部内置控件类型（幂等；ui.js 模块加载时调用一次） */
export function registerBuiltinWidgetTypes() {
    if (registered) return;
    registered = true;
    for (const def of WIDGET_SPEC.types) {
        const hooks = featureTypeHooks[def.type] || {};
        registerWidgetType({
            type: def.type,
            kind: def.kind,
            custom: !!def.custom,
            order: def.order,
            icon: def.icon,
            label: def.label,
            prompt: def.prompt,
            pinned: def.pinned,
            defaults: defaultsFor(def),
            renderBody: builtinRenderBodies[def.type] || hooks.renderBody,
            editorFields: editorFieldRenderers[def.type] || hooks.editorFields,
            saveWidget: hooks.saveWidget,
        });
    }
}
