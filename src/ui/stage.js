// 面板舞台层（P3 从 ui.js 的 createUI 闭包拆出）
// 背景 + 角色立绘：表情由 [emote] 标签写入，优先用酒馆「表情立绘」扩展里的图片。
import { esc } from '../core/dom.js';
import { SPRITE_ALIASES } from './widgets-view.js';

export function createStageLayer(deps) {
    const { stage, stageBg, stageSprites, settings } = deps;
    // ── 舞台层：背景 + 角色立绘。表情由 [emote] 标签写入，优先用酒馆「表情立绘」扩展里的图片 ──
    const spriteListCache = new Map();
    let stageToken = 0;

    async function fetchSpriteList(folder) {
        if (spriteListCache.has(folder)) return spriteListCache.get(folder);
        let list = [];
        try {
            const r = await fetch(`/api/sprites/get?name=${encodeURIComponent(folder)}`);
            if (r.ok) {
                const j = await r.json();
                if (Array.isArray(j)) list = j;
            }
        } catch (_) { /* ignore */ }
        spriteListCache.set(folder, list);
        return list;
    }

    function pickSpriteFile(list, expr) {
        if (!list.length) return null;
        const key = String(expr || '').toLowerCase().trim();
        if (key) {
            const tries = [key, ...(SPRITE_ALIASES[key] || [])];
            for (const t of tries) {
                const hit = list.find(f => String(f.label || '').toLowerCase().includes(t));
                if (hit) return hit.path || null;
            }
        }
        const neutral = list.find(f => /neutral|default|normal/i.test(String(f.label || '')));
        return (neutral || list[0]).path || null;
    }

    async function resolveStageImages(state, token) {
        if (!state) return;
        const roster = state.roster || {};
        const avatarByName = new Map((roster.members || []).map(m => [String(m.name).toLowerCase(), String(m.avatar || '').replace(/\.png$/i, '')]));
        for (const img of stageSprites.querySelectorAll('img[data-sprite-name]')) {
            if (token !== stageToken) return;
            const name = img.dataset.spriteName || '';
            const expr = img.dataset.expr || '';
            const folder = avatarByName.get(name.toLowerCase()) || name;
            const list = await fetchSpriteList(folder);
            const url = pickSpriteFile(list, expr);
            if (url && token === stageToken) {
                img.src = url;
                img.style.display = '';
                const span = img.parentElement && img.parentElement.querySelector('.mari-sprite-text');
                if (span) span.style.display = 'none';
            }
        }
    }

    function applyStage(state) {
        const on = settings.enabled && settings.showStage && state && (state.stage?.background || state.stage?.sprites?.length);
        stage.style.display = on ? 'block' : 'none';
        stage.classList.toggle('combat', !!(on && state.stage && state.stage.sceneKind === 'combat'));
        if (!on) return;
        stage.style.opacity = String(settings.stageOpacity);
        stageBg.style.backgroundImage = state.stage.background ? `url("${String(state.stage.background).replace(/"/g, '%22')}")` : '';
        stageSprites.innerHTML = (state.stage.sprites || []).map(s => `
            <div class="mari-sprite mari-${s.side === 'right' ? 'right' : 'left'}" style="width:${s.size || 60}%;opacity:${s.opacity || 1}">
                ${s.url
                    ? `<img src="${esc(s.url)}" alt="${esc(s.name)}">`
                    : `<img data-sprite-name="${esc(s.name)}" data-expr="${esc(s.expression || '')}" alt="${esc(s.name)}" style="display:none"><span class="mari-sprite-text">${esc(s.name)}${s.expression ? ` · ${esc(s.expression)}` : ''}</span>`}
            </div>
        `).join('');
        stageToken++;
        resolveStageImages(state, stageToken);
    }

    return { applyStage };
}
