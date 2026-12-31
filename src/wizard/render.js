// 向导视图渲染：步骤条、各步骤表单（模式 / 角色 / 世界 / 规则 / 确认）、HUD 控件清单与预置勾选
import { esc } from '../core/dom.js';
import { icon } from '../ui/icons.js';
import { parseScheduleConfig } from '../schedule.js';
import { widgetKindOf } from '../widgets/definitions.js';
import {
    MODES, GENRES, TONES, DIFFICULTIES, LANGUAGES, HEAT_LABEL, opts, heatOpts, genParts, parseCustomHud,
} from './constants.js';

export function createWizardRender(deps) {
    const { wz, getRulesets, selectedPresets } = deps;

    function steps() {
        const m = wz.state ? wz.state.mode : 'roleplay';
        if (m === 'game') return [
            { key: 'mode', label: '模式' }, { key: 'basics', label: '角色与主持' },
            { key: 'world', label: '世界草稿' }, { key: 'gm', label: '规则 & 目标' }, { key: 'confirm', label: '确认' },
        ];
        if (m === 'roleplay') return [
            { key: 'mode', label: '模式' }, { key: 'basics', label: '角色' },
            { key: 'opening', label: '开场与发言' }, { key: 'widgets', label: '预置控件' }, { key: 'confirm', label: '确认' },
        ];
        return [
            { key: 'mode', label: '模式' }, { key: 'basics', label: '角色' },
            { key: 'conv', label: '对话设定' }, { key: 'confirm', label: '确认' },
        ];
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
        if (!wz.state || wz.state.mode === 'conversation') return { source: '', list: [] };
        if (wz.state.customHud) {
            const ph = parseCustomHud(wz.state.customHudText);
            return { source: 'custom', list: ph.ok ? bindRuleMap(ph.widgets) : [], error: ph.ok ? '' : ph.error };
        }
        const presets = selectedPresets();
        let generated = wz.state.worldgen ? (genParts(wz.state.worldgen).widgets || []) : [];
        // 生成时带上的预置控件在生成结果里会回显一份；如果之后取消勾选，就把它从 AI 结果里剔除，保证“不选就不加”。
        const genPresetIds = new Set(wz.state.genPresetIds || []);
        if (genPresetIds.size) generated = generated.filter(w => !genPresetIds.has(String(w && w.id)));
        const list = bindRuleMap(mergeWizardWidgets(presets, generated, Math.max(4, presets.length)));
        const source = wz.state.worldgen ? 'generated' : (presets.length ? 'preset' : '');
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
        if (widgetKindOf(t) === 'meter') return `${typeZh} · ${pick('value') ?? pick('startingValue') ?? 0}/${pick('max') ?? 100}`;
        if (t === 'stat_block') { const st = pick('stats') || (w && w.stats) || []; return `数值块 · ${(st || []).map(x => `${x.name} ${x.value}`).join(' / ') || '（空）'}`; }
        if (t === 'list') { const it = pick('items') || (w && w.items) || []; return `清单 · ${(it || []).length} 条`; }
        if (t === 'inventory_grid') { const ct = pick('contents') || (w && w.contents) || []; return `背包 · ${(ct || []).length} 件`; }
        return typeZh;
    }

    function widgetReviewHtml(opts = {}) {
        const gw = wizardWidgets();
        const hdr = `<div class="mari-wiz-hud-review-title">${icon('puzzle')} 本次会创建的 HUD 控件（内容 + 生成逻辑）</div>`;
        if (gw.error) return `${hdr}<div class="mari-wiz-hint">自定义 HUD JSON 格式有误：${esc(gw.error)}</div>`;
        if (gw.source === 'preset' && opts.noPresetOnly) return '';
        if (!gw.list.length) {
            return `${hdr}<div class="mari-wiz-hint">当前没有 HUD 控件：可以在上面「预置 HUD 控件」里勾选并修改要加入的控件，或点「${icon('sparkles')} 一键生成完整世界」让 AI 按题材设计；生成后这里会列出每个控件的标题、当前值和提示词（生成 / 运行逻辑），可以直接改。</div>`;
        }
        let sub;
        if (gw.source === 'custom') sub = '来自下面「我自己定 HUD 控件」JSON；改提示词会同步回 JSON。每个控件的提示词 = 它的生成 / 运行逻辑，创建后开局和每回合都会发给主持人。';
        else if (gw.source === 'preset') sub = '来自上面勾选的预置 HUD 控件；每条提示词就是它的生成 / 运行逻辑，直接改会同步回预置控件库，创建时原样加入新世界。开局和之后每回合都会发给主持人。';
        else if (gw.hasPresets) sub = '命中的预置控件原样保留（排在最前，改提示词会同步回预置控件库）+ AI 按题材补充的其他控件；模型只能补充其他控件，不能改名 / 改数值 / 重写预置控件。创建时按下面这份列表加入。';
        else sub = '模型本次生成的结果：每条提示词就是它为什么这样设计 / 怎么运行；直接改会随新会话一起保存，开局和之后每回合都会发给主持人。';
        const presetIds = new Set(((wz.state && wz.state.presetWidgets) || []).map(p => String(p && p.id)));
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
        const list = (wz.state && wz.state.presetWidgets) || [];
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
            <div class="mari-wiz-hud-review-title">${icon('puzzle')} 预置 HUD 控件（在这里勾选这次创建要加入哪些 · 已勾选 ${selectedCount} / ${list.length}）</div>
            <div class="mari-wiz-polish-row">
                <button type="button" class="mari-wiz-polish-btn ghost" data-wiz="preset-widgets-manage" title="打开预置控件管理器：新增 / 编辑 / 删除预置控件">＋ 新增 / 编辑 / 删除预置控件…</button>
            </div>
            <div class="mari-wiz-hint">勾选 = 创建世界时把这个控件整份（含它的标题 / 数值 / prompt 生成逻辑）拼进世界生成提示词并原样加入新世界；不勾选或删除的不会出现。这里改的文字会立即保存到插件设置里的预置控件库，和预置控件管理器始终是同一份。</div>
            ${list.length ? `<div class="mari-wiz-preset-list">${rows}</div>` : '<div class="mari-wiz-hint">还没有预置控件。点上面的按钮添加一个（例如倒计时），写好生成逻辑并勾选；不想要就在管理器里删除或取消勾选。</div>'}
            ${wz.state.customHud ? '<div class="mari-wiz-hint">注意：你勾了下面的「我自己定 HUD 控件」JSON，创建时会改用那份 JSON，忽略这里的预置勾选。</div>' : ''}
        </div>`;
    }

    function setErr(msg) {
        if (wz.el.err) wz.el.err.textContent = msg || '';
    }

    function render() {
        if (!wz.overlay || !wz.state) return;
        const st = steps();
        if (wz.state.step >= st.length) wz.state.step = st.length - 1;
        wz.el.steps.innerHTML = st.map((s, i) =>
            `<span class="mari-wiz-step ${i === wz.state.step ? 'on' : ''} ${i < wz.state.step ? 'done' : ''}">${i + 1}. ${esc(s.label)}</span>`
        ).join('');
        wz.el.sub.textContent = `第 ${wz.state.step + 1} / ${st.length} 步 · ${st[wz.state.step].label}`;
        wz.el.body.innerHTML = renderStep(st[wz.state.step].key);
        wz.el.prev.disabled = wz.state.step === 0 || wz.busy || wz.generating;
        wz.el.next.textContent = wz.state.step === st.length - 1 ? (wz.state.mode === 'game' ? '创建并进入准备' : '创建并开局') : '下一步';
        wz.el.next.disabled = wz.busy || wz.generating;
        setErr('');
    }

    function hostConfigSectionHtml() {
        const picked = wz.chars.filter(c => wz.state.avatars.includes(c.avatar));
        const camps = wz.state.camps || {};
        const rows = picked.map(c => {
            const camp = camps[c.avatar] === 'support' ? 'support' : 'main';
            return `<div class="mari-wiz-camp-row">
                <b>${esc(c.name)}</b>
                <select data-wiz-camp="${esc(c.avatar)}">
                    <option value="main"${camp === 'main' ? ' selected' : ''}>主阵营（主主持）</option>
                    <option value="support"${camp === 'support' ? ' selected' : ''}>配角阵营（配角主持）</option>
                </select>
            </div>`;
        }).join('');
        return `<div class="mari-wiz-hosts">
            <div class="mari-wiz-label">主持人与阵营 <span>主持模式：主主持负责主线，配角主持只负责它名下的配角角色</span></div>
            <div class="mari-wiz-grid2">
                <label class="mari-wiz-field">主主持人名称
                    <input type="text" data-wiz-field="mainHostName" value="${esc(wz.state.mainHostName || '主主持')}" placeholder="主主持">
                </label>
                <label class="mari-wiz-field">配角主持人名称
                    <input type="text" data-wiz-field="supportHostName" value="${esc(wz.state.supportHostName || '配角主持')}" placeholder="配角主持">
                </label>
            </div>
            <label class="mari-wiz-field">主主持提示词（可选）
                <textarea rows="2" data-wiz-field="mainHostPrompt" placeholder="主主持的风格、职责、口吻……">${esc(wz.state.mainHostPrompt || '')}</textarea>
            </label>
            <label class="mari-wiz-field">配角主持提示词（可选）
                <textarea rows="2" data-wiz-field="supportHostPrompt" placeholder="配角主持只负责哪些角色、怎么接话……">${esc(wz.state.supportHostPrompt || '')}</textarea>
            </label>
            ${picked.length ? `<div class="mari-wiz-camp-list">${rows}</div>` : '<div class="mari-wiz-hint">先勾选角色卡，再给每个角色分阵营。</div>'}
            <label class="mari-wiz-field">配角主持额外控制的角色（名字，顿号 / 逗号分隔，可选）
                <input type="text" data-wiz-field="extraSupportChars" value="${esc(wz.state.extraSupportChars || '')}" placeholder="例如：邻居阿姨、保安（不是已选角色卡时用）">
            </label>
            <div class="mari-wiz-hint">创建时会把主持人与阵营写入「🎬 下一拍调度」控件：轮到配角阵营角色接话时，由配角主持本次临时接手；其余回合仍由主主持控制。阵营也会分开写进发给模型的提示词。</div>
        </div>`;
    }

    function renderStep(key) {
        if (key === 'mode') {
            return `
                <div class="mari-wiz-modes">
                    ${MODES.map(m => `<button type="button" class="mari-wiz-mode ${wz.state.mode === m.id ? 'on' : ''}" data-wiz-mode="${m.id}">
                        <b>${esc(m.label)}</b><i>${esc(m.sub)}</i><p>${esc(m.desc)}</p>
                    </button>`).join('')}
                </div>
                <div class="mari-wiz-hint">选一种模式，点「下一步」继续。三种模式各自保存未提交的草稿，互不影响。<div style="margin-top:6px"><button type="button" class="mari-wiz-polish-btn ghost" data-wiz="reset-draft">重置当前模式草稿</button></div></div>`;
        }
        if (key === 'basics') {
            const list = wz.chars.map(c => `<button type="button" class="mari-wiz-char ${wz.state.avatars.includes(c.avatar) ? 'on' : ''}" data-wiz-char="${esc(c.avatar)}">
                ${c.thumb ? `<span class="mari-wiz-avatar" style="background-image:url('${esc(c.thumb)}')"></span>` : '<span class="mari-wiz-avatar"></span>'}
                <span class="mari-wiz-char-name">${esc(c.name)}</span>
            </button>`).join('');
            const selInfo = wz.state.avatars.length
                ? `已选 ${wz.state.avatars.length} 个${wz.state.avatars.length > 1 ? ' → 将自动创建群聊（多角色同台）' : ' → 单角色聊天'}`
                : '选 1 个 = 单角色聊天；选多个 = 自动创建群聊';
            return `
                <label class="mari-wiz-field">会话名字
                    <input type="text" data-wiz-field="name" value="${esc(wz.state.name)}" placeholder="留空就用角色名命名">
                </label>
                <label class="mari-wiz-field">你的名字（玩家 / 人格）
                    <input type="text" data-wiz-field="playerName" value="${esc(wz.state.playerName)}" placeholder="例如：旅人（可留空）">
                </label>
                <div class="mari-wiz-label">选择角色卡 <span>${esc(selInfo)}</span></div>
                <div class="mari-wiz-chars">${list || `<div class="mari-wiz-hint">${wz.charsReady ? '酒馆里还没有角色卡。先去「角色管理」创建或导入一个角色，再回来新建。' : '正在读取角色卡列表…'}</div>`}</div>
                ${wz.state.mode === 'game' ? hostConfigSectionHtml() : ''}`;
        }
        if (key === 'widgets') {
            return `
                <div class="mari-wiz-polish mari-wiz-hud-review">
                    ${presetWidgetsSectionHtml()}
                </div>
                <div class="mari-wiz-polish">
                    <label class="mari-wiz-field"><input type="checkbox" data-wiz-check="customHud" ${wz.state.customHud ? 'checked' : ''}> 我自己定 HUD 控件（勾上后用下面 JSON 当开局控件，替代上面的预置勾选）</label>
                    ${wz.state.customHud ? `
                        <div class="mari-wiz-polish-row">
                            <button type="button" class="mari-wiz-polish-btn ghost" data-wiz="hud-template">按已选角色生成一份模板</button>
                        </div>
                        <textarea rows="10" class="mari-wiz-hud-json" data-wiz-field="customHudText" spellcheck="false">${esc(wz.state.customHudText)}</textarea>
                    ` : ''}
                </div>
                ${widgetReviewHtml({ presetManaged: true })}`;
        }
        if (key === 'opening') {
            const om = wz.state.openingMode || 'greeting';
            const picked = wz.chars.filter(c => wz.state.avatars.includes(c.avatar));
            return `
                <div class="mari-wiz-field">
                    <div class="mari-wiz-label">开场方式（角色卡开场白 / AI 开场 / 空白自己开口）</div>
                    <label style="display:block;margin:6px 0"><input type="radio" name="mariRpOpenMode" data-wiz-field="openingMode" value="greeting" ${om === 'greeting' ? 'checked' : ''}> <b>角色卡开场白</b>（写入角色卡 first_mes 与备选开场 swipes）</label>
                    <label style="display:block;margin:6px 0"><input type="radio" name="mariRpOpenMode" data-wiz-field="openingMode" value="ai" ${om === 'ai' ? 'checked' : ''}> <b>AI 生成开场</b>（不写 first_mes，由程序锁定角色按场景直接开写）</label>
                    <label style="display:block;margin:6px 0"><input type="radio" name="mariRpOpenMode" data-wiz-field="openingMode" value="none" ${om === 'none' ? 'checked' : ''}> <b>空白开场，我自己先开口</b></label>
                </div>
                ${om === 'greeting' ? `
                <label class="mari-wiz-field"><input type="checkbox" data-wiz-check="openingAllGreetings" ${wz.state.openingAllGreetings ? 'checked' : ''}> 群聊时把每个成员的开场白都依次写入（不勾 = 只写首选角色）</label>
                <label class="mari-wiz-field">首选开场角色名（可选，群聊只写一人时生效）
                    <input type="text" data-wiz-field="preferredFirst" value="${esc(wz.state.preferredFirst || '')}" placeholder="${esc(picked[0] ? picked[0].name : '默认第一位角色')}">
                </label>` : ''}
                ${om === 'ai' ? `
                <label class="mari-wiz-field">AI 开场指定先由谁回应（可选）
                    <input type="text" data-wiz-field="preferredFirst" value="${esc(wz.state.preferredFirst || '')}" placeholder="${esc(picked[0] ? picked[0].name : '默认第一位在场角色')}">
                </label>` : ''}
                <label class="mari-wiz-field"><input type="checkbox" data-wiz-check="roleplaySpeakerLock" ${wz.state.roleplaySpeakerLock !== false ? 'checked' : ''}> 开启「扮演发言锁定」（程序每拍指定唯一回应角色；玩家说「某某睡着了」后不再乱入。关闭则交还酒馆原生群聊回复）</label>
                <label class="mari-wiz-field">当前场景背景（可选：在哪、什么时间、什么气氛）
                    <textarea rows="3" data-wiz-field="overview" placeholder="例如：周五深夜，家里客厅。">${esc(wz.state.overview || '')}</textarea>
                </label>
                <label class="mari-wiz-field">色色尺度
                    <select data-wiz-field="heat">${heatOpts(wz.state.heat)}</select>
                </label>`;
        }
        if (key === 'conv') {
            return `
                <label class="mari-wiz-field"><input type="checkbox" data-wiz-check="conversationPromptEnabled" ${wz.state.conversationPromptEnabled !== false ? 'checked' : ''}> 注入「对话模式专用提示词」（像 Discord / 私聊那样自然聊天，不写大段旁白、不跑游戏标签）</label>
                <label class="mari-wiz-field">本聊天的对话提示词（留空使用内置默认规则；默认模板可在右上角「提示词预设 → 开局与扮演 → 对话规则」里改并落盘）
                    <textarea rows="6" data-wiz-field="conversationPrompt" placeholder="留空 = 用内置默认对话规则：只以角色本人身份说话，口语化有活人感，不替玩家说话，不替群里其他角色接话。">${esc(wz.state.conversationPrompt || '')}</textarea>
                </label>
                <div class="mari-wiz-hint">对话模式不建世界蓝图、不装 HUD 游戏控件、不改写历史视角；仍保留秘语 Hub / NTR 等独立功能插件的开关逻辑。</div>`;
        }
        if (key === 'world') {
            return `
                <div class="mari-wiz-grid2">
                    <label class="mari-wiz-field">世界名字
                        <input type="text" data-wiz-field="worldName" value="${esc(wz.state.worldName)}" placeholder="可留空，默认与会话同名">
                    </label>
                    <label class="mari-wiz-field">题材（可留空）
                        <input type="text" list="mari-wiz-genres" data-wiz-field="genre" value="${esc(wz.state.genre)}" placeholder="可留空，按角色卡或概述决定">
                        <datalist id="mari-wiz-genres">${GENRES.map(g => `<option value="${esc(g)}"></option>`).join('')}</datalist>
                    </label>
                    <label class="mari-wiz-field">基调（可留空）
                        <select data-wiz-field="tone"><option value="" ${!wz.state.tone ? 'selected' : ''}>（可留空，由 AI 按设定定）</option>${opts(TONES, wz.state.tone)}</select>
                    </label>
                    <label class="mari-wiz-field">难度
                        <select data-wiz-field="difficulty">${opts(DIFFICULTIES, wz.state.difficulty)}</select>
                    </label>
                    <label class="mari-wiz-field">语言
                        <select data-wiz-field="language">${opts(LANGUAGES, wz.state.language)}</select>
                    </label>
                </div>
                <label class="mari-wiz-field">世界概述（世界观设定，给主持人 / 角色参考，可留空）
                    <textarea rows="4" data-wiz-field="overview" placeholder="这个世界是什么样的… 也可以只写一两句草稿，点下面的「智能润色世界观」让它扩写。">${esc(wz.state.overview)}</textarea>
                </label>
                <div class="mari-wiz-polish">
                    <div class="mari-wiz-polish-row">
                        <label class="mari-wiz-polish-heat">色色尺度
                            <select data-wiz-field="heat">${heatOpts(wz.state.heat)}</select>
                        </label>
                        <input type="text" class="mari-wiz-polish-extra" data-wiz-field="extra" value="${esc(wz.state.extra)}" placeholder="补充：想要的关系 / 氛围 / 癖好（可选）">
                        <button type="button" class="mari-wiz-polish-btn" data-wiz="genworld" ${wz.generating ? 'disabled' : ''}>${wz.generating ? icon('sparkles') + ' 生成中…' : icon('sparkles') + ' 一键生成完整世界'}</button>
                        <button type="button" class="mari-wiz-polish-btn ghost" data-wiz="polish" ${wz.polishing ? 'disabled' : ''}>${wz.polishing ? icon('sparkles') + ' 润色中…' : '润色概述'}</button>
                    </div>
                    <div class="mari-wiz-hint">「一键生成完整世界」用的是 Marinara 原版世界生成提示词（蓝图 JSON 可在此预演，也可留到下一步）：推荐创建后进入「世界准备（Setup）」画面生成蓝图 JSON，可查看、可编辑、确认落盘后再点「开始游戏」，创建前不再强制阻塞生成。</div>
                    <div class="mari-wiz-hint">${icon('sliders-horizontal')} 生成之前想改世界生成 / 主持规则 / 尺度准则 / 台词格式这些发给模型的大段提示词：点右上角「提示词预设」，随时可改、可恢复默认，改完立刻生效。</div>
                    ${wz.state.genErr ? `<div class="mari-wiz-polish-err">${esc(wz.state.genErr)}</div>` : ''}
                    ${wz.state.genMsg ? `<div class="mari-wiz-polish-msg">${esc(wz.state.genMsg)}</div>` : ''}
                    ${wz.state.polishErr ? `<div class="mari-wiz-polish-err">${esc(wz.state.polishErr)}</div>` : ''}
                    ${wz.state.polishMsg ? `<div class="mari-wiz-polish-msg">${esc(wz.state.polishMsg)}</div>` : ''}
                </div>
                <div class="mari-wiz-polish mari-wiz-hud-review">
                    ${presetWidgetsSectionHtml()}
                </div>
                <div class="mari-wiz-polish">
                    <label class="mari-wiz-field"><input type="checkbox" data-wiz-check="customHud" ${wz.state.customHud ? 'checked' : ''}> 我自己定 HUD 控件（勾上后不用 AI 设计，也不用上面的预置勾选，只用下面的 JSON 当开局控件；对应 Marinara 的「Custom HUD」）</label>
                    ${wz.state.customHud ? `
                        <div class="mari-wiz-polish-row">
                            <button type="button" class="mari-wiz-polish-btn ghost" data-wiz="hud-template">按已选角色生成一份模板</button>
                        </div>
                        <textarea rows="10" class="mari-wiz-hud-json" data-wiz-field="customHudText" spellcheck="false" placeholder='[{"id":"widget_id","type":"timer","label":"控件标题","icon":"⏳","position":"hud_left","prompt":"这个控件的生成 / 运行逻辑：何时更新、归零会发生什么","config":{"seconds":0,"running":false}}]'>${esc(wz.state.customHudText)}</textarea>
                        <div class="mari-wiz-hint">可用 type：progress_bar / gauge / relationship_meter / counter / stat_block / list / inventory_grid / timer。每个控件里的 <b>prompt</b> 就是这个控件的生成 / 运行提示词：开局前可在开始画面点「${icon('puzzle')} HUD 控件提示词」查看和修改，开局后每回合也会随控件发给主持人。生成后还能在 HUD 上点 ${icon('pencil')} 改；创建后也可以随时在面板「控件」标签页里勾选、点「＋ 新增控件」自己加（不用写 JSON，存档都会保留）。</div>
                    ` : ''}
                </div>`;
        }
        if (key === 'gm') {
            const rs = (getRulesets() || []).map(r => `<option value="${esc(r.id)}" ${wz.state.rulesetId === r.id ? 'selected' : ''}>${esc(r.name)}${r.builtin ? '（内置）' : ''}</option>`).join('');
            return `
                <label class="mari-wiz-field">主持人目标 / 风格（告诉主持人你想玩什么，可留空）
                    <textarea rows="4" data-wiz-field="goals" placeholder="例如：慢热推拉、多写身体接触与心理活动、围绕角色之间的暧昧张力展开，不要写复杂战斗。">${esc(wz.state.goals)}</textarea>
                </label>
                <label class="mari-wiz-field"><input type="checkbox" data-wiz-check="diceEnabled" ${wz.state.diceEnabled ? 'checked' : ''}> 启用完整骰子检定与属性面板（进阶，默认关闭）</label>
                <div class="mari-wiz-hint">默认是轻量主持：不查属性表、不显示角色属性面板，但主持人遇到有风险 / 不确定的行动会主动叫骰（d20 对 DC，骰面直接写在消息末尾），每回合结尾给「下一步」选项按钮。打开下面的开关才启用到属性 / 技能 / 背包 / 规则集的完整检定。</div>
                <label class="mari-wiz-field">规则集（仅在开启骰子时生效）
                    <select data-wiz-field="rulesetId">${rs || '<option value="">Marinara d20 核心规则</option>'}</select>
                </label>`;
        }
        // confirm
        const sel = wz.chars.filter(c => wz.state.avatars.includes(c.avatar)).map(c => c.name);
        const modeInfo = MODES.find(m => m.id === wz.state.mode) || MODES[0];
        const rows = [
            ['模式', `${modeInfo.label}（${modeInfo.sub}）`],
            ['会话名字', wz.state.name.trim() || `${sel.join('、')} · ${wz.state.mode === 'game' ? '冒险' : wz.state.mode === 'roleplay' ? '扮演' : '对话'}`],
            ['角色卡', sel.length ? `${sel.join('、')}（${sel.length > 1 ? '将创建群聊' : '单角色聊天'}）` : '（未选）'],
            ['你的名字', wz.state.playerName.trim() || '（未填）'],
        ];
        if (wz.state.mode === 'conversation') {
            rows.push(['对话提示词', wz.state.conversationPromptEnabled !== false ? (wz.state.conversationPrompt.trim() ? '自定义对话提示词（已填写）' : '内置默认对话规则') : '关闭（纯原生聊天）']);
        } else if (wz.state.mode === 'roleplay') {
            const omLabel = wz.state.openingMode === 'ai' ? 'AI 生成开场' : wz.state.openingMode === 'none' ? '空白开场，玩家先开口' : (wz.state.openingAllGreetings ? '角色卡开场白（全体成员）' : '角色卡开场白（首选角色）');
            rows.push(['开场方式', omLabel]);
            rows.push(['发言锁定', wz.state.roleplaySpeakerLock !== false ? '开启（单角色轮换回应，睡着/离场不乱入）' : '关闭（酒馆原生群聊回复）']);
            if (wz.state.overview.trim()) rows.push(['场景背景', wz.state.overview.trim()]);
            const gwRp = wizardWidgets();
            rows.push(['HUD 控件', wz.state.customHud ? `自定义 ${gwRp.list.length} 个` : (gwRp.list.length ? gwRp.list.map(w => `${w.icon || ''}${w.label || w.id}`).join('、') : '无')]);
        } else {
            rows.push(['世界草稿', `${wz.state.worldName.trim() || '（同名）'} · ${wz.state.genre || '题材自定'} · ${wz.state.tone || '基调自定'} · ${wz.state.difficulty} · ${wz.state.language}`]);
            rows.push(['色色尺度', HEAT_LABEL[wz.state.heat] || wz.state.heat]);
            if (wz.state.overview.trim()) rows.push(['世界概述', wz.state.overview.trim()]);
            const gw = wizardWidgets();
            if (wz.state.worldgen) {
                const gp = genParts(wz.state.worldgen);
                rows.push(['世界蓝图', `地图 ${gp.regions.length} 地点（${gp.regions.map(r => r.name).join('、')}）`]);
                rows.push(['开局人物', gp.npcs.length ? gp.npcs.map(n => `${n.name}${n.role ? `(${n.role})` : ''}`).join('、') : '无']);
                rows.push(['HUD 控件', gw.list.length ? gw.list.map(w => `${w.icon || ''}${w.label || w.id}`).join('、') : '无']);
                rows.push(['任务 / 时钟', `任务 ${gp.quests.length} 条（${gp.quests.map(gp.questTitle).join('、') || '无'}）· 压力时钟 ${gp.clocks.length} 个`]);
                rows.push(['暗线 / 势力', `主线弧 ${wz.state.worldgen.storyArc ? '有' : '无'} · 反转 ${(wz.state.worldgen.plotTwists || []).length} 条 · 势力 ${gp.factions.length} 个 · 队伍弧线 ${(wz.state.worldgen.partyArcs || []).length} 条`]);
            } else {
                rows.push(['HUD 控件', gw.list.length ? gw.list.map(w => `${w.icon || ''}${w.label || w.id}`).join('、') : '无（不勾选预置控件则创建时按 AI / 无控件处理）']);
            }
            if (wz.state.customHud) {
                const ph = parseCustomHud(wz.state.customHudText);
                rows.push(['自定义 HUD', ph.ok ? `${ph.widgets.length} 个：${ph.widgets.map(w => `${w.icon || ''}${w.label || w.id}`).join('、')}` : `格式有误：${ph.error}`]);
            }
        }
        if (wz.state.mode === 'game') {
            const camps = wz.state.camps || {};
            const picked = wz.chars.filter(c => wz.state.avatars.includes(c.avatar));
            const mainChars = picked.filter(c => camps[c.avatar] !== 'support').map(c => c.name);
            const extraSupport = String(wz.state.extraSupportChars || '').split(/[,，、\s]+/).map(s => s.trim()).filter(Boolean);
            const supportChars = picked.filter(c => camps[c.avatar] === 'support').map(c => c.name).concat(extraSupport);
            rows.push(['主持人', `${wz.state.mainHostName.trim() || '主主持'} / ${wz.state.supportHostName.trim() || '配角主持'}`]);
            rows.push(['阵营', `主阵营：${mainChars.join('、') || '无'} ｜ 配角阵营（配角主管）：${supportChars.join('、') || '无'}`]);
            rows.push(['主持方式', wz.state.diceEnabled ? '完整骰子 / 属性（进阶）' : '轻量主持（主动掷骰 + 每回合下一步选项）']);
            if (wz.state.diceEnabled) {
                const rs = (getRulesets() || []).find(r => r.id === wz.state.rulesetId);
                rows.push(['规则集', rs ? rs.name : (wz.state.rulesetId || '默认 d20 核心规则')]);
            }
            if (wz.state.goals.trim()) rows.push(['主持人目标', wz.state.goals.trim()]);
        }
        return `
            <div class="mari-wiz-summary">
                ${rows.map(([k, v]) => `<div class="mari-wiz-row"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}
            </div>
            ${wz.state.mode !== 'conversation' ? `<label class="mari-wiz-field"><input type="checkbox" data-wiz-check="inheritTemplate" ${wz.state.inheritTemplate ? 'checked' : ''}> 继承同名群最近一份世界与设置模板（默认不勾 = 干净新档，不串旧剧情）</label>` : ''}
                ${wz.state.mode === 'game'
                ? '点「创建并进入准备」会在酒馆新建聊天/群聊（不继承同名旧群世界），停在「世界准备（Setup）」画面：生成或粘贴蓝图 JSON、预览确认后才会出现「开始游戏」按钮。'
                : `点「创建并开局」，会在酒馆里${sel.length > 1 ? '新建一个群聊并打开' : '为这个角色新建聊天并打开'}，按「${esc(modeInfo.label)}」独立规则装配提示词与控件。`}</div>`;
    }

    return {
        steps, mergeWizardWidgets, bindRuleMap, wizardWidgets, widgetBriefZh, widgetReviewHtml,
        presetWidgetsSectionHtml, setErr, render, renderStep,
    };
}
