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
var PM = require("../../../../addons/lib/panel-host.cjs");
var HostVariants = require("../../host/host-variants.cjs");
var schemaParams = require("../../../../addons/lib/action-schema-params.cjs");
var Drawer = require("../../../../addons/lib/drawer-sheet.cjs");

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
  // 抽屉是命令式压栈的，render 闭包会攥住打开那一刻的 state：保存后的勾选态、
  // 底条上的「保存中／已保存／失败原因」都靠这两个 ref 读到最新值。
  var snapRef = react.useRef(null);
  var toastRef = react.useRef("");
  var savingRef = react.useRef("");
  snapRef.current = snap;
  toastRef.current = toast;
  savingRef.current = saving;
  /** 状态变化后再让栈顶重画一次：store 只在 push/replace 时通知订阅者。 */
  function refreshTopPanel() {
    var top = panels.current.top();
    if (top) panels.current.replace(top);
  }
  react.useEffect(function () { refreshTopPanel(); }, [snap, toast, saving]);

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
  /** 来源的可读名：locale 里有专名就用专名，没登记过的新来源降级显示原始 id。 */
  function originName(o) {
    var key = "action_origin_" + o;
    var label = t(key);
    if (!label || label === key) return o;
    return label;
  }
  /** 来源的一句话说明；没登记过就给空串，不留占位。 */
  function originDesc(o) {
    var key = "action_origin_" + o + "_desc";
    var text = t(key);
    if (!text || text === key) return "";
    return text;
  }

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
    var actionName = action.name;
    panels.current.push({
      id: "actions-" + actionName,
      kind: "full",
      title: action.name,
      subtitle: action.domain,
      closeAnimation: "none",
      render: function () {
        // 从 snapRef 取最新的 action：保存来源后 snap 会换新对象，闭包里的 action 已经旧了。
        var live = action;
        var cache = snapRef.current;
        if (cache && Array.isArray(cache.actions)) {
          var found = cache.actions.filter(function (a) { return a && a.name === actionName; })[0];
          if (found) live = found;
        }
        var supported = Array.isArray(live.originsDeclared) ? live.originsDeclared : ORIGINS;
        var origins = Array.isArray(live.origins) ? live.origins : [];
        var locked = actionName === PINNED;
        var busy = savingRef.current === actionName;
        var note = toastRef.current;
        // 底条配色按提示的性质给：保存失败是 danger，被拒（至少留一个来源 / 置顶项只读）是 warn，
        // 保存成功是 ok，其余（正在保存、操作说明）保持 muted，避免把「操作被拒」画成成功。
        var tone = !note ? "idle"
          : note.indexOf(t("action_origins_failed")) === 0 ? "danger"
            : note === t("action_origins_saved") ? "ok"
              : (note === t("action_origins_empty") || note === t("action_origins_pinned")) ? "warn"
                : "idle";
        return Drawer.Sheet(h, {
          className: "wbdrawer-action",
          // 常驻底条：保存反馈贴在手边，正文滚到第 5 个参数时仍然看得见结果。
          footer: jsx.jsx("div", {
            className: "wbh-action-status",
            role: "status",
            "aria-live": "polite",
            "data-tone": busy ? "idle" : tone,
            children: busy ? t("action_origins_saving") : (note || t("action_origins_foot_hint")),
          }),
        }, [
          live.description ? jsx.jsx("div", { className: "wbh-card wbh-card-sub", children: live.description }) : null,
          jsx.jsxs("div", { className: "wbh-section", children: [
            jsx.jsx("div", { className: "wbh-section-title", children: t("action_params") + " · " + (rows.length ? String(rows.length) : t("action_no_params")) }),
            rows.length ? jsx.jsx("div", { className: "wbh-card wbh-params", children: rows.map(function (row) {
              return jsx.jsxs("div", { className: "wbh-param", "data-required": row.required ? "1" : "0", children: [
                jsx.jsxs("div", { className: "wbh-param-head", children: [
                  jsx.jsx("span", { className: "wbh-param-name", children: row.name }),
                  // 必填不靠文字色：徽标本身带色块与前置圆点，读屏走 aria-label。
                  jsx.jsx("span", {
                    className: "wbh-param-badge",
                    "data-required": row.required ? "1" : "0",
                    "aria-label": row.required ? t("action_param_required") : t("action_param_optional"),
                    children: row.required ? t("action_param_required") : t("action_param_optional"),
                  }),
                  jsx.jsx("span", { className: "wbh-param-type", children: row.type || "any" }),
                ] }),
                row.description ? jsx.jsx("div", { className: "wbh-param-desc", children: row.description }) : null,
              ] }, row.name);
            }) }) : jsx.jsx("div", { className: "wbh-hint", children: t("action_no_params") }),
          ] }),
          jsx.jsxs("div", { className: "wbh-section", children: [
            jsx.jsx("div", { className: "wbh-section-title", children: t("action_origins") }),
            jsx.jsx("div", { className: "wbh-hint", children: locked ? t("action_origins_pinned") : t("action_origins_hint") }),
            jsx.jsx("div", { className: "wbh-card wbh-origins", children: ORIGINS.filter(function (o) { return supported.indexOf(o) >= 0; }).map(function (o) {
              var on = origins.indexOf(o) >= 0;
              return jsx.jsxs("label", { className: "wbh-origin", "data-on": on ? "1" : "0", children: [
                jsx.jsx("input", {
                  type: "checkbox",
                  "data-origin": o,
                  "aria-label": originName(o),
                  checked: on,
                  disabled: locked || busy,
                  onChange: function () { toggleOrigin(live, o); },
                }),
                jsx.jsxs("span", { className: "wbh-origin-text", children: [
                  jsx.jsx("span", { className: "wbh-origin-name", children: originName(o) }),
                  jsx.jsx("span", { className: "wbh-origin-desc", children: originDesc(o) }),
                ] }),
                jsx.jsx("span", { className: "wbh-origin-mark", "aria-hidden": "true", children: on ? "✓" : "" }),
              ] }, o);
            }) }),
          ] }),
        ]);
      },
    });
  }

  var model = {
    lang: lang, domains: domains, actions: actions, total: all.length,
    picked: picked, pickedCount: picked.length, query: query, setQuery: setQuery,
    loading: loading, err: err, toast: toast, saving: saving,
    ensure: ensure, reload: load, toggleDomain: toggleDomain, pickAll: pickAll, toggleOrigin: toggleOrigin,
    openDomains: openDomains, openAction: openAction,
    fill: fill, originLabel: originName,
  };

  // 「列表」只是合并页里的一个页签：壳由合并页统一给（页头、页签、返回按钮），这里只画内容。
  // 仍是「容器持状态 + 每档一个独立壳」：裁决结果决定用宽档共享视图还是卡片流。
  var resolved = HostVariants.resolvePanelVariant("actions", props.display);
  var variantId = resolved.id === "default" ? "wide" : resolved.id;
  return h(resolved.component, Object.assign({}, props, {
    React: react, h: h, model: model, panels: panels.current,
    hostApi: hostApi(),
    variant: "actions." + variantId,
    variantId: variantId,
    embedded: props.embedded === true,
  }));
}

module.exports = { HostActionsPage: HostActionsPage, ORIGINS: ORIGINS, PINNED: PINNED };
