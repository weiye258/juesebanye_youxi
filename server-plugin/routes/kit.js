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
