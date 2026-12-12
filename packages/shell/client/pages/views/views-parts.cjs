"use strict";
/**
 * 视图总览各档壳共用的纯渲染片段与聚合helper。
 *
 * 为什么单独一层：三栏（宽）、两栏（pad）、单列（窄/紧凑）只是容器不同，
 * 「有哪些域、某个视图当前命中什么、变体怎么列、模拟器算什么」必须只有一份实现，
 * 否则三档会慢慢给出不同结论，而这个页面本身就是用来对齐结论的诊断页。
 */
var engine = require("../../../../addons/lib/display-variants.cjs");
var StatePanel = require("../../../../addons/lib/state-panel.cjs");

function severityOf(issue) {
  return issue && issue.severity ? issue.severity : "info";
}

function countBy(issues, severity) {
  return (issues || []).filter(function (item) { return severityOf(item) === severity; }).length;
}

function label(value) {
  if (!value) return "";
  if (typeof value === "string") return value;
  return value.zh || value.en || "";
}

function pluginTitle(plugin, lang, pickTitle) {
  return pickTitle(plugin.title, lang) || plugin.key;
}

/** 按域聚合：域标题 + 视图数 + 错误/警告计数，同一个域的插件排在一起。 */
function domainGroups(model, lang, pickTitle) {
  var order = [];
  var byKey = {};
  (model.plugins || []).forEach(function (plugin) {
    var key = plugin.domainId || "unknown";
    var group = byKey[key];
    if (!group) {
      group = { key: key, title: key, plugins: [], views: 0, errors: 0, warns: 0 };
      byKey[key] = group;
      order.push(group);
    }
    group.plugins.push(plugin);
    group.views += plugin.views.length;
    group.errors += countBy(plugin.issues, "error");
    group.warns += countBy(plugin.issues, "warn");
  });
  return order.map(function (group) {
    return {
      key: group.key,
      title: group.title,
      count: group.views,
      errors: group.errors,
      warns: group.warns,
      rows: rowsOf(group.plugins, lang, pickTitle),
    };
  });
}

/** 把插件里的视图摊平成行；行是窄档的唯一信息单位，宽档表格也从这里取数。 */
function rowsOf(plugins, lang, pickTitle) {
  var rows = [];
  (plugins || []).forEach(function (plugin) {
    plugin.views.forEach(function (view) {
      rows.push({
        key: plugin.key + "/" + view.id,
        id: view.id,
        title: label(view.title),
        // 宿主内置页的行要单独显示名称与图标：它们的 id 是路由名（home），名称才是「首页」。
        builtin: !!view.builtin,
        icon: view.icon || "",
        pluginKey: plugin.key,
        pluginTitle: pluginTitle(plugin, lang, pickTitle),
        variants: view.variants.length,
        density: view.density || "",
        current: view.current || "",
        errors: countBy(view.issues, "error") + countBy(plugin.issues, "error"),
        warns: countBy(view.issues, "warn") + countBy(plugin.issues, "warn"),
        raw: view,
      });
    });
  });
  return rows;
}

function matchesQuery(row, query, issuesOnly) {
  if (issuesOnly && !row.errors && !row.warns) return false;
  if (!query) return true;
  var q = String(query).toLowerCase();
  // row.title 已由 buildInventory 归一成字符串；先取出再拼接，避免把可能的本地化对象直接塞进文案。
  var titlePart = row.title;
  return (row.id + " " + titlePart + " " + row.pluginTitle + " " + row.current).toLowerCase().indexOf(q) >= 0;
}

/**
 * 宿主内置页的图标：名字来自 `host-variants.cjs` 的 `icon` 字段，组件由 `host-icons.cjs`
 * 按路由 id 提供。取不到就返回 null（不画兜底字符）——图标表少一项应当在测试里暴露，而不是糊一个首字母。
 */
function iconNode(h, name, className) {
  if (!name) return null;
  var icons = require("../../host/host-icons.cjs");
  var Icon = icons.hostIcon(name);
  if (!Icon) return null;
  return h(Icon, { className: className || "wbvi-ico", size: 13, "aria-hidden": "true" });
}

/**
 * 变体 id → 页面显示文本。普通插件就是变体 id；宿主页统一补成 `<pageId>.<变体>`，
 * 与宿主 PageHost 写进 `data-wb-variant` 的值逐字相同（兜底宽档是 `<pageId>.wide`）。
 */
