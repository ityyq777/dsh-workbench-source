"use strict";
/**
 * 宿主「Action 权限」页的状态容器（变体壳之上唯一持有状态的一层）。
 *
 * 为什么把取数、已选域、搜索与抽屉都放这里：宽档左侧列域、右侧列 action，窄档把域选择与搜索
 * 收进底部抽屉、action 改成卡片流。两档操作的是同一份清单与同一组已选域，状态若跟着壳走，
 * 换个宽度已选域就回到默认、搜索也清空——08 红线第 6 条禁止这种「换壳丢状态」的写法。
 *
 * 宽档仍复用 `packages/addons/lib/action-schema-view.cjs` 的多域视图（插件单域页与宿主多域页
 * 共用同一份渲染）；窄/紧凑档用本文件的 model 画卡片流，写操作同样走 actions.setActionOrigins。
 */
var React = require("react");
var h = React.createElement;
var PM = require("../../addons/lib/panel-host.cjs");
var HostVariants = require("./host-variants.cjs");
var schemaParams = require("../../addons/lib/action-schema-params.cjs");

var ORIGINS = ["ui", "plugin", "agent", "sync"];
/** 权限设置自身被钉死在 ui：允许改它会形成「关掉自己」的死锁（与共享视图同一口径）。 */
var PINNED = "actions.setActionOrigins";

function fill(template, n) {
  return String(template).replace("{n}", String(n));
}

