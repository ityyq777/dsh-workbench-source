"use strict";
/**
 * 事件队列「卡流式」壳的公共实现：窄档（≤519）与紧凑档（≤759）、矮屏档共用。
 *
 * 为什么是工厂：三档只差列数与是否显示速览，卡里放什么字段、点卡开哪个抽屉、
 * 筛选怎么计数必须一致；复制三份以后「同一条事件」在两档里会长得不一样。
 * 三个入口文件仍各自返回独立组件，变体表要求 component 互不相同。
 *
 * 窄档不画 chips 带：页签文字就是标题，切换进「⋯」；筛选进 bottom 抽屉，
 * 主平面只有「筛选 · N」一个入口。
 */
var Parts = require("../../host/host-data-parts.cjs");
var PM = require("../../../../addons/lib/panel-host.cjs");
var QM = require("../../../../addons/lib/quick-menu.cjs");
var SB = require("../../../../addons/lib/sticky-bar.cjs");
var SP = require("../../../../addons/lib/state-panel.cjs");
var backIcon = require("lucide-react/icons/arrow-left").default;

var TABS = [
  ["domains", "queue_tab_domains"],
  ["events", "queue_tab_events"],
  ["deliveries", "queue_tab_deliveries"],
  ["subscriptions", "queue_tab_subscriptions"],
];

/** 状态徽标：颜色只用 token，tone 由状态决定。 */
function badge(h, text, tone) {
  return h("span", { className: "wbh-badge", "data-tone": tone || null }, text);
}

function toneOf(status) {
  if (status === "dead") return "danger";
  if (status === "done") return "ok";
  if (status === "queued" || status === "pending" || status === "running") return "warn";
  return null;
}

/** 筛选抽屉：页签决定有哪几组（状态 / 投递方式），单选即生效并立即关抽屉。 */
function openFilters(q, t, h) {
  q.panels.push({
    id: "queue-filters",
    kind: "bottom",
    title: t("host_filter"),
    render: function (panel) {
      var statuses = q.tab === "events" ? ["queued", "done", "dead"] : q.tab === "deliveries" ? ["pending", "running", "done", "dead"] : [];
      var modes = q.tab === "events" || q.tab === "deliveries" ? ["", "broadcast", "targeted"] : [];
      return h("div", { className: "wbh-filter-sheet" }, [
        statuses.length ? h("section", { key: "status", className: "wbh-filter-group" }, [
          h("div", { key: "head", className: "wbh-filter-head" }, t("queue_status")),
          h("div", { key: "rows" }, [""].concat(statuses).map(function (status) {
            return h("label", { key: status || "all", className: "wbh-filter-row" }, [
              h("input", {
                key: "r", type: "radio", name: "queue-status", checked: q.filter === status,
                onChange: function () { q.setFilter(status); q.setPage(1); panel.close(); },
              }),
              h("span", { key: "l" }, status ? q.statusText(status) : t("queue_all_status")),
            ]);
          })),
        ]) : null,
        modes.length ? h("section", { key: "modes", className: "wbh-filter-group" }, [
          h("div", { key: "head", className: "wbh-filter-head" }, t("queue_mode")),
          h("div", { key: "rows" }, modes.map(function (mode) {
            return h("label", { key: mode || "all", className: "wbh-filter-row" }, [
              h("input", {
                key: "r", type: "radio", name: "queue-mode", checked: q.modeFilter === mode,
                onChange: function () { q.setModeFilter(mode); q.setPage(1); panel.close(); },
              }),
              h("span", { key: "l" }, mode === "" ? t("queue_all_modes") : mode === "broadcast" ? t("queue_mode_broadcast") : t("queue_mode_targeted")),
            ]);
          })),
        ]) : null,
      ]);
    },
  });
}

