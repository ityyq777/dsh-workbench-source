"use strict";
/**
 * 宿主「审计日志」页的状态容器（变体壳之上唯一持有状态的一层）。
 *
 * 为什么取数、筛选草稿与翻页都放在这里：宽档是「六项筛选 + 六列表格」，窄档是「一行筛选入口
 * + 记录卡片流」，两档操作的是同一份查询条件。状态如果跟着壳走，屏宽一变筛选就清零，
 * 翻到第 5 页再旋转回宽档会跳回第 1 页——这正是 08 红线第 6 条禁止的写法。
 *
 * 抽屉（筛选面板、单条记录详情）由容器 push 进面板栈，只在窄/紧凑档暴露入口；
 * 宽档照旧用表格行内展开，不打开抽屉。
 */
var React = require("react");
var h = React.createElement;
var PM = require("../../../../addons/lib/panel-host.cjs");
var HostVariants = require("../../host/host-variants.cjs");
var DS = require("../../../../addons/lib/dropdown-select.cjs");
var Drawer = require("../../../../addons/lib/drawer-sheet.cjs");

/** 页大小白名单：与后端 audit 路由一致，非法值回落 50。 */
var PAGE_SIZES = [20, 50, 100, 200];

function fmtTime(ms) {
  try { return new Date(Number(ms)).toLocaleString(); } catch (e) { return String(ms); }
}

/** 长 JSON 截断：抽屉里要能看到有内容，但不能让一条记录把整屏撑爆。 */
function shortJson(text, limit) {
  if (!text) return "";
  var s = String(text);
  return s.length > (limit || 400) ? s.slice(0, limit || 400) + "…" : s;
}

