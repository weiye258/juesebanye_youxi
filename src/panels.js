import { zhTone, zhDifficulty, zhAttr, zhPool, zhSide, zhStyle, zhCheckpointLabel, zhLogType } from './zh.js';

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const attrs = ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA'];
const fmtDate = v => String(v || '').replace('T', ' ').slice(0, 16);

const HEATS = [
    { id: 'plain', label: '清汤（不涉及）' },
    { id: 'warm', label: '暧昧（擦边/张力）' },
    { id: 'adult', label: '成人向（情色）' },
    { id: 'intense', label: '浓烈（高浓度）' },
];

export function renderWorldPanel(state) {
    const w = state.world || {};
    const heat = w.heat || 'adult';
    const heatOpts = HEATS.map(h => `<option value="${h.id}" ${h.id === heat ? 'selected' : ''}>${h.label}</option>`).join('');
    const mapNodes = (state.active?.map?.nodes || []);
    const widgets = (state.hud?.widgets || []);
    const quests = (state.journal?.quests || []);
    const npcs = (w.npcs || []).map(n => `<div class="mari-row"><b>${n.avatarUrl ? `<img class="mari-npc-av" src="${esc(n.avatarUrl)}" alt="${esc(n.name)}" loading="lazy">` : ''}${esc(n.name)}</b><span>${esc(n.role || '')}${n.location ? ` · ${esc(n.location)}` : ''} · 声望 ${n.reputation ?? 0}</span></div>`).join('');
    const locs = (w.locations || []).map(l => `<div class="mari-row"><b>${esc(l.name)}</b><span>${esc(l.description || '')}</span></div>`).join('');
    const clocks = (state.clocks || []);
    const factions = (w.factions || []);
    const partyArcs = (w.partyArcs || []);
    const charCards = (w.characterCards || []);
    const spoilerBits = [];
    if (w.storyArc) spoilerBits.push(`<div class="mari-row"><b>主线暗线</b><span>${esc(w.storyArc)}</span></div>`);
    if ((w.plotTwists || []).length) spoilerBits.push(`<div class="mari-row"><b>反转</b><span>${esc(w.plotTwists.join(' ｜ '))}</span></div>`);
    if (factions.length) spoilerBits.push(`<div class="mari-row"><b>势力</b><span>${esc(factions.map(f => `${f.name}${f.description ? `：${f.description}` : ''}`).join(' ｜ '))}</span></div>`);
    if (partyArcs.length) spoilerBits.push(`<div class="mari-row"><b>队伍个人弧线</b><span>${esc(partyArcs.map(a => `${a.name}：${a.arc}`).join(' ｜ '))}</span></div>`);
    if (charCards.length) spoilerBits.push(`<div class="mari-row"><b>角色卡</b><span>${esc(charCards.map(c => `${c.name}${c.class ? `[${c.class}]` : ''}${c.shortDescription ? `：${c.shortDescription}` : ''}`).join(' ｜ '))}</span></div>`);
    if (w.artStylePrompt) spoilerBits.push(`<div class="mari-row"><b>美术风格</b><span>${esc(w.artStylePrompt)}</span></div>`);
    if (w.openingSituation) spoilerBits.push(`<div class="mari-row"><b>开场引子</b><span>${esc(w.openingSituation)}</span></div>`);
    return `
        <div class="mari-section">
            <h4>世界概览</h4>
            <div class="mari-grid">
                <div>名称</div><div>${esc(w.name || '—')}</div>
                <div>题材 / 基调</div><div>${esc(w.genre || '—')} · ${esc(zhTone(w.tone))}</div>
                <div>难度</div><div>${esc(zhDifficulty(w.difficulty || '普通'))}</div>
            </div>
            <label>色色尺度（影响每轮注入的尺度准则）
                <select id="mari-world-heat">${heatOpts}</select>
            </label>
            <button data-mari-action="save-heat">保存尺度</button>
            <textarea id="mari-world-overview" rows="5" placeholder="世界设定（永久有效，每轮都会带给 AI）">${esc(w.overview || '')}</textarea>
            <button data-mari-action="save-world">保存概览</button>
        </div>
        <div class="mari-section">
            <h4>地图 / HUD / 任务（Marinara 原版世界生成）</h4>
            <div class="mari-hint">按 Marinara 原版世界生成流程（原版提示词 + 原版 JSON 结构）补全：世界概述、地图地点、开局 NPC、角色卡、队伍个人弧线、势力、压力时钟、HUD 控件（左下 / 右侧数值、风险仪表盘、倒计时等）、任务种子。已写好的世界概述会保留。</div>
            <button data-mari-action="generate-world">✨ 生成 / 重生成世界蓝图（地图 · NPC · HUD · 任务 · 时钟）</button>
            <div class="mari-grid" style="margin-top:8px">
                <div>地图</div><div>${mapNodes.length ? esc(mapNodes.map(n => n.name).join('、')) : '—'}</div>
                <div>HUD</div><div>${widgets.length ? esc(widgets.map(x => x.label).join('、')) : '—'}</div>
                <div>任务</div><div>${quests.length ? esc(quests.map(q => (q.done ? '✓' : '') + q.title).join('、')) : '—'}</div>
                <div>压力时钟</div><div>${clocks.length ? esc(clocks.map(c => `${c.name} ${c.now}/${c.size}`).join('、')) : '—'}</div>
                <div>人物 / 势力</div><div>${npcs ? `${(w.npcs || []).length} 人` : '0 人'} · ${factions.length} 个势力</div>
            </div>
            ${spoilerBits.length ? `<details class="mari-spoiler"><summary>隐藏设定与蓝图明细（剧透，点开看）</summary>${spoilerBits.join('')}</details>` : ''}
        </div>
        <div class="mari-section">
            <h4>地点（${(w.locations || []).length}）</h4>${locs || '<div class="mari-empty">暂无</div>'}
        </div>
        <div class="mari-section">
            <h4>人物（${(w.npcs || []).length}）</h4>${npcs || '<div class="mari-empty">暂无</div>'}
        </div>
        <div class="mari-section">
            <h4>用一段世界 JSON 初始化</h4>
            <textarea id="mari-world-json" rows="5" placeholder='粘贴 JSON，例如：{"name":"世界名","overview":"世界概述","startingMap":{"regions":[{"id":"region_1","name":"客厅"}]},"hudWidgets":[{"id":"risk","type":"gauge","label":"暴露风险值"}]}'></textarea>
            <button data-mari-action="init-world">初始化世界</button>
        </div>
    `;
}