function createQueueCards(config) {
  var cfg = config || {};

  function QueueCards(props) {
    var h = typeof props.h === "function" ? props.h : require("react").createElement;
    var React = props.React;
    var t = props.t;
    var q = props.q;
    var menuState = React.useState(null);
    var menu = menuState[0], setMenu = menuState[1];

    function openPageMenu(event) {
      var point = event && event.touches && event.touches[0] ? event.touches[0] : event;
      setMenu({ x: (point && point.clientX) || 0, y: (point && point.clientY) || 0 });
    }

    function copyId(id) {
      require("../../../../addons/lib/clipboard.cjs").copyText(String(id)).then(function (ok) {
        q.setNote(ok ? t("host_copied") : t("host_copy_failed"));
      });
    }

    function openDetail(title, rows) {
      q.panels.push({
        id: "detail:" + title,
        kind: "bottom",
        title: title,
        render: function () {
          return h("div", { className: "wbh-pad" }, rows.map(function (row) {
            return h("div", { key: row.key, className: "wbh-kv-row" }, [
              h("span", { key: "n", className: "wbh-kv-name" }, row.name),
              h("span", { key: "v", className: "wbh-kv-value" }, row.value),
            ]);
          }));
        },
      });
    }

    function cardOf(item, index) {
      var title;
      var meta = [];
      var onOpen;
      var more = [];
      if (q.tab === "events") {
        title = item.type || t("queue_tab_events");
        meta.push(badge(h, q.statusText(item.status), toneOf(item.status)));
        meta.push(q.agoText(item.created_at));
        onOpen = function () { q.openPayload(item); };
        more.push({ key: "payload", label: t("queue_payload"), onSelect: function () { q.openPayload(item); } });
      } else if (q.tab === "deliveries") {
        title = item.event_type || item.type || t("queue_tab_deliveries");
        meta.push(badge(h, q.statusText(item.status), toneOf(item.status)));
        meta.push((item.attempts || 0) + " " + t("queue_attempts"));
        if (item.next_at) meta.push(q.clockText(item.next_at));
        onOpen = function () { q.openPayload(item); };
        more.push({ key: "payload", label: t("queue_payload"), onSelect: function () { q.openPayload(item); } });
        more.push({ key: "replay", label: t("queue_replay"), confirm: true, onSelect: function () { q.replay(item); } });
      } else if (q.tab === "domains") {
        var domainTitle = item.title;
        title = domainTitle || item.domain || t("queue_tab_domains");
        meta.push((item.publishes || []).length + " " + t("queue_domain_publishes"));
        meta.push((item.listens || []).length + " " + t("queue_domain_listens"));
        if (item.error) meta.push(badge(h, t("queue_domain_error"), "danger"));
        if (item.host) meta.push(badge(h, t("queue_domain_host"), null));
        onOpen = function () {
          openDetail(title, [
            { key: "pub", name: t("queue_domain_publishes"), value: (item.publishes || []).join(", ") || "—" },
            { key: "lis", name: t("queue_domain_listens"), value: (item.listens || []).join(", ") || "—" },
            { key: "recv", name: t("queue_domain_receives"), value: (item.receives || []).join(", ") || t("queue_no_receive") },
          ]);
        };
      } else {
        title = item.event || item.type || t("queue_tab_subscriptions");
        meta.push(String(item.domain || ""));
        if (item.action) meta.push(String(item.action));
        onOpen = function () {
          openDetail(title, Object.keys(item).map(function (key) {
            return { key: key, name: key, value: Parts.inline(item[key]) };
          }));
        };
      }
      return h("article", { key: (item.id || item.domain || title) + "-" + index, className: "wbh-card wbh-event-card" }, [
        h("div", { key: "head", className: "wbh-card-head" }, [
          h("div", { key: "title", className: "wbh-card-title" }, title),
          h("button", {
            key: "more", type: "button", className: "wbh-icon-btn", "aria-label": t("host_more"),
            onClick: function (event) {
              event.stopPropagation();
              var point = event && event.touches && event.touches[0] ? event.touches[0] : event;
              setMenu({ x: (point && point.clientX) || 0, y: (point && point.clientY) || 0, items: more.concat([{ key: "copy", label: t("host_copy"), onSelect: function () { copyId(item.id || item.domain || title); } }]) });
            },
          }, "⋯"),
        ]),
        h("div", { key: "meta", className: "wbh-badges" }, meta.filter(Boolean)),
        item.last_error ? h("div", { key: "err", className: "wbh-card-sub" }, String(item.last_error)) : null,
        h("button", { key: "open", type: "button", className: "wbh-btn", onClick: onOpen }, t("host_open")),
      ]);
    }

    var cards;
    if (q.tab === "domains") {
      cards = q.domains.map(cardOf);
    } else {
      cards = q.rows.map(cardOf);
    }

    var body;
    if (q.error) {
      body = h(SP.StatePanel, { h: h, React: React, kind: "error", title: t("host_load_failed"), description: String(q.error), onRetry: q.reload });
    } else if (q.loading && !cards.length) {
      body = h(SP.StatePanel, { h: h, React: React, kind: "skeleton" });
    } else if (!cards.length) {
      body = h(SP.StatePanel, { h: h, React: React, kind: "empty", title: t("queue_empty"), description: t("queue_empty_hint") });
    } else {
      body = cards;
    }

    var filterCount = (q.filter ? 1 : 0) + (q.modeFilter ? 1 : 0);
    var currentTab = TABS.filter(function (item) { return item[0] === q.tab; })[0] || TABS[1];

    return h("div", {
      className: "wb-root wbh-page wbh-queue" + (cfg.className ? " " + cfg.className : ""),
      "data-wb-variant": props.variant || "queue.narrow",
    }, [
      h("header", { key: "top", className: "wbh-top" }, [
        // 顶栏四槽的第一槽：宿主页没有关闭面板的 layout API，退出路径就是回首页。
        props.onBack ? h("button", {
          key: "back", type: "button", className: "wbh-icon-btn",
          "aria-label": t("back_home"), title: t("back_home"), onClick: props.onBack,
        }, h(backIcon, { size: 16, strokeWidth: 2, "aria-hidden": "true" })) : null,
        h("div", { key: "text", className: "wbh-top-text" }, [
          h("div", { key: "title", className: "wbh-top-title" }, t(currentTab[1])),
          h("div", { key: "sub", className: "wbh-top-sub" }, (q.stats.queued + q.stats.pending) + " / " + q.stats.dead + " · " + q.clockText(q.updatedAt)),
        ]),
        h("div", { key: "actions", className: "wbh-top-actions" }, [
          h("button", { key: "refresh", type: "button", className: "wbh-icon-btn", "aria-label": t("queue_refresh"), onClick: q.reload }, "↻"),
          h("button", {
            key: "filter", type: "button", className: "wbh-chip-btn" + (filterCount ? " on" : ""), onClick: function () { openFilters(q, t, h); },
          }, t("host_filter") + (filterCount ? " · " + filterCount : "")),
          h("button", { key: "more", type: "button", className: "wbh-icon-btn", "aria-label": t("host_more"), onClick: openPageMenu }, "⋯"),
        ]),
      ]),
      // 三数状态行：运维一眼看健康；速览与指标全进「⋯」。
      h("div", { key: "stats", className: "wbh-badges wbh-queue-stats" }, [
        badge(h, q.stats.queued + " " + t("queue_queued"), q.stats.queued ? "warn" : null),
        badge(h, q.stats.dead + " " + t("queue_dead"), q.stats.dead ? "danger" : "ok"),
        badge(h, q.stats.pending + " " + t("queue_pending"), q.stats.pending ? "warn" : null),
      ]),
      h("div", { key: "main", className: "wbh-main" }, body),
      q.loading && cards.length ? h("div", { key: "loading", className: "wbh-hint" }, t("host_loading")) : null,
      menu
        ? h(QM.QuickMenu, {
          key: "menu", h: h, React: React, x: menu.x, y: menu.y,
          items: menu.items || [
            { key: "refresh", label: t("queue_refresh"), onSelect: q.reload },
            { key: "filter", label: t("host_filter") + (filterCount ? " · " + filterCount : ""), onSelect: function () { openFilters(q, t, h); } },
          ].concat(TABS.filter(function (item) { return item[0] !== q.tab; }).map(function (item) {
            return { key: item[0], label: t(item[1]), onSelect: function () { q.setTab(item[0]); } };
          })).concat([
            { key: "auto", label: (q.auto ? "✓ " : "") + t("host_auto_refresh"), onSelect: function () { q.setAuto(!q.auto); } },
            { key: "cleanup", label: t("queue_cleanup"), confirm: true, onSelect: q.cleanup },
          ]),
          onClose: function () { setMenu(null); },
        })
        : null,
      h(PM.PanelHost, { key: "panels", h: h, React: React, store: q.panels }),
      q.note ? h("div", { key: "note", className: "wbh-note" }, q.note) : null,
    ]);
  }

  return QueueCards;
}

module.exports = { createQueueCards: createQueueCards, openFilters: openFilters, TABS: TABS };
