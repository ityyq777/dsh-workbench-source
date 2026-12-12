"use strict";
/**
 * 宿主配置页的主从面板：左侧目录（宿主 + 各业务域），右侧单域配置。
 *
 * 宿主自身偏好（审计、备份、云端）原本独立占页面最上方，现在作为目录里的固定首项
 * 「宿主」并入同一面板：右栏内容由 host-pages.cjs 组装后通过 `host.pane` 传进来，
 * 数据仍走 wb.configGet/Set/Reset 与 wb.configScheme*；业务域配置走 wb.configCenter*，
 * 声明（分组、控件、取值范围、默认值）在 registerDomain 时交给宿主，这里只按声明渲染。
 *
 * 控件全部复用 packages/addons/lib 下的共享件：switch / number-field / SchemeBar / Btn，
 * 不自建开关与数字输入。
 */
var React = require("react");
var h = React.createElement;
var createCommon = require("../../../addons/lib/client-common.cjs");
var schemes = require("../../../addons/lib/config-scheme-bar.cjs");
var ConfigForm = require("../pages/config/config-form.cjs");
var ConfigPane = require("../pages/config/config-pane.cjs");

var common = createCommon("wbh");

// 宿主自身配置在目录里的固定 key。业务域 id 取自插件包名，不会用这个前缀，避免撞键。
// 打开配置页默认停在宿主项上（用户要求「点击页面默认展示宿主相关的配置项」），
// 因此不再记忆上次选中的域：再次进入页面同样先看到宿主配置。
var HOST_KEY = "wb-shell";

var COPY = {
  zh: {
    empty: "当前没有可配置的插件。",
    loading: "读取配置中…",
    save: "保存",
    saved: "已保存",
    directory: "配置目录",
    schemeDefault: "默认值",
    overrideBadge: "已改 {n} 项",
    groupMeta: "{n} 项",
    groups: "配置分组",
    childrenTitle: "子分组",
    crumbLabel: "配置层级",
    localOnly: "该域配置只在本机生效，不参与云端同步。",
    groupDefault: "通用",
    noItems: "该域没有可配置项。",
  },
  en: {
    empty: "No add-on to configure yet.",
    loading: "Loading config…",
    save: "Save",
    saved: "Saved",
    directory: "Settings",
    schemeDefault: "defaults",
    overrideBadge: "{n} changed",
    groupMeta: "{n} items",
    groups: "Groups",
    childrenTitle: "Subgroups",
    crumbLabel: "Settings hierarchy",
    localOnly: "This domain's config stays on this device.",
    groupDefault: "General",
    noItems: "This domain has nothing to configure.",
  },
};

/**
 * 把宿主 action 的 { ok, result } 外壳解包成业务数据。
 * 页面直接读 result 里的 domains/declared/values；漏解包会拿到外壳并在渲染期抛错。
 */
function unwrapReply(reply, action) {
  if (reply && reply.ok === false) throw new Error(reply.error || action || "请求失败");
  return reply && reply.result !== undefined ? reply.result : reply;
}

function copyOf(lang) {
  return lang === "en" ? COPY.en : COPY.zh;
}

function shortName(domain) {
  return String(domain || "").replace(/^wb-addon-/, "");
}

/**
 * 右侧单域内容：不套卡片外壳，由主从布局的右栏负责。
 * 分组声明是扁平数组（可带 parent），层级、缩进、面包屑都由 config-pane.cjs 负责，
 * 这里只把快照里的值/覆盖项/方案栏翻成它的 props。
 */
function domainPane(props) {
  var t = props.t;
  var data = props.data;
  if (!data) return h("div", { className: "wb-msg" }, t.loading);
  if (data.error) return h("div", { className: "wb-err" }, data.error);
  // 声明缺失说明宿主没把该域的 config 登记进来（或返回形状不对），给可读错误而不是整页抛异常。
  if (!data.declared) return h("div", { className: "wb-err" }, t.noItems);
  var groups = (data.declared.groups || []).slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
  return h(ConfigPane.ConfigGroupedPane, {
    // 换域必须重挂：选中的分组与折叠态属于某个域的声明，不该跟着列表缓存漂到别的域。
    key: data.domain || "",
    groups: groups,
    items: data.declared.items || [],
    values: data.values,
    overrides: data.overrides,
    busy: props.busy,
    lang: props.lang,
    t: t,
    looseTitle: t.groupDefault,
    resetLabel: props.resetDefault,
    onSave: props.onSave,
    onReset: props.onReset,
    // 初始选中的分组：默认停在根，留出口给「从别处跳进某个分组」与测试定点检查。
    initialKey: props.initialKey,
    emptyText: t.noItems,
    copy: {
      groups: t.groups,
      rootTitle: props.rootLabel || t.groups,
      childrenTitle: t.childrenTitle,
      crumbLabel: t.crumbLabel,
      metaFormat: t.groupMeta,
      empty: t.noItems,
    },
    header: [
      h(schemes.SchemeBar, {
        key: "schemes",
        prefix: "wbh", lang: props.lang, schemes: data.schemes, activeId: data.activeSchemeId, busy: props.busy,
        copy: {
          none: t.schemeNone || "不使用方案（声明默认值）", defaultHint: t.schemeDefaultHint || "",
          syncedHint: t.schemeSyncedHint || "", confirmDelete: t.schemeConfirmDelete || "",
          fromDefault: t.schemeFromDefault || "",
        },
        onCreate: function (name, from) { props.onScheme("Create", { name: name, from: from }); },
        onRename: function (id, name) { props.onScheme("Rename", { id: id, name: name }); },
        onDelete: function (id) { props.onScheme("Delete", { id: id }); },
        onActivate: function (id) { props.onScheme("Activate", { id: id }); },
      }),
      data.declared.localOnly ? h("div", { key: "local", className: "wb-hint" }, t.localOnly) : null,
    ],
  });
}

