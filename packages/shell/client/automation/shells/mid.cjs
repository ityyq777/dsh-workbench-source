"use strict";
/**
 * 自动化「中档」壳（520–759px）：与窄档同源分件，结构在档位选择时已由 JS 定型。
 *
 * design：docs/specs/narrow/automation.md §6。
 * - 顶栏与页签条复用窄档的 TopBar/TabStrip（同一套触控口径，只换正文版式）；
 * - 规则列表仍是整行卡片（比窄档更宽，说明行并进一行）；
 * - 运行时间线换两列结构（左时间栏 + 状态点 + 内容），由 TimelineList twoCol 渲染；
 * - 设置用两栏网格（限额与约束并排）；
 * - 编辑仍是整屏四步（与窄档共用 parts/narrow-editor.cjs）。
 * 宽度判定不在这里：档位由 automation/shells/index.cjs 判定后挂到根类名。
 */
var React = require("react");
var C = require("../common.cjs");
var SB = require("../../../../addons/lib/sticky-bar.cjs");
var narrow = require("./narrow.cjs");
var upcomingLib = require("./upcoming.cjs");

module.exports = function MidShell(ctx) {
  var h = ctx.h;
  var body = null;
  if (ctx.tab === "rules") body = h(narrow.RulesTab, ctx);
  else if (ctx.tab === "runs") body = h(narrow.RunsTab, ctx);
  else if (ctx.tab === "upcoming") body = h(upcomingLib, ctx);
  else body = h(narrow.OverviewTab, ctx);
  return h("div", { className: "wba-m-shell" },
    h(narrow.TopBar, ctx),
    h(narrow.TabStrip, ctx),
    ctx.msg ? h(C.Notice, { h: h, kind: ctx.msg.kind, text: ctx.msg.text }) : null,
    body);
};
