// 弹窗可访问性工具（P4）：焦点陷阱 + Esc 关闭 + 关闭后焦点归还。
// 约定：
//   const release = trapDialog(容器, { onClose: () => 关闭弹窗, initial?: 初始焦点元素, autoFocus?: false });
// - 容器可以是遮罩根元素，也可以是卡片本身；内部会找 [role="dialog"] 或自身作为对话框。
// - 支持嵌套弹窗：按键只作用于栈顶那层；栈顶节点被移除时自动出栈。
// - 关闭弹窗时调用 release()；传 release(false) 表示不归还焦点（重渲染替换节点时用）。
const FOCUSABLE = [
    'a[href]', 'button:not([disabled])', 'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])', 'textarea:not([disabled])', '[tabindex]:not([tabindex="-1"])',
].join(',');

const stack = [];
let keyBound = false;

function releaseEntry(entry, restoreFocus = true) {
    if (!entry || entry.released) return;
    entry.released = true;
    const i = stack.indexOf(entry);
    if (i >= 0) stack.splice(i, 1);
    const prev = entry.prevFocus;
    if (restoreFocus && prev && prev.isConnected && typeof prev.focus === 'function') {
        try { prev.focus({ preventScroll: true }); } catch (_) { /* ignore */ }
    }
}

function topEntry() {
    while (stack.length) {
        const top = stack[stack.length - 1];
        if (top.root && top.root.isConnected) return top;
        releaseEntry(top, false);
    }
    return null;
}

function onKeydown(e) {
    const top = topEntry();
    if (!top) return;
    if (e.key === 'Escape') {
        if (!top.onClose) return;
        e.preventDefault();
        e.stopPropagation();
        try { top.onClose(); } catch (_) { /* ignore */ }
        return;
    }
    if (e.key !== 'Tab') return;
    const list = focusables(top.card);
    if (!list.length) {
        e.preventDefault();
        try { top.card.focus(); } catch (_) { /* ignore */ }
        return;
    }
    const active = document.activeElement;
    const idx = list.indexOf(active);
    if (e.shiftKey) {
        if (idx <= 0) { e.preventDefault(); list[list.length - 1].focus(); }
    } else if (idx === -1 || idx === list.length - 1) {
        e.preventDefault();
        list[0].focus();
    }
}

/** 收集容器内当前可见、可聚焦的控件（按 DOM 顺序）。 */
export function focusables(root) {
    if (!root || typeof root.querySelectorAll !== 'function') return [];
    return Array.from(root.querySelectorAll(FOCUSABLE)).filter(el => {
        if (el.disabled) return false;
        if (el.hidden) return false;
        if (el.getAttribute('aria-hidden') === 'true') return false;
        if (el.closest('[hidden]')) return false;
        return true;
    });
}

/** 为弹窗启用焦点陷阱；返回 release(restoreFocus=true)。 */
export function trapDialog(root, opts = {}) {
    if (!root) return () => { };
    const card = (root.matches && root.matches('[role="dialog"]'))
        ? root
        : (root.querySelector('[role="dialog"]') || root);
    if (!card.hasAttribute('role')) card.setAttribute('role', 'dialog');
    if (!card.hasAttribute('aria-modal')) card.setAttribute('aria-modal', 'true');
    if (!card.hasAttribute('tabindex')) card.setAttribute('tabindex', '-1');
    const active = document.activeElement;
    const prevFocus = (active && active !== document.body && active !== document.documentElement) ? active : null;
    const entry = {
        root,
        card,
        onClose: typeof opts.onClose === 'function' ? opts.onClose : null,
        prevFocus,
        released: false,
        release: (restoreFocus = true) => releaseEntry(entry, restoreFocus),
    };
    stack.push(entry);
    if (!keyBound) {
        document.addEventListener('keydown', onKeydown, true);
        keyBound = true;
    }
    if (opts.autoFocus !== false) {
        const list = focusables(card);
        const initial = (opts.initial && typeof opts.initial.focus === 'function') ? opts.initial : (list[0] || card);
        try { initial.focus({ preventScroll: true }); } catch (_) { /* ignore */ }
    }
    return entry.release;
}

/** 当前打开的弹窗层数（测试 / 调试用）。 */
export function activeDialogCount() {
    return stack.length;
}

/** 紧急释放全部弹窗焦点陷阱（不做任何关闭动作）。 */
export function releaseAllDialogs() {
    while (stack.length) releaseEntry(stack[stack.length - 1], false);
}
