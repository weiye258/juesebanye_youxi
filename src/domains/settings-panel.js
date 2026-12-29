// 设置页域（P3 从 index.js 搬出）：
//   · updateMasterSwitchUI：同步总开关文案与「启用」勾选框
//   · applyEnabledState：按总开关启停挂载的 UI/按钮（不删存档）
//   · setupSettingsBlock：往酒馆扩展设置块注入 UI 并绑定事件（幂等）
import { rt } from '../state/store.js';
import { syncFeatureWidgets } from '../widgets/feature-widgets.js';
import { hasGameScreenMode } from '../core/mode.js';
import { hideNextBar } from '../nextbar.js';
import { hideStartScreen } from '../start.js';

export function createSettingsPanel(deps = {}) {
    const {
        settings, saveSettings, showToast, syncGameScreen, maybeShowStartScreen,
        refreshNextBar,
    } = deps;

function updateMasterSwitchUI() {
    const block = document.getElementById('yanyuantai-settings');
    if (!block) return;
    const on = !!settings.enabled;
    const btn = block.querySelector('#mari-master-toggle');
    if (btn) {
        btn.textContent = on ? '🔌 Marinara 已开启 · 点一下关闭全部功能' : '🔌 Marinara 已关闭 · 点一下开启全部功能';
        btn.classList.toggle('mari-master-on', on);
        btn.classList.toggle('mari-master-off', !on);
    }
    const cb = block.querySelector('#mari-cb-enabled');
    if (cb) cb.checked = on;
    ['#mari-cb-inject', '#mari-cb-process'].forEach(sel => {
        const el = block.querySelector(sel);
        if (el) el.disabled = !on;
    });
}

// 总开关生效：关闭时把插件的一切界面与自动行为全部停掉（左下角 Marinara 菜单、面板、HUD、舞台、
// 全屏游戏界面、「下一步」按钮条、开局画面、🎮 按钮、HUD 倒计时、自动生图、提示词注入、标签解析），
// 存档和酒馆聊天记录原样保留；再打开时按当前状态恢复界面。
function applyEnabledState() {
    const on = !!settings.enabled;
    try { if (rt.ui && typeof rt.ui.setEnabled === 'function') rt.ui.setEnabled(on); } catch (err) { console.warn('[yanyuantai] ui.setEnabled', err); }
    // 功能型控件（秘语 Hub / NTR 模拟）随总开关与当前会话控件存在性启停
    try { syncFeatureWidgets(on, rt.state); } catch (err) { console.warn('[yanyuantai] feature widgets sync', err); }
    try { const gt = document.getElementById('mari-game-toggle'); if (gt) gt.style.display = (on && rt.state && hasGameScreenMode(rt.state)) ? '' : 'none'; } catch (_) { /* ignore */ }
    if (!on) {
        try { hideStartScreen(); } catch (_) { /* ignore */ }
        try { hideNextBar(); } catch (_) { /* ignore */ }
        try { if (rt.gameUI) rt.gameUI.setOpen(false); } catch (_) { /* ignore */ }
    } else {
        try { if (rt.ui && rt.state) rt.ui.render(rt.state, rt.recentEvents); } catch (_) { /* ignore */ }
        try { syncGameScreen(); } catch (_) { /* ignore */ }
        try { maybeShowStartScreen(); } catch (_) { /* ignore */ }
        try { refreshNextBar(); } catch (_) { /* ignore */ }
    }
    updateMasterSwitchUI();
}

function setupSettingsBlock() {
    if (document.getElementById('yanyuantai-settings')) { updateMasterSwitchUI(); return; }
    const host = document.getElementById('extensions_settings2') || document.getElementById('extensions_settings');
    if (!host) return;
    const block = document.createElement('div');
    block.id = 'yanyuantai-settings';
    // 与酒馆其他扩展设置块一致：inline-drawer 折叠抽屉（点击标题展开/收起，由酒馆全局委托处理）
    block.className = 'inline-drawer';
    block.innerHTML = `
        <div class="inline-drawer-toggle inline-drawer-header">
            <b>言渊台 · Marinara 重构版</b>
            <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
        </div>
        <div class="inline-drawer-content">
            <div class="mari-master-box">
                <button type="button" id="mari-master-toggle" class="menu_button mari-master-btn"></button>
                <div class="mari-hint">一键总开关：关掉后这个插件的全部功能都停用——左下角 Marinara 菜单、面板、HUD、舞台立绘、全屏游戏界面、「下一步」按钮条、开局画面、提示词注入、标签解析、自动生图 / 头像、倒计时；酒馆回到普通聊天，存档 / 聊天记录不受影响。再点一下全部恢复。</div>
            </div>
            <div class="mari-settings-inline">
                <label><input type="checkbox" id="mari-cb-enabled"> 启用（与上面的总开关同一个）</label>
                <label><input type="checkbox" id="mari-cb-inject"> 注入提示词</label>
                <label><input type="checkbox" id="mari-cb-process"> 解析标签</label>
                <button id="mari-open-panel" type="button" class="menu_button">打开 Marinara 面板</button>
                <div class="mari-hint">模式切换与全部功能在左下角的 Marinara 按钮里。</div>
            </div>
        </div>
    `;
    host.appendChild(block);
    block.querySelector('#mari-cb-inject').checked = !!settings.autoInject;
    block.querySelector('#mari-cb-process').checked = !!settings.autoProcess;
    // 一键总开关
    block.querySelector('#mari-master-toggle').addEventListener('click', () => {
        settings.enabled = !settings.enabled;
        saveSettings();
        applyEnabledState();
        showToast(settings.enabled ? 'Marinara 已开启（全部功能恢复）' : 'Marinara 已关闭（全部功能已停用，存档保留）');
    });
    // 「启用」勾选框 = 总开关的另一种样子，保持同步
    block.querySelector('#mari-cb-enabled').addEventListener('change', e => {
        settings.enabled = !!e.target.checked;
        saveSettings();
        applyEnabledState();
        showToast(settings.enabled ? 'Marinara 已开启（全部功能恢复）' : 'Marinara 已关闭（全部功能已停用，存档保留）');
    });
    for (const [id, key] of [['#mari-cb-inject', 'autoInject'], ['#mari-cb-process', 'autoProcess']]) {
        block.querySelector(id).addEventListener('change', e => {
            settings[key] = !!e.target.checked;
            saveSettings();
        });
    }
    block.querySelector('#mari-open-panel').addEventListener('click', () => {
        if (!settings.enabled) { showToast('Marinara 已关闭，先点上面的总开关打开'); return; }
        rt.ui.togglePanel(true);
    });
    updateMasterSwitchUI();
}

    return {
        updateMasterSwitchUI,
        applyEnabledState,
        setupSettingsBlock,
    };
}
