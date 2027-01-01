const BASE = '/api/plugins/marinara-engine';

// 当前酒馆聊天的消息条数：检查点用它记录「聊天记录位置」，恢复时才能把聊天记录一起回退（取不到返回 null）
async function chatIndexNow() {
    try {
        const m = await import('/scripts/st-context.js');
        const c = m.getContext();
        return Array.isArray(c && c.chat) ? c.chat.length : null;
    } catch (_) { return null; }
}

export const api = {
    async status() {
        return request('GET', '/status');
    },
    async state(chatId) {
        return request('GET', `/state?chatId=${encodeURIComponent(chatId)}`);
    },
    async existingWidgets() {
        // 单独请求、不触发 request() 的「404 自动切本地引擎」：旧版服务端插件还没重启时这个接口不存在，应安静返回空。
        if (remoteMissing || forceLocalMode()) {
            try { const r = await localRequest('GET', '/widgets/existing'); return (r && r.ok) ? r : { ok: true, widgets: [] }; }
            catch (_) { return { ok: true, widgets: [] }; }
        }
        try {
            const res = await fetch(`${BASE}/widgets/existing`, { method: 'GET' });
            const ct = String(res.headers.get('content-type') || '');
            if (!res.ok || !/json/i.test(ct)) return { ok: true, widgets: [] };
            const data = await res.json();
            return data && data.ok ? data : { ok: true, widgets: [] };
        } catch (_) { return { ok: true, widgets: [] }; }
    },
    async launchSetup(chatId, payload) {
        return request('POST', '/session/launch-setup', Object.assign({ chatId }, payload || {}));
    },
    async applyBlueprint(chatId, blueprint) {
        return request('POST', '/session/apply-blueprint', { chatId, blueprint, chatIndex: await chatIndexNow() });
    },
    async markReady(chatId) {
        return request('POST', '/session/mark-ready', { chatId });
    },
    async claimStart(chatId, opts = {}) {
        return request('POST', '/session/claim-start', Object.assign({ chatId }, opts || {}));
    },
    async turnPolicy(chatId, payload = {}) {
        return request('POST', '/turn/policy', Object.assign({ chatId }, payload || {}));
    },
    async setRoleplayLock(chatId, enabled) {
        return request('POST', '/session/rp-lock', { chatId, enabled: enabled !== false });
    },
    async syncRoster(chatId, roster) {
        return request('POST', '/roster/sync', Object.assign({ chatId }, roster || {}));
    },
    async mode(chatId, mode) {
        return request('POST', '/mode', { chatId, mode });
    },
    async setHostNext(chatId, nextSpeaker) {
        return request('POST', '/host/next', { chatId, nextSpeaker });
    },
    async prepare(chatId, extra = {}) {
        return request('POST', '/turn/prepare', Object.assign({ chatId }, extra || {}));
    },
    async ntrView(chatId, messages = [], viewer = '', extra = {}) {
        return request('POST', '/ntr/view', Object.assign({
            chatId,
            messages: Array.isArray(messages) ? messages : [],
            viewer: String(viewer == null ? '' : viewer),
        }, extra || {}));
    },
    async ntrSound(chatId, emitter, patch = {}) {
        return request('POST', '/ntr/sound', Object.assign({ chatId, emitter: String(emitter || '') }, patch || {}));
    },
    async prompt(chatId, part = 'both', extra = {}) {
        return request('POST', '/prompt', Object.assign({ chatId, part }, extra || {}));
    },
    async process(chatId, text, extra = {}) {
        return request('POST', '/turn/process', Object.assign({ chatId, text }, extra || {}));
    },
    async turnSnapshot(chatId, key) {
        return request('POST', '/turn/snapshot', { chatId, key });
    },
    async turnRollback(chatId, key) {
        return request('POST', '/turn/rollback', { chatId, key });
    },
    async turnSnapshots(chatId) {
        return request('GET', `/turn/snapshots?chatId=${encodeURIComponent(chatId)}`);
    },
    async roll(chatId, payload) {
        return request('POST', '/roll', Object.assign({ chatId }, payload));
    },
    async initWorld(chatId, world) {
        return request('POST', '/world/init', { chatId, world, chatIndex: await chatIndexNow() });
    },
    async worldgenPrompt(payload) {
        return request('POST', '/worldgen/prompt', payload || {});
    },
    async saveWidgets(chatId, widgets) {
        return request('POST', '/widgets/save', { chatId, widgets });
    },
    async scheduleAction(chatId, payload) {
        const body = Object.assign({ chatId }, payload || {});
        if (remoteMissing || forceLocalMode()) return localRequest('POST', '/schedule/action', body);
        return scheduleRawFetch(body);
    },
    async schedulePing(chatId) {
        return this.scheduleAction(chatId, { action: 'ping' });
    },
    async generateAssets(chatId, opts = {}) {
        return request('POST', '/assets/generate', Object.assign({}, opts, { chatId }));
    },
    async clearOpening(chatId) {
        return request('POST', '/opening/clear', { chatId });
    },
    async editWorld(chatId, section, patch) {
        return request('POST', '/world/edit', { chatId, section, patch });
    },
    async rulesets() {
        return request('POST', '/ruleset/list', {});
    },
    async importRuleset(ruleset) {
        return request('POST', '/ruleset/import', { ruleset });
    },
    async selectRuleset(chatId, id) {
        return request('POST', '/ruleset/select', { chatId, id });
    },
    async setSheet(chatId, name, sheet) {
        return request('POST', '/party/sheet', { chatId, name, sheet });
    },
    async updateChar(chatId, name, patch) {
        return request('POST', '/char/update', { chatId, name, patch });
    },
    async checkpoint(chatId, label) {
        return request('POST', '/checkpoint/create', { chatId, label, chatIndex: await chatIndexNow() });
    },
    async restore(chatId, id) {
        return request('POST', '/checkpoint/restore', { chatId, id });
    },
    async endSession(chatId, summary) {
        return request('POST', '/session/end', { chatId, summary, chatIndex: await chatIndexNow() });
    },
    async startSession(chatId) {
        return request('POST', '/session/start', { chatId });
    },
    async pushStory(chatId, style = 'natural') {
        return request('POST', '/director/push', { chatId, style });
    },
    async setPlot(chatId, secretPlot) {
        return request('POST', '/director/plot', { chatId, secretPlot });
    },
    async setStage(chatId, stage) {
        return request('POST', '/stage', { chatId, stage });
    },
    async reset(chatId) {
        return request('POST', '/state/reset', { chatId });
    },
    async log(chatId, lines = 60) {
        return request('GET', `/log?chatId=${encodeURIComponent(chatId)}&lines=${lines}`);
    },
    async promptPresets() {
        return request('GET', '/prompts/presets');
    },
    async savePromptPresets(patch) {
        return request('POST', '/prompts/presets', { presets: patch });
    },
    async savePromptPreset(key, text) {
        return request('POST', '/prompts/presets', { key, text });
    },
    async resetPromptPreset(key) {
        return request('POST', '/prompts/presets/reset', key ? { key } : {});
    },
    async llmLogAppend(chatId, entry) {
        return request('POST', '/llm-log/append', { chatId, entry });
    },
    async llmLogList(chatId) {
        return request('GET', `/llm-log/list?chatId=${encodeURIComponent(chatId)}`);
    },
    async llmLogClear(chatId) {
        return request('POST', '/llm-log/clear', { chatId });
    },
    isLocal() { return remoteMissing || forceLocalMode(); },
};

