// 回合域（装配根；P3 拆分）
//   turns-start.js      开局画面 / 开场生成 / 继续生成（dismissedStart、generateOpeningMessage、generateContinueMessage）
//   turns-flow.js       剧情流（打断 / 导演指令 / 继续 / 玩家回合 / 选项 / 下一步栏 / 位置推断）
//   turns-hud-inject.js HUD 户型图「随时插入剧情」弹窗与全局点击委托
//   turns-game-turn.js  主持模式输入拦截 + 记录弹窗的重新生成 / 删除
//   turns-assets.js     场景资源自动生成（队列 / 重试）
import { createTurnsAssets } from './turns-assets.js';
import { createTurnsStart } from './turns-start.js';
import { createTurnsFlow } from './turns-flow.js';
import { createTurnsHudInject } from './turns-hud-inject.js';
import { createTurnsGameTurn } from './turns-game-turn.js';

export function createTurns(deps = {}) {
    const {
        addOneMessage, applyProcessedResult, ctx, currentChatId, deleteLastMessage, getContext,
        llm, openPromptPresetsModal, preProcessGeneratedText, presetTpl, saveSettings,
        sendMessageAsUser, settings, showToast, stopGeneration, syncGameScreen,
    } = deps;

    const assets = createTurnsAssets({ settings, saveSettings, showToast, currentChatId });

    // start 的 generateContinueMessage 内部会调 flow 的 refreshNextBar；flow 又要用 start 的 generateContinueMessage —— 用 ref 延迟引用
    let flowRef = null;
    let gameTurn = null; // flow 的「回退上一轮」要复用 gameTurn 的 handleHistoryAction，gameTurn 在 flow 之后创建 → 延迟引用
    const start = createTurnsStart({
        addOneMessage, applyProcessedResult, ctx, currentChatId, deleteLastMessage, getContext, llm, openPromptPresetsModal,
        preProcessGeneratedText, presetTpl, settings, showToast, syncGameScreen, generateWorldData: deps.generateWorldData,
        refreshNextBar: (...a) => flowRef.refreshNextBar(...a),
    });
    const flow = createTurnsFlow({
        ctx, currentChatId, getContext, settings, showToast, stopGeneration, sendMessageAsUser,
        generateContinueMessage: start.generateContinueMessage,
        onRollbackRound: (info) => gameTurn.handleHistoryAction(info),
    });
    flowRef = flow;
    const inject = createTurnsHudInject({ settings, showToast, runDirective: flow.runDirective });
    gameTurn = createTurnsGameTurn({
        ctx, currentChatId, settings, showToast,
        refreshNextBar: flow.refreshNextBar, generateOpeningMessage: start.generateOpeningMessage,
        runStoryInject: inject.runStoryInject, runDirective: flow.runDirective,
        playerTurn: flow.playerTurn, continueNextTurn: flow.continueNextTurn,
    });

    return {
        dismissedStart: start.dismissedStart,
        startScreenEligible: start.startScreenEligible,
        maybeShowStartScreen: start.maybeShowStartScreen,
        generateOpeningMessage: start.generateOpeningMessage,
        generateContinueMessage: start.generateContinueMessage,
        interruptGeneration: flow.interruptGeneration,
        runDirective: flow.runDirective,
        continueNextTurn: flow.continueNextTurn,
        roleplayCharAliases: flow.roleplayCharAliases,
        inferRoleplayActionLocations: flow.inferRoleplayActionLocations,
        playerTurn: flow.playerTurn,
        chooseNextTurn: flow.chooseNextTurn,
        resolveHudInjectRoom: inject.resolveHudInjectRoom,
        buildHudInjectPrompt: inject.buildHudInjectPrompt,
        runStoryInject: inject.runStoryInject,
        closeHudMapInjectDialog: inject.closeHudMapInjectDialog,
        openHudMapInjectDialog: inject.openHudMapInjectDialog,
        gameTurnInterceptActive: gameTurn.gameTurnInterceptActive,
        takeTextareaForGameTurn: gameTurn.takeTextareaForGameTurn,
        handleHistoryAction: gameTurn.handleHistoryAction,
        rollbackLastTurn: flow.rollbackLastTurn,
        latestAiMessageIndex: flow.latestAiMessageIndex,
        refreshNextBar: flow.refreshNextBar,
        assetsBusy: assets.assetsBusy,
        assetsQueued: assets.assetsQueued,
        assetsRetry: assets.assetsRetry,
        assetKindLabel: assets.assetKindLabel,
        maybeAutoAssets: assets.maybeAutoAssets,
    };
}
