// 控件编辑弹窗 · 保存（读取表单各类型字段 → 组装 next 控件 → 校验 → 保存到聊天 / 预置控件库）
import { isThresholdWidgetType } from '../rules.js';
import { pairPoseName, DEFAULT_PAIR_CFG } from '../pairstage.js';
import { SCHEDULE_DEFAULT_CONFIG, resolveScheduleCharactersForState } from '../schedule.js';
import { hmApplyPeepRows, hmApplyMap3dFields, hmSyncModularTextarea } from '../widgets/editor-fields.js';
import { widgetKindOf } from '../widgets/definitions.js';
import { getWidgetType } from '../widgets/registry.js';
import { normalizeWidgetParents, resolveHostWidget } from '../domains/widget-tree.js';
import { wes } from './widget-editor-state.js';

// 自定义控件自动收集字段时跳过的宿主字段（这些由保存流程统一处理）
const HOST_WIDGET_FIELDS = new Set([
    'label', 'icon', 'position', 'accent', 'owner', 'prompt', 'boundChar',
    'parentId', 'aggregateChildren',
    'value', 'max', 'dangerBelow', 'milestones', 'count', 'seconds', 'running',
    'items', 'stats', 'valueHints', 'slots', 'categories', 'contents',
    'homeMapConfig', 'ruleConfig', 'scheduleConfig', 'mapWidgetId', 'actorA', 'actorB', 'pose', 'poseLabel',
]);

function collectCustomFields(body) {
    const out = {};
    body.querySelectorAll('[data-wg-field]').forEach(el => {
        const key = String(el.dataset.wgField || '').trim();
        if (!key || HOST_WIDGET_FIELDS.has(key)) return;
        if (el.type === 'checkbox') { out[key] = !!el.checked; return; }
        if (el.type === 'number' || el.type === 'range') {
            const raw = String(el.value == null ? '' : el.value).trim();
            const n = Number(raw);
            out[key] = raw !== '' && Number.isFinite(n) ? n : null;
            return;
        }
        out[key] = String(el.value == null ? '' : el.value).trim();
    });
    return out;
}

