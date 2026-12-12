"use strict";
/**
 * 事件队列矮屏档壳（≤560px 高）：横屏手机或分屏，只留状态行 + 首屏卡。
 *
 * 为什么按高度而不是宽度命中：手机横过来是 844×390，宽度上属于平板档，
 * 但真正的问题是「高度不够」，表格/速览都塞不下；高度谓词优先命中这一档。
 */
var Cards = require("./queue-cards.cjs");

var queueShort = Cards.createQueueCards({ className: "wbh-short" });

module.exports = { queueShort: queueShort };
