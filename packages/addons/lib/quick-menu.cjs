"use strict";

/**
 * 长按快捷面板：贴着触摸点（或锚点矩形）弹出的一列动作。
 *
 * 与 panel-host 的底 sheet 分工：sheet 是「进入下一层」，本组件是「就地做一件事」。
 * 窄屏上长按卡片时手指已经指着目标，再让用户看一个从屏幕底部滑上来的面板，等于让他
 * 重新定位一次；贴着按下的位置弹，动作与目标在同一处，抬手就能点。
 *
 * 用法（三个参数就够，其余都是可选项）：
 *   h(QM.QuickMenu, { h, React, x, y, items, onClose })
 *   items: [{ key, label, icon?(), tone?: "danger", confirm?: { text, label? }, onSelect }]
 *
 * 约定：
 * - 位置由 `positionOf` 纯函数算好后夹进视口（左右各留 8px），算不出来时退回左上角，
 *   不会把面板放到屏幕外；
 * - 键盘：上下键在条目间移动，Esc 或点面板外关闭，关闭后焦点回到打开前的元素；
 * - 需要二次确认的动作（删除一类）写成 `confirm`，面板就地切成确认态，
 *   不再跳到另一个 sheet——跨两层确认在窄屏上最容易被误关。
 */

var STYLE_ID = "wb-quick-menu-css";
var VIEWPORT_MARGIN = 8;
var ROW_HEIGHT = 38;

var styles = [
  ".wbqm{position:fixed;z-index:70;box-sizing:border-box;min-width:160px;max-width:240px;padding:4px;",
  "border:1px solid var(--wb-border);border-radius:12px;background:var(--wb-card);",
  "box-shadow:0 12px 32px color-mix(in oklab,var(--wb-line) 55%,transparent);",
  "display:flex;flex-direction:column;gap:2px;animation:wbqm-in .12s ease-out}",
  "@keyframes wbqm-in{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}",
  ".wbqm-item{display:flex;align-items:center;gap:8px;box-sizing:border-box;width:100%;min-height:36px;",
  "padding:0 10px;border:0;border-radius:8px;background:none;color:inherit;font:inherit;font-size:13px;",
  "text-align:left;cursor:pointer}",
  ".wbqm-item:hover,.wbqm-item:focus-visible{background:color-mix(in oklab,var(--wb-accent) 12%,transparent);outline:none}",
  ".wbqm-item[data-tone=danger]{color:var(--wb-danger)}",
  ".wbqm-item[data-tone=danger]:hover,.wbqm-item[data-tone=danger]:focus-visible{background:color-mix(in oklab,var(--wb-danger) 14%,transparent)}",
  ".wbqm-item svg{flex:none}",
  ".wbqm-note{padding:8px 10px 4px;font-size:12px;line-height:1.5;color:var(--wb-muted)}",
  ".wbqm-sep{height:1px;margin:2px 6px;background:var(--wb-line)}",
].join("");

/** 没传 viewport 时的兜底：真实窗口尺寸；没有 window（单测/SSR）再交给 positionOf 的默认值。 */
function defaultViewport() {
  if (typeof window === "undefined") return null;
  return { width: window.innerWidth, height: window.innerHeight };
}

/** 样式只在第一次渲染时注入；没有 document 时（单测/服务端渲染）跳过。 */
function ensureStyles(doc) {
  var d = doc || (typeof document === "undefined" ? null : document);
  if (!d || !d.head) return false;
  if (d.getElementById(STYLE_ID)) return true;
  var node = d.createElement("style");
  node.id = STYLE_ID;
  node.textContent = styles;
  d.head.appendChild(node);
  return true;
}

/**
 * 位置裁决（纯函数）：返回 { left, top, placement }。
 * - 有 anchorRect 时贴到矩形下沿，矩形底部放不下就翻到上沿；
 * - 只有坐标点时以按下的位置为左上角，再往下让 4px，别正好压住手指；
 * - 左右一律夹进 [margin, 视口宽 - 宽 - margin]，上下同理。
 */
function positionOf(input) {
  var viewport = (input && input.viewport) || {};
  var vw = Number(viewport.width) > 0 ? Number(viewport.width) : 360;
  var vh = Number(viewport.height) > 0 ? Number(viewport.height) : 640;
  var width = Number(input && input.width) > 0 ? Number(input.width) : 200;
  var height = Number(input && input.height) > 0 ? Number(input.height) : ROW_HEIGHT;
  var margin = Number(input && input.margin) >= 0 ? Number(input.margin) : VIEWPORT_MARGIN;
  var rect = input && input.anchorRect;
  var left;
  var top;
  var placement = "below";

  if (rect && Number(rect.width) >= 0) {
    left = Number(rect.left) || 0;
    top = (Number(rect.bottom) || 0) + 2;
    if (top + height > vh - margin) {
      var above = (Number(rect.top) || 0) - height - 2;
      if (above >= margin) {
        top = above;
        placement = "above";
      }
    }
  } else {
    left = (Number(input && input.x) || 0) - 8;
    top = (Number(input && input.y) || 0) + 4;
  }

  left = Math.max(margin, Math.min(left, vw - width - margin));
  top = Math.max(margin, Math.min(top, vh - height - margin));
  return { left: Math.round(left), top: Math.round(top), placement: placement };
}

