'use strict';

// 前后端版本自检用：与前端 src/version.js 保持一致（单测会比对两边常量）。
// 更新了扩展 / 服务端插件但忘记重启酒馆进程时，前端会比较 /status 返回的 build 并弹提示。
const BUILD_ID = '2026-12-31.5';
const migrations = require('./migrations');

module.exports = {
    BUILD_ID,
    STATE_SCHEMA_VERSION: migrations.CURRENT_VERSION,
};
