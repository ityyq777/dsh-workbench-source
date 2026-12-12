"use strict";
/**
 * Action 权限页 · 紧凑档壳（≤759px）：与窄档同一套 action 卡，内容区更宽。
 *
 * 为什么仍不复用宽档：520–759 放不下「左侧域清单 + 右侧参数表」两栏，
 * 硬压会让参数表的键与值挤成竖排；卡片流保留「一个 action 一行」的顺序。
 */
var Cards = require("./actions-cards.cjs");

var actionsCompact = Cards.createActionsCards({ className: "wbh-actions-compact" });

module.exports = { actionsCompact: actionsCompact };
