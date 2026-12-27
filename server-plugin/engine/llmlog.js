'use strict';
// 大模型请求日志：每次静默生成（主持人回合 / 开场 / 世界生成 / 润色）发给模型的最终消息 + 模型返回 + 估算 tokens。
// 按聊天分开存在 data/llm-logs/<chatId>.json，最多保留最近 MAX_ENTRIES 条；不写进酒馆聊天记录，也不进 state 主存档。
const fs = require('node:fs');
const path = require('node:path');
const { DATA_DIR, safeChatId } = require('./state');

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
        fs.mkdirSync(DIR, { recursive: true });
        fs.writeFileSync(f, JSON.stringify(data), 'utf8');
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