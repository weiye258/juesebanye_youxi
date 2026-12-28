// 全屏游戏界面共用的小工具（P3 从 src/gameui.js 拆出）
import { esc } from '../core/dom.js';

export const clamp100 = n => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));

export const fmtTimer = sec => {
    const s = Math.max(0, Math.round(Number(sec) || 0));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

export const nl2br = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');

export function periodLabel(hour) {
    const h = Number(hour) || 0;
    return h < 6 ? '凌晨' : h < 12 ? '上午' : h < 14 ? '中午' : h < 18 ? '下午' : h < 21 ? '傍晚' : '深夜';
}
