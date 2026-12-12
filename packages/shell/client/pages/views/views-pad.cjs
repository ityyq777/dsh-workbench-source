"use strict";
/**
 * 视图总览平板档壳（760–899px）：左清单 + 右详情，两栏同屏。
 *
 * 为什么这一档不跟窄档共用面板栈：这个宽度左右分栏后每栏仍有 380px 以上，
 * 点一行就整屏切走会让用户失去「域 → 视图」的位置感；同屏对照才是这一档的价值。
 */
var Parts = require("./views-parts.cjs");
var HomeParts = require("../home/home-parts.cjs");
var SF = require("../../../../addons/lib/section-fold.cjs");
var SP = require("../../../../addons/lib/state-panel.cjs");
var DS = require("../../../../addons/lib/dropdown-select.cjs");
var PM = require("../../../../addons/lib/panel-host.cjs");
var Inventory = require("./views-inventory.cjs");

function viewsPad(props) {
  var jsx = props.jsx;
  var React = props.React;
  var h = typeof props.h === "function" ? props.h : require("react").createElement;
  var t = props.t;
  var lang = props.lang;
  var model = props.model;
  var view = props.view;
  var patch = props.patch;
  var fold = SF.createSectionFold(React);

  var groups = Parts.domainGroups(model, lang, props.pickTitle).map(function (group) {
    return Object.assign({}, group, {
      rows: group.rows.filter(function (row) {
        return Parts.matchesQuery(row, view.query, view.issuesOnly);
      }),
    });
  }).filter(function (group) { return group.rows.length > 0; });

  var selected = null;
  groups.forEach(function (group) {
    group.rows.forEach(function (row) {
      if (row.pluginKey === view.plugin && row.id === view.view) selected = row;
    });
  });
  var selectedPlugin = null;
  var selectedView = null;
  if (selected) {
    model.plugins.forEach(function (plugin) { if (plugin.key === selected.pluginKey) selectedPlugin = plugin; });
    if (selectedPlugin) selectedPlugin.views.forEach(function (item) { if (item.id === selected.id) selectedView = item; });
  }
  var device = null;
  if (view.device) model.devices.forEach(function (item) { if (item.id === view.device) device = item; });
  var fact = device || model.current;

  function rowButton(row) {
    var badges = [h("span", { className: "wbh-badge", key: "n" }, row.variants + " " + t("views_stat_variants"))];
    if (row.density) badges.push(h("span", { className: "wbh-badge", key: "d" }, row.density));
    if (row.current) badges.push(h("span", { className: "wbh-badge", key: "c", "data-tone": "ok" }, row.current));
    if (row.errors) badges.push(h("span", { className: "wbh-badge", key: "e", "data-tone": "danger" }, "E " + row.errors));
    if (row.warns) badges.push(h("span", { className: "wbh-badge", key: "w", "data-tone": "warn" }, "W " + row.warns));
    var active = selected && selected.key === row.key;
    return h("button", {
      key: row.key,
      type: "button",
      className: "wbh-row",
      "data-active": active ? "1" : "0",
      "data-view-row": row.id,
      "data-wb-variant-value": row.current,
      onClick: function () { patch({ plugin: row.pluginKey, view: row.id }); },
    }, [
      h("span", { className: "wbh-row-main", key: "main" }, [
        // 宿主内置页的 id 是路由名（home），人看的是名称（首页）；普通插件仍显示视图 id。
        row.builtin ? h("span", { className: "wbh-row-title", key: "name" }, row.title) : null,
        row.builtin ? Parts.iconNode(h, row.icon, "wbvi-ico") : null,
        h("span", { className: "wbh-mono", key: "id" }, row.id),
        h("span", { className: "wbh-badges", key: "badges" }, badges),
      ]),
    ]);
  }

  var left = h("div", { className: "wbh-panel-stack", key: "list" },
    groups.length
      ? groups.map(function (group) {
        return h(fold.SectionFold, {
          key: group.key,
          id: "pad-domain-" + group.key,
          title: group.title,
          count: group.rows.length,
          strategy: "never",
          defaultOpen: true,
          react: React,
        }, h("div", { className: "wbh-panel-stack" }, group.rows.map(rowButton)));
      })
      : HomeParts.emptyState(h, React, SP, {
        title: t("host_no_match"),
        description: t("host_no_match_desc"),
        actionLabel: t("host_clear_search"),
        onAction: function () { patch({ query: "", issuesOnly: false, searchOpen: false }); },
        lang: lang,
      }));

  var right;
  if (!selectedView) {
    right = HomeParts.emptyState(h, React, SP, {
      lang: lang,
      title: t("views_pick_view"),
      description: t("views_pick_view_desc"),
    });
  } else {
    right = h("div", { className: "wbh-panel-stack", key: "detail" }, [
      h("div", { className: "wbh-row-main", key: "head" }, [
        h("span", { className: "wbh-row-title", key: "t" }, selectedView.id),
        h("span", { className: "wbvi-mono", key: "s" }, (selectedPlugin ? Parts.pluginTitle(selectedPlugin, lang, props.pickTitle) : "") + " · " + (selectedPlugin && selectedPlugin.enabled ? t("views_enabled") : t("views_disabled"))),
      ]),
      h(fold.SectionFold, {
        key: "variants",
        id: "pad-variants",
        title: t("views_tab_variants"),
        count: selectedView.variants.length,
        defaultOpen: true,
        react: React,
      }, h("div", { className: "wbh-panel-stack" }, Parts.variantsList(h, { h: h, t: t, view: selectedView, devices: model.devices }))),
      h(fold.SectionFold, {
        key: "simulate",
        id: "pad-simulate",
        title: t("views_tab_simulate"),
        react: React,
      }, h("div", { className: "wbh-panel-stack" }, Parts.simulator(h, {
        h: h,
        Select: DS.Select,
        t: t,
        view: selectedView,
        devices: model.devices,
        device: view.device,
        fact: fact,
        onDevice: function (value) { patch({ device: value }); },
      }))),
      h(fold.SectionFold, {
        key: "slots",
        id: "pad-slots",
        title: t("views_tab_slots"),
        react: React,
      }, Parts.slotsList(h, { model: model, plugin: selectedPlugin, t: t })),
      h(fold.SectionFold, {
        key: "issues",
        id: "pad-issues",
        title: t("views_tab_issues"),
        count: (selectedView.issues || []).length + ((selectedPlugin && selectedPlugin.issues) || []).length,
        react: React,
      }, Parts.issuesList(h, {
        issues: (selectedView.issues || []).concat((selectedPlugin && selectedPlugin.issues) || []),
        t: t,
        lang: lang,
        pickTitle: props.pickTitle,
      })),
    ]);
  }

  var header = HomeParts.topBar(h, {
    title: t("tab_views"),
    subtitle: model.totals.views + " " + t("views_stat_views") + " · " + Inventory.summaryText(model.totals),
    onBack: props.onBack,
    backLabel: t("back_home"),
    actions: [
      { key: "search", icon: "search", label: t("host_search"), onPress: function () { patch({ searchOpen: !view.searchOpen }); } },
      { key: "more", icon: "more", label: t("views_errors_only"), primary: !!view.issuesOnly, onPress: function () { patch({ issuesOnly: !view.issuesOnly }); } },
    ],
  });

  var filterRow = view.searchOpen
    ? h("div", { className: "wbvi-filter", key: "filter" }, [
      h("input", {
        key: "input",
        type: "search",
        autoFocus: true,
        placeholder: t("host_search_placeholder"),
        value: view.query || "",
        onChange: function (event) { patch({ query: event.target.value }); },
        onKeyDown: function (event) { if (event.key === "Escape") patch({ searchOpen: false }); },
      }),
    ])
    : null;

  return jsx.jsxs("div", {
    className: "wb-root wbh-page",
    "data-wb-variant": props.variant,
    children: [
      header,
      filterRow,
      h("div", { className: "wbh-main", key: "main" }, h("div", { className: "wbh-split" }, [left, right])),
      jsx.jsx(PM.PanelHost, { h: h, React: React, store: props.panels }),
    ],
  });
}

module.exports = { viewsPad: viewsPad };
