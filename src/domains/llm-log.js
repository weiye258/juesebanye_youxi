// 大模型日志 + 静默生成（P3 从 index.js 搬出）
//
// 职责：
//   · quietGenerate(opts)：包一层酒馆的 generateQuietPrompt，前后维护 rt.quietDepth / rt.quietCaptured，
//     结束后把「发给模型的内容 + 模型返回 + tokens 估算」写入服务端日志（data/llm-logs/<chatId>.json）。
//   · captureFinalRequest(role, text)：在酒馆事件里拍下「最终真正发给模型的消息」（只在静默生成期间）。
//   · estimateTokens / estimateCachedTokens / llmLogKind / nowMs：token 估算与日志分类。
//
// 外部依赖通过 createLlmLog(deps) 注入，避免模块反向依赖 index.js：
//   deps.getChatId()         → 当前聊天 id（空字符串 = 没有聊天）
//   deps.getSettings()       → 插件设置对象
//   deps.getUi()             → 主面板控制器（可选；日志页打开时刷新列表）
//   deps.getTokenCountAsync  → 酒馆分词器函数（可空）
//   deps.runQuiet(opts)      → 酒馆 generateQuietPrompt
import { api } from '../api.js';
import { rt } from '../state/store.js';

export function createLlmLog(deps = {}) {
    const getChatId = typeof deps.getChatId === 'function' ? deps.getChatId : () => '';
    const getSettings = typeof deps.getSettings === 'function' ? deps.getSettings : () => ({});
    const getUi = typeof deps.getUi === 'function' ? deps.getUi : () => null;
    const getTokenCountAsync = typeof deps.getTokenCountAsync === 'function' ? deps.getTokenCountAsync : null;
    const runQuiet = typeof deps.runQuiet === 'function' ? deps.runQuiet : async () => { throw new Error('quietGenerate: runQuiet 未注入'); };
    const runNormal = typeof deps.runNormal === 'function' ? deps.runNormal : null;

    // chatId -> 上一次请求的 messages[]（用于估算缓存命中前缀）
    const lastLlmRequest = new Map();

    // 把「最终发给模型的消息」存进 rt.quietCaptured（只在插件自己的静默生成期间记录；Chat Completion 接口给 messages 数组，Text Completion 给整段 prompt）
    function captureFinalRequest(role, text) {
        if (rt.quietDepth <= 0) return;
        if (role === 'chat') {
            if (!Array.isArray(text)) return;
            rt.quietCaptured = text.map(m => ({
                role: String((m && m.role) || ''),
                content: typeof (m && m.content) === 'string' ? m.content : JSON.stringify(m && m.content != null ? m.content : ''),
            }));
        } else if (role === 'prompt') {
            if (typeof text !== 'string') return;
            rt.quietCaptured = [{ role: 'text', content: text }];
        }
    }

    // 给「日志」页里的一次模型调用起个中文名
    // 当前这一拍实际接话的主持人（与 turns-start 的署名规则保持一致）
    function currentHostLabel(st) {
        const widgets = (st && st.hud && Array.isArray(st.hud.widgets)) ? st.hud.widgets : [];
        const w = widgets.find(x => x && x.type === 'host_director' && x.enabled !== false);
        if (!w) return null;
        const cfg = (w.config && typeof w.config === 'object') ? w.config : {};
        if (cfg.hostControl === false) return null;
        const next = String((st.active && st.active.nextSpeaker) || '').trim();
        const support = String(cfg.supportHostName || '配角主持').trim();
        const scope = String(cfg.supportScope || '').split(/[,，、\s]+/).map(s => s.trim()).filter(Boolean);
        const camps = (cfg.charCamps && typeof cfg.charCamps === 'object') ? cfg.charCamps : {};
        const campSupport = next && (camps[next] === 'support' || camps[next] === '配角阵营');
        const isSupport = !!next && (next === support || scope.includes(next) || campSupport);
        const name = String((isSupport ? support : (cfg.mainHostName || '主主持')) || (isSupport ? '配角主持' : '主主持')).trim();
        return { role: isSupport ? 'support' : 'main', roleLabel: isSupport ? '配角主持' : '主主持', name, next };
    }

    // 从真正发给模型的请求里读取本拍主持人标记，避免用前端可能过期的 rt.state 把主/配主持标反。
    function hostLabelFromMessages(messages) {
        if (!Array.isArray(messages)) return null;
        let text = '';
        for (const m of messages) {
            if (!m) continue;
            const c = typeof m.content === 'string'
                ? m.content
                : (Array.isArray(m.content) ? m.content.map(x => (x && x.text) || '').join('\n') : '');
            if (c && c.includes('本拍主持人：')) { text = c; break; }
        }
        if (!text) return null;
        const hm = /本拍主持人：\s*([^\n（(]+?)\s*[（(]([^\n）)]*)[）)]/.exec(text);
        if (!hm) return null;
        const role = /配角/.test(hm[2] || '') ? 'support' : 'main';
        const roleLabel = role === 'support' ? '配角主持' : '主主持';
        const name = String(hm[1] || '').trim();
        const nm = /上一拍调度指定的下一拍接话\s*\/\s*行动对象：\s*([^\n]+)/.exec(text);
        const next = nm ? String(nm[1] || '').trim().replace(/^[「“"']+|[」”"']+$/g, '') : '';
        if (!name) return null;
        return { role, roleLabel, name, next };
    }

    function llmLogKind(quietName) {
        const n = String(quietName || '');
        if (n.includes('开场')) return '开场场景';
        if (n.includes('玩家回合')) return '玩家回合';
        if (n.includes('下一步')) return '让主持人继续';
        if (n.includes('重绘地图')) return '重绘地图';
        if (n.includes('战斗')) return '战斗遭遇';
        if (n.includes('世界蓝图')) return '世界生成';
        if (n.includes('润色')) return '世界观润色';
        if (n.includes('导演')) return '导演指令';
        return '语言模型调用';
    }

    // 估算一条消息 / 一段文本的 tokens（用酒馆自带分词器；不同模型分词有差异，界面上会标「估算」）
    async function estimateTokens(text) {
        const s = String(text == null ? '' : text);
        if (!s) return 0;
        if (!getTokenCountAsync) return null;
        try {
            const n = await getTokenCountAsync(s);
            return Number.isFinite(n) ? Math.round(n) : null;
        } catch (_) { return null; }
    }

    // 估算「缓存命中」的输入 tokens：和同一聊天的上一次请求相比，开头完全相同的消息 / 文字前缀算命中（平台的上下文缓存按前缀命中）
    // 说明：这是按我们发给模型的内容估的，平台实际缓存命中量以账单为准
    async function estimateCachedTokens(cur, prev) {
        if (!Array.isArray(cur) || !Array.isArray(prev) || !prev.length) return null;
        let sum = 0;
        const n = Math.min(cur.length, prev.length);
        for (let i = 0; i < n; i++) {
            const a = cur[i] || {}, b = prev[i] || {};
            if (String(a.role || '') !== String(b.role || '')) break;
            const sa = String(a.content == null ? '' : a.content);
            const sb = String(b.content == null ? '' : b.content);
            if (sa === sb) {
                const t = await estimateTokens(sa);
                if (t == null) return null;
                sum += t + 4; // 和 promptTokens 一样加上每条消息的格式开销
                continue;
            }
            // 这条开始不一样了：只算开头相同的半截文字（比如同一个系统提示前缀 / 同一段历史）
            let k = 0;
            const m = Math.min(sa.length, sb.length);
            while (k < m && sa.charCodeAt(k) === sb.charCodeAt(k)) k++;
            if (k > 0) {
                const t = await estimateTokens(sa.slice(0, k));
                if (t == null) return null;
                sum += t;
            }
            break;
        }
        return sum;
    }

    // 每次静默生成结束后把「发给模型的消息 + 模型返回 + tokens」记进服务端日志（data/llm-logs/<chatId>.json）
    async function recordLlmLog(opts, text, captured, durationMs, failure) {
        const settings = getSettings() || {};
        if (settings.llmLogEnabled === false) return;
        const chatId = getChatId();
        if (!chatId) return;
        const hasCaptured = Array.isArray(captured) && captured.length > 0;
        let messages = hasCaptured ? captured : null;
        if (!messages) {
            // 没捕获到（比如酒馆不是 Chat Completion 接口）→ 至少记下插件传给酒馆的提示词
            messages = [{ role: 'quietPrompt', content: String(opts.quietPrompt || '') || '（这次没有捕获到发往模型的内容）' }];
        }
        let promptTokens = null;
        try {
            let sum = 0;
            for (const m of messages) {
                const c = await estimateTokens(m.content);
                if (c == null) { sum = null; break; }
                sum += c + 4; // 每条消息的格式开销近似
            }
            promptTokens = sum;
        } catch (_) { promptTokens = null; }
        // 缓存命中估算：和同一聊天上一次请求比开头（页面刷新后从服务端日志里拿上一次的请求）
        let cachedTokens = null;
        try {
            if (hasCaptured) {
                let prev = lastLlmRequest.get(chatId) || null;
                if (!prev && api.llmLogList) {
                    try {
                        const res = await api.llmLogList(chatId);
                        const ents = (res && res.entries) || [];
                        const last = ents[ents.length - 1];
                        if (last && last.request && Array.isArray(last.request.messages)) prev = last.request.messages;
                    } catch (_) { /* ignore */ }
                }
                if (prev) cachedTokens = await estimateCachedTokens(messages, prev);
            }
            lastLlmRequest.set(chatId, messages);
        } catch (_) { cachedTokens = null; }
        const completionTokens = await estimateTokens(text);
        const totalTokens = (promptTokens != null && completionTokens != null) ? promptTokens + completionTokens : null;
        const promptHost = hostLabelFromMessages(messages);
        const hostLabel = (rt.state && rt.state.mode === 'game')
            ? (promptHost || currentHostLabel(rt.state))
            : (promptHost || null);
        const entry = {
            kind: llmLogKind(opts.quietName),
            hostRole: hostLabel ? hostLabel.role : '',
            hostRoleLabel: hostLabel ? hostLabel.roleLabel : '',
            hostName: hostLabel ? hostLabel.name : '',
            hostNext: hostLabel ? hostLabel.next : '',
            name: String(opts.quietName || '静默生成'),
            ts: new Date().toISOString(),
            durationMs: Number(durationMs) || 0,
            ok: !failure,
            error: failure ? String((failure && failure.message) || failure).slice(0, 500) : '',
            captured: hasCaptured,
            responseLength: Number(opts.responseLength) || null,
            promptChars: messages.reduce((n, m) => n + String(m.content || '').length, 0),
            promptTokens,
            cachedTokens,
            completionTokens,
            totalTokens,
            request: { messages },
            responseText: String(text == null ? '' : text),
        };
        try {
            await api.llmLogAppend(chatId, entry);
            const ui = getUi();
            try { if (ui && typeof ui.refreshLlmLog === 'function' && ui.activeTab === 'log') ui.refreshLlmLog(); } catch (_) { /* ignore */ }
        } catch (err) { console.warn('[yanyuantai] llm log append', err); }
    }

    function nowMs() {
        try { return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now(); } catch (_) { return Date.now(); }
    }

    async function loggedGenerate(opts, runner) {
        rt.quietDepth += 1;
        rt.quietCaptured = null;
        const t0 = nowMs();
        let out = '';
        let failure = null;
        try {
            out = await runner();
            return out;
        } catch (err) {
            failure = err;
            throw err;
        } finally {
            rt.quietDepth = Math.max(0, rt.quietDepth - 1);
            const ms = Math.round(nowMs() - t0);
            const captured = rt.quietCaptured;
            rt.quietCaptured = null;
            try { recordLlmLog(opts || {}, String(out == null ? '' : out), captured, ms, failure).catch(() => {}); } catch (err) { console.warn('[yanyuantai] llm log record', err); }
        }
    }

    async function quietGenerate(opts) {
        return loggedGenerate(opts, () => runQuiet(opts));
    }

    // 主持回合流式生成：走酒馆普通生成链路（边生成边写入聊天 / 触发 STREAM_TOKEN_RECEIVED），
    // 但仍按插件自己的生成处理（quietDepth 防止酒馆事件把流式草稿当正式回复再次解析）。
    async function streamGenerate(opts) {
        if (typeof runNormal !== 'function') return quietGenerate(opts);
        const prevPreview = rt.streamPreviewActive;
        rt.streamPreviewActive = true;
        try {
            return await loggedGenerate(opts, () => runNormal(opts));
        } finally {
            rt.streamPreviewActive = prevPreview;
        }
    }

    return { quietGenerate, streamGenerate, captureFinalRequest, recordLlmLog, estimateTokens, estimateCachedTokens, llmLogKind, nowMs, hostLabelFromMessages };
}
