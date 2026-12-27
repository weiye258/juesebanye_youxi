// Marinara 创建向导 —— 对齐原版 Marinara Engine 的 "New Chat" 创建流程
// 原版：扮演 5 步（名字&连接 → 预设 → 人格&角色 → 世界书 → 代理）
//       主持 7 步（连接 → 世界 → 队伍 → 目标 → 世界书 → 特性 → GM）
// 酒馆版简化成可执行的核心步骤：模式 → 角色 → 世界 → 规则&目标 → 确认
// 确认后由 index.js 在酒馆里真正建聊天/群聊，并把 Marinara 状态挂上去。

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const MODES = [
    { id: 'roleplay', label: '扮演模式', sub: '色色对戏（主推）', desc: '和角色对戏推进剧情。选多个角色卡自动建群聊同台；带角色追踪（好感 / 欲望 / 衣着 / 内心）、HUD 数值、舞台表情。' },
    { id: 'game', label: '主持模式', sub: '色色主持人', desc: '主持人替你推进剧情：自动生成地图、风险值、倒计时、任务清单，实时显示在界面上。点一下「下一步」就继续走剧情：主持人在有风险时会主动掷骰，每回合结尾给下一步选项。默认轻量主持——不查属性面板，专注叙事和色色追踪。' },
    { id: 'conversation', label: '对话模式', sub: '轻量聊天', desc: '轻量聊天，不注入 Marinara 的分层提示，也没有追踪面板和 HUD。' },
];

const GENRES = ['奇幻', '科幻', '现代都市', '末日废土', '东方玄幻', '悬疑推理', '校园', '历史', '克苏鲁'];
const TONES = ['英雄冒险', '黑暗', '温馨', '喜剧', '悬疑', '宏大史诗', '浪漫'];
const DIFFICULTIES = ['简单', '普通', '困难', '致命'];
const LANGUAGES = ['中文', '英文'];
const HEATS = [
    { id: 'plain', label: '清汤（不涉及）' },
    { id: 'warm', label: '暧昧（擦边/张力）' },
    { id: 'adult', label: '成人向（情色）' },
    { id: 'intense', label: '浓烈（高浓度）' },
];

function opts(list, current) {
    return list.map(v => `<option value="${esc(v)}" ${v === current ? 'selected' : ''}>${esc(v)}</option>`).join('');
}

function heatOpts(current) {
    return HEATS.map(h => `<option value="${esc(h.id)}" ${h.id === current ? 'selected' : ''}>${esc(h.label)}</option>`).join('');
}

const HEAT_LABEL = { plain: '清汤', warm: '暧昧', adult: '成人向', intense: '浓烈' };

// Marinara 原版 setup JSON 的字段读取（hudWidgets/campaignPlan 在 blueprint 下；兼容扁平写法）。
function genParts(data) {
    const d = (data && typeof data === 'object') ? data : {};
    const bp = (d.blueprint && typeof d.blueprint === 'object' && !Array.isArray(d.blueprint)) ? d.blueprint : {};
    const plan = (bp.campaignPlan && typeof bp.campaignPlan === 'object') ? bp.campaignPlan
        : ((d.campaignPlan && typeof d.campaignPlan === 'object') ? d.campaignPlan : {});
    const regions = (d.startingMap && Array.isArray(d.startingMap.regions)) ? d.startingMap.regions : [];
    const widgetList = Array.isArray(d.hudWidgets) ? d.hudWidgets : (Array.isArray(bp.hudWidgets) ? bp.hudWidgets : []);
    const quests = Array.isArray(d.quests) ? d.quests : (Array.isArray(plan.questSeeds) ? plan.questSeeds : []);
    const clocks = Array.isArray(d.pressureClocks) ? d.pressureClocks : (Array.isArray(plan.pressureClocks) ? plan.pressureClocks : []);
    const npcs = Array.isArray(d.startingNpcs) ? d.startingNpcs : [];
    const factions = Array.isArray(d.factions) ? d.factions : (Array.isArray(plan.factions) ? plan.factions : []);
    const questTitle = q => (typeof q === 'string' ? q : ((q && (q.title || q.text)) || ''));
    const widgetLabel = w => (w ? `${w.icon || ''}${w.label || w.id || ''}` : '');
    return { regions, widgets: widgetList, quests, clocks, npcs, factions, bp, plan, questTitle, widgetLabel };
}