function HostAuditPage(props) {
  var jsx = props.jsx;
  var react = props.React || React;
  var t = props.t;

  var fst = react.useState({ action: "", actor: "", ok: "", q: "", since: "", until: "" });
  var filters = fst[0]; var setFilters = fst[1];
  var pst = react.useState(1); var page = pst[0]; var setPage = pst[1];
  // 默认页大小来自宿主配置 ui.auditPageSize；页内仍可临时切换。
  var configured = Number(props.preferences && props.preferences["ui.auditPageSize"]);
  var preferred = PAGE_SIZES.indexOf(configured) >= 0 ? configured : 50;
  var zst = react.useState(preferred); var pageSize = zst[0]; var setPageSize = zst[1];
  var dst = react.useState(null); var data = dst[0]; var setData = dst[1];
  var sst = react.useState(null); var stats = sst[0]; var setStats = sst[1];
  var bst = react.useState(false); var busy = bst[0]; var setBusy = bst[1];
  var est = react.useState(""); var err = est[0]; var setErr = est[1];
  var ost = react.useState(null); var openId = ost[0]; var setOpenId = ost[1];
  var panels = react.useRef(null);
  if (!panels.current) panels.current = PM.createStore();

  var latest = react.useRef(0);
  var currentFilters = react.useRef(filters);

  function querystring(p, size, selected) {
    var qs = new URLSearchParams();
    if (selected.action) qs.set("actionPrefix", selected.action);
    if (selected.actor) qs.set("actor", selected.actor);
    if (selected.ok !== "") qs.set("ok", selected.ok);
    if (selected.q) qs.set("q", selected.q);
    if (selected.since) qs.set("since", selected.since);
    if (selected.until) qs.set("until", selected.until);
    qs.set("page", String(p));
    qs.set("pageSize", String(size || pageSize));
    qs.set("stats", "1");
    qs.set("rangeDays", "30");
    return qs.toString();
  }

  function load(p, size, selected) {
    var request = ++latest.current;
    setData(null);
    setOpenId(null);
    setPage(p || page);
    setBusy(true);
    setErr("");
    fetch(require("../../shared/api-base.cjs").API_BASE + "/audit?" + querystring(p || page, size, selected || currentFilters.current))
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (request !== latest.current) return;
        if (!j || j.ok === false) throw new Error((j && j.error) || t("audit_load_failed"));
        setData(j);
        setStats(j.stats || null);
        setPage(j.page || 1);
      })
      .catch(function (e) { if (request === latest.current) setErr(String((e && e.message) || e)); })
      .then(function () { if (request === latest.current) setBusy(false); });
  }
  react.useEffect(function () { load(1); return function () { latest.current++; }; }, []);

  function applyFilters(next) {
    currentFilters.current = next;
    setFilters(next);
    load(1, pageSize, next);
  }
  function field(key, value) { applyFilters(Object.assign({}, currentFilters.current, { [key]: value })); }
  function clearFilters() { applyFilters({ action: "", actor: "", ok: "", q: "", since: "", until: "" }); }
  function search() { load(1); }
  function setSize(n) {
    var size = Math.max(10, Math.min(200, Number(n) || 50));
    setPageSize(size);
    load(1, size);
  }

  var LABELS = { action: "audit_action_prefix", actor: "audit_actor", ok: "audit_ok", q: "audit_q", since: "audit_since", until: "audit_until" };
  var active = Object.keys(filters).filter(function (key) { return filters[key] !== ""; });
  var summary = active.map(function (key) {
    return t(LABELS[key]) + "=" + (key === "ok" ? t(filters.ok === "true" ? "audit_result_ok" : "audit_result_fail") : filters[key]);
  }).join(" · ");
  var records = (data && data.records) || [];
  var total = data ? data.total : 0;
  var totalPages = Math.max(1, Math.ceil(total / pageSize));
  var statsText = stats ? t("audit_stats") + "：" + (t("audit_total") + " " + (stats.total || 0)) + " · " + t("audit_failed") + " " + (stats.failed || 0) : "";

  function recordTitle(record) {
    return record.ok ? t("audit_result_ok") : t("audit_result_fail");
  }

  /* ------------------------------------------------------------ 抽屉内容 */

  function openFilters() {
    panels.current.push({
      id: "audit-filters",
      kind: "bottom",
      title: t("audit_filters"),
      subtitle: active.length ? t("audit_active") + " " + active.length : t("audit_all"),
      height: "large",
      closeAnimation: "none",
      render: function (panel) {
        function labeled(key, control) {
          return jsx.jsxs("label", { className: "wbh-filter-group", children: [
            jsx.jsx("span", { className: "wbh-filter-head", children: t(LABELS[key]) }),
            control,
          ] }, key);
        }
        return Drawer.Sheet(h, {
          className: "wbdrawer-audit",
          // 两个动作常驻底条：筛选表单在窄档要滚，按钮跟着滚走就得滑到底才能提交。
          footer: jsx.jsxs("div", { className: "wbh-filter-actions", children: [
            jsx.jsx("button", { type: "button", className: "wbh-btn", onClick: function () { clearFilters(); }, children: t("audit_clear") }),
            jsx.jsx("button", { type: "button", className: "wbh-btn", "data-primary": "1", onClick: function () { panel.close(); }, children: t("audit_search") }),
          ] }),
        }, [
          jsx.jsxs("div", { className: "wbh-section", children: [
            labeled("action", jsx.jsx("input", { className: "wb-input", placeholder: t("audit_action_prefix"), value: filters.action, onChange: function (e) { field("action", e.target.value); } })),
            labeled("actor", jsx.jsx(DS.Select, { className: "wb-select", "aria-label": t("audit_actor"), value: filters.actor, onChange: function (e) { field("actor", e.target.value); }, children: [
              jsx.jsx("option", { value: "", children: t("audit_all") + " · " + t("audit_actor") }),
              ["agent", "ui", "sync"].map(function (v) { return jsx.jsx("option", { value: v, children: v }, v); }),
            ] })),
            labeled("ok", jsx.jsx(DS.Select, { className: "wb-select", "aria-label": t("audit_ok"), value: filters.ok, onChange: function (e) { field("ok", e.target.value); }, children: [
              jsx.jsx("option", { value: "", children: t("audit_all") + " · " + t("audit_ok") }),
              jsx.jsx("option", { value: "true", children: t("audit_ok_only") }),
              jsx.jsx("option", { value: "false", children: t("audit_fail_only") }),
            ] })),
            labeled("q", jsx.jsx("input", { className: "wb-input", placeholder: t("audit_q"), value: filters.q, onChange: function (e) { field("q", e.target.value); } })),
            labeled("since", jsx.jsx("input", { className: "wb-input", type: "date", value: filters.since, onChange: function (e) { field("since", e.target.value); } })),
            labeled("until", jsx.jsx("input", { className: "wb-input", type: "date", value: filters.until, onChange: function (e) { field("until", e.target.value); } })),
          ] }),
          jsx.jsx("div", { className: "wbh-hint", children: t("audit_reads_hint") + " · " + t("audit_retention") }),
        ]);
      },
    });
  }

  function openRecord(record) {
    panels.current.push({
      id: "audit-record-" + record.id,
      kind: "full",
      title: t("audit_detail"),
      subtitle: record.action,
      closeAnimation: "none",
      render: function () {
        function kv(name, value) {
          return jsx.jsxs("div", { className: "wbh-kv-row", children: [
            jsx.jsx("span", { className: "wbh-kv-name", children: name }),
            jsx.jsx("span", { className: "wbh-kv-value", children: value }),
          ] });
        }
        return Drawer.Sheet(h, { className: "wbdrawer-audit" }, [
          jsx.jsxs("div", { className: "wbh-card", children: [
            kv(t("audit_time"), fmtTime(record.at)),
            kv(t("audit_actor"), record.actor),
            kv(t("audit_action"), record.action),
            kv(t("audit_ok"), recordTitle(record)),
            kv(t("audit_target"), record.target || "—"),
            kv(t("audit_duration"), (record.durationMs || 0) + " ms"),
            kv("id", record.id),
          ] }),
          record.error ? jsx.jsxs("div", { className: "wbh-card", children: [
            jsx.jsx("div", { className: "wbh-card-title", children: t("audit_error") }),
            jsx.jsx("div", { className: "wb-audit-pre", children: record.error }),
          ] }) : null,
          jsx.jsxs("div", { className: "wbh-card", children: [
            jsx.jsx("div", { className: "wbh-card-title", children: t("audit_detail") }),
            jsx.jsx("div", { className: "wb-audit-pre", children: shortJson(record.args, 1200) || "{}" }),
            record.result ? jsx.jsx("div", { className: "wb-audit-pre", children: shortJson(record.result, 1200) }) : null,
          ] }),
        ]);
      },
    });
  }

  var model = {
    filters: filters, active: active, summary: summary, labels: LABELS,
    records: records, total: total, page: page, pageSize: pageSize, totalPages: totalPages,
    busy: busy, err: err, statsText: statsText,
    openId: openId, setOpenId: setOpenId,
    fmtTime: fmtTime, shortJson: shortJson, recordTitle: recordTitle,
    field: field, applyFilters: applyFilters, clearFilters: clearFilters,
    search: search, setSize: setSize, load: load,
    openFilters: openFilters, openRecord: openRecord,
  };

  // 「审计」只是合并页里的一个页签：页头、页签与返回按钮由合并页的壳统一给，这里只画内容。
  var resolved = HostVariants.resolvePanelVariant("audit", props.display);
  var variantId = resolved.id === "default" ? "wide" : resolved.id;
  return h(resolved.component, Object.assign({}, props, {
    React: react, h: h, model: model, panels: panels.current,
    variant: "audit." + variantId,
    variantId: variantId,
    embedded: props.embedded === true,
  }));
}

module.exports = { HostAuditPage: HostAuditPage, fmtTime: fmtTime, shortJson: shortJson, PAGE_SIZES: PAGE_SIZES };
