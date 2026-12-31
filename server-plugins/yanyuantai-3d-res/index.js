/* 言渊台 · 3D 资源服务管理器（SillyTavern 服务端插件，独立于其它任何扩展）
 *
 * 酒馆启动时若 enabled=true，就用酒馆自己的 node 拉起同目录下的 asset-server.cjs（言渊台 3D 静态资源服务，默认端口 8760），
 * 酒馆退出时一起关掉。若该端口上已有兼容服务在跑（同一 service 标识），只标记为 external，不重复启动也不杀它。
 *
 * 路由（挂在 /api/plugins/yanyuantai-3d-res 下）：
 *   GET  /status  当前开关、运行状态、PID、目录、端口、日志路径
 *   POST /config  { enabled?, resDir?, port? } 保存并立即生效
 *   POST /restart 重新拉起（只杀自己启动的进程，外部已有兼容服务不动）
 *
 * 前提：酒馆 config.yaml 里 enableServerPlugins: true
 * 安装：把本目录整个拷到 <SillyTavern>/plugins/yanyuantai-3d-res/ 后重启酒馆（install.sh 会自动做）。
 */
const fs = require('fs');
const path = require('path');
const os = require('os');
const http = require('http');
const { spawn } = require('child_process');

const STATE_PATH = path.join(__dirname, 'state.json');
const LOG_PATH = path.join(__dirname, 'res-server.log');
const SERVER_SCRIPT = path.join(__dirname, 'asset-server.cjs');
const DEFAULT_PORT = 8760;
const SERVICE_ID = 'yanyuantai-3d-res';
// 资源包目录名：首选言渊台自己的名字；旧名字仅作为「用户资源包还没改名」时的兜底查找
const RES_DIR_NAMES = ['yanyuantai-3d', 'house-state-3d'];

let child = null;        // 本插件拉起的子进程
let external = false;    // 端口上已有兼容服务在跑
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
        // 资源包：里面至少有 models 或 map 子目录
        return fs.existsSync(path.join(dir, 'models')) || fs.existsSync(path.join(dir, 'map'));
    } catch (e) { return false; }
}

function findResDir(saved) {
    const cands = [];
    if (saved) cands.push(saved);
    if (process.env.YT3D_RES_DIR) cands.push(process.env.YT3D_RES_DIR);
    const home = os.homedir();
    const addAll = (base) => { for (const n of RES_DIR_NAMES) cands.push(path.join(base, n)); };
    addAll(home);
    addAll(path.join(home, 'ai'));
    if (process.platform === 'win32') {
        addAll('D:\\ai');
        addAll('D:\\');
    } else {
        // Android/Termux：资源包放共享存储根目录（手机文件管理器可见），需先 termux-setup-storage 授权
        for (const n of RES_DIR_NAMES) {
            cands.push(path.join(home, 'storage', 'shared', n));
            cands.push('/storage/emulated/0/' + n);
            cands.push('/sdcard/' + n);
            cands.push('/storage/emulated/0/Download/' + n);
            cands.push('/sdcard/Download/' + n);
            cands.push('/storage/emulated/0/' + n + '/' + n);
            cands.push('/sdcard/' + n + '/' + n);
            cands.push('/storage/emulated/0/ai/' + n);
            cands.push('/sdcard/ai/' + n);
        }
    }
    // 与酒馆目录平级（PC: D:\SillyTavern → D:\ai\yanyuantai-3d；Termux: ~/SillyTavern → ~/yanyuantai-3d）
    try {
        const base = process.cwd();
        for (const n of RES_DIR_NAMES) {
            cands.push(path.join(base, '..', n));
            cands.push(path.join(base, '..', 'ai', n));
        }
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

/* 端口上跑的是不是言渊台自己的 3D 资源服务：看 /api/info 的 service 字段。 */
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
        lastError = '找不到言渊台 3D 资源目录：请把资源包（内含 models 或 map 文件夹）放到手机存储根目录的 yanyuantai-3d 文件夹，或在设置里填写路径，例如：/storage/emulated/0/yanyuantai-3d';
        return;
    }
    if (!fs.existsSync(SERVER_SCRIPT)) {
        lastError = '插件文件不完整：缺少 ' + SERVER_SCRIPT + '，请重新运行 install.sh 安装';
        return;
    }
    starting = true;
    try {
        let out = 'ignore';
        try { out = fs.openSync(LOG_PATH, 'a'); } catch (e) {}
        lastError = '';
        child = spawn(process.execPath, [SERVER_SCRIPT, dir], {
            cwd: dir,
            env: Object.assign({}, process.env, { YT3D_PORT: String(st.port), YT3D_RES_DIR: dir }),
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
        id: 'yanyuantai-3d-res',
        name: 'Yanyuantai 3D Res',
        description: '言渊台 3D 户型地图的 VRM / VRMA 资源服务：随酒馆自动启动、退出自动关闭，独立端口独立资源目录。',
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
                        res.status(400).json({ ok: false, error: '目录里找不到 3D 资源包（需要 models 或 map 文件夹）：' + patch.resDir });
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
            console.log('[yanyuantai-3d-res] enabled in state.json, resource server launch requested (port ' + st.port + ')');
        }
    },
    async exit() {
        stopOwned();
    },
};
