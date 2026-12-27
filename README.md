# 角色扮演游戏插件 · marinara-engine（SillyTavern 酒馆）

把 SillyTavern 改造成「文字主持 / 扮演」游戏：全屏游戏界面、逐段叙述、选项、HUD 控件与地图、骰子检定、自动生图、每回合记录可删除/重新生成、检查点读档、大模型请求日志与花费估算。全中文，所有提示词 / 阈值 / 参数都在面板「设置」里可改并自动保存。

## 目录结构

| 目录 | 是什么 | 装到酒馆哪里 |
| --- | --- | --- |
| `server-plugin/` | 服务端插件（主持/扮演引擎、提示词预设、世界生成、标签/HUD/骰子、大模型请求日志） | `SillyTavern/plugins/marinara-engine/` |
| `extension/` | 前端扩展（全屏游戏界面、面板、日志页、检查点等） | `SillyTavern/public/scripts/extensions/third-party/marinara-engine/` |
| `install.sh` | 一键安装 / 更新脚本（Termux / Linux） | — |

`plugins/marinara-engine/data/` 是运行时数据（聊天状态、每轮快照、大模型日志、生成的头像/背景），**不在仓库里**，更新不会覆盖你的存档。

## 手机（Termux）安装 / 更新

```bash
# 第一次
cd ~
git clone https://github.com/weiye258/juesebanye_youxi.git
bash juesebanye_youxi/install.sh ~/SillyTavern

# 以后更新
cd ~/juesebanye_youxi && git pull && bash install.sh ~/SillyTavern
```

（`~/SillyTavern` 换成你手机上酒馆的实际目录；不写参数默认就是 `~/SillyTavern`。）

## 必须做的一步

- 打开酒馆目录下 `config.yaml`，确认有：

```yaml
enableServerPlugins: true
```

- 改完**重启酒馆**（关掉再 `./start.sh`），然后在浏览器里**刷新页面**加载新扩展。
- 扩展到 `public/scripts/extensions/third-party/` 下对所有账号生效；如果你的酒馆只在 `data/<用户名>/extensions/` 里认扩展，就把 `extension/` 整个复制到 `data/<你的用户名>/extensions/marinara-engine/`。

## 使用

1. 选一个群聊或单人聊天，点左下角「Marinara: 关」切到「主持」或「扮演」。
2. 全屏游戏界面里按「下一步 / 选项 / 输入框」推进；右上角「⋯ 更多」打开 Marinara 面板（状态 / 世界 / 角色 / 舞台 / 导演 / 存档 / 日志 / 设置）。
3. 「设置」里可以改：尺度、回复长度、各段提示词预设（主持总规则、台词行格式、选项标签、世界生成、导演、尺度准则……）、大模型日志与三个单价（输入未命中 / 缓存命中 / 输出，元 / 百万 tokens）。
4. 「日志」页看每次生成实际发给模型的消息、模型返回、估算 tokens、缓存命中与花费估算。
5. 「存档」页创建/恢复检查点（含聊天记录回退）；全屏界面底部「记录」里可对某一轮重新生成或删除这一轮及之后。