"use strict";
/**
 * 保险箱首页（宽档，>899）：初始化 / 解锁 / 状态概览 / 快速锁定。
 *
 * 0.7.0 起只有主口令一种解锁因子：初始化、解锁、状态三个分支都围绕同一份主口令说明。
 *
 * 键盘契约：口令框里按 Enter 等于点主按钮（解锁 / 创建保险箱），输入法组合期与在途请求
 * 都不提交；初始化第一步的 Enter 只把焦点送到确认框。小眼睛是 button，Enter 交给原生点击。
 *
 * 这是默认视图组件；窄档另有独立壳（views/status/narrow.cjs），两档的结构差异
 * （指标 2×2、指纹说明折叠）写在各自壳里，不靠宽度改这一份。
 */
var State = require("./status/state.cjs");
var Parts = require("./status/parts.cjs");
var GLYPHS = require("../ui/icons.cjs").ICONS;
var C = require("../ui/common.cjs");
var iconLabel = require("../../../lib/icon-label.cjs");

module.exports = function StatusView(props) {
  var M = State.useModel(props, "wide");
  if (M.loading) return Parts.renderLoading(M);
  if (M.error) return Parts.renderError(M);
  if (!M.status || !M.status.initialized) return Parts.renderSetup(M);
  if (M.status.locked) return Parts.renderLocked(M);

  var h = M.h;
  return h("div", { className: "wbv" },
    Parts.renderHead(M, "明文只在本机解锁后可见；下方是概况与快捷操作。", [
      h(C.Pill, { h: h, kind: "ok", key: "state" }, iconLabel(h, GLYPHS["lock-open"], "已解锁")),
      h(C.Btn, { h: h, key: "lock", onClick: function () { M.run(function () { return C.call(M.api, "vault.lock"); }); } },
        iconLabel(h, GLYPHS["lock"], "立即锁定", { short: true })),
    ]),
    Parts.renderStats(M, false),
    Parts.renderFingerprint(M, false),
    Parts.renderLegacy(M),
    Parts.renderMsg(M));
};
