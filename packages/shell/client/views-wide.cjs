"use strict";
/**
 * 视图总览宽档壳（≥900px）：沿用三栏诊断台——左选插件、中看视图表、右看变体/模拟/插槽/问题。
 *
 * 为什么宽档不复用窄档的单列结构：这个宽度下一屏能同时看到「哪个插件 → 哪个视图 → 命中什么」，
 * 三栏是这个页面唯一的优势；窄档才需要把它拆成清单与面板两层。
 */
var Parts = require("./views-parts.cjs");
var DS = require("../../addons/lib/dropdown-select.cjs");

function viewsWide(props) {
  var jsx = props.jsx;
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

  function pick(pluginKey, viewId) {
    patch({ plugin: pluginKey, view: viewId || "", tab: "variants" });
  }

  var list = h("div", { className: "wbvi-pane" }, [
    h("div", { className: "wbvi-pane-h", key: "h" }, [
      h("span", { key: "t" }, t("views_pane_plugins")),
      h("span", { className: "wbvi-mono", key: "c" }, String(plugins.length)),
    ]),
    h("div", { className: "wbvi-pane-b", key: "b" }, plugins.map(function (plugin) {
      var errs = Parts.countBy(plugin.issues, "error");
      var warns = Parts.countBy(plugin.issues, "warn");
      var tone = errs ? "err" : warns ? "warn" : "ok";
      return h("button", {
        key: plugin.key,
        type: "button",
        className: "wbvi-item",
        "aria-current": plugin.key === view.plugin,
        onClick: function () { pick(plugin.key, ""); },
        title: plugin.domainId + " · " + plugin.version,
      }, [
        h("span", { className: "wbvi-dot " + tone, key: "d" }),
        h("span", { className: "wbvi-grow", key: "n" }, Parts.pluginTitle(plugin, lang, props.pickTitle)),
        h("small", { key: "v" }, plugin.views.length + " " + t("views_stat_views")),
      ]);
    })),
  ]);

  var middle = null;
  if (selectedPlugin) {
    middle = h("div", { className: "wbvi-pane" }, [
      h("div", { className: "wbvi-pane-h", key: "h" }, [
        h("span", { key: "t" }, Parts.pluginTitle(selectedPlugin, lang, props.pickTitle) + " · " + (selectedPlugin.enabled ? t("views_enabled") : t("views_disabled"))),
        h("span", { className: "wbvi-mono", key: "v" }, selectedPlugin.domainId + " " + selectedPlugin.version),
      ]),
      h("div", { className: "wbvi-pane-b", key: "b", style: { padding: 0 } }, [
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
            return h("tr", { key: item.id, className: "wbvi-row", "aria-current": item.id === view.view, onClick: function () { pick(selectedPlugin.key, item.id); } }, [
              h("td", { key: "id" }, h("span", { className: "wbvi-mono" }, item.id)),
              h("td", { key: "t" }, Parts.label(item.title)),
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
        !selectedPlugin.views.length ? h("div", { className: "wbvi-empty", key: "empty" }, t("views_no_views")) : null,
      ]),
    ]);
  } else {
    middle = h("div", { className: "wbvi-pane" }, h("div", { className: "wbvi-empty" }, t("views_pick_plugin")));
  }

  var side = h("div", { className: "wbvi-pane side" }, [
    h("div", { className: "wbvi-pane-h", key: "h" }, [
      h("div", { className: "wbvi-tabs", key: "tabs" }, ["variants", "simulate", "slots", "issues"].map(function (id) {
        return h("button", {
          key: id,
          type: "button",
          className: "wbvi-item",
          style: { padding: "2px 8px", fontSize: 12 },
          "aria-current": view.tab === id,
          onClick: function () { patch({ tab: id }); },
        }, t("views_tab_" + id));
      })),
      h("span", { className: "wbvi-mono", key: "s" }, require("./views-inventory.cjs").summaryText(model.totals)),
    ]),
    h("div", { className: "wbvi-pane-b", key: "b", style: { padding: "8px 10px" } }, sideBody()),
  ]);

  function sideBody() {
    if (view.tab === "issues") {
      return [
        h("label", { key: "f", className: "wbvi-field", style: { flexDirection: "row", alignItems: "center", gap: 6, padding: "0 0 6px" } }, [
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
    if (!selectedView) return h("div", { className: "wbvi-empty" }, t("views_pick_view"));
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
    h("div", { className: "wbvi-body", key: "body" }, [list, middle, side]),
  ]);
}

module.exports = { viewsWide: viewsWide };
