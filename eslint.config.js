import js from '@eslint/js';

export default [
    {
        ignores: ['node_modules/**', 'vendor/**', 'style.css', 'dev/**'],
    },
    js.configs.recommended,
    {
        files: ['**/*.js', '**/*.mjs'],
        languageOptions: {
            ecmaVersion: 2024,
            sourceType: 'module',
        },
        rules: {
            // 浏览器 / 酒馆运行时全局（document、window、fetch、localStorage…）不在 Node 环境声明；
            // 真正未定义的变量交给语法检查与冒烟测试兜底，这里关闭以免刷屏。
            'no-undef': 'off',
            'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none', varsIgnorePattern: '^_' }],
            'no-empty': 'off',
            'no-cond-assign': 'off',
            'no-useless-escape': 'off',
            'no-control-regex': 'off',
            'no-constant-condition': 'off',
            'no-fallthrough': 'warn',
            'no-dupe-keys': 'error',
            'no-dupe-else-if': 'error',
            'no-dupe-args': 'error',
            'no-unreachable': 'warn',
        },
    },
];
