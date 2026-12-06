"use strict";
/**
 * 单行横滑条：标签筛选、状态页签、快捷预设这一排东西，在窄屏只能横滑。
 *
 * 原生横滑在桌面上很难用（鼠标没有横向滚轮），所以这里把纵向滚轮映射成横向滚动，
 * 并补上键盘左右键与「两端渐隐」提示。滚动位置不做受控，避免插件为它记状态。
 *
 * 用法：
 *   var SS = require("../../lib/scroll-strip.cjs");
 *   h(SS.ScrollStrip, { h: h, React: React, label: "状态筛选" }, children)
 *   并把 SS.styles 追加进插件样式表。
 */

var STYLES = [
  ".wbstrip{position:relative;min-width:0}",
  ".wbstrip-inner{display:flex;gap:6px;align-items:center;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-ms-overflow-style:none;scroll-behavior:smooth;padding:2px 0;overscroll-behavior-x:contain}",
  ".wbstrip-inner::-webkit-scrollbar{display:none}",
  ".wbstrip-inner>*{flex:none}",
  ".wbstrip[data-edge=start] .wbstrip-inner,.wbstrip[data-edge=both] .wbstrip-inner{mask-image:linear-gradient(to right,transparent,currentColor 18px)}",
  ".wbstrip[data-edge=end] .wbstrip-inner,.wbstrip[data-edge=both] .wbstrip-inner{mask-image:linear-gradient(to left,transparent,currentColor 18px)}",
  ".wbstrip[data-edge=both] .wbstrip-inner{mask-image:linear-gradient(to right,transparent,currentColor 18px,currentColor calc(100% - 18px),transparent)}",
  ".wbstrip-inner:focus-visible{outline:0;box-shadow:inset 0 0 0 2px var(--wb-accent);border-radius:8px}",
  "@media (prefers-reduced-motion: reduce){.wbstrip-inner{scroll-behavior:auto}}",
].join("\n");

/**
 * 滚轮 → 横向位移（纯函数）。纵向滚轮按 1:1 转成横向；显式横滚优先；
 * 按住 Shift 的滚轮浏览器已按横向处理，这里同样只取纵向分量，避免双倍速。
 */
function wheelDelta(input) {
  var deltaX = Number(input && input.deltaX) || 0;
  var deltaY = Number(input && input.deltaY) || 0;
  if (Math.abs(deltaX) >= Math.abs(deltaY)) return deltaX;
  return deltaY;
}

/** 当前是否可滚动、两端是否到边（决定渐隐提示）。 */
function edgeState(input) {
  var scrollLeft = Number(input && input.scrollLeft) || 0;
  var scrollWidth = Number(input && input.scrollWidth) || 0;
  var clientWidth = Number(input && input.clientWidth) || 0;
  var overflow = scrollWidth - clientWidth > 1;
  if (!overflow) return { scrollable: false, edge: "none" };
  var atStart = scrollLeft <= 1;
  var atEnd = scrollLeft + clientWidth >= scrollWidth - 1;
  if (atStart && atEnd) return { scrollable: false, edge: "none" };
  if (atStart) return { scrollable: true, edge: "end" };
  if (atEnd) return { scrollable: true, edge: "start" };
  return { scrollable: true, edge: "both" };
}

function ScrollStrip(props) {
  var h = props.h;
  var React = props.React;
  var ref = React.useRef ? React.useRef(null) : { current: null };
  var state = React.useState("none");
  var edge = state[0];
  var setEdge = state[1];

  function refresh() {
    var node = ref.current;
    if (!node) return;
    var next = edgeState({ scrollLeft: node.scrollLeft, scrollWidth: node.scrollWidth, clientWidth: node.clientWidth });
    setEdge(next.edge);
  }

  React.useEffect(function () {
    refresh();
    var node = ref.current;
    if (!node) return undefined;
    node.addEventListener("scroll", refresh, { passive: true });
    var observer = typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(refresh)
      : null;
    if (observer) observer.observe(node);
    return function () {
      node.removeEventListener("scroll", refresh);
      if (observer) observer.disconnect();
    };
  }, []);

  function onWheel(event) {
    var node = ref.current;
    if (!node) return;
    var delta = wheelDelta({ deltaX: event.deltaX, deltaY: event.deltaY });
    if (!delta) return;
    var max = node.scrollWidth - node.clientWidth;
    if (max <= 0) return;
    event.preventDefault();
    node.scrollLeft = Math.max(0, Math.min(max, node.scrollLeft + delta));
  }

  function onKeyDown(event) {
    var node = ref.current;
    if (!node) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    node.scrollLeft += event.key === "ArrowLeft" ? -120 : 120;
  }

  return h("div", { className: "wbstrip", "data-edge": edge }, [
    h("div", {
      className: "wbstrip-inner",
      key: "inner",
      ref: ref,
      tabIndex: 0,
      role: props.role || "group",
      "aria-label": props.label,
      onWheel: onWheel,
      onKeyDown: onKeyDown,
    }, props.children),
  ]);
}

module.exports = {
  styles: STYLES,
  wheelDelta: wheelDelta,
  edgeState: edgeState,
  ScrollStrip: ScrollStrip,
};
