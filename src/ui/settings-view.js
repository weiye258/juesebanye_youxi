// 面板「设置」页渲染（P3 从 ui.js 拆出）：renderSettings + 分组展开状态 openSettingsGroups
import { esc } from '../core/dom.js';
import { icon } from './icons.js';
import { themeOptionsHtml } from './theme.js';
import { SCHEDULE_GEN_DEFAULT_PROMPT } from '../schedule.js';
export const openSettingsGroups = new Set(['basic']);

export function renderSettings(s, rulesets, state) {
    const gmPromptValue = (state && state.gmPrompt) || '';
    const diceOn = !!(state && state.diceEnabled === true);
    const options = rulesets.map(r => `<option value="${esc(r.id)}" ${s.rulesetId === r.id ? 'selected' : ''}>${esc(r.name)}${r.builtin ? '（内置）' : ''}</option>`).join('');
    const allWidgets = (state && state.hud && state.hud.widgets) || [];
    const hiddenSet = new Set();
    if (state && state.chatId) {
        try { JSON.parse(localStorage.getItem(`mari.hiddenWidgets.${state.chatId}`) || '[]').forEach(id => hiddenSet.add(String(id))); } catch (_) { /* ignore */ }
    }
    const widgetTypeZh = { progress_bar: '进度条', gauge: '仪表', relationship_meter: '关系条', counter: '计数器', stat_block: '数值块', list: '清单', inventory_grid: '背包', timer: '倒计时', homemap: '家庭户型图', nodemap: '节点地图', rules: '事件规则', pairstage: '双人姿势', schedule: '作息调度台' };
    const widgetRows = allWidgets.map(w => {
        const posText = w.type === 'homemap' ? '左上地图区·可拖' : w.type === 'nodemap' ? '左上地图区·可拖' : w.type === 'rules' ? '右侧·可拖（显示触发状态）' : (w.position === 'hud_right' ? '右侧·可拖' : '左下·可拖');
        const promptHint = String(w.prompt || '').trim();
        return `
        <div class="mari-hud-item">
            <label class="mari-hud-item-main">
                <input type="checkbox" data-hud-widget="${esc(w.id)}" ${hiddenSet.has(String(w.id)) ? '' : 'checked'}>
                <span>${esc((w.icon || '') + ' ' + (w.label || w.id))}</span>
                <em>${esc(widgetTypeZh[w.type] || w.type || '')} · ${esc(posText)}${promptHint ? ' · 有提示词' : ''}</em>
            </label>
            <button type="button" class="mari-hud-edit-btn" data-hud-edit="${esc(w.id)}" title="编辑这个控件（含提示词${w.type === 'homemap' ? '和户型 JSON' : w.type === 'rules' ? '和事件规则 JSON' : ''}）">${icon('pencil')}</button>
        </div>`;
    }).join('');
    const group = (id, title, body, hint = '') => `<details class="mari-set-group" data-set-group="${id}" ${openSettingsGroups.has(id) ? 'open' : ''}><summary>${title}</summary><div class="mari-set-body">${hint ? `<div class="mari-hint">${hint}</div>` : ''}${body}</div></details>`;

    const basicBody = `
        <label><input type="checkbox" data-setting="enabled" ${s.enabled ? 'checked' : ''}> ${icon('plug')} 总开关：启用 Marinara 全部功能（取消勾选 = 一键停用插件的一切界面与自动行为）</label>
        <label><input type="checkbox" data-setting="autoInject" ${s.autoInject ? 'checked' : ''}> 自动注入分层提示词（把当前世界 / 角色 / HUD 控件提示词等发给模型）</label>
        <label><input type="checkbox" data-setting="autoProcess" ${s.autoProcess ? 'checked' : ''}> 自动解析并执行回包标签（把模型回复里的标签执行并把正文清理干净）</label>`;

    const presetWidgets = Array.isArray(s.presetWidgets) ? s.presetWidgets : [];
    const presetRows = presetWidgets.map(w => {
        const pv = String(w.prompt || '').trim();
        return `<div class="mari-hud-item mari-preset-widget-item">
            <div class="mari-preset-widget-row">
                <span class="mari-preset-widget-title"><b>${esc((w.icon || '') + ' ' + (w.label || w.id))}</b><em>${esc(widgetTypeZh[w.type] || w.type || '')} · 点右侧编辑按钮查看 / 修改</em></span>
                <button type="button" class="mari-hud-edit-btn" data-preset-widget-edit="${esc(w.id)}" title="查看 / 修改这个预置控件的标题、数值和生成逻辑（prompt）">${icon('pencil')}</button>
            </div>
            <div class="mari-preset-widget-prompt">${esc(pv || '（还没有填写生成逻辑）')}</div>
        </div>`;
    }).join('');
    const presetWidgetsBody = `
        <div class="mari-hud-manager mari-preset-widgets-box">
            <div class="mari-presets-head">
                <b>${icon('puzzle')} 预置 HUD 控件库（展示 / 查看 / 修改；创建世界时在向导里选择加入哪些）</b>
                <span style="display:flex;gap:6px;flex-wrap:wrap">
                    <button type="button" data-mari-action="preset-widgets">管理 / 新增 / 修改预置控件</button>
                </span>
            </div>
            <div class="mari-hint">这里只是控件库：展示每个预置控件的内容和它自己的运行逻辑（prompt），点 ${icon('pencil')} 查看 / 修改，或点右上角「管理 / 新增 / 修改预置控件」新增 / 删除。创建世界时在向导「世界」步骤勾选要加入哪些控件；勾选的会整份拼进生成提示词并原样加入新世界，没勾选或删除的不会出现。每个控件的「提示词」只决定这一个控件怎么运行。所有 HUD 控件共用的规则（每回合 [widget] 更新标签、建世界时怎么设计控件、怎么保留勾选的控件）已经集中放在「${icon('sliders-horizontal')} 提示词预设 → HUD 控件」一处，不在这里重复。 <button type="button" data-mari-action="open-hud-presets">${icon('sliders-horizontal')} 打开 HUD 控件相关提示词预设</button></div>
            <div class="mari-hud-list">${presetRows || '<div class="mari-hint">预置控件库现在是空的（被删光了）。可以点右上角「管理 / 新增 / 修改预置控件」重新添加，或打开已有 Marinara 聊天后用「从当前会话导入」把旧控件找回来；创建世界时在向导里勾选要加入的控件。</div>'}</div>
        </div>`;
    const hudBody = `
        <label><input type="checkbox" data-setting="showHud" ${s.showHud !== false ? 'checked' : ''}> 显示游戏 HUD（地图 / 数值 / 任务 / 角色卡片）</label>
        ${presetWidgetsBody}
        <div class="mari-hud-manager">
            <div class="mari-presets-head">
                <b>当前会话的 HUD 控件（选显示哪些 / 新增 / 编辑 / 删除 / 拖动位置）</b>
                <button type="button" data-mari-action="add-widget">＋ 新增控件</button>
            </div>
            <div class="mari-hint">点「＋ 新增控件」后可选择的控件类型里包含「${icon('home')} HUD 家庭户型图」和「${icon('map')} 节点地图」。每个控件都能点 ${icon('pencil')} 编辑自己的标题、配置和「提示词」：提示词就是这个控件的生成 / 运行逻辑（代表什么、何时更新、归零 / 危险时怎么演），模型设计控件时会写在这里，开局前可在开始画面「${icon('puzzle')} HUD 控件提示词」里看和改，开局和之后每回合都会随控件发给主持人；新增控件会自动加上，删除控件时一起移除。所有控件都能按住标题栏拖到任意位置（位置按当前会话记住）。勾选 = 显示，取消勾选 = 只是隐藏（数据和存档保留）。</div>
            <div class="mari-hud-list">${widgetRows || '<div class="mari-hint">当前会话还没有 HUD 控件。点「＋ 新增控件」自己做一个，或在向导里让 AI 生成一套。进入已有主持会话时，旧版家庭户型图 / 节点地图会自动迁移成这里的控件。</div>'}</div>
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
            </div>
        </div>
        <label>${icon('clock')} 作息调度台 · AI 生成作息提示词（已填入当前生效模板，可直接在这里改并保存落盘；清空则回退内置默认。可用占位符：<code>{{world}}</code> <code>{{player}}</code> <code>{{characters}}</code> <code>{{map_label}}</code> <code>{{rooms}}</code> <code>{{current_time}}</code> <code>{{existing_schedule}}</code> <code>{{extra}}</code> <code>{{language}}</code>）
            <textarea data-setting="scheduleGenPrompt" rows="10" spellcheck="false">${esc(s.scheduleGenPrompt || SCHEDULE_GEN_DEFAULT_PROMPT)}</textarea></label>`;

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
        <label>主持回合回复长度（tokens，默认 4096；酒馆全局「回复长度」默认 300 会让推理模型答成空消息，这里会兜底提升）
            <input type="number" min="256" max="32768" step="256" data-setting="gameReplyTokens" value="${Number(s.gameReplyTokens) || 4096}"></label>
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
            <div class="mari-hint">改完点每项的「保存」立即生效（不用重启）；「恢复默认」只恢复这一项。带 {{占位符}} 的预设请保留占位符。和 HUD 控件有关的提示词全部集中在「HUD 控件」分组：每回合 [widget] 更新标签、建世界控件设计规则、控件 JSON 模板、勾选预置控件的保留规则；每个控件自己的运行逻辑仍在「${icon('puzzle')} HUD 控件与家庭户型图 → 预置控件库」里点 ${icon('pencil')} 改。</div>
            <div id="mari-prompt-presets"><div class="mari-hint">正在读取预设…</div></div>
        </div>`;

    const advBody = `
        <label>默认规则集 <select id="mari-ruleset-select">${options}</select></label>
        <div class="mari-section">
            <button data-mari-action="reset">清空当前聊天状态</button>
        </div>`;

    return `
        <div class="mari-settings">
            <div class="mari-hint">设置已按功能收起：点下面任意一栏展开；每栏只显示相关选项，不用再翻长页面找功能。</div>
            ${group('basic', `${icon('plug')} 基础开关`, basicBody)}
            ${group('hud', `${icon('puzzle')} HUD 控件与家庭户型图`, hudBody, '家庭户型图、事件规则等现在都是 HUD 控件体系里的插件：新增 / 编辑 / 删除都在这里，配置与提示词跟着控件走；创建世界时选哪个才加哪个。')}
            ${group('ui', `${icon('monitor')} 界面与显示`, uiBody)}
            ${group('gm', `${icon('gamepad-2')} 主持、回合与提示词`, gmBody)}
            ${group('prompts', `${icon('sliders-horizontal')} 提示词预设`, presetsBody)}
            ${group('log', `${icon('bar-chart-3')} 大模型日志与费用`, logBody)}
            ${group('adv', `${icon('settings')} 规则与存档`, advBody)}
        </div>
    `;
}