function QuickMenu(props) {
  var h = props.h;
  var React = props.React;
  var items = (Array.isArray(props.items) ? props.items : []).filter(Boolean);
  var confirmState = React.useState("");
  var confirmKey = confirmState[0];
  var setConfirmKey = confirmState[1];
  var rootRef = React.useRef ? React.useRef(null) : { current: null };
  var restoreRef = React.useRef ? React.useRef(null) : { current: null };

  ensureStyles(props.document);

  React.useEffect(function () {
    restoreRef.current = typeof document !== "undefined" ? document.activeElement : null;
    var node = rootRef.current;
    var first = node && node.querySelector ? node.querySelector(".wbqm-item") : null;
    if (first && typeof first.focus === "function") first.focus();

    function onDown(event) {
      var target = event.target;
      if (rootRef.current && target && rootRef.current.contains && rootRef.current.contains(target)) return;
      if (typeof props.onClose === "function") props.onClose();
    }
    function onKey(event) {
      if (event.key === "Escape") {
        event.stopPropagation();
        if (typeof props.onClose === "function") props.onClose();
      }
    }
    if (typeof document !== "undefined" && document.addEventListener) {
      document.addEventListener("pointerdown", onDown, true);
      document.addEventListener("keydown", onKey, true);
    }
    return function () {
      if (typeof document !== "undefined" && document.removeEventListener) {
        document.removeEventListener("pointerdown", onDown, true);
        document.removeEventListener("keydown", onKey, true);
      }
      var restore = restoreRef.current;
      if (restore && typeof restore.focus === "function" && document.contains && document.contains(restore)) {
        restore.focus();
      }
    };
  }, []);

  /** 上下键在条目间走，不让焦点跑到面板外。 */
  function onKeyDown(event) {
    var node = rootRef.current;
    if (!node || !node.querySelectorAll) return;
    var rows = [].slice.call(node.querySelectorAll(".wbqm-item"));
    if (!rows.length) return;
    var index = rows.indexOf(document.activeElement);
    if (event.key === "ArrowDown") {
      event.preventDefault();
      rows[(index + 1 + rows.length) % rows.length].focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      rows[(index - 1 + rows.length) % rows.length].focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      rows[0].focus();
    } else if (event.key === "End") {
      event.preventDefault();
      rows[rows.length - 1].focus();
    }
  }

  var width = Number(props.width) > 0 ? Number(props.width) : 200;
  var rows = confirmKey ? 2 : items.length;
  var height = rows * ROW_HEIGHT + 12;
  var box = positionOf({
    // 调用方（宿主 view-menu）现在可以直接把视口尺寸传进来，不必先夹边再反推 anchorRect。
    viewport: props.viewport || defaultViewport() || undefined,
    x: props.x,
    y: props.y,
    anchorRect: props.anchorRect,
    width: width,
    height: height,
    margin: props.margin,
  });

  function row(item, index) {
    return h(
      "button",
      {
        key: item.key || String(index),
        type: "button",
        role: "menuitem",
        className: "wbqm-item",
        "data-tone": item.tone === "danger" ? "danger" : undefined,
        "data-action": item.key || undefined,
        onClick: function () {
          if (item.confirm) {
            setConfirmKey(item.key || String(index));
            return;
          }
          if (typeof props.onClose === "function") props.onClose();
          if (typeof item.onSelect === "function") item.onSelect();
        },
      },
      typeof item.icon === "function" ? item.icon() : null,
      h("span", null, item.label),
    );
  }

  var confirming = null;
  for (var i = 0; i < items.length; i += 1) {
    if (items[i] && (items[i].key || String(i)) === confirmKey) confirming = items[i];
  }

  var body;
  if (confirming) {
    body = [
      h("div", { className: "wbqm-note", key: "note", role: "alert" }, (confirming.confirm && confirming.confirm.text) || "确定要这样做吗？"),
      h(
        "button",
        {
          key: "ok",
          type: "button",
          role: "menuitem",
          className: "wbqm-item",
          "data-tone": "danger",
          "data-action": "confirm",
          onClick: function () {
            if (typeof props.onClose === "function") props.onClose();
            if (typeof confirming.onSelect === "function") confirming.onSelect();
          },
        },
        (confirming.confirm && confirming.confirm.label) || "确认",
      ),
      h(
        "button",
        {
          key: "cancel",
          type: "button",
          role: "menuitem",
          className: "wbqm-item",
          "data-action": "cancel",
          onClick: function () { setConfirmKey(""); },
        },
        "取消",
      ),
    ];
  } else {
    body = items.map(row);
  }

  return h(
    "div",
    {
      className: "wbqm",
      role: "menu",
      ref: rootRef,
      tabIndex: -1,
      "aria-label": props.label || "快捷操作",
      "data-placement": box.placement,
      style: { left: box.left + "px", top: box.top + "px", width: width + "px" },
      onKeyDown: onKeyDown,
    },
    body,
  );
}

module.exports = {
  STYLE_ID: STYLE_ID,
  ROW_HEIGHT: ROW_HEIGHT,
  styles: styles,
  ensureStyles: ensureStyles,
  positionOf: positionOf,
  QuickMenu: QuickMenu,
  // 弹层定位需要的窗口尺寸：宿主容器不再自己读 window（宿主壳禁止量宽度），
  // 一律从这里取，读窗口这件事只发生在共享弹层里。
  defaultViewport: defaultViewport,
};
