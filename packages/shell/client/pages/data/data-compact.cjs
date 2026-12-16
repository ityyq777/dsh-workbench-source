"use strict";
/**
 * 数据页紧凑档壳（≤759px）：域分区头 + 双列表卡流。
 *
 * 与窄档同一套卡与抽屉，只把列数从 1 提到 2；这里仍不渲染表格——759px 下一张 8 列表
 * 已经需要横滑，横滑表格在触屏上会和「返回」手势打架。
 */
var Parts = require("../../host/host-data-parts.cjs");
var TitleText = require("../../parts/title-text.cjs");
var PM = require("../../../../addons/lib/panel-host.cjs");
var QM = require("../../../../addons/lib/quick-menu.cjs");
var SP = require("../../../../addons/lib/state-panel.cjs");

function dataCompact(props) {
  var h = typeof props.h === "function" ? props.h : require("react").createElement;
  var React = props.React;
  var t = props.t;
  var model = props.model;
  var menuState = React.useState(null);
  var menu = menuState[0], setMenu = menuState[1];

  function openMenu(event, table) {
    if (event && event.preventDefault) event.preventDefault();
    var point = event && event.touches && event.touches[0] ? event.touches[0] : event;
    setMenu({ x: (point && point.clientX) || 0, y: (point && point.clientY) || 0, table: table });
  }

  var body;
  if (model.error) {
    body = h(SP.StatePanel, {
      h: h, React: React, kind: "error", title: t("host_load_failed"), description: String(model.error.message || model.error), onRetry: model.reload,
    });
  } else if (model.loading && !model.groups.length) {
    body = h(SP.StatePanel, { h: h, React: React, kind: "skeleton" });
  } else if (!model.groups.length) {
    body = h(SP.StatePanel, { h: h, React: React, kind: "empty", title: t("host_tables_empty"), description: t("host_tables_empty_desc") });
  } else {
    body = model.groups.map(function (group) {
      return h("section", { key: group.id, className: "wbh-section" }, [
        h("div", { key: "head", className: "wbh-section-head" }, [
          h("span", { key: "title", className: "wbh-section-title" }, TitleText.pickTitle(group.title, props.lang) || group.id),
          h("span", { key: "count", className: "wbh-section-count" }, (group.tables || []).length + " " + t("host_tables")),
        ]),
        h("div", { key: "cards", className: "wbh-home-grid wbh-compact wbh-data-grid" }, (group.tables || []).map(function (table) {
          return h("div", { key: table.name }, Parts.tableCard({
            table: table, t: t,
            onOpen: function () { model.openTable(table); },
            onMore: function (event) { openMenu(event, table); },
          }));
        })),
      ]);
    });
  }

  return h("div", { className: "wb-root wbh-page wbh-data wbh-compact", "data-wb-variant": props.variant || "data.compact" }, [
    Parts.dataTopBar({
      t: t,
      model: model,
      onBack: props.onBack || null,
      title: t("tab_data"),
      subtitle: model.groups.length ? model.groups.length + " " + t("host_domains") : null,
      onFilter: model.openFilters,
      onMore: model.openFilters,
    }),
    Parts.dataTabs({ h: h, React: React, t: t, tab: props.tab, onTab: props.onTab }),
    h("div", { key: "main", className: "wbh-main" }, Parts.dataPanes({
      h: h, tab: props.tab, browse: body, backup: props.backup || null,
    })),
    menu
      ? h(QM.QuickMenu, {
        key: "menu",
        h: h,
        React: React,
        x: menu.x,
        y: menu.y,
        items: [
          { key: "open", label: t("host_open"), onSelect: function () { model.openTable(menu.table); } },
          { key: "copy", label: t("host_copy_table"), onSelect: function () { model.copy(menu.table.name); } },
        ],
        onClose: function () { setMenu(null); },
      })
      : null,
    h(PM.PanelHost, { key: "panels", h: h, React: React, store: props.panels }),
    model.note ? h("div", { key: "note", className: "wbh-note" }, model.note) : null,
  ]);
}

module.exports = { dataCompact: dataCompact };
