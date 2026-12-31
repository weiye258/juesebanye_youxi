// 通用浮窗：拖动位置 + 八向调整大小 + 几何落盘（位置/宽高一起保存）
// 用于所有“功能插件”的独立窗口（秘语 Hub 抽屉、NTR 抽屉 / 地图舞台等）。
// - 按住标题栏拖动；拖四边/四角调整大小；右下角有可见拉伸手柄，双击手柄恢复默认布局
// - 几何写入 localStorage（key 由调用方指定），窗口尺寸变化时自动夹回视口
const PAD = 4;

function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }

function viewport() {
    return {
        w: (typeof window !== 'undefined' && window.innerWidth) || 400,
        h: (typeof window !== 'undefined' && window.innerHeight) || 700,
    };
}

function readGeo(key) {
    try {
        const g = JSON.parse(localStorage.getItem(key) || 'null');
        if (g && ['left', 'top', 'width', 'height'].every(k => Number.isFinite(Number(g[k])))) {
            return { left: Number(g.left), top: Number(g.top), width: Number(g.width), height: Number(g.height) };
        }
    } catch (_) { /* ignore */ }
    return null;
}

function writeGeo(key, g) {
    try {
        localStorage.setItem(key, JSON.stringify({
            left: Math.round(g.left), top: Math.round(g.top),
            width: Math.round(g.width), height: Math.round(g.height),
        }));
    } catch (_) { /* ignore */ }
}

function makeResizeHandle(dir) {
    const h = document.createElement('span');
    h.className = `yy-float-rs yy-float-rs-${dir}`;
    h.setAttribute('data-yy-rs', dir);
    h.title = dir === 'se' ? '拖动调整大小（双击恢复默认位置和大小）' : '拖动调整大小';
    return h;
}

const DIRS = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];
const live = new Set();

function clampAll() {
    for (const box of Array.from(live)) {
        if (!box || !box.isConnected) { live.delete(box); continue; }
        const api = box.__yyFloat && box.__yyFloat.api;
        if (api && typeof api.clampCurrent === 'function') api.clampCurrent();
    }
}
if (typeof window !== 'undefined') {
    window.addEventListener('resize', clampAll);
    if (window.visualViewport) {
        try { window.visualViewport.addEventListener('resize', clampAll); } catch (_) { /* ignore */ }
    }
}

/**
 * @param {HTMLElement} box   要浮动的窗口（fixed）
 * @param {string} key        localStorage 键
 * @param {{ handle?: string|HTMLElement|Function, minW?: number, minH?: number, resizable?: boolean, ignore?: string }} opts
 */
