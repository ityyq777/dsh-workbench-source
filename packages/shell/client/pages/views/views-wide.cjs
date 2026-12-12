"use strict";
/**
 * 视图总览宽档壳（≥900px）：沿用三栏诊断台——左选插件、中看视图表、右看变体/模拟/插槽/问题。
 *
 * 为什么宽档不复用窄档的单列结构：这个宽度下一屏能同时看到「哪个插件 → 哪个视图 → 命中什么」，
 * 三栏是这个页面唯一的优势；窄档才需要把它拆成清单与面板两层。
 *
 * 左栏是「目录 + 内容」：宽度可拖、可折叠由共享 split-panel 承担，本页不自己写死宽度。
 * 中右两栏是同一份内容的两种视图（表 / 详情），按固定比例并排，不参与拖宽。
 * 尺寸与配色一律写在 views-styles.cjs，壳里不再出现内联 style；空态统一走 state-panel。
 */
var Parts = require("./views-parts.cjs");
var HomeParts = require("../home/home-parts.cjs");
var SplitPanel = require("../../../../addons/lib/split-panel.cjs");
var StatePanel = require("../../../../addons/lib/state-panel.cjs");
var DS = require("../../../../addons/lib/dropdown-select.cjs");
var Inventory = require("./views-inventory.cjs");

