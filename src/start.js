import { esc } from './core/dom.js';
import { icon } from './ui/icons.js';
// 开局两阶段界面（对齐 Marinara 原版 Setup → Ready → Start Game）：
// - setup：世界准备页，可让 AI 生成蓝图 JSON、直接编辑蓝图 JSON、确认蓝图，或跳过蓝图用当前设定直接就绪；
// - ready：世界已就绪页，一键「开始游戏」原子认领并生成开场，或「跳过开场我自己先开口」。
import { makeDraggable } from './draggable.js';
import { trapDialog } from './ui/a11y.js';

const HEAT_LABEL = { plain: '清汤', warm: '暧昧', adult: '成人', intense: '浓烈' };

let root = null;
let untrap = null;

export function isStartScreenOpen() {
    return !!root;
}

export function hideStartScreen() {
    if (untrap) { try { untrap(); } catch (_) { /* ignore */ } untrap = null; }
    if (root) {
        root.remove();
        root = null;
    }
}

function phaseOf(state) {
    if (state && state.phase) return state.phase;
    return (state && Number(state.active && state.active.turnNumber) > 0) ? 'active' : 'ready';
}

/**
 * @param {object} state publicSummary(state)
 * @param {{draftBlueprintText?: string, busyText?: string, errorText?: string,
 *          onBlueprintTextChange?: Function, onGenerateBlueprint?: Function, onApplyBlueprint?: Function,
 *          onSkipBlueprint?: Function, onBackToSetup?: Function,
 *          onStart?: Function, onSkip?: Function, onOpenPresets?: Function, onOpenWidgets?: Function}} opts
 */
