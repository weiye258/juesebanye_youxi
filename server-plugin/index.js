'use strict';

// marinara-engine 服务端插件入口：只负责注册路由；业务实现按域在 routes/*.js，引擎在 engine/*.js。
const express = require('express');
const { ensureRulesetDir, registerRulesetRoutes } = require('./routes/rulesets');
const { registerMetaRoutes } = require('./routes/meta');
const { registerWorldRoutes } = require('./routes/world');
const { registerTurnRoutes } = require('./routes/turn');
const { registerSessionRoutes } = require('./routes/session');
const { registerLaunchRoutes } = require('./routes/launch');
const { registerPresetRoutes } = require('./routes/presets');
const { registerAssetRoutes } = require('./routes/assets');

module.exports = {
    info: {
        id: 'marinara-engine',
        name: 'Marinara 扮演 / 主持引擎',
        description: '扮演舞台 + 主持跑团引擎：确定性骰子、角色卡、规则集、检查点与场次记录。',
    },
    async init(router) {
        ensureRulesetDir();
        router.use(express.json({ limit: '2mb' }));
        registerMetaRoutes(router);
        registerWorldRoutes(router);
        registerTurnRoutes(router);
        registerSessionRoutes(router);
        registerLaunchRoutes(router);
        registerRulesetRoutes(router);
        registerPresetRoutes(router);
        registerAssetRoutes(router);
    },
    async exit() {
        // No persistent sockets; state is flushed on every write.
    },
};
