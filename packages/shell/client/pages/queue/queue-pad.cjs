"use strict";
/**
 * 事件队列平板档壳（≤899px）：保留表格，但只给四列（时间 / 类型 / 状态 / 载荷）。
 *
 * 为什么平板能留表格：834px 下四列一次看全，不需要横滑；宽档的 8–12 列才需要。
 * 筛选、速览、显示设置仍进抽屉，主平面不再出现 chips 带。
 */
var Cards = require("./queue-cards.cjs");
var SP = require("../../../../addons/lib/state-panel.cjs");
var PM = require("../../../../addons/lib/panel-host.cjs");
var QM = require("../../../../addons/lib/quick-menu.cjs");

function queuePad(props) {
  var h = typeof props.h === "function" ? props.h : require("react").createElement;
  var React = props.React;
  var t = props.t;
  var q = props.q;
  var menuState = React.useState(null);
  var menu = menuState[0], setMenu = menuState[1];
  var tab = q.tab;

  var columns = tab === "events"
    ? [t("queue_created"), t("queue_event_type"), t("queue_status"), t("queue_payload")]
    : tab === "deliveries"
      ? [t("queue_created"), t("queue_event_type"), t("queue_status"), t("queue_attempts")]
      : [t("queue_domain"), t("queue_domain_publishes"), t("queue_domain_listens"), t("queue_domain_receives")];

  var list = tab === "domains" ? q.domains : q.rows;
  var body;
  if (q.error) {
    body = h(SP.StatePanel, { h: h, React: React, kind: "error", title: t("host_load_failed"), description: String(q.error), onRetry: q.reload });
  } else if (q.loading && !list.length) {
    body = h(SP.StatePanel, { h: h, React: React, kind: "skeleton" });
  } else if (!list.length) {
    body = h(SP.StatePanel, { h: h, React: React, kind: "empty", title: t("queue_empty"), description: t("queue_empty_hint") });
  } else {
    body = h("div", { className: "wbh-table-wrap" }, h("table", { className: "wbh-table" }, [
      h("thead", { key: "head" }, h("tr", null, columns.map(function (label) {
        return h("th", { key: label }, label);
      }))),
      h("tbody", { key: "body" }, list.map(function (item, index) {
        var key = item.id || item.domain || index;
        var cells;
        if (tab === "events") {
          cells = [q.clockText(item.created_at), item.type || "—", q.statusText(item.status), item.preview || "—"];
        } else if (tab === "deliveries") {
          cells = [q.clockText(item.created_at), item.event_type || item.type || "—", q.statusText(item.status), String(item.attempts || 0)];
        } else {
          var domainTitle = item.title;
          cells = [domainTitle || item.domain || "—", (item.publishes || []).length, (item.listens || []).length, (item.receives || []).length];
        }
        return h("tr", { key: key, onClick: function () { open(item); } }, cells.map(function (value, i) {
          return h("td", { key: i }, String(value));
        }));
      })),
    ]));
  }

  function open(item) {
    if (tab === "events" || tab === "deliveries") q.openPayload(item);
    else q.setNote(t("host_open") + " · " + String(item.domain || ""));
  }

  var filterCount = (q.filter ? 1 : 0) + (q.modeFilter ? 1 : 0);
  var currentTab = Cards.TABS.filter(function (item) { return item[0] === tab; })[0] || Cards.TABS[1];

  return h("div", { className: "wb-root wbh-page wbh-queue wbh-pad", "data-wb-variant": props.variant || "queue.pad" }, [
    h("header", { key: "top", className: "wbh-top" }, [
      h("div", { key: "text", className: "wbh-top-text" }, [
        h("div", { key: "title", className: "wbh-top-title" }, t(currentTab[1])),
        h("div", { key: "sub", className: "wbh-top-sub" }, q.stats.queued + " / " + q.stats.pending + " / " + q.stats.dead + " · " + q.clockText(q.updatedAt)),
      ]),
      h("div", { key: "actions", className: "wbh-top-actions" }, [
        h("button", { key: "refresh", type: "button", className: "wbh-icon-btn", "aria-label": t("queue_refresh"), onClick: q.reload }, "↻"),
        h("button", { key: "filter", type: "button", className: "wbh-chip-btn" + (filterCount ? " on" : ""), onClick: function () { Cards.openFilters(q, t, h); } }, t("host_filter") + (filterCount ? " · " + filterCount : "")),
        h("button", { key: "more", type: "button", className: "wbh-icon-btn", "aria-label": t("host_more"), onClick: function (event) {
          var point = event && event.touches && event.touches[0] ? event.touches[0] : event;
          setMenu({ x: (point && point.clientX) || 0, y: (point && point.clientY) || 0 });
        } }, "⋯"),
      ]),
    ]),
    h("div", { key: "main", className: "wbh-main" }, body),
    menu
      ? h(QM.QuickMenu, {
        key: "menu", h: h, React: React, x: menu.x, y: menu.y,
        items: Cards.TABS.filter(function (item) { return item[0] !== tab; }).map(function (item) {
          return { key: item[0], label: t(item[1]), onSelect: function () { q.setTab(item[0]); } };
        }).concat([{ key: "cleanup", label: t("queue_cleanup"), confirm: true, onSelect: q.cleanup }]),
        onClose: function () { setMenu(null); },
      })
      : null,
    h(PM.PanelHost, { key: "panels", h: h, React: React, store: q.panels }),
    q.note ? h("div", { key: "note", className: "wbh-note" }, q.note) : null,
  ]);
}

module.exports = { queuePad: queuePad };
