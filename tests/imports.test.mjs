// 护栏：静态校验所有本地 ESM import 的命名导出确实存在于目标模块。
// node --check 只查语法，不查「导入了不存在的名字」——这类错误只有浏览器真正加载模块时才报
// （曾经把 hmParseConfigText 从 ui.js 挪进 editor-fields.js 时漏了 export，页面一加载就整块白掉）。
// 这里用文本分析，不 import 任何浏览器模块，纯 node 可跑。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SELF = path.resolve(fileURLToPath(import.meta.url));

function walk(dir, out = []) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
        if (ent.name === 'node_modules' || ent.name === 'dev' || ent.name === 'build' || ent.name === '.git') continue;
        const full = path.join(dir, ent.name);
        if (ent.isDirectory()) walk(full, out);
        else if (full.endsWith('.js')) out.push(full);
    }
    return out;
}

function exportedNames(text) {
    const names = new Set();
    let m;
    const reDecl = /^\s*export\s+(?:async\s+)?(?:function|class|const|let|var)\s+([A-Za-z_$][\w$]*)/gm;
    while ((m = reDecl.exec(text))) names.add(m[1]);
    const reList = /^\s*export\s*\{([^}]*)\}/gm;
    while ((m = reList.exec(text))) {
        for (const part of m[1].split(',')) {
            const raw = part.trim();
            if (!raw) continue;
            const mm = raw.match(/(?:^|\s)as\s+([A-Za-z_$][\w$]*)$/);
            names.add(mm ? mm[1] : raw);
        }
    }
    return names;
}

const files = [path.join(ROOT, 'index.js'), ...walk(path.join(ROOT, 'src'))];
const problems = [];
let checked = 0;

for (const file of files) {
    if (file === SELF) continue;
    const text = fs.readFileSync(file, 'utf8');
    const reImport = /import\s*\{([^}]*)\}\s*from\s*['"]([^'"]+)['"]/g;
    let m;
    while ((m = reImport.exec(text))) {
        const namesRaw = m[1].split(',').map(s => s.trim()).filter(Boolean);
        const spec = m[2];
        if (!spec.startsWith('.')) continue; // 非本地模块（酒馆运行时注入的脚本）跳过
        const target = path.resolve(path.dirname(file), spec);
        if (!fs.existsSync(target)) { problems.push(`${path.relative(ROOT, file)} -> ${spec} 文件不存在`); continue; }
        const exps = exportedNames(fs.readFileSync(target, 'utf8'));
        for (const raw of namesRaw) {
            const name = raw.split(/\s+as\s+/)[0].trim();
            checked++;
            if (!exps.has(name)) problems.push(`${path.relative(ROOT, file)} 导入了 ${name}，但 ${spec} 没有 export`);
        }
    }
}

test('所有本地命名 import 都能在目标模块找到对应 export', () => {
    assert.ok(checked > 50, '应该扫描到足够多的命名导入，当前 ' + checked);
    assert.deepEqual(problems, []);
});
