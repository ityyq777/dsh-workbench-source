"use strict";
/**
 * 插件页 · 紧凑档（≤759）：D2 紧凑卡 + 顶部统计条 + 整屏筛选。
 *
 * 与窄档的差别是结构不是样式：这里多一条统计条（横向空间够放两个数字），
 * 卡片按 D2 多露一行 meta，详情面板用 half 高度而不是整屏。
 */
var CL = require("../../addons/lib/card-list.cjs");
var PM = require("../../addons/lib/panel-host.cjs");
var AM = require("./addons-model.cjs");
var AP = require("./addons-parts.cjs");

function addonsCompact(props) {
  var jsx = props.jsx;
  var React = props.React;
  var h = props.h || React.createElement;
  var t = props.t;
  var lang = props.lang || "zh";

  var model = AM.useAddonsModel({ jsx: jsx, React: React, api: props.api, t: t, lang: lang });
  var deps = {
    h: h, React: React, jsx: jsx, t: t, lang: lang, model: model, density: "D2",
    openDetail: function (row) {
      var panel = AP.detailPanel({ h: h, React: React, t: t, lang: lang, model: model }, row);
      panel.height = "half";
      model.store.push(panel);
    },
    onBack: props.go ? function () { props.go("home"); } : null,
  };

  var body;
  if (model.snap.loading) {
    body = jsx.jsx(CL.CardList, { h: h, React: React, loading: true, items: [], skeletonCount: 5, density: "D2", empty: "" });
  } else if (model.snap.error) {
    body = jsx.jsxs("div", { className: "wbh-pad", children: [
      jsx.jsx("div", { className: "wbh-note", role: "alert", children: model.snap.error }),
      jsx.jsx("button", { type: "button", className: "wbh-btn", onClick: model.reload, children: t("plugins_retry") }),
    ] });
  } else {
    body = jsx.jsx(CL.CardList, {
      h: h, React: React, density: "D2",
      items: model.visible,
      keyOf: function (item) { return item.id; },
      renderItem: AP.cardRenderer(deps),
      empty: model.list.length ? t("addons_no_match") : t("plugins_no_source"),
    });
  }

  return jsx.jsxs("div", {
    className: "wb-root wbh-page wbh-addons wbh-compact",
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

module.exports = { addonsCompact: addonsCompact };
