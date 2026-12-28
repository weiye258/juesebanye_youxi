const MODE_TEXT = { game: '主持', roleplay: '扮演', conversation: '对话（关闭）' };
const STATE_TEXT = { exploration: '探索', dialogue: '对话', combat: '战斗', travel_rest: '行进休整' };

export function registerCommands(ctx, handlers) {
    const { SlashCommandParser, SlashCommand, SlashCommandArgument, SlashCommandNamedArgument, ARGUMENT_TYPE } = ctx;
    if (!SlashCommandParser || typeof SlashCommandParser.addCommandObject !== 'function' || !SlashCommand || !ARGUMENT_TYPE) return;

    SlashCommandParser.addCommandObject(SlashCommand.fromProps({
        name: 'mari',
        callback: async (args, value) => {
            const sub = String(args.sub || value || '').trim();
            const rest = String(value || '').trim();
            const parts = sub.split(/\s+/);
            const cmd = (parts[0] || '').toLowerCase();
            const arg = parts.slice(1).join(' ') || String(args.value || '');
            try {
                switch (cmd) {
                    case 'mode': {
                        const mode = arg.toLowerCase();
                        await handlers.setMode(mode);
                        return `模式 → ${MODE_TEXT[mode] || mode}`;
                    }
                    case 'roll': {
                        const res = await handlers.roll(arg || '1d20');
                        return res?.card || '掷骰失败';
                    }
                    case 'push': {
                        const style = arg === 'random' ? 'random' : 'natural';
                        await handlers.pushStory(style);
                        return `已设置「推动剧情」（${style === 'random' ? '随机事件' : '自然推进'}），下一条回复生效`;
                    }
                    case 'checkpoint': {
                        await handlers.checkpoint(arg || '手动检查点');
                        return '检查点已创建';
                    }
                    case 'restore': {
                        await handlers.restore(arg);
                        return '检查点已恢复';
                    }
                    case 'session': {
                        if (arg === 'end') await handlers.endSession();
                        else await handlers.startSession();
                        return arg === 'end' ? '本场已结束并写入摘要' : '已开始新场次';
                    }
                    case 'world': {
                        if (!arg) return '用法：/mari world={"name":"世界名","overview":"世界概述"}';
                        await handlers.initWorld(arg);
                        return '世界已初始化';
                    }
                    case 'reset': {
                        await handlers.reset();
                        return '当前聊天状态已清空';
                    }
                    case 'state': {
                        const st = await handlers.getState();
                        if (!st) return '还没有 Marinara 状态';
                        return `模式：${MODE_TEXT[st.mode] || st.mode}｜世界：${st.world?.name || '未命名'}｜第 ${st.active?.sessionNumber || 1} 场 第 ${st.active?.turnNumber || 0} 回合｜地点：${st.active?.location || '未设置'}｜状态：${STATE_TEXT[st.active?.state] || st.active?.state || '探索'}`;
                    }
                    default:
                        return '用法：/mari mode=game|roleplay|conversation｜roll=1d20｜push=natural|random｜checkpoint｜restore=ID｜session=end｜world=JSON｜state｜reset';
                }
            } catch (err) {
                return `Marinara 出错：${err.message}`;
            }
        },
        returns: 'Marinara 命令返回结果',
        unnamedArgumentList: [
            SlashCommandArgument.fromProps({ description: '子命令和参数', typeList: [ARGUMENT_TYPE.STRING] }),
        ],
        namedArgumentList: [
            SlashCommandNamedArgument.fromProps({ name: 'sub', description: '子命令', typeList: [ARGUMENT_TYPE.STRING] }),
            SlashCommandNamedArgument.fromProps({ name: 'value', description: '参数', typeList: [ARGUMENT_TYPE.STRING] }),
        ],
        helpString: '<div>Marinara 扮演 / 主持：<code>/mari mode=game</code> 切主持，<code>mode=roleplay</code> 切扮演，<code>mode=conversation</code> 关闭；<code>/mari roll=3d8+2</code> 掷骰；<code>/mari push=random</code> 推剧情；<code>/mari checkpoint</code> 存检查点；<code>/mari session=end</code> 结束本场；<code>/mari state</code> 看状态；<code>/mari reset</code> 清空。</div>',
    }));
}
