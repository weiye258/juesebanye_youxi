// 通用浮窗 / 控件拖动工具：
// - 按住标题栏或把手可以拖到屏幕任意位置，位置写入 localStorage（key 由调用方指定）
// - 同一个 box 可以反复调用（例如列表重绘后标题栏元素换了），内部会复用监听，只更新把手
// - 横竖屏 / 窗口尺寸变化时自动夹回视口内
const PAD = 4;
const liveBoxes = new Set();

function clampAll() {
    for (const box of Array.from(liveBoxes)) {
        if (!box || !box.isConnected) { liveBoxes.delete(box); continue; }
        const st = box.__mariDrag;
        if (st && st.clampCurrent) st.clampCurrent();
    }
}
if (typeof window !== 'undefined') {
    window.addEventListener('resize', clampAll);
    if (window.visualViewport) {
        try { window.visualViewport.addEventListener('resize', clampAll); } catch (_) { /* ignore */ }
    }
}

function readPos(key) {
    try {
        const p = JSON.parse(localStorage.getItem(key) || 'null');
        if (p && Number.isFinite(p.left) && Number.isFinite(p.top)) return p;
    } catch (_) { /* ignore */ }
    return null;
}

function writePos(key, p) {
    try { localStorage.setItem(key, JSON.stringify({ left: Math.round(p.left), top: Math.round(p.top) })); } catch (_) { /* ignore */ }
}

function styleHandle(handle) {
    if (!handle || !handle.style) return;
    handle.style.touchAction = 'none';
    handle.style.cursor = 'move';
    handle.style.userSelect = 'none';
    handle.style.webkitUserSelect = 'none';
}

