// 后端测试公用工具：假 router 收集路由、假 req/res 调 handler、测试存档的清理
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const require = createRequire(import.meta.url);

export async function createHarness() {
    const mod = require(path.join(ROOT, 'index.js'));
    const routes = [];
    const router = {
        use() { /* noop */ },
        get(pattern, handler) { routes.push({ method: 'GET', pattern, handler }); },
        post(pattern, handler) { routes.push({ method: 'POST', pattern, handler }); },
    };
    await mod.init(router);

    async function call(method, url, body = {}) {
        const [p, qs] = String(url).split('?');
        const query = {};
        new URLSearchParams(qs || '').forEach((v, k) => { query[k] = v; });
        const hit = routes.find(r => r.method === method && r.pattern === p);
        if (!hit) throw new Error(`no route ${method} ${url}`);
        let status = 200;
        let payload;
        let ended = false;
        const res = {
            headersSent: false,
            status(c) { status = c; return this; },
            json(d) { payload = d; },
            sendFile() { ended = true; },
            setHeader() {},
            end() { ended = true; },
            send() { ended = true; },
        };
        const req = { method, body: body || {}, query, params: {}, headers: {}, get() { return ''; } };
        await hit.handler(req, res);
        return { status, data: payload, ended };
    }

    return { mod, routes, call };
}

export function testChatId(tag) {
    return `__p5_test_${tag}_${process.pid}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function hashOf(chatId) {
    return crypto.createHash('sha256').update(String(chatId), 'utf8').digest('hex').slice(0, 32);
}

export function stateFileFor(chatId, dir = path.join(ROOT, 'data')) {
    return path.join(dir, `${hashOf(chatId)}.json`);
}

/** 删除测试 chatId 在主存档区 / 快照区 / 日志区留下的所有文件（含 .bak / .tmp- / .corrupt-） */
export function cleanupChat(chatId) {
    const dataDir = path.join(ROOT, 'data');
    const hash = hashOf(chatId);
    for (const dir of [dataDir, path.join(dataDir, 'snapshots'), path.join(dataDir, 'llm-logs')]) {
        if (!fs.existsSync(dir)) continue;
        for (const f of fs.readdirSync(dir)) {
            if (f.startsWith(hash) || f.includes(chatId)) {
                try { fs.unlinkSync(path.join(dir, f)); } catch (_) { /* ignore */ }
            }
        }
    }
}
