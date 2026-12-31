// 秘语 Hub 控件设置表单（供控件编辑框复用；不再是独立插件设置页）
import { esc } from '../core/dom.js';
import { DEFAULT_HUB_RULES_PROMPT } from './tag.js';

export function hubSettingsHtml(controller) {
    const st = (controller && controller.getSettings) ? controller.getSettings() : { enabled: true, syncToAI: true, hideTags: true };
    const rulesPrompt = typeof st.rulesPrompt === 'string' ? st.rulesPrompt : DEFAULT_HUB_RULES_PROMPT;
    return `
        <label><input type="checkbox" data-hub-setting="enabled" ${st.enabled !== false ? 'checked' : ''}> 启用秘语 Hub（控件存在且勾选后，右下角出现悬浮按钮「秘」与侧滑抽屉：角色亲密档案 / 情景卡 / 意图短语 / 高光回顾）</label>
        <label><input type="checkbox" data-hub-setting="syncToAI" ${st.syncToAI !== false ? 'checked' : ''}> 向 AI 注入档案协议与当前角色数值，让 AI 在回复末尾回报变化（不受酒馆原生输入框/面板发送限制）</label>
        <label><input type="checkbox" data-hub-setting="hideTags" ${st.hideTags !== false ? 'checked' : ''}> 隐藏 AI 回复里的 [秘语｜…] 标签（只隐藏界面显示，不改聊天原文）</label>
        <label>档案协议提示词（发给模型的规则文本；支持占位符 {{who}} / {{activeName}}，清空恢复默认）
            <textarea data-hub-setting="rulesPrompt" rows="9" spellcheck="false">${esc(rulesPrompt)}</textarea>
        </label>
        <div class="mari-section">
            <button type="button" data-open-feature="hub">打开秘语 Hub</button>
        </div>
        <div class="mari-hint">秘语 Hub 现在是言渊台的一个控件：在「控件管理」里新增 / 删除 / 隐藏，在控件编辑框里改协议与开关。数据保存在本机浏览器 localStorage（键名 yyhub_v1），不写入言渊台存档。角色档案、情景卡、意图短语、高光收藏的导出 / 导入 / 清空在抽屉右上角 ⚙ 里。这段协议提示词会先拼上「控件融入提示词」，再随消息发给模型。</div>`;
}

export function bindHubSettings(root, controller, { showToast } = {}) {
    if (!root) return;
    root.querySelectorAll('[data-hub-setting]').forEach(el => {
        el.addEventListener('change', () => {
            const key = el.dataset.hubSetting;
            const val = el.type === 'checkbox' ? !!el.checked : String(el.value || '');
            if (controller) controller.setSetting(key, val);
            if (key === 'enabled' && typeof showToast === 'function') {
                showToast(el.checked ? '秘语 Hub 已开启' : '秘语 Hub 已关闭（数据保留）');
            }
        });
    });
}