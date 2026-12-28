// 向导卡片拖动：按住标题栏拖到任意位置，位置记在 localStorage；横竖屏 / 窗口变化自动夹回屏幕内
export function createWizardDrag(wz) {
    const WIZ_POS_KEY = 'marinara_wizard_pos';
function clampWizOffset(dx, dy) {
    if (!wz.wizCard) return { x: dx, y: dy };
    const rect = wz.wizCard.getBoundingClientRect();
    const vw = window.innerWidth || document.documentElement.clientWidth || 400;
    const vh = window.innerHeight || document.documentElement.clientHeight || 700;
    const baseLeft = rect.left - wz.wizOff.x;
    const baseTop = rect.top - wz.wizOff.y;
    const pad = 4;
    const minDx = pad - baseLeft;
    const maxDx = Math.max(minDx, vw - rect.width - pad - baseLeft);
    const minDy = pad - baseTop;
    const maxDy = Math.max(minDy, vh - rect.height - pad - baseTop);
    return {
        x: Math.min(Math.max(minDx, dx), maxDx),
        y: Math.min(Math.max(minDy, dy), maxDy),
    };
}
function applyWizOffset(dx, dy, save = false) {
    if (!wz.wizCard) return;
    const p = clampWizOffset(dx, dy);
    wz.wizOff = p;
    wz.wizCard.style.transform = `translate(${Math.round(p.x)}px, ${Math.round(p.y)}px)`;
    if (save) { try { localStorage.setItem(WIZ_POS_KEY, JSON.stringify(p)); } catch (_) { /* ignore */ } }
}
function restoreWizOffset() {
    if (!wz.wizCard) return;
    try {
        const saved = JSON.parse(localStorage.getItem(WIZ_POS_KEY) || 'null');
        if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
            wz.wizOff = { x: saved.x, y: saved.y };
            applyWizOffset(saved.x, saved.y, false);
        }
    } catch (_) { /* ignore */ }
}

    // build() 创建好 overlay 后调用：缓存卡片 / 标题栏节点并绑定拖动（原 build() 内的拖动装配块）
    function bindWizardDrag() {
    wz.wizCard = wz.overlay.querySelector('.mari-wiz-card');
    wz.wizHead = wz.overlay.querySelector('.mari-wiz-head');
    wz.wizOff = { x: 0, y: 0 };
    wz.wizHead.addEventListener('pointerdown', e => {
        if (e.target.closest('button')) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        wz.wizDrag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: wz.wizOff.x, oy: wz.wizOff.y, moved: false };
        try { wz.wizHead.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
    });
    wz.wizHead.addEventListener('pointermove', e => {
        if (!wz.wizDrag || e.pointerId !== wz.wizDrag.id) return;
        const dx = e.clientX - wz.wizDrag.sx;
        const dy = e.clientY - wz.wizDrag.sy;
        if (!wz.wizDrag.moved && Math.hypot(dx, dy) < 5) return;
        wz.wizDrag.moved = true;
        applyWizOffset(wz.wizDrag.ox + dx, wz.wizDrag.oy + dy, false);
        if (e.cancelable) e.preventDefault();
    });
    const endWizDrag = e => {
        if (!wz.wizDrag || (e && e.pointerId !== wz.wizDrag.id)) return;
        const moved = wz.wizDrag.moved;
        try { wz.wizHead.releasePointerCapture(wz.wizDrag.id); } catch (_) { /* ignore */ }
        wz.wizDrag = null;
        if (moved) applyWizOffset(wz.wizOff.x, wz.wizOff.y, true);
    };
    wz.wizHead.addEventListener('pointerup', endWizDrag);
    wz.wizHead.addEventListener('pointercancel', endWizDrag);
    window.addEventListener('resize', () => {
        if (wz.overlay && !wz.overlay.hidden && (wz.wizOff.x || wz.wizOff.y)) applyWizOffset(wz.wizOff.x, wz.wizOff.y, false);
    });
    }

    return { clampWizOffset, applyWizOffset, restoreWizOffset, bindWizardDrag };
}
