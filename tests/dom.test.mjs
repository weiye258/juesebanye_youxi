import test from 'node:test';
import assert from 'node:assert/strict';
import { esc, clamp100 } from '../src/core/dom.js';
import { normalizeTheme } from '../src/ui/theme.js';

test('esc：转义 HTML 五类字符，空值安全', () => {
    assert.equal(esc('<a href="x">&\'</a>'), '&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;');
    assert.equal(esc(null), '');
    assert.equal(esc(undefined), '');
    assert.equal(esc(42), '42');
});

test('clamp100：夹在 0~100 并四舍五入', () => {
    assert.equal(clamp100(-5), 0);
    assert.equal(clamp100(150), 100);
    assert.equal(clamp100('42.6'), 43);
    assert.equal(clamp100('not-a-number'), 0);
});

test('normalizeTheme：未知主题回退 aurora', () => {
    assert.equal(normalizeTheme('sakura'), 'sakura');
    assert.equal(normalizeTheme('ember'), 'ember');
    assert.equal(normalizeTheme('nope'), 'aurora');
    assert.equal(normalizeTheme(null), 'aurora');
});
