"use strict";
/**
 * 凭据库 · 大屏手机档壳（520–759）。
 *
 * 结构差异：表格换成整行卡片流，点整行进 full 详情抽屉，搜索与类型筛选进底部抽屉，
 * 锁定态压成栈顶不可关闭的全屏锁层；动作条从行内四枚图标挪进抽屉 footer。
 * 卡片行、详情、弹层与筛选抽屉的骨架都在 `secrets/parts.cjs` / 共享模型里。
 */
var C = require("../../ui/common.cjs");
var GLYPHS = require("../../ui/icons.cjs").ICONS;
var P = require("../../ui/page.cjs");
var iconLabel = require("../../../../lib/icon-label.cjs");
var State = require("./state.cjs");
var Parts = require("./parts.cjs");

module.exports = function SecretsCompact(props) {
  var M = State.useModel(props, "compact");
  var h = M.h;
  if (!M.guard.ready) return M.stage.host(Parts.renderLoading(M));
  if (M.guard.locked) return M.stage.host(Parts.renderGateBase(M));

  return M.stage.host(h("div", Object.assign({ className: "wbv" }, M.scroll),
    Parts.renderReveal(M),
    // 主平面只留「一个筛选入口 + 一个主操作」：刷新也一并收进筛选抽屉。
    h(P.PageHead, {
      h: h,
      count: M.snap.loading ? "" : M.rows.length + " 条凭据",
      actions: [
        h(C.Btn, { h: h, key: "filter", onClick: M.openFilters }, iconLabel(h, GLYPHS["search"], "搜索与筛选")),
        M.locked ? h(C.Btn, { h: h, key: "unlock", kind: "primary", onClick: function () { M.askUnlock(""); } }, iconLabel(h, GLYPHS["lock-open"], "解锁", { short: true })) : null,
        h(C.Btn, { h: h, key: "create", kind: "primary", onClick: M.startCreate }, iconLabel(h, GLYPHS["plus"], "新增凭据", { short: true })),
      ],
    }),
    Parts.renderErrorNotice(M),
    Parts.renderListBody(M, M.rows, Parts.renderCreateButton(M)),
    Parts.renderOverlays(M)));
};
