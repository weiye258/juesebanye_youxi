import { esc } from './core/dom.js';
import { icon } from './ui/icons.js';
// 开局「开始游戏」全屏画面（对齐 Marinara 原版 Start Game 准备界面）：
// 世界生成完 / 新聊天打开时出现，只给玩家一个按钮：点一下自动生成开场场景（主持人第一段叙事 + 场景图 / 人物头像）。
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

/**
 * @param {object} state  publicSummary(state)
 * @param {{onStart?: Function, onSkip?: Function}} opts
 */
export function showStartScreen(state, opts = {}) {
    if (!state || !state.world) return;
    hideStartScreen();
    const w = state.world || {};
    const a = state.active || {};
    const npcs = (w.npcs || []).slice(0, 8);
    const loc = a.location || a.whereYouAre || (w.locations && w.locations[0] && w.locations[0].name) || '未知地点';
    const tags = [w.genre, w.tone, w.difficulty ? `难度 ${w.difficulty}` : '', w.heat ? `尺度 ${HEAT_LABEL[w.heat] || w.heat}` : ''].filter(Boolean);
    const overview = String(w.overview || w.setting || '').trim();
    const npcLine = npcs.length
        ? npcs.map(n => `${esc(n.name)}${n.role ? `<span class="mari-start-role">${esc(n.role)}</span>` : ''}`).join('、')
        : '（暂无登记人物）';

    root = document.createElement('div');
    root.id = 'mari-start-screen';
    root.className = 'mari-start';
    root.innerHTML = `<div class="mari-start-card" role="dialog" aria-modal="true">
        <div class="mari-start-kicker">${icon('globe')} 世界已就绪</div>
        <h1 class="mari-start-title">${esc(w.name || '未命名世界')}</h1>
        <div class="mari-start-tags">${tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>
        <div class="mari-start-overview">${esc(overview).replace(/\n+/g, '<br>') || '（这个世界还没有概述）'}</div>
        <div class="mari-start-meta">
            <div>${icon('map-pin')} 起始地点：<b>${esc(loc)}</b></div>
            <div>${icon('users')} 登场人物：${npcLine}</div>
        </div>
        <button type="button" class="mari-start-btn" data-start-go>${icon('play')} 开始游戏</button>
        <div class="mari-start-hint">点一下就行：自动生成开场场景（主持人的第一段叙事，并配好场景图与人物头像），不需要你先开口。</div>
        <div class="mari-start-foot">
            <button type="button" class="mari-start-link" data-start-skip>跳过开场，我自己先开口</button>
            <button type="button" class="mari-start-link" data-start-widgets>${icon('puzzle')} HUD 控件提示词（开局前可看可改）</button>
            <button type="button" class="mari-start-link" data-start-presets>${icon('sliders-horizontal')} 提示词预设（开场前可改，马上生效）</button>
        </div>
    </div>`;
    document.body.appendChild(root);
    makeDraggable(root.querySelector('.mari-start-title'), root.querySelector('.mari-start-card'), 'mari.winpos.start').restore();

    const goBtn = root.querySelector('[data-start-go]');
    const skipBtn = root.querySelector('[data-start-skip]');
    const presetsBtn = root.querySelector('[data-start-presets]');
    const widgetsBtn = root.querySelector('[data-start-widgets]');
    untrap = trapDialog(root.querySelector('.mari-start-card'), { initial: goBtn });
    if (presetsBtn) presetsBtn.addEventListener('click', () => { if (opts.onOpenPresets) opts.onOpenPresets(); });
    if (widgetsBtn) widgetsBtn.addEventListener('click', () => { if (opts.onOpenWidgets) opts.onOpenWidgets(); });
    goBtn.addEventListener('click', async () => {
        goBtn.disabled = true;
        skipBtn.disabled = true;
        goBtn.innerHTML = `${icon('clock')} 正在生成开场场景…`;
        try {
            if (opts.onStart) await opts.onStart();
            hideStartScreen();
        } catch (err) {
            goBtn.disabled = false;
            skipBtn.disabled = false;
            goBtn.innerHTML = `${icon('play')} 开始游戏`;
            const hint = root && root.querySelector('.mari-start-hint');
            if (hint) hint.textContent = '开场生成失败：' + ((err && err.message) || err) + '（可以再点一次）';
        }
    });
    skipBtn.addEventListener('click', async () => {
        try { if (opts.onSkip) await opts.onSkip(); } catch (_) { /* ignore */ }
        hideStartScreen();
    });
}