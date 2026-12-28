/**
 * 控件类型注册表（P2 · 控件插件化的第一步）
 *
 * 背景：原先「控件类型有哪些、图标是什么、默认提示词是什么、新建时初始值是什么」
 * 散落在 ui.js 的三处硬编码（WIDGET_TYPE_OPTIONS / DEFAULT_WIDGET_PROMPTS / blankWidget 的 if 链）。
 * 这里把这三样收成一个注册表：内置类型在 src/widgets/builtin.js 里注册，
 * 第三方扩展也可以调用 window.YanyuantaiWidgets.register({...}) 追加自己的控件类型。
 *
 * 本文件是纯数据 + 纯函数，不碰 DOM，可直接在 node 里做单元测试。
 */

/** @type {Map<string, object>} */
const registry = new Map();

/**
 * 注册一个控件类型。
 * @param {object} def
 * @param {string} def.type        类型键（必填，唯一；重复注册会覆盖为最新定义）
 * @param {string} [def.label]     编辑弹窗「控件类型」下拉里的显示文案（通常是「图标 + 名称 + 说明」）
 * @param {string} [def.icon]      新建时的默认图标（一个 emoji）
 * @param {string} [def.prompt]    新建时写入控件的默认提示词
 * @param {boolean} [def.pinned]   是否常驻地图区（编辑器里隐藏「位置」选项）
 * @param {number} [def.order]     下拉排序（小的在前，内置 10~90，第三方默认 100）
 * @param {(ctx: object) => object} [def.defaults] 新建时的初始字段；ctx = { state, settings }
 * @param {(ctx: object) => string} [def.renderBody] 可选：自定义控件正文渲染（由 renderWidgetBody 兜底调用）
 * @returns {object} 规范化后的类型定义
 */
export function registerWidgetType(def) {
    if (!def || typeof def !== 'object') throw new Error('registerWidgetType: 需要传入类型定义对象');
    const type = String(def.type || '').trim();
    if (!type) throw new Error('registerWidgetType: 缺少 type');
    const normalized = {
        ...def,
        type,
        label: String(def.label || type),
        icon: String(def.icon || '📊'),
        prompt: String(def.prompt || ''),
        pinned: !!def.pinned,
        order: Number.isFinite(Number(def.order)) ? Number(def.order) : 100,
    };
    registry.set(type, normalized);
    return normalized;
}

/** 按类型键取定义；不存在返回 null */
export function getWidgetType(type) {
    return registry.get(String(type || '')) || null;
}

/** 全部已注册类型（按 order 升序、同 order 按注册先后） */
export function listWidgetTypes() {
    return Array.from(registry.values()).sort((a, b) => a.order - b.order);
}

/** 编辑器「控件类型」下拉的选项列表：[[type, label], ...] */
export function widgetTypeOptions() {
    return listWidgetTypes().map(t => [t.type, t.label]);
}

/** 某类型的默认提示词（未注册的类型返回空串） */
export function widgetTypePrompt(type) {
    const def = getWidgetType(type);
    return def ? def.prompt : '';
}

/**
 * 某类型新建时的初始字段（不包含 base 字段）；ctx 原样传给定义的 defaults 回调。
 * @param {string} type
 * @param {object} [ctx] { state, settings }
 * @returns {object}
 */
export function widgetTypeDefaults(type, ctx) {
    const def = getWidgetType(type);
    if (!def || typeof def.defaults !== 'function') return {};
    try {
        const out = def.defaults(ctx || {});
        return (out && typeof out === 'object') ? out : {};
    } catch (err) {
        console.warn('[yanyuantai] widget defaults 失败:', type, err && err.message ? err.message : err);
        return {};
    }
}

/** 仅用于测试：清空注册表（生产代码不要调用） */
export function __resetWidgetRegistry() {
    registry.clear();
}
