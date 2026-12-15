"use strict";
/**
 * 宿主「账号与同步」页的状态容器（变体壳之上唯一持有状态的一层）。
 *
 * 为什么取数与登录表单状态放在这里：宽档、紧凑档、窄档共用「登录了没、连的是哪朵云、
 * 上次同步什么时候、冲突几条、登录表单填到哪」这一份状态。如果每档壳自己 useState，
 * 屏宽变化触发换壳就会把表单与抽屉状态清零——这正是 08 红线第 6 条禁止的「状态跟着壳走」。
 *
 * 这里不做任何容器测量：形态由 host-variants.cjs 裁决，容器只把同一份 model 交给壳。
 * 抽屉（登录表单、设备详情、同步与冲突）由容器 push 进面板栈：窄档要的是整屏压栈，
 * 宽档不打开它们，所以这些面板只在窄档壳里暴露入口。
 */
var React = require("react");
var h = React.createElement;
var PM = require("../../../../addons/lib/panel-host.cjs");
var HostVariants = require("../../host/host-variants.cjs");
var DeviceCards = require("./device-card.cjs");
var createSyncPanel = require("./sync-panel.cjs");
var SW = require("../../../../addons/lib/switch.cjs");

/**
 * 工厂组件按 React + jsx 组合缓存：每次渲染都造新的组件类型会让 React 整块卸载重挂，
 * 抽屉里的表单会丢焦点（与 data-pages.cjs 的备份页签是同一个坑）。
 */
var DEVICE_CARDS = new Map();
function deviceCardsFor(react, jsx) {
  var hit = DEVICE_CARDS.get(react);
  if (hit && hit.jsx === jsx) return hit.cards;
  var cards = DeviceCards(react, jsx);
  DEVICE_CARDS.set(react, { jsx: jsx, cards: cards });
  return cards;
}

var SYNC_PANELS = new Map();
function syncPanelFor(react, jsx) {
  var hit = SYNC_PANELS.get(react);
  if (hit && hit.jsx === jsx) return hit.Panel;
  var Panel = createSyncPanel(react, jsx).SyncPanel;
  SYNC_PANELS.set(react, { jsx: jsx, Panel: Panel });
  return Panel;
}

/** 「上次同步」的取值口径：同步状态的最新一次优先，设备自报的兜底。 */
function lastSyncOf(syncStatus, device) {
  return Number((syncStatus && syncStatus.last_sync_at) || (device && device.last_sync_at) || 0);
}

