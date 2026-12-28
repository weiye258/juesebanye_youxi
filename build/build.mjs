#!/usr/bin/env node
/**
 * 言渊台 · 构建脚本
 *   node build/build.mjs            → 合并样式 → style.css（酒馆扩展 manifest 直接引用）
 *   node build/build.mjs --watch    → 监听源样式变化自动重建（开发用）
 *
 * 说明：JS 侧目前仍是浏览器原生 ESM，酒馆直接加载 index.js / src/*.js，无需打包。
 * 后续（P5）会把后端 engine/ 用 esbuild 打成 vendor 本地引擎时，在这里追加一步 bundle。
 */
import { readFileSync, writeFileSync, watch } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const STYLE_PARTS = ['src/styles/tokens.css', 'src/styles/legacy.css', 'src/styles/skin.css'];

function buildCss() {
    const banner = [
        '/* ============================================================',
        ' * 言渊台 · style.css（构建产物，请勿直接编辑）',
        ' * 来源：' + STYLE_PARTS.join(' + '),
        ' * 重新生成：node build/build.mjs',
        ' * ============================================================ */',
        '',
    ].join('\n');
    const out = banner + STYLE_PARTS
        .map(p => `\n/* ───── ${p} ───── */\n` + readFileSync(join(root, p), 'utf8'))
        .join('\n');
    writeFileSync(join(root, 'style.css'), out, 'utf8');
    console.log(`[build] style.css ← ${STYLE_PARTS.length} 个源文件，${(out.length / 1024).toFixed(1)} KB`);
}

buildCss();

if (process.argv.includes('--watch')) {
    for (const p of STYLE_PARTS) {
        watch(join(root, p), () => {
            try { buildCss(); } catch (err) { console.error('[build] 失败：', err.message); }
        });
    }
    console.log('[build] watch 中——改动 src/styles/*.css 会自动重建 style.css（Ctrl+C 结束）');
}
