/* House State 3D · SillyTavern 服务端插件（房子 3D 资源服务管理器）
 *
 * 和 Live2D / VRM 桌宠的「桌宠目录」设计一致：
 * 酒馆启动时若 enabled=true，就用酒馆自己的 node 拉起
 *   <手机目录>/server.js（house-state-3d 资源服务，默认端口 8752）
 * 酒馆退出时把它一起关掉。若该端口上已经有兼容服务在跑（例如手动 start-termux.sh 起的），
 * 插件只标记为 external，不会重复启动/杀进程。
 *
 * 路由（挂在 /api/plugins/house-state-3d-res 下）：
 *   GET  /status  当前开关、运行状态、PID、目录、端口、日志路径
 *   POST /config  { enabled?, resDir?, port? } 保存并立即生效
 *   POST /restart 重新拉起（只杀自己启动的进程，外部已有服务不动）
 *
 * 前提：酒馆 config.yaml 里 enableServerPlugins: true
 * 安装：把本目录整个拷到 <SillyTavern>/plugins/house-state-3d-res/ 后重启酒馆。
 */
const fs = require('fs');
const path = require('path');
const os = require('os');
const http = require('http');
const { spawn } = require('child_process');

const STATE_PATH = path.join(__dirname, 'state.json');
const LOG_PATH = path.join(__dirname, 'res-server.log');
const DEFAULT_PORT = 8752;
// 内置 house-state-3d 资源服务脚本模板：资源目录缺 server.js 时自动补写，避免用户手动维护脚本
const ASSET_SERVER_SOURCE = "#!/usr/bin/env node\n/*\n * house-state-3d 手机资源服务（纯 Node，无第三方依赖）\n * 只做三件事：静态文件 + CORS + Range（glb/vrm/vrma 大文件分段加载）+ /__health 健康检查\n * 默认端口 8752；可用环境变量 HOUSE3D_PORT 覆盖。\n */\nconst http = require('http');\nconst fs = require('fs');\nconst path = require('path');\nconst os = require('os');\n\nconst ROOT = __dirname;\nconst VERSION = '1.0.0';\nconst PORT = Math.max(1, Math.min(65535, parseInt(process.env.HOUSE3D_PORT || '8752', 10) || 8752));\nconst HOST = process.env.HOUSE3D_HOST || '0.0.0.0';\n\nconst MIME = {\n    '.html': 'text/html; charset=utf-8',\n    '.js': 'text/javascript; charset=utf-8',\n    '.mjs': 'text/javascript; charset=utf-8',\n    '.css': 'text/css; charset=utf-8',\n    '.json': 'application/json; charset=utf-8',\n    '.txt': 'text/plain; charset=utf-8',\n    '.md': 'text/markdown; charset=utf-8',\n    '.glb': 'model/gltf-binary',\n    '.gltf': 'model/gltf+json',\n    '.vrm': 'model/gltf-binary',\n    '.vrma': 'model/gltf-binary',\n    '.bin': 'application/octet-stream',\n    '.wasm': 'application/wasm',\n    '.png': 'image/png',\n    '.jpg': 'image/jpeg',\n    '.jpeg': 'image/jpeg',\n    '.webp': 'image/webp',\n    '.ktx2': 'image/ktx2',\n    '.hdr': 'application/octet-stream',\n    '.svg': 'image/svg+xml',\n};\n\nfunction listDir(rel, exts) {\n    try {\n        return fs.readdirSync(path.join(ROOT, rel), { withFileTypes: true })\n            .filter(d => d.isFile() && (!exts || exts.some(e => d.name.toLowerCase().endsWith(e))))\n            .map(d => ({ name: d.name, url: '/' + rel.split(path.sep).join('/') + '/' + encodeURIComponent(d.name), size: fs.statSync(path.join(ROOT, rel, d.name)).size }))\n            .sort((a, b) => a.name.localeCompare(b.name));\n    } catch (e) { return []; }\n}\n\nfunction infoPayload() {\n    return {\n        ok: true,\n        service: 'house-state-3d-res',\n        version: VERSION,\n        port: PORT,\n        map: { name: '理想公寓 1LDK', url: '/map/apartment/scene.glb', size: (() => { try { return fs.statSync(path.join(ROOT, 'map/apartment/scene.glb')).size; } catch (e) { return 0; } })() },\n        models: listDir(path.join('models', 'vrm'), ['.vrm']),\n        idle: listDir(path.join('models', 'vrm'), ['.vrma']),\n        actions: listDir(path.join('models', 'vrm', 'actions'), ['.vrma']).concat(listDir(path.join('models', 'vrm', 'actions', 'shapeweld'), ['.vrma']).map(x => ({ name: 'shapeweld/' + x.name, url: '/models/vrm/actions/shapeweld/' + encodeURIComponent(x.name), size: x.size }))),\n    };\n}\n\nfunction sendJson(res, code, obj) {\n    const body = JSON.stringify(obj);\n    res.writeHead(code, {\n        'Content-Type': 'application/json; charset=utf-8',\n        'Content-Length': Buffer.byteLength(body),\n        'Cache-Control': 'no-store',\n        'Access-Control-Allow-Origin': '*',\n    });\n    res.end(body);\n}\n\nfunction serveFile(req, res, filePath) {\n    let stat;\n    try { stat = fs.statSync(filePath); } catch (e) { return sendJson(res, 404, { ok: false, error: 'Not found' }); }\n    if (stat.isDirectory()) return sendJson(res, 404, { ok: false, error: 'Directory not allowed' });\n    const ext = path.extname(filePath).toLowerCase();\n    const type = MIME[ext] || 'application/octet-stream';\n    const total = stat.size;\n    const baseHeaders = {\n        'Content-Type': type,\n        'Accept-Ranges': 'bytes',\n        'Access-Control-Allow-Origin': '*',\n        'Access-Control-Expose-Headers': 'Content-Length, Content-Range, Accept-Ranges',\n        'Cache-Control': (filePath.includes(`${path.sep}lib${path.sep}`) || filePath.includes(`${path.sep}map${path.sep}`)) ? 'public, max-age=3600' : 'public, max-age=300',\n        'Cross-Origin-Resource-Policy': 'cross-origin',\n    };\n    const range = req.headers.range;\n    if (range) {\n        const m = /^bytes=(\\d*)-(\\d*)$/.exec(String(range).trim());\n        if (m) {\n            let start = m[1] === '' ? NaN : parseInt(m[1], 10);\n            let end = m[2] === '' ? NaN : parseInt(m[2], 10);\n            if (Number.isNaN(start) && Number.isNaN(end)) { start = 0; end = total - 1; }\n            else if (Number.isNaN(start)) { start = Math.max(0, total - end); end = total - 1; }\n            else if (Number.isNaN(end)) { end = total - 1; }\n            if (start < 0 || start >= total || end < start) {\n                res.writeHead(416, Object.assign({}, baseHeaders, { 'Content-Range': `bytes */${total}` }));\n                return res.end();\n            }\n            end = Math.min(end, total - 1);\n            const chunk = end - start + 1;\n            res.writeHead(206, Object.assign({}, baseHeaders, { 'Content-Range': `bytes ${start}-${end}/${total}`, 'Content-Length': chunk }));\n            if (req.method === 'HEAD') return res.end();\n            const stream = fs.createReadStream(filePath, { start, end });\n            stream.on('error', () => { try { res.destroy(); } catch (e) {} });\n            return stream.pipe(res);\n        }\n    }\n    res.writeHead(200, Object.assign({}, baseHeaders, { 'Content-Length': total }));\n    if (req.method === 'HEAD') return res.end();\n    const stream = fs.createReadStream(filePath);\n    stream.on('error', () => { try { res.destroy(); } catch (e) {} });\n    stream.pipe(res);\n}\n\nconst server = http.createServer((req, res) => {\n    let pathname = '/';\n    try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch (e) {\n        return sendJson(res, 400, { ok: false, error: 'Bad url' });\n    }\n    if (req.method === 'OPTIONS') {\n        res.writeHead(204, {\n            'Access-Control-Allow-Origin': '*',\n            'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',\n            'Access-Control-Allow-Headers': 'Range, Content-Type',\n            'Access-Control-Max-Age': '86400',\n        });\n        return res.end();\n    }\n    if (req.method !== 'GET' && req.method !== 'HEAD') return sendJson(res, 405, { ok: false, error: 'Method not allowed' });\n    if (pathname === '/__health' || pathname === '/api/info' || pathname === '/') {\n        return sendJson(res, 200, infoPayload());\n    }\n    // 阻止路径穿越：解析后必须仍在 ROOT 内\n    const rel = pathname.replace(/^\\/+/, '');\n    const filePath = path.resolve(ROOT, rel);\n    if (filePath !== ROOT && !filePath.startsWith(ROOT + path.sep)) return sendJson(res, 403, { ok: false, error: 'Forbidden' });\n    serveFile(req, res, filePath);\n});\n\nfunction lanIps() {\n    const out = [];\n    try {\n        const ifaces = os.networkInterfaces();\n        Object.keys(ifaces).forEach(k => (ifaces[k] || []).forEach(x => {\n            if (x && x.family === 'IPv4' && !x.internal) out.push(x.address);\n        }));\n    } catch (e) {}\n    return out;\n}\n\nserver.on('error', (err) => {\n    if (err && err.code === 'EADDRINUSE') {\n        console.error(`\\n[house-state-3d] 端口 ${PORT} 已被占用：换个端口，例如 HOUSE3D_PORT=8753 node server.js\\n`);\n    } else console.error('[house-state-3d] 服务启动失败:', err && err.message || err);\n    process.exit(1);\n});\n\nserver.listen(PORT, HOST, () => {\n    console.log(`\\n[house-state-3d] 3D 资源服务已启动 · v${VERSION}`);\n    console.log(`  本机地址:   http://127.0.0.1:${PORT}`);\n    console.log(`  局域网地址: ${lanIps().map(ip => `http://${ip}:${PORT}`).join('  ') || '无'}`);\n    console.log(`  健康检查:   http://127.0.0.1:${PORT}/__health`);\n    console.log(`  资源目录:   ${ROOT}\\n`);\n    console.log('在酒馆「房屋剧本 · 3D」设置里把上面的地址填为资源服务地址，点「保存并连接」。按 Ctrl+C 停止服务。\\n');\n});";
const SERVICE_ID = 'house-state-3d-res';

