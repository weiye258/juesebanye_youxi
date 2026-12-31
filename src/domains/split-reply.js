// 主持模式回复拆分：把模型一段回复按「角色台词/动作段」归属到各自角色名下，
// 其余叙述归主持人；群聊仍是唯一完整历史（全量 stageText 保留在最后一条消息的 extra 里）。
// 纯函数，便于单测。

const SPEAKER_RE = /^\s*\[([^\]]+)\]\s*\[(main|side|extra|action|thought|whisper[^\]]*)\]\s*(?:\[([^\]]+)\]\s*)?[:：]\s*(.*)$/;

function memberMap(members) {
    const map = {};
    for (const m of (Array.isArray(members) ? members : [])) {
        if (!m || !m.name) continue;
        map[String(m.name).trim()] = m;
    }
    return map;
}

/**
 * @param {object} opts
 * @param {string} opts.stageText 标准台词标签源文本（可选；没有则用 text）
 * @param {string} opts.text 干净正文（兜底）
 * @param {string} opts.hostName 本拍主持人 / 旁白署名
 * @param {string} [opts.lockedSpeaker] 本拍唯一允许接话 / 行动的角色（有值时丢弃其他角色的台词段）
 * @param {Array<{name:string,avatar?:string}>} opts.members 群聊成员
 * @returns {Array<{name:string, avatar:string, force_avatar?:string, mes:string, role:'host'|'character'}>}
 */
export function splitHostReply(opts = {}) {
    const hostName = String(opts.hostName || '旁白').trim() || '旁白';
    const lockedSpeaker = String(opts.lockedSpeaker || '').trim();
    const members = memberMap(opts.members);
    const src = String(opts.stageText || opts.text || '').trim();
    const fallback = [{ name: hostName, avatar: '', mes: String(opts.text || src || '').trim(), role: 'host' }];
    if (!src) return fallback;

    const slots = [];
    const byKey = new Map();
    const pushTo = (key, init, line) => {
        let slot = byKey.get(key);
        if (!slot) {
            slot = Object.assign({ lines: [] }, init);
            byKey.set(key, slot);
            slots.push(slot);
        }
        if (line) slot.lines.push(line);
    };

    for (const rawLine of src.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line) continue;
        const m = SPEAKER_RE.exec(line);
        if (m) {
            const name = String(m[1] || '').trim();
            const body = String(m[4] || '').trim();
            if (!name) continue;
            if (name === hostName) {
                pushTo('host', { name: hostName, avatar: '', role: 'host' }, body);
            } else if (lockedSpeaker && name !== lockedSpeaker) {
                // 本拍锁定角色时，不允许其他角色抢台词 / 行动。
                continue;
            } else {
                pushTo('char:' + name, { name, avatar: '', role: 'character' }, body);
            }
        } else {
            pushTo('host', { name: hostName, avatar: '', role: 'host' }, line);
        }
    }

    const out = [];
    for (const slot of slots) {
        const mes = slot.lines.join('\n').trim();
        if (!mes) continue;
        if (slot.role === 'character') {
            const mem = members[slot.name];
            if (mem && mem.avatar) {
                out.push({
                    name: slot.name,
                    avatar: '',
                    force_avatar: `/thumbnail?type=avatar&file=${encodeURIComponent(String(mem.avatar))}`,
                    mes,
                    role: 'character',
                });
            } else {
                out.push({ name: slot.name, avatar: '', mes, role: 'character' });
            }
        } else {
            out.push({ name: hostName, avatar: '', mes, role: 'host' });
        }
    }
    return out.length ? out : fallback;
}