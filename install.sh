#!/usr/bin/env bash
# 安装 / 更新「言渊台 · Marinara 重构版」到本机 SillyTavern（手机 Termux / Linux）
# 说明：
#   - 扩展自带 vendor/marinara-engine.local.js：若酒馆服务端没有启用 marinara-engine 插件，会自动切到浏览器本地引擎；
#     若服务端已启用插件，则走服务端插件。
#   - 同一目录名 juesebanye_youxi 酒馆会按「账号目录优先」去重，只加载一份；
#     但旧版脚本曾把前端扩展额外拷进 data/<账号>/extensions/marinara-engine 等不同名目录，
#     同名 manifest 会以不同扩展路径被加载多次，导致秘语 Hub 等监听双跑、标签重复入账。
#     本脚本会自动检测并「先备份、后移除」这类重复副本。
# 用法: bash install.sh [SillyTavern目录，默认 ~/SillyTavern]
set -e

SRC="$(cd "$(dirname "$0")" && pwd)"
ST="${1:-$HOME/SillyTavern}"
DISPLAY_MARK='"display_name": "言渊台'

if [ ! -d "$ST" ]; then
  echo "找不到 SillyTavern 目录：$ST"
  echo "用法：bash install.sh /你的/SillyTavern 路径"
  exit 1
fi

# 避免把被删过的空 src 拷过去（例如 ~/juesebanye_youxi 软链接指向扩展目录时被 rm 掉源目录）
copy_ext() {
  local dst="$1"
  if [ -e "$dst" ] && [ "$dst" -ef "$SRC" ]; then
    echo "跳过（目标就是当前仓库目录本身）：$dst"
    return 0
  fi
  if [ -L "$dst" ] && [ "$(readlink -f "$dst")" = "$SRC" ]; then
    echo "跳过（目标是指向当前仓库的软链接）：$dst"
    return 0
  fi
  rm -rf "$dst/src" "$dst/vendor"
  mkdir -p "$dst"
  cp -f "$SRC/index.js" "$dst/index.js"
  cp -f "$SRC/manifest.json" "$dst/manifest.json"
  cp -f "$SRC/style.css" "$dst/style.css"
  [ -f "$SRC/README.md" ] && cp -f "$SRC/README.md" "$dst/README.md"
  cp -r "$SRC/src" "$dst/src"
  cp -r "$SRC/vendor" "$dst/vendor"
}

# 识别「同一份言渊台前端扩展，但装在别的目录名下」的残留副本，先备份再清理
BACKUP_ROOT="$ST/data/yyhub-dup-ext-backup-$(date +%Y%m%d_%H%M%S)"
clean_dup_dirs() {
  local parent="$1"
  [ -d "$parent" ] || return 0
  for d in "$parent"/*; do
    [ -d "$d" ] || continue
    local name
    name="$(basename "$d")"
    [ "$name" = "juesebanye_youxi" ] && continue
    [ "$d" -ef "$SRC" ] && continue
    local manifest="$d/manifest.json"
    [ -f "$manifest" ] || continue
    # 精确匹配言渊台前端 manifest 的 display_name 前缀
    if grep -q '"display_name"[[:space:]]*:[[:space:]]*"言渊台 · Marinara 重构版"' "$manifest" 2>/dev/null; then
      mkdir -p "$BACKUP_ROOT"
      cp -r "$d" "$BACKUP_ROOT/$name"
      rm -rf "$d"
      echo "已清理重复扩展副本（已备份到 $BACKUP_ROOT/$name）：$d"
    fi
  done
}

clean_dup_dirs "$ST/public/scripts/extensions/third-party"
for base in "$ST"/data/*/extensions; do
  clean_dup_dirs "$base"
done

# 1) 全局第三方扩展目录
EXT="$ST/public/scripts/extensions/third-party/juesebanye_youxi"
copy_ext "$EXT"
echo "前端扩展 -> $EXT"

# 2) 每个账号的扩展目录（data/<账号>/extensions）：账号目录优先于全局目录，同名只加载一份
for base in "$ST"/data/*/extensions; do
  [ -d "$base" ] || continue
  copy_ext "$base/juesebanye_youxi"
  echo "账号扩展 -> $base/juesebanye_youxi"
done

echo ""
# 2.5) 服务端引擎插件 marinara-engine（扮演 / 主持后端）：只更新代码，保留 data/ 里的会话存档与规则集。
#      以前这个插件不在脚本里，手机上一旦没同步新版后端，新路由 404，前端 api.js 会静默回落浏览器本地引擎 → 各种怪 bug。
if [ -d "$SRC/server-plugin" ]; then
  PE="$ST/plugins/marinara-engine"
  mkdir -p "$PE"
  cp -f "$SRC/server-plugin/index.js" "$PE/index.js"
  cp -f "$SRC/server-plugin/package.json" "$PE/package.json"
  rm -rf "$PE/engine" "$PE/routes"
  cp -r "$SRC/server-plugin/engine" "$PE/engine"
  cp -r "$SRC/server-plugin/routes" "$PE/routes"
  echo "服务端引擎插件 -> $PE（保留 data/ 存档）"
fi

# 3) 安装「房屋剧本」同款 3D 资源服务服务端插件（随酒馆自动拉起资源包里的 server.js）
if [ -d "$SRC/server-plugins/house-state-3d-res" ]; then
  mkdir -p "$ST/plugins/house-state-3d-res"
  cp -f "$SRC/server-plugins/house-state-3d-res/index.js" "$ST/plugins/house-state-3d-res/index.js"
  echo "3D 资源服务端插件 -> $ST/plugins/house-state-3d-res"
fi

# 若资源包目录里已有 models/map 但漏放了 server.js，自动帮它补齐（房屋剧本插件要求目录里有 server.js）
for resd in "$HOME/house-state-3d" "$HOME/storage/shared/house-state-3d" "/storage/emulated/0/house-state-3d" "/sdcard/house-state-3d"; do
  if [ -d "$resd" ] && [ ! -f "$resd/server.js" ] && { [ -d "$resd/models" ] || [ -d "$resd/map" ]; }; then
    cp -f "$SRC/server-plugins/house-state-3d-res/asset-server.cjs" "$resd/server.js"
    echo "已自动补齐资源服务脚本 -> $resd/server.js"
  fi
done

if [ -f "$ST/config.yaml" ] && ! grep -Eq "^[[:space:]]*enableServerPlugins:[[:space:]]*true" "$ST/config.yaml"; then
  echo "⚠️ 提示：酒馆 config.yaml 里 enableServerPlugins 未开启。开启为 true 并重启酒馆后，3D 资源服务才会随酒馆自动启动。"
fi

echo "安装完成！若本次新增了 3D 资源服务端插件，请先重启一次 SillyTavern 让它加载。"
echo "手机资源包位置：把 house-state-3d 文件夹（里面有 models/ 等）放到手机根目录（/sdcard/house-state-3d 或 Termux ~/house-state-3d）即可自动识别。"
echo "请手动刷新一次酒馆页面（若手机上有残留缓存或多账号，重启一次 SillyTavern 更稳妥）。"
echo "秘语 Hub 档案仍在浏览器 localStorage（yyhub_v1）里，不会因更新扩展而丢失。"
