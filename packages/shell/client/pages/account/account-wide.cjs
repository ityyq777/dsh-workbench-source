"use strict";
/**
 * 账号与同步页 · 宽档兜底：沿用桌面的「一列卡片」。
 *
 * 为什么不在这里做卡片流：桌面宽度下一屏能同时看到身份、设备与同步三张卡，
 * 横向留白也没有被浪费；卡片流是窄档回答「一次一件事」的形态，宽档照搬反而少看信息。
 * 这里只读 model（状态在 account-page.cjs），不自己取数、不读容器宽度。
 */
var DeviceCards = require("./device-card.cjs");
var createSyncPanel = require("./sync-panel.cjs");

var CARDS = new Map();
function cardsFor(react, jsx) {
  var hit = CARDS.get(react);
  if (hit && hit.jsx === jsx) return hit.cards;
  var cards = DeviceCards(react, jsx);
  CARDS.set(react, { jsx: jsx, cards: cards });
  return cards;
}

var PANELS = new Map();
function syncPanelFor(react, jsx) {
  var hit = PANELS.get(react);
  if (hit && hit.jsx === jsx) return hit.Panel;
  var Panel = createSyncPanel(react, jsx).SyncPanel;
  PANELS.set(react, { jsx: jsx, Panel: Panel });
  return Panel;
}

function accountWide(props) {
  var jsx = props.jsx;
  var t = props.t;
  var m = props.model;
  var cards = cardsFor(props.React, jsx);
  var SyncPanel = syncPanelFor(props.React, jsx);

  function settingsCard() {
    return jsx.jsxs("div", { className: "wb-card wb-sec", children: [
      jsx.jsx("span", { children: t("cloud_settings") + " · " + (m.pending || !m.mode ? t("cloud_connecting") : t("cloud_mode_" + m.mode)) + (m.offline ? " · " + t("cloud_offline") : "") }),
      jsx.jsx("button", { type: "button", className: "wb-btn ghost", onClick: m.openConfig, children: t("cloud_open_config") }),
    ] });
  }
  var pendingCard = m.pending ? jsx.jsxs("div", { className: "wb-card", role: "status", "aria-live": "polite", "data-wb-state": "cloud-pending", children: [
    jsx.jsx("div", { className: "wb-msg", children: t("cloud_connecting") }),
    jsx.jsx("div", { className: "wb-hint", children: t("cloud_connecting_hint") }),
  ] }) : null;
  var offlineCard = m.offline ? jsx.jsxs("div", { className: "wb-card wb-err", role: "alert", children: [
    jsx.jsx("div", { className: "wb-msg", children: t("cloud_offline_hint") }),
    m.cloudError ? jsx.jsx("div", { className: "wb-hint", children: m.cloudError }) : null,
    jsx.jsx("button", { type: "button", className: "wb-btn ghost", onClick: m.refresh, children: t("cloud_retry") }),
  ] }) : null;
  var deviceCard = jsx.jsx(cards.DeviceCard, { t: t, device: m.device, copied: m.copied, onCopy: m.copyValue, onRefresh: m.refresh, onJumpConflicts: m.jumpConflicts, localOnly: m.mode === "none" });
  var deviceListCard = jsx.jsx(cards.DeviceListCard, { t: t, devices: m.devices, currentId: m.device && m.device.device_id, offline: m.offline });

  var body;
  if (m.error) {
    // /account 整体失败才走这里；云端不可达时后端仍会带回已保存的类型。
    body = jsx.jsxs("div", { className: "wb-card wb-err", role: "alert", children: [
      t("cloud_read_failed") + " " + m.error,
      jsx.jsx("button", { type: "button", className: "wb-btn ghost", onClick: m.refresh, children: t("cloud_retry") }),
    ] });
  } else if (m.pending) {
    // /account 还没回来（云端地址配错时可能很久）不能整页空着：设置卡与设备卡都只依赖本机。
    body = jsx.jsxs(jsx.Fragment, { children: [settingsCard(), pendingCard, deviceCard] });
  } else if (m.mode === "none") {
    // 仅本机：只讲本机自己。同账号设备、同步与冲突都属于云端，这里一条都不渲染。
    body = jsx.jsxs(jsx.Fragment, { children: [settingsCard(), deviceCard] });
  } else if (!m.loggedIn) {
    // 只有共享云端才需要账号登录；私人云端连不上时只给状态与重试。
    if (m.mode !== "shared" || m.offline) {
      body = jsx.jsxs(jsx.Fragment, { children: [settingsCard(), offlineCard, deviceCard] });
    } else {
      body = jsx.jsxs(jsx.Fragment, { children: [
        settingsCard(),
        jsx.jsxs("div", { className: "wb-card", children: [
          jsx.jsx("div", { className: "wb-msg", children: t("not_logged_in") }),
          jsx.jsxs("div", { className: "wb-form", children: [
            jsx.jsx("input", { className: "wb-input", placeholder: t("email"), value: m.form.email, onChange: function (e) { m.setForm(Object.assign({}, m.form, { email: e.target.value })); } }),
            jsx.jsx("input", { className: "wb-input", type: "password", placeholder: t("password"), value: m.form.password, onChange: function (e) { m.setForm(Object.assign({}, m.form, { password: e.target.value })); }, onKeyDown: function (e) { if (e.key === "Enter") m.submit(); } }),
            jsx.jsx(require("../../../../addons/lib/switch.cjs").Switch, { h: props.React.createElement, checked: !!m.form.signup, label: t("signup"), onChange: function (next) { m.setForm(Object.assign({}, m.form, { signup: next })); } }),
            jsx.jsx("button", { className: "wb-btn", onClick: function () { m.submit(); }, children: m.form.signup ? t("signup") : t("login") }),
          ] }),
          m.msg ? jsx.jsx("div", { className: "wb-err", style: { marginTop: 8 }, children: m.msg }) : null,
        ] }),
        deviceCard,
      ] });
    }
  } else {
    // 已登录：身份与模式 → 设备（我自己 + 其他设备）→ 同步与冲突，三段各自一张卡。
    body = jsx.jsxs(jsx.Fragment, { children: [
      settingsCard(),
      offlineCard,
      jsx.jsxs("div", { className: "wb-card wb-sec wb-identity", children: [
        jsx.jsx("span", { children: t("logged_in_as") + " " + (m.mode === "private" ? t("cloud_mode_private") : (m.me.user ? m.me.user.email : "")) + " (" + t("device_name") + ")" }),
        m.mode === "shared" ? jsx.jsx("button", { type: "button", className: "wb-btn ghost", onClick: m.logout, children: t("logout") }) : null,
      ] }),
      deviceCard,
      deviceListCard,
      jsx.jsx(SyncPanel, {
        t: t, lang: props.lang, preferences: props.preferences,
        syncStatus: m.syncStatus, conflicts: m.conflicts, syncing: m.syncing, msg: m.msg,
        onSync: m.runSync, onPrune: m.prune, onResolve: m.resolve,
      }),
    ] });
  }

  return jsx.jsxs("div", {
    className: "wb-root",
    "data-wb-variant": props.variant || "account.wide",
    children: [jsx.jsxs("div", { className: "wb-inner wb-wide", children: [
      props.head(t("tab_account"), t("account_desc")),
      jsx.jsx("div", { className: "wb-stack", children: body }),
    ] })],
  });
}

module.exports = { accountWide: accountWide };
