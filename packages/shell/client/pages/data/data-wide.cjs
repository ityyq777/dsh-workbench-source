"use strict";
/**
 * 数据页宽档壳（兜底）：沿用共享数据视图的表格与工具条。
 *
 * 为什么不把宽档也改写成卡流：宽档需要排序、系统列开关、列钩子与分页，
 * 这些都在共享 `data-view.cjs` 里维护一份；宿主要做的只是别在窄屏硬塞表格。
 */
var HostPages = require("../../host/host-pages.cjs");

function dataWide(props) {
  var h = typeof props.h === "function" ? props.h : require("react").createElement;
  var React = props.React;
  return h("div", { className: "wbh-data-wide", "data-wb-variant": props.variant || "data.wide" }, h(
    HostPages.DataView,
    { api: HostPages.hostApi(props.api), lang: props.lang },
  ));
}

module.exports = { dataWide: dataWide };
