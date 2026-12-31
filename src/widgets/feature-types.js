// 秘语 Hub / NTR 情景作为统一控件类型时的渲染、编辑与保存钩子。
// 引擎与数据存储沿用各自控制器；控件编辑框就是它们唯一的设置入口。
// NTR 已并入主持 + 地图系统：配置直接存控件 config，随游戏 state 落盘与快照回退。
import { esc } from '../core/dom.js';
import { getFeatureController } from '../core/features.js';
import { hubSettingsHtml } from '../hub/settings-html.js';
import { ntrSettingsHtml } from '../ntr/controller.js';
import { summaryLine, normalizeConfig } from '../ntr/model.js';
import { HOST_LOCK_PROMPT_DEFAULT } from './definitions.js';
import { hostDirectorIsSupport, hostDirectorDetectedActors } from '../domains/host-director.js';

function hubBody() {
    const ctrl = getFeatureController('hub');
    const st = ctrl && ctrl.getSettings ? ctrl.getSettings() : null;
    const on = !st || st.enabled !== false;
    return `<div class="mari-widget-feature-body">
        <div class="mari-hint">角色亲密档案 / 情景卡 / 意图短语 / 高光回顾。${on ? '点击下方按钮或右下角「秘」悬浮按钮打开。' : '当前在控件设置里关闭了启用开关。'}</div>
        <button type="button" class="mari-wg-btn" data-open-feature="hub">打开秘语 Hub</button>
    </div>`;
}

function ntrBody({ widget, state } = {}) {
    let summary = '情景提示词 / 阈值 / 数值面板（依附主持 + 地图感知 + 酒馆历史）';
    try {
        if (widget && state) summary = summaryLine(widget, state);
    } catch (_) { /* ignore */ }
    return `<div class="mari-widget-feature-body">
        <div class="mari-hint">${esc(summary)}</div>
        <button type="button" class="mari-wg-btn" data-open-feature="ntr-sim">打开 NTR 情景面板</button>
    </div>`;
}

function hubEditorFields(_w, ctx = {}) {
    const ctrl = getFeatureController('hub');
    if (ctx.scope === 'preset') {
        return '<div class="mari-hint" style="grid-column:1/-1">预置库只保存这个控件本身；插入到会话后点控件 ✎ 编辑，即可修改秘语 Hub 的启用开关与档案协议提示词。</div>';
    }
    const state = ctx.state || null;
    const list = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
    const rows = list.length
        ? list.map(w => `<label>${esc(w.icon || '')} ${esc(w.label || w.id)}<input type="text" data-hub-widget-owner="${esc(w.id)}" value="${esc(w.owner || '')}" placeholder="留空 = 主主持（例如：主主持 / 配角主持）"></label>`).join('')
        : '<div class="mari-hint">当前会话还没有控件；创建控件后可在各控件的 ✎ 编辑框或这里设置归属。</div>';
    return `<div class="mari-feature-widget-settings" style="grid-column:1/-1">${hubSettingsHtml(ctrl)}
        <div class="mari-section"><b>阵营与控件归属</b></div>
        <div class="mari-hint">角色阵营在秘语 Hub 档案卡的「阵营」里填（主阵营 / 配角阵营 / 第三方等，会随角色档案发给模型）。控件归属决定它由哪个主持人 / 阵营维护：一般控件留空或填「主主持」，配角专属控件填「配角主持」。下面改完点本控件保存即可一并生效。</div>
        <div class="mari-hub-owners" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:6px">${rows}</div>
    </div>`;
}

function ntrEditorFields(w, ctx = {}) {
    if (ctx.scope === 'preset') {
        return `<div class="mari-feature-widget-settings" style="grid-column:1/-1">${ntrSettingsHtml(w || {}, null)}
            <div class="mari-hint">预置库保存默认配置；插入到会话后点控件 ✎ 编辑，即可按当前游戏角色改观察者 / 隐秘双方 / 阈值 / 阶段 / 标签说明与提示词。</div></div>`;
    }
    return `<div class="mari-feature-widget-settings" style="grid-column:1/-1">${ntrSettingsHtml(w || {}, ctx.state || null)}</div>`;
}

