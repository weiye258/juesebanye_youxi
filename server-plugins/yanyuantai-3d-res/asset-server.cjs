#!/usr/bin/env node
/*
 * 言渊台 3D 资源服务（纯 Node，无第三方依赖，随酒馆服务端插件 yanyuantai-3d-res 一起启动）
 * 只做三件事：静态文件 + CORS + Range（glb/vrm/vrma 大文件分段加载）+ /__health 健康检查
 * 资源目录：命令行参数 argv[2] 或环境变量 YT3D_RES_DIR（由插件管理器传入）
 * 端口：环境变量 YT3D_PORT，默认 8760；监听地址 YT3D_HOST，默认 0.0.0.0
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const ROOT = path.resolve(String(process.argv[2] || process.env.YT3D_RES_DIR || '').trim() || '.');
const VERSION = '1.0.0';
const DEFAULT_PORT = 8760;
const PORT = Math.max(1, Math.min(65535, parseInt(process.env.YT3D_PORT || String(DEFAULT_PORT), 10) || DEFAULT_PORT));
const HOST = process.env.YT3D_HOST || '0.0.0.0';
const SERVICE_ID = 'yanyuantai-3d-res';

const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.mjs': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.txt': 'text/plain; charset=utf-8',
    '.md': 'text/markdown; charset=utf-8',
    '.glb': 'model/gltf-binary',
    '.gltf': 'model/gltf+json',
    '.vrm': 'model/gltf-binary',
    '.vrma': 'model/gltf-binary',
    '.bin': 'application/octet-stream',
    '.wasm': 'application/wasm',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.ktx2': 'image/ktx2',
    '.hdr': 'application/octet-stream',
    '.svg': 'image/svg+xml',
};

function listDir(rel, exts) {
    try {
        const dir = path.join(ROOT, rel);
        return fs.readdirSync(dir, { withFileTypes: true })
            .filter(d => d.isFile() && (!exts || exts.some(e => d.name.toLowerCase().endsWith(e))))
            .map(d => ({ name: d.name, url: '/' + rel.split(path.sep).join('/') + '/' + encodeURIComponent(d.name), size: fs.statSync(path.join(dir, d.name)).size }))
            .sort((a, b) => a.name.localeCompare(b.name));
    } catch (e) { return []; }
}

function infoPayload() {
    return {
        ok: true,
        service: SERVICE_ID,
        version: VERSION,
        port: PORT,
        root: ROOT,
        map: { name: '理想公寓 1LDK', url: '/map/apartment/scene.glb', size: (() => { try { return fs.statSync(path.join(ROOT, 'map/apartment/scene.glb')).size; } catch (e) { return 0; } })() },
        models: listDir(path.join('models', 'vrm'), ['.vrm']),
        idle: listDir(path.join('models', 'vrm'), ['.vrma']),
        actions: listDir(path.join('models', 'vrm', 'actions'), ['.vrma']).concat(listDir(path.join('models', 'vrm', 'actions', 'shapeweld'), ['.vrma']).map(x => ({ name: 'shapeweld/' + x.name, url: '/models/vrm/actions/shapeweld/' + encodeURIComponent(x.name), size: x.size }))),
    };
}

function sendJson(res, code, obj) {
    const body = JSON.stringify(obj);
    res.writeHead(code, {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Length': Buffer.byteLength(body),
        'Cache-Control': 'no-store',
        'Access-Control-Allow-Origin': '*',
    });
    res.end(body);
}

function serveFile(req, res, filePath) {
    let stat;
    try { stat = fs.statSync(filePath); } catch (e) { return sendJson(res, 404, { ok: false, error: 'Not found' }); }
    if (stat.isDirectory()) return sendJson(res, 404, { ok: false, error: 'Directory not allowed' });
    const ext = path.extname(filePath).toLowerCase();
    const type = MIME[ext] || 'application/octet-stream';
    const total = stat.size;
    const baseHeaders = {
        'Content-Type': type,
        'Accept-Ranges': 'bytes',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Expose-Headers': 'Content-Length, Content-Range, Accept-Ranges',
        'Cache-Control': (filePath.includes(`${path.sep}lib${path.sep}`) || filePath.includes(`${path.sep}map${path.sep}`)) ? 'public, max-age=3600' : 'public, max-age=300',
        'Cross-Origin-Resource-Policy': 'cross-origin',
    };
    const range = req.headers.range;
    if (range) {
        const m = /^bytes=(\d*)-(\d*)$/.exec(String(range).trim());
        if (m) {
            let start = m[1] === '' ? NaN : parseInt(m[1], 10);
            let end = m[2] === '' ? NaN : parseInt(m[2], 10);
            if (Number.isNaN(start) && Number.isNaN(end)) { start = 0; end = total - 1; }
            else if (Number.isNaN(start)) { start = Math.max(0, total - end); end = total - 1; }
            else if (Number.isNaN(end)) { end = total - 1; }
            if (start < 0 || start >= total || end < start) {
                res.writeHead(416, Object.assign({}, baseHeaders, { 'Content-Range': `bytes */${total}` }));
                return res.end();
            }
            end = Math.min(end, total - 1);
            const chunk = end - start + 1;
            res.writeHead(206, Object.assign({}, baseHeaders, { 'Content-Range': `bytes ${start}-${end}/${total}`, 'Content-Length': chunk }));
            if (req.method === 'HEAD') return res.end();
            const stream = fs.createReadStream(filePath, { start, end });
            stream.on('error', () => { try { res.destroy(); } catch (e) {} });
            return stream.pipe(res);
        }
    }
    res.writeHead(200, Object.assign({}, baseHeaders, { 'Content-Length': total }));
    if (req.method === 'HEAD') return res.end();
    const stream = fs.createReadStream(filePath);
    stream.on('error', () => { try { res.destroy(); } catch (e) {} });
    stream.pipe(res);
}

const server = http.createServer((req, res) => {
    let pathname = '/';
    try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch (e) {
        return sendJson(res, 400, { ok: false, error: 'Bad url' });
    }
    if (req.method === 'OPTIONS') {
        res.writeHead(204, {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
            'Access-Control-Allow-Headers': 'Range, Content-Type',
            'Access-Control-Max-Age': '86400',
        });
        return res.end();
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    if (pathname === '/__health' || pathname === '/api/info' || pathname === '/') {
        return sendJson(res, 200, infoPayload());
    }
    // 阻止路径穿越：解析后必须仍在 ROOT 内
    const rel = pathname.replace(/^\/+/, '');
    const filePath = path.resolve(ROOT, rel);
    if (filePath !== ROOT && !filePath.startsWith(ROOT + path.sep)) return sendJson(res, 403, { ok: false, error: 'Forbidden' });
    serveFile(req, res, filePath);
});

function lanIps() {
    const out = [];
    try {
        const ifaces = os.networkInterfaces();
        Object.keys(ifaces).forEach(k => (ifaces[k] || []).forEach(x => {
            if (x && x.family === 'IPv4' && !x.internal) out.push(x.address);
        }));
    } catch (e) {}
    return out;
}

server.on('error', (err) => {
    if (err && err.code === 'EADDRINUSE') {
        console.error(`\n[yanyuantai-3d] 端口 ${PORT} 已被占用：换个端口，例如 YT3D_PORT=8761 node asset-server.cjs\n`);
    } else console.error('[yanyuantai-3d] 服务启动失败:', err && err.message || err);
    process.exit(1);
});

server.listen(PORT, HOST, () => {
    console.log(`\n[yanyuantai-3d] 言渊台 3D 资源服务已启动 · v${VERSION}`);
    console.log(`  本机地址:   http://127.0.0.1:${PORT}`);
    console.log(`  局域网地址: ${lanIps().map(ip => `http://${ip}:${PORT}`).join('  ') || '无'}`);
    console.log(`  健康检查:   http://127.0.0.1:${PORT}/__health`);
    console.log(`  资源目录:   ${ROOT}\n`);
});
