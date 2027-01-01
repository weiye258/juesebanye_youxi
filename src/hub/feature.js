// 秘语 Hub 在统一控件体系里的服务注册（只保留引擎与流水线钩子，不再有独立插件管理界面）。
// 设置表单、预置库条目、增删隐藏与窗口入口全部由控件体系驱动。
import { registerFeature } from '../core/features.js';
import { createHubController } from './controller.js';
import { isFeatureWidgetActive } from '../widgets/feature-widgets.js';

export const HUB_FEATURE_ID = 'hub';

registerFeature({
    id: HUB_FEATURE_ID,
    label: '秘语 Hub',
    order: 50,
    init({ showToast, withPluginIntegrationPrompt, rt }) {
        const getState = () => (rt && rt.state) || null;
        const controller = createHubController({
            // 秘语 Hub 是独立控件：只看当前会话是否存在且未隐藏该控件（以及 Hub 自己的启用开关），
            // 不绑死言渊台全局总开关。rt.state 尚未加载时返回 null，让 controller 沿用上一次的已知状态。
            getHostEnabled: () => {
                if (!rt || !rt.state) return null;
                return isFeatureWidgetActive(HUB_FEATURE_ID, rt.state);
            },
            showToast,
            withPluginPrefix: typeof withPluginIntegrationPrompt === 'function' ? withPluginIntegrationPrompt : (t) => t,
            getState,
        });
        return controller;
    },
});