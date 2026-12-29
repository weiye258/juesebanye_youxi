import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { ROOT } from './helpers.mjs';

const require = createRequire(import.meta.url);
const storage = require(path.join(ROOT, 'engine/storage.js'));

function tmpDir() {
    return fs.mkdtempSync(path.join(os.tmpdir(), 'marinara-storage-'));
}

test('writeJsonAtomic：首次写入不产生 .bak，重复写入把旧内容备份到 .bak，且不残留临时文件', () => {
    const dir = tmpDir();
    try {
        const file = path.join(dir, 'nested', 'demo.json');
        storage.writeJsonAtomic(file, { a: 1 });
        assert.deepEqual(JSON.parse(fs.readFileSync(file, 'utf8')), { a: 1 });
        assert.equal(fs.existsSync(`${file}.bak`), false);
        assert.deepEqual(fs.readdirSync(path.dirname(file)).filter(f => f.includes('.tmp-')), []);

        storage.writeJsonAtomic(file, { a: 2 });
        assert.deepEqual(JSON.parse(fs.readFileSync(file, 'utf8')), { a: 2 });
        assert.deepEqual(JSON.parse(fs.readFileSync(`${file}.bak`, 'utf8')), { a: 1 }, '.bak 应为上一次的完整内容');
        assert.deepEqual(fs.readdirSync(path.dirname(file)).filter(f => f.includes('.tmp-')), []);
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
});

test('writeJsonAtomic：backup=false 不覆盖已有 .bak', () => {
    const dir = tmpDir();
    try {
        const file = path.join(dir, 'x.json');
        storage.writeJsonAtomic(file, { n: 1 });
        storage.writeJsonAtomic(file, { n: 2 }, { backup: false });
        assert.equal(fs.existsSync(`${file}.bak`), false);
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
});

test('readJsonWithBackup：主文件损坏时回退到 .bak 并标记 recovered', () => {
    const dir = tmpDir();
    try {
        const file = path.join(dir, 'state.json');
        storage.writeJsonAtomic(file, { ok: 'old' });
        storage.writeJsonAtomic(file, { ok: 'new' });
        fs.writeFileSync(file, '{坏掉的 json', 'utf8');
        const parsed = storage.readJsonWithBackup(file);
        assert.equal(parsed.exists, true);
        assert.equal(parsed.recovered, true);
        assert.deepEqual(parsed.data, { ok: 'old' });
        assert.match(parsed.error, /JSON|Unexpected|Expected/i);
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
});

test('readJsonWithBackup：主文件与备份都坏时返回 data=null，不抛异常', () => {
    const dir = tmpDir();
    try {
        const file = path.join(dir, 'state.json');
        fs.writeFileSync(file, 'not json', 'utf8');
        fs.writeFileSync(`${file}.bak`, 'also broken', 'utf8');
        const parsed = storage.readJsonWithBackup(file);
        assert.equal(parsed.exists, true);
        assert.equal(parsed.recovered, false);
        assert.equal(parsed.data, null);
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
});

test('writeFileAtomic：目标被目录占用导致 rename 失败时抛错且不残留临时文件', () => {
    const dir = tmpDir();
    try {
        const target = path.join(dir, 'occupied');
        fs.mkdirSync(target);
        assert.throws(() => storage.writeFileAtomic(target, 'hello'));
        const leftovers = fs.readdirSync(dir).filter(f => f.includes('.tmp-'));
        assert.deepEqual(leftovers, []);
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
});

test('quarantineCorrupt：损坏文件改名保留现场，原路径不再存在', () => {
    const dir = tmpDir();
    try {
        const file = path.join(dir, 'broken.json');
        fs.writeFileSync(file, '{oops', 'utf8');
        const moved = storage.quarantineCorrupt(file);
        assert.ok(moved && moved.includes('.corrupt-'));
        assert.equal(fs.existsSync(file), false);
        assert.equal(fs.readFileSync(moved, 'utf8'), '{oops');
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
});
