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
