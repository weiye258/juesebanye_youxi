// 全屏游戏界面 · 消息/分段播放（P3 从 src/gameui.js 拆出）
// 负责：与酒馆聊天历史对齐当前 AI 消息 → parseGameSegments 分段 → 逐段打字机播放
// （下一步 / 自动播放 / 选项按钮 / 生成态 / 输入框发送），以及新回复完成后的界面同步入口。
import { esc } from '../core/dom.js';
import { icon } from '../ui/icons.js';
import { parseGameSegments, exprZh } from '../segments.js';
import { nl2br } from './util.js';
import { setMapLive } from '../hudmap/live.js';

export function createPlayback(gs, deps = {}) {
    const { handlers, getSettings, getState, getChat } = gs;
    const { closePop, setOpen, refreshMap } = deps;
    let lastMapLiveSig = '';

    // 把当前播放到的旁白 / 角色台词实时同步给户型图舞台：地图顶部旁白 + 角色头顶气泡
    function syncMapLive() {
        const state = gs.lastState || getState() || {};
        const chatId = state.chatId || 'global';
        const segs = gs.segments.slice(0, gs.activeIndex + 1);
        const speeches = {};
        const contextParts = [];
        const knownNames = new Set();
        for (const c of ((state.hud && state.hud.chars) || [])) if (c && c.name) knownNames.add(String(c.name));
        for (const n of ((state.world && state.world.npcs) || [])) if (n && n.name) knownNames.add(String(n.name));
        const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        let narration = '';
        for (const seg of segs) {
            if (!seg) continue;
            const text = String(seg.content || '').replace(/\s+/g, ' ').trim();
            if (!text) continue;
            contextParts.push(text);
            if (seg.type === 'dialogue' && seg.speaker) speeches[String(seg.speaker)] = text.slice(0, 42);
            // 主持人把「王秀兰: “台词”」直接写进旁白/单段正文时，也把台词挂到该角色头顶气泡
            for (const name of knownNames) {
                const m = text.match(new RegExp(`${escRe(name)}\\s*(?:[（(][^）)]{0,12}[）)])?\\s*[:：]\\s*`));
                if (!m) continue;
                const rest = text.slice(m.index + m[0].length).trim();
                const quote = rest.match(/^[“"「『]([^”"」』]{1,70})/);
                if (quote) speeches[name] = quote[1].slice(0, 42);
                else if (rest && !speeches[name]) speeches[name] = rest.slice(0, 42);
            }
            if (seg.type === 'narration') narration = text;
        }
        const active = segs[segs.length - 1] || null;
        if (active && active.type === 'narration') narration = String(active.content || '').replace(/\s+/g, ' ').trim();
        else if (active && active.type === 'dialogue' && active.speaker) {
            const line = `${active.speaker}：“${String(active.content || '').replace(/\s+/g, ' ').trim()}”`;
            narration = narration ? `${narration} ${line}` : line;
        }
        narration = narration || contextParts.slice(-2).join(' ');
        const sig = `${chatId}|${gs.activeIndex}|${narration.slice(0, 220)}|${JSON.stringify(speeches)}|${contextParts.join('').length}`;
        if (sig === lastMapLiveSig) return;
        lastMapLiveSig = sig;
        setMapLive(chatId, {
            narration: narration.slice(0, 240),
            speeches,
            contextText: contextParts.slice(-12).join(' ').slice(0, 900),
        });
        if (typeof refreshMap === 'function') { try { refreshMap(); } catch (_) { /* ignore */ } }
    }

    // ── 消息/分段播放 ──
    function lastAiIndex() {
        const chat = getChat();
        for (let i = chat.length - 1; i >= 0; i--) {
            const m = chat[i];
            if (!m || m.is_system) continue;
            if (m.is_user) return -1;
            return i;
        }
        return -1;
    }

    function segContentLen() {
        const seg = gs.segments[gs.activeIndex];
        if (!seg) return 0;
        return String(seg.content || '').length;
    }

    function segHtml(seg, limit) {
        if (!seg) return '';
        if (seg.type === 'narration') {
            const c = limit == null ? seg.content : String(seg.content || '').slice(0, limit);
            return `<div class="mari-seg narr">${nl2br(c)}</div>`;
        }
        if (seg.type === 'dice') {
            return `<div class="mari-seg dice">${nl2br(seg.content)}</div>`;
        }
        if (seg.type === 'dialogue') {
            const p = seg.partyType || 'main';
            const c = limit == null ? seg.content : String(seg.content || '').slice(0, limit);
            const expr = seg.expression ? `<em class="expr">${esc(exprZh(seg.expression))}</em>` : '';
            const who = `<b class="who">${esc(seg.speaker)}</b>`;
            const to = p === 'whisper' ? `<span class="to">低声对 ${esc(seg.whisperTarget || '对方')}：</span>` : '';
            let body = '';
            if (p === 'thought') body = `<span class="line thought">${nl2br(c)}</span>`;
            else if (p === 'action') body = `<span class="line action">${nl2br(c)}</span>`;
            else if (p === 'whisper') body = `<span class="line whisper">“${nl2br(c)}”</span>`;
            else if (p === 'side') body = `<span class="line side">“${nl2br(c)}”</span>`;
            else body = `<span class="line main">“${nl2br(c)}”</span>`;
            return `<div class="mari-seg dlg ${esc(p)}">${who}${expr}${to}${body}</div>`;
        }
        return `<div class="mari-seg narr">${esc(seg.content || '')}</div>`;
    }

    function renderNarr() {
        if (!gs.els.body) return;
        if (gs.generating && !gs.segments.length) {
            gs.els.body.innerHTML = `<div class="mari-seg narr mari-seg-wait">${isRoleplayMode() ? '角色正在组织回应……' : '主持人正在构思这一段……'}</div>`;
        } else if (!gs.segments.length) {
            gs.els.body.innerHTML = `<div class="mari-seg narr mari-seg-wait">${isRoleplayMode() ? '还没有内容 —— 直接输入你要做的事 / 要说的话，角色会立刻回应。' : '还没有内容 —— 点「下一步」让主持人开场，或直接输入你的行动。'}</div>`;
        } else {
            const limit = gs.typing ? gs.typedLen : null;
            gs.els.body.innerHTML = segHtml(gs.segments[gs.activeIndex], limit);
        }
        gs.els.narr.classList.toggle('typing', !!gs.typing);
        try { gs.els.body.scrollTop = gs.els.body.scrollHeight; } catch (_) { /* ignore */ }
        syncMapLive();
    }

    function renderProgress() {
        if (!gs.els.progress) return;
        if (!gs.segments.length) { gs.els.progress.textContent = ''; return; }
        gs.els.progress.textContent = `第 ${Math.min(gs.activeIndex + 1, gs.segments.length)} / ${gs.segments.length} 段`;
    }

    function renderChoices() {
        const targets = [gs.els.choices, gs.els.choicesFloat].filter(Boolean);
        if (!targets.length) return;
        if (!gs.showChoices || gs.generating) {
            for (const el of targets) { el.innerHTML = ''; el.hidden = true; }
            return;
        }
        const chat = getChat();
        const msg = gs.chatIdx >= 0 ? chat[gs.chatIdx] : null;
        const choices = (msg && msg.extra && Array.isArray(msg.extra.mariChoices)) ? msg.extra.mariChoices : [];
        // 玩家本轮自己的回复（点选项或手打）也挂在选项区顶部，全屏模式下也能一眼看到刚说了什么
        let myReply = '';
        for (let i = gs.chatIdx - 1; i >= 0; i--) {
            const m = chat[i];
            if (!m || m.is_system) continue;
            if (!m.is_user) continue;
            const raw = String(m.mes || '').trim();
            const ch = /^\[choice\s*[:：]\s*([\s\S]*?)\]\s*$/i.exec(raw);
            myReply = (ch ? ch[1] : raw).trim();
            if (myReply) break;
        }
        // 「我的回复」输入框固定在选项区顶部：可直接在这里打字发送自己的回复，不用再找底部输入栏
        let html = `<div class="mari-gchoice mine">
            <span class="mine-label">我的回复</span>
            <input type="text" class="myreply-input" data-myreply-input placeholder="${myReply ? `上一条：${esc(myReply)}` : '输入你的回复…'}" autocomplete="off" spellcheck="false">
            <button type="button" class="myreply-send" data-g="send-myreply">发送</button>
        </div>`;
        html += choices.map(c => `<button class="mari-gchoice" data-choice="${esc(c)}">${esc(c)}</button>`).join('');
        html += `<button class="mari-gchoice continue" data-g="continue">${choices.length ? (isRoleplayMode() ? `${icon('refresh-cw')} 不选，让角色继续` : `${icon('refresh-cw')} 不选，让主持人继续`) : (isRoleplayMode() ? `${icon('play')} 让角色继续` : `${icon('play')} 让主持人继续`)}</button>`;
        for (const el of targets) {
            el.innerHTML = html;
            el.hidden = false;
        }
    }

    function stopTyping() {
        if (gs.typeTimer) { clearInterval(gs.typeTimer); gs.typeTimer = null; }
        gs.typing = false;
    }

    function startTyping() {
        stopTyping();
        if (!gs.segments.length) return;
        gs.typing = true;
        gs.typedLen = 0;
        gs.showChoices = false;
        renderNarr(); renderProgress(); renderChoices();
        const speed = Math.max(1, Math.min(12, Math.round(Number(getSettings().typeSpeed) || 1)));
        gs.typeTimer = setInterval(() => {
            if (!gs.typing) return;
            const total = segContentLen();
            gs.typedLen += speed;
            if (gs.typedLen >= total) { finishTyping(); return; }
            renderNarr();
        }, 28);
    }

    function finishTyping() {
        stopTyping();
        gs.typedLen = segContentLen();
        renderNarr();
        renderProgress();
        if (gs.activeIndex >= gs.segments.length - 1) {
            gs.showChoices = true;
            renderChoices();
            setAutoPlay(false);
        } else if (gs.autoPlay) {
            scheduleAutoNext();
        }
    }

    function nextSegment() {
        if (gs.generating || (handlers.isBusy && handlers.isBusy())) return;
        if (!gs.segments.length) {
            if (handlers.onContinue) handlers.onContinue();
            return;
        }
        if (gs.typing) { finishTyping(); return; }
        if (gs.activeIndex < gs.segments.length - 1) {
            gs.activeIndex += 1;
            gs.typedLen = 0;
            gs.showChoices = false;
            gs.els.narr.classList.remove('collapsed');
            const cbtn = gs.root.querySelector('[data-g="collapse"]');
            if (cbtn) cbtn.textContent = '收起叙述';
            startTyping();
            return;
        }
        gs.showChoices = true;
        renderChoices();
    }

    function setAutoPlay(on) {
        gs.autoPlay = !!on;
        if (gs.autoTimer) { clearTimeout(gs.autoTimer); gs.autoTimer = null; }
        const btn = gs.root && gs.root.querySelector('[data-g="autoplay"]');
        if (btn) {
            btn.classList.toggle('on', gs.autoPlay);
            btn.textContent = gs.autoPlay ? '⏸ 自动播放中' : '自动播放段落 ▶';
        }
    }

    function toggleAutoPlay() {
        if (gs.autoPlay) { setAutoPlay(false); return; }
        setAutoPlay(true);
        if (gs.typing) { finishTyping(); return; }
        if (gs.activeIndex < gs.segments.length - 1) scheduleAutoNext(120);
        else finishTyping();
    }

    function scheduleAutoNext(delay0) {
        if (gs.autoTimer) clearTimeout(gs.autoTimer);
        const delay = Math.max(0, Number(delay0 != null ? delay0 : getSettings().autoPlayDelay) || 900);
        gs.autoTimer = setTimeout(() => {
            gs.autoTimer = null;
            if (!gs.autoPlay || !gs.opened || gs.generating) return;
            if (gs.typing) { finishTyping(); return; }
            if (gs.activeIndex < gs.segments.length - 1) nextSegment();
            else setAutoPlay(false);
        }, delay);
    }

    /**
     * 与当前聊天对齐：
     *  opts.playLatest=true → 载入最新一条主持人消息并从第 1 段开始打字（新回合/开场）；
     *  否则：同一条消息只做增量刷新（标签被剥离 / 选项变化 / 资产更新），不打断正在播的段。
     */
    function syncFromChat(opts = {}) {
        if (!gs.opened) return;
        const chat = getChat();
        const idx = lastAiIndex();
        if (idx < 0) {
            gs.chatIdx = -1; gs.segments = []; gs.activeIndex = 0; gs.typedLen = 0;
            stopTyping(); gs.showChoices = false;
            renderNarr(); renderProgress(); renderChoices();
            return;
        }
        const srcMsg = chat[idx];
        // 普通聊天正文是干净的（不含 [main]/[smug]）；全屏叙述界面优先用保存下来的标准台词标签源文本分段
        const mes = String((srcMsg && srcMsg.extra && srcMsg.extra.mariStageText) || (srcMsg && srcMsg.mes) || '');
        // 静态载入（刚打开界面 / 重新打开）：直接显示最后一段并把选项亮出来，不重播打字机
        if (opts.static === true && (gs.chatIdx !== idx || opts.playLatest !== true)) {
            gs.chatIdx = idx;
            gs.segments = parseGameSegments(mes);
            gs.activeIndex = Math.max(0, gs.segments.length - 1);
            while (gs.activeIndex > 0 && gs.segments[gs.activeIndex] && gs.segments[gs.activeIndex].type === 'dice') gs.activeIndex -= 1; // 静态载入不把末尾骰子段当唯一内容
            gs.typedLen = segContentLen();
            stopTyping();
            setAutoPlay(false);
            gs.showChoices = gs.segments.length > 0;
            renderNarr(); renderProgress(); renderChoices();
            return;
        }
        const fresh = opts.playLatest === true || gs.chatIdx !== idx;
        if (!fresh) {
            const nextSegs = parseGameSegments(mes);
            const changed = nextSegs.length !== gs.segments.length || nextSegs.some((s, i) => !gs.segments[i] || s.type !== gs.segments[i].type || s.content !== gs.segments[i].content || s.speaker !== gs.segments[i].speaker || s.partyType !== gs.segments[i].partyType || s.expression !== gs.segments[i].expression);
            if (changed) {
                gs.segments = nextSegs;
                if (gs.activeIndex >= gs.segments.length) gs.activeIndex = Math.max(0, gs.segments.length - 1);
                if (!gs.typing) renderNarr();
                renderProgress();
            }
            renderChoices();
            return;
        }
        gs.chatIdx = idx;
        gs.segments = parseGameSegments(mes);
        gs.activeIndex = 0;
        gs.typedLen = 0;
        gs.showChoices = false;
        setAutoPlay(false);
        closePop();
        if (gs.segments.length) startTyping();
        else { stopTyping(); renderNarr(); renderProgress(); renderChoices(); }
    }

    /** 新回复解析完成后调用（index.js processReply 末尾） */
    function onMessageProcessed(chatId) {
        const st = getState();
        if (!st || (st.mode !== 'game' && st.mode !== 'roleplay') || !st.chatId || st.chatId !== chatId) return;
        // 自动打开全屏统一交给 index.syncGameScreen 判定：遵守 roleplayGameScreen（扮演模式默认走普通页面）、
        // gameScreen 开关、开始游戏画面以及玩家「退出全屏」后的 dismissed 状态，避免新回复把刚退出的全屏又强行弹回来。
        if (typeof handlers.syncGameScreen === 'function') handlers.syncGameScreen();
        else {
            const wantOpen = getSettings().gameScreen !== false && !(handlers.isStartScreenOpen && handlers.isStartScreenOpen());
            if (wantOpen && !gs.opened) setOpen(true);
        }
        if (gs.opened) syncFromChat({ playLatest: true });
    }

    function isRoleplayMode() {
        const st = getState();
        return !!(st && st.mode === 'roleplay');
    }

    function showStreamPreview(text) {
        if (!gs.root) return;
        gs.streamText = String(text == null ? '' : text);
        if (!gs.els.stream) return;
        gs.els.stream.hidden = !gs.streamText;
        gs.els.stream.textContent = gs.streamText;
        gs.els.stream.scrollTop = gs.els.stream.scrollHeight;
        if (gs.els.narr) gs.els.narr.scrollTop = gs.els.narr.scrollHeight;
    }

    function clearStreamPreview() {
        gs.streamText = '';
        if (!gs.root) return;
        if (gs.els.stream) {
            gs.els.stream.hidden = true;
            gs.els.stream.textContent = '';
        }
    }

    function setGenerating(on) {
        gs.generating = !!on;
        if (gs.els.gen) {
            gs.els.gen.hidden = !gs.generating;
            gs.els.gen.textContent = isRoleplayMode() ? '角色正在回应…' : '主持人正在写…';
        }
        if (gs.generating) clearStreamPreview();
        const ib = gs.root && gs.root.querySelector('[data-g="interrupt"]');
        if (ib) ib.hidden = !gs.generating;
        const nb = gs.root && gs.root.querySelector('[data-g="next"]');
        if (nb) nb.disabled = gs.generating;
        if (gs.generating) {
            gs.showChoices = false;
            setAutoPlay(false);
            renderChoices();
        }
        renderNarr();
        renderProgress();
    }

    function submitInput() {
        if (!gs.els.input) return;
        const t = String(gs.els.input.value || '').trim();
        if (!t || gs.generating || (handlers.isBusy && handlers.isBusy())) return;
        gs.els.input.value = '';
        if (handlers.onPlayerText) handlers.onPlayerText(t);
    }

    function submitMyReply() {
        const host = (gs.els.choicesFloat && gs.els.choicesFloat.offsetParent !== null) ? gs.els.choicesFloat : gs.els.choices;
        const box = host && host.querySelector('[data-myreply-input]') || gs.root && gs.root.querySelector('[data-myreply-input]');
        if (!box) return;
        const t = String(box.value || '').trim();
        if (!t || gs.generating || (handlers.isBusy && handlers.isBusy())) return;
        for (const el of gs.root.querySelectorAll('[data-myreply-input]')) el.value = '';
        if (handlers.onPlayerText) handlers.onPlayerText(t);
    }

    return {
        lastAiIndex, segContentLen, segHtml, renderNarr, renderProgress, renderChoices, stopTyping, startTyping,
        finishTyping, nextSegment, setAutoPlay, toggleAutoPlay, scheduleAutoNext, syncFromChat, onMessageProcessed,
        isRoleplayMode, setGenerating, submitInput, submitMyReply, showStreamPreview, clearStreamPreview,
    };
}
