"use strict";

/**
 * 紧凑档（520–759px）：没有左栏，屏式结构。
 *
 * 一屏一件事：列表屏（顶栏 + 列表 + 屏底分页）或详情屏（返回 + 标题 + 正文 + 屏底翻页）。
 * 文件夹/账号/排序/服务器搜索与批量动作全部进面板栈抽屉，主平面只保留两个图标。
 * 行保留「发件人 + 摘要 + 时间」两行布局与附件回形针——这个宽度还放得下。
 */

var P = require("./parts.cjs");
var Session = require("./session.cjs");

module.exports = function MessagesCompact(props) {
  var m = Session.useMessages(props);
  var screen = m.current
    ? P.detailScreen(m, { layout: "compact" })
    : P.listScreen(m, { layout: "compact", head: "count" });
  return P.screenShell(m, m.h("div", { className: "wbml-shell wbml-shell-compact" }, screen));
};
