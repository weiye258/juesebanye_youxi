/**
 * 言渊台 · 主题控制（P1）
 * 做法：只往 <html> 上写 data-yy-theme，具体配色全部由 src/styles/tokens.css 里的主题块负责。
 */
export const THEMES = [
    { id: 'aurora', label: '幻夜极光（默认）' },
    { id: 'sakura', label: '绯夜樱雨' },
    { id: 'ember', label: '熔金余烬' },
];

const VALID = new Set(THEMES.map(t => t.id));

export function normalizeTheme(value) {
    const v = String(value == null ? '' : value).trim();
    return VALID.has(v) ? v : 'aurora';
}

export function applyTheme(value) {
    try {
        document.documentElement.dataset.yyTheme = normalizeTheme(value);
    } catch (_) { /* ignore */ }
}

export function themeOptionsHtml(current) {
    const cur = normalizeTheme(current);
    return THEMES.map(t => `<option value="${t.id}"${t.id === cur ? ' selected' : ''}>${t.label}</option>`).join('');
}