// 用户自定义 HUD 控件（Marinara 的 customHudWidgets）：按已选角色生成一份可直接改的模板。
function buildCustomHudTemplate(picked, playerName) {
    const player = playerName || '你';
    const stats = [{ name: player, value: 50 }, ...picked.map(c => ({ name: c.name, value: 50 }))];
    return [
        { id: 'bond', type: 'stat_block', label: '默契值', icon: '💗', position: 'hud_left', accent: '#e05a8a', config: { stats, valueHints: { stage: '陌生 | 暧昧 | 亲近' } } },
        { id: 'timer', type: 'timer', label: '下次转头倒计时', icon: '⏳', position: 'hud_left', accent: '#f59e0b', config: { seconds: 0, running: false } },
        { id: 'risk', type: 'gauge', label: '暴露风险值', icon: '⚠️', position: 'hud_right', accent: '#ef4444', config: { startingValue: 10, value: 10, max: 100, dangerBelow: 20 } },
        { id: 'clues', type: 'list', label: '线索', icon: '📜', position: 'hud_right', accent: '#a78bfa', config: { items: [] } },
    ];
}

function parseCustomHud(text) {
    const raw = String(text || '').trim();
    if (!raw) return { ok: false, error: '自定义 HUD 内容为空' };
    try {
        const arr = JSON.parse(raw);
        if (!Array.isArray(arr) || !arr.length) return { ok: false, error: '自定义 HUD 必须是非空 JSON 数组' };
        for (const w of arr) {
            if (!w || typeof w !== 'object' || !w.id || !w.type) return { ok: false, error: '每个控件都需要 id 和 type' };
        }
        return { ok: true, widgets: arr.slice(0, 12) };
    } catch (err) {
        return { ok: false, error: '自定义 HUD JSON 解析失败：' + err.message };
    }
}

