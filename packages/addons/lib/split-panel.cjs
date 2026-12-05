"use strict";
/**
 * 参数化左右分栏：左侧宽度可拖、可折叠，键盘可调。
 *
 * 插件页面里「左目录 + 右内容」只要需要同高、可调宽，就用这一份，不要各自写一套写死 width 的 flex。
 * 宽度与折叠状态由调用方持有（本组件不记状态），这样切换目录、刷新列表都不会重置宽度。
 *
 * 使用方式：
 *   var SP = require("../../lib/split-panel.cjs");
 *   h(SP.SplitPanel, {
 *     h: h, width: treeWidth, minWidth: 200, maxWidth: 520, collapsed: treeCollapsed,
 *     onWidth: setTreeWidth, label: "拖动调整宽度",
 *     left: aside, right: main,
 *   })
 * 并把 SP.styles 追加进插件样式表（重复追加无害）。
 */
var SPLIT_STYLES = [
  ".wbsplit{display:flex;align-items:stretch;flex:1;min-height:0;min-width:0}",
  ".wbsplit-side{flex:none;min-width:0;min-height:0;display:flex;flex-direction:column}",
  ".wbsplit-handle{flex:none;width:15px;margin:0 1px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--wb-muted,currentColor);cursor:col-resize;display:flex;align-items:center;justify-content:center;opacity:.5;touch-action:none;font:inherit}",
  ".wbsplit-handle::before{content:'';width:2px;height:30px;border-radius:2px;background:currentColor;opacity:.55}",
  ".wbsplit-handle:hover,.wbsplit-handle:focus-visible{opacity:1;background:var(--wb-soft,color-mix(in srgb,currentColor 8%,transparent));outline:0}",
  ".wbsplit-handle:focus-visible{box-shadow:inset 0 0 0 2px var(--wb-accent,currentColor)}",
  ".wbsplit-main{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column}"
];

function SplitPanel(props) {
  var h = props.h;
  var min = Number(props.minWidth) > 0 ? Number(props.minWidth) : 180;
  var max = Number(props.maxWidth) > 0 ? Number(props.maxWidth) : 560;
  var width = Math.round(Math.max(min, Math.min(max, Number(props.width) > 0 ? Number(props.width) : min)));
  var collapsed = !!props.collapsed;

  function setWidth(next) {
    if (typeof props.onWidth !== "function") return;
    props.onWidth(Math.round(Math.max(min, Math.min(max, next))));
  }

  function onPointerDown(e) {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    var startX = e.clientX;
    var startWidth = width;
    var win = typeof window !== "undefined" ? window : null;
    if (!win) return;
    function move(ev) {
      setWidth(startWidth + (ev.clientX - startX));
    }
    function up() {
      win.removeEventListener("pointermove", move);
      win.removeEventListener("pointerup", up);
      win.removeEventListener("pointercancel", up);
      if (typeof document !== "undefined" && document.body) document.body.style.cursor = "";
    }
    if (typeof document !== "undefined" && document.body) document.body.style.cursor = "col-resize";
    win.addEventListener("pointermove", move);
    win.addEventListener("pointerup", up);
    win.addEventListener("pointercancel", up);
  }

  function onKeyDown(e) {
    var step = e.shiftKey ? 48 : 16;
    if (e.key === "ArrowLeft") { e.preventDefault(); setWidth(width - step); }
    else if (e.key === "ArrowRight") { e.preventDefault(); setWidth(width + step); }
    else if (e.key === "Home") { e.preventDefault(); setWidth(min); }
    else if (e.key === "End") { e.preventDefault(); setWidth(max); }
  }

  return h("div", { className: "wbsplit" + (collapsed ? " collapsed" : "") },
    collapsed ? null : h("div", { className: "wbsplit-side", style: { width: width + "px" } }, props.left),
    collapsed ? null : h("div", {
      className: "wbsplit-handle",
      role: "separator",
      tabIndex: 0,
      "aria-orientation": "vertical",
      "aria-valuenow": width,
      "aria-valuemin": min,
      "aria-valuemax": max,
      title: props.label || "",
      onPointerDown: onPointerDown,
      onKeyDown: onKeyDown,
    }),
    h("div", { className: "wbsplit-main" }, props.right),
  );
}

module.exports = { SplitPanel: SplitPanel, styles: SPLIT_STYLES };
