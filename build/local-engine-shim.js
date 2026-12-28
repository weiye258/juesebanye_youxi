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
