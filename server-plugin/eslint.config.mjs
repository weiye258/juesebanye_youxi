// marinara-engine 后端 lint 配置（CommonJS 源码、Node 运行时全局）。
// 运行：在本目录 `npm run lint`（用 yanyuantai-dev 里安装的 eslint 二进制），或在酒馆根目录用 `npx eslint plugins/marinara-engine`。
export default [{
    ignores: ['data/**', 'node_modules/**'],
    files: ['**/*.js'],
    languageOptions: {
        ecmaVersion: 2023,
        sourceType: 'commonjs',
        globals: {
            require: 'readonly', module: 'readonly', exports: 'readonly', __dirname: 'readonly', __filename: 'readonly',
            process: 'readonly', console: 'readonly', Buffer: 'readonly', setTimeout: 'readonly', clearTimeout: 'readonly',
            setImmediate: 'readonly', URL: 'readonly', URLSearchParams: 'readonly', Blob: 'readonly',
            TextEncoder: 'readonly', TextDecoder: 'readonly', structuredClone: 'readonly', fetch: 'readonly', AbortController: 'readonly', AbortSignal: 'readonly', performance: 'readonly', queueMicrotask: 'readonly',
        },
    },
    rules: { 'no-undef': 'error', 'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none', varsIgnorePattern: '^_' }] },
}];