export function showStartScreen(state, opts = {}) {
    if (!state || !state.world) return;
    hideStartScreen();
    const phase = phaseOf(state);
    const w = state.world || {};
    const a = state.active || {};
    const sc = state.setupConfig || {};
    const loc = a.location || a.whereYouAre || (w.locations && w.locations[0] && w.locations[0].name) || '（待生成）';
    const tags = [w.genre || sc.genre || '题材自定', w.tone || sc.tone || '基调自定', `难度 ${w.difficulty || sc.difficulty || '普通'}`, `尺度 ${HEAT_LABEL[w.heat] || w.heat || '成人'}`];
    const overview = String(w.overview || w.setting || '').trim();
    const npcs = (w.npcs || []).slice(0, 8);
    const npcLine = npcs.length ? npcs.map(n => `${esc(n.name)}${n.role ? `<span class="mari-start-role">${esc(n.role)}</span>` : ''}`).join('、') : '（待蓝图生成 / 开场后按在场角色登记）';
    const blueprintText = opts.draftBlueprintText || '';

    root = document.createElement('div');
    root.id = 'mari-start-screen';
    root.className = 'mari-start';

    const commonFoot = `
        <div class="mari-start-foot">
            ${phase === 'ready' ? `<button type="button" class="mari-start-link" data-start-backsetup>← 返回调整世界蓝图</button>` : ''}
            <button type="button" class="mari-start-link" data-start-widgets>${icon('puzzle')} HUD 控件提示词</button>
            <button type="button" class="mari-start-link" data-start-presets>${icon('sliders-horizontal')} 提示词预设</button>
        </div>`;

    if (phase === 'setup') {
        root.innerHTML = `<div class="mari-start-card" role="dialog" aria-modal="true">
            <div class="mari-start-kicker">${icon('globe')} 第 1 步 / 世界准备（Setup）</div>
            <h1 class="mari-start-title">${esc(w.name || '新世界')}</h1>
            <div class="mari-start-tags">${tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>
            <div class="mari-start-overview">${overview ? esc(overview).replace(/\n+/g, '<br>') : '（还没生成世界蓝图：点下方「AI 生成世界蓝图」按原版提示词生成地图 / NPC / 任务 / 时钟，或直接用当前设定开局。）'}</div>
            ${opts.errorText ? `<div class="mari-start-hint" style="color:#e06c75">⚠ ${esc(opts.errorText)}</div>` : ''}
            <details class="mari-start-bp-wrap" ${blueprintText ? 'open' : ''} style="width:100%;text-align:left;margin:8px 0">
                <summary style="cursor:pointer;opacity:.85">世界蓝图 JSON（可查看、可手动编辑，生成前提示词可在「提示词预设」改）</summary>
                <textarea data-start-bp-json spellcheck="false" placeholder="点「AI 生成世界蓝图」自动填入 JSON；也可以自己粘贴 / 修改蓝图 JSON 后点「确认蓝图」。留空也可以直接用当前设定开局。" style="width:100%;min-height:180px;margin-top:6px;font-family:monospace;font-size:12px;box-sizing:border-box">${esc(blueprintText)}</textarea>
            </details>
            <button type="button" class="mari-start-btn" data-start-genbp ${opts.busyText ? 'disabled' : ''}>${icon('sparkles')} ${opts.busyText ? esc(opts.busyText) : (blueprintText ? '重新生成世界蓝图' : 'AI 生成世界蓝图')}</button>
            <button type="button" class="mari-start-btn" data-start-applybp ${opts.busyText ? 'disabled' : ''}>${icon('check')} 确认蓝图并进入就绪（Ready）</button>
            <div class="mari-start-foot" style="margin-top:0">
                <button type="button" class="mari-start-link" data-start-skipbp ${opts.busyText ? 'disabled' : ''}>不生成蓝图，直接用当前设定开局</button>
            </div>
            <div class="mari-start-hint">确认后状态变为 ready，世界、地图、任务、NPC 才会正式写入本聊天，进入「开始游戏」按钮页。</div>
            ${commonFoot}
        </div>`;
    } else {
        root.innerHTML = `<div class="mari-start-card" role="dialog" aria-modal="true">
            <div class="mari-start-kicker">${icon('globe')} 世界已就绪 · Ready</div>
            <h1 class="mari-start-title">${esc(w.name || '未命名世界')}</h1>
            <div class="mari-start-tags">${tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>
            <div class="mari-start-overview">${esc(overview).replace(/\n+/g, '<br>') || '（这个世界还没有概述）'}</div>
            <div class="mari-start-meta">
                <div>${icon('map-pin')} 起始地点：<b>${esc(loc)}</b></div>
                <div>${icon('users')} 登场人物：${npcLine}</div>
            </div>
            ${blueprintText ? `<details style="width:100%;text-align:left;margin:6px 0"><summary style="cursor:pointer;opacity:.8">查看 / 微调已生成的世界蓝图 JSON</summary><textarea data-start-bp-json spellcheck="false" style="width:100%;min-height:140px;margin-top:6px;font-family:monospace;font-size:12px;box-sizing:border-box">${esc(blueprintText)}</textarea></details>` : ''}
            <button type="button" class="mari-start-btn" data-start-go ${opts.busyText ? 'disabled' : ''}>${icon('play')} ${opts.busyText ? esc(opts.busyText) : '开始游戏'}</button>
            <div class="mari-start-hint">点一下自动生成开场场景（主持人的第一段叙事 + 场景图 / 头像），不需要你先开口。开场只会生成一次。</div>
            <div class="mari-start-foot">
                <button type="button" class="mari-start-link" data-start-skip ${opts.busyText ? 'disabled' : ''}>跳过开场，我自己先开口</button>
            </div>
            ${commonFoot}
        </div>`;
    }

    document.body.appendChild(root);
    makeDraggable(root.querySelector('.mari-start-title'), root.querySelector('.mari-start-card'), 'mari.winpos.start').restore();

    const bpArea = root.querySelector('[data-start-bp-json]');
    if (bpArea) bpArea.addEventListener('input', () => { if (opts.onBlueprintTextChange) opts.onBlueprintTextChange(bpArea.value); });

    const presetsBtn = root.querySelector('[data-start-presets]');
    const widgetsBtn = root.querySelector('[data-start-widgets]');
    const backBtn = root.querySelector('[data-start-backsetup]');
    untrap = trapDialog(root.querySelector('.mari-start-card'), { initial: root.querySelector('.mari-start-btn:not([disabled])') });
    if (presetsBtn) presetsBtn.addEventListener('click', () => { if (opts.onOpenPresets) opts.onOpenPresets(); });
    if (widgetsBtn) widgetsBtn.addEventListener('click', () => { if (opts.onOpenWidgets) opts.onOpenWidgets(); });

    const failInPlace = (btn, restoreHtml, prefix, err) => {
        if (btn) { btn.disabled = false; btn.innerHTML = restoreHtml; }
        const hint = root && root.querySelector('.mari-start-hint');
        if (hint) hint.textContent = prefix + ((err && err.message) || err);
    };

    if (phase === 'setup') {
        const genBtn = root.querySelector('[data-start-genbp]');
        const applyBtn = root.querySelector('[data-start-applybp]');
        const skipBpBtn = root.querySelector('[data-start-skipbp]');
        if (skipBpBtn) skipBpBtn.addEventListener('click', async () => {
            skipBpBtn.disabled = true;
            try { if (opts.onSkipBlueprint) await opts.onSkipBlueprint(); }
            catch (err) { skipBpBtn.disabled = false; failInPlace(applyBtn, applyBtn.innerHTML, '操作失败：', err); }
        });
        if (genBtn) genBtn.addEventListener('click', async () => {
            genBtn.disabled = true;
            const orig = genBtn.innerHTML;
            genBtn.textContent = '正在按原版世界生成提示词生成蓝图（请稍候）…';
            try {
                if (opts.onGenerateBlueprint) await opts.onGenerateBlueprint();
            } catch (err) {
                failInPlace(genBtn, orig, '生成失败：', err);
            }
        });
        if (applyBtn) applyBtn.addEventListener('click', async () => {
            applyBtn.disabled = true;
            const orig = applyBtn.innerHTML;
            applyBtn.textContent = '正在写入蓝图…';
            try {
                if (opts.onApplyBlueprint) await opts.onApplyBlueprint(bpArea ? bpArea.value : blueprintText);
            } catch (err) {
                failInPlace(applyBtn, orig, '蓝图未生效：', err);
            }
        });
    } else {
        const goBtn = root.querySelector('[data-start-go]');
        const skipBtn = root.querySelector('[data-start-skip]');
        if (goBtn) goBtn.addEventListener('click', async () => {
            goBtn.disabled = true;
            skipBtn.disabled = true;
            goBtn.textContent = '正在生成开场场景…';
            try {
                if (opts.onStart) await opts.onStart();
                if (!opts.keepOpenOnStart) hideStartScreen();
            } catch (err) {
                failInPlace(goBtn, `${icon('play')} 开始游戏`, '开场生成失败：', err);
            }
        });
        if (skipBtn) skipBtn.addEventListener('click', async () => {
            skipBtn.disabled = true;
            try { if (opts.onSkip) await opts.onSkip(); } catch (_) { /* ignore */ }
            hideStartScreen();
        });
        if (backBtn) backBtn.addEventListener('click', async () => {
            try { if (opts.onBackToSetup) await opts.onBackToSetup(); } catch (_) { /* ignore */ }
        });
    }
}
