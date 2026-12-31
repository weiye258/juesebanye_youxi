// 前端版本标识：与服务端 server-plugin/engine/buildInfo.js 保持一致（单测会比对两者）。
// 只用于“前后端运行版本是否一致”的自检提示，不参与存档数据格式。
export const APP_BUILD = '2026-12-31.5';
export const STATE_SCHEMA_VERSION = 3;

export function showVersionMismatchBanner(info = {}) {
    try {
        const old = document.getElementById('mari-version-banner');
        if (old) old.remove();
        const box = document.createElement('div');
        box.id = 'mari-version-banner';
        box.setAttribute('role', 'alert');
        box.style.cssText = 'position:fixed;left:10px;right:10px;bottom:74px;z-index:2147483500;padding:10px 12px;border-radius:10px;background:#4b2a12;color:#ffe9c7;border:1px solid #f5a524;font-size:13px;line-height:1.5;box-shadow:0 8px 24px rgba(0,0,0,.4);display:flex;gap:10px;align-items:flex-start';
        const msg = document.createElement('div');
        msg.style.cssText = 'flex:1;min-width:0;word-break:break-word';
        const pageVer = `${APP_BUILD} / 存档格式 v${STATE_SCHEMA_VERSION}`;
        const serverVer = info.build
            ? `${info.build} / 存档格式 v${info.stateVersion != null ? info.stateVersion : '?'}`
            : '旧版（没有版本号）';
        msg.textContent = `⚠ 言渊台前后端版本不一致：页面 ${pageVer}，正在运行的后端 ${serverVer}。请先彻底停掉并重启 SillyTavern 进程，再刷新页面（只刷新页面不会加载新后端）。`;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = '×';
        btn.title = '关闭提示';
        btn.style.cssText = 'flex:none;background:transparent;border:0;color:#ffe9c7;font-size:18px;line-height:1;cursor:pointer;padding:0 2px';
        btn.addEventListener('click', () => { try { box.remove(); } catch (_) { /* ignore */ } });
        box.appendChild(msg);
        box.appendChild(btn);
        if (document.body) document.body.appendChild(box);
        else document.addEventListener('DOMContentLoaded', () => { try { document.body.appendChild(box); } catch (_) { /* ignore */ } }, { once: true });
    } catch (_) { /* ignore */ }
}
