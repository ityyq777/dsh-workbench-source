// 面板形态规则（纯函数）：层级校验与高度档。放在这里是为了能在 node 里直接测，
// 也避免 panel-host.cjs 里再散落「什么算非法嵌套」「92% 到底是多少」这类判断。
//
// 规则来源：docs/specs/70-窄屏设计语言v2.md §4.3、docs/AGENTS规范/UI/11-窄屏容器与控件选型.md。
// 1. bottom 面板里不许再开面板——要纵深就先关掉它，再 push 一个 full 屏；
// 2. right（右侧推动）只允许出现在栈底，full 里再开 right 是明确禁止的形态；
// 3. dialog 与 full 之间不设限制：那是「屏」与「确认层」，不是抽屉套抽屉。
"use strict";

/** 高度档 → CSS 值。token 在 density-tokens.cjs 里定义，这里只做映射。 */
var HEIGHTS = {
  half: "var(--wb-panel-h-half,62%)",
  large: "var(--wb-panel-h-max,92%)",
};

var KIND_LABEL = { bottom: "底部面板", full: "整屏", dialog: "对话框", right: "右侧面板" };

function labelOf(kind) {
  return KIND_LABEL[kind] || String(kind || "面板");
}

/**
 * 层级校验：返回 null 表示合法，否则 `{ code, message }`。
 * 只认「栈顶」与新面板的关系——更深的层只要当初合法，就仍然合法。
 */
function panelViolation(top, panel) {
  if (!top || !panel) return null;
  var topKind = top.kind || "bottom";
  var nextKind = panel.kind || "bottom";
  if (topKind === "bottom") {
    // 再压一个 bottom/right 是明确禁止（§4.3）；压 full/dialog 只是「没先关掉」，
    // 记一条 warn 提醒模块收口，不挡功能。
    var nested = nextKind === "bottom" || nextKind === "right";
    return {
      code: nested ? "PANEL_ON_SHEET" : "PANEL_OVER_SHEET",
      level: nested ? "error" : "warn",
      message: "「" + (top.title || top.id || "底部面板") + "」还是底部面板，不能再往上压「" +
        (panel.title || panel.id || labelOf(nextKind)) + "」：" + labelOf(nextKind) +
        " 进不去抽屉里。先关掉它，再 push 一个 kind:\"full\" 的纵深屏。",
    };
  }
  if (nextKind === "right") {
    return {
      code: "RIGHT_ON_LAYER",
      level: "error",
      message: "右侧推入面板只能出现在栈底（宽档），当前栈顶是" + labelOf(topKind) + "；窄档请改用 full。",
    };
  }
  return null;
}

/** 把 30–92 之间的数字或 "62%" 归一成 clamp 后的百分比字符串；认不出返回 null。 */
function heightPercent(value) {
  if (value === undefined || value === null || value === "") return null;
  var n = Number(String(value).replace("%", ""));
  if (!isFinite(n)) return null;
  return Math.round(Math.max(30, Math.min(92, n))) + "%";
}

/**
 * 面板高度档 → 写进 `--wbpanel-h` 的值。
 * `"half"`（默认 62%）、`"large"`（92%）、数字/"72%"（夹在 30–92）。
 * 返回 null 表示「不指定」，调用方保持原来的 62% 缺省。
 */
function panelHeight(panel) {
  if (!panel) return null;
  var value = panel.height;
  if (value === undefined || value === null || value === "") return null;
  if (value === "half") return HEIGHTS.half;
  if (value === "large" || value === "max" || value === "full") return HEIGHTS.large;
  return heightPercent(value);
}

module.exports = {
  HEIGHTS: HEIGHTS,
  panelViolation: panelViolation,
  heightPercent: heightPercent,
  panelHeight: panelHeight,
};
