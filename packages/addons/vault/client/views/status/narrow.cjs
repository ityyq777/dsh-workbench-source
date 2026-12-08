"use strict";
/**
 * 保险箱首页（手机竖屏档，≤519）：与宽档只差两处结构——
 * 指标固定 2×2（auto-fit 在 390px 会变成一列四张，扫一眼看不出对比），
 * 主口令指纹说明折成 disclosure（整段说明会吃掉半屏）。四个业务分支共用同一份部件。
 */
var State = require("./state.cjs");
var Parts = require("./parts.cjs");
var GLYPHS = require("../../ui/icons.cjs").ICONS;
var C = require("../../ui/common.cjs");
var iconLabel = require("../../../../lib/icon-label.cjs");

module.exports = function StatusNarrow(props) {
  var M = State.useModel(props, "narrow");
  if (M.loading) return Parts.renderLoading(M);
  if (M.error) return Parts.renderError(M);
  if (!M.status || !M.status.initialized) return Parts.renderSetup(M);
  if (M.status.locked) return Parts.renderLocked(M);

  var h = M.h;
  return h("div", { className: "wbv" },
    // 窄档页头不要说明行：一行标题 + 两个动作就是全部，说明在下面的指纹说明里。
    Parts.renderHead(M, null, [
      h(C.Pill, { h: h, kind: "ok", key: "state" }, iconLabel(h, GLYPHS["lock-open"], "已解锁")),
      h(C.Btn, { h: h, key: "lock", onClick: function () { M.run(function () { return C.call(M.api, "vault.lock"); }); } },
        iconLabel(h, GLYPHS["lock"], "立即锁定", { short: true })),
    ]),
    Parts.renderStats(M, true),
    Parts.renderFingerprint(M, true),
    Parts.renderLegacy(M),
    Parts.renderMsg(M));
};
