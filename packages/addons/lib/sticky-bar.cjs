"use strict";
/**
 * 贴底操作条：手机上主操作（新建/保存/批量动作）必须固定在拇指能到的地方。
 *
 * 两个容易漏的点都在这里收口：①底部安全区（`--wb-safe-bottom`，宿主实测后写入，
 * 无安全区的设备为 0）；②内容区要给条子让出高度，否则最后一条记录会被永远挡住——
 * 所以同时导出 `spacerStyle()`，调用方把它挂到滚动容器的 `padding-bottom` 上。
 *
 * 用法：
 *   var SB = require("../../lib/sticky-bar.cjs");
 *   h(SB.StickyBar, { h: h, children: [primary, secondary] })
 *   内容容器 style: SB.spacerStyle()  // { paddingBottom: "calc(64px + 安全区)" }
 *   并把 SB.styles 追加进插件样式表。
 *
 * 按钮多的时候不用自己排：传 `actions` 数组 + `maxVisible`，超出的收进「⋯」（§3）：
 *   h(SB.StickyBar, { h: h, React: React, actions: [
 *     { key: "save", label: "保存", primary: true, onClick: save },
 *     { key: "share", label: "分享", onClick: share },
 *     { key: "delete", label: "删除", tone: "danger", onClick: remove },
 *   ], maxVisible: 2 })
 * 传了 `React` 才会做键盘跟随与「⋯」菜单——老调用方只传 h + children 时行为不变。
 *
 * 放在整屏面板（panel-host 的 kind:"full"）里时要传 `flow: "inline"`：那种盒子自己就是
 * position:fixed，条子再用 fixed 会以视口为准，桌面内嵌时掉到窗口底部。
 */

var quickMenu = require("./quick-menu.cjs");
var keyboard = require("./keyboard-inset.cjs");

var BAR_HEIGHT = 56;
/** 默认常显动作数：主操作 + 一个次操作；再多的进「⋯」，免得底条在窄屏挤成两行。 */
var MAX_VISIBLE = 3;

var STYLES = [
  ".wbbar{position:fixed;left:0;right:0;bottom:var(--wb-kb,0px);z-index:850;display:flex;gap:8px;align-items:center;padding:8px 12px calc(8px + var(--wb-safe-bottom,0px));background:var(--wb-card);border-top:1px solid var(--wb-line);box-shadow:0 -4px 18px color-mix(in oklab,var(--wb-text,currentColor) 12%,transparent);min-height:calc(" + BAR_HEIGHT + "px + var(--wb-safe-bottom,0px))}",
  ".wbbar[data-tone=accent]{border-top-color:color-mix(in oklab,var(--wb-accent) 45%,var(--wb-line))}",
  // 键盘弹起时条子已经抬到键盘上沿，安全区留白要收掉，否则中间空出一条带。
  ".wbbar[data-keyboard=\"1\"]{padding-bottom:8px}",
  ".wbbar-grow{flex:1;min-width:0}",
  ".wbbar .wbcard-btn,.wbbar button{min-height:40px}",
  ".wbbar-note{flex:1;min-width:0;font-size:12px;color:var(--wb-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  // 动作组：贴右，主操作放最后（拇指从右往左扫的第一个位置）。
  ".wbbar-acts{flex:none;display:flex;gap:8px;align-items:center;justify-content:flex-end;min-width:0}",
  ".wbbar-act{min-height:40px;padding:0 14px;border-radius:8px;border:1px solid var(--wb-line);background:var(--wb-surface);color:var(--wb-text);font:inherit;font-size:13px;cursor:pointer;white-space:nowrap}",
  ".wbbar-act:hover,.wbbar-act:focus-visible{border-color:var(--wb-border);outline:0;box-shadow:inset 0 0 0 2px var(--wb-accent)}",
  ".wbbar-act[disabled]{opacity:.5;cursor:default}",
  ".wbbar-act[data-primary=\"1\"]{background:var(--wb-accent);border-color:var(--wb-accent);color:var(--wb-card)}",
  ".wbbar-act[data-tone=danger]{color:var(--wb-danger);border-color:color-mix(in oklab,var(--wb-danger) 40%,var(--wb-line))}",
  ".wbbar-more{min-width:40px;padding:0 10px;font-size:16px;line-height:1}",
  // 面板里的底条：整屏面板本身已是 position:fixed 的盒子，条子再 fixed 会以视口为准，
  // 在桌面内嵌里掉到窗口底部。flow=inline 让条子回到文档流，由所在屏的 flex 列压到底。
  ".wbbar[data-flow=inline]{position:static;left:auto;right:auto;bottom:auto;z-index:auto;box-shadow:none;flex:none}",
].join("\n");

