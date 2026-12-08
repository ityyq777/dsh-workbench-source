"use strict";
/**
 * 凭据集组页（手机竖屏档，≤519）：卡片只留名称与条数，描述与凭据集个数收进详情；
 * 页头只剩一个「新建」（刷新在空态与下拉刷新之外用不到，靠返回后重进自动重读）。
 */
var State = require("./state.cjs");
var Parts = require("./parts.cjs");
var C = require("../../ui/common.cjs");
var P = require("../../ui/page.cjs");
var Lock = require("../../ui/lock.cjs");

State.bindParts(Parts);

module.exports = function GroupsNarrow(props) {
  var h = props.h;
  var M = State.useModel(props, "narrow");

  if (!M.guard.ready) return h("div", Object.assign({ className: "wbv" }, M.scroll), h(C.Empty, { h: h, text: "正在读取保险箱状态…" }));
  if (M.guard.locked) return h(Lock.Panel, { h: h, C: C, lang: M.lang, error: M.guard.error });

  var screen = h("div", Object.assign({ className: "wbv" }, M.scroll),
    M.reveal.view,
    // 窄档页头只留新建：计数挤在标题旁会把组名截断，条数让分页条去说。
    h(P.PageHead, { h: h, actions: [Parts.renderCreateBtn(M, true)] }),
    Parts.renderNotice(M),
    h("div", { className: "wbv-body" },
      Parts.renderListPane(M, Parts.renderListBody(M, h("div", { className: "wbv-cards" }, Parts.renderCards(M, false))))),
    Parts.renderForm(M),
    Parts.renderDeleteConfirm(M),
    Parts.renderSubjects(M));

  return M.stage.host(screen);
};