function hubSaveWidget({ body, showToast, state }) {
    const ctrl = getFeatureController('hub');
    const widgets = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
    body.querySelectorAll('[data-hub-widget-owner]').forEach(el => {
        const id = el.getAttribute('data-hub-widget-owner');
        const target = widgets.find(w => w && String(w.id) === String(id));
        if (target) target.owner = String(el.value || '').trim().slice(0, 40);
    });
    if (!ctrl) return true;
    body.querySelectorAll('[data-hub-setting]').forEach(el => {
        const key = el.getAttribute('data-hub-setting');
        if (!key) return;
        ctrl.setSetting(key, el.type === 'checkbox' ? !!el.checked : String(el.value || ''));
    });
    if (typeof showToast === 'function') showToast('秘语 Hub 设置与控件归属已保存');
    return true;
}

function ntrSaveWidget({ next, body, showToast, state, scope }) {
    if (!next || !body) return true;
    const read = (k) => {
        const el = body.querySelector(`[data-ntr-setting="${k}"]`);
        return el ? String(el.value == null ? '' : el.value).trim() : '';
    };
    const has = (k) => !!body.querySelector(`[data-ntr-setting="${k}"]`);
    const nextCfg = Object.assign({}, next.config || {});
    if (has('observer')) nextCfg.observer = read('observer').slice(0, 60);
    if (has('pairA')) nextCfg.pairA = read('pairA').slice(0, 60);
    if (has('pairB')) nextCfg.pairB = read('pairB').slice(0, 60);
    if (has('suspicionThreshold')) {
        const n = Number(read('suspicionThreshold'));
        if (Number.isFinite(n)) nextCfg.suspicionThreshold = Math.max(1, Math.min(100, Math.round(n)));
    }
    if (has('stage')) nextCfg.stage = read('stage');
    if (has('tagGuide')) nextCfg.tagGuide = read('tagGuide').slice(0, 4000);
    // 预置库不绑定当前会话，不能把当前聊天的角色 / 数值固化进去
    next.config = normalizeConfig(nextCfg, scope === 'preset' ? null : (state || null));
    if (typeof showToast === 'function') showToast('NTR 情景设置已保存（随游戏存档参与快照回退）');
    return true;
}

function hostDirectorConfig(w) {
    return (w && w.config && typeof w.config === 'object') ? w.config : {};
}

// 下一拍的实际安排：state.active.nextSpeaker 决定接话角色，进而决定由主主持还是配角主持接这一拍。
function hostDirectorNextInfo(widget, state) {
    const cfg = hostDirectorConfig(widget);
    const main = String(cfg.mainHostName || '主主持').trim() || '主主持';
    const support = String(cfg.supportHostName || '配角主持').trim() || '配角主持';
    const nextSpeaker = String((state && state.active && state.active.nextSpeaker) || '').trim();
    const isSupport = !!nextSpeaker && hostDirectorIsSupport(cfg, nextSpeaker, state);
    const detected = hostDirectorDetectedActors(state, cfg);
    return { cfg, main, support, nextSpeaker, isSupport, hostName: isSupport ? support : main, on: cfg.hostControl !== false, detected };
}

function hostDirectorKnownNames(widget, state) {
    const cfg = hostDirectorConfig(widget);
    const player = String((state && state.playerName) || '').trim();
    const names = [];
    const push = n => {
        const s = String(n || '').trim();
        if (!s || s === player || names.includes(s)) return;
        names.push(s);
    };
    for (const m of ((state && state.roster && state.roster.members) || [])) push(m && m.name);
    for (const c of ((state && state.hud && state.hud.chars) || [])) push(c && c.name);
    for (const n of String(cfg.supportScope || '').split(/[,，、\s]+/)) push(n);
    for (const n of Object.keys((cfg.charCamps && typeof cfg.charCamps === 'object') ? cfg.charCamps : {})) push(n);
    return names;
}

