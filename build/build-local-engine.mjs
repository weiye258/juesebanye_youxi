#!/usr/bin/env node
/**
 * 言渊台 · 本地离线引擎构建（engine 同源）
 *
 *   node build/build-local-engine.mjs                # 默认从 ../../../../plugins/marinara-engine 读源码
 *   node build/build-local-engine.mjs --engine=<dir> # 指定服务端插件目录
 *   YY_ENGINE_DIR=<dir> node build/build-local-engine.mjs
 *
 * 产物：vendor/marinara-engine.local.js
 *   运行时垫片 (build/local-engine-shim.js)
 *   + 服务端插件 index.js + engine/*.js 逐文件原样包成 __def(...)
 *   + 启动器 (build/local-engine-boot.js)
 *
 * 不再手改 vendor：改完服务端插件后跑一次本脚本（npm run build 会自动调用）。
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const DEFAULT_ENGINE_DIR = resolve(ROOT, '../../../../plugins/marinara-engine');
export const OUT_FILE = join(ROOT, 'vendor/marinara-engine.local.js');
const SHIM_FILE = join(ROOT, 'build/local-engine-shim.js');
const BOOT_FILE = join(ROOT, 'build/local-engine-boot.js');
const BOOT_MARK = '/* ================= 模块加载器 ================= */';

export function resolveEngineDir(arg) {
    if (arg) return resolve(arg);
    if (process.env.YY_ENGINE_DIR) return resolve(process.env.YY_ENGINE_DIR);
    // GitHub 发布仓库（juesebanye_youxi）不带 plugins/marinara-engine：默认路径不存在时回退到仓库内的 server-plugin 镜像
    if (!existsSync(join(DEFAULT_ENGINE_DIR, 'index.js'))) {
        const mirrored = join(ROOT, 'server-plugin');
        if (existsSync(join(mirrored, 'index.js'))) return mirrored;
    }
    return DEFAULT_ENGINE_DIR;
}

/** 需要打包的服务端文件（相对插件根：index.js + engine/ + routes/ 下的所有 .js，按路径排序） */
export function listEngineModules(engineDir) {
    if (!existsSync(join(engineDir, 'index.js'))) throw new Error(`找不到服务端插件入口：${join(engineDir, 'index.js')}`);
    const out = [];
    const SKIP = new Set(['node_modules', 'data', 'tests', '.git', '.github']);
    const walk = (dir, rel) => {
        for (const entry of readdirSync(dir, { withFileTypes: true })) {
            if (SKIP.has(entry.name) || entry.name.startsWith('.')) continue;
            const childRel = rel ? `${rel}/${entry.name}` : entry.name;
            if (entry.isDirectory()) walk(join(dir, entry.name), childRel);
            else if (entry.name.endsWith('.js')) out.push(childRel);
        }
    };
    walk(engineDir, '');
    out.sort((a, b) => (a === 'index.js' ? -1 : b === 'index.js' ? 1 : a.localeCompare(b)));
    return out;
}

function norm(text) {
    return text.replace(/\r\n/g, '\n').replace(/\s+$/, '');
}

/** 生成完整的 vendor 文件内容（纯函数，测试用来验证 vendor 是否与后端源码同步） */
export function buildLocalEngineSource(engineDir = DEFAULT_ENGINE_DIR) {
    const shim = norm(readFileSync(SHIM_FILE, 'utf8'));
    const boot = norm(readFileSync(BOOT_FILE, 'utf8'));
    if (!boot.includes(BOOT_MARK)) throw new Error('local-engine-boot.js 缺少模块加载器标记');
    const modules = listEngineModules(engineDir);
    const defs = modules.map(id => {
        const src = norm(readFileSync(join(engineDir, id), 'utf8'));
        return `__def(${JSON.stringify(id)}, function (module, exports, require, __dirname, Buffer) {\n${src}\n});`;
    }).join('\n\n');
    const banner = [
        '/* ============================================================',
        ' * 言渊台 · 本地离线引擎（构建产物，请勿直接编辑）',
        ' * 来源：服务端插件 ' + engineDir.replace(/\\/g, '/') + '（index.js + engine/*.js）',
        ' * 垫片 / 启动器：build/local-engine-shim.js + build/local-engine-boot.js',
        ' * 重新生成：node build/build-local-engine.mjs（npm run build 会自动调用）',
        ' * ============================================================ */',
        '',
    ].join('\n');
    return `${banner}${shim}\n\n${defs}\n\n${boot}\n`;
}

/** 重建 vendor 文件；内容没变时不写盘（避免无意义改动）。返回 { changed, bytes, modules } */
export function buildLocalEngine({ engineDir = DEFAULT_ENGINE_DIR, quiet = false } = {}) {
    const out = buildLocalEngineSource(engineDir);
    const old = existsSync(OUT_FILE) ? readFileSync(OUT_FILE, 'utf8') : null;
    const changed = old !== out;
    if (changed) {
        mkdirSync(dirname(OUT_FILE), { recursive: true });
        writeFileSync(OUT_FILE, out, 'utf8');
    }
    const modules = listEngineModules(engineDir);
    if (!quiet) {
        console.log(`[build] vendor/marinara-engine.local.js ← ${modules.length} 个服务端文件，${(out.length / 1024).toFixed(1)} KB${changed ? '' : '（无变化）'}`);
    }
    return { changed, bytes: out.length, modules };
}

/**
 * 解析 vendor 里的 __def 模块代码（测试用：校验与后端源码一致）。
 * 返回 { '<模块id>': '<源码>' }。
 */
export function parseLocalEngineModules(text) {
    const out = {};
    const starts = [...text.matchAll(/^__def\(("(?:[^"\\]|\\.)*"), function \(module, exports, require, __dirname, Buffer\) \{\n/gm)];
    const bootAt = text.indexOf(BOOT_MARK);
    if (bootAt < 0) throw new Error('vendor 中找不到启动器标记');
    for (let i = 0; i < starts.length; i++) {
        const id = JSON.parse(starts[i][1]);
        const bodyStart = starts[i].index + starts[i][0].length;
        const limit = i + 1 < starts.length ? starts[i + 1].index : bootAt;
        let body = text.slice(bodyStart, limit);
        body = body.replace(/\n\n$/, '');
        if (!body.endsWith('\n});')) throw new Error(`模块 ${id} 结尾标记异常`);
        out[id] = body.slice(0, -'\n});'.length);
    }
    return out;
}

// ── CLI ──────────────────────────────────────────────────────────────────────
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const arg = process.argv.find(a => a.startsWith('--engine='));
    const dir = resolveEngineDir(arg ? arg.slice('--engine='.length) : '');
    try {
        buildLocalEngine({ engineDir: dir });
    } catch (err) {
        console.error('[build] 本地引擎构建失败：' + (err && err.message ? err.message : err));
        process.exit(1);
    }
}
