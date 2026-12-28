#!/usr/bin/env node
/**
 * 言渊台 · 控件规格同源构建（P2 收尾）
 *
 * 单一事实来源：扩展 src/widgets/definitions.js（纯数据 WIDGET_SPEC）。
 * 产物：服务端插件 engine/widget-spec.js（CommonJS，module.exports = { version, types: [...] }）。
 * 后端 engine/widgetRegistry.js / hud.js / ruleEngine.js / prompt-presets.js 从它读类型清单、
 * 行为类别 kind 与世界生成说明；本地离线引擎打包时会连同它一起打进 vendor。
 *
 *   node build/build-widget-spec.mjs                # 默认写 ../../../../plugins/marinara-engine/engine/widget-spec.js
 *   node build/build-widget-spec.mjs --engine=<dir> # 指定服务端插件目录
 *   YY_ENGINE_DIR=<dir> node build/build-widget-spec.mjs
 *
 * npm run build 会自动调用（在本地引擎重建之前，保证 vendor 里是最新规格）。
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveEngineDir } from './build-local-engine.mjs';
import { widgetSpecForBackend } from '../src/widgets/definitions.js';

export const SPEC_FILE_NAME = 'engine/widget-spec.js';

export function specFileFor(engineDir) {
    return join(engineDir, SPEC_FILE_NAME);
}

/** 生成 engine/widget-spec.js 的完整文本（纯函数，测试用来校验后端文件是否与源同步） */
export function buildWidgetSpecSource(spec = widgetSpecForBackend()) {
    const body = JSON.stringify(spec, null, 4);
    return [
        "'use strict';",
        '',
        '// 自动生成，请勿手改：由 yanyuantai 扩展 build/build-widget-spec.mjs 生成。',
        '// 源头：src/widgets/definitions.js（npm run build 时同步，或直接运行 node build/build-widget-spec.mjs）。',
        `module.exports = ${body};`,
        '',
    ].join('\n');
}

/** 写入后端 engine/widget-spec.js；内容一致时不写盘。返回 { changed, skipped, bytes } */
export function buildWidgetSpec({ engineDir = resolveEngineDir(''), quiet = false } = {}) {
    const file = specFileFor(engineDir);
    if (!existsSync(engineDir) || !existsSync(join(engineDir, 'engine'))) {
        if (!quiet) console.warn(`[build] 找不到服务端插件（${engineDir}），跳过控件规格同步`);
        return { changed: false, skipped: true, bytes: 0 };
    }
    const out = buildWidgetSpecSource();
    const old = existsSync(file) ? readFileSync(file, 'utf8') : null;
    const changed = old !== out;
    if (changed) {
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, out, 'utf8');
    }
    if (!quiet) console.log(`[build] engine/widget-spec.js ← src/widgets/definitions.js，${(out.length / 1024).toFixed(1)} KB${changed ? '' : '（无变化）'}`);
    return { changed, skipped: false, bytes: out.length };
}

// ── CLI ──────────────────────────────────────────────────────────────────────
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const arg = process.argv.find(a => a.startsWith('--engine='));
    const dir = resolveEngineDir(arg ? arg.slice('--engine='.length) : '');
    try {
        const res = buildWidgetSpec({ engineDir: dir });
        if (res.skipped) process.exitCode = 1;
    } catch (err) {
        console.error('[build] 控件规格同步失败：' + (err && err.message ? err.message : err));
        process.exit(1);
    }
}
