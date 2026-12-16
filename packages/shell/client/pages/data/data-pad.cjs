"use strict";
/**
 * 数据页平板档壳（≤899px）：目录仍用表格，但列集合由壳给定（表/行数/列数/主键）。
 *
 * 为什么平板能留表格而手机不能：834px 下四列可以一次看全、不需要横滑；
 * 宽档的 8–12 列才需要横滑。这里保留的是「紧凑列集合」，不是把宽档表格原样塞进来。
 */
var Parts = require("../../host/host-data-parts.cjs");
var PM = require("../../../../addons/lib/panel-host.cjs");
var SP = require("../../../../addons/lib/state-panel.cjs");

function dataPad(props) {
  var h = typeof props.h === "function" ? props.h : require("react").createElement;
  var React = props.React;
  var t = props.t;
  var model = props.model;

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
    body = h("div", { className: "wbh-table-wrap" }, h("table", { className: "wbh-table" }, [
      h("thead", { key: "head" }, h("tr", null, [
        h("th", { key: "name" }, t("host_table")),
        h("th", { key: "rows" }, t("host_rows")),
        h("th", { key: "cols" }, t("host_columns")),
        h("th", { key: "pk" }, t("host_pk")),
        h("th", { key: "act" }, ""),
      ])),
      h("tbody", { key: "body" }, model.groups.reduce(function (acc, group) {
        return acc.concat((group.tables || []).map(function (table) {
          return h("tr", { key: table.name }, [
            h("td", { key: "name" }, table.label || table.name),
            h("td", { key: "rows" }, Parts.countText(table.count)),
            h("td", { key: "cols" }, String((table.columns || []).length)),
            h("td", { key: "pk" }, Parts.pkOf(table.columns) || "—"),
            h("td", { key: "act" }, h("button", {
              key: "open", type: "button", className: "wbh-link", onClick: function () { model.openTable(table); },
            }, t("host_open"))),
          ]);
        }));
      }, [])),
    ]));
  }

  return h("div", { className: "wb-root wbh-page wbh-data", "data-wb-variant": props.variant || "data.pad" }, [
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
    h(PM.PanelHost, { key: "panels", h: h, React: React, store: props.panels }),
    model.note ? h("div", { key: "note", className: "wbh-note" }, model.note) : null,
  ]);
}

module.exports = { dataPad: dataPad };
