"use strict";
/**
 * 插件页 · 矮屏档（≤560 高）：与紧凑档同结构，但去掉统计条、卡片提到 D3。
 *
 * 横屏手机可用高度只有 300 多像素，多一行统计条就少一张卡；所以这一档只保留
 * 顶栏 + 卡列表 + 详情面板这条主线，筛选仍走整屏。
 */
var CL = require("../../addons/lib/card-list.cjs");
var PM = require("../../addons/lib/panel-host.cjs");
var AM = require("./addons-model.cjs");
var AP = require("./addons-parts.cjs");

function addonsShort(props) {
  var jsx = props.jsx;
  var React = props.React;
  var h = props.h || React.createElement;
  var t = props.t;
  var lang = props.lang || "zh";

  var model = AM.useAddonsModel({ jsx: jsx, React: React, api: props.api, t: t, lang: lang });
  var deps = {
    h: h, React: React, jsx: jsx, t: t, lang: lang, model: model, density: "D3",
    openDetail: function (row) {
      var panel = AP.detailPanel({ h: h, React: React, t: t, lang: lang, model: model }, row);
      panel.height = "half";
      model.store.push(panel);
    },
    onBack: props.go ? function () { props.go("home"); } : null,
  };

  var body;
  if (model.snap.loading) {
    body = jsx.jsx(CL.CardList, { h: h, React: React, loading: true, items: [], skeletonCount: 3, density: "D3", empty: "" });
  } else if (model.snap.error) {
    body = jsx.jsxs("div", { className: "wbh-pad", children: [
      jsx.jsx("div", { className: "wbh-note", role: "alert", children: model.snap.error }),
      jsx.jsx("button", { type: "button", className: "wbh-btn", onClick: model.reload, children: t("plugins_retry") }),
    ] });
  } else {
    body = jsx.jsx(CL.CardList, {
      h: h, React: React, density: "D3",
      items: model.visible,
      keyOf: function (item) { return item.id; },
      renderItem: AP.cardRenderer(deps),
      empty: model.list.length ? t("addons_no_match") : t("plugins_no_source"),
    });
  }

  return jsx.jsxs("div", {
    className: "wb-root wbh-page wbh-addons wbh-short",
    "data-wb-variant": props.variant,
    children: [
      AP.header(deps, model),
      AP.noticeBar(jsx, model.notice),
      jsx.jsx("div", { className: "wbh-main", id: "wbh-addons-main", children: body }),
      h(PM.PanelHost, { h: h, React: React, store: model.store }),
    ],
  });
}

module.exports = { addonsShort: addonsShort };