let child = null;        // 本插件拉起的子进程
let external = false;    // 端口上已有别人起的兼容服务
let lastError = '';
let starting = false;

function readState() {
    let s = {};
    try { s = JSON.parse(fs.readFileSync(STATE_PATH, 'utf8')) || {}; } catch (e) { s = {}; }
    let port = Number(s.port);
    if (!Number.isFinite(port) || port < 1024 || port > 65535) port = DEFAULT_PORT;
    return {
        // 没写过 state 时默认开启：只要本机/手机根目录能找到资源包，就随酒馆自动拉起
        enabled: s.enabled !== false,
        port: Math.round(port),
        resDir: typeof s.resDir === 'string' ? s.resDir.trim() : '',
    };
}

function writeState(patch) {
    const next = Object.assign(readState(), patch || {});
    let port = Number(next.port);
    if (!Number.isFinite(port) || port < 1024 || port > 65535) port = DEFAULT_PORT;
    next.port = Math.round(port);
    next.enabled = next.enabled !== false;
    next.resDir = String(next.resDir || '').trim();
    try { fs.writeFileSync(STATE_PATH, JSON.stringify(next, null, 2), 'utf8'); } catch (e) { lastError = '写状态文件失败: ' + e.message; }
    return next;
}

function isResDir(dir) {
    try {
        if (!dir) return false;
        // 必须是 house-state-3d 资源包：有 models 或 map 子目录（server.js 缺失时插件会自动补写）
        return fs.existsSync(path.join(dir, 'models')) || fs.existsSync(path.join(dir, 'map'));
    } catch (e) { return false; }
}

