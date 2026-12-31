'use strict';

// 元数据与基础状态：status / state / widgets-existing / reset / import / mode
const fs = require('node:fs');
const { getState, logEvent, guard } = require('./kit');
const { publicSummary } = require('./summary');
const { listRulesets } = require('./rulesets');
const stateUtil = require('../engine/state');
const prompts = require('../engine/prompts');
const { modeLabel } = require('../engine/report');
const buildInfo = require('../engine/buildInfo');

function registerMetaRoutes(router) {
    router.get('/status', guard((_req, res) => {
        res.json({
            ok: true,
            id: 'marinara-engine',
            version: '1.0.0',
            build: buildInfo.BUILD_ID,
            stateVersion: buildInfo.STATE_SCHEMA_VERSION,
            rulesets: listRulesets(),
        });
    }));

    router.get('/state', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        res.json({ ok: true, state: publicSummary(state) });
    }));

    router.get('/widgets/existing', guard((_req, res) => {
        const out = [];
        const seen = new Set();
        let files = [];
        try { files = fs.readdirSync(stateUtil.DATA_DIR).filter(f => f.endsWith('.json') && f !== 'prompt-presets.json'); } catch (_) { files = []; }
        for (const file of files) {
            let raw;
            try { raw = JSON.parse(fs.readFileSync(require('node:path').join(stateUtil.DATA_DIR, file), 'utf8')); } catch (_) { continue; }
            const ws = raw && raw.hud && Array.isArray(raw.hud.widgets) ? raw.hud.widgets : [];
            for (const w of ws) {
                if (!w || typeof w !== 'object') continue;
                const key = `${String(w.type || '')}|${String(w.label || w.id || '').trim()}`;
                if (!key || seen.has(key)) continue;
                seen.add(key);
                out.push(w);
                if (out.length >= 80) break;
            }
            if (out.length >= 80) break;
        }
        res.json({ ok: true, widgets: out });
    }));

    router.post('/state/reset', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const keptMode = state.mode;
        const fresh = stateUtil.defaultState(state.chatId);
        fresh.mode = keptMode;
        stateUtil.saveState(fresh);
        res.json({ ok: true, state: publicSummary(fresh) });
    }));

    router.post('/state/import', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const incoming = req.body && req.body.data;
        if (!incoming || typeof incoming !== 'object') { res.status(400).json({ ok: false, error: '缺少 data 字段' }); return; }
        const merged = Object.assign(stateUtil.defaultState(state.chatId), incoming);
        merged.chatId = state.chatId;
        stateUtil.saveState(merged);
        res.json({ ok: true, state: publicSummary(merged) });
    }));

    router.post('/mode', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const mode = String((req.body && req.body.mode) || '').toLowerCase();
        if (!['conversation', 'roleplay', 'game'].includes(mode)) { res.status(400).json({ ok: false, error: '模式无效' }); return; }
        if (state.mode !== mode) {
            state.mode = mode;
            if (mode !== 'game') state.phase = 'active';
            else if (!state.phase || state.phase === 'active') {
                state.phase = (Number(state.active && state.active.turnNumber) > 0 || state.startClaimed) ? 'active' : 'ready';
            }
            stateUtil.addLog(state, 'mode', `模式 → ${mode === 'game' ? '主持' : mode === 'roleplay' ? '扮演' : '对话'}`);
            stateUtil.saveState(state);
            logEvent(`模式切换 → ${modeLabel(mode)}（聊天 ${state.chatId}）`);
        }
        res.json({ ok: true, mode: state.mode, stable: prompts.buildStablePrompt(state, mode), turn: prompts.buildTurnPrompt(state, mode) });
    }));
}

module.exports = { registerMetaRoutes };
