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

copy_ext() {
  local dst="$1"
  rm -rf "$dst/src" "$dst/vendor"
  mkdir -p "$dst"
  cp -f "$SRC/index.js" "$dst/index.js"
  cp -f "$SRC/manifest.json" "$dst/manifest.json"
  cp -f "$SRC/style.css" "$dst/style.css"
  cp -r "$SRC/src" "$dst/src"
  cp -r "$SRC/vendor" "$dst/vendor"
}

# 1) 全局第三方扩展目录
EXT="$ST/public/scripts/extensions/third-party/juesebanye_youxi"
copy_ext "$EXT"
echo "前端扩展 -> $EXT"

# 2) 每个账号的扩展目录（data/<账号>/extensions）：有些酒馆版本/手机客户端只从这里加载
for base in "$ST"/data/*/extensions; do
  [ -d "$base" ] || continue
  copy_ext "$base/juesebanye_youxi"
  [ -d "$base/marinara-engine" ] && copy_ext "$base/marinara-engine"
  echo "账号扩展 -> $base"
done

echo ""
echo "安装完成！刷新酒馆页面，进入任意一个聊天，左下角会出现「Marinara: 关」。"
echo "（纯前端版，不需要改 config.yaml，也不需要重启酒馆）"