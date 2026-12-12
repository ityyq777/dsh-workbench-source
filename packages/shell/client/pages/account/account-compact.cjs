"use strict";
/**
 * 账号与同步页 · 紧凑档壳（≤759px）：与窄档同一套卡流，只是内容区更宽。
 *
 * 为什么仍不复用宽档：520–759 已经是单列阅读宽度，桌面的三卡并读会挤成窄条；
 * 卡流能把「登录态 / 同步 / 设备」按一件事一行排开，同时保留更大的点击区。
 */
var Cards = require("./account-cards.cjs");

var accountCompact = Cards.createAccountCards({ className: "wbh-account-compact" });

module.exports = { accountCompact: accountCompact };
