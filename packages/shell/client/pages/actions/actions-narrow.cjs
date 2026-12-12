"use strict";
/**
 * Action 权限页 · 窄档壳（≤519px）：一行域入口 + 一列 action 卡 + 底部换域。
 *
 * 为什么是独立文件而不是在宽档壳里判宽度：08 红线第 6 条要求「一档一个壳」；
 * 这里只是把同一份 model 画成卡片流形态，已选域、搜索与抽屉栈都在容器里。
 */
var Cards = require("./actions-cards.cjs");

var actionsNarrow = Cards.createActionsCards({ className: "" });

module.exports = { actionsNarrow: actionsNarrow };
