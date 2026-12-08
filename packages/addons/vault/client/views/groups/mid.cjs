"use strict";
/**
 * 凭据集组页（小窗/分屏档，≤899）：单列——列表占满宽度，右栏收进整屏面板。
 * 条目仍是一行一个组（带描述与凭据集个数），点条目压栈看分段明细。
 */
var State = require("./state.cjs");
var Parts = require("./parts.cjs");
var C = require("../../ui/common.cjs");
var P = require("../../ui/page.cjs");
var Lock = require("../../ui/lock.cjs");

State.bindParts(Parts);

module.exports = function GroupsMid(props) {
  var h = props.h;
  var M = State.useModel(props, "mid");

  if (!M.guard.ready) return h("div", Object.assign({ className: "wbv" }, M.scroll), h(C.Empty, { h: h, text: "正在读取保险箱状态…" }));
  if (M.guard.locked) return h(Lock.Panel, { h: h, C: C, lang: M.lang, error: M.guard.error });

  var screen = h("div", Object.assign({ className: "wbv" }, M.scroll),
    M.reveal.view,
    h(P.PageHead, {
      h: h,
      count: Parts.renderCount(M),
      sub: "把凭据集归组，再把业务模块的对象关联到组。",
      actions: [Parts.renderRefreshBtn(M), Parts.renderCreateBtn(M)],
    }),
    Parts.renderNotice(M),
    h("div", { className: "wbv-body" },
      Parts.renderListPane(M, Parts.renderListBody(M, Parts.renderItems(M)))),
    Parts.renderForm(M),
    Parts.renderDeleteConfirm(M),
    Parts.renderSubjects(M));

  return M.stage.host(screen);
};