function ensureServerJs(dir) {
    const target = path.join(dir, 'server.js');
    if (fs.existsSync(target)) return true;
    try { fs.writeFileSync(target, ASSET_SERVER_SOURCE, 'utf8'); return true; } catch (e) { lastError = '资源目录缺少 server.js 且自动写入失败: ' + e.message + '（' + target + '）'; return false; }
}

function findResDir(saved) {
    const cands = [];
    if (saved) cands.push(saved);
    if (process.env.HOUSE3D_RES_DIR) cands.push(process.env.HOUSE3D_RES_DIR);
    const home = os.homedir();
    cands.push(path.join(home, 'house-state-3d'));
    cands.push(path.join(home, 'ai', 'house-state-3d'));
    if (process.platform === 'win32') {
        cands.push('D:\\ai\\house-state-3d');
        cands.push('D:\\house-state-3d');
    } else {
        // Android/Termux：资源包放共享存储根目录（手机文件管理器可见），需先 termux-setup-storage 授权
        cands.push(path.join(home, 'storage', 'shared', 'house-state-3d'));
        cands.push('/storage/emulated/0/house-state-3d');
        cands.push('/sdcard/house-state-3d');
        cands.push('/storage/emulated/0/Download/house-state-3d');
        cands.push('/sdcard/Download/house-state-3d');
        cands.push('/storage/emulated/0/house-state-3d/house-state-3d');
        cands.push('/sdcard/house-state-3d/house-state-3d');
        cands.push('/storage/emulated/0/ai/house-state-3d');
        cands.push('/sdcard/ai/house-state-3d');
    }
    // 与酒馆目录平级（PC: D:\SillyTavern → D:\ai\house-state-3d；Termux: ~/SillyTavern → ~/house-state-3d）
    try {
        const base = process.cwd();
        cands.push(path.join(base, '..', 'house-state-3d'));
        cands.push(path.join(base, '..', 'ai', 'house-state-3d'));
    } catch (e) {}
    const seen = new Set();
    for (const c of cands) {
        if (!c) continue;
        let real;
        try { real = path.resolve(c); } catch (e) { continue; }
        if (seen.has(real)) continue;
        seen.add(real);
        if (isResDir(real)) return real;
    }
    return '';
}

