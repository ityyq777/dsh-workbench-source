"use strict";
/**
 * 凭据集组页（大屏手机档，≤759）：整行卡片列表，描述与凭据集个数留在卡面上；
 * 页头收敛成「刷新 + 新建」，点整行把详情推进 full 面板。
 */
var State = require("./state.cjs");
var Parts = require("./parts.cjs");
var C = require("../../ui/common.cjs");
var P = require("../../ui/page.cjs");
var Lock = require("../../ui/lock.cjs");

State.bindParts(Parts);

module.exports = function GroupsCompact(props) {
  var h = props.h;
  var M = State.useModel(props, "compact");

  if (!M.guard.ready) return h("div", Object.assign({ className: "wbv" }, M.scroll), h(C.Empty, { h: h, text: "正在读取保险箱状态…" }));
  if (M.guard.locked) return h(Lock.Panel, { h: h, C: C, lang: M.lang, error: M.guard.error });

  var screen = h("div", Object.assign({ className: "wbv" }, M.scroll),
    M.reveal.view,
    h(P.PageHead, {
      h: h,
      count: Parts.renderCount(M),
      actions: [Parts.renderRefreshBtn(M, true), Parts.renderCreateBtn(M, true)],
    }),
    Parts.renderNotice(M),
    h("div", { className: "wbv-body" },
      Parts.renderListPane(M, Parts.renderListBody(M, h("div", { className: "wbv-cards" }, Parts.renderCards(M, true))))),
    Parts.renderForm(M),
    Parts.renderDeleteConfirm(M),
    Parts.renderSubjects(M));

  return M.stage.host(screen);
};
