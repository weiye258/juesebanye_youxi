# 角色扮演游戏插件 · marinara-engine（SillyTavern 酒馆）

把 SillyTavern 改造成「文字主持 / 扮演」游戏：全屏游戏界面、逐段叙述、选项、HUD 控件与地图、骰子检定、自动生图、每回合记录可删除/重新生成、检查点读档、大模型请求日志与花费估算。全中文，所有提示词 / 阈值 / 参数都在面板「设置」里可改并自动保存。

这个插件分**两部分**：

| 部分 | 在哪里 | 装到酒馆哪里 | 能不能在酒馆界面里点「安装扩展」 |
| --- | --- | --- | --- |
| 前端扩展（界面、面板、日志页、检查点…） | 仓库根目录（`manifest.json`、`index.js`、`style.css`、`src/`） | `SillyTavern/public/scripts/extensions/third-party/juesebanye_youxi/` | ✅ 能：酒馆「扩展程序 → 安装扩展程序」里填本仓库地址 |
| 服务端插件（主持/扮演引擎、提示词预设、世界生成、标签/骰子/HUD、大模型请求日志） | `server-plugin/` | `SillyTavern/plugins/marinara-engine/` | ❌ 不能：酒馆没有界面安装服务端插件，只能放到 `plugins/` 目录（Termux 里一行命令） |

`plugins/marinara-engine/data/` 是运行时数据（聊天状态、每轮快照、大模型日志、生成的头像/背景），**不在仓库里**，更新不会覆盖你的存档。

---

## 装法一：手机 Termux 一键脚本（推荐，两样一起装）

```bash
# 第一次
cd ~
git clone https://github.com/weiye258/juesebanye_youxi.git
bash juesebanye_youxi/install.sh ~/SillyTavern

# 以后更新
cd ~/juesebanye_youxi && git pull && bash install.sh ~/SillyTavern
```

（`~/SillyTavern` 换成你手机上酒馆的实际目录；不写参数默认就是 `~/SillyTavern`。）

## 装法二：界面点「安装扩展」+ 一行命令补服务端

1. 酒馆「扩展程序 → 安装扩展程序」，Git URL 填：

   ```
   https://github.com/weiye258/juesebanye_youxi
   ```

   （分支留空即可。装完前端扩展在 `public/scripts/extensions/third-party/juesebanye_youxi/`。）

2. 服务端插件还要在 Termux 里执行一次（把仓库里的 `server-plugin/` 复制到酒馆 `plugins/`）：

   ```bash
   mkdir -p ~/SillyTavern/plugins/marinara-engine
   cp -rf ~/SillyTavern/public/scripts/extensions/third-party/juesebanye_youxi/server-plugin/* ~/SillyTavern/plugins/marinara-engine/
   ```

3. 更新：酒馆界面里点该扩展的「更新」；再到 Termux 重新执行上面那条 `cp -rf ...` 更新服务端插件。

## 必须做的一步

- 打开酒馆目录下 `config.yaml`，确认有：

```yaml
enableServerPlugins: true
```

- 改完**重启酒馆**（关掉再 `./start.sh`），然后在浏览器里**刷新页面**加载新扩展。
- 前端扩展装在 `public/scripts/extensions/third-party/` 下对所有账号生效；如果你的酒馆只在 `data/<用户名>/extensions/` 里认扩展，就把仓库根目录的 `manifest.json / index.js / style.css / src` 复制到 `data/<你的用户名>/extensions/marinara-engine/`。

## 使用

1. 选一个群聊或单人聊天，点左下角「Marinara: 关」切到「主持」或「扮演」。
2. 全屏游戏界面里按「下一步 / 选项 / 输入框」推进；右上角「⋯ 更多」打开 Marinara 面板（状态 / 世界 / 角色 / 舞台 / 导演 / 存档 / 日志 / 设置）。
3. 「设置」里可以改：尺度、回复长度、各段提示词预设（主持总规则、台词行格式、选项标签、世界生成、导演、尺度准则……）、大模型日志与三个单价（输入未命中 / 缓存命中 / 输出，元 / 百万 tokens）。
4. 「日志」页看每次生成实际发给模型的消息、模型返回、估算 tokens、缓存命中与花费估算。
5. 「存档」页创建/恢复检查点（含聊天记录回退）；全屏界面底部「记录」里可对某一轮重新生成或删除这一轮及之后。