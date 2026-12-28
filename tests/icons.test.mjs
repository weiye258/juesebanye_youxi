// 图标注册表护栏：图标名存在、SVG 结构合法、源码里引用的图标名都有定义。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ICON_NAMES, icon, hasIcon } from '../src/ui/icons.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('图标注册表：名字唯一且每个图标都输出合法 24×24 SVG', () => {
    assert.ok(ICON_NAMES.length >= 40, `图标数量偏少：${ICON_NAMES.length}`);
    assert.equal(new Set(ICON_NAMES).size, ICON_NAMES.length);
    for (const name of ICON_NAMES) {
        const svg = icon(name);
        assert.ok(svg.startsWith('<svg '), `${name} 不是 svg`);
        assert.ok(svg.includes('viewBox="0 0 24 24"'), `${name} 缺 viewBox`);
        assert.ok(svg.includes('stroke="currentColor"'), `${name} 未使用 currentColor`);
        assert.ok(svg.includes('aria-hidden="true"'), `${name} 未标记 aria-hidden`);
        assert.ok(!/undefined|NaN/.test(svg), `${name} 输出含 undefined/NaN`);
    }
});

test('图标尺寸与 class 选项生效；未知图标降级为 circle', () => {
    const big = icon('pencil', { size: 20, cls: 'extra' });
    assert.ok(big.includes('width="20"') && big.includes('height="20"'));
    assert.ok(big.includes('class="yy-ic extra"'));
    assert.equal(icon('no-such-icon'), icon('circle'));
    assert.equal(hasIcon('pencil'), true);
    assert.equal(hasIcon('nope'), false);
});

test('源码中所有 icon(\'name\') 引用的图标名都已在注册表定义', () => {
    const files = [];
    const walk = (dir) => {
        for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
            if (['node_modules', '.git', 'vendor', 'build'].includes(ent.name)) continue;
            const full = path.join(dir, ent.name);
            if (ent.isDirectory()) walk(full);
            else if (full.endsWith('.js') || full.endsWith('.mjs')) files.push(full);
        }
    };
    walk(path.join(ROOT, 'src'));
    files.push(path.join(ROOT, 'index.js'));
    const used = new Set();
    const re = /\bicon\(\s*['"]([a-z0-9-]+)['"]/g;
    for (const f of files) {
        const text = fs.readFileSync(f, 'utf8');
        let m;
        while ((m = re.exec(text))) used.add(m[1]);
    }
    assert.ok(used.size > 20, `只扫描到 ${used.size} 个图标引用`);
    const missing = [...used].filter((n) => !hasIcon(n));
    assert.deepEqual(missing, [], `以下图标在源码里用了但注册表里没有：${missing.join(', ')}`);
});
