"use strict";
/**
 * 自动化窄屏分壳的档位判定：全仓宽度判断只允许出现在这里。
 *
 * 三档真实分化（design：docs/specs/narrow/automation.md §6）：
 * - narrow ≤519：单列规则卡 / 竖排时间线 / 整屏分步编辑 / 页签收进「⋯」；
 * - mid    520–759：更宽列表行 / 左时间栏两列时间线 / 仍整屏分步；
 * - wide   ≥760：现有桌面形态原样保留（规则表格 + 模态三步编辑器）。
 *
 * 入口模块不直接用：automation-page.cjs 只 require judgeTier 与 shellFor，
 * 判定顺序 narrow → mid → wide，未知值一律落回桌面档。
 */

/** 三档边界：≤519 窄档、520–759 中档、≥760 桌面档。 */
var NARROW_MAX = 519;
var MID_MAX = 759;

/**
 * 由容器实测宽度判档位。首帧回退 window.innerWidth，
 * 无 window（node 测试/静态渲染）时返回 "wide"，保证桌面形态可静态渲染。
 */
function judgeTier(width) {
  var w = Number(width);
  if (!w || w <= 0 || !isFinite(w)) return "wide";
  if (w <= NARROW_MAX) return "narrow";
  if (w <= MID_MAX) return "mid";
  return "wide";
}

/** 判定顺序 narrow → mid → wide；桌面档由 automation-page.cjs 直接渲染现有视图。 */
function shellFor(tier) {
  if (tier === "narrow") return require("./narrow.cjs").NarrowShell;
  if (tier === "mid") return require("./mid.cjs");
  return null;
}

module.exports = {
  judgeTier: judgeTier,
  shellFor: shellFor,
};
