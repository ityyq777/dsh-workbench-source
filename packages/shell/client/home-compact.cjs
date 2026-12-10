"use strict";
/**
 * 首页紧凑档壳（≤759px）：双列小卡 + 分区折叠，置顶仍单列。
 *
 * 为什么与窄档分成两个组件：这一档的主平面还是「分区网格」，用户要一眼扫过所有插件；
 * 窄档已经是「一条一条读」的卡流与整理态。同一个组件里靠参数切换会让两条路径的
 * 交互（是否可整理、是否折叠）互相污染，最终两边都得写条件。
 */
var HomeLayout = require("./home-layout.cjs");
var HomeParts = require("./home-parts.cjs");
var SF = require("../../addons/lib/section-fold.cjs");
var SP = require("../../addons/lib/state-panel.cjs");
var PM = require("../../addons/lib/panel-host.cjs");

function homeCompact(props) {
  var jsx = props.jsx;
  var React = props.React;
  var h = typeof props.h === "function" ? props.h : require("react").createElement;
  var t = props.t;
  var lang = props.lang;
  var layout = HomeLayout.applyLayout(
    props.addons,
    props.categories,
    { pins: props.pins, order: props.order },
    t,
    lang,
  );
  var density = "D1";
  var fold = SF.createSectionFold(React);
  var panelStore = React.useRef(PM.createStore());
  var addonRef = React.useRef(props.addons);
  addonRef.current = props.addons;

  function openSearch() {
    if (typeof props.Search !== "function") return;
    panelStore.current.push({
      id: "home-search",
      kind: "full",
      title: t("host_search"),
      render: function () {
        return jsx.jsx(props.Search, { api: props.api, addons: addonRef.current, go: props.go, t: t });
      },
    });
  }

  // 紧凑档不放 QuickMenu：顶栏已经容得下搜索，整理态只服务窄档，这里只留视图总览入口。
  function openMenu() {
    props.go("views");
  }

  var sections = [];
  if (layout.pinned.length) {
    sections.push(h("section", { className: "wbh-section", key: "pinned", "data-section": "pinned" }, [
      h("div", { className: "wbh-section-head", key: "head" }, [
        h("span", { className: "wbh-section-title", key: "t" }, t("host_pinned")),
        h("span", { className: "wbh-section-count", key: "c" }, String(layout.pinned.length)),
      ]),
      h("div", { className: "wbh-home-grid pinned", key: "grid" }, layout.pinned.map(function (item) {
        return HomeParts.addonButton(h, props, item, density);
      })),
    ]));
  }
  layout.groups.forEach(function (group, index) {
    var key = group.key || group.id;
    var items = group.items || [];
    sections.push(h(fold.SectionFold, {
      key: "cat-" + key,
      id: "cat-" + key,
      title: group.title,
      count: group.count === undefined ? items.length : group.count,
      strategy: "first",
      // 前两个分区默认展开：紧凑档一屏能看到两个分区就够，再多折叠省滚动。
      defaultOpen: index < 2,
      react: React,
    }, h("div", { className: "wbh-home-grid" }, items.map(function (item) {
      return HomeParts.addonButton(h, props, item, density);
    }))));
  });

  var body;
  if (!props.addons.length) {
    body = HomeParts.emptyState(h, React, SP, {
      title: t("host_home_empty"),
      description: t("host_home_empty_desc"),
      actionLabel: t("host_go_plugins"),
      onAction: function () { props.go("addons"); },
      lang: lang,
    });
  } else {
    body = h(React.Fragment, null, sections.concat([HomeParts.manageGrid(h, props)]));
  }

  var header = HomeParts.topBar(h, {
    title: t("title"),
    actions: [
      { key: "search", icon: "search", label: t("host_search"), onPress: openSearch },
      { key: "more", icon: "more", label: t("tab_views"), onPress: openMenu },
    ],
  });

  return jsx.jsxs("div", {
    className: "wb-root wbh-page wbh-home wbh-compact",
    "data-wb-variant": props.variant,
    children: [
      header,
      jsx.jsx("div", { className: "wbh-main", children: body }),
      jsx.jsx(PM.PanelHost, { h: h, React: React, store: panelStore.current }),
    ],
  });
}

module.exports = { homeCompact: homeCompact };
