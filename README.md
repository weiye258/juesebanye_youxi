# 角色扮演游戏插件 · marinara-engine（SillyTavern 酒馆）

把 SillyTavern 改造成「文字主持 / 扮演」游戏：全屏游戏界面、逐段叙述、选项、HUD 控件与地图、骰子检定、自动生图、每回合记录可删除/重新生成、检查点读档、大模型请求日志与花费估算。全中文，所有提示词 / 阈值 / 参数都在面板「设置」里可改并自动保存。

**纯前端扩展**：引擎已经打包在扩展里（`vendor/marinara-engine.local.js`），数据存在你浏览器的 IndexedDB 里。
**不需要服务端插件，不用改 `config.yaml`，不用重启酒馆。**

## 安装（任选一种）

### 装法一：酒馆界面点「安装扩展」（最简单）

酒馆「扩展程序 → 安装扩展程序」，Git URL 填：

```
https://github.com/weiye258/juesebanye_youxi
```

装完刷新页面就能用。

### 装法二：手机 Termux 一行脚本

```bash
cd ~/juesebanye_youxi && git pull && bash install.sh ~/SillyTavern
```

（第一次用先 `cd ~ && git clone https://github.com/weiye258/juesebanye_youxi.git`；`~/SillyTavern` 换成你手机上酒馆的实际目录。）
脚本只把扩展文件复制到酒馆的扩展目录，然后刷新页面即可。

## 关于数据

- 没装服务端插件时自动使用浏览器本地引擎，存档 / 快照 / 日志 / 生成的图片都存在当前浏览器的 IndexedDB 里（换浏览器或清浏览器数据会丢，如同其他网页本地数据）。
- 如果你的酒馆本来就开了服务端插件并装了旧的 `plugins/marinara-engine`，扩展会继续用它，数据仍在那边的 `plugins/marinara-engine/data/`。

## 使用

1. 选一个群聊或单人聊天，点左下角「Marinara: 关」切到「主持」或「扮演」。
2. 全屏游戏界面里按「下一步 / 选项 / 输入框」推进；右上角「⋯ 更多」打开 Marinara 面板（状态 / 世界 / 角色 / 舞台 / 导演 / 存档 / 日志 / 设置）。
3. 「设置」里可以改：尺度、回复长度、各段提示词预设（主持总规则、台词行格式、选项标签、世界生成、导演、尺度准则……）、大模型日志与三个单价（输入未命中 / 缓存命中 / 输出，元 / 百万 tokens）。
4. 「日志」页看每次生成实际发给模型的消息、模型返回、估算 tokens、缓存命中与花费估算。
5. 「存档」页创建/恢复检查点（含聊天记录回退）；全屏界面底部「记录」里可对某一轮重新生成或删除这一轮及之后。
6. 酒馆「扩展程序」页 Marinara 区块最上方有「一键总开关」，点一下停用/恢复插件全部功能。

## 目录说明

- 根目录 = 前端扩展本体（`manifest.json`、`index.js`、`style.css`、`src/`、`vendor/`）
- `server-plugin/` = 可选的服务端版本源码（本地引擎就是从它自动打包的）
- `tools/` = 打包脚本：改了 `server-plugin/` 后运行 `node tools/build-local-engine.mjs` 重新生成 `vendor/marinara-engine.local.js`