export function createWizard({ getCharacters, getRulesets, onCreate, onPolishWorld, onGenerateWorld, onOpenPresets, toast }) {
    let overlay = null;
    let el = {};
    let state = null;
    let chars = [];
    let charsReady = false;
    let busy = false;
    let polishing = false;
    let generating = false;

    // 向导卡片可拖动：按住标题栏拖到任意位置，位置记在 localStorage；横竖屏/窗口变化自动夹回屏幕内
    const WIZ_POS_KEY = 'marinara_wizard_pos';
    let wizCard = null;
    let wizHead = null;
    let wizDrag = null;
    let wizOff = { x: 0, y: 0 };
    function clampWizOffset(dx, dy) {
        if (!wizCard) return { x: dx, y: dy };
        const rect = wizCard.getBoundingClientRect();
        const vw = window.innerWidth || document.documentElement.clientWidth || 400;
        const vh = window.innerHeight || document.documentElement.clientHeight || 700;
        const baseLeft = rect.left - wizOff.x;
        const baseTop = rect.top - wizOff.y;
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
        if (!wizCard) return;
        const p = clampWizOffset(dx, dy);
        wizOff = p;
        wizCard.style.transform = `translate(${Math.round(p.x)}px, ${Math.round(p.y)}px)`;
        if (save) { try { localStorage.setItem(WIZ_POS_KEY, JSON.stringify(p)); } catch (_) { /* ignore */ } }
    }
    function restoreWizOffset() {
        if (!wizCard) return;
        try {
            const saved = JSON.parse(localStorage.getItem(WIZ_POS_KEY) || 'null');
            if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
                wizOff = { x: saved.x, y: saved.y };
                applyWizOffset(saved.x, saved.y, false);
            }
        } catch (_) { /* ignore */ }
    }

    function build() {
        overlay = document.createElement('div');
        overlay.id = 'mari-wizard';
        overlay.hidden = true;
        overlay.innerHTML = `
            <div class="mari-wiz-card" role="dialog" aria-label="新建 Marinara 会话">
                <div class="mari-wiz-head">
                    <div>
                        <div class="mari-wiz-title">新建 Marinara 会话</div>
                        <div class="mari-wiz-sub" id="mari-wiz-sub"></div>
                    </div>
                    <div class="mari-wiz-head-btns">
                        <button type="button" class="mari-wiz-presets-btn" data-wiz="presets" title="建世界之前就能改发给模型的大段提示词：世界生成、主持规则、尺度准则、台词格式等；默认中文，可改可恢复">🎛 提示词预设</button>
                        <button type="button" class="mari-wiz-x" data-wiz="close" title="关闭">✕</button>
                    </div>
                </div>
                <div class="mari-wiz-steps" id="mari-wiz-steps"></div>
                <div class="mari-wiz-body" id="mari-wiz-body"></div>
                <div class="mari-wiz-foot">
                    <button type="button" data-wiz="prev">上一步</button>
                    <span class="mari-wiz-err" id="mari-wiz-err"></span>
                    <span class="mari-wiz-spacer"></span>
                    <button type="button" data-wiz="cancel">取消</button>
                    <button type="button" data-wiz="next" class="primary">下一步</button>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);
        el = {
            sub: overlay.querySelector('#mari-wiz-sub'),
            steps: overlay.querySelector('#mari-wiz-steps'),
            body: overlay.querySelector('#mari-wiz-body'),
            err: overlay.querySelector('#mari-wiz-err'),
            prev: overlay.querySelector('[data-wiz="prev"]'),
            next: overlay.querySelector('[data-wiz="next"]'),
        };

        // 标题栏拖动整张向导卡片（按钮区域不触发拖动）
        wizCard = overlay.querySelector('.mari-wiz-card');
        wizHead = overlay.querySelector('.mari-wiz-head');
        wizOff = { x: 0, y: 0 };
        wizHead.addEventListener('pointerdown', e => {
            if (e.target.closest('button')) return;
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            wizDrag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: wizOff.x, oy: wizOff.y, moved: false };
            try { wizHead.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
        });
        wizHead.addEventListener('pointermove', e => {
            if (!wizDrag || e.pointerId !== wizDrag.id) return;
            const dx = e.clientX - wizDrag.sx;
            const dy = e.clientY - wizDrag.sy;
            if (!wizDrag.moved && Math.hypot(dx, dy) < 5) return;
            wizDrag.moved = true;
            applyWizOffset(wizDrag.ox + dx, wizDrag.oy + dy, false);
            if (e.cancelable) e.preventDefault();
        });
        const endWizDrag = e => {
            if (!wizDrag || (e && e.pointerId !== wizDrag.id)) return;
            const moved = wizDrag.moved;
            try { wizHead.releasePointerCapture(wizDrag.id); } catch (_) { /* ignore */ }
            wizDrag = null;
            if (moved) applyWizOffset(wizOff.x, wizOff.y, true);
        };
        wizHead.addEventListener('pointerup', endWizDrag);
        wizHead.addEventListener('pointercancel', endWizDrag);
        window.addEventListener('resize', () => {
            if (overlay && !overlay.hidden && (wizOff.x || wizOff.y)) applyWizOffset(wizOff.x, wizOff.y, false);
        });

        overlay.addEventListener('click', async e => {
            if (e.target === overlay) { close(); return; }
            const modeBtn = e.target.closest('[data-wiz-mode]');
            if (modeBtn) { state.mode = modeBtn.dataset.wizMode; render(); return; }
            const charBtn = e.target.closest('[data-wiz-char]');
            if (charBtn) { toggleChar(charBtn.dataset.wizChar); render(); return; }
            const t = e.target.closest('[data-wiz]');
            if (!t) return;
            const act = t.dataset.wiz;
            if (act === 'close' || act === 'cancel') close();
            else if (act === 'polish') await polishWorld();
            else if (act === 'genworld') await generateWorld();
            else if (act === 'hud-template') {
                const picked = chars.filter(c => state.avatars.includes(c.avatar));
                state.customHudText = JSON.stringify(buildCustomHudTemplate(picked, state.playerName.trim()), null, 2);
                state.customHud = true;
                render();
            }
            else if (act === 'presets') { if (onOpenPresets) onOpenPresets(); }
            else if (act === 'prev') { if (state.step > 0 && !busy && !polishing && !generating) { state.step--; render(); } }
            else if (act === 'next') await next();
        });

        const onInput = e => {
            const k = e.target && e.target.dataset && e.target.dataset.wizField;
            if (k && state) state[k] = e.target.value;
        };
        overlay.addEventListener('input', onInput);
        overlay.addEventListener('change', onInput);
        overlay.addEventListener('change', e => {
            const k = e.target && e.target.dataset && e.target.dataset.wizCheck;
            if (!k || !state) return;
            state[k] = !!e.target.checked;
            // 勾选「自定义 HUD」要立刻露出模板按钮和 JSON 输入框；其它开关也要刷新提示文案
            if (k === 'customHud' || k === 'autoGenWorld') render();
        });
    }

    function toggleChar(avatar) {
        const i = state.avatars.indexOf(avatar);
        if (i >= 0) state.avatars.splice(i, 1);
        else state.avatars.push(avatar);
    }

    function steps() {
        const list = [{ key: 'mode', label: '模式' }, { key: 'basics', label: '角色' }];
        if (state.mode !== 'conversation') list.push({ key: 'world', label: '世界' });
        if (state.mode === 'game') list.push({ key: 'gm', label: '规则 & 目标' });
        list.push({ key: 'confirm', label: '确认' });
        return list;
    }

    function open() {
        if (!overlay) build();
        chars = [];
        charsReady = false;
        state = {
            step: 0, mode: 'roleplay', name: '', avatars: [], playerName: '',
            worldName: '', genre: '奇幻', tone: '英雄冒险', difficulty: '普通', language: '中文',
            overview: '', goals: '', rulesetId: ((getRulesets() || [])[0] || {}).id || '',
            heat: 'adult', extra: '', polishMsg: '', polishErr: '', genMsg: '', genErr: '',
            worldgen: null, diceEnabled: false, autoGenWorld: true,
            customHud: false, customHudText: '',
        };
        busy = false;
        polishing = false;
        generating = false;
        overlay.hidden = false;
        render();
        requestAnimationFrame(() => { try { restoreWizOffset(); } catch (_) { /* ignore */ } });
        // 角色卡可能是异步加载的（刚进酒馆时），拿到后再补渲染一次
        Promise.resolve()
            .then(() => getCharacters())
            .then(list => {
                const next = (list || []).filter(c => c && c.name && c.avatar);
                charsReady = true;
                if (!overlay || overlay.hidden || !state) return;
                chars = next;
                // 角色列表变化时保留已选中的 avatar（仍存在的）
                state.avatars = state.avatars.filter(a => next.some(c => c.avatar === a));
                render();
            })
            .catch(() => { charsReady = true; if (state) render(); });
    }

    function close() {
        if (busy || polishing || generating) return;
        if (overlay) overlay.hidden = true;
    }

    // 「一键生成完整世界」：对齐 Marinara 世界生成——概述 + 地图 + NPC + HUD 控件 + 时钟 + 任务
    async function generateWorld() {
        if (polishing || busy || generating || !state) return;
        if (typeof onGenerateWorld !== 'function') {
            state.genErr = '生成失败：未接入模型的生成接口';
            render();
            return;
        }
        generating = true;
        state.genErr = '';
        state.genMsg = '';
        let customHudWidgets;
        if (state.customHud) {
            const parsed = parseCustomHud(state.customHudText);
            if (!parsed.ok) {
                state.genErr = parsed.error;
                generating = false;
                render();
                return;
            }
            customHudWidgets = parsed.widgets;
        }
        render();
        try {
            const data = await onGenerateWorld({
                worldName: state.worldName.trim(),
                genre: (state.genre || '').trim(),
                tone: state.tone,
                difficulty: state.difficulty,
                language: state.language,
                overview: state.overview.trim(),
                heat: state.heat,
                extra: state.extra.trim(),
                playerName: state.playerName.trim(),
                avatars: state.avatars.slice(),
                customHudWidgets,
            });
            state.worldgen = data;
            if (!state.worldName.trim()) {
                const autoName = data.worldName || data.name || (data.startingMap && data.startingMap.name) || '';
                if (autoName) state.worldName = String(autoName).slice(0, 80);
            }
            if (data.worldOverview) state.overview = String(data.worldOverview).slice(0, 4000);
            const gp = genParts(data);
            state.genMsg = `已按 Marinara 原版流程生成：地图 ${gp.regions.length} 个地点（${gp.regions.slice(0, 6).map(r => r.name).join('、')}）· 开局人物 ${gp.npcs.length} 个 · HUD 控件 ${gp.widgets.length} 个（${gp.widgets.map(gp.widgetLabel).join('、')}）· 任务 ${gp.quests.length} 条 · 压力时钟 ${gp.clocks.length} 个 · 势力 ${gp.factions.length} 个。世界概述已填入，创建后自动生效。`;
        } catch (err) {
            state.genErr = '生成失败：' + (err && err.message ? err.message : String(err));
        } finally {
            generating = false;
            render();
        }
    }

    // 「AI 润色世界观」：把草稿扩写成一份围绕暧昧/亲密张力写就的世界概述。
    async function polishWorld() {
        if (polishing || busy || !state) return;
        if (typeof onPolishWorld !== 'function') {
            state.polishErr = '润色失败：未接入模型的生成接口';
            render();
            return;
        }
        polishing = true;
        state.polishErr = '';
        state.polishMsg = '';
        render();
        try {
            const text = await onPolishWorld({
                worldName: state.worldName.trim(),
                genre: (state.genre || '').trim(),
                tone: state.tone,
                difficulty: state.difficulty,
                language: state.language,
                overview: state.overview.trim(),
                heat: state.heat,
                extra: state.extra.trim(),
                playerName: state.playerName.trim(),
                avatars: state.avatars.slice(),
            });
            const clean = String(text || '').trim();
            if (!clean) throw new Error('模型没有返回内容');
            state.overview = clean.slice(0, 4000);
            state.polishMsg = '已润色并填入上面的「世界概述」。可再点一次换一版，也可以直接手改。';
        } catch (err) {
            state.polishErr = '润色失败：' + (err && err.message ? err.message : String(err));
        } finally {
            polishing = false;
            render();
        }
    }

    function setErr(msg) {
        if (el.err) el.err.textContent = msg || '';
    }

    function render() {
        if (!overlay || !state) return;
        const st = steps();
        if (state.step >= st.length) state.step = st.length - 1;
        el.steps.innerHTML = st.map((s, i) =>
            `<span class="mari-wiz-step ${i === state.step ? 'on' : ''} ${i < state.step ? 'done' : ''}">${i + 1}. ${esc(s.label)}</span>`
        ).join('');
        el.sub.textContent = `第 ${state.step + 1} / ${st.length} 步 · ${st[state.step].label}`;
        el.body.innerHTML = renderStep(st[state.step].key);
        el.prev.disabled = state.step === 0 || busy || generating;
        el.next.textContent = state.step === st.length - 1 ? '创建并开局' : '下一步';
        el.next.disabled = busy || generating;
        setErr('');
    }

    function renderStep(key) {
        if (key === 'mode') {
            return `
                <div class="mari-wiz-modes">
                    ${MODES.map(m => `<button type="button" class="mari-wiz-mode ${state.mode === m.id ? 'on' : ''}" data-wiz-mode="${m.id}">
                        <b>${esc(m.label)}</b><i>${esc(m.sub)}</i><p>${esc(m.desc)}</p>
                    </button>`).join('')}
                </div>
                <div class="mari-wiz-hint">选一种模式，点「下一步」继续。</div>`;
        }
        if (key === 'basics') {
            const list = chars.map(c => `<button type="button" class="mari-wiz-char ${state.avatars.includes(c.avatar) ? 'on' : ''}" data-wiz-char="${esc(c.avatar)}">
                ${c.thumb ? `<span class="mari-wiz-avatar" style="background-image:url('${esc(c.thumb)}')"></span>` : '<span class="mari-wiz-avatar"></span>'}
                <span class="mari-wiz-char-name">${esc(c.name)}</span>
            </button>`).join('');
            const selInfo = state.avatars.length
                ? `已选 ${state.avatars.length} 个${state.avatars.length > 1 ? ' → 将自动创建群聊（多角色同台）' : ' → 单角色聊天'}`
                : '选 1 个 = 单角色聊天；选多个 = 自动创建群聊';
            return `
                <label class="mari-wiz-field">会话名字
                    <input type="text" data-wiz-field="name" value="${esc(state.name)}" placeholder="留空就用角色名命名">
                </label>
                <label class="mari-wiz-field">你的名字（玩家 / 人格）
                    <input type="text" data-wiz-field="playerName" value="${esc(state.playerName)}" placeholder="例如：旅人（可留空）">
                </label>
                <div class="mari-wiz-label">选择角色卡 <span>${esc(selInfo)}</span></div>
                <div class="mari-wiz-chars">${list || `<div class="mari-wiz-hint">${charsReady ? '酒馆里还没有角色卡。先去「角色管理」创建或导入一个角色，再回来新建。' : '正在读取角色卡列表…'}</div>`}</div>`;
        }
        if (key === 'world') {
            return `
                <div class="mari-wiz-grid2">
                    <label class="mari-wiz-field">世界名字
                        <input type="text" data-wiz-field="worldName" value="${esc(state.worldName)}" placeholder="可留空，默认与会话同名">
                    </label>
                    <label class="mari-wiz-field">题材
                        <input type="text" list="mari-wiz-genres" data-wiz-field="genre" value="${esc(state.genre)}">
                        <datalist id="mari-wiz-genres">${GENRES.map(g => `<option value="${esc(g)}"></option>`).join('')}</datalist>
                    </label>
                    <label class="mari-wiz-field">基调
                        <select data-wiz-field="tone">${opts(TONES, state.tone)}</select>
                    </label>
                    <label class="mari-wiz-field">难度
                        <select data-wiz-field="difficulty">${opts(DIFFICULTIES, state.difficulty)}</select>
                    </label>
                    <label class="mari-wiz-field">语言
                        <select data-wiz-field="language">${opts(LANGUAGES, state.language)}</select>
                    </label>
                </div>
                <label class="mari-wiz-field">世界概述（世界观设定，给主持人 / 角色参考，可留空）
                    <textarea rows="4" data-wiz-field="overview" placeholder="这个世界是什么样的… 也可以只写一两句草稿，点下面的「智能润色世界观」让它扩写。">${esc(state.overview)}</textarea>
                </label>
                <div class="mari-wiz-polish">
                    <div class="mari-wiz-polish-row">
                        <label class="mari-wiz-polish-heat">色色尺度
                            <select data-wiz-field="heat">${heatOpts(state.heat)}</select>
                        </label>
                        <input type="text" class="mari-wiz-polish-extra" data-wiz-field="extra" value="${esc(state.extra)}" placeholder="补充：想要的关系 / 氛围 / 癖好（可选）">
                        <button type="button" class="mari-wiz-polish-btn" data-wiz="genworld" ${generating ? 'disabled' : ''}>${generating ? '✦ 生成中…' : '✨ 一键生成完整世界'}</button>
                        <button type="button" class="mari-wiz-polish-btn ghost" data-wiz="polish" ${polishing ? 'disabled' : ''}>${polishing ? '✦ 润色中…' : '润色概述'}</button>
                    </div>
                    <div class="mari-wiz-hint">「一键生成完整世界」用的是 Marinara 原版世界生成提示词 + 原版 JSON 结构：世界概述、主线暗线、反转、地图（3~6 个地点）、开局 NPC、角色卡、队伍个人弧线、势力 / 压力时钟 / 任务种子、HUD 控件（左下 / 右侧数值）一次生成好。主持模式下，点「创建并开局」时如果还没生成，会自动先跑这一步（可在确认页关掉）。</div>
                    <div class="mari-wiz-hint">🎛 生成之前想改世界生成 / 主持规则 / 尺度准则 / 台词格式这些发给模型的大段提示词：点右上角「提示词预设」，随时可改、可恢复默认，改完立刻生效。</div>
                    ${state.genErr ? `<div class="mari-wiz-polish-err">${esc(state.genErr)}</div>` : ''}
                    ${state.genMsg ? `<div class="mari-wiz-polish-msg">${esc(state.genMsg)}</div>` : ''}
                    ${state.polishErr ? `<div class="mari-wiz-polish-err">${esc(state.polishErr)}</div>` : ''}
                    ${state.polishMsg ? `<div class="mari-wiz-polish-msg">${esc(state.polishMsg)}</div>` : ''}
                </div>
                <div class="mari-wiz-polish">
                    <label class="mari-wiz-field"><input type="checkbox" data-wiz-check="customHud" ${state.customHud ? 'checked' : ''}> 我自己定 HUD 控件（勾上后不用 AI 设计，用下面的 JSON 当开局控件；对应 Marinara 的「Custom HUD」）</label>
                    ${state.customHud ? `
                        <div class="mari-wiz-polish-row">
                            <button type="button" class="mari-wiz-polish-btn ghost" data-wiz="hud-template">按已选角色生成一份模板</button>
                        </div>
                        <textarea rows="10" class="mari-wiz-hud-json" data-wiz-field="customHudText" spellcheck="false" placeholder='[{"id":"bond","type":"stat_block","label":"默契值","icon":"💗","position":"hud_left","config":{"stats":[{"name":"你","value":50}]}}]'>${esc(state.customHudText)}</textarea>
                        <div class="mari-wiz-hint">可用 type：progress_bar / gauge / relationship_meter / counter / stat_block / list / inventory_grid / timer。生成后还能在 HUD 上点 ✎ 直接改。创建后也可以随时在面板「设置 → HUD 控件」里勾选要显示哪些、点「＋ 新增控件」自己加（不用写 JSON，存档都会保留）。</div>
                    ` : ''}
                </div>`;
        }
        if (key === 'gm') {
            const rs = (getRulesets() || []).map(r => `<option value="${esc(r.id)}" ${state.rulesetId === r.id ? 'selected' : ''}>${esc(r.name)}${r.builtin ? '（内置）' : ''}</option>`).join('');
            return `
                <label class="mari-wiz-field">主持人目标 / 风格（告诉主持人你想玩什么，可留空）
                    <textarea rows="4" data-wiz-field="goals" placeholder="例如：慢热推拉、多写身体接触与心理活动、围绕角色之间的暧昧张力展开，不要写复杂战斗。">${esc(state.goals)}</textarea>
                </label>
                <label class="mari-wiz-field"><input type="checkbox" data-wiz-check="diceEnabled" ${state.diceEnabled ? 'checked' : ''}> 启用完整骰子检定与属性面板（进阶，默认关闭）</label>
                <div class="mari-wiz-hint">默认是轻量主持：不查属性表、不显示角色属性面板，但主持人遇到有风险 / 不确定的行动会主动叫骰（d20 对 DC，骰面直接写在消息末尾），每回合结尾给「下一步」选项按钮。打开下面的开关才启用到属性 / 技能 / 背包 / 规则集的完整检定。</div>
                <label class="mari-wiz-field">规则集（仅在开启骰子时生效）
                    <select data-wiz-field="rulesetId">${rs || '<option value="">Marinara d20 核心规则</option>'}</select>
                </label>`;
        }
        // confirm
        const sel = chars.filter(c => state.avatars.includes(c.avatar)).map(c => c.name);
        const modeInfo = MODES.find(m => m.id === state.mode) || MODES[0];
        const rows = [
            ['模式', `${modeInfo.label}（${modeInfo.sub}）`],
            ['会话名字', state.name.trim() || `${sel.join('、')} · ${state.mode === 'game' ? '冒险' : state.mode === 'roleplay' ? '扮演' : '对话'}`],
            ['角色卡', sel.length ? `${sel.join('、')}（${sel.length > 1 ? '将创建群聊' : '单角色聊天'}）` : '（未选）'],
            ['你的名字', state.playerName.trim() || '（未填）'],
        ];
        if (state.mode !== 'conversation') {
            rows.push(['世界', `${state.worldName.trim() || '（同名）'} · ${state.genre} · ${state.tone} · ${state.difficulty} · ${state.language}`]);
            rows.push(['色色尺度', HEAT_LABEL[state.heat] || state.heat]);
            if (state.overview.trim()) rows.push(['世界概述', state.overview.trim()]);
            if (state.worldgen) {
                const gp = genParts(state.worldgen);
                rows.push(['世界蓝图', `地图 ${gp.regions.length} 地点（${gp.regions.map(r => r.name).join('、')}）`]);
                rows.push(['开局人物', gp.npcs.length ? gp.npcs.map(n => `${n.name}${n.role ? `(${n.role})` : ''}`).join('、') : '无']);
                rows.push(['HUD 控件', gp.widgets.length ? gp.widgets.map(gp.widgetLabel).join('、') : '无']);
                rows.push(['任务 / 时钟', `任务 ${gp.quests.length} 条（${gp.quests.map(gp.questTitle).join('、') || '无'}）· 压力时钟 ${gp.clocks.length} 个`]);
                rows.push(['暗线 / 势力', `主线弧 ${state.worldgen.storyArc ? '有' : '无'} · 反转 ${(state.worldgen.plotTwists || []).length} 条 · 势力 ${gp.factions.length} 个 · 队伍弧线 ${(state.worldgen.partyArcs || []).length} 条`]);
            }
            if (state.customHud) {
                const ph = parseCustomHud(state.customHudText);
                rows.push(['自定义 HUD', ph.ok ? `${ph.widgets.length} 个：${ph.widgets.map(w => `${w.icon || ''}${w.label || w.id}`).join('、')}` : `格式有误：${ph.error}`]);
            }
        }
        if (state.mode === 'game') {
            rows.push(['主持方式', state.diceEnabled ? '完整骰子 / 属性（进阶）' : '轻量主持（主动掷骰 + 每回合下一步选项）']);
            if (state.diceEnabled) {
                const rs = (getRulesets() || []).find(r => r.id === state.rulesetId);
                rows.push(['规则集', rs ? rs.name : (state.rulesetId || '默认 d20 核心规则')]);
            }
            if (state.goals.trim()) rows.push(['主持人目标', state.goals.trim()]);
        }
        return `
            <div class="mari-wiz-summary">
                ${rows.map(([k, v]) => `<div class="mari-wiz-row"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}
            </div>
            ${state.mode === 'game' && !state.worldgen ? `<label class="mari-wiz-field"><input type="checkbox" data-wiz-check="autoGenWorld" ${state.autoGenWorld ? 'checked' : ''}> 创建时自动生成世界蓝图（Marinara 原版流程：地图 / HUD 控件 / 任务 / 时钟 / NPC）</label>` : ''}
            <div class="mari-wiz-hint">点右下角「创建并开局」，会在酒馆里${sel.length > 1 ? '新建一个群聊并打开' : '为这个角色新建聊天并打开'}，同时把 Marinara 的 ${esc(modeInfo.label)}状态挂上去。${state.mode === 'game' && !state.worldgen && state.autoGenWorld ? '创建前会先调用酒馆当前模型生成世界蓝图，需要等几十秒。' : ''}</div>`;
    }

    async function next() {
        if (busy || polishing || generating || !state) return;
        const st = steps();
        const cur = st[state.step].key;
        if (cur === 'basics' && !state.avatars.length) { setErr('至少勾选一个角色卡'); return; }
        if (cur === 'world' && state.mode !== 'conversation' && state.customHud) {
            const ph = parseCustomHud(state.customHudText);
            if (!ph.ok) { setErr(ph.error); return; }
        }
        if (state.step < st.length - 1) { state.step++; render(); return; }
        // 主持模式：还没生成世界蓝图时，先自动按 Marinara 原版流程生成一次（失败就停在这里，方便重试）。
        if (state.mode === 'game' && !state.worldgen && state.autoGenWorld) {
            el.next.disabled = true;
            el.next.textContent = '正在生成世界蓝图…';
            setErr('');
            await generateWorld();
            if (!state.worldgen) {
                el.next.disabled = false;
                el.next.textContent = '创建并开局';
                setErr('自动生成世界蓝图失败（见「世界」步骤里的错误信息）。再点一次「创建并开局」可重试；也可以取消勾选上面的自动生成，直接创建后在「世界」面板里补生成。');
                return;
            }
        }
        // submit
        busy = true;
        el.next.disabled = true;
        el.next.textContent = '创建中…';
        setErr('');
        try {
            const payload = buildPayload();
            await onCreate(payload);
            busy = false;
            if (overlay) overlay.hidden = true;
            toast && toast('Marinara 会话已创建');
        } catch (err) {
            busy = false;
            el.next.disabled = false;
            el.next.textContent = '创建并开局';
            setErr(err && err.message ? err.message : String(err));
        }
    }

    function buildPayload() {
        const sel = chars.filter(c => state.avatars.includes(c.avatar));
        const mode = state.mode;
        const autoName = `${sel.map(c => c.name).join('、')} · ${mode === 'game' ? '冒险' : mode === 'roleplay' ? '扮演' : '对话'}`;
        const name = state.name.trim() || autoName;
        const world = {
            name: state.worldName.trim() || name,
            genre: (state.genre || '').trim() || '奇幻',
            tone: state.tone,
            difficulty: state.difficulty,
            language: state.language,
            heat: state.heat,
            rating: (state.heat === 'adult' || state.heat === 'intense') ? 'nsfw' : 'sfw',
            overview: state.overview.trim(),
        };
        const gen = state.worldgen;
        if (gen) {
            // 原样带上 Marinara 原版 setup JSON 字段（服务端 initWorld 原生识别 blueprint / startingMap / startingNpcs 等）。
            const nativeKeys = ['storyArc', 'plotTwists', 'startingMap', 'startingNpcs', 'partyArcs', 'characterCards', 'artStylePrompt', 'blueprint', 'hudWidgets', 'pressureClocks', 'quests', 'factions'];
            for (const k of nativeKeys) {
                if (gen[k] !== undefined) world[k] = gen[k];
            }
            if (!state.worldName.trim() && (gen.worldName || gen.name)) world.name = String(gen.worldName || gen.name).slice(0, 120);
            if (!world.overview && gen.worldOverview) world.overview = String(gen.worldOverview).slice(0, 4000);
        }
        if (state.customHud) {
            const ph = parseCustomHud(state.customHudText);
            if (ph.ok) world.hudWidgets = ph.widgets;
        }
        return {
            mode,
            name,
            avatars: sel.map(c => c.avatar),
            characters: sel.map(c => ({ avatar: c.avatar, name: c.name })),
            playerName: state.playerName.trim(),
            world,
            goals: state.goals.trim(),
            rulesetId: state.rulesetId,
            diceEnabled: !!state.diceEnabled,
        };
    }

    return { open, close };
}
