"use strict";
/**
 * 账号与同步页的「卡流式」壳：紧凑档（≤759）与窄档（≤519）共用。
 *
 * 为什么窄档不能是「把桌面卡片缩窄」：桌面把身份、设备、同步三类信息并排堆成一页，
 * 手机上一屏只够做一件事。这里的主平面只有三块：一段状态摘要、一列「一件事一行」的入口卡、
 * 底部一个主操作。设备全字段、同账号设备、同步与冲突、登录表单全部进 panel-host：
 * 登录是长表单用 `kind:"full"`，其余是长内容也用全屏（11 §5：形态由要不要返回栈决定）。
 *
 * 工厂与 queue-cards.cjs 同构：两档只差列数与是否显示副标题，字段与抽屉入口必须一致，
 * 复制两份以后同一个账号在两档里会长得不一样。两档仍各自返回独立组件，满足变体表的
 * 「component 互不相同」。
 */
var PM = require("../../../../addons/lib/panel-host.cjs");
var QM = require("../../../../addons/lib/quick-menu.cjs");
var SB = require("../../../../addons/lib/sticky-bar.cjs");
var SP = require("../../../../addons/lib/state-panel.cjs");
var backIcon = require("lucide-react/icons/arrow-left").default;

/** 「上次同步」的时间文案：只有真实时间戳才格式化，0 表示从未同步。 */
// 极简模板填充：文案里的 {n} 由调用方给值，缺失时保留原样便于发现漏填（与 sync-panel.cjs 同规则）。
function fill(template, n) {
  if (typeof template !== "string") return "";
  return template.replace(/\{n\}/g, n === undefined ? "{n}" : String(n));
}

function clockText(value) {
  var ts = Number(value) || 0;
  if (!ts) return "";
  try { return new Date(ts).toLocaleString(); } catch (e) { return String(ts); }
}

