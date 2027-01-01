// 面板内容区事件绑定（P3 从 ui.js 的 createUI 闭包拆出）
// 负责：HUD / 世界 / 角色 / 舞台 / 导演 / 存档 / 日志 / 设置 各 tab 的 [data-mari-action] 点击、
// 设置项 change、单价输入防抖保存、聊天标记/文本覆盖、HUD 控件显隐勾选与 ✎ 编辑、规则集下拉、提示词预设加载。
import { esc } from '../core/dom.js';
import { applyTheme } from './theme.js';
import { defaultHudHomeMapJson } from '../hudmap.js';
import { openSettingsGroups } from './settings-view.js';

export function createPanelBody(deps) {
    const { body, panel, settings, handlers, hiddenWidgets, loadHiddenWidgets, saveHiddenWidgets, applyHud, applyStage, openWidgetEditor, openNewWidgetEditor, addPresetWidget, loadLlmLogs, showToast, getLastState } = deps;

    function bindBody() {
        body.querySelectorAll('details[data-set-group]').forEach(d => {
            d.addEventListener('toggle', () => {
                const id = d.dataset.setGroup;
                if (d.open) openSettingsGroups.add(id); else openSettingsGroups.delete(id);
            });
        });
        body.querySelectorAll('[data-mari-action]').forEach(el => {
            el.addEventListener('click', async () => {
                const action = el.dataset.mariAction;
                try {
                    if (action === 'new-session') handlers.openWizard();
                    else if (action === 'checkpoint') await handlers.checkpoint();
                    else if (action === 'restore') await handlers.restore(el.dataset.id);
                    else if (action === 'refresh-llm-log') await loadLlmLogs();
                    else if (action === 'clear-llm-log') {
                        // 两步确认：第一次点变红提示，5 秒内再点一次才真清空
                        if (el.dataset.confirm === '1') {
                            await handlers.clearLlmLogs();
                            showToast('大模型日志已清空');
                            await loadLlmLogs();
                        } else {
                            el.dataset.confirm = '1';
                            el.textContent = '再点一次确认清空';
                            el.classList.add('confirming');
                            setTimeout(() => {
                                if (!el.isConnected) return;
                                el.dataset.confirm = '';
                                el.textContent = '清空';
                                el.classList.remove('confirming');
                            }, 5000);
                        }
                    }
                    else if (action === 'end-session') await handlers.endSession();
                    else if (action === 'start-session') await handlers.startSession();
                    else if (action === 'push-story') await handlers.pushStory(el.dataset.style || 'natural');
                    else if (action === 'generate-world') {
                        showToast('正在按当前世界生成地图 / HUD 数值 / 任务…');
                        const msg = await handlers.generateWorldForChat();
                        showToast('已生成：' + msg);
                    } else if (action === 'save-heat') {
                        const heat = body.querySelector('#mari-world-heat')?.value || 'adult';
                        const rating = (heat === 'adult' || heat === 'intense') ? 'nsfw' : 'sfw';
                        await handlers.editWorld('world', { heat, rating });
                        showToast('尺度已保存');
                    } else if (action === 'save-char') {
                        const name = el.dataset.name;
                        const card = Array.from(body.querySelectorAll('.mari-char-editor')).find(x => x.dataset.name === name);
                        if (!card) return;
                        const patch = {};
                        card.querySelectorAll('[data-char-field]').forEach(inp => {
                            const k = inp.dataset.charField;
                            if (k === 'present') patch.present = !!inp.checked;
                            else if (k === 'affection' || k === 'desire') patch[k] = Number(inp.value) || 0;
                            else patch[k] = inp.value;
                        });
                        await handlers.updateChar(name, patch);
                        showToast(`已保存 ${name}`);
                    } else if (action === 'add-char') {
                        const name = body.querySelector('#mari-new-char')?.value?.trim();
                        if (name) await handlers.updateChar(name, { present: true });
                    } else if (action === 'init-world') {
                        const text = body.querySelector('#mari-world-json')?.value || '';
                        if (!text.trim()) return;
                        await handlers.initWorld(text);
                    } else if (action === 'save-world') {
                        const overview = body.querySelector('#mari-world-overview')?.value || '';
                        await handlers.editWorld('world', { overview });
                    } else if (action === 'save-gm') {
                        const gmPrompt = body.querySelector('#mari-gm-prompt')?.value || '';
                        await handlers.editWorld('gm', { gmPrompt });
                        showToast(gmPrompt.trim() ? '主持人提示词已保存' : '主持人提示词已清空');
                    } else if (action === 'save-sheet') {
                        const name = el.dataset.name;
                        const attrs = {};
                        body.querySelectorAll(`[data-attr="${CSS.escape(name)}"]`).forEach(inp => {
                            attrs[inp.dataset.key] = Number(inp.value) || 10;
                        });
                        await handlers.setSheet(name, { attributes: attrs });
                    } else if (action === 'add-party') {
                        const name = body.querySelector('#mari-new-party')?.value?.trim();
                        if (name) await handlers.setSheet(name, {});
                    } else if (action === 'save-stage') {
                        const bg = body.querySelector('#mari-stage-bg')?.value || '';
                        await handlers.setStage({ background: bg });
                    } else if (action === 'save-plot') {
                        const arc = body.querySelector('#mari-plot-arc')?.value || '';
                        const enabled = !!body.querySelector('#mari-plot-enabled')?.checked;
                        await handlers.setPlot({ enabled, arc });
                    } else if (action === 'roll') {
                        const expr = body.querySelector('#mari-roll-expr')?.value || '1d20';
                        await handlers.roll(expr);
                    } else if (action === 'reset-all-presets') {
                        if (handlers.resetAllPromptPresets) await handlers.resetAllPromptPresets();
                    } else if (action === 'add-widget') {
                        openNewWidgetEditor('stat_block');
                    } else if (action === 'preset-widgets') {
                        if (handlers.openPresetWidgets) await handlers.openPresetWidgets();
                    } else if (action === 'open-hud-presets') {
                        if (handlers.openPromptPresets) await handlers.openPromptPresets(true);
                    } else if (action === 'import-preset-widgets') {
                        // 已移除：预置控件库只手动管理，不再从当前会话导入
                        showToast('预置 HUD 控件库请在预置控件列表里直接新增 / 编辑 / 删除');
                    } else if (action === 'fill-hudmap-default') {
                        const ta = body.querySelector('#mari-hudmap-config');
                        const text = defaultHudHomeMapJson();
                        if (ta) ta.value = text;
                        settings.hudHomeMapConfig = text;
                        await handlers.saveSettings();
                        if (getLastState()) applyHud(getLastState());
                        if (handlers.refreshGameUI) handlers.refreshGameUI();
                        showToast('已填入默认家庭户型，可直接改名字 / 坐标 / 关键词 / 半遮挡方式');
                    } else if (action === 'add-widget-preset') {
                        await addPresetWidget(el.dataset.preset);
                    } else if (action === 'reset') await handlers.reset();
                } catch (err) {
                    showToast(`Marinara: ${err.message}`);
                }
            });
        });
        body.querySelectorAll('[data-setting]').forEach(el => {
            if (el.classList.contains('mari-price-input')) return; // 单价框单独绑定（见下）
            el.addEventListener('change', async () => {
                const key = el.dataset.setting;
                if (key === 'hudHomeMapConfig') {
                    const raw = String(el.value || '').trim();
                    if (raw) {
                        try {
                            const obj = JSON.parse(raw);
                            if (!obj || !Array.isArray(obj.rooms) || !obj.rooms.length) throw new Error('缺少 rooms');
                        } catch (err) {
                            showToast('户型配置 JSON 格式不对（需要包含 rooms 数组）：' + err.message);
                            el.value = settings.hudHomeMapConfig || '';
                            return;
                        }
                    }
                    settings[key] = raw;
                } else {
                    settings[key] = el.type === 'checkbox' ? !!el.checked : (el.type === 'number' ? Number(el.value) : el.value);
                }
                await handlers.saveSettings();
                if (key === 'roleplaySpeakerLock') {
                    try {
                        const lockOn = settings.roleplaySpeakerLock !== false;
                        const { api } = await import('../api.js');
                        const { applyGroupPolicy } = await import('../session-launcher.js');
                        const stMod = await import('/scripts/st-context.js');
                        const live = stMod.getContext();
                        const cid = (live && live.chatId) || (getLastState() && getLastState().chatId);
                        if (getLastState()) getLastState().roleplaySpeakerLock = lockOn;
                        if (cid) { try { await api.setRoleplayLock(cid, lockOn); } catch (_) {} }
                        if (live && live.groupId && getLastState() && getLastState().mode === 'roleplay') {
                            await applyGroupPolicy(live.groupId, { activation_strategy: lockOn ? 2 : 0 });
                            showToast(lockOn ? '已开启发言锁定（群策略已设为手动，由程序指定每拍回应角色）' : '已关闭发言锁定（群策略已恢复自然回复）');
                        }
                        try { window.dispatchEvent(new CustomEvent('mari-refresh-nextbar')); } catch (_) {}
                    } catch (err) { showToast('同步发言锁定状态失败：' + (err && err.message ? err.message : err)); }
                }
                if (key === 'showStage') applyStage(getLastState());
                if (key === 'stageOpacity') applyStage(getLastState());
                if (key === 'showHud' || key === 'hudNodeMap' || key === 'hudHomeMap' || key === 'hudHomeMapConfig') {
                    applyHud(getLastState());
                    if (handlers.refreshGameUI) handlers.refreshGameUI();
                }
                if (key === 'showPanel') panel.style.display = settings.showPanel ? '' : 'none';
                if (key === 'uiTheme') applyTheme(settings.uiTheme);
                if (key === 'enabled' && handlers.onEnabledChange) handlers.onEnabledChange();
                if (key === 'pluginIntegrationPrompt') {
                    try { document.dispatchEvent(new CustomEvent('yanyuantai:plugin-prompt-changed')); } catch (_) { /* ignore */ }
                }
            });
        });
        // 「开局与三模式默认」预置控件包多选框（数组字段）
        body.querySelectorAll('[data-launch-preset-key]').forEach(el => {
            el.addEventListener('change', async () => {
                const key = el.dataset.launchPresetKey;
                if (!key) return;
                const checked = Array.from(body.querySelectorAll(`input[data-launch-preset-key="${CSS.escape(key)}"]:checked`)).map(i => String(i.value || '')).filter(Boolean);
                settings[key] = checked;
                await handlers.saveSettings();
            });
        });
        // 功能控件设置已收进各自控件编辑框（不再有独立设置分组），这里无需额外绑定
        // 单价输入框（输入 / 缓存命中 / 输出）：聚焦全选、边打边存（防抖 500ms）、回车或失焦立即保存；只接受 ≥0 的数字
        body.querySelectorAll('input.mari-price-input').forEach(inp => {
            const key = inp.dataset.setting;
            let timer = null;
            const commit = async (showErr) => {
                const raw = String(inp.value == null ? '' : inp.value).replace(/[，,。\s]/g, '').replace(/^¥|^￥/, '');
                const n = raw === '' ? 0 : Number(raw);
                if (!Number.isFinite(n) || n < 0) {
                    if (showErr) showToast('单价要填不小于 0 的数字，例如 0.8');
                    inp.value = String(Number(settings[key]) || 0);
                    return;
                }
                settings[key] = n;
                await handlers.saveSettings();
            };
            inp.addEventListener('focus', () => { try { inp.select(); } catch (_) { /* ignore */ } });
            inp.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { commit(false).catch(() => { /* ignore */ }); }, 500); });
            inp.addEventListener('change', () => { clearTimeout(timer); commit(true).catch(() => { /* ignore */ }); });
            inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } });
            inp.addEventListener('click', e => e.stopPropagation());
        });
        body.querySelectorAll('[data-chat-flag]').forEach(el => {
            el.addEventListener('change', async () => {
                const flag = el.dataset.chatFlag;
                await handlers.editWorld('gm', { [flag]: !!el.checked });
                showToast(flag === 'diceEnabled'
                    ? (el.checked ? '已开启完整骰子检定（进阶：属性 / 技能 / 背包）' : '已切回轻量主持（属性面板关闭，轻判骰仍可用）')
                    : flag === 'lightDice'
                        ? (el.checked ? '轻量主持：主持人遇到风险会主动掷骰' : '轻量主持：不掷骰，纯叙事')
                        : flag === 'autoChoices'
                            ? (el.checked ? '每回合结尾会给「下一步」选项' : '不再要求主持人给选项')
                            : flag === 'speakerLines'
                                ? (el.checked ? '已启用原版台词行语法（叙述按段显示 + 切立绘表情）' : '已关闭台词行语法（主持人改回纯叙述）')
                                : '已保存');
            });
        });
        body.querySelectorAll('[data-chat-text]').forEach(el => {
            el.addEventListener('change', async () => {
                const key = el.dataset.chatText;
                try {
                    await handlers.editWorld('gm', { [key]: el.value });
                    showToast(key === 'speakerLineRules'
                        ? (String(el.value || '').trim() ? '台词行格式说明已保存（只作用于当前聊天）' : '已清空覆盖文本，改回内置台词行格式说明')
                        : '已保存');
                } catch (err) { showToast(err.message); }
            });
        });
        // HUD 控件管理：勾选显示 / 取消隐藏；✎ 编辑
        body.querySelectorAll('[data-hud-widget]').forEach(cb => {
            cb.addEventListener('change', () => {
                const chatId = getLastState() && getLastState().chatId;
                if (!chatId) return;
                loadHiddenWidgets(chatId);
                const id = String(cb.dataset.hudWidget);
                if (cb.checked) hiddenWidgets.delete(id);
                else hiddenWidgets.add(id);
                saveHiddenWidgets(chatId);
                if (getLastState()) applyHud(getLastState());
                showToast(cb.checked ? '已显示该 HUD 控件' : '已隐藏该 HUD 控件（数据保留）');
            });
        });
        // HUD 控件归属主持人：把控件卡片拖到主主持 / 配角主持分组，写回 widget.owner
        let dragWidgetId = '';
        body.querySelectorAll('[data-hud-drag]').forEach(el => {
            el.addEventListener('dragstart', e => {
                dragWidgetId = el.dataset.hudDrag || '';
                try { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dragWidgetId); } catch (_) { /* ignore */ }
                el.classList.add('dragging');
            });
            el.addEventListener('dragend', () => { el.classList.remove('dragging'); dragWidgetId = ''; });
        });
        const chatIdForLayout = (getLastState() && getLastState().chatId) || 'default';
        const hostSizeKey = key => `mari-host-size:${chatIdForLayout}:${key}`;
        const updateHostCounts = () => {
            body.querySelectorAll('[data-host-group]').forEach(g => {
                const em = g.querySelector('.mari-host-group-head em');
                if (em) em.textContent = `${g.querySelectorAll('[data-hud-drag]').length} 个控件`;
            });
        };
        body.querySelectorAll('[data-host-group]').forEach(group => {
            const groupKey = group.dataset.hostGroup || 'main';
            try {
                const saved = JSON.parse(localStorage.getItem(hostSizeKey(groupKey)) || 'null');
                if (saved && saved.w > 0 && saved.h > 0) {
                    group.style.width = Math.max(180, saved.w) + 'px';
                    group.style.height = Math.max(96, saved.h) + 'px';
                    group.dataset.resized = '1';
                }
            } catch (_) { /* ignore */ }
            const rz = group.querySelector('[data-host-resize]');
            if (rz) rz.addEventListener('pointerdown', e => {
                if (e.button != null && e.button !== 0) return;
                e.preventDefault();
                e.stopPropagation();
                const rect = group.getBoundingClientRect();
                const startX = e.clientX, startY = e.clientY, startW = rect.width, startH = rect.height;
                try { rz.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
                const move = ev => {
                    const w = Math.max(180, Math.min(startW + (ev.clientX - startX), Math.max(240, body.clientWidth - 8)));
                    const h = Math.max(96, startH + (ev.clientY - startY));
                    group.style.width = Math.round(w) + 'px';
                    group.style.height = Math.round(h) + 'px';
                    group.dataset.resized = '1';
                };
                const up = () => {
                    rz.removeEventListener('pointermove', move);
                    rz.removeEventListener('pointerup', up);
                    rz.removeEventListener('pointercancel', up);
                    try {
                        localStorage.setItem(hostSizeKey(groupKey), JSON.stringify({ w: Math.round(group.getBoundingClientRect().width), h: Math.round(group.getBoundingClientRect().height) }));
                    } catch (_) { /* ignore */ }
                };
                rz.addEventListener('pointermove', move);
                rz.addEventListener('pointerup', up);
                rz.addEventListener('pointercancel', up);
            });
            group.addEventListener('dragover', e => { e.preventDefault(); try { e.dataTransfer.dropEffect = 'move'; } catch (_) { /* ignore */ } group.classList.add('drag-over'); });
            group.addEventListener('dragleave', e => { if (!group.contains(e.relatedTarget)) group.classList.remove('drag-over'); });
            group.addEventListener('drop', async e => {
                e.preventDefault();
                group.classList.remove('drag-over');
                const id = dragWidgetId || (e.dataTransfer && e.dataTransfer.getData('text/plain')) || '';
                if (!id) return;
                let freshState = getLastState();
                try {
                    if (handlers.getState) {
                        const pulled = await handlers.getState();
                        if (pulled && pulled.hud) freshState = pulled;
                    }
                } catch (_) { /* 拉不到最新就用本地 */ }
                if (!freshState || !freshState.hud) return;
                const hostName = String(group.dataset.hostName || '').trim();
                const widgets = freshState.hud.widgets || [];
                const target = widgets.find(w => String(w && w.id) === String(id));
                if (!target) return;
                const currentOwner = String(target.owner || '').trim();
                const groupIsSupport = group.dataset.hostGroup === 'support';
                const supportGroupEl = body.querySelector('[data-host-group="support"]');
                const supportName = String((supportGroupEl && supportGroupEl.dataset.hostName) || '配角主持').trim();
                const currentlySupport = !!currentOwner && (currentOwner === supportName || currentOwner === '配角主持' || currentOwner === '副主持' || currentOwner.startsWith('配角'));
                if ((groupIsSupport && currentlySupport) || (!groupIsSupport && !currentlySupport)) {
                    showToast(`这个控件已经归「${hostName}」`);
                    return;
                }
                const next = widgets.map(w => String(w && w.id) === String(id) ? Object.assign({}, w, { owner: hostName }) : w);
                const row = body.querySelector(`[data-hud-drag="${CSS.escape(id)}"]`);
                try {
                    if (handlers.saveWidgets) await handlers.saveWidgets(next);
                    const list = group.querySelector('.mari-hud-list');
                    if (row && list) { list.appendChild(row); updateHostCounts(); }
                    showToast(`已把「${target.label || target.id}」拖给 ${hostName}，之后该主持人发消息时会带上它`);
                } catch (err) { showToast('Marinara: ' + (err && err.message ? err.message : err)); }
            });
        });
        body.querySelectorAll('[data-hud-edit]').forEach(btn => {
            btn.addEventListener('click', e => {
                e.preventDefault();
                e.stopPropagation();
                openWidgetEditor(btn.dataset.hudEdit);
            });
        });
        body.querySelectorAll('[data-preset-widget-edit]').forEach(btn => {
            btn.addEventListener('click', e => {
                e.preventDefault();
                e.stopPropagation();
                openWidgetEditor(btn.dataset.presetWidgetEdit, 'preset');
            });
        });
        const rs = body.querySelector('#mari-ruleset-select');
        if (rs) rs.addEventListener('change', async () => {
            settings.rulesetId = rs.value;
            await handlers.saveSettings();
            try { await handlers.selectRuleset(rs.value); } catch (err) { showToast(err.message); }
        });
        const presetBox = body.querySelector('#mari-prompt-presets');
        if (presetBox && handlers.loadPromptPresets) handlers.loadPromptPresets(presetBox).catch(err => {
            presetBox.innerHTML = `<div class="mari-hint">读取预设失败：${esc(err.message || String(err))}</div>`;
        });
    }

    return { bindBody };
}