export function renderPartyPanel(state) {
    const diceOn = state.diceEnabled === true;
    const chars = (state.hud?.chars || []);
    const cards = chars.map(c => `
        <div class="mari-char-editor" data-name="${esc(c.name)}">
            <div class="mari-row"><b>${esc(c.name)}</b>
                <label style="margin:0"><input type="checkbox" data-char-field="present" ${c.present !== false ? 'checked' : ''}> 在场</label>
            </div>
            <div class="mari-grid">
                <div>关系</div><div><input type="text" data-char-field="stage" value="${esc(c.stage || '')}" placeholder="暧昧 / 恋人 / 陌生…"></div>
                <div>好感</div><div><input type="number" min="0" max="100" data-char-field="affection" value="${Number(c.affection) || 0}"></div>
                <div>欲望</div><div><input type="number" min="0" max="100" data-char-field="desire" value="${Number(c.desire) || 0}"></div>
                <div>心情</div><div><input type="text" data-char-field="mood" value="${esc(c.mood || '')}" placeholder="羞怯 / 生气 / 期待…"></div>
                <div>衣着</div><div><input type="text" data-char-field="outfit" value="${esc(c.outfit || '')}" placeholder="浴衣半褪 / 只穿衬衫…"></div>
            </div>
            <textarea data-char-field="look" rows="2" placeholder="外貌 / 身体状态">${esc(c.look || '')}</textarea>
            <textarea data-char-field="thinks" rows="2" placeholder="内心想法（只有角色自己知道）">${esc(c.thinks || '')}</textarea>
            <button data-mari-action="save-char" data-name="${esc(c.name)}">保存 ${esc(c.name)}</button>
        </div>
    `).join('');
    const sheetRows = diceOn ? (state.party || []).map(p => {
        const s = p.sheet || {};
        const inputs = attrs.map(k => `<label>${zhAttr(k)} <input type="number" data-attr="${esc(p.name)}" data-key="${k}" value="${Number(s.attributes?.[k] ?? 10)}"></label>`).join('');
        const pools = Object.entries(s.pools || {}).map(([k, v]) => `<span>${esc(zhPool(k))} ${v.value}/${v.max}</span>`).join(' · ');
        return `<div class="mari-party-card">
            <div class="mari-row"><b>${esc(p.name)}</b><span>${pools}</span></div>
            <div class="mari-attrs">${inputs}</div>
            <button data-mari-action="save-sheet" data-name="${esc(p.name)}">保存属性</button>
        </div>`;
    }).join('') : '';
    return `
        <div class="mari-section">
            <h4>角色追踪（好感 / 欲望 / 衣着 / 内心）</h4>
            <div class="mari-hint">这些数值 AI 每回合会通过 [char] / [bond] 指令自动更新，也可以在这里手动改（吃醋、换装、跳时间线时用）。</div>
            ${cards || '<div class="mari-empty">还没有角色。聊一轮或点下方加入。</div>'}
            <div class="mari-quick"><input id="mari-new-char" placeholder="加入角色名">
                <button data-mari-action="add-char">加入</button>
            </div>
        </div>
        ${diceOn ? `<div class="mari-section">
            <h4>队伍属性（骰子模式）</h4>
            ${sheetRows || '<div class="mari-empty">队伍为空</div>'}
            <div class="mari-quick"><input id="mari-new-party" placeholder="新队员名字"><button data-mari-action="add-party">加入</button></div>
        </div>` : ''}
    `;
}

