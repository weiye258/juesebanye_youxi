// 回合域 · 场景资源自动生成（队列 + 免费额度冷却重试）
import { api } from '../api.js';
import { rt } from '../state/store.js';

export function createTurnsAssets({ settings, saveSettings, showToast, currentChatId }) {

// ─── 场景资源自动生成（对齐 Marinara 的 generate-assets）：每回合后自动出场景背景图 / 战斗场景图 / NPC 头像 ───
// 免费文生图接口每 45 秒只能出 1 张（402 FREE_LIMIT），所以做成排队：服务端一次最多出 1 张，
// 返回 pending + retryAfterMs，前端到点再请求下一张，直到本回合该出的图都出来（最多追 8 次）。
const assetsBusy = new Set();
const assetsQueued = new Map();
const assetsRetry = new Map(); // chatId -> { timer, count, bg }

function assetKindLabel(g) {
    return g.kind === 'npc' ? `头像·${g.name}` : g.kind === 'combat' ? '战斗场景图' : '场景背景图';
}

function maybeAutoAssets(chatId, res, retryCount = 0) {
    if (!settings.enabled || !settings.autoAssets || !chatId) return;
    if (!rt.state || rt.state.mode !== 'game') return;
    // 新回合的请求会取消上一轮还在排队的定时重试，避免旧场景把新场景图覆盖回去
    if (retryCount === 0 && assetsRetry.has(chatId)) {
        clearTimeout(assetsRetry.get(chatId).timer);
        assetsRetry.delete(chatId);
    }
    const bg = res && res.scene && res.scene.bg ? String(res.scene.bg) : '';
    if (assetsBusy.has(chatId)) {
        assetsQueued.set(chatId, bg);
        return;
    }
    assetsBusy.add(chatId);
    (async () => {
        try {
            const r = await api.generateAssets(chatId, { bg, maxNpc: retryCount > 0 ? 1 : 2 });
            if (r && r.state) rt.state = r.state;
            const gens = (r && r.generated) || [];
            if (gens.length) {
                showToast('🎨 已自动生成：' + gens.map(assetKindLabel).join('、'));
                if (gens.some(g => g.kind === 'scene' || g.kind === 'combat') && !settings.showStage) {
                    settings.showStage = true;
                    saveSettings();
                }
            }
            if (r && r.errors && r.errors.length) console.warn('[yanyuantai] 部分场景资源生成失败', r.errors);
            if (currentChatId() === chatId) rt.ui.render(rt.state, rt.recentEvents);
            // 免费额度冷却：排队继续生成剩下的图
            if (r && r.pending && Number(r.retryAfterMs) > 0 && retryCount < 8 && settings.autoAssets) {
                const wait = Math.max(3000, Number(r.retryAfterMs) || 46000);
                if (retryCount === 0) showToast('🎨 场景图 / 人物头像排队生成中（免费接口约 45 秒 1 张）…');
                const entry = { timer: null, count: retryCount + 1, bg };
                entry.timer = setTimeout(() => {
                    if (assetsRetry.get(chatId) !== entry) return; // 已被新回合的请求取消
                    assetsRetry.delete(chatId);
                    if (currentChatId() !== chatId || !rt.state || rt.state.mode !== 'game') return;
                    maybeAutoAssets(chatId, { scene: { bg } }, retryCount + 1);
                }, wait);
                assetsRetry.set(chatId, entry);
            }
        } catch (err) {
            console.warn('[yanyuantai] 场景资源生成失败', err);
        } finally {
            assetsBusy.delete(chatId);
            if (assetsQueued.has(chatId)) {
                const nextBg = assetsQueued.get(chatId);
                assetsQueued.delete(chatId);
                maybeAutoAssets(chatId, { scene: { bg: nextBg } }, 0);
            }
        }
    })();
}

    return { assetsBusy, assetsQueued, assetsRetry, assetKindLabel, maybeAutoAssets };
}
