"use strict";
/**
 * 会自己收窄的工具条：宽度够就把动作全排出来，不够就先收文字、再收进「更多」。
 *
 * 按容器宽度而不是视口判断——宿主左侧面板、分屏窗口里视口可能很宽，但这个视图只有
 * 420px。这也是为什么本文件不自己读 `window.innerWidth`：它量自己的盒子。
 *
 * 用法：
 *   var TC = require("../../lib/toolbar-collapse.cjs");
 *   h(TC.ToolbarCollapse, {
 *     h: h, React: React, moreLabel: "更多",
 *     items: [{ id: "new", label: "新建", icon: "+", onClick: fn, priority: 10 }],
 *   })
 *   并把 TC.styles 追加进插件样式表。
 */

var STYLES = [
  ".wbtc{position:relative;display:flex;gap:6px;align-items:center;min-width:0;justify-content:flex-end}",
  ".wbtc-item{display:inline-flex;align-items:center;gap:5px;min-height:32px;padding:0 10px;border:1px solid var(--wb-line);border-radius:8px;background:var(--wb-card);color:var(--wb-text);font:inherit;font-size:12px;cursor:pointer;white-space:nowrap}",
  ".wbtc-item[data-tone=primary]{border-color:color-mix(in oklab,var(--wb-accent) 55%,var(--wb-line));color:var(--wb-accent)}",
  ".wbtc-item:hover{background:var(--wb-surface)}",
  ".wbtc-item:focus-visible{outline:0;box-shadow:inset 0 0 0 2px var(--wb-accent)}",
  ".wbtc-icon{font-size:14px;line-height:1}",
  ".wbtc-more{position:relative}",
  ".wbtc-menu{position:absolute;right:0;top:calc(100% + 6px);z-index:870;min-width:156px;padding:6px;border:1px solid var(--wb-line);border-radius:10px;background:var(--wb-card);box-shadow:0 10px 26px color-mix(in oklab,var(--wb-text,currentColor) 18%,transparent);display:flex;flex-direction:column;gap:2px}",
  ".wbtc-menu button{display:flex;align-items:center;gap:8px;min-height:36px;padding:0 8px;border:0;border-radius:8px;background:transparent;color:var(--wb-text);font:inherit;font-size:13px;text-align:left;cursor:pointer}",
  ".wbtc-menu button:hover,.wbtc-menu button:focus-visible{background:var(--wb-surface);outline:0}",
].join("\n");

/**
 * 选出能排下的动作（纯函数）。
 * 按 priority 降序优先保留，`iconOnly` 的动作只占 iconWidth；放不下的进隐藏清单。
 * 始终至少保留一个动作，避免窄到极致时整条工具条消失。
 */
function fitItems(items, available, metrics) {
  var list = Array.isArray(items) ? items.slice() : [];
  var width = Number(available) || 0;
  var iconWidth = Number(metrics && metrics.iconWidth) > 0 ? Number(metrics.iconWidth) : 36;
  var textWidth = Number(metrics && metrics.textWidth) > 0 ? Number(metrics.textWidth) : 86;
  var gap = Number(metrics && metrics.gap) > 0 ? Number(metrics.gap) : 6;
  var moreWidth = Number(metrics && metrics.moreWidth) > 0 ? Number(metrics.moreWidth) : iconWidth;
  if (!list.length) return { shown: [], hidden: [], iconOnly: false };

  // 先试「全部带文字」，再试「全部只留图标」，最后按优先级丢弃。
  var modes = ["text", "icon", "trim"];
  for (var m = 0; m < modes.length; m += 1) {
    var mode = modes[m];
    var ordered = list.slice().sort(function (a, b) {
      return (Number(b && b.priority) || 0) - (Number(a && a.priority) || 0);
    });
    var used = 0;
    var shown = [];
    for (var i = 0; i < ordered.length; i += 1) {
      var cost = mode === "text"
        ? (ordered[i] && ordered[i].iconOnly ? iconWidth : textWidth)
        : iconWidth;
      var next = used + cost + (shown.length ? gap : 0);
      var needsMore = i < ordered.length - 1 && mode !== "trim" ? moreWidth + gap : 0;
      if (mode === "trim" && next + moreWidth + gap > width) break;
      if (mode !== "trim" && next + needsMore > width) break;
      shown.push(ordered[i]);
      used = next;
    }
    if (!shown.length) continue;
    if (mode === "trim" || shown.length === ordered.length) {
      var hidden = ordered.filter(function (item) { return shown.indexOf(item) < 0; });
      return { shown: shown, hidden: hidden, iconOnly: mode !== "text" };
    }
  }
  return { shown: list.slice(0, 1), hidden: list.slice(1), iconOnly: true };
}

