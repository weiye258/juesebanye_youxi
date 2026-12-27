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