"use strict";
/**
 * 主题页 · 窄档（≤519）：单列，横滑预览卡 + 折叠 token 组。
 *
 * 「点选即生效」在这里只做到页内预览：点一行高亮它、把值贴到一块样张上，并明示未应用。
 * 不假装生效是这一页最硬的一条——主题切换代码在仓库里根本不存在。
 */
var PM = require("../../../../addons/lib/panel-host.cjs");
var TM = require("./theme-model.cjs");
var TP = require("./theme-parts.cjs");

function themeNarrow(props) {
  var jsx = props.jsx;
  var React = props.React;
  var h = props.h || React.createElement;
  var t = props.t;
  var lang = props.lang || "zh";

  var model = TM.useThemeModel({ t: t });
  var store = React.useRef(null);
  if (!store.current) store.current = PM.createStore();
  var deps = { h: h, jsx: jsx, React: React, t: t, lang: lang, model: model };

  var empty = model.groups.every(function (g) { return !g.items.some(function (i) { return i.value; }); });

  return jsx.jsxs("div", {
    className: "wb-root wbh-page wbh-theme",
    "data-wb-variant": props.variant,
    children: [
      TP.header({
        h: h, t: t, lang: lang, onReload: model.reload,
        onBack: props.go ? function () { props.go("home"); } : null,
        onCompare: function () {
          store.current.push({
            id: "theme-compare", kind: "bottom", height: "half", title: t("theme_compare"),
            render: function () { return TP.darkPanel(deps, model); },
          });
        },
      }),
      jsx.jsxs("div", { className: "wbh-main", children: [
        empty
          ? jsx.jsxs("div", { className: "wbh-empty-note", children: [
            jsx.jsx("div", { className: "wbh-set-row-title", children: t("theme_empty") }),
            jsx.jsx("div", { className: "wbh-hint", children: t("theme_read_error") }),
          ] })
          : null,
        TP.previewStrip(deps),
        TP.pickedPreview(deps, model),
        TP.groups(deps, model, { openAll: false }),
        jsx.jsx("div", { className: "wbh-note", children: t("theme_preview_note") }),
      ] }),
      h(PM.PanelHost, { h: h, React: React, store: store.current }),
    ],
  });
}

module.exports = { themeNarrow: themeNarrow };
