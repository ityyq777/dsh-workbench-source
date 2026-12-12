"use strict";
/**
 * 底部抽屉的「可拖拽面」：手机上的面板几乎都长这样——顶部一条抓手、往下拖能关、
 * 上滑能撑满。这部分几何与手势在 12 个插件里重写 12 次必然出现偏差（阈值、跟手、
 * 惯性、reduced-motion 各写各的），所以抽到共享层。
 *
 * 与 panel-host.cjs 的关系：panel-host 负责「谁在最上面、谁能关、关完怎么办」；
 * 本文件只负责「这一层怎么长得像抽屉、拖到哪算关」。所以它既能放进 panel-host 的
 * render 里，也能单独包一层遮罩使用。
 *
 * 用法：
 *   var SH = require("../../lib/sheet.cjs");
 *   h(SH.SheetSurface, { h: h, React: React, title: "目录", onClose: close, children: tree, footer: foot })
 *   并把 SH.styles 追加进插件样式表。
 */

// 关闭判定阈值：拖过 96px 或速度超过 0.5px/ms 都算关（与 Android 抽屉的手感对齐）。
var CLOSE_DISTANCE = 96;
var CLOSE_VELOCITY = 0.5;
// 上滑多少像素算「撑满」。
var EXPAND_DISTANCE = 48;
var SNAP_COLLAPSED = "50dvh";
var SNAP_EXPANDED = "92dvh";

var STYLES = [
  ".wbsheet{position:relative;display:flex;flex-direction:column;min-height:0;width:100%;background:var(--wb-card);color:var(--wb-text);border-radius:14px 14px 0 0;box-shadow:0 -6px 24px color-mix(in oklab,var(--wb-text,currentColor) 16%,transparent);transition:height .16s ease}",
  ".wbsheet[data-dragging=\"1\"]{transition:none}",
  ".wbsheet-grip{flex:none;display:flex;justify-content:center;align-items:center;height:22px;cursor:grab;touch-action:none;background:transparent;border:0;padding:0;width:100%}",
  ".wbsheet-grip::before{content:'';width:36px;height:4px;border-radius:2px;background:var(--wb-line)}",
  ".wbsheet-grip:focus-visible{outline:0;box-shadow:inset 0 0 0 2px var(--wb-accent)}",
  ".wbsheet-head{flex:none;display:flex;align-items:center;gap:8px;padding:0 14px 8px}",
  ".wbsheet-title{flex:1;min-width:0;font-size:14px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbsheet-close{flex:none;width:32px;height:32px;border-radius:8px;border:0;background:transparent;color:var(--wb-muted);font:inherit;font-size:17px;cursor:pointer}",
  ".wbsheet-close:hover,.wbsheet-close:focus-visible{background:var(--wb-surface);color:var(--wb-text);outline:0}",
  ".wbsheet-body{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:0 14px}",
  ".wbsheet-foot{flex:none;display:flex;gap:8px;align-items:center;padding:10px 14px calc(10px + var(--wb-safe-bottom,0px));border-top:1px solid var(--wb-line)}",
  "@media (prefers-reduced-motion: reduce){.wbsheet{transition:none}}",
].join("\n");

/**
 * 拖动结束时的裁决（纯函数，便于单测）。
 * 入参：dy 位移（向下为正）、velocity 速度（px/ms，向下为正）、expanded 当前是否撑满。
 * 返回 { action: "close"|"expand"|"collapse"|"none", expanded: 下一状态 }。
 */
function sheetDrag(input) {
  var dy = Number(input && input.dy) || 0;
  var velocity = Number(input && input.velocity) || 0;
  var expanded = !!(input && input.expanded);
  var closeDistance = Number(input && input.closeDistance) > 0 ? Number(input.closeDistance) : CLOSE_DISTANCE;
  var closeVelocity = Number(input && input.closeVelocity) > 0 ? Number(input.closeVelocity) : CLOSE_VELOCITY;
  var expandDistance = Number(input && input.expandDistance) > 0 ? Number(input.expandDistance) : EXPAND_DISTANCE;

  if (dy > closeDistance || velocity > closeVelocity) return { action: "close", expanded: false };
  if (dy < -expandDistance && !expanded) return { action: "expand", expanded: true };
  if (dy > expandDistance && expanded) return { action: "collapse", expanded: false };
  return { action: "none", expanded: expanded };
}

