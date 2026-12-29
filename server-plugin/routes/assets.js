'use strict';

// 场景资源：生成场景图 / NPC 头像，以及资源文件读取
const fs = require('node:fs');
const { getState, logEvent, guard } = require('./kit');
const { publicSummary } = require('./summary');
const assets = require('../engine/assets');
const stateUtil = require('../engine/state');

function registerAssetRoutes(router) {
    router.post('/assets/generate', guard(async (req, res) => {
        const state = getState(req, res);
        if (!state) return;
        try {
            const body = req.body || {};
            const result = await assets.generateForState(state, {
                bg: body.bg != null ? String(body.bg) : undefined,
                force: body.force === true,
                maxNpc: body.maxNpc != null ? Number(body.maxNpc) : 2,
            });
            stateUtil.saveState(state);
            if (result.generated.length) {
                logEvent(`场景资源生成 → 新生成了 ${result.generated.map(g => (g.kind === 'npc' ? `头像:${g.name}` : g.kind === 'combat' ? '战斗场景图' : '场景背景图')).join('、')}`);
            }
            if (result.errors.length) logEvent(`场景资源生成失败 → ${result.errors.map(e => `${e.kind}${e.name ? ':' + e.name : ''} ${e.error}`).join('；')}`);
            if (result.pending) logEvent(`场景资源生成排队 → 还有图片要出（${result.pendingKind || '继续'}），约 ${Math.round((result.retryAfterMs || 0) / 1000)} 秒后再生成下一张`);
            res.json({ ok: true, generated: result.generated, errors: result.errors, skipped: result.skipped, pending: !!result.pending, retryAfterMs: result.retryAfterMs || 0, pendingKind: result.pendingKind || '', state: publicSummary(state) });
        } catch (err) {
            logEvent(`场景资源生成异常 → ${err.message}`);
            res.json({ ok: true, generated: [], errors: [{ kind: 'assets', error: err.message }], state: publicSummary(state) });
        }
    }));

    router.get('/asset/:key/:file', guard((req, res) => {
        const key = String(req.params.key || '');
        const file = String(req.params.file || '');
        if (!/^[a-f0-9]{16}$/.test(key) || !/^[a-zA-Z0-9_.-]+\.(jpg|png|webp)$/i.test(file) || file.includes('..')) {
            res.status(400).end();
            return;
        }
        const full = require('node:path').join(assets.ASSET_DIR, key, file);
        if (!fs.existsSync(full)) { res.status(404).end(); return; }
        res.setHeader('Cache-Control', 'private, max-age=86400');
        res.sendFile(full);
    }));
}

module.exports = { registerAssetRoutes };
