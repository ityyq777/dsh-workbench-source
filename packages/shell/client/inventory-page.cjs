"use strict";
var DS = require("../../addons/lib/dropdown-select.cjs");
/**
 * 宿主「视图注册总览」页：只读诊断仪表盘。
 *
 * 它回答三个问题：这个插件到底注册了哪些视图？每个视图声明了几套形态、按什么条件挑？
 * 我把设备切成某一种时，解析器会挑哪一套、和运行时真实渲染是否一致？
 *
 * 三条纪律（见 `docs/specs/64-视图总览页设计.md`）：
 * 1. 只读：不写注册、不调业务 action、不挂载插件视图组件（挂载会触发真实请求，探针就不是探针了）。
 * 2. 聚合逻辑在 `views-inventory.cjs` 的纯函数里，页面只画结果。
 * 3. 模拟器与运行时共用 `resolveVariant`，保证「模拟结果 == 真实 data-wb-variant」。
 */
var h = require("react").createElement;
var React = require("react");
var engine = require("../../addons/lib/display-variants.cjs");
var pickTitle = require("./title-text.cjs").pickTitle;
var inventory = require("./views-inventory.cjs");
var injectStyles = require("../../addons/lib/inject-styles.cjs");
var PS = require("../../addons/lib/panel-host.cjs");

