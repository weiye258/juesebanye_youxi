// 秘语 Hub · 酒馆桥接层（只依赖酒馆公开接口，不改言渊台任何代码）
// 取聊天上下文 / 读言渊台公开状态 / 往输入框写文本并触发原生发送 / 隐藏回复里的秘语标签
import { parseSecretTags } from './tag.js';

export function createBridge() {
    let ctx = null;
    let eventSource = null;
    let eventTypes = null;

    async function init() {
        try {
            const m = await import('/scripts/st-context.js');
            if (m && typeof m.getContext === 'function') ctx = m.getContext();
        } catch (_) { ctx = null; }
        if (!ctx && window.SillyTavern && typeof window.SillyTavern.getContext === 'function') {
            try { ctx = window.SillyTavern.getContext(); } catch (_) { ctx = null; }
        }
        try {
            const e = await import('/scripts/events.js');
            eventSource = e.eventSource || null;
            eventTypes = e.event_types || null;
        } catch (_) { /* ignore */ }
        if (!eventSource && ctx) eventSource = ctx.eventSource || null;
        if (!eventTypes && ctx) eventTypes = ctx.eventTypes || null;
        return !!ctx;
    }

    function getContext() { return ctx; }

    // 统一档案桶 key：群聊按 groupId 绑定（群换聊天文件/重命名不丢档案）；单聊按聊天 id（与言渊台 currentChatId 一致）。
    // 所有读写（beforePrompt 注入、UI 展示、标签写回）只认这一个函数，杜绝「协议读 A 桶、标签写 B 桶」。
    function chatKey() {
        try {
            if (!ctx) return 'default';
            if (ctx.groupId) return 'group:' + String(ctx.groupId);
            let id = '';
            try { if (typeof ctx.getCurrentChatId === 'function') id = ctx.getCurrentChatId(); } catch (_) { id = ''; }
            id = id || ctx.chatId;
            if (id) return String(id);
            if (ctx.name2) return 'char:' + String(ctx.name2);
        } catch (_) { /* ignore */ }
        return 'default';
    }

    // 旧版本可能用过的桶 key，用于一次性把旧档案迁移到统一 key 下
    function legacyChatKeys() {
        const out = [];
        const add = (v) => { const s = String(v || '').trim(); if (s && s !== chatKey() && !out.includes(s)) out.push(s); };
        try {
            if (ctx) {
                if (typeof ctx.getCurrentChatId === 'function') add(ctx.getCurrentChatId());
                add(ctx.chatId);
                if (ctx.groupId) {
                    add(ctx.groupId);
                    add('group-' + ctx.groupId);
                    const g = Array.isArray(ctx.groups) ? ctx.groups.find(x => String(x.id) === String(ctx.groupId)) : null;
                    if (g && g.chat_id) add(g.chat_id);
                }
                if (ctx.name2) add('char:' + ctx.name2);
            }
        } catch (_) { /* ignore */ }
        return out;
    }

    function rawChat() {
        try { return ctx && Array.isArray(ctx.chat) ? ctx.chat : []; } catch (_) { return []; }
    }

    function saveChat() {
        try {
            if (ctx && typeof ctx.saveChatDebounced === 'function') { ctx.saveChatDebounced(); return true; }
            if (ctx && typeof ctx.saveChat === 'function') { Promise.resolve(ctx.saveChat()).catch(() => {}); return true; }
        } catch (_) { /* ignore */ }
        return false;
    }

    function chatMessages() {
        try {
            const chat = ctx && Array.isArray(ctx.chat) ? ctx.chat : [];
            return chat.map((m, i) => ({
                mesid: i,
                isUser: !!m.is_user,
                isSystem: !!m.is_system,
                char: String(m.name || (m.is_user ? (ctx.name1 || '你') : (ctx.name2 || '')) || ''),
                text: String(m.mes || ''),
                sendDate: String(m.send_date || ''),
            }));
        } catch (_) { return []; }
    }

    function chatCharNames() {
        const out = [];
        const seen = new Set();
        const add = (n) => {
            const s = String(n || '').trim();
            if (!s || seen.has(s)) return;
            if (/system|系统|narrator|旁白/i.test(s)) return;
            if (ctx && s === ctx.name1) return;
            seen.add(s);
            out.push(s);
        };
        for (const m of chatMessages()) {
            if (m.isUser || m.isSystem) continue;
            add(m.char);
        }
        try { if (ctx && ctx.name2) add(ctx.name2); } catch (_) { /* ignore */ }
        return out;
    }

    function getMessageById(mesid) {
        const id = Number(mesid);
        if (!Number.isFinite(id) || id < 0) return null;
        return chatMessages().find(m => m.mesid === id) || null;
    }

    function lastAiMessage() {
        const list = chatMessages();
        for (let i = list.length - 1; i >= 0; i--) {
            if (!list[i].isUser && !list[i].isSystem) return list[i];
        }
        return null;
    }

    function numOrNull(v) {
        const n = Number(v);
        return Number.isFinite(n) ? n : null;
    }

    /** 读言渊台公开状态（只读参考）：角色好感/欲望、世界尺度。取不到返回 null，不报错 */
    async function remoteState() {
        try {
            const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
            const timer = ctrl ? setTimeout(() => ctrl.abort(), 4000) : null;
            const res = await fetch('/api/plugins/marinara-engine/state?chatId=' + encodeURIComponent(chatKey()), {
                method: 'GET',
                headers: { Accept: 'application/json' },
                signal: ctrl ? ctrl.signal : undefined,
            });
            if (timer) clearTimeout(timer);
            if (!res.ok) return null;
            const ct = String(res.headers.get('content-type') || '');
            if (!/json/i.test(ct)) return null;
            const data = await res.json();
            if (!data || data.ok !== true || !data.state) return null;
            const st = data.state;
            const chars = [];
            const seen = new Set();
            const push = (c) => {
                const name = String((c && c.name) || '').trim();
                if (!name || seen.has(name)) return;
                seen.add(name);
                chars.push({
                    name,
                    affection: numOrNull(c.affection),
                    desire: numOrNull(c.desire),
                    mood: String(c.mood || ''),
                    outfit: String(c.outfit || ''),
                    present: c.present !== false,
                });
            };
            if (st.hud && Array.isArray(st.hud.chars)) st.hud.chars.forEach(push);
            if (st.world && Array.isArray(st.world.npcs)) st.world.npcs.forEach(n => push(n));
            return {
                chars,
                mode: String(st.mode || ''),
                heat: st.world ? st.world.heat : null,
                rating: st.world ? st.world.rating : null,
            };
        } catch (_) {
            return null;
        }
    }

    function fillInput(text) {
        const box = document.getElementById('send_textarea');
        if (!box) return false;
        box.value = String(text || '');
        box.dispatchEvent(new Event('input', { bubbles: true }));
        try { box.focus(); } catch (_) { /* ignore */ }
        return true;
    }

    /** 填入输入框并点酒馆原生发送按钮（走酒馆自己的发送 → 言渊台的输入拦截 / 回合管线照常处理） */
    function sendNow(text) {
        if (!fillInput(text)) return false;
        const btn = document.getElementById('send_but');
        if (!btn) return false;
        btn.click();
        return true;
    }

    function setPromptRules(text) {
        try {
            if (ctx && typeof ctx.setExtensionPrompt === 'function') {
                ctx.setExtensionPrompt('yyhub', String(text || ''), 0, 0, false);
                // 轻量诊断轨迹（不影响行为）：定位「切聊天后提示词还停在旧角色」这类问题
                try {
                    window.__yyhub_prompt_trace = window.__yyhub_prompt_trace || [];
                    window.__yyhub_prompt_trace.push({ t: Date.now(), key: chatKey(), head: String(text || '').slice(0, 60) });
                    if (window.__yyhub_prompt_trace.length > 30) window.__yyhub_prompt_trace.shift();
                } catch (_) { /* ignore */ }
                return true;
            }
        } catch (_) { /* ignore */ }
        return false;
    }

    // ── 隐藏消息里的 [秘语｜…] 标签（只动 DOM 包一层 span，不改聊天原文）────────────────
    function hideNode(node) {
        const segs = parseSecretTags(node.nodeValue);
        if (!segs.length) return 0;
        const src = node.nodeValue;
        const frag = document.createDocumentFragment();
        let last = 0;
        for (const s of segs) {
            if (s.start > last) frag.appendChild(document.createTextNode(src.slice(last, s.start)));
            const span = document.createElement('span');
            span.className = 'yyhub-tag-hide';
            span.textContent = s.raw;
            frag.appendChild(span);
            last = s.end;
        }
        if (last < src.length) frag.appendChild(document.createTextNode(src.slice(last)));
        if (node.parentNode) node.parentNode.replaceChild(frag, node);
        return segs.length;
    }

    function hideSecretTags() {
        const scope = document.getElementById('chat');
        if (!scope || !document.createTreeWalker) return 0;
        const walker = document.createTreeWalker(scope, 4 /* NodeFilter.SHOW_TEXT */, {
            acceptNode(node) {
                const v = node.nodeValue;
                if (!v || v.indexOf('秘语') < 0) return 2 /* REJECT */;
                const parent = node.parentElement;
                if (!parent) return 2;
                if (parent.closest('.yyhub-tag-hide')) return 2;
                if (parent.closest('textarea, input, [contenteditable="true"], .edit_textarea')) return 2;
                return 1 /* ACCEPT */;
            },
        });
        const nodes = [];
        while (walker.nextNode()) nodes.push(walker.currentNode);
        let count = 0;
        for (const n of nodes) count += hideNode(n);
        return count;
    }

    function scrollToMessage(mesid) {
        const id = Number(mesid);
        if (!Number.isFinite(id)) return false;
        const el = document.querySelector('#chat .mes[mesid="' + id + '"]');
        if (!el) return false;
        try { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (_) { el.scrollIntoView(); }
        el.classList.add('yyhub-flash');
        setTimeout(() => { try { el.classList.remove('yyhub-flash'); } catch (_) { /* ignore */ } }, 1300);
        return true;
    }

    function on(eventKey, cb) {
        try {
            if (!eventSource || !eventTypes) return false;
            const name = eventTypes[eventKey];
            if (!name) return false;
            eventSource.on(name, cb);
            return true;
        } catch (_) { return false; }
    }

    return {
        init, getContext, chatKey, legacyChatKeys, rawChat, saveChat, chatMessages, chatCharNames, getMessageById, lastAiMessage,
        remoteState, fillInput, sendNow, setPromptRules, hideSecretTags, scrollToMessage, on,
    };
}
