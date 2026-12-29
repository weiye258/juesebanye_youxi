// 双实例冲突提示（P3 从 index.js 搬出）
//
// 两个扩展（原版 marinara-engine 与副本 yanyuantai）都会往 body 挂 #mari-toolbar / #mari-panel /
// #mari-game / #mari-game-toggle 这批同名 id，浏览器 getElementById 只认先挂载的那个：
// 典型症状就是退出全屏游戏界面后，点「🎮 游戏界面」没反应。
// 这里只负责弹「一键停用原版」的提示框；是否真的冲突由调用方（hasDuplicateInstances / DOM 自检）判断。
import { disableLegacyAndEnableCopy } from './conflict.js';

let shown = false;

/**
 * 弹出双实例冲突提示框（全局只弹一次）。
 * @param {object} deps
 * @param {object} deps.extension_settings 酒馆扩展设置对象（写入 disabledExtensions）
 * @param {Function} [deps.saveSettingsNow] 立即落盘函数
 * @param {Function} [deps.saveSettingsDebounced] 防抖落盘函数
 */
export function showDuoConflictModal({ extension_settings, saveSettingsNow, saveSettingsDebounced } = {}) {
    if (shown) return;
    shown = true;
    console.warn('[yanyuantai] 检测到原版 marinara-engine 与副本同时启用（两套同名 DOM 会互相干扰），已暂停副本界面挂载');
    const paint = () => {
        if (document.getElementById('yanyuantai-conflict')) return;
        const box = document.createElement('div');
        box.id = 'yanyuantai-conflict';
        box.style.cssText = 'position:fixed;inset:0;z-index:var(--yy-z-fatal);display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(4,6,16,.74);backdrop-filter:blur(8px);font-family:system-ui,"Microsoft YaHei","PingFang SC",sans-serif;';
        box.innerHTML = `<div style="width:min(520px,100%);padding:22px 24px;border-radius:18px;background:linear-gradient(165deg,rgba(26,30,64,.98),rgba(9,11,26,.99));border:1px solid rgba(140,160,255,.35);box-shadow:0 24px 80px rgba(0,0,0,.6),0 0 60px -20px #6d8bff;color:#eef1ff;">
            <div style="font-size:12px;letter-spacing:.18em;color:#8fa2ff;font-weight:700;">YANYUANTAI · 冲突提示</div>
            <div style="margin:8px 0 10px;font-size:19px;font-weight:800;">检测到两个 Marinara 在同时运行</div>
            <div style="font-size:13px;line-height:1.75;color:#c3cbe8;">
                <b style="color:#fff;">言渊台 · Marinara 重构版</b> 和原版 <b style="color:#fff;">Marinara Engine (RP + GM)</b> 都处于启用状态。<br>
                两套界面会抢占同一个悬浮按钮和全屏游戏窗口，所以会出现「退出游戏界面后，点 🎮 游戏界面进不去」。<br><br>
                推荐只保留<b style="color:#fff;">言渊台 · Marinara 重构版</b>（新皮肤与后续重构都在它这边）。点下面按钮后，原版会被放进「已停用」列表（不会删除，随时可在扩展管理里重新勾选），页面自动刷新。
            </div>
            <div id="yanyuantai-conflict-note" style="display:none;margin-top:10px;font-size:12px;line-height:1.6;color:#ffb4c0;"></div>
            <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:18px;flex-wrap:wrap;">
                <button type="button" id="yanyuantai-conflict-later" style="padding:8px 14px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.05);color:#c3cbe8;font-size:13px;cursor:pointer;">暂不处理，继续用原版</button>
                <button type="button" id="yanyuantai-conflict-fix" style="padding:8px 16px;border-radius:10px;border:1px solid transparent;background:linear-gradient(135deg,#5b7cff,#9a6bff 55%,#35e0c2);color:#080b18;font-size:13px;font-weight:800;cursor:pointer;">停用原版 · 启用言渊台（刷新页面）</button>
            </div>
        </div>`;
        document.body.appendChild(box);
        const note = box.querySelector('#yanyuantai-conflict-note');
        box.querySelector('#yanyuantai-conflict-later').addEventListener('click', () => box.remove());
        const fixBtn = box.querySelector('#yanyuantai-conflict-fix');
        fixBtn.addEventListener('click', async () => {
            fixBtn.disabled = true;
            fixBtn.style.opacity = '.7';
            fixBtn.textContent = '正在保存设置…';
            try {
                disableLegacyAndEnableCopy(extension_settings);
                if (typeof saveSettingsNow === 'function') await saveSettingsNow();
                if (typeof saveSettingsDebounced === 'function') saveSettingsDebounced();
            } catch (err) {
                console.warn('[yanyuantai] 保存冲突修复设置失败', err);
                note.style.display = '';
                note.textContent = '保存设置失败：' + (err && err.message ? err.message : err) + '。也可以手动到酒馆「扩展 → 管理扩展」里取消勾选 Marinara Engine (RP + GM)，再刷新页面。';
                fixBtn.disabled = false;
                fixBtn.style.opacity = '';
                fixBtn.textContent = '停用原版 · 启用言渊台（刷新页面）';
                return;
            }
            fixBtn.textContent = '已保存，正在刷新…';
            // 留一点时间让 debounced 保存也落盘（若 saveSettings 当时还没 ready，会走防抖路径）
            setTimeout(() => location.reload(), 1600);
        });
    };
    if (document.body) paint(); else document.addEventListener('DOMContentLoaded', paint, { once: true });
}

// 测试辅助：允许同一进程重复测试弹框逻辑
export function resetConflictModalForTests() { shown = false; }