function HostAccountPage(props) {
  var jsx = props.jsx;
  var react = props.React || React;
  var t = props.t;
  var api = props.api;
  var cards = deviceCardsFor(react, jsx);
  var SyncPanel = syncPanelFor(react, jsx);

  var st = react.useState(null); var me = st[0]; var setMe = st[1];
  var st2 = react.useState({ email: "", password: "", signup: false }); var form = st2[0]; var setForm = st2[1];
  var st3 = react.useState(""); var msg = st3[0]; var setMsg = st3[1];
  var st4 = react.useState(false); var syncing = st4[0]; var setSyncing = st4[1];
  var st5 = react.useState(null); var syncStatus = st5[0]; var setSyncStatus = st5[1];
  var st6 = react.useState([]); var conflicts = st6[0]; var setConflicts = st6[1];
  var dst = react.useState(null); var device = dst[0]; var setDevice = dst[1];
  var cst = react.useState(""); var copied = cst[0]; var setCopied = cst[1];
  // 面板栈与数据同层：换壳（390 → 900）时抽屉不该因为壳被换掉而丢。
  var panels = react.useRef(null);
  if (!panels.current) panels.current = PM.createStore();

  // /device 与本机状态无关，未登录也要能看：和 /account 并行发，互相不阻塞。
  function loadDevice() {
    api.get("/device").then(function (r) { setDevice(r && typeof r === "object" ? r : { ok: false }); }, function (e) { setDevice({ ok: false, error: String((e && e.message) || e) }); });
  }
  function copyValue(key, text) {
    cards.copyText(text).then(function (ok) {
      setCopied(ok ? key : "");
      setMsg(ok ? "" : t("device_copy_failed"));
      if (ok) setTimeout(function () { setCopied(""); }, 2000);
    });
  }
  function refreshSync() {
    api.get("/sync/status").then(function (r) { if (r && r.ok) setSyncStatus(r); });
    api.get("/sync/conflicts?limit=" + ((props.preferences || {})["cloud.conflictLimit"] || 20)).then(function (r) { setConflicts(r && Array.isArray(r.conflicts) ? r.conflicts : []); });
  }
  function refresh() {
    loadDevice();
    // 两个回调都要接：请求本身挂掉时也要落到「读不到云端状态」那张卡，不能停在首屏。
    api.get("/account").then(function (r) {
      setMe(r && typeof r === "object" ? r : { ok: false });
      if (r && r.logged_in && (r.mode === "shared" || r.mode === "private")) refreshSync();
    }, function (e) {
      setMe({ ok: false, error: String((e && e.message) || e) });
    });
  }
  react.useEffect(function () { refresh(); }, []);
  react.useEffect(function () {
    if (!me || !me.logged_in || !["shared", "private"].includes(me.mode)) return undefined;
    var es = new EventSource(require("../../shared/api-base.cjs").API_BASE + "/events");
    function onSync() { refreshSync(); }
    es.addEventListener("sync-done", onSync);
    es.addEventListener("sync-status", onSync);
    return function () { es.close(); };
  }, [me && me.logged_in, me && me.mode]);

  function submit(close) {
    api.post("/account/login", { email: form.email, password: form.password, signup: form.signup }).then(function (r) {
      setMsg(r.ok ? "" : (r.error || "failed"));
      if (r && r.ok && typeof close === "function") close();
      refresh();
    });
  }
  function logout() {
    api.post("/account/logout").then(refresh);
  }
  function runSync() {
    setSyncing(true);
    api.post("/sync/now").then(function (r) {
      setSyncing(false);
      var rowFailed = Array.isArray(r && r.row_failures) ? r.row_failures.length : 0;
      if (r && r.ok && Array.isArray(r.failed_tables) && r.failed_tables.length) {
        setMsg(t("sync_partial") + ": " + r.failed_tables.join(", "));
      } else if (r && r.ok && rowFailed) {
        // 表全过但有行没落库：手动同步的提示也必须说出来，别只报数字好看的部分。
        setMsg(t("cloud_sync_partial") + " " + rowFailed + " · " + t("sync_pushed") + " " + r.pushed + " · " + t("sync_pulled") + " " + r.pulled);
      } else {
        setMsg(r && r.ok ? t("sync_ok") + " · " + t("sync_pushed") + " " + r.pushed + " · " + t("sync_pulled") + " " + r.pulled : (r && r.error || "fail"));
      }
      refreshSync();
    });
  }
  function prune() {
    api.post("/sync/conflicts/prune", {}).then(function (r) {
      setMsg(r && r.ok ? "" : t("sync_resolve_failed"));
      refreshSync();
    });
  }
  function resolve(id, action) {
    api.post("/sync/conflicts/" + id + "/resolve", { action: action }).then(function (r) {
      if (!r || !r.ok) setMsg(t("sync_resolve_failed"));
      refreshSync();
    });
  }

  var pending = !me;
  var mode = me ? (me.mode || "none") : (device && device.cloud_mode ? String(device.cloud_mode) : "");
  // cloud_reachable === false 表示「配置是这个类型，但这轮连不上」，与「仅本机」是两件事。
  var offline = !pending && mode !== "none" && me.cloud_reachable === false;
  var loggedIn = !!(me && me.logged_in);
  var lastSync = lastSyncOf(syncStatus, device);

  /* ------------------------------------------------------------ 抽屉内容 */

  function loginPanel() {
    panels.current.push({
      id: "account-login",
      kind: "full",
      title: form.signup ? t("signup") : t("login"),
      subtitle: t("account_desc"),
      closeAnimation: "none",
      render: function (panel) {
        return jsx.jsxs("div", { className: "wbh-main", children: [
          jsx.jsxs("div", { className: "wb-card", children: [
            jsx.jsxs("div", { className: "wb-form", children: [
              jsx.jsx("input", { className: "wb-input", placeholder: t("email"), value: form.email, onChange: function (e) { setForm(Object.assign({}, form, { email: e.target.value })); } }),
              jsx.jsx("input", { className: "wb-input", type: "password", placeholder: t("password"), value: form.password, onChange: function (e) { setForm(Object.assign({}, form, { password: e.target.value })); }, onKeyDown: function (e) { if (e.key === "Enter") submit(panel.close); } }),
              jsx.jsx(SW.Switch, { h: react.createElement, checked: !!form.signup, label: t("signup"), onChange: function (next) { setForm(Object.assign({}, form, { signup: next })); } }),
            ] }),
            msg ? jsx.jsx("div", { className: "wb-err", style: { marginTop: 8 }, children: msg }) : null,
            jsx.jsx("button", { type: "button", className: "wb-btn", onClick: function () { submit(panel.close); }, children: form.signup ? t("signup") : t("login") }),
          ] }),
        ] });
      },
    });
  }

  function devicePanel() {
    panels.current.push({
      id: "account-device",
      kind: "full",
      title: t("device_current"),
      closeAnimation: "none",
      render: function () {
        return jsx.jsx("div", { className: "wbh-main", children: jsx.jsx(cards.DeviceCard, {
          t: t, device: device, copied: copied, onCopy: copyValue, onRefresh: refresh,
          onJumpConflicts: openSyncPanel, localOnly: mode === "none",
        }) });
      },
    });
  }

  function deviceListPanel() {
    panels.current.push({
      id: "account-devices",
      kind: "full",
      title: t("device_list"),
      closeAnimation: "none",
      render: function () {
        return jsx.jsx("div", { className: "wbh-main", children: jsx.jsx(cards.DeviceListCard, {
          t: t, devices: (me && me.devices) || [], currentId: device && device.device_id, offline: offline,
        }) });
      },
    });
  }

  function openSyncPanel() {
    panels.current.push({
      id: "account-sync",
      kind: "full",
      title: t("sync_panel_title"),
      closeAnimation: "none",
      render: function () {
        return jsx.jsx("div", { className: "wbh-main", children: jsx.jsx(SyncPanel, {
          t: t, lang: props.lang, preferences: props.preferences,
          syncStatus: syncStatus, conflicts: conflicts, syncing: syncing, msg: msg,
          onSync: runSync, onPrune: prune, onResolve: resolve,
        }) });
      },
    });
  }

  var model = {
    pending: pending,
    me: me,
    mode: mode,
    offline: offline,
    loggedIn: loggedIn,
    device: device,
    devices: (me && me.devices) || [],
    syncStatus: syncStatus,
    conflicts: conflicts,
    conflictCount: conflicts.length,
    syncing: syncing,
    msg: msg,
    copied: copied,
    lastSync: lastSync,
    form: form,
    setForm: setForm,
    error: me && me.ok === false ? String(me.error || "") : "",
    cloudError: me && me.cloud_error ? String(me.cloud_error) : "",
    openConfig: props.openConfig,
    openLogin: loginPanel,
    openDevice: devicePanel,
    openDevices: deviceListPanel,
    openSync: openSyncPanel,
    refresh: refresh,
    refreshSync: refreshSync,
    submit: submit,
    logout: logout,
    runSync: runSync,
    prune: prune,
    resolve: resolve,
    copyValue: copyValue,
    // 宽档有 #wb-conflicts 锚点就滚过去；窄档没有，等价于打开同步与冲突抽屉。
    jumpConflicts: function () {
      var el = typeof document !== "undefined" ? document.getElementById("wb-conflicts") : null;
      if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "start" });
      else openSyncPanel();
    },
  };

  return h(HostVariants.PageHost, {
    pageId: "account",
    display: props.display,
    h: h,
    props: Object.assign({}, props, {
      React: react,
      h: h,
      model: model,
      panels: panels.current,
    }),
  });
}

module.exports = { HostAccountPage: HostAccountPage, lastSyncOf: lastSyncOf };
