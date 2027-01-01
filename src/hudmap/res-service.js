// 言渊台 3D 地图台资源服务自动发现（自带的酒馆服务端插件 yanyuantai-3d-res，独立端口 8760）。
// 优先向酒馆服务端插件 yanyuantai-3d-res 查询已拉起的资源服务端口，再回退直连探测 8760 端口。
// 仅当用户未手动填写自定义地址（留空或为默认地址）且开启 autoResource 时自动改写 resourceBase。
export const DEFAULT_MAP3D_RESOURCE_BASE = 'http://127.0.0.1:8760';
export const DEFAULT_MAP3D_PORT = 8760;
export const RES_PLUGIN_API = '/api/plugins/yanyuantai-3d-res';
// 旧版本默认地址：老存档里 resourceBase 可能还是它，视作「未手填」继续自动发现
const LEGACY_DEFAULT_BASES = ['http://127.0.0.1:8752'];

let cache = { base: '', ts: 0 };
const CACHE_TTL_MS = 30000;

export function _resetMap3dResourceCache() { cache = { base: '', ts: 0 }; }

export function pickResourceHost(hostname) {
    const h = String(hostname || '').trim();
    if (!h || h === 'localhost' || h === '127.0.0.1') return '127.0.0.1';
    return h;
}

async function fetchJson(url, opts = {}, timeoutMs = 1200) {
    const fetchImpl = opts.fetchImpl || (typeof fetch === 'function' ? fetch.bind(globalThis) : null);
    if (!fetchImpl) return { ok: false, status: 0, json: null };
    let timer = null;
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    try {
        const req = { signal: ctrl ? ctrl.signal : undefined, cache: 'no-store' };
        if (opts.credentials) req.credentials = opts.credentials;
        if (opts.headers) req.headers = opts.headers;
        const timeoutP = new Promise(resolve => {
            timer = setTimeout(() => { if (ctrl) try { ctrl.abort(); } catch (_) {} resolve(null); }, timeoutMs);
        });
        const resp = await Promise.race([fetchImpl(url, req).catch(() => null), timeoutP]);
        if (!resp || !resp.ok) return { ok: false, status: (resp && resp.status) || 0, json: null };
        const json = await Promise.race([
            resp.json().catch(() => null),
            new Promise(resolve => { setTimeout(() => resolve(null), timeoutMs); }),
        ]);
        return { ok: true, status: resp.status || 200, json };
    } catch (_) {
        return { ok: false, status: 0, json: null };
    } finally {
        if (timer) clearTimeout(timer);
    }
}

function isHealthyPayload(json) {
    return !!(json && json.ok && (json.service === 'yanyuantai-3d-res' || Array.isArray(json.models)));
}

export async function resolveMap3dResourceBase(opts = {}) {
    const configured = String(opts.configuredBase || '').trim().replace(/\/+$/, '');
    const autoResource = opts.autoResource !== false;
    if (!autoResource) return { base: configured || DEFAULT_MAP3D_RESOURCE_BASE, source: 'manual-off' };
    // 用户手动填了非默认自定义地址：尊重手填，不强行改写
    if (configured && configured !== DEFAULT_MAP3D_RESOURCE_BASE && !LEGACY_DEFAULT_BASES.includes(configured)) {
        return { base: configured, source: 'manual' };
    }
    const now = Date.now();
    if (!opts.force && cache.base && now - cache.ts < CACHE_TTL_MS) {
        return { base: cache.base, source: 'cache' };
    }
    const timeoutMs = Math.max(200, Number(opts.timeoutMs) || 1200);
    const getCtx = opts.getContext || (() => {
        try { return typeof window !== 'undefined' && window.SillyTavern ? window.SillyTavern.getContext() : null; }
        catch (_) { return null; }
    });
    const locHost = opts.hostname !== undefined ? opts.hostname
        : (typeof location !== 'undefined' && location.hostname ? location.hostname : '127.0.0.1');
    const resHost = pickResourceHost(locHost);
    const port = Number(opts.port) || DEFAULT_MAP3D_PORT;
    const remember = (base, source, extra) => {
        cache = { base, ts: now };
        return Object.assign({ base, source }, extra || {});
    };

    // 1) 问酒馆服务端插件 yanyuantai-3d-res（带页面 CSRF 头）
    try {
        const ctx = getCtx() || {};
        const headers = typeof ctx.getRequestHeaders === 'function' ? ctx.getRequestHeaders() : undefined;
        const st = await fetchJson(RES_PLUGIN_API + '/status', { fetchImpl: opts.fetchImpl, credentials: 'same-origin', headers }, timeoutMs);
        const s = st.json;
        if (st.ok && s && s.ok && s.running && Number(s.port)) {
            const p = Number(s.port);
            const base = 'http://' + resHost + ':' + p;
            const chk = await fetchJson(base + '/api/info', { fetchImpl: opts.fetchImpl }, Math.min(timeoutMs, 1500));
            if (chk.ok && isHealthyPayload(chk.json)) return remember(base, 'plugin', { port: p });
        }
    } catch (_) { /* ignore */ }

    // 2) 直连探测：跨机访问酒馆时先探酒馆所在主机，再探本机 127.0.0.1
    const directHosts = resHost !== '127.0.0.1' ? [resHost, '127.0.0.1'] : ['127.0.0.1'];
    for (const h of directHosts) {
        const base = 'http://' + h + ':' + port;
        const chk = await fetchJson(base + '/api/info', { fetchImpl: opts.fetchImpl }, timeoutMs);
        if (chk.ok && isHealthyPayload(chk.json)) return remember(base, 'direct', { port });
    }

    return { base: DEFAULT_MAP3D_RESOURCE_BASE, source: 'fallback', port };
}