export function renderStagePanel(state) {
    const st = state.stage || {};
    const sprites = (st.sprites || []).map(s => `<div class="mari-row"><b>${esc(s.name)}</b><span>${esc(zhSide(s.side))} · ${esc(s.expression || '默认表情')} · ${s.size || 60}%</span></div>`).join('');
    return `
        <div class="mari-section">
            <h4>背景</h4>
            <input id="mari-stage-bg" value="${esc(st.background || '')}" placeholder="背景图片链接">
            <button data-mari-action="save-stage">保存背景</button>
        </div>
        <div class="mari-section">
            <h4>精灵槽（${(st.sprites || []).length}）</h4>
            ${sprites || '<div class="mari-empty">暂无精灵。由 AI 回复里的表情/舞台指令自动生成。</div>'}
        </div>
        <div class="mari-hint">舞台由 AI 回复里的方括号指令控制（下面只是语法说明，不用你手打）：[bg: 场景描述] 换背景，[emote 表情] 换表情。</div>
    `;
}

export function renderDirectorPanel(state) {
    const d = state.director || {};
    const plot = d.secretPlot || {};
    return `
        <div class="mari-section">
            <h4>剧情导演 · 推动剧情</h4>
            <div class="mari-quick">
                <button data-mari-action="push-story" data-style="natural">自然推进（一次）</button>
                <button data-mari-action="push-story" data-style="random">随机事件（一次）</button>
            </div>
            <div class="mari-hint">当前：${d.pushStory ? esc(zhStyle(d.pushStory.style)) : '未启用'}</div>
        </div>
        <div class="mari-section">
            <h4>隐藏长期剧情弧线</h4>
            <label><input type="checkbox" id="mari-plot-enabled" ${plot.enabled ? 'checked' : ''}> 启用隐藏剧情弧线</label>
            <textarea id="mari-plot-arc" rows="6" placeholder="隐藏的长期剧情走向（会注入提示，但不直接展示给你）">${esc(plot.arc || '')}</textarea>
            <button data-mari-action="save-plot">保存弧线</button>
        </div>
    `;
}

