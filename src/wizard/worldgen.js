// 「一键生成完整世界」与「AI 润色世界观」：调 index.js 注入的模型接口，结果写回 wz.state
import { genParts, parseCustomHud } from './constants.js';

export function createWizardWorldgen(deps) {
    const { wz, render, persistPresetWidgetsNow, selectedPresets, bindRuleMap, onGenerateWorld, onPolishWorld } = deps;

    // 「一键生成完整世界」：对齐 Marinara 世界生成——概述 + 地图 + NPC + HUD 控件 + 时钟 + 任务
    async function generateWorld() {
        if (wz.polishing || wz.busy || wz.generating || !wz.state) return;
        if (typeof onGenerateWorld !== 'function') {
            wz.state.genErr = '生成失败：未接入模型的生成接口';
            render();
            return;
        }
        wz.generating = true;
        wz.state.genErr = '';
        wz.state.genMsg = '';
        let customHudWidgets;
        let replaceHud = false;
        wz.state.genPresetIds = [];
        await persistPresetWidgetsNow();
        if (wz.state.customHud) {
            const parsed = parseCustomHud(wz.state.customHudText);
            if (!parsed.ok) {
                wz.state.genErr = parsed.error;
                wz.generating = false;
                render();
                return;
            }
            customHudWidgets = parsed.widgets;
            replaceHud = true;
        } else {
            const pickedPresets = selectedPresets();
            if (pickedPresets.length) {
                customHudWidgets = bindRuleMap(pickedPresets.map(w => JSON.parse(JSON.stringify(w))));
                wz.state.genPresetIds = pickedPresets.map(w => String(w.id));
            }
        }
        render();
        try {
            const data = await onGenerateWorld({
                worldName: wz.state.worldName.trim(),
                genre: (wz.state.genre || '').trim(),
                tone: wz.state.tone,
                difficulty: wz.state.difficulty,
                language: wz.state.language,
                overview: wz.state.overview.trim(),
                heat: wz.state.heat,
                extra: wz.state.extra.trim(),
                playerName: wz.state.playerName.trim(),
                avatars: wz.state.avatars.slice(),
                customHudWidgets,
                replaceHud,
            });
            wz.state.worldgen = data;
            if (!wz.state.worldName.trim()) {
                const autoName = data.worldName || data.name || (data.startingMap && data.startingMap.name) || '';
                if (autoName) wz.state.worldName = String(autoName).slice(0, 80);
            }
            if (data.worldOverview) wz.state.overview = String(data.worldOverview).slice(0, 4000);
            const gp = genParts(data);
            wz.state.genMsg = `已按 Marinara 原版流程生成：地图 ${gp.regions.length} 个地点（${gp.regions.slice(0, 6).map(r => r.name).join('、')}）· 开局人物 ${gp.npcs.length} 个 · HUD 控件 ${gp.widgets.length} 个（${gp.widgets.map(gp.widgetLabel).join('、')}）· 任务 ${gp.quests.length} 条 · 压力时钟 ${gp.clocks.length} 个 · 势力 ${gp.factions.length} 个。世界概述已填入，创建后自动生效。`;
        } catch (err) {
            wz.state.genErr = '生成失败：' + (err && err.message ? err.message : String(err));
        } finally {
            wz.generating = false;
            render();
        }
    }

    // 「AI 润色世界观」：把草稿扩写成一份围绕暧昧/亲密张力写就的世界概述。
    async function polishWorld() {
        if (wz.polishing || wz.busy || !wz.state) return;
        if (typeof onPolishWorld !== 'function') {
            wz.state.polishErr = '润色失败：未接入模型的生成接口';
            render();
            return;
        }
        wz.polishing = true;
        wz.state.polishErr = '';
        wz.state.polishMsg = '';
        render();
        try {
            const text = await onPolishWorld({
                worldName: wz.state.worldName.trim(),
                genre: (wz.state.genre || '').trim(),
                tone: wz.state.tone,
                difficulty: wz.state.difficulty,
                language: wz.state.language,
                overview: wz.state.overview.trim(),
                heat: wz.state.heat,
                extra: wz.state.extra.trim(),
                playerName: wz.state.playerName.trim(),
                avatars: wz.state.avatars.slice(),
            });
            const clean = String(text || '').trim();
            if (!clean) throw new Error('模型没有返回内容');
            wz.state.overview = clean.slice(0, 4000);
            wz.state.polishMsg = '已润色并填入上面的「世界概述」。可再点一次换一版，也可以直接手改。';
        } catch (err) {
            wz.state.polishErr = '润色失败：' + (err && err.message ? err.message : String(err));
        } finally {
            wz.polishing = false;
            render();
        }
    }

    return { generateWorld, polishWorld };
}
