"use strict";
/**
 * 审计日志页的卡片流壳：紧凑档（≤759）与窄档（≤519）共用。
 *
 * 窄档不画表格：六列在 390 宽里必然横滚，横滚会把「结果」和「耗时」推到屏幕外，
 * 这条记录到底成没成功反而看不见。主平面改成「一卡一条记录」——时间、action、
 * 成功/失败徽标在第一眼，actor 与 target 作副行；六个字段与 args/result/error
 * 全在点开后的 full 抽屉里（11 §4：全字段在抽屉里读、在这里裁决）。
 *
 * 筛选六项不进主平面（11 §3：筛选属于二级信息），收进底部抽屉；入口在顶栏，
 * 带已选条数，点一次开、面板内再点一次应用，两次以内回到列表。
 */
var PM = require("../../../../addons/lib/panel-host.cjs");
var SP = require("../../../../addons/lib/state-panel.cjs");
var SB = require("../../../../addons/lib/sticky-bar.cjs");
var DS = require("../../../../addons/lib/dropdown-select.cjs");
var backIcon = require("lucide-react/icons/arrow-left").default;

function createAuditCards(config) {
  var cfg = config || {};

  function AuditCards(props) {
    var jsx = props.jsx;
    var React = props.React;
    var t = props.t;
    var m = props.model;
    var h = typeof props.h === "function" ? props.h : React.createElement;
    var lang = props.lang === "en" ? "en" : "zh";

    /** 一条记录卡：整卡是按钮，点开进 full 抽屉看全字段。 */
    function recordCard(record) {
      var badge = jsx.jsx("span", {
        key: "badge", className: "wbh-badge",
        "data-tone": record.ok ? "ok" : "danger",
        children: record.ok ? t("audit_result_ok") : t("audit_result_fail"),
      });
      var sub = [m.fmtTime(record.at), record.actor, record.target || t("audit_no_target")].filter(Boolean).join(" · ");
      return jsx.jsxs("button", {
        key: record.id, type: "button", className: "wbh-row wbh-audit-card",
        "data-ok": record.ok ? "1" : "0", "data-audit-id": record.id,
        onClick: function () { m.openRecord(record); },
        children: [
          jsx.jsxs("span", { key: "main", className: "wbh-row-main", children: [
            jsx.jsx("span", { key: "title", className: "wbh-row-title", children: record.action }),
            jsx.jsx("span", { key: "sub", className: "wbh-row-sub", children: sub }),
          ] }),
          badge,
          jsx.jsx("span", { key: "arr", className: "wbh-arr", "aria-hidden": "true", children: "›" }),
        ],
      });
    }

    var list;
    if (m.err) {
      list = jsx.jsx(SP.StatePanel, {
        h: h, React: React, kind: "error", lang: lang,
        title: t("audit_load_failed"), description: m.err,
        onRetry: function () { m.load(m.page); },
        retryLabel: t("audit_refresh"),
      });
    } else if (m.busy && !m.records.length) {
      list = jsx.jsx(SP.StatePanel, { h: h, React: React, kind: "skeleton", lang: lang, title: t("audit_loading") });
    } else if (!m.records.length) {
      list = jsx.jsx(SP.StatePanel, {
        h: h, React: React, kind: "empty", lang: lang,
        title: t("audit_empty"), description: m.active.length ? m.summary : t("audit_empty_hint"),
        onAction: m.active.length ? m.clearFilters : null, actionLabel: t("audit_clear"),
      });
    } else {
      list = jsx.jsx("div", { className: "wbh-section", children: m.records.map(recordCard) });
    }

    var pager = jsx.jsxs("div", { className: "wbh-section wbh-audit-pager", children: [
      jsx.jsx("button", {
        key: "prev", type: "button", className: "wbh-btn",
        disabled: m.busy || m.page <= 1,
        onClick: function () { m.load(m.page - 1); },
        children: t("audit_prev"),
      }),
      jsx.jsx("span", { key: "pos", className: "wbh-hint", role: "status", "aria-live": "polite",
        children: (m.busy ? t("audit_loading") : t("audit_total") + " " + m.total) + " · " + m.page + " / " + m.totalPages }),
      jsx.jsx("button", {
        key: "next", type: "button", className: "wbh-btn",
        disabled: m.busy || m.page >= m.totalPages,
        onClick: function () { m.load(m.page + 1); },
        children: t("audit_next"),
      }),
      jsx.jsx(DS.Select, {
        key: "size", className: "wbh-input", "aria-label": t("audit_page_size"),
        value: String(m.pageSize), onChange: function (e) { m.setSize(e.target.value); },
        children: [20, 50, 100, 200].map(function (n) {
          return jsx.jsx("option", { value: String(n), children: n + " / " + t("audit_page") }, n);
        }),
      }),
    ] });

    var main = jsx.jsx("div", {
      key: "main", className: "wbh-main", style: SB.spacerStyle(),
      children: jsx.jsxs(jsx.Fragment, { children: [list, pager] }),
    });
    var bar = jsx.jsx(SB.StickyBar, {
      key: "bar", h: h, React: React, maxVisible: 2,
      actions: [
        { key: "filters", label: m.active.length ? t("audit_filters") + " · " + m.active.length : t("audit_filters"), primary: true, onClick: m.openFilters, dataAction: "audit-open-filters" },
        { key: "refresh", label: t("audit_refresh"), onClick: function () { m.load(m.page); }, dataAction: "audit-refresh" },
      ],
    });
    var panelStack = jsx.jsx(PM.PanelHost, { key: "panels", h: h, React: React, store: props.panels });
    // 嵌在合并页的「审计」页签里时：页头、页签与返回按钮由合并页的壳统一给，
    // 这里不再画第二层 .wb-root / .wbh-top，筛选与刷新入口由贴底条承担。
    if (props.embedded) {
      return jsx.jsxs(jsx.Fragment, { children: [main, bar, panelStack] });
    }

    return jsx.jsxs("div", {
      className: "wb-root wbh-page wbh-audit" + (cfg.className ? " " + cfg.className : ""),
      "data-wb-variant": props.variant || "audit.narrow",
      children: [
        jsx.jsxs("header", { key: "top", className: "wbh-top", children: [
          props.onBack ? jsx.jsx("button", {
            key: "back", type: "button", className: "wbh-icon-btn",
            "aria-label": t("back_home"), title: t("back_home"), onClick: props.onBack,
            // jsx.jsx 的第三参是 key：图标必须写进 children，否则按钮渲染成空方块。
            children: jsx.jsx(backIcon, { size: 16, strokeWidth: 2, "aria-hidden": "true" }),
          }) : null,
          jsx.jsxs("div", { key: "text", className: "wbh-top-text", children: [
            jsx.jsx("div", { key: "title", className: "wbh-top-title", children: t("tab_audit") }),
            jsx.jsx("div", { key: "sub", className: "wbh-top-sub", children: m.active.length ? m.summary : t("audit_all") }),
          ] }),
          jsx.jsxs("div", { key: "actions", className: "wbh-top-actions", children: [
            jsx.jsx("button", {
              key: "filters", type: "button", className: "wbh-icon-btn",
              "aria-label": t("audit_filters"), title: t("audit_filters"),
              "data-wb-action": "audit-open-filters", "aria-expanded": false,
              onClick: m.openFilters,
              children: m.active.length ? String(m.active.length) : "☰",
            }),
            jsx.jsx("button", {
              key: "refresh", type: "button", className: "wbh-icon-btn",
              "aria-label": t("audit_refresh"), title: t("audit_refresh"),
              onClick: function () { m.load(m.page); }, children: "↻",
            }),
          ] }),
        ] }),
        main,
        bar,
        panelStack,
      ],
    });
  }

  return AuditCards;
}

module.exports = { createAuditCards: createAuditCards };