function createAccountCards(config) {
  var cfg = config || {};

  function AccountCards(props) {
    var jsx = props.jsx;
    var React = props.React;
    var t = props.t;
    var m = props.model;
    var h = typeof props.h === "function" ? props.h : React.createElement;
    var menuState = React.useState(null);
    var menu = menuState[0], setMenu = menuState[1];

    function openMenu(event) {
      var point = event && event.touches && event.touches[0] ? event.touches[0] : event;
      setMenu({ x: (point && point.clientX) || 0, y: (point && point.clientY) || 0 });
    }

    /** 一行摘要：名称在左、值在右，值可以换行，不撑出横向滚动。 */
    function kv(name, value) {
      return jsx.jsxs("div", { className: "wbh-kv-row", children: [
        jsx.jsx("span", { className: "wbh-kv-name", children: name }),
        jsx.jsx("span", { className: "wbh-kv-value", children: value }),
      ] });
    }

    /** 一张「一件事」入口卡：标题 + 副标题 + 徽标，整卡是按钮。 */
    function entryCard(key, title, sub, badge, onOpen) {
      return jsx.jsxs("button", {
        key: key, type: "button", className: "wbh-row",
        onClick: onOpen,
        children: [
          jsx.jsxs("span", { key: "main", className: "wbh-row-main", children: [
            jsx.jsx("span", { key: "title", className: "wbh-row-title", children: title }),
            sub ? jsx.jsx("span", { key: "sub", className: "wbh-row-sub", children: sub }) : null,
          ] }),
          badge ? jsx.jsx("span", { key: "badge", className: "wbh-badge", "data-tone": "warn", children: badge }) : null,
          jsx.jsx("span", { key: "arr", className: "wbh-arr", "aria-hidden": "true", children: "›" }),
        ],
      });
    }

    var loginText = m.pending
      ? t("cloud_connecting")
      : m.loggedIn
        ? (m.mode === "private" ? t("cloud_mode_private") : t("logged_in_as") + (m.me && m.me.user ? " " + m.me.user.email : ""))
        : t("not_logged_in");
    var cloudText = (m.pending || !m.mode ? t("cloud_connecting") : t("cloud_mode_" + m.mode)) + (m.offline ? " · " + t("cloud_offline") : "");
    var lastSyncText = m.lastSync ? clockText(m.lastSync) : t("sync_never");

    var state = jsx.jsxs("section", { key: "state", className: "wbh-card wbh-account-state", children: [
      jsx.jsxs("div", { key: "head", className: "wbh-card-head", children: [
        jsx.jsx("span", { key: "title", className: "wbh-card-title", children: t("tab_account") }),
        jsx.jsx("span", { key: "badge", className: "wbh-badge", "data-tone": m.offline ? "danger" : m.loggedIn ? "ok" : null, children: m.offline ? t("cloud_offline") : m.loggedIn ? t("logged_in_as") : t("not_logged_in") }),
      ] }),
      kv(t("login"), loginText),
      kv(t("cloud_settings"), cloudText),
      kv(t("sync_last"), lastSyncText),
    ] });

    var errorCard = m.error
      ? jsx.jsxs("div", { key: "err", className: "wbh-card wbh-home-error", role: "alert", children: [
        jsx.jsx("div", { key: "msg", className: "wbh-card-sub", children: t("cloud_read_failed") + " " + m.error }),
        jsx.jsx("button", { key: "retry", type: "button", className: "wbh-btn", onClick: m.refresh, children: t("cloud_retry") }),
      ] })
      : null;
    var offlineCard = m.offline
      ? jsx.jsxs("div", { key: "off", className: "wbh-card wbh-home-error", role: "alert", children: [
        jsx.jsx("div", { key: "msg", className: "wbh-card-sub", children: t("cloud_offline_hint") }),
        m.cloudError ? jsx.jsx("div", { key: "why", className: "wbh-hint", children: m.cloudError }) : null,
        jsx.jsx("button", { key: "retry", type: "button", className: "wbh-btn", onClick: m.refresh, children: t("cloud_retry") }),
      ] })
      : null;

    var entries = [];
    if (m.pending) {
      entries.push(jsx.jsx("div", { className: "wbh-hint", role: "status", "aria-live": "polite", "data-wb-state": "cloud-pending", children: t("cloud_connecting_hint") }));
    } else if (!m.loggedIn) {
      // 只有共享云端才需要账号登录；私人云端连不上时只给状态与重试。
      if (m.mode === "shared" && !m.offline) entries.push(entryCard("login", t("login") + " / " + t("signup"), t("not_logged_in"), null, m.openLogin));
    } else {
      entries.push(entryCard("sync", t("sync_panel_title"), t("sync_last") + " · " + lastSyncText, m.conflictCount ? t("sync_conflicts") + " " + m.conflictCount : null, m.openSync));
    }
    entries.push(entryCard("device", t("device_current"), m.device && m.device.device_name ? String(m.device.device_name) : t("device_local_hint"), null, m.openDevice));
    if (m.loggedIn) entries.push(entryCard("devices", t("device_list"), fill(t("device_list_count"), m.devices.length), null, m.openDevices));
    entries.push(entryCard("config", t("cloud_settings"), t("cloud_open_config"), null, m.openConfig));
    if (m.loggedIn && m.mode === "shared") entries.push(entryCard("logout", t("logout"), m.me && m.me.user ? String(m.me.user.email) : "", null, m.logout));

    var body = jsx.jsxs(jsx.Fragment, { children: [
      state,
      errorCard,
      offlineCard,
      jsx.jsx("div", { key: "entries", className: "wbh-section", children: entries }),
      m.msg ? jsx.jsx("div", { key: "msg", className: "wbh-note", role: "status", children: m.msg }) : null,
    ] });

    var actions = [];
    if (m.loggedIn) actions.push({ key: "sync", label: m.syncing ? t("host_loading") : t("sync_now"), primary: true, onClick: m.runSync });
    else if (m.mode === "shared" && !m.offline) actions.push({ key: "login", label: t("login") + " / " + t("signup"), primary: true, onClick: m.openLogin });
    else actions.push({ key: "refresh", label: t("cloud_retry"), primary: true, onClick: m.refresh });

    return jsx.jsxs("div", {
      className: "wb-root wbh-page wbh-account" + (cfg.className ? " " + cfg.className : ""),
      "data-wb-variant": props.variant || "account.narrow",
      children: [
        jsx.jsxs("header", { key: "top", className: "wbh-top", children: [
          props.onBack ? jsx.jsx("button", {
            key: "back", type: "button", className: "wbh-icon-btn",
            "aria-label": t("back_home"), title: t("back_home"), onClick: props.onBack,
            // jsx.jsx 的第三参是 key：图标必须写进 children，否则按钮渲染成空方块。
            children: jsx.jsx(backIcon, { size: 16, strokeWidth: 2, "aria-hidden": "true" }),
          }) : null,
          jsx.jsxs("div", { key: "text", className: "wbh-top-text", children: [
            jsx.jsx("div", { key: "title", className: "wbh-top-title", children: t("tab_account") }),
            jsx.jsx("div", { key: "sub", className: "wbh-top-sub", children: loginText + " · " + lastSyncText }),
          ] }),
          jsx.jsxs("div", { key: "actions", className: "wbh-top-actions", children: [
            jsx.jsx("button", { key: "refresh", type: "button", className: "wbh-icon-btn", "aria-label": t("device_refresh"), onClick: m.refresh, children: "↻" }),
            jsx.jsx("button", { key: "more", type: "button", className: "wbh-icon-btn", "aria-label": t("host_more"), onClick: openMenu, children: "⋯" }),
          ] }),
        ] }),
        // 底条是 fixed：内容区留出它的高度，最后一张入口卡才不会被永久挡住。
        jsx.jsx("div", { key: "main", className: "wbh-main", style: SB.spacerStyle(), children: body }),
        jsx.jsx(SB.StickyBar, { key: "bar", h: h, React: React, actions: actions, maxVisible: 1 }),
        menu ? jsx.jsx(QM.QuickMenu, {
          key: "menu", h: h, React: React, x: menu.x, y: menu.y,
          items: [
            { key: "refresh", label: t("device_refresh"), onSelect: m.refresh },
            { key: "config", label: t("cloud_open_config"), onSelect: m.openConfig },
            m.loggedIn ? { key: "sync", label: t("sync_now"), onSelect: m.runSync } : null,
            m.loggedIn && m.mode === "shared" ? { key: "logout", label: t("logout"), confirm: true, onSelect: m.logout } : null,
          ].filter(Boolean),
          onClose: function () { setMenu(null); },
        }) : null,
        jsx.jsx(PM.PanelHost, { key: "panels", h: h, React: React, store: props.panels }),
      ],
    });
  }

  return AccountCards;
}

module.exports = { createAccountCards: createAccountCards, clockText: clockText };
