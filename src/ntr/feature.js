// NTR 情景插件在统一控件体系里的服务注册（轻量面板 + 游戏状态读写；不再有独立提示词/历史过滤钩子）。
// 设置表单、预置库条目、增删隐藏与窗口入口全部由控件体系驱动。
import { registerFeature } from '../core/features.js';
import { createNtrController, NTR_FEATURE_ID } from './controller.js';
import { isFeatureWidgetActive } from '../widgets/feature-widgets.js';

registerFeature({
    id: NTR_FEATURE_ID,
    label: 'NTR 情景',
    order: 55,
    init({ rt, handlers, settings, showToast }) {
        const controller = createNtrController({
            rt,
            handlers,
            showToast,
            getSettings: () => settings,
            // 只有当前会话的 HUD 控件列表里存在且未隐藏的「NTR 模拟」控件才显示面板
            getHostEnabled: () => !!settings.enabled && isFeatureWidgetActive(NTR_FEATURE_ID),
        });
        return controller;
    },
});