function HostActionsPage(props) {
  var jsx = props.jsx;
  var react = props.React || React;
  var t = props.t;
  var lang = props.lang === "en" ? "en" : "zh";

  var snapState = react.useState(null); var snap = snapState[0]; var setSnap = snapState[1];
  var errState = react.useState(""); var err = errState[0]; var setErr = errState[1];
  var loadingState = react.useState(false); var loading = loadingState[0]; var setLoading = loadingState[1];
  var queryState = react.useState(""); var query = queryState[0]; var setQuery = queryState[1];
  var pickedState = react.useState(["wb-shell"]); var picked = pickedState[0]; var setPicked = pickedState[1];
  var savingState = react.useState(""); var saving = savingState[0]; var setSaving = savingState[1];
  var toastState = react.useState(""); var toast = toastState[0]; var setToast = toastState[1];
  var panels = react.useRef(null);
  if (!panels.current) panels.current = PM.createStore();
  var started = react.useRef(false);

  var api = props.api;
  function hostApi() {
    return {
      call: function (action, args) {
        return api.post("/domains/wb-shell/actions/" + encodeURIComponent(action), args || {});
      },
    };
  }

  function unwrap(r) {
    if (r && r.ok === false) throw new Error(String(r.error || r.text || t("action_load_failed")));
    return (r && r.result) || r;
  }

  function load() {
    if (!api || typeof api.post !== "function") { setErr(t("action_load_failed")); return; }
    setLoading(true);
    setErr("");
    Promise.resolve(hostApi().call("actions.list", { detail: true })).then(function (r) {
      setSnap(unwrap(r) || null);
      setLoading(false);
    }, function (e) {
      setErr(String((e && e.message) || e || t("action_load_failed")));
      setSnap(null);
      setLoading(false);
    });
  }

  /** 卡片流壳挂载时才取数：宽档自己走共享视图，不会重复打一次 actions.list。 */
  function ensure() {
    if (started.current) return;
    started.current = true;
    load();
  }

  var domains = snap && Array.isArray(snap.domains) ? snap.domains : [];
  var all = snap && Array.isArray(snap.actions) ? snap.actions : [];
  var needle = String(query || "").trim().toLowerCase();
  var actions = all.filter(function (action) {
    if (!action || picked.indexOf(action.domain) < 0) return false;
    if (!needle) return true;
    var bag = [action.name, action.domain, action.description].concat(
      schemaParams.paramRows(action).map(function (row) { return row.name + " " + row.type; }));
    return bag.join(" ").toLowerCase().indexOf(needle) >= 0;
  });

  function toggleDomain(id) {
    setPicked(function (prev) {
      if (prev.indexOf(id) >= 0) return prev.filter(function (x) { return x !== id; });
      return ORIGINS.length ? prev.concat([id]) : [id];
    });
  }
  function pickAll(ids) { setPicked(ids); }

  function toggleOrigin(action, origin) {
    if (action.name === PINNED) { setToast(t("action_origins_pinned")); return; }
    var supported = Array.isArray(action.originsDeclared) ? action.originsDeclared : ORIGINS;
    if (supported.indexOf(origin) < 0) { setToast(t("action_origins_pinned")); return; }
    var current = Array.isArray(action.origins) ? action.origins.slice() : [];
    var next = current.indexOf(origin) >= 0
      ? current.filter(function (o) { return o !== origin; })
      : current.concat([origin]);
    if (!next.length) { setToast(t("action_origins_empty")); return; }
    next = ORIGINS.filter(function (o) { return next.indexOf(o) >= 0; });
    setSaving(action.name);
    setToast("");
    Promise.resolve(hostApi().call("actions.setActionOrigins", { action: action.name, origins: next })).then(function (r) {
      var payload = unwrap(r);
      var value = payload && Array.isArray(payload.origins) ? payload.origins : next;
      var source = payload && typeof payload.source === "string" ? payload.source : action.originsSource;
      setSnap(function (prev) {
        if (!prev || !Array.isArray(prev.actions)) return prev;
        return Object.assign({}, prev, {
          actions: prev.actions.map(function (a) {
            if (!a || a.name !== action.name) return a;
            return Object.assign({}, a, { origins: value, originsSource: source });
          }),
        });
      });
      setSaving("");
      setToast(t("action_origins_saved"));
    }, function (e) {
      setSaving("");
      setToast(t("action_origins_failed") + "：" + String((e && e.message) || e || ""));
    });
  }

  /**
   * 域在抽屉里显示的名字：`title` 是各域自报的显示名（宿主元域没有），缺了就退回 id，
   * 再挂上该域的 action 数。这里归一成字符串再交给 JSX——渲染层不许把 `.title` 直接当子节点。
   */
  function domainLabel(domain) {
    var name = domain && typeof domain.title === "string" ? domain.title : "";
    if (!name) name = domain && domain.id ? String(domain.id) : "";
    return domain && typeof domain.actionCount === "number" ? name + " · " + domain.actionCount : name;
  }

  /* -------------------------------------------------------------- 抽屉 */

  function openDomains() {
    panels.current.push({
      id: "actions-domains",
      kind: "bottom",
      title: t("action_domains"),
      subtitle: fill(t("action_domains_pick"), picked.length),
      height: "large",
      closeAnimation: "none",
      render: function (panel) {
        return jsx.jsxs("div", { className: "wbh-main", children: [
          jsx.jsx("label", { className: "wbh-filter-group", children: [
            jsx.jsx("span", { className: "wbh-filter-head", children: t("action_search") }),
            jsx.jsx("input", {
              className: "wb-input", type: "search", value: query,
              placeholder: t("action_search"),
              onChange: function (e) { setQuery(e.target.value); },
            }),
          ] }),
          jsx.jsxs("div", { className: "wbh-section", children: [
            jsx.jsx("div", { className: "wbh-filter-head", children: t("action_domains") }),
            jsx.jsx("label", { className: "wbh-filter-row", children: [
              jsx.jsx("input", {
                type: "checkbox",
                checked: domains.length > 0 && picked.length === domains.length,
                onChange: function () { pickAll(picked.length === domains.length ? [] : domains.map(function (d) { return d.id; })); },
              }),
              jsx.jsx("span", { children: t("action_domains_all") }),
            ] }),
            domains.map(function (d) {
              return jsx.jsx("label", { className: "wbh-filter-row", children: [
                jsx.jsx("input", {
                  type: "checkbox", "data-domain": d.id,
                  checked: picked.indexOf(d.id) >= 0,
                  onChange: function () { toggleDomain(d.id); },
                }),
                jsx.jsx("span", { children: domainLabel(d) }),
              ] }, d.id);
            }),
          ] }),
          jsx.jsx("button", { type: "button", className: "wbh-btn", "data-primary": "1", onClick: function () { panel.close(); }, children: t("action_done") }),
        ] });
      },
    });
  }

  function openAction(action) {
    var rows = schemaParams.paramRows(action);
    panels.current.push({
      id: "actions-" + action.name,
      kind: "full",
      title: action.name,
      subtitle: action.domain,
      closeAnimation: "none",
      render: function () {
        var supported = Array.isArray(action.originsDeclared) ? action.originsDeclared : ORIGINS;
        var origins = Array.isArray(action.origins) ? action.origins : [];
        var locked = action.name === PINNED;
        return jsx.jsxs("div", { className: "wbh-main", children: [
          action.description ? jsx.jsx("div", { className: "wbh-card wbh-card-sub", children: action.description }) : null,
          jsx.jsxs("div", { className: "wbh-section", children: [
            jsx.jsx("div", { className: "wbh-section-title", children: t("action_params") + " · " + (rows.length ? String(rows.length) : t("action_no_params")) }),
            rows.length ? jsx.jsx("div", { className: "wbh-card", children: rows.map(function (row) {
              return jsx.jsxs("div", { className: "wbh-kv-row", children: [
                jsx.jsx("span", { className: "wbh-kv-name", children: row.name }),
                jsx.jsx("span", { className: "wbh-kv-value", children: (row.type || "any") + " · " + t(row.required ? "action_param_required" : "action_param_optional") + (row.description ? " · " + row.description : "") }),
              ] }, row.name);
            }) }) : jsx.jsx("div", { className: "wbh-hint", children: t("action_no_params") }),
          ] }),
          jsx.jsxs("div", { className: "wbh-section", children: [
            jsx.jsx("div", { className: "wbh-section-title", children: t("action_origins") }),
            jsx.jsx("div", { className: "wbh-hint", children: locked ? t("action_origins_pinned") : t("action_origins_hint") }),
            ORIGINS.filter(function (o) { return supported.indexOf(o) >= 0; }).map(function (o) {
              return jsx.jsx("label", { className: "wbh-filter-row", children: [
                jsx.jsx("input", {
                  type: "checkbox", "data-origin": o,
                  checked: origins.indexOf(o) >= 0,
                  disabled: locked || saving === action.name,
                  onChange: function () { toggleOrigin(action, o); },
                }),
                jsx.jsx("span", { children: o }),
              ] }, o);
            }),
            saving === action.name ? jsx.jsx("div", { className: "wbh-hint", children: t("action_origins_saving") }) : null,
            toast ? jsx.jsx("div", { className: "wbh-note", role: "status", children: toast }) : null,
          ] }),
        ] });
      },
    });
  }

  var model = {
    lang: lang, domains: domains, actions: actions, total: all.length,
    picked: picked, pickedCount: picked.length, query: query, setQuery: setQuery,
    loading: loading, err: err, toast: toast, saving: saving,
    ensure: ensure, reload: load, toggleDomain: toggleDomain, pickAll: pickAll, toggleOrigin: toggleOrigin,
    openDomains: openDomains, openAction: openAction,
    fill: fill, originLabel: function (o) { return o; },
  };

  return h(HostVariants.PageHost, {
    pageId: "actions",
    display: props.display,
    h: h,
    props: Object.assign({}, props, {
      React: react, h: h, model: model, panels: panels.current,
      hostApi: hostApi(),
    }),
  });
}

module.exports = { HostActionsPage: HostActionsPage, ORIGINS: ORIGINS, PINNED: PINNED };
