"use strict";
/**
 * 凭据集页（手机竖屏档，≤519）：一屏一件事——页头只留新建，搜索单独一行、占满宽度，
 * 卡片只留名称与条数（描述与组数收进详情），点整行进 full 面板。
 */
var State = require("./state.cjs");
var Parts = require("./parts.cjs");
var C = require("../../ui/common.cjs");
var P = require("../../ui/page.cjs");
var Lock = require("../../ui/lock.cjs");

module.exports = function SetsNarrow(props) {
  var h = props.h;
  var M = State.useModel(props, "narrow");

  if (!M.guard.ready) return h("div", Object.assign({ className: "wbv" }, M.scroll), h(C.Empty, { h: h, text: "正在读取保险箱状态…" }));
  if (M.guard.locked) return h(Lock.Panel, { h: h, C: C, lang: M.lang, error: M.guard.error });

  var screen = h("div", Object.assign({ className: "wbv" }, M.scroll),
    M.reveal.view,
    h(P.PageHead, { h: h, actions: [Parts.renderCreateBtn(M, true)] }),
    h("div", { className: "wbv-toolbar" }, Parts.renderSearch(M)),
    Parts.renderNotice(M),
    h("div", { className: "wbv-body" },
      M.snap.loading
        ? Parts.renderLoading(M)
        : M.items.length === 0
          ? Parts.renderEmpty(M)
          : h("div", { className: "wbv-cards" }, Parts.renderCards(M, false)),
      Parts.renderPager(M)),
    Parts.renderFormDialog(M),
    Parts.renderDeleteConfirm(M));

  return M.stage.host(screen);
};
