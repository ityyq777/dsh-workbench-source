"use strict";
/**
 * 插件页 · 窄档（≤519）：单列插件卡 + 底部详情 + 整屏筛选。
 *
 * 壳里只做三件事：读 props.variant / 组页面骨架 / 把状态容器给出的数据摆进卡片列表。
 * 数据与动作在 addons-model.cjs，卡片与面板在 addons-parts.cjs，壳之间只有结构差异。
 */
var CL = require("../../addons/lib/card-list.cjs");
var PM = require("../../addons/lib/panel-host.cjs");
var AM = require("./addons-model.cjs");
var AP = require("./addons-parts.cjs");

function addonsNarrow(props) {
  var jsx = props.jsx;
  var React = props.React;
  var h = props.h || React.createElement;
  var t = props.t;
  var lang = props.lang || "zh";

  var model = AM.useAddonsModel({ jsx: jsx, React: React, api: props.api, t: t, lang: lang });
  var deps = {
    h: h, React: React, jsx: jsx, t: t, lang: lang, model: model, density: "D1",
    openDetail: function (row) { model.store.push(AP.detailPanel({ h: h, React: React, t: t, lang: lang, model: model }, row)); },
    onBack: props.go ? function () { props.go("home"); } : null,
  };

  var body;
  if (model.snap.loading) {
    body = jsx.jsx(CL.CardList, { h: h, React: React, loading: true, items: [], skeletonCount: 4, density: "D1", empty: "" });
  } else if (model.snap.error) {
    body = jsx.jsxs("div", { className: "wbh-pad", children: [
      jsx.jsx("div", { className: "wbh-note", role: "alert", children: model.snap.error }),
      jsx.jsx("button", { type: "button", className: "wbh-btn", onClick: model.reload, children: t("plugins_retry") }),
    ] });
  } else {
    body = jsx.jsx(CL.CardList, {
      h: h, React: React, density: "D1",
      items: model.visible,
      keyOf: function (item) { return item.id; },
      renderItem: AP.cardRenderer(deps),
      empty: model.list.length ? t("addons_no_match") : t("plugins_no_source"),
    });
  }

  return jsx.jsxs("div", {
    className: "wb-root wbh-page wbh-addons",
    "data-wb-variant": props.variant,
    children: [
      AP.header(deps, model),
      AP.offlineBar(jsx, model, t),
      AP.noticeBar(jsx, model.notice),
      jsx.jsx("div", { className: "wbh-main", id: "wbh-addons-main", children: body }),
      h(PM.PanelHost, { h: h, React: React, store: model.store }),
    ],
  });
}

module.exports = { addonsNarrow: addonsNarrow };
