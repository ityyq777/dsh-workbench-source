"use strict";
/**
 * 主题页 · 紧凑档（≤899，pad 档复用）：多一列样张、各组默认展开。
 *
 * 与窄档结构相同，只差密度：这一档高度更充裕，三组 token 一次摊开比折叠更好用；
 * 预览卡从「一张一屏」放宽到两列并排，方便直接对比相邻 token 的观感差异。
 */
var PM = require("../../../../addons/lib/panel-host.cjs");
var TM = require("./theme-model.cjs");
var TP = require("./theme-parts.cjs");

function themeCompact(props) {
  var jsx = props.jsx;
  var React = props.React;
  var h = props.h || React.createElement;
  var t = props.t;
  var lang = props.lang || "zh";

  var model = TM.useThemeModel({ t: t });
  var store = React.useRef(null);
  if (!store.current) store.current = PM.createStore();
  var deps = { h: h, jsx: jsx, React: React, t: t, lang: lang, model: model };

  return jsx.jsxs("div", {
    className: "wb-root wbh-page wbh-theme wbh-theme-compact",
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
        TP.previewStrip(deps),
        TP.pickedPreview(deps, model),
        TP.groups(deps, model, { openAll: true }),
        jsx.jsx("div", { className: "wbh-note", children: t("theme_preview_note") }),
      ] }),
      h(PM.PanelHost, { h: h, React: React, store: store.current }),
    ],
  });
}

module.exports = { themeCompact: themeCompact };
