"use strict";
/**
 * 全插件唯一的「纯图标切换按钮」：关闭时是个安静的图标按钮，按下后按钮整体用主题色高亮，
 * 图标由调用方传入（共享层不依赖任何图标集），文字只进 title / aria-label。
 *
 * 为什么单独抽出来：任务树的「管理模式」、站点的「移动模式」都是「点一下进入某种操作态」的
 * 入口，之前分别是纯文字按钮和布尔开关，形态和主题色高亮状态各写一套。这类入口以后还会
 * 继续出现（框选、连线、多选……），所以统一到这里，插件只传 icon / 文案 / 状态。
 *
 * 使用方式：
 *   var IT = require("../../../lib/icon-toggle.cjs");
 *   h(IT.IconToggle, {
 *     h: h,
 *     on: moveMode,                       // 当前是否处于该模式
 *     icon: h(Icon, { name: "move", size: 14 }),
 *     label: text(lang, "moveMode"),      // aria-label（也是默认 title）
 *     title: text(lang, "moveModeTip"),   // 悬浮说明，可省
 *     onClick: function (next) { setMoveMode(next); },
 *   })
 * 并把 IT.styles 追加进插件样式表（重复追加无害，规则完全一致）。
 *
 * 无障碍：用 aria-pressed 表达开关态，读屏会念「已按下 / 未按下」；不用 aria-checked，
 * 免得和正常的 role="switch" 混在一起（真正二态表单项仍用 lib/switch.cjs）。
 */

var ICON_TOGGLE_STYLES = [
  ".wbctl-icon-toggle{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;width:26px;height:26px;padding:0;border:1px solid transparent;border-radius:7px;background:transparent;color:var(--wb-muted,#6b7280);font:inherit;line-height:1;cursor:pointer;flex:none;opacity:.72;transition:background .12s ease,color .12s ease,border-color .12s ease,opacity .12s ease}",
  ".wbctl-icon-toggle:hover:not(:disabled){opacity:1;background:color-mix(in oklab,var(--wb-accent,#2563eb) 12%,transparent);color:var(--wb-accent,#2563eb)}",
  ".wbctl-icon-toggle[aria-pressed=true]{opacity:1;background:color-mix(in oklab,var(--wb-accent,#2563eb) 18%,transparent);border-color:color-mix(in oklab,var(--wb-accent,#2563eb) 46%,transparent);color:var(--wb-accent,#2563eb)}",
  ".wbctl-icon-toggle[aria-pressed=true]:hover:not(:disabled){background:color-mix(in oklab,var(--wb-accent,#2563eb) 24%,transparent)}",
  ".wbctl-icon-toggle:focus-visible{outline:2px solid var(--wb-accent,#2563eb);outline-offset:1px}",
  ".wbctl-icon-toggle:disabled{opacity:.4;cursor:not-allowed}",
  "@media (prefers-reduced-motion:reduce){.wbctl-icon-toggle{transition:none}}",
];

/** 取图标：优先用调用方构造好的元素，其次按 name 走本插件自己的 Icon 工厂。 */
function pickIcon(props) {
  if (props.icon) return props.icon;
  if (typeof props.Icon === "function" && props.name) {
    return props.h(props.Icon, { name: props.name, size: props.iconSize || 14 });
  }
  return null;
}

function IconToggle(props) {
  var h = props.h;
  var on = props.on === true || props.on === "true";
  var disabled = !!props.disabled;
  var label = props.label || props.title || "";
  return h(
    "button",
    {
      type: "button",
      role: "button",
      "aria-pressed": on ? "true" : "false",
      className: "wbctl-icon-toggle" + (props.className ? " " + props.className : ""),
      disabled: disabled,
      title: props.title || label || undefined,
      "aria-label": label || undefined,
      onClick: function (e) {
        e.preventDefault();
        if (disabled) return;
        if (typeof props.onClick === "function") props.onClick(!on);
      },
    },
    pickIcon(props)
  );
}

module.exports = { IconToggle: IconToggle, styles: ICON_TOGGLE_STYLES };