function variantLabel(view, id) {
  if (!view || !view.builtin) return id;
  return view.pageId + "." + (id === "default" ? "wide" : id);
}

function preview(value, max) {
  var text = String(value === undefined || value === null ? "" : value);
  if (text.length <= max) return text;
  return text.slice(0, Math.max(1, max - 1)) + "…";
}

function issuesList(h, deps) {
  var issues = deps.issues || [];
  // 空态用共享 state-panel：与页面其余空态同一套标题/说明/动作，不再是一行灰字。
  if (!issues.length) {
    return require("../home/home-parts.cjs").emptyState(h, deps.React || require("react"), StatePanel, {
      lang: deps.lang,
      title: deps.t("views_no_issues"),
      description: deps.t("views_no_issues_desc"),
    });
  }
  return h("div", { className: "wbh-panel-stack" }, issues.map(function (item, index) {
    var tone = severityOf(item) === "error" ? "danger" : severityOf(item) === "warn" ? "warn" : "";
    return h("div", { key: (item.code || "issue") + index, className: "wbvi-issue", title: item.detail || "" }, [
      h("span", { key: "c", className: "wbh-badge", "data-tone": tone }, item.code || "info"),
      h("span", { key: "d", className: "wbvi-grow wbvi-wrap" },
        (deps.pickTitle(item.title, deps.lang) || item.plugin || "") + "：" + (item.detail || "")),
    ]);
  }));
}

/** 变体清单：命中项高亮，设备矩阵改行列表（窄档不渲染 table）。 */
function variantsList(h, deps) {
  var view = deps.view;
  var nodes = [
    h("div", { key: "head", className: "wbh-panel-stack" }, [
      h("div", { key: "id", className: "wbvi-mono" }, view.id),
      h("div", { key: "cur", className: "wbvi-mono" }, deps.t("views_current") + " " + (view.current || "—")),
    ]),
  ];
  nodes.push(h("div", { key: "list", className: "wbh-panel-stack" }, view.variants.map(function (variant, index) {
    return h("div", {
      key: variant.id + index,
      className: "wbvi-variant",
      "data-hit": String(variant.id === (view.currentRaw || view.current)),
      "data-ok": String(variant.ok),
    }, [
      h("div", { key: "h", className: "wbvi-variant-h" }, [
        h("span", { key: "i", className: "wbvi-strong" }, variant.id),
        variant.unsupported ? h("span", { key: "u", className: "wbvi-tag warn" }, deps.t("views_unsupported")) : null,
        h("span", { key: "g", className: "wbvi-grow" }),
        variant.hits && variant.hits.length
          ? h("span", { key: "hit", className: "wbvi-tag", title: variant.hits.join("、") }, variant.hits.length + " " + deps.t("views_hits"))
          : h("span", { key: "never", className: "wbvi-tag warn" }, deps.t("views_never_hit")),
      ]),
      h("div", { key: "w", className: "wbvi-mono wbvi-wrap", title: variant.whenText }, preview(variant.whenText, 80)),
    ]);
  })));
  nodes.push(h("div", { key: "matrix-title", className: "wbvi-note" }, deps.t("views_matrix")));
  if (deps.matrix === "table") {
    // 宽档仍用紧凑表格：一屏能同时看到十种设备的命中结果，行列表会把高度翻几倍。
    nodes.push(h("div", { key: "matrix", className: "wbvi-matrix" }, h("table", null, [
      h("thead", { key: "th" }, h("tr", null, [
        h("th", { key: "d" }, deps.t("views_col_device")),
        h("th", { key: "s" }, deps.t("views_col_size")),
        h("th", { key: "r" }, deps.t("views_col_result")),
      ])),
      h("tbody", { key: "tb" }, (deps.devices || []).map(function (device) {
        var resolved = view.raw ? engine.resolveVariant(view.raw, device) : null;
        return h("tr", { key: device.id }, [
          h("td", { key: "d", className: "mono" }, device.label || device.id),
          h("td", { key: "s", className: "mono" }, device.width + "×" + device.height),
          h("td", { key: "r", className: "mono " + (resolved && (resolved.id !== "default" || view.builtin) ? "hit" : "") }, resolved ? variantLabel(view, resolved.id) : "—"),
        ]);
      })),
    ])));
    return nodes;
  }
  nodes.push(h("div", { key: "matrix", className: "wbvi-matrix" }, (deps.devices || []).map(function (device) {
    var resolved = view.raw ? engine.resolveVariant(view.raw, device) : null;
    var hit = resolved && (resolved.id !== "default" || view.builtin);
    return h("div", { key: device.id, className: "wbvi-hit", "data-hit": String(!!hit) }, [
      h("span", { key: "d", className: "wbvi-hit-name" }, (device.label || device.id) + " · " + device.width + "×" + device.height),
      h("span", { key: "r", className: "wbvi-mono" }, resolved ? variantLabel(view, resolved.id) : "—"),
    ]);
  })));
  return nodes;
}