export function renderArchivePanel(state) {
    const cps = (state.checkpoints || []).slice().reverse().map(c => `
        <div class="mari-row"><span>${esc(zhCheckpointLabel(c.label))} · 第 ${c.turnNumber} 回合 · ${esc(fmtDate(c.createdAt))}
        ${typeof c.chatIndex === 'number' ? `<span class="mari-cp-tag" title="这个检查点记了当时酒馆聊天记录的位置，恢复时聊天记录会一起回退">含聊天记录（${c.chatIndex} 条）</span>` : `<span class="mari-cp-tag warn" title="创建时没记录聊天位置（旧检查点），恢复只回退数值，不删聊天记录">仅数值·不含聊天记录</span>`}</span>
        <button data-mari-action="restore" data-id="${esc(c.id)}">恢复</button></div>
    `).join('');
    const sessions = (state.sessionSummaries || []).slice().reverse().map(s => `
        <div class="mari-card session"><div class="mari-card-title">第 ${s.sessionNumber} 场摘要</div><div class="mari-card-text">${esc(s.summary)}</div></div>
    `).join('');
    return `
        <div class="mari-section">
            <h4>检查点</h4>
            <button data-mari-action="checkpoint">创建检查点</button>
            ${cps || '<div class="mari-empty">暂无</div>'}
        </div>
        <div class="mari-section">
            <h4>场次 · 当前第 ${state.active?.sessionNumber || 1} 场</h4>
            <div class="mari-quick">
                <button data-mari-action="end-session">结束并摘要</button>
                <button data-mari-action="start-session">开始新场次</button>
            </div>
            ${sessions}
        </div>
    `;
}

// 大模型请求日志里「角色」的中文名
const LLM_ROLE = { system: '系统提示', user: '用户', assistant: '助手', developer: '开发者', tool: '工具', text: '提示词全文', quietPrompt: '插件提示词' };
const fmtInt = n => (n == null ? '—' : Number(n).toLocaleString('en-US'));
const fmtCost = amt => (amt >= 0.01 ? `¥${amt.toFixed(4)}` : `¥${amt.toFixed(6)}`);

