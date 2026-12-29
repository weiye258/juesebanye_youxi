#!/usr/bin/env node
/**
 * 言渊台 · 构建脚本
 *   node build/build.mjs                → 合并样式 → style.css，并重建本地离线引擎
 *   node build/build.mjs --watch        → 监听源样式变化自动重建样式（Ctrl+C 结束）
 *   node build/build.mjs --no-engine    → 只重建样式，不碰 vendor
 *   node build/build.mjs --engine=<dir> → 指定 marinara-engine 服务端插件目录
 *
 * 本地引擎（同源）：build/build-local-engine.mjs 把服务端插件 index.js + engine/ + routes/
 * 逐文件包进 vendor/marinara-engine.local.js；服务端改完跑一次 npm run build 即可。
 * 控件规格（同源）：build/build-widget-spec.mjs 把 src/widgets/definitions.js 导出成
 * 服务端 engine/widget-spec.js（先于本地引擎，保证 vendor 里是最新规格）。
 */
import { existsSync, readFileSync, writeFileSync, watch } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildLocalEngine, resolveEngineDir } from './build-local-engine.mjs';
import { buildWidgetSpec } from './build-widget-spec.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const STYLE_PARTS = ['src/styles/tokens.css', 'src/styles/legacy.css', 'src/styles/skin.css', 'src/styles/floating.css', 'src/styles/hub.css', 'src/styles/ntr.css'];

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

function buildEngine() {
    if (process.argv.includes('--no-engine')) {
        console.log('[build] 已跳过本地引擎（--no-engine）');
        return;
    }
    const arg = process.argv.find(a => a.startsWith('--engine='));
    const dir = resolveEngineDir(arg ? arg.slice('--engine='.length) : '');
    if (!existsSync(join(dir, 'index.js'))) {
        console.warn(`[build] 找不到服务端插件（${dir}），跳过本地引擎构建；现有 vendor/marinara-engine.local.js 保持不变`);
        return;
    }
    try {
        buildWidgetSpec({ engineDir: dir });
        buildLocalEngine({ engineDir: dir });
    } catch (err) {
        console.error('[build] 本地引擎构建失败：' + (err && err.message ? err.message : err));
        process.exitCode = 1;
    }
}

buildCss();
buildEngine();

if (process.argv.includes('--watch')) {
    for (const p of STYLE_PARTS) {
        watch(join(root, p), () => {
            try { buildCss(); } catch (err) { console.error('[build] 失败：', err.message); }
        });
    }
    console.log('[build] watch 中——改动 src/styles/*.css 会自动重建 style.css（Ctrl+C 结束）');
}