/**
 * 左侧目录：每项一行（名称 + 当前方案名 + 已改动项数）。
 * `list` 里既有宿主项也有业务域项，统一按 { key, label, meta, badge } 读取；
 * 业务域条目仍兼容旧字段（domain / activeSchemeName / overrideCount），避免调用方各自适配。
 * 用 tablist/tab 语义表达主从关系，Tab 只进当前项，上下键在同级之间移动。
 */
function domainDirectory(props) {
  var t = props.t;
  var list = props.list || [];
  var selected = props.selected || "";
  return h("div", { className: "wbh-domain-list", role: "tablist", "aria-orientation": "vertical", "aria-label": t.directory },
    list.map(function (item, index) {
      var key = item.key || item.domain;
      var current = key === selected;
      var name = item.label || shortName(key);
      var meta = item.meta !== undefined ? item.meta : (item.activeSchemeName || t.schemeDefault);
      var badge = item.badge !== undefined ? item.badge : item.overrideCount;
      return h("button", {
        key: key,
        type: "button",
        role: "tab",
        id: "wbh-domain-tab-" + key,
        "aria-selected": current,
        "aria-controls": "wbh-domain-pane",
        tabIndex: current ? 0 : -1,
        className: "wbh-domain-item" + (item.host ? " is-host" : ""),
        onClick: function () { props.onSelect(key); },
        onKeyDown: function (event) {
          var k = event.key;
          var to = null;
          if (k === "ArrowDown" || k === "ArrowRight") to = Math.min(list.length - 1, index + 1);
          else if (k === "ArrowUp" || k === "ArrowLeft") to = Math.max(0, index - 1);
          else if (k === "Home") to = 0;
          else if (k === "End") to = list.length - 1;
          if (to === null) return;
          event.preventDefault();
          var next = list[to];
          var nextKey = next && (next.key || next.domain);
          if (!nextKey || nextKey === key) return;
          props.onSelect(nextKey);
          var el = typeof document !== "undefined" ? document.getElementById("wbh-domain-tab-" + nextKey) : null;
          if (el && el.focus) el.focus();
        },
      },
      h("span", { key: "name", className: "wbh-domain-item-name" }, name),
      h("span", { key: "meta", className: "wbh-domain-item-meta" },
        h("span", { key: "scheme" }, meta),
        badge > 0
          ? h("span", { key: "count", className: "wbh-domain-item-count" }, t.overrideBadge.replace("{n}", String(badge)))
          : null));
    }));
}

/**
 * 配置页唯一的「目录 + 详情」面板：目录首项固定是宿主，其余是业务域。
 * 宿主项的内容与数据由 host-pages.cjs 组装后经 `host.pane` 传入，这里只负责布局、
 * 选中态与惰性加载；两套 action（wb.config* / wb.configCenter*）仍各走各的通道。
 */
