// 「下一步」操作条（对齐 Marinara 原版 CYOA 选项 + 持续推进的剧情流）：
// - 主持人每回合用 [choices: "A"|"B"|"C"] 给出选项 → 这里渲染成可点按钮，点一个 = 直接把它当玩家行动发出去；
// - 旁边的「▶ 让主持人继续（不用输入）」：玩家不输入，让主持人把剧情自然往下推一步。
// 放在酒馆输入框正上方（#form_sheld 里、#send_form 之前），贴着聊天列宽。

const BAR_ID = 'mari-next-bar';

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let barEl = null;
let currentChoices = [];
let currentHandlers = null;

function ensureBar() {
    if (barEl && document.body.contains(barEl)) return barEl;
    barEl = document.createElement('div');
    barEl.id = BAR_ID;
    barEl.className = 'mari-next-bar';
    barEl.hidden = true;
    const host = document.getElementById('form_sheld');
    if (host) host.insertBefore(barEl, host.querySelector('#send_form') || host.firstChild);
    else document.body.appendChild(barEl);
    barEl.addEventListener('click', e => {
        const choice = e.target.closest('[data-mari-next-idx]');
        if (choice) {
            const text = currentChoices[Number(choice.dataset.mariNextIdx)];
            const h = currentHandlers;
            if (text && h && h.onChoose) h.onChoose(text);
            return;
        }
        if (e.target.closest('[data-mari-next-continue]')) {
            const h = currentHandlers;
            if (h && h.onContinue) h.onContinue();
        }
    });
    return barEl;
}

/**
 * @param {{choices?: string[], mode?: string, busy?: boolean, generating?: boolean, onChoose?: (t: string) => void, onContinue?: () => void}} opts
 */
export function showNextBar(opts = {}) {
    const el = ensureBar();
    const list = (Array.isArray(opts.choices) ? opts.choices : []).map(s => String(s || '').trim()).filter(Boolean).slice(0, 6);
    const canContinue = opts.mode === 'game';
    if (!list.length && !canContinue) { hideNextBar(); return null; }
    currentChoices = list;
    currentHandlers = { onChoose: opts.onChoose, onContinue: opts.onContinue };
    const lock = !!(opts.busy || opts.generating);
    el.innerHTML = `
        <div class="mari-next-head">
            <span class="mari-next-title">▶ 下一步</span>
            ${canContinue ? `<button type="button" class="mari-next-continue" data-mari-next-continue ${lock ? 'disabled' : ''}>${opts.busy ? '⏳ 正在推进下一步…' : '让主持人继续（不用输入）'}</button>` : ''}
        </div>
        ${list.length ? `<div class="mari-next-list">${list.map((c, i) => `<button type="button" class="mari-next-choice" data-mari-next-idx="${i}" ${lock ? 'disabled' : ''}><b>${i + 1}</b><span>${esc(c)}</span></button>`).join('')}</div>` : ''}
    `;
    el.hidden = false;
    return el;
}

export function hideNextBar() {
    if (barEl) barEl.hidden = true;
    currentChoices = [];
    currentHandlers = null;
}

export function isNextBarVisible() {
    return !!(barEl && !barEl.hidden && document.body.contains(barEl));
}