"use strict";
/**
 * 事件队列页的状态容器（变体壳之上唯一持有状态与取数的一层）。
 *
 * 为什么单独拆出来：窄档、紧凑档、平板档、矮屏档共用同一份「当前页签、状态筛选、
 * 投递方式、页码、自动刷新、载荷抽屉」。如果四个壳各取一次数，切形态就会同时打四份
 * 请求，而且用户刚筛好的条件会跟着旧壳一起被卸载。宽档仍复用原页面（它自带的老状态
 * 只服务自己，表格与列钩子都是一份实现）。
 *
 * 取数口径与原页面一致：总览 + 当前页签各自一份 loader，自动刷新只重取这两份。
 */
var React = require("react");
var PM = require("../../../../addons/lib/panel-host.cjs");
var Clipboard = require("../../../../addons/lib/clipboard.cjs");

var PAGE_SIZE = 50;

/** 状态 key 到中文/英文标签；未知状态原样显示，避免后端新增状态时页面报错。 */
var STATUS_ZH = { queued: "排队", pending: "待投递", running: "投递中", done: "已完成", dead: "死信" };
var STATUS_EN = { queued: "queued", pending: "pending", running: "running", done: "done", dead: "dead" };

function statusText(lang, status) {
  var map = String(lang || "").indexOf("en") === 0 ? STATUS_EN : STATUS_ZH;
  return map[status] || status || "";
}

/** 时间：窄屏只要「几点几分」，完整时间放 title。 */
function clockText(value) {
  if (!value) return "—";
  var date = new Date(value);
  if (isNaN(date.getTime())) return String(value);
  function pad(n) { return n < 10 ? "0" + n : String(n); }
  return pad(date.getHours()) + ":" + pad(date.getMinutes());
}

/** 相对时间：只给「刚刚/几分钟前/几小时前/几天前」，不做本地化复数。 */
function agoText(t, value) {
  var date = new Date(value);
  if (!value || isNaN(date.getTime())) return "—";
  var diff = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diff < 60) return t("queue_ago_just");
  if (diff < 3600) return t("queue_ago_min").replace("{n}", String(Math.floor(diff / 60)));
  if (diff < 86400) return t("queue_ago_hour").replace("{n}", String(Math.floor(diff / 3600)));
  return t("queue_ago_day").replace("{n}", String(Math.floor(diff / 86400)));
}