export function createWidgetSave(deps) {
    const {
        getLastState, settings, handlers, showToast, blankWidget, newWidgetId, closeWidgetEditor, presetWidgetList,
        readMapTriggerRows, readSendTriggerRows, refreshWidgetListModal,
    } = deps;

    async function saveWidgetEditor() {
        const ed = wes.editorEl;
        const scope = ed && ed.dataset.scope === 'preset' ? 'preset' : 'chat';
        if (!ed || (scope !== 'preset' && !getLastState())) return;
        const id = ed.dataset.wid;
        let widgets = scope === 'preset' ? presetWidgetList() : ((getLastState().hud && getLastState().hud.widgets) || []);
        if (scope !== 'preset' && handlers.getState) {
            try {
                const fresh = await handlers.getState();
                if (fresh && fresh.hud && Array.isArray(fresh.hud.widgets)) widgets = fresh.hud.widgets;
            } catch (_) { /* ignore */ }
        }
        const isNew = ed.dataset.isNew === '1';
        const idx = isNew ? -1 : widgets.findIndex(x => x.id === id);
        if (!isNew && idx < 0) { closeWidgetEditor(); return; }
        const body = ed.querySelector('#mari-wg-editor-body');
        // 作息调度台控件里附带的「AI 生成作息提示词」：存在全局设置里，随调度台控件一起保存
        const schedGenEl = body.querySelector('[data-schedule-gen-prompt]');
        if (schedGenEl && settings) {
            const nextGen = String(schedGenEl.value || '').trim();
            if (String(settings.scheduleGenPrompt || '').trim() !== nextGen) {
                settings.scheduleGenPrompt = nextGen;
                try { if (handlers.saveSettings) await handlers.saveSettings(); } catch (err) { console.warn('[yanyuantai] save scheduleGenPrompt failed:', err && err.message ? err.message : err); }
            }
        }
        const bodyType = body.querySelector('[data-wg-type]');
        const orig = isNew ? blankWidget(bodyType ? bodyType.value : (ed.dataset.wtype || 'counter')) : widgets[idx];
        const val = k => {
            const el = body.querySelector(`[data-wg-field="${k}"]`);
            return el ? String(el.value || '').trim() : '';
        };
        const next = JSON.parse(JSON.stringify(orig));
        if (isNew) {
            next.id = newWidgetId(next.type);
            next.label = val('label') || '新控件';
            next.icon = val('icon') || '📊';
            if (widgets.some(w => w.id === next.id)) next.id = newWidgetId(next.type);
        } else {
            next.label = val('label') || next.label;
            next.icon = val('icon');
        }
        next.position = val('position') === 'hud_right' ? 'hud_right' : 'hud_left';
        next.accent = val('accent');
        next.owner = val('owner').slice(0, 40);
        if (scope === 'preset') {
            delete next.parentId;
            delete next.aggregateChildren;
        } else {
            const parentEl = body.querySelector('[data-wg-field="parentId"]');
            next.parentId = parentEl ? String(parentEl.value || '').trim() : String(next.parentId || '');
            const aggEl = body.querySelector('[data-wg-field="aggregateChildren"]');
            next.aggregateChildren = aggEl ? !!aggEl.checked : next.aggregateChildren !== false;
        }
        next.prompt = body.querySelector('[data-wg-field="prompt"]') ? val('prompt').slice(0, 2000) : String(next.prompt || '');
        next.config = Object.assign({}, next.config || {});
        if (isThresholdWidgetType(next.type)) {
            next.mapTriggers = readMapTriggerRows(body);
            next.sendTriggers = readSendTriggerRows(body);
            next.thresholds = next.sendTriggers;
            if (next.config) { delete next.config.mapTriggers; delete next.config.sendTriggers; delete next.config.thresholds; }
        } else {
            next.mapTriggers = [];
            next.sendTriggers = [];
            next.thresholds = [];
            if (next.config) { delete next.config.mapTriggers; delete next.config.sendTriggers; delete next.config.thresholds; }
        }
        if (next.type !== 'rules' && scope !== 'preset' && body.querySelector('[data-wg-field="boundChar"]')) {
            next.boundChar = val('boundChar').slice(0, 60);
            next.config.boundChar = next.boundChar;
        } else if (next.type !== 'rules' && scope === 'preset') {
            next.boundChar = '';
            delete next.config.boundChar;
        }
        const typeDef = getWidgetType(next.type);
        if (typeDef && typeDef.custom) {
            // 自定义 / 第三方运行时控件：数据统一存进 next.config（后端 custom 类型原样保存）
            next.custom = true;
            next.kind = 'custom';
            if (!next.config || typeof next.config !== 'object' || Array.isArray(next.config)) next.config = {};
            Object.assign(next.config, collectCustomFields(body));
            if (typeof typeDef.saveWidget === 'function') {
                let ok = true;
                try {
                    ok = typeDef.saveWidget({
                        next, body, val, orig, isNew, scope, showToast, settings,
                        state: getLastState(), handlers,
                        helpers: {
                            num: (k, d = 0) => { const n = Number(val(k)); return Number.isFinite(n) ? n : d; },
                            text: (k, d = '') => val(k) || d,
                            bool: (k) => { const el = body.querySelector(`[data-wg-field="${k}"]`); return !!(el && el.checked); },
                        },
                    });
                } catch (err) {
                    showToast('自定义控件保存失败：' + (err && err.message ? err.message : err));
                    return;
                }
                if (ok === false) return;
            }
            if (!next.config || typeof next.config !== 'object' || Array.isArray(next.config)) next.config = {};
            if (typeof typeDef.toPrompt === 'function') {
                try {
                    const promptLine = typeDef.toPrompt(Object.assign({}, next.config, next, { config: next.config }), { state: getLastState(), settings: handlers.settings, scope });
                    if (promptLine != null && String(promptLine).trim()) next.config.promptLine = String(promptLine).trim().slice(0, 1000);
                } catch (err) {
                    console.warn('[yanyuantai] 自定义控件 toPrompt 失败:', err && err.message ? err.message : err);
                }
            }
            next.position = next.position === 'hud_right' ? 'hud_right' : 'hud_left';
        } else if (next.type === 'rules') {            next.mapTriggers = [];
            next.sendTriggers = [];
            next.thresholds = [];
            if (next.config) { delete next.config.mapTriggers; delete next.config.sendTriggers; delete next.config.thresholds; }
            next.ruleConfig = val('ruleConfig');
            if (scope !== 'preset') {
                const maps = widgets.filter(w => w && w.type === 'homemap');
                const isGameMode = !!(getLastState() && getLastState().mode === 'game');
                if (!maps.length && !isGameMode) { showToast('扮演模式的事件规则依赖家庭户型图：请先添加 HUD 家庭户型图控件再保存（主持模式可不用地图）'); return; }
                const chosenMapId = val('mapWidgetId');
                const hostList = widgets.some(w => w && w.id === next.id) ? widgets.map(w => (w && w.id === next.id ? next : w)) : widgets.concat(next);
                const parentMap = resolveHostWidget(hostList, next, ['homemap']);
                if (isGameMode) {
                    // 主持模式：地图可选；没选或会话里没有地图就留空（留空时后台沿所属父控件找最近的地图）
                    const chosenMap = chosenMapId ? maps.find(m => String(m.id) === chosenMapId) : null;
                    next.mapWidgetId = chosenMap ? String(chosenMap.id) : '';
                    if (next.mapWidgetId) next.config.mapWidgetId = next.mapWidgetId; else delete next.config.mapWidgetId;
                } else {
                    const chosenMap = chosenMapId ? maps.find(m => String(m.id) === chosenMapId) : null;
                    if (chosenMapId && !chosenMap) { showToast('所选作用地图不存在，请重新选择当前会话里的家庭户型图'); return; }
                    if (chosenMap) {
                        next.mapWidgetId = String(chosenMap.id);
                        next.config.mapWidgetId = next.mapWidgetId;
                    } else if (parentMap) {
                        // 没有显式选地图但所属父控件是地图：留空 mapWidgetId，由父链解析（换父控件时自动跟着换）
                        next.mapWidgetId = '';
                        delete next.config.mapWidgetId;
                    } else {
                        if (!maps[0]) { showToast('扮演模式的事件规则依赖家庭户型图：请先添加 HUD 家庭户型图控件再保存（主持模式可不用地图）'); return; }
                        next.mapWidgetId = String(maps[0].id);
                        next.config.mapWidgetId = next.mapWidgetId;
                    }
                }
            } else {
                next.mapWidgetId = '';
                if (next.config) delete next.config.mapWidgetId;
            }
            if (next.ruleConfig) {
                try {
                    const obj = JSON.parse(next.ruleConfig);
                    if (!obj || !Array.isArray(obj.rules)) throw new Error('需要包含 rules 数组');
                    for (const r of obj.rules) {
                        if (!r || typeof r !== 'object') throw new Error('rules 里每一项必须是对象');
                        if (!r.when || typeof r.when !== 'object') throw new Error(`规则「${r.name || r.id || '?'}」缺少 when`);
                        if (!Array.isArray(r.actions) || !r.actions.length) throw new Error(`规则「${r.name || r.id || '?'}」缺少 actions`);
                    }
                } catch (err) {
                    showToast('事件规则 JSON 格式不对：' + err.message);
                    return;
                }
            }
            next.config.ruleConfig = next.ruleConfig;
            next.position = 'hud_right';
        } else if (next.type === 'homemap') {
            if (body.querySelector('[data-hm-modular]')) hmSyncModularTextarea(body);
            let hmText = val('homeMapConfig');
            if (body.querySelector('[data-hm-peep-list]')) hmText = hmApplyPeepRows(hmText, body);
            if (body.querySelector('[data-hm3d-editor]')) hmText = hmApplyMap3dFields(hmText, body);
            next.homeMapConfig = hmText;
            if (next.homeMapConfig) {
                try {
                    const obj = JSON.parse(next.homeMapConfig);
                    if (obj && Array.isArray(obj.houses)) {
                        if (!obj.houses.length) throw new Error('至少需要一套房子');
                        const hasRoom = obj.houses.some(h => h && Array.isArray(h.rooms) && h.rooms.length);
                        if (!hasRoom) throw new Error('至少需要一套房子里摆上一间房');
                    } else if (!obj || !Array.isArray(obj.rooms) || !obj.rooms.length) {
                        throw new Error('需要包含 rooms 数组（或 houses 房子列表）');
                    }
                    // 落盘用紧凑 JSON（编辑框下次打开仍会格式化显示），避免多套房子后状态文件过大
                    next.homeMapConfig = JSON.stringify(obj);
                } catch (err) {
                    showToast('户型配置格式不对：' + err.message);
                    return;
                }
            }
            next.config.homeMapConfig = next.homeMapConfig;
            next.position = 'hud_left';
        } else if (next.type === 'schedule') {
            let scText = val('scheduleConfig');
            if (!scText) scText = JSON.stringify(resolveScheduleCharactersForState(SCHEDULE_DEFAULT_CONFIG, getLastState()), null, 2);
            try {
                const obj = JSON.parse(scText);
                if (!obj || !Array.isArray(obj.characters) || !obj.characters.length) throw new Error('需要包含非空 characters 数组');
            } catch (err) {
                showToast('作息 JSON 格式不对：' + err.message);
                return;
            }
            next.scheduleConfig = scText;
            next.config.scheduleConfig = scText;
            next.position = 'hud_left';
            if (!next.icon) next.icon = '🕒';
        } else if (next.type === 'pairstage') {
            next.actorA = (val('actorA') || '').trim().slice(0, 40);
            next.actorB = (val('actorB') || '').trim().slice(0, 40);
            const poseSel = body.querySelector('[data-wg-field="pose"]');
            if (poseSel) {
                next.pose = String(poseSel.value || DEFAULT_PAIR_CFG.pose).slice(0, 60);
                const opt = poseSel.options[poseSel.selectedIndex];
                next.poseLabel = String((opt && opt.dataset.label) || pairPoseName(next.pose) || next.pose).slice(0, 40);
            } else {
                next.pose = next.pose || DEFAULT_PAIR_CFG.pose;
            }
            next.position = 'hud_left';
        } else if (widgetKindOf(next.type) === 'meter') {
            const v = Number(val('value'));
            next.value = Number.isFinite(v) ? v : 0;
            const m = Number(val('max'));
            next.max = Number.isFinite(m) && m > 0 ? m : 100;
            const db = val('dangerBelow');
            next.dangerBelow = db === '' ? null : (Number.isFinite(Number(db)) ? Number(db) : null);
            Object.assign(next.config, { value: next.value, max: next.max, dangerBelow: next.dangerBelow });
            if (next.type === 'relationship_meter') {
                next.milestones = val('milestones').split(/\r?\n/).map(line => line.trim()).filter(Boolean).map(line => {
                    const m2 = /^([^=:：]+)[=:：](.+)$/.exec(line);
                    if (!m2) return null;
                    const at = Number(m2[1].trim());
                    if (!Number.isFinite(at)) return null;
                    return { at, label: m2[2].trim().slice(0, 60) };
                }).filter(Boolean);
                next.config.milestones = next.milestones;
            }
        } else if (next.type === 'counter') {
            next.count = Math.round(Number(val('count')) || 0);
            next.config.count = next.count;
        } else if (next.type === 'timer') {
            next.seconds = Math.max(0, Math.round(Number(val('seconds')) || 0));
            const cb = body.querySelector('[data-wg-field="running"]');
            next.running = !!(cb && cb.checked);
            Object.assign(next.config, { seconds: next.seconds, running: next.running });
        } else if (next.type === 'list') {
            next.items = val('items').split(/\r?\n/).map(s => s.trim()).filter(Boolean).slice(0, 8);
            next.config.items = next.items;
        } else if (next.type === 'stat_block') {
            const stats = [];
            body.querySelectorAll('.mari-wg-ed-stat').forEach(row => {
                const name = (row.querySelector('[data-sf="name"]')?.value || '').trim();
                const raw = (row.querySelector('[data-sf="value"]')?.value || '').trim();
                if (!name) return;
                const v = (raw !== '' && /^-?\d+(\.\d+)?$/.test(raw)) ? Number(raw) : raw;
                stats.push({ name: name.slice(0, 60), value: v });
            });
            const hints = {};
            val('valueHints').split(/\r?\n/).map(s => s.trim()).filter(Boolean).forEach(line => {
                const m2 = /^([^=:：]+)[=:：](.+)$/.exec(line);
                if (m2) hints[m2[1].trim().slice(0, 60)] = m2[2].trim().slice(0, 200);
            });
            next.stats = stats;
            next.valueHints = hints;
            Object.assign(next.config, { stats, valueHints: hints });
        } else if (next.type === 'inventory_grid') {
            next.slots = Math.max(1, Math.min(16, Math.round(Number(val('slots')) || 8)));
            next.categories = val('categories').split(/[,，\r\n]+/).map(s => s.trim()).filter(Boolean).slice(0, 12);
            next.contents = val('contents').split(/\r?\n/).map(s => s.trim()).filter(Boolean).map(line => {
                const parts = line.split('|').map(x => x.trim());
                if (!parts[0]) return null;
                return { name: parts[0].slice(0, 80), quantity: Math.max(1, Math.round(Number(parts[1]) || 1)), slot: (parts[2] || '').slice(0, 40) };
            }).filter(Boolean).slice(0, 30);
            Object.assign(next.config, { slots: next.slots, categories: next.categories, contents: next.contents });
        }
        if (scope === 'preset') {
            if (isNew) next.enabled = true;
            else next.enabled = orig.enabled !== false;
        }
        let nextWidgets = idx < 0 ? widgets.concat(next) : widgets.map((x, i) => i === idx ? next : x);
        if (scope !== 'preset') nextWidgets = normalizeWidgetParents(nextWidgets);
        closeWidgetEditor();
        if (scope === 'preset') {
            try {
                if (handlers.savePresetWidgets) await handlers.savePresetWidgets(nextWidgets);
                showToast(idx < 0 ? `已新增预置控件：${next.label}（创建世界前记得勾选它）` : '预置控件已保存');
            } catch (err) { showToast('Marinara: ' + (err && err.message ? err.message : err)); }
            return;
        }
        try {
            if (handlers.saveWidgets) await handlers.saveWidgets(nextWidgets);
            refreshWidgetListModal();
            showToast(idx < 0 ? `已新增控件：${next.label}` : '控件已保存');
        } catch (err) { showToast('Marinara: ' + (err && err.message ? err.message : err)); }
    }

    return { saveWidgetEditor };
}