export function makeDraggable(initialHandle, box, initialKey, initialOpts = {}) {
    if (!box) return { restore() {}, reset() {}, clampCurrent() {}, setHandle() {} };
    if (box.__mariDrag) {
        box.__mariDrag.update(initialHandle, initialKey, initialOpts);
        return box.__mariDrag.api;
    }

    let handle = initialHandle || null;
    let key = initialKey || '';
    let opts = Object.assign({}, initialOpts);
    let drag = null;

    function viewport() {
        return {
            w: window.innerWidth || document.documentElement.clientWidth || 400,
            h: window.innerHeight || document.documentElement.clientHeight || 700,
        };
    }

    function boxSize() {
        const r = box.getBoundingClientRect();
        return {
            w: r.width || box.offsetWidth || Math.min(320, viewport().w - PAD * 2),
            h: r.height || box.offsetHeight || Math.min(260, viewport().h - PAD * 2),
        };
    }

    function clamp(left, top) {
        const { w: vw, h: vh } = viewport();
        const { w: bw, h: bh } = boxSize();
        const maxL = Math.max(PAD, vw - Math.min(bw, vw) - PAD);
        const maxT = Math.max(PAD, vh - Math.min(bh, vh) - PAD);
        return {
            left: Math.min(Math.max(PAD, left), maxL),
            top: Math.min(Math.max(PAD, top), maxT),
        };
    }

    function pin(p) {
        box.style.position = 'fixed';
        box.style.margin = '0';
        if (!opts.keepTransform) box.style.transform = 'none';
        box.style.left = Math.round(p.left) + 'px';
        box.style.top = Math.round(p.top) + 'px';
        box.style.right = 'auto';
        box.style.bottom = 'auto';
        box.dataset.floatingDragged = '1';
    }

    function pinFromRect() {
        const rect = box.getBoundingClientRect();
        const p = clamp(rect.left, rect.top);
        pin(p);
        if (opts.fixWidth !== false) {
            const { w: vw } = viewport();
            box.style.width = Math.min(rect.width || box.offsetWidth || 320, Math.max(120, vw - PAD * 2)) + 'px';
            box.style.maxWidth = 'calc(100vw - 8px)';
        }
        return p;
    }

    function restore() {
        if (box.dataset.hmFullscreen === '1') return;
        if (!box.isConnected || !box.getClientRects().length) return;
        const saved = readPos(key);
        if (!saved) return;
        // 拖动前先量一次原本在布局里的宽度：100% 宽度的控件（如地图）一旦 position:fixed，
        // 100% 会变成整个视口宽，所以要把原宽度写成固定 px。
        const before = box.getBoundingClientRect();
        const p = clamp(saved.left, saved.top);
        pin(p);
        if (opts.fixWidth !== false) {
            const { w: vw } = viewport();
            box.style.maxWidth = 'calc(100vw - 8px)';
            if (opts.restoreWidth === true) {
                const w = before.width || box.offsetWidth || 320;
                box.style.width = Math.min(w, Math.max(120, vw - PAD * 2)) + 'px';
            } else box.style.width = '';
        }
    }

    function reset() {
        try { localStorage.removeItem(key); } catch (_) { /* ignore */ }
        box.style.position = '';
        box.style.left = '';
        box.style.top = '';
        box.style.right = '';
        box.style.bottom = '';
        box.style.margin = '';
        if (!opts.keepTransform) box.style.transform = '';
        if (opts.fixWidth !== false) { box.style.width = ''; box.style.maxWidth = ''; }
        delete box.dataset.floatingDragged;
    }

    function clampCurrent() {
        if (box.dataset.hmFullscreen === '1') return;
        if (box.dataset.floatingDragged !== '1') return;
        if (!box.isConnected || !box.getClientRects().length) return;
        const p = clamp(parseFloat(box.style.left) || 0, parseFloat(box.style.top) || 0);
        box.style.left = Math.round(p.left) + 'px';
        box.style.top = Math.round(p.top) + 'px';
    }

    function ignoreTarget(t) {
        const sel = opts.ignore != null ? opts.ignore : 'button,input,select,textarea,a,[data-no-drag]';
        return !!(sel && t && t.closest && t.closest(sel));
    }

    function onMove(e) {
        if (!drag || e.pointerId !== drag.id) return;
        const dx = e.clientX - drag.sx;
        const dy = e.clientY - drag.sy;
        if (!drag.moved && Math.hypot(dx, dy) < 4) return;
        if (!drag.pinned) {
            const p0 = pinFromRect();
            drag.left = p0.left;
            drag.top = p0.top;
            drag.pinned = true;
        }
        drag.moved = true;
        const p = clamp(drag.left + dx, drag.top + dy);
        box.style.left = Math.round(p.left) + 'px';
        box.style.top = Math.round(p.top) + 'px';
        if (e.cancelable) e.preventDefault();
    }

    function endDrag(e) {
        if (!drag || (e && e.pointerId !== drag.id)) return;
        const moved = drag.moved;
        const id = drag.id;
        const dragHandle = drag.handle;
        drag = null;
        delete box.dataset.floatingDragging;
        try { window.removeEventListener('pointermove', onMove); } catch (_) { /* ignore */ }
        try { window.removeEventListener('pointerup', endDrag); } catch (_) { /* ignore */ }
        try { window.removeEventListener('pointercancel', endDrag); } catch (_) { /* ignore */ }
        try { for (const el of [dragHandle, box]) { if (el && el.hasPointerCapture && el.hasPointerCapture(id)) el.releasePointerCapture(id); } } catch (_) { /* ignore */ }
        if (moved) {
            const p = clamp(parseFloat(box.style.left) || 0, parseFloat(box.style.top) || 0);
            box.style.left = Math.round(p.left) + 'px';
            box.style.top = Math.round(p.top) + 'px';
            writePos(key, p);
            // 可点击的把手（例如右侧圆角按钮）拖动完不要误触发 click 打开弹层
            if (opts.allowClick) {
                const stop = ev => { ev.stopPropagation(); ev.preventDefault(); };
                box.addEventListener('click', stop, true);
                setTimeout(() => { try { box.removeEventListener('click', stop, true); } catch (_) { /* ignore */ } }, 260);
            }
        }
    }

    box.addEventListener('pointerdown', e => {
        if (!handle || !handle.contains(e.target)) return;
        if (ignoreTarget(e.target)) return;
        if (handle.tagName === 'BUTTON' && !opts.allowClick) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        const rect = box.getBoundingClientRect();
        const startLeft = box.dataset.floatingDragged === '1' ? (parseFloat(box.style.left) || rect.left) : rect.left;
        const startTop = box.dataset.floatingDragged === '1' ? (parseFloat(box.style.top) || rect.top) : rect.top;
        drag = {
            id: e.pointerId, sx: e.clientX, sy: e.clientY, left: startLeft, top: startTop,
            moved: false, pinned: box.dataset.floatingDragged === '1', handle,
        };
        box.dataset.floatingDragging = '1';
        try { handle.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
        try { box.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', endDrag);
        window.addEventListener('pointercancel', endDrag);
        // 普通标题栏按下就阻止选中文字 / 页面滚动；可点击按钮留到移动后才阻止，保证能点开
        if (!opts.allowClick && e.cancelable) e.preventDefault();
    });

    liveBoxes.add(box);
    const api = { restore, reset, clampCurrent, isDragging: () => !!drag };
    box.__mariDrag = {
        api,
        clampCurrent,
        update(newHandle, newKey, newOpts) {
            handle = newHandle || handle;
            if (newKey) key = newKey;
            if (newOpts) opts = Object.assign({}, opts, newOpts);
            styleHandle(handle);
        },
    };
    styleHandle(handle);
    return api;
}