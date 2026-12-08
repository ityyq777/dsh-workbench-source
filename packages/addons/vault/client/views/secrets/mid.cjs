"use strict";
/**
 * 凭据库 · 中档壳（760–899，小窗与分屏）。
 *
 * 结构的真实差异是表格列：只留名称、备注、操作，把「类型」与「最近使用」让给详情面板；
 * 页头与工具条仍常驻，锁定态内联。其余与宽档共用 `secrets/parts.cjs`。
 */
var C = require("../../ui/common.cjs");
var GLYPHS = require("../../ui/icons.cjs").ICONS;
var P = require("../../ui/page.cjs");
var iconLabel = require("../../../../lib/icon-label.cjs");
var State = require("./state.cjs");
var Parts = require("./parts.cjs");

module.exports = function SecretsMid(props) {
  var M = State.useModel(props, "mid");
  var h = M.h;
  if (!M.guard.ready) return Parts.renderLoading(M);
  if (M.guard.locked) return Parts.renderGateBase(M);

  return M.stage.host(h("div", Object.assign({ className: "wbv" }, M.scroll),
    Parts.renderReveal(M),
    h(P.PageHead, {
      h: h,
      count: M.snap.loading ? "" : M.rows.length + " 条凭据",
      actions: [
        h(C.Btn, { h: h, key: "refresh", onClick: M.load }, iconLabel(h, GLYPHS["refresh-cw"], "刷新", { short: true })),
        M.locked ? h(C.Btn, { h: h, key: "unlock", kind: "primary", onClick: function () { M.askUnlock(""); } }, iconLabel(h, GLYPHS["lock-open"], "解锁", { short: true })) : null,
        h(C.Btn, { h: h, key: "create", kind: "primary", onClick: M.startCreate }, iconLabel(h, GLYPHS["plus"], "新增凭据", { short: true })),
      ],
    }),
    Parts.renderToolbar(M),
    Parts.renderLockedNotice(M),
    Parts.renderErrorNotice(M),
    Parts.renderListBody(M, M.rows, Parts.renderCreateButton(M)),
    Parts.renderOverlays(M)));
};
