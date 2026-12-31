import { esc } from './core/dom.js';
// 「下一步」操作条（对齐 Marinara 原版 CYOA 选项 + 持续推进的剧情流）：
// - 主持人每回合用 [choices: "A"|"B"|"C"] 给出选项 → 这里渲染成可点按钮，点一个 = 直接把它当玩家行动发出去；
// - 旁边的「▶ 让主持人继续（不用输入）」：玩家不输入，让主持人把剧情自然往下推一步；
// - 「↶ 回退上一轮」：生成跑偏时一键回到上一轮之前（数值与聊天记录一起回退，点击后先弹确认）。
// 放在酒馆输入框正上方（#form_sheld 里、#send_form 之前），贴着聊天列宽。

const BAR_ID = 'mari-next-bar';


let barEl = null;
let currentChoices = [];
let currentHandlers = null;

/** 纯函数：下一步条 HTML（无 DOM 依赖，可单测） */
export function nextBarHtml(opts = {}) {
    const list = (Array.isArray(opts.choices) ? opts.choices : []).map(s => String(s || '').trim()).filter(Boolean).slice(0, 6);
    const canContinue = opts.canContinue !== undefined ? !!opts.canContinue : opts.mode === 'game';
    const canRollback = !!opts.canRollback;
    const speakers = Array.isArray(opts.speakers) ? opts.speakers : [];
    const showSpeakerPick = opts.showSpeakerPicker !== false && speakers.length > 0;
    if (!list.length && !canContinue && !canRollback && !showSpeakerPick) return '';
    const lock = !!(opts.busy || opts.generating);
    return `
        <div class="mari-next-head">
            <span class="mari-next-title">▶ 下一步</span>
            <span class="mari-next-tools">
                ${showSpeakerPick ? `<label class="mari-next-speaker" title="指定下一次由哪个角色回应（一次有效；选「自动」则由程序按在场状态轮换）">本拍 <select data-mari-next-speaker ${lock ? 'disabled' : ''}>
                    <option value="" ${!opts.selectedSpeaker ? 'selected' : ''}>自动</option>
                    ${speakers.map(s => `<option value="${esc(s.name)}" ${opts.selectedSpeaker === s.name ? 'selected' : ''}>${esc(s.name)}${s.blockedReason ? '（' + esc(s.blockedReason) + '）' : ''}</option>`).join('')}
                </select></label>` : ''}
                ${canRollback ? `<button type="button" class="mari-next-rollback" data-mari-next-rollback ${lock ? 'disabled' : ''} title="回退上一轮：删掉最近这一轮，数值与聊天记录一起回到这一轮之前">↶ 回退上一轮</button>` : ''}
                ${canContinue ? `<button type="button" class="mari-next-continue" data-mari-next-continue ${lock ? 'disabled' : ''}>${opts.busy ? '⏳ 正在回应…' : (opts.mode === 'roleplay' ? '让角色继续（不用输入）' : '让主持人继续（不用输入）')}</button>` : ''}
            </span>
        </div>
        ${list.length ? `<div class="mari-next-list">${list.map((c, i) => `<button type="button" class="mari-next-choice" data-mari-next-idx="${i}" ${lock ? 'disabled' : ''}><b>${i + 1}</b><span>${esc(c)}</span></button>`).join('')}</div>` : ''}
    `;
}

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
        if (e.target.closest('[data-mari-next-speaker]')) return;
        if (e.target.closest('[data-mari-next-continue]')) {
            const h = currentHandlers;
            if (h && h.onContinue) h.onContinue();
            return;
        }
        if (e.target.closest('[data-mari-next-rollback]')) {
            const h = currentHandlers;
            if (h && h.onRollback) h.onRollback();
        }
    });
    barEl.addEventListener('change', e => {
        const sel = e.target && e.target.closest ? e.target.closest('[data-mari-next-speaker]') : null;
        if (sel && currentHandlers && typeof currentHandlers.onSpeakerChange === 'function') {
            currentHandlers.onSpeakerChange(String(sel.value || ''));
        }
    });
    return barEl;
}

/**
 * @param {{choices?: string[], mode?: string, busy?: boolean, generating?: boolean, canRollback?: boolean,
 *          onChoose?: (t: string) => void, onContinue?: () => void, onRollback?: () => void}} opts
 */
export function showNextBar(opts = {}) {
    const el = ensureBar();
    const list = (Array.isArray(opts.choices) ? opts.choices : []).map(s => String(s || '').trim()).filter(Boolean).slice(0, 6);
    const canContinue = opts.canContinue !== undefined ? !!opts.canContinue : opts.mode === 'game';
    const canRollback = !!opts.canRollback;
    const showSpeakerPick = opts.showSpeakerPicker !== false && Array.isArray(opts.speakers) && opts.speakers.length > 0;
    if (!list.length && !canContinue && !canRollback && !showSpeakerPick) { hideNextBar(); return null; }
    currentChoices = list;
    currentHandlers = { onChoose: opts.onChoose, onContinue: opts.onContinue, onRollback: opts.onRollback, onSpeakerChange: opts.onSpeakerChange };
    el.innerHTML = nextBarHtml(opts);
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