var STYLE_ID = "wb-inventory-style";
var STYLE = [
  ".wbvi{display:flex;flex-direction:column;gap:12px;min-height:0;flex:1}",
  ".wbvi-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px}",
  ".wbvi-chip{border:1px solid var(--wb-line);background:var(--wb-surface);color:var(--wb-text);border-radius:999px;padding:3px 10px;font-size:12px}",
  ".wbvi-chip[aria-pressed=true]{border-color:var(--wb-accent);color:var(--wb-accent)}",
  ".wbvi-chip.err{color:var(--wb-danger)} .wbvi-chip.warn{color:var(--wb-warn)}",
  ".wbvi-body{display:grid;grid-template-columns:220px minmax(0,1fr) minmax(0,1.1fr);gap:12px;min-height:0;flex:1}",
  ".wbvi-pane{border:1px solid var(--wb-line);border-radius:10px;background:var(--wb-card);display:flex;flex-direction:column;min-height:0;overflow:hidden}",
  ".wbvi-pane-h{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-bottom:1px solid var(--wb-line);font-size:12px;color:var(--wb-muted)}",
  ".wbvi-pane-b{overflow:auto;padding:6px;display:flex;flex-direction:column;gap:4px;min-height:0}",
  ".wbvi-item{display:flex;align-items:center;gap:8px;text-align:left;border:1px solid transparent;background:transparent;color:var(--wb-text);border-radius:8px;padding:6px 8px;font-size:13px;cursor:pointer}",
  ".wbvi-item:hover{background:var(--wb-surface)} .wbvi-item[aria-current=true]{border-color:var(--wb-accent);background:var(--wb-surface)}",
  ".wbvi-item small{color:var(--wb-muted);font-size:11px}",
  ".wbvi-grow{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbvi-dot{width:7px;height:7px;border-radius:50%;background:var(--wb-line);flex:0 0 auto}",
  ".wbvi-dot.err{background:var(--wb-danger)} .wbvi-dot.warn{background:var(--wb-warn)} .wbvi-dot.ok{background:var(--wb-ok)}",
  ".wbvi-table{width:100%;border-collapse:collapse;font-size:12px}",
  ".wbvi-table th,.wbvi-table td{text-align:left;padding:5px 6px;border-bottom:1px solid var(--wb-line);vertical-align:top}",
  ".wbvi-table th{color:var(--wb-muted);font-weight:500;position:sticky;top:0;background:var(--wb-card)}",
  ".wbvi-row{cursor:pointer} .wbvi-row[aria-current=true] td{background:var(--wb-surface)}",
  ".wbvi-mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;color:var(--wb-muted)}",
  ".wbvi-tag{display:inline-block;border:1px solid var(--wb-line);border-radius:6px;padding:0 5px;font-size:11px;color:var(--wb-muted);margin-right:4px}",
  ".wbvi-tag.err{border-color:var(--wb-danger);color:var(--wb-danger)} .wbvi-tag.warn{border-color:var(--wb-warn);color:var(--wb-warn)}",
  ".wbvi-tabs{display:flex;gap:4px}",
  ".wbvi-field{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--wb-muted);padding:8px 10px}",
  ".wbvi-field select,.wbvi-field input{background:var(--wb-card);color:var(--wb-text);border:1px solid var(--wb-line);border-radius:8px;padding:5px 8px;font-size:12px}",
  ".wbvi-variant{border:1px solid var(--wb-line);border-radius:8px;padding:7px 9px;display:flex;flex-direction:column;gap:4px;font-size:12px}",
  ".wbvi-variant[data-hit=true]{border-color:var(--wb-accent)}",
  ".wbvi-variant[data-ok=false]{border-color:var(--wb-danger)}",
  ".wbvi-empty{padding:18px 10px;color:var(--wb-muted);font-size:12px;text-align:center}",
  ".wbvi-issue{display:flex;gap:8px;align-items:flex-start;font-size:12px;padding:5px 6px;border-radius:6px}",
  ".wbvi-issue:hover{background:var(--wb-surface)}",
  ".wbvi-matrix{border:1px solid var(--wb-line);border-radius:8px;overflow:auto}",
  ".wbvi-matrix table{border-collapse:collapse;font-size:11px;min-width:520px}",
  ".wbvi-matrix th,.wbvi-matrix td{padding:4px 6px;border-bottom:1px solid var(--wb-line);white-space:nowrap;text-align:center}",
  ".wbvi-matrix td.mono{text-align:left;font-family:ui-monospace,Menlo,monospace}",
  ".wbvi-matrix .hit{color:var(--wb-accent);font-weight:600}",
  "@container wbvi (max-width:1080px){.wbvi-body{grid-template-columns:200px minmax(0,1fr)}.wbvi-pane.side{grid-column:1/-1;max-height:340px}}",
  "@container wbvi (max-width:760px){.wbvi-body{grid-template-columns:minmax(0,1fr)}.wbvi-pane.side{max-height:none}}",
  // 窄档（粗指针或可用宽度 < 760）改「屏 + 面板栈」：插件列表是一屏，点进去是全屏面板，
  // 返回/右滑退出都由共享面板栈负责，页面自己不再维护一套开关状态。
  ".wbvi.is-compact{overflow:hidden}",
  ".wbvi-list{display:flex;flex-direction:column;gap:8px;padding:2px;overflow:auto;min-height:0;flex:1}",
  ".wbvi-card{display:flex;flex-direction:column;gap:6px;border:1px solid var(--wb-line);border-radius:12px;background:var(--wb-card);padding:12px;text-align:left;color:var(--wb-text);cursor:pointer}",
  ".wbvi-card:active{background:var(--wb-surface)}",
  ".wbvi-card-h{display:flex;align-items:center;gap:8px;font-size:14px;font-weight:600}",
  ".wbvi-card-m{display:flex;flex-wrap:wrap;gap:6px;font-size:11px;color:var(--wb-muted)}",
  ".wbvi-screen{display:flex;flex-direction:column;gap:10px;min-height:0;flex:1;padding:10px;overflow:auto}",
  ".wbvi-screen-h{display:flex;align-items:center;gap:8px;font-size:14px;font-weight:600}",
  ".wbvi-back{border:1px solid var(--wb-line);background:var(--wb-surface);color:var(--wb-text);border-radius:8px;min-height:var(--wb-ctl-h-md,32px);min-width:var(--wb-ctl-h-md,32px);display:inline-flex;align-items:center;justify-content:center;cursor:pointer}",
  ".wbvi.is-compact .wbvi-pane{border:0;background:transparent;overflow:visible;min-height:0}",
  ".wbvi.is-compact .wbvi-pane-h{display:none}",
  ".wbvi.is-compact .wbvi-pane-b{overflow:visible;padding:0}",
  ".wbvi.is-compact .wbvi-table{font-size:12px}",
].join("\n");

function label(value) {
  if (!value) return "";
  if (typeof value === "string") return value;
  return value.zh || value.en || "";
}

function severityOf(issue) {
  return issue && issue.severity ? issue.severity : "info";
}

