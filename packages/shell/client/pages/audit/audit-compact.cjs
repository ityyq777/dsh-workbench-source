"use strict";
/**
 * 审计日志页 · 紧凑档壳（≤759px）：与窄档同一套记录卡，内容区更宽。
 *
 * 为什么仍不复用宽档：520–759 已放不下六列表格（时间列与 target 列一挤就换行错位），
 * 卡片流能保留「一条记录一眼看完」的顺序，又不至于像窄档那样一行只容一两个词。
 */
var Cards = require("./audit-cards.cjs");

var auditCompact = Cards.createAuditCards({ className: "wbh-audit-compact" });

module.exports = { auditCompact: auditCompact };
