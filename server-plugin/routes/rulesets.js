'use strict';

// 规则集列表 / 读取 / 导入（data/rulesets/*.json）
const rulesets = require('../engine/rulesets');
const stateUtil = require('../engine/state');
const storage = require('../engine/storage');
const { getState, logEvent, guard } = require('./kit');
const RULESET_DIR = require('node:path').join(__dirname, '..', 'data', 'rulesets');
const fs = require('node:fs');

function ensureRulesetDir() {
    try { fs.mkdirSync(RULESET_DIR, { recursive: true }); } catch (_) { /* ignore */ }
}

function listRulesets() {
    ensureRulesetDir();
    const out = [{ id: rulesets.DEFAULT_RULESET.id, version: rulesets.DEFAULT_RULESET.version, name: rulesets.DEFAULT_RULESET.name, builtin: true }];
    try {
        for (const file of fs.readdirSync(RULESET_DIR)) {
            if (!file.endsWith('.json')) continue;
            try {
                const def = JSON.parse(fs.readFileSync(require('node:path').join(RULESET_DIR, file), 'utf8'));
                if (def && def.id) out.push({ id: def.id, version: def.version || 1, name: def.name || def.id, builtin: false });
            } catch (_) { /* ignore broken file */ }
        }
    } catch (_) { /* ignore */ }
    return out;
}

function loadRulesetDefinition(id) {
    if (!id || id === rulesets.DEFAULT_RULESET.id) return rulesets.DEFAULT_RULESET;
    ensureRulesetDir();
    const safe = String(id).replace(/[^A-Za-z0-9_.-]/g, '_');
    const file = require('node:path').join(RULESET_DIR, `${safe}.json`);
    try {
        if (fs.existsSync(file)) return rulesets.normalizeRuleset(JSON.parse(fs.readFileSync(file, 'utf8')));
    } catch (_) { /* ignore */ }
    return null;
}

function registerRulesetRoutes(router) {
    router.post('/ruleset/list', guard((_req, res) => {
        res.json({ ok: true, rulesets: listRulesets() });
    }));

    router.post('/ruleset/import', guard((req, res) => {
        const def = rulesets.normalizeRuleset(req.body && req.body.ruleset);
        if (!def) { res.status(400).json({ ok: false, error: '规则集无效：需要 id 和正确的结构' }); return; }
        ensureRulesetDir();
        const safe = def.id.replace(/[^A-Za-z0-9_.-]/g, '_');
        storage.writeJsonAtomic(require('node:path').join(RULESET_DIR, `${safe}.json`), def);
        res.json({ ok: true, ruleset: def, available: listRulesets() });
    }));

    router.post('/ruleset/select', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const id = String((req.body && req.body.id) || rulesets.DEFAULT_RULESET.id);
        const def = loadRulesetDefinition(id);
        if (!def) { res.status(400).json({ ok: false, error: `未安装该规则集：${id}` }); return; }
        state.ruleset = { id: def.id, version: def.version, name: def.name, definition: def };
        stateUtil.addLog(state, 'ruleset', `已固定规则集：${def.name}（${def.id}@${def.version}）`);
        stateUtil.saveState(state);
        logEvent(`规则集 → ${def.name}（${def.id}@${def.version}）`);
        res.json({ ok: true, ruleset: { id: def.id, version: def.version, name: def.name } });
    }));
}

module.exports = { registerRulesetRoutes, RULESET_DIR, ensureRulesetDir, listRulesets, loadRulesetDefinition };