function DomainsConfig(props) {
  var t = copyOf(props.lang);
  // api.post 返回的是 { ok, result } 外壳，与 host-pages.cjs 的 configAction 保持同一解包口径；
  // 不解包会把外壳当数据，读到 undefined.declared 直接抛错，整块配置区不渲染。
  var call = function (action, args) {
    return props.call(action, args).then(function (reply) { return unwrapReply(reply, action); });
  };
  var hostEntry = props.host || null;
  var hostKey = hostEntry ? hostEntry.key : "";
  var listS = React.useState(null);
  var list = listS[0], setList = listS[1];
  var dataS = React.useState({});
  var data = dataS[0], setData = dataS[1];
  var selS = React.useState(hostKey);
  var selected = selS[0], setSelected = selS[1];
  var busyS = React.useState(false);
  var busy = busyS[0], setBusy = busyS[1];
  var toastS = React.useState("");
  var toast = toastS[0], setToast = toastS[1];

  function select(key) {
    setSelected(key);
  }

  function loadDomain(domain) {
    return call("wb.configCenterGet", { domain: domain }).then(function (snapshot) {
      setData(function (prev) {
        var next = Object.assign({}, prev);
        next[domain] = snapshot;
        return next;
      });
      return snapshot;
    }).catch(function (error) {
      setData(function (prev) {
        var next = Object.assign({}, prev);
        next[domain] = { domain: domain, error: common.errText(error) };
        return next;
      });
    });
  }

  React.useEffect(function () {
    var active = true;
    call("wb.configCenterDomains", {}).then(function (body) {
      if (!active) return;
      var domains = (body && body.domains) || [];
      setList(domains);
      // 默认停在宿主项；只有宿主项不存在（或它被移除）时才退回第一个业务域。
      setSelected(function (prev) {
        if (prev === hostKey) return prev;
        var known = domains.some(function (item) { return item.domain === prev; });
        return known ? prev : (hostKey || (domains[0] && domains[0].domain) || "");
      });
    }).catch(function (error) {
      if (active) setList([]);
      setToast(common.errText(error));
    });
    return function () { active = false; };
  }, []);

  // 懒加载：宿主项的数据由 host-pages.cjs 读取，这里不为它发 configCenterGet；
  // 已取过的域直接命中内存缓存，切回不再发请求。
  React.useEffect(function () {
    if (!selected || selected === hostKey) return;
    if (data[selected]) return;
    loadDomain(selected);
  }, [selected, list]);

  function mutate(domain, action, args, done) {
    setBusy(true);
    return call(action, Object.assign({ domain: domain }, args)).then(function (snapshot) {
      setData(function (prev) {
        var next = Object.assign({}, prev);
        next[domain] = snapshot;
        return next;
      });
      if (done) done(snapshot);
      setToast(t.saved);
    }).catch(function (error) {
      setToast(common.errText(error));
    }).finally(function () { setBusy(false); });
  }

  // 业务域列表还没回来时先只画宿主项：宿主配置不依赖 wb.configCenterDomains，
  // 首屏不必等这趟请求（它只影响目录后半段）。
  if (list === null && !hostKey) return h("div", { className: "wb-msg" }, t.loading);

  var entries = (list || []).map(function (item) {
    return {
      key: item.domain,
      label: shortName(item.domain),
      meta: item.activeSchemeName || t.schemeDefault,
      badge: item.overrideCount || 0,
    };
  });
  if (hostKey) {
    entries.unshift({
      key: hostKey,
      label: hostEntry.label || hostKey,
      meta: hostEntry.meta || t.schemeDefault,
      badge: hostEntry.badge || 0,
      host: true,
    });
  }
  if (!entries.length) return h("div", { className: "wb-msg" }, t.empty);

  var current = entries[0];
  entries.forEach(function (entry) { if (entry.key === selected) current = entry; });
  var schemeCopy = {
    schemeNone: props.schemeCopy && props.schemeCopy.none,
    schemeDefaultHint: props.schemeCopy && props.schemeCopy.defaultHint,
    schemeSyncedHint: props.schemeCopy && props.schemeCopy.syncedHint,
    schemeConfirmDelete: props.schemeCopy && props.schemeCopy.confirmDelete,
    schemeFromDefault: props.schemeCopy && props.schemeCopy.fromDefault,
    resetDefault: props.resetDefault,
  };
  var pane = current.host ? hostEntry.pane : domainPane(Object.assign(
    { t: t, lang: props.lang, busy: busy, data: data[current.key], rootLabel: current.label },
    schemeCopy,
    {
      onSave: function (key, value) {
        var values = {};
        values[key] = value;
        return mutate(current.key, "wb.configCenterSet", { values: values });
      },
      onReset: function (key) { return mutate(current.key, "wb.configCenterReset", { keys: [key] }); },
      onScheme: function (verb, args) {
        return mutate(current.key, "wb.configCenterScheme" + verb, args, function (snapshot) {
          // 方案动作会改「当前方案」，清掉缓存强制重读一次声明与值。
          loadDomain(snapshot.domain || current.key);
        });
      },
    }));

  return h("div", { className: "wbh-domains-config" },
    h("div", { className: "wbh-domains-split" },
      h(domainDirectory, { key: "dir", t: t, list: entries, selected: current.key, onSelect: select }),
      h("div", {
        key: "pane",
        className: "wb-card wbh-domain-card",
        id: "wbh-domain-pane",
        role: "tabpanel",
        "aria-labelledby": "wbh-domain-tab-" + current.key,
      },
      h("div", { className: "wb-card-head" },
        h("h3", null, current.label),
        current.host && hostEntry.hint
          ? h("span", { className: "wb-hint" }, hostEntry.hint)
          : h("span", { className: "wb-hint" }, current.host ? "" : current.key)),
      pane)),
    toast ? h("div", { className: "wb-toast" }, toast) : null);
}

module.exports = {
  DomainsConfig: DomainsConfig,
  COPY: COPY,
  HOST_KEY: HOST_KEY,
  // 兼容既有导出：控件映射已收进共享表单，这里转发同一份实现。
  itemControl: ConfigForm.itemControl,
  unwrapReply: unwrapReply,
  domainPane: domainPane,
  domainDirectory: domainDirectory,
};