function ToolbarCollapse(props) {
  var h = props.h;
  var React = props.React;
  var ref = React.useRef ? React.useRef(null) : { current: null };
  var widthState = React.useState(0);
  var width = widthState[0];
  var setWidth = widthState[1];
  var openState = React.useState(false);
  var open = openState[0];
  var setOpen = openState[1];
  var items = Array.isArray(props.items) ? props.items : [];

  React.useEffect(function () {
    var node = ref.current;
    if (!node) return undefined;
    function measure() {
      setWidth(node.clientWidth || 0);
    }
    measure();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return function () { window.removeEventListener("resize", measure); };
    }
    var observer = new ResizeObserver(measure);
    observer.observe(node);
    return function () { observer.disconnect(); };
  }, []);

  // 关闭「更多」菜单：点外面或按 Esc。
  React.useEffect(function () {
    if (!open) return undefined;
    function onDown(event) {
      var node = ref.current;
      if (node && !node.contains(event.target)) setOpen(false);
    }
    function onKey(event) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return function () {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  var fitted = fitItems(items, width, props.metrics);
  var shown = fitted.shown.length ? fitted.shown : items;

  function renderItem(item, iconStyle) {
    var label = item && item.label ? String(item.label) : "";
    var canShowText = !iconStyle && !(item && item.iconOnly);
    return h("button", {
      key: item && item.id ? String(item.id) : label,
      type: "button",
      className: "wbtc-item",
      "data-tone": item && item.tone,
      title: label,
      "aria-label": label,
      onClick: item && item.onClick,
      disabled: !!(item && item.disabled),
    }, [
      item && item.icon ? h("span", { className: "wbtc-icon", key: "icon", "aria-hidden": "true" }, String(item.icon)) : null,
      canShowText ? h("span", { key: "label" }, label) : null,
    ]);
  }

  return h("div", { className: "wbtc", ref: ref, role: "toolbar", "aria-label": props.label }, [
    props.leading || null,
  ].concat(shown.map(function (item) { return renderItem(item, fitted.iconOnly); })).concat(
    fitted.hidden.length
      ? [h("div", { className: "wbtc-more", key: "more" }, [
        h("button", {
          type: "button",
          className: "wbtc-item",
          "aria-haspopup": "menu",
          "aria-expanded": open ? "true" : "false",
          title: props.moreLabel || "更多",
          onClick: function () { setOpen(!open); },
        }, [h("span", { className: "wbtc-icon", key: "i", "aria-hidden": "true" }, "⋯"), h("span", { key: "l" }, props.moreLabel || "更多")]),
        open
          ? h("div", { className: "wbtc-menu", role: "menu", key: "menu" }, fitted.hidden.map(function (item) {
            return h("button", {
              key: item && item.id ? String(item.id) : String(item && item.label),
              type: "button",
              role: "menuitem",
              disabled: !!(item && item.disabled),
              onClick: function () {
                setOpen(false);
                if (item && typeof item.onClick === "function") item.onClick();
              },
            }, [
              item && item.icon ? h("span", { className: "wbtc-icon", key: "i", "aria-hidden": "true" }, String(item.icon)) : null,
              h("span", { key: "l" }, String((item && item.label) || "")),
            ]);
          }))
          : null,
      ])]
      : []
  ));
}

module.exports = {
  styles: STYLES,
  fitItems: fitItems,
  ToolbarCollapse: ToolbarCollapse,
};
