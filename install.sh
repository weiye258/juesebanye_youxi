#!/usr/bin/env bash
# 安装 / 更新「角色扮演游戏插件」到本机 SillyTavern（手机 Termux / Linux）
# 纯前端扩展：引擎已经打包在扩展里（vendor/），不需要服务端插件，不用改 config.yaml，也不用重启酒馆。
# 用法: bash install.sh [SillyTavern目录，默认 ~/SillyTavern]
set -e

SRC="$(cd "$(dirname "$0")" && pwd)"
ST="${1:-$HOME/SillyTavern}"

if [ ! -d "$ST" ]; then
  echo "找不到 SillyTavern 目录：$ST"
  echo "用法：bash install.sh /你的/SillyTavern 路径"
  exit 1
fi

EXT="$ST/public/scripts/extensions/third-party/juesebanye_youxi"

rm -rf "$EXT/src" "$EXT/vendor"
mkdir -p "$EXT"

# 仓库根目录就是扩展本身：manifest.json / index.js / style.css / src / vendor
cp -f "$SRC/index.js" "$EXT/index.js"
cp -f "$SRC/manifest.json" "$EXT/manifest.json"
cp -f "$SRC/style.css" "$EXT/style.css"
cp -r "$SRC/src" "$EXT/src"
cp -r "$SRC/vendor" "$EXT/vendor"

# 如果酒馆用了按账号的扩展目录（data/<账号>/extensions），顺手也同步一份
for d in "$ST"/data/*/extensions/marinara-engine; do
  if [ -d "$d" ]; then
    rm -rf "$d/src" "$d/vendor"
    cp -f "$SRC/index.js" "$d/index.js"
    cp -f "$SRC/manifest.json" "$d/manifest.json"
    cp -f "$SRC/style.css" "$d/style.css"
    cp -r "$SRC/src" "$d/src"
    cp -r "$SRC/vendor" "$d/vendor"
    echo "已同步账号扩展目录 -> $d"
  fi
done

echo "安装完成：$EXT"
echo "刷新酒馆页面即可使用（无需修改任何酒馆文件、无需重启）。"