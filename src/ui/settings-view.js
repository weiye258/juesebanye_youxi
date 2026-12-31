// 面板「设置」/「控件」页渲染：renderSettings（设置分组）+ renderWidgetControls（舞台右边的独立「控件」标签页）
import { esc } from '../core/dom.js';
import { icon } from './icons.js';
import { themeOptionsHtml } from './theme.js';
import { DEFAULT_PLUGIN_INTEGRATION_PROMPT } from '../core/plugin-prompt.js';
import { widgetTypeShortName } from '../widgets/registry.js';
import { orderWidgetsTree, effectiveWidgetOwner } from '../domains/widget-tree.js';
export const openSettingsGroups = new Set(['basic']);

// 「控件」标签页：原设置页里的 HUD 控件设置单独摘出来，放在「舞台」右边
export function renderWidgetControls(s, state) {
    const allWidgets = (state && state.hud && state.hud.widgets) || [];
    const hiddenSet = new Set();
    if (state && state.chatId) {
        try { JSON.parse(localStorage.getItem(`mari.hiddenWidgets.${state.chatId}`) || '[]').forEach(id => hiddenSet.add(String(id))); } catch (_) { /* ignore */ }
    }
        const hw = allWidgets.find(w => w && w.type === 'host_director');
        const hcfg = (hw && hw.config && typeof hw.config === 'object') ? hw.config : {};
        const mainHostName = String(hcfg.mainHostName || '主主持').trim() || '主主持';
        const supportHostName = String(hcfg.supportHostName || '配角主持').trim() || '配角主持';
        const isSupportOwner = owner => {
            const o = String(owner || '').trim();
            return o === supportHostName || o === '配角主持' || o === '副主持' || o.startsWith('配角');
        };
        const rowHtml = (w, depth = 0, parent = null) => {
            const posText = w.type === 'homemap' ? '左上地图区·可拖' : w.type === 'nodemap' ? '左上地图区·可拖' : w.type === 'rules' ? '右侧·可拖（显示触发状态）' : (w.position === 'hud_right' ? '右侧·可拖' : '左下·可拖');
            const promptHint = String(w.prompt || '').trim();
            const parentText = parent ? ` · 属于「${parent.label || parent.id}」` : '';
            const indent = depth > 0 ? `margin-left:${Math.min(depth, 4) * 16}px;border-left:2px solid rgba(255,255,255,.18);padding-left:6px;` : '';
            return `
            <div class="mari-hud-item" draggable="true" data-hud-drag="${esc(w.id)}" data-parent-id="${esc(parent ? parent.id : '')}" style="${indent}" title="${parent ? `子控件：归属于「${esc(parent.label || parent.id)}」（仍独立显示和拖动）；按住拖到上方主持人分组可改归属主持人` : '按住拖到上方主持人分组，可改由该主持人携带这个控件'}">
                <label class="mari-hud-item-main">
                    <input type="checkbox" data-hud-widget="${esc(w.id)}" ${hiddenSet.has(String(w.id)) ? '' : 'checked'}>
                    <span>${depth > 0 ? '<span style="opacity:.55">↳ </span>' : ''}${esc((w.icon || '') + ' ' + (w.label || w.id))}</span>
                    <em>${esc(widgetTypeShortName(w.type))} · ${esc(posText)}${promptHint ? ' · 有提示词' : ''}${esc(parentText)}</em>
                </label>
                <button type="button" class="mari-hud-edit-btn" data-hud-edit="${esc(w.id)}" title="编辑这个控件（含提示词${w.type === 'homemap' ? '和户型 JSON' : w.type === 'rules' ? '和事件规则 JSON' : ''}）">${icon('pencil')}</button>
            </div>`;
        };
        const ordered = orderWidgetsTree(allWidgets);
        const mainWidgets = ordered.filter(e => e.widget && !isSupportOwner(effectiveWidgetOwner(allWidgets, e.widget)));
        // 主持人分组里把 host_director 放最前（原逻辑），子控件紧跟父控件
        mainWidgets.sort((a, b) => (b.widget.type === 'host_director' ? 1 : 0) - (a.widget.type === 'host_director' ? 1 : 0));
        const supportWidgets = ordered.filter(e => e.widget && isSupportOwner(effectiveWidgetOwner(allWidgets, e.widget)));
        const hostCfgBtn = (key) => (key === 'main' && hw)
            ? `<button type="button" class="mari-host-cfg-btn" data-hud-edit="${esc(hw.id)}" title="打开「🎬 下一拍调度」控件，填写主主持 / 配角主持名称、负责角色、阵营和提示词">${icon('settings')} 配置主持人</button>`
            : '';
        const hostGroupHtml = (key, title, name, list, hint) => `
            <div class="mari-host-group" data-host-group="${key}" data-host-name="${esc(name)}">
                <div class="mari-host-group-head"><b>${title} · ${esc(name)}</b><span class="mari-host-group-tools">${hostCfgBtn(key)}<em>${list.length} 个控件</em></span></div>
                <div class="mari-hud-list">${list.length ? list.map(e => rowHtml(e.widget, e.depth, e.parent)).join('') : `<div class="mari-hint">${hint}</div>`}</div>
                <div class="mari-host-resize" data-host-resize="1" title="按住拖动调整这个分组的大小" aria-label="拖动调整分组大小"></div>
            </div>`;
        const widgetRows = [mainWidgets, supportWidgets].some(x => x.length);
    return `
        <div class="mari-settings mari-widget-controls">
            <label><input type="checkbox" data-setting="showHud" ${s.showHud !== false ? 'checked' : ''}> 显示游戏 HUD（地图 / 数值 / 任务 / 角色卡片）</label>
            <div class="mari-hud-manager">
                <div class="mari-presets-head">
                    <b>当前会话的 HUD 控件（拖动归属主持人 / 选显示哪些 / 新增 / 编辑 / 删除）</b>
                    <button type="button" data-mari-action="add-widget">＋ 新增控件</button>
                </div>
                <div class="mari-hint">主持人名称、负责角色和提示词在「${icon('settings')} 配置主持人」按钮里改（就是 🎬 下一拍调度控件）。把控件卡片拖到对应主持人分组：主持人发消息生成时只带上自己名下的控件（没分组的默认归主主持，子控件未填归属时跟随父控件）。每个控件都能点 ${icon('pencil')} 编辑自己的标题、配置和「提示词」；「所属父控件」只表示归属（子控件仍独立显示、独立拖动和定位），父控件隐藏时子控件一起隐藏，删除父控件只把子控件变回独立控件；勾选 = 显示，取消勾选 = 只是隐藏（数据和存档保留）。全部控件都能按住标题栏拖到任意位置（位置按当前会话记住）。秘语 Hub / NTR 模拟也可以在这里快捷添加和编辑。</div>
                <div class="mari-host-groups">
                    ${hostGroupHtml('main', '🎭 主主持', mainHostName, mainWidgets, '把主主持要带的控件拖到这里。')}
                    ${hostGroupHtml('support', '🎭 配角主持', supportHostName, supportWidgets, '把配角主持要带的控件拖到这里。')}
                </div>
                <div class="mari-hint">${widgetRows ? '' : (state ? '当前会话还没有 HUD 控件。点「＋ 新增控件」自己做一个，或在向导里让 AI 生成一套。进入已有主持会话时，旧版家庭户型图 / 节点地图会自动迁移成这里的控件。' : '还没有进入 Marinara 会话。打开一个会话后可以在这里管理它的 HUD 控件。')}</div>
                <div class="mari-hud-presets">
                    <span>快捷添加：</span>
                    <button type="button" data-mari-action="add-widget-preset" data-preset="homemap">${icon('home')} 家庭户型图</button>
                    <button type="button" data-mari-action="add-widget-preset" data-preset="nodemap">${icon('map')} 节点地图</button>
                    <button type="button" data-mari-action="add-widget-preset" data-preset="rules">${icon('zap')} 事件规则</button>
                    <button type="button" data-mari-action="add-widget-preset" data-preset="bond">${icon('heart')} 好感 / 欲望</button>
                    <button type="button" data-mari-action="add-widget-preset" data-preset="risk">${icon('alert-triangle')} 风险值</button>
                    <button type="button" data-mari-action="add-widget-preset" data-preset="timer">${icon('clock')} 倒计时</button>
                    <button type="button" data-mari-action="add-widget-preset" data-preset="notes">${icon('square-pen')} 线索清单</button>
                    <button type="button" data-mari-action="add-widget-preset" data-preset="bag">${icon('backpack')} 背包</button>
                    <button type="button" data-mari-action="add-widget-preset" data-preset="schedule">${icon('clock')} 作息调度台</button>
                    <button type="button" data-mari-action="add-widget-preset" data-preset="hub">💬 秘语 Hub</button>
                    <button type="button" data-mari-action="add-widget-preset" data-preset="ntr">👁 NTR 模拟</button>
                </div>
            </div>
            <label>${icon('puzzle')} 控件融入提示词（所有控件共用，自动加在每个控件规则最前面；清空 = 不加）
                <textarea data-setting="pluginIntegrationPrompt" rows="4" spellcheck="false" placeholder="这是插件融入，结合历史记录和插件信息，让故事自然而然地发展。当插件的信息和当前剧情不符时，可能是用户修改了聊天记录或者增删了插件。本回合请根据历史记录合理更新数值。">${esc(s.pluginIntegrationPrompt != null ? s.pluginIntegrationPrompt : DEFAULT_PLUGIN_INTEGRATION_PROMPT)}</textarea>
            </label>
            <div class="mari-hint">修改后自动保存。秘语 Hub、NTR 模拟以及以后新增的控件在拼自己的规则块（协议 / 场景 / 标签）之前都会先拼上这段，让模型在聊天记录被改过或控件增删后，也能结合历史记录把控件状态合理更新，不生硬照抄过期信息。</div>
                    </div>`;
}

