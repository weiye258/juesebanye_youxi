// Marinara 创建向导 —— 对齐原版 Marinara Engine 的 "New Chat" 创建流程
// 原版：扮演 5 步（名字&连接 → 预设 → 人格&角色 → 世界书 → 代理）
//       主持 7 步（连接 → 世界 → 队伍 → 目标 → 世界书 → 特性 → GM）
// 酒馆版简化成可执行的核心步骤：模式 → 角色 → 世界 → 规则&目标 → 确认
// 确认后由 index.js 在酒馆里真正建聊天/群聊，并把 Marinara 状态挂上去。

import { parseScheduleConfig, resolveScheduleCharactersForState } from './schedule.js';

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
        { id: 'bond', type: 'stat_block', label: '默契值', icon: '💗', position: 'hud_left', accent: '#e05a8a', prompt: '角色间默契 / 好感的统一数值块：每次亲密互动、配合或冲突后，按剧情给相关角色 ±1~10；玩家做出试探或越界举动时重点更新，用 [widget: bond, stat: "名字", value: 新值] 写回。', config: { stats, valueHints: { stage: '陌生 | 暧昧 | 亲近' } } },
        { id: 'timer', type: 'timer', label: '下次转头倒计时', icon: '⏳', position: 'hud_left', accent: '#f59e0b', prompt: '被打断 / 被撞见的倒计时：剧情进入易暴露场景或有人靠近时，用 [widget: timer, running: true, seconds: N] 开始或重置；归零代表对方到来或撞破，立刻演后果并重置或停下；暂时安全时用 running: false 暂停。', config: { seconds: 0, running: false } },
        { id: 'risk', type: 'gauge', label: '暴露风险值', icon: '⚠️', position: 'hud_right', accent: '#ef4444', prompt: '暴露 / 失控风险仪表：每次冒险举动、发出声响、逗留或脱身成功按尺度 ±5~20；低于 20 只是紧张，接近或超过 80 时本回合必须写出迫近的危机。', config: { startingValue: 10, value: 10, max: 100, dangerBelow: 20 } },
        { id: 'clues', type: 'list', label: '线索', icon: '📜', position: 'hud_right', accent: '#a78bfa', prompt: '当前剧情线索清单：发现新线索或把线索关联起来时 add 简短条目，线索被证伪或查清后 remove；最多保留 5 条，优先换掉已经用完的旧线索。', config: { items: [] } },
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