function hostDirectorNextControl(widget, state) {
    const info = hostDirectorNextInfo(widget, state);
    if (!info.on) return '';
    const names = hostDirectorKnownNames(widget, state);
    if (info.nextSpeaker && !names.includes(info.nextSpeaker)) names.push(info.nextSpeaker);
    const mainNames = names.filter(n => !hostDirectorIsSupport(info.cfg, n, state));
    const supportNames = names.filter(n => hostDirectorIsSupport(info.cfg, n, state));
    const opts = [
        `<option value=""${info.nextSpeaker ? '' : ' selected'}>${esc(info.main)} · 不锁定角色</option>`,
        ...mainNames.map(n => `<option value="${esc(n)}"${info.nextSpeaker === n ? ' selected' : ''}>${esc(info.main)} · ${esc(n)}</option>`),
        ...supportNames.map(n => `<option value="${esc(n)}"${info.nextSpeaker === n ? ' selected' : ''}>${esc(info.support)} · ${esc(n)}</option>`),
    ];
    return `<div class="mari-hint">下一拍主持：<b>${esc(info.hostName)}</b>${info.nextSpeaker ? `（接话角色：${esc(info.nextSpeaker)}）` : '（不锁定角色，按主主持推进）'}</div>
        <label class="mari-host-next-pick">想换就改下一拍主持：<select data-host-next="${esc(widget && widget.id || '')}">${opts.join('')}</select></label>`;
}

function hostDirectorBody({ widget, state }) {
    const info = hostDirectorNextInfo(widget, state);
    const control = hostDirectorNextControl(widget, state);
    const detected = Array.isArray(info.detected) ? info.detected : [];
    const dynamicOn = info.cfg.supportDynamic !== false;
    const detectedText = detected.length
        ? ` ｜ 地图检测到的配角：${detected.map(a => `${a.name}${a.room ? `（${a.room}）` : ''}`).join('、')}`
        : '';
    return `<div class="mari-widget-feature-body">
        ${control || `<div class="mari-hint">${info.on ? '' : '主持控制：关 · 由酒馆原生发言逻辑接管'}</div>`}
        <div class="mari-hint">主持控制：${info.on ? '开' : '关'} ｜ 主主持：${esc(info.main)} ｜ 配角主持：${esc(info.support)}${info.cfg.supportScope ? `（范围：${esc(info.cfg.supportScope)}）` : ''} ｜ 动态配角：${dynamicOn ? '开' : '关'}${esc(detectedText)}</div>
    </div>`;
}

