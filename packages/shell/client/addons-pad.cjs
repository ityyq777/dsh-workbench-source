"use strict";
/**
 * 插件页 · pad 档（≤899）：保留表格，但把 5 列裁成 4 列（名称/版本/状态/详情）。
 *
 * 为什么不换卡片：平板宽度放得下表格，横向对齐反而更好扫；裁掉的「来源」列在详情里
 * 仍能看到，所以不丢信息。名称列带 id 副行，和宽档口径一致。
 */
var PM = require("../../addons/lib/panel-host.cjs");
var pickTitle = require("./title-text.cjs").pickTitle;
var AM = require("./addons-model.cjs");
var AP = require("./addons-parts.cjs");

function addonsPad(props) {
  var jsx = props.jsx;
  var React = props.React;
  var h = props.h || React.createElement;
  var t = props.t;
  var lang = props.lang || "zh";

  var model = AM.useAddonsModel({ jsx: jsx, React: React, api: props.api, t: t, lang: lang });
  var deps = {
    h: h, React: React, jsx: jsx, t: t, lang: lang, model: model, density: "D2",
    openDetail: function (row) { model.store.push(AP.detailPanel({ h: h, React: React, t: t, lang: lang, model: model }, row)); },
    onBack: props.go ? function () { props.go("home"); } : null,
  };

  var body;
  if (model.snap.loading) {
    body = jsx.jsx("div", { className: "wbh-pad wbh-hint", role: "status", children: t("plugins_loading") });
  } else if (model.snap.error) {
    body = jsx.jsxs("div", { className: "wbh-pad", children: [
      jsx.jsx("div", { className: "wbh-note", role: "alert", children: model.snap.error }),
      jsx.jsx("button", { type: "button", className: "wbh-btn", onClick: model.reload, children: t("plugins_retry") }),
    ] });
  } else if (!model.visible.length) {
    body = jsx.jsx("div", { className: "wbh-pad wbh-hint", children: model.list.length ? t("addons_no_match") : t("plugins_no_source") });
  } else {
    body = jsx.jsx("div", {
      className: "wbh-table-wrap",
      children: jsx.jsxs("table", { className: "wbh-table", "data-addons-table": "1", children: [
      jsx.jsx("thead", { children: jsx.jsx("tr", { children: [
        jsx.jsx("th", { children: t("plugins_col_name") }),
        jsx.jsx("th", { children: t("plugins_col_version") }),
        jsx.jsx("th", { children: t("plugins_col_status") }),
        jsx.jsx("th", { children: t("plugins_col_actions") }),
      ] }) }),
      jsx.jsx("tbody", { children: model.visible.map(function (row) {
        var live = model.rows[row.id] || {};
        var status = AM.statusOf(row, live, t);
        return jsx.jsxs("tr", { "data-addon-row": row.id, children: [
          jsx.jsxs("td", { children: [
            jsx.jsx("div", { className: "wbh-row-title", children: pickTitle(row.title, lang) || row.id }),
            jsx.jsx("div", { className: "wbh-row-sub wbh-mono", children: row.id }),
          ] }),
          jsx.jsx("td", { children: jsx.jsxs("div", { className: "wbh-mono", children: [
            jsx.jsx("div", { children: row.version || "—" }),
            jsx.jsx("div", { className: "wbh-row-sub", children: row.installed || t("plugins_not_installed") }),
          ] }) }),
          jsx.jsx("td", { children: status.text
            ? jsx.jsx("span", { className: "wbh-addon-status" + (status.tone ? " wbh-tone-" + status.tone : ""), title: status.detail, "data-addon-status": row.id, children: status.text })
            : jsx.jsx("span", { className: "wbh-hint", "data-addon-status": row.id, children: "—" }) }),
          jsx.jsx("td", { children: jsx.jsx("button", {
            type: "button", className: "wbh-btn", onClick: function () { deps.openDetail(row); },
            children: t("addons_detail"),
          }) }),
        ] }, row.id);
      }) }),
      ] }),
    });
  }

  return jsx.jsxs("div", {
    className: "wb-root wbh-page wbh-addons wbh-pad-view",
    "data-wb-variant": props.variant,
    children: [
      AP.header(deps, model),
      AP.offlineBar(jsx, model, t),
      AP.statsBar(jsx, model, t),
      AP.noticeBar(jsx, model.notice),
      jsx.jsx("div", { className: "wbh-main", id: "wbh-addons-main", children: body }),
      h(PM.PanelHost, { h: h, React: React, store: model.store }),
    ],
  });
}

module.exports = { addonsPad: addonsPad };
