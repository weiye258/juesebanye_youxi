/**
 * 双实例冲突处理（原版 marinara-engine 与言渊台副本同时启用时）
 *
 * 背景：本副本独立命名为 yanyuantai 后，如果用户没有在酒馆的「管理扩展」里停用原版，
 * 两个扩展会同时激活，并且都在 document.body 上挂载同一批 id（#mari-toolbar / #mari-game /
 * #mari-game-toggle / #mari-panel …）。浏览器里 getElementById 只会拿到先挂载那一个，
 * 于是会出现「退出全屏游戏界面后，右下角『🎮 游戏界面』按钮点了没反应」这类串台问题。
 *
 * 这里只放纯函数，方便单元测试；DOM / 弹窗相关逻辑在 index.js 里。
 */

/** 酒馆扩展管理器使用的完整键名（/api/extensions/discover 返回的 third-party/<目录名>） */
export const LEGACY_EXT_KEY = 'third-party/marinara-engine';
/** 副本在 extension_settings 里的键（与 src/ui.js 的 MODULE 保持一致） */
export const COPY_MODULE_KEY = 'yanyuantai';

/**
 * 在酒馆的 extension_settings 上停用原版并启用副本（纯数据变更，不负责保存/刷新）。
 * @param {object} extensionSettings 酒馆的 extension_settings 对象
 * @returns {boolean} 是否有改动
 */
export function disableLegacyAndEnableCopy(extensionSettings) {
    if (!extensionSettings || typeof extensionSettings !== 'object') return false;
    let changed = false;
    if (!Array.isArray(extensionSettings.disabledExtensions)) {
        extensionSettings.disabledExtensions = [];
        changed = true;
    }
    if (!extensionSettings.disabledExtensions.includes(LEGACY_EXT_KEY)) {
        extensionSettings.disabledExtensions.push(LEGACY_EXT_KEY);
        changed = true;
    }
    if (!extensionSettings[COPY_MODULE_KEY] || typeof extensionSettings[COPY_MODULE_KEY] !== 'object') {
        extensionSettings[COPY_MODULE_KEY] = {};
        changed = true;
    }
    if (extensionSettings[COPY_MODULE_KEY].enabled !== true) {
        extensionSettings[COPY_MODULE_KEY].enabled = true;
        changed = true;
    }
    return changed;
}

/**
 * 判断页面上是否存在多套 Marinara 界面：同一个 id 出现了不止一次。
 * 注意不能把「#mari-toolbar 1 个 + #mari-game 1 个」加总当成重复——单实例正常运行时
 * 这两个节点本来就会各有一个（toolbar 常驻，game 根节点进过一次全屏游戏后也留在 DOM 里），
 * 加总会恒等于 2 导致误报。
 * @param {Document} doc
 * @returns {boolean}
 */
export function hasDuplicateInstances(doc) {
    try {
        if (!doc || typeof doc.querySelectorAll !== 'function') return false;
        const toolbar = doc.querySelectorAll('#mari-toolbar');
        const game = doc.querySelectorAll('#mari-game');
        return (toolbar && toolbar.length > 1) || (game && game.length > 1);
    } catch (_) {
        return false;
    }
}
