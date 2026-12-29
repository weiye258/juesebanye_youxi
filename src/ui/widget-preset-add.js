// 按预置库添加 HUD 控件（addPresetWidget：复制预置定义 + 生成 id + 套用会话角色 + 保存）
import { defaultPresetWidgets } from '../widget-presets.js';
import { SCHEDULE_DEFAULT_CONFIG, SCHEDULE_DEFAULT_PROMPT, resolveScheduleCharactersForState } from '../schedule.js';

export function createWidgetPresetAdd({ getLastState, settings, handlers, showToast, blankWidget, newWidgetId }) {
    async function addPresetWidget(kind) {
        if (!settings.enabled || !getLastState()) { showToast('先进入一个 Marinara 会话，再添加 HUD 控件'); return; }
        let presets = {};
        for (const p of defaultPresetWidgets()) presets[String(p.id || '').replace(/^preset_/, '')] = p;
        const def = presets[kind];
        if (!def) return;
        const widgets = (getLastState().hud && getLastState().hud.widgets) || [];
        if (widgets.length >= 12) { showToast('HUD 控件最多 12 个，先删掉不用的'); return; }
        if (def.type === 'homemap' && widgets.some(w => w.type === 'homemap')) { showToast('已经有 HUD 家庭户型图控件了，点编辑按钮改它的 JSON / 提示词就行'); return; }
        if (def.type === 'nodemap' && widgets.some(w => w.type === 'nodemap')) { showToast('已经有节点地图控件了，点编辑按钮改它的提示词就行'); return; }
        if (def.type === 'rules' && widgets.some(w => w.type === 'rules')) { showToast('已经有事件规则控件了，点编辑按钮改它的规则 JSON 就行'); return; }
        if (def.type === 'schedule' && widgets.some(w => w.type === 'schedule')) { showToast('已经有作息调度台控件了，点「展开调度台」编辑时间轴就行'); return; }
        if (def.type === 'hub' && widgets.some(w => w.type === 'hub')) { showToast('已经有秘语 Hub 控件了，点编辑按钮改协议与开关就行'); return; }
        if (def.type === 'ntr_sim' && widgets.some(w => w.type === 'ntr_sim')) { showToast('已经有 NTR 模拟控件了，点编辑按钮改阈值、提示词与视角记录规则就行'); return; }
        if (def.type === 'rules') {
            const mapW = widgets.find(w => w && w.type === 'homemap');
            if (!mapW && getLastState().mode !== 'game') { showToast('扮演模式的事件规则依赖家庭户型图：请先添加 / 勾选 HUD 家庭户型图控件再添加事件规则（主持模式可不用地图）'); return; }
        }
        const w = Object.assign(blankWidget(def.type), def);
        w.id = newWidgetId(def.type);
        w.config = {};
        if (def.type === 'homemap') { w.homeMapConfig = def.homeMapConfig || ''; settings.hudHomeMap = true; try { await handlers.saveSettings(); } catch (_) { /* ignore */ } }
        if (def.type === 'nodemap') { settings.hudNodeMap = true; try { await handlers.saveSettings(); } catch (_) { /* ignore */ } }
        if (def.type === 'rules') {
            const mapW = widgets.find(x => x && x.type === 'homemap');
            w.ruleConfig = def.ruleConfig || '';
            w.mapWidgetId = mapW ? String(mapW.id) : '';
            settings.hudRuleEngine = true;
            try { await handlers.saveSettings(); } catch (_) { /* ignore */ }
        }
        if (def.type === 'schedule') {
            const cfg = resolveScheduleCharactersForState(def.scheduleConfig || SCHEDULE_DEFAULT_CONFIG, getLastState());
            w.scheduleConfig = JSON.stringify(cfg, null, 2);
            w.prompt = def.prompt || SCHEDULE_DEFAULT_PROMPT;
            w.config = { scheduleConfig: w.scheduleConfig };
        }
        try {
            if (handlers.saveWidgets) await handlers.saveWidgets(widgets.concat(w));
            const addedMsg = w.type === 'schedule' ? '已添加作息调度台：已自动套用当前会话角色与默认作息，点卡片「展开调度台」可改时间轴（不配也能直接用）'
                : w.type === 'hub' ? '已添加控件：秘语 Hub（点卡片或 ✎ 编辑可改开关与档案协议提示词；右下角出现「秘」悬浮按钮）'
                : w.type === 'ntr_sim' ? '已添加控件：NTR 模拟（点卡片或 ✎ 编辑可改阈值、提示词与视角记录规则；右下角出现 NTR 悬浮按钮）'
                : `已添加控件：${w.label}`;
            showToast(addedMsg);
        } catch (err) { showToast('Marinara: ' + (err && err.message ? err.message : err)); }
    }

    return { addPresetWidget };
}