// 大模型请求日志：每次生成一张卡（标题 / 耗时 / 估算 tokens / 花费 / 可点开的「发给模型的消息」与「模型返回」）
export function renderLlmLogEntries(entries, opts = {}) {
    const priceIn = Number(opts.priceIn) || 0;
    const priceCache = Number(opts.priceCache) || 0;
    const priceOut = Number(opts.priceOut) || 0;
    const hasAnyPrice = priceIn > 0 || priceCache > 0 || priceOut > 0;
    const list = Array.isArray(entries) ? entries.slice().reverse() : [];
    if (!list.length) {
        return `<div class="mari-empty">还没有大模型请求记录。点「下一步 / 选项 / 发送」让主持人生成一回合后，这里就会出现：本轮发给模型的内容、模型返回、tokens 计数和花费估算。</div>`;
    }
    return list.map((e, i) => {
        const pT = (e.promptTokens == null ? null : Number(e.promptTokens));
        const cT = (e.completionTokens == null ? null : Number(e.completionTokens));
        const tT = (e.totalTokens != null ? Number(e.totalTokens) : ((pT != null && cT != null) ? pT + cT : null));
        const cachedRaw = (e.cachedTokens == null ? null : Number(e.cachedTokens));
        const cached = (cachedRaw != null && pT != null) ? Math.max(0, Math.min(cachedRaw, pT)) : (cachedRaw || 0);
        let cost = '';
        if (pT != null && cT != null && hasAnyPrice) {
            const billedIn = Math.max(0, pT - cached);
            const amt = (billedIn / 1e6) * priceIn + (cached / 1e6) * priceCache + (cT / 1e6) * priceOut;
            cost = `<span class="mari-llm-stat cost" title="按设置里的单价估算：输入未命中 ¥${priceIn} / 百万 tokens，缓存命中 ¥${priceCache} / 百万 tokens，输出 ¥${priceOut} / 百万 tokens">💰 约 ${fmtCost(amt)}</span>`;
        }
        const cachedHtml = (cachedRaw != null && pT != null)
            ? `<span class="mari-llm-stat cache" title="与上一次发给模型的请求开头相同的部分，按平台的上下文缓存估算（估算 tokens，实际以平台账单为准）">♻ 其中缓存命中 ≈${fmtInt(cached)}</span>`
            : '';
        const msgs = (e.request && Array.isArray(e.request.messages)) ? e.request.messages : [];
        const reqHtml = msgs.map(m => {
            const role = LLM_ROLE[m.role] || m.role || '消息';
            const txt = String(m.content == null ? '' : m.content);
            return `<details class="mari-llm-msg"><summary><b>📤 ${esc(role)}</b> · ${txt.length.toLocaleString('en-US')} 字</summary><pre class="mari-llm-pre">${esc(txt)}</pre></details>`;
        }).join('');
        const resp = String(e.responseText == null ? '' : e.responseText);
        const respHtml = e.ok === false
            ? `<div class="mari-llm-err">⚠ 这次生成失败：${esc(e.error || '未知错误')}</div>`
            : `<details class="mari-llm-msg"><summary><b>📥 模型返回的内容</b> · ${resp.length.toLocaleString('en-US')} 字</summary><pre class="mari-llm-pre">${esc(resp || '（空）')}</pre></details>`;
        return `<div class="mari-llm-card${i === 0 ? ' latest' : ''}">
            <div class="mari-llm-head">
                <span class="mari-llm-kind">${esc(e.kind || '模型调用')}</span>
                <span class="mari-llm-time">${esc(fmtDate(e.ts))}${e.durationMs ? ` · 耗时 ${(Number(e.durationMs) / 1000).toFixed(1)} 秒` : ''}</span>
                ${e.ok === false ? '<span class="mari-llm-badge err">失败</span>' : ''}
            </div>
            <div class="mari-llm-stats">
                <span class="mari-llm-stat" title="发给模型的总 tokens（按酒馆分词器估算，实际计费以平台为准）">📤 输入 ≈${fmtInt(pT)} tokens</span>
                ${cachedHtml}
                <span class="mari-llm-stat" title="模型返回内容按同一分词器估算">📥 输出 ≈${fmtInt(cT)} tokens</span>
                <span class="mari-llm-stat">合计 ≈${fmtInt(tT)}</span>
                ${cost || '<span class="mari-llm-stat dim" title="去「设置」页填模型单价（元 / 百万 tokens），这里就会折算大约花了多少钱">未填单价 · 不算钱</span>'}
            </div>
            ${e.captured === false ? '<div class="mari-llm-note">这次没捕获到酒馆最终发给模型的消息（可能酒馆不是 Chat Completion 接口），下面显示的是插件传给酒馆的提示词。</div>' : ''}
            <div class="mari-llm-msgs">${reqHtml}${respHtml}</div>
        </div>`;
    }).join('');
}

export function renderLogPanel(state) {
    const logs = (state.log || []).slice(-60).reverse().map(l => `
        <div class="mari-log-row"><span class="mari-log-type ${esc(l.type)}">${esc(zhLogType(l.type))}</span><span>${esc(l.text)}</span></div>
    `).join('');
    return `
        <div class="mari-section">
            <div class="mari-llm-bar">
                <h4>🧠 大模型请求日志（本轮发给模型的内容 · tokens · 花费）</h4>
                <div class="mari-llm-tools">
                    <button type="button" data-mari-action="refresh-llm-log">🔄 刷新</button>
                    <button type="button" data-mari-action="clear-llm-log">清空</button>
                </div>
            </div>
            <div class="mari-hint">按次数记录「主持回合 / 开场 / 世界生成 / 润色」每次发给大模型的完整消息和模型返回，最多留最近 40 条。tokens 是用酒馆自带分词器估算的（不同模型分词略有差异，实际以平台计费为准）；在「设置」里填上模型的输入 / 输出单价（元 / 百万 tokens），就会折算成大约花了多少钱。点开每条里的「📤 系统提示 / 📤 用户」可以看原文。</div>
            <div id="mari-llm-log"><div class="mari-empty">正在读取大模型日志…</div></div>
        </div>
        <div class="mari-section"><h4>运行日志（检查点、地图、战斗等插件操作记录）</h4>${logs || '<div class="mari-empty">暂无</div>'}</div>`;
}
