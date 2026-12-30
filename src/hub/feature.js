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
    init({ settings, showToast, withPluginIntegrationPrompt, rt }) {
        const getState = () => (rt && rt.state) || null;
        const controller = createHubController({
            // 只有当前会话的 HUD 控件列表里存在且未隐藏的「秘语 Hub」控件才运行
            getHostEnabled: () => !!settings.enabled && isFeatureWidgetActive(HUB_FEATURE_ID),
            showToast,
            withPluginPrefix: typeof withPluginIntegrationPrompt === 'function' ? withPluginIntegrationPrompt : (t) => t,
            getState,
        });
        return controller;
    },
});