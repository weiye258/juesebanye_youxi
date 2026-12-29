// 言渊台 · 插件融入提示词（所有功能插件共享的可配置前缀）
// 功能插件发送给模型时，把自己的规则块前面拼上这段说明，让模型把插件数值当作随历史演进的状态：
// 用户修改聊天记录 / 增删插件后，插件信息和当前剧情对不上时，按历史记录合理更新数值。
// 默认文本可在「设置 → 插件管理」里编辑并落盘（settings.pluginIntegrationPrompt）；清空 = 不加。

export const DEFAULT_PLUGIN_INTEGRATION_PROMPT =
    '这是插件融入，结合历史记录和插件信息，让故事自然而然地发展。当插件的信息与当前剧情不符时，可能是用户修改了聊天记录或者增删了插件。本回合请根据历史记录合理更新数值。';

export function pluginIntegrationPrompt(settings) {
    if (!settings || !Object.prototype.hasOwnProperty.call(settings, 'pluginIntegrationPrompt')) {
        return DEFAULT_PLUGIN_INTEGRATION_PROMPT;
    }
    return String(settings.pluginIntegrationPrompt == null ? '' : settings.pluginIntegrationPrompt).trim();
}

/** 把全局插件融入提示词加到某个插件的规则块前面；插件规则块为空时原样返回空串 */
export function withPluginIntegrationPrompt(text, settings) {
    const body = String(text || '').trim();
    if (!body) return '';
    const prefix = pluginIntegrationPrompt(settings);
    if (!prefix) return body;
    return `${prefix}\n\n${body}`;
}