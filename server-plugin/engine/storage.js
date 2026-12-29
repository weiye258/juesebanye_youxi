'use strict';

// 存档 JSON 的落盘工具：原子写（临时文件 + rename）+ 写入前自动备份 `.bak`。
// 浏览器本地引擎的 fs 垫片实现了同一组 API（writeFileSync / copyFileSync / renameSync / unlinkSync），
// 因此服务端与离线模式行为一致。

const fs = require('node:fs');
const path = require('node:path');

const TMP_MARK = '.tmp-';
let tmpSeq = 0;

function backupPath(file) {
    return `${file}.bak`;
}

function ensureDirFor(file) {
    try { fs.mkdirSync(path.dirname(file), { recursive: true }); } catch (_) { /* ignore */ }
}

// 不依赖 process（浏览器本地引擎垫片里没有）：时间戳 + 自增序号 + 随机串保证同目录唯一
function tempPathFor(file) {
    tmpSeq = (tmpSeq + 1) % 100000;
    const rand = Math.random().toString(36).slice(2, 8);
    return `${file}${TMP_MARK}${Date.now()}-${tmpSeq}-${rand}`;
}

/**
 * 原子写入：先写同目录临时文件，再把现有文件备份为 `.bak`，最后 rename 覆盖目标文件。
 * 写临时文件或 rename 失败时不会动到原文件；异常向上抛出，由调用方决定如何处理。
 * @param {string} file 目标路径
 * @param {string|Uint8Array} data 内容；字符串按 utf8 写入
 * @param {{ backup?: boolean }} [opts] backup=false 可关闭备份
 */
function writeFileAtomic(file, data, opts = {}) {
    const keepBackup = opts.backup !== false;
    ensureDirFor(file);
    const tmp = tempPathFor(file);
    try {
        if (typeof data === 'string') fs.writeFileSync(tmp, data, 'utf8');
        else fs.writeFileSync(tmp, data);
        if (keepBackup && fs.existsSync(file)) {
            try { fs.copyFileSync(file, backupPath(file)); } catch (_) { /* 备份失败不阻塞主流程 */ }
        }
        fs.renameSync(tmp, file);
        return true;
    } catch (err) {
        try { if (fs.existsSync(tmp)) fs.unlinkSync(tmp); } catch (_) { /* ignore */ }
        throw err;
    }
}

/** 原子写 JSON（2 空格缩进或紧凑格式由调用方决定：这里统一接受已序列化字符串） */
function writeJsonAtomic(file, value, opts = {}) {
    const text = opts.pretty === false ? JSON.stringify(value) : JSON.stringify(value, null, 2);
    return writeFileAtomic(file, text, opts);
}

/**
 * 读取 JSON 文件；主文件损坏时自动回退到 `.bak`。
 * 返回 { exists, data, recovered, error }：
 *   exists   文件是否存在（主文件或 .bak 任一存在即 true）
 *   data     解析结果；都读不出来时为 null
 *   recovered 是否是从 .bak 救回来的
 *   error    主文件读取/解析失败时的错误信息
 */
function readJsonWithBackup(file) {
    const hasMain = fs.existsSync(file);
    const bak = backupPath(file);
    const hasBak = fs.existsSync(bak);
    if (!hasMain && !hasBak) return { exists: false, data: null, recovered: false, error: null };
    let mainErr = null;
    if (hasMain) {
        try {
            return { exists: true, data: JSON.parse(fs.readFileSync(file, 'utf8')), recovered: false, error: null };
        } catch (err) {
            mainErr = err;
        }
    }
    if (hasBak) {
        try {
            const data = JSON.parse(fs.readFileSync(bak, 'utf8'));
            return { exists: true, data, recovered: true, error: mainErr ? String(mainErr.message || mainErr) : null };
        } catch (_) { /* 备份也坏了 */ }
    }
    return { exists: true, data: null, recovered: false, error: mainErr ? String(mainErr.message || mainErr) : 'backup unreadable' };
}

/**
 * 隔离损坏的存档：改名为 `<file>.corrupt-<时间戳>` 保留现场（不删除），
 * 避免后续保存把唯一一份用户数据直接覆盖掉。失败时静默放弃。
 */
function quarantineCorrupt(file) {
    if (!fs.existsSync(file)) return null;
    const target = `${file}.corrupt-${Date.now()}`;
    try {
        fs.renameSync(file, target);
        return target;
    } catch (_) {
        return null;
    }
}

module.exports = {
    backupPath,
    writeFileAtomic,
    writeJsonAtomic,
    readJsonWithBackup,
    quarantineCorrupt,
};