export function makeFloatingPanel(box, key, opts = {}) {
    if (!box || typeof document === 'undefined') return null;
    if (box.__yyFloat) {
        box.__yyFloat.api.update(opts);
        return box.__yyFloat.api;
    }

    let config = Object.assign({ handle: null, minW: 260, minH: 180, resizable: true, ignore: 'button,input,select,textarea,a,[data-no-drag],.yy-float-rs' }, opts);
    let resizing = null;
    let dragging = null;
    let userGeo = readGeo(key);
    let lastVh = viewport().h;
    const handles = [];

    function resolveHandle() {
        const h = config.handle;
        if (!h) return null;
        if (typeof h === 'function') { try { return h(); } catch (_) { return null; } }
        if (typeof h === 'string') return box.querySelector(h) || document.querySelector(h);
        return h;
    }

    function ensureHandles() {
        const need = config.resizable !== false;
        if (!need) {
            for (const h of handles) { try { h.remove(); } catch (_) { /* ignore */ } }
            handles.length = 0;
            return;
        }
        // 如果 box.innerHTML 被重绘，handles 可能被一起清掉；检测并重新挂上
        const alive = handles.length && handles.every(h => h.parentNode === box);
        if (alive) return;
        handles.length = 0;
        for (const dir of DIRS) {
            const h = makeResizeHandle(dir);
            box.appendChild(h);
            handles.push(h);
        }
    }

    function applyGeo(g) {
        const { w: vw, h: vh } = viewport();
        const minW = Math.min(config.minW, Math.max(120, vw - PAD * 2));
        const minH = Math.min(config.minH, Math.max(90, vh - PAD * 2));
        const width = clamp(g.width, minW, Math.max(minW, vw - PAD * 2));
        const height = clamp(g.height, minH, Math.max(minH, vh - PAD * 2));
        const left = clamp(g.left, PAD, Math.max(PAD, vw - width - PAD));
        const top = clamp(g.top, PAD, Math.max(PAD, vh - height - PAD));
        box.style.position = 'fixed';
        box.style.margin = '0';
        box.style.left = Math.round(left) + 'px';
        box.style.top = Math.round(top) + 'px';
        box.style.right = 'auto';
        box.style.bottom = 'auto';
        box.style.width = Math.round(width) + 'px';
        box.style.height = Math.round(height) + 'px';
        box.style.maxWidth = 'none';
        box.style.maxHeight = 'none';
        box.dataset.yyFloating = '1';
        box.classList.add('yy-float-panel');
        return { left, top, width, height };
    }

    function currentGeo() {
        const r = box.getBoundingClientRect();
        return { left: r.left, top: r.top, width: r.width, height: r.height };
    }

    function pinIfNeeded() {
        if (box.dataset.yyFloating === '1') return;
        const r = box.getBoundingClientRect();
        const { w: vw, h: vh } = viewport();
        const g = { left: r.left, top: r.top, width: Math.min(r.width || 400, vw - PAD * 2), height: Math.min(r.height || 300, vh - PAD * 2) };
        applyGeo(g);
    }

    function restore() {
        const saved = readGeo(key);
        if (!saved) { ensureHandles(); return; }
        userGeo = saved;
        applyGeo(saved);
        ensureHandles();
    }

    function reset() {
        userGeo = null;
        try { localStorage.removeItem(key); } catch (_) { /* ignore */ }
        box.style.position = '';
        box.style.left = '';
        box.style.top = '';
        box.style.right = '';
        box.style.bottom = '';
        box.style.width = '';
        box.style.height = '';
        box.style.maxWidth = '';
        box.style.maxHeight = '';
        box.style.margin = '';
        delete box.dataset.yyFloating;
        box.classList.remove('yy-float-panel');
        ensureHandles();
    }

    function clampCurrent() {
        if (box.dataset.yyFloating !== '1' || !box.isConnected) return;
        const { h: vh } = viewport();
        const viewportGrew = vh > lastVh + 40; // 软键盘收起导致视口变高
        lastVh = vh;
        const cur = currentGeo();
        if (!cur.width || !cur.height) return;
        // 视口恢复时用用户主动保存的几何还原（软键盘弹出时被临时压矮不会变成永久尺寸）；
        // 视口变化引发的夹回只改视觉样式，绝不 writeGeo 覆盖用户存盘的几何。
        const base = (viewportGrew && userGeo) ? userGeo : cur;
        applyGeo(base);
    }

    function save() {
        if (box.dataset.yyFloating !== '1') return;
        userGeo = currentGeo();
        writeGeo(key, userGeo);
    }

    function suppressClickOnce() {
        const stop = ev => { ev.stopPropagation(); ev.preventDefault(); };
        box.addEventListener('click', stop, true);
        setTimeout(() => { try { box.removeEventListener('click', stop, true); } catch (_) { /* ignore */ } }, 280);
    }

    function onPointerDown(e) {
        const t = e.target;
        if (!t || !t.closest) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;

        // 调整大小：从四边/四角
        const rs = t.closest('.yy-float-rs');
        if (rs && box.contains(rs)) {
            e.preventDefault();
            e.stopPropagation();
            pinIfNeeded();
            const dir = rs.getAttribute('data-yy-rs') || 'se';
            const start = currentGeo();
            const { w: vw, h: vh } = viewport();
            const minW = Math.min(config.minW, vw - PAD * 2);
            const minH = Math.min(config.minH, vh - PAD * 2);
            resizing = {
                id: e.pointerId, dir, sx: e.clientX, sy: e.clientY, start,
                minW, minH, vw, vh, handle: rs, moved: false,
            };
            box.dataset.yyFloatResizing = '1';
            try { rs.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
            try { box.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
            window.addEventListener('pointermove', onResizeMove);
            window.addEventListener('pointerup', endResize);
            window.addEventListener('pointercancel', endResize);
            return;
        }

        // 拖动位置：按住标题栏
        let handle = null;
        if (config.handle) handle = resolveHandle();
        if (!handle) return;
        if (!handle.contains(t)) return;
        const ignoreSel = config.ignore;
        if (ignoreSel && t.closest && t.closest(ignoreSel)) return;
        e.preventDefault();
        pinIfNeeded();
        const start = currentGeo();
        dragging = { id: e.pointerId, sx: e.clientX, sy: e.clientY, start, moved: false, handle };
        box.dataset.yyFloatDragging = '1';
        try { handle.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
        try { box.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', endDrag);
        window.addEventListener('pointercancel', endDrag);
    }

    function onMove(e) {
        if (!dragging || e.pointerId !== dragging.id) return;
        const dx = e.clientX - dragging.sx;
        const dy = e.clientY - dragging.sy;
        if (!dragging.moved && Math.hypot(dx, dy) < 4) return;
        dragging.moved = true;
        const { w: vw, h: vh } = viewport();
        const { width, height } = dragging.start;
        const left = clamp(dragging.start.left + dx, PAD, Math.max(PAD, vw - Math.min(width, vw - PAD * 2) - PAD));
        const top = clamp(dragging.start.top + dy, PAD, Math.max(PAD, vh - Math.min(height, vh - PAD * 2) - PAD));
        box.style.left = Math.round(left) + 'px';
        box.style.top = Math.round(top) + 'px';
        if (e.cancelable) e.preventDefault();
    }

    function endDrag(e) {
        if (!dragging || (e && e.pointerId !== dragging.id)) return;
        const moved = dragging.moved;
        const id = dragging.id;
        const handle = dragging.handle;
        dragging = null;
        delete box.dataset.yyFloatDragging;
        try { window.removeEventListener('pointermove', onMove); } catch (_) { /* ignore */ }
        try { window.removeEventListener('pointerup', endDrag); } catch (_) { /* ignore */ }
        try { window.removeEventListener('pointercancel', endDrag); } catch (_) { /* ignore */ }
        try { for (const el of [handle, box]) { if (el && el.hasPointerCapture && el.hasPointerCapture(id)) el.releasePointerCapture(id); } } catch (_) { /* ignore */ }
        if (moved) {
            save();
            suppressClickOnce();
        }
    }

    function onResizeMove(e) {
        if (!resizing || e.pointerId !== resizing.id) return;
        const dx = e.clientX - resizing.sx;
        const dy = e.clientY - resizing.sy;
        if (!resizing.moved && Math.hypot(dx, dy) < 3) return;
        resizing.moved = true;
        const { dir, start, minW, minH, vw, vh } = resizing;
        let left = start.left, top = start.top, width = start.width, height = start.height;
        if (dir.includes('e')) width = clamp(start.width + dx, minW, Math.max(minW, vw - PAD - left));
        if (dir.includes('s')) height = clamp(start.height + dy, minH, Math.max(minH, vh - PAD - top));
        if (dir.includes('w')) {
            let nl = clamp(start.left + dx, PAD, start.left + start.width - minW);
            width = start.left + start.width - nl;
            left = nl;
        }
        if (dir.includes('n')) {
            let nt = clamp(start.top + dy, PAD, start.top + start.height - minH);
            height = start.top + start.height - nt;
            top = nt;
        }
        box.style.left = Math.round(left) + 'px';
        box.style.top = Math.round(top) + 'px';
        box.style.width = Math.round(width) + 'px';
        box.style.height = Math.round(height) + 'px';
        if (e.cancelable) e.preventDefault();
    }

    function endResize(e) {
        if (!resizing || (e && e.pointerId !== resizing.id)) return;
        const moved = resizing.moved;
        const id = resizing.id;
        const handle = resizing.handle;
        resizing = null;
        delete box.dataset.yyFloatResizing;
        try { window.removeEventListener('pointermove', onResizeMove); } catch (_) { /* ignore */ }
        try { window.removeEventListener('pointerup', endResize); } catch (_) { /* ignore */ }
        try { window.removeEventListener('pointercancel', endResize); } catch (_) { /* ignore */ }
        try { for (const el of [handle, box]) { if (el && el.hasPointerCapture && el.hasPointerCapture(id)) el.releasePointerCapture(id); } } catch (_) { /* ignore */ }
        if (moved) {
            save();
            suppressClickOnce();
        }
    }

    function onDblClick(e) {
        const rs = e.target && e.target.closest && e.target.closest('.yy-float-rs-se');
        if (rs && box.contains(rs)) {
            e.preventDefault();
            e.stopPropagation();
            reset();
        }
    }

    box.addEventListener('pointerdown', onPointerDown);
    box.addEventListener('dblclick', onDblClick);
    live.add(box);

    const api = {
        restore, reset, save, sync: ensureHandles, clampCurrent,
        getGeo: () => (box.dataset.yyFloating === '1' ? currentGeo() : null),
        isDragging: () => !!dragging || !!resizing,
        update(newOpts) {
            if (newOpts) config = Object.assign({}, config, newOpts);
            ensureHandles();
        },
        destroy() {
            try { box.removeEventListener('pointerdown', onPointerDown); } catch (_) { /* ignore */ }
            try { box.removeEventListener('dblclick', onDblClick); } catch (_) { /* ignore */ }
            for (const h of handles) { try { h.remove(); } catch (_) { /* ignore */ } }
            handles.length = 0;
            live.delete(box);
            delete box.__yyFloat;
        },
    };
    box.__yyFloat = { api };
    ensureHandles();
    return api;
}