function httpJson(port, pathname, timeoutMs) {
    return new Promise((resolve) => {
        const req = http.get({ host: '127.0.0.1', port, path: pathname, timeout: timeoutMs || 1200 }, (res) => {
            let body = '';
            res.setEncoding('utf8');
            res.on('data', (d) => { if (body.length < 8192) body += d; });
            res.on('end', () => {
                let json = null;
                try { json = JSON.parse(body); } catch (e) {}
                resolve({ status: res.statusCode || 0, json });
            });
        });
        req.on('timeout', () => { req.destroy(); resolve({ status: 0, json: null }); });
        req.on('error', () => resolve({ status: 0, json: null }));
    });
}

/* 端口上跑的是不是 house-state-3d 资源服务：看 /api/info 的 service 字段。 */
async function probe(port) {
    const r = await httpJson(port, '/api/info');
    const open = r.status > 0;
    const compatible = r.status === 200 && !!(r.json && r.json.ok && r.json.service === SERVICE_ID);
    return { open, compatible };
}

function occupiedMsg(port) {
    return '端口 ' + port + ' 被其它服务占用（/api/info 不是 ' + SERVICE_ID + '），请把端口改成其它空闲端口再点「保存并启动」';
}

function stopOwned() {
    if (!child) return;
    const c = child;
    child = null;
    try { c.kill(); } catch (e) {}
}

