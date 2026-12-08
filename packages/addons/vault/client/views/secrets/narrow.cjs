"use strict";
/**
 * 凭据库 · 窄档壳（≤519，手机竖屏）。
 *
 * 与大屏手机档的结构差异：卡片行只留名称与类型（副信息进详情），页头只留「新建」，
 * 搜索入口与刷新全在底部抽屉里；其余仍是走详情抽屉 + 整屏锁层。
 */
var C = require("../../ui/common.cjs");
var GLYPHS = require("../../ui/icons.cjs").ICONS;
var P = require("../../ui/page.cjs");
var iconLabel = require("../../../../lib/icon-label.cjs");
var State = require("./state.cjs");
var Parts = require("./parts.cjs");

module.exports = function SecretsNarrow(props) {
  var M = State.useModel(props, "narrow");
  var h = M.h;
  if (!M.guard.ready) return M.stage.host(Parts.renderLoading(M));
  if (M.guard.locked) return M.stage.host(Parts.renderGateBase(M));

  return M.stage.host(h("div", Object.assign({ className: "wbv" }, M.scroll),
    Parts.renderReveal(M),
    h(P.PageHead, {
      h: h,
      // 窄档页头不铺计数：数字挤在标题旁边只会把标题截断，条数进列表区。
      actions: [
        h(C.Btn, { h: h, key: "filter", "aria-label": "搜索与筛选", onClick: M.openFilters }, iconLabel(h, GLYPHS["search"], "搜索")),
        M.locked ? h(C.Btn, { h: h, key: "unlock", kind: "primary", onClick: function () { M.askUnlock(""); } }, iconLabel(h, GLYPHS["lock-open"], "解锁", { short: true })) : null,
        h(C.Btn, { h: h, key: "create", kind: "primary", onClick: M.startCreate }, iconLabel(h, GLYPHS["plus"], "新增凭据", { short: true })),
      ],
    }),
    Parts.renderErrorNotice(M),
    Parts.renderListBody(M, M.rows, Parts.renderCreateButton(M)),
    Parts.renderOverlays(M)));
};