/** 统一 loader：loading/error/data + reload；错误转成一句可重试的说明。 */
function useLoader(React, api, action, args, deps) {
  var state = React.useState({ loading: true, error: "", data: null });
  var value = state[0], setValue = state[1];
  var tick = React.useState(0);
  var version = tick[0], bump = tick[1];
  React.useEffect(function () {
    var alive = true;
    setValue(function (prev) { return { loading: true, error: "", data: prev.data }; });
    api.call("wb." + action.replace(/^wb\./, ""), args).then(function (data) {
      if (alive) setValue({ loading: false, error: "", data: data });
    }).catch(function (error) {
      if (alive) setValue({ loading: false, error: String((error && error.message) || error), data: null });
    });
    return function () { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, version].concat(deps || []));
  return {
    state: value,
    reload: function () { bump(version + 1); },
  };
}

/** 默认值来自宿主配置；非法值就地回落，页面不因脏配置整页报错。 */
function normalizeDefaults(raw) {
  var src = raw || {};
  function num(value, fallback) {
    var n = Number(value);
    return isFinite(n) && n > 0 ? n : fallback;
  }
  return {
    pageSize: num(src.pageSize, PAGE_SIZE),
    autoRefresh: !!src.autoRefresh,
    refreshSeconds: num(src.refreshSeconds, 5),
    retentionDays: num(src.retentionDays, 7),
  };
}

function useQueue(deps) {
  var React_ = deps.React || React;
  var api = deps.api;
  var t = deps.t;
  var lang = deps.lang;
  var defaults = normalizeDefaults(deps.defaults);
  var pageSize = defaults.pageSize;

  var tabState = React_.useState("events");
  var tab = tabState[0], setTab = tabState[1];
  var filterState = React_.useState("");
  var filter = filterState[0], setFilter = filterState[1];
  var modeState = React_.useState("");
  var modeFilter = modeState[0], setModeFilter = modeState[1];
  var pageState = React_.useState(1);
  var page = pageState[0], setPage = pageState[1];
  var noteState = React_.useState("");
  var note = noteState[0], setNote = noteState[1];
  var autoState = React_.useState(defaults.autoRefresh);
  var auto = autoState[0], setAuto = autoState[1];
  var clockState = React_.useState(0);
  var updatedAt = clockState[0], setUpdatedAt = clockState[1];
  var panels = React_.useRef(null);
  if (!panels.current) panels.current = PM.createStore();

  var args = { status: filter || undefined, mode: modeFilter || undefined, page: page, pageSize: pageSize };
  var overview = useLoader(React_, api, "wb.eventOverview", {}, []);
  var events = useLoader(React_, api, "wb.eventList", args, [filter, modeFilter, page, pageSize]);
  var deliveries = useLoader(React_, api, "wb.eventDeliveryList", args, [filter, modeFilter, page, pageSize]);
  var subs = useLoader(React_, api, "wb.eventSubscriptionList", {}, []);
  var domainsView = useLoader(React_, api, "wb.eventDomains", {}, []);
  var active = tab === "events" ? events : tab === "deliveries" ? deliveries : tab === "domains" ? domainsView : subs;

  React_.useEffect(function () {
    setFilter("");
    setModeFilter("");
    setPage(1);
  }, [tab]);

  // 队列是活的：自动刷新只重取总览与当前页签；默认关闭，避免无谓轮询。
  React_.useEffect(function () {
    if (!auto) return undefined;
    var timer = setInterval(function () {
      overview.reload();
      active.reload();
    }, defaults.refreshSeconds * 1000);
    return function () { clearInterval(timer); };
  }, [auto, tab, defaults.refreshSeconds]);

  React_.useEffect(function () {
    if (!active.state.loading && !active.state.error) setUpdatedAt(Date.now());
  }, [active.state.loading, active.state.error]);

  function reload() {
    overview.reload();
    active.reload();
  }

  function flash(message) {
    setNote(message);
    setTimeout(function () { setNote(""); }, 2500);
  }

  function post(action, payload, okText) {
    return api.post("/domains/wb-shell/actions/" + action, payload).then(function (res) {
      var body = res && res.ok === false ? null : res;
      if (res && res.ok === false) throw new Error(res.error || t("host_action_failed"));
      flash(okText || t("host_saved"));
      reload();
      return body;
    }).catch(function (error) {
      flash(String((error && error.message) || error));
    });
  }

  function replay(delivery) {
    if (typeof window !== "undefined" && window.confirm && !window.confirm(t("queue_replay_confirm"))) return;
    post("wb.eventReplay", { deliveryId: delivery.id }, t("queue_replay_ok"));
  }

  function cleanup() {
    if (typeof window !== "undefined" && window.confirm && !window.confirm(t("queue_cleanup_confirm").replace("{days}", String(defaults.retentionDays)))) return;
    post("wb.eventCleanup", { olderThanDays: defaults.retentionDays }, t("queue_cleanup_ok"));
  }

  /** 打开完整载荷：先取原文再开抽屉，避免抽屉里永远停在「…」。 */
  function openPayload(entry) {
    function show(text) {
      panels.current.push({
        id: "payload:" + entry.id,
        kind: "bottom",
        title: t("queue_payload"),
        render: function (panel) {
          return deps.h("div", { className: "wbh-json-sheet" }, [
            deps.h("pre", { key: "pre", className: "wbh-json" }, text),
            deps.h("div", { key: "bar", className: "wbh-card-actions" }, [
              deps.h("button", {
                key: "copy", type: "button", className: "wbh-btn",
                onClick: function () {
                  Clipboard.copyText(text).then(function (ok) {
                    setNote(ok ? t("host_copied") : t("host_copy_failed"));
                  });
                },
              }, t("host_copy")),
              deps.h("button", { key: "close", type: "button", className: "wbh-btn primary", onClick: panel.close }, t("host_close")),
            ]),
          ]);
        },
      });
    }
    function textOf(raw) {
      if (raw === null || raw === undefined) return "null";
      if (typeof raw === "object") {
        try { return JSON.stringify(raw, null, 2); } catch (err) { return String(raw); }
      }
      return String(raw);
    }
    var fallback = textOf(entry.payload !== undefined ? entry.payload : entry.preview);
    api.post("/domains/wb-shell/actions/wb.eventGet", { id: entry.id }).then(function (res) {
      var data = res && res.ok === false ? null : res && res.data !== undefined ? res.data : res;
      var payload = data && data.payload !== undefined ? data.payload : undefined;
      show(payload === undefined ? fallback : textOf(payload));
    }).catch(function () { show(fallback); });
  }

  var stats = overview.state.data || { events: {}, deliveries: {}, queryDomains: 0 };
  var eventCounts = stats.events || {};
  var deliveryCounts = stats.deliveries || {};
  function countOf(bucket, key) {
    var n = bucket[key];
    return typeof n === "number" ? n : 0;
  }
  var queued = countOf(eventCounts, "queued");
  var pending = countOf(deliveryCounts, "pending") + countOf(deliveryCounts, "running");
  var done = countOf(eventCounts, "done");
  var dead = countOf(eventCounts, "dead") + countOf(deliveryCounts, "dead");
  var types = Array.isArray(stats.types) ? stats.types : [];
  var typeTotal = types.reduce(function (sum, item) { return sum + (Number(item.count) || 0); }, 0);
  var health = dead > 0 ? "dead" : queued + pending > 0 ? "busy" : "idle";

  return {
    tab: tab, setTab: setTab,
    filter: filter, setFilter: setFilter,
    modeFilter: modeFilter, setModeFilter: setModeFilter,
    page: page, setPage: setPage,
    note: note,
    auto: auto, setAuto: setAuto,
    updatedAt: updatedAt,
    overview: overview, events: events, deliveries: deliveries, subs: subs, domainsView: domainsView,
    active: active,
    panels: panels.current,
    reload: reload,
    replay: replay,
    cleanup: cleanup,
    openPayload: openPayload,
    rows: (active.state.data && active.state.data.items) || [],
    domains: (active.state.data && active.state.data.domains) || [],
    loading: active.state.loading,
    error: active.state.error,
    health: health,
    stats: { queued: queued, pending: pending, done: done, dead: dead, types: types, typeTotal: typeTotal },
    statusText: function (status) { return statusText(lang, status); },
    agoText: function (value) { return agoText(t, value); },
    clockText: clockText,
    setNote: flash,
  };
}

module.exports = { useQueue: useQueue, statusText: statusText, clockText: clockText, agoText: agoText };
