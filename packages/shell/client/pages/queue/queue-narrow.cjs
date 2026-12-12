"use strict";
/**
 * 事件队列窄档壳（≤519px）：三数状态行 + 单列事件卡流。
 *
 * 为什么页签不做成第二行：08 要求顶栏只有一行，四个页签并进顶栏就会撑成两条；
 * 这里把「当前页签」当标题，其余页签放进「⋯」，切换仍是一次点击，但主平面不多一行导航。
 */
var Cards = require("./queue-cards.cjs");

var queueNarrow = Cards.createQueueCards({ className: "" });

module.exports = { queueNarrow: queueNarrow };
