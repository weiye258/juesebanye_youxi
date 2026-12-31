import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveMap3dResourceBase, _resetMap3dResourceCache, pickResourceHost, DEFAULT_MAP3D_RESOURCE_BASE } from '../src/hudmap/res-service.js';

function mockFetch(routes) {
    return async (url) => {
        const hit = Object.keys(routes).find(k => url.startsWith(k) || url.endsWith(k));
        const val = hit ? routes[hit] : null;
        if (!val || val === 'reject') return Promise.resolve({ ok: false, status: 404, json: async () => ({}) });
        return { ok: true, status: 200, json: async () => val };
    };
}

test('pickResourceHost 本机与局域网地址映射正确', () => {
    assert.equal(pickResourceHost('127.0.0.1'), '127.0.0.1');
    assert.equal(pickResourceHost('localhost'), '127.0.0.1');
    assert.equal(pickResourceHost('192.168.1.10'), '192.168.1.10');
});

test('优先采用 house-state-3d-res 服务端插件报告的端口', async () => {
    _resetMap3dResourceCache();
    const fetchImpl = mockFetch({
        '/api/plugins/house-state-3d-res/status': { ok: true, running: true, port: 8753, owned: true },
        'http://127.0.0.1:8753/api/info': { ok: true, service: 'house-state-3d-res', models: [{ name: 'flower_full.vrm' }] },
    });
    const r = await resolveMap3dResourceBase({ fetchImpl, configuredBase: DEFAULT_MAP3D_RESOURCE_BASE, hostname: '127.0.0.1', timeoutMs: 500 });
    assert.equal(r.base, 'http://127.0.0.1:8753');
    assert.equal(r.source, 'plugin');
});

test('插件不可达时自动直连探测本机 8752 资源服务', async () => {
    _resetMap3dResourceCache();
    const fetchImpl = mockFetch({
        'http://127.0.0.1:8752/api/info': { ok: true, service: 'house-state-3d-res', models: [] },
    });
    const r = await resolveMap3dResourceBase({ fetchImpl, configuredBase: DEFAULT_MAP3D_RESOURCE_BASE, hostname: '127.0.0.1', timeoutMs: 500 });
    assert.equal(r.base, 'http://127.0.0.1:8752');
    assert.equal(r.source, 'direct');
});

test('局域网访问酒馆时自动换成酒馆所在主机的局域网 IP', async () => {
    _resetMap3dResourceCache();
    const fetchImpl = mockFetch({
        '/api/plugins/house-state-3d-res/status': { ok: true, running: true, port: 8752 },
        'http://192.168.1.10:8752/api/info': { ok: true, service: 'house-state-3d-res', models: [] },
    });
    const r = await resolveMap3dResourceBase({ fetchImpl, configuredBase: DEFAULT_MAP3D_RESOURCE_BASE, hostname: '192.168.1.10', timeoutMs: 500 });
    assert.equal(r.base, 'http://192.168.1.10:8752');
});

test('用户手填自定义地址或关闭自动连接时优先尊重手动配置', async () => {
    _resetMap3dResourceCache();
    let called = 0;
    const fetchImpl = async () => { called++; return { ok: false, status: 500, json: async () => ({}) }; };
    const a = await resolveMap3dResourceBase({ fetchImpl, configuredBase: 'http://192.168.1.10:8752' });
    const b = await resolveMap3dResourceBase({ fetchImpl, configuredBase: DEFAULT_MAP3D_RESOURCE_BASE, autoResource: false });
    assert.equal(a.base, 'http://192.168.1.10:8752');
    assert.equal(a.source, 'manual');
    assert.equal(b.base, DEFAULT_MAP3D_RESOURCE_BASE);
    assert.equal(b.source, 'manual-off');
    assert.equal(called, 0);
});

test('全部探测失败时安全回退默认 8752 地址', async () => {
    _resetMap3dResourceCache();
    const r = await resolveMap3dResourceBase({ fetchImpl: mockFetch({}), configuredBase: DEFAULT_MAP3D_RESOURCE_BASE, timeoutMs: 200 });
    assert.equal(r.base, DEFAULT_MAP3D_RESOURCE_BASE);
    assert.equal(r.source, 'fallback');
});
