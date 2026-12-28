// 全屏游戏界面 · 弹窗（记录 / 背包 / 角色资料）（P3 从 src/gameui.js 拆出）
// 负责：openModal('log' | 'bag' | 'chars') 三套弹窗内容渲染（记录按「一轮」整理 + 数值快照标记）与 closeModal。
import { esc } from '../core/dom.js';
import { icon } from '../ui/icons.js';
import { trapDialog } from '../ui/a11y.js';
import { parseGameSegments } from '../segments.js';
import { nl2br } from './util.js';

export function createModals(gs, deps = {}) {
    const { handlers, getState, getChat, visibleWidgets, R } = gs;
    const { segHtml } = deps;

    // ── 弹窗：记录 / 背包 / 角色 ──
    function openModal(kind) {
        gs.modalKind = kind;
        const state = gs.lastState || getState();
        let title = '';
        let html = '';
        if (kind === 'log') {
            title = '记录（每一轮都可以重新生成 / 删除）';
            if (gs.histConfirm) { clearTimeout(gs.histConfirm.timer); gs.histConfirm = null; }
            // 先向服务端问哪些消息序号存过数值快照（异步，拿到后刷新弹窗内容）
            if (gs.histSnapKeys === null) {
                gs.histSnapKeys = [];
                if (handlers.onSnapKeys) {
                    Promise.resolve(handlers.onSnapKeys()).then(keys => {
                        gs.histSnapKeys = (Array.isArray(keys) ? keys : []).map(Number);
                        if (gs.modalKind === 'log' && gs.els.modal && !gs.els.modal.hidden) openModal('log');
                    }).catch(() => { /* ignore */ });
                }
            }
            const chat = getChat();
            // 按「一轮」整理：玩家消息（可选）+ 主持人的旁白 = 一轮
            const rounds = [];
            let pendingUser = null;
            chat.forEach((m, i) => {
                if (!m || m.is_system) return;
                const text = String(m.mes || '').trim();
                if (!text) return;
                if (m.is_user) {
                    if (pendingUser) rounds.push({ user: pendingUser, aiIndex: -1, startIndex: pendingUser.index });
                    pendingUser = { index: i, content: text };
                    return;
                }
                rounds.push({ user: pendingUser, aiIndex: i, startIndex: pendingUser ? pendingUser.index : i });
                pendingUser = null;
            });
            if (pendingUser) rounds.push({ user: pendingUser, aiIndex: -1, startIndex: pendingUser.index });
            html = `<div class="mari-hist-tip">「${icon('refresh-cw')} 重新生成这一轮」= 删掉这一轮及之后、把好感 / 欲望 / 时间 / 地图等数值退回这一轮之前，再用同样的输入让主持人重写；「${icon('trash-2')} 删除这一轮及之后」只删不写。两个按钮都要再点一次确认。旧记录（没存过数值快照的）只删文字、不回退数值。</div>`;
            html += rounds.length ? rounds.map((r, ri) => {
                const num = ri + 1;
                const chatMsg = r.aiIndex >= 0 ? chat[r.aiIndex] : null;
                const segs = chatMsg ? parseGameSegments(String(chatMsg.mes || '')) : [];
                let body = '';
                if (r.user) {
                    const ch = /^\[choice\s*[:：]\s*([\s\S]*?)\]\s*$/i.exec(r.user.content);
                    body += `<div class="mari-hist user"><b>${ch ? '你的选择' : '你的行动'}</b><p>${nl2br(ch ? ch[1].trim() : r.user.content)}</p></div>`;
                }
                if (chatMsg) body += `<div class="mari-hist ai"><b>旁白 / 主持人</b>${segs.length ? segs.map(s => segHtml(s, null)).join('') : `<p>${nl2br(String(chatMsg.mes || ''))}</p>`}</div>`;
                const snapKey = r.aiIndex >= 0 ? r.aiIndex : r.startIndex;
                const hasSnap = Array.isArray(gs.histSnapKeys) && gs.histSnapKeys.indexOf(snapKey) >= 0;
                const badge = hasSnap ? '' : '<span class="mari-hist-nosnap" title="这一轮是在加数值快照之前玩的：删除 / 重新生成只改聊天记录，好感、欲望、时间、地图等数值不会回退">旧记录·无快照</span>';
                const regen = r.aiIndex >= 0
                    ? `<button type="button" class="mari-hist-btn regen" data-hist-act="regen" data-has-snap="${hasSnap ? 1 : 0}" data-ai-index="${r.aiIndex}" data-start-index="${r.startIndex}" title="删掉这一轮及之后、把数值退回这一轮之前，再用同样的输入让主持人重写">${icon('refresh-cw')} 重新生成这一轮</button>`
                    : '';
                const del = `<button type="button" class="mari-hist-btn del" data-hist-act="delete" data-has-snap="${hasSnap ? 1 : 0}" data-ai-index="${r.aiIndex}" data-start-index="${r.startIndex}" title="删除这一轮及之后的所有记录（数值回退到这一轮之前）">${icon('trash-2')} 删除这一轮及之后</button>`;
                return `<div class="mari-hist-round" data-start="${r.startIndex}" data-ai="${r.aiIndex}"><div class="mari-hist-round-head"><span>第 ${num} 轮${badge}</span><span class="mari-hist-round-acts">${regen}${del}</span></div>${body}</div>`;
            }).join('') : '<div class="mari-game-pop-empty">还没有历史记录</div>';
        } else if (kind === 'bag') {
            title = '背包与物品';
            const widgets = visibleWidgets(state);
            const bagWidgets = widgets.filter(w => w && (w.type === 'inventory_grid' || w.type === 'list'));
            if (bagWidgets.length && R.renderWidget) html += bagWidgets.map(w => R.renderWidget(w, state)).join('');
            const inv = (state && state.inventory) || null;
            if (Array.isArray(inv) && inv.length) {
                html += `<div class="mari-game-pop-list">${inv.map(it => `<div class="mari-game-pop-row"><b>${esc(typeof it === 'string' ? it : (it.name || it.item || JSON.stringify(it)))}</b>${it && it.qty != null ? `<span>×${esc(it.qty)}</span>` : ''}</div>`).join('')}</div>`;
            }
            const coins = (state && state.coins) || {};
            if (coins && typeof coins === 'object' && Object.keys(coins).length) {
                html += `<div class="mari-game-pop-list">${Object.entries(coins).map(([k, v]) => `<div class="mari-game-pop-row"><b>${icon('coins')} ${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}</div>`;
            }
            if (!html) html = '<div class="mari-game-pop-empty">背包是空的（主持人用 [widget: id, add: "物品"] 更新列表类控件，或开启完整骰子模式后有正式背包）</div>';
        } else if (kind === 'chars') {
            title = '角色资料 · 任务 · 时钟';
            html += `<div style="margin:0 0 8px"><button type="button" class="mari-game-char-edit" data-g="edit-chars" style="padding:6px 12px;border-radius:8px;border:1px solid #6b5638;background:#2b2418;color:#ffd58a;cursor:pointer">${icon('pencil')} 手动改角色资料（关系 / 好感 / 心情 / 衣着 / 内心）</button></div>`;
            if (R.renderCharCards) html += R.renderCharCards(state) || '';
            if (R.renderQuestCard) html += R.renderQuestCard(state) || '';
            if (R.renderClocks) html += R.renderClocks(state) || '';
            const whispers = ((state && state.journal && state.journal.whispers) || []).slice(-8).reverse();
            if (whispers.length) {
                html += `<div class="mari-game-pop-list">${whispers.map(w => `<div class="mari-game-pop-row"><b>${icon('whisper')} → ${esc(w.target)}</b><span>${esc(w.text)}</span></div>`).join('')}</div>`;
            }
            if (!html) html = '<div class="mari-game-pop-empty">还没有角色资料（主持人用 [char: …] / [bond: …] 更新后会出现）</div>';
            // 世界里的 NPC 与自动生成的头像（没进「在场角色追踪」也能在这里看到）
            const worldNpcs = ((state && state.world && state.world.npcs) || []).filter(n => n && n.name);
            if (worldNpcs.length) {
                const ROLE_ZH = { merchant: '商人', quest_giver: '委托人', ally: '盟友', antagonist: '对手', neutral: '中立', other: '其他' };
                html += `<div class="mari-game-npc-list"><div class="mari-hud-card-title">${icon('users')} 登场 / 已知人物（${worldNpcs.length}）</div>${worldNpcs.map(n => `
                    <div class="mari-game-npc">
                        ${n.avatarUrl ? `<span class="mari-game-npc-face" style="background-image:url('${esc(n.avatarUrl).replace(/'/g, '%27')}')"></span>` : `<span class="mari-game-npc-face empty">${esc(String(n.name).slice(0, 1))}</span>`}
                        <span class="mari-game-npc-info"><b>${esc(n.name)}</b>${n.role ? `<i>${esc(ROLE_ZH[n.role] || n.role)}</i>` : ''}${n.description ? `<span>${esc(String(n.description).slice(0, 60))}</span>` : ''}</span>
                    </div>`).join('')}</div>`;
            }
        }
        gs.els.mtitle.textContent = title;
        gs.els.mbody.innerHTML = html;
        gs.els.modal.hidden = false;
        if (gs.modalDrag) gs.modalDrag.restore();
        if (gs.modalUntrap) { try { gs.modalUntrap(false); } catch (_) { /* ignore */ } }
        gs.modalUntrap = trapDialog(gs.els.modal.querySelector('.mari-game-modal-box'), { onClose: () => closeModal() });
    }
    function closeModal() {
        gs.modalKind = '';
        gs.histSnapKeys = null;
        if (gs.modalUntrap) { try { gs.modalUntrap(); } catch (_) { /* ignore */ } gs.modalUntrap = null; }
        if (gs.els.modal) gs.els.modal.hidden = true;
    }

    return { openModal, closeModal };
}