function simulator(h, deps) {
  var view = deps.view;
  var fact = deps.fact;
  var result = view.raw ? require("./views-inventory.cjs").simulateView(view, fact) : { id: "—", specificity: 0, reason: "no-view", whenText: "—" };
  var options = [{ id: "", label: deps.t("views_use_current") }].concat((deps.devices || []).map(function (item) {
    return { id: item.id, label: (item.label || item.id) + " · " + item.width + "×" + item.height };
  }));
  var rows = [
    ["display.width × height", fact ? fact.width + " × " + fact.height : "—"],
    ["orientation", fact ? fact.orientation : "—"],
    ["pointer / hover", fact ? fact.pointer + " / " + String(fact.hover) : "—"],
    ["platform", fact ? fact.platform : "—"],
    [deps.t("views_sim_result"), result.id],
    [deps.t("views_sim_specificity"), String(result.specificity)],
    [deps.t("views_sim_reason"), result.reason],
    [deps.t("views_sim_when"), result.whenText],
  ];
  return [
    h("label", { key: "dev", className: "wbvi-field" }, [
      h("span", { key: "l" }, deps.t("views_sim_device")),
      h(deps.Select, {
        key: "s",
        value: deps.device,
        onChange: function (event) { deps.onDevice(event.target.value); },
      }, options.map(function (item) { return h("option", { key: item.id, value: item.id }, item.label); })),
    ]),
    h("div", { key: "rows", className: "wbh-panel-stack" }, rows.map(function (row) {
      return h("div", { key: row[0], className: "wbvi-kv" }, [
        h("span", { key: "k", className: "wbvi-kv-k" }, row[0]),
        h("span", { key: "v", className: "wbvi-kv-v wbvi-mono wbvi-wrap" }, row[1]),
      ]);
    })),
    h("div", { key: "note", className: "wbvi-note" }, deps.t("views_sim_note")),
  ];
}

function slotsList(h, deps) {
  return h("div", { className: "wbh-panel-stack" }, (deps.model.slots || []).map(function (slot) {
    var plugin = deps.plugin;
    var declared = plugin && (plugin.slots.indexOf(slot.id) >= 0 || plugin.slotHosts.indexOf(slot.id) >= 0);
    return h("div", { key: slot.id, className: "wbvi-variant", "data-ok": String(!!declared) }, [
      h("div", { key: "t", className: "wbvi-variant-h" }, [
        h("span", { key: "id", className: "wbvi-mono" }, slot.id),
        h("span", { key: "n", className: "wbvi-grow" }, label(slot.title)),
      ]),
      h("div", { key: "h", className: "wbvi-mono wbvi-wrap" }, deps.t("views_slot_hosts") + "：" + (slot.hosts.join("、") || "—")),
      h("div", { key: "c", className: "wbvi-mono wbvi-wrap" }, deps.t("views_slot_contribs") + "：" + (slot.contributions.map(function (item) { return item.addonId + "/" + item.id; }).join("、") || "—")),
    ]);
  }));
}

/**
 * 视图的「路径」：buildInventory 目前不带 path 字段。
 * 这里如实返回缺字段，不拼接一个看起来像路径的假值——复制菜单会据此禁用并提示。
 */
function pathOf() {
  return { ok: false, reason: "missing-path-field" };
}

module.exports = {
  severityOf: severityOf,
  countBy: countBy,
  label: label,
  pluginTitle: pluginTitle,
  iconNode: iconNode,
  variantLabel: variantLabel,
  domainGroups: domainGroups,
  rowsOf: rowsOf,
  matchesQuery: matchesQuery,
  issuesList: issuesList,
  variantsList: variantsList,
  simulator: simulator,
  slotsList: slotsList,
  pathOf: pathOf,
};
