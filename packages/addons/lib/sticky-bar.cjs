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
 */

var BAR_HEIGHT = 56;

var STYLES = [
  ".wbbar{position:fixed;left:0;right:0;bottom:0;z-index:850;display:flex;gap:8px;align-items:center;padding:8px 12px calc(8px + var(--wb-safe-bottom,0px));background:var(--wb-card);border-top:1px solid var(--wb-line);box-shadow:0 -4px 18px color-mix(in oklab,var(--wb-text,currentColor) 12%,transparent);min-height:calc(" + BAR_HEIGHT + "px + var(--wb-safe-bottom,0px))}",
  ".wbbar[data-tone=accent]{border-top-color:color-mix(in oklab,var(--wb-accent) 45%,var(--wb-line))}",
  ".wbbar-grow{flex:1;min-width:0}",
  ".wbbar .wbcard-btn,.wbbar button{min-height:40px}",
  ".wbbar-note{flex:1;min-width:0;font-size:12px;color:var(--wb-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
].join("\n");

/** 内容区底部留白：条子高度 + 安全区，调用方直接塞进 paddingBottom。 */
function spacerStyle(extra) {
  var pad = Number(extra) > 0 ? Number(extra) : 0;
  return { paddingBottom: "calc(" + (BAR_HEIGHT + pad) + "px + var(--wb-safe-bottom,0px))" };
}

function StickyBar(props) {
  var h = props.h;
  return h("div", {
    className: "wbbar" + (props.className ? " " + props.className : ""),
    "data-tone": props.tone || "default",
    role: "toolbar",
    "aria-label": props.label,
  }, [
    props.note ? h("div", { className: "wbbar-note", key: "note" }, props.note) : null,
    props.children,
  ]);
}

module.exports = {
  styles: STYLES,
  BAR_HEIGHT: BAR_HEIGHT,
  spacerStyle: spacerStyle,
  StickyBar: StickyBar,
};
