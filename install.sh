#!/usr/bin/env bash
# 安装 / 更新 marinara-engine 到本机 SillyTavern（手机 Termux / Linux）
# 用法: bash install.sh [SillyTavern目录，默认 ~/SillyTavern]
set -e

SRC="$(cd "$(dirname "$0")" && pwd)"
ST="${1:-$HOME/SillyTavern}"

if [ ! -d "$ST" ]; then
  echo "找不到 SillyTavern 目录：$ST"
  echo "用法：bash install.sh /你的/SillyTavern 路径"
  exit 1
fi

PLUG="$ST/plugins/marinara-engine"
EXT="$ST/public/scripts/extensions/third-party/marinara-engine"

mkdir -p "$PLUG" "$EXT"

# 服务端插件（只覆盖代码，保留 data/ 里的存档、快照、日志、生成图）
cp -f "$SRC/server-plugin/index.js" "$PLUG/index.js"
rm -rf "$PLUG/engine"
cp -r "$SRC/server-plugin/engine" "$PLUG/engine"

# 前端扩展
cp -f "$SRC/extension/index.js" "$EXT/index.js"
cp -f "$SRC/extension/manifest.json" "$EXT/manifest.json"
cp -f "$SRC/extension/style.css" "$EXT/style.css"
rm -rf "$EXT/src"
cp -r "$SRC/extension/src" "$EXT/src"

echo "安装完成："
echo "  服务端插件 -> $PLUG"
echo "  前端扩展   -> $EXT"
echo ""
echo "接下来："
echo "  1) 确认 $ST/config.yaml 里有 enableServerPlugins: true"
echo "  2) 重启酒馆（关掉再 ./start.sh）"
echo "  3) 浏览器刷新页面"