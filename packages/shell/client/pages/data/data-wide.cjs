"use strict";
/**
 * 数据页宽档壳（兜底）：沿用共享数据视图的表格与工具条。
 *
 * 为什么不把宽档也改写成卡流：宽档需要排序、系统列开关、列钩子与分页，
 * 这些都在共享 `data-view.cjs` 里维护一份；宿主要做的只是别在窄屏硬塞表格。
 *
 * 页头与页签原来由合并页 data-pages.cjs 无条件渲染，窄档于是叠出三层标题；
 * 现在页头只在这里画（宽档本来就是这个观感），窄/紧凑/平板档各画自己的顶栏。
 */
var HostPages = require("../../host/host-pages.cjs");
var Parts = require("../../host/host-data-parts.cjs");

/** 宽档页签仍是桌面那套 `.wb-page-tabs`；窄档才换成 `wbh-tab` 的触控段。 */
function wideTabs(props) {
  var h = props.h;
  var t = props.t;
  var tab = props.tab === "backup" ? "backup" : "data";
  var items = [
    { id: "data", label: t("tab_data_browse") },
    { id: "backup", label: t("tab_data_backup") },
  ];
  return h("div", {
    className: "wb-page-tabs",
    role: "tablist",
    "aria-label": t("tab_data"),
    onKeyDown: function (event) {
      var key = event && event.key;
      if (key !== "ArrowLeft" && key !== "ArrowRight") return;
      if (event.preventDefault) event.preventDefault();
      var next = tab === "data" ? "backup" : "data";
      if (typeof props.onTab === "function") props.onTab(next);
      if (typeof document !== "undefined") {
        var node = document.getElementById("wb-data-tab-" + next);
        if (node && node.focus) node.focus();
      }
    },
  }, items.map(function (item) {
    var active = tab === item.id;
    return h("button", {
      key: item.id,
      type: "button",
      role: "tab",
      id: "wb-data-tab-" + item.id,
      "aria-selected": active ? "true" : "false",
      tabIndex: active ? 0 : -1,
      className: "wb-tab" + (active ? " on" : ""),
      onClick: function () { if (!active && typeof props.onTab === "function") props.onTab(item.id); },
    }, item.label);
  }));
}

function dataWide(props) {
  var h = typeof props.h === "function" ? props.h : require("react").createElement;
  var React = props.React;
  var t = props.t;
  var tab = props.tab === "backup" ? "backup" : "data";
  var head = typeof props.head === "function" ? props.head(t("tab_data"), t("data_desc"), "data") : null;
  var browse = h(HostPages.DataView, { api: HostPages.hostApi(props.api), lang: props.lang });
  // 列表子节点一律显式给 key：页头由外部传入、页签由本地函数生成，缺 key 会被 React 报警。
  return h("div", { className: "wbh-data-wide", "data-wb-variant": props.variant || "data.wide" }, [
    head ? h("div", { key: "head", className: "wbh-wide-head" }, head) : null,
    h("div", { key: "tabs", className: "wbh-wide-tabs" }, wideTabs({ h: h, t: t, tab: tab, onTab: props.onTab })),
    // 与窄档共用同一份面板结构（含 id 与 hidden 切换），宽档不需要另写一套。
    h("div", { key: "panes", className: "wbh-wide-panes" },
      Parts.dataPanes({ h: h, tab: tab, browse: browse, backup: props.backup || null })),
  ]);
}

module.exports = { dataWide: dataWide };
