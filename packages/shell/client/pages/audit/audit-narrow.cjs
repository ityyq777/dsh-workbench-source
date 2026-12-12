"use strict";
/**
 * 审计日志页 · 窄档壳（≤519px）：一行筛选入口 + 一列记录卡 + 底部翻页。
 *
 * 为什么是独立文件而不是在宽档壳里判宽度：08 红线第 6 条要求「一档一个壳」；
 * 这里只是把同一份 model 画成卡片流形态，筛选抽屉、页大小与翻页状态都在容器里。
 */
var Cards = require("./audit-cards.cjs");

var auditNarrow = Cards.createAuditCards({ className: "" });

module.exports = { auditNarrow: auditNarrow };
