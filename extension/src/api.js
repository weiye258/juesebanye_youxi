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
    async syncRoster(chatId, roster) {
        return request('POST', '/roster/sync', Object.assign({ chatId }, roster || {}));
    },
    async mode(chatId, mode) {
        return request('POST', '/mode', { chatId, mode });
    },
    async prepare(chatId) {
        return request('POST', '/turn/prepare', { chatId });
    },
    async prompt(chatId, part = 'both') {
        return request('POST', '/prompt', { chatId, part });
    },
    async process(chatId, text) {
        return request('POST', '/turn/process', { chatId, text });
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
};

let csrfToken = null;

async function getCsrfToken(force = false) {
    if (csrfToken && !force) return csrfToken;
    const r = await fetch('/csrf-token');
    const j = await r.json();
    csrfToken = j && j.token ? j.token : '';
    return csrfToken;
}

async function request(method, path, body) {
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
    let data = null;
    try { data = await res.json(); } catch (_) { /* ignore */ }
    if (!res.ok || (data && data.ok === false)) {
        throw new Error((data && data.error) || `请求失败（状态码 ${res.status}）`);
    }
    return data;
}
