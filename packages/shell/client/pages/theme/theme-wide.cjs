"use strict";
/**
 * 主题页 · 宽档兜底：无 display（或宽度未知）时照旧渲染一页完整内容。
 *
 * 为什么还需要这一档：宿主页的变体解析在拿不到容器宽度时会退回 `default`，
 * 没有兜底组件就是白屏；宽档布局也顺带覆盖桌面窗口。
 */
var PM = require("../../../../addons/lib/panel-host.cjs");
var TM = require("./theme-model.cjs");
var TP = require("./theme-parts.cjs");

function themeWide(props) {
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
    className: "wb-root wbh-page wbh-theme wbh-theme-wide",
    "data-wb-variant": props.variant || "theme.wide",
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
        jsx.jsxs("div", { className: "wbh-theme-cols", children: [
          jsx.jsx("div", { className: "wbh-theme-col", children: TP.pickedPreview(deps, model) }),
          jsx.jsx("div", { className: "wbh-theme-col", children: TP.groups(deps, model, { openAll: true }) }),
        ] }),
        jsx.jsx("div", { className: "wbh-note", children: t("theme_preview_note") }),
      ] }),
      h(PM.PanelHost, { h: h, React: React, store: store.current }),
    ],
  });
}

module.exports = { themeWide: themeWide };
