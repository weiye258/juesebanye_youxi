// 面板 HUD 页渲染（P3 从 ui.js 拆出）
import { esc } from '../core/dom.js';
import { icon } from './icons.js';
import { zhState, zhDifficulty, zhWeather, zhPool, zhCondition, zhRulesetName } from '../zh.js';
import { clamp100, fmtTimer } from '../widgets/render-body.js';
import { ruleWidgetStatus, ruleEventRows } from '../rules.js';
import { scheduleSnapshot } from '../schedule.js';
import { deltaFor, fmtDelta, recentDeltas } from '../widgets/delta.js';
import { isWidgetHidden } from '../domains/widget-tree.js';

function clockOf(ts) {
    const d = new Date(Number(ts) || 0);
    if (!Number.isFinite(d.getTime()) || !ts) return '';
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function renderHud(state, events) {
    const a = state.active || {};
    const deltaBadge = key => {
        try {
            const d = deltaFor(key);
            return d ? `<span class="mari-delta ${d > 0 ? 'up' : 'down'}">${fmtDelta(d)}</span>` : '';
        } catch (_) { return ''; }
    };
    const rulesetName = zhRulesetName(state.ruleset?.name || 'Marinara d20 核心规则');
    const heatLabel = { plain: '清汤', warm: '暧昧', adult: '成人向', intense: '浓烈' }[state.world?.heat || 'adult'] || '成人向';
    const roster = state.roster || {};
    const rosterHtml = roster.isGroup && (roster.members || []).length
        ? `<div class="mari-roster"><b>群聊 · ${esc(roster.groupName || '未命名')}</b><span>${roster.members.length} 位角色</span><div class="mari-chips">${roster.members.map(m => `<span class="mari-chip">${esc(m.name)}</span>`).join('')}</div></div>`
        : '<div class="mari-roster"><b>单角色聊天</b><span>多角色同台请在酒馆里打开群聊</span></div>';
    const whispers = (state.journal?.whispers || []).slice(-6).reverse().map(w => `<div class="mari-row"><b>→ ${esc(w.target)}</b><span>${esc(w.text)}</span></div>`).join('');
    const chars = ((state.hud && state.hud.chars) || []).filter(c => c.present !== false).map(c =>
        `<div class="mari-row"><b>${esc(c.name)}${c.stage ? ` · ${esc(c.stage)}` : ''}</b><span>好感 ${clamp100(c.affection)}${deltaBadge(`char:${c.name}:affection`)} · 欲望 ${clamp100(c.desire)}${deltaBadge(`char:${c.name}:desire`)}${c.mood ? ` · ${esc(c.mood)}` : ''}${c.outfit ? ` · ${esc(c.outfit)}` : ''}</span></div>`
    ).join('');
    let __hidden = new Set();
    if (state && state.chatId) { try { JSON.parse(localStorage.getItem(`mari.hiddenWidgets.${state.chatId}`) || '[]').forEach(id => __hidden.add(String(id))); } catch (_) { /* ignore */ } }
    const widgets = ((state.hud && state.hud.widgets) || []).filter(w => w && w.type !== 'homemap' && w.type !== 'nodemap' && !isWidgetHidden(state.hud.widgets, w, __hidden)).map(w => {
        let summary = '';
        if (w.type === 'stat_block') summary = (w.stats || []).map(s => `${s.name} ${s.value}`).join(' / ');
        else if (w.type === 'list') summary = (w.items || []).join(' / ') || '（空）';
        else if (w.type === 'timer') summary = fmtTimer(w.seconds);
        else if (w.type === 'counter') summary = String(w.count ?? 0);
        else if (w.type === 'rules') { const st = ruleWidgetStatus(state, w); summary = st.active ? `已触发 ${st.primary && st.primary.valueText ? st.primary.valueText : ''}` : (st.primary ? `${st.primary.valueText} 待命` : '未配置'); }
        else if (w.type === 'schedule') { const ss = scheduleSnapshot(state, w); summary = `${ss.time.time} · 动静 ${ss.maxNoise}${ss.deviations.length ? ` · 偏差 ${ss.deviations.length}` : ''}`; }
        else summary = `${w.value ?? '—'}/${w.max ?? ''}`;
        return `<div class="mari-row"><b>${esc((w.icon || '') + ' ' + w.label)}</b>${deltaBadge(`widget:${w.id}`)}<span>${esc(summary)}</span></div>`;
    }).join('');
    const party = state.diceEnabled ? ((state.party || []).map(p => {
        const pools = Object.entries(p.sheet?.pools || {}).map(([k, v]) => `${zhPool(k)} ${v.value}/${v.max}`).join(' · ');
        const cond = (p.sheet?.conditions || []).length ? ` <em>${esc(p.sheet.conditions.map(zhCondition).join('、'))}</em>` : '';
        return `<div class="mari-row"><b>${esc(p.name)}</b><span>${esc(pools)}${cond}</span></div>`;
    }).join('') || '<div class="mari-empty">队伍为空</div>') : '';
    const clocks = (state.clocks || []).map(c => `<div class="mari-row"><b>${esc(c.name)}</b><span>${c.now}/${c.size}</span></div>`).join('');
    const quests = (state.journal?.quests || []).map(q => `<div class="mari-row"><b>${q.done ? icon('check', { size: 13 }) + ' ' : ''}${esc(q.title || q)}</b><span>${esc(q.text || '')}</span></div>`).join('');
    const eventsHtml = (events || []).slice(-12).reverse().map(c => `
        <div class="mari-card ${esc(c.type)}">
            <div class="mari-card-title">${esc(c.title)}</div>
            <div class="mari-card-text">${esc(c.text)}</div>
            ${c.data && Array.isArray(c.data.choices) ? `<div class="mari-choices">${c.data.choices.map(ch => `<button data-mari-send="${esc(ch)}">${esc(ch)}</button>`).join('')}</div>` : ''}
        </div>
    `).join('');
    // 规则触发记录（state.ruleEvents，后端保留最近 20 条）：规则名 / 动作类型 / 注入给模型的文本 / 是否已注入
    const ruleEvtRows = ruleEventRows(state, 8);
    const ruleEvtHtml = ruleEvtRows.length
        ? ruleEvtRows.map(e => `<div class="mari-rule-evt ${e.pending ? 'pending' : 'delivered'}">
            <div class="mari-rule-evt-head"><b>${esc(e.ruleName)}</b><span class="mari-evt-kind">${esc(e.kindLabel)}${e.who ? ' · ' + esc(e.who) : ''}</span><span class="mari-evt-state">${e.pending ? '待注入' : '已注入'}${e.at ? ' · ' + clockOf(e.at) : ''}</span></div>
            ${e.text ? `<div class="mari-rule-evt-text">${esc(e.text)}</div>` : ''}
        </div>`).join('')
        : '<div class="mari-empty">还没有规则触发记录（控件到阈值 / 事件规则命中后会出现在这里）</div>';
    // 近期变化（内存里最近 10 条，最新在前）
    const recentRows = recentDeltas();
    const recentHtml = recentRows.length
        ? recentRows.slice(0, 6).map(d => `<div class="mari-row mari-recent-delta"><b>${esc(d.label)}</b><span><span class="mari-delta ${d.delta > 0 ? 'up' : 'down'}">${fmtDelta(d.delta)}</span> <em>${esc(d.from)} → ${esc(d.to)}${d.at ? ' · ' + clockOf(d.at) : ''}</em></span></div>`).join('')
        : '<div class="mari-empty">还没有数值变化记录</div>';
    return `
        <div class="mari-hud-top">
            <div class="mari-pill">${esc(zhState(a.state || 'exploration'))}</div>
            <div class="mari-pill">${esc(state.world?.genre || '未定')} · ${esc(zhDifficulty(state.world?.difficulty || '普通'))}</div>
            <div class="mari-pill">尺度 ${esc(heatLabel)}</div>
            <div class="mari-pill">${state.diceEnabled ? '骰子：开' : '轻量主持'}</div>
        </div>
        <div class="mari-grid">
            <div>时间</div><div>${esc(`第 ${a.gameTime?.day || 1} 天 ${String(a.gameTime?.hour || 0).padStart(2, '0')}:${String(a.gameTime?.minute || 0).padStart(2, '0')}`)}</div>
            <div>天气</div><div>${esc(zhWeather(a.weather || '晴朗'))}</div>
            <div>地点</div><div>${esc(a.location || '—')}</div>
            ${state.diceEnabled ? `<div>规则</div><div>${esc(rulesetName)}</div>` : ''}
        </div>
        ${rosterHtml}
        ${chars ? `<div class="mari-section"><h4>在场角色追踪</h4>${chars}</div>` : ''}
        ${widgets ? `<div class="mari-section"><h4>HUD 数值</h4>${widgets}</div>` : ''}
        ${party ? `<div class="mari-section"><h4>队伍 / 属性（骰子模式）</h4>${party}</div>` : ''}
        ${whispers ? `<div class="mari-section"><h4>私语（仅目标角色知情）</h4>${whispers}</div>` : ''}
        ${clocks ? `<div class="mari-section"><h4>时钟</h4>${clocks}</div>` : ''}
        ${quests ? `<div class="mari-section"><h4>任务清单</h4>${quests}</div>` : ''}
        <div class="mari-section"><h4>本回合事件</h4>${eventsHtml || '<div class="mari-empty">暂无</div>'}</div>
        <div class="mari-section mari-rule-events"><h4>剧情事件 <small>规则触发记录</small></h4>${ruleEvtHtml}</div>
        <div class="mari-section mari-recent-changes"><h4>近期变化 <small>本回合数值增减</small></h4>${recentHtml}</div>
        <div class="mari-section mari-quick">
            <button data-mari-action="checkpoint">检查点</button>
        </div>
    `;
}
