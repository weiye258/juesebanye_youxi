// 运行版本自检：前端页面加载后询问正在运行的后端插件 /status；
// 磁盘代码更新了但酒馆进程没重启时，/status 会返回旧 build 或没有 build 字段，这里直接给出可见提示。
import { api } from '../api.js';
import { APP_BUILD, STATE_SCHEMA_VERSION, showVersionMismatchBanner } from '../version.js';

let checked = false;
let checking = null;

export async function checkRuntimeVersion(force = false) {
    if (checked && !force) return null;
    if (checking && !force) return checking;
    checking = (async () => {
        let res = null;
        try {
            res = await api.status();
        } catch (_) {
            // /status 请求本身失败（酒馆未启动等）不当作版本不一致，保留正常错误路径处理
            return null;
        }
        const info = {
            build: res && res.build ? String(res.build) : '',
            stateVersion: res && res.stateVersion != null ? Number(res.stateVersion) : null,
        };
        const mismatch = !info.build || info.build !== APP_BUILD || info.stateVersion !== STATE_SCHEMA_VERSION;
        checked = true;
        if (mismatch) showVersionMismatchBanner(info);
        return { match: !mismatch, page: APP_BUILD, server: info };
    })().finally(() => { checking = null; });
    return checking;
}
