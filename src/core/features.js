/**
 * 功能型控件的内部服务注册表（不是给用户看的插件管理）
 *
 * 秘语 Hub / NTR 模拟在 UI 与增删管理上都只是言渊台统一控件体系里的控件类型（见 src/widgets/definitions.js），
 * 这里只负责两件事：
 *   1) 启动它们的引擎 controller，并随「当前会话控件列表里是否存在该控件」开关 hostEnabled；
 *   2) 提供发送前 / 生成后的流水线钩子（beforePrompt / afterEngineProcess）。
 * 设置界面在各自控件的编辑框里（feature-types.js），不再有独立插件设置分组。
 *
 * 约定：
 *   init(ctx) -> controller（可选带 boot() / destroy() / setHostEnabled(on)）
 *   ctx = { rt, settings, handlers, showToast, pluginIntegrationPrompt(), withPluginIntegrationPrompt(text) }
 */

import { withPluginIntegrationPrompt, pluginIntegrationPrompt, DEFAULT_PLUGIN_INTEGRATION_PROMPT } from './plugin-prompt.js';

const registry = new Map();
const controllers = new Map();
const featureHooks = new Map();
let featuresBooted = false;
let lastInitCtx = null;

function normalizeFeature(def) {
    if (!def || typeof def !== 'object') throw new Error('registerFeature: 需要传入功能定义对象');
    const id = String(def.id || '').trim();
    if (!id) throw new Error('registerFeature: 缺少 id');
    return {
        ...def,
        id,
        label: String(def.label || id),
        order: Number.isFinite(Number(def.order)) ? Number(def.order) : 100,
        init: typeof def.init === 'function' ? def.init : null,
        destroy: typeof def.destroy === 'function' ? def.destroy : null,
    };
}

async function initOne(def, ctx) {
    if (controllers.has(def.id) || !def.init) {
        if (!controllers.has(def.id)) controllers.set(def.id, null);
        return;
    }
    try {
        const controller = await def.init(ctx);
        controllers.set(def.id, controller || null);
        if (controller && typeof controller.boot === 'function') {
            try { await controller.boot(); } catch (err) {
                console.warn(`[yanyuantai] 功能 ${def.id} 启动失败:`, err && err.message ? err.message : err);
            }
        }
    } catch (err) {
        controllers.set(def.id, null);
        console.warn(`[yanyuantai] 功能 ${def.id} 初始化失败:`, err && err.message ? err.message : err);
    }
}

/** 注册一个功能插件（同 id 重复注册会覆盖为最新定义；若注册表已启动会立刻初始化这个新功能） */
export function registerFeature(def) {
    const normalized = normalizeFeature(def);
    registry.set(normalized.id, normalized);
    if (featuresBooted && !controllers.has(normalized.id)) {
        Promise.resolve().then(() => initOne(normalized, lastInitCtx || {}));
    }
    return normalized;
}

/** 取功能定义 */
export function getFeature(id) {
    return registry.get(String(id || '')) || null;
}

/** 取已初始化功能返回的 controller（没有或没初始化返回 null） */
export function getFeatureController(id) {
    return controllers.get(String(id || '')) || null;
}

/** 全部功能（按 order 升序、同 order 按注册先后） */
export function listFeatures() {
    return Array.from(registry.values()).sort((a, b) => a.order - b.order);
}

/** 初始化全部功能（幂等；单个功能失败不影响其他功能） */
export async function initFeatures(ctx = {}) {
    featuresBooted = true;
    // 所有功能插件共享的“插件融入提示词”入口：插件在拼自己的规则块时调用 ctx.withPluginIntegrationPrompt(text)
    const baseSettings = ctx && ctx.settings;
    const enriched = Object.assign({}, ctx, {
        pluginIntegrationPrompt: () => pluginIntegrationPrompt(baseSettings),
        withPluginIntegrationPrompt: (text) => withPluginIntegrationPrompt(text, baseSettings),
        DEFAULT_PLUGIN_INTEGRATION_PROMPT,
    });
    lastInitCtx = enriched;
    for (const def of listFeatures()) {
        await initOne(def, enriched);
    }
}

/** 总开关联动：通知所有功能 controller.setHostEnabled(on) */
export function setFeaturesHostEnabled(on) {
    for (const controller of controllers.values()) {
        if (!controller || typeof controller.setHostEnabled !== 'function') continue;
        try { controller.setHostEnabled(!!on); } catch (err) {
            console.warn('[yanyuantai] feature setHostEnabled 失败:', err && err.message ? err.message : err);
        }
    }
}

/** 注册一个功能型控件钩子（用于发送前改上下文、生成后解析等流水线扩展）；返回取消注册函数 */
export function registerFeatureHook(name, fn) {
    const key = String(name || '').trim();
    if (!key || typeof fn !== 'function') throw new Error('registerFeatureHook: 需要钩子名和函数');
    if (!featureHooks.has(key)) featureHooks.set(key, new Set());
    const set = featureHooks.get(key);
    set.add(fn);
    return () => { try { set.delete(fn); } catch (_) { /* ignore */ } };
}

/** 依次执行某类功能钩子（支持同步/异步），返回 payload，方便钩子原地改写 */
export async function runFeatureHooks(name, payload = {}) {
    const set = featureHooks.get(String(name || '').trim());
    if (!set || !set.size) return payload;
    for (const fn of [...set]) {
        try {
            const r = await fn(payload);
            if (r && typeof r === 'object' && payload && typeof payload === 'object' && r !== payload) {
                // 钩子可以原地改写 payload；如果返回新对象也合并关键字段，兼容 return { chat } / { text } 写法
                for (const k of Object.keys(r)) {
                    if (!(k in payload) || r[k] !== payload[k]) payload[k] = r[k];
                }
            }
        } catch (err) {
            console.warn(`[yanyuantai] 功能钩子 ${name} 执行失败:`, err && err.message ? err.message : err);
        }
    }
    return payload;
}

/** 销毁全部功能（测试/重置用） */
export function destroyFeatures() {
    for (const [id, controller] of controllers) {
        if (controller && typeof controller.destroy === 'function') {
            try { controller.destroy(); } catch (_) { /* ignore */ }
        }
        controllers.delete(id);
    }
}

/** 仅用于测试：清空注册表与控制器 */
export function __resetFeatures() {
    destroyFeatures();
    registry.clear();
    featureHooks.clear();
    featuresBooted = false;
    lastInitCtx = null;
}