let csrfToken = null;
// 作息调度台专用：不走 request() 的「404 自动切本地引擎」兜底。
// 服务端插件还停留在旧版（没有 /schedule/action / 不认识 schedule 控件）时，明确报错让用户重启一次酒馆，
// 避免悄悄切到本地引擎导致状态对不上，或把 schedule 控件按旧规则存成别的类型。
async function scheduleRawFetch(body) {
    const opts = { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) };
    let res = null;
    try {
        opts.headers['X-CSRF-Token'] = await getCsrfToken();
        res = await fetch(`${BASE}/schedule/action`, opts);
        if (res.status === 403) {
            opts.headers['X-CSRF-Token'] = await getCsrfToken(true);
            res = await fetch(`${BASE}/schedule/action`, opts);
        }
    } catch (err) {
        throw new Error('连接不上 Marinara 插件服务：' + (err && err.message ? err.message : err));
    }
    const ct = String(res.headers.get('content-type') || '');
    let data = null;
    if (/json/i.test(ct)) { try { data = await res.json(); } catch (_) { data = null; } }
    if (!res.ok || !data || data.ok !== true) {
        if (res.status === 404 || !/json/i.test(ct)) {
            throw new Error('服务端插件还是旧版本（缺少作息调度台接口）：请重启一次 SillyTavern，再回来保存 / 使用');
        }
        throw new Error((data && data.error) || `作息调度台请求失败（状态码 ${res.status}）`);
    }
    return data;
}
// 纯前端模式：酒馆服务端没装（或没启用）server-plugin 时，自动切到打在扩展里的浏览器本地引擎
// （同一套引擎代码打包进 vendor/marinara-engine.local.js，数据存浏览器 IndexedDB，所以扩展只靠酒馆「安装扩展」填 Git URL 就能用）
let remoteMissing = false;
let localEnginePromise = null;