/** 内容区底部留白：条子高度 + 安全区，调用方直接塞进 paddingBottom。 */
function spacerStyle(extra) {
  var pad = Number(extra) > 0 ? Number(extra) : 0;
  return { paddingBottom: "calc(" + (BAR_HEIGHT + pad) + "px + var(--wb-safe-bottom,0px))" };
}

/** 动作过多时怎么切：前 maxVisible 个常显，其余进「⋯」（纯函数，便于测边界）。 */
function splitActions(actions, maxVisible) {
  var list = Array.isArray(actions) ? actions.filter(Boolean) : [];
  var limit = Number(maxVisible) > 0 ? Math.floor(Number(maxVisible)) : MAX_VISIBLE;
  // 至少留一个位置：maxVisible 传 0 或负数时不能把三个动作全塞进「⋯」。
  limit = Math.max(1, Math.min(list.length, limit));
  return { visible: list.slice(0, limit), overflow: list.slice(limit) };
}

/** 纯外壳：不碰 hooks，没有 React 的老调用方走这一条，渲染结果与旧版一致。 */
function Bar(props) {
  var h = props.h;
  return h("div", {
    className: "wbbar" + (props.className ? " " + props.className : ""),
    "data-tone": props.tone || "default",
    "data-flow": props.flow || "fixed",
    "data-keyboard": props.keyboardInset ? "1" : undefined,
    role: "toolbar",
    "aria-label": props.label,
    style: props.style,
  }, [
    props.note ? h("div", { className: "wbbar-note", key: "note" }, props.note) : null,
    props.children,
  ]);
}

/** 需要菜单/键盘跟随的那条：hooks 都在这里，Bar 保持无状态。 */
function LiveBar(props) {
  var h = props.h;
  var React = props.React;
  var inset = keyboard.useKeyboardInset(React);
  var split = splitActions(props.actions, props.maxVisible);
  var anchorState = React.useState(null);
  var anchor = anchorState[0], setAnchor = anchorState[1];

  function actButton(item, index) {
    return h("button", {
      key: item.key || String(index),
      type: "button",
      className: "wbbar-act",
      "data-primary": item.primary ? "1" : undefined,
      "data-wb-action": item.dataAction || undefined,
      "data-tone": item.tone,
      disabled: item.disabled ? true : undefined,
      onClick: item.onClick,
    }, item.icon ? item.icon() : null, h("span", null, item.label));
  }

  var acts = split.visible.map(actButton);
  var moreButton = split.overflow.length
    ? h("button", {
      key: "wb-more",
      type: "button",
      className: "wbbar-act wbbar-more",
      "aria-label": props.moreLabel || "更多操作",
      "aria-haspopup": "menu",
      "aria-expanded": anchor ? "true" : "false",
      onClick: function (event) {
        var rect = event.currentTarget.getBoundingClientRect();
        setAnchor({ left: rect.left, top: rect.top, bottom: rect.bottom, width: rect.width });
      },
    }, "⋯")
    : null;

  var menu = anchor
    ? h(quickMenu.QuickMenu, {
      h: h,
      React: React,
      anchorRect: anchor,
      label: props.moreLabel || "更多操作",
      width: Number(props.menuWidth) > 0 ? Number(props.menuWidth) : 180,
      items: split.overflow.map(function (item, index) {
        return {
          key: item.key || String(index),
          label: item.label,
          tone: item.tone,
          icon: item.icon,
          onSelect: item.onClick,
        };
      }),
      onClose: function () { setAnchor(null); },
    })
    : null;

  return h(Bar, {
    h: h,
    className: props.className,
    tone: props.tone,
    flow: props.flow,
    label: props.label,
    note: props.note,
    // 只有 fixed 底条才需要按键盘高度抬起；inline 流由所在屏的 flex 列负责。
    style: inset && props.flow !== "inline" ? { bottom: inset + "px" } : props.style,
    keyboardInset: inset,
  }, [
    acts.length ? h("div", { className: "wbbar-acts", key: "acts" }, acts) : null,
    moreButton,
    menu,
    props.children,
  ]);
}

function StickyBar(props) {
  // 有 actions 或传了 React 才需要 hooks（菜单、键盘跟随）；否则保持旧渲染路径。
  var interactive = props.React || (Array.isArray(props.actions) && props.actions.length > 0);
  return props.h(interactive ? LiveBar : Bar, props);
}

module.exports = {
  styles: STYLES,
  BAR_HEIGHT: BAR_HEIGHT,
  MAX_VISIBLE: MAX_VISIBLE,
  spacerStyle: spacerStyle,
  splitActions: splitActions,
  StickyBar: StickyBar,
  Bar: Bar,
};
