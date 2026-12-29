'use strict';

// 控件类型的统一运行时视图（P2 · 前后端同源）
// 类型清单 / 行为类别 kind / 默认值 / 世界生成说明都来自 engine/widget-spec.js——
// 它由 yanyuantai 扩展的 build/build-widget-spec.mjs 从 src/widgets/definitions.js 生成，
// 请勿手改 widget-spec.js。本文件只负责把它整理成查询函数，供 hud.js / ruleEngine.js / prompt-presets.js 使用。

const spec = require('./widget-spec');

const TYPES = Array.isArray(spec && spec.types) ? spec.types : [];
const BY_TYPE = new Map();
for (const def of TYPES) {
    if (!def || !def.type) continue;
    BY_TYPE.set(String(def.type).toLowerCase(), def);
}
const WIDGET_TYPES = new Set(BY_TYPE.keys());

/** 类型定义（未知类型返回 null） */
function widgetTypeDef(type) {
    return BY_TYPE.get(String(type || '').toLowerCase()) || null;
}

/** 行为类别：meter / stat_block / counter / timer / list / inventory_grid / homemap / nodemap / rules / pairstage / schedule；未知返回 '' */
function widgetKind(type) {
    const def = widgetTypeDef(type);
    return def ? String(def.kind || '') : '';
}

/** 是否数值仪表类控件（value / max / dangerBelow） */
function isMeterType(type) {
    return widgetKind(type) === 'meter';
}

/** 某个 kind 下的全部类型键（按 order 升序） */
function widgetTypesOfKind(kind) {
    return TYPES
        .filter(t => t && t.kind === kind)
        .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0))
        .map(t => t.type);
}

/** 世界生成支持的类型（spec 里带 worldgen 字段的，按 order 升序） */
function worldgenTypes() {
    return TYPES
        .filter(t => t && t.worldgen)
        .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
}

module.exports = {
    SPEC_VERSION: Number(spec && spec.version) || 0,
    WIDGET_TYPES,
    widgetTypeDef,
    widgetKind,
    isMeterType,
    widgetTypesOfKind,
    worldgenTypes,
};
