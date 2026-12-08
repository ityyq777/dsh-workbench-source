"use strict";
/**
 * 凭据集页（大屏手机档，≤759）：一屏列表，条目改成整行卡片（带描述与凭据集组数），
 * 点整行把详情推进 full 面板；页头收敛成「刷新 + 新建」，搜索仍在工具条上。
 */
var State = require("./state.cjs");
var Parts = require("./parts.cjs");
var C = require("../../ui/common.cjs");
var P = require("../../ui/page.cjs");
var Lock = require("../../ui/lock.cjs");

module.exports = function SetsCompact(props) {
  var h = props.h;
  var M = State.useModel(props, "compact");

  if (!M.guard.ready) return h("div", Object.assign({ className: "wbv" }, M.scroll), h(C.Empty, { h: h, text: "正在读取保险箱状态…" }));
  if (M.guard.locked) return h(Lock.Panel, { h: h, C: C, lang: M.lang, error: M.guard.error });

  var screen = h("div", Object.assign({ className: "wbv" }, M.scroll),
    M.reveal.view,
    h(P.PageHead, {
      h: h,
      count: M.snap.loading ? "" : M.items.length + " 个凭据集",
      actions: [Parts.renderRefreshBtn(M, true), Parts.renderCreateBtn(M, true)],
    }),
    Parts.renderToolbar(M),
    Parts.renderNotice(M),
    h("div", { className: "wbv-body" },
      M.snap.loading
        ? Parts.renderLoading(M)
        : M.items.length === 0
          ? Parts.renderEmpty(M)
          : h("div", { className: "wbv-cards" }, Parts.renderCards(M, true)),
      Parts.renderPager(M)),
    Parts.renderFormDialog(M),
    Parts.renderDeleteConfirm(M));

  return M.stage.host(screen);
};