function viewsWide(props) {
  var jsx = props.jsx;
  var React = props.React || require("react");
  var h = typeof props.h === "function" ? props.h : require("react").createElement;
  var t = props.t;
  var lang = props.lang;
  var model = props.model;
  var view = props.view;
  var patch = props.patch;
  var plugins = model.plugins;
  var selectedPlugin = null;
  plugins.forEach(function (plugin) { if (plugin.key === view.plugin) selectedPlugin = plugin; });
  var selectedView = null;
  if (selectedPlugin) {
    selectedPlugin.views.forEach(function (item) { if (item.id === view.view) selectedView = item; });
  }

  // 左栏宽度由本页持有：换壳或切插件都不重置它，这是共享分栏约定的调用方职责。
  var lane = React.useState(220);
  var laneWidth = lane[0];
  var setLaneWidth = lane[1];

  function pick(pluginKey, viewId) {
    patch({ plugin: pluginKey, view: viewId || "", tab: "variants" });
  }

  function onRowKey(event, pluginKey, viewId) {
    if (event.key !== "Enter" && event.key !== " " && event.key !== "Spacebar") return;
    if (event.preventDefault) event.preventDefault();
    pick(pluginKey, viewId);
  }

  function empty(node, options) {
    return HomeParts.emptyState(h, React, StatePanel, Object.assign({ lang: lang }, options));
  }

  var list = h("div", { className: "wbvi-pane" }, [
    h("div", { className: "wbvi-pane-h", key: "h" }, [
      h("span", { key: "t" }, t("views_pane_plugins")),
      h("span", { className: "wbvi-mono", key: "c" }, String(plugins.length)),
    ]),
    h("div", { className: "wbvi-pane-b", key: "b" }, plugins.length
      ? plugins.map(function (plugin) {
        var errs = Parts.countBy(plugin.issues, "error");
        var warns = Parts.countBy(plugin.issues, "warn");
        var tone = errs ? "err" : warns ? "warn" : "ok";
        return h("button", {
          key: plugin.key,
          type: "button",
          className: "wbvi-item",
          "aria-current": plugin.key === view.plugin,
          onClick: function () { pick(plugin.key, ""); },
          title: [plugin.domainId, plugin.version].filter(Boolean).join(" · "),
        }, [
          h("span", { className: "wbvi-dot " + tone, key: "d" }),
          h("span", { className: "wbvi-grow", key: "n" }, Parts.pluginTitle(plugin, lang, props.pickTitle)),
          h("small", { key: "v" }, plugin.views.length + " " + t("views_stat_views")),
        ]);
      })
      : empty(null, { title: t("views_no_plugins"), description: t("views_no_plugins_desc") })),
  ]);

  var middle = null;
  if (selectedPlugin) {
    middle = h("div", { className: "wbvi-pane" }, [
      h("div", { className: "wbvi-pane-h", key: "h" }, [
        h("span", { key: "t" }, Parts.pluginTitle(selectedPlugin, lang, props.pickTitle) + " · " + (selectedPlugin.enabled ? t("views_enabled") : t("views_disabled"))),
        // 宿主内置页的 domainId 与标题同字，再画一遍就成「宿主内置页 · 已启用宿主内置页」。
        selectedPlugin.builtin ? null : h("span", { className: "wbvi-mono", key: "v" }, [selectedPlugin.domainId, selectedPlugin.version].filter(Boolean).join(" ")),
      ]),
      h("div", { className: "wbvi-pane-b plain", key: "b" }, [
        h("table", { className: "wbvi-table", key: "tb" }, [
          h("thead", { key: "th" }, h("tr", null, [
            h("th", { key: "id" }, t("views_col_view")),
            h("th", { key: "t" }, t("views_col_title")),
            h("th", { key: "n" }, t("views_col_variants")),
            h("th", { key: "r" }, t("views_col_result")),
            h("th", { key: "i" }, t("views_col_issues")),
          ])),
          h("tbody", { key: "tbody" }, selectedPlugin.views.map(function (item) {
            var errs = Parts.countBy(item.issues, "error");
            var warns = Parts.countBy(item.issues, "warn");
            return h("tr", {
              key: item.id,
              className: "wbvi-row",
              "aria-current": item.id === view.view,
              tabIndex: 0,
              onClick: function () { pick(selectedPlugin.key, item.id); },
              onKeyDown: function (event) { onRowKey(event, selectedPlugin.key, item.id); },
            }, [
              h("td", { key: "id" }, h("span", { className: "wbvi-mono" }, item.id)),
              h("td", { key: "t" }, [
                Parts.iconNode(h, item.icon, "wbvi-ico"),
                Parts.label(item.title),
              ]),
              h("td", { key: "n" }, [
                h("span", { className: "wbvi-tag", key: "c" }, String(item.variants.length)),
                item.density ? h("span", { className: "wbvi-tag", key: "d" }, item.density) : null,
              ]),
              h("td", { key: "r" }, h("span", { className: "wbvi-mono" }, item.current || "—")),
              h("td", { key: "i" }, [
                errs ? h("span", { className: "wbvi-tag err", key: "e" }, String(errs)) : null,
                warns ? h("span", { className: "wbvi-tag warn", key: "w" }, String(warns)) : null,
              ]),
            ]);
          })),
        ]),
        !selectedPlugin.views.length ? empty(null, { key: "empty", title: t("views_no_views") }) : null,
      ]),
    ]);
  } else {
    middle = h("div", { className: "wbvi-pane" }, empty(null, {
      title: t("views_pick_plugin"),
      description: t("views_pick_plugin_desc"),
    }));
  }

  var side = h("div", { className: "wbvi-pane" }, [
    h("div", { className: "wbvi-pane-h", key: "h" }, [
      h("div", { className: "wbvi-tabs", key: "tabs" }, ["variants", "simulate", "slots", "issues"].map(function (id) {
        return h("button", {
          key: id,
          type: "button",
          className: "wbvi-item",
          "aria-current": view.tab === id,
          onClick: function () { patch({ tab: id }); },
        }, t("views_tab_" + id));
      })),
      h("span", { className: "wbvi-mono", key: "s" }, Inventory.summaryText(model.totals)),
    ]),
    h("div", { className: "wbvi-pane-b wbvi-side-body", key: "b" }, sideBody()),
  ]);

  function sideBody() {
    if (view.tab === "issues") {
      return [
        h("label", { key: "f", className: "wbvi-field inline" }, [
          h("input", { type: "checkbox", key: "c", checked: view.issuesOnly, onChange: function (event) { patch({ issuesOnly: event.target.checked }); } }),
          h("span", { key: "l" }, t("views_errors_only")),
        ]),
        Parts.issuesList(h, {
          issues: props.shownIssues,
          t: t,
          lang: lang,
          pickTitle: props.pickTitle,
        }),
      ];
    }
    if (view.tab === "slots") {
      return Parts.slotsList(h, { model: model, plugin: selectedPlugin, t: t });
    }
    if (!selectedView) {
      return empty(null, { title: t("views_pick_view"), description: t("views_pick_view_desc") });
    }
    if (view.tab === "simulate") {
      return Parts.simulator(h, {
        h: h,
        Select: DS.Select,
        t: t,
        view: selectedView,
        devices: model.devices,
        device: view.device,
        fact: props.fact,
        onDevice: function (value) { patch({ device: value }); },
      });
    }
    return Parts.variantsList(h, {
      h: h,
      t: t,
      view: selectedView,
      devices: model.devices,
      matrix: "table",
    });
  }

  // 左栏走共享分栏（宽可拖、键盘可调）；中右两栏是同内容的表/详情并排，不参与拖宽。
  var body = h("div", { className: "wbvi-body", key: "body" },
    h(SplitPanel.SplitPanel, {
      h: h,
      width: laneWidth,
      minWidth: 180,
      maxWidth: 340,
      onWidth: setLaneWidth,
      label: t("views_pane_plugins"),
      left: list,
      right: h("div", { className: "wbvi-split2" }, [middle, side]),
    }));

  return h("div", { className: "wbvi", "data-wb-variant": props.variant }, [
    props.head ? h("div", { key: "head" }, props.head(t("tab_views"), t("views_desc"))) : null,
    h("div", { className: "wbvi-bar", key: "bar" }, [
      h("span", { className: "wbvi-chip err", key: "e" }, t("views_stat_error") + " " + Parts.countBy(props.issues, "error")),
      h("span", { className: "wbvi-chip warn", key: "w" }, t("views_stat_warn") + " " + Parts.countBy(props.issues, "warn")),
      h("span", { className: "wbvi-chip", key: "p" }, t("views_stat_plugins") + " " + model.totals.plugins),
      h("span", { className: "wbvi-chip", key: "v" }, t("views_stat_views") + " " + model.totals.views),
      h("span", { className: "wbvi-chip", key: "n" }, t("views_stat_variants") + " " + model.totals.variants),
      h("span", { className: "wbvi-grow", key: "g" }),
      model.current
        ? h("span", { className: "wbvi-chip", key: "c" }, t("views_current_device") + " " + model.current.width + "×" + model.current.height)
        : h("span", { className: "wbvi-chip warn", key: "c2" }, t("views_no_display")),
    ]),
    body,
  ]);
}

module.exports = { viewsWide: viewsWide };
