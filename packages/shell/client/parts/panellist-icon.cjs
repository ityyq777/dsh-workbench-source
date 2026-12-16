/** 侧栏「工作台」入口图标。
 *
 * 使用图标库的 lucide `layout-dashboard`（一大三小）：既能读出「工作台」的含义，也避开四等分
 * 方块——那是「更多」入口的造型，同一列里撞形就分不清。
 * size 由插槽透传（默认 20），描边固定 1.5，与相邻入口的视觉重量对齐。
 */
"use strict";

var LayoutDashboard = require("lucide-react/icons/layout-dashboard").default;

module.exports = function PanellistIcon(h) {
  return function Icon(props) {
    var size = (props && props.size) || 20;
    return h(LayoutDashboard, { size: size, strokeWidth: 1.5, "aria-hidden": "true" });
  };
};
