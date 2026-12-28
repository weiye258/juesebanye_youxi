/**
 * 言渊台 · DOM 小工具（P1 起步）
 * 之前 esc() 在 7 个文件里各写了一遍，这里收成唯一实现，其余模块一律 import。
 */
const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** HTML 转义：把任意值安全地拼进模板字符串 */
export const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ESC_MAP[c]);

/** 数值夹在 [0, 100] 并取整 */
export const clamp100 = n => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));
