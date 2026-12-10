"use strict";
/**
 * 事件队列紧凑档壳（≤759px）：三数状态行 + 单列事件卡流（D2）。
 *
 * 与窄档结构一致，只放宽卡内信息（尝试次数、下次重试时间）的显示密度；
 * 表格仍然不出现——7 列事件表在 759px 下必须横滑。
 */
var Cards = require("./queue-cards.cjs");

var queueCompact = Cards.createQueueCards({ className: "wbh-compact" });

module.exports = { queueCompact: queueCompact };
