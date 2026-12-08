"use strict";

/**
 * 中档（760–899px）：左栏 + 主列两栏。
 *
 * 主列一次只放一件事：没有选中邮件时是列表，选中后详情顶替列表占住主列，
 * 阅读栏的「返回列表」把主列换回来。没有第三栏，所以 detailPane 关掉「展开阅读」
 * （expandable:false）——展开在中档无处可去，留一个点不动的按钮只会误导。
 */

var P = require("./parts.cjs");
var Session = require("./session.cjs");

module.exports = function MessagesMid(props) {
  var m = Session.useMessages(props);
  var h = m.h;
  return h(
    "div",
    { className: "wbml-shell wbml-shell-mid wbml-page is-split wb-fill", "data-wb-layout": "mid" },
    h("h2", { className: "wbml-sr-only" }, "邮件"),
    P.notices(m),
    h(
      "div",
      { className: "wbml-layout wbml-layout-mid" + (m.current ? " has-detail" : "") },
      P.railNode(m),
      m.current
        ? h("section", { className: "wbml-pane wbml-detail-solo", "aria-label": "邮件详情" }, P.detailNode(m, { expandable: false }))
        : P.listSection(m, {
            head: "full",
            toolbar: true,
            paging: true,
            paneRef: function (node) {
              m.st.pane = node;
            },
          }),
    ),
  );
};
