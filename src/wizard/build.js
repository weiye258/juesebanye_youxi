// 向导界面骨架构建与事件委托：创建 overlay / 分支渲染 / 点击、输入、勾选处理（原 build()）
import { buildCustomHudTemplate } from './constants.js';
import { icon } from '../ui/icons.js';

export function createWizardBuild(deps) {
    const {
        wz, bindWizardDrag, close, render, toggleChar, polishWorld, generateWorld,
        onOpenPresets, persistPresetWidgetsNow, onOpenPresetWidgets, readPresetWidgets,
        schedulePresetWidgetsSave, wizardWidgets, next, toast,
        switchMode, resetDraft, persistDraft,
    } = deps;

    function build() {
        wz.overlay = document.createElement('div');
        wz.overlay.id = 'mari-wizard';
        wz.overlay.hidden = true;
        wz.overlay.innerHTML = `
            <div class="mari-wiz-card" role="dialog" aria-label="新建 Marinara 会话">
                <div class="mari-wiz-head">
                    <div>
                        <div class="mari-wiz-title">新建 Marinara 会话</div>
                        <div class="mari-wiz-sub" id="mari-wiz-sub"></div>
                    </div>
                    <div class="mari-wiz-head-btns">
                        <button type="button" class="mari-wiz-presets-btn" data-wiz="preset-widgets-manage" title="预置 HUD 控件库（独立附加设置）：随时新增 / 编辑 / 删除 / 勾选；勾选的控件创建世界时原样加入并拼进生成提示词">${icon('puzzle')} 预置控件</button>
                        <button type="button" class="mari-wiz-presets-btn" data-wiz="presets" title="建世界之前就能改发给模型的大段提示词：世界生成、主持规则、尺度准则、台词格式等；默认中文，可改可恢复">${icon('sliders-horizontal')} 提示词预设</button>
                        <button type="button" class="mari-wiz-x" data-wiz="close" title="关闭">${icon('x')}</button>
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
        document.body.appendChild(wz.overlay);
        wz.el = {
            sub: wz.overlay.querySelector('#mari-wiz-sub'),
            steps: wz.overlay.querySelector('#mari-wiz-steps'),
            body: wz.overlay.querySelector('#mari-wiz-body'),
            err: wz.overlay.querySelector('#mari-wiz-err'),
            prev: wz.overlay.querySelector('[data-wiz="prev"]'),
            next: wz.overlay.querySelector('[data-wiz="next"]'),
        };

        // 标题栏拖动整张向导卡片（按钮区域不触发拖动）
        bindWizardDrag();

        wz.overlay.addEventListener('click', async e => {
            if (e.target === wz.overlay) { close(); return; }
            const modeBtn = e.target.closest('[data-wiz-mode]');
            if (modeBtn) { if (typeof switchMode === 'function') switchMode(modeBtn.dataset.wizMode); else { wz.state.mode = modeBtn.dataset.wizMode; render(); } return; }
            const charBtn = e.target.closest('[data-wiz-char]');
            if (charBtn) { toggleChar(charBtn.dataset.wizChar); render(); return; }
            const t = e.target.closest('[data-wiz]');
            if (!t) return;
            const act = t.dataset.wiz;
            if (act === 'close' || act === 'cancel') close();
            else if (act === 'reset-draft') { if (typeof resetDraft === 'function') resetDraft(); }
            else if (act === 'polish') await polishWorld();
            else if (act === 'genworld') await generateWorld();
            else if (act === 'hud-template') {
                const picked = wz.chars.filter(c => wz.state.avatars.includes(c.avatar));
                wz.state.customHudText = JSON.stringify(buildCustomHudTemplate(picked, wz.state.playerName.trim()), null, 2);
                wz.state.customHud = true;
                render();
            }
            else if (act === 'presets') { if (onOpenPresets) onOpenPresets(); }
            else if (act === 'preset-widgets-manage') {
                await persistPresetWidgetsNow();
                if (onOpenPresetWidgets) await onOpenPresetWidgets();
                if (wz.state) {
                    const prev = wz.state.presetWidgets || [];
                    const prevById = new Map(prev.map(w => [String(w.id), w]));
                    // 关掉管理器后重新读取预置库（可能新增/删除了控件），但保留本次向导里已经勾选的项
                    wz.state.presetWidgets = readPresetWidgets().map(w => {
                        const old = prevById.get(String(w.id));
                        if (old) w.enabled = old.enabled !== false;
                        return w;
                    });
                    render();
                }
            }
            else if (act === 'prev') { if (wz.state.step > 0 && !wz.busy && !wz.polishing && !wz.generating) { wz.state.step--; render(); } }
            else if (act === 'next') await next();
        });

        const onInput = e => {
            const pwp = e.target && e.target.dataset && e.target.dataset.wizPresetPrompt;
            if (pwp != null && wz.state) {
                const list = wz.state.presetWidgets || [];
                const w = list[Number(pwp)];
                if (w) {
                    w.prompt = String(e.target.value || '').slice(0, 2000);
                    schedulePresetWidgetsSave();
                }
                return;
            }
            const wp = e.target && e.target.dataset && e.target.dataset.wizWidgetPrompt;
            if (wp != null && wz.state) {
                const gw = wizardWidgets();
                const w = gw.list[Number(wp)];
                if (w) {
                    w.prompt = String(e.target.value || '').slice(0, 2000);
                    if (gw.source === 'custom') {
                        try { wz.state.customHudText = JSON.stringify(gw.list, null, 2); } catch (_) { /* ignore */ }
                    } else {
                        // 如果改到的是预置控件，同步回预置库（同一份数据，不东一块西一块）
                        const preset = (wz.state.presetWidgets || []).find(p => String(p.id) === String(w.id));
                        if (preset) { preset.prompt = w.prompt; schedulePresetWidgetsSave(); }
                    }
                }
                return;
            }
            const k = e.target && e.target.dataset && e.target.dataset.wizField;
            if (k && wz.state) { wz.state[k] = e.target.value; if (typeof persistDraft === 'function') persistDraft(); }
        };
        wz.overlay.addEventListener('input', onInput);
        wz.overlay.addEventListener('change', async e => {
            const campSel = e.target && e.target.closest ? e.target.closest('[data-wiz-camp]') : null;
            if (campSel && wz.state) {
                if (!wz.state.camps || typeof wz.state.camps !== 'object') wz.state.camps = {};
                wz.state.camps[campSel.dataset.wizCamp] = campSel.value === 'support' ? 'support' : 'main';
                return;
            }
            const pt = e.target && e.target.dataset && e.target.dataset.wizPresetToggle;
            if (pt != null && wz.state) {
                const list = wz.state.presetWidgets || [];
                const w = list[Number(pt)];
                if (w) {
                    w.enabled = !!e.target.checked;
                    // 事件规则依赖家庭户型图：勾选规则时自动带上地图；取消地图时同步取消规则
                    if (w.type === 'rules' && w.enabled) {
                        const mapP = list.find(x => x && x.type === 'homemap');
                        if (!mapP) {
                            w.enabled = false;
                            if (toast) toast('预置 HUD 控件库里缺少「HUD 家庭户型图」控件；事件规则需要地图才能加入');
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
                    if (wz.state.worldgen) {
                        if (wz.state.worldgen.blueprint && typeof wz.state.worldgen.blueprint === 'object') wz.state.worldgen.blueprint.hudWidgets = [];
                        if (Array.isArray(wz.state.worldgen.hudWidgets)) wz.state.worldgen.hudWidgets = [];
                    }
                    wz.state.genPresetIds = [];
                    await persistPresetWidgetsNow();
                    render();
                }
                return;
            }
            const k = e.target && e.target.dataset && e.target.dataset.wizCheck;
            if (k && wz.state) {
                wz.state[k] = !!e.target.checked;
                if (typeof persistDraft === 'function') persistDraft();
                if (k === 'customHud' || k === 'autoGenWorld' || k === 'openingAllGreetings' || k === 'roleplaySpeakerLock') render();
                return;
            }
            onInput(e);
            if (e.target && e.target.dataset && e.target.dataset.wizField === 'openingMode') render();
        });
    }

    return { build };
}
