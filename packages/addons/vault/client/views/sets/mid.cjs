"use strict";
/**
 * 凭据集页（中档壳，≤899）：单列——列表占满宽度，点条目把详情推进 full 面板。
 * 与宽档的差别是结构：没有右侧常驻栏，也就没有「并排"这回事。
 */
var State = require("./state.cjs");
var Parts = require("./parts.cjs");
var C = require("../../ui/common.cjs");
var P = require("../../ui/page.cjs");
var Lock = require("../../ui/lock.cjs");

module.exports = function SetsMid(props) {
  var h = props.h;
  var M = State.useModel(props, "mid");

  if (!M.guard.ready) return h("div", Object.assign({ className: "wbv" }, M.scroll), h(C.Empty, { h: h, text: "正在读取保险箱状态…" }));
  if (M.guard.locked) return h(Lock.Panel, { h: h, C: C, lang: M.lang, error: M.guard.error });

  var screen = h("div", Object.assign({ className: "wbv" }, M.scroll),
    M.reveal.view,
    h(P.PageHead, {
      h: h,
      count: M.snap.loading ? "" : M.items.length + " 个凭据集",
      actions: [Parts.renderRefreshBtn(M), Parts.renderCreateBtn(M)],
    }),
    Parts.renderToolbar(M),
    Parts.renderNotice(M),
    h("div", { className: "wbv-body" },
      h("div", { className: "wbv-list" },
        h("div", { className: "wbv-list-body" },
          M.snap.loading ? Parts.renderLoading(M) : M.items.length === 0 ? Parts.renderEmpty(M) : Parts.renderItems(M, M.openDetailPanel),
          Parts.renderPager(M)))),
    Parts.renderFormDialog(M),
    Parts.renderDeleteConfirm(M));

  return M.stage.host(screen);
};