export function renderSettings(s, rulesets, state) {
    const gmPromptValue = (state && state.gmPrompt) || '';
    const diceOn = !!(state && state.diceEnabled === true);
    const options = rulesets.map(r => `<option value="${esc(r.id)}" ${s.rulesetId === r.id ? 'selected' : ''}>${esc(r.name)}${r.builtin ? '（内置）' : ''}</option>`).join('');
    const group = (id, title, body, hint = '') => `<details class="mari-set-group" data-set-group="${id}" ${openSettingsGroups.has(id) ? 'open' : ''}><summary>${title}</summary><div class="mari-set-body">${hint ? `<div class="mari-hint">${hint}</div>` : ''}${body}</div></details>`;

    const basicBody = `
        <label><input type="checkbox" data-setting="enabled" ${s.enabled ? 'checked' : ''}> ${icon('plug')} 总开关：启用 Marinara 全部功能（取消勾选 = 一键停用插件的一切界面与自动行为）</label>
        <label><input type="checkbox" data-setting="autoInject" ${s.autoInject ? 'checked' : ''}> 自动注入分层提示词（把当前世界 / 角色 / HUD 控件提示词等发给模型）</label>
        <label><input type="checkbox" data-setting="autoProcess" ${s.autoProcess ? 'checked' : ''}> 自动解析并执行回包标签（把模型回复里的标签执行并把正文清理干净）</label>`;

    const uiBody = `
        <label>界面主题（言渊台皮肤：只换配色与光效，不影响功能；三套皮肤共用同一套控件）
            <select data-setting="uiTheme">${themeOptionsHtml(s.uiTheme)}</select></label>
        <label><input type="checkbox" data-setting="showPanel" ${s.showPanel ? 'checked' : ''}> 显示状态面板</label>
        <label><input type="checkbox" data-setting="showStage" ${s.showStage ? 'checked' : ''}> 显示舞台层（背景 / 立绘）</label>
        <label>舞台透明度 <input type="number" min="0.1" max="1" step="0.05" data-setting="stageOpacity" value="${s.stageOpacity}"></label>
        <label><input type="checkbox" data-setting="autoAssets" ${s.autoAssets !== false ? 'checked' : ''}> 每回合自动生成场景图 / 战斗场景 / 人物头像（免费文生图）</label>
        <label><input type="checkbox" data-setting="writeCardsToChat" ${s.writeCardsToChat ? 'checked' : ''}> 把数值变化卡写入聊天记录</label>
        <label><input type="checkbox" data-setting="showNextBar" ${s.showNextBar !== false ? 'checked' : ''}> 显示「下一步」按钮条（选项可点；主持模式另有「让主持人继续」）</label>
        <label><input type="checkbox" data-setting="gameScreen" ${s.gameScreen !== false ? 'checked' : ''}> 使用原版风格全屏游戏界面（逐段「下一步」+ 打字机 + 左上天数/地图 + 四角 HUD 图标 + 底部 记录/背包/战斗/自动播放；酒馆群聊仍负责记录历史）</label>
        <label>打字机速度（每 28ms 打出的字数，1~12）<input type="number" min="1" max="12" step="1" data-setting="typeSpeed" value="${Number(s.typeSpeed) || 1}"></label>
        <label>自动播放段落间隔（毫秒，默认 900）<input type="number" min="100" max="10000" step="100" data-setting="autoPlayDelay" value="${Number(s.autoPlayDelay) || 900}"></label>`;

    const gameOnly = state && state.mode === 'game';
    const roleplayOnly = state && state.mode === 'roleplay';
    const modeHint = '<div class="mari-hint">当前既不是主持模式也不是扮演模式；切到任一模式后会多出对应的回合指令选项。</div>';
    const gmBody = `
        ${gameOnly ? `
        <label><input type="checkbox" data-setting="gameAutoNarrate" ${s.gameAutoNarrate !== false ? 'checked' : ''}> 主持模式由主持人统一叙事（点选项 / 输入发送后只生成一条「旁白」回合，不走酒馆群聊的群发回复）</label>
        <label>主持回合回复长度（tokens，0 = 跟随酒馆全局「回复长度」，程序不改 max_tokens；填正数才按此值生成）
            <input type="number" min="0" max="32768" step="256" data-setting="gameReplyTokens" value="${Number(s.gameReplyTokens) || 0}"></label>
        <label><input type="checkbox" data-chat-flag="autoChoices" ${state.autoChoices !== false ? 'checked' : ''}> 每回合结尾要求主持人给「下一步」选项（关 = 不要求、没有选项按钮）</label>
        <label><input type="checkbox" data-chat-flag="lightDice" ${state.lightDice !== false ? 'checked' : ''}> 轻量主持也主动掷骰（无属性表，d20 对 DC，骰面直接显示在消息末尾）</label>
        <label><input type="checkbox" data-chat-flag="diceEnabled" ${diceOn ? 'checked' : ''}> 启用完整骰子检定与属性面板（进阶：属性 / 技能 / 背包 / 规则集）</label>
        <label><input type="checkbox" data-chat-flag="speakerLines" ${state.speakerLines !== false ? 'checked' : ''}> 原版台词行语法：[名字] [main|side|thought|whisper:目标|action] [表情]: 内容（全屏叙述界面按段显示 + 切立绘表情）</label>
        <label>台词行格式说明（发给主持人的 &lt;output_format&gt;，留空用内置默认；只作用于当前聊天）
            <textarea data-chat-text="speakerLineRules" rows="3" placeholder="留空 = 内置默认：叙述段 + 台词行 [Name] [main|side|whisper:Target|thought|action] [expression]: 内容">${esc(state.speakerLineRules || '')}</textarea></label>
        <label>「▶ 让主持人继续」时发给主持人的指令（留空用内置，存在本扩展设置里）
            <textarea data-setting="nextTurnPrompt" rows="3" placeholder="留空 = 内置指令：玩家没输入，请主持人按当前场景、角色动机和任务把剧情自然往下推一步，结尾给 [choices] 选项，不替玩家决策">${esc(s.nextTurnPrompt || '')}</textarea></label>
        <label>「点选项 / 玩家输入行动」时发给主持人的指令（留空用内置；支持 {{action}} 代表玩家这回合的行动/选择）
            <textarea data-setting="playerTurnPrompt" rows="3" placeholder="留空 = 内置：玩家本回合行动「{{action}}」——请主持人写这一行动的后果与在场角色的反应，该掷骰就掷骰，结尾给 [choices] 选项">${esc(s.playerTurnPrompt || '')}</textarea></label>
        <label>群聊主持模式的回合指令（改写酒馆自带的「只写某某的回复」提示；留空用内置，支持 {{char}}、{{world}}）
            <textarea data-setting="groupGmNudge" rows="3" placeholder="留空 = 内置：以主持人 GM 身份叙事，{{char}} 参演，照常输出标签/掷骰，结尾给 [choices] 选项">${esc(s.groupGmNudge || '')}</textarea></label>
        <label>全屏游戏界面「${icon('map')} 再生成一张地图」时发给主持人的指令（留空用内置：让主持人用 [map_update: …] 重绘当前区域节点地图）
            <textarea data-setting="mapRegenPrompt" rows="3" placeholder="留空 = 内置：先用一句旁白带过，再用 [map_update: new_location=… connected_to=… node_emoji=…] 补全并连接当前区域的地点，结尾给 [choices]">${esc(s.mapRegenPrompt || '')}</textarea></label>
        <label>全屏游戏界面「战斗」按钮发给主持人的指令（留空用内置：立刻引入一场符合题材 / 热度的战斗或冲突遭遇并 [state: combat]）
            <textarea data-setting="combatPrompt" rows="3" placeholder="留空 = 内置：不等待玩家行动，立刻在当前场景引入紧张遭遇（冲突 / 对峙 / 强势突进），用 [state: combat] 标记，结尾给 [choices]">${esc(s.combatPrompt || '')}</textarea></label>` : roleplayOnly ? `
        <label>扮演模式字数控制（最大输出 tokens，0 = 不限制，跟随酒馆 / 模型自己的回复长度；这里只管单次输出上限，不规定剧情写多少字——篇幅请写在下面的提示词里）
            <input type="number" min="0" max="32768" step="64" data-setting="roleplayReplyTokens" value="${Number.isFinite(Number(s.roleplayReplyTokens)) ? Number(s.roleplayReplyTokens) : 0}"></label>
        <label>扮演模式 · 玩家输入后的即时回应指令（留空用内置；支持 {{action}} 代表玩家刚说的话 / 做的事；会带上地图算出的每个角色感知卡）
            <textarea data-setting="roleplayTurnPrompt" rows="4" placeholder="留空 = 内置：只写能感知到玩家行动的角色，按提示词设定的篇幅与风格立刻给出反应，[角色名] [main] [表情]: 台词 格式，不替玩家行动">${esc(s.roleplayTurnPrompt || '')}</textarea></label>
        <label>扮演模式 ·「下一步 / 继续」时发给角色的指令（留空用内置）
            <textarea data-setting="roleplayContinuePrompt" rows="3" placeholder="留空 = 内置：无人行动时让离玩家最近或最紧张的角色做一个自主动作 / 反应，推进一小步；篇幅与风格由提示词决定">${esc(s.roleplayContinuePrompt || '')}</textarea></label>` : modeHint}
        <label>主持人自定义提示词（存在当前聊天里）
            <textarea id="mari-gm-prompt" rows="5" placeholder="留空使用内置主持人提示">${esc(gmPromptValue)}</textarea></label>
        <div class="mari-section">
            <button data-mari-action="save-gm">保存主持人提示词</button>
        </div>`;

    const logBody = `
        <div class="mari-llm-price">
            <label><input type="checkbox" data-setting="llmLogEnabled" ${s.llmLogEnabled !== false ? 'checked' : ''}> 记录大模型请求日志（「日志」页里看每次发给模型的内容、模型返回、tokens、花费）</label>
            <div class="mari-price-grid">
                <label>输入单价 · 未命中缓存（元 / 百万 tokens）
                    <input type="text" class="mari-price-input" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="0" data-setting="llmPriceIn" value="${Number(s.llmPriceIn) || 0}"></label>
                <label>输入单价 · 缓存命中（元 / 百万 tokens）
                    <input type="text" class="mari-price-input" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="0" data-setting="llmPriceCache" value="${Number(s.llmPriceCache) || 0}"></label>
                <label>输出单价（元 / 百万 tokens）
                    <input type="text" class="mari-price-input" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="0" data-setting="llmPriceOut" value="${Number(s.llmPriceOut) || 0}"></label>
            </div>
            <div class="mari-hint">填你用的模型在平台上的标价（元 / 百万 tokens），点一下框、改完自动保存（不用按回车）。「日志」里按估算 tokens 折算大约花了多少钱：输入里与上一次请求开头相同的部分算「缓存命中」，按缓存单价算；其余输入按未命中单价算；模型返回按输出单价算。三个都填 0 就只显示 tokens、不算钱。</div>
        </div>`;

    const presetsBody = `
        <div class="mari-presets">
            <div class="mari-presets-head">
                <b>提示词预设（发给模型的大段说明，全部可改、自动保存、默认中文）</b>
                <button data-mari-action="reset-all-presets" type="button">全部恢复默认</button>
            </div>
            <div class="mari-hint">改完点每项的「保存」立即生效（不用重启）；「恢复默认」只恢复这一项。带 {{占位符}} 的预设请保留占位符。和 HUD 控件有关的提示词全部集中在「${icon('sliders-horizontal')} 提示词预设 → HUD 控件」分组：每回合 [widget] 更新标签、建世界控件设计规则、控件 JSON 模板、勾选预置控件的保留规则；每个控件自己的运行逻辑在「${icon('puzzle')} 控件」标签页里点 ${icon('pencil')} 改，预置控件在创建世界向导里勾选和管理。</div>
            <div id="mari-prompt-presets"><div class="mari-hint">正在读取预设…</div></div>
        </div>`;

    const advBody = `
        <label>默认规则集 <select id="mari-ruleset-select">${options}</select></label>
        <div class="mari-section">
            <button data-mari-action="reset">清空当前聊天状态</button>
        </div>`;

    const presetLib = Array.isArray(s.presetWidgets) ? s.presetWidgets : [];
    const presetPickerHtml = (key, label) => {
        const selIds = new Set(Array.isArray(s[key]) ? s[key].map(String) : []);
        const boxes = presetLib.length
            ? presetLib.map(w => `<label class="mari-launch-preset-item" style="display:inline-flex;align-items:center;gap:4px;margin:2px 10px 2px 0"><input type="checkbox" data-launch-preset-key="${key}" value="${esc(w.id)}" ${selIds.has(String(w.id)) ? 'checked' : ''}> ${esc((w.icon || '') + ' ' + (w.label || w.id))}</label>`).join('')
            : '<div class="mari-hint">预置控件库尚未加载，稍后重开设置页即可勾选。</div>';
        return `<div class="mari-launch-preset-group"><div style="margin:4px 0 2px;font-weight:600">${label}</div>${boxes}</div>`;
    };
    const launchBody = `
        <label><input type="checkbox" data-setting="roleplaySpeakerLock" ${s.roleplaySpeakerLock !== false ? 'checked' : ''}> 扮演模式发言锁定（程序指定唯一回应角色；玩家说「王建国睡着了」后王建国不再接话或乱入）</label>
        <label><input type="checkbox" data-setting="roleplayGameScreen" ${s.roleplayGameScreen === true ? 'checked' : ''}> 扮演模式开启原版全屏游戏界面（默认关闭，保持角色卡原生聊天界面）</label>
        <label><input type="checkbox" data-setting="conversationParseTags" ${s.conversationParseTags === true ? 'checked' : ''}> 对话模式也解析游戏标签（默认关闭：纯角色聊天，不跑数值 / 标签）</label>
        ${presetPickerHtml('gameDefaultPresetIds', '主持（Game）模式默认加入的预置控件包：')}
        ${presetPickerHtml('roleplayDefaultPresetIds', '扮演（Roleplay）模式默认加入的预置控件包：')}
        <div class="mari-hint">所有静默生成（开场、蓝图、作息、扮演推进）默认 responseLength = null：回复长度完全由你在酒馆里设置的「回复长度」决定，插件不预留也不强改。大段提示词（开场指令、发言锁定块、对话规则等）在上方「提示词预设 → 开局与扮演」里可改并落盘。</div>`;

    return `
        <div class="mari-settings">
            <div class="mari-hint">设置已按功能收起：点下面任意一栏展开；每栏只显示相关选项，不用再翻长页面找功能。</div>
            ${group('launch', '🎬 开局与三模式默认', launchBody)}
            ${group('basic', `${icon('plug')} 基础开关`, basicBody)}
            ${group('ui', `${icon('monitor')} 界面与显示`, uiBody)}
            ${group('gm', `${icon('gamepad-2')} 主持、回合与提示词`, gmBody)}
            ${group('prompts', `${icon('sliders-horizontal')} 提示词预设`, presetsBody)}
            ${group('log', `${icon('bar-chart-3')} 大模型日志与费用`, logBody)}
            ${group('adv', `${icon('settings')} 规则与存档`, advBody)}
        </div>
    `;
}
