// HUD 户型图 · 尺寸记忆、拖拽缩放与全屏切换（P3 从 hudmap.js 拆出）

// 家庭户型图尺寸：按会话记住，拖右下角拉伸按钮自由调整长宽
export const HM_MIN_W = 180;
export const HM_MIN_H = 140;
export function hmSizeKey(chatId) { return `mari.hm.size.${chatId || 'global'}`; }
export function readHudHomeMapSize(chatId) {
    try {
        const s = JSON.parse(localStorage.getItem(hmSizeKey(chatId)) || 'null');
        if (s && Number.isFinite(s.w) && Number.isFinite(s.h)) return { w: Math.max(HM_MIN_W, s.w), h: Math.max(HM_MIN_H, s.h) };
    } catch (_) { /* ignore */ }
    return null;
}
export function saveHudHomeMapSize(chatId, w, h) {
    const size = { w: Math.round(Math.max(HM_MIN_W, Number(w) || 232)), h: Math.round(Math.max(HM_MIN_H, Number(h) || 190)) };
    try { localStorage.setItem(hmSizeKey(chatId), JSON.stringify(size)); } catch (_) { /* ignore */ }
    return size;
}
export function setHmSvgFill(box, fill) {
    const svg = box && box.querySelector('.mari-hm-svg');
    if (svg) svg.setAttribute('preserveAspectRatio', fill ? 'none' : 'xMidYMid meet');
}
// 渲染完户型图后调用：把该聊天上次拉好的长宽应用到容器上（必须在 makeDraggable.restore() 之前调，让拖动夹取用对尺寸）
export function applyHudHomeMapSize(box) {
    if (!box) return;
    if (box.dataset.hmFullscreen === '1') { setHmSvgFill(box, true); return; }
    const card = box.querySelector('.mari-hm-card');
    if (!card) return;
    const chatId = card.dataset.hmChat || 'global';
    const s = readHudHomeMapSize(chatId);
    if (!s) return;
    const vw = (typeof window !== 'undefined' && window.innerWidth) || 1024;
    const vh = (typeof window !== 'undefined' && window.innerHeight) || 768;
    box.style.width = Math.min(s.w, Math.max(HM_MIN_W, vw - 12)) + 'px';
    box.style.height = Math.min(s.h, Math.max(HM_MIN_H, vh - 12)) + 'px';
    box.dataset.hmResized = '1';
    setHmSvgFill(box, true);
}
// 占满屏幕 / 还原：记住进入前的尺寸和位置，退出时原样恢复
export function toggleHudHomeMapFullscreen(box) {
    if (!box) return;
    if (box.dataset.hmFullscreen === '1') {
        delete box.dataset.hmFullscreen;
        const prev = box.__hmPrev || null;
        if (prev) {
            box.style.position = prev.position || '';
            box.style.left = prev.left || '';
            box.style.top = prev.top || '';
            box.style.right = prev.right || '';
            box.style.bottom = prev.bottom || '';
            box.style.width = prev.width || '';
            box.style.height = prev.height || '';
            box.style.maxWidth = prev.maxWidth || '';
            box.style.maxHeight = prev.maxHeight || '';
            box.style.margin = prev.margin || '';
            box.style.zIndex = prev.zIndex || '';
            if (prev.resized) box.dataset.hmResized = prev.resized; else delete box.dataset.hmResized;
            setHmSvgFill(box, !!prev.resized);
            box.__hmPrev = null;
        }
        if (box.__mariDrag && box.__mariDrag.api && box.__mariDrag.api.clampCurrent) box.__mariDrag.api.clampCurrent();
        return;
    }
    box.__hmPrev = {
        position: box.style.position,
        left: box.style.left,
        top: box.style.top,
        right: box.style.right,
        bottom: box.style.bottom,
        width: box.style.width,
        height: box.style.height,
        maxWidth: box.style.maxWidth,
        maxHeight: box.style.maxHeight,
        margin: box.style.margin,
        zIndex: box.style.zIndex,
        resized: box.dataset.hmResized || '',
    };
    box.dataset.hmFullscreen = '1';
    box.dataset.hmResized = '1';
    setHmSvgFill(box, true);
    box.style.position = 'fixed';
    box.style.left = '0';
    box.style.top = '0';
    box.style.right = '0';
    box.style.bottom = '0';
    box.style.width = '100vw';
    box.style.height = '100vh';
    box.style.maxWidth = '100vw';
    box.style.maxHeight = '100vh';
    box.style.margin = '0';
    box.style.zIndex = '99999';
}
if (typeof document !== 'undefined') {
    // 右下角拉伸把手：自由调整户型图容器长宽；框变大后 SVG 按比例填满，不再缩在小框里滚动
    document.addEventListener('pointerdown', e => {
        const handle = e.target && e.target.closest ? e.target.closest('[data-hm-resize]') : null;
        if (!handle) return;
        const card = handle.closest('.mari-hm-card');
        const box = card && card.parentElement;
        if (!card || !box) return;
        if (box.dataset.hmFullscreen === '1') return;
        e.preventDefault();
        e.stopPropagation();
        const rect = box.getBoundingClientRect();
        const chatId = card.dataset.hmChat || 'global';
        const startX = e.clientX;
        const startY = e.clientY;
        const startW = rect.width || box.offsetWidth || 232;
        const startH = rect.height || box.offsetHeight || 190;
        const vw = window.innerWidth || 1024;
        const vh = window.innerHeight || 768;
        const maxW = Math.max(HM_MIN_W, vw - Math.max(0, rect.left) - 6);
        const maxH = Math.max(HM_MIN_H, vh - Math.max(0, rect.top) - 6);
        let lastW = startW;
        let lastH = startH;
        box.dataset.hmResized = '1';
        box.dataset.hmResizing = '1';
        setHmSvgFill(box, true); // 放大后地图直接铺满整个框，不留黑边
        try { handle.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
        const onMove = ev => {
            if (ev.pointerId !== e.pointerId) return;
            lastW = Math.max(HM_MIN_W, Math.min(maxW, startW + (ev.clientX - startX)));
            lastH = Math.max(HM_MIN_H, Math.min(maxH, startH + (ev.clientY - startY)));
            box.style.width = Math.round(lastW) + 'px';
            box.style.height = Math.round(lastH) + 'px';
            if (ev.cancelable) ev.preventDefault();
        };
        const finish = ev => {
            if (ev && ev.pointerId !== e.pointerId) return;
            try { window.removeEventListener('pointermove', onMove); } catch (_) { /* ignore */ }
            try { window.removeEventListener('pointerup', finish); } catch (_) { /* ignore */ }
            try { window.removeEventListener('pointercancel', finish); } catch (_) { /* ignore */ }
            try { if (handle.hasPointerCapture && handle.hasPointerCapture(e.pointerId)) handle.releasePointerCapture(e.pointerId); } catch (_) { /* ignore */ }
            delete box.dataset.hmResizing;
            saveHudHomeMapSize(chatId, lastW, lastH);
            if (box.__mariDrag && box.__mariDrag.api && box.__mariDrag.api.clampCurrent) box.__mariDrag.api.clampCurrent();
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', finish);
        window.addEventListener('pointercancel', finish);
    }, true);
    // 顶栏「⛶」按钮：切换占满屏幕 / 还原
    document.addEventListener('click', e => {
        const btn = e.target && e.target.closest ? e.target.closest('[data-hm-fullscreen-btn]') : null;
        if (!btn) return;
        const card = btn.closest('.mari-hm-card');
        const box = card && card.parentElement;
        if (!box) return;
        e.preventDefault();
        e.stopPropagation();
        toggleHudHomeMapFullscreen(box);
    }, true);
    document.addEventListener('keydown', e => {
        if (e.key !== 'Escape') return;
        const box = document.querySelector('[data-hm-fullscreen="1"]');
        if (box) toggleHudHomeMapFullscreen(box);
    });
}
