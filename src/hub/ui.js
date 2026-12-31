// 秘语 Hub · 界面层（浮动按钮 + 右侧抽屉：档案 / 情景·意图 / 回顾 / 设置）
// 只通过 engine（数据）与 bridge（酒馆）交互，不直接碰存储与网络。
import { STAGES, STAT_DEFS, TAG_KINDS, stripSecretTags } from './tag.js';
import { resolveTemplate } from './catalog.js';
import { describeSummary } from './profile.js';
import { reviewId } from './engine.js';
import { makeFloatingPanel } from '../floating-panel.js';
import { makeDraggable } from '../draggable.js';

export function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

function pad2(n) { return String(n).padStart(2, '0'); }

export function createHubUI({ engine, bridge, doc = document, win = window, getHostInfo = () => ({ names: [], canInject: true }) }) {
    let mounted = false;
    let tab = 'profile';          // profile | scene | review
    let showSettings = false;
    let actionText = '';
    let sceneForm = null;         // {icon,title,place,time,atmo,start}
    let phraseForm = null;        // {icon,label,text}
    let tagDraft = null;          // 正在输入的标签类别 key
    let tagDraftText = '';
    let addCharOpen = false;
    let addCharDraft = '';
    let confirmReset = false;
    let confirmRmChar = '';
    let bubbles = new Map();      // key -> {delta, until}
    let bubbleTimer = 0;
    let toastTimer = 0;
    let chars = [];
    let remote = null;
    let remoteLoading = false;
    let remoteAt = 0;
    let lastChatKey = '';
    let enabled = true;
    let hostEnabled = true;
    let observer = null;
    let settingsHook = null;

    let fabEl = null;
    let rootEl = null;
    let bodyEl = null;
    let drawerEl = null;
    let tabsEl = null;
    let actionEl = null;
    let footSyncEl = null;
    let footWhoEl = null;
    let chatLabelEl = null;
    let toastEl = null;
    let fabDrag = null;
    let drawerPanel = null;

    // ── 小工具 ──────────────────────────────────────────────────────────────
    function $(sel) { return rootEl ? rootEl.querySelector(sel) : null; }

    function toast(msg) {
        if (!toastEl) return;
        toastEl.textContent = String(msg || '');
        toastEl.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => { try { toastEl.classList.remove('show'); } catch (_) { /* ignore */ } }, 2600);
    }

    function setBubble(key, delta) {
        if (!delta) return;
        bubbles.set(key, { delta, until: Date.now() + 2600 });
        clearTimeout(bubbleTimer);
        bubbleTimer = setTimeout(() => { applyBubbles(); }, 2700);
    }

    function applyBubbles() {
        const now = Date.now();
        for (const [k, v] of [...bubbles]) { if (v.until <= now) bubbles.delete(k); }
        if (!bodyEl) return;
        for (const el of bodyEl.querySelectorAll('[data-bubble]')) {
            const b = bubbles.get(el.getAttribute('data-bubble'));
            if (!b) { el.textContent = ''; el.className = 'yyhub-bubble'; continue; }
            el.textContent = (b.delta > 0 ? '+' : '') + b.delta;
            el.className = 'yyhub-bubble ' + (b.delta > 0 ? 'up' : 'down');
        }
    }

    function focusLater(sel) {
        setTimeout(() => { try { const el = bodyEl && bodyEl.querySelector(sel); if (el) el.focus(); } catch (_) { /* ignore */ } }, 20);
    }

    function shortChatLabel(ck) {
        const s = String(ck || '');
        return s.length > 26 ? s.slice(0, 24) + '…' : s;
    }

    function captureDrafts() {
        if (!bodyEl) return;
        const val = (sel) => { const el = bodyEl.querySelector(sel); return el ? el.value : ''; };
        if (sceneForm) {
            sceneForm = {
                icon: val('[data-scene-field="icon"]'),
                title: val('[data-scene-field="title"]'),
                place: val('[data-scene-field="place"]'),
                time: val('[data-scene-field="time"]'),
                atmo: val('[data-scene-field="atmo"]'),
                start: val('[data-scene-field="start"]'),
            };
        }
        if (phraseForm) {
            phraseForm = {
                icon: val('[data-phrase-field="icon"]'),
                label: val('[data-phrase-field="label"]'),
                text: val('[data-phrase-field="text"]'),
            };
        }
        if (tagDraft) tagDraftText = val('[data-tag-input]');
        if (addCharOpen) addCharDraft = val('[data-add-char-input]');
    }

    function hostInfoSafe() {
        try { return getHostInfo() || {}; } catch (_) { return {}; }
    }

    function isHostName(name, info) {
        const s = String(name || '').trim();
        if (!s) return true;
        if (/^(主主持|配角主持|副主持|主持人)$/.test(s)) return true;
        if (/system|系统|narrator|旁白/i.test(s)) return true;
        const hosts = (info && Array.isArray(info.names)) ? info.names : [];
        return hosts.includes(s);
    }

    function mergeCharNames(snap) {
        const seen = new Set();
        const out = [];
        const info = hostInfoSafe();
        const add = (n) => {
            const s = String(n || '').trim();
            if (!s || seen.has(s) || isHostName(s, info)) return;
            seen.add(s);
            out.push(s);
        };
        if (snap.activeChar) add(snap.activeChar);
        for (const n of bridge.chatCharNames()) add(n);
        for (const p of snap.profiles) add(p.name);
        if (remote && Array.isArray(remote.chars)) {
            for (const c of remote.chars) add(c.name);
        }
        return out;
    }

    // ── 渲染片段 ────────────────────────────────────────────────────────────
    function profileHtml(ctx) {
        const { names, activeChar, profile, remote: rm } = ctx;
        const charChips = names.map(n => `<button type="button" class="yyhub-chip${n === activeChar ? ' on' : ''}" data-act="pick-char" data-name="${esc(n)}">${esc(n)}</button>`).join('');
        const addChar = addCharOpen
            ? `<span class="yyhub-inline-form"><input type="text" data-add-char-input value="${esc(addCharDraft)}" placeholder="角色名" maxlength="24"><button type="button" data-act="add-char">确定</button><button type="button" data-act="add-char-cancel">取消</button></span>`
            : `<button type="button" class="yyhub-chip ghost" data-act="add-char-open">＋ 添加角色</button>`;
        const ref = rm && Array.isArray(rm.chars) ? rm.chars.find(c => c.name === activeChar) : null;
        let remoteLine = '';
        if (ref) {
            const bits = [];
            if (ref.affection != null) bits.push(`好感 ${ref.affection}`);
            if (ref.desire != null) bits.push(`欲望 ${ref.desire}`);
            if (ref.mood) bits.push(`情绪 ${esc(ref.mood)}`);
            if (ref.outfit) bits.push(`衣着 ${esc(ref.outfit)}`);
            remoteLine = `<div class="yyhub-remote">言渊台参考：${bits.join(' · ')}（只读）</div>`;
        } else if (remoteLoading) {
            remoteLine = `<div class="yyhub-remote">正在读取言渊台状态…</div>`;
        }
        if (!activeChar) {
            const msg = names.length
                ? '点上面的角色名建立档案，或「＋ 添加角色」。'
                : '当前聊天还没有角色。点「＋ 添加角色」建一个档案。';
            return `<div class="yyhub-char-bar">${charChips}${addChar}</div><div class="yyhub-empty">${msg}</div>`;
        }
        if (!profile) {
            return `<div class="yyhub-char-bar">${charChips}${addChar}</div>${remoteLine}<div class="yyhub-empty">正在建立「${esc(activeChar)}」的档案…</div>`;
        }
        const stages = STAGES.map((s, i) =>
            `<button type="button" class="yyhub-stage${i === profile.stage ? ' on' : ''}${i < profile.stage ? ' past' : ''}" data-act="set-stage" data-stage="${i}">${s}</button>`
        ).join('');
        const stats = STAT_DEFS.map(d => {
            const v = profile.stats[d.key] ?? 0;
            return `<div class="yyhub-stat"><span class="yyhub-stat-name"><i style="background:${d.color}"></i>${d.label}</span>`
                + `<input type="range" min="0" max="100" step="1" value="${v}" data-stat="${d.key}" aria-label="${d.label}" style="--yyhub-c:${d.color}">`
                + `<b data-stat-val="${d.key}">${v}</b><span class="yyhub-bubble" data-bubble="stat:${d.key}"></span>`
                + `<span class="yyhub-stat-btns"><button type="button" data-act="stat-step" data-stat="${d.key}" data-step="-5" title="−5">−</button><button type="button" data-act="stat-step" data-stat="${d.key}" data-step="5" title="+5">+</button></span></div>`;
        }).join('');
        const tagRows = TAG_KINDS.map(k => {
            const list = (profile.tags[k.key] || []).map(t =>
                `<span class="yyhub-tag">${esc(t)}<button type="button" data-act="rm-tag" data-kind="${k.key}" data-text="${esc(t)}" title="删除">×</button></span>`
            ).join('');
            const add = tagDraft === k.key
                ? `<input type="text" class="yyhub-tag-input" data-tag-input="${k.key}" value="${esc(tagDraftText)}" placeholder="回车添加" maxlength="24">`
                : `<button type="button" class="yyhub-tag-add" data-act="add-tag-open" data-kind="${k.key}" title="添加${k.label}">＋</button>`;
            return `<div class="yyhub-tagrow"><span class="yyhub-tagkind">${k.label}</span><div class="yyhub-taglist">${list}${add}</div></div>`;
        }).join('');
        const hist = (profile.history || []).slice(-4).reverse().map(h => {
            const when = h.t ? new Date(h.t).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }) : '';
            return `<div class="yyhub-hist-row"><span>${esc(when)}</span>${esc(describeSummary(h) || '更新')}</div>`;
        }).join('');
        const rmCharBtn = confirmRmChar === profile.name
            ? `<button type="button" class="yyhub-link danger" data-act="rm-char" data-name="${esc(profile.name)}">再点确认移除</button>`
            : `<button type="button" class="yyhub-link" data-act="rm-char" data-name="${esc(profile.name)}">移除档案</button>`;
        return `
      <div class="yyhub-char-bar">${charChips}${addChar}</div>
      ${remoteLine}
      <div class="yyhub-card">
        <div class="yyhub-card-head"><b>${esc(profile.name)}</b>${rmCharBtn}</div>
        <label class="yyhub-camp">阵营<input type="text" data-camp value="${esc(profile.camp || '')}" maxlength="24" placeholder="例如：主阵营 / 配角阵营 / 第三方" list="yyhub-camp-options"></label>
        <datalist id="yyhub-camp-options"><option value="主阵营"><option value="配角阵营"><option value="第三方"></datalist>
        <div class="yyhub-stagebar" role="group" aria-label="关系阶段">${stages}</div>
        <div class="yyhub-card-sub"><button type="button" class="yyhub-mini" data-act="stage-prev" title="回退一档">‹</button><span>阶段：${STAGES[profile.stage] || STAGES[0]}</span><button type="button" class="yyhub-mini" data-act="stage-next" title="推进一档">›</button></div>
      </div>
      <div class="yyhub-card"><div class="yyhub-card-title">此刻状态</div>${stats}</div>
      <div class="yyhub-card"><div class="yyhub-card-title">标签</div>${tagRows}</div>
      <div class="yyhub-card"><div class="yyhub-card-title">备注</div><textarea data-note rows="2" maxlength="600" placeholder="私有备注：关系背景、台词偏好…">${esc(profile.note || '')}</textarea></div>
      ${hist ? `<div class="yyhub-card"><div class="yyhub-card-title">最近变化</div><div class="yyhub-hist">${hist}</div></div>` : ''}`;
    }

    function sceneTabHtml(snap, activeScene, activeChar) {
        const sceneNow = activeScene
            ? `<div class="yyhub-scene-now"><span>正在启用：${esc(activeScene.icon)} ${esc(activeScene.title)}</span><button type="button" class="yyhub-link" data-act="clear-scene">取消情景</button></div>`
            : `<div class="yyhub-tip">点一张情景卡 → 之后发送的行动会带上该场景（写入档案标签的「场景」字段）。</div>`;
        const cards = snap.scenes.map(s => {
            const on = activeScene && activeScene.id === s.id;
            return `<div class="yyhub-scene${on ? ' on' : ''}">`
                + `<button type="button" class="yyhub-scene-main" data-act="pick-scene" data-id="${esc(s.id)}" aria-pressed="${on ? 'true' : 'false'}">`
                + `<span class="yyhub-scene-ico">${esc(s.icon)}</span><b>${esc(s.title)}</b>`
                + `<small>${esc(s.place)} · ${esc(s.time)}</small><small class="yyhub-scene-atmo">${esc(s.atmo)}</small></button>`
                + (s.builtin ? '' : `<button type="button" class="yyhub-x" data-act="rm-scene" data-id="${esc(s.id)}" title="删除情景">×</button>`)
                + `</div>`;
        }).join('');
        const sceneFormHtml = sceneForm
            ? `<div class="yyhub-form" data-scene-form>
          <div class="yyhub-form-row">
            <label>图标<input data-scene-field="icon" value="${esc(sceneForm.icon || '')}" maxlength="4" placeholder="🎬"></label>
            <label class="grow">标题<input data-scene-field="title" value="${esc(sceneForm.title || '')}" maxlength="30" placeholder="深夜书房 · 独处"></label>
          </div>
          <div class="yyhub-form-row">
            <label>地点<input data-scene-field="place" value="${esc(sceneForm.place || '')}" maxlength="24" placeholder="书房"></label>
            <label>时间<input data-scene-field="time" value="${esc(sceneForm.time || '')}" maxlength="24" placeholder="深夜"></label>
          </div>
          <label>氛围<input data-scene-field="atmo" value="${esc(sceneForm.atmo || '')}" maxlength="80" placeholder="只开一盏台灯，门虚掩着"></label>
          <label>起始状态<input data-scene-field="start" value="${esc(sceneForm.start || '')}" maxlength="80" placeholder="空气很安静，彼此都能听见呼吸"></label>
          <div class="yyhub-form-btns"><button type="button" class="yyhub-primary" data-act="scene-form-save">保存情景</button><button type="button" data-act="scene-form-cancel">取消</button></div>
        </div>`
            : `<button type="button" class="yyhub-chip ghost" data-act="scene-form-open">＋ 新建情景</button>`;

        const phrases = snap.phrases.map(p => `<span class="yyhub-phrase-wrap">`
            + `<button type="button" class="yyhub-phrase" data-act="use-phrase" data-id="${esc(p.id)}" title="${esc(p.text)}"><span>${esc(p.icon)}</span>${esc(p.label)}</button>`
            + (p.builtin ? '' : `<button type="button" class="yyhub-x" data-act="rm-phrase" data-id="${esc(p.id)}" title="删除短语">×</button>`)
            + `</span>`).join('');
        const phraseFormHtml = phraseForm
            ? `<div class="yyhub-form" data-phrase-form>
          <div class="yyhub-form-row">
            <label>图标<input data-phrase-field="icon" value="${esc(phraseForm.icon || '')}" maxlength="4" placeholder="💬"></label>
            <label class="grow">按钮名<input data-phrase-field="label" value="${esc(phraseForm.label || '')}" maxlength="16" placeholder="贴近"></label>
          </div>
          <label>内容（{{char}} 会替换成当前角色名）<input data-phrase-field="text" value="${esc(phraseForm.text || '')}" maxlength="160" placeholder="我靠近{{char}}，低声问了一句。"></label>
          <div class="yyhub-form-btns"><button type="button" class="yyhub-primary" data-act="phrase-form-save">保存短语</button><button type="button" data-act="phrase-form-cancel">取消</button></div>
        </div>`
            : `<button type="button" class="yyhub-chip ghost" data-act="phrase-form-open">＋ 新建短语</button>`;
        const hint = activeChar ? `当前角色：${esc(activeChar)}（{{char}} 会替换成这个名字）` : '还没有选定角色，{{char}} 会显示为「对方」';
        return `
      ${sceneNow}
      <div class="yyhub-scene-grid">${cards}</div>
      <div class="yyhub-card"><div class="yyhub-card-title">新建情景</div>${sceneFormHtml}</div>
      <div class="yyhub-card"><div class="yyhub-card-title">意图短语 <small>${hint}</small></div><div class="yyhub-phrase-grid">${phrases}</div><div class="yyhub-phrase-form">${phraseFormHtml}</div></div>`;
    }

    function reviewTabHtml(ck, snap) {
        const revMap = new Map(snap.reviews.map(r => [r.id, r]));
        const starred = snap.reviews.slice().reverse();
        const starredHtml = starred.length
            ? starred.map(r => `<div class="yyhub-review">`
                + `<button type="button" class="yyhub-review-main" data-act="goto-mesid" data-mesid="${Number(r.mesid) || 0}"><b>${esc(r.char || '—')}</b><span>${esc(r.text || '')}</span></button>`
                + `<button type="button" class="yyhub-star on" data-act="unstar" data-id="${esc(r.id)}" title="取消收藏">★</button></div>`).join('')
            : `<div class="yyhub-empty">还没有收藏。在下面消息列表里点 ☆ 收藏高光回合。</div>`;
        const msgs = bridge.chatMessages().slice(-40).reverse();
        const rows = msgs.map(m => {
            const id = reviewId(m.char, m.text);
            const on = revMap.has(id);
            const clean = stripSecretTags(m.text).replace(/\s+/g, ' ').trim();
            const snippet = clean.length > 90 ? clean.slice(0, 90) + '…' : clean;
            return `<div class="yyhub-msg${m.isUser ? ' me' : ''}">`
                + `<button type="button" class="yyhub-star${on ? ' on' : ''}" data-act="toggle-star" data-mesid="${m.mesid}" title="${on ? '取消收藏' : '收藏'}">${on ? '★' : '☆'}</button>`
                + `<button type="button" class="yyhub-msg-main" data-act="goto-mesid" data-mesid="${m.mesid}"><b>${esc(m.isUser ? '你' : (m.char || '旁白'))}</b><span>${esc(snippet || '（空消息）')}</span></button></div>`;
        }).join('');
        return `
      <div class="yyhub-card"><div class="yyhub-card-title">已收藏高光 <small>${starred.length} 条</small></div>${starredHtml}</div>
      <div class="yyhub-card"><div class="yyhub-card-title">最近消息 <small>点条目跳回聊天</small></div>${rows || '<div class="yyhub-empty">当前聊天没有消息</div>'}</div>`;
    }

    function settingsHtml(stt) {
        return `<div class="yyhub-settings">
      <label class="yyhub-set"><input type="checkbox" data-set="enabled"${stt.enabled !== false ? ' checked' : ''}> 启用秘语 Hub（右下角悬浮按钮与抽屉）</label>
      <label class="yyhub-set"><input type="checkbox" data-set="syncToAI"${stt.syncToAI !== false ? ' checked' : ''}> 向 AI 注入档案协议与当前角色数值，并让 AI 回复末尾回报变化</label>
      <label class="yyhub-set"><input type="checkbox" data-set="hideTags"${stt.hideTags !== false ? ' checked' : ''}> 隐藏 AI 回复里的 [秘语｜…] 标签</label>
      <label class="yyhub-set">档案协议提示词（支持 {{who}} / {{activeName}}，清空恢复默认）
        <textarea data-set="rulesPrompt" rows="7" spellcheck="false">${esc(stt.rulesPrompt || '')}</textarea>
      </label>
      <div class="yyhub-set-btns">
        <button type="button" data-act="export">导出数据</button>
        <label class="yyhub-btn-file">导入<input type="file" accept=".json,application/json" data-import hidden></label>
        <button type="button" class="yyhub-danger${confirmReset ? ' on' : ''}" data-act="reset-chat">${confirmReset ? '再点一次：确认清空本聊天' : '清空本聊天的档案与收藏'}</button>
      </div>
      <div class="yyhub-set-btns">
        <button type="button" data-act="reset-drawer-pos">重置抽屉位置与大小</button>
      </div>
      <p class="yyhub-set-note">数据存在本机浏览器 localStorage（键名 yyhub_v1），不写入言渊台存档；换设备请用导出 / 导入。酒馆消息照常经过酒馆与言渊台的发送流程。当前聊天标识：<code>${esc(lastChatKey)}</code></p>
    </div>`;
    }

    // ── 主渲染 ──────────────────────────────────────────────────────────────
    function isEditingTextInBody() {
        try {
            const ae = doc && doc.activeElement;
            if (!ae || !bodyEl || !bodyEl.contains(ae)) return false;
            if (ae.tagName === 'TEXTAREA') return true;
            if (ae.tagName === 'INPUT') {
                const t = String(ae.getAttribute('type') || 'text').toLowerCase();
                return !['checkbox', 'radio', 'range', 'button', 'submit', 'file', 'color'].includes(t);
            }
        } catch (_) { /* ignore */ }
        return false;
    }

    let renderRetryTimer = 0;
    function render() {
        // 手机上正在输入时，若因远端状态返回/消息事件重建 innerHTML，会把光标和未 change 的内容冲掉。
        // 遇到正在文本输入框内编辑时推迟重建，等焦点离开输入框再补渲染。
        if (bodyEl && rootEl && rootEl.classList.contains('open') && isEditingTextInBody()) {
            captureDrafts();
            clearTimeout(renderRetryTimer);
            renderRetryTimer = setTimeout(() => { try { render(); } catch (_) { /* ignore */ } }, 400);
            return;
        }
        clearTimeout(renderRetryTimer);
        const ck = lastChatKey;
        const snap = engine.snapshot(ck);
        enabled = hostEnabled && snap.settings.enabled !== false;
        chars = mergeCharNames(snap);
        // 自动选中只在「聊天里出现过的名字 / 已有档案」里挑；言渊台远端 NPC 只作为候选展示，不自动建档
        const info = hostInfoSafe();
        const own = [];
        const ownSeen = new Set();
        for (const n of [...bridge.chatCharNames(), ...snap.profiles.map(p => p.name)]) {
            const s = String(n || '').trim();
            if (!s || ownSeen.has(s) || isHostName(s, info)) continue;
            ownSeen.add(s);
            own.push(s);
        }
        // 当前角色优先沿用有效的真实角色档案；若之前误把主持人当角色，则改选最近一条真实角色的 AI 消息
        if (!snap.activeChar || isHostName(snap.activeChar, info) || !own.includes(snap.activeChar)) {
            let preferred = '';
            try {
                const msgs = bridge.chatMessages();
                for (let i = msgs.length - 1; i >= 0; i--) {
                    const m = msgs[i];
                    if (m.isUser || m.isSystem) continue;
                    const c = String(m.char || '').trim();
                    if (c && !isHostName(c, info)) { preferred = c; break; }
                }
            } catch (_) { preferred = ''; }
            const pick = preferred || own[0] || '';
            if (pick && pick !== snap.activeChar) {
                engine.setActiveChar(ck, pick);
                snap.activeChar = pick;
            }
        }
        const activeChar = snap.activeChar || '';
        let activeProfile = activeChar ? (snap.profiles.find(p => p.name === activeChar) || null) : null;
        if (activeChar && !activeProfile) {
            activeProfile = engine.ensureChar(ck, activeChar);
            snap.profiles.push(activeProfile);
        }
        if (chatLabelEl) chatLabelEl.textContent = shortChatLabel(ck);
        if (tabsEl) {
            for (const b of tabsEl.querySelectorAll('button[data-tab]')) {
                const on = b.getAttribute('data-tab') === tab;
                b.classList.toggle('on', on);
                b.setAttribute('aria-selected', on ? 'true' : 'false');
            }
        }
        if (footSyncEl) footSyncEl.checked = snap.settings.syncToAI !== false;
        if (footWhoEl) {
            footWhoEl.textContent = activeChar
                ? `当前角色：${activeChar}${snap.activeScene ? ` · 情景：${snap.activeScene.title}` : ''}`
                : '还没有角色 — 先在「档案」里添加';
        }
        let html = '';
        if (showSettings) html += settingsHtml(snap.settings);
        if (tab === 'profile') html += profileHtml({ names: chars, activeChar, profile: activeProfile, snap, remote });
        else if (tab === 'scene') html += sceneTabHtml(snap, snap.activeScene, activeChar);
        else html += reviewTabHtml(ck, snap);
        if (bodyEl) bodyEl.innerHTML = html;
        applyBubbles();
    }

    function syncRules() {
        // 档案协议改由 hub controller 的 beforePrompt 钩子按本回合主持人归属注入；
        // 这里只负责清掉酒馆里可能残留的旧全局扩展提示，避免跨主持回合泄露。
        bridge.setPromptRules('');
    }

    function onPluginPromptChanged() { try { syncRules(); } catch (_) { /* ignore */ } }

    function setHostEnabled(v) {
        hostEnabled = v !== false;
        if (mounted) refresh();
    }

    function syncChrome() {
        if (fabEl) fabEl.style.display = enabled ? '' : 'none';
        if (!enabled && rootEl && rootEl.classList.contains('open')) close();
    }

    function refresh() {
        if (!mounted) return;
        const ck = bridge.chatKey();
        if (ck !== lastChatKey) {
            lastChatKey = ck;
            bubbles.clear();
            actionText = '';
            sceneForm = null; phraseForm = null; tagDraft = null; tagDraftText = '';
            addCharOpen = false; addCharDraft = ''; confirmReset = false; confirmRmChar = '';
            if (actionEl) actionEl.value = '';
            remote = null;
            remoteAt = 0;
            fetchRemote();
        }
        captureDrafts();
        render();
        syncRules();
        syncChrome();
    }

    async function fetchRemote() {
        if (remoteLoading) return;
        remoteLoading = true;
        try {
            const r = await bridge.remoteState();
            remote = r;
            remoteAt = Date.now();
        } catch (_) { remote = null; }
        remoteLoading = false;
        if (rootEl && rootEl.classList.contains('open')) refresh();
    }

    function fetchRemoteIfStale() {
        if (remoteLoading) return;
        if (remote && Date.now() - remoteAt < 60000) return;
        fetchRemote();
    }

    function open() {
        if (!enabled || !rootEl) return;
        rootEl.classList.add('open');
        rootEl.setAttribute('aria-hidden', 'false');
        refresh();
        if (drawerPanel && drawerPanel.clampCurrent) {
            try { drawerPanel.clampCurrent(); } catch (_) { /* ignore */ }
        }
        fetchRemoteIfStale();
        setTimeout(() => { try { drawerEl && drawerEl.focus({ preventScroll: true }); } catch (_) { try { drawerEl.focus(); } catch (__) { /* ignore */ } } }, 30);
    }

    function close() {
        if (!rootEl) return;
        rootEl.classList.remove('open');
        rootEl.setAttribute('aria-hidden', 'true');
    }

    function toggle() {
        if (rootEl && rootEl.classList.contains('open')) close(); else open();
    }

    // ── 操作实现 ────────────────────────────────────────────────────────────
    function curChar() {
        const snap = engine.snapshot(lastChatKey);
        return snap.activeChar || '';
    }

    function curCharSafe() {
        let c = curChar();
        if (!c) {
            const snap = engine.snapshot(lastChatKey);
            const names = mergeCharNames(snap);
            if (names.length) { engine.setActiveChar(lastChatKey, names[0]); c = names[0]; }
        }
        return c;
    }

    function appendAction(text) {
        const piece = String(text || '').trim();
        if (!piece) return;
        const cur = (actionEl ? actionEl.value : actionText).trim();
        actionText = cur ? `${cur}\n${piece}` : piece;
        if (actionEl) {
            actionEl.value = actionText;
            try { actionEl.focus(); } catch (_) { /* ignore */ }
        }
    }

    function doSend() {
        const text = (actionEl ? actionEl.value : actionText).trim();
        if (!text) { toast('先写一句行动，或点「情景 · 意图」里的短语'); return; }
        const composed = engine.composeOutgoing(lastChatKey, text, { withTag: !!(footSyncEl && footSyncEl.checked) });
        const ok = bridge.sendNow(composed.text);
        if (!ok) { toast('找不到酒馆输入框或发送按钮，发送失败'); return; }
        actionText = '';
        if (actionEl) actionEl.value = '';
        toast(composed.tagged ? '已发送（附带档案标签）' : '已发送');
    }

    function doFill() {
        const text = (actionEl ? actionEl.value : actionText).trim();
        if (!text) { toast('先写一句行动'); return; }
        const composed = engine.composeOutgoing(lastChatKey, text, { withTag: !!(footSyncEl && footSyncEl.checked) });
        if (!bridge.fillInput(composed.text)) { toast('找不到酒馆输入框'); return; }
        toast(composed.tagged ? '已填入输入框（含档案标签）' : '已填入输入框');
        close();
    }

    function doExport() {
        try {
            const blob = new Blob([engine.exportJson()], { type: 'application/json' });
            const a = doc.createElement('a');
            const d = new Date();
            a.download = `yyhub-data-${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}.json`;
            a.href = URL.createObjectURL(blob);
            doc.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => { try { URL.revokeObjectURL(a.href); } catch (_) { /* ignore */ } }, 1000);
            toast('已导出 JSON');
        } catch (_) { toast('导出失败'); }
    }

    async function onImportFile(input) {
        const f = input && input.files && input.files[0];
        if (!f) return;
        try {
            const txt = await f.text();
            const r = engine.importJson(txt);
            if (r.ok) { toast('导入成功'); refresh(); }
            else toast('导入失败：' + (r.error || '未知错误'));
        } catch (_) { toast('读取文件失败'); }
        try { input.value = ''; } catch (_) { /* ignore */ }
    }

    function readSceneForm() {
        const out = {};
        for (const k of ['icon', 'title', 'place', 'time', 'atmo', 'start']) {
            const el = $('[data-scene-field="' + k + '"]');
            out[k] = el ? el.value : '';
        }
        return out;
    }

    function readPhraseForm() {
        const out = {};
        for (const k of ['icon', 'label', 'text']) {
            const el = $('[data-phrase-field="' + k + '"]');
            out[k] = el ? el.value : '';
        }
        return out;
    }

    function onFabClick(e) {
        if (e) { try { e.preventDefault(); } catch (_) { /* ignore */ } }
        toggle();
    }

    async function onClick(e) {
        const t = e.target;
        if (!t || !t.closest) return;
        if (t.closest('#yyhub-fab')) { toggle(); return; }
        if (t.closest('#yyhub-backdrop')) { close(); return; }
        const el = t.closest('[data-act]');
        if (!el) return;
        const act = el.getAttribute('data-act');
        const ck = lastChatKey || bridge.chatKey();
        switch (act) {
            case 'close': close(); break;
            case 'settings': showSettings = !showSettings; confirmReset = false; refresh(); break;
            case 'tab': tab = el.getAttribute('data-tab') || 'profile'; showSettings = false; refresh(); break;
            case 'pick-char': engine.setActiveChar(ck, el.getAttribute('data-name')); refresh(); break;
            case 'add-char-open': addCharOpen = true; addCharDraft = ''; refresh(); focusLater('[data-add-char-input]'); break;
            case 'add-char-cancel': addCharOpen = false; addCharDraft = ''; refresh(); break;
            case 'add-char': {
                const inp = $('[data-add-char-input]');
                const name = String((inp && inp.value) || addCharDraft || '').trim();
                if (!name) { toast('先填角色名'); break; }
                engine.ensureChar(ck, name);
                engine.setActiveChar(ck, name);
                addCharOpen = false; addCharDraft = '';
                refresh();
                break;
            }
            case 'rm-char': {
                const name = el.getAttribute('data-name') || '';
                if (confirmRmChar !== name) { confirmRmChar = name; refresh(); break; }
                engine.removeChar(ck, name);
                confirmRmChar = '';
                bubbles.clear();
                refresh();
                break;
            }
            case 'set-stage': {
                engine.setStage(ck, curCharSafe(), Number(el.getAttribute('data-stage')));
                refresh();
                break;
            }
            case 'stage-prev': engine.stepStage(ck, curCharSafe(), -1); refresh(); break;
            case 'stage-next': engine.stepStage(ck, curCharSafe(), 1); refresh(); break;
            case 'stat-step': {
                const key = el.getAttribute('data-stat');
                const step = Number(el.getAttribute('data-step')) || 0;
                const r = engine.stepStat(ck, curCharSafe(), key, step);
                if (r.delta) setBubble('stat:' + key, r.delta);
                refresh();
                break;
            }
            case 'add-tag-open': tagDraft = el.getAttribute('data-kind'); tagDraftText = ''; refresh(); focusLater('[data-tag-input]'); break;
            case 'rm-tag': engine.removeTag(ck, curCharSafe(), el.getAttribute('data-kind'), el.getAttribute('data-text')); refresh(); break;
            case 'pick-scene': engine.toggleScene(ck, el.getAttribute('data-id')); refresh(); break;
            case 'clear-scene': engine.setActiveScene(ck, ''); refresh(); break;
            case 'scene-form-open': sceneForm = { icon: '🎬', title: '', place: '', time: '', atmo: '', start: '' }; refresh(); focusLater('[data-scene-field="title"]'); break;
            case 'scene-form-cancel': sceneForm = null; refresh(); break;
            case 'scene-form-save': {
                const data = readSceneForm();
                if (!String(data.title || '').trim()) { toast('情景得有个标题'); break; }
                engine.saveScene(data);
                sceneForm = null;
                toast('情景已保存');
                refresh();
                break;
            }
            case 'rm-scene': engine.removeScene(el.getAttribute('data-id')); refresh(); break;
            case 'use-phrase': {
                const id = el.getAttribute('data-id');
                const p = engine.phraseList().find(x => x.id === id);
                if (!p) break;
                appendAction(resolveTemplate(p.text, curCharSafe() || ''));
                break;
            }
            case 'phrase-form-open': phraseForm = { icon: '💬', label: '', text: '' }; refresh(); focusLater('[data-phrase-field="label"]'); break;
            case 'phrase-form-cancel': phraseForm = null; refresh(); break;
            case 'phrase-form-save': {
                const data = readPhraseForm();
                if (!String(data.text || '').trim()) { toast('短语得有点内容'); break; }
                engine.addPhrase(data);
                phraseForm = null;
                toast('短语已保存');
                refresh();
                break;
            }
            case 'rm-phrase': engine.removePhrase(el.getAttribute('data-id')); refresh(); break;
            case 'toggle-star': {
                const msg = bridge.getMessageById(el.getAttribute('data-mesid'));
                if (!msg) { toast('找不到这条消息'); break; }
                const r = engine.toggleReview(ck, { mesid: msg.mesid, char: msg.char, text: msg.text });
                toast(r.starred ? '已收藏这条高光' : '已取消收藏');
                refresh();
                break;
            }
            case 'unstar': {
                if (engine.removeReview(ck, el.getAttribute('data-id'))) { toast('已取消收藏'); refresh(); }
                break;
            }
            case 'goto-mesid': {
                const ok = bridge.scrollToMessage(el.getAttribute('data-mesid'));
                if (ok) close(); else toast('在当前聊天里找不到这条消息（可能已被删除）');
                break;
            }
            case 'send': doSend(); break;
            case 'fill': doFill(); break;
            case 'clear-action': actionText = ''; if (actionEl) actionEl.value = ''; break;
            case 'export': doExport(); break;
            case 'reset-drawer-pos':
                if (drawerPanel && drawerPanel.reset) {
                    try { drawerPanel.reset(); } catch (_) { /* ignore */ }
                    toast('已恢复抽屉默认位置与大小');
                }
                break;
            case 'reset-chat':
                if (!confirmReset) { confirmReset = true; refresh(); break; }
                engine.clearChat(ck);
                confirmReset = false;
                bubbles.clear();
                toast('已清空本聊天的档案与收藏');
                refresh();
                break;
            default: break;
        }
    }

    function onInput(e) {
        const t = e.target;
        if (!t || !t.matches) return;
        if (t.id === 'yyhub-action') { actionText = t.value; return; }
        if (t.matches('input[type=range][data-stat]')) {
            const key = t.getAttribute('data-stat');
            const b = bodyEl && bodyEl.querySelector('[data-stat-val="' + key + '"]');
            if (b) b.textContent = t.value;
            const fill = bodyEl && bodyEl.querySelector('.yyhub-stat input[data-stat="' + key + '"]');
            if (fill) fill.style.setProperty('--yyhub-fill', t.value + '%');
        }
    }

    function onChange(e) {
        const t = e.target;
        if (!t || !t.matches) return;
        const ck = lastChatKey || bridge.chatKey();
        if (t.matches('input[type=range][data-stat]')) {
            const key = t.getAttribute('data-stat');
            const val = Number(t.value);
            const snap = engine.snapshot(ck);
            const cur = snap.activeProfile ? snap.activeProfile.stats[key] : 0;
            const r = engine.setStat(ck, curCharSafe(), key, val);
            if (r.delta) {
                setBubble('stat:' + key, r.delta);
                refresh();
            } else if (cur !== r.value) {
                refresh();
            }
            return;
        }
        if (t.matches('[data-note]')) {
            engine.setNote(ck, curCharSafe(), t.value);
            return;
        }
        if (t.matches('[data-camp]')) {
            engine.setCamp(ck, curCharSafe(), t.value);
            refresh();
            return;
        }
        if (t.id === 'yyhub-foot-sync') {
            engine.setSetting('syncToAI', !!t.checked);
            refresh();
            toast(t.checked ? '发送时会附带档案标签' : '发送时不附带档案标签');
            return;
        }
        if (t.matches('[data-set]')) {
            const key = t.getAttribute('data-set');
            const val = t.type === 'checkbox' ? !!t.checked : String(t.value || '');
            engine.setSetting(key, val);
            refresh();
            if (key === 'hideTags' && t.checked) hideTagsNow();
            if (settingsHook) { try { settingsHook(); } catch (_) { /* ignore */ } }
            return;
        }
        if (t.matches('[data-import]')) {
            onImportFile(t);
            return;
        }
    }

    function onKeydown(e) {
        if (e.key === 'Escape') {
            if (rootEl && rootEl.classList.contains('open')) {
                if (showSettings) { showSettings = false; confirmReset = false; refresh(); }
                else close();
                e.preventDefault();
            }
            return;
        }
        const t = e.target;
        if (!t) return;
        if (t.matches && t.matches('[data-tag-input]') && e.key === 'Enter' && !e.isComposing) {
            e.preventDefault();
            const kind = t.getAttribute('data-tag-input');
            const text = t.value;
            if (String(text || '').trim()) {
                engine.addTag(ckOf(), curCharSafe(), kind, text);
                toast('已添加标签');
            }
            tagDraft = null; tagDraftText = '';
            refresh();
            return;
        }
        if (t.matches && t.matches('[data-add-char-input]') && e.key === 'Enter' && !e.isComposing) {
            e.preventDefault();
            const name = String(t.value || '').trim();
            if (name) {
                engine.ensureChar(ckOf(), name);
                engine.setActiveChar(ckOf(), name);
            }
            addCharOpen = false; addCharDraft = '';
            refresh();
            return;
        }
        if (t.id === 'yyhub-action' && e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.isComposing) {
            e.preventDefault();
            doSend();
            return;
        }
        // 抽屉内 Tab 焦点循环
        if (e.key === 'Tab' && drawerEl && rootEl && rootEl.classList.contains('open')) {
            const items = [...drawerEl.querySelectorAll('button, [href], input, textarea, select, [tabindex]:not([tabindex="-1"])')]
                .filter(el => !el.disabled && !el.hidden && el.offsetParent !== null);
            if (!items.length) return;
            const first = items[0];
            const last = items[items.length - 1];
            if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
        }
    }

    function ckOf() { return lastChatKey || bridge.chatKey(); }

    function hideTagsNow() {
        try { bridge.hideSecretTags(); } catch (_) { /* ignore */ }
    }

    // ── 挂载 ────────────────────────────────────────────────────────────────
    function mount() {
        if (mounted) return true;
        if (!doc || !doc.body) return false;
        rootEl = doc.getElementById('yyhub-root');
        fabEl = doc.getElementById('yyhub-fab');
        if (!fabEl) {
            fabEl = doc.createElement('button');
            fabEl.id = 'yyhub-fab';
            fabEl.type = 'button';
            fabEl.title = '秘语 Hub';
            fabEl.setAttribute('aria-label', '打开秘语 Hub');
            fabEl.innerHTML = '<span class="yyhub-fab-glyph">秘</span>';
            doc.body.appendChild(fabEl);
        }
        if (!rootEl) {
            rootEl = doc.createElement('div');
            rootEl.id = 'yyhub-root';
            rootEl.setAttribute('aria-hidden', 'true');
            rootEl.innerHTML = `
              <div id="yyhub-backdrop"></div>
              <aside id="yyhub-drawer" role="dialog" aria-modal="true" aria-label="秘语 Hub" tabindex="-1">
                <header id="yyhub-head">
                  <div class="yyhub-title">秘语 Hub <small id="yyhub-chat-label"></small></div>
                  <div class="yyhub-head-btns">
                    <button type="button" data-act="settings" class="yyhub-icon-btn" title="设置" aria-label="设置">⚙</button>
                    <button type="button" data-act="close" class="yyhub-icon-btn" title="关闭" aria-label="关闭">✕</button>
                  </div>
                </header>
                <nav id="yyhub-tabs" role="tablist">
                  <button type="button" role="tab" data-act="tab" data-tab="profile">档案</button>
                  <button type="button" role="tab" data-act="tab" data-tab="scene">情景 · 意图</button>
                  <button type="button" role="tab" data-act="tab" data-tab="review">回顾</button>
                </nav>
                <div id="yyhub-body"></div>
                <footer id="yyhub-foot">
                  <div class="yyhub-foot-row">
                    <span class="yyhub-foot-who" id="yyhub-foot-who"></span>
                    <label class="yyhub-chk"><input type="checkbox" id="yyhub-foot-sync"> 附带档案标签</label>
                  </div>
                  <textarea id="yyhub-action" rows="2" placeholder="写下你要做的行动（或点「情景 · 意图」里的短语自动填入）"></textarea>
                  <div class="yyhub-foot-btns">
                    <button type="button" class="yyhub-primary" data-act="send" title="写入酒馆输入框并发送（Ctrl+Enter）">发送给 AI</button>
                    <button type="button" data-act="fill" title="只填入酒馆输入框，不自动发送">填入输入框</button>
                    <button type="button" data-act="clear-action">清空</button>
                  </div>
                </footer>
              </aside>`;
            doc.body.appendChild(rootEl);
        }
        bodyEl = doc.getElementById('yyhub-body');
        drawerEl = doc.getElementById('yyhub-drawer');
        tabsEl = doc.getElementById('yyhub-tabs');
        actionEl = doc.getElementById('yyhub-action');
        footSyncEl = doc.getElementById('yyhub-foot-sync');
        footWhoEl = doc.getElementById('yyhub-foot-who');
        chatLabelEl = doc.getElementById('yyhub-chat-label');
        toastEl = doc.getElementById('yyhub-toast');
        if (!toastEl) {
            toastEl = doc.createElement('div');
            toastEl.id = 'yyhub-toast';
            toastEl.setAttribute('role', 'status');
            doc.body.appendChild(toastEl);
        }
        rootEl.addEventListener('click', onClick);
        rootEl.addEventListener('input', onInput);
        rootEl.addEventListener('change', onChange);
        fabEl.addEventListener('click', onFabClick);
        doc.addEventListener('keydown', onKeydown);
        doc.addEventListener('yanyuantai:plugin-prompt-changed', onPluginPromptChanged);
        // 插件窗口支持拖动位置 + 调整大小（悬浮按钮也能拖动，双击复位）
        try {
            fabDrag = makeDraggable(fabEl, fabEl, 'mari.pluginpos.hub.fab', { allowClick: true, ignore: '', keepTransform: true });
            fabDrag.restore();
            fabEl.title = '秘语 Hub（可拖动，双击复位位置）';
            fabEl.addEventListener('dblclick', (ev) => { ev.preventDefault(); fabDrag.reset(); });
        } catch (_) { /* ignore */ }
        try {
            drawerPanel = makeFloatingPanel(drawerEl, 'mari.plugingeo.hub.drawer', { handle: '#yyhub-head', minW: 300, minH: 260 });
            drawerPanel.restore();
        } catch (_) { /* ignore */ }
        mounted = true;
        lastChatKey = bridge.chatKey();
        refresh();
        return true;
    }

    function startObserver() {
        if (observer || !win || typeof win.MutationObserver !== 'function') return;
        const chatEl = doc.getElementById('chat');
        if (!chatEl) return;
        let timer = 0;
        observer = new win.MutationObserver(() => {
            clearTimeout(timer);
            timer = setTimeout(() => {
                if (engine.getSettings().hideTags !== false) hideTagsNow();
            }, 160);
        });
        observer.observe(chatEl, { childList: true, subtree: true });
    }

    function destroy() {
        try {
            doc.removeEventListener('keydown', onKeydown);
            doc.removeEventListener('yanyuantai:plugin-prompt-changed', onPluginPromptChanged);
            if (drawerPanel && drawerPanel.destroy) drawerPanel.destroy();
            if (rootEl) rootEl.removeEventListener('click', onClick);
            if (fabEl) fabEl.removeEventListener('click', onFabClick);
            if (observer) observer.disconnect();
            if (fabEl && fabEl.parentNode) fabEl.parentNode.removeChild(fabEl);
            if (rootEl && rootEl.parentNode) rootEl.parentNode.removeChild(rootEl);
            if (toastEl && toastEl.parentNode) toastEl.parentNode.removeChild(toastEl);
        } catch (_) { /* ignore */ }
        drawerPanel = null;
        fabDrag = null;
        observer = null;
        mounted = false;
    }

    /** AI 回复里解析到状态更新时由 index.js 调用：当前角色的数值显示气泡 + toast 摘要 */
    function flashApplied(applied) {
        if (!applied || !applied.length) return;
        const snap = engine.snapshot(lastChatKey);
        const parts = [];
        for (const a of applied) {
            if (a.char === snap.activeChar) {
                for (const k of Object.keys(a.summary.stats || {})) setBubble('stat:' + k, a.summary.stats[k]);
            }
            parts.push(`${a.char}：${describeSummary(a.summary) || '状态已更新'}`);
        }
        toast('📝 ' + parts.join('；'));
        if (mounted && rootEl && rootEl.classList.contains('open')) refresh();
        else { syncRules(); }
    }

    return {
        mount, destroy, open, close, toggle, refresh, flashApplied, hideTagsNow,
        startObserver, setHostEnabled,
        setSettingsHook: (fn) => { settingsHook = typeof fn === 'function' ? fn : null; },
        isOpen: () => !!(rootEl && rootEl.classList.contains('open')),
        getTab: () => tab,
        // 供外部/测试读取的状态（不参与渲染）
        _debug: () => ({ tab, lastChatKey, enabled, chars, remote, sceneForm, phraseForm }),
    };
}