async function ensureStarted() {
    const st = readState();
    if (!st.enabled) { stopOwned(); external = false; return; }
    if (child) return;
    const pr = await probe(st.port);
    if (pr.open && pr.compatible) { external = true; lastError = ''; return; }
    if (pr.open && !pr.compatible) { external = false; lastError = occupiedMsg(st.port); return; }
    external = false;
    if (starting) return;
    const dir = findResDir(st.resDir);
    if (!dir) {
        lastError = '找不到 3D 资源目录：请把 house-state-3d 资源包放到手机根目录（内含 models 或 map 即可，server.js 自动补齐）或在设置里填写路径，例如：/storage/emulated/0/house-state-3d';
        return;
    }
    starting = true;
    try {
        if (!ensureServerJs(dir)) { starting = false; return; }
        let out = 'ignore';
        try { out = fs.openSync(LOG_PATH, 'a'); } catch (e) {}
        lastError = '';
        child = spawn(process.execPath, ['server.js'], {
            cwd: dir,
            env: Object.assign({}, process.env, { HOUSE3D_PORT: String(st.port) }),
            stdio: ['ignore', out, out],
            windowsHide: true,
        });
        child.on('error', (err) => {
            lastError = '启动 3D 资源服务失败: ' + err.message;
            child = null;
        });
        child.on('exit', (code, signal) => {
            if (child) {
                if (code && code !== 0) {
                    lastError = '3D 资源服务已退出（code=' + code + (signal ? ', signal=' + signal : '') + '），详见日志 ' + LOG_PATH;
                }
            }
            child = null;
        });
    } catch (e) {
        lastError = '启动 3D 资源服务异常: ' + e.message;
        child = null;
    } finally {
        starting = false;
    }
}

async function status() {
    const st = readState();
    const owned = !!child;
    const pr = await probe(st.port);
    const ext = !owned && pr.open && pr.compatible;
    external = ext;
    if (!owned && pr.open && !pr.compatible) {
        lastError = occupiedMsg(st.port);
    } else if (owned || ext) {
        lastError = '';
    }
    return {
        ok: true,
        enabled: st.enabled,
        running: owned || ext,
        owned,
        external: ext,
        pid: owned ? child.pid : null,
        port: st.port,
        resDir: st.resDir,
        resolvedResDir: findResDir(st.resDir),
        base: 'http://127.0.0.1:' + st.port,
        logPath: LOG_PATH,
        statePath: STATE_PATH,
        error: lastError || '',
    };
}

module.exports = {
    info: {
        id: 'house-state-3d-res',
        name: 'House State 3D Res',
        description: 'Launches the house-state-3d VRM resource server (server.js) together with SillyTavern when enabled.',
    },
    async init(router) {
        router.get('/status', async (req, res) => {
            try { res.json(await status()); } catch (e) { res.status(500).json({ ok: false, error: e.message }); }
        });
        router.post('/config', async (req, res) => {
            try {
                const b = req.body || {};
                const prev = readState();
                const patch = {};
                if (b.enabled !== undefined) patch.enabled = !!b.enabled;
                if (b.resDir !== undefined) patch.resDir = String(b.resDir || '').trim();
                if (b.port !== undefined) {
                    const p = Number(b.port);
                    if (Number.isFinite(p) && p >= 1024 && p <= 65535) patch.port = Math.round(p);
                }
                if (patch.resDir) {
                    // 用户显式填了目录但不存在资源包，直接报错，避免静默回退到自动查找
                    if (!isResDir(patch.resDir)) {
                        res.status(400).json({ ok: false, error: '目录里找不到 house-state-3d 资源包（需要 models 或 map 文件夹）：' + patch.resDir });
                        return;
                    }
                }
                const next = writeState(patch);
                if (!next.enabled) {
                    stopOwned();
                    external = false;
                    lastError = '';
                } else {
                    if (child && (prev.port !== next.port || prev.resDir !== next.resDir)) stopOwned();
                    if (!child) await ensureStarted();
                }
                res.json(await status());
            } catch (e) { res.status(500).json({ ok: false, error: e.message }); }
        });
        router.post('/restart', async (req, res) => {
            try {
                stopOwned();
                external = false;
                await ensureStarted();
                res.json(await status());
            } catch (e) { res.status(500).json({ ok: false, error: e.message }); }
        });
        // 酒馆启动时：按上次保存的开关自动拉起
        await ensureStarted();
        const st = readState();
        if (st.enabled) {
            console.log('[house-state-3d-res] enabled in state.json, resource server launch requested (port ' + st.port + ')');
        }
    },
    async exit() {
        stopOwned();
    },
};