function hostDirectorEditorFields(w, ctx = {}) {
    if (ctx.scope === 'preset') {
        return '<div class="mari-hint" style="grid-column:1/-1">预置库只保存默认配置；插入到会话后点控件 ✎ 编辑，即可修改主持人名称、范围、提示词与主持控制开关。</div>';
    }
    const c = hostDirectorConfig(w);
    const val = (k, d) => esc(c[k] == null ? d : String(c[k]));
    return `<div class="mari-feature-widget-settings" style="grid-column:1/-1">
        <div class="mari-section"><b>多个主持人</b></div>
        <label style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-wg-field="hostControl"${c.hostControl === false ? '' : ' checked'}> <span>主持控制（打开：由主持人统一接话调度；关掉：回到酒馆原生发言逻辑）</span></label>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <label>主主持人名称<input type="text" data-wg-field="mainHostName" value="${val('mainHostName', '主主持')}" placeholder="主主持"></label>
            <label>配角主持人名称<input type="text" data-wg-field="supportHostName" value="${val('supportHostName', '配角主持')}" placeholder="配角主持"></label>
        </div>
        <label>配角主持范围（角色名，用逗号 / 顿号分隔）<input type="text" data-wg-field="supportScope" value="${val('supportScope', '')}" placeholder="例如：苏晴、王秀兰（可留空：打开动态配角后，地图检测到的临时配角会自动交给配角主持）"></label>
        <label style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-wg-field="supportDynamic"${c.supportDynamic === false ? '' : ' checked'}> <span>动态识别配角（副主持不必先绑名单：地图/在场里不属于主阵营的临时配角，轮到他们时自动由配角主持接手）</span></label>
        <label style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-wg-field="supportChatContext"${c.supportChatContext === false ? '' : ' checked'}> <span>把检测到的配角聊天记录与状态注入配角主持上下文（保持口吻和记忆连贯）</span></label>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <label>每个配角聊天节选上限（字）<input type="number" min="200" max="4000" step="100" data-wg-field="supportChatMaxChars" value="${val('supportChatMaxChars', 1200)}"></label>
            <label>每次最多注入几个配角<input type="number" min="1" max="6" step="1" data-wg-field="supportChatActors" value="${val('supportChatActors', 4)}"></label>
        </div>
        <label>主主持提示词（留空 = 用通用主持提示词）<textarea data-wg-field="mainHostPrompt" rows="3" placeholder="主主持的性格、职责、发言口吻……">${val('mainHostPrompt', '')}</textarea></label>
        <label>配角主持提示词（仅轮到配角范围时本次生效）<textarea data-wg-field="supportHostPrompt" rows="3" placeholder="配角主持负责的角色范围、性格、怎么接话……">${val('supportHostPrompt', '')}</textarea></label>
        <div class="mari-section"><b>下一拍当前安排</b></div>
        ${hostDirectorNextControl(w, ctx.state || null)}
        <div class="mari-hint">下拉改的是下一拍实际由谁主持（会立刻生效）；上面的主持控制开关决定这一整套主持调度是否启用。</div>
        <div class="mari-section"><b>下一拍调度</b></div>
        <div class="mari-hint">让模型结合当前剧情、在场角色、控件状态与事件触发信息，自行判断下一拍谁接话，并在回复末尾写 [next: 角色名]。删掉本控件或关掉上面的主持控制，就按酒馆本来逻辑处理。</div>
        <label>本拍锁定 / 玩家事实优先提示词（留空 = 用默认；{{next}} 会替换为本拍锁定角色）<textarea data-wg-field="lockPrompt" rows="4" placeholder="${esc(HOST_LOCK_PROMPT_DEFAULT)}">${val('lockPrompt', '')}</textarea></label>
        <label>下一拍调度提示词<textarea data-wg-field="nextPrompt" rows="3">${val('nextPrompt', '结合当前剧情、在场角色、控件状态与事件触发信息，判断下一拍由谁接话 / 谁行动。回合结尾单独写一个 [next: 角色名] 标签（只写一个名字）；轮到配角范围就写该配角名，由配角主持接话；否则写主要角色或留空，由主主持接话。')}</textarea></label>
    </div>`;
}

function hostDirectorSaveWidget({ body, showToast }) {
    const box = body.querySelector('[data-wg-field="hostControl"]');
    const on = box ? !!box.checked : true;
    if (typeof showToast === 'function') showToast(on ? '下一拍调度已保存（主持控制打开）' : '下一拍调度已保存（主持控制关闭，回到酒馆原生发言）');
    return true;
}

export const featureTypeHooks = {
    hub: { renderBody: hubBody, editorFields: hubEditorFields, saveWidget: hubSaveWidget },
    host_director: { renderBody: hostDirectorBody, editorFields: hostDirectorEditorFields, saveWidget: hostDirectorSaveWidget },
    ntr_sim: { renderBody: ntrBody, editorFields: ntrEditorFields, saveWidget: ntrSaveWidget },
};