function forceLocalMode() {
    try { return localStorage.getItem('marinara_force_local') === '1'; } catch (_) { return false; }
}

function loadLocalEngine() {
    if (localEnginePromise) return localEnginePromise;
    localEnginePromise = new Promise((resolve, reject) => {
        const boot = async () => {
            if (window.MarinaraLocalEngine) { await window.MarinaraLocalEngine.init(); resolve(window.MarinaraLocalEngine); return; }
            const src = new URL('../vendor/marinara-engine.local.js', import.meta.url).href;
            await new Promise((ok, fail) => {
                const s = document.createElement('script');
                s.src = src;
                s.async = true;
                s.onload = ok;
                s.onerror = () => fail(new Error('本地引擎脚本加载失败'));
                document.head.appendChild(s);
            });
            if (!window.MarinaraLocalEngine) throw new Error('本地引擎初始化失败');
            await window.MarinaraLocalEngine.init();
            resolve(window.MarinaraLocalEngine);
        };
        boot().catch(reject);
    });
    return localEnginePromise;
}

async function localRequest(method, path, body) {
    let eng;
    try {
        eng = await loadLocalEngine();
    } catch (err) {
        throw new Error('本地引擎启动失败：' + (err && err.message ? err.message : err));
    }
    const r = await eng.call(method, path, body);
    const data = r && r.data;
    if (!r || r.status >= 400 || (data && data.ok === false)) {
        throw new Error((data && data.error) || `请求失败（状态码 ${(r && r.status) || 0}）`);
    }
    return data;
}

async function getCsrfToken(force = false) {
    if (csrfToken && !force) return csrfToken;
    const r = await fetch('/csrf-token');
    const j = await r.json();
    csrfToken = j && j.token ? j.token : '';
    return csrfToken;
}

async function request(method, path, body) {
    if (remoteMissing || forceLocalMode()) return localRequest(method, path, body);
    const opts = { method, headers: { 'Content-Type': 'application/json' } };
    if (method !== 'GET') opts.headers['X-CSRF-Token'] = await getCsrfToken();
    if (body !== undefined) opts.body = JSON.stringify(body);
    let res;
    try {
        res = await fetch(`${BASE}${path}`, opts);
        if (res.status === 403 && method !== 'GET') {
            opts.headers['X-CSRF-Token'] = await getCsrfToken(true);
            res = await fetch(`${BASE}${path}`, opts);
        }
    } catch (err) {
        throw new Error(`连接不上 Marinara 插件服务：${err.message}`);
    }
    // 服务端插件不存在（酒馆没装 server-plugin / 没开 server plugins）：返回的不是插件 JSON → 自动用浏览器本地引擎
    const ct = String(res.headers.get('content-type') || '');
    if (res.status === 404 || !/json/i.test(ct)) {
        remoteMissing = true;
        console.info('[Marinara] 未检测到服务端插件，自动切换为浏览器本地引擎（数据保存在本机浏览器）');
        return localRequest(method, path, body);
    }
    let data = null;
    try { data = await res.json(); } catch (_) { /* ignore */ }
    if (!res.ok || (data && data.ok === false)) {
        throw new Error((data && data.error) || `请求失败（状态码 ${res.status}）`);
    }
    return data;
}
