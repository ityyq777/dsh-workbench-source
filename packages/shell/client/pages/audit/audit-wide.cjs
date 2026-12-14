"use strict";
/**
 * 审计日志页 · 宽档兜底：六项筛选 + 六列表格 + 行内展开。
 *
 * 为什么不在这里做卡片流：桌面一屏能同时看到几十条与六列字段，表格的列对齐本身就是信息；
 * 卡片流是窄档「一次看一条」的形态，宽档照搬反而更难横向比对。这里只读 model，不取数。
 */
var React = require("react");
var DS = require("../../../../addons/lib/dropdown-select.cjs");

function auditWide(props) {
  var jsx = props.jsx;
  var t = props.t;
  var m = props.model;

  function labeled(key, control) {
    return jsx.jsxs("label", { className: "wb-audit-field", children: [
      jsx.jsx("span", { children: t(m.labels[key]) }),
      control,
    ] }, key);
  }

  var filtersCard = jsx.jsxs("div", { className: "wb-card", children: [
    jsx.jsxs("div", { className: "wb-sec", children: [
      jsx.jsx("h3", { children: t("audit_filters") }),
      jsx.jsx("span", { className: "wb-hint", children: m.statsText }),
    ] }),
    jsx.jsxs("form", { className: "wb-audit-filters", onSubmit: function (e) { e.preventDefault(); m.search(); }, children: [
      labeled("action", jsx.jsx("input", { className: "wb-input", placeholder: t("audit_action_prefix"), value: m.filters.action, onChange: function (e) { m.field("action", e.target.value); } })),
      labeled("actor", jsx.jsx(DS.Select, { className: "wb-select", "aria-label": t("audit_actor"), value: m.filters.actor, onChange: function (e) { m.field("actor", e.target.value); }, children: [
        jsx.jsx("option", { value: "", children: t("audit_all") + " · " + t("audit_actor") }),
        ["agent", "ui", "sync"].map(function (v) { return jsx.jsx("option", { value: v, children: v }, v); }),
      ] })),
      labeled("ok", jsx.jsx(DS.Select, { className: "wb-select", "aria-label": t("audit_ok"), value: m.filters.ok, onChange: function (e) { m.field("ok", e.target.value); }, children: [
        jsx.jsx("option", { value: "", children: t("audit_all") + " · " + t("audit_ok") }),
        jsx.jsx("option", { value: "true", children: t("audit_ok_only") }),
        jsx.jsx("option", { value: "false", children: t("audit_fail_only") }),
      ] })),
      labeled("q", jsx.jsx("input", { className: "wb-input", placeholder: t("audit_q"), value: m.filters.q, onChange: function (e) { m.field("q", e.target.value); } })),
      labeled("since", jsx.jsx("input", { className: "wb-input", type: "date", title: t("audit_since"), value: m.filters.since, onChange: function (e) { m.field("since", e.target.value); } })),
      labeled("until", jsx.jsx("input", { className: "wb-input", type: "date", title: t("audit_until"), value: m.filters.until, onChange: function (e) { m.field("until", e.target.value); } })),
      jsx.jsx("button", { className: "wb-btn", type: "submit", disabled: m.busy, children: m.busy ? "…" : t("audit_search") }),
      jsx.jsx("button", { className: "wb-btn ghost", type: "button", disabled: m.busy, onClick: function () { m.load(m.page); }, children: t("audit_refresh") }),
    ] }),
    jsx.jsxs("div", { className: "wb-audit-summary", role: "status", "aria-live": "polite", children: [
      jsx.jsx("span", { children: (m.summary ? t("audit_active") + "：" + m.summary : t("audit_all")) + " · " + (m.busy ? t("audit_loading") : m.err ? t("audit_load_failed") : t("audit_total") + " " + m.total) }),
      m.active.length ? jsx.jsx("button", { type: "button", className: "wb-btn ghost", onClick: m.clearFilters, children: t("audit_clear") }) : null,
    ] }),
    m.err ? jsx.jsx("div", { className: "wb-err", style: { marginTop: 10 }, children: m.err }) : null,
    jsx.jsx("div", { className: "wb-hint", style: { marginTop: 10 }, children: t("audit_reads_hint") + " · " + t("audit_retention") }),
  ] });

  var tableCard = jsx.jsxs("div", { className: "wb-card", children: [
    jsx.jsxs("div", { className: "wb-sec", children: [
      jsx.jsx("h3", { children: t("tab_audit") }),
      jsx.jsx("span", { className: "wb-hint", children: (m.busy ? t("audit_loading") : m.err ? t("audit_load_failed") : t("audit_total") + " " + m.total) + " · " + m.page + " / " + m.totalPages + " " + t("audit_page") }),
    ] }),
    m.records.length
      ? jsx.jsx("div", { style: { overflowX: "auto" }, children: jsx.jsxs("table", { className: "wb-audit-table", children: [
          jsx.jsx("thead", { children: jsx.jsxs("tr", { children: [
            jsx.jsx("th", { children: t("audit_time") }),
            jsx.jsx("th", { children: t("audit_actor") }),
            jsx.jsx("th", { children: t("audit_action") }),
            jsx.jsx("th", { children: t("audit_ok") }),
            jsx.jsx("th", { children: t("audit_target") }),
            jsx.jsx("th", { children: t("audit_duration") }),
          ] }) }),
          jsx.jsx("tbody", { children: m.records.map(function (r) {
            var open = m.openId === r.id;
            return jsx.jsxs(React.Fragment, { children: [
              jsx.jsxs("tr", {
                className: "wb-audit-row", tabIndex: 0, "aria-expanded": open,
                onKeyDown: function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); m.setOpenId(open ? null : r.id); } },
                onClick: function () { m.setOpenId(open ? null : r.id); },
                children: [
                  jsx.jsx("td", { className: "wb-audit-mono", children: m.fmtTime(r.at) }),
                  jsx.jsx("td", { children: jsx.jsx("span", { className: "wb-badge", children: r.actor }) }),
                  jsx.jsx("td", { className: "wb-audit-mono", children: r.action }),
                  jsx.jsx("td", { children: r.ok ? jsx.jsx("span", { className: "wb-audit-ok", children: "✓" }) : jsx.jsx("span", { className: "wb-audit-fail", children: "✗" }) }),
                  jsx.jsx("td", { className: "wb-audit-mono wb-audit-dim", children: r.target || "—" }),
                  jsx.jsx("td", { className: "wb-audit-dim", children: (r.durationMs || 0) + " ms" }),
                ],
              }),
              open ? jsx.jsx("tr", { children: jsx.jsx("td", { colSpan: 6, children: jsx.jsxs("div", { children: [
                r.error ? jsx.jsxs("div", { children: [
                  jsx.jsx("div", { className: "wb-audit-dim", children: t("audit_error") }),
                  jsx.jsx("div", { className: "wb-audit-pre", children: r.error }),
                ] }) : null,
                jsx.jsxs("div", { children: [
                  jsx.jsx("div", { className: "wb-audit-dim", children: t("audit_detail") + " · id=" + r.id }),
                  jsx.jsx("div", { className: "wb-audit-pre", children: m.shortJson(r.args, 1200) || "{}" }),
                  r.result ? jsx.jsx("div", { className: "wb-audit-pre", children: m.shortJson(r.result, 1200) }) : null,
                ] }),
              ] }) }) }) : null,
            ] }, r.id);
          }) }),
        ] }) })
      : jsx.jsxs("div", { className: "wb-msg", children: [
          m.busy ? t("audit_loading") : m.err ? t("audit_load_failed") : t("audit_empty"),
          !m.busy && !m.err && m.active.length ? jsx.jsx("button", { className: "wb-btn ghost", onClick: m.clearFilters, children: t("audit_clear") }) : null,
        ] }),
    jsx.jsxs("div", { className: "wb-audit-pager", children: [
      jsx.jsx("button", { className: "wb-btn ghost", disabled: m.busy || m.page <= 1, onClick: function () { m.load(m.page - 1); }, children: t("audit_prev") }),
      jsx.jsx("button", { className: "wb-btn ghost", disabled: m.busy || m.page >= m.totalPages, onClick: function () { m.load(m.page + 1); }, children: t("audit_next") }),
      jsx.jsx(DS.Select, { className: "wb-select", "aria-label": t("audit_page_size"), value: String(m.pageSize), onChange: function (e) { m.setSize(e.target.value); }, children: PAGES().map(function (n) { return jsx.jsx("option", { value: String(n), children: n + " / " + t("audit_page") }, n); }) }),
    ] }),
  ] });

  // 嵌在合并页的「审计」页签里时：页头与页签由合并页的壳统一给，这里只画筛选卡与表格卡。
  if (props.embedded) {
    return jsx.jsx("div", {
      className: "wb-action-panel",
      "data-wb-variant": props.variant || "audit.wide",
      children: jsx.jsxs("div", { className: "wb-stack", children: [filtersCard, tableCard] }),
    });
  }

  return jsx.jsxs("div", {
    className: "wb-root",
    "data-wb-variant": props.variant || "audit.wide",
    children: [jsx.jsxs("div", { className: "wb-inner wb-wide", children: [
      props.head(t("tab_audit"), t("audit_desc")),
      jsx.jsxs("div", { className: "wb-stack", children: [filtersCard, tableCard] }),
    ] })],
  });
}

function PAGES() { return [20, 50, 100, 200]; }

module.exports = { auditWide: auditWide };
