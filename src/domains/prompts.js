// 回合推进用的提示词模板与默认提示词（P3 从 index.js 搬出）
// 主持人 / 扮演两条剧情流共用：玩家没输入、玩家行动、导演指令（重绘地图 / 战斗遭遇）。
// 模板常量同时被设置页「提示词预设」用作恢复默认值。
import { rt } from '../state/store.js';

export const DEFAULT_NEXT_TURN_PROMPT = '【下一步】玩家这一回合没有输入行动。请主持人按当前场景、在场角色的动机和进行中的任务，把剧情自然往下推进一步：让角色自己行动、让局势发生变化或抛出新的波澜，写出这一段叙事；照常输出追踪标签（包括需要时的掷骰），结尾用 [choices: ...] 给出玩家的下一步选项。不要替玩家写台词或决定，也不要复述上一段。';

export const DEFAULT_PLAYER_TURN_PROMPT = '【玩家行动】玩家本回合的行动：「{{action}}」。请主持人（GM）接着写这一回合：先写玩家行动带来的场景变化与后果，再写在场角色的反应、动作和神态（该参演的角色自然参演）；照常输出追踪标签（有风险 / 不确定就主动掷骰），结尾用 [choices: ...] 给出玩家的下一步选项。不要替玩家决定额外的行动或台词，不要复述上一段。';

export const DEFAULT_ROLEPLAY_TURN_PROMPT = '【扮演模式 · 即时回应】玩家刚才：「{{action}}」。只写此刻能感知到玩家这一举动的角色（严格按 <perception_map> 里各自的感知判断：没看见也没听见的角色不要反应、不要知道）。如果玩家提到某个角色在某房间（例如“爸爸在客厅”），必须先用 [char: who="角色名" location="房间名"] 把他放对位置，不要默认带进玩家房间。按当前提示词设定的篇幅与风格，立刻给出反应：优先写 [角色名] [main] [表情]: 台词，需要时加一行 [角色名] [action]: 动作。不要替玩家行动或说话，不要总结前情；有位置 / 心情 / 控件变化时照常输出追踪标签。';

export const DEFAULT_ROLEPLAY_CONTINUE_PROMPT = '【扮演模式 · 推进】玩家没有输入新动作。按当前提示词设定的篇幅与风格，挑一个离玩家最近、或当前最紧张的角色做一个自主动作 / 反应，推进一小步（[角色名] 台词行，必要时加一行动作）。只能使用 <perception_map> 里该角色能感知到的信息；不要替玩家行动。';

export function nextTurnPrompt() {
    const custom = String(rt.settings.nextTurnPrompt || '').trim();
    return custom || DEFAULT_NEXT_TURN_PROMPT;
}

export function playerTurnPrompt(action) {
    const custom = String(rt.settings.playerTurnPrompt || '').trim();
    const tpl = custom || DEFAULT_PLAYER_TURN_PROMPT;
    return tpl.replace(/\{\{action\}\}/g, String(action || ''));
}

export function roleplayTurnPrompt(action) {
    const custom = String(rt.settings.roleplayTurnPrompt || '').trim();
    const tpl = custom || DEFAULT_ROLEPLAY_TURN_PROMPT;
    return tpl.replace(/\{\{action\}\}/g, String(action || ''));
}

export function roleplayContinuePrompt() {
    const custom = String(rt.settings.roleplayContinuePrompt || '').trim();
    return custom || DEFAULT_ROLEPLAY_CONTINUE_PROMPT;
}

export const DEFAULT_MAP_REGEN_PROMPT = '【重绘地图】请根据当前世界设定与剧情进度，为当前区域重新规划地点节点地图：先用一句简短旁白带过（不要替玩家行动），然后输出若干 [map_update: new_location="地点名" connected_to="已连接的地点名" node_emoji="🏠"] 标签，把当前区域该有的地点（家、各个房间、周边街道、常去的场所等）补全并连成一张合理的地图（已存在的地点直接连接，不要重复创建）；结尾照常用 [choices: ...] 给出玩家的下一步选项。';
export const DEFAULT_COMBAT_PROMPT = '【战斗 / 冲突遭遇】不要等待玩家行动：立刻在当前场景引入一场符合本游戏题材、尺度与热度的紧张遭遇（可以是对峙、逼问、冲突，或情欲上的强势突进，按世界观与尺度来写）。先写叙事铺垫在场角色的反应，再用 [state: combat] 标记进入战斗 / 对抗状态，并在开头或结尾用 [choices: ...] 让玩家选择如何应对；照常输出追踪标签与需要时的掷骰，不要替玩家决定行动。';

export function mapRegenPrompt() {
    return String(rt.settings.mapRegenPrompt || '').trim() || DEFAULT_MAP_REGEN_PROMPT;
}
export function combatPrompt() {
    return String(rt.settings.combatPrompt || '').trim() || DEFAULT_COMBAT_PROMPT;
}