export function createWizard({ getCharacters, getRulesets, onCreate, onPolishWorld, onGenerateWorld, onOpenPresets, getPresetWidgets, savePresetWidgets, onOpenPresetWidgets, toast }) {
    let overlay = null;
    let el = {};
    let state = null;
    let chars = [];
    let charsReady = false;
    let busy = false;
    let polishing = false;
    let generating = false;
    let presetSaveTimer = null;

    function readPresetWidgets() {
        let raw = [];
        try { raw = typeof getPresetWidgets === 'function' ? getPresetWidgets() : []; } catch (_) { raw = []; }
        if (!Array.isArray(raw)) raw = [];
        return raw.map((w, i) => {
            if (!w || typeof w !== 'object') return null;
            const copy = JSON.parse(JSON.stringify(w));
            copy.id = String(copy.id || `preset_${i + 1}`);
            copy.enabled = false; // 每次打开向导都默认不勾选：这次创建要加入哪些控件只在向导里选
            copy.prompt = String(copy.prompt || '').slice(0, 2000);
            return copy;
        }).filter(Boolean);
    }
    function selectedPresets() {
        return ((state && state.presetWidgets) || []).filter(w => w && w.enabled !== false);
    }
    function normalizePresetWidgets(list) {
        return (Array.isArray(list) ? list : []).map((w, i) => {
            if (!w || typeof w !== 'object') return null;
            const copy = JSON.parse(JSON.stringify(w));
            copy.id = String(copy.id || `preset_${i + 1}`);
            copy.enabled = copy.enabled !== false;
            copy.prompt = String(copy.prompt || '').slice(0, 2000);
            return copy;
        }).filter(Boolean);
    }
    async function persistPresetWidgetsNow() {
        if (presetSaveTimer) { clearTimeout(presetSaveTimer); presetSaveTimer = null; }
        if (!state || typeof savePresetWidgets !== 'function') return;
        try { await savePresetWidgets(normalizePresetWidgets(state.presetWidgets || [])); } catch (_) { /* ignore */ }
    }
    function schedulePresetWidgetsSave() {
        if (presetSaveTimer) clearTimeout(presetSaveTimer);
        presetSaveTimer = setTimeout(() => {
            presetSaveTimer = null;
            if (typeof savePresetWidgets !== 'function' || !state) return;
            Promise.resolve(savePresetWidgets(normalizePresetWidgets(state.presetWidgets || []))).catch(() => { /* ignore */ });
        }, 450);
    }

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
                        <button type="button" class="mari-wiz-presets-btn" data-wiz="preset-widgets-manage" title="预置 HUD 控件库（独立附加设置）：随时新增 / 编辑 / 删除 / 勾选；勾选的控件创建世界时原样加入并拼进生成提示词">🧩 预置控件</button>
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
            else if (act === 'preset-widgets-manage') {
                await persistPresetWidgetsNow();
                if (onOpenPresetWidgets) await onOpenPresetWidgets();
                if (state) {
                    const prev = state.presetWidgets || [];
                    const prevById = new Map(prev.map(w => [String(w.id), w]));
                    // 关掉管理器后重新读取预置库（可能新增/删除了控件），但保留本次向导里已经勾选的项
                    state.presetWidgets = readPresetWidgets().map(w => {
                        const old = prevById.get(String(w.id));
                        if (old) w.enabled = old.enabled !== false;
                        return w;
                    });
                    render();
                }
            }
            else if (act === 'prev') { if (state.step > 0 && !busy && !polishing && !generating) { state.step--; render(); } }
            else if (act === 'next') await next();
        });

        const onInput = e => {
            const pwp = e.target && e.target.dataset && e.target.dataset.wizPresetPrompt;
            if (pwp != null && state) {
                const list = state.presetWidgets || [];
                const w = list[Number(pwp)];
                if (w) {
                    w.prompt = String(e.target.value || '').slice(0, 2000);
                    schedulePresetWidgetsSave();
                }
                return;
            }
            const wp = e.target && e.target.dataset && e.target.dataset.wizWidgetPrompt;
            if (wp != null && state) {
                const gw = wizardWidgets();
                const w = gw.list[Number(wp)];
                if (w) {
                    w.prompt = String(e.target.value || '').slice(0, 2000);
                    if (gw.source === 'custom') {
                        try { state.customHudText = JSON.stringify(gw.list, null, 2); } catch (_) { /* ignore */ }
                    } else {
                        // 如果改到的是预置控件，同步回预置库（同一份数据，不东一块西一块）
                        const preset = (state.presetWidgets || []).find(p => String(p.id) === String(w.id));
                        if (preset) { preset.prompt = w.prompt; schedulePresetWidgetsSave(); }
                    }
                }
                return;
            }
            const k = e.target && e.target.dataset && e.target.dataset.wizField;
            if (k && state) state[k] = e.target.value;
        };
        overlay.addEventListener('input', onInput);
        overlay.addEventListener('change', async e => {
            const pt = e.target && e.target.dataset && e.target.dataset.wizPresetToggle;
            if (pt != null && state) {
                const list = state.presetWidgets || [];
                const w = list[Number(pt)];
                if (w) {
                    w.enabled = !!e.target.checked;
                    // 事件规则依赖家庭户型图：勾选规则时自动带上地图；取消地图时同步取消规则
                    if (w.type === 'rules' && w.enabled) {
                        const mapP = list.find(x => x && x.type === 'homemap');
                        if (!mapP) {
                            w.enabled = false;
                            if (toast) toast('预置 HUD 控件库里缺少「🏠 HUD 家庭户型图」控件；事件规则需要地图才能加入');
                        } else if (mapP.enabled === false) {
                            mapP.enabled = true;
                            if (toast) toast('事件规则依赖家庭户型图，已同时勾选 HUD 家庭户型图');
                        }
                    } else if (w.type === 'homemap' && !w.enabled) {
                        const ruleP = list.find(x => x && x.type === 'rules' && x.enabled !== false);
                        if (ruleP) {
                            ruleP.enabled = false;
                            if (toast) toast('事件规则依赖家庭户型图，已同时取消事件规则');
                        }
                    }
                    // 改了预置勾选，丢弃上一次生成结果里夹带的 HUD 控件，避免把旧生成控件和这次勾选混在一起；
                    // 其他世界蓝图（地图 / NPC / 任务等）保留，重新生成时会按新勾选再生成一次 HUD。
                    if (state.worldgen) {
                        if (state.worldgen.blueprint && typeof state.worldgen.blueprint === 'object') state.worldgen.blueprint.hudWidgets = [];
                        if (Array.isArray(state.worldgen.hudWidgets)) state.worldgen.hudWidgets = [];
                    }
                    state.genPresetIds = [];
                    await persistPresetWidgetsNow();
                    render();
                }
                return;
            }
            const k = e.target && e.target.dataset && e.target.dataset.wizCheck;
            if (k && state) {
                state[k] = !!e.target.checked;
                // 勾选「自定义 HUD」要立刻露出模板按钮和 JSON 输入框；其它开关也要刷新提示文案
                if (k === 'customHud' || k === 'autoGenWorld') render();
                return;
            }
            onInput(e);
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

    // 合并预置控件和 AI 生成的其他控件：预置控件排在前面、保持同一对象引用（改提示词能同步回预置库），AI 只补充 id 不冲突的控件。
    function mergeWizardWidgets(presets, extra, max = 12) {
        const out = [];
        const ids = new Set();
        for (const w of (Array.isArray(presets) ? presets : [])) {
            if (!w || typeof w !== 'object') continue;
            const id = String(w.id || '').trim();
            if (!id || ids.has(id)) continue;
            out.push(w);
            ids.add(id);
        }
        for (const w of (Array.isArray(extra) ? extra : [])) {
            if (!w || typeof w !== 'object') continue;
            const id = String(w.id || '').trim();
            if (!id || ids.has(id)) continue;
            out.push(w);
            ids.add(id);
            if (out.length >= max) break;
        }
        return out.slice(0, Math.max(max, (Array.isArray(presets) ? presets.length : 0)));
    }

    // ── 本次创建会带上的 HUD 控件：预置勾选 + AI 生成 / 自定义 JSON；直接展示内容 + 提示词，创建前可看可改 ──
    function bindRuleMap(list) {
        const arr = Array.isArray(list) ? list : [];
        const ruleW = arr.find(w => w && w.type === 'rules');
        const mapW = arr.find(w => w && w.type === 'homemap');
        if (ruleW && mapW && !String(ruleW.mapWidgetId != null ? ruleW.mapWidgetId : ((ruleW.config && ruleW.config.mapWidgetId) || '')).trim()) {
            ruleW.mapWidgetId = String(mapW.id || '');
            if (ruleW.config && typeof ruleW.config === 'object') ruleW.config.mapWidgetId = ruleW.mapWidgetId;
        }
        return arr;
    }
    function wizardWidgets() {
        if (!state || state.mode === 'conversation') return { source: '', list: [] };
        if (state.customHud) {
            const ph = parseCustomHud(state.customHudText);
            return { source: 'custom', list: ph.ok ? bindRuleMap(ph.widgets) : [], error: ph.ok ? '' : ph.error };
        }
        const presets = selectedPresets();
        let generated = state.worldgen ? (genParts(state.worldgen).widgets || []) : [];
        // 生成时带上的预置控件在生成结果里会回显一份；如果之后取消勾选，就把它从 AI 结果里剔除，保证“不选就不加”。
        const genPresetIds = new Set(state.genPresetIds || []);
        if (genPresetIds.size) generated = generated.filter(w => !genPresetIds.has(String(w && w.id)));
        const list = bindRuleMap(mergeWizardWidgets(presets, generated, Math.max(4, presets.length)));
        const source = state.worldgen ? 'generated' : (presets.length ? 'preset' : '');
        return { source, list, hasPresets: presets.length > 0 };
    }

    function widgetBriefZh(w) {
        const t = String(w && w.type || '');
        const cfg = (w && w.config && typeof w.config === 'object') ? w.config : {};
        const pick = (...ks) => { for (const k of ks) { if (w && w[k] != null && w[k] !== '') return w[k]; if (cfg[k] != null && cfg[k] !== '') return cfg[k]; } return null; };
        const typeZh = { progress_bar: '进度条', gauge: '仪表', relationship_meter: '关系条', counter: '计数器', stat_block: '数值块', list: '清单', inventory_grid: '背包', timer: '倒计时', homemap: '家庭户型图', nodemap: '节点地图', rules: '事件规则', pairstage: '双人姿势', schedule: '作息调度台' }[t] || t;
        if (t === 'schedule') {
            const cfg = parseScheduleConfig(pick('scheduleConfig') || (w && w.scheduleConfig));
            return `作息调度台 · ${cfg.characters.length} 条角色轨 · 每回合推进 ${cfg.stepMinutes} 分钟`;
        }
        if (t === 'timer') { const s = Number(pick('seconds')) || 0; return `倒计时 · ${s} 秒${pick('running') ? ' · 正在倒数' : ''}`; }
        if (t === 'counter') return `计数器 · 当前 ${pick('count') ?? 0}`;
        if (t === 'progress_bar' || t === 'gauge' || t === 'relationship_meter') return `${typeZh} · ${pick('value') ?? pick('startingValue') ?? 0}/${pick('max') ?? 100}`;
        if (t === 'stat_block') { const st = pick('stats') || (w && w.stats) || []; return `数值块 · ${(st || []).map(x => `${x.name} ${x.value}`).join(' / ') || '（空）'}`; }
        if (t === 'list') { const it = pick('items') || (w && w.items) || []; return `清单 · ${(it || []).length} 条`; }
        if (t === 'inventory_grid') { const ct = pick('contents') || (w && w.contents) || []; return `背包 · ${(ct || []).length} 件`; }
        return typeZh;
    }

    function widgetReviewHtml(opts = {}) {
        const gw = wizardWidgets();
        const hdr = `<div class="mari-wiz-hud-review-title">🧩 本次会创建的 HUD 控件（内容 + 生成逻辑）</div>`;
        if (gw.error) return `${hdr}<div class="mari-wiz-hint">自定义 HUD JSON 格式有误：${esc(gw.error)}</div>`;
        if (gw.source === 'preset' && opts.noPresetOnly) return '';
        if (!gw.list.length) {
            return `${hdr}<div class="mari-wiz-hint">当前没有 HUD 控件：可以在上面「预置 HUD 控件」里勾选并修改要加入的控件，或点「✨ 一键生成完整世界」让 AI 按题材设计；生成后这里会列出每个控件的标题、当前值和提示词（生成 / 运行逻辑），可以直接改。</div>`;
        }
        let sub;
        if (gw.source === 'custom') sub = '来自下面「我自己定 HUD 控件」JSON；改提示词会同步回 JSON。每个控件的提示词 = 它的生成 / 运行逻辑，创建后开局和每回合都会发给主持人。';
        else if (gw.source === 'preset') sub = '来自上面勾选的预置 HUD 控件；每条提示词就是它的生成 / 运行逻辑，直接改会同步回预置控件库，创建时原样加入新世界。开局和之后每回合都会发给主持人。';
        else if (gw.hasPresets) sub = '命中的预置控件原样保留（排在最前，改提示词会同步回预置控件库）+ AI 按题材补充的其他控件；模型只能补充其他控件，不能改名 / 改数值 / 重写预置控件。创建时按下面这份列表加入。';
        else sub = '模型本次生成的结果：每条提示词就是它为什么这样设计 / 怎么运行；直接改会随新会话一起保存，开局和之后每回合都会发给主持人。';
        const presetIds = new Set(((state && state.presetWidgets) || []).map(p => String(p && p.id)));
        const rows = gw.list.map((w, i) => {
            const isPresetRow = opts.presetManaged && gw.source !== 'custom' && presetIds.has(String(w.id));
            const promptBody = isPresetRow
                ? `<div class="mari-wiz-hint">生成逻辑：${esc(String(w.prompt || '').trim() || '（空，可在上面「预置 HUD 控件」里补）')} <em>（预置控件：在上面「预置 HUD 控件」里修改，这里同步显示）</em></div>`
                : `<textarea rows="2" data-wiz-widget-prompt="${i}" placeholder="写这个控件的生成 / 运行逻辑：它代表什么、什么时候更新、归零 / 危险 / 达到阈值会触发什么剧情">${esc(w.prompt || '')}</textarea>`;
            return `
            <div class="mari-wiz-hud-item">
                <div class="mari-wiz-hud-head">
                    <b>${esc((w.icon || '') + ' ' + (w.label || w.id || `控件${i + 1}`))}</b>
                    <em>${esc(widgetBriefZh(w))}${isPresetRow ? ' · 预置控件' : ''}</em>
                </div>
                ${promptBody}
            </div>`;
        }).join('');
        return `${hdr}<div class="mari-wiz-hint">${esc(sub)}</div><div class="mari-wiz-hud-list">${rows}</div>`;
    }

    // ── 🧩 预置 HUD 控件（独立附加设置）：创建世界前就能勾选 / 查看 / 修改生成逻辑，随时增删改 ──
    function presetWidgetsSectionHtml() {
        const list = (state && state.presetWidgets) || [];
        const selectedCount = list.filter(w => w.enabled !== false).length;
        const rows = list.map((w, i) => {
            const on = w.enabled !== false;
            const prompt = String(w.prompt || '');
            return `<div class="mari-wiz-preset-row ${on ? 'on' : ''}">
                <label class="mari-wiz-preset-check">
                    <input type="checkbox" data-wiz-preset-toggle="${i}" ${on ? 'checked' : ''}>
                    <b>${esc((w.icon || '') + ' ' + (w.label || w.id))}</b>
                    <em>${esc(widgetBriefZh(w))}${on ? ' · 加入' : ' · 不加入'}</em>
                </label>
                <textarea rows="2" data-wiz-preset-prompt="${i}" placeholder="这个控件的生成 / 运行逻辑：它代表什么、什么时候更新、归零 / 危险 / 达到阈值会触发什么剧情">${esc(prompt)}</textarea>
            </div>`;
        }).join('');
        return `<div class="mari-wiz-polish mari-wiz-preset-widgets">
            <div class="mari-wiz-hud-review-title">🧩 预置 HUD 控件（在这里勾选这次创建要加入哪些 · 已勾选 ${selectedCount} / ${list.length}）</div>
            <div class="mari-wiz-polish-row">
                <button type="button" class="mari-wiz-polish-btn ghost" data-wiz="preset-widgets-manage" title="打开预置控件管理器：新增 / 编辑 / 删除预置控件（和设置页是同一份）">＋ 新增 / 编辑 / 删除预置控件…</button>
            </div>
            <div class="mari-wiz-hint">勾选 = 创建世界时把这个控件整份（含它的标题 / 数值 / prompt 生成逻辑）拼进世界生成提示词并原样加入新世界；不勾选或删除的不会出现。这里改的文字会立即保存到插件设置里的预置控件库，和设置页、管理器始终是同一份。</div>
            ${list.length ? `<div class="mari-wiz-preset-list">${rows}</div>` : '<div class="mari-wiz-hint">还没有预置控件。点上面的按钮添加一个（例如倒计时），写好生成逻辑并勾选；不想要就在管理器里删除或取消勾选。</div>'}
            ${state.customHud ? '<div class="mari-wiz-hint">注意：你勾了下面的「我自己定 HUD 控件」JSON，创建时会改用那份 JSON，忽略这里的预置勾选。</div>' : ''}
        </div>`;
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
            presetWidgets: readPresetWidgets(),
            genPresetIds: [],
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
        let replaceHud = false;
        state.genPresetIds = [];
        await persistPresetWidgetsNow();
        if (state.customHud) {
            const parsed = parseCustomHud(state.customHudText);
            if (!parsed.ok) {
                state.genErr = parsed.error;
                generating = false;
                render();
                return;
            }
            customHudWidgets = parsed.widgets;
            replaceHud = true;
        } else {
            const pickedPresets = selectedPresets();
            if (pickedPresets.length) {
                customHudWidgets = bindRuleMap(pickedPresets.map(w => JSON.parse(JSON.stringify(w))));
                state.genPresetIds = pickedPresets.map(w => String(w.id));
            }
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
                replaceHud,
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
                <div class="mari-wiz-polish mari-wiz-hud-review">
                    ${presetWidgetsSectionHtml()}
                </div>
                <div class="mari-wiz-polish">
                    <label class="mari-wiz-field"><input type="checkbox" data-wiz-check="customHud" ${state.customHud ? 'checked' : ''}> 我自己定 HUD 控件（勾上后不用 AI 设计，也不用上面的预置勾选，只用下面的 JSON 当开局控件；对应 Marinara 的「Custom HUD」）</label>
                    ${state.customHud ? `
                        <div class="mari-wiz-polish-row">
                            <button type="button" class="mari-wiz-polish-btn ghost" data-wiz="hud-template">按已选角色生成一份模板</button>
                        </div>
                        <textarea rows="10" class="mari-wiz-hud-json" data-wiz-field="customHudText" spellcheck="false" placeholder='[{"id":"widget_id","type":"timer","label":"控件标题","icon":"⏳","position":"hud_left","prompt":"这个控件的生成 / 运行逻辑：何时更新、归零会发生什么","config":{"seconds":0,"running":false}}]'>${esc(state.customHudText)}</textarea>
                        <div class="mari-wiz-hint">可用 type：progress_bar / gauge / relationship_meter / counter / stat_block / list / inventory_grid / timer。每个控件里的 <b>prompt</b> 就是这个控件的生成 / 运行提示词：开局前可在开始画面点「🧩 HUD 控件提示词」查看和修改，开局后每回合也会随控件发给主持人。生成后还能在 HUD 上点 ✎ 改；创建后也可以随时在面板「设置 → HUD 控件」里勾选、点「＋ 新增控件」自己加（不用写 JSON，存档都会保留）。</div>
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
            const gw = wizardWidgets();
            if (state.worldgen) {
                const gp = genParts(state.worldgen);
                rows.push(['世界蓝图', `地图 ${gp.regions.length} 地点（${gp.regions.map(r => r.name).join('、')}）`]);
                rows.push(['开局人物', gp.npcs.length ? gp.npcs.map(n => `${n.name}${n.role ? `(${n.role})` : ''}`).join('、') : '无']);
                rows.push(['HUD 控件', gw.list.length ? gw.list.map(w => `${w.icon || ''}${w.label || w.id}`).join('、') : '无']);
                rows.push(['任务 / 时钟', `任务 ${gp.quests.length} 条（${gp.quests.map(gp.questTitle).join('、') || '无'}）· 压力时钟 ${gp.clocks.length} 个`]);
                rows.push(['暗线 / 势力', `主线弧 ${state.worldgen.storyArc ? '有' : '无'} · 反转 ${(state.worldgen.plotTwists || []).length} 条 · 势力 ${gp.factions.length} 个 · 队伍弧线 ${(state.worldgen.partyArcs || []).length} 条`]);
            } else {
                rows.push(['HUD 控件', gw.list.length ? gw.list.map(w => `${w.icon || ''}${w.label || w.id}`).join('、') : '无（不勾选预置控件则创建时按 AI / 无控件处理）']);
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
            <div class="mari-wiz-hint">点右下角「创建并开局」，会在酒馆里${sel.length > 1 ? '新建一个群聊并打开' : '为这个角色新建聊天并打开'}，同时把 Marinara 的 ${esc(modeInfo.label)}状态挂上去。${state.mode === 'game' && !state.worldgen && state.autoGenWorld ? '创建前会先调用酒馆当前模型生成世界蓝图，需要等几十秒；生成完会停在这里让你看控件和提示词，确认后再点一次「创建并开局」。' : ''}</div>`;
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
            // 生成完先停住：确认页核对世界与控件名单，再点一次「创建并开局」
            state.genMsg = (state.genMsg || '') + ' 已停在确认页：确认无误后再点一次「创建并开局」。';
            render();
            return;
        }
        // submit
        busy = true;
        el.next.disabled = true;
        el.next.textContent = '创建中…';
        setErr('');
        try {
            await persistPresetWidgetsNow();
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
        // 本次创建最终带上的 HUD 控件：自定义 JSON 覆盖；否则 = 勾选的预置控件（原样，排前）+ AI 生成的其他控件（去重）。
        const gwFinal = wizardWidgets();
        // 作息调度台的预置角色轨用「角色A / 角色B」占位，创建时自动对应当前选中的角色 / 玩家
        const resolveScheduleWidgets = (list) => (Array.isArray(list) ? list : []).map(w => {
            if (!w || w.type !== 'schedule') return w;
            try {
                const cfg = resolveScheduleCharactersForState(parseScheduleConfig(w.scheduleConfig), {
                    playerName: state.playerName.trim(),
                    roster: { members: sel.map(c => ({ name: c.name })) },
                });
                return Object.assign({}, w, { scheduleConfig: JSON.stringify(cfg, null, 2) });
            } catch (_) { return w; }
        });
        if (state.customHud) {
            if (gwFinal.source === 'custom' && !gwFinal.error && gwFinal.list.length) world.hudWidgets = resolveScheduleWidgets(gwFinal.list);
        } else {
            // 只要生成过世界或动过预置勾选，就按“当前勾选预置 + AI 其他”的最终列表覆盖（哪怕为空），
            // 避免用户取消勾选 / 删除预置后，生成结果里回显的旧控件又被 blueprint 带回来。
            const touchedPresets = (state.presetWidgets || []).length || (state.genPresetIds || []).length;
            if (state.worldgen || touchedPresets) {
                world.hudWidgets = resolveScheduleWidgets(gwFinal.list);
                if (world.blueprint && typeof world.blueprint === 'object') world.blueprint.hudWidgets = world.hudWidgets;
            }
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