/** 抽屉当前高度：撑满 92dvh，收起 50dvh，都留安全区。 */
function sheetHeight(expanded) {
  return expanded ? SNAP_EXPANDED : SNAP_COLLAPSED;
}

function SheetSurface(props) {
  var h = props.h;
  var React = props.React;
  var state = React.useState(!!props.expanded);
  var expanded = state[0];
  var setExpanded = state[1];
  var startRef = React.useRef ? React.useRef(null) : { current: null };
  var dragState = React.useState(null);
  var drag = dragState[0];
  var setDrag = dragState[1];

  React.useEffect(function () {
    if (props.expanded !== undefined && props.expanded !== expanded) setExpanded(!!props.expanded);
  }, [props.expanded]);

  function onPointerDown(event) {
    if (props.draggable === false) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();
    // 起点存在 ref 里：拖动过程中组件会重绘，闭包里的局部变量不可靠。
    startRef.current = { y: event.clientY, lastY: event.clientY, lastAt: Date.now() };
    setDrag({ dy: 0, velocity: 0 });
    var target = event.currentTarget;
    if (target && typeof target.setPointerCapture === "function") {
      try { target.setPointerCapture(event.pointerId); } catch (error) { /* 个别环境不支持指针捕获 */ }
    }
  }

  function onPointerMove(event) {
    var st = startRef.current;
    if (!st || !drag) return;
    var now = Date.now();
    var dt = now - st.lastAt;
    var velocity = dt > 0 ? (event.clientY - st.lastY) / dt : 0;
    st.lastY = event.clientY;
    st.lastAt = now;
    // 向下跟手，向上只留少量回弹余量，避免整块飞出屏幕。
    var dy = event.clientY - st.y;
    setDrag({ dy: dy, velocity: velocity });
  }

  function onPointerUp() {
    if (!drag) return;
    var outcome = sheetDrag({ dy: drag.dy, velocity: drag.velocity, expanded: expanded });
    startRef.current = null;
    setDrag(null);
    if (outcome.action === "close") {
      if (typeof props.onClose === "function") props.onClose();
      return;
    }
    if (outcome.action === "expand" || outcome.action === "collapse") {
      setExpanded(outcome.expanded);
      if (typeof props.onExpanded === "function") props.onExpanded(outcome.expanded);
    }
  }

  var offset = drag ? (drag.dy > 0 ? Math.min(drag.dy, 320) : Math.max(drag.dy, -24)) : 0;
  return h("section", {
    className: "wbsheet",
    "data-dragging": drag ? "1" : "0",
    style: Object.assign({ height: sheetHeight(expanded), maxHeight: SNAP_EXPANDED, transform: offset ? "translateY(" + Math.round(offset) + "px)" : "none" }, props.style),
  }, [
    h("button", {
      key: "grip",
      type: "button",
      className: "wbsheet-grip",
      "aria-label": expanded ? "收起抽屉" : "撑开抽屉",
      onPointerDown: onPointerDown,
      onPointerMove: onPointerMove,
      onPointerUp: onPointerUp,
      onPointerCancel: onPointerUp,
      onKeyDown: function (event) {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        setExpanded(!expanded);
      },
      onClick: props.draggable === false
        ? function () { setExpanded(!expanded); }
        : undefined,
    }),
    props.title || props.onClose
      ? h("div", { className: "wbsheet-head", key: "head" }, [
        h("div", { className: "wbsheet-title", key: "title" }, props.title || ""),
        props.headExtra || null,
        typeof props.onClose === "function"
          ? h("button", { key: "close", type: "button", className: "wbsheet-close", "aria-label": "关闭", onClick: props.onClose }, "×")
          : null,
      ])
      : null,
    h("div", { className: "wbsheet-body", key: "body" }, props.children),
    props.footer ? h("div", { className: "wbsheet-foot", key: "foot" }, props.footer) : null,
  ]);
}

module.exports = {
  styles: STYLES,
  CLOSE_DISTANCE: CLOSE_DISTANCE,
  CLOSE_VELOCITY: CLOSE_VELOCITY,
  EXPAND_DISTANCE: EXPAND_DISTANCE,
  sheetDrag: sheetDrag,
  sheetHeight: sheetHeight,
  SheetSurface: SheetSurface,
};