function countBy(issues, severity) {
  return (issues || []).filter(function (item) { return severityOf(item) === severity; }).length;
}

/**
 * 页面组件。
 * deps：`{jsx, React, h, t, lang, head, snapshot, go}`。
 * `snapshot()` 返回 `{domains, addons, slots, contributions, display}`，由宿主外壳提供。
 */
module.exports = function InventoryPage(deps) {
  injectStyles({ id: STYLE_ID, css: STYLE });
  var t = deps.t;
  var lang = deps.lang || "zh";
  var snapshot = deps.snapshot;
  var storeVersion = deps.storeVersion;
  // store 版本变了就重取：插件注册晚于挂载时不能把旧快照缓存住。
  var raw = React.useMemo(function () { return snapshot ? snapshot() : {}; }, [snapshot, storeVersion]);
  var model = React.useMemo(function () { return inventory.buildInventory(Object.assign({ lang: lang }, raw)); }, [raw, lang]);
  var plugins = model.plugins;
  var state = React.useState({ plugin: plugins.length ? plugins[0].key : "", view: "", device: "", tab: "variants", issuesOnly: false });
  var view = state[0];
  var setView = state[1];

  var selectedPlugin = null;
  plugins.forEach(function (plugin) { if (plugin.key === view.plugin) selectedPlugin = plugin; });
  var selectedView = null;
  if (selectedPlugin) {
    selectedPlugin.views.forEach(function (item) { if (item.id === view.view) selectedView = item; });
  }
  var device = null;
  if (view.device) model.devices.forEach(function (item) { if (item.id === view.device) device = item; });
  var fact = device || model.current;
  var issues = inventory.collectIssues(model);
  var shownIssues = view.issuesOnly ? issues.filter(function (item) { return severityOf(item) !== "info"; }) : issues;

  function pick(pluginKey, viewId) {
    setView(Object.assign({}, view, { plugin: pluginKey, view: viewId || "", tab: "variants" }));
  }

  var list = h("div", { className: "wbvi-pane" }, [
    h("div", { className: "wbvi-pane-h", key: "h" }, [h("span", { key: "t" }, t("views_pane_plugins")), h("span", { className: "wbvi-mono", key: "c" }, String(plugins.length))]),
    h("div", { className: "wbvi-pane-b", key: "b" }, plugins.map(function (plugin) {
      var errs = countBy(plugin.issues, "error");
      var warns = countBy(plugin.issues, "warn");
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
        h("span", { className: "wbvi-grow", key: "n" }, plugin.title),
        h("small", { key: "v" }, plugin.views.length + " 视图"),
      ]);
    })),
  ]);

  var middle = null;
  if (selectedPlugin) {
    middle = h("div", { className: "wbvi-pane" }, [
      h("div", { className: "wbvi-pane-h", key: "h" }, [
        h("span", { key: "t" }, pickTitle(selectedPlugin.title, lang) + " · " + (selectedPlugin.enabled ? t("views_enabled") : t("views_disabled"))),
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
            var errs = countBy(item.issues, "error");
            var warns = countBy(item.issues, "warn");
            return h("tr", { key: item.id, className: "wbvi-row", "aria-current": item.id === view.view, onClick: function () { pick(selectedPlugin.key, item.id); } }, [
              h("td", { key: "id" }, h("span", { className: "wbvi-mono" }, item.id)),
              h("td", { key: "t" }, item.title),
              h("td", { key: "n" }, [
                h("span", { className: "wbvi-tag", key: "c" }, String(item.variants.length)),
                item.density ? h("span", { className: "wbvi-tag", key: "d" }, item.density) : null,
              ]),
              h("td", { key: "r" }, item.current ? h("span", { className: "wbvi-mono" }, item.current) : h("span", { className: "wbvi-mono" }, "—")),
              h("td", { key: "i" }, [errs ? h("span", { className: "wbvi-tag err", key: "e" }, String(errs)) : null, warns ? h("span", { className: "wbvi-tag warn", key: "w" }, String(warns)) : null]),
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
          onClick: function () { setView(Object.assign({}, view, { tab: id })); },
        }, t("views_tab_" + id));
      })),
      h("span", { className: "wbvi-mono", key: "s" }, inventory.summaryText(model.totals)),
    ]),
    h("div", { className: "wbvi-pane-b", key: "b", style: { padding: "8px 10px" } }, renderSide()),
  ]);

  function renderSide() {
    if (view.tab === "issues") {
      return [
        h("label", { key: "f", className: "wbvi-field", style: { flexDirection: "row", alignItems: "center", gap: 6, padding: "0 0 6px" } }, [
          h("input", { type: "checkbox", key: "c", checked: view.issuesOnly, onChange: function (event) { setView(Object.assign({}, view, { issuesOnly: event.target.checked })); } }),
          h("span", { key: "l" }, t("views_errors_only")),
        ]),
        shownIssues.length
          ? h("div", { key: "list", style: { display: "flex", flexDirection: "column", gap: 2 } }, shownIssues.map(function (item, index) {
            return h("div", { key: item.code + index, className: "wbvi-issue", title: item.detail || "" }, [
              h("span", { className: "wbvi-tag " + (severityOf(item) === "error" ? "err" : severityOf(item) === "warn" ? "warn" : ""), key: "c" }, item.code),
              h("span", { className: "wbvi-grow", key: "d", style: { whiteSpace: "normal" } }, (pickTitle(item.title, lang) || item.plugin) + "：" + (item.detail || "")),
            ]);
          }))
          : h("div", { key: "empty", className: "wbvi-empty" }, t("views_no_issues")),
      ];
    }
    if (view.tab === "slots") {
      return [
        h("div", { key: "list", style: { display: "flex", flexDirection: "column", gap: 6 } }, model.slots.map(function (slot) {
          var declared = selectedPlugin && (selectedPlugin.slots.indexOf(slot.id) >= 0 || selectedPlugin.slotHosts.indexOf(slot.id) >= 0);
          return h("div", { key: slot.id, className: "wbvi-variant", "data-ok": declared ? "true" : "false" }, [
            h("div", { key: "t", style: { display: "flex", gap: 6, alignItems: "center" } }, [
              h("span", { className: "wbvi-mono", key: "id" }, slot.id),
              h("span", { className: "wbvi-grow", key: "n" }, label(slot.title)),
            ]),
            h("div", { key: "m", className: "wbvi-mono", style: { whiteSpace: "normal" } }, (t("views_slot_hosts") + "：" + (slot.hosts.join("、") || "—"))),
            h("div", { key: "c", className: "wbvi-mono", style: { whiteSpace: "normal" } }, (t("views_slot_contribs") + "：" + (slot.contributions.map(function (item) { return item.addonId + "/" + item.id; }).join("、") || "—"))),
          ]);
        })),
      ];
    }
    if (!selectedView) return h("div", { className: "wbvi-empty" }, t("views_pick_view"));
    if (view.tab === "simulate") return renderSimulator();
    return renderVariants();
  }

  function renderVariants() {
    return [
      h("div", { key: "head", style: { display: "flex", gap: 6, alignItems: "center", paddingBottom: 6 } }, [
        h("span", { key: "t", className: "wbvi-grow", style: { fontWeight: 600 } }, selectedView.id),
        selectedView.current ? h("span", { key: "c", className: "wbvi-tag" }, t("views_current") + " " + selectedView.current) : null,
      ]),
      h("div", { key: "list", style: { display: "flex", flexDirection: "column", gap: 6 } }, selectedView.variants.map(function (variant) {
        return h("div", { key: variant.id, className: "wbvi-variant", "data-hit": String(variant.id === selectedView.current), "data-ok": String(variant.ok) }, [
          h("div", { key: "id", style: { display: "flex", gap: 6, alignItems: "center" } }, [
            h("span", { key: "i", style: { fontWeight: 600 } }, variant.id),
            variant.unsupported ? h("span", { key: "u", className: "wbvi-tag warn" }, t("views_unsupported")) : null,
            h("span", { className: "wbvi-grow", key: "g" }),
            variant.hits.length ? h("span", { key: "h", className: "wbvi-tag", title: variant.hits.join("、") }, variant.hits.length + " 命中") : h("span", { key: "h2", className: "wbvi-tag warn" }, t("views_never_hit")),
          ]),
          h("div", { key: "w", className: "wbvi-mono", style: { whiteSpace: "normal" } }, variant.whenText),
        ]);
      })),
      h("div", { key: "matrix", style: { paddingTop: 10 } }, h("div", { className: "wbvi-mono", style: { paddingBottom: 4 } }, t("views_matrix"))),
      h("div", { key: "mx", className: "wbvi-matrix" }, h("table", null, [
        h("thead", { key: "th" }, h("tr", null, [h("th", { key: "d" }, t("views_col_device")), h("th", { key: "s" }, t("views_col_size")), h("th", { key: "r" }, t("views_col_result"))])),
        h("tbody", { key: "tb" }, model.devices.map(function (item) {
          var resolved = selectedView.raw ? engine.resolveVariant(selectedView.raw, item) : null;
          return h("tr", { key: item.id }, [
            h("td", { key: "d", className: "mono" }, item.label || item.id),
            h("td", { key: "s", className: "mono" }, item.width + "×" + item.height),
            h("td", { key: "r", className: "mono " + (resolved && resolved.id !== "default" ? "hit" : "") }, resolved ? resolved.id : "—"),
          ]);
        })),
      ])),
    ];
  }

  function renderSimulator() {
    var options = [{ id: "", label: t("views_use_current") }].concat(model.devices.map(function (item) { return { id: item.id, label: (item.label || item.id) + " · " + item.width + "×" + item.height }; }));
    var result = inventory.simulateView(selectedView.raw, fact);
    var rows = [
      ["display.width × height", fact ? fact.width + " × " + fact.height : "—"],
      ["orientation", fact ? fact.orientation : "—"],
      ["pointer / hover", fact ? fact.pointer + " / " + String(fact.hover) : "—"],
      ["platform", fact ? fact.platform : "—"],
      [t("views_sim_result"), result.id],
      [t("views_sim_specificity"), String(result.specificity)],
      [t("views_sim_reason"), result.reason],
      [t("views_sim_when"), result.whenText],
    ];
    return [
      h("label", { key: "dev", className: "wbvi-field" }, [
        h("span", { key: "l" }, t("views_sim_device")),
        h(DS.Select, {
          key: "s",
          value: view.device,
          onChange: function (event) { setView(Object.assign({}, view, { device: event.target.value })); },
        }, options.map(function (item) { return h("option", { key: item.id, value: item.id }, item.label); })),
      ]),
      h("div", { key: "rows", style: { display: "flex", flexDirection: "column", gap: 2 } }, rows.map(function (row) {
        return h("div", { key: row[0], style: { display: "flex", gap: 8, fontSize: 12 } }, [
          h("span", { key: "k", style: { color: "var(--wb-muted)", flex: "0 0 46%" } }, row[0]),
          h("span", { key: "v", className: "wbvi-mono", style: { whiteSpace: "normal" } }, row[1]),
        ]);
      })),
      h("div", { key: "note", className: "wbvi-mono", style: { paddingTop: 8, whiteSpace: "normal" } }, t("views_sim_note")),
    ];
  }

  // —— 窄档：屏 + 面板栈 ——
  // 判据直接读宿主下发的描述符（粗指针或可用宽度 < 760），不看容器查询：
  // 容器查询只能改样式，换不了结构，而窄档要的是「一次只显示一屏」。
  var compact = engine.isCompact(model.current);
  var panels = React.useRef(null);
  if (!panels.current) panels.current = PS.createStore();
  // 面板的 render 在 push 时就固定了闭包，标签页切换后要读最新状态，所以走 ref。
  var live = React.useRef(view);
  live.current = view;

  function pluginTitle(key) {
    var hit = null;
    plugins.forEach(function (plugin) { if (plugin.key === key) hit = plugin; });
    return hit ? pickTitle(hit.title, lang) || hit.key : key;
  }

  function openPlugin(key) {
    pick(key, "");
    panels.current.push({ id: "inv-" + key, kind: "full", title: pluginTitle(key), render: renderDetailScreen });
  }

  function renderDetailScreen() {
    var current = live.current;
    var plugin = null;
    plugins.forEach(function (item) { if (item.key === current.plugin) plugin = item; });
    return h("div", { className: "wbvi-screen" }, [
      h("div", { className: "wbvi-screen-h", key: "h" }, [
        h("button", { key: "b", className: "wbvi-back", type: "button", "aria-label": t("views_back"), onClick: function () { panels.current.pop(); } }, "‹"),
        h("span", { key: "t" }, plugin ? (pickTitle(plugin.title, lang) || plugin.key) : current.plugin),
        h("span", { className: "wbvi-grow", key: "g" }),
        plugin && plugin.error ? h("span", { key: "e", className: "wbvi-tag err" }, "error") : null,
      ]),
      h("div", { key: "body", style: { display: "flex", flexDirection: "column", gap: 10 } }, [middle, side]),
    ]);
  }

  function compactBar() {
    return h("div", { className: "wbvi-bar", key: "bar" }, [
      h("span", { className: "wbvi-chip err", key: "e" }, t("views_stat_error") + " " + countBy(issues, "error")),
      h("span", { className: "wbvi-chip warn", key: "w" }, t("views_stat_warn") + " " + countBy(issues, "warn")),
      h("span", { className: "wbvi-chip", key: "p" }, t("views_stat_plugins") + " " + model.totals.plugins),
      h("span", { className: "wbvi-grow", key: "g" }),
      model.current ? h("span", { className: "wbvi-chip", key: "c" }, model.current.width + "×" + model.current.height) : null,
    ]);
  }

  function renderCompact() {
    var current = live.current;
    var plugin = null;
    plugins.forEach(function (item) { if (item.key === current.plugin) plugin = item; });
    return h(PS.PanelHost, { h: h, React: React, store: panels.current },
      h("div", { className: "wbvi-list", "data-wb-layout": "compact" }, plugins.map(function (item) {
        var errors = countBy(item.issues, "error");
        var warns = countBy(item.issues, "warn");
        return h("button", {
          key: item.key,
          type: "button",
          className: "wbvi-card",
          "data-wb-layout": "compact",
          onClick: function () { openPlugin(item.key); },
        }, [
          h("span", { className: "wbvi-card-h", key: "h" }, [
            h("span", { className: "wbvi-dot " + (errors ? "err" : warns ? "warn" : "ok"), key: "d" }),
            h("span", { className: "wbvi-grow", key: "n" }, pickTitle(item.title, lang) || item.key),
          ]),
          h("span", { className: "wbvi-card-m", key: "m" }, [
            h("span", { className: "wbvi-tag", key: "v" }, t("views_stat_views") + " " + item.views.length),
            h("span", { className: "wbvi-tag", key: "vr" }, t("views_stat_variants") + " " + item.views.reduce(function (sum, one) { return sum + one.variants.length; }, 0)),
            errors ? h("span", { key: "e", className: "wbvi-tag err" }, "E " + errors) : null,
            warns ? h("span", { key: "w", className: "wbvi-tag warn" }, "W " + warns) : null,
          ]),
        ]);
      })));
  }

  if (compact) return h("div", { className: "wbvi is-compact" }, [compactBar(), renderCompact()]);

  return h("div", { className: "wbvi", style: { containerType: "inline-size", containerName: "wbvi" } }, [
    h("div", { className: "wbvi-bar", key: "bar" }, [
      h("span", { className: "wbvi-chip err", key: "e" }, t("views_stat_error") + " " + countBy(issues, "error")),
      h("span", { className: "wbvi-chip warn", key: "w" }, t("views_stat_warn") + " " + countBy(issues, "warn")),
      h("span", { className: "wbvi-chip", key: "p" }, t("views_stat_plugins") + " " + model.totals.plugins),
      h("span", { className: "wbvi-chip", key: "v" }, t("views_stat_views") + " " + model.totals.views),
      h("span", { className: "wbvi-chip", key: "n" }, t("views_stat_variants") + " " + model.totals.variants),
      h("span", { className: "wbvi-grow", key: "g" }),
      model.current ? h("span", { className: "wbvi-chip", key: "c" }, t("views_current_device") + " " + model.current.width + "×" + model.current.height) : h("span", { className: "wbvi-chip warn", key: "c2" }, t("views_no_display")),
    ]),
    h("div", { className: "wbvi-body", key: "body" }, [list, middle, side]),
  ]);
};
