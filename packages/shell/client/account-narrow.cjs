"use strict";
/**
 * 账号与同步页 · 窄档壳（≤519px）：状态摘要 + 一列入口卡 + 底部主操作。
 *
 * 为什么是独立文件而不是在宽档壳里判宽度：08 红线第 6 条要求「一档一个壳」，
 * 结构切换写在 CSS 里会在换壳时丢掉抽屉栈与表单状态；这里只是把同一份 model 画成窄档形态。
 */
var Cards = require("./account-cards.cjs");

var accountNarrow = Cards.createAccountCards({ className: "" });

module.exports = { accountNarrow: accountNarrow };
