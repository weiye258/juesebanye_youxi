'use strict';

// 提示词预设 / 大模型请求日志 / 调试日志
const { getState, guard } = require('./kit');
const promptPresets = require('../engine/prompt-presets');
const llmlog = require('../engine/llmlog');

function registerPresetRoutes(router) {
    router.get('/prompts/presets', guard((_req, res) => {
        try {
            res.json({ ok: true, ...promptPresets.all() });
        } catch (err) {
            res.json({ ok: false, error: String(err && err.message || err) });
        }
    }));

    router.post('/prompts/presets', guard((req, res) => {
        try {
            const body = req.body || {};
            const patch = body.presets && typeof body.presets === 'object' ? body.presets : null;
            if (patch) {
                const result = promptPresets.save(patch);
                res.json({ ok: true, ...result });
            } else if (body.key && typeof body.text === 'string') {
                const result = promptPresets.save({ [body.key]: body.text });
                res.json({ ok: true, ...result });
            } else {
                res.json({ ok: false, error: '缺少 key / text' });
            }
        } catch (err) {
            res.json({ ok: false, error: String(err && err.message || err) });
        }
    }));

    router.post('/prompts/presets/reset', guard((req, res) => {
        try {
            const key = req.body && req.body.key ? String(req.body.key) : '';
            res.json({ ok: true, ...promptPresets.reset(key) });
        } catch (err) {
            res.json({ ok: false, error: String(err && err.message || err) });
        }
    }));

    router.post('/llm-log/append', guard((req, res) => {
        const b = req.body || {};
        const r = llmlog.append(String(b.chatId || ''), b.entry || {});
        if (!r) { res.json({ ok: false, error: '缺少 chatId 或写入失败' }); return; }
        res.json({ ok: true, ...r });
    }));

    router.get('/llm-log/list', guard((req, res) => {
        const chatId = String(req.query.chatId || '');
        res.json({ ok: true, entries: llmlog.list(chatId) });
    }));

    router.post('/llm-log/clear', guard((req, res) => {
        const chatId = String((req.body && req.body.chatId) || '');
        res.json({ ok: llmlog.clear(chatId) });
    }));

    router.get('/log', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        res.json({ ok: true, log: state.log.slice(-Number(req.query.lines || 100)) });
    }));
}

module.exports = { registerPresetRoutes };
