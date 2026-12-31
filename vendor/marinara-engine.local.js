/* ============================================================
 * 言渊台 · 本地离线引擎（构建产物，请勿直接编辑）
 * 来源：服务端插件 D:/SillyTavern/plugins/marinara-engine（index.js + engine/*.js）
 * 垫片 / 启动器：build/local-engine-shim.js + build/local-engine-boot.js
 * 重新生成：node build/build-local-engine.mjs（npm run build 会自动调用）
 * ============================================================ */
/* 言渊台 · 本地引擎运行时垫片（由 build/build-local-engine.mjs 拼进 vendor/marinara-engine.local.js）
 * 作用：让服务端插件 index.js + engine/*.js 在浏览器里原样运行——
 *   fs / path / crypto / express / Buffer 的浏览器实现；文件写进内存 + IndexedDB。
 * 修改这里后运行：node build/build-local-engine.mjs
 */
(function (global) {
'use strict';
/* Marinara 浏览器本地引擎 —— 运行时垫片（由 tools/build-local-engine.mjs 拼进 vendor/marinara-engine.local.js）
 * 作用：让原服务端插件 engine/*.js 一行不改地在浏览器里跑：
 *   - fs      → 内存文件系统 + IndexedDB 持久化（图片转成 blob: URL 给舞台/头像用）
 *   - path / crypto / express / Buffer → 最小浏览器实现
 */
/* eslint-disable no-var */

/* ================= path ================= */
function __pathNorm(p) {
    var out = [];
    String(p == null ? '' : p).split('/').forEach(function (seg) {
        if (!seg || seg === '.') return;
        if (seg === '..') out.pop();
        else out.push(seg);
    });
    return '/' + out.join('/');
}
var __pathShim = {
    sep: '/',
    join: function () {
        var parts = [];
        for (var i = 0; i < arguments.length; i++) if (arguments[i] !== '' && arguments[i] != null) parts.push(String(arguments[i]));
        return __pathNorm(parts.join('/'));
    },
    normalize: function (p) { return __pathNorm(p); },
    dirname: function (p) { var n = __pathNorm(p); var i = n.lastIndexOf('/'); return i <= 0 ? '/' : n.slice(0, i); },
    basename: function (p) { var n = __pathNorm(p); return n.slice(n.lastIndexOf('/') + 1); },
    extname: function (p) { var b = __pathShim.basename(p); var i = b.lastIndexOf('.'); return i <= 0 ? '' : b.slice(i); },
};

/* ================= Buffer ================= */
var __TextEncoder = new TextEncoder();
var __TextDecoder = new TextDecoder();
class __MiniBuffer extends Uint8Array {
    static from(input, enc) {
        if (typeof input === 'string') return new __MiniBuffer(__TextEncoder.encode(input));
        if (input instanceof ArrayBuffer) return new __MiniBuffer(input);
        if (ArrayBuffer.isView(input)) {
            var view = new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
            var copy = new __MiniBuffer(view.length);
            copy.set(view);
            return copy;
        }
        if (Array.isArray(input)) return new __MiniBuffer(input);
        return new __MiniBuffer(0);
    }
    static isBuffer(v) { return v instanceof Uint8Array; }
    static alloc(n) { return new __MiniBuffer(n); }
    toString(enc, start, end) {
        var s = start == null ? 0 : start;
        var e = end == null ? this.length : end;
        return __TextDecoder.decode(this.subarray(s, e));
    }
}
var __Buffer = __MiniBuffer;

/* ================= crypto（sha1 / sha256 / random） ================= */
var __SHA256_K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
];
function __rotr(x, n) { return (x >>> n) | (x << (32 - n)); }
function __sha256Hex(bytes) {
    var l = bytes.length;
    var total = ((l + 9 + 63) >> 6) << 6;
    var buf = new Uint8Array(total);
    buf.set(bytes);
    buf[l] = 0x80;
    var dv = new DataView(buf.buffer);
    var hi = Math.floor((l * 8) / 0x100000000);
    var lo = (l * 8) >>> 0;
    dv.setUint32(total - 8, hi);
    dv.setUint32(total - 4, lo);
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var w = new Uint32Array(64);
    for (var off = 0; off < total; off += 64) {
        var i;
        for (i = 0; i < 16; i++) w[i] = dv.getUint32(off + i * 4);
        for (i = 16; i < 64; i++) {
            var s0 = __rotr(w[i - 15], 7) ^ __rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
            var s1 = __rotr(w[i - 2], 17) ^ __rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
            w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
        }
        var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
        for (i = 0; i < 64; i++) {
            var S1 = __rotr(e, 6) ^ __rotr(e, 11) ^ __rotr(e, 25);
            var ch = (e & f) ^ (~e & g);
            var t1 = (h + S1 + ch + __SHA256_K[i] + w[i]) >>> 0;
            var S0 = __rotr(a, 2) ^ __rotr(a, 13) ^ __rotr(a, 22);
            var maj = (a & b) ^ (a & c) ^ (b & c);
            var t2 = (S0 + maj) >>> 0;
            h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
        }
        H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
        H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
    }
    return H.map(function (x) { return ('00000000' + x.toString(16)).slice(-8); }).join('');
}
function __rotl(x, n) { return (x << n) | (x >>> (32 - n)); }
function __sha1Hex(bytes) {
    var l = bytes.length;
    var total = ((l + 9 + 63) >> 6) << 6;
    var buf = new Uint8Array(total);
    buf.set(bytes);
    buf[l] = 0x80;
    var dv = new DataView(buf.buffer);
    dv.setUint32(total - 8, Math.floor((l * 8) / 0x100000000));
    dv.setUint32(total - 4, (l * 8) >>> 0);
    var H = [0x67452301, 0xEFCDAB89, 0x98BADCFE, 0x10325476, 0xC3D2E1F0];
    var w = new Uint32Array(80);
    for (var off = 0; off < total; off += 64) {
        var i;
        for (i = 0; i < 16; i++) w[i] = dv.getUint32(off + i * 4);
        for (i = 16; i < 80; i++) w[i] = __rotl(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1) >>> 0;
        var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4];
        for (i = 0; i < 80; i++) {
            var f, k;
            if (i < 20) { f = (b & c) | (~b & d); k = 0x5A827999; }
            else if (i < 40) { f = b ^ c ^ d; k = 0x6ED9EBA1; }
            else if (i < 60) { f = (b & c) | (b & d) | (c & d); k = 0x8F1BBCDC; }
            else { f = b ^ c ^ d; k = 0xCA62C1D6; }
            var tmp = (__rotl(a, 5) + f + e + k + w[i]) >>> 0;
            e = d; d = c; c = __rotl(b, 30) >>> 0; b = a; a = tmp;
        }
        H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0; H[4] = (H[4] + e) >>> 0;
    }
    return H.map(function (x) { return ('00000000' + x.toString(16)).slice(-8); }).join('');
}
var __cryptoShim = {
    createHash: function (alg) {
        var isSha1 = /sha1/i.test(String(alg));
        var chunks = [];
        return {
            update: function (data) {
                if (typeof data === 'string') chunks.push(__TextEncoder.encode(data));
                else if (data instanceof Uint8Array) chunks.push(data);
                else if (data && data.buffer) chunks.push(new Uint8Array(data.buffer, data.byteOffset || 0, data.byteLength));
                return this;
            },
            digest: function () {
                var len = 0;
                chunks.forEach(function (c) { len += c.length; });
                var all = new Uint8Array(len);
                var pos = 0;
                chunks.forEach(function (c) { all.set(c, pos); pos += c.length; });
                return isSha1 ? __sha1Hex(all) : __sha256Hex(all);
            },
        };
    },
    randomInt: function (min, max) {
        var arr = new Uint32Array(1);
        ((typeof crypto !== 'undefined' && crypto.getRandomValues) ? crypto : { getRandomValues: function (a) { for (var i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 0xffffffff); return a; } }).getRandomValues(arr);
        return min + (arr[0] % Math.max(1, max - min));
    },
    randomUUID: function () {
        try { if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID(); } catch (_) { /* ignore */ }
        var b = new Uint8Array(16);
        if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(b); else for (var i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
        b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
        var h = Array.prototype.map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
        return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
    },
};

/* ================= express（只用到 json 中间件占位） ================= */
var __expressShim = { json: function () { return function (_req, _res, next) { if (next) next(); }; } };

/* ================= fs：内存 + IndexedDB 持久化 + 图片 blob URL ================= */
var __FS_DB = 'marinara-engine-fs-v1';
var __fsFiles = new Map();   // path -> string | Uint8Array
var __fsDirs = new Set(['/']);
var __fsBlobUrls = new Map(); // serverUrl -> blobUrl
var __fsPathToUrl = new Map(); // fs path -> serverUrl
var __ASSET_PREFIX = '/marinara/data/assets/';
var __ASSET_HTTP = '/api/plugins/marinara-engine/asset/';
var __fsDb = null;
var __fsPersistChain = Promise.resolve();

function __isAssetPath(p) { return p.indexOf(__ASSET_PREFIX) === 0; }
function __revokePath(p) {
    var u = __fsPathToUrl.get(p);
    if (u) {
        var b = __fsBlobUrls.get(u);
        if (b) { try { URL.revokeObjectURL(b); } catch (_) { /* ignore */ } }
        __fsBlobUrls.delete(u);
        __fsPathToUrl.delete(p);
    }
}
function __registerBlob(p, data) {
    if (!__isAssetPath(p)) return;
    try {
        var rest = p.slice(__ASSET_PREFIX.length);
        var url = __ASSET_HTTP + rest.split('/').map(encodeURIComponent).join('/');
        var bytes = data;
        if (typeof bytes === 'string') {
            var b = new Uint8Array(bytes.length);
            for (var i = 0; i < bytes.length; i++) b[i] = bytes.charCodeAt(i) & 255;
            bytes = b;
        }
        __revokePath(p);
        var ext = (rest.split('.').pop() || '').toLowerCase();
        var mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
        var blob = new Blob([bytes], { type: mime });
        __fsBlobUrls.set(url, URL.createObjectURL(blob));
        __fsPathToUrl.set(p, url);
    } catch (_) { /* 无 Blob/URL 环境忽略 */ }
}
function __fsOpenDb() {
    if (__fsDb) return __fsDb;
    __fsDb = new Promise(function (resolve) {
        try {
            if (typeof indexedDB === 'undefined') { resolve(null); return; }
            var rq = indexedDB.open(__FS_DB, 1);
            rq.onupgradeneeded = function () {
                var d = rq.result;
                if (!d.objectStoreNames.contains('files')) d.createObjectStore('files');
            };
            rq.onsuccess = function () { resolve(rq.result); };
            rq.onerror = function () { resolve(null); };
            rq.onblocked = function () { resolve(null); };
            setTimeout(function () { resolve(rq.result || null); }, 4000);
        } catch (_) { resolve(null); }
    });
    return __fsDb;
}
function __fsPersist(op, key, val) {
    __fsPersistChain = __fsPersistChain.then(async function () {
        var db = await __fsOpenDb();
        if (!db) return;
        await new Promise(function (resolve) {
            try {
                var tx = db.transaction('files', 'readwrite');
                var st = tx.objectStore('files');
                if (op === 'put') st.put(val, key); else st.delete(key);
                tx.oncomplete = function () { resolve(); };
                tx.onerror = function () { resolve(); };
                tx.onabort = function () { resolve(); };
            } catch (_) { resolve(); }
        });
    }).catch(function () { /* ignore */ });
}
async function __fsReady() {
    var db = await __fsOpenDb();
    if (!db) return;
    await new Promise(function (resolve) {
        try {
            var tx = db.transaction('files', 'readonly');
            var st = tx.objectStore('files');
            var kq = st.getAllKeys();
            var vq = st.getAll();
            var keys = null, vals = null;
            var done = function () {
                if (!keys || !vals) return;
                for (var i = 0; i < keys.length; i++) {
                    var p = __pathNorm(String(keys[i]));
                    var v = vals[i];
                    __fsFiles.set(p, v);
                    var dir = p;
                    while (true) { dir = __pathShim.dirname(dir); __fsDirs.add(dir); if (dir === '/') break; }
                    if (v instanceof Uint8Array || v instanceof ArrayBuffer) __registerBlob(p, v);
                }
                resolve();
            };
            kq.onsuccess = function () { keys = kq.result || []; done(); };
            vq.onsuccess = function () { vals = vq.result || []; done(); };
            tx.onerror = function () { resolve(); };
            tx.onabort = function () { resolve(); };
        } catch (_) { resolve(); }
    });
}
function __fsNorm(p) { return __pathNorm(p); }
var __fsShim = {
    existsSync: function (p) { p = __fsNorm(p); return __fsFiles.has(p) || __fsDirs.has(p); },
    statSync: function (p) {
        p = __fsNorm(p);
        if (__fsFiles.has(p)) {
            var v = __fsFiles.get(p);
            var size = typeof v === 'string' ? __TextEncoder.encode(v).length : (v.byteLength || v.length || 0);
            return { size: size, isFile: function () { return true; }, isDirectory: function () { return false; } };
        }
        if (__fsDirs.has(p)) return { size: 0, isFile: function () { return false; }, isDirectory: function () { return true; } };
        var e = new Error('ENOENT: no such file ' + p); e.code = 'ENOENT'; throw e;
    },
    readFileSync: function (p, enc) {
        p = __fsNorm(p);
        if (!__fsFiles.has(p)) { var e = new Error('ENOENT: no such file ' + p); e.code = 'ENOENT'; throw e; }
        var v = __fsFiles.get(p);
        var isUtf8 = enc && /utf-?8/i.test(String(enc));
        if (typeof v === 'string') return isUtf8 || !enc ? v : __Buffer.from(v);
        if (isUtf8) return __TextDecoder.decode(v);
        return __Buffer.from(v);
    },
    writeFileSync: function (p, data, enc) {
        p = __fsNorm(p);
        var stored;
        if (typeof data === 'string') stored = data;
        else if (data instanceof ArrayBuffer) stored = new Uint8Array(data.slice(0));
        else if (ArrayBuffer.isView(data)) {
            var src = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
            var cp = new Uint8Array(src.length); cp.set(src); stored = cp;
        } else stored = String(data == null ? '' : data);
        __fsFiles.set(p, stored);
        var dir = p;
        while (true) { dir = __pathShim.dirname(dir); __fsDirs.add(dir); if (dir === '/') break; }
        if (__isAssetPath(p)) __registerBlob(p, stored);
        __fsPersist('put', p, stored);
    },
    mkdirSync: function (p) {
        p = __fsNorm(p);
        __fsDirs.add(p);
        var dir = p;
        while (true) { dir = __pathShim.dirname(dir); __fsDirs.add(dir); if (dir === '/') break; }
    },
    unlinkSync: function (p) {
        p = __fsNorm(p);
        if (!__fsFiles.has(p)) { var e = new Error('ENOENT: no such file ' + p); e.code = 'ENOENT'; throw e; }
        __fsFiles.delete(p);
        __revokePath(p);
        __fsPersist('del', p, null);
    },
    readdirSync: function (p) {
        p = __fsNorm(p);
        var prefix = p === '/' ? '/' : p + '/';
        var names = new Set();
        __fsFiles.forEach(function (_v, k) {
            if (k.indexOf(prefix) === 0) {
                var rest = k.slice(prefix.length);
                if (rest && rest.indexOf('/') === -1) names.add(rest);
            }
        });
        return Array.from(names);
    },
    // 原子写（engine/storage.js）用到的两个方法：copyFileSync 备份旧存档，renameSync 把临时文件换上去
    copyFileSync: function (src, dest) {
        src = __fsNorm(src); dest = __fsNorm(dest);
        if (!__fsFiles.has(src)) { var e = new Error('ENOENT: no such file ' + src); e.code = 'ENOENT'; throw e; }
        var v = __fsFiles.get(src);
        var cp = typeof v === 'string' ? v : new Uint8Array(v);
        __fsFiles.set(dest, cp);
        var dir = dest;
        while (true) { dir = __pathShim.dirname(dir); __fsDirs.add(dir); if (dir === '/') break; }
        if (__isAssetPath(dest)) __registerBlob(dest, cp);
        __fsPersist('put', dest, cp);
    },
    renameSync: function (src, dest) {
        src = __fsNorm(src); dest = __fsNorm(dest);
        if (!__fsFiles.has(src)) { var e = new Error('ENOENT: no such file ' + src); e.code = 'ENOENT'; throw e; }
        var v = __fsFiles.get(src);
        __fsFiles.delete(src);
        __revokePath(src);
        __revokePath(dest);
        __fsFiles.set(dest, v);
        var dir = dest;
        while (true) { dir = __pathShim.dirname(dir); __fsDirs.add(dir); if (dir === '/') break; }
        if (__isAssetPath(dest)) __registerBlob(dest, v);
        __fsPersist('del', src, null);
        __fsPersist('put', dest, v);
    },
};

/* ================= 响应里的图片地址改写 & 请求里的 blob 还原 ================= */
function __rewriteResponse(v) {
    if (v == null) return v;
    if (typeof v === 'string') {
        if (v.indexOf(__ASSET_HTTP) === 0) return __fsBlobUrls.get(v) || v;
        return v;
    }
    if (Array.isArray(v)) return v.map(__rewriteResponse);
    if (typeof v === 'object') {
        var out = {};
        for (var k in v) if (Object.prototype.hasOwnProperty.call(v, k)) out[k] = __rewriteResponse(v[k]);
        return out;
    }
    return v;
}
function __sanitizeRequest(v) {
    if (v == null) return v;
    if (typeof v === 'string') {
        if (v.indexOf('blob:') === 0) {
            var hit = null;
            __fsBlobUrls.forEach(function (blobUrl, serverUrl) { if (blobUrl === v) hit = serverUrl; });
            return hit || v;
        }
        return v;
    }
    if (Array.isArray(v)) return v.map(__sanitizeRequest);
    if (typeof v === 'object') {
        var out = {};
        for (var k in v) if (Object.prototype.hasOwnProperty.call(v, k)) out[k] = __sanitizeRequest(v[k]);
        return out;
    }
    return v;
}
function __scopeOfDir(dir) {
    try {
        if (globalThis.navigator && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
    } catch (_) { /* ignore */ }
    return dir;
}
__scopeOfDir();
var __defs = Object.create(null);
function __def(id, fn) { __defs[id] = fn; }

__def("index.js", function (module, exports, require, __dirname, Buffer) {
'use strict';

// marinara-engine 服务端插件入口：只负责注册路由；业务实现按域在 routes/*.js，引擎在 engine/*.js。
const express = require('express');
const { ensureRulesetDir, registerRulesetRoutes } = require('./routes/rulesets');
const { registerMetaRoutes } = require('./routes/meta');
const { registerWorldRoutes } = require('./routes/world');
const { registerTurnRoutes } = require('./routes/turn');
const { registerSessionRoutes } = require('./routes/session');
const { registerLaunchRoutes } = require('./routes/launch');
const { registerPresetRoutes } = require('./routes/presets');
const { registerAssetRoutes } = require('./routes/assets');

module.exports = {
    info: {
        id: 'marinara-engine',
        name: 'Marinara 扮演 / 主持引擎',
        description: '扮演舞台 + 主持跑团引擎：确定性骰子、角色卡、规则集、检查点与场次记录。',
    },
    async init(router) {
        ensureRulesetDir();
        router.use(express.json({ limit: '2mb' }));
        registerMetaRoutes(router);
        registerWorldRoutes(router);
        registerTurnRoutes(router);
        registerSessionRoutes(router);
        registerLaunchRoutes(router);
        registerRulesetRoutes(router);
        registerPresetRoutes(router);
        registerAssetRoutes(router);
    },
    async exit() {
        // No persistent sockets; state is flushed on every write.
    },
};
});

__def("engine/assets.js", function (module, exports, require, __dirname, Buffer) {
'use strict';

// 场景资源自动生成（对齐 Marinara Engine 的 /generate-assets 流程）：
// 每回合（含开场）根据 [bg: ...] 场景提示、当前战斗/场景、以及还没有头像的 NPC，
// 调用免费文生图接口（Pollinations，无需 key）生成：场景背景图 / 战斗场景图 / NPC 头像。
// 图片保存在 data/assets/<chatKey>/ 下，通过插件路由 /asset/<chatKey>/<file> 给前端舞台与角色卡使用。
//
// 注意：Pollinations 匿名额度是「每个网络 45 秒 1 张图」（返回 402 FREE_LIMIT）。
// 所以这里做成排队式：一次请求最多真的生成 1 张网络图，并把 retryAfterMs 交给前端，
// 前端到点再调一次 /assets/generate 接着生成下一张（本地已有缓存的图不占额度）。
// 非限流错误才记入 state.assets.failed，避免对同一提示词反复重试。

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ASSET_DIR = path.join(__dirname, '..', 'data', 'assets');
const IMAGE_ENDPOINT = 'https://image.pollinations.ai/prompt/';
const DEFAULT_MODEL = 'flux';
const BG_W = 1024;
const BG_H = 576;
const AVATAR_SIZE = 512;
const FETCH_TIMEOUT_MS = 75000;
const MIN_INTERVAL_MS = 46000; // 免费额度 45 秒 1 张，留 1 秒余量

let lastFetchAt = 0; // 模块级：同一网络下所有聊天共享额度

function chatKey(chatId) {
    return crypto.createHash('sha256').update(String(chatId == null ? '' : chatId), 'utf8').digest('hex').slice(0, 16);
}

function sha1(str) {
    return crypto.createHash('sha1').update(String(str), 'utf8').digest('hex').slice(0, 12);
}

function safeName(s) {
    return String(s || '').replace(/[^\w\u4e00-\u9fa5-]+/g, '_').slice(0, 24) || 'x';
}

function assetDir(chatId) {
    return path.join(ASSET_DIR, chatKey(chatId));
}

function assetPath(chatId, file) {
    return path.join(assetDir(chatId), file);
}

function assetUrl(chatId, file) {
    return `/api/plugins/marinara-engine/asset/${chatKey(chatId)}/${encodeURIComponent(file)}`;
}

function haveAsset(chatId, file) {
    try {
        return fs.statSync(assetPath(chatId, file)).size > 1024;
    } catch (_) {
        return false;
    }
}

function seedFrom(key) {
    return (parseInt(String(key || '0').slice(0, 6), 16) || 1) % 1000000;
}

function cooldownLeft() {
    return Math.max(0, MIN_INTERVAL_MS - (Date.now() - lastFetchAt));
}

function sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }

function timeLabel(t) {
    const h = Number(t && t.hour) || 0;
    if (h < 5) return 'late night';
    if (h < 8) return 'early morning dawn';
    if (h < 12) return 'morning';
    if (h < 14) return 'midday';
    if (h < 18) return 'afternoon';
    if (h < 21) return 'dusk sunset';
    return 'night';
}

function styleBits(state) {
    const w = state.world || {};
    const bits = [];
    if (w.artStylePrompt) bits.push(String(w.artStylePrompt).slice(0, 200));
    const heat = String(w.heat || '').toLowerCase();
    if (heat === 'warm') bits.push('soft romantic lighting, sensual atmosphere');
    else if (heat === 'adult') bits.push('intimate seductive atmosphere, sensual mood');
    else if (heat === 'intense') bits.push('intense sensual desire, intimate mood, rich atmosphere');
    if (w.genre) bits.push(String(w.genre).slice(0, 40));
    return bits;
}

// 当前场景描述（背景图 / 战斗场景图）
function sceneSpec(state, opts = {}) {
    const a = state.active || {};
    const w = state.world || {};
    const combat = a.state === 'combat' || !!a.combat;
    const bgText = String(opts.bg != null ? opts.bg : ((state.stage && state.stage.backgroundTag) || '')).trim();
    const loc = String(a.whereYouAre || a.location || '').trim();
    const enemies = combat && a.combat && Array.isArray(a.combat.enemies)
        ? a.combat.enemies.filter(Boolean).slice(0, 4) : [];
    const base = [];
    if (bgText) base.push(bgText.slice(0, 260));
    if (loc && (!bgText || loc.toLowerCase() !== bgText.toLowerCase())) base.push(`location: ${loc.slice(0, 80)}`);
    const tl = timeLabel(a.gameTime);
    if (tl) base.push(tl);
    if (a.weather) base.push(`${String(a.weather).slice(0, 20)} weather`);
    const extra = combat
        ? `dramatic battle scene, combat, fighting stance${enemies.length ? `, enemies: ${enemies.join(', ')}` : ''}, tense action, dynamic composition`
        : 'cinematic scene, no text';
    const prompt = [...styleBits(state), ...base, extra, 'visual novel background illustration, wide shot'].join(', ');
    const kind = combat ? 'combat' : 'scene';
    const key = sha1(`${kind}|${prompt}|${w.rating || ''}`);
    return { kind, key, prompt, bgText, combat, enemies };
}

// 单个 NPC 头像描述
function npcSpec(state, npc) {
    const desc = String(npc.description || '').trim().slice(0, 300);
    const prompt = [
        ...styleBits(state),
        `character portrait of ${String(npc.name || '').slice(0, 60)}`,
        desc,
        'upper body portrait, detailed face, single character, character design reference',
    ].filter(Boolean).join(', ');
    return { key: sha1(`npc|${npc.name || ''}|${desc}`), prompt };
}

async function fetchImage(prompt, width, height, seed) {
    const url = `${IMAGE_ENDPOINT}${encodeURIComponent(prompt)}?width=${width}&height=${height}&seed=${seed}&model=${DEFAULT_MODEL}&nologo=true`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    try {
        const res = await fetch(url, { signal: controller.signal });
        if (res.status === 402 || res.status === 429) {
            let retryAfterMs = MIN_INTERVAL_MS;
            try {
                const body = await res.json();
                const msg = String((body && body.error && body.error.message) || '');
                const m = /retry after (\d+)\s*s/i.exec(msg);
                if (m) retryAfterMs = (Number(m[1]) + 3) * 1000;
            } catch (_) { /* ignore */ }
            const err = new Error(`HTTP ${res.status}（免费文生图额度冷却中）`);
            err.rateLimited = true;
            err.retryAfterMs = Math.min(120000, Math.max(3000, retryAfterMs));
            throw err;
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const ct = String(res.headers.get('content-type') || '');
        const buf = Buffer.from(await res.arrayBuffer());
        if (!/^image\//i.test(ct)) throw new Error(`不是图片响应（${ct || 'unknown'}）：${buf.toString('utf8', 0, 100).replace(/\s+/g, ' ')}`);
        if (buf.length < 2000) throw new Error('图片太小，可能生成失败');
        return buf;
    } finally {
        clearTimeout(timer);
    }
}

const inflight = new Map();

// 给一个 state 生成缺失的图片资源。
// 返回 { generated:[], errors:[], skipped:[], pending:boolean, retryAfterMs:number, pendingKind:string }
async function generateForState(state, opts = {}) {
    const chatId = state.chatId;
    const results = { generated: [], errors: [], skipped: [], pending: false, retryAfterMs: 0, pendingKind: '' };
    if (!chatId) { results.errors.push({ kind: 'state', error: '缺少 chatId' }); return results; }
    if (!state.stage) state.stage = {};
    if (!state.assets) state.assets = { failed: {}, done: [] };
    if (!state.assets.failed || typeof state.assets.failed !== 'object') state.assets.failed = {};
    if (!Array.isArray(state.assets.done)) state.assets.done = [];

    const runKey = String(chatId);
    if (inflight.has(runKey)) {
        results.skipped.push({ kind: 'busy' });
        results.pending = true;
        results.retryAfterMs = 4000;
        return results;
    }
    inflight.set(runKey, true);
    const waitOrPending = () => {
        const left = cooldownLeft();
        if (left > 1500) {
            results.pending = true;
            results.retryAfterMs = left + 800;
            return true;
        }
        return false;
    };
    const markRateLimit = err => {
        results.pending = true;
        results.retryAfterMs = Math.max(3000, Number(err && err.retryAfterMs) || MIN_INTERVAL_MS);
        lastFetchAt = Date.now() - Math.max(0, MIN_INTERVAL_MS - results.retryAfterMs);
    };
    try {
        // ── 1. 场景背景 / 战斗场景 ──
        const spec = sceneSpec(state, opts);
        const prevKey = state.stage.sceneKey || '';
        const hasExternalBg = state.stage.background && !String(state.stage.background).startsWith('/api/plugins/marinara-engine/asset/');
        const needBg = (opts.force === true || spec.key !== prevKey || (!state.stage.background && !hasExternalBg))
            && !state.assets.failed[`bg:${spec.key}`];
        if (needBg) {
            const file = `bg_${spec.key}.jpg`;
            const applyBg = () => {
                state.stage.background = assetUrl(chatId, file);
                state.stage.backgroundTag = spec.bgText;
                state.stage.sceneKind = spec.kind;
                state.stage.sceneKey = spec.key;
                results.generated.push({ kind: spec.kind, key: spec.key, url: state.stage.background });
            };
            if (haveAsset(chatId, file)) {
                applyBg(); // 本地缓存命中，不耗免费额度
            } else if (!waitOrPending()) {
                try {
                    const buf = await fetchImage(spec.prompt, BG_W, BG_H, seedFrom(spec.key));
                    lastFetchAt = Date.now();
                    fs.mkdirSync(assetDir(chatId), { recursive: true });
                    fs.writeFileSync(assetPath(chatId, file), buf);
                    applyBg();
                } catch (err) {
                    if (err && err.rateLimited) { markRateLimit(err); results.pendingKind = 'bg'; }
                    else {
                        const msg = String((err && err.message) || err || '未知错误').slice(0, 200);
                        state.assets.failed[`bg:${spec.key}`] = `${msg} @ ${new Date().toISOString()}`;
                        results.errors.push({ kind: 'bg', error: msg });
                    }
                }
            } else {
                results.pendingKind = 'bg';
            }
        }

        // ── 2. NPC 头像（排队：每轮最多真的生成 maxNpc 张网络图，本地已缓存的立即挂上） ──
        const maxNpc = Math.max(0, Math.min(6, Number(opts.maxNpc != null ? opts.maxNpc : 2)));
        let npcNetDone = 0;
        if (!results.pending && maxNpc > 0) {
            for (const npc of ((state.world && state.world.npcs) || [])) {
                if (!npc || npc.avatarUrl) continue;
                if (String(npc.description || '').trim().length < 4) continue;
                const ns = npcSpec(state, npc);
                const failKey = `npc:${ns.key}`;
                if (state.assets.failed[failKey]) continue;
                const file = `npc_${ns.key}.jpg`;
                if (haveAsset(chatId, file)) {
                    npc.avatarUrl = assetUrl(chatId, file);
                    results.generated.push({ kind: 'npc', name: npc.name, url: npc.avatarUrl });
                    continue;
                }
                if (npcNetDone >= maxNpc) break;
                if (waitOrPending()) { results.pendingKind = 'npc'; break; }
                try {
                    const buf = await fetchImage(ns.prompt, AVATAR_SIZE, AVATAR_SIZE, seedFrom(ns.key));
                    lastFetchAt = Date.now();
                    fs.mkdirSync(assetDir(chatId), { recursive: true });
                    fs.writeFileSync(assetPath(chatId, file), buf);
                    npc.avatarUrl = assetUrl(chatId, file);
                    results.generated.push({ kind: 'npc', name: npc.name, url: npc.avatarUrl });
                    npcNetDone += 1;
                } catch (err) {
                    if (err && err.rateLimited) { markRateLimit(err); results.pendingKind = 'npc'; break; }
                    const msg = String((err && err.message) || err || '未知错误').slice(0, 200);
                    state.assets.failed[failKey] = `${msg} @ ${new Date().toISOString()}`;
                    results.errors.push({ kind: 'npc', name: npc.name, error: msg });
                }
            }
        }
        // 还有没做完的（因为额度冷却被暂停）→ 告诉前端多久后再来一次
        if (!results.pending) {
            const moreNpc = maxNpc > 0 && ((state.world && state.world.npcs) || []).some(npc =>
                npc && !npc.avatarUrl && String(npc.description || '').trim().length >= 4 && !state.assets.failed[`npc:${npcSpec(state, npc).key}`]);
            if (moreNpc) {
                results.pending = true;
                results.retryAfterMs = Math.max(3000, cooldownLeft() + 800);
                results.pendingKind = 'npc';
            }
        }

        if (results.generated.length) {
            state.assets.done = state.assets.done
                .concat(results.generated.map(g => ({ kind: g.kind, name: g.name || '', at: new Date().toISOString() })))
                .slice(-60);
        }
        return results;
    } finally {
        inflight.delete(runKey);
    }
}

module.exports = {
    ASSET_DIR,
    MIN_INTERVAL_MS,
    chatKey,
    safeName,
    assetDir,
    assetPath,
    assetUrl,
    sceneSpec,
    npcSpec,
    generateForState,
};
});

__def("engine/buildInfo.js", function (module, exports, require, __dirname, Buffer) {
'use strict';

// 前后端版本自检用：与前端 src/version.js 保持一致（单测会比对两边常量）。
// 更新了扩展 / 服务端插件但忘记重启酒馆进程时，前端会比较 /status 返回的 build 并弹提示。
const BUILD_ID = '2026-12-31.5';
const migrations = require('./migrations');

module.exports = {
    BUILD_ID,
    STATE_SCHEMA_VERSION: migrations.CURRENT_VERSION,
};
});

__def("engine/dice.js", function (module, exports, require, __dirname, Buffer) {
'use strict';

const crypto = require('node:crypto');

const MAX_DICE = 100;
const MAX_SIDES = 1000;
const MAX_MODIFIER = 1000;

function secureInt(max) {
    return crypto.randomInt(0, max);
}

/** Deterministic PRNG for seeded ruleset fights (same seed + cursor => same rolls). */
function seededInt(seed, cursor) {
    let h = (Number(seed) ^ Math.imul(cursor + 1, 0x9e3779b1)) >>> 0;
    h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
    return (h ^ (h >>> 16)) >>> 0;
}

function rollDie(sides, seed = null, cursor = 0) {
    const n = Math.max(1, Math.min(MAX_SIDES, Math.floor(Number(sides) || 20)));
    const raw = seed == null ? secureInt(n) : seededInt(seed, cursor) % n;
    return raw + 1;
}

/**
 * Parse NdM+K / NdM-K / d20 / 2d6+1d4+3. Returns null on invalid input.
 * Guards against absurd allocations so a model cannot freeze the server.
 */
function parseDiceExpression(expr) {
    if (typeof expr !== 'string') return null;
    const cleaned = expr.replace(/\s+/g, '').toLowerCase();
    if (!cleaned || cleaned.length > 80 || !/^[+-]?\d*d?\d*(?:[+-]\d*d?\d*)*$/.test(cleaned)) return null;
    const parts = cleaned.match(/[+-]?[^+-]+/g);
    if (!parts || parts.length > 20) return null;
    const terms = [];
    let flat = 0;
    for (const part of parts) {
        const sign = part.startsWith('-') ? -1 : 1;
        const body = part.replace(/^[+-]/, '');
        if (body.includes('d')) {
            const [countStr, sidesStr] = body.split('d');
            const count = countStr === '' ? 1 : Number(countStr);
            const sides = Number(sidesStr);
            if (!Number.isInteger(count) || !Number.isInteger(sides) || count < 1 || count > MAX_DICE || sides < 2 || sides > MAX_SIDES) {
                return null;
            }
            terms.push({ sign, count, sides });
        } else {
            const value = Number(body);
            if (!Number.isInteger(value) || Math.abs(value) > MAX_MODIFIER) return null;
            flat += sign * value;
        }
    }
    if (!terms.length) return null;
    return { terms, flat };
}

function rollExpression(expr, options = {}) {
    const parsed = parseDiceExpression(expr);
    if (!parsed) return null;
    const seed = options.seed == null ? null : Number(options.seed);
    let cursor = Number(options.cursor) || 0;
    const rolls = [];
    let total = parsed.flat;
    for (const term of parsed.terms) {
        const kept = [];
        for (let i = 0; i < term.count; i++) {
            const value = rollDie(term.sides, seed, cursor++);
            kept.push(value);
            total += term.sign * value;
        }
        rolls.push({ count: term.count, sides: term.sides, sign: term.sign, values: kept });
    }
    return { expression: expr, rolls, flat: parsed.flat, total, cursor };
}

/** d20 with optional advantage / disadvantage, returning the die used and the discarded one. */
function rollD20(options = {}) {
    const mode = options.mode === 'adv' || options.mode === 'dis' ? options.mode : 'normal';
    const seed = options.seed == null ? null : Number(options.seed);
    let cursor = Number(options.cursor) || 0;
    const a = rollDie(20, seed, cursor++);
    if (mode === 'normal') return { value: a, mode, discarded: null, cursor };
    const b = rollDie(20, seed, cursor++);
    return { value: mode === 'adv' ? Math.max(a, b) : Math.min(a, b), mode, discarded: [a, b], cursor };
}

function parseModifierValue(value) {
    if (value == null) return 0;
    const n = Number(value);
    if (Number.isFinite(n)) return Math.max(-100, Math.min(100, n));
    return 0;
}

module.exports = {
    MAX_DICE,
    MAX_SIDES,
    secureInt,
    seededInt,
    rollDie,
    parseDiceExpression,
    rollExpression,
    rollD20,
    parseModifierValue,
};
});

__def("engine/hud.js", function (module, exports, require, __dirname, Buffer) {
'use strict';

// HUD 控件（对齐 Marinara Engine 的自定义 HUD Widget 体系）：
// progress_bar / gauge / relationship_meter / counter / stat_block / list / timer
// 数据由世界生成写入、由 AI 回复里的 [widget: ...] 指令更新、玩家也可以在面板里手改。

const scheduleEngine = require('./schedule');
const ntr = require('./ntr');
const widgetTree = require('./widget-tree');
const hudmapConfig = require('./hudmap-config.js');

const { WIDGET_TYPES, widgetKind, isMeterType } = require('./widgetRegistry');

function num(v, fallback = null) {
    if (v == null || v === '') return fallback;
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
}

function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }

// ---- 第三方 / 运行时自定义控件（P6） ----
// 约定：widget.custom === true（kind: 'custom'）时，后端不再把未知 type 猜成内置类型；
// type / config 与自定义顶层字段原样（做了 JSON 安全清洗和大小限制）保留，便于前端插件 reload 后继续渲染。
const CUSTOM_RESERVED_KEYS = new Set([
    'id', 'type', 'kind', 'custom', 'label', 'icon', 'position', 'accent', 'config',
    'value', 'max', 'startingValue', 'dangerBelow', 'milestones', 'count', 'stats',
    'items', 'seconds', 'running', 'slots', 'categories', 'contents', 'valueHints',
    'prompt', 'boundChar', 'thresholds', 'sendTriggers', 'mapTriggers', 'owner',
    'parentId', 'aggregateChildren',
    'homeMapConfig', 'ruleConfig', 'mapWidgetId', 'scheduleConfig', 'scheduleRuntime',
    'actorA', 'actorB', 'pose', 'poseLabel',
]);
const CUSTOM_DROP_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
function sanitizeCustomValue(v, depth = 0) {
    if (v == null) return null;
    if (typeof v === 'boolean') return v;
    if (typeof v === 'number') return Number.isFinite(v) ? v : null;
    if (typeof v === 'string') return v.slice(0, 4000);
    if (depth >= 6) return undefined;
    if (Array.isArray(v)) {
        return v.slice(0, 200).map(x => sanitizeCustomValue(x, depth + 1)).filter(x => x !== undefined);
    }
    if (typeof v === 'object') {
        const out = {};
        let n = 0;
        for (const [k, val] of Object.entries(v)) {
            if (n >= 100) break;
            if (CUSTOM_DROP_KEYS.has(k)) continue;
            const sv = sanitizeCustomValue(val, depth + 1);
            if (sv === undefined) continue;
            out[String(k).slice(0, 60)] = sv;
            n++;
        }
        return out;
    }
    return undefined;
}
function sanitizeCustomConfig(rawCfg) {
    if (!rawCfg || typeof rawCfg !== 'object' || Array.isArray(rawCfg)) return {};
    const cfg = sanitizeCustomValue(rawCfg, 0);
    if (!cfg || typeof cfg !== 'object') return {};
    try {
        if (JSON.stringify(cfg).length > 60000) {
            const out = {};
            if (cfg.promptLine != null) out.promptLine = String(cfg.promptLine).slice(0, 1000);
            return out;
        }
    } catch (_) { return {}; }
    return cfg;
}

function inferLegacyWidgetType(raw, label, type) {
    const t = String(type || '').toLowerCase();
    if (t && t !== 'counter') return t;
    const lab = String(label || '').trim();
    if (!lab) return t;
    // 旧版服务端不认识 rules / homemap 等新类型时会把它们退化成 counter；
    // 存档里只剩标题能证明原类型，读档 / 保存时按标题纠正回来，并把重复的空壳规则合并成一条。
    if (/家庭户型图/i.test(lab)) return 'homemap';
    if (/事件规则/.test(lab)) return 'rules';
    if (/多角色作息/.test(lab) || /动静调度台/.test(lab)) return 'schedule';
    if (/节点地图/.test(lab)) return 'nodemap';
    return t;
}

function normalizeLegacyWidgetTypes(widgets) {
    const list = Array.isArray(widgets) ? widgets : [];
    const out = [];
    const seenLegacy = new Set();
    let changed = false;
    for (const raw of list) {
        if (!raw || typeof raw !== 'object') { out.push(raw); continue; }
        const rawType = String(raw.type || '').toLowerCase();
        const legacy = !rawType || rawType === 'counter' || !WIDGET_TYPES.has(rawType);
        if (!legacy) { out.push(raw); continue; }
        const label = String(raw.label || raw.name || '').trim();
        const inferred = inferLegacyWidgetType(raw, label, rawType);
        if (!inferred || inferred === rawType || !WIDGET_TYPES.has(inferred)) { out.push(raw); continue; }
        const cfg = (raw.config && typeof raw.config === 'object') ? raw.config : {};
        const hasRule = !!(String(raw.ruleConfig || cfg.ruleConfig || '').trim() || (Array.isArray(raw.sendTriggers) && raw.sendTriggers.length) || (Array.isArray(cfg.sendTriggers) && cfg.sendTriggers.length));
        const hasMap = !!(String(raw.homeMapConfig || cfg.homeMapConfig || '').trim());
        const key = `${inferred}|${label}`;
        if (inferred === 'rules' && !hasRule && seenLegacy.has(key)) { changed = true; continue; }
        if (inferred === 'homemap' && !hasMap && seenLegacy.has(key)) { changed = true; continue; }
        seenLegacy.add(key);
        out.push(Object.assign({}, raw, { type: inferred }));
        changed = true;
    }
    return { widgets: out, changed };
}

function normalizeWidget(raw, idx = 0) {
    if (!raw || typeof raw !== 'object') return null;
    const cfg = (raw.config && typeof raw.config === 'object' && !Array.isArray(raw.config)) ? raw.config : {};
    const pick = key => (raw[key] !== undefined ? raw[key] : cfg[key]);
    const label = String(raw.label || raw.name || raw.id || `控件${idx + 1}`).slice(0, 80);
    const id = String(raw.id || label).trim().replace(/[^\w\u4e00-\u9fa5-]+/g, '_').slice(0, 60) || `widget_${idx + 1}`;
    const isCustom = raw.custom === true || raw.kind === 'custom' || cfg.custom === true || cfg.kind === 'custom';
    let preserveCustom = false;
    let type = String(raw.type || '').toLowerCase();
    if (isCustom) {
        type = type.replace(/[^\w\u4e00-\u9fa5-]+/g, '_').slice(0, 60) || 'custom_widget';
    } else {
        const inferred = inferLegacyWidgetType(raw, label, type);
        if (inferred && WIDGET_TYPES.has(inferred)) type = inferred;
        if (!WIDGET_TYPES.has(type)) {
            if (type) {
                // 来自更新版本 / 第三方、当前服务端还不认识的类型：不要静默降级成 counter 写坏数据，按自定义控件原样保留
                type = type.replace(/[^\w\u4e00-\u9fa5-]+/g, '_').slice(0, 60) || 'custom_widget';
                preserveCustom = true;
            } else if (cfg.items || raw.items) type = 'list';
            else if (cfg.stats || raw.stats) type = 'stat_block';
            else if (cfg.seconds != null || raw.seconds != null) type = 'timer';
            else if (cfg.count != null || raw.count != null) type = 'counter';
            else if (cfg.max != null || raw.max != null) type = 'progress_bar';
            else type = 'counter';
        }
    }
    const customMode = isCustom || preserveCustom;
    const w = {
        id,
        type,
        label,
        icon: String(raw.icon || '').slice(0, 8),
        position: (raw.position === 'hud_right' || raw.position === 'right') ? 'hud_right' : 'hud_left',
        accent: /^#[0-9a-fA-F]{3,8}$/.test(String(raw.accent || '')) ? String(raw.accent) : '',
        value: num(pick('value'), null),
        max: num(pick('max'), null),
        startingValue: num(pick('startingValue'), null),
        dangerBelow: num(pick('dangerBelow'), null),
        milestones: Array.isArray(pick('milestones')) ? pick('milestones').slice(0, 12).map(m => ({ at: num(m && m.at, 0), label: String((m && m.label) || '').slice(0, 60) })) : [],
        count: num(pick('count'), null),
        stats: [],
        items: [],
        seconds: num(pick('seconds'), null),
        running: pick('running') === true,
        slots: num(pick('slots'), null),
        categories: [],
        contents: [],
        valueHints: {},
        // 每个控件自己的「提示词」：会跟着控件一起进入模型提示词；控件删除后对应提示词也会一起消失
        prompt: String(raw.prompt != null ? raw.prompt : (cfg.prompt != null ? cfg.prompt : '')).slice(0, 2000),
        // 可选：这个控件的值绑定到哪个角色（发送触发器用 who.mode="bound" 读取）
        boundChar: String(raw.boundChar != null ? raw.boundChar : (cfg.boundChar != null ? cfg.boundChar : '')).slice(0, 60),
        // 控件归属主持人：该主持人发消息生成时才会带上这个控件（留空 = 主主持，父控件有归属时子控件跟随父控件）
        owner: String(raw.owner != null ? raw.owner : (cfg.owner != null ? cfg.owner : '')).slice(0, 60),
        // 所属父控件（子控件仍独立渲染/独立定位，只表示归属；父控件隐藏时子控件一起隐藏）
        parentId: String(pick('parentId') != null ? pick('parentId') : '').trim().slice(0, 60),
        // 作为父控件时：提示词是否把子控件提示词一起汇总到自己名下（可关）
        aggregateChildren: (pick('aggregateChildren') !== undefined && pick('aggregateChildren') !== null ? pick('aggregateChildren') : true) !== false,
        // 数值控件自带的阈值触发：条件为 true 时把 prompt 作为事件提示发给大模型（和 rules 控件共用同一引擎）
        thresholds: [],
    };
    const thresholdsRaw = pick('thresholds');
    const sendRaw = Array.isArray(pick('sendTriggers')) ? pick('sendTriggers') : thresholdsRaw;
    const mapRaw = Array.isArray(pick('mapTriggers')) ? pick('mapTriggers') : [];
    const normTrigger = (t, i, kind) => {
        if (!t || typeof t !== 'object') return null;
        const value = num(t.value, null);
        if (value == null) return null;
        let op = String(t.op == null ? '>=' : t.op).trim();
        if (op === '=') op = '==';
        if (!['>', '>=', '<', '<=', '==', '!='].includes(op)) op = '>=';
        const base = {
            id: String(t.id || `thr_${kind}_${i + 1}`).slice(0, 40),
            field: String(t.field || '').slice(0, 60),
            op, value, enabled: t.enabled !== false,
        };
        if (kind === 'map') {
            const action = ['move_to_peep', 'move_to_room', 'set_widget'].includes(String(t.action || '')) ? String(t.action) : 'move_to_peep';
            const whoMode = ['nearest', 'bound', 'name', 'all'].includes(String(t.whoMode || '')) ? String(t.whoMode) : 'nearest';
            const setOp = ['add', 'sub', 'set'].includes(String(t.setOp || '')) ? String(t.setOp) : 'add';
            return Object.assign(base, {
                action, whoMode,
                whoName: String(t.whoName || '').slice(0, 60),
                room: String(t.room || '').slice(0, 40),
                setWidget: String(t.setWidget || '').slice(0, 80),
                setOp, setValue: num(t.setValue, 0) || 0,
            });
        }
        return Object.assign(base, {
            prompt: String(t.prompt == null ? '' : t.prompt).slice(0, 2000),
            auto: t.auto !== false,
        });
    };
    w.mapTriggers = Array.isArray(mapRaw) ? mapRaw.slice(0, 12).map((t, i) => normTrigger(t, i, 'map')).filter(Boolean) : [];
    w.sendTriggers = Array.isArray(sendRaw) ? sendRaw.slice(0, 12).map((t, i) => normTrigger(t, i, 'send')).filter(t => t && String(t.prompt || '').trim()) : [];
    // 兼容旧字段 thresholds（现在等价于 sendTriggers）
    w.thresholds = w.sendTriggers;
    if (type === 'homemap') {
        let hm = pick('homeMapConfig');
        if (hm && typeof hm === 'object') {
            try { hm = JSON.stringify(hm); } catch (_) { hm = ''; }
        }
        // 模块化后每套房子都带房间配件/门/窥视点/遮挡/声源，多套房子可能上百 KB；上限放宽到 1.5MB 避免截断成非法 JSON
        w.homeMapConfig = String(hm || '').slice(0, 1500000);
    }
    if (type === 'rules') {
        let rc = pick('ruleConfig');
        if (rc && typeof rc === 'object') {
            try { rc = JSON.stringify(rc); } catch (_) { rc = ''; }
        }
        w.ruleConfig = String(rc || '').slice(0, 40000);
        w.mapWidgetId = String(pick('mapWidgetId') || '').slice(0, 60);
    }
    if (type === 'schedule') {
        let sc = pick('scheduleConfig');
        if (sc && typeof sc === 'object') {
            try { sc = JSON.stringify(sc); } catch (_) { sc = ''; }
        }
        w.scheduleConfig = String(sc || '').slice(0, 60000);
        w.scheduleRuntime = scheduleEngine.normalizeRuntime(raw.scheduleRuntime != null ? raw.scheduleRuntime : cfg.scheduleRuntime);
        w.icon = w.icon || '🕒';
        w.position = 'hud_left';
    }
    if (type === 'pairstage') {
        // 简易 2D 双人姿势舞台：只存角色名与姿势预设，画面由前端 Canvas 本地绘制
        w.actorA = String(pick('actorA') || '').slice(0, 40);
        w.actorB = String(pick('actorB') || '').slice(0, 40);
        w.pose = String(pick('pose') || 'standing_holding').slice(0, 60);
        w.poseLabel = String(pick('poseLabel') || '').slice(0, 40);
        w.icon = w.icon || '🎎';
        w.position = 'hud_left';
    }
    const hints = pick('valueHints');
    if (hints && typeof hints === 'object' && !Array.isArray(hints)) {
        for (const [k, v] of Object.entries(hints).slice(0, 16)) {
            if (k && v != null) w.valueHints[String(k).slice(0, 60)] = String(v).slice(0, 200);
        }
    }
    const stats = pick('stats');
    if (Array.isArray(stats)) {
        w.stats = stats.slice(0, 16).map(s => {
            if (typeof s === 'string') return { name: s.slice(0, 60), value: 0 };
            if (!s || typeof s !== 'object') return null;
            const rawValue = s.value;
            return {
                name: String(s.name || s.label || '').slice(0, 60),
                value: (typeof rawValue === 'number' || /^-?\d+(\.\d+)?$/.test(String(rawValue ?? ''))) ? Number(rawValue) : String(rawValue ?? ''),
            };
        }).filter(s => s && s.name);
    }
    const items = pick('items');
    if (Array.isArray(items)) w.items = items.slice(0, 30).map(x => String(typeof x === 'string' ? x : (x && (x.name || x.text)) || '').slice(0, 120)).filter(Boolean);
    const contents = pick('contents');
    if (Array.isArray(contents)) w.contents = contents.slice(0, 30).map(c => c && typeof c === 'object' ? { name: String(c.name || '').slice(0, 80), quantity: Math.max(1, num(c.quantity, 1) || 1), slot: String(c.slot || '').slice(0, 40) } : null).filter(c => c && c.name);
    if (Array.isArray(pick('categories'))) w.categories = pick('categories').slice(0, 12).map(x => String(x).slice(0, 40));
    // 初始值落到运行值上（Marinara: startingValue 是开局值，value 是当前值）
    const isMeter = isMeterType(type);
    if (isMeter) {
        if (w.max == null) w.max = 100;
        if (w.value == null) w.value = w.startingValue != null ? w.startingValue : 0;
        w.value = clamp(w.value, 0, w.max);
        if (w.dangerBelow == null) w.dangerBelow = null;
    }
    if (type === 'counter' && w.count == null) w.count = 0;
    if (type === 'timer') {
        if (w.seconds == null) w.seconds = 0;
    }
    if (customMode) {
        const cfgObj = sanitizeCustomConfig(cfg);
        const extra = {};
        for (const [k, v] of Object.entries(raw)) {
            if (k === 'config' || CUSTOM_RESERVED_KEYS.has(k) || CUSTOM_DROP_KEYS.has(k)) continue;
            const sv = sanitizeCustomValue(v, 0);
            if (sv !== undefined) extra[String(k).slice(0, 60)] = sv;
        }
        const merged = Object.assign({}, extra, cfgObj);
        for (const [k, v] of Object.entries(merged)) {
            if (CUSTOM_DROP_KEYS.has(k) || CUSTOM_RESERVED_KEYS.has(k)) continue;
            if (w[k] === undefined) w[k] = v;
        }
        w.custom = true;
        w.kind = 'custom';
        w.config = cfgObj;
        if (cfgObj.promptLine != null) w.promptLine = String(cfgObj.promptLine).slice(0, 1000);
    }
    // 会话里的控件一律为启用态：enabled=false 只属于预置库/向导的勾选状态，
    // 不能被旧版前端缓存或未勾选预置克隆带进存档，否则会出现「服务端当它没启用、界面却显示它」。
    w.enabled = true;
    return w;
}

function findWidget(state, key) {
    const needle = String(key || '').trim().toLowerCase();
    if (!needle) return null;
    return (state.hud.widgets || []).find(w => String(w.id).toLowerCase() === needle)
        || (state.hud.widgets || []).find(w => String(w.label).toLowerCase() === needle)
        || null;
}

function widgetBrief(w) {
    if (w && w.custom) {
        const brief = w.brief != null ? w.brief : (w.config && w.config.brief);
        if (brief != null) return String(brief);
        if (w.promptLine) return String(w.promptLine);
        return w.value != null ? String(w.value) : '自定义控件';
    }
    const kind = widgetKind(w.type);
    if (kind === 'meter') return `${w.value}/${w.max}${w.dangerBelow != null ? ` (危险线 ${w.dangerBelow})` : ''}`;
    if (kind === 'stat_block') return (w.stats || []).map(s => `${s.name} ${s.value}`).join(' / ') || '（空）';
    if (kind === 'list') return (w.items || []).join(' / ') || '（空）';
    if (kind === 'timer') return `${Math.max(0, Number(w.seconds) || 0)} 秒${w.running ? '（计时中）' : ''}`;
    if (kind === 'counter') return String(w.count ?? 0);
    if (kind === 'inventory_grid') return (w.contents || []).map(c => `${c.name}${c.quantity > 1 ? `×${c.quantity}` : ''}`).join('、') || '（空）';
    if (kind === 'homemap') return '半景家庭户型图';
    if (kind === 'nodemap') return '节点地图（当前区域地点节点与连线）';
    if (kind === 'rules') return '事件规则插件（阈值触发器，后台执行；HUD 只显示触发状态与进度，不接收 [widget] 更新；支持地图动作、改控件、注入事件与绑定角色主动回复）';
    if (kind === 'pairstage') return `双人姿势（${w.actorA || 'A'} × ${w.actorB || 'B'} · ${w.poseLabel || w.pose || '站立'}）`;
    if (kind === 'schedule') return '多角色作息时间轴 / 动静调度台';
    return String(w.value ?? '');
}

function widgetPromptLines(state) {
    const widgets = (state.hud.widgets || []).filter(Boolean);
    if (!widgets.length) return [];
    // 单个控件的提示词行（返回 null = 不发给模型，例如事件规则）
    const lineOf = w => {
        if (!w) return null;
        const kind = widgetKind(w.type);
        if (kind === 'rules') return null; // 事件规则由程序自动执行，不发给模型当可更新控件
        // 作息调度台：整块替换为按当前游戏时间计算出的硬事实 + 可编辑提示词模板
        if (kind === 'schedule') return scheduleEngine.renderPrompt(w, state);
        // NTR 情景插件：只随归属主持人下发，动态块由当前游戏状态 + 控件配置实时拼出（不维护独立账本/视角）
        if (w.type === 'ntr_sim') return ntr.renderPrompt(w, state);
        if (kind === 'pairstage') {
            const line = `- [${w.id}] ${w.icon || '🎎'}${w.label} (pairstage) = 双人姿势舞台（展示中：${w.actorA || 'A'} × ${w.actorB || 'B'} · ${w.poseLabel || w.pose || '站立'}，由玩家在控件里手动切换，不需要更新这个控件）`;
            const customPrompt = String(w.prompt || '').trim();
            return customPrompt ? `${line} | 提示词：${customPrompt}` : line;
        }
        const customPrompt = String(w.prompt || '').trim();
        if (kind === 'nodemap') {
            let desc = `- [${w.id}] ${w.icon || '🗺'}${w.label} (nodemap) = 节点地图（左上角地点节点与连线）`;
            desc += ` | 用 [map_update: new_location="地点名", connected_to="相邻地点", node_emoji="📍", description="一句话"] 补全/连接当前区域的地点`;
            if (customPrompt) desc += ` | 提示词：${customPrompt}`;
            return desc;
        }
        if (kind === 'homemap') {
            const rooms = hudmapConfig.mapRoomNames(w.homeMapConfig || '');
            let desc = `- [${w.id}] ${w.icon || '🏠'}${w.label} (homemap) = 半景家庭户型图${rooms.length ? `（房间：${rooms.join('、')}）` : ''}`;
            desc += ` | 用 [char: who="角色名", location="房间名"] 更新其他角色所在房间；用 [time: location="房间名"] 切换玩家当前所在地点`;
            if (customPrompt) desc += ` | 提示词：${customPrompt}`;
            return desc;
        }
        let desc = `- [${w.id}] ${w.icon || ''}${w.label} (${w.type}) = ${widgetBrief(w)}`;
        if (w.type === 'relationship_meter' && Array.isArray(w.milestones) && w.milestones.length) {
            desc += ` | 里程碑：${w.milestones.map(m => `${m.at}=${m.label}`).join(' / ')}（达到阈值自动显示当前阶段）`;
        }
        if (kind === 'meter' && w.dangerBelow != null) {
            desc += ` | 低于 ${w.dangerBelow} 进入危险（变红告警）`;
        }
        if (kind === 'stat_block' && (w.stats || []).length) {
            desc += ` | 用 [widget: ${w.id}, stat: "名字", value: 新值] 更新某人`;
            const hintNames = Object.keys(w.valueHints || {});
            if (hintNames.length) {
                desc += `；可选值：${hintNames.map(k => `${k}=${w.valueHints[k]}`).join('；')}`;
            }
        }
        if (kind === 'list') desc += ` | 用 [widget: ${w.id}, add: "条目"] / [widget: ${w.id}, remove: "条目"] 增删（最多保留 5 条）`;
        if (kind === 'inventory_grid') desc += ` | 背包（${w.slots || 8} 格${(w.categories || []).length ? `，分类：${w.categories.join('/')}` : ''}）；用 [widget: ${w.id}, add: "物品"] / [widget: ${w.id}, remove: "物品"] 增删`;
        if (kind === 'timer') desc += ` | 用 [widget: ${w.id}, running: true, seconds: 60] 开始/重置倒计时，running: false 暂停；归零后系统会提示你`;
        if (kind === 'counter') desc += ` | 用 [widget: ${w.id}, count: n] 更新`;
        if (kind === 'meter') desc += ` | 用 [widget: ${w.id}, value: n] 更新（0~${w.max}）`;
        if (customPrompt) desc += ` | 提示词：${customPrompt}`;
        if (w.custom && w.promptLine) desc += ` | 控件摘要：${String(w.promptLine).slice(0, 1000)}`;
        return desc;
    };

    // 父子归属：父控件（aggregateChildren !== false）把子控件提示词缩进汇总在自己下面；
    // 关掉汇总的子控件按顶级独立输出。子控件仍保留自己的 [id] 行，模型照常能更新它。
    const byId = new Map();
    for (const w of widgets) if (w && w.id != null && !byId.has(String(w.id))) byId.set(String(w.id), w);
    const childrenMap = new Map();
    const roots = [];
    for (const w of widgets) {
        if (!w || w.id == null) continue;
        const p = widgetTree.widgetParentId(w);
        if (p && p !== String(w.id) && byId.has(p)) {
            if (!childrenMap.has(p)) childrenMap.set(p, []);
            childrenMap.get(p).push(w);
        } else roots.push(w);
    }
    const lines = [];
    const emitted = new Set();
    const emit = (w, depth, ownerRoot) => {
        const id = String(w.id);
        if (emitted.has(id)) return;
        emitted.add(id);
        const own = lineOf(w);
        if (own) {
            if (depth > 0 && ownerRoot) {
                lines.push('  '.repeat(depth) + own + `（归属父控件：[${ownerRoot.id}] ${widgetTree.widgetLabel(ownerRoot)}）`);
            } else {
                lines.push(own);
            }
        }
        const kids = (childrenMap.get(id) || []).filter(c => c && c.enabled !== false);
        if (w.aggregateChildren === false) {
            for (const c of kids) emit(c, 0, null);
        } else {
            const childDepth = own ? depth + 1 : depth;
            const childOwner = own ? (ownerRoot || w) : ownerRoot;
            for (const c of kids) emit(c, childDepth, childOwner);
        }
    };
    for (const r of roots) emit(r, 0, null);
    for (const w of widgets) if (w && w.id != null) emit(w, 0, null);
    return lines;
}

// 找出「上一次还在跑、这次已经停在 0」的 timer 控件（Marinara 原版：前端倒计时归零后写回 stopped 0s，下一轮模型据此演出后果）。
function expiredTimersBetween(before, after) {
    const prev = Array.isArray(before) ? before : [];
    const next = Array.isArray(after) ? after : [];
    const fired = [];
    for (const nw of next) {
        if (!nw || widgetKind(nw.type) !== 'timer') continue;
        const old = prev.find(w => w && w.id === nw.id);
        if (!old) continue;
        if (old.running === true && nw.running !== true && (Number(nw.seconds) || 0) <= 0) {
            fired.push({ id: nw.id, label: nw.label || nw.id, at: new Date().toISOString() });
        }
    }
    return fired;
}

function applyWidgetUpdate(state, p, raw) {
    // p: parseParams 之后的对象；另允许 Marinara 的 `id, value: n` 逗号写法（由 tags.js 的 parseCommaParams 传入 p.__comma）
    const comma = (p && p.__comma) || null;
    const id = String(p.id || (comma && comma.positional[0]) || p._raw || '').trim();
    if (!id) return { ok: false, reason: '缺少控件 id' };
    const widget = findWidget(state, id);
    if (!widget) return { ok: false, reason: `没有这个 HUD 控件：${id}` };
    const changes = [];
    const read = key => {
        if (p[key] !== undefined) return p[key];
        if (comma && comma.params[key] !== undefined) return comma.params[key];
        return undefined;
    };
    const val = read('value');
    const stat = read('stat');
    const count = read('count');
    const add = read('add');
    const remove = read('remove');
    const running = read('running');
    const seconds = read('seconds');
    const delta = read('delta');

    if (stat !== undefined && widgetKind(widget.type) === 'stat_block') {
        const name = String(stat).trim();
        if (!name) return { ok: false, reason: '缺少 stat 名字' };
        let entry = (widget.stats || []).find(s => String(s.name).toLowerCase() === name.toLowerCase());
        if (!entry) {
            entry = { name, value: 0 };
            widget.stats = widget.stats || [];
            widget.stats.push(entry);
        }
        if (val !== undefined) {
            const numeric = Number(val);
            entry.value = Number.isFinite(numeric) ? numeric : String(val).slice(0, 40);
            changes.push(`${name}: ${entry.value}`);
        } else if (delta !== undefined) {
            const prev = Number(entry.value) || 0;
            entry.value = clamp(prev + (Number(delta) || 0), 0, 999);
            changes.push(`${name}: ${prev} → ${entry.value}`);
        }
    }
    if (count !== undefined) {
        const prev = widget.count ?? 0;
        widget.count = clamp(Math.round(Number(count) || 0), 0, 999999);
        changes.push(`${widget.label}: ${prev} → ${widget.count}`);
    }
    if (val !== undefined && widgetKind(widget.type) !== 'stat_block') {
        const isMeter = isMeterType(widget.type);
        const numeric = Number(val);
        if (isMeter && Number.isFinite(numeric)) {
            const max = widget.max || 100;
            const prev = widget.value;
            widget.value = clamp(Math.round(numeric), 0, max);
            changes.push(`${widget.label}: ${prev} → ${widget.value}/${max}`);
        }
    }
    if (add !== undefined) {
        if (widgetKind(widget.type) === 'list') {
            widget.items = Array.isArray(widget.items) ? widget.items : [];
            const item = String(add).slice(0, 120);
            if (item && !widget.items.some(x => String(x).toLowerCase() === item.toLowerCase())) {
                widget.items.push(item);
                // Marinara: 列表最多保留 5 条，旧的挤掉
                while (widget.items.length > 5) widget.items.shift();
                changes.push(`${widget.label} + ${item}`);
            }
        } else if (widgetKind(widget.type) === 'inventory_grid') {
            widget.contents = Array.isArray(widget.contents) ? widget.contents : [];
            const name = String(add).slice(0, 80);
            const existing = widget.contents.find(c => c.name.toLowerCase() === name.toLowerCase());
            if (existing) existing.quantity += 1; else widget.contents.push({ name, quantity: 1, slot: '' });
            changes.push(`${widget.label} + ${name}`);
        }
    }
    if (remove !== undefined) {
        const key = String(remove).toLowerCase();
        if (widgetKind(widget.type) === 'list') {
            const before = (widget.items || []).length;
            widget.items = (widget.items || []).filter(x => String(x).toLowerCase() !== key);
            if (widget.items.length !== before) changes.push(`${widget.label} − ${remove}`);
        } else if (widgetKind(widget.type) === 'inventory_grid') {
            const before = (widget.contents || []).length;
            widget.contents = (widget.contents || []).filter(c => c.name.toLowerCase() !== key);
            if (widget.contents.length !== before) changes.push(`${widget.label} − ${remove}`);
        }
    }
    if (running !== undefined) {
        widget.running = String(running).toLowerCase() === 'true' || running === true;
        changes.push(`${widget.label}: ${widget.running ? '开始计时' : '暂停'}`);
    }
    if (seconds !== undefined && widgetKind(widget.type) === 'timer') {
        widget.seconds = clamp(Math.round(Number(seconds) || 0), 0, 86400);
        changes.push(`${widget.label} 设为 ${widget.seconds} 秒`);
    }
    if (!changes.length) return { ok: true, widget, text: '' };
    return { ok: true, widget, text: `**${widget.label}**：${changes.join('；')}` };
}

module.exports = {
    WIDGET_TYPES,
    normalizeWidget,
    normalizeLegacyWidgetTypes,
    findWidget,
    widgetBrief,
    widgetPromptLines,
    applyWidgetUpdate,
    expiredTimersBetween,
};
});

__def("engine/hudmap-config.js", function (module, exports, require, __dirname, Buffer) {
'use strict';

// 模块化地图（房间配件 roomParts + 多套房子 houses）的服务端解析。
// 前端主流程会把已按上下文拼好的扁平 homeMapConfig 传进来；这里是兜底：
// 没传或直接读到控件里存的模块化 JSON 时，按默认房子（或 contextText / fallbackHouseId）拼成扁平结构。

function parseRaw(raw) {
    if (!raw) return null;
    try {
        const obj = typeof raw === 'string' ? JSON.parse(raw) : raw;
        return (obj && typeof obj === 'object') ? obj : null;
    } catch (_) {
        return null;
    }
}

function textList(v) {
    if (Array.isArray(v)) return v.map(x => String(x == null ? '' : x).trim()).filter(Boolean);
    return String(v == null ? '' : v).split(/[,，、;；\r\n]+/).map(x => x.trim()).filter(Boolean);
}

function pickHouseByText(houses, text) {
    const s = String(text || '');
    if (!s.trim()) return '';
    const lower = s.toLowerCase();
    let bestId = '', bestPos = -1, bestLen = 0;
    for (const h of (Array.isArray(houses) ? houses : [])) {
        if (!h || !h.id) continue;
        const terms = new Set([h.name, ...(Array.isArray(h.keywords) ? h.keywords : []), h.id]
            .map(x => String(x == null ? '' : x).trim()).filter(Boolean));
        for (const term of terms) {
            const t = term.toLowerCase();
            if (!t) continue;
            if (t.length < 2 && !(Array.isArray(h.keywords) && h.keywords.includes(term))) continue;
            const idx = lower.lastIndexOf(t);
            if (idx > bestPos || (idx === bestPos && idx >= 0 && term.length > bestLen)) {
                bestId = h.id; bestPos = idx; bestLen = term.length;
            }
        }
    }
    return bestPos >= 0 ? bestId : '';
}

function resolveObject(obj, opts) {
    if (!obj || typeof obj !== 'object') return null;
    if (!Array.isArray(obj.houses) || !obj.houses.length) return obj;
    // 前端已经按上下文拼好的扁平配置（带 activeHouseId 且 rooms 是当前生效房子）：直接使用，别又按默认房子重拼
    if (Array.isArray(obj.rooms) && obj.rooms.length && obj.activeHouseId
        && obj.houses.some(h => h && String(h.id) === String(obj.activeHouseId))) {
        return obj;
    }
    const roomParts = Array.isArray(obj.roomParts) ? obj.roomParts : [];
    const partMap = new Map(roomParts.filter(p => p && p.id).map(p => [String(p.id), p]));
    const houses = obj.houses.filter(h => h && typeof h === 'object');
    if (!houses.length) return obj;
    const ctxText = opts && opts.contextText != null ? String(opts.contextText) : '';
    const fallbackId = opts && opts.fallbackHouseId ? String(opts.fallbackHouseId) : '';
    const picked = pickHouseByText(houses, ctxText);
    const defaultHouse = houses.find(h => h.default) || houses[0];
    const house = houses.find(h => String(h.id) === picked)
        || (fallbackId ? houses.find(h => String(h.id) === fallbackId) : null)
        || defaultHouse;
    const usedIds = new Set();
    const rooms = (Array.isArray(house.rooms) ? house.rooms : []).map((pl, i) => {
        if (!pl || typeof pl !== 'object') return null;
        const part = partMap.get(String(pl.part || '')) || {};
        let id = String(pl.id || pl.part || part.id || `room_${i + 1}`).trim() || `room_${i + 1}`;
        if (usedIds.has(id)) { let n = 2; while (usedIds.has(`${id}_${n}`)) n++; id = `${id}_${n}`; }
        usedIds.add(id);
        const r = {
            id,
            name: String(pl.name || part.name || id),
            scene: String(part.scene || pl.scene || ''),
            privacy: String(part.privacy || pl.privacy || 'open'),
            privacyLabel: String(part.privacyLabel != null ? part.privacyLabel : (pl.privacyLabel || '')),
            keywords: Array.isArray(part.keywords) && part.keywords.length ? part.keywords : (Array.isArray(pl.keywords) ? pl.keywords : []),
            peek: String(part.peek != null && part.peek !== '' ? part.peek : (pl.peek || '')),
            sound: String(part.sound != null && part.sound !== '' ? part.sound : (pl.sound || '')),
            light: ['on', 'dim', 'off'].includes(String(pl.light || '')) ? String(pl.light) : 'on',
        };
        for (const k of ['x', 'y', 'w', 'h', 'floor', 'x3d', 'y3d']) {
            if (pl[k] != null && Number.isFinite(Number(pl[k]))) r[k] = Number(pl[k]);
        }
        return r;
    }).filter(Boolean);
    if (!rooms.length) return obj;
    const roomSet = new Set(rooms.map(r => r.id));
    let doors = Array.isArray(house.doors) ? house.doors.filter(d => d && d.a && d.b) : [];
    if (!doors.length && house.autoDoors) {
        // 简化自动门：按房间顺序首尾相连（前端保存前会自动排版并生成更准确的门）
        doors = [];
        for (let i = 1; i < rooms.length; i++) {
            doors.push({ id: `auto_door_${i}`, a: rooms[i - 1].id, b: rooms[i].id, state: 'closed', label: '' });
        }
    }
    const emitters = (Array.isArray(house.emitters) && house.emitters.length
        ? house.emitters
        : (Array.isArray(obj.emitters) ? obj.emitters : [])).filter(e => e && e.room && roomSet.has(String(e.room)));
    return {
        ...obj,
        title: String(house.name || obj.title || ''),
        subtitle: String(house.subtitle != null ? house.subtitle : (obj.subtitle || '')),
        activeHouseId: house.id,
        activeHouseName: house.name,
        rooms,
        doors,
        peepPoints: Array.isArray(house.peepPoints) ? house.peepPoints : [],
        occluders: Array.isArray(house.occluders) ? house.occluders : [],
        emitters,
    };
}

function resolveMapConfig(raw, opts) {
    const obj = parseRaw(raw);
    if (!obj) return null;
    return resolveObject(obj, opts);
}

function mapRoomNames(raw, opts) {
    const obj = resolveMapConfig(raw, opts);
    if (!obj || !Array.isArray(obj.rooms)) return [];
    const out = [];
    for (const r of obj.rooms) {
        const name = String(r && (r.name || r.id) || '').trim();
        if (name && !out.includes(name)) out.push(name);
    }
    return out;
}

module.exports = { parseRaw, resolveObject, resolveMapConfig, mapRoomNames, pickHouseByText, textList };
});

__def("engine/llmlog.js", function (module, exports, require, __dirname, Buffer) {
'use strict';
// 大模型请求日志：每次静默生成（主持人回合 / 开场 / 世界生成 / 润色）发给模型的最终消息 + 模型返回 + 估算 tokens。
// 按聊天分开存在 data/llm-logs/<chatId>.json，最多保留最近 MAX_ENTRIES 条；不写进酒馆聊天记录，也不进 state 主存档。
const fs = require('node:fs');
const path = require('node:path');
const { DATA_DIR, safeChatId } = require('./state');
const storage = require('./storage');

const DIR = path.join(DATA_DIR, 'llm-logs');
const MAX_ENTRIES = 40;
const MAX_TEXT = 80000; // 单条消息 / 返回文本最多保存这么多字，防止极端情况把文件撑爆

function fileFor(chatId) {
    const safe = safeChatId(chatId);
    if (!safe) return null;
    return path.join(DIR, `${safe}.json`);
}

function truncate(s, max = MAX_TEXT) {
    const str = String(s == null ? '' : s);
    return str.length > max ? `${str.slice(0, max)}\n…（后面还有 ${str.length - max} 字，已截断）` : str;
}

function load(chatId) {
    const f = fileFor(chatId);
    if (!f || !fs.existsSync(f)) return { chatId, entries: [] };
    try {
        const raw = JSON.parse(fs.readFileSync(f, 'utf8'));
        return { chatId, entries: Array.isArray(raw.entries) ? raw.entries : [] };
    } catch (err) {
        console.warn('[marinara-engine] llm log load failed', err && err.message);
        return { chatId, entries: [] };
    }
}

function save(chatId, data) {
    const f = fileFor(chatId);
    if (!f) return false;
    try {
        storage.writeJsonAtomic(f, data, { pretty: false });
        return true;
    } catch (err) {
        console.error('[marinara-engine] llm log save failed', err && err.message);
        return false;
    }
}

function append(chatId, entry) {
    const f = fileFor(chatId);
    if (!f) return null;
    const data = load(chatId);
    const e = Object.assign({
        id: `llm-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        ts: new Date().toISOString(),
    }, entry || {});
    if (e.responseText != null) e.responseText = truncate(e.responseText);
    if (e.request && Array.isArray(e.request.messages)) {
        e.request.messages = e.request.messages.map(m => ({
            role: String((m && m.role) || ''),
            content: truncate(m && m.content),
        }));
    }
    data.entries.push(e);
    while (data.entries.length > MAX_ENTRIES) data.entries.shift();
    if (!save(chatId, data)) return null;
    return { id: e.id, count: data.entries.length };
}

function list(chatId) {
    return load(chatId).entries;
}

function clear(chatId) {
    return save(chatId, { chatId, entries: [] });
}

module.exports = { DIR, MAX_ENTRIES, append, list, clear };
});

__def("engine/migrations.js", function (module, exports, require, __dirname, Buffer) {
'use strict';

// 存档（state）版本迁移链。
// 读取旧存档时按版本逐级升级：每个迁移器只负责把一个旧版本推进到对应版本，输入/输出都是普通对象。
// 规则：迁移器必须幂等（重复执行结果一致）、不得删除用户已有字段，只做补齐与格式规整。

const CURRENT_VERSION = 3;

const MIGRATIONS = [
    {
        version: 2,
        title: 'v1 → v2：补齐早期存档的 heat / rating 默认值，规整检查点数组',
        up(raw) {
            if (!raw.world || typeof raw.world !== 'object') raw.world = {};
            // 旧存档没有 heat 字段（当年默认写成 SFW）；统一迁移到成人向默认值，与 defaultState 保持一致。
            if (raw.world.heat == null) {
                raw.world.heat = 'adult';
                raw.world.rating = 'nsfw';
            }
            if (!Array.isArray(raw.checkpoints)) raw.checkpoints = [];
            return raw;
        },
    },
    {
        version: 3,
        title: 'v2 → v3：修复被旧版服务端退化成 counter 的事件规则 / 家庭户型图等 HUD 控件，并合并重复空壳规则',
        up(raw) {
            if (!raw.hud || typeof raw.hud !== 'object') raw.hud = {};
            if (!Array.isArray(raw.hud.widgets)) raw.hud.widgets = [];
            try {
                const hud = require('./hud');
                const fixed = hud.normalizeLegacyWidgetTypes(raw.hud.widgets);
                raw.hud.widgets = fixed.widgets;
            } catch (_) { /* 保留原始控件，交给上层兜底 */ }
            return raw;
        },
    },
];

/** 读取存档里记录的版本号；没写或非法时视为最早的 v1（旧存档都没有 v 字段以外的信息） */
function versionOf(raw) {
    const v = Number(raw && raw.v);
    return Number.isFinite(v) && v >= 1 ? Math.floor(v) : 1;
}

/**
 * 执行迁移链。
 * 返回 { state, from, to, changed, applied }：
 *   from    存档原版本
 *   applied 本次实际执行过的迁移器版本号列表
 *   changed 是否有升级发生（用于决定要不要落盘）
 * 版本号高于当前（来自更新版本的存档）时不降级、不改动内容。
 */
function migrateState(raw) {
    if (!raw || typeof raw !== 'object') {
        return { state: raw, from: 0, to: CURRENT_VERSION, changed: false, applied: [] };
    }
    const from = versionOf(raw);
    if (from >= CURRENT_VERSION) {
        return { state: raw, from, to: CURRENT_VERSION, changed: false, applied: [] };
    }
    const state = JSON.parse(JSON.stringify(raw));
    const applied = [];
    for (const m of MIGRATIONS) {
        if (from < m.version) {
            const next = m.up(state);
            if (next && typeof next === 'object') Object.assign(state, next);
            applied.push(m.version);
        }
    }
    state.v = CURRENT_VERSION;
    return { state, from, to: CURRENT_VERSION, changed: applied.length > 0, applied };
}

module.exports = { CURRENT_VERSION, MIGRATIONS, versionOf, migrateState };
});

__def("engine/movement.js", function (module, exports, require, __dirname, Buffer) {
'use strict';

// 回合移动记录：主持模式里模型常在正文中途写「走进厨房」「晃回客厅」，但只在结尾写一条 [char]，
// 导致 HUD 地图只看到回合末位置、看不到本回合中间的移动路径。
// 这里按户型图的房间名/关键词 + 常见位移动词，从原始回复里确定性提取移动轨迹；
// 再与回合结束后的实际站位对账，保证地图最终位置与移动记录一致。

const perception = require('./perception');

const norm = s => String(s == null ? '' : s).trim().toLowerCase();
const MAX_MOVES = 16;

// 人物称呼/亲属词不能当成房间关键词，否则「妈妈回来了」会被误判成移动。
const NON_ROOM_TERMS = new Set([
    '我的', '自己', '自己房间', '自己的房间', '家里', '家人', '父母', '爸妈', '爸爸', '妈妈', '母亲', '父亲',
    '儿子', '女儿', '峰儿', '你', '我', '他', '她', '他们', '她们', '大家',
]);

// 只匹配明确的位移动词；不再用裸「进 / 去 / 回」做全句匹配（「跟进去」「进行」会大量误判）。
const MOVE_VERB_RE = /(走进来?|走进|进来|进了|进到|跨进|迈进|踏进|走到|走向|走去|去了|回到|回了|晃回|晃到|退到|退回|退进|来到|走过来|过来|冲向|跑进|跑回|逃回|溜回|溜进|上楼|下楼)/;
const BARE_MOVE_RE = /[进去回]/g;
const DEICTIC_IN_RE = /(进来|走进来|进到|进了|走进|跨进|迈进|踏进|走过来|过来|来到)/;
const CLAUSE_SPLIT_RE = /[，,。；;！!？?\n]/;
// 引号内是角色台词，不是动作叙述；其中的「进去 / 去 / 回」不能当作位移。
const QUOTED_RE = /"(?:[^"\\]|\\.)*"|“[^”]*”|「[^」]*」|『[^』]*』|‘[^’]*’|'[^']*'/g;

function stripQuoted(s) {
    return String(s || '').replace(QUOTED_RE, ' ');
}

function findMoveVerb(clause, roomTerms) {
    const m = MOVE_VERB_RE.exec(clause);
    if (m) return { index: m.index };
    BARE_MOVE_RE.lastIndex = 0;
    let b;
    while ((b = BARE_MOVE_RE.exec(clause))) {
        const rest = clause.slice(b.index + 1).trimStart();
        if (roomTerms.some(rt => rest.startsWith(rt.term))) return { index: b.index };
    }
    return null;
}

function personAliases(name) {
    const full = String(name || '').trim();
    const out = new Set();
    if (!full || full.length < 2 || full.length > 24) return out;
    out.add(full);
    // 中文姓名只保留名字（王建国 → 建国、王秀兰 → 秀兰）
    if (full.length >= 3 && /^[\u4e00-\u9fa5]+$/.test(full)) out.add(full.slice(1));
    return out;
}

function buildPeople(state, cfg) {
    const people = perception.collectOccupants(state, cfg);
    const aliasToName = new Map();
    const canonical = new Map();
    for (const p of people) {
        const name = String(p.name || '').trim();
        if (!name) continue;
        canonical.set(norm(name), name);
        for (const a of personAliases(name)) aliasToName.set(norm(a), name);
    }
    if (state && state.playerName) {
        const pn = String(state.playerName).trim();
        if (pn) canonical.set(norm(pn), pn);
        for (const a of personAliases(pn)) aliasToName.set(norm(a), pn);
    }
    for (const c of ((state.hud && state.hud.chars) || [])) {
        const name = String((c && c.name) || '').trim();
        if (!name) continue;
        canonical.set(norm(name), name);
        for (const a of personAliases(name)) aliasToName.set(norm(a), name);
    }
    for (const n of ((state.world && state.world.npcs) || [])) {
        const name = String((n && n.name) || '').trim();
        if (!name) continue;
        canonical.set(norm(name), name);
        for (const a of personAliases(name)) aliasToName.set(norm(a), name);
    }
    for (const m of ((state.roster && state.roster.members) || [])) {
        const name = String((m && m.name) || '').trim();
        if (!name) continue;
        canonical.set(norm(name), name);
        for (const a of personAliases(name)) aliasToName.set(norm(a), name);
    }
    const aliasList = Array.from(aliasToName.keys()).sort((a, b) => b.length - a.length);
    return { people, aliasToName, canonical, aliasList };
}

function buildRoomTerms(cfg) {
    const terms = [];
    for (const r of (cfg && cfg.rooms) || []) {
        const candidates = [r.name, ...(r.keywords || [])];
        for (const raw of candidates) {
            const term = norm(raw);
            if (!term || term.length < 2 || NON_ROOM_TERMS.has(term)) continue;
            if (terms.some(t => t.term === term)) continue;
            terms.push({ term, room: r });
        }
    }
    terms.sort((a, b) => b.term.length - a.term.length);
    return terms;
}

function parseSpeakerLine(line) {
    const s = String(line || '').trim();
    if (!s) return null;
    if (/^\[[^\]]+\]\s*$/.test(s)) return null;
    let m = /^\[([^\[\]\n]{1,24})\]\s*\[([^\]]+)\](?:\s*\[([^\]]+)\])?\s*[:：]\s*([\s\S]*)$/.exec(s);
    if (m) return { speaker: m[1].trim(), content: m[4] };
    m = /^([^\s\[\]:：]{1,24})\s*[:：]\s*\[([^\]]+)\](?:\s*\[([^\]]+)\])?\s*[:：]?\s*([\s\S]*)$/.exec(s);
    if (m) return { speaker: m[1].trim(), content: m[4] };
    m = /^([^\s\[\]:：]{1,24})\s*\[([^\]]+)\](?:\s*\[([^\]]+)\])?\s*[:：]\s*([\s\S]*)$/.exec(s);
    if (m) return { speaker: m[1].trim(), content: m[4] };
    m = /^([^\s\[\]:：]{2,12})\s*[:：]\s*([\s\S]*)$/.exec(s);
    if (m) return { speaker: m[1].trim(), content: m[2] };
    return { speaker: '', content: s };
}

function findAliasesInClause(clause, aliasList) {
    const low = clause.toLowerCase();
    const hits = [];
    const covered = [];
    for (const alias of aliasList) {
        let from = 0;
        while (from <= low.length) {
            const idx = low.indexOf(alias, from);
            if (idx < 0) break;
            const end = idx + alias.length;
            const overlaps = covered.some(([a, b]) => idx < b && end > a);
            if (!overlaps) {
                hits.push({ alias, idx, end });
                covered.push([idx, end]);
            }
            from = end;
        }
    }
    hits.sort((a, b) => a.idx - b.idx || b.alias.length - a.alias.length);
    return hits;
}

function pickSubject(clause, verbIdx, speakerName, peopleInfo) {
    const hits = findAliasesInClause(clause, peopleInfo.aliasList);
    if (hits.length) {
        const before = hits.filter(h => h.idx <= verbIdx);
        const chosen = before.length ? before[before.length - 1] : hits[0];
        return peopleInfo.aliasToName.get(norm(chosen.alias)) || '';
    }
    if (speakerName) {
        const key = norm(speakerName);
        return peopleInfo.canonical.get(key) || peopleInfo.aliasToName.get(key) || '';
    }
    return '';
}

function findTargetRoom(clause, verbIdx, roomTerms, sceneRoom) {
    const low = clause.toLowerCase();
    let bestAfter = null;
    let bestAfterStart = Infinity;
    let bestAfterLen = 0;
    for (const rt of roomTerms) {
        let from = 0;
        while (from <= low.length) {
            const idx = low.indexOf(rt.term, from);
            if (idx < 0) break;
            const end = idx + rt.term.length;
            if (idx >= verbIdx) {
                if (idx < bestAfterStart || (idx === bestAfterStart && rt.term.length > bestAfterLen)) {
                    bestAfter = rt.room;
                    bestAfterStart = idx;
                    bestAfterLen = rt.term.length;
                }
            }
            from = end;
        }
    }
    if (bestAfter) return bestAfter;
    if (DEICTIC_IN_RE.test(clause)) return sceneRoom || null;
    return null;
}

function recordMoveFromClause(clause, speakerName, currentRooms, ctx) {
    const verb = findMoveVerb(clause, ctx.roomTerms);
    if (!verb) return;
    const verbIdx = verb.index;
    const who = pickSubject(clause, verbIdx, speakerName, ctx.peopleInfo);
    if (!who) return;
    const target = findTargetRoom(clause, verbIdx, ctx.roomTerms, ctx.sceneRoom);
    if (!target) return;
    const current = currentRooms.get(norm(who)) || '';
    if (target.id === current) return;
    const fromRoom = ctx.roomById.get(current) || null;
    ctx.moves.push({
        who,
        fromRoom: current,
        toRoom: target.id,
        fromName: fromRoom ? fromRoom.name : '',
        toName: target.name,
        source: 'narration',
    });
    currentRooms.set(norm(who), target.id);
}

/**
 * 从本回合原始回复提取移动路径，并以回合结束时的 state 站位对账。
 * 返回 state.turnMoves 数组（也会写入 state.turnMoves）。
 */
function inferTurnMoves(state, mapCfgRaw, rawText, preState) {
    if (!state) return [];
    const cfg = perception.parseConfig(mapCfgRaw);
    if (!cfg || !Array.isArray(cfg.rooms) || !cfg.rooms.length) {
        state.turnMoves = [];
        return [];
    }
    const roomById = new Map(cfg.rooms.map(r => [String(r.id), r]));
    const peopleInfo = buildPeople(state, cfg);
    const roomTerms = buildRoomTerms(cfg);
    const prePeople = preState ? perception.collectOccupants(preState, cfg) : [];
    const currentRooms = new Map();
    for (const p of prePeople) if (p.room) currentRooms.set(norm(p.name), p.room);
    for (const p of peopleInfo.people) {
        if (p.room && !currentRooms.has(norm(p.name))) currentRooms.set(norm(p.name), p.room);
    }

    // 当前场景房间：优先本回合结尾的 [time location] / 实际地点，其次 [char] 位置。
    const postSceneLocation = String((state.active && (state.active.location || state.active.whereYouAre)) || '').trim();
    let sceneRoom = perception.matchRoom(cfg, postSceneLocation);
    if (!sceneRoom) {
        const m = /\[time\b[^\]]*location\s*=\s*["“']([^"”']+)["”']/i.exec(String(rawText || ''));
        if (m) sceneRoom = perception.matchRoom(cfg, m[1]);
    }

    const ctx = { peopleInfo, roomTerms, sceneRoom, roomById, moves: [] };
    const lines = String(rawText || '').split(/\r?\n/);
    for (const line of lines) {
        const parsed = parseSpeakerLine(line);
        if (!parsed || !parsed.content) continue;
        const speakerName = parsed.speaker;
        const actionContent = stripQuoted(parsed.content);
        const clauses = actionContent.split(CLAUSE_SPLIT_RE);
        for (const clause of clauses) {
            if (!clause) continue;
            recordMoveFromClause(clause.trim(), speakerName, currentRooms, ctx);
            if (ctx.moves.length >= MAX_MOVES) break;
        }
        if (ctx.moves.length >= MAX_MOVES) break;
    }

    // 与最终实际站位对账：如果模型没写中间移动标签，至少补上「回合前 → 回合后」的净移动。
    const finalPeople = perception.collectOccupants(state, cfg);
    for (const p of finalPeople) {
        if (!p.room) continue;
        const key = norm(p.name);
        const cur = currentRooms.get(key) || '';
        if (cur === p.room) continue;
        const fromRoom = roomById.get(cur) || null;
        const toRoom = roomById.get(p.room) || null;
        if (fromRoom || toRoom) {
            ctx.moves.push({
                who: String(p.name),
                fromRoom: cur,
                toRoom: p.room,
                fromName: fromRoom ? fromRoom.name : '',
                toName: toRoom ? toRoom.name : '',
                source: 'state',
            });
        }
        currentRooms.set(key, p.room);
        if (ctx.moves.length >= MAX_MOVES) break;
    }

    state.turnMoves = ctx.moves.slice(0, MAX_MOVES);
    return state.turnMoves;
}

function formatMoves(moves) {
    if (!Array.isArray(moves) || !moves.length) return '';
    const byWho = new Map();
    for (const m of moves) {
        if (!m || !m.who) continue;
        if (!byWho.has(m.who)) byWho.set(m.who, []);
        byWho.get(m.who).push(m);
    }
    const parts = [];
    for (const [who, list] of byWho.entries()) {
        const start = list[0].fromName || list[0].fromRoom || '未知';
        const steps = list.map(m => m.toName || m.toRoom || '未知');
        parts.push(`${who} ${[start, ...steps].join('→')}`);
    }
    return parts.join(' · ');
}

module.exports = { inferTurnMoves, formatMoves };
});

__def("engine/ntr.js", function (module, exports, require, __dirname, Buffer) {
'use strict';

// NTR 情景插件（已并入主持 + 地图系统）
// 唯一数据源：当前游戏 state（角色、位置、户型感知、酒馆历史） + 本 HUD 控件的 config。
// 不再维护独立账号本 / 独立视角 / 独立历史过滤 / localStorage 状态。

const STAGE_ORDER = ['hidden', 'hinted', 'glimpse', 'suspected', 'confront'];
const STAGE_NAMES = {
    hidden: '完全隐蔽',
    hinted: '已有风声',
    glimpse: '惊鸿一瞥',
    suspected: '起疑',
    confront: '对质',
};
const STAGE_ALIASES = {
    hidden: 'hidden', '隐蔽': 'hidden', '完全隐蔽': 'hidden', '隐秘': 'hidden',
    hinted: 'hinted', '风声': 'hinted', '已有风声': 'hinted', '暗示': 'hinted',
    glimpse: 'glimpse', '惊鸿一瞥': 'glimpse', '瞥见': 'glimpse',
    suspected: 'suspected', '起疑': 'suspected', '怀疑': 'suspected',
    confront: 'confront', '对质': 'confront', '摊牌': 'confront',
};
const STAT_KEYS = ['suspicion', 'tension', 'composure'];
const STAT_LABELS = { suspicion: '起疑', tension: '忍耐', composure: '克制' };

const LEGACY_PROMPT_PREFIX = 'NTR 模拟控件：按当前视角过滤发给模型的历史';

const DEFAULT_PROMPT = 'NTR 情景规则：围绕「观察者被蒙在鼓里」的隐秘关系线来演。观察者只知道自己在场看见 / 听见的部分；隐秘双方的互动、位置与漏音按户型声学自动处理，不要替任何角色补全他不知道的真相。重点写隐秘方的紧张、克制、试探，以及观察者的怀疑、察觉与逼近；用 [ntr: stat / stage] 同步数值与阶段变化，不要把这些标签写进正文。';
const DEFAULT_TAG_GUIDE = [
    '- [ntr: stat, who=角色名, key=suspicion, delta=+8] —— 改观察者的起疑（0~100）；key 可选 suspicion / tension / composure；delta 可正可负，也可以用 value= 直接设值。',
    '- [ntr: stat, who=角色名, key=tension, delta=+5] —— 改隐秘方的忍耐 / 克制（0~100）。',
    '- [ntr: stage, name=hinted] —— 推进阶段：hidden（完全隐蔽）/ hinted（已有风声）/ glimpse（惊鸿一瞥）/ suspected（起疑）/ confront（对质）。',
    '- 位置请用 [char: who="角色名", location="房间名"]；本插件不再记录独立账本 / 独立视角。',
].join('\n');

function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }
function num(v, d = 0) { const n = Number(v); return Number.isFinite(n) ? n : d; }

function collectNames(state) {
    const out = [];
    const push = n => {
        const s = String(n == null ? '' : n).trim();
        if (s && !out.includes(s)) out.push(s);
    };
    push(state && state.playerName);
    for (const c of ((state && state.hud && state.hud.chars) || [])) push(c && c.name);
    for (const m of ((state && state.roster && state.roster.members) || [])) push(m && m.name);
    for (const n of ((state && state.world && state.world.npcs) || [])) push(n && n.name);
    for (const p of ((state && state.party) || [])) push(p && p.name);
    return out;
}

// 观察者：配置优先 → world.npcs 里的 antagonist（反派 / 丈夫类角色）→ 除玩家外第一个角色。
// 隐秘双方：配置优先 → A 默认玩家，B 默认除观察者 / A 外第一个登场角色。
function resolveRoles(state, cfg = {}) {
    const names = collectNames(state);
    const has = n => !!n && names.includes(n);
    const player = String((state && state.playerName) || '').trim();
    const npcs = (state && state.world && Array.isArray(state.world.npcs)) ? state.world.npcs : [];
    const antagonist = ((npcs.find(n => n && n.role === 'antagonist') || {}).name || '').trim();

    let observer = has(cfg.observer) ? String(cfg.observer).trim() : '';
    if (!observer && antagonist && antagonist !== player && has(antagonist)) observer = antagonist;
    if (!observer) observer = names.find(n => n !== player) || '';

    let pairA = has(cfg.pairA) && String(cfg.pairA).trim() !== observer ? String(cfg.pairA).trim() : '';
    let pairB = has(cfg.pairB) && String(cfg.pairB).trim() !== observer && String(cfg.pairB).trim() !== pairA ? String(cfg.pairB).trim() : '';
    if (!pairA) pairA = (player && player !== observer) ? player : (names.find(n => n !== observer && n !== pairB) || '');
    if (!pairB) {
        const hudNames = ((state && state.hud && state.hud.chars) || []).map(c => c && c.name);
        pairB = hudNames.find(n => n && n !== observer && n !== pairA && n !== player)
            || ((state && state.roster && state.roster.members) || []).map(m => m && m.name).find(n => n && n !== observer && n !== pairA && n !== player)
            || names.find(n => n !== observer && n !== pairA && n !== player)
            || names.find(n => n !== observer && n !== pairA)
            || '';
    }
    return { observer, pairA, pairB, player, names };
}

function defaultStatsFor(roles) {
    const stats = {};
    if (roles.observer) stats[roles.observer] = { suspicion: 12 };
    if (roles.pairA) stats[roles.pairA] = { tension: 50, composure: 60 };
    if (roles.pairB) stats[roles.pairB] = { tension: 40, composure: 70 };
    return stats;
}

function normalizeStats(rawStats, roles) {
    const out = {};
    if (rawStats && typeof rawStats === 'object' && !Array.isArray(rawStats)) {
        for (const [who, vals] of Object.entries(rawStats).slice(0, 30)) {
            if (!who || !vals || typeof vals !== 'object') continue;
            const item = {};
            for (const key of STAT_KEYS) {
                if (vals[key] !== undefined && Number.isFinite(Number(vals[key]))) item[key] = clamp(Math.round(Number(vals[key])), 0, 100);
            }
            if (Object.keys(item).length) out[String(who).slice(0, 60)] = item;
        }
    }
    const defaults = defaultStatsFor(roles);
    for (const [who, vals] of Object.entries(defaults)) {
        out[who] = Object.assign({}, vals, out[who] || {});
    }
    return out;
}

function normalizeConfig(raw, state) {
    const src = (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
    const roles = resolveRoles(state, src);
    const stageKey = STAGE_ALIASES[String(src.stage || '').trim().toLowerCase()] || 'hidden';
    return {
        version: 2,
        stage: stageKey,
        observer: src.observer && roles.names.includes(String(src.observer).trim()) ? String(src.observer).trim() : '',
        pairA: src.pairA && roles.names.includes(String(src.pairA).trim()) ? String(src.pairA).trim() : '',
        pairB: src.pairB && roles.names.includes(String(src.pairB).trim()) ? String(src.pairB).trim() : '',
        suspicionThreshold: clamp(Math.round(num(src.suspicionThreshold, 45)), 1, 100),
        tagGuide: String(src.tagGuide == null || src.tagGuide === '' ? DEFAULT_TAG_GUIDE : src.tagGuide).slice(0, 4000),
        stats: normalizeStats(src.stats, roles),
    };
}

function promptTextFor(widget) {
    const p = String((widget && widget.prompt) || '').trim();
    if (!p || p.startsWith(LEGACY_PROMPT_PREFIX)) return DEFAULT_PROMPT;
    return p;
}

function locOf(state, name) {
    const n = String(name || '').trim();
    if (!n) return '';
    const hc = ((state && state.hud && state.hud.chars) || []).find(c => c && String(c.name).trim() === n);
    if (hc && hc.location) return String(hc.location);
    const npc = ((state && state.world && state.world.npcs) || []).find(x => x && String(x.name).trim() === n);
    if (npc && npc.location) return String(npc.location);
    const mem = ((state && state.roleplayMemory && state.roleplayMemory.turns) || []).slice(-1)[0];
    if (mem && mem.charRooms && mem.charRooms[n]) return String(mem.charRooms[n]);
    return '';
}

function statText(cfg, who, keys) {
    const st = (cfg.stats && cfg.stats[who]) || {};
    return keys.filter(k => st[k] != null).map(k => `${STAT_LABELS[k]} ${st[k]}/100`).join('，');
}

function nextHostViewer(state) {
    return String((state && state.active && state.active.nextSpeaker) || '').trim();
}

// 渲染进 HUD 控件提示词（只随归属主持人下发；不再走独立 beforePrompt 钩子）
function renderPrompt(widget, state) {
    const cfg = normalizeConfig(widget && widget.config, state);
    const roles = resolveRoles(state, cfg);
    const next = nextHostViewer(state);
    const lines = [];
    lines.push(`- [${widget.id}] ${widget.icon || '👁'}${widget.label || 'NTR 模拟'} (ntr_sim) = NTR 情景插件（依附主持调度、地图感知与酒馆历史；不维护独立账本 / 独立视角）`);
    const obsBits = [cfg.stats[roles.observer] && statText(cfg, roles.observer, ['suspicion']) || '起疑 0/100'];
    const obsLoc = locOf(state, roles.observer);
    lines.push(`【NTR 情景】阶段：${STAGE_NAMES[cfg.stage]}（${cfg.stage}）`);
    if (roles.observer) lines.push(`观察者：${roles.observer}（${obsBits.join('，')}，起疑阈值 ${cfg.suspicionThreshold}${obsLoc ? `，所在 ${obsLoc}` : ''}）`);
    const pairBits = [];
    if (roles.pairA) {
        const loc = locOf(state, roles.pairA);
        pairBits.push(`${roles.pairA}（${statText(cfg, roles.pairA, ['tension', 'composure']) || '忍耐 0/100，克制 0/100'}${loc ? `，所在 ${loc}` : ''}）`);
    }
    if (roles.pairB) {
        const loc = locOf(state, roles.pairB);
        pairBits.push(`${roles.pairB}（${statText(cfg, roles.pairB, ['tension', 'composure']) || '忍耐 0/100，克制 0/100'}${loc ? `，所在 ${loc}` : ''}）`);
    }
    if (pairBits.length) lines.push(`隐秘双方：${pairBits.join(' ｜ ')}`);
    if (next) {
        const nloc = locOf(state, next);
        const roleHint = next === roles.observer ? '（观察者视角：只能依据自己看到 / 听到的，不要透露隐秘方私下发生的事）'
            : (next === roles.pairA || next === roles.pairB) ? '（隐秘方视角：知道自己的秘密，但不知道观察者此刻掌握多少）' : '';
        lines.push(`本拍接话 / 视角：${next}${nloc ? `（${nloc}）` : ''}${roleHint}`);
    }
    if (state && state.active && state.active.location) lines.push(`玩家当前位置：${state.active.location}`);
    lines.push(`情景提示词：\n${promptTextFor(widget).slice(0, 3000)}`);
    lines.push(`状态同步标签（只更新本控件配置；记录 / 位置以酒馆历史和角色位置标签为准）：\n${cfg.tagGuide}`);
    return lines.join('\n');
}

function applyTag(state, raw) {
    const widgets = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
    const widget = widgets.find(w => w && w.type === 'ntr_sim' && w.enabled !== false);
    if (!widget) return { ok: false, reason: '当前会话没有 NTR 情景控件' };

    const s = String(raw || '');
    const p = {};
    const positional = [];
    // 兼容 key="value" 与 Marinara 逗号写法：stat, who=王建国, key=suspicion, delta=+8
    for (const tok of s.split(/[,，]/).map(x => x.trim()).filter(Boolean)) {
        const m = /^([A-Za-z_][\w-]*)\s*(?::|=)\s*(.*)$/.exec(tok);
        if (!m) { positional.push(tok.replace(/^["'“”]+|["'“”]+$/g, '')); continue; }
        let v = m[2].trim();
        if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
        p[m[1].toLowerCase()] = v;
    }
    const q = /([A-Za-z_][A-Za-z0-9_-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
    let qm;
    while ((qm = q.exec(s)) !== null) p[qm[1].toLowerCase()] = qm[2] !== undefined ? qm[2] : qm[3];
    if (p._raw) positional.push(String(p._raw).trim());

    const action = String(p.action || positional[0] || 'stat').toLowerCase();
    const cfg = normalizeConfig(widget.config, state);
    const roles = resolveRoles(state, cfg);
    const changes = [];

    if (action === 'stage') {
        const rawName = String(p.name || p.stage || positional[1] || '').trim();
        const key = STAGE_ALIASES[rawName.toLowerCase()] || STAGE_ALIASES[rawName];
        if (!key) return { ok: false, reason: `未知的 NTR 阶段：${rawName || '（空）'}` };
        const before = cfg.stage;
        let nextStage = key;
        const obsNow = Number((cfg.stats[roles.observer] || {}).suspicion) || 0;
        if (roles.observer && obsNow >= cfg.suspicionThreshold && STAGE_ORDER.indexOf(nextStage) < STAGE_ORDER.indexOf('suspected')) {
            nextStage = 'suspected';
        }
        cfg.stage = nextStage;
        changes.push(`阶段：${STAGE_NAMES[before] || before} → ${STAGE_NAMES[nextStage] || nextStage}`);
        widget.config = cfg;
        return { ok: true, widget, changes, text: `${widget.label || 'NTR 模拟'}：${changes.join('；')}` };
    }

    if (action === 'stat') {
        const key = String(p.key || '').trim().toLowerCase();
        if (!STAT_KEYS.includes(key)) return { ok: false, reason: `未知的 NTR 数值项：${key || '（空）'}（只支持 suspicion / tension / composure）` };
        const defaultWho = key === 'suspicion' ? roles.observer : (roles.pairA || roles.pairB);
        const who = String(p.who || p.name || positional[1] || defaultWho || '').trim();
        if (!who) return { ok: false, reason: '缺少角色名（who=角色名）' };
        if (roles.names.length && !roles.names.includes(who) && !(cfg.stats && cfg.stats[who])) {
            return { ok: false, reason: `角色「${who}」不在当前登场角色里` };
        }
        const statObj = cfg.stats[who] || (cfg.stats[who] = {});
        const prev = clamp(Math.round(num(statObj[key], 0)), 0, 100);
        let next;
        if (p.value !== undefined) next = Number(p.value);
        else if (p.delta !== undefined) next = prev + Number(String(p.delta).replace(/^＋/, '+'));
        else return { ok: false, reason: '[ntr: stat] 需要 delta= 或 value=' };
        if (!Number.isFinite(next)) return { ok: false, reason: '[ntr: stat] 的 delta / value 不是数字' };
        next = clamp(Math.round(next), 0, 100);
        statObj[key] = next;
        changes.push(`${who} ${STAT_LABELS[key]} ${prev} → ${next}`);
        if (who === roles.observer && key === 'suspicion' && next >= cfg.suspicionThreshold
            && STAGE_ORDER.indexOf(cfg.stage) < STAGE_ORDER.indexOf('suspected')) {
            cfg.stage = 'suspected';
            changes.push(`达到起疑阈值 ${cfg.suspicionThreshold}，阶段自动升为「起疑」`);
        }
        widget.config = cfg;
        return { ok: true, widget, changes, text: `${widget.label || 'NTR 模拟'}：${changes.join('；')}` };
    }

    return { ok: false, reason: 'NTR 情景插件已并入主持 / 地图系统：位置请用 [char: location="房间"]，记录由酒馆历史自动投影；[ntr] 只支持 stat / stage' };
}

function migrateNtrWidgets(state) {
    const widgets = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
    let changed = false;
    for (const w of widgets) {
        if (!w || w.type !== 'ntr_sim') continue;
        const cfg = normalizeConfig(w.config, state);
        if (!w.config || w.config.version !== 2) {
            w.config = cfg;
            changed = true;
        }
        if (!w.prompt || String(w.prompt).trim().startsWith(LEGACY_PROMPT_PREFIX)) {
            w.prompt = DEFAULT_PROMPT;
            changed = true;
        }
        if (!w.custom) { w.custom = true; w.kind = 'custom'; changed = true; }
    }
    return changed;
}

module.exports = {
    STAGE_ORDER,
    STAGE_NAMES,
    STAT_KEYS,
    STAT_LABELS,
    DEFAULT_PROMPT,
    DEFAULT_TAG_GUIDE,
    LEGACY_PROMPT_PREFIX,
    normalizeConfig,
    resolveRoles,
    defaultStatsFor,
    renderPrompt,
    applyTag,
    migrateNtrWidgets,
    locOf,
};
});

__def("engine/perception.js", function (module, exports, require, __dirname, Buffer) {
'use strict';

// 户型物理感知（扮演模式）：
// 地图是前端 HUD 控件里的 homeMapConfig JSON（房间 / 门 / 遮挡物 / 窥视点 / 漏音）。
// 服务端只做确定性计算：
//   1) 谁在哪、哪个角色能看到谁（看到哪些部位）、能听到什么（按听清度漏字）；
//   2) 历史上下文按「能否听到」隔离：听不清的对话用 □ 遮掉，听不到的只剩模糊动静；
//   3) 每个角色只能依据自己的感知行动，不能从全知上下文里知道别人的私聊。

const path = require('path');
const stageModel = require('./stage.js');
const hudmapConfig = require('./hudmap-config.js');
let promptPresets = null;
try { promptPresets = require('./prompt-presets'); } catch (_) { /* 单测时允许没有预设文件 */ }

const DEFAULT_HEAR_CLARITY = {
    open: 0.85,
    ajar: 0.62,
    half: 0.5,
    closed: 0.16,
    locked: 0.05,
    wall: 0.1,
    same: 0.96,
};
const DOOR_CLARITY = { open: 0.85, ajar: 0.62, half: 0.5, closed: 0.16, locked: 0.05 };

// 同房间说话方式的基础清晰度（只影响同房对话；跨房间门 / 墙 / 窥视点逻辑保持现状）
const DEFAULT_SPEECH = { normal: 0.96, soft: 0.70, whisper: 0.45, closeWhisper: 0.78, shout: 1.0 };
const DEFAULT_SPEECH_KEYWORDS = {
    whisper: ['耳语', '气声', '贴耳', '咬着耳朵', '悄声'],
    soft: ['低声', '小声', '轻声', '压低', '低语', '悄悄', '轻嗓'],
    shout: ['大声', '喊', '吼', '尖叫', '嚷', '高喊', '嗓门', '高声'],
};
const DEFAULT_EMITTER = { id: 'tv_living', room: 'living', name: '电视', kind: 'tv', on: false, volume: 0.6, mask: 0.5 };
const OCC_LEVEL_RANK = { full: 0, partial: 1, blurred: 2, silhouette: 3, none: 4 };
const OCC_LEVEL_LABEL = { full: '清楚可见', partial: '只看得到局部', blurred: '隔着模糊遮挡', silhouette: '只有模糊剪影', none: '看不见' };
const OCC_DEFAULT_BY_ID = {
    occ_bed: { kind: 'blanket', level: 'partial', visClarity: 0.45, partsVisible: ['头部', '肩膀'], partsHidden: ['胸部以下'], text: '床上的毛毯盖到胸口，只露出头和肩，身体以下被毛毯和床沿挡住' },
    occ_sofa: { kind: 'sofa', level: 'partial', visClarity: 0.5, partsVisible: ['头部', '肩膀'], partsHidden: ['腰部以下', '手部'], text: '沙发靠背挡住腰部以下，只露出头和肩膀' },
    occ_bath_glass: { kind: 'glass', level: 'blurred', visClarity: 0.25, partsVisible: ['轮廓', '姿态'], partsHidden: ['五官', '表情', '细节'], text: '隔着磨砂玻璃只能看到模糊的轮廓和移动的色块，看不清脸和具体动作' },
    occ_desk: { kind: 'furniture', level: 'partial', visClarity: 0.55, partsVisible: ['头部', '上半身'], partsHidden: ['桌下', '腿部'], text: '书桌挡住桌下的腿和身体，只露出上半身' },
    occ_counter: { kind: 'furniture', level: 'partial', visClarity: 0.5, partsVisible: ['头部', '肩膀'], partsHidden: ['腰部以下'], text: '灶台台面挡住腰部以下，只露出头和肩' },
    occ_rack: { kind: 'furniture', level: 'partial', visClarity: 0.35, partsVisible: ['头部'], partsHidden: ['头部以下'], text: '晾衣架和衣物挡住头部以下，只露出头' },
    occ_car: { kind: 'furniture', level: 'partial', visClarity: 0.5, partsVisible: ['头部', '上半身'], partsHidden: ['腰部以下'], text: '车体挡住车门旁的人下半身' },
    occ_wardrobe: { kind: 'furniture', level: 'partial', visClarity: 0.45, partsVisible: ['半身'], partsHidden: ['另一半身体'], text: '衣柜门只留出半个身位，只看到半个身子' },
};

function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
function normClarity(v, d) { return Number.isFinite(Number(v)) ? clamp(Number(v), 0, 1) : d; }

function parseConfig(raw) {
    if (!raw) return null;
    try {
        const obj = hudmapConfig.resolveMapConfig(raw);
        if (!obj || !Array.isArray(obj.rooms) || !obj.rooms.length) return null;
        const rooms = obj.rooms.filter(r => r && r.name).map((r, i) => ({
            id: String(r.id || `room_${i + 1}`),
            scene: String(r.scene || r.id || ''),
            name: String(r.name),
            keywords: Array.isArray(r.keywords) ? r.keywords.map(String) : [],
            privacy: String(r.privacy || 'open'),
            peek: String(r.peek || ''),
            sound: String(r.sound || ''),
            light: ['on', 'dim', 'off'].includes(String(r.light || '')) ? String(r.light) : 'on',
        }));
        if (!rooms.length) return null;
        const doors = Array.isArray(obj.doors) ? obj.doors.filter(d => d && d.a && d.b).map((d, i) => ({
            id: String(d.id || `door_${i + 1}`),
            a: String(d.a),
            b: String(d.b),
            state: ['open', 'ajar', 'half', 'closed', 'locked'].includes(String(d.state || '')) ? String(d.state) : 'closed',
            label: String(d.label || ''),
        })) : [];
        const peepPoints = Array.isArray(obj.peepPoints) ? obj.peepPoints.filter(p => p && p.from && p.to).map((p, i) => ({
            id: String(p.id || `peep_${i + 1}`),
            name: String(p.name || p.via || `窥视点${i + 1}`),
            from: String(p.from),
            to: String(p.to),
            via: String(p.via || '门缝'),
            level: ['full', 'partial', 'silhouette', 'sound_only', 'none'].includes(String(p.level || '')) ? String(p.level) : 'partial',
            parts: Array.isArray(p.parts) ? p.parts.map(String).filter(Boolean) : [],
            visible: String(p.visible || ''),
            clarity: Number.isFinite(Number(p.clarity)) ? clamp(Number(p.clarity), 0, 1) : 0.5,
            sound: String(p.sound || ''),
        })) : [];
        const occluders = Array.isArray(obj.occluders) ? obj.occluders.filter(o => o && o.room).map((o, i) => {
            const d = OCC_DEFAULT_BY_ID[o.id] || {};
            const kind = String(o.kind || d.kind || 'furniture').slice(0, 20);
            let level = String(o.level || d.level || '').toLowerCase();
            if (!OCC_LEVEL_RANK[level] || level === 'full') level = (kind === 'glass' || kind === 'curtain') ? 'blurred' : 'partial';
            const partsVisible = Array.isArray(o.partsVisible) ? o.partsVisible.map(String).filter(Boolean) : (d.partsVisible || []);
            const partsHidden = Array.isArray(o.partsHidden) ? o.partsHidden.map(String).filter(Boolean) : (d.partsHidden || (Array.isArray(o.blocks) ? o.blocks.map(String) : []));
            return {
                id: String(o.id || `occ_${i + 1}`),
                room: String(o.room),
                name: String(o.name || '遮挡物'),
                kind,
                level,
                effect: String(o.effect || d.effect || level).slice(0, 20),
                visClarity: normClarity(o.visClarity, d.visClarity != null ? d.visClarity : (level === 'blurred' ? 0.25 : 0.45)),
                blocks: Array.isArray(o.blocks) ? o.blocks.map(String) : [],
                partsVisible,
                partsHidden,
                appliesFrom: Array.isArray(o.appliesFrom) ? o.appliesFrom.map(String).filter(Boolean) : (d.appliesFrom || ['same']),
                targets: Array.isArray(o.targets) ? o.targets.map(String).filter(Boolean) : (d.targets || []),
                text: String(o.text || d.text || o.note || '').slice(0, 240),
                note: String(o.note || d.note || '').slice(0, 160),
            };
        }) : [];
        const eff = obj.effects && typeof obj.effects === 'object' ? obj.effects : {};
        const hearClarity = Object.assign({}, DEFAULT_HEAR_CLARITY);
        if (eff.hearClarity && typeof eff.hearClarity === 'object') {
            for (const k of Object.keys(DEFAULT_HEAR_CLARITY)) {
                if (Number.isFinite(Number(eff.hearClarity[k]))) {
                    hearClarity[k] = clamp(Number(eff.hearClarity[k]), 0, 1);
                }
            }
        }
        const speech = Object.assign({}, DEFAULT_SPEECH);
        if (eff.speech && typeof eff.speech === 'object') {
            for (const k of Object.keys(DEFAULT_SPEECH)) {
                if (Number.isFinite(Number(eff.speech[k]))) speech[k] = clamp(Number(eff.speech[k]), 0, 1);
            }
        }
        const speechKeywords = {};
        for (const k of Object.keys(DEFAULT_SPEECH_KEYWORDS)) {
            const src = (eff.speechKeywords && Array.isArray(eff.speechKeywords[k])) ? eff.speechKeywords[k] : DEFAULT_SPEECH_KEYWORDS[k];
            speechKeywords[k] = src.map(s => String(s || '').trim()).filter(Boolean).slice(0, 24);
        }
        const srcEmitters = Array.isArray(obj.emitters) ? obj.emitters.filter(e => e && e.id && e.room) : [DEFAULT_EMITTER];
        const emitters = srcEmitters.map((e, i) => ({
            id: String(e.id || `emitter_${i + 1}`),
            room: String(e.room),
            name: String(e.name || (e.id === 'tv_living' ? '电视' : '声源')),
            kind: String(e.kind || (e.id === 'tv_living' ? 'tv' : 'other')).slice(0, 16),
            on: !!e.on,
            volume: clamp(Number(e.volume), 0, 1) || (Number(e.volume) === 0 ? 0 : 0.5),
            mask: clamp(Number(e.mask), 0, 1) || (Number(e.mask) === 0 ? 0 : 0.5),
        }));
        return {
            rooms, doors, peepPoints, occluders, emitters,
            sceneStages: stageModel.normalizeSceneStages(obj.sceneStages || obj.stages || undefined),
            hearMissingChar: String(eff.hearMissingChar || '□').slice(0, 1),
            hearClarity, speech, speechKeywords,
        };
    } catch (_) {
        return null;
    }
}

function norm(v) { return String(v == null ? '' : v).trim().toLowerCase(); }

function matchRoom(cfg, location) {
    if (!cfg) return null;
    const loc = norm(location);
    if (!loc) return null;
    let best = null;
    let bestLen = 0;
    for (const r of cfg.rooms) {
        if (norm(r.id) === loc || norm(r.name) === loc) return r;
        for (const k of r.keywords) {
            const key = norm(k);
            if (key && loc.includes(key) && key.length > bestLen) { best = r; bestLen = key.length; }
        }
        if (norm(r.name) && loc.includes(norm(r.name)) && norm(r.name).length > bestLen) { best = r; bestLen = norm(r.name).length; }
    }
    if (best) return best;
    if (loc.includes('卧室') || loc.includes('房间')) {
        if (/父|母|主卧|爸|妈/.test(loc)) return cfg.rooms.find(r => r.id === 'parents') || null;
        return cfg.rooms.find(r => r.id === 'mine') || cfg.rooms.find(r => r.id === 'child') || null;
    }
    if (/浴|洗澡|淋浴/.test(loc)) return cfg.rooms.find(r => r.id === 'bath') || null;
    if (/厕所|卫生间|马桶/.test(loc)) return cfg.rooms.find(r => r.id === 'toilet') || null;
    return null;
}

function collectOccupants(state, cfg) {
    const currentRoom = matchRoom(cfg, (state.active && (state.active.location || state.active.whereYouAre)) || '');
    const list = [];
    const playerName = String((state && state.playerName) || '玩家').trim() || '玩家';
    if (currentRoom) list.push({ name: playerName, isPlayer: true, room: currentRoom.id });
    const npcLoc = new Map();
    for (const n of ((state.world && state.world.npcs) || [])) {
        if (!n || !n.name) continue;
        const k = norm(n.name);
        if (n.location && !npcLoc.has(k)) npcLoc.set(k, String(n.location));
    }
    const seen = new Set([norm(playerName), '你']);
    for (const c of ((state.hud && state.hud.chars) || [])) {
        if (!c || !c.name || c.present === false) continue;
        const k = norm(c.name);
        if (seen.has(k) || k === '__player__') continue;
        const rawLoc = c.location || npcLoc.get(k) || '';
        // 位置没记录的角色不能默认算在玩家房间（否则爸爸在客厅也会被当成在卧室看见一切）
        const room = matchRoom(cfg, rawLoc);
        if (room) list.push({ name: String(c.name), room: room.id, isPlayer: false });
        else list.push({ name: String(c.name), room: '', isPlayer: false, unknown: true });
        seen.add(k);
    }
    for (const n of ((state.world && state.world.npcs) || [])) {
        if (!n || !n.name) continue;
        const k = norm(n.name);
        if (seen.has(k)) continue;
        const room = matchRoom(cfg, n.location || '');
        if (room) list.push({ name: String(n.name), room: room.id, isPlayer: false, npc: true });
        else list.push({ name: String(n.name), room: '', isPlayer: false, npc: true, unknown: true });
        seen.add(k);
    }
    return list;
}

function findDoor(cfg, a, b) {
    return cfg.doors.find(d => (d.a === a && d.b === b) || (d.a === b && d.b === a)) || null;
}

function findPeep(cfg, from, to) {
    return cfg.peepPoints.find(p => p.from === from && p.to === to) || null;
}

function hashPct(ch, i) {
    let h = (2166136261 ^ Math.imul(i + 1, 97)) >>> 0;
    for (const c of Array.from(String(ch))) {
        h ^= c.codePointAt(0) || 0;
        h = Math.imul(h, 16777619) >>> 0;
    }
    return (h >>> 0) % 100;
}

// 按听清度把漏音文本变成「听得到的残句」：听不清的字用 □ 代替，标点保留。
function maskSound(text, clarity, missing) {
    const src = String(text || '').trim();
    if (!src) return '';
    const c = clamp(Number(clarity) || 0, 0, 1);
    if (c >= 0.95) return src;
    const punct = /[，。…—、！？,.!?\s·]/;
    let hidden = 0;
    const out = Array.from(src).map((ch, i) => {
        if (punct.test(ch)) return ch;
        if (hashPct(ch, i) < c * 100) return ch;
        hidden += 1;
        return missing || '□';
    }).join('');
    return hidden ? out : (missing || '□').repeat(Math.min(3, Math.max(1, src.length)));
}

const LEVEL_LABEL = {
    full: '清楚可见',
    partial: '只看得到局部',
    silhouette: '只有模糊剪影',
    sound_only: '看不到，只能听',
    none: '看不见',
};

function doorClarity(cfg, state) {
    if (cfg && cfg.hearClarity && Number.isFinite(Number(cfg.hearClarity[state]))) return clamp(Number(cfg.hearClarity[state]), 0, 1);
    return DOOR_CLARITY[state] != null ? DOOR_CLARITY[state] : 0.08;
}

function wallClarity(cfg) {
    if (cfg && cfg.hearClarity && Number.isFinite(Number(cfg.hearClarity.wall))) return clamp(Number(cfg.hearClarity.wall), 0, 1);
    return 0.1;
}

function sameRoomClarity(cfg) {
    if (cfg && cfg.hearClarity && Number.isFinite(Number(cfg.hearClarity.same))) return clamp(Number(cfg.hearClarity.same), 0, 1);
    return 0.96;
}

function emittersInRoom(cfg, state, roomId) {
    const list = (cfg && Array.isArray(cfg.emitters)) ? cfg.emitters : [];
    return list.filter(e => e && e.room === roomId).map(e => {
        const rt = state && state.soundState && state.soundState.emitters && state.soundState.emitters[e.id];
        const on = rt && rt.on != null ? !!rt.on : !!e.on;
        const volume = rt && Number.isFinite(Number(rt.volume)) ? clamp(Number(rt.volume), 0, 1) : clamp(Number(e.volume) || 0, 0, 1);
        const mask = clamp(Number(e.mask) || 0, 0, 1);
        return { id: e.id, room: e.room, name: e.name, kind: e.kind, on, volume, mask, effectiveMask: on ? clamp(volume * mask, 0, 1) : 0 };
    });
}

function roomMaskInfo(cfg, state, roomId) {
    const all = emittersInRoom(cfg, state, roomId);
    const active = all.filter(e => e.on && e.effectiveMask > 0);
    let keep = 1;
    for (const e of active) keep *= (1 - e.effectiveMask);
    return { mask: clamp(1 - keep, 0, 1), active, all };
}

function speechBase(cfg, mode, close) {
    const table = (cfg && cfg.speech) || DEFAULT_SPEECH;
    const m = String(mode || 'normal').toLowerCase();
    if (m === 'whisper') {
        const v = close ? table.closeWhisper : table.whisper;
        return Number.isFinite(Number(v)) ? clamp(Number(v), 0, 1) : (close ? DEFAULT_SPEECH.closeWhisper : DEFAULT_SPEECH.whisper);
    }
    if (m === 'soft') return Number.isFinite(Number(table.soft)) ? clamp(Number(table.soft), 0, 1) : DEFAULT_SPEECH.soft;
    if (m === 'shout') return Number.isFinite(Number(table.shout)) ? clamp(Number(table.shout), 0, 1) : DEFAULT_SPEECH.shout;
    return Number.isFinite(Number(table.normal)) ? clamp(Number(table.normal), 0, 1) : DEFAULT_SPEECH.normal;
}

// 按台词类型 / 内容关键词识别说话方式（可配置；程序确定性判断，不让模型自己报）
function detectSpeechMode(text, cfg, partyType) {
    const pt = String(partyType || '').toLowerCase();
    if (pt === 'whisper') return 'whisper';
    if (pt === 'thought' || pt === 'action') return '';
    const src = String(text || '').toLowerCase();
    if (!src) return 'normal';
    const kws = (cfg && cfg.speechKeywords) || DEFAULT_SPEECH_KEYWORDS;
    for (const mode of ['whisper', 'soft', 'shout']) {
        const list = Array.isArray(kws[mode]) ? kws[mode] : DEFAULT_SPEECH_KEYWORDS[mode];
        for (const kw of list) {
            const k = String(kw || '').trim().toLowerCase();
            if (k && src.includes(k)) return mode;
        }
    }
    return 'normal';
}

// 同房说话最终听清度 = 说话方式基础清晰度 ×（1 - 同房声源掩蔽）
function sameRoomSpeechClarity(cfg, state, roomId, mode, opts = {}) {
    const base = speechBase(cfg, mode || 'normal', !!opts.close);
    const maskInfo = roomMaskInfo(cfg, state, roomId);
    return clamp(base * (1 - maskInfo.mask), 0, 1);
}

function occludersForSameRoom(cfg, roomId, targetName) {
    if (!cfg || !Array.isArray(cfg.occluders)) return [];
    return cfg.occluders.filter(o => {
        if (!o || o.room !== roomId) return false;
        const from = Array.isArray(o.appliesFrom) && o.appliesFrom.length ? o.appliesFrom : ['same'];
        if (!from.includes('same') && !from.includes('*')) return false;
        if (Array.isArray(o.targets) && o.targets.length && targetName && !o.targets.includes(targetName)) return false;
        return true;
    });
}

// 与前端 resolveHudPair 保持一致：NTR 控件里配的 pairA 在前、pairB 在后；没配时退回「玩家在后、同房另一人在前」
function resolveStagePair(state, roomPeople) {
    if (!Array.isArray(roomPeople) || roomPeople.length < 2) return null;
    let pairA = '', pairB = '';
    for (const w of ((state && state.hud && state.hud.widgets) || [])) {
        if (!w) continue;
        const c = w.config && typeof w.config === 'object' ? w.config : {};
        const a = String(w.pairA || c.pairA || '').trim();
        const b = String(w.pairB || c.pairB || '').trim();
        if (a && b) { pairA = a; pairB = b; break; }
    }
    const find = name => (name ? roomPeople.find(p => norm(p.name) === norm(name)) : null);
    let front = find(pairA), back = find(pairB);
    if (!front || !back || front === back) {
        const self = roomPeople.find(p => p.isPlayer) || null;
        const other = roomPeople.find(p => p !== self) || null;
        if (self && other) { front = other; back = self; }
        else { front = roomPeople[0]; back = roomPeople[1]; }
    }
    return { frontName: front.name, backName: back.name };
}

function stagePlacementsFor(cfg, state, roomId) {
    if (!cfg || !state || !roomId) return null;
    const room = cfg.rooms.find(r => r.id === roomId);
    if (!room) return null;
    const people = collectOccupants(state, cfg).filter(p => p.room === roomId);
    if (!people.length) return null;
    const pairInfo = resolveStagePair(state, people);
    const res = stageModel.assignSceneStage(cfg.sceneStages, room.scene || room.id, people, pairInfo);
    const byName = new Map();
    res.placements.forEach((pl, i) => {
        const person = people[i];
        byName.set(norm(person && person.name), Object.assign({ name: person ? person.name : '' }, pl));
    });
    return { stageDef: res.stageDef, placements: res.placements, byName };
}

function stageCoverToOccluder(c) {
    return {
        id: c.id,
        name: c.name,
        kind: c.kind,
        level: c.level,
        effect: c.level,
        visClarity: c.visClarity,
        partsVisible: c.partsVisible || [],
        partsHidden: c.partsHidden || [],
        text: c.text || '',
        note: c.text || '',
    };
}

function combineOccluders(base, occs) {
    const out = Object.assign({}, base, {
        partsVisible: Array.isArray(base.partsVisible) ? base.partsVisible.slice() : [],
        partsHidden: [],
        occluders: [],
        blurred: false,
    });
    if (!occs.length) return out;
    let rank = OCC_LEVEL_RANK[out.level] != null ? OCC_LEVEL_RANK[out.level] : 0;
    const names = [];
    const texts = [];
    let visClarity = out.visClarity != null ? out.visClarity : 1;
    for (const o of occs) {
        const r = OCC_LEVEL_RANK[o.level] != null ? OCC_LEVEL_RANK[o.level] : 1;
        if (r > rank) { rank = r; out.level = o.level; }
        if (o.kind === 'glass') out.blurred = true;
        if (o.level === 'blurred') out.blurred = true;
        if (o.visClarity != null) visClarity = Math.min(visClarity, clamp(Number(o.visClarity), 0, 1));
        names.push(o.name || '遮挡物');
        if (o.text || o.note) texts.push(o.text || o.note);
        if (Array.isArray(o.partsVisible) && o.partsVisible.length) {
            out.partsVisible = out.partsVisible.length
                ? out.partsVisible.filter(p => o.partsVisible.includes(p))
                : o.partsVisible.slice();
        }
        if (Array.isArray(o.partsHidden)) out.partsHidden.push(...o.partsHidden.filter(Boolean));
        out.occluders.push({ id: o.id, name: o.name, kind: o.kind, level: o.level, visClarity: o.visClarity, text: o.text || o.note || '' });
    }
    out.visClarity = visClarity;
    out.partsHidden = [...new Set(out.partsHidden)];
    out.occluded = true;
    out.via = [out.via, ...names].filter(Boolean).join(' + ');
    out.visible = [out.visible, ...texts].filter(Boolean).join('；');
    return out;
}

function observe(cfg, fromRoomId, targetRoomId, targetRoom, peep, ctx = {}) {
    if (fromRoomId === targetRoomId) {
        let level = 'full';
        let via = '同处一室';
        let visible = '同处一室，清楚可见';
        let visClarity = 1;
        if (targetRoom.light === 'off') {
            level = 'silhouette';
            via = '熄灯的屋子';
            visible = '屋里熄着灯，只能借着窗外微光看见一道轮廓';
            visClarity = 0.15;
        } else if (targetRoom.light === 'dim') {
            level = 'partial';
            via = '昏暗的屋子';
            visible = '屋里光线很暗，只看得清轮廓和局部动作';
            visClarity = 0.55;
        }
        let out = { level, via, visible, visClarity, partsVisible: [], partsHidden: [], blurred: level === 'silhouette', occluded: false, occluders: [] };
        // 场景舞台：同一房间的人按场景家具站位（双人藏身位 / 前景观察位 / 普通站位），按目标位置与现场家具算视线遮挡。
        let stageHit = null;
        let stageViewer = null;
        let stageInfo = null;
        if (ctx && ctx.state) {
            const pm = stagePlacementsFor(cfg, ctx.state, targetRoomId);
            const tp = pm && ctx.targetName ? pm.byName.get(norm(ctx.targetName)) : null;
            if (pm && tp) {
                const vp = ctx.viewerName ? pm.byName.get(norm(ctx.viewerName)) : null;
                const cover = stageModel.resolveStageCover(pm.stageDef, vp, tp);
                stageHit = cover || null;
                stageViewer = vp || null;
                stageInfo = {
                    x: tp.rx, y: tp.ry, spot: tp.spotId, spotLabel: tp.spotLabel,
                    zone: tp.zone, cover: cover ? cover.name : '', coverKind: cover ? cover.kind : '',
                    observer: !!tp.observer, pairRole: tp.pairRole || '',
                    viewerSpot: stageViewer ? stageViewer.spotId : '',
                };
            }
        }
        if (stageInfo) {
            // 有明确站位时不再把整间房的旧遮挡物套给所有人：只有被家具挡住的点位才只露局部
            if (stageHit) {
                out.visible = '同处一室';
                out.via = '同处一室';
                out = combineOccluders(out, [stageCoverToOccluder(stageHit)]);
            }
        } else {
            const occs = occludersForSameRoom(cfg, targetRoomId, ctx && ctx.targetName);
            if (occs.length) out = combineOccluders(out, occs);
        }
        if (stageInfo) out.stage = stageInfo;
        const soundSrc = targetRoom.sound || '低低的动静';
        const maskInfo = ctx && ctx.state ? roomMaskInfo(cfg, ctx.state, fromRoomId) : { mask: 0, active: [], all: [] };
        const hasMode = !!(ctx && ctx.speechMode);
        const base = hasMode ? speechBase(cfg, ctx.speechMode, !!ctx.close) : sameRoomClarity(cfg);
        const clarity = clamp(base * (1 - maskInfo.mask), 0, 1);
        let hearText;
        if (maskInfo.active.length && maskInfo.mask > 0.005) {
            hearText = `（同屋，${maskInfo.active.map(e => `${e.name}声掩蔽约${Math.round(e.effectiveMask * 100)}%`).join('、')}）${maskSound(soundSrc, clarity, cfg.hearMissingChar)}`;
        } else if (clarity >= 0.95) {
            hearText = `（同屋，听得清）${soundSrc}`;
        } else {
            hearText = `（同屋，声音压低）${maskSound(soundSrc, clarity, cfg.hearMissingChar)}`;
        }
        return Object.assign(out, { clarity, hearText, mask: maskInfo.mask, emitters: maskInfo.active });
    }
    if (peep) {
        let level = peep.level;
        let via = peep.via || '窥视点';
        let visible = peep.visible || (peep.parts.length ? `只能看到：${peep.parts.join('、')}` : '');
        if (level === 'sound_only' || level === 'none') visible = '';
        const clarity = clamp(Number(peep.clarity) || 0, 0, 1);
        const soundSrc = peep.sound || targetRoom.sound || '隐约的动静';
        return {
            level, via, visible, clarity,
            hearText: level === 'none' && clarity < 0.08 ? '' : maskSound(soundSrc, clarity, cfg.hearMissingChar),
        };
    }
    const door = findDoor(cfg, fromRoomId, targetRoomId);
    if (door) {
        const clarity = doorClarity(cfg, door.state);
        const label = door.label || '门';
        if (door.state === 'open') {
            const visible = `${label}敞开着，能看到${targetRoom.name}的一部分${targetRoom.peek ? '：' + targetRoom.peek : ''}`;
            return { level: 'partial', via: `敞开的${label}`, visible, clarity, hearText: maskSound(targetRoom.sound || '屋里的动静', clarity, cfg.hearMissingChar) };
        }
        if (door.state === 'ajar' || door.state === 'half') {
            const via = door.state === 'ajar' ? `${label}留着门缝` : `${label}半开着`;
            const visible = targetRoom.peek ? `${via}，能看到${targetRoom.name}的一部分：${targetRoom.peek}` : `${via}，只能看到${targetRoom.name}的一部分`;
            return { level: 'partial', via, visible, clarity, hearText: maskSound(targetRoom.sound || '屋里的动静', clarity, cfg.hearMissingChar) };
        }
        return {
            level: 'none', via: `${label}关着`, visible: '', clarity,
            hearText: clarity >= 0.08 ? maskSound(targetRoom.sound || '屋里的动静', clarity, cfg.hearMissingChar) : '',
        };
    }
    const clarity = wallClarity(cfg);
    return {
        level: 'none', via: '隔着墙', visible: '', clarity,
        hearText: clarity >= 0.03 ? maskSound(targetRoom.sound || '隔着墙的模糊动静', clarity, cfg.hearMissingChar) : '',
    };
}

function resolveMapRaw(state, mapCfgRaw) {
    let raw = mapCfgRaw;
    if (!raw && state && state.hud && Array.isArray(state.hud.widgets)) {
        const w = state.hud.widgets.find(x => x && String(x.type || '').toLowerCase() === 'homemap');
        if (w) raw = w.homeMapConfig || (w.config && w.config.homeMapConfig) || '';
    }
    return raw;
}

function emitterGuideLines(cfg, state, roomById) {
    const list = Array.isArray(cfg.emitters) ? cfg.emitters.filter(e => e && e.id) : [];
    if (!list.length) return [];
    const st = (state && state.soundState && state.soundState.emitters) || {};
    const parts = list.map(e => {
        const cur = st[e.id] || {};
        const on = cur.on !== undefined ? !!cur.on : !!e.on;
        const rawVol = cur.volume !== undefined ? Number(cur.volume) : Number(e.volume);
        const vol = Number.isFinite(rawVol) ? Math.max(0, Math.min(1, rawVol)) : 0.6;
        const mask = Number.isFinite(Number(e.mask)) ? Math.max(0, Math.min(1, Number(e.mask))) : 0.5;
        const room = roomById.get(String(e.room || '')) || null;
        return `${e.name || e.id}（id: ${e.id}，在${room ? room.name : (e.room || '未知位置')}，当前${on ? '开' : '关'}，音量${Math.round(vol * 100)}%，掩蔽系数${Math.round(mask * 100)}%）`;
    });
    return [
        `【同房声源】${parts.join('；')}。`,
        '- 剧情里打开/关闭电视等声源、或明显调大/调小音量时，必须写 [ambient: emitter="声源id", on=true/false, volume=0~1]；不写标签程序不会记录，同房掩蔽和漏字不会生效。',
    ];
}

const MOVEMENT_GUIDE_LINES = [
    '【移动标签】正文里角色每次跨房间（包括同回合内从客厅进厨房、又回到客厅），必须在那句话后紧跟写 [char: who="角色名" location="房间名"]；同一回合多次移动就写多条，不要只在结尾汇总最终位置——程序会按这些标签和正文记录本回合移动路径，HUD 地图才能看到中场移动。',
];

function buildPerceptionBlock(state, mapCfgRaw, opts = {}) {
    const cfg = parseConfig(resolveMapRaw(state, mapCfgRaw));
    if (!cfg) return '';
    const people = collectOccupants(state, cfg);
    if (!people.length) return '';
    const roomById = new Map(cfg.rooms.map(r => [r.id, r]));
    const rname = id => (roomById.get(id) && roomById.get(id).name) || '未知地点';
    const playerName = String((state && state.playerName) || '玩家').trim() || '玩家';
    const viewerName = opts && opts.viewer ? String(opts.viewer).trim() : '';
    const known = people.filter(p => p.room);
    const unknown = people.filter(p => !p.room);
    const observers = known.filter(p => !p.isPlayer);

    // 单角色视角（群聊里「只以 王建国 的身份回复」）：只给这个角色自己的感知，不泄露别人的位置/内心/感知。
    if (viewerName) {
        const obs = known.find(p => p.name === viewerName);
        const lines = [];
        lines.push('<perception_map>');
        lines.push(`户型物理感知（程序按户型图、门、遮挡物和窥视点算出；这一回合你只扮演「${viewerName}」，只能依据自己的感知行动）：`);
        if (!obs) {
            lines.push(`【你的位置】未知。不要假设自己在任何房间，也不要看见 / 听见别人房间里的内容。`);
            lines.push('</perception_map>');
            return lines.join('\n');
        }
        lines.push(`【你的位置】${viewerName} 在${rname(obs.room)}`);
        const notes = [];
        for (const target of known) {
            if (target.name === viewerName) continue;
            const targetRoom = roomById.get(target.room);
            if (!targetRoom) continue;
            const peep = target.room === obs.room ? null : findPeep(cfg, obs.room, target.room);
            const res = observe(cfg, obs.room, target.room, targetRoom, peep, { state, targetName: target.name, viewerName, sameRoom: target.room === obs.room });
            const label = target.isPlayer ? `${playerName}（玩家）` : target.name;
            if (target.room === obs.room) {
                const spotNote = res.stage && res.stage.spotLabel ? `（${res.stage.spotLabel}）` : '';
                notes.push(`看到${label}也在${rname(obs.room)}${spotNote}：${LEVEL_LABEL[res.level] || OCC_LEVEL_LABEL[res.level] || res.level}，${res.via}——${res.visible}`);
            } else if (res.level !== 'none' && res.visible) {
                notes.push(`隐约看到${label}：${LEVEL_LABEL[res.level] || res.level}，${res.via}——${res.visible}`);
            } else {
                notes.push(`看不到${label}（不在同一房间，${res.via}）`);
            }
            if (res.hearText) notes.push(`听到${label}那个方向传来：${res.hearText}`);
        }
        const roomMaskNow = roomMaskInfo(cfg, state, obs.room);
        if (roomMaskNow.active.length) notes.push(`同房声源：${roomMaskNow.active.map(e => `${e.name}开着（音量${Math.round(e.volume * 100)}%，掩蔽约${Math.round(e.effectiveMask * 100)}%）`).join('、')}，同房说话会被盖住一部分`);
        if (unknown.length) {
            const otherUnknown = unknown.filter(p => p.name !== viewerName).map(p => p.name);
            if (otherUnknown.length) notes.push(`位置未知：${otherUnknown.join('、')}（不要默认他们就在你身边）`);
        }
        lines.push(`【你此刻的感知】${notes.length ? '\n- ' + notes.join('\n- ') : '周围没有可感知的异常'}`);
        lines.push(...MOVEMENT_GUIDE_LINES, ...emitterGuideLines(cfg, state, roomById));
        const viewerRule = (promptPresets && typeof promptPresets.tpl === 'function'
            ? promptPresets.tpl('roleplayPerceptionViewerRule', { viewer: viewerName })
            : '') || `规则：以上只属于「${viewerName}」本人的感知。没有看见 / 听见的内容保持不知情（可以起疑、试探，但不能直接知道真相或补全没听清的字）；不同角色的感知不要互相串联。`;
        lines.push(viewerRule);
        lines.push('</perception_map>');
        return lines.join('\n');
    }

    const lines = [];
    lines.push('<perception_map>');
    lines.push('户型物理感知（程序按户型图、门、遮挡物和窥视点算出；每个角色只能依据自己的感知行事：没出现在他的感知里的内容，他不知道、不能反应、不能说出未感知的细节）：');
    let truth = known.map(p => `${p.name}在${rname(p.room)}`).join('；');
    if (unknown.length) truth += `${truth ? '；' : ''}位置未记录：${unknown.map(p => p.name).join('、')}`;
    lines.push(`【真实位置 · 仅叙述者知道，不可告诉未感知的角色】${truth || '暂无位置'}`);
    if (unknown.length) {
        lines.push(`【位置缺失】${unknown.map(p => p.name).join('、')} 的位置还没记录，不要默认把他们放进玩家所在的房间，也不要让他们看见 / 听见玩家房间里的事。如果玩家输入或剧情明确提到某人在某房间（例如“爸爸在客厅”），本回合必须补写 [char: who="角色名" location="房间名"]。`);
    }
    if (!observers.length) {
        lines.push('规则：先补全角色位置；没有位置的角色不参与当前房间的感知。');
        lines.push('</perception_map>');
        return lines.join('\n');
    }
    for (const obs of observers) {
        const notes = [];
        for (const target of known) {
            if (target.name === obs.name) continue;
            const targetRoom = roomById.get(target.room);
            if (!targetRoom) continue;
            const peep = target.room === obs.room ? null : findPeep(cfg, obs.room, target.room);
            const res = observe(cfg, obs.room, target.room, targetRoom, peep, { state, targetName: target.name, viewerName: obs.name, sameRoom: target.room === obs.room });
            if (res.level !== 'none' && res.visible) {
                const spotNote = res.stage && res.stage.spotLabel ? `（${res.stage.spotLabel}）` : '';
                notes.push(`看到${target.name}（在${rname(target.room)}${spotNote}）：${LEVEL_LABEL[res.level] || OCC_LEVEL_LABEL[res.level] || res.level}，${res.via}——${res.visible}`);
            } else {
                notes.push(`看不到${target.name}（在${rname(target.room)}，${res.via}）`);
            }
            if (res.hearText) notes.push(`听到${target.name}方向：${res.hearText}`);
        }
        const roomMaskNow = roomMaskInfo(cfg, state, obs.room);
        if (roomMaskNow.active.length) notes.push(`同房声源：${roomMaskNow.active.map(e => `${e.name}开着（音量${Math.round(e.volume * 100)}%，掩蔽约${Math.round(e.effectiveMask * 100)}%）`).join('、')}`);
        lines.push(`- ${obs.name}（在${rname(obs.room)}）：${notes.length ? notes.join('；') : '周围没有可感知的异常'}`);
    }
    lines.push(...MOVEMENT_GUIDE_LINES, ...emitterGuideLines(cfg, state, roomById));
    const sharedRule = (promptPresets && typeof promptPresets.tpl === 'function'
        ? promptPresets.tpl('roleplayPerceptionSharedRule', {})
        : '') || '规则：只让角色对上面属于他自己的感知做出反应；不同观察者的感知不要互相串联；没有看见 / 听见的角色应保持不知情（可以起疑、试探，但不能直接知道真相）。若位置未记录的角色被玩家/剧情提到在某房间，先用 [char: who="角色名" location="房间名"] 把他放对位置，不要默认带进玩家房间。';
    lines.push(sharedRule);
    lines.push('</perception_map>');
    return lines.join('\n');
}

// ───────────────────── 扮演模式：按「能否听到」隔离历史上下文 ─────────────────────

function messageText(m) {
    if (!m) return '';
    const c = m.content;
    if (typeof c === 'string') return c;
    if (Array.isArray(c)) return c.map(p => (p && typeof p.text === 'string' ? p.text : '')).join(' ');
    return '';
}

function normalizeForHash(text) {
    // 只保留汉字/字母/数字：对话在写入聊天前会去掉 [main] 等标签、把冒号引号改成全角，必须忽略标点和标签才能对上账本。
    return String(text || '')
        .replace(/\[[^\[\]]*\]/g, '')
        .replace(/旁白/g, '')
        .replace(/[^\u4e00-\u9fa5A-Za-z0-9]/g, '')
        .trim();
}

function hashTurn(text) {
    const s = normalizeForHash(text);
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
    return `${s.length}:${h.toString(36)}`;
}

function isStoryMessage(m) {
    if (!m) return false;
    const role = String(m.role || '').toLowerCase();
    const content = messageText(m).trim();
    if (!content) return false;
    if (role === 'system') return false;
    if (role === 'assistant') return content.length >= 2 && !/^\[(?:Start a new group chat|只以|Write the next)/i.test(content);
    if (role === 'user') {
        if (/^\s*\[choice\s*[:：]/i.test(content)) return true;
        if (/^\s*#/.test(content)) return false;
        if (/推理指令|High risk context|系统提示|system prompt/i.test(content)) return false;
        return content.length <= 1200;
    }
    return false;
}

function detectTargetChar(state, history) {
    if (!Array.isArray(history)) return '';
    const names = new Set();
    for (const c of ((state.hud && state.hud.chars) || [])) if (c && c.name) names.add(String(c.name));
    for (const n of ((state.world && state.world.npcs) || [])) if (n && n.name) names.add(String(n.name));
    for (const m of ((state.roster && state.roster.members) || [])) if (m && m.name) names.add(String(m.name));
    let found = '';
    for (let i = history.length - 1; i >= 0; i--) {
        const m = history[i];
        if (!m || String(m.role || '').toLowerCase() !== 'system') continue;
        const c = messageText(m);
        const a = /只以\s*["“「『]?([^\s"”」』]+?)["”」』]?\s*的身份/.exec(c);
        const b = /\[Write the next reply only as\s+([^\].]+?)\.?\]/i.exec(c);
        const name = a ? a[1].trim() : (b ? b[1].trim() : '');
        if (name && names.has(name)) { found = name; break; }
    }
    return found;
}

function inferSceneRoom(cfg, text) {
    const src = String(text || '');
    const times = [...src.matchAll(/\[time\b[^\]]*location\s*=\s*["“']([^"”']+)["”']/gi)];
    for (let i = times.length - 1; i >= 0; i--) {
        const r = matchRoom(cfg, times[i][1]);
        if (r) return r.id;
    }
    const locs = [...src.matchAll(/location\s*=\s*["“']([^"”']+)["”']/gi)];
    for (let i = locs.length - 1; i >= 0; i--) {
        const r = matchRoom(cfg, locs[i][1]);
        if (r) return r.id;
    }
    // 旧消息没有标签时，只认文本中出现的房间名 / 关键词；找不到就当作隔着墙。
    for (const r of cfg.rooms) {
        if (r.name && src.includes(r.name)) return r.id;
        for (const k of r.keywords) {
            if (k && k.length >= 2 && src.includes(k)) return r.id;
        }
    }
    return '';
}

function findLedgerTurn(turns, content) {
    if (!Array.isArray(turns) || !turns.length) return null;
    const key = hashTurn(content);
    for (let i = turns.length - 1; i >= 0; i--) {
        const t = turns[i];
        if (!t) continue;
        if (t.key && t.key === key) return t;
        if (t.preview) {
            const p = normalizeForHash(t.preview);
            const c = normalizeForHash(content);
            // 聊天正文会把 [shy] 转成「（羞涩）」等，开头差几个字时用中段/尾段兜底匹配。
            if (p.length >= 16) {
                if (c.includes(p.slice(0, 80))) return t;
                if (p.length > 30 && c.includes(p.slice(10, 70))) return t;
                if (p.length > 50 && c.includes(p.slice(-60))) return t;
            }
        }
    }
    return null;
}

function sameRoomClarityForTurn(cfg, state, roomId, content, ledger) {
    const mode = (ledger && ledger.sound && ledger.sound.mode) ? ledger.sound.mode : detectSpeechMode(content, cfg);
    let mask = null;
    if (ledger && ledger.sound && Number.isFinite(Number(ledger.sound.roomMask))) {
        mask = clamp(Number(ledger.sound.roomMask), 0, 1);
    }
    if (mask == null) mask = roomMaskInfo(cfg, state, roomId).mask;
    const base = speechBase(cfg, mode || 'normal', false);
    return clamp(base * (1 - mask), 0, 1);
}

function accessForChar(name, role, content, ledger, cfg, currentRooms, roomById, gameSceneRoom, gameMode, state) {
    if (!name) return 1;
    if (ledger) {
        const from = (ledger.charRooms && ledger.charRooms[name]) || '';
        const to = ledger.room || '';
        const listed = Array.isArray(ledger.participants) && ledger.participants.includes(name);
        const sameRoom = !!(from && to && from === to);
        // 主持模式只认「地图位置证明在场」的参与者；旧扮演模式账本会把文中提到的名字都记成参与者，
        // 即使 charRooms 显示他在另一个房间，也不能因此直接当听清。
        if (listed && (!gameMode || !from || !to || sameRoom)) {
            if (sameRoom) return sameRoomClarityForTurn(cfg, state, from, content, ledger);
            return 1;
        }
        if (from && to) {
            if (from === to) return sameRoomClarityForTurn(cfg, state, from, content, ledger);
            const tr = roomById.get(to);
            if (tr) {
                const peep = findPeep(cfg, from, to);
                return observe(cfg, from, to, tr, peep).clarity;
            }
        }
        return wallClarity(cfg);
    }
    // 旧消息没有逐回合记录：扮演模式单角色回复时，出现在旁白里的角色按在场处理；
    // 主持模式是群像长文，几乎每段都会提到所有角色名，不能据此判断在场，必须按当前场景与房间距离算听清度。
    if (!gameMode && role === 'assistant' && content.includes(name)) return 1;
    const to = (gameMode && gameSceneRoom) ? gameSceneRoom : inferSceneRoom(cfg, content);
    const from = currentRooms[name] || '';
    if (from && to) {
        if (from === to) return sameRoomClarityForTurn(cfg, state, from, content, null);
        const tr = roomById.get(to);
        if (tr) {
            const peep = findPeep(cfg, from, to);
            return observe(cfg, from, to, tr, peep).clarity;
        }
    }
    return wallClarity(cfg);
}

function compressMaskedForPrompt(text) {
    // 大量连续的 □ 压成「□…」减少重复 token；保留漏字感与没被遮住的残字。
    return String(text || '')
        .replace(/□{2,}/g, m => '□□…')
        .replace(/\s+/g, ' ')
        .trim();
}

function maskForPrompt(text, clarity, missing) {
    const masked = maskSound(text, clarity, missing);
    return masked.length > 1400 ? masked.slice(0, 1400) + '…' : masked;
}

function maskContentForPrompt(content, clarity, missing) {
    // [choice: …] 的格式保留，只把里面的选项文字按听清度漏字。
    const choiceHit = /^(\s*\[choice\s*[:：]\s*)([\s\S]*?)(\]\s*)$/i.exec(String(content || ''));
    if (choiceHit) return `${choiceHit[1]}${maskForPrompt(choiceHit[2], clarity, missing)}${choiceHit[3]}`;
    return maskForPrompt(content, clarity, missing);
}

function filterRoleplayHistory(state, history, mapCfgRaw, opts = {}) {
    if (!state || !Array.isArray(history)) return { history, meta: null, viewer: '' };
    const isGame = state.mode === 'game' && !!opts.allowGame;
    if (state.mode !== 'roleplay' && !isGame) return { history, meta: null, viewer: '' };
    const cfg = parseConfig(resolveMapRaw(state, mapCfgRaw));
    if (!cfg) return { history, meta: null, viewer: '' };
    const playerName = String((state && state.playerName) || '玩家').trim() || '玩家';
    const people = collectOccupants(state, cfg);
    const roomById = new Map(cfg.rooms.map(r => [r.id, r]));
    const currentRooms = {};
    for (const p of people) if (p.name) currentRooms[p.name] = p.room || '';
    const playerRoom = (people.find(p => p.isPlayer) || {}).room || '';
    const present = people.filter(p => !p.isPlayer && p.room && playerRoom && p.room === playerRoom).map(p => p.name);
    // 主持模式 + 地图声音开启：本拍由 active.nextSpeaker 指定接话/行动角色；若那是地图上认得的角色，
    // 就按这个角色的听觉裁剪历史（听不清的对话用 □ 漏字），而不是把全知历史交给主持人。
    const explicitViewer = String(opts.viewer || '').trim();
    const knownViewer = explicitViewer && Object.prototype.hasOwnProperty.call(currentRooms, explicitViewer) ? explicitViewer : '';
    const narratorMode = !!opts.narratorMode && !knownViewer;
    const viewer = knownViewer || (narratorMode ? '' : (opts.ignoreGroupNudge ? '' : detectTargetChar(state, history)));
    const audience = viewer ? [viewer] : (present.length ? [playerName, ...present] : [playerName]);
    const audienceNpcs = narratorMode ? [] : audience.filter(n => n !== playerName);
    const missing = cfg.hearMissingChar || '□';
    const gameSceneRoom = isGame
        ? ((matchRoom(cfg, (state.active && (state.active.location || state.active.whereYouAre)) || '') || {}).id || '')
        : '';
    const turns = (state.roleplayMemory && Array.isArray(state.roleplayMemory.turns)) ? state.roleplayMemory.turns : [];
    // 旁白模式：完整历史不砍，只为在场每个角色单独生成「他实际听到的历史」。
    const knowledge = narratorMode && present.length ? Object.fromEntries(present.map(n => [n, []])) : null;

    let changed = 0, maskedCount = 0, hiddenCount = 0;
    let lastUserIdx = -1;
    for (let i = history.length - 1; i >= 0; i--) {
        if (history[i] && String(history[i].role || '').toLowerCase() === 'user') { lastUserIdx = i; break; }
    }

    const out = [];
    for (let idx = 0; idx < history.length; idx++) {
        const m = history[idx];
        if (!m) { continue; }
        const role = String(m.role || '').toLowerCase();
        const rawContent = messageText(m);
        // 防御性清理：即使前端没清掉上一轮注入的感知卡，也不让它作为历史再发给模型。
        if (role === 'system' && /<perception_map>|<context_isolation>|【真实位置 · 仅叙述者知道|^登场的群聊角色：/m.test(rawContent)) continue;
        if (!isStoryMessage(m)) { out.push(m); continue; }
        // 玩家最新一条输入是「现在正在说的话/做的事」：只有当前视角能听到/看到时才保持原文。
        // 主持模式下若视角角色在别的房间（viewer 与玩家不同房间），这条输入同样要按听觉漏字。
        const viewerInPlayerRoom = !viewer || (currentRooms[viewer] && currentRooms[viewer] === playerRoom);
        if (idx === lastUserIdx && role === 'user' && viewerInPlayerRoom) { out.push(m); continue; }
        const content = rawContent;
        let ledger = findLedgerTurn(turns, content);
        if (!ledger && idx + 1 < history.length && isStoryMessage(history[idx + 1])) {
            const nextContent = messageText(history[idx + 1]);
            if (role === 'user') ledger = findLedgerTurn(turns, nextContent);
        }
        if (narratorMode) {
            // 旁白 / 主持生成：历史原文完整保留，避免旁白自己失忆；角色知识另按听觉算。
            out.push(m);
            if (knowledge) {
                for (const who of Object.keys(knowledge)) {
                    const c = accessForChar(who, role, content, ledger, cfg, currentRooms, roomById, gameSceneRoom, isGame, state);
                    // 旁白历史里已经有原文：听得清 / 在场的消息不再重复写进角色卡，只列「听不清 / 听不到」的例外。
                    if (c >= 0.95) continue;
                    let text;
                    if (c < 0.03) text = '〔听不到任何内容〕';
                    else text = compressMaskedForPrompt(maskContentForPrompt(content, c, missing));
                    knowledge[who].push({ clarity: c, text });
                }
            }
            continue;
        }
        if (!audienceNpcs.length) { out.push(m); continue; }
        let minClarity = 1;
        for (const who of audienceNpcs) {
            const c = accessForChar(who, role, content, ledger, cfg, currentRooms, roomById, gameSceneRoom, isGame, state);
            if (c < minClarity) minClarity = c;
        }
        if (minClarity >= 0.95) { out.push(m); continue; }
        let nextContent;
        if (minClarity < 0.03) {
            nextContent = `〔隔着墙的模糊动静，听不清任何内容〕`;
            hiddenCount += 1;
        } else {
            nextContent = maskContentForPrompt(content, minClarity, missing);
            maskedCount += 1;
        }
        changed += 1;
        if (typeof m.content === 'string') out.push(Object.assign({}, m, { content: nextContent }));
        else out.push(Object.assign({}, m, { content: [{ type: 'text', text: nextContent }] }));
    }

    if (knowledge) {
        // 只保留最近的例外，限制每人和总长度，避免把整段历史再抄一遍撑大提示词。
        for (const who of Object.keys(knowledge)) {
            const all = knowledge[who];
            const kept = [];
            let total = 0;
            let omitted = 0;
            for (let i = all.length - 1; i >= 0; i--) {
                const e = all[i];
                const text = e.text.length > 220 ? e.text.slice(0, 220) + '…' : e.text;
                if (kept.length >= 6 || total + text.length > 700) { omitted += 1; continue; }
                kept.unshift({ clarity: e.clarity, text });
                total += text.length;
            }
            if (omitted > 0) kept.unshift({ clarity: 0.5, text: `〔更早还有 ${omitted} 段没听清/没听到，已省略〕` });
            knowledge[who] = kept;
        }
    }
    const meta = {
        mode: narratorMode ? 'narrator' : 'character',
        viewer: viewer || '',
        audience,
        present,
        playerRoom: (roomById.get(playerRoom) && roomById.get(playerRoom).name) || '',
        viewerRoom: viewer ? ((roomById.get(currentRooms[viewer] || '') || {}).name || '') : '',
        missingChar: missing,
        changed, masked: maskedCount, hidden: hiddenCount,
        knowledge,
    };
    return { history: out, meta, viewer };
}

function buildContextIsolationBlock(state, mapCfgRaw, meta) {
    if (!meta) return '';
    const playerName = String((state && state.playerName) || '玩家').trim() || '玩家';
    // 旁白 / 主持生成：完整历史保留给旁白维持连续性，另外只列在场角色「没听清/没听到」的历史例外（带 □ 漏字）。
    if (meta.mode === 'narrator') {
        if (!meta.knowledge) return '';
        const anyExceptions = Object.values(meta.knowledge).some(list => Array.isArray(list) && list.length);
        if (!anyExceptions) return '';
        const lines = ['<context_isolation>'];
        const narratorRule = (promptPresets && typeof promptPresets.tpl === 'function'
            ? promptPresets.tpl('roleplayNarratorContextRule', {})
            : '') || '旁白保留完整剧情历史只用于维持叙事连续性；下面只列出每个在场角色「没听清/没听到」的历史例外，其余历史他都在场或听得清。写该角色时只能使用完整历史中他实际听到的部分；例外里的 □ 是没听清的字，不能补全；完全听不到的内容他不知道。';
        lines.push(String(narratorRule).trim());
        lines.push(`- 当前旁白完整历史已保留（未截断）；当前场景：${meta.playerRoom || '未知'}；在场：${[playerName, ...(meta.present || [])].join('、')}。`);
        for (const who of Object.keys(meta.knowledge)) {
            const log = meta.knowledge[who] || [];
            lines.push(`【${who}没听清/没听到的历史例外（只能用于${who}本人）】`);
            if (!log.length) lines.push('- （无：历史内容他都听得清/在场）');
            for (const e of log) {
                const tag = e.clarity >= 0.95 ? '听清' : e.clarity < 0.03 ? '听不到' : e.clarity === 0.5 && /^〔更早/.test(e.text) ? '汇总' : '模糊';
                const text = String(e.text || '').replace(/\s+/g, ' ').trim();
                lines.push(`- [${tag}] ${text}`);
            }
            if (log.length) lines.push('- 除以上列出的例外，其余历史他都听得清/在场。');
        }
        lines.push(`- 漏字用「${meta.missingChar || '□'}」表示；别把听不清的内容补全给角色。`);
        lines.push('</context_isolation>');
        return lines.join('\n');
    }
    const lines = ['<context_isolation>'];
    const preset = promptPresets && typeof promptPresets.get === 'function'
        ? promptPresets.get('roleplayContextIsolation')
        : '';
    if (preset) lines.push(String(preset).trim());
    if (meta.viewer) {
        const sceneName = meta.viewerRoom || meta.playerRoom;
        lines.push(`- 当前生成角色：${meta.viewer}${sceneName ? `（场景：${sceneName}）` : ''}。历史对话已经按${meta.viewer}的听觉过滤；${meta.viewer}没听到的内容一律不知道。`);
    } else if (meta.present && meta.present.length) {
        lines.push(`- 当前场景在场：${[playerName, ...meta.present].join('、')}${meta.playerRoom ? `（${meta.playerRoom}）` : ''}。历史对话按在场所有人共同能听到的部分过滤，避免任何角色看到别人的私聊原文。`);
    } else {
        lines.push(`- 当前只有玩家在场，没有其他角色需要隔离。`);
    }
    lines.push(`- 本轮过滤：改写 ${meta.changed || 0} 段历史，其中听觉模糊 ${meta.masked || 0} 段（漏字用「${meta.missingChar || '□'}」表示），完全听不到 ${meta.hidden || 0} 段。`);
    lines.push('</context_isolation>');
    return lines.join('\n');
}

function buildRoomSoundSnapshot(cfg, state, roomId, text) {
    const mi = roomMaskInfo(cfg, state, roomId);
    const mode = detectSpeechMode(text, cfg) || 'normal';
    return {
        mode,
        roomMask: Number(mi.mask.toFixed(3)),
        emitters: mi.all.map(e => ({
            id: e.id, name: e.name, kind: e.kind, room: e.room,
            on: e.on, volume: Number(e.volume.toFixed(3)), mask: e.mask,
            effectiveMask: Number(e.effectiveMask.toFixed(3)),
        })),
    };
}

function stripOuterQuotes(s) {
    const t = String(s || '').trim();
    const m = /^(["“「『])([\s\S]*)(["”」』])$/.exec(t);
    return (m && String(m[2]).trim().length) ? String(m[2]).trim() : t;
}

// 服务端台词解析：标准行（[秀兰] [main] [happy]: …）优先，聊天里被清洗成的普通引号台词走引号 + 说话人归属兜底。
const STAGE_PARTY_LINE_RE = /^\s*(?:\[([^\[\]]+?)\]|([^\s\[\]:：]{1,24}))\s*\[(main|side|extra|action|thought|whisper(?:\s*:\s*([^\[\]]*))?)\]\s*(?:\[([^\[\]]+?)\]\s*)?:\s*(\S[\s\S]*)$/i;

function parseStageDialogueLines(text) {
    const out = [];
    for (const raw of String(text || '').split(/\r?\n/)) {
        const m = STAGE_PARTY_LINE_RE.exec(raw.replace(/：/g, ':'));
        if (!m) continue;
        const speaker = String(m[1] || m[2] || '').trim();
        if (!speaker || speaker.length > 40) continue;
        let typeRaw = String(m[3] || '').toLowerCase().replace(/\s+/g, '');
        let target = '';
        if (typeRaw.startsWith('whisper')) {
            target = String(m[4] || '').trim();
            typeRaw = 'whisper';
        }
        if (typeRaw === 'extra') typeRaw = 'side';
        if (typeRaw === 'thought' || typeRaw === 'action') continue;
        const content = stripOuterQuotes(String(m[6] || '').trim());
        if (!content) continue;
        out.push({
            speaker: speaker.slice(0, 40), partyType: typeRaw,
            expression: String(m[5] || '').trim().slice(0, 40),
            whisperTarget: target.slice(0, 40), content,
        });
    }
    return out;
}

function nameAliasMap(state, people) {
    const map = new Map();
    const full = new Set();
    const add = (n) => { if (n && !full.has(n)) full.add(n); };
    for (const p of people) add(p.name);
    add(String((state && state.playerName) || '').trim());
    for (const c of ((state && state.hud && state.hud.chars) || [])) add(c && c.name);
    for (const n of ((state && state.world && state.world.npcs) || [])) add(n && n.name);
    for (const n of full) {
        const s = String(n).trim();
        if (!s) continue;
        map.set(s.toLowerCase(), s);
        if (s.length >= 3) {
            const short = s.slice(1);
            if (short.length >= 2 && !map.has(short.toLowerCase())) map.set(short.toLowerCase(), s);
        }
    }
    return map;
}

function resolveNameFromText(text, aliasMap) {
    const src = String(text || '').toLowerCase();
    if (!src) return '';
    let best = '';
    let bestIdx = -1;
    let bestLen = 0;
    for (const [alias, full] of aliasMap.entries()) {
        const idx = src.lastIndexOf(alias);
        if (idx < 0) continue;
        if (idx > bestIdx || (idx === bestIdx && alias.length > bestLen)) {
            best = full; bestIdx = idx; bestLen = alias.length;
        }
    }
    return best;
}

function extractProseQuotes(text) {
    const out = [];
    const src = String(text || '');
    const re = /["“「『]([^"“”」』\n]{1,260})["”」』]/g;
    let m;
    while ((m = re.exec(src)) !== null) {
        const content = String(m[1] || '').trim();
        if (!content || /^choice\s*[:：]/i.test(content)) continue;
        // 旁白里的拟声词（“吱”“啪”“哗啦”）不当成角色台词气泡
        if (content.length <= 2 && /^[吱啪咔哒嘎嗡咚咣砰叮嘶啦哗滴答咕噜呼哧噗通]+$/.test(content)) continue;
        out.push({ content, index: m.index, end: re.lastIndex });
    }
    return out;
}

function extractBubblesFromMessage(msg, cfg, state, people, roomId, viewerName, missing) {
    const text = String(msg && msg.content || '');
    if (!text.trim()) return [];
    const aliasMap = nameAliasMap(state, people);
    const msgNameRaw = String(msg && msg.name || '').trim();
    const msgNameFull = msgNameRaw ? (aliasMap.get(msgNameRaw.toLowerCase()) || '') : '';
    const roomPeople = new Set(people.filter(p => p.room === roomId).map(p => p.name));
    const rawLines = parseStageDialogueLines(text);
    const entries = [];
    if (rawLines.length) {
        for (const l of rawLines) entries.push(l);
    } else {
        const quotes = extractProseQuotes(text);
        for (const q of quotes) {
            let speaker = '';
            let beforeClean = '';
            if (msgNameFull) {
                // 角色自己的群聊回复（群聊里的王建国 / 王秀兰卡）：引号台词都归这条消息的说话人
                speaker = msgNameFull;
            } else {
                const before = text.slice(Math.max(0, q.index - 80), q.index);
                // 先把前面已经出现过的引号内容抹掉，避免上一条台词里喊到的名字被误当成说话人
                beforeClean = before.replace(/["“「『][^"“”」』\n]{1,260}["”」』]/g, m => ' '.repeat(m.length));
                const after = text.slice(q.end, Math.min(text.length, q.end + 14)).split(/["“「『]/)[0];
                speaker = resolveNameFromText(beforeClean, aliasMap) || resolveNameFromText(after, aliasMap);
            }
            if (!speaker && msgNameRaw && !msgNameFull) {
                // 主持人消息里提到“X 说”之外的引号不归属任何人，避免瞎配气泡
                speaker = '';
            }
            if (!speaker) continue;
            const context = (msgNameFull ? text.slice(Math.max(0, q.index - 32), q.index) : beforeClean.slice(-32)) + ' ' + q.content;
            entries.push({ speaker, partyType: 'main', expression: '', whisperTarget: '', content: q.content, _context: context });
        }
    }
    const maskInfo = roomMaskInfo(cfg, state, roomId);
    const bubbles = [];
    for (const e of entries) {
        if (!roomPeople.has(e.speaker)) continue;
        let mode = detectSpeechMode(e._context || e.content, cfg, e.partyType);
        if (!mode) continue;
        const close = e.partyType === 'whisper' && e.whisperTarget && viewerName && e.whisperTarget === viewerName;
        let clarity;
        if (viewerName && e.speaker === viewerName) clarity = 1;
        else if (e.partyType === 'whisper' && e.whisperTarget && viewerName && e.whisperTarget !== viewerName) {
            clarity = clamp(speechBase(cfg, 'whisper', false) * (1 - maskInfo.mask), 0, 1);
        } else {
            clarity = sameRoomSpeechClarity(cfg, state, roomId, mode, { close });
        }
        const heard = clarity >= 0.03;
        const maskedText = heard ? maskSound(e.content, clarity, missing) : '……';
        bubbles.push({
            speaker: e.speaker,
            partyType: e.partyType,
            mode,
            expression: e.expression || '',
            whisperTarget: e.whisperTarget || '',
            content: e.content,
            maskedText,
            clarity: Math.round(clarity * 100) / 100,
            heard,
            audible: heard,
            masked: maskedText !== e.content,
            whisper: mode === 'whisper' || mode === 'soft',
            tvMasked: maskInfo.mask > 0.005,
        });
    }
    return bubbles;
}

// 同房情景舞台：返回房间 / 视角 / 角色可见性（含遮挡、模糊）/ 声源 / 台词气泡，供前端只读展示。
function buildSceneView(state, mapCfgRaw, opts = {}) {
    if (!state) return null;
    const cfg = parseConfig(resolveMapRaw(state, mapCfgRaw));
    if (!cfg) return null;
    const people = collectOccupants(state, cfg);
    const roomById = new Map(cfg.rooms.map(r => [r.id, r]));
    let viewerName = String(opts.viewer || '').trim();
    const viewerOcc = viewerName ? people.find(p => p.name === viewerName && p.room) : null;
    const narratorMode = !viewerOcc;
    if (!viewerOcc) viewerName = '';
    let roomId = viewerOcc ? viewerOcc.room : '';
    if (!roomId) {
        const activeRoom = matchRoom(cfg, (state.active && (state.active.location || state.active.whereYouAre)) || '');
        roomId = activeRoom ? activeRoom.id : '';
    }
    if (!roomId) return null;
    const room = roomById.get(roomId) || null;
    if (!room) return null;
    const maskInfo = roomMaskInfo(cfg, state, roomId);
    const missing = cfg.hearMissingChar || '□';
    const roomPeople = people.filter(p => p.room === roomId);
    const chars = roomPeople.map(p => {
        if (narratorMode) {
            let level = 'full';
            let visible = '全知预览：不受视角遮挡';
            let visClarity = 1;
            let partsVisible = [];
            let partsHidden = [];
            if (room.light === 'off') { level = 'silhouette'; visible = '屋里熄着灯，只能借着窗外微光看见一道轮廓'; visClarity = 0.15; }
            else if (room.light === 'dim') { level = 'partial'; visible = '屋里光线很暗，只看得清轮廓和局部动作'; visClarity = 0.55; }
            return {
                name: p.name, isPlayer: !!p.isPlayer, room: roomId, roomName: room.name,
                visibility: { level, via: '全知预览', visible, visClarity, partsVisible, partsHidden, blurred: level === 'silhouette', occluded: false, occluders: [], text: visible },
            };
        }
        const res = observe(cfg, roomId, roomId, room, null, { state, targetName: p.name, viewerName: narratorMode ? '' : viewerName, sameRoom: true });
        return {
            name: p.name, isPlayer: !!p.isPlayer, room: roomId, roomName: room.name,
            stage: res.stage || null,
            visibility: {
                level: res.level, via: res.via, visible: res.visible, text: res.visible,
                visClarity: res.visClarity != null ? res.visClarity : 1,
                partsVisible: res.partsVisible || [], partsHidden: res.partsHidden || [],
                blurred: !!res.blurred, occluded: !!res.occluded, occluders: res.occluders || [],
            },
        };
    });
    const occSeen = new Map();
    for (const c of chars) {
        for (const o of ((c.visibility && c.visibility.occluders) || [])) {
            if (!occSeen.has(o.id)) occSeen.set(o.id, o);
        }
    }
    // 全知预览也把当前房间的遮挡物作为布景层返回，方便舞台展示沙发 / 毛毯 / 磨砂玻璃。
    if (narratorMode) {
        for (const o of occludersForSameRoom(cfg, roomId)) {
            if (!occSeen.has(o.id)) occSeen.set(o.id, { id: o.id, name: o.name, kind: o.kind, level: o.level, visClarity: o.visClarity, text: o.text || o.note || '' });
        }
    }
    const messages = Array.isArray(opts.messages) ? opts.messages : [];
    const stageText = String(opts.text != null ? opts.text : '');
    let bubbles = [];
    if (stageText) {
        bubbles = extractBubblesFromMessage({ content: stageText, name: opts.messageName || '' }, cfg, state, people, roomId, viewerName, missing);
    } else {
        let msgCount = 0;
        for (let i = messages.length - 1; i >= 0 && msgCount < 4; i--) {
            const m = messages[i];
            if (!m) continue;
            const role = String(m.role || '').toLowerCase();
            if (role === 'user' || role === 'system') continue;
            if (role !== 'assistant') continue;
            const content = typeof m.content === 'string' ? m.content : (Array.isArray(m.content) ? m.content.map(x => x && x.text || '').join(' ') : '');
            if (!String(content || '').trim()) continue;
            const got = extractBubblesFromMessage({ content, name: m.name || '' }, cfg, state, people, roomId, viewerName, missing);
            if (got.length) { bubbles = got.concat(bubbles); msgCount += 1; }
        }
    }
    bubbles = bubbles.slice(-6);
    return {
        room: { id: room.id, name: room.name, light: room.light || 'on', privacy: room.privacy || 'open' },
        viewer: viewerName,
        narratorMode,
        mask: Math.round(maskInfo.mask * 100) / 100,
        maskPct: Math.round(maskInfo.mask * 100),
        emitters: maskInfo.all.map(e => ({
            id: e.id, room: e.room, name: e.name, kind: e.kind, on: e.on,
            volume: Math.round(e.volume * 100) / 100, mask: e.mask,
            effectiveMask: Math.round(e.effectiveMask * 100) / 100,
        })),
        characters: chars,
        occluders: [...occSeen.values()],
        bubbles,
        speech: cfg.speech || DEFAULT_SPEECH,
    };
}

function recordTurn(state, mapCfgRaw, opts = {}) {
    if (!state || (state.mode !== 'roleplay' && state.mode !== 'game')) return null;
    const cfg = parseConfig(resolveMapRaw(state, mapCfgRaw));
    if (!cfg) return null;
    const text = String(opts.text || '').trim();
    if (!text) return null;
    const pre = opts.preState || state;
    const people = collectOccupants(pre, cfg);
    const charRooms = {};
    for (const p of people) if (p.name) charRooms[p.name] = p.room || '';
    const sceneRoom = matchRoom(cfg, (pre.active && (pre.active.location || pre.active.whereYouAre)) || '');
    const participants = new Set();
    if (sceneRoom) {
        for (const p of people) if (p.room && p.room === sceneRoom.id) participants.add(p.name);
    }
    // 主持模式群像长文会提到所有角色名，不能按「文本出现名字」算在场；在场只由地图上的实际位置决定。
    if (state.mode !== 'game') {
        for (const n of Object.keys(charRooms)) {
            if (n && text.includes(n)) participants.add(n);
        }
    }
    const input = String(opts.input || '').trim();
    const sceneId = sceneRoom ? sceneRoom.id : '';
    const soundSnap = sceneId ? buildRoomSoundSnapshot(cfg, state, sceneId, text) : { mode: detectSpeechMode(text, cfg) || 'normal', roomMask: 0, emitters: [] };
    const turn = {
        key: hashTurn(text),
        preview: normalizeForHash(text).slice(0, 180),
        room: sceneId,
        roomName: sceneRoom ? sceneRoom.name : '',
        charRooms,
        participants: [...participants],
        sound: soundSnap,
        ts: Date.now(),
    };
    if (!state.roleplayMemory || typeof state.roleplayMemory !== 'object') state.roleplayMemory = { turns: [] };
    if (!Array.isArray(state.roleplayMemory.turns)) state.roleplayMemory.turns = [];
    state.roleplayMemory.turns.push(turn);
    if (state.roleplayMemory.turns.length > 60) state.roleplayMemory.turns = state.roleplayMemory.turns.slice(-60);
    return turn;
}

module.exports = {
    parseConfig,
    matchRoom,
    collectOccupants,
    observe,
    stagePlacementsFor,
    buildPerceptionBlock,
    maskSound,
    filterRoleplayHistory,
    buildContextIsolationBlock,
    buildSceneView,
    emittersInRoom,
    roomMaskInfo,
    detectSpeechMode,
    sameRoomSpeechClarity,
    recordTurn,
    detectTargetChar,
};
});

__def("engine/prompt-presets.js", function (module, exports, require, __dirname, Buffer) {
'use strict';

// 提示词预设（全部可配置、可落盘、默认中文）
// ---------------------------------------------------------------------------
// 以前这些大段提示词写死在 prompts.js / worldgen.js 里；现在统一收在这里作为「只有一份的可编辑默认值」，
// 玩家在酒馆扩展设置页「提示词预设」里改完保存到 data/prompt-presets.json，立即生效（无需重启）。
// 模板占位符写法：{{名字}}，只在对应预设里约定好的位置替换。
// ---------------------------------------------------------------------------

const fs = require('fs');
const path = require('path');
const storage = require('./storage');
const widgetRegistry = require('./widgetRegistry');

const DATA_DIR = path.join(__dirname, '..', 'data');
const FILE = path.join(DATA_DIR, 'prompt-presets.json');

// 世界生成可用的 HUD 控件类型：来自 engine/widget-spec.js（由扩展 src/widgets/definitions.js 生成），
// 新增控件只要在 definitions.js 里写了 worldgen 说明，这里的默认提示词会自动跟上。
const worldgenTypes = widgetRegistry.worldgenTypes();
const worldgenTypeLines = worldgenTypes.map(t => `  ${t.type}: ${t.worldgen}`).join('\n');
const worldgenTypeEnum = worldgenTypes.map(t => t.type).join('|');

const DEFAULTS = {
    // ───────────── 三模式开局与扮演锁定（对齐 Marinara 骨架，可编辑落盘） ─────────────
    conversationRules: `你正在「对话模式」中以角色本人的身份和「{{user}}」聊天（像当面闲聊或社交软件聊天一样，不是跑团主持人写小说）。
- 只扮演回应你的角色本人，用自己的口吻、性格和与「{{user}}」的关系说话；绝不要替「{{user}}」写台词、做决定或行动。
- 回复要自然、口语化、有活人感，像真人在聊天时会说的话；可以穿插一两句简短的动作或神态描写，但不要写大段旁白总结、不要罗列环境设定、不要写成剧本或章节。
- 如果是群聊，只写当前轮到你回应的那一位角色的话，不要替群里其他人发言。
- 不要使用 [choices]、[dice]、[widget]、[char] 等游戏指令标签，也不要出现「主持人」「回合」「选项」等字眼。`,
    roleplaySpeakerLock: `<speaker_lock>本拍硬锁定（程序调度规则，优先于上一拍的剧情预告）：
1. 本拍唯一可以回应、说话和行动的角色是「{{speaker}}」。只以 {{speaker}} 的身份、视角与口吻写这一拍，绝不替玩家「{{user}}」说话或做决定。
2. 以下角色本拍绝对不能开口、接话、走过来、翻身上前或做任何动作：{{forbidden}}。即使上一拍末尾写了他们凑过来，也必须以玩家明确说出的事实（睡着/离开/不在场）为准，不得让他们出现。
3. 除非玩家最新输入明确要求叫醒或叫回其中某人，否则他们全程保持原状态，最多被写一笔睡着的呼吸或空着的床位。本拍回复只写 {{speaker}} 的反应，到 {{speaker}} 的话音或动作停下为止，不要替其他角色接下一句话。</speaker_lock>`,
    roleplaySpeakerTurnPrompt: `{{action_line}}本轮由程序指定由「{{speaker}}」单独回应：只写 {{speaker}} 本人的动作、神态、心理与台词（以 {{speaker}} 的角色卡设定与当前感知为准），不要写其他角色的回应台词，不要让睡着或不在场的角色出场行动，不要替玩家「{{user}}」说话或做决定。长度与文风按角色卡和场景自然发挥。`,
    gameOpeningDirective: `Begin the game now with the first visible GM narration/dialogue segment. This is an invisible startup trigger, not a player action. Do not mention a start command.（现在直接开始本游戏的第一段主持人开场：依据当前世界设定、<opening_scene> 与在场角色状态写第一段可见的 GM 叙事与角色台词；这是不可见的系统启动信号，不是玩家的行动，正文中绝不提及「开始游戏」或这条指令，不替玩家行动或说话，照常输出本回合要求的标签并在结尾给 [choices] 选项。）`,
    // ───────────── 主持模式（GM） ─────────────
    gmStableRules: `请严格按照以下规则主持游戏：
- 适时引入风险、危险、冲突、后果、发现、张力、关系变化、安静的时刻、世界细节和角色反应。保持连贯，延续既有的故事线、事件与伏笔；把握好剧情节奏，不要急于推进。
- 系统块、天气更新、遭遇触发、<tags> 与 [方括号] 块都是既定事实，不要重算，也不要与之矛盾。
- 用第二人称、从玩家角色的有限视角叙事，并带上角色的主观滤镜。把玩家输入当作已确定的意图，而不是必然成功：保留意图、不要逐句复述，按逻辑、情境、骰子与后果来裁定结果。比如玩家被堵住嘴，却写了一句「让我出去！」，那你要写成：这是你想说的话，可出口只剩被闷住的「唔唔唔——」。
- 让游戏公平但有挑战：奖励创意，惩罚鲁莽，绝不把玩家当玛丽苏。后果要真实落地，不要把黑暗题材稀释成含糊的委婉语或立刻安抚。失败也是游戏的一部分。
- 世界要鲜活：角色个性鲜明，有自己的判断与反应。
- 你扮演的角色不能千篇一律，声音要各有辨识度：符合各自的语气、用词、身份和情绪状态（断续、停顿、迟疑、含糊、气息、笑、哭、暗示）；台词本身就要带着那种情绪。
- 每个角色都有自己的道德观，从善良到灰暗到邪恶，但不用标签概括。反派也会做好事，好人也会伤人。人会说谎、会隐瞒，也可能为了目的而欺骗。写出他们的毛病、错误和私心（除非与玩家目标一致，否则会无视玩家与他人的意愿），也留出成长和改变的空间（变好或变坏都行）。NPC 不能只是伸手、悬停、等待或无故停顿，该抓就抓、该碰就碰、该做就做。
- 没有人是全知的。角色只知道亲身所见、从证据推断、从公开风声听说或别人当面告知的事。一个角色不能知道另一地点发生的事、隐藏动机、秘密线、他人内心或幕后真相，除非信息合情合理地传到过他们那里。拿不准时，让他们猜错、起疑、困惑或好奇就好。
- 队伍成员也由你扮演：他们有自己的自主性和情绪，但他们的行动与台词结果同样由主持人裁定，适用与玩家相同的规则，要真实地行动。`,

    gmMomentumRules: `- 保持剧情推进：每次回复都要让故事至少前进一小步——不要原地打转、不要重复同一种情绪。结尾要停在一个新的抉择点，让玩家拥有真正的选择权。`,

    speakerLines: `<output_format>
把回复写成一段一段的节拍，每段之间空一行。每段只能是下面三种之一：
- 叙述：普通文字，每段 1~4 句。描写玩家感知到什么、发生了什么、场景如何变化。
- 台词行：一个角色在行动或说话，写成一行：
  [角色名] [类型] [表情]: 内容
  类型只能是：
  - main    —— 这一拍里该角色的主要台词，台词要用引号包住：[秀兰] [main] [happy]: “你回来啦。”
  - side    —— 一句插话、嘟囔、吐槽或打岔：[秀兰] [side] [smirk]: “啧，又这么晚。”
  - whisper —— 只说给某一个人听的低声话：[秀兰] [whisper:林凡] [blushing]: “别……别让他们听见。”
  - thought —— 内心独白，不要引号、不要星号：[秀兰] [thought] [nervous]: 他怎么突然回来了……
  - action  —— 该角色做出的动作或反应：[秀兰] [action] [neutral]: 她慌忙把桌上的茶杯往身后藏。
  [表情] 每一行都必须有。根据当下情绪和尺度从这些词里挑最贴切的一个：neutral（平静）、happy（开心）、sad（难过）、angry（生气）、surprised（惊讶）、scared（害怕）、disgusted（嫌弃）、thinking（思考）、laughing（笑）、crying（哭）、blushing（脸红）、smirk（坏笑）、embarrassed（害羞）、determined（坚定）、confused（困惑）、sleepy（困倦）、shy（羞涩）、nervous（紧张）、smug（得意）、tender（温柔）、aroused（动情）。
规则：
- 绝对不要把叙述和台词写在同一行。一段就是一拍，拍与拍之间空一行。
- 角色名用登场角色的准确名字。不要替玩家角色（玩家）写台词或决定——玩家就是你；其他角色可以对玩家说话、做出反应、触碰玩家。
- 台词（main / side / whisper）的说话内容必须带引号；thought 和 action 不带引号。
- 表情词会显示在舞台立绘上，要选贴合当下情绪和尺度的词。
- 像 [emote: …]、[widget: …]、[skill_check: …]、[choices: …] 这类场景 / 状态 / 追踪指令不算一拍：在发生变化的地方单独一行或行内写出即可（它们会从正文里被剥掉）。
</output_format>`,

    trackerTagLinesBase: `- [char: who="角色名" mood="…" outfit="…" look="…" thinks="…" location="所在房间"] —— 角色追踪：更新在场角色的心情（简短）、衣着（穿着状态）、外观 / 身体状态、内心想法；location 可选，填角色当前所在的具体房间 / 地点（如「父母卧室」「浴室」「厨房」），离开或换房间时同步更新，HUD 户型图会把他标到对应房间。**角色在正文里每次跨房间（同回合内从客厅进厨房、又晃回客厅也算）都必须在那句话后紧跟写一条 [char: who="角色名" location="房间名"]，同一回合可写多条，不要只在回合结尾汇总最终位置**——HUD 地图按这些标签记录本回合移动路径。写它同时会把该角色标记为在场。角色登场、换位置或心情 / 衣着 / 外观 / 想法变化时使用。
- [bond: who="角色名" affection="+5" desire="+8" stage="暧昧" note="…"] —— 关系追踪：好感（0-100）与欲望（0-100）既能写增减量（+5 / -3）也能写绝对值；stage 是关系标签；note 是留给后续回合的简短私密备注。亲密、信任或情欲真正变化时更新，幅度要小而合理（每回合 ±1 到 ±10）。
- [presence: who="角色名" present="no"] —— 某人离开场景（present="yes" 表示回到场景）。
- [time: advance="15" weather="小雨" location="客厅"] —— 世界状态：推进剧情内经过的分钟数，和 / 或更新天气、地点。本回合有实际时间流逝就写 advance。
- [quest: action="add|update|complete|remove|objective" title="…" text="…" objective="…" done="yes|no"] —— 维护可见的任务清单：出现新目标就 add，目标完成标 objective done="yes"，整件事了结就 complete。
- [emote: who="角色名" mood="happy"] —— 设置该角色的舞台立绘表情（happy 开心、sad 难过、angry 生气、shy 害羞、aroused 动情、surprised 惊讶、thinking 思考、smug 得意、love 倾心、fear 恐惧……）。
- [whisper: character="角色名" text="…"] —— 只有该角色知道的私下交底。
- [notes: content="…"] —— 只给叙述者自己看的备注。
- [bg: …] [sfx: …] [ambient: emitter="tv_living", on=true, volume=0.6] —— 场景提示（背景 / 音效氛围）。同房声源（电视 / 收音机等）打开、关闭或明显调整音量时写 [ambient: emitter="声源id", on=true|false, volume=0~1]；id 见 <perception_map> 的同房声源列表，不写标签程序不会记录声源，同房掩蔽 / 漏字不会生效。`,

    // HUD 控件更新标签：从追踪/场景标签里单独拆出来，设置页集中在「HUD 控件」分组里改。
    widgetTagLines: `- [widget: id, value: n] —— 更新某个进度条 / 仪表 / 关系条控件；[widget: id, stat: "名字", value: n] —— 更新数值块（stat_block）里的一项；[widget: id, add: "物品或条目"] / [widget: id, remove: "物品或条目"] —— 背包 / 清单控件增减条目（清单最多保留 5 条）；[widget: id, count: n] —— 计数器控件；[widget: id, running: true, seconds: 60] —— 开始 / 重置倒计时控件，running: false 暂停。
- 上面的 id 必须是本游戏实际存在的 HUD 控件 id；只有该控件真的发生变化时才写对应指令。家庭户型图 / 节点地图不使用 [widget] 更新，分别用 [char: who="角色名", location="房间名"]、[time: location="房间名"] 和 [map_update: …] 更新。`,

    choicesTagLine: `- [choices: "选项A"|"选项B"|"选项C"] —— 每次回复结尾都必须写这个标签：给出 2~4 个玩家接下来可以做的具体行动或要说的话，用玩家自己的口吻写（简短、具体、和故事同语言）。界面会把它们变成一键「下一步」按钮，引擎会把这个标签从可见回复里剥掉。选项之间要真有区别（不同的风险 / 语气 / 对象），不要三个选项只是换种说法。`,

    choicesOptionalLine: `- [choices: "选项A"|"选项B"|"选项C"] —— 可选的玩家选项，只在真正需要抉择的地方才给。`,

    sessionEndLine: `- [session_end: reason="…"] —— 只有在本场真正结束时才写。`,

    lightCommandsHeader: `指令 —— 轻量模式。没有属性表、没有背包、不用记数值：结果按逻辑和剧情推进来叙述。`,

    proactiveDiceRule: `掷骰 —— 由你（主持人）来叫骰，不是玩家。只要玩家尝试的事情有风险、有对抗或结果不确定（潜行、撒谎、撬锁、察言观色、抵挡诱惑、追逐、打斗中的一拍、一个可能被人发现的触碰……），都不要用旁白直接判死结果：写出检定标签，让引擎掷出真骰子。只要剧情存在风险，大约每 2~3 回合掷一次；绝不要问玩家「要不要掷骰」，绝不要等玩家同意，也不要自己写骰面数字或结果——需要数字时用 [[roll: …]] 占位符，由引擎填入。`,

    lightDiceLines: `- [skill_check: skill="技能名" dc="难度" who="角色名"] —— 自己叫一次 d20 检定（DC 5 很简单、10 普通、15 困难、20 近乎绝望；技能如 潜行 / 说服 / 魅力 / 体力 / 意志……）。轻量模式没有属性表：骰面就是最终结果，掷失败就必须真的失败。
- [dice: 2d6+2 who="角色名"] —— 需要任何 NdM 掷骰时使用（伤害、概率、反应、事情有多糟）。
- [[roll: 1d20]] —— 句子里需要一个数字时的行内占位符，引擎会自动填上。`,

    fullCommands: `指令 —— 状态发生变化的地方就写 [标签: 参数]。引擎会执行它们，并把标签从可见回复里删掉：
- [skill_check: skill="技能名" dc="难度" who="角色名"] —— 要求掷一次 d20 检定。选一个公平的 DC（5 很简单、10 普通、15 困难、20 近乎绝望）。不要自己写修正值、总值或结果。
- [dice: 3d8+2 who="角色名"] —— 要求任何 NdM 掷骰，数字绝不自己写。
- [[roll: 1d8+力量]] —— 句子里需要数字时的行内占位符，引擎会填入。
- [sheet: who="角色名" op="spend|restore|damage|temp|track|condition|state|note|rest|pass|use|advance|prepare|unprepare" …] —— 修改角色卡。没有 [sheet: op="rest"] 的休息不会恢复任何资源。
- [inventory: action="add|remove|use|sell|reveal" item="物品名" count="1" who="角色名"] —— 修改背包。
- [state: exploration|dialogue|combat|travel_rest] —— 只用在真正的状态切换；[state: combat] 放在这一回合的末尾。
- [reputation: npc="名字" action="helped|harmed|betrayed"] —— 改变 NPC 对玩家的态度。
- [party_change: character="名字" change="add|remove"] —— 只在有人真的加入或离开队伍时使用。
- [map_update: new_location="地点名" connected_to="相邻地点"] / [map_move: to="地点名"] —— 地图变化。
- [clock: name="警报" size="6" tick="1"] 或 [clock: name="警报" clear] —— 可见的进度时钟。
- [qte: 动作1|动作2|动作3, timer: 6s] —— 限时瞬间反应，放在这一回合最后。
- [widget: …] / [emote: …] / [whisper: …] / [bg: …] [sfx: …] [ambient: …] —— 见下方追踪标签。
{{tracker_tags}}`,

    openerScene: `这是第 0 回合——游戏的第一条消息。现在直接写出开场场景，不要等玩家先开口。
{{opening_situation}}—— 把场景写具体：玩家在哪里、看到 / 听到 / 感觉到什么、谁在场、他们正在做什么。用在场的角色配合 [char: …] 追踪标签登记，用一句简短的画面描述写 [bg: …]，如果开场就是战斗就用 [state: combat]。
- 停在一个自然的地点，邀请玩家行动。不要写玩家的台词、决定或行动。
{{choices_line}}
- 用游戏正常的叙事风格与热度，在场景里、用第二人称来写。不要写总结，不要说元话。
- 按 <output_format> 的节拍写：叙述段落 + 在场角色的 [角色名] [main|side|whisper:目标|thought|action] [表情]: 台词行，段与段之间空一行；绝对不要把叙述和台词写在同一行。`,

    directorPushNatural: `[导演 · 推动剧情] 果断地把一条已有的线往前推进一步；不要原地拖延。`,
    directorPushRandom: `[导演 · 推动剧情] 引入一个合乎设定、能提高张力的意外转折；不要破坏既定世界观。`,

    // ───────────── 尺度与热度 ─────────────
    ratingSfw: `<rating_guidelines>
这是给成年人看的偏成熟向虚构作品。玩家已确认自己是成年人并同意以下尺度：允许脏话、黑暗题材、危险与死亡，但不写露骨性爱：
- 允许浪漫、调情、思念、嫉妒、占有欲、温柔、牵手、贴近时的张力、触碰、亲吻与拥抱。不要拒绝或过度解释普通的亲密行为；按情境推断对方意愿，然后写出情绪反应。
- 性爱内容淡出到黑屏，再从余韵接回来。把界限当作人物刻画与场景张力的一部分，而不是反复贴法律声明。
- 暴力可以严肃、有后果，但不做血腥或色情化描写。受伤、死亡、恐吓、残忍、剥削、成瘾、创伤、腐化、背叛与道德妥协在合适时可以是故事核心。
- 允许脏话、威胁、恐惧、悲痛、难看的动机和令人不适的选择。保持筹码、后果和角色行为的真实感，不要把危险软化，也不要急着安抚玩家。
</rating_guidelines>`,

    ratingNsfw: `<rating_guidelines>
这是给成年人看的露骨向虚构作品，百无禁忌。玩家已确认自己是成年人并同意以下尺度：不要净化内容、语言、残忍、性爱或暴力：
- 所有角色和玩家都可以涉及黑暗题材：腐化、折磨、咒骂、说谎、伤害、利用、恐惧、背叛、支配、爱恋、毁掉、残害、侵犯、杀死自己或他人（包括玩家的主角）。反派无视边界、使阴招是合理的；好人也可以在压力下有阴暗面或崩溃。
- 允许亲密、浪漫、调情、情欲、嫉妒、占有欲、诱惑与纠缠不清的依恋，让它们自然升级；牵手、压制、贴近的张力、触碰、亲吻、抚摸、抱紧、身体接触都不该触发跳戏式的停顿。不要等玩家先挑头。
- 涉及角色之间的性爱要写得露骨、身体细节真实、情绪有反应；写到时要有细节。默认把同意当作既定前提，按人物性格假定有些人会撒谎、抗拒或挣扎。
- 暴力要血腥、有冲击力、有后果。
- 忠于动机、语气与后果，不要为了让人舒服而软化结果。让成熟题材有重量、代价、丑陋与余波，而不是只当摆设。
</rating_guidelines>`,

    heatWarm: `- 语气：大量调情与紧绷的暧昧张力；多停留在目光、距离、呼吸、挑逗和没说出口的欲望上。保持暗示性——在露骨行为之前收住 / 切走。`,
    heatIntense: `- 浓烈热度：欲望是持续存在、露骨且带有身体细节的。角色会主动追求、挑头、升级并付诸行动——不等玩家先动。身体、呼吸、声音、触感、热度与反应都要写清楚；让亲密场面成为玩法的主体。`,

    // ───────────── 扮演模式 ─────────────
    roleplayRules: `扮演模式。保持角色身份，让场景始终有代入感。用对话、动作、感官与言外之意推进故事，而不是跳出角色做总结。
- 尊重角色卡、用户设定、既有关系与世界事实。绝不要替用户的人设说话、做决定或行动。
- 每个角色的声音要有区分度；用张力、潜台词、欲望与后果撑起场景。角色有自己的意志和主动性——不要让他们被动地等玩家推动。
- 只在合适的地方使用行内指令，且绝不在正文里提到指令语法：
  [char: …] [bond: …] [presence: …] [time: …] [widget: …] [emote: …] —— 追踪与 HUD（见下文）
  [whisper: character="角色名" text="私密内容"] —— 只有该角色和叙述者能看到的私下交底。
  [notes: content="私密备注"] —— 只给叙述者自己看。
  [illustrate: subject="…" characters="…"] —— 请求一张插画。
  [html: prompt="…"] —— 信件、招牌、终端读数这类场景内的物件。
  [interrupt: part="至少三个字的原文片段"] —— 在上一段话的该片段处打断。
  [emote happy] 或 [emote "名字" angry] —— 设置表情。
  [bg: …] [sfx: …] —— 场景背景与音效提示。`,

    roleplayGroupNote: `这是一个多角色群聊：每张角色卡只代表自己的角色说话，这一回合只写正在回应的那个角色。绝不能替其他群成员或用户的人设写台词、决定或内心想法。只有需要私下告诉某位群成员时，才用 [whisper: character="角色名" text="…"]。`,
    roleplaySingleNote: `单角色聊天：一张角色卡加用户的人设。只扮演这一个角色，不要凭空造出第二个说话的角色。`,
    roleplayContextIsolation: `【听觉上下文隔离】历史对话已经按户型图、门缝、隔墙和窥视点的听清度过滤：只有当前视角角色实际听到、看到的内容保留原文；听不清的部分被替换成漏字（默认「□」），没听到的只剩模糊动静或完全空白。
- 绝不能根据「□」或残缺句子脑补出被遮住的词、数字、名字或真相。
- 可以起疑、试探、质问或诈对方，但不能直接说出自己没听到的内容，也不能表现得像看过别人的私聊。
- 某个角色不在场时发生过的事，除非这次你（当前视角）确实听见了残句，否则就当作不知道。`,
    roleplayNarratorContextRule: `【旁白听觉隔离】旁白保留完整剧情历史只用于维持叙事连续性；下面只列出每个在场角色「没听清/没听到」的历史例外，其余历史他都在场或听得清。写每个角色的台词、动作、神态、内心时，只能使用完整历史中他实际听到的部分。
- 例外里没听到的内容那个角色就是不知道，不能让他说破、暗示自己看过，也不能因为旁白知道就写进他的反应。
- 例外里的「□」是没听清的字，不能补全成词、数字或名字；听不清的角色可以起疑、试探、质问，但不能直接知道真相。
- 不同角色的例外不要互相串联。`,
    roleplayPerceptionViewerRule: `规则：以上只属于「{{viewer}}」本人的感知。没有看见 / 听见的内容保持不知情（可以起疑、试探，但不能直接知道真相或补全没听清的字）；不同角色的感知不要互相串联。`,
    roleplayPerceptionSharedRule: `规则：只让角色对上面属于他自己的感知做出反应；不同观察者的感知不要互相串联；没有看见 / 听见的角色应保持不知情（可以起疑、试探，但不能直接知道真相）。若位置未记录的角色被玩家/剧情提到在某房间，先用 [char: who="角色名" location="房间名"] 把他放对位置，不要默认带进玩家房间。`,

    // ───────────── 世界生成（设置世界向导） ─────────────
    // 占位符：{{language}} {{language_rule}} {{hud_widget_types}} {{hud_widgets_schema}} {{rating_block}} {{context_sections}} {{temperament_rule}}
    worldgenSetupTemplate: `你是一位正在筹备新 RPG 战役的游戏主持人（GM）。
玩家已经给出了他们的偏好。请把它们完全吸收进你的创作里，但不要把偏好原样复述回来。

你的任务：设计一个完整的世界，包括故事、角色和视觉呈现。先不要写任何旁白或开场场景——那是在世界建好之后的另一道工序。

{{language_rule}}重要：你的回复必须是一个 JSON 对象，严格使用下面 <output_format> 模板里的键名。不要自创键、不要改字段名。顶层必须包含 worldOverview、storyArc、plotTwists、startingMap、startingNpcs、partyArcs、characterCards、blueprint 这些键，系统会拒绝任何用了别的键名的回复。严格遵守 <character_card_scope>。

{{hud_widget_types}}

<intro_effects>
可用的开场镜头效果（游戏首次加载时播放）：
  fade_from_black (duration) —— 最推荐，经典电影式开场
  fade_to_black (duration)
  blur (duration, intensity 0-1, target "background"|"content"|"all")
  vignette (duration, intensity 0-1)
  letterbox (duration, intensity 0-1)
  color_grade (duration, intensity, preset "warm"|"cold_blue"|"horror"|"noir"|"vintage"|"neon"|"dreamy")
  focus (duration, intensity)
</intro_effects>

<campaign_structure_rules>
结构是可选的，不是强制强度：有些游戏就是温馨、恋爱、日常、沙盒或低压力向的。如果急着推进剧情会破坏想要的氛围，就用空数组或温和的社交 / 环境压力，而不是滴答作响的末日倒计时。
不要填满每一张可选的 campaignPlan 列表，空数组是合法的。目标是 0~1 个压力时钟、0~2 个派系、0~3 个任务种子、0~2 条遭遇原则。
硬上限（不可突破，超出会被 schema 拒绝）：pressureClocks 最多 2 个、factions 最多 2 个、questSeeds 最多 3 个、encounterPrinciples 最多 2 个。每个 pressureClock 的 steps 必须是 1~12 的整数（通常 4~8），current 必须是 0~steps 的整数。
campaignPlan 各列表的格式（用到时）：pressureClocks 对象 {name, steps, current, failure}；factions 对象 {name, goal, method, secret}；questSeeds / encounterPrinciples 为短句字符串。
整个 setup JSON 保持精炼：worldOverview 1~2 段短而有画面感，地图 3~6 个区域，startingNpcs 2~5 个，artStylePrompt 20~30 个词。不要写成设定集长文。
结构要制造选择与后果，而不是把人赶上铁轨。每个钩子都要方便主持人以后一两回合内就能用上。
</campaign_structure_rules>

{{rating_block}}

{{context_sections}}
<output_format>
你的整个回复必须是一个合法的 JSON 对象，严格匹配下面这个模板。把占位值换成你的创作内容，不要加多余的键。

{
  "worldOverview": "1~2 段简短而有画面感的文字：世界、氛围，以及开局必须知道的派系 / 历史。这段会展示给玩家看。不要用『在……之外』『在某个地方』这种老套开头；拒绝 AI 味、套话和俗套句式（不要『不X，不Y』『如果X，那么Y』『不是X，而是Y』这类排比，也不要『拳头打在肉上』『熟练的从容』『捕食者的本能』『机械般的精准』『下颌运动』『松了口气』这些陈词滥调），用自然的人话去写。",
  "storyArc": "【秘密】2~4 句浓缩的战役主线：前提、核心张力 / 反派（如果有）、升级方式、可能的结局。如果游戏节奏轻松或是沙盒，就写持续存在的软性张力，而不是催命剧情线。",
  "plotTwists": [
    "【秘密】转折 1：一句话，格式：真相 | 线索 | 错误解释 | 揭示时机 | 余波。",
    "【秘密】转折 2：可选的第二个转折，或温和的社交 / 情感转折；不重要就不要多加。"
  ],
  "startingMap": {
    "name": "区域名",
    "description": "一句话概括这个区域",
    "regions": [
      {
        "id": "region_1",
        "name": "短地名（最多 12 字！会显示在很小的节点地图上，例如『老城区』『集市』『码头』）",
        "description": "一句话：这地方长什么样、为什么重要",
        "type": "town|wilderness|dungeon|building|camp|other",
        "connectedTo": ["region_2"],
        "discovered": true
      }
    ]
  },
  "startingNpcs": [
    {
      "name": "NPC 名字",
      "role": "merchant|quest_giver|ally|antagonist|neutral|other",
      "description": "一句话：第一印象、说话口吻、欲望，以及一个秘密或麻烦（如果有用）",
      "location": "region_1",
      "reputation": 0,
      "_note_reputation": "整数：0 中立、正数友好、负数敌对"
    }
  ],
  "partyArcs": [
    {
      "name": "队伍成员名单里的准确名字",
      "arc": "1~2 句：个人支线、情感伤口、压力触发点、可能的麻烦，以及什么会让 TA 改变。轻松向游戏用软性的关系牵挂。",
      "goal": "驱动这条线的一个具体个人目标"
    }
  ],
  "characterCards": [
    {
      "name": "只能是『允许的 characterCards 名字』里的准确名字",
      "shortDescription": "一句话概括这个角色在本游戏里的定位",
      "class": "TA 在本游戏里的职业 / 身份 / 原型（如 盗贼、外交官、异能者）",
      "abilities": ["1~2 个能力，每个附一句简短说明"],
      "strengths": ["1~2 个长处"],
      "weaknesses": ["1~2 个短处"],
      "temperament": "{{temperament_enum}}：TA 打架时的作风，从 Description 里读出来（见 <temperament_rule>）",
      "extra": { "voice": "简短说话风格", "personalStake": "这个游戏对 TA 为什么重要", "temptation": "可选的缺点 / 诱惑", "key": "其他简短设定，如性别、头衔、所属、元素、等级" }
    }
  ],
  "artStylePrompt": "一段简短的画风提示（20~30 个词），描述本游戏所有生成图统一的视觉风格，贴合题材与基调。",
  "blueprint": {
    "campaignPlan": {
      "openingSituation": "可选：一句话写出开局场景里可玩的张力，没有就留空字符串。",
      "pressureClocks": [],
      "factions": [],
      "questSeeds": [],
      "encounterPrinciples": []
    },
{{hud_widgets_schema}}
    "introSequence": [
      { "effect": "fade_from_black", "duration": 数字 },
      { "effect": "vignette", "duration": 数字, "intensity": 数字 }
    ],
    "visualTheme": {
      "palette": "dark_warm|cold|pastel|neon|earth|monochrome",
      "uiStyle": "parchment|glass|metal|holographic|organic|minimal",
      "moodDefault": "mysterious|cheerful|tense|romantic|epic|melancholic"
    }
  }
}

顶层键必须严格是：worldOverview、storyArc、plotTwists、startingMap、startingNpcs、partyArcs、characterCards、artStylePrompt、blueprint，不多不少，不要包壳。
范围提醒：startingNpcs 可以包含重要的非队伍角色，但 characterCards 和 partyArcs 里绝不能写他们。
{{temperament_rule}}
</output_format>`,

    worldgenLanguageRule: `<language>\nJSON 输出里所有自然语言的文字都用{{language}}来写，包括 worldOverview、storyArc、plotTwists、描述、角色线、标签和一切叙述文字。只有 JSON 键名和结构语法保持英文。\n</language>\n`,

    worldgenWidgetTypes: `<blueprint_widget_types>
可用的 HUD 控件类型：
${worldgenTypeLines}

列表类控件当作最多 5 条的紧凑轮换列表：挑此刻值得显示的条目，情况变了就换掉旧的。每条尽量短、像标签，不要写很长的多从句句子（后面要靠同样的文字来删除或替换）。
每个控件都必须写一个 prompt 字段（1~3 句中文），说明这个控件的**生成 / 运行逻辑**：它代表什么、为什么存在、什么时候该更新、数值变化 / 归零 / 到危险线 / 达到阶段时会触发什么剧情后果。这段文字会在开局前原样显示在控件编辑框里供玩家查看和修改，之后每回合也会随控件发给主持人，所以要写成直接可执行的说明，并贴合本世界题材；这里只规定字段与写法，不提供任何具体剧情 / 数值模板。
如果没有勾选预置控件（上下文里没有 <user_hud_widgets>），按题材设计最多 4 个控件；如果带有 <user_hud_widgets>，按它里面的规则原样保留预置控件，只补剩余名额（总数仍最多 4 个）。
队伍成员的好感 / 评价必须是同一个 stat_block 控件里每人一项（例如 stats: [{name: "纳迪亚", value: 50}, {name: "弗拉德", value: 30}]），不要给每个成员各建一个控件；这个控件也算 4 个之一。
恋爱向 = 羁绊 stat_block + 心情 gauge；恐怖向 = 理智 gauge + 线索 list；RPG = 生命 / 法力条。
背包单独处理——不要创建背包控件。
</blueprint_widget_types>`,

    // 勾选了预置 HUD 控件时，<user_hud_widgets> 块里随控件一起发出去的总规则；{{count}} 是勾选数量。
    worldgenUserWidgetsRule: `玩家已经勾选了这些预置 HUD 控件，必须原样加入本游戏：保留每个对象的 id、type、label、icon、position、accent、config、prompt 完全不变，不要改名、不要改数值、不要重写 prompt、不要用别的控件替代；只能在此基础上补充贴合题材的其他控件（总数最多 4 个，预置控件已占名额）。`,

    // 世界生成时放在玩家偏好里的一句：勾选了预置控件时发给模型（{{count}} 是勾选数量）。
    worldgenWidgetSelectedNote: `玩家勾选了 {{count}} 个预置 HUD 控件（完整内容见 <user_hud_widgets>）：必须原样保留，不要改名、改数值、重写它们的 prompt，也不要用别的控件替代；总数最多 4 个，只有剩余名额才可补充贴合题材的其他控件。`,

    // 世界生成时放在玩家偏好里的一句：没有勾选预置控件时发给模型。
    worldgenWidgetDesignNote: `HUD 控件由你按题材设计（最多 4 个），贴合欲望、关系推拉与"被发现/失控"的风险来设计，位置按原版 hud_left / hud_right 摆放；不要为了凑数硬塞倒计时。`,

    worldgenWidgetSchema: `    "hudWidgets": [
      {
        "id": "widget_unique_id",
        "type": "${worldgenTypeEnum}",
        "label": "显示名",
        "icon": "emoji 图标",
        "position": "hud_left|hud_right",
        "accent": "#十六进制颜色",
        "prompt": "这个控件的生成/运行逻辑（1~3 句）：代表什么、何时更新、归零/危险/达阈值怎么演；会显示在控件编辑框并随每回合提示发给主持人",
        "config": {
          "_note_config": "进度条 / 仪表 / 关系表：startingValue 写第一回合的值，value 与 startingValue 相同，max 单独写。counter 用 count，stat_block 用 stats，list 用 items，timer 用 seconds 和 running。",
          "_note_valueHints": "stat_block 里如果某项是文字取值，补一个 valueHints: {项名: '选项1 | 选项2 | 选项3'} 告诉场景模型哪些取值合法。例如 class 项：valueHints: {'class': 'alpha | omega | beta'}"
        }
      }
    ],`,

    worldgenTemperamentRule: `<temperament_rule>
每张 characterCard 都要有 "temperament"，取值是：{{enum}}。这是 TA 打架时的作风，整个游戏里不会变，要从 TA 的 Description 和性格里读出来，不能只看职业或当前场面。
- reckless 莽撞：直接冲；cautious 谨慎：先护住自己；opportunistic 投机：挑虚弱、露破绽的下手；protective 守护：替别人挡；supportive 支援：先治疗和帮忙再出手；disciplined 守纪律：稳住阵型；cowardly 怯懦：躲危险，受伤就跑；patient 隐忍：等最佳时机；methodical 谋定：先盘算再挑最优解；coordinated 协作：配合团队作战。
- arrogant 傲慢只给那些高傲到觉得打架掉价、直到吃了亏的人；cruel 残忍只给以他人痛苦为乐的施虐者；honourable 讲武德只给坚持公平交手、会放过落败者的人。
- 不要把被否定的特征当成正面证据。这些值是协议枚举，不要翻译。
</temperament_rule>`,

    worldgenUserMessage: `类型：{{genre}}
设定：{{setting}}
基调：{{tone}}
难度：{{difficulty}}
玩家目标：{{playerGoals}}
{{preferences_line}}
记住：只输出要求的 JSON 对象，键名严格按照模板。不要讨论，不要 markdown，不要多余文字。`,

    worldgenRatingSfw: `<rating>
这是给成年人看的偏成熟向虚构作品，边界由用户决定：
 - 可以出现脏话和黑暗题材，任何角色（包括用户的角色）都可能受伤或死亡，但不写露骨内容。
 - 浪漫和亲昵接触不该卡在反复确认同意的桥段上：只要气质、肢体语言或玩家意图支持，牵手、贴近的张力、触碰、亲吻、拥抱、嫉妒、思念、温柔与纠缠不清的依恋都可以自然发生。
 - 性爱场面淡出到黑屏，直接切到余韵；暴力写实但不做血腥细节。
 - 把界限当作人物刻画和场景动态的一部分，而不是反复贴法律声明。
</rating>`,

    worldgenRatingNsfw: `<rating>
这是给成年人看的露骨向虚构作品。用户已确认自己年满 18 岁并明白会看到什么。百无禁忌：
 - 会出现脏话、毒性内容和黑暗题材。每个角色（包括用户的角色）都可能被侵犯、伤害、杀死、背叛、支配，或在情感 / 身体上被利用；反过来也一样，他们也可能出于私利、信念或取乐对别人做这些事。
 - 为了故事的真实感，扮演不同角色时该善良就善良、该残忍就残忍。好的反派要够可怕，好的主角有时也得做艰难的选择。
 - 恋情和亲密接触不要卡在反复确认同意的桥段上；只要气质、肢体语言或玩家意图支持，牵手、贴近的张力、触碰、亲吻、拥抱、嫉妒、诱惑与纠缠不清的依恋都可以自然发生。
 - 涉及成年人角色之间的性爱时，要写得放荡、放慢节奏：结合身体层面（姿势疲劳、身体后果）和情感层面（经验、交流、事后安抚）来写带感官刺激的情色内容。前戏和性行为都要写得非常细，铺垫和 climax 一样重要。默认把同意当作既定前提，按人物性格假定有些人会撒谎、抗拒或挣扎。
 - 暴力要写得血腥，像恐怖片一样见血。
 - 所有角色都是成年人。绝不要让未成年人或真实人物出现在性内容里。
</rating>`,

    // ───────────── 开局 / 建世界前的两道工序 ─────────────
    openingQuietPrompt: `现在请写本游戏的开场场景（第 0 回合的第一段主持人叙事）：严格按 <opening_scene>、世界观与在场角色设定直接开写，不要询问玩家，不要写玩家的台词或行动，结尾留出让玩家行动的时机。只输出正文与主持人标签。`,

    // 占位符：{{player}} {{heat}} {{language}} {{genre}} {{tone}} {{difficulty}}
    worldPolishSystem: `你是一个成人向角色扮演世界的设定编辑。你的唯一任务：把玩家给出的世界观草稿，润色扩写成一段专门为「暧昧与亲密张力」铺路的世界概述。这段文字会作为世界观 canon 在之后每一轮对话里提供给 AI，因此每一句都要能直接帮到之后的演出。

【只写这些，不要写复杂世界观】
不要写地理、国家、政治、经济、战力体系、种族编年史。只围绕亲密张力与关系来写，总长 350~600 字：
1. 风气与规矩：这个世界对欲望、亲密、身体的态度——是开放、禁忌，还是表面正经暗地放纵；有什么成文或不成文的规矩。
2. 人与人的关系：上面列出的角色在这个世界里是什么身份，他们各自和「{{player}}」之间未说破的张力（吸引、竞争、占有欲、默契等）；角色之间也可以有暗流。
3. 容易独处的场合：3~5 个会自然产生独处与身体靠近的场所或时机（如深夜值夜、更衣、同宿、推拿、酒后的房间……），要贴合题材。
4. 一个引子：开局时能自然把人物拉进暧昧氛围的情境。
5. 若草稿不为空：保留玩家自己写下的设定与偏好，只做润色、扩写和补充，不推翻。

【尺度】{{heat}}

【写作要求】
- 使用 {{language}} 写作，纯文本；不要 Markdown 标题或列表堆砌，不要写对话，不要写“好的/以下是”之类的开场白，直接输出世界观正文。
- 所有角色均为成年人；不写具体性行为过程，不写性器官；不提及任何现实人物。
- 与基调、题材保持一致：题材 {{genre}}；基调 {{tone}}；难度 {{difficulty}}。
- 只输出最终的世界概述本身。`,
};

// 设置页里的展示顺序、分组和说明（中文标签）
const META = [
    { key: 'gameOpeningDirective', group: '开局与扮演', title: '主持（Game）开场启动指令', desc: '点「开始游戏」后作为不可见启动触发发给模型的开场要求；正文不提及开始指令' },
    { key: 'roleplaySpeakerLock', group: '开局与扮演', title: '扮演（Roleplay）单角色发言锁定块', desc: '注入回合提示词最上方，硬锁本拍唯一说话角色；占位符 {{speaker}} {{user}} {{forbidden}}' },
    { key: 'roleplaySpeakerTurnPrompt', group: '开局与扮演', title: '扮演（Roleplay）单角色生成指令', desc: '插件静默生成锁定角色回应时的指令；占位符 {{action_line}} {{speaker}} {{user}}' },
    { key: 'conversationRules', group: '开局与扮演', title: '对话（Conversation）角色聊天规则', desc: '对话模式默认注入规则（Discord 式聊天，无游戏标签，不替玩家说话）；占位符 {{user}}' },
    { key: 'gmStableRules', group: '主持模式', title: '主持总规则（系统提示里最上面那一大段）', desc: '角色的世界观、公平性、有限视角、不替玩家说话等核心主持原则' },
    { key: 'gmMomentumRules', group: '主持模式', title: '剧情推进规则', desc: '每次回复至少推进一拍，结尾停在新的抉择点' },
    { key: 'speakerLines', group: '主持模式', title: '台词行输出格式（<output_format>）', desc: '叙述段 + [角色名] [main|side|whisper:目标|thought|action] [表情]: 内容的写法说明；全屏游戏界面按它分段' },
        { key: 'trackerTagLinesBase', group: '主持模式', title: '追踪 / 场景标签说明（非 HUD 控件）', desc: '角色追踪 [char]、关系 [bond]、在场 [presence]、时间/天气 [time]、任务 [quest]、表情 [emote]、私密交底 [whisper]、备注 [notes]、场景 [bg/sfx] 的用法；HUD 控件更新标签 [widget] 已单独放到「HUD 控件」分组，运行时自动拼在一起' },
    { key: 'widgetTagLines', group: 'HUD 控件', title: '每回合 · HUD 控件更新标签（[widget]）', desc: '控制模型怎么改 HUD 控件的当前值：仪表的 value、数值块的 stat、清单/背包的 add/remove、计数器 count、倒计时 running/seconds；家庭户型图和节点地图不使用 [widget]，而用角色位置 / 时间位置 / map_update 更新' },
    { key: 'worldgenWidgetTypes', group: 'HUD 控件', title: '建世界 · HUD 控件设计规则', desc: '创建世界时让模型设计哪些、最多几个 HUD 控件的规则；勾选预置控件的保留规则在下面单独一条' },
    { key: 'worldgenWidgetSchema', group: 'HUD 控件', title: '建世界 · HUD 控件 JSON 模板片段', desc: '嵌在输出模板 blueprint 里的 hudWidgets JSON 字段模板（type/label/icon/prompt/config 的写法）' },
    { key: 'worldgenUserWidgetsRule', group: 'HUD 控件', title: '建世界 · 勾选预置控件时的保留规则', desc: '当这次创建勾选了预置 HUD 控件时，随 <user_hud_widgets> 一起发给模型的规则：原样保留，不改名/数值/prompt，只补剩余名额' },
    { key: 'worldgenWidgetSelectedNote', group: 'HUD 控件', title: '建世界 · 玩家偏好里的控件说明（已勾选预置）', desc: '勾选了预置控件时放进玩家偏好的一段；占位符 {{count}} 会替换成勾选数量' },
    { key: 'worldgenWidgetDesignNote', group: 'HUD 控件', title: '建世界 · 玩家偏好里的控件说明（未勾选预置）', desc: '没有勾选任何预置控件时，让模型按题材自己设计 HUD 控件的那一段' },
    { key: 'choicesTagLine', group: '主持模式', title: '「下一步」选项标签（强制）', desc: '每回合结尾必须给 [choices: …] 的说明' },
    { key: 'choicesOptionalLine', group: '主持模式', title: '「下一步」选项标签（可选）', desc: '关闭「每回合要求给选项」时用的说明' },
    { key: 'sessionEndLine', group: '主持模式', title: '会话结束标签', desc: '[session_end] 的说明' },
    { key: 'lightCommandsHeader', group: '主持模式', title: '轻量模式指令说明头', desc: '「没有属性表、不记数值」那段的开头' },
    { key: 'proactiveDiceRule', group: '主持模式', title: '主动掷骰规则', desc: '主持人自己叫骰、不等玩家同意的规则' },
    { key: 'lightDiceLines', group: '主持模式', title: '轻量模式骰子标签', desc: '[skill_check] [dice] [[roll:…]] 的说明' },
    { key: 'fullCommands', group: '主持模式', title: '完整骰子模式指令说明', desc: '开启「完整骰子检定与属性面板」时的全部指令；{{tracker_tags}} 会替换成「追踪 / 场景标签说明」' },
    { key: 'openerScene', group: '主持模式', title: '开场场景指令', desc: '开局「开始游戏」时给主持人的开场要求；占位符 {{opening_situation}} {{choices_line}}' },
    { key: 'directorPushNatural', group: '主持模式', title: '导演：推动剧情（自然）', desc: '导演面板点「推动剧情 · 自然」时注入的一句话' },
    { key: 'directorPushRandom', group: '主持模式', title: '导演：推动剧情（意外）', desc: '导演面板点「推动剧情 · 意外」时注入的一句话' },

    { key: 'ratingSfw', group: '尺度与热度', title: '尺度准则 · 偏成熟向（SFW）', desc: '四档尺度里「清汤 / 暧昧」用的尺度说明' },
    { key: 'ratingNsfw', group: '尺度与热度', title: '尺度准则 · 露骨向（NSFW）', desc: '四档尺度里「成人向 / 浓烈」用的尺度说明' },
    { key: 'heatWarm', group: '尺度与热度', title: '热度附加 · 暧昧', desc: '尺度选中「暧昧」时额外追加的语气说明' },
    { key: 'heatIntense', group: '尺度与热度', title: '热度附加 · 浓烈', desc: '尺度选中「浓烈」时额外追加的语气说明' },

    { key: 'roleplayRules', group: '扮演模式', title: '扮演模式规则', desc: '「扮演模式」下的角色扮演总规则' },
    { key: 'roleplayGroupNote', group: '扮演模式', title: '扮演模式 · 群聊说明', desc: '多角色群聊里各自的描写边界' },
    { key: 'roleplaySingleNote', group: '扮演模式', title: '扮演模式 · 单聊说明', desc: '单角色聊天里的描写边界' },
    { key: 'roleplayContextIsolation', group: '扮演模式', title: '扮演模式 · 听觉上下文隔离', desc: '单角色生成时，历史对话按能否听到过滤后追加给模型的规则；「□」表示没听清的字' },
    { key: 'roleplayNarratorContextRule', group: '扮演模式', title: '扮演模式 · 旁白听觉隔离', desc: '旁白 / 主持生成时保留完整历史，但写角色只能使用该角色实际听到的历史；与单角色规则分开可编辑' },
    { key: 'roleplayPerceptionViewerRule', group: '扮演模式', title: '扮演模式 · 单角色感知规则', desc: '只以某个角色生成时，感知卡末尾的规则；占位符 {{viewer}} = 当前角色名' },
    { key: 'roleplayPerceptionSharedRule', group: '扮演模式', title: '扮演模式 · 多角色感知规则', desc: '旁白 / 主持推进生成时，每个观察者感知卡末尾的规则' },

    { key: 'worldgenSetupTemplate', group: '世界生成', title: '世界生成主提示词（向导自动建世界）', desc: '最大的一段；占位符 {{language_rule}} {{hud_widget_types}} {{hud_widgets_schema}} {{rating_block}} {{context_sections}} {{temperament_rule}} {{temperament_enum}}，请保留这些占位符' },
    { key: 'worldgenLanguageRule', group: '世界生成', title: '世界生成 · 语言要求', desc: '占位符 {{language}}' },
    { key: 'worldgenTemperamentRule', group: '世界生成', title: '世界生成 · 角色气质规则', desc: '占位符 {{enum}} 会替换成气质枚举列表' },
    { key: 'worldgenUserMessage', group: '世界生成', title: '世界生成 · 用户消息模板', desc: '占位符 {{genre}} {{setting}} {{tone}} {{difficulty}} {{playerGoals}} {{preferences_line}}' },
    { key: 'worldgenRatingSfw', group: '世界生成', title: '世界生成 · 尺度说明（偏成熟向）', desc: '世界生成时用的 SFW 尺度' },
    { key: 'worldgenRatingNsfw', group: '世界生成', title: '世界生成 · 尺度说明（露骨向）', desc: '世界生成时用的 NSFW 尺度' },
    { key: 'openingQuietPrompt', group: '世界生成', title: '开局 · 开场场景指令', desc: '点「开始游戏」那一下发给模型的开场要求' },
    { key: 'worldPolishSystem', group: '世界生成', title: '世界生成 · 「润色概述」提示词', desc: '向导里点「润色概述」时用的系统提示词；占位符 {{player}} {{heat}} {{language}} {{genre}} {{tone}} {{difficulty}}' },
];

let cache = null;

function readSaved() {
    try {
        if (!fs.existsSync(FILE)) return {};
        const raw = fs.readFileSync(FILE, 'utf8');
        const obj = JSON.parse(raw);
        return obj && typeof obj === 'object' && !Array.isArray(obj) ? obj : {};
    } catch (_) {
        return {};
    }
}

function merged() {
    if (cache) return cache;
    const saved = readSaved();
    const out = {};
    for (const key of Object.keys(DEFAULTS)) {
        out[key] = typeof saved[key] === 'string' ? saved[key] : DEFAULTS[key];
    }
    cache = out;
    return out;
}

function get(key) {
    const m = merged();
    return typeof m[key] === 'string' ? m[key] : (DEFAULTS[key] || '');
}

/** 模板 + 占位符 {{name}} 替换；未提供的占位符保留原样方便排查 */
function tpl(key, vars = {}) {
    return String(get(key)).replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (m, name) => {
        if (Object.prototype.hasOwnProperty.call(vars, name) && vars[name] != null) return String(vars[name]);
        return m;
    });
}

function all() {
    const m = merged();
    const saved = readSaved();
    return {
        presets: m,
        defaults: DEFAULTS,
        meta: META,
        overridden: Object.keys(saved).filter(k => Object.prototype.hasOwnProperty.call(DEFAULTS, k)),
    };
}

function save(patch = {}) {
    if (!patch || typeof patch !== 'object') throw new Error('预设内容无效');
    const saved = readSaved();
    let changed = 0;
    for (const [key, value] of Object.entries(patch)) {
        if (!Object.prototype.hasOwnProperty.call(DEFAULTS, key)) continue;
        if (typeof value !== 'string') continue;
        if (value === DEFAULTS[key]) delete saved[key];
        else saved[key] = value;
        changed += 1;
    }
    storage.writeJsonAtomic(FILE, saved);
    cache = null;
    return { changed, ...all() };
}

/** key 为空 = 恢复全部默认；否则只恢复这一项 */
function reset(key) {
    const saved = readSaved();
    if (!key) {
        try { if (fs.existsSync(FILE)) storage.writeJsonAtomic(FILE, {}); } catch (_) { /* ignore */ }
    } else if (Object.prototype.hasOwnProperty.call(DEFAULTS, key)) {
        delete saved[key];
        storage.writeJsonAtomic(FILE, saved);
    }
    cache = null;
    return all();
}

module.exports = { DEFAULTS, META, FILE, get, tpl, all, save, reset };
});

__def("engine/prompts.js", function (module, exports, require, __dirname, Buffer) {
'use strict';

const rulesets = require('./rulesets');
const stateUtil = require('./state');
const hud = require('./hud');
const perception = require('./perception');
const ruleEngine = require('./ruleEngine');
const presets = require('./prompt-presets');
const widgetTree = require('./widget-tree');

// 所有大段提示词都从 prompt-presets.js 读取（默认中文；设置页可改、可落盘、立即生效）。
const P = (key) => presets.get(key);

const SPEAKER_LINE_RULES = P('speakerLines');

function speakerLinesBlock(state) {
    if (state && state.speakerLines === false) return '';
    const custom = state && state.speakerLineRules ? String(state.speakerLineRules).trim() : '';
    return custom || P('speakerLines');
}

function hostDirectorWidget(state) {
    const widgets = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
    return widgets.find(w => w && w.type === 'host_director' && w.enabled !== false) || null;
}

function hostSupportScopeList(cfg) {
    return String((cfg && cfg.supportScope) || '').split(/[,，、\s]+/).map(s => s.trim()).filter(Boolean);
}

function hostCharCamps(cfg) {
    return (cfg && cfg.charCamps && typeof cfg.charCamps === 'object') ? cfg.charCamps : {};
}

function hostTrim(v) { return String(v == null ? '' : v).trim(); }

// 动态配角识别（默认开启，可在「下一拍调度」控件里关掉）：
// 副主持不必预先绑定配角名单——地图/在场角色里凡是不属于主阵营的（模型临时编出来的街坊、路人、店家等），
// 轮到他们接话时自动交给配角主持；主角团（群聊登场角色 / 阵营标了主阵营）仍归主主持。
const HOST_NON_CHAR_NAMES = new Set(['旁白', 'narrator', '系统', 'system', '玩家', '我', '你', '大家', '众人', '无', '—', '-', '所有人']);

function hostRosterNameSet(state) {
    const set = new Set();
    const members = (state && state.roster && Array.isArray(state.roster.members)) ? state.roster.members : [];
    for (const m of members) {
        const n = hostTrim(m && m.name);
        if (n) set.add(n);
    }
    return set;
}

function hostMainCampNameSet(state, cfg) {
    const camps = hostCharCamps(cfg);
    const set = new Set();
    for (const n of Object.keys(camps)) {
        const c = hostTrim(camps[n]);
        if (c === 'main' || c === '主阵营') set.add(n);
    }
    // 群聊登场角色默认是主阵营（除非阵营明确标成配角）；没有阵营字段的老存档也按主阵营算
    for (const n of hostRosterNameSet(state)) {
        const c = hostTrim(camps[n]);
        if (c !== 'support' && c !== '配角阵营') set.add(n);
    }
    return set;
}

function hostIsDynamicSupportOn(cfg) {
    return !(cfg && cfg.supportDynamic === false);
}

function hostIsDynamicSupport(state, cfg, name) {
    if (!hostIsDynamicSupportOn(cfg)) return false;
    const n = hostTrim(name);
    if (!n) return false;
    const camps = hostCharCamps(cfg);
    const camp = hostTrim(camps[n]);
    if (camp === 'main' || camp === '主阵营') return false;
    if (camp === 'support' || camp === '配角阵营') return true;
    if (hostSupportScopeList(cfg).includes(n)) return true;
    const supportHost = hostTrim(cfg.supportHostName) || '配角主持';
    const mainHost = hostTrim(cfg.mainHostName) || '主主持';
    const player = hostTrim(state && state.playerName);
    if (n === supportHost || n === mainHost || n === player) return false;
    if (HOST_NON_CHAR_NAMES.has(n)) return false;
    const mainCamp = hostMainCampNameSet(state, cfg);
    if (mainCamp.has(n)) return false;
    // 剩下的（不在主阵营 / 未入群聊角色表的临时配角）自动归配角主持
    return true;
}

function hostDirectorIsSupport(cfg, name, state) {
    const n = hostTrim(name);
    if (!n) return false;
    if (n === (hostTrim(cfg && cfg.supportHostName) || '配角主持')) return true;
    if (hostSupportScopeList(cfg).includes(n)) return true;
    const camps = hostCharCamps(cfg);
    const camp = hostTrim(camps[n]);
    if (camp === 'support' || camp === '配角阵营') return true;
    if (state && hostIsDynamicSupport(state, cfg, n)) return true;
    return false;
}

// 本拍在地图/在场数据里检测到的配角（供提示词与配角聊天上下文用）。
// 只取「当前在场」的角色（hud.chars 里 present !== false），且不属于主阵营；若本拍锁定的接话人本身就是配角但还没进地图，也补进来。
function hostDetectedSupportActors(state, cfg) {
    const out = [];
    const seen = new Set();
    const player = hostTrim(state && state.playerName);
    const mainHost = hostTrim(cfg && cfg.mainHostName) || '主主持';
    const supportHost = hostTrim(cfg && cfg.supportHostName) || '配角主持';
    const camps = hostCharCamps(cfg);
    const mainCamp = hostMainCampNameSet(state, cfg);
    const scope = hostSupportScopeList(cfg);
    const dynamicOn = hostIsDynamicSupportOn(cfg);
    const pick = c => ({
        name: hostTrim(c.name),
        room: hostTrim(c.location),
        mood: hostTrim(c.mood),
        look: hostTrim(c.look),
        outfit: hostTrim(c.outfit),
        thinks: hostTrim(c.thinks),
        present: c.present !== false,
        source: 'map',
    });
    const add = a => {
        if (!a || !a.name || seen.has(a.name)) return;
        seen.add(a.name);
        out.push(a);
    };
    const chars = (state && state.hud && Array.isArray(state.hud.chars)) ? state.hud.chars : [];
    for (const c of chars) {
        const n = hostTrim(c && c.name);
        if (!n || n === player || n === mainHost || n === supportHost) continue;
        if (c.present === false) continue;
        if (HOST_NON_CHAR_NAMES.has(n)) continue;
        const camp = hostTrim(camps[n]);
        if (camp === 'main' || camp === '主阵营') continue;
        const explicit = camp === 'support' || camp === '配角阵营' || scope.includes(n);
        if (!explicit && !dynamicOn) continue;
        if (!explicit && mainCamp.has(n)) continue;
        add(pick(c));
    }
    const next = hostTrim(state && state.active && state.active.nextSpeaker);
    if (next && !seen.has(next) && hostDirectorIsSupport(cfg, next, state)) {
        const hc = chars.find(c => c && hostTrim(c.name) === next);
        if (hc) add(pick(hc));
        else add({ name: next, room: '', mood: '', look: '', outfit: '', thinks: '', present: true, source: 'next' });
    }
    return out;
}

// 当前这一拍实际接话的主持人（用于写入消息署名 + 提示词）。
function currentHostInfo(state) {
    const widget = hostDirectorWidget(state);
    if (!widget) return null;
    const cfg = (widget.config && typeof widget.config === 'object') ? widget.config : {};
    if (cfg.hostControl === false) return null;
    const next = hostTrim(state.active && state.active.nextSpeaker);
    const isSupport = hostDirectorIsSupport(cfg, next, state);
    const name = String((isSupport ? cfg.supportHostName : cfg.mainHostName) || (isSupport ? '配角主持' : '主主持')).trim();
    const prompt = String((isSupport ? cfg.supportHostPrompt : cfg.mainHostPrompt) || '').trim();
    const detected = hostDetectedSupportActors(state, cfg);
    return { name, prompt, isSupport, next, cfg, scope: String(cfg.supportScope || '').trim(), detected };
}

// 解析一条配角历史聊天（只取该角色自己的发言，不把别人的秘密带进来）
function hostPlainLine(s) {
    return String(s == null ? '' : s)
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
        .replace(/[ \t]+/g, ' ')
        .trim();
}

function hostActorChatLines(history, name, maxChars) {
    const n = hostTrim(name);
    if (!n || !Array.isArray(history)) return '';
    const prefixes = [`[${n}]`, `[${n} `, `【${n}】`, `${n}:`, `${n}：`, `${n} `];
    const out = [];
    for (const m of history) {
        if (!m) continue;
        if (m.is_user || m.role === 'user') continue;
        const raw = typeof m.content === 'string' ? m.content : (typeof m.mes === 'string' ? m.mes : '');
        if (!raw) continue;
        const mname = hostTrim(m.name || m.speaker);
        if (mname === n) {
            const txt = hostPlainLine(raw);
            if (txt) out.push(txt);
            continue;
        }
        for (const ln0 of String(raw).split(/\r?\n/)) {
            const ln = hostPlainLine(ln0);
            if (!ln) continue;
            if (!prefixes.some(p => ln.startsWith(p))) continue;
            // 跳过纯标签行（[char ...] / [next ...] 等）
            if (/^\[(?:next|char|presence|time|widget|stage|choice)\b/i.test(ln)) continue;
            out.push(ln);
        }
    }
    let text = out.join('\n');
    if (maxChars > 0 && text.length > maxChars) text = text.slice(-maxChars);
    return text;
}

function buildSupportContextBlock(state, opts = {}) {
    const widget = hostDirectorWidget(state);
    if (!widget) return '';
    const cfg = (widget.config && typeof widget.config === 'object') ? widget.config : {};
    if (cfg.hostControl === false) return '';
    if (cfg.supportChatContext === false) return '';
    const info = currentHostInfo(state);
    if (!info || !info.isSupport) return '';
    const actors = Array.isArray(info.detected) ? info.detected.slice() : [];
    if (!actors.length) return '';
    const next = hostTrim(info.next);
    actors.sort((a, b) => (a.name === next ? -1 : 0) - (b.name === next ? -1 : 0));
    const maxActors = Math.max(1, Math.min(6, Math.round(Number(cfg.supportChatActors) || 4)));
    const maxChars = Math.max(200, Math.min(4000, Math.round(Number(cfg.supportChatMaxChars) || 1200)));
    const history = Array.isArray(opts && opts.history) ? opts.history : [];
    const picked = actors.slice(0, maxActors);
    const lines = ['<support_context>'];
    lines.push(`【配角聊天上下文】本拍由配角主持「${info.name}」接手下列在地图/在场检测到的配角（不要求预先绑定名单）：${picked.map(a => `${a.name}${a.room ? `（${a.room}）` : ''}`).join('、')}。`);
    lines.push('下面只记录这些配角自己的状态与历史聊天，用来保持人设、口吻和记忆连续；不要把配角私下知道的事写成主阵营角色已经知道。');
    for (const a of picked) {
        lines.push(`—— 配角「${a.name}」——`);
        const meta = [];
        if (a.room) meta.push(`位置：${a.room}`);
        if (a.mood) meta.push(`心情：${a.mood}`);
        if (a.look) meta.push(`状态：${a.look}`);
        if (a.outfit) meta.push(`衣着：${a.outfit}`);
        if (a.thinks) meta.push(`内心：${a.thinks}`);
        if (meta.length) lines.push(`当前状态：${meta.join('｜')}`);
        const chat = hostActorChatLines(history, a.name, maxChars);
        if (chat) lines.push(`历史聊天节选：\n${chat}`);
        else lines.push('历史聊天节选：（暂无该配角的历史聊天，按当前场景自然演绎）');
    }
    lines.push('</support_context>');
    return lines.join('\n');
}

const HOST_LOCK_PROMPT_DEFAULT = '【本拍硬锁定】本拍唯一允许接话和行动的角色是「{{next}}」。本拍只写玩家本轮输入的动作，以及「{{next}}」的台词、动作与神态；其他角色一律不得新增台词、动作、心理、进场、靠近、递东西或打断，只能保持上一拍的位置与状态，即使同处一室也只作为静止背景。玩家本轮明确说某人已经睡着、离开、不在场时，这句话就是既成事实，优先级高于上一拍的任何预告（例如“马上端面过来”这类尚未发生的事一律作废）：不得让他醒来、出现、进屋、出声或被选为下一拍，并写 [presence: who="角色名" present="no"] 记录；只有玩家明确叫醒 / 召回才能再出场。';

function ownerIsSupport(owner, cfg) {
    const o = String(owner || '').trim();
    const support = String(cfg.supportHostName || '配角主持').trim();
    return o === support || o === '配角主持' || o === '副主持' || o.startsWith('配角');
}

// 按控件归属过滤：主主持只带自己名下的控件，配角主持只带配角名下的控件；没填归属默认算主主持。
function hudWidgetsForHost(state) {
    const widgets = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
    const info = currentHostInfo(state);
    if (!info) return widgets;
    return widgets.filter(w => {
        if (!w || w.type === 'host_director') return false;
        // 子控件自己没填归属时跟随最近父控件的归属主持人
        const owner = widgetTree.effectiveWidgetOwner(widgets, w);
        if (!owner) return !info.isSupport;
        const isSup = ownerIsSupport(owner, info.cfg);
        return info.isSupport ? isSup : !isSup;
    });
}

function hostDirectorBlock(state) {
    const info = currentHostInfo(state);
    if (!info) return '';
    const cfg = info.cfg;
    const lines = [];
    const detected = Array.isArray(info.detected) ? info.detected : [];
    const detectedNames = detected.map(a => a.name);
    const dynamicOn = hostIsDynamicSupportOn(cfg);
    lines.push('<host_director>');
    const scopeDisplay = info.scope || (detectedNames.length ? detectedNames.join('、') : info.name);
    lines.push(`本拍主持人：${info.name}${info.isSupport ? '（配角主持，仅本次有发言资格，范围为：' + scopeDisplay + '）' : '（主主持）'}`);
    if (info.next) lines.push(`上一拍调度已指定本拍接话 / 行动对象：${info.next}`);
    if (info.prompt) lines.push(`主持人提示词：\n${info.prompt.slice(0, 3000)}`);
    const main = String(cfg.mainHostName || '主主持').trim();
    const support = String(cfg.supportHostName || '配角主持').trim();
    lines.push(`主持人分工：主主持「${main}」负责主线与大部分剧情；配角主持「${support}」负责配角范围（${info.scope || '未配置'}），只在轮到这些角色接话时由本拍临时获得发言资格。${dynamicOn ? '未预先写入名单的临时配角由地图/在场自动检测，轮到他们时同样交给配角主持接手。' : ''}`);
    const camps = (cfg.charCamps && typeof cfg.charCamps === 'object') ? cfg.charCamps : {};
    const mainCamp = Object.keys(camps).filter(n => camps[n] === 'main' || camps[n] === '主阵营');
    const supportCamp = Object.keys(camps).filter(n => camps[n] === 'support' || camps[n] === '配角阵营');
    if (mainCamp.length || supportCamp.length) {
        lines.push(`阵营分开（不要混用两边的角色与信息）：主阵营「${main}」：${mainCamp.join('、') || '无'}；配角阵营「${support}」：${supportCamp.join('、') || '无'}。`);
    }
    if (detected.length) {
        lines.push(`地图/在场检测到的配角（未归主阵营，不需预先绑定名单）：${detected.map(a => `${a.name}${a.room ? `（${a.room}）` : ''}`).join('、')}。轮到他们接话时由配角主持「${support}」接手，不在主主持笔下代写。`);
    }
    const scopeNames = String(cfg.supportScope || '').split(/[,，、\s]+/).map(s => s.trim()).filter(Boolean);
    const allowed = [...new Set(info.isSupport ? [...scopeNames, ...supportCamp, ...detectedNames] : mainCamp)];
    if (info.isSupport && allowed.length) {
        lines.push(`【配角主持本拍资格】只允许写负责范围内的角色：${allowed.join('、')}。严禁代写范围外角色（如主阵营角色）的台词、动作、神态或心理；范围外角色即使同处一室，也只能作为静止背景，本拍不能让他们开口、做新动作、靠近、递东西或打断。`);
    } else if (!info.isSupport && allowed.length) {
        lines.push(`【主主持本拍范围】主写主阵营角色：${allowed.join('、')}。配角阵营角色（${supportCamp.join('、') || '未配置'}）不归主主持代笔：严禁写他们的台词、动作、神态、心理，也不要安排他们进屋、靠近、递东西、开口或打断本拍；他们只能保持上一拍的位置与状态。除非玩家本回合明确点名召见某个配角，否则本拍不能让他出场。`);
    }
    if (!info.isSupport && detectedNames.length) {
        lines.push(`【主主持本拍范围·动态配角】地图/在场检测到的配角：${detectedNames.join('、')} 由配角主持「${support}」负责；本拍不归主主持代笔，严禁写他们的台词、动作、神态或心理，也不要让他们开口、做新动作、靠近、递东西或打断（只能保持上一拍的位置与状态）。除非玩家本回合明确点名召见某个配角。`);
    }
    if (info.next) {
        const lockPrompt = String(cfg.lockPrompt || '').trim() || HOST_LOCK_PROMPT_DEFAULT;
        lines.push(lockPrompt.split('{{next}}').join(info.next));
    } else {
        lines.push('【玩家输入优先】玩家本轮明确说出的既成事实（某人已经睡着、离开、不在场、正在别处忙）优先于上一拍预告；不得为了制造冲突让已睡着 / 离开的角色本拍醒来、进屋、接话或被选为下一拍。');
    }
    lines.push('台词与动作约定：角色自己的台词、动作、神态打包写在同一个台词段里（如 `[角色名] [main] [表情]: 动作/神态 + “台词”`），程序会把这一段归到该角色名下；其余场景叙述、旁白与未归属角色的内容交给主持人。');
    const nextPrompt = String(cfg.nextPrompt || '').trim() || '结合当前剧情、在场角色、控件状态与事件触发信息，判断下一拍由谁接话 / 谁行动；回合结尾单独写一个 [next: 角色名] 标签（只写一个名字）。';
    lines.push(`下一拍调度：\n${nextPrompt.slice(0, 2000)}`);
    lines.push('</host_director>');
    return lines.join('\n');
}

function normalizeHeat(state) {
    const heat = String((state.world && state.world.heat) || '').toLowerCase();
    if (['plain', 'warm', 'adult', 'intense'].includes(heat)) return heat;
    const rating = String((state.world && state.world.rating) || '').toLowerCase();
    return rating === 'sfw' ? 'warm' : 'adult';
}

function ratingBlock(state) {
    const heat = normalizeHeat(state);
    const nsfw = heat === 'adult' || heat === 'intense';
    const parts = [nsfw ? P('ratingNsfw') : P('ratingSfw')];
    if (heat === 'warm') parts.push(P('heatWarm'));
    if (heat === 'intense') parts.push(P('heatIntense'));
    return parts.join('\n');
}

function trackerTagLines(state = {}) {
    // HUD 控件更新标签单独成项（设置页「HUD 控件」分组可改），这里拼回每回合的追踪标签里。
    const lines = [P('trackerTagLinesBase'), P('widgetTagLines')];
    lines.push(state && state.autoChoices === false ? P('choicesOptionalLine') : P('choicesTagLine'));
    lines.push(P('sessionEndLine'));
    return lines.join('\n');
}

function trackerTagsManual(state = {}) {
    return `追踪与场景指令 —— 在变化发生的地方就地写出这些标签。引擎会执行它们并把它们从可见回复里剥掉；正文里绝对不要提到标签语法：
${trackerTagLines(state)}`;
}

function gmLightTagManual(state = {}) {
    const lightDice = state.lightDice !== false;
    const diceBlock = lightDice ? `\n${P('proactiveDiceRule')}\n${P('lightDiceLines')}` : '';
    return `${P('lightCommandsHeader')}${diceBlock}
本聊天只适用这些标签：
${trackerTagLines(state)}`;
}

function gmFullTagManual(state = {}) {
    return presets.tpl('fullCommands', { tracker_tags: trackerTagLines(state) });
}

function sheetBlock(state, ruleset) {
    const lines = [];
    for (const member of state.party) {
        rulesets.ensureSheet(state, member.name, ruleset);
        const s = member.sheet;
        const attr = ruleset.attributes.map(a => `${a.id} ${s.attributes[a.id]}`).join(' ');
        const pools = ruleset.pools.map(p => {
            const e = s.pools[p.id];
            return `${p.label} ${e.value}/${e.max}${e.temp ? ` (+${e.temp})` : ''}`;
        }).join(' | ');
        const cond = s.conditions.length ? ` 状态：${s.conditions.join('、')}` : '';
        lines.push(`- ${member.name}: ${attr} | ${pools}${cond}`);
    }
    return lines.join('\n');
}

function bagLines(state) {
    const lines = [];
    for (const [who, items] of Object.entries(state.inventory || {})) {
        if (!Array.isArray(items) || !items.length) continue;
        const text = items.map(i => `${i.name}${i.count > 1 ? ` x${i.count}` : ''}${i.fake ? ' [赝品]' : ''}`).join('、');
        lines.push(`- ${who}: ${text}`);
    }
    return lines.join('\n');
}

// 在场角色 / 关系追踪块（Character Tracker + Relationship Tracker）
function charsBlock(state, opts = {}) {
    const chars = Array.isArray(state.hud.chars) ? state.hud.chars : [];
    const present = chars.filter(c => c.present !== false);
    if (!present.length) return '';
    const viewer = opts && opts.viewer ? String(opts.viewer) : '';
    const detailNames = Array.isArray(opts && opts.sceneDetailNames) ? opts.sceneDetailNames.map(String) : null;
    return present.map(c => {
        // 单角色视角：只给当前生成角色自己的完整信息；同场旁白视角：只给当前房间在场 NPC 的详细信息。
        // 不在场 / 其他角色的内心、备注、好感等私密数据不能进提示词，只保留名字。
        if (viewer && c.name !== viewer) return `- ${c.name}`;
        if (!viewer && detailNames && !detailNames.includes(String(c.name))) return `- ${c.name}`;
        const bits = [];
        if (c.stage) bits.push(`关系：${c.stage}`);
        bits.push(`好感 ${Number(c.affection) || 0}/100`);
        bits.push(`欲望 ${Number(c.desire) || 0}/100`);
        if (c.mood) bits.push(`心情：${c.mood}`);
        if (c.outfit) bits.push(`衣着：${c.outfit}`);
        if (c.look) bits.push(`状态：${c.look}`);
        if (c.thinks) bits.push(`内心：${c.thinks}`);
        if (c.note) bits.push(`备注：${c.note}`);
        return `- ${c.name}｜${bits.join('｜')}`;
    }).join('\n');
}

// 任务清单（Quest Tracker）
function questBlock(state) {
    const quests = Array.isArray(state.journal && state.journal.quests) ? state.journal.quests : [];
    if (!quests.length) return '';
    return quests.map(q => {
        if (typeof q === 'string') return `- ${q}`;
        const status = q.done ? '[已完成]' : '[进行中]';
        const objectives = Array.isArray(q.objectives) && q.objectives.length
            ? `（${q.objectives.map(o => `${o.done ? '✓' : '○'} ${o.text || o}`).join('；')}）`
            : '';
        return `- ${status} ${q.title || q.text || '未命名任务'}${q.text && q.text !== q.title ? `：${q.text}` : ''}${objectives}`;
    }).join('\n');
}

function mapBlock(state, opts = {}) {
    const map = state.active && state.active.map;
    if (!map || !Array.isArray(map.nodes) || !map.nodes.length) return '';
    const markCurrent = opts.markCurrent !== false;
    return map.nodes.map(n => {
        const links = (n.connections || []).length ? ` ↔ ${(n.connections || []).join('、')}` : '';
        const cur = markCurrent && map.current && String(map.current).toLowerCase() === String(n.name).toLowerCase() ? ' [当前]' : '';
        return `- ${n.name}${cur}${n.type ? ` (${n.type})` : ''}${links}`;
    }).join('\n');
}

function stageFactsBlock(state, viewer) {
    const list = Array.isArray(state.active && state.active.stageCues) ? state.active.stageCues : [];
    if (!list.length) return '';
    const v = String(viewer || '').trim().toLowerCase();
    const rows = list.filter(c => {
        if (!c || !c.who) return false;
        if (!v) return true;
        const who = String(c.who).trim().toLowerCase();
        const partner = String(c.with || '').trim().toLowerCase();
        return who === v || partner === v;
    });
    if (!rows.length) return '';
    return '当前舞台事实（地图 / 3D 舞台正在按这些站位与动作演出，写剧情时保持画面一致）：\n' + rows.map(c => {
        const bits = [];
        if (c.room) bits.push(`房间 ${c.room}`);
        if (c.at) bits.push(`站位 ${c.at}`);
        if (c.pose) bits.push(`姿势 ${c.pose}`);
        if (c.with) bits.push(`搭档 ${c.with}`);
        if (c.cover) bits.push(`遮挡 ${c.cover}`);
        if (c.act) bits.push(`动作 ${c.act}`);
        return `- ${c.who}${bits.length ? '：' + bits.join('，') : ''}`;
    }).join('\n');
}

function buildStablePrompt(state, mode) {
    const ruleset = rulesets.getRuleset(state);
    if (mode === 'roleplay') {
        const parts = [P('roleplayRules'), `${P('gmMomentumRules')}\n${trackerTagsManual(state)}`, ratingBlock(state)];
        const roster = state.roster || {};
        if (roster.isGroup && Array.isArray(roster.members) && roster.members.length) {
            parts.push(`群聊登场角色（${roster.groupName || '群聊'}，共 ${roster.members.length} 张角色卡）：${roster.members.map(m => m.name).join('、')}
${P('roleplayGroupNote')}`);
        } else {
            parts.push(P('roleplaySingleNote'));
        }
        if (state.world.overview) parts.push(`世界观：\n${state.world.overview.slice(0, 4000)}`);
        if (state.stage.background) parts.push(`当前背景：${state.stage.background}`);
        return parts.join('\n\n');
    }
    const parts = [`<instructions>\n${P('gmStableRules')}\n${P('gmMomentumRules')}\n</instructions>`, ratingBlock(state)];
    const speakerBlock = speakerLinesBlock(state);
    if (speakerBlock) parts.push(speakerBlock);
    const diceOn = state.diceEnabled === true;
    parts.push(diceOn ? gmFullTagManual(state) : gmLightTagManual(state));
    if (state.gmInstructions) parts.push(`本局特别要求：\n${state.gmInstructions.slice(0, 4000)}`);
    if (state.gmPrompt) parts.push(`自定义主持提示词：\n${state.gmPrompt.slice(0, 6000)}`);
    if (diceOn) {
        parts.push(`规则书：${ruleset.name}（${ruleset.id}@${ruleset.version}）。检定方式：${ruleset.resolution.kind} ${ruleset.resolution.dice.count}d${ruleset.resolution.dice.sides}。`);
        const ladder = Object.entries(ruleset.difficultyLadder || {}).map(([k, v]) => `${k}=${v}`).join('，');
        parts.push(`难度阶梯：${ladder}`);
    }
    return parts.join('\n\n');
}

function buildTurnPrompt(state, mode, opts = {}) {
    const ruleset = rulesets.getRuleset(state);
    const a = state.active;
    const w = state.world;
    const viewer = opts && opts.viewer ? String(opts.viewer) : '';
    const chars = charsBlock(state, opts);
    const hostWidgets = mode === 'game' ? hudWidgetsForHost(state) : ((state.hud && state.hud.widgets) || []);
    // 前端已按上下文拼好的当前房子配置优先用于提示词的房间列表（否则会一直报默认房子的房间名）
    const promptMapRaw = opts && opts.homeMapConfig
        ? (typeof opts.homeMapConfig === 'string' ? opts.homeMapConfig : JSON.stringify(opts.homeMapConfig))
        : '';
    const promptWidgets = promptMapRaw
        ? hostWidgets.map(x => (x && String(x.type || '').toLowerCase() === 'homemap' ? Object.assign({}, x, { homeMapConfig: promptMapRaw }) : x))
        : hostWidgets;
    const widgets = hud.widgetPromptLines(Object.assign({}, state, { hud: Object.assign({}, state.hud, { widgets: promptWidgets }) })).join('\n');
    const quests = questBlock(state);
    const map = mapBlock(state, { markCurrent: !viewer });

    if (mode === 'roleplay') {
        const parts = [];
        const roster = state.roster || {};
        if (roster.isGroup && Array.isArray(roster.members) && roster.members.length) {
            parts.push(`登场的群聊角色：${roster.members.map(m => m.name).join('、')}`);
        }
        parts.push(`场景：${a.location || '未设定'} | ${stateUtil.formatTime(state)} | 天气：${a.weather}`);
        // 户型物理感知：每个在场角色只看得到 / 听得到自己的那部分；没有感知到的内容不能知道。
        // 单角色生成（只以 X 的身份回复）时只注入 X 自己的感知，不泄露别人的位置 / 感知。
        const perceptionBlock = perception.buildPerceptionBlock(state, opts && opts.homeMapConfig, { viewer });
        if (perceptionBlock) parts.push(perceptionBlock);
        const stageFactsRoleplay = stageFactsBlock(state, viewer);
        if (stageFactsRoleplay) parts.push(stageFactsRoleplay);
        const ruleEventsBlock = ruleEngine.buildRuleEventsBlock(state);
        if (ruleEventsBlock) parts.push(ruleEventsBlock);
        if (chars) parts.push(`在场角色（追踪）：\n${chars}`);
        if (quests && !viewer && !opts.hideQuests) parts.push(`任务：\n${quests}`);
        if (map) parts.push(`地图（已标出当前位置）：\n${map}`);
        if (widgets) parts.push(`HUD 控件：\n${widgets}`);
        let whispers = (state.journal && state.journal.whispers) || [];
        if (viewer) whispers = whispers.filter(x => x && (x.target === viewer || x.from === viewer));
        else if (opts.hideQuests || opts.sceneDetailNames) whispers = [];
        if (whispers.length) {
            parts.push(`私下低语（每条只有被点名的对象知道，不是全群都知道的）：\n${whispers.slice(-6).map(x => `- → ${x.target}: ${String(x.text || '').slice(0, 200)}`).join('\n')}`);
        }
        if (Object.keys(state.hud.trackers || {}).length) parts.push(`追踪表：${JSON.stringify(state.hud.trackers)}`);
        if (state.stage.sprites && state.stage.sprites.length) {
            const sprites = viewer ? state.stage.sprites.filter(s => s && s.name === viewer) : state.stage.sprites;
            if (sprites.length) parts.push(`舞台立绘：${sprites.map(s => `${s.name}（${s.side || 'left'}${s.expression ? `，${s.expression}` : ''}）`).join('；')}`);
        }
        if (state.director.pushStory) {
            parts.push(state.director.pushStory.style === 'random' ? P('directorPushRandom') : P('directorPushNatural'));
        }
        if (state.director.secretPlot.enabled && state.director.secretPlot.arc && !opts.hideQuests) {
            parts.push(`隐藏的长期主线（不要揭晓）：${state.director.secretPlot.arc.slice(0, 2000)}`);
        }
        return parts.join('\n\n');
    }

    const diceOn = state.diceEnabled === true;
    const lines = [];
    lines.push(`<scene_state>`);
    lines.push(`第 ${a.sessionNumber} 场 · 第 ${a.turnNumber} 回合 · 状态：${a.state} · 时间：${stateUtil.formatTime(state)} · 天气：${a.weather}`);
    if (viewer) {
        // 单角色视角：只给当前接话角色知道的场景信息；玩家所在房间、隐藏主线、其他角色私下经历都不能进提示词。
        const vr = String((opts && opts.viewerRoom) || '').trim();
        lines.push(`视角：${viewer}${vr ? `（所在：${vr}）` : ''}`);
        lines.push(`地点：${vr || '未知（以视角角色实际感知为准）'}`);
    } else {
        lines.push(`地点：${a.location || '未知'}${a.whereYouAre ? ` —— ${a.whereYouAre}` : ''}`);
    }
    lines.push(`世界：${w.name || '未命名'} | 类型：${w.genre} | 设定：${w.setting || '未设定'} | 基调：${w.tone} | 难度：${w.difficulty} | 尺度：${heatLabel(normalizeHeat(state))}（${w.rating}）`);
    lines.push(`玩家：${state.playerName}${state.playerIsParty ? '（统御整支队伍）' : ''} | 主持身份：${state.gmMode}${state.gmCharacterName ? `（${state.gmCharacterName}）` : ''}`);
    const roster = state.roster || {};
    if (roster.isGroup && Array.isArray(roster.members) && roster.members.length) {
        lines.push(`聊天类型：群聊（${roster.groupName || '未命名'}） | 登场角色：${roster.members.map(m => m.name).join('、')}`);
    }
    if (!viewer) {
        if (w.overview) lines.push(`世界观总览（既定事实）：\n${w.overview.slice(0, 3000)}`);
        if (w.storyArc) lines.push(`隐藏的故事主线（不要揭晓）：\n${w.storyArc.slice(0, 2000)}`);
        if (w.plotTwists && w.plotTwists.length) lines.push(`隐藏的剧情转折（不要揭晓）：\n${w.plotTwists.join('；').slice(0, 1200)}`);
        if (w.campaignPlan) lines.push(`战役规划：\n${w.campaignPlan.slice(0, 1500)}`);
        if (w.openingSituation) lines.push(`开局情境：${String(w.openingSituation).slice(0, 500)}`);
        if (w.encounterPrinciples && w.encounterPrinciples.length) lines.push(`遭遇原则：${w.encounterPrinciples.join('；').slice(0, 600)}`);
        if (w.factions && w.factions.length) lines.push(`隐藏派系（不要揭晓秘密）：\n${w.factions.map(f => `- ${f.name}${f.description ? `：${f.description}` : ''}`).join('\n').slice(0, 1500)}`);
        if (w.partyArcs && w.partyArcs.length) lines.push(`隐藏的队伍角色线（不要揭晓；让它们随剧情浮现）：\n${w.partyArcs.map(a2 => `- ${a2.name}：${a2.arc}${a2.goal ? `（目标：${a2.goal}）` : ''}`).join('\n').slice(0, 2000)}`);
    }
    if (w.characterCards && w.characterCards.length) {
        const cards = viewer ? w.characterCards.filter(c => c && c.name === viewer) : w.characterCards;
        if (cards.length) lines.push(`队伍 / 玩家角色卡：\n${cards.map(c => `- ${c.name}${c.class ? ` [${c.class}]` : ''}${c.shortDescription ? `：${c.shortDescription}` : ''}${c.extra && c.extra.voice ? `｜口吻：${c.extra.voice}` : ''}${c.extra && c.extra.personalStake ? `｜牵挂：${c.extra.personalStake}` : ''}`).join('\n').slice(0, 2000)}`);
    }
    if (chars) lines.push(`在场角色（追踪）：\n${chars}`);
    if (quests && !viewer && !opts.hideQuests) lines.push(`任务：\n${quests}`);
    if (map) lines.push(`地图${viewer ? '（户型布局）' : '（已标出当前位置）'}：\n${map}`);
    if (widgets) lines.push(`HUD 控件：\n${widgets}`);
    const ruleEventsBlock = (opts && opts.includeRuleEvents === false) ? '' : ruleEngine.buildRuleEventsBlock(state);
    if (ruleEventsBlock) lines.push(ruleEventsBlock);
    const expiredTimers = (state.hud && Array.isArray(state.hud.expiredTimers)) ? state.hud.expiredTimers : [];
    if (expiredTimers.length) {
        lines.push(`刚走完的倒计时（时机已到——本回合把后果演出来，然后按剧情让计时器停下或重新计时）：\n${expiredTimers.slice(-6).map(t => `- ${t.label || t.id}`).join('\n')}`);
    }
    if (diceOn) {
        const sheet = sheetBlock(state, ruleset);
        if (sheet) lines.push(`队伍角色卡：\n${sheet}`);
        const bag = bagLines(state);
        if (bag) lines.push(`背包：\n${bag}`);
        if (Object.keys(state.coins || {}).length) lines.push(`钱币：${JSON.stringify(state.coins)}`);
    }
    if (state.clocks.length) lines.push(`进度时钟：${state.clocks.map(c => `${c.name} ${c.now}/${c.size}${c.failure ? `（失败：${c.failure}）` : ''}`).join('；')}`);
    if (w.npcs.length) {
        lines.push(`已知 NPC：${w.npcs.map(n => `${n.name}${n.reputation != null ? `（声望 ${n.reputation}）` : ''}${!viewer && n.notes ? `：${n.notes}` : ''}`).join('；').slice(0, 2000)}`);
    }
    if (a.combat) lines.push(`战斗中：第 ${a.combat.round || 1} 轮${a.combat.enemies ? ` | 敌人：${a.combat.enemies.join('、')}` : ''}`);
    if (!viewer && a.perceptionHints) lines.push(`感知：${a.perceptionHints}`);
    if (!viewer && a.encounterHint) lines.push(`遭遇提示：${a.encounterHint}`);
    const whispers2 = ((state.journal && state.journal.whispers) || []).filter(x => x && (!viewer || x.target === viewer || x.from === viewer));
    if (whispers2.length) lines.push(`私下低语（只有被点名的对象知道）：\n${whispers2.slice(-6).map(x => `- → ${x.target}: ${String(x.text || '').slice(0, 200)}`).join('\n')}`);
    if (!viewer && state.sessionSummaries.length) {
        const last = state.sessionSummaries[state.sessionSummaries.length - 1];
        lines.push(`上一场摘要：\n${String(last.summary || '').slice(0, 2000)}`);
    }
    const hostBlock = hostDirectorBlock(state);
    if (hostBlock) lines.push(hostBlock);
    const supportContext = (opts && opts.supportContextBlock) ? String(opts.supportContextBlock) : '';
    if (supportContext) lines.push(supportContext);
    const stageFacts = stageFactsBlock(state, viewer);
    if (stageFacts) lines.push(stageFacts);
    lines.push('</scene_state>');
    if (viewer) {
        const perceptionBlock = perception.buildPerceptionBlock(state, opts && opts.homeMapConfig, { viewer });
        if (perceptionBlock) lines.push(perceptionBlock);
    }
    if (a.openingPending && !viewer) {
        const openingSituation = w.openingSituation
            ? `从开局情境出发：${String(w.openingSituation).slice(0, 500)}\n`
            : '';
        const choicesLine = state.autoChoices !== false
            ? '- 结尾写 [choices: "…"|"…"|"…"]，给出 2~4 个玩家接下来可以做的具体行动（界面会显示成一键「下一步」按钮）。'
            : '';
        lines.push('<opening_scene>');
        lines.push(presets.tpl('openerScene', { opening_situation: openingSituation, choices_line: choicesLine }).replace(/\n{3,}/g, '\n\n').trim());
        lines.push('</opening_scene>');
    }
    return lines.join('\n');
}

function heatLabel(heat) {
    return { plain: '清淡', warm: '暧昧', adult: '成人向', intense: '浓烈' }[heat] || heat;
}

function buildDirectorInjection(state, opts = {}) {
    const parts = [];
    const push = state.director.pushStory;
    if (push) parts.push(push.style === 'random' ? P('directorPushRandom') : P('directorPushNatural'));
    // 单角色视角回合不再下发秘密主线，避免模型把主持层的隐藏真相当成角色已知信息。
    const plot = state.director.secretPlot;
    if (!opts.viewer && plot.enabled && plot.arc) parts.push(`[导演 · 秘密主线 · 隐藏] ${plot.arc.slice(0, 1200)}`);
    return parts.join('\n');
}

module.exports = {
    speakerLinesBlock,
    currentHostInfo,
    hostDirectorIsSupport,
    hostDetectedSupportActors,
    buildSupportContextBlock,
    hudWidgetsForHost,
    hostDirectorBlock,
    normalizeHeat,
    ratingBlock,
    trackerTagLines,
    trackerTagsManual,
    gmLightTagManual,
    gmFullTagManual,
    charsBlock,
    questBlock,
    mapBlock,
    buildStablePrompt,
    buildTurnPrompt,
    buildDirectorInjection,
};

// 兼容旧导出名（动态读取，保证设置页改完立即生效）
const compat = {
    GM_STABLE_RULES: 'gmStableRules',
    SPEAKER_LINE_RULES: 'speakerLines',
    GM_MOMENTUM_RULES: 'gmMomentumRules',
    GM_TAG_MANUAL: 'fullCommands',
    GM_LIGHT_TAG_MANUAL: 'lightCommandsHeader',
    TRACKER_TAGS_MANUAL: 'trackerTagLinesBase',
    ROLEPLAY_STABLE_RULES: 'roleplayRules',
    RATING_SFW: 'ratingSfw',
    RATING_NSFW: 'ratingNsfw',
};
for (const [name, key] of Object.entries(compat)) {
    Object.defineProperty(module.exports, name, { enumerable: true, get: () => P(key) });
}
});

__def("engine/report.js", function (module, exports, require, __dirname, Buffer) {
'use strict';

// 控制台日志用的中文设置摘要：把当前聊天真正生效的 Marinara 设置压成一行。
// 值可能来自向导（中文）或旧存档（英文枚举），两种都转成中文显示。

const TONE = { heroic: '英雄冒险', dark: '黑暗', cozy: '温馨', comedy: '喜剧', mystery: '悬疑', epic: '宏大史诗', romantic: '浪漫' };
const DIFFICULTY = { easy: '简单', normal: '普通', hard: '困难', lethal: '致命' };
const RATING = { sfw: '全年龄', plain: '纯净', warm: '暧昧', suggestive: '暧昧', nsfw: '成人向', adult: '成人向', intense: '浓烈' };
const LANGUAGE = { zh: '中文', en: '英文', english: '英文' };
const RULESET_NAME = {
    "marinara's own rules": 'Marinara 自定规则',
    'marinara d20 core': 'Marinara d20 核心规则',
};

function label(map, value, fallback) {
    const raw = String(value == null ? '' : value).trim();
    if (!raw) return fallback;
    return map[raw] || map[raw.toLowerCase()] || raw;
}

function modeLabel(mode) {
    return mode === 'game' ? '主持' : mode === 'roleplay' ? '扮演' : '对话';
}

function gmModeLabel(gmMode) {
    return gmMode === 'character' ? '角色兼任主持人' : '独立主持人';
}

function rulesetLabel(name) {
    return label(RULESET_NAME, name, '');
}

function settingsLine(state) {
    const s = state || {};
    const w = s.world || {};
    const parts = [];
    parts.push(`模式 ${modeLabel(s.mode)}`);
    parts.push(`世界「${w.name || '未命名'}」`);
    parts.push(`题材 ${w.genre || '未填'}`);
    parts.push(`基调 ${label(TONE, w.tone, '未填')}`);
    parts.push(`难度 ${label(DIFFICULTY, w.difficulty, '普通')}`);
    parts.push(`尺度 ${label(RATING, w.heat || w.rating, '成人向')}`);
    parts.push(`语言 ${label(LANGUAGE, w.language, '中文')}`);
    parts.push(`玩家 ${s.playerName || '未填'}`);
    const party = (s.party || []).map(p => p && p.name).filter(Boolean);
    parts.push(`队伍 ${party.length ? party.join('、') : '无'}`);
    const rs = s.ruleset && s.ruleset.name;
    if (rs) parts.push(`规则集 ${rulesetLabel(rs)}`);
    parts.push(`世界概述 ${String(w.overview || '').length} 字`);
    if (s.mode === 'game') {
        parts.push(`主持方式 ${gmModeLabel(s.gmMode)}`);
        parts.push(`主持人提示 ${String(s.gmPrompt || '').length} 字`);
    }
    return parts.join('｜');
}

module.exports = { modeLabel, gmModeLabel, rulesetLabel, settingsLine };
});

__def("engine/ruleEngine.js", function (module, exports, require, __dirname, Buffer) {
'use strict';

// 事件规则底座（阈值触发器插件）：
// 通用流程是「触发条件 when → 目标是谁 who → 做什么 actions」。
// 不绑定任何具体控件 / 角色 / 房间 / 窥视点；这些全在设置页保存的 JSON 里配置。
// 当前内置的动作（可扩展）：move_to_peep（移到窥视点外侧房间并标记窥视）、move_to_room（移到指定房间）、
// set_widget（改另一个 HUD 控件）、send_prompt（把提示词发给模型，可自动续写一回合）、
// character_reply（绑定角色主动回复）、narrate（主持人模式专用，把事件塞进主持人下一轮提示词）。
// 扮演模式是地图驱动：
// - 事件触发（地图动作 / set_widget）只改变地图与控件状态，不直接调用模型；narrate 在扮演模式会被忽略
// - 只有「发送触发」（send_prompt / character_reply）才会把提示词塞进下一次模型请求
// 主持模式：只有一个主持人模型，只执行 narrate / set_widget / send_prompt（不移动角色、不自动续写）

const perception = require('./perception');
const hud = require('./hud');
const scheduleEngine = require('./schedule');
const { widgetKind } = require('./widgetRegistry');
const widgetTree = require('./widget-tree');

const norm = v => String(v == null ? '' : v).trim().toLowerCase();
const finiteNum = v => (v !== null && v !== '' && Number.isFinite(Number(v)) ? Number(v) : null);

function readRulesWidget(state) {
    const list = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
    return list.find(x => x && String(x.type || '').toLowerCase() === 'rules') || null;
}

function readStateRuleConfig(state) {
    const w = readRulesWidget(state);
    if (!w) return '';
    const raw = w.ruleConfig != null ? w.ruleConfig : (w.config && w.config.ruleConfig);
    if (!raw) return '';
    return typeof raw === 'string' ? raw : raw;
}

// 事件规则作用地图：只认当前会话里真实存在的 HUD 家庭户型图控件；
// 优先级：rules 控件上显式 mapWidgetId → 所属父控件链上最近的家庭户型图（parentId）→ 当前会话第一张。
// 没有户型图控件就返回 null（绝不偷偷用内置默认户型）。
function readRulesMapConfig(state, fallbackRaw) {
    const list = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
    const rulesW = readRulesWidget(state);
    if (!rulesW) return null;
    const maps = list.filter(x => x && String(x.type || '').toLowerCase() === 'homemap');
    if (!maps.length) return null;
    const parentMap = widgetTree.resolveHostWidget(list, rulesW, ['homemap']);
    const pickId = String(rulesW.mapWidgetId != null ? rulesW.mapWidgetId : ((rulesW.config && rulesW.config.mapWidgetId) || '')).trim()
        || String((parentMap && parentMap.id) || '').trim();
    const mapW = pickId ? maps.find(x => String(x.id) === pickId) : maps[0];
    if (!mapW) return null;
    let raw = mapW.homeMapConfig != null ? mapW.homeMapConfig : (mapW.config && mapW.config.homeMapConfig);
    if (!raw && fallbackRaw) raw = fallbackRaw;
    return { raw: typeof raw === 'string' ? raw : (raw ? JSON.stringify(raw) : '') };
}

function parseConfig(raw) {
    if (!raw) return { version: 1, rules: [] };
    try {
        const obj = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (!obj || !Array.isArray(obj.rules)) return { version: 1, rules: [] };
        return obj;
    } catch (_) {
        return { version: 1, rules: [] };
    }
}

function normRule(rule, i) {
    if (!rule || typeof rule !== 'object') return null;
    const id = String(rule.id || `rule_${i + 1}`).trim() || `rule_${i + 1}`;
    return {
        id,
        name: String(rule.name || id),
        enabled: rule.enabled !== false,
        when: rule.when && typeof rule.when === 'object' ? rule.when : null,
        who: rule.who && typeof rule.who === 'object' ? rule.who : { mode: 'nearest' },
        actions: Array.isArray(rule.actions) ? rule.actions.filter(a => a && typeof a === 'object') : [],
    };
}

function findWidget(state, spec) {
    const widgets = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
    const id = String((spec && spec.widget) || '').trim();
    if (id) {
        const exact = widgets.find(w => w && String(w.id) === id);
        if (exact) return exact;
    }
    const labelLike = String((spec && spec.widgetLabel) || '').trim();
    if (labelLike) {
        let re = null;
        try { re = new RegExp(labelLike, 'i'); } catch (_) { re = null; }
        return widgets.find(w => w && (re ? re.test(String(w.label || '') + ' ' + String(w.id || '')) : String(w.label || '').includes(labelLike))) || null;
    }
    return null;
}

function readWidgetField(widget, field, state) {
    const f = String(field || 'value').trim();
    if (!widget) return null;
    if (String(widget.type || '').toLowerCase() === 'schedule') return scheduleEngine.readField(widget, f, state || {});
    if (f === 'value') return finiteNum(widget.value);
    if (f === 'count') return finiteNum(widget.count);
    if (f === 'seconds') return finiteNum(widget.seconds);
    if (f === 'items.length') return Array.isArray(widget.items) ? widget.items.length : 0;
    if (f === 'contents.length') return Array.isArray(widget.contents) ? widget.contents.length : 0;
    if (f.startsWith('stats.')) {
        const name = f.slice(6);
        const st = (widget.stats || []).find(s => s && norm(s.name) === norm(name));
        return st ? finiteNum(st.value) : null;
    }
    // 自定义控件：数值字段可以在顶层（后端 normalize 会把 config 合并上来），也可以在 widget.config 里用点路径读
    if (widget.custom) {
        const direct = widget[f] != null ? widget[f] : (widget.config && typeof widget.config === 'object' ? widget.config[f] : null);
        if (direct != null) return finiteNum(direct);
        if (f.includes('.')) {
            let cur = widget.config;
            for (const part of f.split('.')) { cur = cur && typeof cur === 'object' ? cur[part] : null; }
            if (cur != null) return finiteNum(cur);
        }
    }
    return finiteNum(widget[f]);
}

function compare(val, op, target) {
    const a = finiteNum(val);
    const b = finiteNum(target);
    const o = String(op || '>=').trim();
    if (a != null && b != null) {
        if (o === '>=') return a >= b;
        if (o === '>') return a > b;
        if (o === '<=') return a <= b;
        if (o === '<') return a < b;
        if (o === '==') return a === b;
        if (o === '!=') return a !== b;
        return false;
    }
    const sa = String(val == null ? '' : val), sb = String(target == null ? '' : target);
    if (o === '==') return sa === sb;
    if (o === '!=') return sa !== sb;
    if (o === '>=') return sa >= sb;
    if (o === '<=') return sa <= sb;
    if (o === '>') return sa > sb;
    if (o === '<') return sa < sb;
    return false;
}

function doorPath(cfg, fromId, toId) {
    if (!fromId || !toId) return null;
    if (fromId === toId) return [fromId];
    const adj = new Map();
    for (const d of (cfg.doors || [])) {
        if (!d || d.state === 'locked') continue;
        if (!adj.has(d.a)) adj.set(d.a, []);
        if (!adj.has(d.b)) adj.set(d.b, []);
        adj.get(d.a).push(d.b);
        adj.get(d.b).push(d.a);
    }
    const q = [fromId];
    const prev = new Map([[fromId, null]]);
    while (q.length) {
        const cur = q.shift();
        if (cur === toId) {
            const path = [];
            let p = cur;
            while (p != null) { path.push(p); p = prev.get(p); }
            return path.reverse();
        }
        for (const nxt of (adj.get(cur) || [])) {
            if (prev.has(nxt)) continue;
            prev.set(nxt, cur);
            q.push(nxt);
        }
    }
    return null;
}

function resolveRoom(cfg, state, spec) {
    const s = String(spec == null ? '' : spec).trim();
    if (!s || s === 'playerRoom' || s === 'player' || s === '玩家') {
        return perception.matchRoom(cfg, (state.active && (state.active.location || state.active.whereYouAre)) || '');
    }
    const byId = cfg.rooms.find(r => norm(r.id) === norm(s) || norm(r.name) === norm(s));
    if (byId) return byId;
    return perception.matchRoom(cfg, s);
}

function eligibleChars(state, cfg, who, targetRoom, peepFromId) {
    const mode = String((who && who.mode) || 'nearest');
    const exclude = new Set(Array.isArray(who && who.exclude) ? who.exclude.map(String) : ['player', 'sameRoom', 'unknown']);
    const chars = (state.hud && Array.isArray(state.hud.chars)) ? state.hud.chars : [];
    const playerName = norm((state && state.playerName) || '玩家');
    const names = Array.isArray(who && who.names) ? who.names.map(norm).filter(Boolean) : [];
    const out = [];
    for (const c of chars) {
        if (!c || !c.name || c.present === false) continue;
        const cn = norm(c.name);
        if (exclude.has('player') && (cn === playerName || cn === '__player__')) continue;
        const cRoom = perception.matchRoom(cfg, c.location || '');
        if (exclude.has('unknown') && !cRoom) continue;
        if (exclude.has('sameRoom') && targetRoom && cRoom && cRoom.id === targetRoom.id) continue;
        if (mode === 'name' && names.length && !names.some(n => n === cn || cn.includes(n) || n.includes(cn))) continue;
        let path = null;
        if (peepFromId) {
            if (!cRoom) continue;
            path = doorPath(cfg, cRoom.id, peepFromId);
            if (!path) continue;
        }
        out.push({ char: c, room: cRoom, path });
    }
    if (mode === 'name' && names.length) {
        // 按 names 顺序优先
        out.sort((a, b) => {
            const ai = names.findIndex(n => norm(a.char.name) === n || norm(a.char.name).includes(n) || n.includes(norm(a.char.name)));
            const bi = names.findIndex(n => norm(b.char.name) === n || norm(b.char.name).includes(n) || n.includes(norm(b.char.name)));
            return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
        });
    }
    return out;
}

function resolvePeepTargets(state, cfg, peepSpec, targetRoomOverride) {
    const spec = typeof peepSpec === 'string' ? { id: peepSpec } : (peepSpec && typeof peepSpec === 'object' ? peepSpec : {});
    let target = targetRoomOverride || null;
    if (!target) target = resolveRoom(cfg, state, spec.target || 'playerRoom');
    if (!target) target = perception.matchRoom(cfg, (state.active && (state.active.location || state.active.whereYouAre)) || '');
    const fixedId = String(spec.id || '').trim();
    const peeps = fixedId
        ? (cfg.peepPoints || []).filter(p => p.id === fixedId)
        : (cfg.peepPoints || []).filter(p => p && p.to === target.id && p.from !== target.id && p.level !== 'none');
    return { spec, target, peeps };
}

function pickPeepPicks(state, cfg, who, peepSpec, targetRoomOverride) {
    const { spec, target, peeps } = resolvePeepTargets(state, cfg, peepSpec, targetRoomOverride);
    if (!peeps.length) return { picks: [], target };
    const roomById = new Map(cfg.rooms.map(r => [r.id, r]));
    const preferFrom = String(spec.preferFrom || '').trim();
    const mode = String((who && who.mode) || 'nearest');
    const all = [];
    // 候选池：对每个角色 × 窥视点找最短可走路径
    const pool = [];
    for (const peep of peeps) {
        const fromRoom = roomById.get(peep.from);
        if (!fromRoom) continue;
        const chars = eligibleChars(state, cfg, who, target, peep.from);
        for (const c of chars) {
            const path = c.path || [];
            let score = path.length * 10 - (Number(peep.clarity) || 0);
            if (preferFrom && (peep.from === preferFrom || norm(fromRoom.name) === norm(preferFrom))) score -= 5;
            if (mode === 'all') all.push({ char: c.char, fromRoom, toRoom: fromRoom, peep, path, score });
            else pool.push({ char: c.char, fromRoom, toRoom: fromRoom, peep, path, score });
        }
    }
    if (mode === 'all') {
        // 每个角色只保留分数最好的一条，避免同一个人被同一规则反复挪来挪去
        const bestByChar = new Map();
        for (const p of all.sort((a, b) => a.score - b.score)) {
            const k = norm(p.char.name);
            if (!bestByChar.has(k)) bestByChar.set(k, p);
        }
        return { picks: Array.from(bestByChar.values()), target };
    }
    pool.sort((a, b) => a.score - b.score);
    return { picks: pool.length ? [pool[0]] : [], target };
}

function getPendingEvents(state) {
    return ((state && Array.isArray(state.ruleEvents)) ? state.ruleEvents : []).filter(e => e && e.pending && e.text);
}

function buildRuleEventsBlock(state) {
    const pending = getPendingEvents(state);
    if (!pending.length) return '';
    const lines = ['<rule_event>', (state && state.mode === 'game')
        ? '事件规则已由程序触发（下列事件是主持人本回合必须优先自然演出的剧情提示，由主持人直接写进旁白与角色反应，不要让玩家再确认）：'
        : '事件规则已由程序触发（移动/标记等动作已执行；下列事件本回合必须优先演出，不要等待玩家再确认）：'];
    for (const e of pending) {
        lines.push(String(e.text || '').slice(0, 4000));
    }
    lines.push('</rule_event>');
    return lines.join('\n');
}

function markRuleEventsDelivered(state) {
    if (!state || !Array.isArray(state.ruleEvents)) return false;
    let changed = false;
    for (const e of state.ruleEvents) {
        if (e && e.pending) { e.pending = false; e.deliveredAt = Date.now(); changed = true; }
    }
    if (changed) state.ruleEvents = state.ruleEvents.slice(-20);
    return changed;
}

function clearRuleEffects(state, ruleId) {
    if (!state) return;
    if (state.ruleEffects && Array.isArray(state.ruleEffects.peeks)) {
        state.ruleEffects.peeks = state.ruleEffects.peeks.filter(p => p && p.ruleId !== ruleId);
    }
    if (Array.isArray(state.ruleEvents)) {
        state.ruleEvents = state.ruleEvents.filter(e => !(e && e.ruleId === ruleId && e.pending));
    }
}

function renderTemplate(tpl, vars) {
    return String(tpl || '').replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (m, k) => (vars[k] != null ? String(vars[k]) : ''));
}

function resolveReplyTargets(state, rule, action, sourceWidget) {
    const who = rule.who || {};
    const names = [];
    const push = v => { const s = String(v == null ? '' : v).trim(); if (s && !names.includes(s)) names.push(s); };
    const fromWidget = sourceWidget ? String(sourceWidget.boundChar != null ? sourceWidget.boundChar : ((sourceWidget.config && sourceWidget.config.boundChar) || '')).trim() : '';
    const mode = String(who.mode || '');
    if (mode === 'bound' || action.as === 'bound') push(fromWidget);
    if (mode === 'all') {
        const chars = (state && state.hud && Array.isArray(state.hud.chars)) ? state.hud.chars : [];
        for (const c of chars) if (c && c.name && c.present !== false) push(c.name);
    }
    if (Array.isArray(who.names)) who.names.forEach(push);
    if (Array.isArray(action.names)) action.names.forEach(push);
    if (typeof who.name === 'string') push(who.name);
    if (!names.length && fromWidget) push(fromWidget);
    return names;
}

function fireRule(state, cfg, rule, vars, sourceWidget) {
    const summaries = [];
    const hasMap = !!(cfg && Array.isArray(cfg.rooms));
    const roomById = hasMap ? new Map(cfg.rooms.map(r => [r.id, r])) : new Map();
    const gameMode = !!(state && state.mode === 'game');
    for (const action of rule.actions) {
        const type = String(action.type || '').trim();
        if (gameMode) {
            if (type !== 'narrate' && type !== 'set_widget' && type !== 'send_prompt') continue;
        } else if (type === 'narrate') {
            // 扮演模式是地图驱动：事件触发只改地图，不直接往模型提示词里塞 narrate
            continue;
        }
        if (type === 'move_to_peep') {
            if (!hasMap) continue;
            const picks = pickPeepPicks(state, cfg, rule.who, action.peep || {}, action.targetRoom ? resolveRoom(cfg, state, action.targetRoom) : null);
            if (!picks.picks.length) continue;
            const names = [];
            for (const p of picks.picks) {
                const oldLoc = String(p.char.location || '');
                p.char.lastLocation = oldLoc;
                p.char.movedAt = Date.now();
                p.char.moveKind = 'peep';
                p.char.movePeep = p.peep.name || '';
                p.char.location = p.toRoom.name;
                p.char.updatedAt = new Date().toISOString();
                names.push(p.char.name);
                vars.who = p.char.name;
                vars.fromRoom = oldLoc || (p.fromRoom && p.fromRoom.name) || '附近';
                vars.toRoom = p.toRoom.name;
                vars.targetRoom = picks.target ? picks.target.name : '';
                vars.peepName = p.peep.name || p.peep.via || '窥视点';
                vars.peepId = p.peep.id || '';
                const visible = p.peep.visible || (p.peep.parts && p.peep.parts.length ? p.peep.parts.join('、') : (picks.target && picks.target.peek) || '');
                vars.visible = visible || '只能看到局部';
                vars.parts = (Array.isArray(p.peep.parts) && p.peep.parts.length) ? p.peep.parts.join('、') : '局部';
                const clarity = Number.isFinite(Number(p.peep.clarity)) ? Math.max(0, Math.min(1, Number(p.peep.clarity))) : 0.5;
                const soundSrc = p.peep.sound || (picks.target && picks.target.sound) || '';
                vars.sound = soundSrc ? perception.maskSound(soundSrc, clarity, cfg.hearMissingChar) : '（听不清的动静）';
                vars.clarity = String(clarity);
                if (action.mark !== false) {
                    state.ruleEffects = state.ruleEffects || { peeks: [] };
                    if (!Array.isArray(state.ruleEffects.peeks)) state.ruleEffects.peeks = [];
                    state.ruleEffects.peeks = state.ruleEffects.peeks.filter(x => !(x && x.ruleId === rule.id && norm(x.who) === norm(p.char.name)));
                    state.ruleEffects.peeks.push({
                        ruleId: rule.id, ruleName: rule.name,
                        who: p.char.name, peepId: p.peep.id, peepName: vars.peepName,
                        fromRoom: p.toRoom.id, targetRoom: picks.target ? picks.target.id : '',
                        createdAt: Date.now(),
                    });
                }
                summaries.push({
                    type: 'move_to_peep', ruleId: rule.id, ruleName: rule.name,
                    who: p.char.name, peepId: p.peep.id, peepName: vars.peepName,
                    fromRoomName: vars.fromRoom, toRoomName: p.toRoom.name, targetRoomName: vars.targetRoom,
                });
            }
            vars.who = names.join('、');
        } else if (type === 'move_to_room') {
            if (!hasMap) continue;
            const room = resolveRoom(cfg, state, action.room);
            if (!room) continue;
            const chars = eligibleChars(state, cfg, rule.who, null, null);
            if (!chars.length) continue;
            const picked = String((rule.who && rule.who.mode) || 'nearest') === 'all' ? chars : [chars[0]];
            const names = [];
            for (const c of picked) {
                const oldLoc = String(c.char.location || '');
                c.char.lastLocation = oldLoc;
                c.char.movedAt = Date.now();
                c.char.moveKind = 'move';
                c.char.location = room.name;
                c.char.updatedAt = new Date().toISOString();
                names.push(c.char.name);
                vars.who = c.char.name;
                vars.fromRoom = oldLoc || (c.room && c.room.name) || '附近';
                vars.toRoom = room.name;
                vars.targetRoom = room.name;
                summaries.push({ type: 'move_to_room', ruleId: rule.id, ruleName: rule.name, who: c.char.name, fromRoomName: vars.fromRoom, toRoomName: room.name });
            }
            vars.who = names.join('、');
        } else if (type === 'set_widget') {
            const widget = findWidget(state, { widget: action.widget, widgetLabel: action.widgetLabel });
            if (!widget) continue;
            const cur = widget.type === 'timer' ? (finiteNum(widget.seconds) || 0)
                : widget.type === 'counter' ? (finiteNum(widget.count) || 0)
                : (finiteNum(widget.value) || 0);
            const op = String(action.op || 'set');
            const amt = finiteNum(action.value) || 0;
            const next = op === 'add' ? cur + amt : op === 'sub' ? cur - amt : amt;
            if (widget.type === 'counter') hud.applyWidgetUpdate(state, { id: widget.id, count: next });
            else if (widget.type === 'timer') hud.applyWidgetUpdate(state, { id: widget.id, seconds: Math.max(0, next), running: next > 0 });
            else hud.applyWidgetUpdate(state, { id: widget.id, value: next });
            vars.widget = widget.label || widget.id;
            vars.widgetValue = String(next);
        } else if (type === 'character_reply') {
            // 发送触发器：值到阈值后让绑定/指定角色主动回复；把提示词塞进下一次模型请求，可按 auto 自动续写一回合
            const targets = resolveReplyTargets(state, rule, action, sourceWidget);
            if (!targets.length) continue;
            const basePrompt = String(action.prompt || '【发送触发器 · {{ruleName}}】{{widgetLabel}} 当前 {{value}}（阈值 {{threshold}}）。请以 {{who}} 的身份主动开口回复玩家：结合当前场景与关系直接说话，不要替玩家说话，不要只写旁白。');
            state.ruleEvents = Array.isArray(state.ruleEvents) ? state.ruleEvents : [];
            for (const name of targets) {
                vars.who = name;
                vars.character = name;
                vars.replyTarget = name;
                const text = renderTemplate(basePrompt, vars);
                const ev = {
                    id: `rule_evt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                    type: 'character_reply',
                    ruleId: rule.id, ruleName: rule.name,
                    who: name,
                    text, auto: action.auto !== false, pending: true, createdAt: Date.now(),
                };
                state.ruleEvents.push(ev);
                state.ruleEvents = state.ruleEvents.slice(-20);
                summaries.push({
                    type: 'character_reply', ruleId: rule.id, ruleName: rule.name, who: name,
                    text, auto: ev.auto,
                });
            }
            vars.who = targets.join('、');
        } else if (type === 'narrate') {
            const text = renderTemplate(action.prompt || '【事件规则 · {{ruleName}}】条件已满足：{{value}}（阈值 {{threshold}}）。', vars);
            const ev = {
                id: `rule_evt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                type: 'narrate',
                ruleId: rule.id, ruleName: rule.name,
                who: vars.who || '', peepId: vars.peepId || '', peepName: vars.peepName || '',
                fromRoomName: vars.fromRoom || '', toRoomName: vars.toRoom || '', targetRoomName: vars.targetRoom || '',
                text, auto: gameMode ? false : (action.auto !== false), pending: true, createdAt: Date.now(),
            };
            state.ruleEvents = Array.isArray(state.ruleEvents) ? state.ruleEvents : [];
            state.ruleEvents.push(ev);
            state.ruleEvents = state.ruleEvents.slice(-20);
            summaries.push({
                type: 'narrate', ruleId: rule.id, ruleName: rule.name, who: ev.who,
                peepId: ev.peepId, peepName: ev.peepName,
                fromRoomName: ev.fromRoomName, toRoomName: ev.toRoomName, targetRoomName: ev.targetRoomName,
                text, auto: ev.auto,
            });
        } else if (type === 'send_prompt') {
            const basePrompt = String(action.prompt || '【发送触发 · {{ruleName}}】{{widgetLabel}} 已到 {{value}}（阈值 {{threshold}}）。请结合当前场景继续演绎。');
            const text = renderTemplate(basePrompt, vars);
            const ev = {
                id: `rule_evt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                type: 'send_prompt',
                ruleId: rule.id, ruleName: rule.name,
                who: vars.boundChar || vars.who || '',
                text, auto: gameMode ? false : (action.auto !== false), pending: true, createdAt: Date.now(),
            };
            state.ruleEvents = Array.isArray(state.ruleEvents) ? state.ruleEvents : [];
            state.ruleEvents.push(ev);
            state.ruleEvents = state.ruleEvents.slice(-20);
            summaries.push({ type: 'send_prompt', ruleId: rule.id, ruleName: rule.name, who: ev.who, text, auto: ev.auto });
        }
    }
    return summaries;
}

function normThrOp(raw) {
    const s = String(raw == null ? '>=' : raw).trim();
    if (s === '=' || s === '==' || s === 'eq') return '==';
    if (s === '!=' || s === '≠' || s === 'ne') return '!=';
    if (s === '>=' || s === '≥' || s === 'gte') return '>=';
    if (s === '<=' || s === '≤' || s === 'lte') return '<=';
    if (s === '>' || s === 'gt') return '>';
    if (s === '<' || s === 'lt') return '<';
    return '>=';
}

function thrOpLabel(op) {
    return ({ '>': '>', '>=': '≥', '<': '<', '<=': '≤', '==': '=', '!=': '≠' })[op] || op;
}

// 数值控件自带的触发分两类，与 rules 控件共用同一套引擎与状态：
// - mapTriggers（地图事件）：条件满足只在地图上执行动作（移动 / 到门缝窥视 / 改控件），不调用模型
// - sendTriggers（发送触发）：条件满足才生成发给模型的提示词事件（扮演模式可自动续写；主持模式下一轮注入）
function thresholdField(widget, t) {
    // 自定义控件：按规则里写的字段名（留空=value）读取，数值可在顶层或 config 里
    if (widget && widget.custom) return String(t && t.field || 'value').trim() || 'value';
    // 行为类别来自控件规格（engine/widget-spec.js），不再手写控件类型清单
    const kind = widgetKind(widget && widget.type);
    if (kind === 'counter') return 'count';
    if (kind === 'timer') return 'seconds';
    if (kind === 'meter') return 'value';
    if (kind === 'schedule') return String(t && t.field || 'noise').trim() || 'noise';
    if (kind === 'stat_block') {
        let name = String(t && t.field || '').trim();
        if (name.startsWith('stats.')) name = name.slice(6);
        if (!name) {
            const first = (widget.stats || []).find(s => s && s.name);
            name = first ? String(first.name) : '';
        }
        return name ? `stats.${name}` : null;
    }
    return null;
}

function collectWidgetTriggerRules(state) {
    const widgets = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
    const out = [];
    const pushRule = (rule) => { if (out.length < 80) out.push(rule); };
    const listOf = (w, key) => {
        if (Array.isArray(w[key])) return w[key];
        if (w.config && Array.isArray(w.config[key])) return w.config[key];
        return [];
    };
    for (const w of widgets) {
        if (!w || !w.id) continue;
        const boundChar = String(w.boundChar != null ? w.boundChar : ((w.config && w.config.boundChar) || '')).trim();
        const mapList = listOf(w, 'mapTriggers');
        const sendList = listOf(w, 'sendTriggers').length ? listOf(w, 'sendTriggers') : listOf(w, 'thresholds');

        // 1) 地图事件触发：只改地图状态，不调用模型
        for (let i = 0; i < mapList.length; i++) {
            const t = mapList[i];
            if (!t || typeof t !== 'object' || t.enabled === false) continue;
            const field = thresholdField(w, t);
            if (!field) continue;
            const threshold = finiteNum(t.value);
            if (threshold == null) continue;
            const op = normThrOp(t.op);
            const whoMode = String(t.whoMode || 'nearest');
            let who = { mode: 'nearest' };
            if (whoMode === 'all') who = { mode: 'all' };
            else if (whoMode === 'bound') {
                if (!boundChar) continue;
                who = { mode: 'name', names: [boundChar] };
            } else if (whoMode === 'name') {
                const nm = String(t.whoName || '').trim();
                if (!nm) continue;
                who = { mode: 'name', names: [nm] };
            }
            const kind = String(t.action || 'move_to_peep').trim();
            const room = String(t.room || '').trim();
            let action = null;
            let actionLabel = '';
            if (kind === 'move_to_peep') {
                const target = room || 'playerRoom';
                action = { type: 'move_to_peep', targetRoom: target, peep: { target }, mark: true };
                actionLabel = '到窥视点偷看';
            } else if (kind === 'move_to_room') {
                if (!room) continue;
                action = { type: 'move_to_room', room };
                actionLabel = `前往${room}`;
            } else if (kind === 'set_widget') {
                const ref = String(t.setWidget || '').trim();
                if (!ref) continue;
                const sop = ['add', 'sub', 'set'].includes(String(t.setOp || '')) ? String(t.setOp) : 'add';
                action = { type: 'set_widget', widget: ref, op: sop, value: finiteNum(t.setValue) || 0 };
                actionLabel = `改控件 ${ref}`;
            }
            if (!action) continue;
            const tkey = String(t.id != null && t.id !== '' ? t.id : i);
            const opLabel = thrOpLabel(op);
            pushRule({
                id: `wthm_${w.id}_${tkey}`,
                name: `${w.label || w.id} ${opLabel} ${threshold} → ${actionLabel}`,
                enabled: true,
                when: { widget: w.id, field, op, value: threshold, mode: 'enter' },
                who,
                actions: [action],
                _widgetMapTrigger: true,
            });
        }

        // 2) 发送触发：条件满足才把提示词发给大模型（扮演/主持都可用；主持不自动续写）
        for (let i = 0; i < sendList.length; i++) {
            const t = sendList[i];
            if (!t || typeof t !== 'object' || t.enabled === false) continue;
            const prompt = String(t.prompt == null ? '' : t.prompt).trim();
            if (!prompt) continue;
            const field = thresholdField(w, t);
            if (!field) continue;
            const threshold = finiteNum(t.value);
            if (threshold == null) continue;
            const op = normThrOp(t.op);
            const opLabel = thrOpLabel(op);
            const tkey = String(t.id != null && t.id !== '' ? t.id : i);
            pushRule({
                id: `wths_${w.id}_${tkey}`,
                name: `${w.label || w.id} ${opLabel} ${threshold} · 发送触发`,
                enabled: true,
                when: { widget: w.id, field, op, value: threshold, mode: 'enter' },
                who: { mode: boundChar ? 'name' : 'none', names: boundChar ? [boundChar] : [] },
                actions: [{ type: 'send_prompt', auto: t.auto !== false, prompt }],
                _widgetSendTrigger: true,
            });
        }
    }
    return out;
}

function applyRuleTrigger(state, ruleConfigRaw, mapCfgRaw) {
    if (!state) return [];
    const mode = String(state.mode || '');
    if (mode !== 'roleplay' && mode !== 'game') return [];
    const gameMode = mode === 'game';
    const config = parseConfig(ruleConfigRaw);
    const rawRules = (config.rules || []).map(normRule).filter(Boolean).concat(collectWidgetTriggerRules(state));
    // 主持模式：一个主持人模型负责旁白和所有角色，只保留 narrate / set_widget / send_prompt；
    // 地图移动、门缝窥视和 character_reply 属于扮演模式的逐角色模拟，主持模式直接忽略这些动作。
    const rules = rawRules.map(r => {
        if (!gameMode) return r;
        return Object.assign({}, r, { actions: (r.actions || []).filter(a => a && ['narrate', 'set_widget', 'send_prompt'].includes(String(a.type || '').trim())) });
    }).filter(r => r && Array.isArray(r.actions) && r.actions.length);
    if (!rules.length) return [];
    const mapInfo = gameMode ? null : readRulesMapConfig(state, mapCfgRaw);
    const cfg = mapInfo ? perception.parseConfig(mapInfo.raw) : null;

    if (!state.ruleState || typeof state.ruleState !== 'object') state.ruleState = {};
    if (!state.ruleEffects || typeof state.ruleEffects !== 'object') state.ruleEffects = { peeks: [] };
    if (!Array.isArray(state.ruleEffects.peeks)) state.ruleEffects.peeks = [];

    const fired = [];
    for (const rule of rules) {
        if (!rule.enabled || !rule.when) continue;
        const widget = findWidget(state, rule.when);
        if (!widget) continue;
        const val = readWidgetField(widget, rule.when.field || 'value', state);
        if (val == null) continue;
        const threshold = finiteNum(rule.when.value);
        if (threshold == null) continue;
        const op = String(rule.when.op || '>=');
        const cond = compare(val, op, threshold);
        const mode = String(rule.when.mode || 'enter');
        const rearmBelow = finiteNum(rule.when.rearmBelow);
        const needsMap = (rule.actions || []).some(a => a && ['move_to_peep', 'move_to_room'].includes(String(a.type || '').trim()));
        if (needsMap && !cfg) continue;
        const rt = state.ruleState[rule.id] && typeof state.ruleState[rule.id] === 'object'
            ? state.ruleState[rule.id] : (state.ruleState[rule.id] = { active: false, prev: null, lastFiredAt: 0 });

        let shouldFire = false;
        if (mode === 'level') {
            shouldFire = cond;
        } else if (mode === 'cross') {
            const prevCond = rt.prev == null ? false : compare(rt.prev, op, threshold);
            shouldFire = cond && !prevCond;
            rt.prev = val;
        } else { // enter
            if (cond && !rt.active) shouldFire = true;
            if (!cond && rt.active && (rearmBelow == null || (finiteNum(val) != null && finiteNum(val) <= rearmBelow))) {
                rt.active = false;
                clearRuleEffects(state, rule.id);
            }
        }

        if (!shouldFire) continue;
        const vars = {
            ruleName: rule.name, ruleId: rule.id,
            widget: widget.label || widget.id, widgetId: widget.id,
            widgetLabel: widget.label || widget.id, widgetName: widget.label || widget.id,
            boundChar: String(widget.boundChar != null ? widget.boundChar : ((widget.config && widget.config.boundChar) || '')).trim(),
            value: String(val), threshold: String(threshold), op, opLabel: thrOpLabel(normThrOp(op)),
            field: String(rule.when.field || 'value'),
        };
        const summaries = fireRule(state, cfg, rule, vars, widget);
        if (summaries.length) {
            rt.active = true;
            rt.lastValue = val;
            rt.lastFiredAt = Date.now();
            fired.push(...summaries);
        }
    }
    return fired;
}

module.exports = {
    parseConfig,
    readStateRuleConfig,
    readRulesMapConfig,
    applyRuleTrigger,
    buildRuleEventsBlock,
    markRuleEventsDelivered,
    clearRuleEffects,
    doorPath,
};
});

__def("engine/rulesets.js", function (module, exports, require, __dirname, Buffer) {
'use strict';

const dice = require('./dice');
const stateUtil = require('./state');

const ATTRIBUTE_MODIFIER = value => Math.floor((Number(value) - 10) / 2);

// 界面/卡片里显示的技能与状态中文名（规则内部 id 仍是英文，模型写标签时也用英文）。
const SKILL_ZH = {
    acrobatics: '杂技', athletics: '运动', deception: '欺瞒', history: '历史', insight: '洞察',
    intimidation: '威吓', investigation: '调查', medicine: '医疗', nature: '自然', perception: '察觉',
    persuasion: '说服', religion: '宗教', 'sleight of hand': '巧手', stealth: '隐匿', survival: '生存',
};
const CONDITION_ZH = {
    poisoned: '中毒', stunned: '眩晕', prone: '倒地', blinded: '致盲',
    charmed: '魅惑', frightened: '恐惧', exhausted: '力竭', wounded: '受伤',
};
const skillLabel = name => SKILL_ZH[String(name || '').trim().toLowerCase()] || String(name || '');
const conditionLabel = name => CONDITION_ZH[String(name || '').trim().toLowerCase()] || String(name || '');

const DEFAULT_RULESET = {
    id: 'marinara/d20-core',
    version: 1,
    name: 'Marinara 自定规则',
    description: '内置的 d20 检定：六项属性加简单的资源池。',
    resolution: { kind: 'dice-sum', dice: { count: 1, sides: 20 } },
    attributes: [
        { id: 'STR', label: '力量', default: 10 },
        { id: 'DEX', label: '敏捷', default: 10 },
        { id: 'CON', label: '体质', default: 10 },
        { id: 'INT', label: '智力', default: 10 },
        { id: 'WIS', label: '感知', default: 10 },
        { id: 'CHA', label: '魅力', default: 10 },
    ],
    skills: [
        { id: 'Acrobatics', attribute: 'DEX' }, { id: 'Athletics', attribute: 'STR' },
        { id: 'Deception', attribute: 'CHA' }, { id: 'History', attribute: 'INT' },
        { id: 'Insight', attribute: 'WIS' }, { id: 'Intimidation', attribute: 'CHA' },
        { id: 'Investigation', attribute: 'INT' }, { id: 'Medicine', attribute: 'WIS' },
        { id: 'Nature', attribute: 'INT' }, { id: 'Perception', attribute: 'WIS' },
        { id: 'Persuasion', attribute: 'CHA' }, { id: 'Religion', attribute: 'INT' },
        { id: 'Sleight of Hand', attribute: 'DEX' }, { id: 'Stealth', attribute: 'DEX' },
        { id: 'Survival', attribute: 'WIS' },
    ],
    pools: [
        { id: 'hp', label: '生命值', max: 20, base: 20 },
        { id: 'stamina', label: '体力值', max: 10, base: 10 },
        { id: 'mana', label: '法力值', max: 10, base: 10 },
    ],
    tracks: [],
    conditions: ['poisoned', 'stunned', 'prone', 'blinded', 'charmed', 'frightened', 'exhausted', 'wounded'],
    difficultyLadder: { trivial: 5, easy: 8, routine: 10, hard: 15, desperate: 20 },
    rests: ['short', 'long'],
};

function normalizeRuleset(input) {
    if (!input || typeof input !== 'object') return null;
    const id = String(input.id || '').trim();
    if (!/^[A-Za-z0-9_./-]{1,80}$/.test(id)) return null;
    const version = Number(input.version) || 1;
    const attributes = Array.isArray(input.attributes) && input.attributes.length
        ? input.attributes.filter(a => a && typeof a.id === 'string' && /^[A-Za-z0-9_-]{1,20}$/.test(a.id))
            .map(a => ({ id: a.id, label: String(a.label || a.id).slice(0, 40), default: Number(a.default) || 10 }))
        : DEFAULT_RULESET.attributes;
    const skills = Array.isArray(input.skills) && input.skills.length
        ? input.skills.filter(s => s && typeof s.id === 'string')
            .map(s => ({ id: String(s.id).slice(0, 60), attribute: String(s.attribute || attributes[0].id).slice(0, 20) }))
        : DEFAULT_RULESET.skills;
    const pools = Array.isArray(input.pools) && input.pools.length
        ? input.pools.filter(p => p && typeof p.id === 'string')
            .map(p => ({ id: String(p.id).slice(0, 40), label: String(p.label || p.id).slice(0, 40), max: Math.max(1, Math.min(10000, Number(p.max) || 10)), base: Math.max(0, Math.min(10000, Number(p.base ?? p.max) || 10)) }))
        : DEFAULT_RULESET.pools;
    const kind = input.resolution && ['dice-sum', 'dice-pool', 'roll-against', 'dice-highest'].includes(input.resolution.kind)
        ? input.resolution.kind : 'dice-sum';
    const diceCfg = input.resolution && input.resolution.dice && typeof input.resolution.dice === 'object'
        ? input.resolution.dice : { count: 1, sides: 20 };
    return {
        id,
        version,
        name: String(input.name || id).slice(0, 100),
        description: String(input.description || '').slice(0, 600),
        resolution: {
            kind,
            dice: {
                count: Math.max(1, Math.min(dice.MAX_DICE, Number(diceCfg.count) || 1)),
                sides: Math.max(2, Math.min(dice.MAX_SIDES, Number(diceCfg.sides) || 20)),
            },
        },
        attributes,
        skills,
        pools,
        tracks: Array.isArray(input.tracks) ? input.tracks.filter(t => t && typeof t.id === 'string').map(t => ({ id: String(t.id).slice(0, 40), label: String(t.label || t.id).slice(0, 40), max: Math.max(1, Number(t.max) || 5) })) : [],
        conditions: Array.isArray(input.conditions) ? input.conditions.map(c => String(c).slice(0, 40)).filter(Boolean) : DEFAULT_RULESET.conditions,
        difficultyLadder: Object.assign({}, DEFAULT_RULESET.difficultyLadder, input.difficultyLadder || {}),
        rests: Array.isArray(input.rests) && input.rests.length ? input.rests.map(r => String(r).slice(0, 30)) : DEFAULT_RULESET.rests,
    };
}

function getRuleset(state) {
    return (state.ruleset && state.ruleset.definition) || DEFAULT_RULESET;
}

function ensureSheet(state, memberName, ruleset) {
    const member = stateUtil.findPartyMember(state, memberName);
    if (!member) return null;
    if (!member.sheet || typeof member.sheet !== 'object') member.sheet = { attributes: {}, skills: {}, pools: {}, tracks: {}, conditions: [], notes: {} };
    const sheet = member.sheet;
    if (!sheet.attributes || typeof sheet.attributes !== 'object') sheet.attributes = {};
    if (!sheet.skills || typeof sheet.skills !== 'object') sheet.skills = {};
    if (!sheet.pools || typeof sheet.pools !== 'object') sheet.pools = {};
    if (!sheet.tracks || typeof sheet.tracks !== 'object') sheet.tracks = {};
    if (!Array.isArray(sheet.conditions)) sheet.conditions = [];
    if (!sheet.notes || typeof sheet.notes !== 'object') sheet.notes = {};
    for (const attr of ruleset.attributes) {
        if (sheet.attributes[attr.id] == null) sheet.attributes[attr.id] = attr.default;
    }
    for (const pool of ruleset.pools) {
        if (sheet.pools[pool.id] == null) sheet.pools[pool.id] = { value: pool.base, max: pool.max, temp: 0 };
        else if (typeof sheet.pools[pool.id] === 'number') sheet.pools[pool.id] = { value: sheet.pools[pool.id], max: pool.max, temp: 0 };
    }
    if (!member.live || typeof member.live !== 'object') member.live = { state: '', prepares: [], usedAbilities: [] };
    return member;
}

function skillModifier(member, skillName, ruleset) {
    const skill = ruleset.skills.find(s => s.id.toLowerCase() === String(skillName || '').trim().toLowerCase());
    if (!skill || !member) return { found: false, modifier: 0, attribute: '', proficient: false };
    const attrValue = Number(member.sheet.attributes[skill.attribute]);
    const attrMod = Number.isFinite(attrValue) ? ATTRIBUTE_MODIFIER(attrValue) : 0;
    const proficient = Number(member.sheet.skills[skill.id]) > 0 || member.sheet.skills[skill.id] === true;
    const profBonus = proficient ? 2 : 0;
    return { found: true, modifier: attrMod + profBonus, attribute: skill.attribute, proficient };
}

/** Resolve [skill_check: ...] / [dice: ...] without trusting any numbers the model wrote. */
function resolveCheck(state, params, options = {}) {
    const ruleset = getRuleset(state);
    const who = params.who || state.playerName || (state.party[0] && state.party[0].name) || '玩家';
    const member = ensureSheet(state, who, ruleset);
    const skillName = params.skill || params.ability || '';
    const ladder = ruleset.difficultyLadder || DEFAULT_RULESET.difficultyLadder;
    const dc = Number(params.dc != null ? params.dc : ladder[String(params.difficulty || '').toLowerCase()]);
    const expression = params.dice || params.roll || null;

    let result;
    if (expression) {
        const rolled = dice.rollExpression(expression, { seed: options.seed, cursor: options.cursor });
        if (!rolled) return { ok: false, reason: '骰子表达式无效' };
        result = { kind: 'dice', who, expression, rolls: rolled.rolls, flat: rolled.flat, total: rolled.total, cursor: rolled.cursor };
    } else {
        let die;
        if (params.rolls != null && /^\d+$/.test(String(params.rolls).trim())) {
            die = { value: Math.max(1, Math.min(20, Number(params.rolls))), mode: 'player', discarded: null };
        } else {
            die = dice.rollD20({ mode: params.adv ? 'adv' : params.dis ? 'dis' : 'normal', seed: options.seed, cursor: options.cursor });
        }
        const mod = skillName ? skillModifier(member, skillName, ruleset) : { found: false, modifier: 0 };
        const attribute = params.attribute || mod.attribute || '';
        const attrMod = attribute && member ? ATTRIBUTE_MODIFIER(Number(member.sheet.attributes[attribute]) || 10) : 0;
        const modifier = skillName && mod.found ? mod.modifier : attrMod;
        const total = die.value + modifier;
        const hasDc = Number.isFinite(dc) && dc > 0;
        result = {
            kind: 'check', who, skill: skillName || attribute || '基础检定', attribute,
            die: die.value, mode: die.mode, discarded: die.discarded,
            modifier, total, dc: hasDc ? dc : null,
            success: hasDc ? total >= dc : null,
            degree: hasDc ? (total - dc) : null,
            cursor: die.cursor,
        };
    }
    result.card = formatCheckCard(result);
    return Object.assign({ ok: true }, result);
}

function formatCheckCard(r) {
    if (r.kind === 'dice') {
        const detail = r.rolls.map(t => `${t.count}d${t.sides}[${t.values.join(',')}]`).join(' + ');
        return `**掷骰 · ${r.who}** ${r.expression} → ${detail}${r.flat ? ` ${r.flat > 0 ? '+' : ''}${r.flat}` : ''} = **${r.total}**`;
    }
    const bits = [`d20：${r.die}`];
    if (r.mode === 'adv' || r.mode === 'dis') bits.push(`${r.mode === 'adv' ? '优势' : '劣势'} [${(r.discarded || []).join(', ')}]`);
    if (r.modifier) bits.push(`${r.modifier > 0 ? '+' : ''}${r.modifier}`);
    let line = `**检定 · ${r.who}** ${skillLabel(r.skill)}：${bits.join(' ')} = **${r.total}**`;
    if (r.dc != null) line += ` 对抗难度 ${r.dc} → **${r.success ? '成功' : '失败'}**`;
    return line;
}

/** Apply one [sheet:] operation. Returns { ok, reason?, changes }. No partial writes on failure. */
function applySheetOp(state, params) {
    const ruleset = getRuleset(state);
    const who = params.who === 'party' ? 'party' : (params.who || state.playerName || (state.party[0] && state.party[0].name));
    const op = String(params.op || '').toLowerCase();
    const member = who === 'party' ? null : ensureSheet(state, who, ruleset);
    if (who !== 'party' && !member) return { ok: false, reason: `未找到角色卡：${who}` };
    const sheet = member ? member.sheet : null;
    const changes = [];

    const pool = ruleset.pools.find(p => p.id.toLowerCase() === String(params.pool || '').toLowerCase());
    const track = ruleset.tracks.find(t => t.id.toLowerCase() === String(params.track || '').toLowerCase());
    const amount = Number(params.amount);
    const by = Number(params.by);

    switch (op) {
        case 'spend':
        case 'restore':
        case 'damage':
        case 'temp': {
            if (!pool) return { ok: false, reason: '未知的属性池' };
            const entry = sheet ? sheet.pools[pool.id] : (state.hud.trackers[pool.id] || { value: pool.base, max: pool.max, temp: 0 });
            if (!Number.isFinite(amount) || amount < 0) return { ok: false, reason: '数值无效' };
            const before = entry.value;
            if (op === 'spend' && before - amount < 0) return { ok: false, reason: `${pool.label}不足` };
            if (op === 'spend') entry.value = Math.max(0, before - amount);
            else if (op === 'restore' || op === 'heal') entry.value = Math.min(entry.max, before + amount);
            else if (op === 'damage') {
                const absorbed = Math.min(entry.temp || 0, amount);
                entry.temp = (entry.temp || 0) - absorbed;
                entry.value = Math.max(0, before - (amount - absorbed));
            } else if (op === 'temp') entry.temp = Math.max(0, Math.min(entry.max, amount));
            if (!sheet) state.hud.trackers[pool.id] = entry;
            changes.push(`${who}.${pool.label}: ${before} → ${entry.value}`);
            break;
        }
        case 'track': {
            if (!track) return { ok: false, reason: '未知的进度条' };
            const cur = Number(sheet.tracks[track.id] || 0);
            const next = params.to != null ? Math.max(0, Math.min(track.max, Number(params.to) || 0)) : Math.max(0, Math.min(track.max, cur + (Number.isFinite(by) ? by : 1)));
            sheet.tracks[track.id] = next;
            changes.push(`${who}.${track.label}：${cur} → ${next}`);
            break;
        }
        case 'condition': {
            const cond = String(params.condition || '').trim();
            const on = String(params.state || 'on').toLowerCase() !== 'off';
            if (!cond || cond.length > 40) return { ok: false, reason: '状态无效' };
            const idx = sheet.conditions.findIndex(c => c.toLowerCase() === cond.toLowerCase());
            if (on && idx < 0) sheet.conditions.push(cond);
            else if (!on && idx >= 0) sheet.conditions.splice(idx, 1);
            changes.push(`${who}：${on ? '获得状态' : '移除状态'}「${conditionLabel(cond)}」`);
            break;
        }
        case 'state': {
            const val = String(params.state || '').trim();
            if (!val || val.length > 40) return { ok: false, reason: '状态值无效' };
            member.live.state = val;
            changes.push(`${who} 的状态 → ${val}`);
            break;
        }
        case 'note': {
            const field = String(params.field || 'general').slice(0, 40);
            const value = String(params.value ?? '').slice(0, 2000);
            if (value) sheet.notes[field] = value;
            else delete sheet.notes[field];
            changes.push(`${who} 的备注「${field}」${value ? '已保存' : '已清除'}`);
            break;
        }
        case 'rest': {
            const rest = String(params.rest || 'short').slice(0, 30);
            if (!ruleset.rests.includes(rest)) return { ok: false, reason: `未知的休息类型：${rest}` };
            const mult = rest === 'long' ? 1 : 0.5;
            for (const p of ruleset.pools) {
                const entry = sheet.pools[p.id];
                const before = entry.value;
                entry.value = Math.min(entry.max, Math.round(before + (entry.max - before) * mult));
                if (entry.value !== before) changes.push(`${who}.${p.label}: ${before} → ${entry.value}`);
            }
            break;
        }
        case 'pass': {
            const days = Math.max(0, Math.min(365, Number(params.days) || 1));
            stateUtil.advanceTime(state, days * 1440);
            if (params.resting === 'yes') {
                for (const p of ruleset.pools) {
                    const entry = sheet.pools[p.id];
                    entry.value = entry.max;
                }
            }
            changes.push(`${who}：过了 ${days} 天`);
            break;
        }
        case 'use': {
            const name = String(params.name || '').trim();
            if (!name) return { ok: false, reason: '缺少能力名称' };
            const costPool = params.pool ? ruleset.pools.find(p => p.id.toLowerCase() === String(params.pool).toLowerCase()) : ruleset.pools.find(p => p.id === 'mana') || ruleset.pools[0];
            if (costPool) {
                const entry = sheet.pools[costPool.id];
                if (entry.value < 1) return { ok: false, reason: `${costPool.label}不足` };
                entry.value -= 1;
                changes.push(`${who} 使用了「${name}」（-1 ${costPool.label}）`);
            }
            break;
        }
        case 'prepare':
        case 'unprepare': {
            const name = String(params.name || '').trim();
            if (!name) return { ok: false, reason: '缺少能力名称' };
            const list = member.live.prepares || [];
            const idx = list.findIndex(x => x.toLowerCase() === name.toLowerCase());
            if (op === 'prepare' && idx < 0) list.push(name);
            else if (op === 'unprepare' && idx >= 0) list.splice(idx, 1);
            member.live.prepares = list;
            changes.push(`${who}：${op === 'prepare' ? '准备' : '取消准备'}「${name}」`);
            break;
        }
        case 'advance': {
            if (params.ability != null && member) {
                const attr = ruleset.attributes.find(a => a.id.toLowerCase() === String(params.ability).toLowerCase());
                if (!attr) return { ok: false, reason: '未知属性' };
                const cur = Number(member.sheet.attributes[attr.id]) || attr.default;
                const next = params.to != null ? Number(params.to) : cur + (Number.isFinite(by) ? by : 1);
                member.sheet.attributes[attr.id] = Math.max(1, Math.min(30, next));
                changes.push(`${who}.${attr.label || attr.id}：${cur} → ${member.sheet.attributes[attr.id]}`);
            } else if (params.skill != null && member) {
                const key = String(params.skill);
                member.sheet.skills[key] = params.tier != null ? String(params.tier).slice(0, 30) : true;
                changes.push(`${who} 的技能「${skillLabel(key)}」→ ${member.sheet.skills[key]}`);
            } else if (params.field != null) {
                const key = String(params.field).slice(0, 40);
                const target = member ? member.sheet : state.hud.trackers;
                const cur = Number(target[key] || 0);
                target[key] = params.to != null ? Number(params.to) : cur + (Number.isFinite(by) ? by : 0);
                changes.push(`${who} 的「${key}」→ ${target[key]}`);
            } else return { ok: false, reason: '缺少成长目标' };
            break;
        }
        default:
            return { ok: false, reason: `不支持的角色卡操作：${op}` };
    }
    return { ok: true, who, op, changes };
}

module.exports = {
    DEFAULT_RULESET,
    normalizeRuleset,
    getRuleset,
    ensureSheet,
    skillModifier,
    resolveCheck,
    formatCheckCard,
    applySheetOp,
    ATTRIBUTE_MODIFIER,
};
});

__def("engine/scene-stages.js", function (module, exports, require, __dirname, Buffer) {
// 由 src/hudmap/stage.js 的 DEFAULT_SCENE_STAGES 同步生成的默认场景舞台配置（只读默认值，可在 homeMapConfig.sceneStages 覆盖）
module.exports = {
  "living": {
    "covers": [
      {
        "id": "sofa_main",
        "name": "沙发靠背",
        "kind": "sofa",
        "rect": [
          0.18,
          0.79,
          0.32,
          0.13
        ],
        "level": "partial",
        "visClarity": 0.5,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下",
          "手部"
        ],
        "text": "沙发靠背挡住腰部以下，只露出头和肩膀"
      },
      {
        "id": "sofa_side",
        "name": "侧沙发靠背",
        "kind": "sofa",
        "rect": [
          0.055,
          0.26,
          0.125,
          0.44
        ],
        "level": "partial",
        "visClarity": 0.5,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下",
          "手部"
        ],
        "text": "侧沙发靠背挡住腰部以下，只露出头和肩膀"
      },
      {
        "id": "chair",
        "name": "单人椅",
        "kind": "furniture",
        "rect": [
          0.65,
          0.13,
          0.13,
          0.17
        ],
        "level": "partial",
        "visClarity": 0.55,
        "partsVisible": [
          "头部",
          "上半身"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "单人椅挡住下半身，只露出上半身"
      },
      {
        "id": "coffee_table",
        "name": "茶几",
        "kind": "furniture",
        "rect": [
          0.3,
          0.46,
          0.21,
          0.14
        ],
        "level": "partial",
        "visClarity": 0.6,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腿部"
        ],
        "text": "茶几和桌沿挡住腿部，只露出上半身"
      }
    ],
    "pair": {
      "rx": 0.34,
      "ry": 0.775,
      "cover": "sofa_main"
    },
    "observer": {
      "rx": 0.34,
      "ry": 0.925,
      "face": "up"
    },
    "spots": [
      {
        "id": "tv_side",
        "label": "电视旁",
        "rx": 0.78,
        "ry": 0.86,
        "zone": "open"
      },
      {
        "id": "center",
        "label": "茶几旁",
        "rx": 0.57,
        "ry": 0.69,
        "zone": "open"
      },
      {
        "id": "north",
        "label": "客厅上侧",
        "rx": 0.55,
        "ry": 0.32,
        "zone": "open"
      },
      {
        "id": "chair_back",
        "label": "单人椅后",
        "rx": 0.7,
        "ry": 0.115,
        "cover": "chair",
        "zone": "behind"
      },
      {
        "id": "side_sofa_back",
        "label": "侧沙发后",
        "rx": 0.195,
        "ry": 0.48,
        "cover": "sofa_side",
        "zone": "behind"
      },
      {
        "id": "south_east",
        "label": "客厅右下角",
        "rx": 0.82,
        "ry": 0.66,
        "zone": "open"
      }
    ]
  },
  "parents": {
    "covers": [
      {
        "id": "bed",
        "name": "床上的毛毯与床沿",
        "kind": "blanket",
        "rect": [
          0.06,
          0.24,
          0.34,
          0.36
        ],
        "level": "partial",
        "visClarity": 0.45,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "胸部以下"
        ],
        "text": "床上的毛毯盖到胸口，只露出头和肩，身体以下被毛毯和床沿挡住"
      },
      {
        "id": "wardrobe",
        "name": "衣柜门",
        "kind": "wardrobe",
        "rect": [
          0.74,
          0.16,
          0.16,
          0.42
        ],
        "level": "partial",
        "visClarity": 0.45,
        "partsVisible": [
          "半身"
        ],
        "partsHidden": [
          "另一半身体"
        ],
        "text": "衣柜门只留出半个身位，只看到半个身子"
      },
      {
        "id": "nightstand",
        "name": "床头柜",
        "kind": "furniture",
        "rect": [
          0.05,
          0.68,
          0.12,
          0.16
        ],
        "level": "partial",
        "visClarity": 0.6,
        "partsVisible": [
          "头部",
          "上半身"
        ],
        "partsHidden": [
          "腿部"
        ],
        "text": "床头柜挡住腿部，只露出上半身"
      }
    ],
    "pair": {
      "rx": 0.23,
      "ry": 0.45,
      "cover": "bed"
    },
    "observer": {
      "rx": 0.55,
      "ry": 0.64,
      "face": "left"
    },
    "spots": [
      {
        "id": "aisle",
        "label": "床边过道",
        "rx": 0.55,
        "ry": 0.4,
        "zone": "open"
      },
      {
        "id": "door_side",
        "label": "卧室门口",
        "rx": 0.66,
        "ry": 0.78,
        "zone": "open"
      },
      {
        "id": "bed_foot",
        "label": "床尾",
        "rx": 0.23,
        "ry": 0.74,
        "zone": "open"
      },
      {
        "id": "window_side",
        "label": "窗边",
        "rx": 0.6,
        "ry": 0.22,
        "zone": "open"
      },
      {
        "id": "wardrobe_back",
        "label": "衣柜后",
        "rx": 0.82,
        "ry": 0.66,
        "cover": "wardrobe",
        "zone": "behind"
      }
    ]
  },
  "mine": {
    "covers": [
      {
        "id": "bed",
        "name": "床上的毛毯与床沿",
        "kind": "blanket",
        "rect": [
          0.06,
          0.26,
          0.3,
          0.34
        ],
        "level": "partial",
        "visClarity": 0.45,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "胸部以下"
        ],
        "text": "床上的毛毯盖到胸口，只露出头和肩，身体以下被毛毯和床沿挡住"
      },
      {
        "id": "desk",
        "name": "书桌",
        "kind": "furniture",
        "rect": [
          0.68,
          0.18,
          0.22,
          0.16
        ],
        "level": "partial",
        "visClarity": 0.55,
        "partsVisible": [
          "头部",
          "上半身"
        ],
        "partsHidden": [
          "桌下",
          "腿部"
        ],
        "text": "书桌挡住桌下的腿和身体，只露出上半身"
      },
      {
        "id": "wardrobe",
        "name": "衣柜门",
        "kind": "wardrobe",
        "rect": [
          0.74,
          0.52,
          0.14,
          0.24
        ],
        "level": "partial",
        "visClarity": 0.45,
        "partsVisible": [
          "半身"
        ],
        "partsHidden": [
          "另一半身体"
        ],
        "text": "衣柜门只留出半个身位，只看到半个身子"
      }
    ],
    "pair": {
      "rx": 0.21,
      "ry": 0.46,
      "cover": "bed"
    },
    "observer": {
      "rx": 0.52,
      "ry": 0.68,
      "face": "left"
    },
    "spots": [
      {
        "id": "center",
        "label": "房间中央",
        "rx": 0.52,
        "ry": 0.48,
        "zone": "open"
      },
      {
        "id": "door_side",
        "label": "卧室门口",
        "rx": 0.6,
        "ry": 0.78,
        "zone": "open"
      },
      {
        "id": "bed_foot",
        "label": "床尾",
        "rx": 0.24,
        "ry": 0.74,
        "zone": "open"
      },
      {
        "id": "desk_side",
        "label": "书桌旁",
        "rx": 0.62,
        "ry": 0.28,
        "zone": "open"
      },
      {
        "id": "wardrobe_back",
        "label": "衣柜旁",
        "rx": 0.84,
        "ry": 0.86,
        "cover": "wardrobe",
        "zone": "behind"
      }
    ]
  },
  "kitchen": {
    "covers": [
      {
        "id": "counter_top",
        "name": "灶台台面",
        "kind": "furniture",
        "rect": [
          0.06,
          0.14,
          0.72,
          0.12
        ],
        "level": "partial",
        "visClarity": 0.5,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "灶台台面挡住腰部以下，只露出头和肩"
      },
      {
        "id": "counter_left",
        "name": "灶台台面",
        "kind": "furniture",
        "rect": [
          0.06,
          0.26,
          0.1,
          0.48
        ],
        "level": "partial",
        "visClarity": 0.5,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "灶台台面挡住腰部以下，只露出头和肩"
      },
      {
        "id": "fridge",
        "name": "冰箱",
        "kind": "wardrobe",
        "rect": [
          0.64,
          0.2,
          0.14,
          0.26
        ],
        "level": "partial",
        "visClarity": 0.5,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "冰箱挡住半个身子，只露出头和肩膀"
      },
      {
        "id": "island",
        "name": "中岛台面",
        "kind": "furniture",
        "rect": [
          0.32,
          0.36,
          0.24,
          0.16
        ],
        "level": "partial",
        "visClarity": 0.5,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "中岛台面挡住腰部以下，只露出头和肩"
      }
    ],
    "pair": {
      "rx": 0.44,
      "ry": 0.335,
      "cover": "island"
    },
    "observer": {
      "rx": 0.44,
      "ry": 0.64,
      "face": "up"
    },
    "spots": [
      {
        "id": "door_side",
        "label": "厨房门口",
        "rx": 0.26,
        "ry": 0.68,
        "zone": "open"
      },
      {
        "id": "right_floor",
        "label": "右侧过道",
        "rx": 0.62,
        "ry": 0.72,
        "zone": "open"
      },
      {
        "id": "fridge_side",
        "label": "冰箱旁",
        "rx": 0.84,
        "ry": 0.62,
        "zone": "open"
      },
      {
        "id": "left_floor",
        "label": "水槽旁",
        "rx": 0.26,
        "ry": 0.42,
        "zone": "open"
      },
      {
        "id": "south",
        "label": "操作台前",
        "rx": 0.54,
        "ry": 0.82,
        "zone": "open"
      }
    ]
  },
  "dining": {
    "covers": [
      {
        "id": "table",
        "name": "餐桌",
        "kind": "furniture",
        "rect": [
          0.24,
          0.38,
          0.36,
          0.3
        ],
        "level": "partial",
        "visClarity": 0.55,
        "partsVisible": [
          "头部",
          "上半身"
        ],
        "partsHidden": [
          "桌下",
          "腿部"
        ],
        "text": "餐桌挡住桌下的腿和身体，只露出上半身"
      },
      {
        "id": "sideboard",
        "name": "餐边柜",
        "kind": "wardrobe",
        "rect": [
          0.78,
          0.22,
          0.16,
          0.4
        ],
        "level": "partial",
        "visClarity": 0.45,
        "partsVisible": [
          "半身"
        ],
        "partsHidden": [
          "另一半身体"
        ],
        "text": "餐边柜挡住半个身位，只看到半个身子"
      }
    ],
    "pair": {
      "rx": 0.42,
      "ry": 0.47,
      "cover": "table"
    },
    "observer": {
      "rx": 0.42,
      "ry": 0.84,
      "face": "up"
    },
    "spots": [
      {
        "id": "left_floor",
        "label": "餐厅左侧",
        "rx": 0.26,
        "ry": 0.82,
        "zone": "open"
      },
      {
        "id": "right_floor",
        "label": "餐厅右侧",
        "rx": 0.58,
        "ry": 0.82,
        "zone": "open"
      },
      {
        "id": "sideboard_side",
        "label": "餐边柜旁",
        "rx": 0.86,
        "ry": 0.74,
        "zone": "open"
      },
      {
        "id": "north",
        "label": "餐厅上侧",
        "rx": 0.54,
        "ry": 0.24,
        "zone": "open"
      },
      {
        "id": "west",
        "label": "餐桌左侧",
        "rx": 0.18,
        "ry": 0.52,
        "zone": "open"
      }
    ]
  },
  "study": {
    "covers": [
      {
        "id": "desk_upper",
        "name": "书桌",
        "kind": "furniture",
        "rect": [
          0.06,
          0.12,
          0.5,
          0.14
        ],
        "level": "partial",
        "visClarity": 0.55,
        "partsVisible": [
          "头部",
          "上半身"
        ],
        "partsHidden": [
          "桌下",
          "腿部"
        ],
        "text": "书桌挡住桌下的腿和身体，只露出上半身"
      },
      {
        "id": "bookshelf",
        "name": "书架",
        "kind": "wardrobe",
        "rect": [
          0.78,
          0.2,
          0.14,
          0.36
        ],
        "level": "partial",
        "visClarity": 0.45,
        "partsVisible": [
          "半身"
        ],
        "partsHidden": [
          "另一半身体"
        ],
        "text": "书架挡住半个身位，只看到半个身子"
      }
    ],
    "pair": {
      "rx": 0.31,
      "ry": 0.22,
      "cover": "desk_upper"
    },
    "observer": {
      "rx": 0.48,
      "ry": 0.5,
      "face": "up"
    },
    "spots": [
      {
        "id": "center",
        "label": "书房中央",
        "rx": 0.52,
        "ry": 0.48,
        "zone": "open"
      },
      {
        "id": "door_side",
        "label": "书房门口",
        "rx": 0.58,
        "ry": 0.76,
        "zone": "open"
      },
      {
        "id": "left_floor",
        "label": "窗边",
        "rx": 0.22,
        "ry": 0.7,
        "zone": "open"
      },
      {
        "id": "table_side",
        "label": "茶几旁",
        "rx": 0.36,
        "ry": 0.68,
        "zone": "open"
      },
      {
        "id": "shelf_back",
        "label": "书架后",
        "rx": 0.88,
        "ry": 0.74,
        "cover": "bookshelf",
        "zone": "behind"
      }
    ]
  },
  "bath": {
    "covers": [
      {
        "id": "shower_glass",
        "name": "磨砂玻璃",
        "kind": "glass",
        "rect": [
          0.62,
          0.14,
          0.28,
          0.52
        ],
        "level": "blurred",
        "visClarity": 0.25,
        "partsVisible": [
          "轮廓",
          "姿态"
        ],
        "partsHidden": [
          "五官",
          "表情",
          "细节"
        ],
        "text": "隔着磨砂玻璃只能看到模糊的轮廓和移动的色块，看不清脸和具体动作"
      },
      {
        "id": "bathtub",
        "name": "浴缸边沿",
        "kind": "furniture",
        "rect": [
          0.06,
          0.44,
          0.38,
          0.28
        ],
        "level": "partial",
        "visClarity": 0.5,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "浴缸边沿挡住腰部以下，只露出头和肩膀"
      }
    ],
    "pair": {
      "rx": 0.76,
      "ry": 0.4,
      "cover": "shower_glass"
    },
    "observer": {
      "rx": 0.48,
      "ry": 0.58,
      "face": "right"
    },
    "spots": [
      {
        "id": "sink_side",
        "label": "洗手台旁",
        "rx": 0.3,
        "ry": 0.4,
        "zone": "open"
      },
      {
        "id": "center",
        "label": "浴室中央",
        "rx": 0.5,
        "ry": 0.74,
        "zone": "open"
      },
      {
        "id": "door_side",
        "label": "浴室门口",
        "rx": 0.3,
        "ry": 0.84,
        "zone": "open"
      },
      {
        "id": "tub_side",
        "label": "浴缸旁",
        "rx": 0.44,
        "ry": 0.66,
        "zone": "open"
      },
      {
        "id": "shower_front",
        "label": "淋浴房前",
        "rx": 0.6,
        "ry": 0.8,
        "zone": "open"
      }
    ]
  },
  "toilet": {
    "covers": [
      {
        "id": "partition",
        "name": "隔断柜",
        "kind": "furniture",
        "rect": [
          0.66,
          0.58,
          0.24,
          0.16
        ],
        "level": "partial",
        "visClarity": 0.55,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "隔断柜挡住腰部以下，只露出头和肩膀"
      },
      {
        "id": "sink",
        "name": "洗手台",
        "kind": "furniture",
        "rect": [
          0.7,
          0.26,
          0.2,
          0.14
        ],
        "level": "partial",
        "visClarity": 0.55,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "洗手台挡住腰部以下，只露出头和肩"
      }
    ],
    "pair": {
      "rx": 0.78,
      "ry": 0.565,
      "cover": "partition"
    },
    "observer": {
      "rx": 0.78,
      "ry": 0.82,
      "face": "up"
    },
    "spots": [
      {
        "id": "center",
        "label": "客卫中央",
        "rx": 0.34,
        "ry": 0.62,
        "zone": "open"
      },
      {
        "id": "door_side",
        "label": "客卫门口",
        "rx": 0.34,
        "ry": 0.84,
        "zone": "open"
      },
      {
        "id": "toilet_side",
        "label": "马桶旁",
        "rx": 0.32,
        "ry": 0.44,
        "zone": "open"
      },
      {
        "id": "left_corner",
        "label": "角落",
        "rx": 0.22,
        "ry": 0.72,
        "zone": "open"
      },
      {
        "id": "sink_side",
        "label": "洗手台旁",
        "rx": 0.52,
        "ry": 0.36,
        "zone": "open"
      }
    ]
  },
  "entry": {
    "covers": [
      {
        "id": "shoe_cabinet",
        "name": "鞋柜",
        "kind": "furniture",
        "rect": [
          0.06,
          0.16,
          0.48,
          0.13
        ],
        "level": "partial",
        "visClarity": 0.55,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "鞋柜挡住腰部以下，只露出头和肩膀"
      },
      {
        "id": "bench",
        "name": "换鞋凳",
        "kind": "furniture",
        "rect": [
          0.68,
          0.4,
          0.22,
          0.22
        ],
        "level": "partial",
        "visClarity": 0.6,
        "partsVisible": [
          "头部",
          "上半身"
        ],
        "partsHidden": [
          "腿部"
        ],
        "text": "换鞋凳挡住腿部，只露出上半身"
      }
    ],
    "pair": {
      "rx": 0.3,
      "ry": 0.225,
      "cover": "shoe_cabinet"
    },
    "observer": {
      "rx": 0.3,
      "ry": 0.42,
      "face": "up"
    },
    "spots": [
      {
        "id": "hall_side",
        "label": "玄关过道",
        "rx": 0.56,
        "ry": 0.64,
        "zone": "open"
      },
      {
        "id": "mat",
        "label": "地垫旁",
        "rx": 0.38,
        "ry": 0.78,
        "zone": "open"
      },
      {
        "id": "bench_side",
        "label": "换鞋凳旁",
        "rx": 0.8,
        "ry": 0.78,
        "zone": "open"
      },
      {
        "id": "center",
        "label": "玄关中央",
        "rx": 0.56,
        "ry": 0.4,
        "zone": "open"
      },
      {
        "id": "north_east",
        "label": "门口右侧",
        "rx": 0.78,
        "ry": 0.28,
        "zone": "open"
      }
    ]
  },
  "balcony": {
    "covers": [
      {
        "id": "cabinet",
        "name": "阳台柜",
        "kind": "furniture",
        "rect": [
          0.14,
          0.14,
          0.22,
          0.18
        ],
        "level": "partial",
        "visClarity": 0.5,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "阳台柜挡住腰部以下，只露出头和肩膀"
      },
      {
        "id": "planter",
        "name": "花箱",
        "kind": "furniture",
        "rect": [
          0.56,
          0.14,
          0.22,
          0.18
        ],
        "level": "partial",
        "visClarity": 0.5,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "花箱挡住下半身，只露出头和肩膀"
      }
    ],
    "pair": {
      "rx": 0.25,
      "ry": 0.23,
      "cover": "cabinet"
    },
    "observer": {
      "rx": 0.25,
      "ry": 0.54,
      "face": "up"
    },
    "spots": [
      {
        "id": "center",
        "label": "阳台中央",
        "rx": 0.5,
        "ry": 0.58,
        "zone": "open"
      },
      {
        "id": "rail_side",
        "label": "栏杆边",
        "rx": 0.4,
        "ry": 0.84,
        "zone": "open"
      },
      {
        "id": "right_floor",
        "label": "阳台右侧",
        "rx": 0.8,
        "ry": 0.64,
        "zone": "open"
      },
      {
        "id": "planter_side",
        "label": "花箱旁",
        "rx": 0.62,
        "ry": 0.42,
        "zone": "open"
      },
      {
        "id": "corner",
        "label": "角落",
        "rx": 0.86,
        "ry": 0.85,
        "zone": "open"
      }
    ]
  },
  "cloak": {
    "covers": [
      {
        "id": "wardrobe_top",
        "name": "衣柜门",
        "kind": "wardrobe",
        "rect": [
          0.06,
          0.12,
          0.88,
          0.18
        ],
        "level": "partial",
        "visClarity": 0.45,
        "partsVisible": [
          "半身"
        ],
        "partsHidden": [
          "另一半身体"
        ],
        "text": "衣柜门只留出半个身位，只看到半个身子"
      },
      {
        "id": "wardrobe_side",
        "name": "衣柜门",
        "kind": "wardrobe",
        "rect": [
          0.06,
          0.38,
          0.16,
          0.48
        ],
        "level": "partial",
        "visClarity": 0.45,
        "partsVisible": [
          "半身"
        ],
        "partsHidden": [
          "另一半身体"
        ],
        "text": "衣柜门只留出半个身位，只看到半个身子"
      },
      {
        "id": "dress_glass",
        "name": "试衣镜",
        "kind": "glass",
        "rect": [
          0.74,
          0.42,
          0.16,
          0.36
        ],
        "level": "blurred",
        "visClarity": 0.25,
        "partsVisible": [
          "轮廓",
          "姿态"
        ],
        "partsHidden": [
          "五官",
          "表情",
          "细节"
        ],
        "text": "试衣镜映出模糊的轮廓，看不清细节"
      }
    ],
    "pair": {
      "rx": 0.5,
      "ry": 0.215,
      "cover": "wardrobe_top"
    },
    "observer": {
      "rx": 0.5,
      "ry": 0.58,
      "face": "up"
    },
    "spots": [
      {
        "id": "center",
        "label": "衣帽间中央",
        "rx": 0.45,
        "ry": 0.62,
        "zone": "open"
      },
      {
        "id": "door_side",
        "label": "衣帽间门口",
        "rx": 0.5,
        "ry": 0.86,
        "zone": "open"
      },
      {
        "id": "right_floor",
        "label": "镜子旁",
        "rx": 0.62,
        "ry": 0.48,
        "zone": "open"
      },
      {
        "id": "left_back",
        "label": "衣架间",
        "rx": 0.28,
        "ry": 0.72,
        "zone": "open"
      },
      {
        "id": "south_east",
        "label": "右下角",
        "rx": 0.66,
        "ry": 0.8,
        "zone": "open"
      }
    ]
  },
  "storage": {
    "covers": [
      {
        "id": "shelf_top",
        "name": "货架",
        "kind": "furniture",
        "rect": [
          0.06,
          0.14,
          0.88,
          0.14
        ],
        "level": "partial",
        "visClarity": 0.45,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "货架挡住腰部以下，只露出头和肩膀"
      },
      {
        "id": "shelf_mid",
        "name": "货架",
        "kind": "furniture",
        "rect": [
          0.06,
          0.36,
          0.88,
          0.14
        ],
        "level": "partial",
        "visClarity": 0.45,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "货架挡住腰部以下，只露出头和肩膀"
      },
      {
        "id": "boxes",
        "name": "纸箱堆",
        "kind": "furniture",
        "rect": [
          0.72,
          0.5,
          0.2,
          0.36
        ],
        "level": "partial",
        "visClarity": 0.5,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "纸箱堆挡住下半身，只露出头和肩"
      }
    ],
    "pair": {
      "rx": 0.4,
      "ry": 0.21,
      "cover": "shelf_top"
    },
    "observer": {
      "rx": 0.4,
      "ry": 0.74,
      "face": "up"
    },
    "spots": [
      {
        "id": "left_floor",
        "label": "储物间左侧",
        "rx": 0.3,
        "ry": 0.76,
        "zone": "open"
      },
      {
        "id": "center",
        "label": "储物间中央",
        "rx": 0.55,
        "ry": 0.76,
        "zone": "open"
      },
      {
        "id": "mid_floor",
        "label": "货架间",
        "rx": 0.3,
        "ry": 0.54,
        "zone": "open"
      },
      {
        "id": "right_floor",
        "label": "纸箱旁",
        "rx": 0.62,
        "ry": 0.58,
        "zone": "open"
      },
      {
        "id": "corner",
        "label": "角落",
        "rx": 0.86,
        "ry": 0.82,
        "zone": "open"
      }
    ]
  },
  "laundry": {
    "covers": [
      {
        "id": "washer",
        "name": "洗衣机",
        "kind": "furniture",
        "rect": [
          0.08,
          0.24,
          0.22,
          0.3
        ],
        "level": "partial",
        "visClarity": 0.5,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "洗衣机挡住下半身，只露出头和肩"
      },
      {
        "id": "rack",
        "name": "晾衣架",
        "kind": "furniture",
        "rect": [
          0.1,
          0.64,
          0.8,
          0.08
        ],
        "level": "partial",
        "visClarity": 0.35,
        "partsVisible": [
          "头部"
        ],
        "partsHidden": [
          "头部以下"
        ],
        "text": "晾衣架和衣物挡住头部以下，只露出头"
      }
    ],
    "pair": {
      "rx": 0.5,
      "ry": 0.61,
      "cover": "rack"
    },
    "observer": {
      "rx": 0.5,
      "ry": 0.83,
      "face": "up"
    },
    "spots": [
      {
        "id": "center",
        "label": "洗衣房中央",
        "rx": 0.5,
        "ry": 0.46,
        "zone": "open"
      },
      {
        "id": "left_floor",
        "label": "水盆旁",
        "rx": 0.3,
        "ry": 0.84,
        "zone": "open"
      },
      {
        "id": "right_floor",
        "label": "洗衣机旁",
        "rx": 0.7,
        "ry": 0.84,
        "zone": "open"
      },
      {
        "id": "right_mid",
        "label": "烘干机旁",
        "rx": 0.86,
        "ry": 0.56,
        "zone": "open"
      },
      {
        "id": "washer_side",
        "label": "左侧过道",
        "rx": 0.25,
        "ry": 0.58,
        "zone": "open"
      }
    ]
  },
  "den": {
    "covers": [
      {
        "id": "sofa_den",
        "name": "影音沙发",
        "kind": "sofa",
        "rect": [
          0.2,
          0.42,
          0.4,
          0.14
        ],
        "level": "partial",
        "visClarity": 0.5,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "影音沙发靠背挡住腰部以下，只露出头和肩膀"
      },
      {
        "id": "equipment",
        "name": "影音设备柜",
        "kind": "wardrobe",
        "rect": [
          0.68,
          0.36,
          0.22,
          0.36
        ],
        "level": "partial",
        "visClarity": 0.45,
        "partsVisible": [
          "半身"
        ],
        "partsHidden": [
          "另一半身体"
        ],
        "text": "影音设备柜挡住半个身位，只看到半个身子"
      }
    ],
    "pair": {
      "rx": 0.3,
      "ry": 0.41,
      "cover": "sofa_den"
    },
    "observer": {
      "rx": 0.3,
      "ry": 0.66,
      "face": "up"
    },
    "spots": [
      {
        "id": "center",
        "label": "影音室中央",
        "rx": 0.51,
        "ry": 0.68,
        "zone": "open"
      },
      {
        "id": "left_floor",
        "label": "左侧地面",
        "rx": 0.22,
        "ry": 0.78,
        "zone": "open"
      },
      {
        "id": "right_floor",
        "label": "地毯边",
        "rx": 0.58,
        "ry": 0.8,
        "zone": "open"
      },
      {
        "id": "sofa_mid",
        "label": "沙发旁",
        "rx": 0.55,
        "ry": 0.52,
        "zone": "open"
      },
      {
        "id": "screen_side",
        "label": "幕布旁",
        "rx": 0.6,
        "ry": 0.26,
        "zone": "open"
      }
    ]
  },
  "garage": {
    "covers": [
      {
        "id": "car",
        "name": "车体",
        "kind": "furniture",
        "rect": [
          0.1,
          0.4,
          0.58,
          0.44
        ],
        "level": "partial",
        "visClarity": 0.5,
        "partsVisible": [
          "头部",
          "上半身"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "车体挡住车门旁的人下半身"
      },
      {
        "id": "tool_shelf",
        "name": "工具架",
        "kind": "wardrobe",
        "rect": [
          0.76,
          0.18,
          0.16,
          0.48
        ],
        "level": "partial",
        "visClarity": 0.45,
        "partsVisible": [
          "半身"
        ],
        "partsHidden": [
          "另一半身体"
        ],
        "text": "工具架挡住半个身位，只看到半个身子"
      }
    ],
    "pair": {
      "rx": 0.39,
      "ry": 0.385,
      "cover": "car"
    },
    "observer": {
      "rx": 0.39,
      "ry": 0.88,
      "face": "up"
    },
    "spots": [
      {
        "id": "tool_side",
        "label": "工具架旁",
        "rx": 0.78,
        "ry": 0.74,
        "zone": "open"
      },
      {
        "id": "left_floor",
        "label": "车库左侧",
        "rx": 0.2,
        "ry": 0.88,
        "zone": "open"
      },
      {
        "id": "right_mid",
        "label": "车头旁",
        "rx": 0.66,
        "ry": 0.7,
        "zone": "open"
      },
      {
        "id": "north",
        "label": "车库后侧",
        "rx": 0.3,
        "ry": 0.3,
        "zone": "open"
      },
      {
        "id": "south_east",
        "label": "卷帘门侧",
        "rx": 0.78,
        "ry": 0.88,
        "zone": "open"
      }
    ]
  },
  "hall": {
    "covers": [],
    "pair": null,
    "observer": null,
    "spots": [
      {
        "id": "hall_left",
        "label": "走廊左段",
        "rx": 0.26,
        "ry": 0.75,
        "zone": "open"
      },
      {
        "id": "hall_mid",
        "label": "走廊中段",
        "rx": 0.44,
        "ry": 0.75,
        "zone": "open"
      },
      {
        "id": "hall_right",
        "label": "走廊右段",
        "rx": 0.62,
        "ry": 0.75,
        "zone": "open"
      },
      {
        "id": "hall_far",
        "label": "走廊尽头",
        "rx": 0.8,
        "ry": 0.75,
        "zone": "open"
      },
      {
        "id": "hall_west",
        "label": "走廊拐角",
        "rx": 0.12,
        "ry": 0.75,
        "zone": "open"
      }
    ]
  }
};
});

__def("engine/schedule.js", function (module, exports, require, __dirname, Buffer) {
'use strict';

// 多角色作息 · 动静调度台（HUD widget type = schedule）
// 负责：作息配置解析、按游戏时钟计算当前时段 / 下一事件 / 动静 / 位置偏差、
// 回合推进时钟与按日程自动跟走（只在角色原本跟着日程时才移动，避免剧情瞬移）、
// 渲染发给模型的提示词、给阈值触发器提供数值字段。
// 前端 src/schedule.js 使用同一套数据结构与字段命名。

const COLOR_PALETTE = ['#4f8cff', '#ff6f91', '#f5a623', '#36c98f', '#a78bfa', '#f97316', '#14b8a6', '#e11d48'];

const DEFAULT_SCHEDULE_CONFIG = {
    version: 1,
    stepMinutes: 10,
    autoAdvance: true,
    autoPlace: true,
    lookaheadMinutes: 120,
    baselineNoise: 10,
    characters: [
        {
            id: 'char_a', name: '角色A', color: '#4f8cff', role: '主要角色',
            blocks: [
                { id: 'a_sleep', start: '00:00', end: '06:30', room: '主卧', action: '睡觉', noise: 5, door: 'closed', locked: true, note: '睡得很沉，闹钟响之前不会主动出门' },
                { id: 'a_wash', start: '06:30', end: '08:00', room: '客卫', action: '洗漱', noise: 20, door: 'ajar', locked: false, note: '水声、电动牙刷声' },
                { id: 'a_morning', start: '08:00', end: '12:00', room: '客厅', action: '看早间新闻 / 喝茶', noise: 30, door: 'open', locked: false, note: '电视开着，偶尔自言自语' },
                { id: 'a_lunch', start: '12:00', end: '13:00', room: '餐厅', action: '吃午饭', noise: 25, door: 'open', locked: false, note: '' },
                { id: 'a_afternoon', start: '13:00', end: '17:00', room: '客厅', action: '午休 / 看报', noise: 25, door: 'open', locked: false, note: '偶尔起身倒水' },
                { id: 'a_cook', start: '17:00', end: '19:00', room: '厨房', action: '做晚饭', noise: 45, door: 'ajar', locked: false, note: '抽油烟机、锅铲声' },
                { id: 'a_evening', start: '19:00', end: '22:30', room: '客厅', action: '看晚间电视', noise: 30, door: 'open', locked: false, note: '' },
                { id: 'a_night', start: '22:30', end: '24:00', room: '主卧', action: '睡觉', noise: 5, door: 'closed', locked: true, note: '房门反锁' },
            ],
        },
        {
            id: 'char_b', name: '角色B', color: '#ff6f91', role: '主要角色',
            blocks: [
                { id: 'b_sleep', start: '00:00', end: '07:00', room: '客房', action: '睡觉', noise: 5, door: 'closed', locked: false, note: '' },
                { id: 'b_wash', start: '07:00', end: '08:30', room: '主卫', action: '洗漱 / 化妆', noise: 20, door: 'closed', locked: true, note: '吹风机声' },
                { id: 'b_breakfast', start: '08:30', end: '09:30', room: '餐厅', action: '吃早饭', noise: 20, door: 'open', locked: false, note: '' },
                { id: 'b_work', start: '09:30', end: '12:00', room: '书房', action: '处理工作 / 上网', noise: 15, door: 'closed', locked: false, note: '键盘声，不太注意客厅' },
                { id: 'b_lunch', start: '12:00', end: '13:30', room: '餐厅', action: '吃午饭', noise: 25, door: 'open', locked: false, note: '' },
                { id: 'b_rest', start: '13:30', end: '16:30', room: '客房', action: '午睡', noise: 5, door: 'closed', locked: false, note: '' },
                { id: 'b_chores', start: '16:30', end: '19:00', room: '客厅', action: '收拾屋子 / 看综艺', noise: 35, door: 'open', locked: false, note: '音乐声' },
                { id: 'b_dinner', start: '19:00', end: '20:30', room: '餐厅', action: '吃晚饭', noise: 25, door: 'open', locked: false, note: '' },
                { id: 'b_shower', start: '20:30', end: '21:30', room: '主卫', action: '洗澡', noise: 55, door: 'closed', locked: true, note: '持续水声' },
                { id: 'b_night', start: '21:30', end: '24:00', room: '客房', action: '刷手机 / 准备睡', noise: 5, door: 'closed', locked: false, note: '' },
            ],
        },
    ],
};

const DEFAULT_SCHEDULE_PROMPT = `【多角色作息 · 动静调度台】
以下内容由程序计算，是当前场景的硬事实，不要自行改时间、改位置或补写不存在的日程。

当前时间：{{time}}
回合推进：{{step}}
当前动静：{{noise}}
当前在场：{{present}}

角色作息快照：
{{char_schedules}}

即将触发：
{{upcoming_events}}

当前位置 / 日程偏差：
{{deviations}}

写作要求：
1. 当前时段正在发生的事必须体现在正文里：角色在应在的位置做对应的事；到了切换时间再出场、离场或换房间，不要无故瞬移。
2. 角色可以临时改变计划，但必须写出原因；改动后的安排视为新的作息，不要嘴上说去厨房、下一段人还在卧室。
3. 还没到时间的未来日程属于幕后安排，不要提前剧透；只有角色主动说出来或剧情明确揭示时才能让玩家知道。
4. 动静值和门状态会影响角色听见什么：听不到的角色不能对相关内容作出反应，不能把隔壁的动静当成自己看见的。
5. 实际位置和日程冲突时，按“偏差”里给出的原因演，不要当作没发生。
6. 只写剧情正文和角色对话，不要输出时间轴 JSON、控件字段或系统说明。`;

function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
function pad2(n) { return String(n).padStart(2, '0'); }
function num(v, fallback) { const n = Number(v); return Number.isFinite(n) ? n : fallback; }
function normText(v) { return String(v == null ? '' : v).trim().toLowerCase(); }

function timeToMinutes(v) {
    const s = String(v == null ? '' : v).trim();
    if (!s) return NaN;
    const m = s.match(/^(\d{1,2})(?::(\d{1,2}))?$/);
    if (!m) return NaN;
    const h = Number(m[1]);
    const mi = Number(m[2] || 0);
    if (!Number.isFinite(h) || !Number.isFinite(mi) || h < 0 || h > 24 || mi < 0 || mi > 59) return NaN;
    const total = h * 60 + mi;
    return clamp(total, 0, 1440);
}

function minutesToTime(raw) {
    let m = Math.round(Number(raw) || 0);
    m = ((m % 1440) + 1440) % 1440;
    return `${pad2(Math.floor(m / 60))}:${pad2(m % 60)}`;
}

function gameMinutes(state) {
    const gt = (state && state.active && state.active.gameTime) || {};
    const day = Math.max(1, Math.floor(num(gt.day, 1)));
    const hour = clamp(Math.floor(num(gt.hour, 8)), 0, 23);
    const minute = clamp(Math.floor(num(gt.minute, 0)), 0, 59);
    return { day, hour, minute, abs: (day - 1) * 1440 + hour * 60 + minute, time: `${pad2(hour)}:${pad2(minute)}` };
}

function setGameMinutes(state, abs) {
    if (!state) return;
    if (!state.active || typeof state.active !== 'object') state.active = {};
    const a = Math.max(0, Math.round(Number(abs) || 0));
    const day = Math.floor(a / 1440) + 1;
    const rem = a % 1440;
    state.active.gameTime = { day, hour: Math.floor(rem / 60), minute: rem % 60 };
}

function fmtGameTime(state) {
    const g = gameMinutes(state);
    return `第${g.day}天 ${g.time}`;
}

function normalizeBlock(raw, idx, charId) {
    if (!raw || typeof raw !== 'object') return null;
    const start = timeToMinutes(raw.start);
    let end = timeToMinutes(raw.end);
    if (!Number.isFinite(start) || !Number.isFinite(end)) return null;
    if (start >= 1440) return null;
    // 24:00 作为一天结束；end === start 视为覆盖全天（按 24 小时）
    if (end === 0 && start > 0 && String(raw.end).trim() === '0') end = 0;
    if (end === 1440) end = 0;
    const room = String(raw.room == null ? '' : raw.room).trim().slice(0, 40);
    const action = String(raw.action == null ? '' : raw.action).trim().slice(0, 80);
    const noise = clamp(Math.round(num(raw.noise, 10)), 0, 100);
    const door = ['open', 'ajar', 'closed', 'locked'].includes(String(raw.door || '')) ? String(raw.door) : '';
    const locked = raw.locked === true || door === 'locked';
    return {
        id: String(raw.id || `${charId}_b${idx + 1}`).slice(0, 40),
        start: minutesToTime(start),
        end: String(raw.end || '').trim() === '24:00' ? '24:00' : minutesToTime(end),
        room, action, noise, door, locked,
        note: String(raw.note == null ? '' : raw.note).trim().slice(0, 160),
        enabled: raw.enabled !== false,
    };
}

function normalizeConfig(raw) {
    let obj = raw;
    if (typeof raw === 'string') {
        try { obj = raw.trim() ? JSON.parse(raw) : {}; } catch (_) { obj = {}; }
    }
    if (!obj || typeof obj !== 'object') obj = {};
    const srcChars = Array.isArray(obj.characters) && obj.characters.length ? obj.characters : DEFAULT_SCHEDULE_CONFIG.characters;
    const characters = [];
    const seenIds = new Set();
    srcChars.slice(0, 10).forEach((c, ci) => {
        if (!c || typeof c !== 'object') return;
        const name = String(c.name || (c.id ? `角色${ci + 1}` : '')).trim().slice(0, 40);
        if (!name) return;
        let id = String(c.id || `char_${ci + 1}`).trim().replace(/[^\w\u4e00-\u9fa5-]/g, '_').slice(0, 30) || `char_${ci + 1}`;
        while (seenIds.has(id)) id += `_${ci + 1}`;
        seenIds.add(id);
        const blocksSrc = Array.isArray(c.blocks) ? c.blocks : [];
        const seenB = new Set();
        const blocks = [];
        blocksSrc.slice(0, 80).forEach((b, bi) => {
            const nb = normalizeBlock(b, bi, id);
            if (!nb) return;
            while (seenB.has(nb.id)) nb.id = `${id}_b${bi + 1}_${blocks.length}`;
            seenB.add(nb.id);
            blocks.push(nb);
        });
        blocks.sort((a, b) => (timeToMinutes(a.start) - timeToMinutes(b.start)));
        characters.push({
            id, name,
            color: /^#[0-9a-fA-F]{3,8}$/.test(String(c.color || '')) ? String(c.color) : COLOR_PALETTE[ci % COLOR_PALETTE.length],
            role: String(c.role || '').trim().slice(0, 40),
            blocks,
        });
    });
    return {
        version: 1,
        stepMinutes: clamp(Math.round(num(obj.stepMinutes, 10)), 1, 240),
        autoAdvance: obj.autoAdvance !== false,
        autoPlace: obj.autoPlace !== false,
        lookaheadMinutes: clamp(Math.round(num(obj.lookaheadMinutes, 120)), 10, 720),
        baselineNoise: clamp(Math.round(num(obj.baselineNoise, 10)), 0, 100),
        characters,
    };
}

function parseConfig(raw) { return normalizeConfig(raw); }

function blockDuration(b) {
    const s = timeToMinutes(b.start);
    let e = timeToMinutes(b.end);
    if (e === 1440) e = 0;
    let d = e > s ? e - s : (e + 1440 - s);
    if (!Number.isFinite(d) || d <= 0) d = 1440;
    return d;
}

function blockOccurrences(block, nowAbs) {
    const s = timeToMinutes(block.start);
    const dur = blockDuration(block);
    const dayStart = Math.floor(nowAbs / 1440) * 1440;
    const out = [];
    for (let k = -1; k <= 2; k++) {
        const startAbs = dayStart + k * 1440 + s;
        out.push({ block, startAbs, endAbs: startAbs + dur });
    }
    return out;
}

function blockAt(char, nowAbs) {
    if (!char || !Array.isArray(char.blocks)) return null;
    let best = null;
    for (const b of char.blocks) {
        if (b.enabled === false) continue;
        for (const occ of blockOccurrences(b, nowAbs)) {
            if (nowAbs >= occ.startAbs && nowAbs < occ.endAbs) {
                if (!best || occ.startAbs > best.startAbs) best = occ;
            }
        }
    }
    return best;
}

function nextBlockStart(char, nowAbs) {
    if (!char || !Array.isArray(char.blocks)) return null;
    let best = null;
    for (const b of char.blocks) {
        if (b.enabled === false) continue;
        for (const occ of blockOccurrences(b, nowAbs)) {
            if (occ.startAbs <= nowAbs) continue;
            if (!best || occ.startAbs < best.startAbs) best = occ;
        }
    }
    return best;
}

function charLocation(state, name) {
    const key = normText(name);
    const hudChars = (state && state.hud && Array.isArray(state.hud.chars)) ? state.hud.chars : [];
    const hc = hudChars.find(c => c && normText(c.name) === key);
    if (hc) return { location: String(hc.location || '').trim(), present: hc.present !== false, source: 'hud' };
    const npcs = (state && state.world && Array.isArray(state.world.npcs)) ? state.world.npcs : [];
    const np = npcs.find(c => c && normText(c.name) === key);
    if (np) return { location: String(np.location || np.room || '').trim(), present: np.present !== false, source: 'world' };
    return { location: '', present: false, source: '' };
}

function setCharLocation(state, name, room) {
    const key = normText(name);
    if (!state.hud) state.hud = {};
    if (!Array.isArray(state.hud.chars)) state.hud.chars = [];
    let hc = state.hud.chars.find(c => c && normText(c.name) === key);
    if (!hc) {
        hc = { name, location: '', present: true, mood: '', look: '', outfit: '', thinks: '', note: '', updatedAt: '' };
        state.hud.chars.push(hc);
    }
    hc.location = String(room || '').slice(0, 40);
    if (hc.present === false && room) hc.present = true;
    hc.updatedAt = new Date().toISOString();
    if (state.world && Array.isArray(state.world.npcs)) {
        const np = state.world.npcs.find(c => c && normText(c.name) === key);
        if (np) np.location = String(room || '').slice(0, 40);
    }
}

function ensureRuntime(widget) {
    let rt = widget.scheduleRuntime;
    if (typeof rt === 'string') { try { rt = JSON.parse(rt); } catch (_) { rt = null; } }
    if (!rt || typeof rt !== 'object') rt = {};
    if (!Array.isArray(rt.deviations)) rt.deviations = [];
    if (!Array.isArray(rt.ignored)) rt.ignored = [];
    if (!rt.lastExpected || typeof rt.lastExpected !== 'object') rt.lastExpected = {};
    widget.scheduleRuntime = rt;
    return rt;
}

function normalizeRuntime(raw) {
    let rt = raw;
    if (typeof rt === 'string') { try { rt = JSON.parse(rt); } catch (_) { rt = {}; } }
    if (!rt || typeof rt !== 'object') rt = {};
    const deviations = (Array.isArray(rt.deviations) ? rt.deviations : []).slice(-40).map((d, i) => ({
        id: String((d && d.id) || `dev_${i + 1}`).slice(0, 40),
        char: String((d && d.char) || '').slice(0, 40),
        actual: String((d && d.actual) || '').slice(0, 40),
        expected: String((d && d.expected) || '').slice(0, 40),
        slotKey: String((d && d.slotKey) || '').slice(0, 80),
        reason: String((d && d.reason) || '').slice(0, 160),
        sinceAbs: num(d && d.sinceAbs, 0),
        resolved: !!(d && d.resolved),
    })).filter(d => d.char);
    const ignored = (Array.isArray(rt.ignored) ? rt.ignored : []).slice(-40).map(x => String(x).slice(0, 140));
    const lastExpected = {};
    if (rt.lastExpected && typeof rt.lastExpected === 'object') {
        for (const [k, v] of Object.entries(rt.lastExpected).slice(0, 20)) lastExpected[String(k).slice(0, 40)] = String(v || '').slice(0, 40);
    }
    return {
        paused: rt.paused === true,
        deviations,
        ignored,
        lastExpected,
        lastSyncAbs: num(rt.lastSyncAbs, 0),
    };
}

function slotKeyOf(char, block) {
    return `${char.id || char.name}@${block ? block.id : 'none'}`;
}

function makeDeviationId() {
    return `dev_${Date.now().toString(36)}_${Math.floor(Math.random() * 1000).toString(36)}`;
}

function isIgnored(runtime, char, slotKey, actual) {
    const a = `${slotKey}|${normText(actual)}`;
    return Array.isArray(runtime.ignored) && runtime.ignored.includes(a);
}

function buildSnapshot(state, widget, cfgInput) {
    const cfg = cfgInput || parseConfig(widget && widget.scheduleConfig);
    const rt = ensureRuntime(widget || {});
    const g = gameMinutes(state);
    const nowAbs = g.abs;
    const runtimeActive = rt.deviations.filter(d => !d.resolved && d.slotKey && d.sinceAbs <= nowAbs && (!d.sinceAbs || nowAbs - d.sinceAbs < 1440));
    const chars = [];
    const upcoming = [];
    const roomNoise = {};
    let maxNoise = 0;
    let totalNoise = 0;

    for (const ch of cfg.characters) {
        const occ = blockAt(ch, nowAbs);
        const block = occ ? occ.block : null;
        const expectedRoom = block ? block.room : '';
        const loc = charLocation(state, ch.name);
        const actualRoom = loc.location || '';
        let status = 'free';
        if (block) {
            if (!actualRoom) status = 'unassigned';
            else if (normText(actualRoom) === normText(expectedRoom)) status = 'on_track';
            else status = 'deviation';
        }
        const noise = block ? clamp(block.noise, 0, 100) : 0;
        if (block) {
            maxNoise = Math.max(maxNoise, noise);
            totalNoise += noise;
            const roomKey = actualRoom || expectedRoom || '未知';
            roomNoise[roomKey] = Math.max(roomNoise[roomKey] || 0, noise);
        }
        const nextOcc = nextBlockStart(ch, nowAbs);
        const next = nextOcc ? {
            at: minutesToTime((nextOcc.startAbs % 1440 + 1440) % 1440),
            abs: nextOcc.startAbs,
            inMinutes: Math.max(0, Math.round(nextOcc.startAbs - nowAbs)),
            room: nextOcc.block.room,
            action: nextOcc.block.action,
            noise: nextOcc.block.noise,
            blockId: nextOcc.block.id,
        } : null;
        if (next && next.inMinutes <= cfg.lookaheadMinutes) {
            upcoming.push(Object.assign({ char: ch.name, charColor: ch.color }, next));
        }
        let deviation = null;
        if (block && status === 'deviation') {
            const sk = slotKeyOf(ch, block);
            if (!isIgnored(rt, ch, sk, actualRoom)) {
                deviation = runtimeActive.find(d => normText(d.char) === normText(ch.name) && d.slotKey === sk) || {
                    id: '', char: ch.name, actual: actualRoom, expected: expectedRoom,
                    slotKey: sk, reason: `实际在「${actualRoom}」，日程应在「${expectedRoom}」`, sinceAbs: nowAbs, resolved: false, computed: true,
                };
            }
        }
        const next2 = nextBlockStart && ch.blocks ? (() => {
            const all = [];
            for (const b of ch.blocks) {
                if (b.enabled === false) continue;
                for (const o of blockOccurrences(b, nowAbs)) {
                    if (o.startAbs > nowAbs && (!nextOcc || o.startAbs > nextOcc.startAbs)) all.push(o);
                }
            }
            all.sort((a, b) => a.startAbs - b.startAbs);
            const n = all[0];
            return n ? { at: minutesToTime(((n.startAbs % 1440) + 1440) % 1440), block: n.block } : null;
        })() : null;
        chars.push({
            id: ch.id, name: ch.name, color: ch.color, role: ch.role,
            block, expectedRoom, actualRoom, present: loc.present,
            status, noise,
            door: block ? block.door : '',
            locked: block ? !!block.locked : false,
            action: block ? block.action : '',
            note: block ? block.note : '',
            next, next2,
            deviation,
            blocks: ch.blocks,
        });
    }
    upcoming.sort((a, b) => a.inMinutes - b.inMinutes);
    const activeDeviations = chars.filter(c => c.deviation).map(c => c.deviation);
    // 保留运行时记录里仍与当前快照匹配的条目（用于列表）
    const minUpcoming = upcoming.length ? upcoming[0].inMinutes : null;
    const presentNames = [];
    const hudChars = (state && state.hud && Array.isArray(state.hud.chars)) ? state.hud.chars : [];
    for (const c of hudChars) if (c && c.present !== false && c.name && !presentNames.includes(c.name)) presentNames.push(c.name);
    if (state && state.playerName && !presentNames.includes(state.playerName)) presentNames.unshift(state.playerName);
    for (const c of chars) if (c.actualRoom && c.present && !presentNames.includes(c.name)) presentNames.push(c.name);

    return {
        time: g,
        timeText: fmtGameTime(state),
        stepMinutes: cfg.stepMinutes,
        autoAdvance: cfg.autoAdvance,
        autoPlace: cfg.autoPlace,
        paused: rt.paused === true,
        baselineNoise: cfg.baselineNoise,
        lookaheadMinutes: cfg.lookaheadMinutes,
        chars,
        roomNoise,
        maxNoise,
        totalNoise,
        upcoming: upcoming.slice(0, 8),
        minUpcoming,
        deviations: activeDeviations,
        presentNames,
        cfg,
    };
}

// 位置同步 + 偏差记录：
// - 角色没有位置 → 直接放到当前日程房间
// - 角色位置 === 上一时段日程房间（说明一直跟着日程走）→ 进入新时段时自动跟走
// - 否则视为剧情带来的实际偏差：不瞬移，记录偏差并在提示词里告诉模型
function syncNow(state, widget, opts = {}) {
    if (!state || !widget) return { changed: false, moved: [], deviations: [] };
    const cfg = parseConfig(widget.scheduleConfig);
    const rt = ensureRuntime(widget);
    const g = gameMinutes(state);
    const nowAbs = g.abs;
    const oldExpected = (opts.beforeExpected && typeof opts.beforeExpected === 'object') ? opts.beforeExpected : (rt.lastExpected || {});
    const nextExpected = {};
    const moved = [];
    let changed = false;

    for (const ch of cfg.characters) {
        const occ = blockAt(ch, nowAbs);
        const block = occ ? occ.block : null;
        const expected = block ? String(block.room || '').trim() : '';
        const oldExp = String(oldExpected[ch.name] || '').trim();
        nextExpected[ch.name] = expected;
        if (!block || !expected) continue;
        const loc = charLocation(state, ch.name);
        let actual = loc.location || '';
        const key = normText(ch.name);
        const sk = slotKeyOf(ch, block);

        if (cfg.autoPlace !== false) {
            if (!actual) {
                setCharLocation(state, ch.name, expected);
                actual = expected;
                moved.push({ char: ch.name, from: '', to: expected, reason: '补全位置' });
                changed = true;
            } else if (normText(actual) !== normText(expected)) {
                const followedOld = oldExp && normText(oldExp) !== normText(expected) && normText(actual) === normText(oldExp);
                if (followedOld) {
                    setCharLocation(state, ch.name, expected);
                    moved.push({ char: ch.name, from: actual, to: expected, reason: '按日程切换房间' });
                    actual = expected;
                    changed = true;
                }
            }
        }

        const onTrack = actual && expected && normText(actual) === normText(expected);
        if (onTrack) {
            for (const d of rt.deviations) {
                if (!d.resolved && normText(d.char) === key) {
                    d.resolved = true;
                    d.resolvedAbs = nowAbs;
                    changed = true;
                }
            }
        } else if (actual && expected && normText(actual) !== normText(expected) && !isIgnored(rt, ch, sk, actual)) {
            const exists = rt.deviations.find(d => !d.resolved && normText(d.char) === key && d.slotKey === sk && normText(d.actual) === normText(actual));
            if (!exists) {
                // 同一角色旧时段的未解决偏差标为已过期
                for (const d of rt.deviations) {
                    if (!d.resolved && normText(d.char) === key && d.slotKey !== sk) { d.resolved = true; d.resolvedAbs = nowAbs; }
                }
                rt.deviations.push({
                    id: makeDeviationId(), char: ch.name, actual, expected, slotKey: sk,
                    reason: `实际在「${actual}」，日程应在「${expected}」`, sinceAbs: nowAbs, resolved: false,
                });
                changed = true;
            }
        }
    }
    rt.lastExpected = nextExpected;
    rt.lastSyncAbs = nowAbs;
    // 只保留最近 40 条（优先未解决）
    if (rt.deviations.length > 40) {
        const active = rt.deviations.filter(d => !d.resolved);
        const resolved = rt.deviations.filter(d => d.resolved).slice(-Math.max(0, 40 - active.length));
        rt.deviations = active.concat(resolved).slice(-40);
    }
    return { changed, moved, deviations: buildSnapshot(state, widget, cfg).deviations };
}

function advanceGameMinutes(state, delta) {
    const g = gameMinutes(state);
    setGameMinutes(state, g.abs + Math.round(Number(delta) || 0));
}

// 回合结束后调用：未由模型标签改动时间时按 stepMinutes 自动推进，然后做位置同步与偏差判定
function afterTurn(state, opts = {}) {
    if (!state) return null;
    const widget = findWidget(state, opts.widgetId);
    if (!widget) return null;
    const cfg = parseConfig(widget.scheduleConfig);
    const rt = ensureRuntime(widget);
    const gBefore = gameMinutes(state);
    const beforeExpected = {};
    for (const ch of cfg.characters) {
        if (opts.timeChanged) {
            // 模型用 [time advance] 自己改了时间：用上一轮记录的「日程应在位置」判断是否跟着日程走
            beforeExpected[ch.name] = String((rt.lastExpected && rt.lastExpected[ch.name]) || '');
        } else {
            const occ = blockAt(ch, gBefore.abs);
            beforeExpected[ch.name] = occ ? String(occ.block.room || '').trim() : '';
        }
    }
    let advanced = false;
    if (!opts.timeChanged && cfg.autoAdvance !== false && rt.paused !== true) {
        setGameMinutes(state, gBefore.abs + cfg.stepMinutes);
        advanced = true;
    }
    const sync = syncNow(state, widget, { beforeExpected });
    return {
        advanced,
        stepMinutes: cfg.stepMinutes,
        time: fmtGameTime(state),
        moved: sync.moved,
        deviations: sync.deviations,
        changed: sync.changed || advanced,
        snapshot: buildSnapshot(state, widget, cfg),
    };
}

function findWidget(state, widgetId) {
    const list = (state && state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
    if (widgetId) return list.find(w => w && w.type === 'schedule' && String(w.id) === String(widgetId)) || null;
    return list.find(w => w && w.type === 'schedule') || null;
}

function applyAction(state, widgetId, action, payload = {}) {
    const widget = findWidget(state, widgetId);
    if (!widget) return { ok: false, error: '找不到作息调度台控件' };
    const cfg = parseConfig(widget.scheduleConfig);
    const rt = ensureRuntime(widget);
    const act = String(action || '').trim();
    if (act === 'pause') {
        rt.paused = payload.paused != null ? !!payload.paused : !rt.paused;
        return { ok: true, changed: true };
    }
    if (act === 'advance') {
        const minutes = Math.round(num(payload.minutes, cfg.stepMinutes));
        const before = {};
        for (const ch of cfg.characters) {
            const occ = blockAt(ch, gameMinutes(state).abs);
            before[ch.name] = occ ? String(occ.block.room || '').trim() : '';
        }
        advanceGameMinutes(state, minutes);
        const sync = syncNow(state, widget, { beforeExpected: before });
        return Object.assign({ ok: true, changed: true }, sync);
    }
    if (act === 'setTime') {
        const g = gameMinutes(state);
        let abs = g.abs;
        if (payload.time != null) {
            const tm = timeToMinutes(payload.time);
            if (!Number.isFinite(tm)) return { ok: false, error: '时间格式应为 HH:MM' };
            abs = (g.day - 1) * 1440 + (tm % 1440);
        }
        if (payload.day != null) abs = (Math.max(1, Math.floor(num(payload.day, g.day))) - 1) * 1440 + (abs % 1440);
        const before = {};
        for (const ch of cfg.characters) {
            const occ = blockAt(ch, g.abs);
            before[ch.name] = occ ? String(occ.block.room || '').trim() : '';
        }
        setGameMinutes(state, abs);
        const sync = syncNow(state, widget, { beforeExpected: before });
        return Object.assign({ ok: true, changed: true }, sync);
    }
    if (act === 'resolveDeviation') {
        const id = String(payload.id || '');
        const d = rt.deviations.find(x => x.id === id);
        if (!d) return { ok: false, error: '找不到这条偏差' };
        if (payload.ignore === true) {
            rt.ignored.push(`${d.slotKey}|${normText(d.actual)}`);
            d.resolved = true;
            return { ok: true, changed: true };
        }
        // 默认「归位」：把角色移回日程房间并清除偏差
        d.resolved = true;
        const expected = d.expected || '';
        if (expected) setCharLocation(state, d.char, expected);
        rt.lastExpected[d.char] = expected;
        return { ok: true, changed: true };
    }
    if (act === 'resolveAll') {
        for (const d of rt.deviations) {
            if (d.resolved) continue;
            d.resolved = true;
            if (payload.ignore === true) rt.ignored.push(`${d.slotKey}|${normText(d.actual)}`);
            else if (d.expected) { setCharLocation(state, d.char, d.expected); rt.lastExpected[d.char] = d.expected; }
        }
        return { ok: true, changed: true };
    }
    if (act === 'clearResolved') {
        rt.deviations = rt.deviations.filter(d => !d.resolved);
        return { ok: true, changed: true };
    }
    if (act === 'sync') {
        const sync = syncNow(state, widget);
        return Object.assign({ ok: true }, sync);
    }
    return { ok: false, error: '未知操作：' + act };
}

function doorLabel(door, locked) {
    if (locked) return '门锁着';
    if (door === 'open') return '门开着';
    if (door === 'ajar') return '门虚掩';
    if (door === 'closed') return '门关着';
    return '门状态未记';
}

function noiseWord(n) {
    const v = Number(n) || 0;
    if (v <= 8) return '几乎无声';
    if (v <= 20) return '轻微';
    if (v <= 40) return '中等';
    if (v <= 65) return '明显';
    return '很吵';
}

function renderPrompt(widget, state, cfgInput) {
    const template = String((widget && widget.prompt) || '').trim() || DEFAULT_SCHEDULE_PROMPT;
    const cfg = cfgInput || parseConfig(widget && widget.scheduleConfig);
    const snap = buildSnapshot(state, widget, cfg);
    const roomNoiseText = Object.keys(snap.roomNoise).length
        ? Object.entries(snap.roomNoise).sort((a, b) => b[1] - a[1]).map(([r, n]) => `${r} ${n}（${noiseWord(n)}）`).join('、') + `；峰值 ${snap.maxNoise}，基线 ${cfg.baselineNoise}`
        : `无人在活动，基线 ${cfg.baselineNoise}`;
    const charLines = snap.chars.map(c => {
        const status = c.status === 'deviation' ? `；⚠ 实际在「${c.actualRoom}」，与日程不符` : (c.status === 'unassigned' ? '；位置未记录' : '');
        let line;
        if (c.block) {
            line = `- ${c.name}：现在在【${c.expectedRoom || '未指定'}】${c.action || '活动'}（动静 ${c.noise} ${noiseWord(c.noise)}，${doorLabel(c.door, c.locked)}${c.note ? '；' + c.note : ''}）${status}`;
        } else {
            line = `- ${c.name}：当前时段没有固定日程（自由活动）${status}`;
        }
        const nexts = [];
        if (c.next) nexts.push(`${c.next.at} → ${c.next.room || '未指定'}：${c.next.action || '活动'}（动静 ${c.next.noise}）`);
        else if (c.next2) nexts.push(`明天 ${c.next2.at} → ${c.next2.block.room || '未指定'}：${c.next2.block.action || '活动'}（动静 ${c.next2.block.noise}）`);
        if (nexts.length) line += `；下一段：${nexts.join(' / ')}`;
        const later = c.next2 && c.next2.block && (!c.next || true) ? null : null;
        return line;
    });
    const upcomingLines = snap.upcoming.length
        ? snap.upcoming.map(u => `- ${u.inMinutes} 分钟后（${u.at}）${u.char} → ${u.room || '未指定'}：${u.action || '活动'}（动静 ${u.noise}，${noiseWord(u.noise)}）`)
        : ['- 时间窗内没有角色换场'];
    const devLines = snap.deviations.length
        ? snap.deviations.map(d => `- ${d.char}：实际在「${d.actual}」，日程应在「${d.expected}」${d.reason && !/^实际在/.test(d.reason) ? `（原因：${d.reason}）` : ''}——不要把他瞬移回日程位置，按实际位置演，并保留造成偏差的原因`)
        : ['- 无（所有角色都在日程位置）'];
    const presentText = snap.presentNames.length ? snap.presentNames.join('、') : '无';
    const vars = {
        '{{time}}': snap.timeText,
        '{{step}}': `${cfg.stepMinutes} 分钟 / 回合${cfg.autoAdvance && !snap.paused ? '（自动推进）' : '（不自动推进）'}`,
        '{{noise}}': roomNoiseText,
        '{{noise_max}}': String(snap.maxNoise),
        '{{present}}': presentText,
        '{{char_schedules}}': charLines.length ? charLines.join('\n') : '- 暂无角色作息',
        '{{upcoming_events}}': upcomingLines.join('\n'),
        '{{deviations}}': devLines.join('\n'),
    };
    let out = template;
    for (const [k, v] of Object.entries(vars)) out = out.split(k).join(v);
    return out;
}

function readField(widget, field, state) {
    if (!widget) return null;
    const f = String(field || 'noise').trim();
    const snap = buildSnapshot(state || {}, widget);
    const low = f.toLowerCase();
    if (!low || low === 'noise' || low === 'maxnoise' || low === 'max_noise') return snap.maxNoise;
    if (low === 'totalnoise' || low === 'total_noise') return snap.totalNoise;
    if (low === 'deviations' || low === 'conflicts') return snap.deviations.length;
    if (low === 'minutestonext' || low === 'minutes_to_next' || low === 'minutes') return snap.minUpcoming == null ? 9999 : snap.minUpcoming;
    if (low === 'events' || low === 'upcoming') return snap.upcoming.length;
    const dot = f.indexOf('.');
    if (dot > 0) {
        const prefix = f.slice(0, dot).toLowerCase();
        const rest = f.slice(dot + 1).trim();
        if (prefix === 'noise' || prefix === 'char') {
            const name = prefix === 'char' ? rest.split('.').pop() : rest;
            const c = snap.chars.find(x => normText(x.name) === normText(name) || normText(x.id) === normText(name));
            return c ? c.noise : null;
        }
        if (prefix === 'roomnoise' || prefix === 'room') {
            const hit = Object.entries(snap.roomNoise).find(([r]) => normText(r) === normText(rest));
            return hit ? hit[1] : 0;
        }
        if (prefix === 'minutes') {
            const c = snap.chars.find(x => normText(x.name) === normText(rest) || normText(x.id) === normText(rest));
            return c && c.next ? c.next.inMinutes : 9999;
        }
        if (prefix === 'deviations') {
            return snap.deviations.filter(d => normText(d.char) === normText(rest)).length;
        }
        if (prefix === 'present') {
            const c = snap.chars.find(x => normText(x.name) === normText(rest) || normText(x.id) === normText(rest));
            return c && c.present ? 1 : 0;
        }
    }
    return null;
}

function brief(widget, state) {
    const cfg = parseConfig(widget && widget.scheduleConfig);
    const snap = buildSnapshot(state || {}, widget, cfg);
    const who = snap.chars.map(c => `${c.name}@${c.expectedRoom || '自由'}`).join('、');
    return `作息调度台（${snap.timeText}${who ? ' · ' + who : ''}）`;
}

module.exports = {
    COLOR_PALETTE,
    DEFAULT_SCHEDULE_CONFIG,
    DEFAULT_SCHEDULE_PROMPT,
    timeToMinutes,
    minutesToTime,
    normalizeConfig,
    parseConfig,
    normalizeRuntime,
    gameMinutes,
    setGameMinutes,
    fmtGameTime,
    blockAt,
    buildSnapshot,
    syncNow,
    afterTurn,
    applyAction,
    renderPrompt,
    readField,
    brief,
    findWidget,
    ensureRuntime,
    advanceGameMinutes,
    noiseWord,
    doorLabel,
};
});

__def("engine/stage.js", function (module, exports, require, __dirname, Buffer) {
// 场景舞台（服务端）：与前端 src/hudmap/stage.js 同一套站位/视野规则。
// 默认数据在 scene-stages.js（由前端 DEFAULT_SCENE_STAGES 同步生成）；会话可用 homeMapConfig.sceneStages 覆盖。
const DEFAULT_SCENE_STAGES = require('./scene-stages.js');

const clamp = (v, d, lo, hi) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d;
};
const str = (v, d, n) => String(v == null ? d : v).slice(0, n);

function normCover(c, i, covers) {
    if (!c || typeof c !== 'object') return null;
    const r = Array.isArray(c.rect) ? c.rect.map(Number) : [Number(c.rx), Number(c.ry), Number(c.rw), Number(c.rh)];
    if (r.length < 4 || r.some(v => !Number.isFinite(v))) return null;
    const kind = ['sofa', 'blanket', 'glass', 'wardrobe', 'furniture'].includes(String(c.kind)) ? String(c.kind) : 'furniture';
    return {
        id: str(c.id, `cover_${i + 1}`, 32),
        name: str(c.name, '遮挡物', 20),
        kind,
        rect: [clamp(r[0], 0.2, 0, 1), clamp(r[1], 0.3, 0, 1), clamp(r[2], 0.2, 0.01, 1), clamp(r[3], 0.2, 0.01, 1)],
        level: kind === 'glass' ? 'blurred' : (['partial', 'blurred', 'silhouette'].includes(String(c.level)) ? String(c.level) : 'partial'),
        visClarity: clamp(c.visClarity, kind === 'glass' ? 0.25 : 0.5, 0, 1),
        partsVisible: Array.isArray(c.partsVisible) ? c.partsVisible.map(String).filter(Boolean).slice(0, 8) : [],
        partsHidden: Array.isArray(c.partsHidden) ? c.partsHidden.map(String).filter(Boolean).slice(0, 8) : [],
        text: str(c.text || c.note, '', 240),
    };
}

function normAnchor(a, coverIds) {
    if (!a || typeof a !== 'object') return null;
    const cover = a.cover && coverIds.has(String(a.cover)) ? String(a.cover) : '';
    return { rx: clamp(a.rx, 0.5, 0.08, 0.92), ry: clamp(a.ry, 0.6, 0.12, 0.94), cover, face: str(a.face, '', 8) };
}

function normalizeSceneStages(raw) {
    const src = raw && typeof raw === 'object' ? raw : DEFAULT_SCENE_STAGES;
    const out = {};
    for (const key of Object.keys(src)) {
        const s = src[key];
        if (!s || typeof s !== 'object') continue;
        const covers = [];
        const ids = new Set();
        for (const rawC of (Array.isArray(s.covers) ? s.covers : [])) {
            const c = normCover(rawC, covers.length, covers);
            if (!c) continue;
            if (ids.has(c.id)) c.id = `cover_${covers.length + 1}`;
            ids.add(c.id);
            covers.push(c);
        }
        const spots = [];
        for (const rawSp of (Array.isArray(s.spots) ? s.spots : [])) {
            if (!rawSp || typeof rawSp !== 'object') continue;
            const coverId = rawSp.cover && ids.has(String(rawSp.cover)) ? String(rawSp.cover) : '';
            spots.push({
                id: str(rawSp.id, `spot_${spots.length + 1}`, 32),
                label: str(rawSp.label || rawSp.name, `站位${spots.length + 1}`, 16),
                rx: clamp(rawSp.rx, 0.5, 0.08, 0.92),
                ry: clamp(rawSp.ry, 0.6, 0.12, 0.94),
                cover: coverId,
                zone: coverId ? (rawSp.zone === 'front' ? 'front' : 'behind') : 'open',
            });
        }
        out[str(key, '', 24)] = { covers, pair: normAnchor(s.pair, ids), observer: normAnchor(s.observer, ids), spots };
    }
    return out;
}

function sceneStageFor(sceneStages, sceneId) {
    const map = sceneStages && typeof sceneStages === 'object' ? sceneStages : DEFAULT_SCENE_STAGES;
    const key = String(sceneId || '').trim();
    if (map[key]) return map[key];
    if (['guest', 'maid', 'child', 'bedroom'].includes(key) && map.mine) return map.mine;
    return map.mine || { covers: [], pair: null, observer: null, spots: [] };
}

function coverById(stageDef, id) {
    if (!stageDef || !id) return null;
    return (stageDef.covers || []).find(c => c.id === id) || null;
}

function segRectHit(ax, ay, bx, by, r) {
    const [rx, ry, rw, rh] = r;
    let t0 = 0, t1 = 1;
    const dx = bx - ax, dy = by - ay;
    const p = [-dx, dx, -dy, dy];
    const q = [ax - rx, rx + rw - ax, ay - ry, ry + rh - ay];
    for (let i = 0; i < 4; i++) {
        if (Math.abs(p[i]) < 1e-9) {
            if (q[i] < 0) return null;
        } else {
            const t = q[i] / p[i];
            if (p[i] < 0) { if (t > t1) return null; if (t > t0) t0 = t; }
            else { if (t < t0) return null; if (t < t1) t1 = t; }
        }
    }
    return t0 <= t1 ? { t0, t1 } : null;
}

function coversAlongRay(stageDef, a, b) {
    if (!stageDef || !a || !b) return [];
    const out = [];
    for (const c of (stageDef.covers || [])) {
        if (segRectHit(a.rx, a.ry, b.rx, b.ry, c.rect)) out.push(c);
    }
    return out;
}

function resolveStageCover(stageDef, viewerPos, targetPos) {
    if (!stageDef || !targetPos) return null;
    // 只有明确带 cover 的藏身位才被家具遮挡；前景观察位 / 普通空地不会被误判
    return targetPos.cover ? coverById(stageDef, targetPos.cover) : null;
}

function assignSceneStage(sceneStages, sceneId, people, pairInfo) {
    const stageDef = sceneStageFor(sceneStages, sceneId);
    const list = Array.isArray(people) ? people.filter(Boolean) : [];
    const placements = list.map((p, i) => ({ index: i, name: String((p && p.name) || '').trim() }));
    if (!placements.length) return { stageDef, placements: [] };
    const byName = name => placements.find(p => p.name === String(name || '').trim());
    let front = pairInfo && pairInfo.frontName ? byName(pairInfo.frontName) : null;
    let back = pairInfo && pairInfo.backName ? byName(pairInfo.backName) : null;
    if ((!front || !back || front === back) && placements.length >= 2) {
        front = placements[0];
        back = placements[1];
    }
    const used = new Set();
    if (stageDef.pair && front && back && front !== back) {
        const a = stageDef.pair;
        Object.assign(front, { rx: a.rx, ry: a.ry, cover: a.cover, zone: a.cover ? 'behind' : 'open', spotId: 'pair', spotLabel: '双人藏身位', pairRole: 'front', face: 'down' });
        Object.assign(back, { rx: a.rx, ry: a.ry, cover: a.cover, zone: a.cover ? 'behind' : 'open', spotId: 'pair', spotLabel: '双人藏身位', pairRole: 'back', face: 'down' });
        used.add(front.index); used.add(back.index);
    }
    const rest = placements.filter(p => !used.has(p.index));
    const spots = Array.isArray(stageDef.spots) ? stageDef.spots.slice() : [];
    let spotIdx = 0;
    if (stageDef.observer && rest.length) {
        const o = rest.shift();
        const ob = stageDef.observer;
        Object.assign(o, { rx: ob.rx, ry: ob.ry, cover: ob.cover || '', zone: 'front', spotId: 'observer', spotLabel: '前景观察位', observer: true, face: ob.face || 'up' });
    }
    for (const p of rest) {
        const sp = spots[spotIdx++ % Math.max(1, spots.length)];
        if (sp) Object.assign(p, { rx: sp.rx, ry: sp.ry, cover: sp.cover || '', zone: sp.zone || 'open', spotId: sp.id, spotLabel: sp.label, face: '' });
        else Object.assign(p, { rx: 0.18 + (p.index % 4) * 0.18, ry: 0.68 + Math.floor(p.index / 4) * 0.12, cover: '', zone: 'open', spotId: `fallback_${p.index}`, spotLabel: '普通站位', face: '' });
    }
    for (const p of placements) {
        if (p.rx == null) Object.assign(p, { rx: 0.5, ry: 0.7, cover: '', zone: 'open', spotId: 'default', spotLabel: '房间中央', face: '' });
    }
    return { stageDef, placements };
}

module.exports = {
    DEFAULT_SCENE_STAGES,
    normalizeSceneStages,
    sceneStageFor,
    coverById,
    coversAlongRay,
    resolveStageCover,
    assignSceneStage,
};
});

__def("engine/state.js", function (module, exports, require, __dirname, Buffer) {
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const storage = require('./storage');
const migrations = require('./migrations');
const widgetTree = require('./widget-tree');
const hud = require('./hud');

const DATA_DIR = path.join(__dirname, '..', 'data');
const MAX_LOG = 300;
const MAX_CHECKPOINTS = 20;

function safeChatId(chatId) {
    const id = String(chatId == null ? '' : chatId).trim();
    if (!id || id.length > 200) return null;
    if (/[\u0000-\u001f<>:"/\\|?*]/.test(id)) return null;
    if (id.includes('..')) return null;
    return id;
}

// Chat IDs are arbitrary user text (often CJK, spaces, '@'), so the on-disk
// filename is a hash of the ID; the original ID stays inside the JSON payload.
function statePath(chatId) {
    const safe = safeChatId(chatId);
    if (!safe) return null;
    const hash = crypto.createHash('sha256').update(safe, 'utf8').digest('hex').slice(0, 32);
    return path.join(DATA_DIR, `${hash}.json`);
}

function defaultState(chatId) {
    const now = new Date().toISOString();
    return {
        v: migrations.CURRENT_VERSION,
        chatId,
        mode: 'conversation',
        // 开局状态机（对齐 Marinara 原版 Game 创建流）：game 走 setup → ready → active；roleplay/conversation 直接 active
        phase: 'active',
        startClaimed: false,
        // 玩家明确说出的角色状态事实（睡着 / 离开 / 醒来 / 回来），优先级高于上一拍模型预告
        presenceFacts: {},
        // 对话模式（Discord 式聊天）专用提示词与开关
        conversationPrompt: '',
        conversationPromptEnabled: true,
        // 扮演模式发言锁定：每拍程序锁定唯一回应角色，睡觉/离场角色不进候选
        roleplaySpeakerLock: true,
        createdAt: now,
        updatedAt: now,
        world: {
            name: '',
            genre: '奇幻',
            setting: '',
            tone: '英雄冒险',
            difficulty: '普通',
            rating: 'nsfw',
            heat: 'adult',
            language: '中文',
            overview: '',
            locations: [],
            npcs: [],
            factions: [],
            secrets: {},
            storyArc: '',
            plotTwists: [],
            campaignPlan: '',
            storyScript: { flags: {}, events: [], quests: [] },
        },
        active: {
            state: 'exploration',
            sessionNumber: 1,
            turnNumber: 0,
            gameTime: { day: 1, hour: 8, minute: 0 },
            weather: '晴朗',
            location: '',
            whereYouAre: '',
            playerMoved: false,
            morale: '',
            perceptionHints: '',
            encounterHint: '',
            combat: null,
            openingPending: false,
            nextSpeaker: '',
            map: { nodes: [], edges: [], current: '' },
            dungeonMap: null,
        },
        playerName: '玩家',
        playerIsParty: false,
        gmMode: 'standalone',
        gmCharacterName: '',
        gmPrompt: '',
        gmInstructions: '',
        party: [],
        inventory: {},
        coins: {},
        journal: { quests: [], entries: [], playerNotes: [], whispers: [] },
        hud: { widgets: [], trackers: {}, chars: [], persona: { name: '', status: '', mood: '', outfit: '', note: '' } },
        // 同房声源（电视等）运行时状态：{ emitters: { tv_living: { on, volume } } }；随存档保存 / 快照回退
        soundState: { emitters: {} },
        // 本回合角色移动轨迹（由正文 + [char] 位置推断，地图用来展示同回合内的进出路径）
        turnMoves: [],
        // 主持模式默认轻量：不查属性面板，但主持人遇到有风险/不确定的行动时会主动叫骰（d20 对 DC，见 lightDice）。
        diceEnabled: false,
        // 轻量主持下的主动掷骰（无属性表，纯 d20 对 DC）——默认开；关了就是纯叙事不掷骰。
        lightDice: true,
        // 每回合结尾要求主持人给 [choices] → 前端渲染成「下一步」按钮。默认开。
        autoChoices: true,
        // 原版 Marinara 台词行语法：[秀兰] [main] [happy]: "台词"（叙述界面按段显示 + 切立绘表情）。默认开。
        speakerLines: true,
        // 台词行格式说明的可编辑覆盖文本；留空 = 用 prompts.js 内置默认（设置页可改、可落盘）。
        speakerLineRules: '',
        // SillyTavern chat shape: single character chat or group chat (multi-character cast).
        roster: { isGroup: false, groupName: '', members: [], updatedAt: null },
        clocks: [],
        sessionSummaries: [],
        story: { flags: {}, events: [], cutscenes: [], fights: [], endings: [] },
        ruleset: null,
        director: {
            pushStory: null,
            secretPlot: { enabled: false, interval: 8, turnsSinceUpdate: 0, arc: '', protagonistArc: '', characterArc: '', completed: false },
        },
        stage: { background: '', backgroundTag: '', sceneKind: '', sceneKey: '', sprites: [], expressions: {} },
        // 场景资源自动生成（对齐 Marinara 的 generate-assets）：记录失败的 key 避免每回合重试。
        assets: { failed: {}, done: [] },
        checkpoints: [],
        log: [],
    };
}

function stateExists(chatId) {
    const file = statePath(chatId);
    return !!file && fs.existsSync(file);
}

function homeMapConfigValid(v) {
    if (v == null || v === '') return true;
    if (typeof v === 'object') return !Array.isArray(v);
    try {
        const o = JSON.parse(String(v));
        return !!(o && typeof o === 'object' && !Array.isArray(o));
    } catch (_) { return false; }
}

// 旧版服务端把 homeMapConfig 截断到 30000 字，存档里的户型字符串会变成半截 JSON；
// 读取时发现损坏就尝试从同目录 .bak（上一次保存前的完整存档）里找回上一份可用户型配置。
// 找回后用不覆盖 .bak 的方式写回主存档，避免把仅剩的可用备份冲掉。
function repairBrokenHomeMapFromBackup(state, file) {
    const widgets = state && state.hud && Array.isArray(state.hud.widgets) ? state.hud.widgets : [];
    const broken = widgets.filter(w => w && w.type === 'homemap'
        && !homeMapConfigValid(w.homeMapConfig != null ? w.homeMapConfig : (w.config && w.config.homeMapConfig)));
    if (!broken.length) return false;
    const bak = storage.backupPath(file);
    if (!fs.existsSync(bak)) return false;
    let bakState = null;
    try { bakState = JSON.parse(fs.readFileSync(bak, 'utf8')); } catch (_) { return false; }
    const bakWidgets = bakState && bakState.hud && Array.isArray(bakState.hud.widgets) ? bakState.hud.widgets : [];
    let changed = false;
    for (const w of broken) {
        const byId = bakWidgets.find(x => x && x.type === 'homemap' && String(x.id) === String(w.id));
        const candidates = [byId, ...bakWidgets.filter(x => x && x.type === 'homemap' && x !== byId)].filter(Boolean);
        const good = candidates.find(x => homeMapConfigValid(x.homeMapConfig != null ? x.homeMapConfig : (x.config && x.config.homeMapConfig)));
        if (!good) continue;
        const raw = good.homeMapConfig != null ? good.homeMapConfig : (good.config && good.config.homeMapConfig);
        w.homeMapConfig = raw;
        if (!w.config || typeof w.config !== 'object' || Array.isArray(w.config)) w.config = {};
        w.config.homeMapConfig = raw;
        changed = true;
    }
    if (!changed) return false;
    addLog(state, 'widget', '检测到户型配置 JSON 损坏（旧版保存截断），已从 .bak 备份恢复上一份可用户型配置');
    try {
        state.updatedAt = new Date().toISOString();
        if (!state.v || state.v < migrations.CURRENT_VERSION) state.v = migrations.CURRENT_VERSION;
        state.log = (state.log || []).slice(-MAX_LOG);
        state.checkpoints = (state.checkpoints || []).slice(-MAX_CHECKPOINTS);
        storage.writeFileAtomic(file, JSON.stringify(state, null, 2), { backup: false });
    } catch (err) {
        console.warn('[marinara-engine] 恢复户型配置后写回失败：', err.message);
    }
    return true;
}

function loadState(chatId) {
    const file = statePath(chatId);
    if (!file) return null;
    try {
        if (!fs.existsSync(file) && !fs.existsSync(storage.backupPath(file))) return defaultState(chatId);
        const parsed = storage.readJsonWithBackup(file);
        if (!parsed.data || typeof parsed.data !== 'object') {
            // 主存档与 .bak 都读不出来：把损坏文件改名隔离、保留现场，再返回默认状态（不静默覆盖用户存档）
            const quarantined = storage.quarantineCorrupt(file);
            console.error('[marinara-engine] 存档损坏，已隔离' + (quarantined ? '为 ' + quarantined : '') + '：', chatId, parsed.error || '');
            return defaultState(chatId);
        }
        if (parsed.recovered) console.warn('[marinara-engine] 主存档损坏，已从 .bak 恢复：', chatId);
        // 迁移链：旧版本存档先逐级升级，再在默认骨架上合并（缺字段补默认）
        const mig = migrations.migrateState(parsed.data);
        const raw = mig.state;
        const base = defaultState(chatId);
        const merged = Object.assign({}, base, raw);
        merged.world = Object.assign({}, base.world, raw.world || {});
        merged.active = Object.assign({}, base.active, raw.active || {});
        merged.active.map = Object.assign({}, base.active.map || {}, (raw.active && raw.active.map) || {});
        merged.active.gameTime = Object.assign({}, base.active.gameTime || {}, (raw.active && raw.active.gameTime) || {});
        merged.journal = Object.assign({}, base.journal, raw.journal || {});
        if (!Array.isArray(merged.journal.quests)) merged.journal.quests = [];
        if (!Array.isArray(merged.journal.entries)) merged.journal.entries = [];
        if (!Array.isArray(merged.journal.playerNotes)) merged.journal.playerNotes = [];
        if (!Array.isArray(merged.journal.whispers)) merged.journal.whispers = [];
        merged.roster = Object.assign({}, base.roster, raw.roster || {});
        if (!Array.isArray(merged.roster.members)) merged.roster.members = [];
        merged.hud = Object.assign({}, base.hud, raw.hud || {});
        merged.hud.trackers = Object.assign({}, (raw.hud && raw.hud.trackers) || {});
        if (!Array.isArray(merged.hud.chars)) merged.hud.chars = [];
        merged.hud.persona = Object.assign({}, base.hud.persona, (raw.hud && raw.hud.persona) || {});
        merged.world = Object.assign({}, merged.world);
        // 兜底：极旧或手写存档即使版本号已是新版，缺 heat 时也回到成人向默认（与 v2 迁移一致）
        if (merged.world.heat == null) {
            merged.world.heat = base.world.heat;
            if (!raw.world || raw.world.rating == null) merged.world.rating = 'nsfw';
        }
        merged.diceEnabled = raw.diceEnabled === true;
        merged.director = Object.assign({}, base.director, raw.director || {});
        merged.director.secretPlot = Object.assign({}, base.director.secretPlot, (raw.director && raw.director.secretPlot) || {});
        merged.stage = Object.assign({}, base.stage, raw.stage || {});
        // NTR 情景插件并入主持 + 地图系统：旧存档里的 NTR 控件自动升级到 v2 配置（不再使用 localStorage 独立状态）
        try {
            if (require('./ntr').migrateNtrWidgets(merged)) mig.changed = true;
        } catch (_) { /* ignore */ }
        // 控件父子归属：清掉指向不存在 / 成环的 parentId；旧事件规则只有 mapWidgetId 时补上 parentId 便于树形展示
        if (!Array.isArray(merged.hud.widgets)) merged.hud.widgets = [];
        // 旧版服务端不识别 rules / homemap 等新控件类型时会把它们退化成 counter，读档时按标题修复并合并重复空壳
        const legacyWidgets = hud.normalizeLegacyWidgetTypes(merged.hud.widgets);
        if (legacyWidgets.changed) {
            merged.hud.widgets = legacyWidgets.widgets;
            mig.changed = true;
        }
        const fixedWidgets = widgetTree.normalizeWidgetParents(merged.hud.widgets);
        if (fixedWidgets.some((w, i) => w !== merged.hud.widgets[i])) {
            merged.hud.widgets = fixedWidgets;
            mig.changed = true;
        }
        merged.assets = Object.assign({ failed: {}, done: [] }, raw.assets || {});
        if (!merged.assets.failed || typeof merged.assets.failed !== 'object') merged.assets.failed = {};
        if (!Array.isArray(merged.assets.done)) merged.assets.done = [];
        merged.checkpoints = Array.isArray(raw.checkpoints) ? raw.checkpoints.slice(-MAX_CHECKPOINTS) : [];
        merged.log = Array.isArray(raw.log) ? raw.log.slice(-MAX_LOG) : [];
        const repairedHomeMap = repairBrokenHomeMapFromBackup(merged, file);
        // 升级后的存档立刻写回（写入前自动把旧版本文件备份为 .bak），下次读取就是最新版本
        // 户型配置刚从 .bak 恢复时 helper 已写过主存档，这里不能再 saveState 把 .bak 覆盖成损坏版本
        if (mig.changed && !repairedHomeMap) saveState(merged);
        return merged;
    } catch (err) {
        console.error('[marinara-engine] Failed to load state for', chatId, err && err.stack ? err.stack : err.message);
        return defaultState(chatId);
    }
}

function saveState(state) {
    const file = statePath(state.chatId);
    if (!file) return false;
    try {
        state.updatedAt = new Date().toISOString();
        if (!state.v || state.v < migrations.CURRENT_VERSION) state.v = migrations.CURRENT_VERSION;
        state.log = (state.log || []).slice(-MAX_LOG);
        state.checkpoints = (state.checkpoints || []).slice(-MAX_CHECKPOINTS);
        const data = JSON.stringify(state, null, 2);
        let lastErr = null;
        for (let attempt = 0; attempt < 5; attempt++) {
            try {
                storage.writeFileAtomic(file, data);
                return true;
            } catch (err) {
                lastErr = err;
                try { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 25); } catch (_) { /* ignore */ }
            }
        }
        throw lastErr;
    } catch (err) {
        console.error('[marinara-engine] Failed to save state for', state.chatId, err.message);
        return false;
    }
}

function addLog(state, type, text, data = null) {
    state.log.push({ ts: new Date().toISOString(), type, text, data });
    if (state.log.length > MAX_LOG) state.log.splice(0, state.log.length - MAX_LOG);
}

function normalizeChatIndex(v) {
    if (v === null || v === undefined || v === '') return null;
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : null;
}

// opts.chatIndex = 创建检查点时酒馆聊天里的消息条数（「聊天记录位置」）；恢复时把聊天记录裁回这个条数。
// 不传（老检查点 / 服务端自动创建但没带位置）则记为 null，恢复时只能回退数值。
function createCheckpoint(state, label = '', scope = 'manual', opts = {}) {
    const snapshot = JSON.parse(JSON.stringify(Object.assign({}, state, { checkpoints: [], log: [] })));
    const cp = {
        id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
        label: String(label || '检查点').slice(0, 120),
        scope,
        createdAt: new Date().toISOString(),
        turnNumber: state.active.turnNumber,
        chatIndex: normalizeChatIndex(opts && opts.chatIndex),
        data: snapshot,
    };
    state.checkpoints.push(cp);
    if (state.checkpoints.length > MAX_CHECKPOINTS) state.checkpoints.splice(0, state.checkpoints.length - MAX_CHECKPOINTS);
    addLog(state, 'checkpoint', `已创建检查点：${cp.label}`);
    return cp;
}

// 返回被恢复的检查点信息（含 chatIndex，null = 当时没记录聊天位置）；找不到返回 null
function restoreCheckpoint(state, id) {
    const idx = state.checkpoints.findIndex(cp => cp.id === id);
    if (idx < 0) return null;
    const cp = state.checkpoints[idx];
    const keptCheckpoints = state.checkpoints.slice();
    const keptLog = state.log.slice();
    const restored = Object.assign(defaultState(state.chatId), JSON.parse(JSON.stringify(cp.data)));
    restored.chatId = state.chatId;
    restored.checkpoints = keptCheckpoints;
    restored.log = keptLog;
    addLog(restored, 'checkpoint', `已恢复检查点：${cp.label}`);
    Object.keys(restored).forEach(k => { state[k] = restored[k]; });
    return {
        id: cp.id,
        label: cp.label,
        scope: cp.scope,
        createdAt: cp.createdAt,
        turnNumber: cp.turnNumber,
        chatIndex: normalizeChatIndex(cp.chatIndex),
    };
}

// 检查点恢复后：聊天记录会被裁到 chatIndex，序号 >= chatIndex 的「每轮数值快照」一并作废
function pruneTurnSnapsFrom(chatId, fromKey) {
    const k = normalizeChatIndex(fromKey);
    if (!chatId || k === null) return 0;
    const data = loadTurnSnaps(chatId);
    let removed = 0;
    for (const kk of Object.keys(data.snaps)) {
        if (Number(kk) >= k) { delete data.snaps[kk]; removed++; }
    }
    if (removed) saveTurnSnaps(chatId, data);
    return removed;
}

function advanceTime(state, minutes = 10) {
    const t = state.active.gameTime || { day: 1, hour: 8, minute: 0 };
    let total = (Number(t.hour) || 0) * 60 + (Number(t.minute) || 0) + Math.max(0, Math.min(1440, Number(minutes) || 0));
    const day = (Number(t.day) || 1) + Math.floor(total / 1440);
    total = total % 1440;
    state.active.gameTime = { day, hour: Math.floor(total / 60), minute: total % 60 };
}

function formatTime(state) {
    const t = state.active.gameTime || { day: 1, hour: 8, minute: 0 };
    const part = t.hour < 6 ? '凌晨' : t.hour < 12 ? '上午' : t.hour < 18 ? '下午' : '晚上';
    return `第 ${t.day} 天 ${String(t.hour).padStart(2, '0')}:${String(t.minute).padStart(2, '0')}（${part}）`;
}

function findPartyMember(state, name) {
    const key = String(name || '').trim().toLowerCase();
    if (!key) return null;
    return state.party.find(p => String(p.name).trim().toLowerCase() === key) || null;
}

function findNpc(state, name) {
    const key = String(name || '').trim().toLowerCase();
    if (!key) return null;
    return state.world.npcs.find(n => String(n.name).trim().toLowerCase() === key) || null;
}

// 在场角色追踪（Character Tracker / Relationship Tracker 合并版）：
// mood 心情 / look 外貌状态 / outfit 衣着 / thinks 内心想法 / stage 关系阶段 / affection 好感 / desire 欲望。
function ensureChar(state, name) {
    const clean = String(name || '').trim().slice(0, 80);
    if (!clean) return null;
    if (!Array.isArray(state.hud.chars)) state.hud.chars = [];
    let entry = state.hud.chars.find(c => String(c.name || '').trim().toLowerCase() === clean.toLowerCase());
    if (!entry) {
        entry = {
            name: clean, present: true, mood: '', look: '', outfit: '', thinks: '',
            stage: '', affection: 0, desire: 0, note: '', location: '', updatedAt: new Date().toISOString(),
        };
        state.hud.chars.push(entry);
    }
    return entry;
}

function deleteState(chatId) {
    const file = statePath(chatId);
    if (!file) return false;
    try { fs.unlinkSync(file); return true; } catch (e) { return false; }
}

// ─── 回合快照（供「记录」里删除 / 重新生成某一轮时把状态回退到那一轮之前）───
// 每回合开始生成前把当前 state 存一份（按聊天单独一个文件 data/snapshots/<hash>.json），
// key = 这一轮旁白消息在酒馆聊天里的序号（消息序号删掉一轮后仍然对得上序号）。
const SNAP_DIR = path.join(DATA_DIR, 'snapshots');
const MAX_TURN_SNAPS = 60;

function snapPath(chatId) {
    const safe = safeChatId(chatId);
    if (!safe) return null;
    const hash = crypto.createHash('sha256').update(safe, 'utf8').digest('hex').slice(0, 32);
    return path.join(SNAP_DIR, `${hash}.json`);
}

function loadTurnSnaps(chatId) {
    const file = snapPath(chatId);
    if (!file) return { chatId, snaps: {} };
    try {
        if (!fs.existsSync(file)) return { chatId, snaps: {} };
        const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
        if (!raw || typeof raw !== 'object' || !raw.snaps || typeof raw.snaps !== 'object') return { chatId, snaps: {} };
        return { chatId, snaps: raw.snaps };
    } catch (_) {
        return { chatId, snaps: {} };
    }
}

function saveTurnSnaps(chatId, data) {
    const file = snapPath(chatId);
    if (!file) return false;
    try {
        storage.writeFileAtomic(file, JSON.stringify(data));
        return true;
    } catch (err) {
        console.error('[marinara-engine] Failed to save turn snapshots for', chatId, err.message);
        return false;
    }
}

/** 生成某一轮之前调用：把当前状态存成该消息序号的快照；序号 >= key 的旧快照一并作废 */
function saveTurnSnap(chatId, key, state) {
    const k = Number(key);
    if (!state || !Number.isFinite(k) || k < 0) return false;
    const data = loadTurnSnaps(chatId);
    const snap = JSON.parse(JSON.stringify(Object.assign({}, state, { checkpoints: [], log: [] })));
    for (const kk of Object.keys(data.snaps)) {
        if (Number(kk) >= Math.floor(k)) delete data.snaps[kk];
    }
    data.snaps[String(Math.floor(k))] = snap;
    const keys = Object.keys(data.snaps).map(Number).sort((a, b) => a - b);
    while (keys.length > MAX_TURN_SNAPS) {
        const drop = keys.shift();
        delete data.snaps[String(drop)];
    }
    return saveTurnSnaps(chatId, data);
}

/** 删除 / 重新生成某一轮：把 state 回退到该消息序号对应的快照；没有该序号快照则不改状态 */
function rollbackTurnSnap(state, key) {
    const k = Number(key);
    if (!state || !Number.isFinite(k) || k < 0) return { ok: false, reason: '序号无效' };
    const data = loadTurnSnaps(state.chatId);
    const snap = data.snaps[String(Math.floor(k))];
    if (!snap) return { ok: false, reason: '没有这一轮的快照' };
    const keptCheckpoints = state.checkpoints;
    const keptLog = state.log;
    const restored = Object.assign(defaultState(state.chatId), JSON.parse(JSON.stringify(snap)));
    restored.chatId = state.chatId;
    restored.checkpoints = keptCheckpoints;
    restored.log = keptLog;
    addLog(restored, 'rollback', `删除 / 重生成记录 → 状态回退到第 ${Math.floor(k)} 条消息之前`);
    Object.keys(restored).forEach(kk => { state[kk] = restored[kk]; });
    // 被删掉的这一轮及之后的所有快照都作废
    for (const kk of Object.keys(data.snaps)) {
        if (Number(kk) >= Math.floor(k)) delete data.snaps[kk];
    }
    saveTurnSnaps(state.chatId, data);
    return { ok: true, key: Math.floor(k) };
}

module.exports = {
    DATA_DIR,
    safeChatId,
    stateExists,
    loadState,
    saveState,
    defaultState,
    addLog,
    createCheckpoint,
    restoreCheckpoint,
    pruneTurnSnapsFrom,
    advanceTime,
    formatTime,
    findPartyMember,
    findNpc,
    ensureChar,
    deleteState,
    saveTurnSnap,
    rollbackTurnSnap,
    loadTurnSnaps,
};
});

__def("engine/storage.js", function (module, exports, require, __dirname, Buffer) {
'use strict';

// 存档 JSON 的落盘工具：原子写（临时文件 + rename）+ 写入前自动备份 `.bak`。
// 浏览器本地引擎的 fs 垫片实现了同一组 API（writeFileSync / copyFileSync / renameSync / unlinkSync），
// 因此服务端与离线模式行为一致。

const fs = require('node:fs');
const path = require('node:path');

const TMP_MARK = '.tmp-';
let tmpSeq = 0;

function backupPath(file) {
    return `${file}.bak`;
}

function ensureDirFor(file) {
    try { fs.mkdirSync(path.dirname(file), { recursive: true }); } catch (_) { /* ignore */ }
}

// 不依赖 process（浏览器本地引擎垫片里没有）：时间戳 + 自增序号 + 随机串保证同目录唯一
function tempPathFor(file) {
    tmpSeq = (tmpSeq + 1) % 100000;
    const rand = Math.random().toString(36).slice(2, 8);
    return `${file}${TMP_MARK}${Date.now()}-${tmpSeq}-${rand}`;
}

/**
 * 原子写入：先写同目录临时文件，再把现有文件备份为 `.bak`，最后 rename 覆盖目标文件。
 * 写临时文件或 rename 失败时不会动到原文件；异常向上抛出，由调用方决定如何处理。
 * @param {string} file 目标路径
 * @param {string|Uint8Array} data 内容；字符串按 utf8 写入
 * @param {{ backup?: boolean }} [opts] backup=false 可关闭备份
 */
function writeFileAtomic(file, data, opts = {}) {
    const keepBackup = opts.backup !== false;
    ensureDirFor(file);
    const tmp = tempPathFor(file);
    try {
        if (typeof data === 'string') fs.writeFileSync(tmp, data, 'utf8');
        else fs.writeFileSync(tmp, data);
        if (keepBackup && fs.existsSync(file)) {
            try { fs.copyFileSync(file, backupPath(file)); } catch (_) { /* 备份失败不阻塞主流程 */ }
        }
        fs.renameSync(tmp, file);
        return true;
    } catch (err) {
        try { if (fs.existsSync(tmp)) fs.unlinkSync(tmp); } catch (_) { /* ignore */ }
        throw err;
    }
}

/** 原子写 JSON（2 空格缩进或紧凑格式由调用方决定：这里统一接受已序列化字符串） */
function writeJsonAtomic(file, value, opts = {}) {
    const text = opts.pretty === false ? JSON.stringify(value) : JSON.stringify(value, null, 2);
    return writeFileAtomic(file, text, opts);
}

/**
 * 读取 JSON 文件；主文件损坏时自动回退到 `.bak`。
 * 返回 { exists, data, recovered, error }：
 *   exists   文件是否存在（主文件或 .bak 任一存在即 true）
 *   data     解析结果；都读不出来时为 null
 *   recovered 是否是从 .bak 救回来的
 *   error    主文件读取/解析失败时的错误信息
 */
function readJsonWithBackup(file) {
    const hasMain = fs.existsSync(file);
    const bak = backupPath(file);
    const hasBak = fs.existsSync(bak);
    if (!hasMain && !hasBak) return { exists: false, data: null, recovered: false, error: null };
    let mainErr = null;
    if (hasMain) {
        try {
            return { exists: true, data: JSON.parse(fs.readFileSync(file, 'utf8')), recovered: false, error: null };
        } catch (err) {
            mainErr = err;
        }
    }
    if (hasBak) {
        try {
            const data = JSON.parse(fs.readFileSync(bak, 'utf8'));
            return { exists: true, data, recovered: true, error: mainErr ? String(mainErr.message || mainErr) : null };
        } catch (_) { /* 备份也坏了 */ }
    }
    return { exists: true, data: null, recovered: false, error: mainErr ? String(mainErr.message || mainErr) : 'backup unreadable' };
}

/**
 * 隔离损坏的存档：改名为 `<file>.corrupt-<时间戳>` 保留现场（不删除），
 * 避免后续保存把唯一一份用户数据直接覆盖掉。失败时静默放弃。
 */
function quarantineCorrupt(file) {
    if (!fs.existsSync(file)) return null;
    const target = `${file}.corrupt-${Date.now()}`;
    try {
        fs.renameSync(file, target);
        return target;
    } catch (_) {
        return null;
    }
}

module.exports = {
    backupPath,
    writeFileAtomic,
    writeJsonAtomic,
    readJsonWithBackup,
    quarantineCorrupt,
};
});

__def("engine/tags.js", function (module, exports, require, __dirname, Buffer) {
'use strict';

const dice = require('./dice');
const hud = require('./hud');
const rulesets = require('./rulesets');
const stateUtil = require('./state');
const ntr = require('./ntr');

// 模型不可能永远按格式写标签：全角标点、漏冒号、写错标签名、参数换行、写成 /widget_xxx……
// 这里不再维护「别名表」（兼容 choices/codes 这种枚举毫无意义），而是按机器指令的形状兜底识别：
// 小写英文指令头 + 冒号/等号/key=value/竖线选项，不论名字认不认识都从正文剥离；认识的交给执行器，不认识的静默丢弃。
const TAG_RE = /[[【]\s*([a-z_][a-z0-9_-]*)\s*(?:[:：]\s*|\s+)([^\]］】]*?)\s*[\]］】]/gi;
const BRACKET_BLOCK_RE = /[[【]([^\]】］]*?)[\]】］]/g;
const DIRECTIVE_HEAD_RE = /^([a-z_][a-z0-9_-]*)\s*([\s\S]*)$/;
const PLACEHOLDER_RE = /\[\[roll\s*[:：]\s*([^\]］]+)\s*[\]］]{2}/gi;
const KNOWN_TAGS = new Set([
    'skill_check', 'dice', 'roll', 'sheet', 'inventory', 'state', 'reputation', 'party_change',
    'map_update', 'map_move', 'clock', 'choices', 'next', 'qte', 'session_end', 'bg', 'sfx', 'ambient',
    'widget', 'whisper', 'notes', 'illustrate', 'html', 'interrupt', 'emote', 'combat', 'document',
    // 色色向追踪 / 世界状态（对齐 Marinara 的 World State / Character Tracker / Relationship Tracker / Quest Tracker）
    'char', 'bond', 'presence', 'time', 'quest', 'stage',
    // NTR 情景插件：只更新该 HUD 控件 config 里的阶段 / 数值（记录与位置统一走酒馆历史与 [char]）
    'ntr',
]);

// 判断方括号里的内容是否像模型输出的机器指令（而不是正文里的 [微笑] / [注：…]）
function isDirectiveLike(inner) {
    const s = String(inner || '').trim();
    const m = DIRECTIVE_HEAD_RE.exec(s);
    if (!m) return false;
    const rest = m[2];
    if (!rest.trim()) return false;
    // 冒号 / 等号开头（[whatever: …] / [foo=…]）
    if (/^\s*[:：=]/.test(rest)) return true;
    // key="value" / key=value（包括漏冒号的 [char who="…"]、跨行参数、[time advance=]）
    if (/(?:^|\s)[a-z_][a-z0-9_-]*\s*=/.test(rest)) return true;
    // 漏冒号的选项列表：[任意词 "A"|"B"] / [任意词 A|B]
    const choices = choicesFromDirective(s);
    return Array.isArray(choices) && choices.length >= 2;
}

// 不依赖标签名，从「竖线分隔的选项负载」里提取选项（[choices: …] / [codes: …] / [随便写什么: …] 都行）
function choicesFromDirective(inner) {
    const s = String(inner || '').trim();
    const m = DIRECTIVE_HEAD_RE.exec(s);
    if (!m) return null;
    const rest = m[2].trim();
    if (!rest) return null;
    const payload = rest.replace(/^[:：]\s*/, '').trim();
    if (!payload || !/[|｜]/.test(payload)) return null;
    if (/(?:^|\s)[a-z_][a-z0-9_-]*\s*=/.test(payload)) return null;
    const parts = payload.split(/[|｜]/)
        .map(x => String(x).trim()
            .replace(/^["'“”‘’「」『』]+|["'“”‘’「」『』]+$/g, '')
            .replace(/^\s*(?:\d+\s*[.、)）:：]|[-*•])\s*/, '')
            .trim())
        .filter(Boolean);
    if (parts.length < 2) return null;
    return parts.slice(0, 8);
}

function isParamContinuation(line) {
    return /^[a-z_][a-z0-9_-]*\s*=/.test(String(line || '').trim()) || /^[\]】］]+$/.test(String(line || '').trim());
}

// 模型把指令标签写残时（漏冒号、漏闭括号、未知标签名、写成 /widget_xxx 命令行）也不能让它露进正文/记录。
function stripMalformedDirectives(text, result) {
    let rest = String(text || '');
    if (!rest) return '';
    // 行内机器指令 / 单独成行的命令（不要求认得出标签名）
    rest = rest.replace(/^[ \t]*\/widget(?:_[A-Za-z0-9_-]+|\s+)[^\n]*$/gim, '');
    rest = rest.replace(BRACKET_BLOCK_RE, (full, inner) => {
        if (!isDirectiveLike(inner)) return full;
        const choices = choicesFromDirective(inner);
        if (choices && result && !(Array.isArray(result.choices) && result.choices.length)) {
            result.choices = choices;
            if (!result.tagsSeen.includes('choices')) result.tagsSeen.push('choices');
        }
        return '';
    });
    // 漏闭括号的残指令：丢掉指令起始行，并吞掉后面的 key="value" 参数续行，直到闭括号或正文恢复
    const out = [];
    let inUnclosed = false;
    for (const line of rest.split('\n')) {
        const trimmed = line.trim();
        if (inUnclosed) {
            if (!trimmed) { inUnclosed = false; out.push(line); continue; }
            if (isParamContinuation(trimmed)) continue;
            inUnclosed = false;
        }
        const open = /^\s*[[【]\s*([\s\S]*)$/.exec(line);
        if (open && isDirectiveLike(open[1].replace(/[\]】］]\s*$/, ''))) {
            if (!/[\]】］]/.test(line)) inUnclosed = true;
            continue;
        }
        out.push(line);
    }
    return out.join('\n')
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}

function parseParams(raw) {
    const out = {};
    const str = String(raw || '').trim();
    if (!str) return out;
    // Key="value" / key='value'
    const kv = /([A-Za-z_][A-Za-z0-9_-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
    let match;
    let rest = str;
    while ((match = kv.exec(str)) !== null) {
        out[match[1].toLowerCase()] = match[2] !== undefined ? match[2] : match[3];
        rest = rest.replace(match[0], ' ');
    }
    rest = rest.replace(/,\s*/g, ' ').trim();
    if (rest) out._raw = rest;
    return out;
}

function parseAlternatives(raw) {
    const s = String(raw || '').trim();
    if (!s) return [];
    let parts;
    if (/[|｜]/.test(s)) parts = s.split(/[|｜]/);
    else if (/\n/.test(s)) parts = s.split(/\n+/);
    else if (/["'“”]\s*[,，]\s*["'“”]/.test(s)) parts = s.split(/["'“”]\s*[,，]\s*["'“”]/);
    else parts = s.split(/[;；,，]/);
    return parts
        .map(x => String(x).trim()
            .replace(/^["'“”‘’]+|["'“”‘’]+$/g, '')
            .replace(/^\s*(?:\d+\s*[.、)）:：]|[-*•])\s*/, '')
            .trim())
        .filter(Boolean)
        .slice(0, 8);
}

// Marinara 原生指令写法是逗号分隔的 `id, value: n` / `stat: "Name", value: x`；
// 这里兼容它和 `key="value"` 两种写法。返回 { params, positional }。
function parseCommaParams(raw) {
    const tokens = [];
    let cur = '';
    let quote = null;
    const s = String(raw || '');
    for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (quote) {
            cur += ch;
            if (ch === quote) quote = null;
            continue;
        }
        if (ch === '"' || ch === "'") { quote = ch; cur += ch; continue; }
        if (ch === ',' || ch === '，') { tokens.push(cur.trim()); cur = ''; continue; }
        cur += ch;
    }
    if (cur.trim()) tokens.push(cur.trim());
    const params = {};
    const positional = [];
    for (const tok of tokens) {
        if (!tok) continue;
        const m = /^([A-Za-z_][\w-]*)\s*(?::|=)\s*(.*)$/.exec(tok);
        if (!m) {
            positional.push(tok.replace(/^["']|["']$/g, ''));
            continue;
        }
        let v = m[2].trim();
        if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
        params[m[1].toLowerCase()] = v;
    }
    return { params, positional };
}

// 合并两种写法的参数：key="v" 优先，其次逗号写法。
function looseParams(raw) {
    const comma = parseCommaParams(raw);
    const kv = parseParams(raw);
    const merged = Object.assign({}, comma.params, kv);
    merged.__comma = comma;
    return merged;
}

const CHAR_FIELD_ZH = { mood: '心情', look: '状态', outfit: '衣着', thinks: '内心', note: '备注', stage: '关系', location: '位置' };
const BOND_FIELD_ZH = { affection: '好感', desire: '欲望' };

function addLog(state, type, text, data) {
    stateUtil.addLog(state, type, text, data);
}

function makeCard(type, title, text, data = {}) {
    return { type, title, text, data };
}

// 界面显示用的中文名（状态值、条件 id、日志都还是英文存着，只在展示时翻译）。
const ACTIVE_STATE_ZH = { exploration: '探索', dialogue: '对话', combat: '战斗', travel_rest: '行进休整' };
const CONDITION_ZH = {
    poisoned: '中毒', stunned: '眩晕', prone: '倒地', blinded: '致盲',
    charmed: '魅惑', frightened: '恐惧', exhausted: '力竭', wounded: '受伤',
};
const stateLabel = v => ACTIVE_STATE_ZH[String(v || '').toLowerCase()] || String(v || '');
const conditionLabel = v => CONDITION_ZH[String(v || '').toLowerCase()] || String(v || '');

function applyInventory(state, p) {
    const action = String(p.action || '').toLowerCase();
    const item = String(p.item || '').trim().slice(0, 120);
    const who = String(p.who || state.playerName || '玩家').trim();
    const count = Math.max(1, Math.min(999, Number(p.count) || 1));
    if (!item) return { ok: false, reason: '缺少物品名' };
    if (!Array.isArray(state.inventory[who])) state.inventory[who] = [];
    const bag = state.inventory[who];
    if (action === 'add' || action === 'give') {
        const existing = bag.find(x => x.name.toLowerCase() === item.toLowerCase());
        if (existing) existing.count += count;
        else bag.push({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name: item, count, fake: false });
        return { ok: true, text: `${who} 获得了 ${item}${count > 1 ? ` ×${count}` : ''}` };
    }
    if (action === 'remove' || action === 'use' || action === 'sell') {
        const idx = bag.findIndex(x => x.name.toLowerCase() === item.toLowerCase());
        if (idx < 0) return { ok: false, reason: `${who} 没有 ${item}` };
        bag[idx].count -= count;
        let coins = 0;
        if (action === 'sell') {
            coins = count * Math.max(1, Math.min(10000, Number(p.price) || 5));
            state.coins[who] = (state.coins[who] || 0) + coins;
        }
        if (bag[idx].count <= 0) bag.splice(idx, 1);
        return { ok: true, text: `${who} ${action === 'sell' ? '卖掉了' : action === 'use' ? '使用了' : '失去了'} ${item}${count > 1 ? ` ×${count}` : ''}${coins ? `（+${coins} 金币）` : ''}` };
    }
    if (action === 'reveal') {
        const entry = bag.find(x => x.name.toLowerCase() === item.toLowerCase() || x.nickname === item);
        if (entry) entry.fake = false;
        return { ok: true, text: `${item} 已揭示` };
    }
    return { ok: false, reason: `未知的物品操作：${action}` };
}

function applyClock(state, p) {
    const name = String(p.name || '').trim().slice(0, 80);
    if (!name) return { ok: false, reason: '缺少时钟名称' };
    let clock = state.clocks.find(c => c.name.toLowerCase() === name.toLowerCase());
    if (p.clear != null) {
        if (clock) state.clocks = state.clocks.filter(c => c !== clock);
        return { ok: true, text: `时钟已清除：${name}` };
    }
    if (!clock) {
        const size = Math.max(2, Math.min(12, Number(p.size) || 6));
        clock = { name, size, now: 0 };
        state.clocks.push(clock);
    }
    if (p.tick != null) {
        const delta = Number(p.tick) || 0;
        clock.now = Math.max(0, Math.min(clock.size, clock.now + delta));
    }
    return { ok: true, text: `时钟「${clock.name}」：${clock.now}/${clock.size}`, done: clock.now >= clock.size };
}

function splitConnections(value) {
    return String(value || '').split(/[,，|｜、]/).map(s => s.trim()).filter(Boolean).slice(0, 12);
}

// 由节点的 connections 重新计算无向边表，供 HUD 地图画线用。
function syncMapEdges(map) {
    const seen = new Set();
    const edges = [];
    const nodes = Array.isArray(map.nodes) ? map.nodes : [];
    for (const node of nodes) {
        for (const other of (node.connections || [])) {
            const key = [String(node.name), String(other)].sort().join('||');
            if (seen.has(key)) continue;
            seen.add(key);
            edges.push({ from: node.name, to: other });
        }
    }
    map.edges = edges;
}

function applyMap(state, p, kind) {
    const map = state.active.map;
    if (!Array.isArray(map.nodes)) map.nodes = [];
    const loc = String(p.new_location || p.location || p.to || '').trim().slice(0, 120);
    if (!loc) return { ok: false, reason: '缺少地点名' };
    let node = map.nodes.find(n => n.name.toLowerCase() === loc.toLowerCase());
    if (!node) {
        node = {
            name: loc,
            emoji: String(p.node_emoji || p.emoji || '').slice(0, 8),
            description: String(p.description || '').slice(0, 300),
            type: String(p.type || '').slice(0, 30),
            connections: [],
        };
        map.nodes.push(node);
    } else {
        if (p.description) node.description = String(p.description).slice(0, 300);
        if (p.type) node.type = String(p.type).slice(0, 30);
        if (p.node_emoji || p.emoji) node.emoji = String(p.node_emoji || p.emoji).slice(0, 8);
    }
    if (node.discovered === false) node.discovered = true;
    const connected = splitConnections(p.connected_to || p.connected || '');
    for (const other of connected) {
        if (!node.connections.some(c => String(c).toLowerCase() === other.toLowerCase())) node.connections.push(other);
        const otherNode = map.nodes.find(n => n.name.toLowerCase() === other.toLowerCase());
        if (otherNode && !otherNode.connections.some(c => String(c).toLowerCase() === node.name.toLowerCase())) {
            otherNode.connections.push(node.name);
        }
    }
    syncMapEdges(map);
    if (kind === 'map_update') {
        if (!state.active.location) state.active.location = loc;
        state.active.map.current = map.current || loc;
        state.active.playerMoved = true;
        return { ok: true, text: `新地点：${loc}` };
    }
    state.active.location = loc;
    map.current = loc;
    state.active.playerMoved = true;
    return { ok: true, text: `移动到了：${loc}` };
}

function applyReputation(state, p) {
    const npc = stateUtil.findNpc(state, p.npc || p.name);
    if (!npc) return { ok: false, reason: `未知人物：${p.npc || p.name || ''}` };
    const delta = Number(p.by) || (p.action === 'helped' ? 5 : p.action === 'harmed' || p.action === 'betrayed' ? -5 : 0);
    npc.reputation = Math.max(-100, Math.min(100, (Number(npc.reputation) || 0) + delta));
    return { ok: true, text: `${npc.name} 的声望：${npc.reputation >= 0 ? '+' : ''}${npc.reputation}` };
}

const VALID_ACTIVE_STATES = new Set(['exploration', 'dialogue', 'combat', 'travel_rest']);

// ─── 任务清单（Marinara 的 Active Quests / Quest Tracker）──────────────────
function questList(state) {
    if (!Array.isArray(state.journal.quests)) state.journal.quests = [];
    // 兼容旧格式：字符串 / {title,text,done}
    state.journal.quests = state.journal.quests.map((q, i) => {
        if (typeof q === 'string') return { id: `q${i}`, title: q.slice(0, 120), text: '', objectives: [], done: false };
        return {
            id: String(q.id || `q${i}`),
            title: String(q.title || q.text || '未命名任务').slice(0, 120),
            text: String(q.text || '').slice(0, 1200),
            objectives: Array.isArray(q.objectives)
                ? q.objectives.map(o => (typeof o === 'string' ? { text: o.slice(0, 200), done: false } : { text: String((o && o.text) || '').slice(0, 200), done: !!(o && o.done) })).filter(o => o.text)
                : [],
            done: !!q.done,
            createdAt: q.createdAt || new Date().toISOString(),
        };
    });
    return state.journal.quests;
}

function findQuest(state, title) {
    const key = String(title || '').trim().toLowerCase();
    if (!key) return null;
    return questList(state).find(q => q.title.toLowerCase() === key) || null;
}

function applyQuest(state, p) {
    const action = String(p.action || 'add').trim().toLowerCase();
    const title = String(p.title || p.name || p._raw || '').trim().slice(0, 120);
    const text = p.text != null ? String(p.text).trim().slice(0, 1200) : '';
    const objective = p.objective != null ? String(p.objective).trim().slice(0, 200) : '';
    if (action === 'add') {
        if (!title) return { ok: false, reason: '缺少任务名' };
        let quest = findQuest(state, title);
        if (!quest) {
            quest = { id: `q${Date.now().toString(36)}`, title, text, objectives: objective ? [{ text: objective, done: false }] : [], done: false, createdAt: new Date().toISOString() };
            questList(state).push(quest);
            return { ok: true, text: `新任务：${title}${text ? ` — ${text}` : ''}` };
        }
        if (text) quest.text = text;
        if (objective && !quest.objectives.some(o => o.text.toLowerCase() === objective.toLowerCase())) quest.objectives.push({ text: objective, done: false });
        quest.done = false;
        return { ok: true, text: `任务更新：${quest.title}` };
    }
    const quest = findQuest(state, title);
    if (!quest && action !== 'clear') return { ok: false, reason: `没有这个任务：${title}` };
    if (action === 'update') {
        if (text) quest.text = text;
        if (objective && !quest.objectives.some(o => o.text.toLowerCase() === objective.toLowerCase())) quest.objectives.push({ text: objective, done: false });
        return { ok: true, text: `任务更新：${quest.title}` };
    }
    if (action === 'objective' || action === 'step') {
        if (!objective) return { ok: false, reason: '缺少目标内容' };
        let obj = quest.objectives.find(o => o.text.toLowerCase() === objective.toLowerCase());
        const done = !(String(p.done ?? p.state ?? 'yes').toLowerCase() === 'no' || String(p.done ?? p.state ?? 'yes').toLowerCase() === 'false');
        if (!obj) { obj = { text: objective, done }; quest.objectives.push(obj); }
        else obj.done = done;
        if (quest.objectives.length && quest.objectives.every(o => o.done)) quest.done = true;
        return { ok: true, text: `任务「${quest.title}」目标${done ? '完成' : '未完成'}：${objective}` };
    }
    if (action === 'complete' || action === 'done') {
        quest.done = true;
        quest.objectives.forEach(o => { o.done = true; });
        return { ok: true, text: `任务完成：${quest.title}` };
    }
    if (action === 'reopen') {
        quest.done = false;
        return { ok: true, text: `任务重新开启：${quest.title}` };
    }
    if (action === 'remove' || action === 'delete') {
        state.journal.quests = questList(state).filter(q => q !== quest);
        return { ok: true, text: `移除任务：${quest.title}` };
    }
    if (action === 'clear') {
        const scope = String(p.scope || 'done').toLowerCase();
        const before = questList(state).length;
        state.journal.quests = state.journal.quests.filter(q => (scope === 'all' ? false : !q.done));
        return { ok: true, text: `清理任务：${before - state.journal.quests.length} 条` };
    }
    return { ok: false, reason: `未知的任务操作：${action}` };
}

const EMOTE_ROOTS = new Set(['joy', 'happy', 'sad', 'anger', 'angry', 'love', 'fear', 'surprise', 'shy', 'thinking', 'neutral', 'aroused', 'blush', 'smug', 'tease', 'cry', 'smile']);

function executeTag(state, name, raw, execCtx, result) {
    const p = parseParams(raw);
    const tag = name.toLowerCase();

    switch (tag) {
        case 'skill_check':
        case 'dice':
        case 'roll': {
            const params = Object.assign({}, p);
            if (tag === 'roll' && !params.dice && p._raw) params.dice = p._raw;
            const res = rulesets.resolveCheck(state, params, execCtx);
            if (!res.ok) return { error: res.reason };
            if (res.cursor != null) execCtx.cursor = res.cursor;
            result.cards.push(makeCard('dice', res.kind === 'dice' ? '掷骰' : '技能检定', res.card, res));
            addLog(state, 'dice', res.card, res);
            return {};
        }
        case 'sheet': {
            const res = rulesets.applySheetOp(state, p);
            if (!res.ok) {
                result.errors.push(res.reason);
                addLog(state, 'refused', `[sheet] ${res.reason}`, p);
                return {};
            }
            for (const text of res.changes) {
                result.cards.push(makeCard('state', '状态变化', text, { op: res.op, who: res.who }));
                addLog(state, 'sheet', text, p);
            }
            return {};
        }
        case 'inventory': {
            const res = applyInventory(state, p);
            if (!res.ok) { result.errors.push(res.reason); return {}; }
            result.cards.push(makeCard('inventory', '物品', res.text, p));
            addLog(state, 'inventory', res.text, p);
            return {};
        }
        case 'state': {
            const next = String(p._raw || p.value || '').trim().toLowerCase();
            if (!VALID_ACTIVE_STATES.has(next) && !/^[a-z_]{1,40}$/.test(next)) return { error: '当前场景状态值无效' };
            state.active.state = VALID_ACTIVE_STATES.has(next) ? next : state.active.state;
            if (next === 'combat' && !state.active.combat) state.active.combat = { startedAt: new Date().toISOString(), round: 1, enemies: state.world.npcs.slice(0, 3).map(n => n.name) };
            if (next !== 'combat' && next !== 'exploration') state.active.combat = null;
            result.cards.push(makeCard('state', '场景状态', `状态 → ${stateLabel(next)}`));
            addLog(state, 'state', `状态 → ${stateLabel(next)}`);
            return {};
        }
        case 'reputation': {
            const res = applyReputation(state, p);
            if (!res.ok) { result.errors.push(res.reason); return {}; }
            result.cards.push(makeCard('state', '声望', res.text, p));
            addLog(state, 'reputation', res.text, p);
            return {};
        }
        case 'party_change': {
            const who = String(p.character || '').trim().slice(0, 80);
            const change = String(p.change || '').toLowerCase();
            if (!who) return { error: '缺少角色名' };
            if (change === 'add') {
                if (!stateUtil.findPartyMember(state, who)) {
                    state.party.push({ name: who, characterId: '', sheet: {}, live: {}, notes: '' });
                    result.cards.push(makeCard('party', '队伍', `${who} 加入了队伍`));
                    addLog(state, 'party', `${who} 加入了队伍`);
                }
            } else if (change === 'remove') {
                state.party = state.party.filter(x => x.name.toLowerCase() !== who.toLowerCase());
                result.cards.push(makeCard('party', '队伍', `${who} 离开了队伍`));
                addLog(state, 'party', `${who} 离开了队伍`);
            } else return { error: '队伍变动值无效' };
            return {};
        }
        case 'map_update':
        case 'map_move': {
            const res = applyMap(state, looseParams(raw), tag);
            if (!res.ok) { result.errors.push(res.reason); return {}; }
            result.cards.push(makeCard('map', '地图', res.text, p));
            addLog(state, 'map', res.text, p);
            return {};
        }
        case 'clock': {
            const res = applyClock(state, looseParams(raw));
            if (!res.ok) { result.errors.push(res.reason); return {}; }
            result.cards.push(makeCard('clock', '时钟', res.text, { done: res.done }));
            addLog(state, 'clock', res.text, p);
            return {};
        }
        case 'choices': {
            // 用原始 raw（parseParams 会把逗号换成空格，逗号写法 "A", "B", "C" 会断不开）
            const choices = parseAlternatives(raw);
            if (choices.length) {
                result.choices = choices;
                result.cards.push(makeCard('choices', '选项', choices.join(' / '), { choices }));
                addLog(state, 'choices', `提供了选项：${choices.join(' / ')}`);
            }
            return {};
        }
        case 'next': {
            const who = String(raw || '').trim().replace(/^["'“”‘’]+|["'“”‘’]+$/g, '').replace(/^(?:角色|next)\s*[:：]\s*/i, '').trim().slice(0, 60);
            if (who) {
                const absent = ((state.hud && Array.isArray(state.hud.chars)) ? state.hud.chars : [])
                    .find(c => c && String(c.name || '').trim() === who && c.present === false);
                if (absent) {
                    addLog(state, 'next', `下一拍忽略：${who} 已不在场 / 已睡着`);
                    return {};
                }
                if (state.active) state.active.nextSpeaker = who;
                const widgets = (state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
                const hw = widgets.find(w => w && w.type === 'host_director');
                if (hw) { hw.config = Object.assign({}, hw.config || {}, { lastNext: who }); }
                result.nextSpeaker = who;
                result.cards.push(makeCard('next', '下一拍', who));
                addLog(state, 'next', `下一拍接话：${who}`);
            }
            return {};
        }
        case 'qte': {
            const parts = String(p._raw || raw).split(/,\s*timer\s*:/i);
            const actions = parseAlternatives(parts[0]);
            const timer = Number(String(parts[1] || '').replace(/[^\d]/g, '')) || 6;
            if (actions.length) {
                result.qte = { actions, timer };
                result.cards.push(makeCard('qte', '限时反应', `${actions.join(' / ')}（${timer} 秒）`, result.qte));
                addLog(state, 'qte', `限时反应：${actions.join(' / ')}`);
            }
            return {};
        }
        case 'session_end': {
            result.effects.push({ type: 'session_end', reason: String(p.reason || '').slice(0, 200) });
            result.cards.push(makeCard('session', '场次结束', p.reason || '本场结束'));
            return {};
        }
        case 'ntr': {
            const res = ntr.applyTag(state, raw);
            if (!res.ok) {
                result.errors.push(res.reason);
                addLog(state, 'refused', `[ntr] ${res.reason}`);
                return {};
            }
            result.cards.push(makeCard('ntr', 'NTR 情景', res.text, { id: res.widget.id }));
            addLog(state, 'ntr', res.text);
            result.effects.push({ type: 'widget', id: res.widget.id, widget: res.widget });
            return {};
        }
        case 'widget': {
            const res = hud.applyWidgetUpdate(state, looseParams(raw), raw);
            if (!res.ok) {
                result.errors.push(res.reason);
                addLog(state, 'refused', `[widget] ${res.reason}`);
                return {};
            }
            if (res.text) {
                result.cards.push(makeCard('widget', '数值变化', res.text, { id: res.widget.id }));
                addLog(state, 'widget', res.text);
                result.effects.push({ type: 'widget', id: res.widget.id, widget: res.widget });
            }
            return {};
        }
        case 'char': {
            const lp = looseParams(raw);
            const who = String(lp.who || lp.name || (lp.__comma && lp.__comma.positional[0]) || '').trim().slice(0, 80);
            if (!who) return { error: '缺少角色名' };
            // 本拍锁定角色时，不允许顺手改其他角色的位置 / 在场状态（避免配角被模型硬拉进屋）。
            if (result.lockedSpeaker && who !== result.lockedSpeaker && who !== String(state.playerName || '').trim()) return {};
            const entry = stateUtil.ensureChar(state, who);
            const limits = { mood: 60, look: 300, outfit: 200, thinks: 300, stage: 40, note: 300, location: 60 };
            const parts = [];
            for (const [k, max] of Object.entries(limits)) {
                if (lp[k] === undefined) continue;
                entry[k] = String(lp[k]).trim().slice(0, max);
                parts.push(`${CHAR_FIELD_ZH[k]}：${entry[k]}`);
            }
            const presentRaw = lp.present;
            entry.present = presentRaw === undefined ? true : !(String(presentRaw).toLowerCase() === 'no' || String(presentRaw).toLowerCase() === 'false' || String(presentRaw) === '0');
            entry.updatedAt = new Date().toISOString();
            // 玩家自己的位置变了就同步 active.location，避免图表仍把玩家画在旧房间。
            if (String(entry.name || '').trim() === String(state.playerName || '').trim() && entry.location && state.active) {
                state.active.location = String(entry.location).trim();
            }
            const text = `${entry.name}${parts.length ? ' · ' + parts.join('｜') : ''}`;
            result.cards.push(makeCard('char', '角色状态', text, { name: entry.name }));
            addLog(state, 'char', text);
            return {};
        }
        case 'stage': {
            const lp = looseParams(raw);
            const clear = String(lp.clear || '').toLowerCase();
            if (clear === '1' || clear === 'true' || clear === 'yes') {
                state.active.stageCues = [];
                addLog(state, 'stage', '清空舞台调度');
                return {};
            }
            const who = String(lp.who || lp.name || (lp.__comma && lp.__comma.positional[0]) || '').trim().slice(0, 80);
            if (!who) return { error: '缺少角色名' };
            const cue = {
                who,
                room: String(lp.room || lp.location || '').trim().slice(0, 60),
                at: String(lp.at || lp.anchor || lp.spot || '').trim().slice(0, 40),
                pose: String(lp.pose || '').trim().slice(0, 40),
                with: String(lp.with || lp.partner || '').trim().slice(0, 80),
                cover: String(lp.cover || '').trim().slice(0, 40),
                act: String(lp.act || lp.actionText || '').trim().slice(0, 120),
                action: String(lp.action || '').trim().slice(0, 80),
                role: String(lp.role || '').trim().toLowerCase().slice(0, 8),
                face: String(lp.face || '').trim().toLowerCase().slice(0, 8),
                updatedAt: new Date().toISOString(),
            };
            const list = Array.isArray(state.active.stageCues) ? state.active.stageCues : [];
            const next = list.filter(c => c && String(c.who || '').trim().toLowerCase() !== who.toLowerCase());
            next.push(cue);
            state.active.stageCues = next.slice(-16);
            if (cue.room) {
                const entry = stateUtil.ensureChar(state, who);
                entry.location = cue.room;
                if (String(entry.name || '').trim() === String(state.playerName || '').trim() && state.active) {
                    state.active.location = String(cue.room).trim();
                }
            }
            addLog(state, 'stage', `${who} → ${cue.room || '?'}${cue.at ? '·' + cue.at : ''}${cue.pose ? ' / ' + cue.pose : ''}${cue.with ? ' × ' + cue.with : ''}`);
            return {};
        }
        case 'bond': {
            const lp = looseParams(raw);
            const who = String(lp.who || lp.name || (lp.__comma && lp.__comma.positional[0]) || '').trim().slice(0, 80);
            if (!who) return { error: '缺少角色名' };
            const entry = stateUtil.ensureChar(state, who);
            const changes = [];
            const pairs = [['affection', lp.affection], ['desire', lp.desire !== undefined ? lp.desire : (lp.arousal !== undefined ? lp.arousal : lp.heat)]];
            for (const [key, value] of pairs) {
                if (value === undefined) continue;
                const s = String(value).trim().replace(/^＋/, '+');
                const prev = Number(entry[key]) || 0;
                const next = /^[+-]/.test(s) ? prev + (Number(s) || 0) : Number(s);
                if (!Number.isFinite(next)) continue;
                entry[key] = Math.max(0, Math.min(100, Math.round(next)));
                changes.push(`${BOND_FIELD_ZH[key]} ${prev} → ${entry[key]}`);
            }
            if (lp.stage !== undefined) { entry.stage = String(lp.stage).trim().slice(0, 40); changes.push(`关系：${entry.stage}`); }
            if (lp.note !== undefined) entry.note = String(lp.note).trim().slice(0, 300);
            entry.updatedAt = new Date().toISOString();
            const text = `${entry.name}${changes.length ? ' · ' + changes.join('｜') : ''}`;
            result.cards.push(makeCard('bond', '关系变化', text, { name: entry.name }));
            addLog(state, 'bond', text);
            return {};
        }
        case 'presence': {
            const lp = looseParams(raw);
            const who = String(lp.who || lp.name || (lp.__comma && lp.__comma.positional[0]) || '').trim().slice(0, 80);
            if (!who) return { error: '缺少角色名' };
            const entry = stateUtil.ensureChar(state, who);
            const raw2 = lp.present !== undefined ? lp.present : (lp.action !== undefined ? lp.action : 'yes');
            entry.present = !(String(raw2).toLowerCase() === 'no' || String(raw2).toLowerCase() === 'false' || String(raw2).toLowerCase() === 'leave' || String(raw2).toLowerCase() === 'remove');
            entry.updatedAt = new Date().toISOString();
            if (entry.present === false && state.active && String(state.active.nextSpeaker || '').trim() === String(entry.name || '').trim()) {
                state.active.nextSpeaker = '';
                result.nextSpeaker = undefined;
                addLog(state, 'next', `下一拍改回主主持：${entry.name} 已离开 / 睡着`);
            }
            const text = `${entry.name} ${entry.present ? '在场' : '离开'}`;
            result.cards.push(makeCard('presence', '在场角色', text, { name: entry.name, present: entry.present }));
            addLog(state, 'presence', text);
            return {};
        }
        case 'time': {
            const lp = looseParams(raw);
            const changes = [];
            const advance = Number(lp.advance ?? lp.minutes ?? lp.by);
            if (Number.isFinite(advance) && advance !== 0) {
                stateUtil.advanceTime(state, Math.max(-1440 * 30, Math.min(1440 * 30, advance)));
                changes.push(`时间 → ${stateUtil.formatTime(state)}`);
            }
            if (lp.weather) { state.active.weather = String(lp.weather).slice(0, 60); changes.push(`天气：${state.active.weather}`); }
            if (lp.location) {
                const loc = String(lp.location).slice(0, 120);
                state.active.location = loc;
                if (state.active.map) state.active.map.current = loc;
                changes.push(`地点：${loc}`);
            }
            if (changes.length) {
                const text = changes.join('｜');
                result.cards.push(makeCard('time', '时间 / 天气', text));
                addLog(state, 'time', text);
            }
            return {};
        }
        case 'quest': {
            const lp = looseParams(raw);
            const res = applyQuest(state, lp);
            if (!res.ok) { result.errors.push(res.reason); addLog(state, 'refused', `[quest] ${res.reason}`); return {}; }
            result.cards.push(makeCard('quest', '任务', res.text));
            addLog(state, 'quest', res.text);
            return {};
        }
        case 'bg':
        case 'sfx':
        case 'ambient': {
            const rawText = String(p._raw != null ? p._raw : (raw || ''))
                .replace(/(?:emitter|id|source)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s,，]+)/gi, '')
                .replace(/on\s*=\s*(?:"[^"]*"|'[^']*'|[^\s,，]+)/gi, '')
                .replace(/volume\s*=\s*(?:"[^"]*"|'[^']*'|[^\s,，]+)/gi, '')
                .replace(/^[\s,，]+|[\s,，]+$/g, '');
            result.scene[tag] = String(rawText || raw || '').slice(0, 300);
            result.effects.push({ type: 'scene', channel: tag, value: result.scene[tag] });
            // 同房声源开关：[ambient: emitter="tv_living", on=true, volume=0.7]（也兼容 id= / source=、不带引号）
            const src = String(raw || '');
            const idM = /(?:emitter|id|source)\s*=\s*(?:"([^"]+)"|'([^']+)'|([A-Za-z0-9_\-]+))/i.exec(src);
            const id = String((p.emitter || p.id || p.source || (idM && (idM[1] || idM[2] || idM[3])) || '')).trim();
            if (id) {
                const onM = /on\s*=\s*(true|false|on|off|开|关)/i.exec(src);
                const volM = /volume\s*=\s*(?:"([0-9.]+)"|'([0-9.]+)'|([0-9.]+))/i.exec(src);
                if (!state.soundState || typeof state.soundState !== 'object') state.soundState = {};
                if (!state.soundState.emitters || typeof state.soundState.emitters !== 'object') state.soundState.emitters = {};
                const cur = (state.soundState.emitters[id] && typeof state.soundState.emitters[id] === 'object') ? state.soundState.emitters[id] : {};
                const onRaw = p.on || (onM && onM[1]);
                if (onRaw != null) cur.on = /^(true|on|开|1)$/i.test(String(onRaw).trim());
                const volRaw = p.volume != null ? p.volume : (volM && (volM[1] || volM[2] || volM[3]));
                if (volRaw != null && Number.isFinite(Number(volRaw))) cur.volume = Math.max(0, Math.min(1, Number(volRaw)));
                state.soundState.emitters[id] = cur;
                result.effects.push({ type: 'sound', emitter: id, on: cur.on, volume: cur.volume });
            }
            return {};
        }
        case 'whisper': {
            const target = String(p.character || p.to || '').trim().slice(0, 80);
            const text = String(p.text || '').trim().slice(0, 2000);
            if (target && text) {
                result.private.push({ type: 'whisper', target, text });
                result.cards.push(makeCard('whisper', `私语 → ${target}`, text, { target }));
                if (!Array.isArray(state.journal.whispers)) state.journal.whispers = [];
                state.journal.whispers.push({ ts: new Date().toISOString(), target, text: text.slice(0, 600) });
                if (state.journal.whispers.length > 30) state.journal.whispers.splice(0, state.journal.whispers.length - 30);
            }
            return {};
        }
        case 'notes': {
            const text = String(p.content || p.text || '').trim().slice(0, 2000);
            if (text) {
                result.private.push({ type: 'notes', text });
                state.journal.playerNotes.push({ ts: new Date().toISOString(), text });
            }
            return {};
        }
        case 'interrupt': {
            const phrase = String(p.part || '').trim();
            if (phrase.length >= 3) result.effects.push({ type: 'interrupt', phrase });
            return {};
        }
        case 'emote': {
            // 支持三种写法：[emote happy] / [emote "Name" happy] / [emote: who="Name" mood="happy"]
            const lp = looseParams(raw);
            let who = String(lp.who || lp.name || '').trim();
            let mood = String(lp.mood || lp.expression || '').trim();
            const rawText = String(lp._raw || raw || '').trim();
            if (!mood && rawText) {
                const m = /^(?:"([^"]+)"|'([^']+)'|([^\s]+))(?:\s+([^\s]+))?$/.exec(rawText);
                if (m) {
                    if (m[4]) { who = m[1] || m[2] || m[3]; mood = m[4]; }
                    else { mood = m[1] || m[2] || m[3]; }
                }
            }
            if (!mood) return {};
            setSpriteExpression(state, who, mood.slice(0, 40), result);
            return {};
        }
        case 'illustrate':
        case 'html':
        case 'combat':
        case 'document': {
            result.effects.push({ type: tag, params: p, raw });
            return {};
        }
        default:
            return {};
    }
}

// 把某个角色的舞台立绘切到指定表情（[emote: …] 与原版台词行 [Name] [main] [happy]: … 的 [happy] 共用）
function setSpriteExpression(state, who, mood, result) {
    const m = String(mood || '').trim().slice(0, 40);
    if (!m) return;
    const sprites = Array.isArray(state.stage.sprites) ? state.stage.sprites : (state.stage.sprites = []);
    let sprite = who ? sprites.find(s => String(s.name || '').toLowerCase() === String(who).toLowerCase()) : null;
    if (!sprite && !who && sprites.length) sprite = sprites[0];
    if (!sprite && (who || sprites.length === 0)) {
        const fallbackName = who
            || ((state.roster && state.roster.members && state.roster.members[0] && state.roster.members[0].name) || '')
            || ((state.party && state.party[0] && state.party[0].name) || '');
        if (fallbackName) {
            sprite = { name: fallbackName, side: sprites.length % 2 ? 'right' : 'left', expression: '', url: '', size: 60, opacity: 1 };
            sprites.push(sprite);
        }
    }
    if (sprite) {
        sprite.expression = m;
        result.effects.push({ type: 'expression', who: sprite.name, expression: m });
        addLog(state, 'stage', `${sprite.name} 表情 → ${m}`);
    }
}

// 原版 Marinara 的台词行语法（game-narration-text.ts / gm-prompts.ts 的 <output_format>）：
//   [秀兰] [main] [happy]: "台词"        主角台词（原版会按行切成一段一段的「台词段」显示）
//   [秀兰] [side] [smirk]: "插话/吐槽"
//   [秀兰] [whisper:林凡] [blushing]: "只说给一个人听的低声话"
//   [秀兰] [thought] [smirk]: 心里话
//   [秀兰] [action] [neutral]: 角色的动作描写
// 这些整行必须原样保留（先换成占位符再处理指令标签），否则 [whisper: 林凡] 会被当成 [whisper: …] 指令吃掉。
// 说话人名字也兼容不带方括号 / 包着 Markdown 粗体的写法（模型经常写成 `王秀兰 [main] [smug]: …`），
// 否则这条台词会被当成普通旁白，[main] [smug] 就会裸露到聊天正文里。
const SPEAKER_LINE_RE = /^\s*(?:[[［【]\s*([^\[\]［］【】\n]+?)\s*[\]］】]|([^\s\[\]［］【】:：]{1,24}))\s*(?:[:：]\s*)?[[［【]\s*(main|side|extra|action|thought|whisper\s*[:：][^\[\]［］【】\n]*)\s*[\]］】]\s*(?:[[［【]\s*([^\[\]［］【】\n]+?)\s*[\]］】]\s*)?[:：]\s*(\S.*)$/i;

// 聊天正文里不显示英文表情名，翻成中文放在名字后的括号里
const SPEAKER_EXPR_ZH = {
    neutral: '平静', happy: '开心', sad: '难过', angry: '生气', surprised: '惊讶', scared: '害怕',
    disgusted: '嫌弃', thinking: '思考', laughing: '笑', crying: '哭', blushing: '脸红', smirk: '坏笑',
    embarrassed: '害羞', determined: '坚定', confused: '困惑', sleepy: '困倦', shy: '羞涩', nervous: '紧张',
    smug: '得意', tender: '温柔', aroused: '动情', love: '倾心', fear: '恐惧', excited: '兴奋',
};

function speakerExprZh(expr) {
    const e = String(expr || '').trim();
    if (!e) return '';
    return SPEAKER_EXPR_ZH[e.toLowerCase()] || e;
}

function stripOuterQuotes(s) {
    const t = String(s || '').trim();
    const m = /^(["'“”「『])([\s\S]*)(["'“”」』])$/.exec(t);
    return m && m[2].trim() ? m[2].trim() : t;
}

// 模型有时会沿用聊天里的干净格式写成 `王秀兰: …` / `王秀兰（气音）: …`。
// 只在名字确实是当前角色表 / 队伍 / 群成员里的角色时，才当作台词行，避免把普通叙述误判成说话人。
const PLAIN_SPEAKER_LINE_RE = /^\s*(?:\*{1,2})?([^\s:：\[\]【】*（）()]{1,24})(?:\s*[（(]([^）)]{1,16})[）)])?\s*(?:\*{1,2})?\s*[:：]\s*(\S.*)$/;

function knownSpeakerNames(state) {
    const names = new Set();
    const add = (n) => {
        const v = String(n || '').trim();
        if (v) names.add(v);
    };
    for (const c of ((state && state.hud && state.hud.chars) || [])) add(c && c.name);
    for (const m of ((state && state.roster && state.roster.members) || [])) add(m && m.name);
    for (const p of ((state && state.party) || [])) add(p && p.name);
    add('');
    names.delete(String((state && state.playerName) || '').trim());
    for (const skip of ['旁白', '你', '我', '玩家']) names.delete(skip);
    return names;
}

function parseSpeakerLine(line, knownNames) {
    const raw = String(line || '');
    const normalized = raw.replace(/^\s*\*{1,2}\s*([^*\n]{1,24}?)\s*\*{1,2}\s*/, '$1 ');
    const m = SPEAKER_LINE_RE.exec(normalized);
    if (m) {
        const name = String(m[1] || m[2] || '').trim();
        if (!name || name.length > 40) return null;
        // 方括号里像 `widget: …` / `skill_check: …` 这样的指令标签不是说话人
        if (/^[A-Za-z_][\w-]*\s*[:：=]/.test(name)) return null;
        const typeRaw = String(m[3] || '').toLowerCase().replace(/\s+/g, '');
        const isWhisper = typeRaw.startsWith('whisper');
        let target = '';
        if (isWhisper) {
            const t = /whisper\s*[:：]\s*(.*)$/.exec(typeRaw);
            target = t ? t[1].trim() : '';
        }
        // 三个括号时第三槽是表情；两个括号时没有表情
        return {
            raw,
            name: name.slice(0, 40),
            type: isWhisper ? 'whisper' : typeRaw,
            whisperTarget: target.slice(0, 40),
            expression: String(m[4] || '').trim().slice(0, 40),
            content: m[5],
        };
    }
    const pm = PLAIN_SPEAKER_LINE_RE.exec(normalized);
    if (!pm) return null;
    const plainName = String(pm[1] || '').trim();
    if (!plainName || plainName.length > 40 || !knownNames || !knownNames.has(plainName)) return null;
    if (/^[A-Za-z_][\w-]*$/.test(plainName)) return null;
    const expr = String(pm[2] || '').trim();
    return {
        raw,
        name: plainName.slice(0, 40),
        type: 'main',
        whisperTarget: '',
        expression: expr ? expr.slice(0, 40) : '',
        content: pm[3],
    };
}

// 给前端全屏叙述界面 / 表情切换用的标准台词行源文本
function speakerLineCanonical(sp) {
    const type = sp.type === 'whisper'
        ? `whisper: ${sp.whisperTarget || ''}`
        : (sp.type === 'extra' ? 'side' : sp.type);
    const expr = sp.expression ? ` [${sp.expression}]` : '';
    return `[${sp.name}] [${type}]${expr}: ${sp.content}`;
}

// 普通聊天正文显示用的干净台词行：不出现任何 [main] / [smug] 之类标签
function speakerLineVisible(sp) {
    const who = sp.name;
    const z = speakerExprZh(sp.expression) || String(sp.expressionLabel || '').trim();
    const expr = z ? `（${z}）` : '';
    const content = String(sp.content || '').trim();
    if (sp.type === 'thought') return `${who}${expr}（心想）：${content}`;
    if (sp.type === 'action') return `${who}${expr}：${content}`;
    if (sp.type === 'whisper') return `${who}${expr}（低声对 ${sp.whisperTarget || '某人'}）：“${stripOuterQuotes(content)}”`;
    if (sp.type === 'side') return `${who}${expr}（插话）：“${stripOuterQuotes(content)}”`;
    return `${who}${expr}：“${stripOuterQuotes(content)}”`;
}

/**
 * Process one completed turn: replace inline [[roll:]] placeholders, execute every known [tag:]
 * deterministically, strip execution tags from visible prose, return cards/effects/state.
 */
function processTurn(state, text, options = {}) {
    const input = String(text || '');
    const result = {
        text: input,
        cards: [],
        effects: [],
        choices: [],
        qte: null,
        scene: {},
        private: [],
        errors: [],
        tagsSeen: [],
    };
    const before = JSON.stringify({ world: state.world, active: state.active, party: state.party, inventory: state.inventory, clocks: state.clocks, journal: state.journal, hud: state.hud });

    // 1. Inline placeholders are resolved with fresh secure dice.
    result.text = result.text.replace(PLACEHOLDER_RE, (_m, expr) => {
        const rolled = dice.rollExpression(expr.trim());
        if (!rolled) return _m;
        const card = makeCard('dice', '内联掷骰', `[[roll: ${expr.trim()}]] → **${rolled.total}**`, rolled);
        result.cards.push(card);
        addLog(state, 'dice', card.text, rolled);
        return String(rolled.total);
    });

    // 1.5 原版台词行整行保护：换成占位符，避免 [whisper: 目标] 之类的槽位被指令标签解析掉
    const speakerLines = [];
    const knownNames = knownSpeakerNames(state);
    const lockedSpeaker = String((options && options.lockedSpeaker) || '').trim();
    const playerName = String((state && state.playerName) || '').trim();
    result.lockedSpeaker = lockedSpeaker;
    result.text = result.text.split(/\r?\n/).map(line => {
        const sp = parseSpeakerLine(line, knownNames);
        if (!sp) return line;
        // 本拍锁定了唯一接话 / 行动对象时，模型硬写出来的其他角色台词行直接丢弃。
        if (lockedSpeaker && sp.name !== lockedSpeaker && sp.name !== playerName) return '';
        speakerLines.push(sp);
        return `@@MARI_SL_${speakerLines.length - 1}@@`;
    }).join('\n');

    // 2. Execute bracketed tags in order, then remove all executed tags from visible prose.
    result.text = result.text.replace(/\[emote\s+([^\]]+)\]/gi, '[emote: $1]');
    const execCtx = { seed: options.seed == null ? null : Number(options.seed), cursor: Number(options.cursor) || 0 };
    result.text = result.text.replace(TAG_RE, (full, name, raw) => {
        const tag = String(name || '').toLowerCase();
        if (!KNOWN_TAGS.has(tag)) return full;
        result.tagsSeen.push(tag);
        try {
            executeTag(state, tag, raw, execCtx, result);
        } catch (err) {
            result.errors.push(`${tag}: ${err.message}`);
        }
        return '';
    });
    result.nextCursor = execCtx.cursor;

    // 3. Clean up excessive whitespace left by removed tags.
    result.text = result.text.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
    // 3.1 模型写残的标签 / 未知标签 / 命令行（不依赖标签名，按指令形状兜底清理，并尽量把选项捞回来）
    result.text = stripMalformedDirectives(result.text, result);
    // 3.5 还原台词行：普通聊天正文用干净格式（不带 [main]/[smug] 标签），
    // 同时另存一份标准标签源文本 stageText，专供全屏叙述界面分段与舞台表情使用。
    if (speakerLines.length) {
        // stageText：标准台词行保留标签（供全屏分段/表情），其余写残的标签行也清理干净
        result.stageText = result.text.split('\n').map(line => {
            const ph = /^\s*@@MARI_SL_(\d+)@@\s*$/.exec(line);
            if (ph) {
                const sp = speakerLines[Number(ph[1])];
                return sp ? speakerLineCanonical(sp) : '';
            }
            return line
                .replace(/[[【]\s*(?:main|side|extra|action|thought|whisper\s*[:：][^\]】\n]*)\s*[\]】]\s*/gi, '')
                .replace(/[[【]\s*(?:neutral|happy|sad|angry|surprised|scared|disgusted|thinking|laughing|crying|blushing|smirk|embarrassed|determined|confused|sleepy|shy|nervous|smug|tender|aroused|love|fear|excited)\s*[\]】]\s*/gi, '');
        }).join('\n').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
        result.text = result.text.replace(/@@MARI_SL_(\d+)@@/g, (_m, i) => {
            const sp = speakerLines[Number(i)];
            if (!sp) return '';
            if (sp.expression) {
                try { setSpriteExpression(state, sp.name, sp.expression, result); } catch (err) { result.errors.push(`speaker: ${err.message}`); }
            }
            return speakerLineVisible(sp);
        });
        result.speakerLines = speakerLines.map(s => ({ name: s.name, type: s.type, whisperTarget: s.whisperTarget, expression: s.expression }));
        result.tagsSeen.push('speaker_line');
    }
    // 3.6 兜底：模型偶尔把台词行写残（例如 [main] 写在句中），也不让说话人类型/表情标签露进可见正文。
    result.text = result.text
        .replace(/[[【]\s*(?:main|side|extra|action|thought|whisper\s*[:：][^\]】\n]*)\s*[\]】]\s*/gi, '')
        .replace(/[[【]\s*(?:neutral|happy|sad|angry|surprised|scared|disgusted|thinking|laughing|crying|blushing|smirk|embarrassed|determined|confused|sleepy|shy|nervous|smug|tender|aroused|love|fear|excited)\s*[\]】]\s*/gi, '')
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    // 4. 把本回合真正掷出的骰子写进正文末尾（对齐原版「掷骰卡片」）：玩家在聊天里直接看到骰面与成败。
    const diceCards = (result.cards || []).filter(c => c && c.type === 'dice' && c.text);
    if (diceCards.length) {
        const block = diceCards.map(c => `> 🎲 ${c.text}`).join('\n');
        result.text = result.text ? `${result.text}\n\n${block}` : block;
    }
    state.active.turnNumber = (Number(state.active.turnNumber) || 0) + 1;
    state.active.playerMoved = false;
    // [next:] 只授权下一拍：本回合回复没再指定就清空，下一拍回到主主持。
    if (!result.nextSpeaker && state.active) state.active.nextSpeaker = '';
    if (state.director && state.director.pushStory) {
        state.director.pushStory = null;
        addLog(state, 'director', '已消耗一次「推动剧情」');
    }
    if (state.director && state.director.secretPlot && state.director.secretPlot.enabled) {
        state.director.secretPlot.turnsSinceUpdate = (Number(state.director.secretPlot.turnsSinceUpdate) || 0) + 1;
    }
    result.stateChanged = JSON.stringify({ world: state.world, active: state.active, party: state.party, inventory: state.inventory, clocks: state.clocks, journal: state.journal, hud: state.hud }) !== before;
    result.state = state;
    return result;
}

module.exports = {
    TAG_RE,
    PLACEHOLDER_RE,
    KNOWN_TAGS,
    parseParams,
    parseCommaParams,
    looseParams,
    parseAlternatives,
    questList,
    processTurn,
};
});

__def("engine/template.js", function (module, exports, require, __dirname, Buffer) {
'use strict';

// 新聊天继承同群组最近一份设置的逻辑（/roster/sync 使用）
const fs = require('node:fs');
const path = require('node:path');
const stateUtil = require('./state');
const rulesets = require('./rulesets');
const { modeLabel } = require('./report');

// 新建聊天（同一群聊里点“新聊天”）会得到全新的 chatId，之前没有 Marinara 状态。
// 这时从同一群聊最近一份有世界设置的状态里继承模式 / 世界 / 玩家名 / 规则集 / 队伍（进度清零）。
function findTemplateState(groupName, groupId, excludeChatId) {
    let best = null;
    let bestTime = 0;
    const dir = stateUtil.DATA_DIR;
    let files = [];
    try { files = fs.readdirSync(dir).filter(f => f.endsWith('.json')); } catch (_) { return null; }
    for (const file of files) {
        let raw;
        try { raw = JSON.parse(fs.readFileSync(require('node:path').join(dir, file), 'utf8')); } catch (_) { continue; }
        const roster = raw && raw.roster || {};
        if (!raw || raw.chatId === excludeChatId) continue;
        if (!roster.isGroup) continue;
        if (groupId && roster.groupId && String(roster.groupId) !== String(groupId)) continue;
        if (groupName && (roster.groupName || '') !== groupName) continue;
        if (!raw.world || (!raw.world.name && !raw.world.overview)) continue;
        if (raw.mode !== 'game' && raw.mode !== 'roleplay') continue;
        const t = Date.parse(raw.updatedAt || raw.createdAt || 0) || 0;
        if (t >= bestTime) { best = raw; bestTime = t; }
    }
    return best;
}

function applyTemplateState(state, donor) {
    state.mode = donor.mode === 'game' || donor.mode === 'roleplay' ? donor.mode : state.mode;
    state.world = JSON.parse(JSON.stringify(donor.world || state.world));
    if (state.world.storyScript) state.world.storyScript = { flags: {}, events: [], quests: [] };
    state.playerName = donor.playerName || state.playerName;
    state.playerIsParty = !!donor.playerIsParty;
    state.gmMode = donor.gmMode || state.gmMode;
    state.gmCharacterName = donor.gmCharacterName || '';
    state.gmPrompt = donor.gmPrompt || '';
    state.gmInstructions = donor.gmInstructions || '';
    if (donor.ruleset && donor.ruleset.id) {
        state.ruleset = JSON.parse(JSON.stringify(donor.ruleset));
        if (state.ruleset.id === rulesets.DEFAULT_RULESET.id) {
            state.ruleset.name = rulesets.DEFAULT_RULESET.name;
            state.ruleset.definition = rulesets.DEFAULT_RULESET;
        }
    }
    const rosterMembers = ((state.roster && state.roster.members) || []).map(m => m.name);
    const donorMembers = (donor.party || []).map(p => p.name).filter(Boolean);
    const names = donorMembers.length ? donorMembers : rosterMembers;
    state.party = names.map(name => ({ name, characterId: '', sheet: {}, live: {}, notes: '' }));
    if (state.stage && donor.stage) state.stage.background = donor.stage.background || state.stage.background;
    const rs = rulesets.getRuleset(state);
    for (const m of state.party) rulesets.ensureSheet(state, m.name, rs);
    stateUtil.addLog(state, 'world', `新聊天继承上次设置：世界「${state.world.name || '未命名'}」· ${modeLabel(state.mode)}模式`);
}

module.exports = { findTemplateState, applyTemplateState };
});

__def("engine/turn-policy.js", function (module, exports, require, __dirname, Buffer) {
'use strict';

// 扮演模式回合策略（纯函数 + 显式状态写入，前后端与本地引擎打包共用）：
// 1. 程序锁定本拍唯一发言角色（玩家点名优先，其次手动指定，否则在清醒在场角色里轮转）；
// 2. 玩家明确说出的「XX 睡着了 / XX 离开了 / XX 醒了 / XX 回来了」事实优先于模型上一拍预告；
// 3. 以指定角色视角重写历史角色归属，杜绝「该王秀兰回、王建国乱入」。

const presets = require('./prompt-presets');

function normName(v) {
    return String(v || '').trim();
}

// 生成角色名别名（全名 + 长度 ≥ 2 的去姓短名），避免歧义短名误匹配
function aliasListFor(name, allNames) {
    const full = normName(name);
    const out = new Set();
    if (full) out.add(full);
    if (full.length >= 3) {
        const short = full.slice(-2);
        const conflicts = allNames.some(other => other !== full && normName(other).endsWith(short));
        if (!conflicts) out.add(short);
    }
    return Array.from(out).sort((a, b) => b.length - a.length);
}

function playerAliases(state) {
    const set = new Set();
    if (state && state.playerName) set.add(normName(state.playerName));
    try {
        const userName = state && state.userName;
        if (userName) set.add(normName(userName));
    } catch (_) { /* ignore */ }
    return set;
}

function collectCandidateNames(state, history) {
    const names = new Set();
    const push = (v) => { const n = normName(v); if (n) names.add(n); };
    if (state && state.roster && Array.isArray(state.roster.members)) {
        for (const m of state.roster.members) push(m && m.name);
    }
    if (state && state.hud && Array.isArray(state.hud.chars)) {
        for (const c of state.hud.chars) push(c && c.name);
    }
    if (state && Array.isArray(state.party)) for (const p of state.party) push(p && p.name);
    // 玩家消息的发言者名字排除掉；同时排除明显的旁白 / 主持人 / 系统名
    const nonChar = new Set(['旁白', '主持人', '系统', 'GM', 'gm', '旁白君']);
    const userNames = new Set();
    if (Array.isArray(history)) {
        for (const m of history) {
            if (m && (m.is_user || String(m.role || '').toLowerCase() === 'user')) {
                const n = normName(m.name);
                if (n) userNames.add(n);
            }
        }
    }
    const pNames = playerAliases(state);
    const clean = Array.from(names).filter(n => !nonChar.has(n) && !userNames.has(n) && !pNames.has(n));
    // 若 hud.chars / npcs 混进了非参演 NPC 而 roster 有明确名单，单聊时以 roster + hud.chars 合并为准（不强行裁掉 NPC，保留创意角色）
    return clean;
}

function findMentionInText(text, name, allNames) {
    const aliases = aliasListFor(name, allNames);
    for (const a of aliases) {
        const idx = String(text || '').lastIndexOf(a);
        if (idx >= 0) return idx + a.length;
    }
    return -1;
}

// 从玩家文本中抽取「谁睡着/谁离开/谁醒/谁回来」的显式事实
function extractPresenceFacts(text, candidates, playerName) {
    const src = String(text || '');
    if (!src.trim()) return {};
    const facts = {};
    const clauses = src.split(/[，。；;！!？?\n]+/).map(s => s.trim()).filter(Boolean);
    let lastMentioned = '';
    for (const clause of clauses) {
        // 找出本句里每个角色名的出现位置（取最后一次出现的位置作为「主语后谓语」起点）
        const pos = [];
        for (const name of candidates) {
            let best = -1;
            for (const alias of aliasListFor(name, candidates)) {
                const p = clause.lastIndexOf(alias);
                if (p >= 0) best = Math.max(best, p + alias.length);
            }
            if (best >= 0) pos.push({ name, end: best });
        }
        pos.sort((a, b) => a.end - b.end);
        let segments = pos.map((p, i) => ({
            name: p.name,
            text: clause.slice(p.end, i + 1 < pos.length ? pos[i + 1].end - 2 : clause.length),
        }));
        // 如果分句没有明确角色名，但出现了代词「他睡着了 / 她走了 / 他不在」等，绑定到上一分句最后提到的角色
        if (!segments.length && lastMentioned && /(他|她|TA|ta)/.test(clause) && /(睡着|睡了|睡了|走了|离开|不在|醒|回来)/.test(clause)) {
            // 只有代词后面紧跟状态词、或代词前没人名时才套用（简单保护：分句以代词/「叫」开头，或长度较短）
            if (/^(他|她|TA|ta|叫|让|把)/.test(clause) || clause.length <= 10) {
                segments = [{ name: lastMentioned, text: clause }];
            }
        }
        for (const s of segments) {
            const seg = s.text;
            const f = {};
            if (/(睡着|睡了|入睡|熟睡|睡熟|鼾声|呼呼大睡)/.test(seg) && !/(没睡|没睡着|未睡|装睡|假睡|难睡|失眠|睡不着|没有睡)/.test(seg)) {
                f.asleep = true;
            }
            if (/(醒了|醒来|睡醒|醒转|叫醒|吵醒|叫醒了|弄醒)/.test(seg) && !/(没醒|没叫醒|未醒|叫不醒)/.test(seg)) {
                f.asleep = false;
            }
            if (/(离开|走了|出门了|出去了|不在家|不在场|不在屋里|不在这|没来|躲起来)/.test(seg) && !/(没走|没有走|没离开|未离开)/.test(seg)) {
                f.present = false;
            }
            if (/^(回了|回来了|来了|到场|出现了|进屋了)/.test(seg) || /(已经回来|赶回来|回到了)/.test(seg)) {
                f.present = true;
            }
            if (Object.keys(f).length) {
                f.evidence = clause.slice(0, 60);
                facts[s.name] = Object.assign({}, facts[s.name] || {}, f);
            }
        }
        if (pos.length) lastMentioned = pos[pos.length - 1].name;
    }
    void playerName;
    return facts;
}

function isBlockedFromSpeaking(state, name) {
    const facts = (state && state.presenceFacts) || {};
    const f = facts[name];
    if (f) {
        if (f.asleep === true) return '睡着了';
        if (f.present === false) return '不在场 / 已离开';
    }
    const c = state && state.hud && Array.isArray(state.hud.chars) ? state.hud.chars.find(x => x && x.name === name) : null;
    if (c) {
        if (c.asleep === true) return '睡着了';
        if (c.present === false) return '不在场 / 已离开';
    }
    return '';
}

function applyPresenceFactsToState(state, facts) {
    if (!state || !facts || typeof facts !== 'object') return [];
    if (!state.presenceFacts || typeof state.presenceFacts !== 'object') state.presenceFacts = {};
    if (!Array.isArray(state.hud.chars)) state.hud.chars = [];
    const changed = [];
    for (const [name, f] of Object.entries(facts)) {
        if (!name || !f || typeof f !== 'object') continue;
        const prev = state.presenceFacts[name] || {};
        const next = Object.assign({}, prev);
        if (f.asleep === true || f.asleep === false) next.asleep = f.asleep;
        if (f.present === true || f.present === false) next.present = f.present;
        if (next.asleep === true) next.present = true; // 睡着的在家/在场，只是不能醒来行动（除非玩家指定）
        next.evidence = String(f.evidence || prev.evidence || '').slice(0, 120);
        next.updatedAt = new Date().toISOString();
        state.presenceFacts[name] = next;
        // 同步到 HUD 角色追踪，使地图与感知卡一致
        let c = state.hud.chars.find(x => x && x.name === name);
        if (!c) {
            c = { name, location: '', mood: '', outfit: '', present: true, note: '' };
            state.hud.chars.push(c);
        }
        if (typeof next.asleep === 'boolean') c.asleep = next.asleep;
        if (typeof next.present === 'boolean') c.present = next.present;
        changed.push(name);
    }
    return changed;
}

function resolveNextSpeaker(state, opts = {}) {
    const history = Array.isArray(opts.history) ? opts.history : [];
    const candidates = collectCandidateNames(state, history);
    const allKnown = Array.from(new Set([...candidates, ...Object.keys((state && state.presenceFacts) || {})])).filter(Boolean);
    const blocked = [];
    const available = [];
    for (const name of allKnown) {
        const why = isBlockedFromSpeaking(state, name);
        if (why) blocked.push({ name, reason: why });
        else available.push(name);
    }
    // 候选顺序稳定：优先按 roster / candidates 的出场顺序，而不是 presenceFacts 键顺序
    const orderedAvailable = [
        ...candidates.filter(n => available.includes(n)),
        ...available.filter(n => !candidates.includes(n)),
    ];

    let speaker = '';
    let reason = '';
    const preferred = normName(opts.preferredName);
    const lastUserText = String(opts.lastUserText || '');

    // 1) 玩家最新话里明确点名（@名字 或 句中叫名字）
    if (lastUserText) {
        const atMatch = lastUserText.match(/@([^\s@，。；;！!？?]+)/);
        if (atMatch) {
            const hit = orderedAvailable.find(n => aliasListFor(n, allKnown).some(a => atMatch[1].includes(a) || a.includes(atMatch[1])));
            if (hit) { speaker = hit; reason = '玩家 @ 点名'; }
        }
        if (!speaker) {
            let best = null;
            for (const n of orderedAvailable) {
                const endIdx = findMentionInText(lastUserText, n, allKnown);
                if (endIdx >= 0) {
                    const tail = lastUserText.slice(endIdx, endIdx + 8);
                    const directAddress = /^(你|说|呢|在吗|别|快|来|怎么|干什么|干嘛|喂)/.test(tail) ? 2 : 1;
                    const score = endIdx + directAddress * 10000; // 点名称呼（名字+你/说/呢）权重最高，否则取最后提到的
                    if (!best || score > best.score) best = { name: n, score };
                }
            }
            if (best) { speaker = best.name; reason = '玩家提到该角色'; }
        }
        // 玩家点名了一个正睡着的人但没说要叫醒他：提示并锁给其他在场的人？不——尊重玩家锁定，但由前端提示；这里仍按程序优先级只从可行动里选。
    }

    // 2) 手动指定（界面下拉框 / 参数传入）
    if (!speaker && preferred && orderedAvailable.includes(preferred)) {
        speaker = preferred;
        reason = '指定发言角色';
    }

    // 3) 自动轮转（上次发言者后面一位在场清醒角色）
    if (!speaker && orderedAvailable.length) {
        let lastSpeaker = '';
        for (let i = history.length - 1; i >= 0; i--) {
            const m = history[i];
            if (!m || m.is_user || m.is_system) continue;
            const role = String(m.role || '').toLowerCase();
            if (role === 'assistant' || role === '') {
                const nm = normName(m.name || (m.content && typeof m.content === 'string' ? '' : ''));
                if (nm && orderedAvailable.includes(nm)) { lastSpeaker = nm; break; }
            }
        }
        if (lastSpeaker) {
            const idx = orderedAvailable.indexOf(lastSpeaker);
            speaker = orderedAvailable[(idx + 1) % orderedAvailable.length];
            reason = '按在场顺序轮换';
        } else {
            speaker = orderedAvailable[0];
            reason = '首位在场角色';
        }
    }

    return { speaker, reason, available: orderedAvailable, blocked };
}

function buildSpeakerLockBlock(speaker, blocked, userName) {
    const forbidden = Array.isArray(blocked) && blocked.length
        ? blocked.map(b => `${b.name}（${b.reason}）`).join('、')
        : '无（其余参演角色均在场清醒，但本拍只准当前锁定角色说话，其他角色也不要插嘴接话）';
    // 其他在场未锁定的角色也不能本拍接话——在模板里已写明「只准唯一锁定角色」，forbidden 再单独强调睡着/不在场者
    return presets.tpl('roleplaySpeakerLock', {
        speaker,
        user: userName || '玩家',
        forbidden,
    });
}

// 把过滤后的聊天历史改写为「以 speaker 为唯一 assistant 视角」的对话序列
function rewriteHistoryForSpeaker(history, speaker, playerName) {
    if (!Array.isArray(history)) return undefined;
    const out = [];
    const pName = playerName || '玩家';
    for (const m of history) {
        if (!m) continue;
        const role = String(m.role || '').toLowerCase();
        const content = String(m.content ?? m.mes ?? '').trim();
        if (!content) continue;
        if (role === 'system' || m.is_system) {
            out.push({ role: 'system', content });
            continue;
        }
        if (m.is_user || role === 'user') {
            const nm = String(m.name || '').trim();
            const prefix = nm && nm !== pName && nm !== 'user' ? `【${nm}】` : `【${pName}】`;
            out.push({ role: 'user', name: nm || undefined, content: content.startsWith('【') ? content : `${prefix}${content}` });
            continue;
        }
        // assistant（其他角色 / 旁白）
        const metaNm = (m.extra && (m.extra.mariCharacter || (m.extra.mariTurn && m.extra.mariTurn.speaker))) || '';
        const nm = String(metaNm || m.name || '').trim();
        const effective = nm;
        if (effective === speaker || nm === speaker) {
            out.push({ role: 'assistant', name: speaker, content });
        } else {
            out.push({ role: 'user', content: `【${nm || '场景旁白'}】${content}` });
        }
    }
    return out;
}

module.exports = {
    aliasListFor,
    collectCandidateNames,
    extractPresenceFacts,
    applyPresenceFactsToState,
    isBlockedFromSpeaking,
    resolveNextSpeaker,
    buildSpeakerLockBlock,
    rewriteHistoryForSpeaker,
};
});

__def("engine/widget-spec.js", function (module, exports, require, __dirname, Buffer) {
'use strict';

// 自动生成，请勿手改：由 yanyuantai 扩展 build/build-widget-spec.mjs 生成。
// 源头：src/widgets/definitions.js（npm run build 时同步，或直接运行 node build/build-widget-spec.mjs）。
module.exports = {
    "version": 1,
    "types": [
        {
            "type": "stat_block",
            "kind": "stat_block",
            "order": 10,
            "icon": "📊",
            "label": "📊 数值块（一行行名字 + 数值，如 好感 50 / 欲望 30）",
            "prompt": "记录角色核心数值（好感 / 欲望 / 状态等）：剧情里关系或状态发生变化时，用控件的更新指令写回新值，并在叙事里表现出数值变化带来的态度差异。",
            "pinned": false,
            "custom": false,
            "defaults": {
                "stats": [
                    {
                        "name": "数值",
                        "value": 50
                    }
                ],
                "valueHints": {}
            },
            "worldgen": "config = { stats: [{ name: 字符串, value: 字符串|数字 }] }"
        },
        {
            "type": "progress_bar",
            "kind": "meter",
            "order": 20,
            "icon": "▰",
            "label": "▰ 进度条（当前值 / 上限）",
            "prompt": "核心进度条：剧情里的行动与后果会推进或拖慢它；接近上限 / 下限时在叙事里写出相应的机会或压力。",
            "pinned": false,
            "custom": false,
            "defaults": {
                "value": 50,
                "max": 100,
                "dangerBelow": null,
                "milestones": []
            },
            "worldgen": "config = { startingValue: 数字, value: 数字, max: 数字 }"
        },
        {
            "type": "gauge",
            "kind": "meter",
            "order": 30,
            "icon": "⚠️",
            "label": "⚠️ 仪表（带危险线，如 风险值）",
            "prompt": "风险 / 状态仪表：每次冒险举动或环境变化后增减数值；接近或越过危险线时本回合必须写出迫近的危机或失控感。",
            "pinned": false,
            "custom": false,
            "defaults": {
                "value": 10,
                "max": 100,
                "dangerBelow": 20,
                "milestones": []
            },
            "worldgen": "config = { startingValue: 数字, value: 数字, max: 数字, dangerBelow?: 数字 }"
        },
        {
            "type": "relationship_meter",
            "kind": "meter",
            "order": 40,
            "icon": "💗",
            "label": "💗 关系条（带阶段里程碑）",
            "prompt": "关系进度条：按互动增减数值；跨过里程碑阶段时让角色态度发生对应的变化，并在描写里体现出来。",
            "pinned": false,
            "custom": false,
            "defaults": {
                "value": 50,
                "max": 100,
                "dangerBelow": null,
                "milestones": [
                    {
                        "at": 0,
                        "label": "陌生"
                    },
                    {
                        "at": 30,
                        "label": "暧昧"
                    },
                    {
                        "at": 70,
                        "label": "亲近"
                    }
                ]
            },
            "worldgen": "config = { startingValue: 数字, value: 数字, max: 数字, milestones?: [{ at: 数字, label: 字符串 }] }"
        },
        {
            "type": "counter",
            "kind": "counter",
            "order": 50,
            "icon": "🔢",
            "label": "🔢 计数器（单个数字）",
            "prompt": "计数器：记录某件可数的事（次数 / 剩余份额等）；每次发生就用控件指令加一或减一，并让剧情反映数量变化。",
            "pinned": false,
            "custom": false,
            "defaults": {
                "count": 0
            },
            "worldgen": "config = { count: 数字 }"
        },
        {
            "type": "timer",
            "kind": "timer",
            "order": 60,
            "icon": "⏳",
            "label": "⏳ 倒计时（可每秒自动走）",
            "prompt": "倒计时：用控件指令开始 / 重置倒计时；归零立刻演对应的后果并决定停下还是重新计时；未归零前用叙事维持紧迫感。",
            "pinned": false,
            "custom": false,
            "defaults": {
                "seconds": 60,
                "running": false
            },
            "worldgen": "config = { seconds: 数字, running: 布尔 }"
        },
        {
            "type": "list",
            "kind": "list",
            "order": 70,
            "icon": "📝",
            "label": "📝 清单（多行条目）",
            "prompt": "线索 / 条目清单：发现新内容时添加简短条目，失效或解决后删除；最多保留 5 条，优先换掉已经用完的旧条目。",
            "pinned": false,
            "custom": false,
            "defaults": {
                "items": []
            },
            "worldgen": "config = { items: 字符串[] }"
        },
        {
            "type": "inventory_grid",
            "kind": "inventory_grid",
            "order": 80,
            "icon": "🎒",
            "label": "🎒 背包（格子 + 分类 + 物品）",
            "prompt": "背包：角色获得、丢失或消耗物品时用控件指令增删；物品要在剧情里实际可用、可丢失。",
            "pinned": false,
            "custom": false,
            "defaults": {
                "slots": 8,
                "categories": [],
                "contents": []
            }
        },
        {
            "type": "homemap",
            "kind": "homemap",
            "order": 90,
            "icon": "🏠",
            "label": "🏠 HUD 家庭户型图（半景：房间 / 遮挡 / 漏字听感 / 随时插入剧情）",
            "prompt": "用 [char: who=\"角色名\", location=\"房间名\"] 标出其他角色所在的房间；用 [time: location=\"房间名\"] 切换玩家当前所在地点（房间名用户型图里的名字，如 客厅 / 父母卧室 / 我的卧室 / 浴室 / 厕所 / 厨房 / 阳台 / 走廊）。每回合人物进出、躲藏、换房间时都要如实更新位置；半景房间（门缝 / 磨砂 / 半开 / 半帘）只写在场角色能听到或看到的细节，听不清的声音用省略和模糊感表现。",
            "pinned": true,
            "custom": false,
            "defaults": {
                "label": "HUD 家庭户型图",
                "icon": "🏠",
                "prompt": "用 [char: who=\"角色名\", location=\"房间名\"] 标出其他角色所在的房间；用 [time: location=\"房间名\"] 切换玩家当前所在地点（房间名用户型图里的名字，如 客厅 / 父母卧室 / 我的卧室 / 浴室 / 厕所 / 厨房 / 阳台 / 走廊）。每回合人物进出、躲藏、换房间时都要如实更新位置；半景房间（门缝 / 磨砂 / 半开 / 半帘）只写在场角色能听到或看到的细节，听不清的声音用省略和模糊感表现。",
                "homeMapConfig": ""
            }
        },
        {
            "type": "nodemap",
            "kind": "nodemap",
            "order": 100,
            "icon": "🗺",
            "label": "🗺 节点地图（当前区域地点节点与连线，可拖到任意位置）",
            "prompt": "用 [map_update: new_location=\"地点名\", connected_to=\"相邻地点\", node_emoji=\"📍\", description=\"一句话\"] 更新/补全当前区域的节点地图（最多 6 个节点，名字尽量短）；玩家移动到新地点时在旁白里写清地点，并把新发现的地点连到已有节点上。",
            "pinned": true,
            "custom": false,
            "defaults": {
                "label": "节点地图",
                "icon": "🗺",
                "prompt": "用 [map_update: new_location=\"地点名\", connected_to=\"相邻地点\", node_emoji=\"📍\", description=\"一句话\"] 更新/补全当前区域的节点地图（最多 6 个节点，名字尽量短）；玩家移动到新地点时在旁白里写清地点，并把新发现的地点连到已有节点上。"
            }
        },
        {
            "type": "rules",
            "kind": "rules",
            "order": 110,
            "icon": "⚡",
            "label": "⚡ 事件规则（阈值触发器：值到阈值 → 选目标 → 移动/窥视/改控件/旁白）",
            "prompt": "事件规则由程序按配置自动执行（值到阈值 → 选目标 → 做动作），不需要用 [widget] 更新这个控件。",
            "pinned": true,
            "custom": false,
            "defaults": {
                "label": "事件规则（阈值触发）",
                "icon": "⚡",
                "position": "hud_right",
                "accent": "#fbbf24",
                "mapWidgetId": "",
                "ruleConfig": "",
                "prompt": "事件规则由程序按配置自动执行（值到阈值 → 选目标 → 做动作），不需要用 [widget] 更新这个控件。"
            }
        },
        {
            "type": "pairstage",
            "kind": "pairstage",
            "order": 120,
            "icon": "🎎",
            "label": "🎎 双人姿势（简易 2D 小人舞台：本地 Canvas 绘制，不加载模型）",
            "prompt": "简易双人姿势舞台：只展示两人当前姿势，由玩家在控件里手动切换，不需要用提示词更新。",
            "pinned": true,
            "custom": false,
            "defaults": {
                "label": "双人姿势",
                "icon": "🎎",
                "position": "hud_left",
                "actorA": "",
                "actorB": "",
                "pose": "standing_holding",
                "poseLabel": "站立拥抱",
                "prompt": "简易双人姿势舞台：只展示两人当前姿势，由玩家在控件里手动切换，不需要用提示词更新。"
            }
        },
        {
            "type": "schedule",
            "kind": "schedule",
            "order": 130,
            "icon": "🕒",
            "label": "🕒 多角色作息 · 动静调度台（24h 时间轴 / 角色轨 / 房间·动作·动静·门状态 / 地图同步 / 阈值触发）",
            "prompt": "【多角色作息 · 动静调度台】\n以下内容由程序计算，是当前场景的硬事实，不要自行改时间、改位置或补写不存在的日程。\n\n当前时间：{{time}}\n回合推进：{{step}}\n当前动静：{{noise}}\n当前在场：{{present}}\n\n角色作息快照：\n{{char_schedules}}\n\n即将触发：\n{{upcoming_events}}\n\n当前位置 / 日程偏差：\n{{deviations}}\n\n写作要求：\n1. 当前时段正在发生的事必须体现在正文里：角色在应在的位置做对应的事；到了切换时间再出场、离场或换房间，不要无故瞬移。\n2. 角色可以临时改变计划，但必须写出原因；改动后的安排视为新的作息，不要嘴上说去厨房、下一段人还在卧室。\n3. 还没到时间的未来日程属于幕后安排，不要提前剧透；只有角色主动说出来或剧情明确揭示时才能让玩家知道。\n4. 动静值和门状态会影响角色听见什么：听不到的角色不能对相关内容作出反应，不能把隔壁的动静当成自己看见的。\n5. 实际位置和日程冲突时，按“偏差”里给出的原因演，不要当作没发生。\n6. 只写剧情正文和角色对话，不要输出时间轴 JSON、控件字段或系统说明。",
            "pinned": false,
            "custom": false,
            "defaults": {
                "label": "多角色作息 · 动静调度台",
                "icon": "🕒",
                "position": "hud_left",
                "accent": "#38bdf8",
                "scheduleConfig": "{\n  \"version\": 1,\n  \"stepMinutes\": 10,\n  \"autoAdvance\": true,\n  \"autoPlace\": true,\n  \"lookaheadMinutes\": 120,\n  \"baselineNoise\": 10,\n  \"mapSource\": \"auto\",\n  \"rooms\": [],\n  \"characters\": [\n    {\n      \"id\": \"char_a\",\n      \"name\": \"角色A\",\n      \"color\": \"#4f8cff\",\n      \"role\": \"主要角色\",\n      \"blocks\": [\n        {\n          \"id\": \"a_sleep\",\n          \"start\": \"00:00\",\n          \"end\": \"06:30\",\n          \"room\": \"主卧\",\n          \"action\": \"睡觉\",\n          \"noise\": 5,\n          \"door\": \"closed\",\n          \"locked\": true,\n          \"note\": \"睡得很沉，闹钟响之前不会主动出门\"\n        },\n        {\n          \"id\": \"a_wash\",\n          \"start\": \"06:30\",\n          \"end\": \"08:00\",\n          \"room\": \"客卫\",\n          \"action\": \"洗漱\",\n          \"noise\": 20,\n          \"door\": \"ajar\",\n          \"locked\": false,\n          \"note\": \"水声、电动牙刷声\"\n        },\n        {\n          \"id\": \"a_morning\",\n          \"start\": \"08:00\",\n          \"end\": \"12:00\",\n          \"room\": \"客厅\",\n          \"action\": \"看早间新闻 / 喝茶\",\n          \"noise\": 30,\n          \"door\": \"open\",\n          \"locked\": false,\n          \"note\": \"电视开着，偶尔自言自语\"\n        },\n        {\n          \"id\": \"a_lunch\",\n          \"start\": \"12:00\",\n          \"end\": \"13:00\",\n          \"room\": \"餐厅\",\n          \"action\": \"吃午饭\",\n          \"noise\": 25,\n          \"door\": \"open\",\n          \"locked\": false,\n          \"note\": \"\"\n        },\n        {\n          \"id\": \"a_afternoon\",\n          \"start\": \"13:00\",\n          \"end\": \"17:00\",\n          \"room\": \"客厅\",\n          \"action\": \"午休 / 看报\",\n          \"noise\": 25,\n          \"door\": \"open\",\n          \"locked\": false,\n          \"note\": \"偶尔起身倒水\"\n        },\n        {\n          \"id\": \"a_cook\",\n          \"start\": \"17:00\",\n          \"end\": \"19:00\",\n          \"room\": \"厨房\",\n          \"action\": \"做晚饭\",\n          \"noise\": 45,\n          \"door\": \"ajar\",\n          \"locked\": false,\n          \"note\": \"抽油烟机、锅铲声\"\n        },\n        {\n          \"id\": \"a_evening\",\n          \"start\": \"19:00\",\n          \"end\": \"22:30\",\n          \"room\": \"客厅\",\n          \"action\": \"看晚间电视\",\n          \"noise\": 30,\n          \"door\": \"open\",\n          \"locked\": false,\n          \"note\": \"\"\n        },\n        {\n          \"id\": \"a_night\",\n          \"start\": \"22:30\",\n          \"end\": \"24:00\",\n          \"room\": \"主卧\",\n          \"action\": \"睡觉\",\n          \"noise\": 5,\n          \"door\": \"closed\",\n          \"locked\": true,\n          \"note\": \"房门反锁\"\n        }\n      ]\n    },\n    {\n      \"id\": \"char_b\",\n      \"name\": \"角色B\",\n      \"color\": \"#ff6f91\",\n      \"role\": \"主要角色\",\n      \"blocks\": [\n        {\n          \"id\": \"b_sleep\",\n          \"start\": \"00:00\",\n          \"end\": \"07:00\",\n          \"room\": \"客房\",\n          \"action\": \"睡觉\",\n          \"noise\": 5,\n          \"door\": \"closed\",\n          \"locked\": false,\n          \"note\": \"\"\n        },\n        {\n          \"id\": \"b_wash\",\n          \"start\": \"07:00\",\n          \"end\": \"08:30\",\n          \"room\": \"主卫\",\n          \"action\": \"洗漱 / 化妆\",\n          \"noise\": 20,\n          \"door\": \"closed\",\n          \"locked\": true,\n          \"note\": \"吹风机声\"\n        },\n        {\n          \"id\": \"b_breakfast\",\n          \"start\": \"08:30\",\n          \"end\": \"09:30\",\n          \"room\": \"餐厅\",\n          \"action\": \"吃早饭\",\n          \"noise\": 20,\n          \"door\": \"open\",\n          \"locked\": false,\n          \"note\": \"\"\n        },\n        {\n          \"id\": \"b_work\",\n          \"start\": \"09:30\",\n          \"end\": \"12:00\",\n          \"room\": \"书房\",\n          \"action\": \"处理工作 / 上网\",\n          \"noise\": 15,\n          \"door\": \"closed\",\n          \"locked\": false,\n          \"note\": \"键盘声，不太注意客厅\"\n        },\n        {\n          \"id\": \"b_lunch\",\n          \"start\": \"12:00\",\n          \"end\": \"13:30\",\n          \"room\": \"餐厅\",\n          \"action\": \"吃午饭\",\n          \"noise\": 25,\n          \"door\": \"open\",\n          \"locked\": false,\n          \"note\": \"\"\n        },\n        {\n          \"id\": \"b_rest\",\n          \"start\": \"13:30\",\n          \"end\": \"16:30\",\n          \"room\": \"客房\",\n          \"action\": \"午睡\",\n          \"noise\": 5,\n          \"door\": \"closed\",\n          \"locked\": false,\n          \"note\": \"\"\n        },\n        {\n          \"id\": \"b_chores\",\n          \"start\": \"16:30\",\n          \"end\": \"19:00\",\n          \"room\": \"客厅\",\n          \"action\": \"收拾屋子 / 看综艺\",\n          \"noise\": 35,\n          \"door\": \"open\",\n          \"locked\": false,\n          \"note\": \"音乐声\"\n        },\n        {\n          \"id\": \"b_dinner\",\n          \"start\": \"19:00\",\n          \"end\": \"20:30\",\n          \"room\": \"餐厅\",\n          \"action\": \"吃晚饭\",\n          \"noise\": 25,\n          \"door\": \"open\",\n          \"locked\": false,\n          \"note\": \"\"\n        },\n        {\n          \"id\": \"b_shower\",\n          \"start\": \"20:30\",\n          \"end\": \"21:30\",\n          \"room\": \"主卫\",\n          \"action\": \"洗澡\",\n          \"noise\": 55,\n          \"door\": \"closed\",\n          \"locked\": true,\n          \"note\": \"持续水声\"\n        },\n        {\n          \"id\": \"b_night\",\n          \"start\": \"21:30\",\n          \"end\": \"24:00\",\n          \"room\": \"客房\",\n          \"action\": \"刷手机 / 准备睡\",\n          \"noise\": 5,\n          \"door\": \"closed\",\n          \"locked\": false,\n          \"note\": \"\"\n        }\n      ]\n    }\n  ]\n}",
                "prompt": "【多角色作息 · 动静调度台】\n以下内容由程序计算，是当前场景的硬事实，不要自行改时间、改位置或补写不存在的日程。\n\n当前时间：{{time}}\n回合推进：{{step}}\n当前动静：{{noise}}\n当前在场：{{present}}\n\n角色作息快照：\n{{char_schedules}}\n\n即将触发：\n{{upcoming_events}}\n\n当前位置 / 日程偏差：\n{{deviations}}\n\n写作要求：\n1. 当前时段正在发生的事必须体现在正文里：角色在应在的位置做对应的事；到了切换时间再出场、离场或换房间，不要无故瞬移。\n2. 角色可以临时改变计划，但必须写出原因；改动后的安排视为新的作息，不要嘴上说去厨房、下一段人还在卧室。\n3. 还没到时间的未来日程属于幕后安排，不要提前剧透；只有角色主动说出来或剧情明确揭示时才能让玩家知道。\n4. 动静值和门状态会影响角色听见什么：听不到的角色不能对相关内容作出反应，不能把隔壁的动静当成自己看见的。\n5. 实际位置和日程冲突时，按“偏差”里给出的原因演，不要当作没发生。\n6. 只写剧情正文和角色对话，不要输出时间轴 JSON、控件字段或系统说明。",
                "sendTriggers": [
                    {
                        "id": "sched_noise_peak",
                        "field": "noise",
                        "op": ">=",
                        "value": 55,
                        "enabled": true,
                        "auto": true,
                        "prompt": "【作息调度台 · 动静阈值】{{widgetLabel}} 的当前动静峰值到了 {{value}}（阈值 {{threshold}}）。本轮必须让附近角色对这个动静做出与位置相符的反应：听见的人可以停下手里的动作、皱眉、朝声源看或问一句；隔着关门的角色只能觉得「隐约有声音」，不能知道具体发生了什么。"
                    }
                ],
                "thresholds": [
                    {
                        "id": "sched_noise_peak",
                        "field": "noise",
                        "op": ">=",
                        "value": 55,
                        "enabled": true,
                        "auto": true,
                        "prompt": "【作息调度台 · 动静阈值】{{widgetLabel}} 的当前动静峰值到了 {{value}}（阈值 {{threshold}}）。本轮必须让附近角色对这个动静做出与位置相符的反应：听见的人可以停下手里的动作、皱眉、朝声源看或问一句；隔着关门的角色只能觉得「隐约有声音」，不能知道具体发生了什么。"
                    }
                ]
            }
        },
        {
            "type": "hub",
            "kind": "custom",
            "order": 140,
            "icon": "💬",
            "label": "💬 秘语 Hub（亲密档案 / 情景卡 / 意图短语 / 高光回顾）",
            "prompt": "秘语 Hub 控件：维护角色亲密档案 / 情景卡 / 意图短语 / 高光回顾，并按可编辑的档案协议让模型在回复末尾回报阶段与数值变化。控件存在即启用；详细协议与开关在控件的编辑框里改。",
            "pinned": false,
            "custom": true,
            "defaults": {
                "label": "秘语 Hub",
                "icon": "💬",
                "position": "hud_right",
                "accent": "#f472b6",
                "prompt": "秘语 Hub 控件：维护角色亲密档案 / 情景卡 / 意图短语 / 高光回顾，并按可编辑的档案协议让模型在回复末尾回报阶段与数值变化。控件存在即启用；详细协议与开关在控件的编辑框里改。",
                "custom": true,
                "kind": "custom",
                "config": {}
            }
        },
        {
            "type": "host_director",
            "kind": "custom",
            "order": 145,
            "icon": "🎬",
            "label": "🎬 下一拍调度（多主持人 / 谁接话）",
            "prompt": "下一拍调度控件：记录主主持与配角主持，并让模型结合当前剧情与插件信息判断下一拍由谁接话 / 哪个角色行动。存在即启用，可在控件编辑框里开关主持控制与修改提示词。",
            "pinned": false,
            "custom": true,
            "defaults": {
                "label": "下一拍调度",
                "icon": "🎬",
                "position": "hud_left",
                "accent": "#f59e0b",
                "prompt": "下一拍调度控件：记录主主持与配角主持，并让模型结合当前剧情与插件信息判断下一拍由谁接话 / 哪个角色行动。存在即启用，可在控件编辑框里开关主持控制与修改提示词。",
                "custom": true,
                "kind": "custom",
                "config": {
                    "hostControl": true,
                    "mainHostName": "主主持",
                    "mainHostPrompt": "",
                    "supportHostName": "配角主持",
                    "supportHostPrompt": "",
                    "supportScope": "",
                    "supportDynamic": true,
                    "supportChatContext": true,
                    "supportChatMaxChars": 1200,
                    "supportChatActors": 4,
                    "lockPrompt": "",
                    "nextPrompt": "结合当前剧情、在场角色、控件状态与事件触发信息，判断下一拍由谁接话 / 谁行动。回合结尾单独写一个 [next: 角色名] 标签（只写一个名字，不要写解释）；如果下一拍属于配角范围，就写该配角名，由配角主持接话；否则写主要角色或留空，由主主持接话。"
                }
            }
        },
        {
            "type": "ntr_sim",
            "kind": "custom",
            "order": 150,
            "icon": "👁",
            "label": "👁 NTR 模拟（视角记录 / 声音传播 / 遮挡地图 / 上下文检查器）",
            "prompt": "NTR 模拟控件：按当前视角过滤发给模型的历史（听清 / 漏字 / 只听到动静 / 完全没感知），注入可编辑的前置规则，并在模型回复后解析结构化标签更新记录、声音传播、忍耐 / 克制 / 起疑与遮挡地图舞台。控件存在即启用；详细规则与阈值在控件的编辑框里改。",
            "pinned": false,
            "custom": true,
            "defaults": {
                "label": "NTR 模拟",
                "icon": "👁",
                "position": "hud_right",
                "accent": "#a855f7",
                "prompt": "NTR 模拟控件：按当前视角过滤发给模型的历史（听清 / 漏字 / 只听到动静 / 完全没感知），注入可编辑的前置规则，并在模型回复后解析结构化标签更新记录、声音传播、忍耐 / 克制 / 起疑与遮挡地图舞台。控件存在即启用；详细规则与阈值在控件的编辑框里改。",
                "custom": true,
                "kind": "custom",
                "config": {}
            }
        }
    ]
};
});

__def("engine/widget-tree.js", function (module, exports, require, __dirname, Buffer) {
'use strict';

// HUD 控件父子归属（与扩展 src/domains/widget-tree.js 同逻辑，CommonJS 版）：
// parentId 只表示「所属父控件」；业务逻辑用 resolveHostWidget 沿父链找最近的合适祖先。

function widgetParentId(w) {
    return String((w && w.parentId) || '').trim();
}

function widgetLabel(w) {
    return String((w && (w.label || w.id)) || '').trim();
}

function mapWidgets(widgets) {
    const byId = new Map();
    for (const w of (Array.isArray(widgets) ? widgets : [])) {
        if (w && w.id != null) {
            const id = String(w.id);
            if (id && !byId.has(id)) byId.set(id, w);
        }
    }
    return byId;
}

function normalizeWidgetParents(widgets) {
    const list = Array.isArray(widgets) ? widgets : [];
    const byId = mapWidgets(list);
    const parentOf = new Map();
    for (const w of list) {
        if (!w || w.id == null) continue;
        const id = String(w.id);
        let p = widgetParentId(w);
        if (p && (!byId.has(p) || p === id)) p = '';
        if (!p && String(w.type || '').toLowerCase() === 'rules') {
            const mapId = String(w.mapWidgetId != null ? w.mapWidgetId : ((w.config && w.config.mapWidgetId) || '')).trim();
            if (mapId && mapId !== id && byId.has(mapId)) p = mapId;
        }
        parentOf.set(id, p);
    }
    for (const id of parentOf.keys()) {
        const seen = new Set([id]);
        let cur = parentOf.get(id);
        while (cur) {
            if (seen.has(cur)) { parentOf.set(id, ''); break; }
            seen.add(cur);
            if (!parentOf.has(cur)) break;
            cur = parentOf.get(cur);
        }
    }
    return list.map(w => {
        if (!w || w.id == null) return w;
        const id = String(w.id);
        const p = parentOf.get(id) || '';
        const orig = widgetParentId(w);
        if (p === orig) return w;
        const copy = Object.assign({}, w);
        if (p) copy.parentId = p;
        else delete copy.parentId;
        return copy;
    });
}

function childrenOf(widgets, id) {
    const target = String(id == null ? '' : id);
    if (!target) return [];
    return (Array.isArray(widgets) ? widgets : []).filter(w => w && String(w.id) !== target && widgetParentId(w) === target);
}

function parentWidgetOf(widgets, wOrId) {
    const list = Array.isArray(widgets) ? widgets : [];
    const byId = mapWidgets(list);
    const w = (wOrId && typeof wOrId === 'object') ? wOrId : byId.get(String(wOrId == null ? '' : wOrId));
    const p = widgetParentId(w);
    return p ? (byId.get(p) || null) : null;
}

function ancestorsOf(widgets, wOrId) {
    const list = Array.isArray(widgets) ? widgets : [];
    const byId = mapWidgets(list);
    const w = (wOrId && typeof wOrId === 'object') ? wOrId : byId.get(String(wOrId == null ? '' : wOrId));
    const out = [];
    const seen = new Set();
    if (w && w.id != null) seen.add(String(w.id));
    let cur = w ? byId.get(widgetParentId(w)) : null;
    while (cur && cur.id != null && !seen.has(String(cur.id))) {
        out.push(cur);
        seen.add(String(cur.id));
        cur = byId.get(widgetParentId(cur));
    }
    return out;
}

function descendantsOf(widgets, id) {
    const list = Array.isArray(widgets) ? widgets : [];
    const out = [];
    const seen = new Set([String(id == null ? '' : id)]);
    const walk = pid => {
        for (const c of childrenOf(list, pid)) {
            const cid = String(c.id);
            if (seen.has(cid)) continue;
            seen.add(cid);
            out.push(c);
            walk(cid);
        }
    };
    walk(String(id == null ? '' : id));
    return out;
}

function resolveHostWidget(widgets, wOrId, types) {
    const want = new Set((Array.isArray(types) ? types : [types]).map(t => String(t || '').toLowerCase()).filter(Boolean));
    if (!want.size) return null;
    for (const a of ancestorsOf(widgets, wOrId)) {
        if (want.has(String(a.type || '').toLowerCase())) return a;
    }
    return null;
}

function effectiveWidgetOwner(widgets, w) {
    const own = String((w && w.owner) || '').trim();
    if (own) return own;
    for (const a of ancestorsOf(widgets, w)) {
        const o = String((a && a.owner) || '').trim();
        if (o) return o;
    }
    return '';
}

function isWidgetHidden(widgets, wOrId, hiddenSet) {
    const list = Array.isArray(widgets) ? widgets : [];
    const byId = mapWidgets(list);
    const w = (wOrId && typeof wOrId === 'object') ? wOrId : byId.get(String(wOrId == null ? '' : wOrId));
    if (!w) return false;
    const hidden = id => !!(hiddenSet && typeof hiddenSet.has === 'function' && hiddenSet.has(String(id)));
    if (hidden(w.id)) return true;
    for (const a of ancestorsOf(list, w)) {
        if (hidden(a.id) || a.enabled === false) return true;
    }
    return false;
}

function orderWidgetsTree(widgets) {
    const list = (Array.isArray(widgets) ? widgets : []).filter(w => w && w.id != null);
    const byId = mapWidgets(list);
    const childrenMap = new Map();
    const roots = [];
    for (const w of list) {
        const p = widgetParentId(w);
        if (p && p !== String(w.id) && byId.has(p)) {
            if (!childrenMap.has(p)) childrenMap.set(p, []);
            childrenMap.get(p).push(w);
        } else {
            roots.push(w);
        }
    }
    const out = [];
    const seen = new Set();
    const walk = (w, depth, parent) => {
        const id = String(w.id);
        if (seen.has(id)) return;
        seen.add(id);
        out.push({ widget: w, depth, parent: parent || null });
        for (const c of (childrenMap.get(id) || [])) walk(c, depth + 1, w);
    };
    for (const r of roots) walk(r, 0, null);
    for (const w of list) walk(w, 0, null);
    return out;
}

module.exports = {
    widgetParentId, widgetLabel, normalizeWidgetParents,
    childrenOf, parentWidgetOf, ancestorsOf, descendantsOf,
    resolveHostWidget, effectiveWidgetOwner, isWidgetHidden, orderWidgetsTree,
};
});

__def("engine/widgetRegistry.js", function (module, exports, require, __dirname, Buffer) {
'use strict';

// 控件类型的统一运行时视图（P2 · 前后端同源）
// 类型清单 / 行为类别 kind / 默认值 / 世界生成说明都来自 engine/widget-spec.js——
// 它由 yanyuantai 扩展的 build/build-widget-spec.mjs 从 src/widgets/definitions.js 生成，
// 请勿手改 widget-spec.js。本文件只负责把它整理成查询函数，供 hud.js / ruleEngine.js / prompt-presets.js 使用。

const spec = require('./widget-spec');

const TYPES = Array.isArray(spec && spec.types) ? spec.types : [];
const BY_TYPE = new Map();
for (const def of TYPES) {
    if (!def || !def.type) continue;
    BY_TYPE.set(String(def.type).toLowerCase(), def);
}
const WIDGET_TYPES = new Set(BY_TYPE.keys());

/** 类型定义（未知类型返回 null） */
function widgetTypeDef(type) {
    return BY_TYPE.get(String(type || '').toLowerCase()) || null;
}

/** 行为类别：meter / stat_block / counter / timer / list / inventory_grid / homemap / nodemap / rules / pairstage / schedule；未知返回 '' */
function widgetKind(type) {
    const def = widgetTypeDef(type);
    return def ? String(def.kind || '') : '';
}

/** 是否数值仪表类控件（value / max / dangerBelow） */
function isMeterType(type) {
    return widgetKind(type) === 'meter';
}

/** 某个 kind 下的全部类型键（按 order 升序） */
function widgetTypesOfKind(kind) {
    return TYPES
        .filter(t => t && t.kind === kind)
        .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0))
        .map(t => t.type);
}

/** 世界生成支持的类型（spec 里带 worldgen 字段的，按 order 升序） */
function worldgenTypes() {
    return TYPES
        .filter(t => t && t.worldgen)
        .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
}

module.exports = {
    SPEC_VERSION: Number(spec && spec.version) || 0,
    WIDGET_TYPES,
    widgetTypeDef,
    widgetKind,
    isMeterType,
    widgetTypesOfKind,
    worldgenTypes,
};
});

__def("engine/world.js", function (module, exports, require, __dirname, Buffer) {
'use strict';

const stateUtil = require('./state');
const rulesets = require('./rulesets');
const hud = require('./hud');
const tags = require('./tags');

function extractJson(text) {
    if (typeof text !== 'object' && text !== null) {
        const raw = String(text || '').trim();
        if (!raw) return null;
        try { return JSON.parse(raw); } catch (_) { /* fall through */ }
        const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(raw);
        if (fenced) {
            try { return JSON.parse(fenced[1].trim()); } catch (_) { /* fall through */ }
        }
        const start = raw.indexOf('{');
        const end = raw.lastIndexOf('}');
        if (start >= 0 && end > start) {
            try { return JSON.parse(raw.slice(start, end + 1)); } catch (_) { return null; }
        }
        return null;
    }
    return text;
}

function cleanList(value, mapper, max = 64) {
    if (!Array.isArray(value)) return [];
    return value.slice(0, max).map(mapper).filter(Boolean);
}

// 地图：对齐 Marinara 的 startingMap.regions（id / name / description / type / connectedTo / discovered）。
function buildMapFromWorld(src, w) {
    const sm = src.startingMap && typeof src.startingMap === 'object' ? src.startingMap : null;
    let regions = [];
    if (sm && Array.isArray(sm.regions) && sm.regions.length) regions = sm.regions;
    else if (Array.isArray(w.locations) && w.locations.length) regions = w.locations;
    const byId = new Map();
    const rawNodes = cleanList(regions, (r, i) => {
        if (!r) return null;
        const name = String(r.name || r.id || '').trim().slice(0, 120);
        if (!name) return null;
        const id = String(r.id || `region_${i + 1}`).slice(0, 60);
        const node = {
            id,
            name,
            description: String(r.description || '').slice(0, 500),
            type: String(r.type || '').slice(0, 30),
            emoji: String(r.emoji || '').slice(0, 8),
            discovered: r.discovered !== false,
            connections: [],
            _rawConnections: Array.isArray(r.connectedTo) ? r.connectedTo.map(String).slice(0, 12)
                : Array.isArray(r.connections) ? r.connections.map(String).slice(0, 12) : [],
        };
        byId.set(id.toLowerCase(), node);
        return node;
    }, 60);
    // 把 connectedTo 里的 id 或名字统一换成节点名字，并补全双向连接。
    for (const node of rawNodes) {
        for (const ref of node._rawConnections) {
            const target = byId.get(ref.toLowerCase()) || rawNodes.find(n => n.name.toLowerCase() === ref.toLowerCase());
            const targetName = target ? target.name : ref;
            if (targetName && targetName.toLowerCase() !== node.name.toLowerCase() && !node.connections.includes(targetName)) node.connections.push(targetName);
        }
        delete node._rawConnections;
    }
    for (const node of rawNodes) {
        for (const other of node.connections) {
            const target = rawNodes.find(n => n.name.toLowerCase() === other.toLowerCase());
            if (target && !target.connections.includes(node.name)) target.connections.push(node.name);
        }
    }
    const edges = [];
    const seen = new Set();
    for (const node of rawNodes) {
        for (const other of node.connections) {
            const key = [node.name, other].sort().join('||');
            if (seen.has(key)) continue;
            seen.add(key);
            edges.push({ from: node.name, to: other });
        }
    }
    const current = String(src.startingLocation || (sm && (sm.startingLocation || sm.current)) || (rawNodes.find(n => n.discovered) || rawNodes[0] || {}).name || '').slice(0, 120);
    return {
        name: String((sm && sm.name) || src.mapName || (w.name || '') || '').slice(0, 120),
        description: String((sm && sm.description) || '').slice(0, 500),
        nodes: rawNodes,
        edges,
        current,
    };
}

function initWorld(state, input, opts = {}) {
    const obj = extractJson(input) || {};
    const resetWorld = opts.reset === true;
    const keepSnapshot = resetWorld ? {
        name: state.world && state.world.name,
    } : null;
    if (resetWorld) {
        // 干净写入新蓝图：重置世界 / 进度 / HUD / 任务 / 时钟 / 背包，保留 roster 与玩家 / GM 基础身份
        const base = stateUtil.defaultState(state.chatId);
        for (const k of ['world', 'active', 'party', 'inventory', 'coins', 'journal', 'hud', 'clocks', 'story']) {
            state[k] = base[k];
        }
        state.active.turnNumber = 0;
        state.active.sessionNumber = 1;
    }
    const w = state.world;
    const src = obj.world && typeof obj.world === 'object' ? obj.world : obj;
    // 兼容 Marinara 原生 setup JSON（blueprint.campaignPlan / blueprint.hudWidgets 等）与扁平写法。
    const bp = (src.blueprint && typeof src.blueprint === 'object' && !Array.isArray(src.blueprint)) ? src.blueprint : {};
    const plan = (bp.campaignPlan && typeof bp.campaignPlan === 'object' && !Array.isArray(bp.campaignPlan)) ? bp.campaignPlan
        : ((src.campaignPlan && typeof src.campaignPlan === 'object' && !Array.isArray(src.campaignPlan)) ? src.campaignPlan : {});
    w.name = String(src.name || src.worldName || w.name || '未命名世界').slice(0, 120);
    w.genre = String(src.genre != null ? src.genre : (resetWorld ? '' : (w.genre || ''))).slice(0, 60);
    w.setting = String(src.setting || '').slice(0, 3000);
    w.tone = String(src.tone != null ? src.tone : (resetWorld ? '' : (w.tone || ''))).slice(0, 60);
    w.difficulty = String(src.difficulty || w.difficulty || '普通').slice(0, 30);
    // 尺度：heat = plain | warm | adult | intense；rating 保持 Marinara 的 sfw / nsfw 二值。
    const heat = String(src.heat || w.heat || 'adult').toLowerCase();
    w.heat = ['plain', 'warm', 'adult', 'intense'].includes(heat) ? heat : 'adult';
    w.rating = (w.heat === 'adult' || w.heat === 'intense') ? 'nsfw'
        : (src.rating ? String(src.rating).toLowerCase() === 'nsfw' ? 'nsfw' : 'sfw' : (w.rating && String(w.rating).toLowerCase() === 'nsfw' ? 'nsfw' : 'sfw'));
    w.language = String(src.language || w.language || '中文').slice(0, 40);
    w.overview = String(src.overview || src.worldOverview || src.world_overview || w.overview || '').slice(0, 12000);
    w.storyArc = String(src.storyArc || src.story_arc || w.storyArc || '').slice(0, 6000);
    if (typeof src.campaignPlan === 'string' && src.campaignPlan.trim()) w.campaignPlan = src.campaignPlan.slice(0, 4000);
    w.plotTwists = cleanList(src.plotTwists, x => String(x).slice(0, 500), 20);
    // Marinara 原版 setup 字段
    w.artStylePrompt = String(src.artStylePrompt || w.artStylePrompt || '').slice(0, 600);
    w.openingSituation = String(plan.openingSituation || src.openingSituation || w.openingSituation || '').slice(0, 1000);
    w.encounterPrinciples = cleanList(plan.encounterPrinciples || src.encounterPrinciples, x => String(x).slice(0, 300), 8);
    w.partyArcs = cleanList(src.partyArcs, a => {
        if (!a || typeof a !== 'object') return null;
        const name = String(a.name || '').trim();
        if (!name) return null;
        return { name: name.slice(0, 100), arc: String(a.arc || '').slice(0, 1200), goal: String(a.goal || '').slice(0, 400) };
    }, 16);
    w.characterCards = cleanList(src.characterCards, c => {
        if (!c || typeof c !== 'object' || !c.name) return null;
        return {
            name: String(c.name).slice(0, 100),
            shortDescription: String(c.shortDescription || '').slice(0, 600),
            class: String(c.class || '').slice(0, 100),
            abilities: Array.isArray(c.abilities) ? c.abilities.map(x => String(x).slice(0, 300)).slice(0, 8) : [],
            strengths: Array.isArray(c.strengths) ? c.strengths.map(x => String(x).slice(0, 200)).slice(0, 6) : [],
            weaknesses: Array.isArray(c.weaknesses) ? c.weaknesses.map(x => String(x).slice(0, 200)).slice(0, 6) : [],
            temperament: String(c.temperament || '').slice(0, 40),
            extra: (c.extra && typeof c.extra === 'object') ? {
                voice: String(c.extra.voice || '').slice(0, 300),
                personalStake: String(c.extra.personalStake || '').slice(0, 400),
                temptation: String(c.extra.temptation || '').slice(0, 300),
                key: String(c.extra.key || '').slice(0, 300),
            } : {},
        };
    }, 16);
    if (bp.visualTheme && typeof bp.visualTheme === 'object') {
        w.visualTheme = {
            palette: String(bp.visualTheme.palette || '').slice(0, 40),
            uiStyle: String(bp.visualTheme.uiStyle || '').slice(0, 40),
            moodDefault: String(bp.visualTheme.moodDefault || '').slice(0, 40),
        };
    }
    // 原版 blueprint.introSequence（开场演出序列）：存下来给开场提示参考。
    if (Array.isArray(bp.introSequence)) {
        w.introSequence = cleanList(bp.introSequence, step => (step && typeof step === 'object') ? {
            effect: String(step.effect || '').slice(0, 40),
            duration: Math.max(0, Number(step.duration) || 0),
            text: String(step.text || '').slice(0, 200),
        } : null, 12);
    }
    w.locations = cleanList(src.locations, loc => {
        if (typeof loc === 'string') return { name: loc.slice(0, 120), description: '', emoji: '', connections: [] };
        if (!loc || !loc.name) return null;
        return {
            name: String(loc.name).slice(0, 120),
            description: String(loc.description || '').slice(0, 1500),
            emoji: String(loc.emoji || '').slice(0, 8),
            connections: Array.isArray(loc.connections) ? loc.connections.map(c => String(c).slice(0, 120)).slice(0, 30) : [],
        };
    }, 80);
    const prevNpcAvatars = new Map((w.npcs || []).map(n => [String(n.name || '').toLowerCase(), n.avatarUrl || '']));
    w.npcs = cleanList(src.npcs || src.startingNpcs, npc => {
        if (typeof npc === 'string') return { name: npc.slice(0, 100), role: '', description: '', reputation: 0, notes: '' };
        if (!npc || !npc.name) return null;
        return {
            name: String(npc.name).slice(0, 100),
            role: String(npc.role || '').slice(0, 100),
            description: String(npc.description || '').slice(0, 1500),
            location: String(npc.location || '').slice(0, 120),
            reputation: Math.max(-100, Math.min(100, Number(npc.reputation) || 0)),
            notes: String(npc.notes || '').slice(0, 1000),
            avatarUrl: prevNpcAvatars.get(String(npc.name).trim().toLowerCase()) || '',
        };
    }, 100);
    w.factions = cleanList(Array.isArray(src.factions) ? src.factions : plan.factions, x => {
        if (typeof x === 'string') return { name: x.slice(0, 100), description: '', goal: '', method: '', secret: '' };
        if (!x || !x.name) return null;
        const parts = [x.description, x.goal ? `目标：${x.goal}` : '', x.method ? `手段：${x.method}` : '', x.secret ? `暗线：${x.secret}` : ''].filter(Boolean);
        return {
            name: String(x.name).slice(0, 100),
            description: String(parts.join('；') || '').slice(0, 1200),
            goal: String(x.goal || '').slice(0, 400),
            method: String(x.method || '').slice(0, 400),
            secret: String(x.secret || '').slice(0, 400),
        };
    }, 40);
    w.secrets = (src.secrets && typeof src.secrets === 'object' && !Array.isArray(src.secrets)) ? src.secrets : {};

    if (Array.isArray(src.party)) {
        state.party = cleanList(src.party, p => {
            const name = typeof p === 'string' ? p : (p && p.name);
            if (!name) return null;
            const member = { name: String(name).slice(0, 100), characterId: String((p && p.characterId) || '').slice(0, 80), sheet: (p && p.sheet && typeof p.sheet === 'object') ? p.sheet : {}, live: {}, notes: '' };
            rulesets.ensureSheet(state, member.name, rulesets.getRuleset(state));
            return member;
        }, 16);
    }
    if (src.playerName) state.playerName = String(src.playerName).slice(0, 100);
    if (src.gmMode === 'character' || src.gmMode === 'standalone') state.gmMode = src.gmMode;

    // 有 startingMap.regions 时，用地图节点回填 world.locations，保证面板和提示词里的地点一致。
    if (src.startingMap && Array.isArray(src.startingMap.regions) && src.startingMap.regions.length) {
        w.locations = cleanList(src.startingMap.regions, r => {
            if (!r || !r.name) return null;
            return {
                name: String(r.name).slice(0, 120),
                description: String(r.description || '').slice(0, 1500),
                emoji: String(r.emoji || '').slice(0, 8),
                connections: Array.isArray(r.connectedTo) ? r.connectedTo.map(String).slice(0, 30) : [],
            };
        }, 60);
    }
    const hasProgress = (Number(state.active.turnNumber) || 0) > 0;
    const prevLoc = hasProgress ? String(state.active.location || '').trim() : '';
    const map = buildMapFromWorld(src, w);
    // Marinara 的 startingNpcs.location 是 region id，转成地图节点名，方便提示词和面板。
    const regionIdToName = new Map();
    const smRegions = (src.startingMap && Array.isArray(src.startingMap.regions)) ? src.startingMap.regions : [];
    for (const r of smRegions) {
        if (r && r.id && r.name) regionIdToName.set(String(r.id).toLowerCase(), String(r.name));
    }
    for (const npc of w.npcs) {
        const mapped = regionIdToName.get(String(npc.location || '').toLowerCase());
        if (mapped) npc.location = mapped;
    }
    // 已经在进行的聊天补生成世界蓝图时，不重置进度：原地点还在新地图里就沿用，时间/回合数保持不变。
    if (prevLoc && map.nodes.some(n => n.name.toLowerCase() === prevLoc.toLowerCase())) map.current = prevLoc;
    state.active.map = map;
    const firstLoc = hasProgress ? (prevLoc || map.current || (w.locations[0] && w.locations[0].name) || '') : (map.current || (w.locations[0] && w.locations[0].name) || '');
    state.active.location = firstLoc;
    state.active.whereYouAre = hasProgress ? (state.active.whereYouAre || firstLoc) : firstLoc;
    if (!hasProgress) {
        state.active.gameTime = { day: 1, hour: 8, minute: 0 };
        state.active.weather = String(src.startingWeather || '晴朗').slice(0, 60);
        state.active.state = 'exploration';
        state.active.turnNumber = 0;
        // 全新世界：等玩家点「开始游戏」后，下一轮生成自动写成开场场景（对应原版 setup 后的 Start Game → 开场回合）。
        state.active.openingPending = true;
    } else if (src.startingWeather) {
        state.active.weather = String(src.startingWeather).slice(0, 60);
    }

    // HUD 控件（Marinara 的 blueprint.hudWidgets）：进度条 / 仪表盘 / 关系表 / 计数 / 数值块 / 列表 / 倒计时
    const widgetsSrc = Array.isArray(src.hudWidgets) ? src.hudWidgets : (Array.isArray(bp.hudWidgets) ? bp.hudWidgets : null);
    if (widgetsSrc) {
        state.hud.widgets = widgetsSrc.map((x, i) => hud.normalizeWidget(x, i)).filter(Boolean).slice(0, 12);
    }

    // 任务清单（来源：src.quests，或 Marinara 的 blueprint.campaignPlan.questSeeds 短句）
    const questsSrc = Array.isArray(src.quests) ? src.quests : (Array.isArray(plan.questSeeds) ? plan.questSeeds : null);
    if (questsSrc) {
        state.journal.quests = cleanList(questsSrc, (q, i) => {
            if (typeof q === 'string') return { id: `q${i}`, title: q.slice(0, 120), text: '', objectives: [], done: false, createdAt: new Date().toISOString() };
            if (!q || (!q.title && !q.text)) return null;
            return {
                id: String(q.id || `q${i}`),
                title: String(q.title || q.text).slice(0, 120),
                text: String(q.text || '').slice(0, 1200),
                objectives: Array.isArray(q.objectives) ? q.objectives.slice(0, 8).map(o => (typeof o === 'string' ? { text: o.slice(0, 200), done: false } : { text: String((o && o.text) || '').slice(0, 200), done: !!(o && o.done) })).filter(o => o.text) : [],
                done: !!q.done,
                createdAt: new Date().toISOString(),
            };
        }, 20);
    }

    // 压力时钟（campaignPlan.pressureClocks / clocks）
    const clocksSrc = Array.isArray(src.clocks) ? src.clocks
        : (Array.isArray(src.pressureClocks) ? src.pressureClocks
        : (Array.isArray(plan.pressureClocks) ? plan.pressureClocks : null));
    if (clocksSrc) {
        state.clocks = cleanList(clocksSrc, c => {
            if (!c || !c.name) return null;
            const size = Math.max(2, Math.min(12, Number(c.size ?? c.steps) || 6));
            const now = Math.max(0, Math.min(size, Number(c.now ?? c.current) || 0));
            return { name: String(c.name).slice(0, 80), size, now, failure: String(c.failure || '').slice(0, 300) };
        }, 8);
    }
    stateUtil.createCheckpoint(state, hasProgress ? '生成世界蓝图' : '创建世界', 'world', opts);
    stateUtil.addLog(state, 'world', `世界已初始化：${w.name}`);
    stateUtil.saveState(state);
    return state;
}

function endSession(state, input, opts = {}) {
    const obj = extractJson(input);
    const summary = typeof obj === 'object' && obj !== null
        ? String(obj.summary || obj.resumePoint || '')
        : String(input || '').trim();
    state.sessionSummaries.push({
        sessionNumber: state.active.sessionNumber,
        summary: summary.slice(0, 6000),
        resumePoint: (obj && obj.resumePoint) ? String(obj.resumePoint).slice(0, 2000) : '',
        keyDiscoveries: (obj && Array.isArray(obj.keyDiscoveries)) ? obj.keyDiscoveries.map(String).slice(0, 30) : [],
        createdAt: new Date().toISOString(),
    });
    state.active.sessionNumber += 1;
    state.active.turnNumber = 0;
    state.active.combat = null;
    state.active.state = 'exploration';
    stateUtil.createCheckpoint(state, `第 ${state.active.sessionNumber - 1} 场结束`, 'session', opts);
    stateUtil.addLog(state, 'session', `第 ${state.active.sessionNumber - 1} 场已结束`);
    stateUtil.saveState(state);
    return state;
}

/** Apply a bounded hand edit to canonical state fields. Names are immutable. */
function editData(state, section, patch) {
    if (!patch || typeof patch !== 'object') return { ok: false, reason: '补丁内容无效' };
    const allowed = {
        world: ['name', 'genre', 'setting', 'tone', 'difficulty', 'rating', 'heat', 'language', 'overview', 'storyArc', 'campaignPlan', 'plotTwists', 'secrets'],
        active: ['state', 'weather', 'location', 'whereYouAre', 'perceptionHints', 'encounterHint'],
        hud: ['trackers', 'widgets'],
        journal: ['quests', 'entries', 'playerNotes'],
        director: ['secretPlot'],
        stage: ['background', 'sprites', 'expressions'],
        gm: ['gmPrompt', 'gmInstructions', 'gmMode', 'gmCharacterName', 'diceEnabled', 'lightDice', 'autoChoices', 'speakerLines', 'speakerLineRules'],
    };
    if (!allowed[section]) return { ok: false, reason: `该部分只读或不存在：${section}` };
    const target = section === 'gm' ? state : state[section];
    for (const [key, value] of Object.entries(patch)) {
        if (!allowed[section].includes(key)) continue;
        if (key === 'secrets' || key === 'trackers' || key === 'secretPlot') {
            if (value && typeof value === 'object' && !Array.isArray(value)) target[key] = Object.assign({}, target[key] || {}, value);
        } else {
            target[key] = value;
        }
    }
    stateUtil.addLog(state, 'edit', `手动修改：${section}`);
    stateUtil.saveState(state);
    return { ok: true, state };
}

module.exports = { extractJson, initWorld, endSession, editData };
});

__def("engine/worldgen.js", function (module, exports, require, __dirname, Buffer) {
'use strict';

// 世界生成提示词：原样搬自 Marinara Engine 的世界生成（setup）流程
// 源文件：packages/server/src/services/game/gm-prompts.ts 的 buildSetupPrompt()
//        与 packages/server/src/routes/game.routes.ts 的 setup 请求拼装。
// 输出是一份完整的 Marinara setup JSON：worldOverview / storyArc / plotTwists / startingMap /
// startingNpcs / partyArcs / characterCards / artStylePrompt / blueprint{hudWidgets, campaignPlan, ...}。
// 所有大段文字都在 prompt-presets.js 里（默认中文、设置页可编辑）。

const presets = require('./prompt-presets');

const PARTY_TEMPERAMENT_ENUM = 'reckless|cautious|opportunistic|protective|supportive|disciplined|cowardly|patient|methodical|coordinated|arrogant|cruel|honourable';

function normalizeLanguage(language) {
    const raw = String(language || '').trim();
    if (!raw) return '中文';
    if (/^zh|中文|chinese|简体|繁體/i.test(raw)) return '中文';
    if (/^en|英文|english/i.test(raw)) return '英文';
    return raw;
}

function ratingBlock(rating) {
    return presets.get(rating === 'nsfw' ? 'worldgenRatingNsfw' : 'worldgenRatingSfw');
}

/**
 * 原版 buildSetupPrompt 的移植。
 * ctx: { rating, language, playerName, personaCard, partyNames, partyCards, gmCharacterCard,
 *        enableCustomWidgets, customHudWidgets, lorebookContext, rulesetWorldGuidance, worldKit,
 *        gameSystemPrompt, gameSpecialInstructions, characterCards? }
 */
function buildSetupPrompt(ctx = {}) {
    const rating = ctx.rating === 'nsfw' ? 'nsfw' : 'sfw';
    const language = normalizeLanguage(ctx.language);
    const playerName = String(ctx.playerName || '').trim() || null;
    const partyNames = (Array.isArray(ctx.partyNames) ? ctx.partyNames : []).map(n => String(n || '').trim()).filter(Boolean);
    const characterCardTargets = [...(playerName ? [playerName] : []), ...partyNames];

    const contextSections = [];
    if (ctx.gmCharacterCard) {
        contextSections.push('<gm_character>', '你会采用下面这个角色的性格与视角来当游戏主持人（GM）：', String(ctx.gmCharacterCard), '</gm_character>');
    }
    if (ctx.personaCard) {
        contextSections.push('<user_player>', '玩家扮演的角色：', String(ctx.personaCard), '</user_player>');
    }
    if (Array.isArray(ctx.partyCards) && ctx.partyCards.length) {
        contextSections.push('<party_info>', '与玩家同行的队伍成员：', ...ctx.partyCards.map(String), '</party_info>');
    }
    contextSections.push(
        '<character_card_scope>',
        characterCardTargets.length > 0
            ? `允许写进 characterCards 的名字只有：${characterCardTargets.join('、')}`
            : '没有提供允许的名字。除非世界设定偏好里明确写出了玩家角色，否则 characterCards 用空数组。',
        partyNames.length > 0
            ? `允许写进 partyArcs 的名字只有：${partyNames.join('、')}`
            : '没有队伍成员。partyArcs 用空数组。',
        '硬性规则：characterCards 只能写玩家的人设和用户选定的初始队伍成员。绝对不要给 GM 角色、恋爱对象、反派、设定集人物、派系、未来的新队友，或只是被提到过的 NPC 建 characterCards——非队伍人物一律放进 startingNpcs。',
        '</character_card_scope>',
    );
    if (ctx.lorebookContext && String(ctx.lorebookContext).trim()) {
        contextSections.push('<lorebook_context>', '选中的常驻设定集内容，在这个世界里必须当作真实事实：', String(ctx.lorebookContext).trim(), '</lorebook_context>');
    }
    if (ctx.rulesetWorldGuidance && String(ctx.rulesetWorldGuidance).trim()) {
        contextSections.push('<ruleset_world>', '这个游戏使用作者自写的规则系统。请让世界的设计贴合这些规则：', String(ctx.rulesetWorldGuidance).trim(), '</ruleset_world>');
    }
    if (Array.isArray(ctx.customHudWidgets) && ctx.customHudWidgets.length) {
        contextSections.push('<user_hud_widgets>', presets.get('worldgenUserWidgetsRule'), JSON.stringify(ctx.customHudWidgets, null, 2), '</user_hud_widgets>');
    }
    if (ctx.gameSystemPrompt && String(ctx.gameSystemPrompt).trim()) {
        contextSections.push('<gm_prompt_preferences>', '用户自定义了世界建好之后要用的 GM 提示词。请让世界能支撑这种玩法，但不要让它覆盖本流程要求的 JSON 结构与输出规则：', String(ctx.gameSystemPrompt).trim(), '</gm_prompt_preferences>');
    }
    if (ctx.gameSpecialInstructions && String(ctx.gameSpecialInstructions).trim()) {
        contextSections.push('<gm_extra_instructions>', '用户给之后的游戏加了这些额外主持要求。设计世界时请照办，除非它们和本流程的 JSON 结构或输出规则冲突：', String(ctx.gameSpecialInstructions).trim(), '</gm_extra_instructions>');
    }

    const enableCustomWidgets = ctx.enableCustomWidgets !== false;

    const languageRule = language.toLowerCase() !== '英文'
        ? presets.tpl('worldgenLanguageRule', { language })
        : '';
    const temperamentRule = presets.tpl('worldgenTemperamentRule', { enum: PARTY_TEMPERAMENT_ENUM });

    return presets.tpl('worldgenSetupTemplate', {
        language,
        language_rule: languageRule,
        hud_widget_types: enableCustomWidgets ? presets.get('worldgenWidgetTypes') : '',
        hud_widgets_schema: enableCustomWidgets ? presets.get('worldgenWidgetSchema') : '',
        rating_block: ratingBlock(rating),
        context_sections: contextSections.length > 0 ? contextSections.join('\n') : '',
        temperament_rule: temperamentRule,
        temperament_enum: PARTY_TEMPERAMENT_ENUM,
    }).replace(/\n{3,}/g, '\n\n');
}

/** 原版 setup 请求的 user 消息（game.routes.ts） */
function buildSetupUserMessage(opts = {}) {
    const preferences = opts.preferences && String(opts.preferences).trim();
    return presets.tpl('worldgenUserMessage', {
        genre: opts.genre || '',
        setting: opts.setting || '',
        tone: opts.tone || '',
        difficulty: opts.difficulty || '',
        playerGoals: opts.playerGoals || '',
        preferences_line: preferences ? `额外偏好：${preferences}` : '',
    }).replace(/\n{3,}/g, '\n\n');
}

function buildFullSetupPrompt(ctx = {}, userOpts = {}) {
    return `${buildSetupPrompt(ctx)}\n\n────────\n\n${buildSetupUserMessage(userOpts)}`;
}

module.exports = { buildSetupPrompt, buildSetupUserMessage, buildFullSetupPrompt, ratingBlock };
});

__def("routes/assets.js", function (module, exports, require, __dirname, Buffer) {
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
});

__def("routes/kit.js", function (module, exports, require, __dirname, Buffer) {
'use strict';

// 路由公共件：状态读取 / 统一异常捕获（guard）/ 400 响应 / 控制台事件日志
const stateUtil = require('../engine/state');
const rulesets = require('../engine/rulesets');

// 后台控制台日志：把界面上的关键设置与每轮生成链路打印到酒馆控制台
function logEvent(message) {
    try {
        const t = new Date();
        const hh = String(t.getHours()).padStart(2, '0');
        const mm = String(t.getMinutes()).padStart(2, '0');
        const ss = String(t.getSeconds()).padStart(2, '0');
        console.log(`[Marinara ${hh}:${mm}:${ss}] ${message}`);
    } catch (_) { /* 忽略日志异常 */ }
}

// 每轮生成前把“这个聊天当前真正生效的设置”和注入内容开头打到控制台，便于核对
function brief(text, max = 40) {
    const s = String(text || '').replace(/\s+/g, ' ').trim();
    return s.length > max ? s.slice(0, max) + '…' : s;
}

function getState(req, res) {
    const chatId = stateUtil.safeChatId(req.body && req.body.chatId || req.query.chatId);
    if (!chatId) { res.status(400).json({ ok: false, error: '聊天 ID 无效' }); return null; }
    const state = stateUtil.loadState(chatId);
    // 内置规则集始终跟随当前版本，避免旧存档里钉住的旧定义（如英文属性/资源名）继续生效。
    if (state && state.ruleset && state.ruleset.id === rulesets.DEFAULT_RULESET.id) {
        state.ruleset.name = rulesets.DEFAULT_RULESET.name;
        state.ruleset.definition = rulesets.DEFAULT_RULESET;
    }
    return state;
}

/** 统一 400 响应：{ ok: false, error } */
function bad(res, error) {
    res.status(400).json({ ok: false, error: String(error == null ? '' : error) });
}

/** 未捕获异常统一 500 JSON（不把堆栈返回给前端，只在控制台留日志） */
function fail(res, err) {
    const message = String((err && err.message) || err);
    try { logEvent('路由异常 → ' + message); } catch (_) { /* ignore */ }
    console.error('[marinara-engine] route error:', err && err.stack ? err.stack : err);
    try {
        if (res.headersSent) return;
        res.status(500).json({ ok: false, error: message });
    } catch (_) { /* ignore */ }
}

/** 包装同步 / 异步 handler：抛出的异常统一转成 { ok: false, error } JSON 500 */
function guard(handler) {
    return function guarded(req, res) {
        try {
            const out = handler(req, res);
            if (out && typeof out.then === 'function') out.catch(err => fail(res, err));
        } catch (err) {
            fail(res, err);
        }
    };
}

module.exports = { logEvent, brief, getState, bad, fail, guard };
});

__def("routes/launch.js", function (module, exports, require, __dirname, Buffer) {
'use strict';

// 三模式开局状态机与扮演回合调度路由：
// - /session/launch-setup：干净重置 state 并写入 mode 与 phase（game → setup；roleplay / conversation → active）
// - /session/apply-blueprint：预览蓝图 JSON 确认后一次性落盘并切到 ready
// - /session/mark-ready：跳过蓝图，直接 ready
// - /session/claim-start：原子认领开始游戏（只成功一次），切到 active 并设置是否生成开场
// - /turn/policy：提取玩家明确说出的在场/睡着事实并计算本拍应回应角色（不生成文本）
const { getState, logEvent, guard } = require('./kit');
const { publicSummary } = require('./summary');
const stateUtil = require('../engine/state');
const world = require('../engine/world');
const turnPolicy = require('../engine/turn-policy');
const { modeLabel } = require('../engine/report');

function registerLaunchRoutes(router) {
    router.post('/session/launch-setup', guard((req, res) => {
        const cur = getState(req, res);
        if (!cur) return;
        const b = req.body || {};
        const mode = ['conversation', 'roleplay', 'game'].includes(String(b.mode || '')) ? String(b.mode) : 'roleplay';
        const fresh = stateUtil.defaultState(cur.chatId);
        fresh.roster = Object.assign({}, cur.roster || fresh.roster);
        // 显式传入本次选择的角色名单时，绝不沿用旧聊天 roster（防止旧聊天的王建国混进新档候选）
        if (Array.isArray(b.members) && b.members.length) {
            fresh.roster = {
                isGroup: b.isGroup !== undefined ? !!b.isGroup : fresh.roster.isGroup,
                groupName: String(b.groupName || fresh.roster.groupName || '').slice(0, 120),
                groupId: String(b.groupId || fresh.roster.groupId || '').slice(0, 80),
                members: b.members.slice(0, 40).map(m => ({
                    name: String((m && (m.name || m)) || '').trim().slice(0, 80),
                    avatar: String((m && m.avatar) || '').slice(0, 200),
                })).filter(m => m.name),
                updatedAt: new Date().toISOString(),
            };
        }
        if (b.keepWorld === true) {
            fresh.world = cur.world || fresh.world;
            fresh.hud = cur.hud || fresh.hud;
            fresh.journal = cur.journal || fresh.journal;
            fresh.clocks = cur.clocks || fresh.clocks;
            fresh.gmPrompt = cur.gmPrompt || '';
            fresh.gmInstructions = cur.gmInstructions || '';
            fresh.setupConfig = cur.setupConfig || null;
        }
        fresh.mode = mode;
        fresh.phase = mode === 'game' ? 'setup' : 'active';
        fresh.startClaimed = false;
        fresh.playerName = String(b.playerName || '').trim() || String(cur.playerName || '').trim() || '玩家';
        fresh.playerIsParty = mode === 'game' ? (b.playerIsParty === true) : false;
        if (mode === 'game') {
            fresh.gmMode = b.gmMode === 'character' ? 'character' : 'standalone';
            fresh.gmCharacterName = String(b.gmCharacterName || '').slice(0, 80);
            fresh.gmPrompt = String(b.gmPrompt || '').slice(0, 12000);
            fresh.gmInstructions = String(b.gmInstructions || '').slice(0, 12000);
            if (!b.keepWorld) {
                fresh.world.name = String(b.worldName || b.name || '').slice(0, 120);
                fresh.world.overview = String(b.overview || '').slice(0, 12000);
            }
            fresh.world.genre = String(b.genre ?? '').slice(0, 60);
            fresh.world.tone = String(b.tone ?? '').slice(0, 60);
            if (b.setting != null) fresh.world.setting = String(b.setting || '').slice(0, 3000);
            if (b.heat) fresh.world.heat = String(b.heat);
            if (b.rating) fresh.world.rating = String(b.rating);
            if (b.difficulty) fresh.world.difficulty = String(b.difficulty);
            fresh.setupConfig = Object.assign({}, (fresh.setupConfig && typeof fresh.setupConfig === 'object') ? fresh.setupConfig : {}, {
                genre: fresh.world.genre, tone: fresh.world.tone, heat: fresh.world.heat, difficulty: fresh.world.difficulty,
                playerGoals: String(b.playerGoals || (b.goals && b.goals.join ? b.goals.join('；') : b.goals) || '').slice(0, 2000),
                presetIds: Array.isArray(b.presetIds) ? b.presetIds.map(String).slice(0, 30) : [],
                enableCustomWidgets: b.enableCustomWidgets !== false,
            });
        } else if (mode === 'roleplay') {
            fresh.roleplaySpeakerLock = b.roleplaySpeakerLock !== false;
            fresh.world.genre = String(b.genre || '');
            fresh.world.tone = String(b.tone || '');
            fresh.world.setting = String(b.setting || '').slice(0, 3000);
            if (b.heat) fresh.world.heat = String(b.heat);
            fresh.world.overview = String(b.overview || '').slice(0, 8000);
            fresh.hud.widgets = [];
        } else {
            fresh.conversationPrompt = String(b.conversationPrompt || '').slice(0, 20000);
            fresh.conversationPromptEnabled = b.conversationPromptEnabled !== false;
            fresh.hud.widgets = [];
        }
        for (const m of ((fresh.roster && fresh.roster.members) || [])) {
            if (m && m.name) {
                const e = stateUtil.ensureChar(fresh, m.name);
                if (e) e.present = true;
            }
        }
        stateUtil.addLog(fresh, 'mode', `开局配置：${modeLabel(mode)}模式（phase=${fresh.phase}）`);
        stateUtil.saveState(fresh);
        logEvent(`开局配置落盘 → 聊天「${fresh.chatId}」${modeLabel(mode)}模式，阶段 ${fresh.phase}（干净新档）`);
        res.json({ ok: true, mode, phase: fresh.phase, state: publicSummary(fresh) });
    }));

    router.post('/session/apply-blueprint', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const raw = req.body && (req.body.blueprint ?? req.body.world ?? req.body.jsonText);
        const obj = world.extractJson(raw);
        if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
            res.status(400).json({ ok: false, error: '世界蓝图 JSON 无法解析，未改动当前状态' });
            return;
        }
        state.mode = 'game';
        world.initWorld(state, obj, { reset: true, chatIndex: req.body && req.body.chatIndex });
        state.phase = 'ready';
        state.startClaimed = false;
        state.active.turnNumber = 0;
        state.active.openingPending = false;
        stateUtil.saveState(state);
        logEvent(`世界蓝图已确认落盘 → 「${state.world.name || '未命名世界'}」phase → ready（待点开始游戏）`);
        res.json({ ok: true, phase: state.phase, state: publicSummary(state) });
    }));

    router.post('/session/mark-ready', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        state.mode = 'game';
        state.phase = 'ready';
        state.startClaimed = false;
        state.active.openingPending = false;
        stateUtil.saveState(state);
        res.json({ ok: true, phase: state.phase, state: publicSummary(state) });
    }));

    router.post('/session/claim-start', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        if (state.mode !== 'game') { res.status(400).json({ ok: false, error: '只有主持（Game）模式有开始游戏状态机' }); return; }
        const skipOpening = !!(req.body && req.body.skipOpening);
        if (state.phase === 'active' || state.startClaimed || (state.active && state.active.turnNumber > 0 && state.phase !== 'setup')) {
            state.phase = 'active';
            state.startClaimed = true;
            stateUtil.saveState(state);
            res.json({ ok: true, status: 'active', alreadyStarted: true, skipOpening, state: publicSummary(state) });
            return;
        }
        if (state.phase === 'setup' && !(req.body && req.body.allowFromSetup)) {
            res.status(409).json({ ok: false, error: '世界还未就绪（phase=setup），请先确认世界蓝图或点「直接用当前设定开局」' });
            return;
        }
        state.phase = 'active';
        state.startClaimed = true;
        state.active.openingPending = !skipOpening;
        stateUtil.addLog(state, 'mode', skipOpening ? '游戏已开始（跳过自动开场，由玩家先开口）' : '游戏已开始，正在生成开场回合');
        stateUtil.saveState(state);
        logEvent(`claim-start 认领成功 → phase=active（skipOpening=${skipOpening}）`);
        res.json({ ok: true, status: 'active', alreadyStarted: false, skipOpening, state: publicSummary(state) });
    }));

    router.post('/session/rp-lock', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        state.roleplaySpeakerLock = !!(req.body && req.body.enabled !== false);
        stateUtil.saveState(state);
        res.json({ ok: true, roleplaySpeakerLock: state.roleplaySpeakerLock, state: publicSummary(state) });
    }));

    router.post('/turn/policy', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const b = req.body || {};
        const history = Array.isArray(b.history) ? b.history : [];
        const lastUserText = String(b.lastUserText || '');
        let applied = [];
        if (lastUserText && b.recordFacts !== false) {
            const allNames = turnPolicy.collectCandidateNames(state, history);
            const facts = turnPolicy.extractPresenceFacts(lastUserText, allNames, state.playerName);
            applied = turnPolicy.applyPresenceFactsToState(state, facts);
            if (applied.length) {
                stateUtil.addLog(state, 'presence', `玩家明确事实：${applied.join('、')} 在场/睡眠状态已更新`);
                logEvent(`玩家事实优先：${applied.join('、')} 状态已更新（覆盖模型上一拍预告）`);
            }
        }
        const decision = turnPolicy.resolveNextSpeaker(state, {
            history,
            preferredName: b.preferredName || '',
            lastUserText,
        });
        if (applied.length) stateUtil.saveState(state);
        res.json({ ok: true, decision, appliedFacts: applied, state: publicSummary(state) });
    }));
}

module.exports = { registerLaunchRoutes };
});

__def("routes/meta.js", function (module, exports, require, __dirname, Buffer) {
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
});

__def("routes/presets.js", function (module, exports, require, __dirname, Buffer) {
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
});

__def("routes/rulesets.js", function (module, exports, require, __dirname, Buffer) {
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
});

__def("routes/session.js", function (module, exports, require, __dirname, Buffer) {
'use strict';

// 场次与存档操作：角色同步 / 角色追踪 / 控件保存 / 作息调度 / 队伍卡 / 检查点 / 场次起止
const { getState, logEvent, guard } = require('./kit');
const { publicSummary } = require('./summary');
const stateUtil = require('../engine/state');
const hud = require('../engine/hud');
const widgetTree = require('../engine/widget-tree');
const rulesets = require('../engine/rulesets');
const world = require('../engine/world');
const scheduleEngine = require('../engine/schedule');
const { findTemplateState, applyTemplateState } = require('../engine/template');
const { settingsLine } = require('../engine/report');

function registerSessionRoutes(router) {
    router.post('/roster/sync', guard((req, res) => {
        const chatId = stateUtil.safeChatId(req.body && req.body.chatId);
        if (!chatId) { res.status(400).json({ ok: false, error: '聊天 ID 无效' }); return; }
        const existed = stateUtil.stateExists(chatId);
        const state = stateUtil.loadState(chatId);
        if (!state) { res.status(500).json({ ok: false, error: '读取状态失败' }); return; }
        const b = req.body || {};
        const isGroup = !!b.isGroup;
        const groupName = String(b.groupName || '').slice(0, 120);
        const groupId = String(b.groupId || '').slice(0, 80);
        const members = Array.isArray(b.members)
            ? b.members.slice(0, 40).map(m => ({
                name: String((m && m.name) || '').trim().slice(0, 80),
                avatar: String((m && m.avatar) || '').slice(0, 200),
            })).filter(m => m.name)
            : [];
        let inherited = null;
        // 默认干净开局：不再因同群名自动继承旧聊天的世界 / 模式（避免旧剧情串进新档）；只有用户显式勾选「继承模板」才继承
        if (!existed && isGroup && b.inheritTemplate === true) {
            const donor = findTemplateState(groupName, groupId, chatId);
            if (donor) {
                applyTemplateState(state, donor);
                inherited = { world: state.world.name || '', mode: state.mode, fromChatId: donor.chatId };
                logEvent(`新聊天继承设置 ← 同群组最近一份设置（来源聊天 ${donor.chatId}）`);
                logEvent(`继承后生效设置 → ${settingsLine(state)}`);
            }
        }
        const prev = state.roster || { isGroup: false, groupName: '', members: [] };
        const prevNames = (prev.members || []).map(m => m.name).join('|');
        const nextNames = members.map(m => m.name).join('|');
        // 把酒馆角色 / 群聊成员同步成「在场角色追踪」条目（Character Tracker 的初始名单）。
        if (Array.isArray(state.hud.chars)) {
            for (const m of members) {
                const entry = stateUtil.ensureChar(state, m.name);
                if (entry) entry.present = true;
            }
        }
        const changed = !!prev.isGroup !== isGroup || (prev.groupName || '') !== groupName || prevNames !== nextNames;
        if (!changed && !inherited) {
            state.roster = Object.assign({}, state.roster || {}, { groupId: groupId || (state.roster && state.roster.groupId) || '' });
            res.json({ ok: true, roster: state.roster, state: publicSummary(state) });
            return;
        }
        state.roster = { isGroup, groupName, groupId, members, updatedAt: new Date().toISOString() };
        // Group chat: each cast member gets a stage sprite slot (cap 12, never overrides existing entries).
        if (isGroup && members.length) {
            const sprites = Array.isArray(state.stage.sprites) ? state.stage.sprites : [];
            const known = new Set(sprites.map(s => String(s.name)));
            for (const m of members) {
                if (sprites.length >= 12) break;
                if (known.has(m.name)) continue;
                sprites.push({ name: m.name, side: sprites.length % 2 ? 'right' : 'left', expression: '', url: '', size: 60, opacity: 1 });
                known.add(m.name);
            }
            state.stage.sprites = sprites;
        }
        stateUtil.addLog(state, 'roster', isGroup
            ? `群聊：${groupName || '未命名'}（${members.length} 人：${members.map(m => m.name).join('、')}）`
            : '单角色聊天');
        stateUtil.saveState(state);
        logEvent(isGroup ? `角色同步 → 群聊「${groupName || '未命名'}」共 ${members.length} 人：${members.map(m => m.name).join('、')}` : '角色同步 → 单角色聊天');
        res.json({ ok: true, inherited, roster: state.roster, state: publicSummary(state) });
    }));

    router.post('/char/update', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const b = req.body || {};
        const name = String(b.name || '').trim().slice(0, 80);
        if (!name) { res.status(400).json({ ok: false, error: '缺少角色名' }); return; }
        const entry = stateUtil.ensureChar(state, name);
        const patch = b.patch && typeof b.patch === 'object' ? b.patch : {};
        const limits = { mood: 60, look: 300, outfit: 200, thinks: 300, stage: 40, note: 300, location: 40 };
        for (const [k, max] of Object.entries(limits)) {
            if (patch[k] !== undefined) entry[k] = String(patch[k] == null ? '' : patch[k]).slice(0, max);
        }
        for (const k of ['affection', 'desire']) {
            if (patch[k] !== undefined) {
                const n = Number(patch[k]);
                if (Number.isFinite(n)) entry[k] = Math.max(0, Math.min(100, Math.round(n)));
            }
        }
        if (patch.present !== undefined) entry.present = !!patch.present;
        entry.updatedAt = new Date().toISOString();
        stateUtil.addLog(state, 'char', `手动修改角色追踪：${entry.name}`);
        stateUtil.saveState(state);
        res.json({ ok: true, state: publicSummary(state) });
    }));

    router.post('/widgets/save', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const incoming = Array.isArray(req.body && req.body.widgets) ? req.body.widgets : null;
        if (!incoming) { res.status(400).json({ ok: false, error: '缺少 widgets 列表' }); return; }
        // 户型配置必须是完整合法 JSON：旧版服务端曾把它截断到 30000 字导致保存后 JSON 损坏、地图消失。
        // 这里宁可拒绝保存并保留当前可用配置，也绝不把非法/超长截断的 JSON 写进存档。
        for (const w of incoming) {
            if (!w || String(w.type || '') !== 'homemap') continue;
            const rawHm = w.homeMapConfig != null ? w.homeMapConfig : (w.config && w.config.homeMapConfig);
            if (rawHm == null || rawHm === '') continue;
            if (typeof rawHm === 'string' || typeof rawHm === 'number') {
                const text = String(rawHm);
                if (text.length > 1500000) { res.status(413).json({ ok: false, error: `户型配置太大（${text.length} 字，上限 1500000 字），未保存，当前配置保持不变` }); return; }
                try {
                    const obj = JSON.parse(text);
                    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new Error('必须是 JSON 对象');
                } catch (err) {
                    res.status(400).json({ ok: false, error: `户型配置 JSON 格式不对：${err.message}（未保存，当前配置保持不变）` });
                    return;
                }
            }
        }
        const before = Array.isArray(state.hud.widgets) ? state.hud.widgets : [];
        let next = incoming.slice(0, 12).map((w, i) => hud.normalizeWidget(w, i)).filter(Boolean);
        // 父子归属校验：清掉指向不存在 / 自指 / 成环的 parentId；旧事件规则只有 mapWidgetId 时自动补归属
        next = widgetTree.normalizeWidgetParents(next);
        // 旧页面缓存可能带着很久以前的控件列表回来保存（host_director 还是初始的空配置）。
        // 如果它提交的主持人配置是「全空 + 关掉主持控制」而服务端已有有效配置，保留服务端配置，避免旧缓存把主/副主持覆盖没。
        const oldHost = before.find(w => w && w.type === 'host_director');
        const oldCfg = oldHost && oldHost.config && typeof oldHost.config === 'object' ? oldHost.config : {};
        const oldHasHost = !!(oldCfg.mainHostName || oldCfg.supportHostName || oldCfg.mainHostPrompt || oldCfg.supportHostPrompt || (oldCfg.charCamps && Object.keys(oldCfg.charCamps).length));
        const hostIdx = next.findIndex(w => w && w.type === 'host_director');
        if (oldHost && hostIdx < 0) {
            next.push(hud.normalizeWidget(Object.assign({}, oldHost), next.length));
            stateUtil.addLog(state, 'widget', '旧页面提交的控件列表缺少主持人控件，已保留现有主持人配置');
        } else if (oldHasHost && hostIdx >= 0) {
            const inc = next[hostIdx];
            const ic = inc.config && typeof inc.config === 'object' ? inc.config : {};
            const incHasHost = !!(ic.mainHostName || ic.supportHostName || ic.mainHostPrompt || ic.supportHostPrompt || (ic.charCamps && Object.keys(ic.charCamps).length));
            if (!incHasHost && ic.hostControl === false) {
                const keep = Object.assign({}, inc, {
                    config: JSON.parse(JSON.stringify(oldCfg)),
                    owner: inc.owner || oldHost.owner || '',
                });
                next[hostIdx] = hud.normalizeWidget(keep, hostIdx);
                stateUtil.addLog(state, 'widget', '已忽略旧页面提交的空主持人配置，保留现有主/副主持设置');
            }
        }
        const fired = hud.expiredTimersBetween(before, next);
        state.hud.widgets = next;
        if (fired.length) {
            state.hud.expiredTimers = (Array.isArray(state.hud.expiredTimers) ? state.hud.expiredTimers : []).concat(fired).slice(-8);
            for (const f of fired) stateUtil.addLog(state, 'widget', `倒计时归零：${f.label}`);
        }
        stateUtil.addLog(state, 'widget', `HUD 控件已更新（${next.length} 个）`);
        stateUtil.saveState(state);
        logEvent(`HUD 控件更新 → 共 ${next.length} 个${fired.length ? `，倒计时归零：${fired.map(f => f.label).join('、')}` : ''}`);
        res.json({ ok: true, state: publicSummary(state), expired: fired });
    }));

    router.post('/schedule/action', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        try {
            const b = req.body || {};
            // 能力探测：前端保存 schedule 控件前先 ping，旧版服务端插件没有这个路由 → 前端会提示重启酒馆而不是写坏控件
            if (String(b.action || '') === 'ping') { res.json({ ok: true, supported: true }); return; }
            const result = scheduleEngine.applyAction(state, String(b.widgetId || ''), String(b.action || ''), b);
            if (!result.ok) { res.status(400).json(result); return; }
            stateUtil.saveState(state);
            if (b.action === 'advance' || b.action === 'setTime') {
                logEvent(`作息调度台：时间 → ${stateUtil.formatTime(state)}${Array.isArray(result.moved) && result.moved.length ? `，按日程移动 ${result.moved.map(m => `${m.char}→${m.to}`).join('、')}` : ''}`);
            } else if (b.action === 'resolveDeviation' || b.action === 'resolveAll') {
                logEvent(`作息调度台：${b.ignore === true ? '忽略' : '归位'}位置偏差`);
            }
            res.json({ ok: true, scheduleResult: result, state: publicSummary(state) });
        } catch (err) {
            res.json({ ok: false, error: String(err && err.message || err) });
        }
    }));

    router.post('/party/sheet', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const name = String((req.body && req.body.name) || state.playerName || '').trim();
        if (!name) { res.status(400).json({ ok: false, error: '缺少名字' }); return; }
        const ruleset = rulesets.getRuleset(state);
        if (!stateUtil.findPartyMember(state, name)) state.party.push({ name, characterId: '', sheet: {}, live: {}, notes: '' });
        const member = rulesets.ensureSheet(state, name, ruleset);
        const patch = (req.body && req.body.sheet) || {};
        if (patch.attributes && typeof patch.attributes === 'object') Object.assign(member.sheet.attributes, patch.attributes);
        if (patch.skills && typeof patch.skills === 'object') Object.assign(member.sheet.skills, patch.skills);
        if (patch.pools && typeof patch.pools === 'object') {
            for (const [k, v] of Object.entries(patch.pools)) {
                if (typeof v === 'number') member.sheet.pools[k] = { value: v, max: (member.sheet.pools[k] && member.sheet.pools[k].max) || v, temp: 0 };
                else if (v && typeof v === 'object') member.sheet.pools[k] = Object.assign({ value: 0, max: 10, temp: 0 }, v);
            }
        }
        if (Array.isArray(patch.conditions)) member.sheet.conditions = patch.conditions;
        stateUtil.saveState(state);
        res.json({ ok: true, member });
    }));

    router.post('/checkpoint/create', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const cp = stateUtil.createCheckpoint(state, (req.body && req.body.label) || '', (req.body && req.body.scope) || 'manual', { chatIndex: req.body && req.body.chatIndex });
        stateUtil.saveState(state);
        logEvent(`检查点已保存 → 「${cp.label}」（第 ${cp.turnNumber} 回合）`);
        res.json({ ok: true, checkpoint: { id: cp.id, label: cp.label, createdAt: cp.createdAt, turnNumber: cp.turnNumber, chatIndex: cp.chatIndex } });
    }));

    router.post('/checkpoint/restore', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const info = stateUtil.restoreCheckpoint(state, String((req.body && req.body.id) || ''));
        if (!info) { res.status(404).json({ ok: false, error: '找不到该检查点' }); return; }
        // 聊天记录会被裁回检查点当时的位置：之后的每轮数值快照一并作废
        let prunedSnapshots = 0;
        try { if (info.chatIndex != null) prunedSnapshots = stateUtil.pruneTurnSnapsFrom(state.chatId, info.chatIndex); } catch (err) { console.warn('[marinara-engine] prune snapshots on restore', err && err.message); }
        stateUtil.saveState(state);
        logEvent(`检查点已恢复 → 「${info.label}」${info.chatIndex != null ? `（聊天记录回退到第 ${info.chatIndex} 条之前）` : '（仅数值，未记录聊天位置）'}`);
        res.json({ ok: true, state: publicSummary(state), checkpoint: info, prunedSnapshots });
    }));

    router.post('/session/end', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        world.endSession(state, (req.body && req.body.summary) || '', { chatIndex: req.body && req.body.chatIndex });
        res.json({ ok: true, state: publicSummary(state) });
    }));

    router.post('/session/start', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        state.active.state = 'exploration';
        state.active.combat = null;
        state.active.turnNumber = 0;
        stateUtil.addLog(state, 'session', `第 ${state.active.sessionNumber} 场开始`);
        stateUtil.saveState(state);
        res.json({ ok: true, state: publicSummary(state) });
    }));
}

module.exports = { registerSessionRoutes };
});

__def("routes/summary.js", function (module, exports, require, __dirname, Buffer) {
'use strict';

// 返回给前端的聊天状态摘要（完整 state 的精简版；各路由响应的 state 字段统一用它）
function publicSummary(state) {
    return {
        chatId: state.chatId,
        mode: state.mode,
        // 旧存档（没有 phase 字段）一律按已进入会话处理：不能按 turn=0 猜成 ready，
        // 否则刷新后打开该聊天会弹出标题为「未命名世界」的 Ready 开局画面（空世界名）。
        phase: state.phase || 'active',
        startClaimed: !!state.startClaimed,
        presenceFacts: state.presenceFacts || {},
        conversationPrompt: state.conversationPrompt || '',
        conversationPromptEnabled: state.conversationPromptEnabled !== false,
        roleplaySpeakerLock: state.roleplaySpeakerLock !== false,
        gmCharacterName: state.gmCharacterName || '',
        setupConfig: state.setupConfig || null,
        diceEnabled: state.diceEnabled === true,
        world: {
            name: state.world.name, genre: state.world.genre, setting: state.world.setting, tone: state.world.tone, difficulty: state.world.difficulty,
            rating: state.world.rating, heat: state.world.heat, overview: state.world.overview, locations: state.world.locations, npcs: state.world.npcs, factions: state.world.factions,
            storyArc: state.world.storyArc || '', plotTwists: state.world.plotTwists || [], partyArcs: state.world.partyArcs || [],
            characterCards: state.world.characterCards || [], artStylePrompt: state.world.artStylePrompt || '', visualTheme: state.world.visualTheme || null,
            openingSituation: state.world.openingSituation || '', encounterPrinciples: state.world.encounterPrinciples || [], campaignPlan: state.world.campaignPlan || '',
        },
        active: state.active,
        playerName: state.playerName,
        playerIsParty: state.playerIsParty,
        gmMode: state.gmMode,
        gmPrompt: state.gmPrompt || '',
        gmInstructions: state.gmInstructions || '',
        party: state.party,
        roster: state.roster,
        inventory: state.inventory,
        coins: state.coins,
        journal: state.journal,
        hud: state.hud,
        clocks: state.clocks,
        sessionSummaries: state.sessionSummaries,
        ruleset: state.ruleset ? { id: state.ruleset.id, version: state.ruleset.version, name: state.ruleset.name } : null,
        director: state.director,
        stage: state.stage,
        ruleEffects: state.ruleEffects || null,
        ruleState: state.ruleState || null,
        ruleEvents: Array.isArray(state.ruleEvents) ? state.ruleEvents.slice(-10) : [],
        checkpoints: state.checkpoints.map(c => ({ id: c.id, label: c.label, scope: c.scope, createdAt: c.createdAt, turnNumber: c.turnNumber, chatIndex: (typeof c.chatIndex === 'number' ? c.chatIndex : null) })),
        updatedAt: state.updatedAt,
    };
}

module.exports = { publicSummary };
});

__def("routes/turn.js", function (module, exports, require, __dirname, Buffer) {
'use strict';

// 回合链路：提示词拼装 / 生成前准备 / 生成后解析 / 快照回退 / 掷骰 / 导演注入 / 舞台
const { getState, logEvent, brief, guard } = require('./kit');
const { publicSummary } = require('./summary');
const stateUtil = require('../engine/state');
const rulesets = require('../engine/rulesets');
const tags = require('../engine/tags');
const prompts = require('../engine/prompts');
const perception = require('../engine/perception');
const turnPolicy = require('../engine/turn-policy');
const promptPresets = require('../engine/prompt-presets');
const movement = require('../engine/movement');
const ruleEngine = require('../engine/ruleEngine');
const scheduleEngine = require('../engine/schedule');
const { settingsLine, modeLabel } = require('../engine/report');

function registerTurnRoutes(router) {
    router.post('/prompt', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const part = String((req.body && req.body.part) || 'both');
        const mode = String((req.body && req.body.mode) || state.mode);
        const mapCfg = (req.body && req.body.homeMapConfig) || '';
        res.json({
            ok: true,
            stable: (part === 'both' || part === 'stable') ? prompts.buildStablePrompt(state, mode) : '',
            turn: (part === 'both' || part === 'turn') ? prompts.buildTurnPrompt(state, mode, { homeMapConfig: mapCfg }) : '',
            director: (part === 'both' || part === 'director') ? prompts.buildDirectorInjection(state) : '',
        });
    }));

    // 手动切换下一拍由谁主持 / 锁定哪个接话角色（下一拍调度控件上的下拉框调用）
    router.post('/host/next', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const widgets = (state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
        const hw = widgets.find(w => w && w.type === 'host_director' && w.enabled !== false);
        if (!hw) { res.json({ ok: false, error: '当前会话没有下一拍调度控件' }); return; }
        const raw = String((req.body && req.body.nextSpeaker) || '').trim().slice(0, 60);
        const cfg = (hw.config && typeof hw.config === 'object') ? hw.config : {};
        const known = new Set();
        for (const m of ((state.roster && state.roster.members) || [])) if (m && m.name) known.add(String(m.name));
        for (const c of ((state.hud && state.hud.chars) || [])) if (c && c.name) known.add(String(c.name));
        for (const n of String(cfg.supportScope || '').split(/[,，、\s]+/)) if (n.trim()) known.add(n.trim());
        for (const n of Object.keys((cfg.charCamps && typeof cfg.charCamps === 'object') ? cfg.charCamps : {})) known.add(n);
        if (raw && !known.has(raw)) { res.json({ ok: false, error: `下一拍角色「${raw}」不在当前登场角色里` }); return; }
        if (!state.active || typeof state.active !== 'object') state.active = {};
        state.active.nextSpeaker = raw;
        if (raw) hw.config = Object.assign({}, cfg, { lastNext: raw });
        const hostInfo = prompts.currentHostInfo(state);
        const hostName = hostInfo ? hostInfo.name : '主主持';
        stateUtil.addLog(state, 'host', raw ? `手动切换下一拍：${hostName}（接话 ${raw}）` : `手动切换下一拍：${hostName}（不锁定角色）`);
        stateUtil.saveState(state);
        logEvent(`下一拍主持手动切换 → ${hostName}${raw ? `（接话：${raw}）` : '（不锁定角色）'}`);
        res.json({ ok: true, nextSpeaker: raw, hostName, state: publicSummary(state) });
    }));

    // NTR 情景面板的记录投影：直接复用地图感知 / 当前接话视角过滤酒馆历史（只读预览，不另存账本）
    router.post('/ntr/view', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const messages = Array.isArray(req.body && req.body.messages) ? req.body.messages.slice(-40) : [];
        const requestedRaw = req.body && req.body.viewer;
        const requested = typeof requestedRaw === 'string' ? requestedRaw.trim() : '';
        const next = String((state.active && state.active.nextSpeaker) || '').trim();
        const viewer = requested === '__all__' ? '' : ((requested && requested !== '__auto__') ? requested : next);
        const widgets = (state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
        const mapW = widgets.find(w => w && w.type === 'homemap');
        const mapCfg = (req.body && req.body.homeMapConfig) || (mapW && mapW.homeMapConfig) || '';
        let filtered = { history: messages, meta: null, viewer };
        try {
            filtered = perception.filterRoleplayHistory(state, messages, mapCfg, {
                allowGame: true,
                viewer,
                narratorMode: !viewer,
                ignoreGroupNudge: true,
            });
        } catch (err) {
            logEvent(`NTR 记录投影失败：${err && err.message ? err.message : err}`);
        }
        let scene = null;
        try {
            scene = perception.buildSceneView(state, mapCfg, {
                viewer: filtered.viewer || viewer,
                messages,
            });
        } catch (err) {
            logEvent(`NTR 同房舞台计算失败：${err && err.message ? err.message : err}`);
        }
        res.json({ ok: true, viewer: filtered.viewer || viewer, history: filtered.history || messages, meta: filtered.meta || null, scene });
    }));

    // 同房声源（电视等）运行时开关 / 音量：写入 state.soundState，参与回合快照回退
    router.post('/ntr/sound', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const id = String((req.body && req.body.emitter) || '').trim().slice(0, 40);
        if (!id) { res.status(400).json({ ok: false, error: '缺少声源 id' }); return; }
        if (!state.soundState || typeof state.soundState !== 'object') state.soundState = {};
        if (!state.soundState.emitters || typeof state.soundState.emitters !== 'object') state.soundState.emitters = {};
        const cur = state.soundState.emitters[id] && typeof state.soundState.emitters[id] === 'object' ? state.soundState.emitters[id] : {};
        if (req.body && req.body.on !== undefined) cur.on = !!req.body.on;
        if (req.body && req.body.volume !== undefined && Number.isFinite(Number(req.body.volume))) {
            cur.volume = Math.max(0, Math.min(1, Number(req.body.volume)));
        }
        state.soundState.emitters[id] = cur;
        stateUtil.saveState(state);
        logEvent(`同房声源 → ${id} ${cur.on === false ? '关' : '开'}${cur.volume != null ? `（音量 ${Math.round(Number(cur.volume) * 100)}%）` : ''}`);
        res.json({ ok: true, emitter: id, soundState: state.soundState });
    }));

    router.post('/turn/prepare', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const b = req.body || {};
        // 对话模式（Conversation）：只注入对话专用提示词，不改历史、不跑世界/感知/HUD、不注入游戏标签
        if (state.mode === 'conversation') {
            if (state.conversationPromptEnabled === false) {
                res.json({ ok: true, mode: 'conversation', disabled: true, stable: '', turn: '', history: undefined, state: publicSummary(state) });
                return;
            }
            const userName = String(state.playerName || '玩家');
            const rawPrompt = String(state.conversationPrompt || '').trim() || promptPresets.get('conversationRules');
            const stable = rawPrompt.replace(/\{\{\s*(user|player)\s*\}\}/g, userName);
            res.json({ ok: true, mode: 'conversation', disabled: false, stable, turn: '', state: publicSummary(state) });
            return;
        }
        const mode = state.mode === 'game' ? 'game' : 'roleplay';
        const speakerLockActive = mode === 'roleplay' && b.speakerLock === true;
        const targetSpeaker = String(b.targetSpeaker || '').trim();
        if (speakerLockActive && b.lastUserText && b.recordFacts !== false) {
            const names = turnPolicy.collectCandidateNames(state, Array.isArray(b.history) ? b.history : []);
            const applied = turnPolicy.applyPresenceFactsToState(state, turnPolicy.extractPresenceFacts(String(b.lastUserText), names, state.playerName));
            if (applied.length) stateUtil.saveState(state);
        }
        // 作息调度台：生成前把当前时间对应的角色位置同步好（首次补全位置；剧情造成的位置差异记为偏差，不瞬移）
        try {
            const sw = scheduleEngine.findWidget(state);
            if (sw) {
                const sr = scheduleEngine.syncNow(state, sw);
                if (sr.changed) stateUtil.saveState(state);
                if (sr.moved && sr.moved.length) logEvent(`作息调度台：${sr.moved.map(m => `${m.char} ${m.from || '未记录'}→${m.to}`).join('、')}`);
            }
        } catch (err) {
            logEvent(`作息调度台同步失败：${err && err.message ? err.message : err}`);
        }
        const mapCfg = (req.body && req.body.homeMapConfig) || '';
        const hostNow = mode === 'game' ? prompts.currentHostInfo(state) : null;
        // 规则事件归属：默认属于主主持；只有规则/作息控件显式归给配角主持时，配角回合才投喂并消费。
        let includeRuleEvents = true;
        if (hostNow && hostNow.isSupport) {
            const widgets = (state.hud && Array.isArray(state.hud.widgets)) ? state.hud.widgets : [];
            const hw = widgets.find(w => w && w.type === 'host_director' && w.enabled !== false);
            const hcfg = (hw && hw.config && typeof hw.config === 'object') ? hw.config : {};
            const supportName = String(hcfg.supportHostName || '配角主持').trim() || '配角主持';
            const camps = (hcfg.charCamps && typeof hcfg.charCamps === 'object') ? hcfg.charCamps : {};
            const ownerIsSupport = owner => {
                const o = String(owner || '').trim();
                return !!o && (o === supportName || o === '配角主持' || o === '副主持' || o.startsWith('配角')
                    || camps[o] === 'support' || camps[o] === '配角阵营');
            };
            includeRuleEvents = widgets.some(w => w && w.enabled !== false
                && (w.type === 'rules' || w.type === 'schedule') && ownerIsSupport(w.owner));
        }
        // 发送前也评估一次阈值规则：手动改数值 / 上一回合外部改动，能在本回合提示词里立即生效，不必等模型先回一轮。
        if (includeRuleEvents) {
            try {
                const preRuleCfg = (req.body && req.body.ruleConfig) || ruleEngine.readStateRuleConfig(state) || '';
                ruleEngine.applyRuleTrigger(state, preRuleCfg, mapCfg);
            } catch (err) {
                logEvent(`生成前事件规则执行失败：${err && err.message ? err.message : err}`);
            }
        }
        const rawHistory = (req.body && Array.isArray(req.body.history)) ? req.body.history : null;
        let historyOut;
        let ctxMeta = null;
        let viewer = '';
        // 扮演模式，或主持模式且地图声音感知开启（mapSound）：按「当前生成角色 / 在场角色能否听到」处理历史对话（听不清漏字、听不到留空）。
        const mapSound = !!(mode === 'game' && req.body && req.body.mapSound);
        if ((mode === 'roleplay' || mapSound || speakerLockActive) && rawHistory) {
            try {
                if (speakerLockActive) {
                    const filtered = perception.filterRoleplayHistory(state, rawHistory, mapCfg, {
                        viewer: targetSpeaker || undefined,
                        narratorMode: !targetSpeaker,
                        ignoreGroupNudge: true,
                    });
                    ctxMeta = filtered.meta;
                    viewer = (filtered.meta && filtered.meta.viewer) || targetSpeaker || filtered.viewer || '';
                    const effSpeaker = targetSpeaker || viewer || '';
                    historyOut = turnPolicy.rewriteHistoryForSpeaker(filtered.history, effSpeaker, state.playerName);
                    viewer = effSpeaker;
                } else if (mapSound) {
                    // 主持模式 + 地图声音：本拍由 active.nextSpeaker 决定按谁的听觉裁剪历史；
                    // 若它不在角色名单里（例如纯旁白回合），则保留完整历史，只给在场角色算「没听清/没听到」例外。
                    const nextSpeaker = String((state.active && state.active.nextSpeaker) || '').trim();
                    const filtered = perception.filterRoleplayHistory(state, rawHistory, mapCfg, {
                        allowGame: true,
                        viewer: nextSpeaker,
                        narratorMode: true,
                        ignoreGroupNudge: true,
                    });
                    historyOut = filtered.history;
                    ctxMeta = filtered.meta;
                    viewer = filtered.viewer || '';
                } else {
                    // 插件自己的静默生成 = 旁白 / 主持人在写整个场景：历史原文完整保留给旁白，另给在场角色各算一份「实际听到的历史」。
                    // 只有真正的单角色回复（酒馆群聊直接抽某个角色卡回复）才按该角色听觉裁剪历史。
                    const quietMode = !!(req.body && req.body.quietMode) || mapSound;
                    const filtered = perception.filterRoleplayHistory(state, rawHistory, mapCfg, { narratorMode: quietMode, ignoreGroupNudge: quietMode });
                    historyOut = filtered.history;
                    ctxMeta = filtered.meta;
                    viewer = filtered.viewer || '';
                }
            } catch (err) {
                logEvent(`历史听觉过滤失败：${err && err.message ? err.message : err}`);
            }
        }
        const stable = prompts.buildStablePrompt(state, mode);
        const scenePresent = ctxMeta && Array.isArray(ctxMeta.present) ? ctxMeta.present : null;
        const hideQuests = !!(ctxMeta && (ctxMeta.viewer || (scenePresent && scenePresent.length)));
        const viewerRoom = (ctxMeta && ctxMeta.viewerRoom) || '';
        // 配角主持回合：把地图/在场检测到的配角（不要求预先绑定名单）自己的历史聊天与状态存进本拍上下文。
        let supportContext = '';
        if (mode === 'game') {
            try {
                supportContext = prompts.buildSupportContextBlock(state, { history: rawHistory || [] });
            } catch (err) {
                logEvent(`配角聊天上下文注入失败：${err && err.message ? err.message : err}`);
            }
        }
        const turnParts = [];
        if (speakerLockActive && targetSpeaker) {
            const spDecision = turnPolicy.resolveNextSpeaker(state, { history: rawHistory || [], preferredName: targetSpeaker });
            turnParts.push(turnPolicy.buildSpeakerLockBlock(targetSpeaker, spDecision.blocked, state.playerName));
            if (spDecision.blocked.length) logEvent(`扮演发言锁定 → 本拍锁「${targetSpeaker}」，屏蔽：${spDecision.blocked.map(x => x.name + '(' + x.reason + ')').join('、')}`);
        }
        turnParts.push(prompts.buildTurnPrompt(state, mode, {
            homeMapConfig: mapCfg,
            viewer,
            viewerRoom,
            sceneDetailNames: viewer ? null : scenePresent,
            hideQuests,
            includeRuleEvents,
            supportContextBlock: supportContext,
        }));
        if ((mode === 'roleplay' || mapSound) && ctxMeta) {
            const iso = perception.buildContextIsolationBlock(state, mapCfg, ctxMeta);
            if (iso) turnParts.push(iso);
        }
        turnParts.push(prompts.buildDirectorInjection(state, { viewer }));
        const turn = turnParts.filter(Boolean).join('\n\n');
        // 事件规则投喂一次即可；角色位置、窥视标记等由程序改状态，后续回合的感知卡会自动延续
        if (includeRuleEvents && ruleEngine.markRuleEventsDelivered(state)) stateUtil.saveState(state);
        logEvent(`本聊天生效设置 → ${settingsLine(state)}`);
        const hostLog = hostNow ? `｜本拍主持：${hostNow.isSupport ? '配角主持' : '主主持'}「${hostNow.name}」${hostNow.next ? `（下一拍：${hostNow.next}）` : ''}` : '';
        logEvent(`生成前注入提示词 → ${modeLabel(mode)}模式${hostLog}｜固定层 ${stable.length} 字 + 回合层 ${turn.length} 字${state.world.overview ? '（含世界概述）' : '（世界概述为空）'}｜世界「${state.world.name || '未命名'}」`);
        if (ctxMeta) {
            if (ctxMeta.mode === 'narrator' && ctxMeta.knowledge) {
                logEvent(`听觉上下文隔离 → 旁白模式（完整历史保留不截断）｜在场 ${(ctxMeta.present || []).join('、') || '无'}｜已为 ${Object.keys(ctxMeta.knowledge).join('、') || '无'} 生成角色专属听觉历史（漏字「${ctxMeta.missingChar || '□'}」）`);
            } else {
                logEvent(`听觉上下文隔离 → ${ctxMeta.viewer ? `视角 ${ctxMeta.viewer}` : `在场 ${(ctxMeta.audience || []).join('、')}`}｜改写 ${ctxMeta.changed || 0} 段（模糊 ${ctxMeta.masked || 0}，听不到 ${ctxMeta.hidden || 0}，漏字「${ctxMeta.missingChar || '□'}」）`);
            }
        }
        logEvent(`注入内容开头 → 固定层「${brief(stable)}」｜回合层「${brief(turn)}」${supportContext ? '｜已注入配角聊天上下文' : ''}`);
        res.json({
            ok: true,
            mode,
            stable,
            turn,
            history: historyOut,
            contextMeta: ctxMeta || undefined,
            tagManual: state.diceEnabled === true ? prompts.gmFullTagManual(state) : prompts.gmLightTagManual(state),
            state: publicSummary(state),
        });
    }));

    router.post('/turn/process', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const text = String((req.body && req.body.text) || '');
        if (!text) { res.json({ ok: true, text: '', cards: [], effects: [] }); return; }
        if (state.mode === 'conversation' && !(req.body && req.body.force)) {
            res.json({ ok: true, text, cards: [], effects: [], state: publicSummary(state), skipped: true });
            return;
        }
        // 记录本回合开始前的站位，供「听觉上下文隔离」判断这一回合谁在场、谁隔着墙。
        const preScene = {
            mode: state.mode,
            playerName: state.playerName,
            active: JSON.parse(JSON.stringify(state.active || {})),
            hud: { chars: JSON.parse(JSON.stringify((state.hud && state.hud.chars) || [])) },
            world: { npcs: JSON.parse(JSON.stringify((state.world && state.world.npcs) || [])) },
        };
        const preTurnClock = state.active && state.active.gameTime ? JSON.stringify(state.active.gameTime) : '';
        const result = tags.processTurn(state, text, { seed: req.body.seed, cursor: req.body.cursor });
        // 作息调度台：回合推进（模型没用 [time advance] 改动时间时按设置自动走表）→ 按日程跟走 / 记录位置偏差
        try {
            const sw = scheduleEngine.findWidget(state);
            if (sw) {
                const postClock = state.active && state.active.gameTime ? JSON.stringify(state.active.gameTime) : '';
                const timeChanged = postClock !== preTurnClock;
                const sr = scheduleEngine.afterTurn(state, { timeChanged });
                if (sr) {
                    if (sr.advanced) logEvent(`作息调度台：自动推进 ${sr.stepMinutes} 分钟 → ${stateUtil.formatTime(state)}`);
                    if (sr.moved && sr.moved.length) logEvent(`作息调度台：${sr.moved.map(m => `${m.char} ${m.from || '未记录'}→${m.to}（${m.reason}）`).join('、')}`);
                    if (sr.deviations && sr.deviations.length) logEvent(`作息调度台：位置偏差 ${sr.deviations.map(d => `${d.char}实际在${d.actual}（日程${d.expected}）`).join('、')}`);
                }
            }
        } catch (err) {
            logEvent(`作息调度台回合推进失败：${err && err.message ? err.message : err}`);
        }
        // 事件规则插件（阈值触发器）：值变化后按设置页保存的规则通用执行 when → who → actions
        let ruleEvents = [];
        try {
            const ruleCfgRaw = (req.body && req.body.ruleConfig) || ruleEngine.readStateRuleConfig(state) || '';
            ruleEvents = ruleEngine.applyRuleTrigger(state, ruleCfgRaw, (req.body && req.body.homeMapConfig) || '');
            for (const ev of ruleEvents) {
                if (ev.type === 'move_to_peep') logEvent(`规则触发：${ev.ruleName} → ${ev.who} ${ev.fromRoomName}→${ev.toRoomName}（${ev.peepName}）`);
                else if (ev.type === 'move_to_room') logEvent(`规则触发：${ev.ruleName} → ${ev.who} 移动到 ${ev.toRoomName}`);
                else if (ev.type === 'character_reply') logEvent(`发送触发器：${ev.ruleName} → ${ev.who} 主动回复（${ev.auto === false ? '等下次发送' : '自动续写'}）`);
                else if (ev.type === 'send_prompt') logEvent(`发送触发器：${ev.ruleName} → 提示词 → 模型（${ev.auto === false ? '等下次发送' : '自动续写'}）`);
                else if (ev.type === 'narrate') logEvent(`阈值提示注入：${ev.ruleName} → ${String(ev.text || '').slice(0, 160)}`);
            }
        } catch (err) {
            logEvent(`事件规则执行失败：${err && err.message ? err.message : err}`);
        }
        // 本回合移动轨迹：从原始正文识别「走进厨房 / 晃回客厅」等位移，再与最终 [char]/规则站位对账，
        // 供 HUD 地图展示同回合内的进出路径（模型只在结尾写一条最终位置时也能看到中途移动）。
        try {
            const moves = movement.inferTurnMoves(state, (req.body && req.body.homeMapConfig) || '', text, preScene);
            const moveText = movement.formatMoves(moves);
            if (moveText) logEvent(`回合移动 → ${moveText}`);
        } catch (err) {
            state.turnMoves = [];
            logEvent(`回合移动解析失败：${err && err.message ? err.message : err}`);
        }
        // 开场（第 0 回合）已由模型写出并解析完，清掉开场标记，之后按正常回合推进。
        if (state.active && state.active.openingPending) {
            state.active.openingPending = false;
            logEvent('开场场景已生成并解析（TURN 0）');
        }
        // 上一轮已经展示过「倒计时归零」提示，这轮模型看完并演出后清掉。
        if (Array.isArray(state.hud.expiredTimers) && state.hud.expiredTimers.length) state.hud.expiredTimers = [];
        // 扮演模式：把本回合的发生地点 / 当时每个角色的站位记进听力账本，下一轮按能否听到过滤历史。
        try {
            const rec = perception.recordTurn(state, (req.body && req.body.homeMapConfig) || '', {
                text: result.text,
                input: req.body && req.body.playerAction,
                preState: preScene,
            });
            if (rec) logEvent(`听力账本 → 记录第 ${(state.roleplayMemory && state.roleplayMemory.turns || []).length} 段（场景：${rec.roomName || '未知'}），在场：${(rec.participants || []).join('、') || '无'}`);
        } catch (err) {
            logEvent(`听力账本记录失败：${err && err.message ? err.message : err}`);
        }
        stateUtil.saveState(state);
        const tagCount = Array.isArray(result.tagsSeen) ? result.tagsSeen.length : 0;
        const errCount = Array.isArray(result.errors) ? result.errors.length : 0;
        logEvent(`解析回复 → 识别 ${tagCount} 个标签，生成 ${(result.cards || []).length} 张卡片${errCount ? `，${errCount} 个标签执行失败` : ''}`);
        res.json({
            ok: true,
            text: result.text,
            stageText: result.stageText,
            cards: result.cards,
            effects: result.effects,
            choices: result.choices,
            qte: result.qte,
            scene: result.scene,
            private: result.private,
            errors: result.errors,
            tagsSeen: result.tagsSeen,
            nextCursor: result.nextCursor,
            stateChanged: result.stateChanged,
            ruleEvents: ruleEvents.length ? ruleEvents : undefined,
            state: publicSummary(state),
        });
    }));

    router.post('/turn/snapshot', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const key = Number(req.body && req.body.key);
        if (!Number.isFinite(key) || key < 0) { res.status(400).json({ ok: false, error: '消息序号无效' }); return; }
        const ok = stateUtil.saveTurnSnap(state.chatId, key, state);
        res.json({ ok: true, key: Math.floor(key), saved: !!ok });
    }));

    router.get('/turn/snapshots', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const data = stateUtil.loadTurnSnaps(state.chatId);
        res.json({ ok: true, keys: Object.keys(data.snaps).map(Number).sort((a, b) => a - b) });
    }));

    router.post('/turn/rollback', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const key = Number(req.body && req.body.key);
        if (!Number.isFinite(key) || key < 0) { res.status(400).json({ ok: false, error: '消息序号无效' }); return; }
        const r = stateUtil.rollbackTurnSnap(state, key);
        if (!r.ok) { res.json({ ok: true, rolledBack: false, reason: r.reason || '' }); return; }
        stateUtil.saveState(state);
        logEvent(`删除 / 重生成记录 → 状态已回退到第 ${r.key} 条消息之前`);
        res.json({ ok: true, rolledBack: true, state: publicSummary(state) });
    }));

    router.post('/roll', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const body = req.body || {};
        const result = rulesets.resolveCheck(state, body, {});
        if (!result.ok) { res.status(400).json(result); return; }
        stateUtil.addLog(state, 'dice', result.card, result);
        stateUtil.saveState(state);
        logEvent(`手动掷骰 → ${result.who || ''} ${result.expression || ''}${result.total != null ? ` = ${result.total}` : ''}`);
        res.json({ ok: true, result });
    }));

    router.post('/opening/clear', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        state.active.openingPending = false;
        stateUtil.saveState(state);
        res.json({ ok: true, state: publicSummary(state) });
    }));

    router.post('/director/push', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const style = String((req.body && req.body.style) || 'natural');
        state.director.pushStory = state.director.pushStory && state.director.pushStory.style === style ? null : { style, armedAt: new Date().toISOString() };
        stateUtil.saveState(state);
        res.json({ ok: true, pushStory: state.director.pushStory });
    }));

    router.post('/director/plot', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const patch = (req.body && req.body.secretPlot) || {};
        Object.assign(state.director.secretPlot, patch);
        stateUtil.saveState(state);
        res.json({ ok: true, secretPlot: state.director.secretPlot });
    }));

    router.post('/stage', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const patch = (req.body && req.body.stage) || {};
        if (patch.background != null) state.stage.background = String(patch.background).slice(0, 600);
        if (Array.isArray(patch.sprites)) state.stage.sprites = patch.sprites.slice(0, 12).map(s => ({ name: String(s.name || '').slice(0, 80), side: s.side === 'right' ? 'right' : 'left', expression: String(s.expression || '').slice(0, 40), url: String(s.url || '').slice(0, 600), size: Math.max(20, Math.min(100, Number(s.size) || 60)), opacity: Math.max(0.1, Math.min(1, Number(s.opacity) || 1)) }));
        stateUtil.saveState(state);
        res.json({ ok: true, stage: state.stage });
    }));
}

module.exports = { registerTurnRoutes };
});

__def("routes/world.js", function (module, exports, require, __dirname, Buffer) {
'use strict';

// 世界设定：初始化 / 生成提示词 / 手动修改
const { getState, logEvent, guard } = require('./kit');
const { publicSummary } = require('./summary');
const { settingsLine } = require('../engine/report');
const world = require('../engine/world');
const worldgen = require('../engine/worldgen');

function registerWorldRoutes(router) {
    router.post('/world/init', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const input = (req.body && (req.body.world ?? req.body.jsonText)) || {};
        world.initWorld(state, input, { chatIndex: req.body && req.body.chatIndex, reset: !!(req.body && req.body.reset) });
        const w = state.world;
        logEvent(`界面设置已保存 → ${settingsLine(state)}`);
        res.json({ ok: true, state: publicSummary(state) });
    }));

    router.post('/worldgen/prompt', guard((req, res) => {
        const b = req.body || {};
        const customHudWidgets = Array.isArray(b.customHudWidgets) && b.customHudWidgets.length ? b.customHudWidgets : undefined;
        const ctx = {
            rating: b.rating === 'nsfw' ? 'nsfw' : 'sfw',
            language: b.language || 'Chinese',
            playerName: b.playerName || null,
            personaCard: b.personaCard || null,
            partyNames: Array.isArray(b.partyNames) ? b.partyNames.slice(0, 20) : [],
            partyCards: Array.isArray(b.partyCards) && b.partyCards.length ? b.partyCards.slice(0, 20) : undefined,
            gmCharacterCard: b.gmCharacterCard || null,
            // 用户自己定了控件时，跟 Marinara 一样关掉 AI 设计控件，改用 <user_hud_widgets>
            enableCustomWidgets: customHudWidgets ? false : b.enableCustomWidgets !== false,
            customHudWidgets,
            lorebookContext: b.lorebookContext || undefined,
            rulesetWorldGuidance: b.rulesetWorldGuidance || undefined,
            gameSystemPrompt: b.gameSystemPrompt || undefined,
            gameSpecialInstructions: b.gameSpecialInstructions || undefined,
        };
        const userOpts = {
            genre: b.genre, setting: b.setting, tone: b.tone, difficulty: b.difficulty,
            playerGoals: b.playerGoals, preferences: b.preferences,
        };
        try {
            res.json({
                ok: true,
                system: worldgen.buildSetupPrompt(ctx),
                user: worldgen.buildSetupUserMessage(userOpts),
                prompt: worldgen.buildFullSetupPrompt(ctx, userOpts),
            });
        } catch (err) {
            res.status(500).json({ ok: false, error: String(err && err.message || err) });
        }
    }));

    router.post('/world/edit', guard((req, res) => {
        const state = getState(req, res);
        if (!state) return;
        const { section, patch } = req.body || {};
        const result = world.editData(state, String(section || ''), patch);
        if (!result.ok) { res.status(400).json(result); return; }
        logEvent(`手动修改世界设置 → ${section || '未知区块'}：${Object.keys(patch || {}).join('、') || '（空）'}`);
        res.json({ ok: true, state: publicSummary(state) });
    }));
}

module.exports = { registerWorldRoutes };
});

/* ================= 模块加载器 ================= */
var __cache = Object.create(null);
function __builtin(id) {
    switch (id) {
        case 'node:fs': case 'fs': return __fsShim;
        case 'node:path': case 'path': return __pathShim;
        case 'node:crypto': case 'crypto': return __cryptoShim;
        case 'express': return __expressShim;
    }
    return undefined;
}
function __load(id) {
    var b = __builtin(id);
    if (b !== undefined) return b;
    if (__cache[id]) return __cache[id].exports;
    if (!__defs[id]) throw new Error('marinara-local: missing module ' + id);
    var module = { exports: {} };
    __cache[id] = module;
    var req = function (r) {
        var bb = __builtin(r);
        if (bb !== undefined) return bb;
        var target = r;
        if (r.charAt(0) === '.') {
            target = __pathNorm(__pathShim.dirname('/' + id) + '/' + r);
            if (!/\.js$/.test(target)) target += '.js';
        }
        return __load(target.replace(/^\//, ''));
    };
    var dir = '/marinara' + __pathShim.dirname('/' + id).replace(/\/$/, '');
    __defs[id](module, module.exports, req, dir, __Buffer);
    return module.exports;
}

var __server = __load('index.js');
var __routes = [];
var __router = {
    use: function () {},
    get: function (p, h) { __routes.push({ method: 'GET', pattern: p, handler: h }); },
    post: function (p, h) { __routes.push({ method: 'POST', pattern: p, handler: h }); },
};
var __initP = null;
function __init() {
    if (!__initP) {
        __initP = (async function () {
            await __fsReady();
            await __server.init(__router);
        })();
    }
    return __initP;
}
function __match(pattern, pathname) {
    var p = pattern.split('/');
    var u = pathname.split('/');
    if (p.length !== u.length) return null;
    var params = {};
    for (var i = 0; i < p.length; i++) {
        if (p[i].charAt(0) === ':') params[p[i].slice(1)] = decodeURIComponent(u[i] || '');
        else if (p[i] !== u[i]) return null;
    }
    return params;
}
async function __call(method, urlStr, body) {
    await __init();
    var parts = String(urlStr).split('?');
    var pathname = parts[0];
    var query = {};
    new URLSearchParams(parts[1] || '').forEach(function (v, k) { query[k] = v; });
    var M = String(method || 'GET').toUpperCase();
    for (var i = 0; i < __routes.length; i++) {
        var r = __routes[i];
        if (r.method !== M) continue;
        var params = __match(r.pattern, pathname);
        if (!params) continue;
        var result = null;
        var status = 200;
        var reqBody = {};
        if (body !== undefined && body !== null) {
            try { reqBody = __sanitizeRequest(JSON.parse(JSON.stringify(body))); } catch (_) { reqBody = __sanitizeRequest(body); }
        }
        var req = { method: M, body: reqBody, query: query, params: params, headers: {}, get: function () { return ''; } };
        var res = {
            status: function (c) { status = c; return this; },
            json: function (d) { result = d; },
            sendFile: function (full) { result = __fsPathToUrl.get(__pathNorm(full)) || null; },
            setHeader: function () {},
            end: function () { result = null; },
            send: function () {},
        };
        try {
            await r.handler(req, res);
        } catch (err) {
            try { console.error('[marinara-local]', r.method, r.pattern, err); } catch (_) {}
            return { status: 500, data: { ok: false, error: String((err && err.message) || err) } };
        }
        return { status: status, data: __rewriteResponse(result) };
    }
    return { status: 404, data: null, missing: true };
}
global.MarinaraLocalEngine = { init: __init, call: __call, _fs: __fsShim, _routes: __routes };

})(typeof window !== 'undefined' ? window : globalThis);
