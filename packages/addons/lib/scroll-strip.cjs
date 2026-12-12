"use strict";
/**
 * 单行横滑条：日期条、页签、分段切换这一排东西，在窄屏只能横滑。
 *
 * 只承载「日期条 / 页签 / 分段切换」——常驻筛选必须用 tag-filter 之类的竖排件，
 * 不能把主要结构压在横滑上（docs/specs/70-窄屏设计语言v2.md §4.3）。
 *
 * 原生横滑在桌面上很难用（鼠标没有横向滚轮），所以这里把纵向滚轮映射成横向滚动，
 * 并补上键盘左右键与「两端渐隐」提示。滚动位置不做受控，避免插件为它记状态。
 *
 * 用法：
 *   var SS = require("../../lib/scroll-strip.cjs");
 *   h(SS.ScrollStrip, { h: h, React: React, label: "状态筛选" }, children)
 *   分组 chips（日期条那种「本周 / 上周」两段）用 groups，不用自己拼分隔线：
 *   h(SS.ScrollStrip, { h: h, React: React, groups: [
 *     { key: "today", label: "今天", items: [{ key: "t1", label: "09:00" }] },
 *   ], snap: true })
 *   并把 SS.styles 追加进插件样式表。
 */

var STYLES = [
  ".wbstrip{position:relative;min-width:0}",
  ".wbstrip-inner{display:flex;gap:6px;align-items:center;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-ms-overflow-style:none;scroll-behavior:smooth;padding:2px 0;overscroll-behavior-x:contain}",
  ".wbstrip-inner::-webkit-scrollbar{display:none}",
  ".wbstrip-inner>*{flex:none}",
  // 吸附：只在显式传 snap 时生效（分段切换要「一屏一段」，日期条则是自由滑）。
  ".wbstrip[data-snap=\"1\"] .wbstrip-inner{scroll-snap-type:x proximity}",
  ".wbstrip[data-snap=\"1\"] .wbstrip-chip,.wbstrip[data-snap=\"1\"] .wbstrip-group{scroll-snap-align:start}",
  ".wbstrip[data-edge=start] .wbstrip-inner,.wbstrip[data-edge=both] .wbstrip-inner{mask-image:linear-gradient(to right,transparent,currentColor 18px)}",
  ".wbstrip[data-edge=end] .wbstrip-inner,.wbstrip[data-edge=both] .wbstrip-inner{mask-image:linear-gradient(to left,transparent,currentColor 18px)}",
  ".wbstrip[data-edge=both] .wbstrip-inner{mask-image:linear-gradient(to right,transparent,currentColor 18px,currentColor calc(100% - 18px),transparent)}",
  ".wbstrip-inner:focus-visible{outline:0;box-shadow:inset 0 0 0 2px var(--wb-accent);border-radius:8px}",
  // 分组：组名是弱化小字，chips 跟在后面；组与组之间用一条竖线断开，不靠间距猜。
  ".wbstrip-group{display:flex;align-items:center;gap:6px;min-width:0}",
  ".wbstrip-group+.wbstrip-group{padding-left:8px;border-left:1px solid var(--wb-line)}",
  ".wbstrip-group-label{font-size:12px;color:var(--wb-muted);white-space:nowrap}",
  // chip：视觉 28px、命中 40px（§7 命中区），选中态用强调色描边而不是整块填色。
  ".wbstrip-chip{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:4px;min-height:28px;padding:0 10px;border-radius:999px;border:1px solid var(--wb-line);background:var(--wb-surface);color:var(--wb-text);font:inherit;font-size:13px;cursor:pointer;white-space:nowrap}",
  ".wbstrip-chip::after{content:\"\";position:absolute;inset:-6px -2px;border-radius:999px}",
  ".wbstrip-chip:hover,.wbstrip-chip:focus-visible{border-color:var(--wb-border);outline:0}",
  ".wbstrip-chip[data-active=\"1\"]{border-color:var(--wb-accent);color:var(--wb-accent);background:color-mix(in oklab,var(--wb-accent) 12%,var(--wb-surface))}",
  ".wbstrip-chip[disabled]{opacity:.5;cursor:default}",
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

/** 一枚 chip：日期条/页签/分段切换共用。分段切换建议配 `role="tab"`、`snap`。 */
function Chip(props) {
  var h = props.h;
  var label = props.children !== undefined ? props.children : props.label;
  return h("button", {
    type: "button",
    className: "wbstrip-chip" + (props.className ? " " + props.className : ""),
    "data-active": props.active ? "1" : "0",
    role: props.role,
    "aria-pressed": props.role ? undefined : (props.active ? "true" : "false"),
    "aria-selected": props.role === "tab" ? (props.active ? "true" : "false") : undefined,
    disabled: props.disabled ? true : undefined,
    onClick: props.onClick,
  }, label);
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

  // 分组 chips：每组「组名 + chips」，组与组之间自动加分隔线，不用调用方拼节点。
  var groups = Array.isArray(props.groups) ? props.groups : [];
  var content = groups.length
    ? groups.map(function (group, groupIndex) {
      var key = String((group && group.key) || groupIndex);
      var items = group && Array.isArray(group.items) ? group.items : [];
      return h("div", { className: "wbstrip-group", key: "g-" + key, "data-group": key }, [
        group && group.label
          ? h("span", { className: "wbstrip-group-label", key: "label" }, group.label)
          : null,
      ].concat(items.map(function (item, index) {
        var chip = typeof item === "object" && item ? item : { label: String(item) };
        return h(Chip, {
          key: chip.key || String(index),
          h: h,
          label: chip.label,
          active: chip.active || (props.activeKey !== undefined && chip.key === props.activeKey),
          role: chip.role || props.chipRole,
          disabled: chip.disabled,
          onClick: chip.onClick || (typeof props.onSelect === "function"
            ? function () { props.onSelect(chip.key, chip); }
            : undefined),
        });
      })));
    })
    : props.children;

  return h("div", {
    className: "wbstrip" + (props.className ? " " + props.className : ""),
    "data-edge": props.edge === false ? "none" : edge,
    "data-snap": props.snap ? "1" : undefined,
  }, [
    h("div", {
      className: "wbstrip-inner",
      key: "inner",
      ref: ref,
      tabIndex: 0,
      role: props.role || "group",
      "aria-label": props.label,
      onWheel: onWheel,
      onKeyDown: onKeyDown,
    }, content),
  ]);
}

module.exports = {
  styles: STYLES,
  wheelDelta: wheelDelta,
  edgeState: edgeState,
  Chip: Chip,
  ScrollStrip: ScrollStrip,
};
