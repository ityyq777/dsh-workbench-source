"use strict";
// 域标题可能是本地化对象，拼接与渲染前统一归一。
var pickTitle = require("../parts/title-text.cjs").pickTitle;
/**
 * 宿主的「数据」与「配置」两个一级视图。
 *
 * 子插件的这两页由各自域提供 dataTables/dataQuery/configGet/configSet；宿主不是
 * 业务插件，对应的元 action 挂在 wb-shell 域下的 wb.* 前缀（见
 * packages/shell/src/actions/host-data.ts）。这里只负责把共享视图接上去：
 * 数据页复用 packages/addons/lib/data-view.cjs，配置页复用共享的开关与数字输入，
 * 不另写一套表格和表单。
 */
var React = require("react");
var createDataView = require("../../../addons/lib/data-view.cjs");
var CloudSettings = require("../pages/account/cloud-settings.cjs");
var ConfigForm = require("../pages/config/config-form.cjs");
var schemes = require("../../../addons/lib/config-scheme-bar.cjs");
var createDisclosure = require("../../../addons/lib/disclosure.cjs").createDisclosure;
var DomainsMod = require("./host-config-domains.cjs");

// 折叠外壳按 React 实例只造一次。组件工厂被写在渲染函数里时，每帧都会产出新的组件类型，
// React 认不出是同一个组件，于是整块 `<details>` 连同里面的行和输入框一起卸载重挂——
// 手机上表现为「打字几秒后页面像刷新、软键盘收起、刚打的字没了」（焦点与本地草稿随 DOM 消失）。
// 与 event-payload-overlay.cjs 的 MODALS 同一种处理：同一个 React 只造一次外壳组件。
var DISCLOSURES = new Map();
function disclosureFor(react) {
  var cached = DISCLOSURES.get(react);
  if (cached) return cached;
  var made = createDisclosure(react).Disclosure;
  DISCLOSURES.set(react, made);
  return made;
}
var DomainsConfig = DomainsMod.DomainsConfig;

/**
 * 数据页的目录由宿主 action 下发（wb.dataTables）：宿主内置平台表 + 各业务域声明
 * 或暴露的表，按域分组。页面不再维护一份表名清单——之前这里少了自动化三张表，
 * 与宿主白名单对不上，正是这次收敛掉的问题。
 */
/** 备份偏好用的表候选：只列「持久 + 有独立导出键」的表，与后端可导出口径一致。 */
function backupTablesOf(deps) {
  var out = [];
  (deps.addons || []).filter(function (a) { return a.backup && a.backup.export; }).forEach(function (a) {
    var defs = a.tableDefs || (a.tables || []).map(function (name) { return { name: name }; });
    defs.forEach(function (def) {
      if (def.persistence !== "persistent" || def.backupKey === null) return;
      out.push({ id: a.id + "." + def.name, title: (pickTitle(a.title, deps.lang) || a.id) + " · " + (def.label || def.name) });
    });
  });
  return out;
}

function catalogLoader(api) {
  return api.call("wb.dataTables", {});
}

/**
 * 数据页展示项（每页条数、系统列、已删除行）以宿主配置为唯一真相：
 * 读 wb.configGet 的界面组，映射成共享数据视图认的 `data.*` 键；读不到时回落到默认值，
 * 保证数据页在配置接口异常时仍能浏览（只是不跟随用户设置）。
 */
var DISPLAY_DEFAULTS = { "data.pageSize": 50, "data.showSystemColumns": false, "data.includeDeleted": false };

function useHostDisplayConfig(api) {
  var s = React.useState(null);
  var wrap = s[0], setWrap = s[1];
  React.useEffect(function () {
    var active = true;
    var call = api && typeof api.call === "function" ? api.call("wb.configGet", {}) : Promise.reject(new Error("no api"));
    call.then(function (reply) {
      var body = reply && reply.result !== undefined ? reply.result : reply;
      var values = (body && body.values) || {};
      var size = Number(values["ui.dataPageSize"]);
      if (!active) return;
      setWrap({
        ready: true,
        values: {
          "data.pageSize": [20, 50, 100, 200].indexOf(size) >= 0 ? size : DISPLAY_DEFAULTS["data.pageSize"],
          "data.showSystemColumns": values["ui.dataShowSystemColumns"] === true,
          "data.includeDeleted": values["ui.dataIncludeDeleted"] === true,
        },
      });
    }).catch(function () {
      if (active) setWrap({ ready: true, values: DISPLAY_DEFAULTS });
    });
    return function () { active = false; };
  }, []);
  return wrap || { ready: false, values: DISPLAY_DEFAULTS };
}

// createDataView 返回的是 { DataView }，这里取组件本身；直接拿工厂返回值当组件会触发
// React #130（元素类型是对象），整页白屏。
var HostDataView = createDataView({
  domain: "wb",
  prefix: "wbh",
  tables: [],
  tablesLoader: catalogLoader,
  useConfig: useHostDisplayConfig,
}).DataView;

function hostApi(api) {
  return {
    call: function (action, args) {
      return api.post("/domains/wb-shell/actions/" + encodeURIComponent(action), args || {});
    },
  };
}

async function configAction(api, action, args, t) {
  var reply = await hostApi(api).call(action, args);
  var body = reply && reply.result !== undefined ? reply.result : reply;
  if (!body || !body.values || reply.ok === false) throw new Error((reply && reply.error) || t("config_read_error"));
  return Object.assign({ ready: true, items: [], overrides: {}, schemes: [] }, body);
}

// 在打开页面时读取一次方案；本次操作的手工调整保留在页面内。
function PreferenceView(props) {
  var React = props.React;
  var state = React.useState(null), prefs = state[0], setPrefs = state[1];
  React.useEffect(function () {
    var active = true;
    configAction(props.api, "wb.configGet", {}, props.t).then(function (data) {
      if (active) setPrefs({ values: data.values });
    }).catch(function (e) {
      if (active) setPrefs({ values: {}, error: String(e.message || e) });
    });
    return function () { active = false; };
  }, []);
  if (!prefs) return React.createElement("div", { className: "wb-msg" }, props.t("loading"));
  return React.createElement(React.Fragment, null,
    prefs.error && React.createElement("div", { className: "wb-err", role: "alert" }, props.t("config_fallback") + " " + prefs.error),
    React.createElement(props.component, Object.assign({}, props, { preferences: prefs.values })));
}

function pageShell(deps, title, desc, body) {
  var jsx = deps.jsx;
  return jsx.jsxs("div", { className: "wb-root", children: [
    jsx.jsxs("div", { className: "wb-inner wb-wide", children: [
      deps.head(title, desc),
      body,
    ] }),
  ] });
}

/** 数据视图本体（不含页面骨架）：合并页把它放进「浏览」页签的面板里。 */
function dataBody(deps) {
  return deps.jsx.jsx(HostDataView, { api: hostApi(deps.api), lang: deps.lang });
}

function dataPage(deps) {
  return pageShell(deps, deps.t("tab_data"), deps.t("data_desc"), dataBody(deps));
}

/**
 * 偏好行渲染：配置页的普通分组与「云端」卡共用同一套行。
 * options.disabled 整体禁用；options.disabledIds 按 id 单独锁住（例如循环关闭时锁住间隔）；
 * options.onSave 覆盖保存回调（云端卡保存后要顺手刷新调度状态）。
 */
function configRows(deps, view, items, options) {
  var opts = options || {};
  // 行怎么画交给共享表单：这里只把「当前值 + 覆盖项 + 禁用原因 + 上下文」翻成 props。
  return ConfigForm.ConfigRows({
    React: deps.React,
    items: items,
    values: view.state.values,
    overrides: view.state.overrides,
    busy: view.busy,
    disabled: opts.disabled === true,
    disabledIds: opts.disabledIds,
    lang: deps.lang,
    t: deps.t,
    context: opts.context || null,
    modules: (deps.addons || []).filter(function (a) { return a.backup && a.backup.export; }),
    tables: backupTablesOf(deps),
    resetLabel: deps.t("reset_default"),
    onSave: opts.onSave || view.onSave,
    onReset: view.onReset,
  });
}

/**
 * 主从面板里宿主项的内容：方案栏 + 审计/数据备份分组 + 云端设置卡。
 * 渲染与保存逻辑与合并前一致，只是不再单独占页面最上方；云端偏好行仍按声明注入卡内。
 */
function hostConfigPane(deps, view) {
  var jsx = deps.jsx;
  var t = deps.t;
  var state = view.state;
  if (state.error) return jsx.jsx("div", { className: "wb-err", children: state.error });
  if (!state.ready) return jsx.jsx("div", { className: "wb-msg", children: t("loading") });
  // 宿主各板块与业务域共用同一个折叠外壳（共享 disclosure），避免这里再手写 wb-card + h3。
  var Disc = disclosureFor(deps.React);
  function groupBlock(group, groupRows) {
    return jsx.jsx(Disc, {
      className: "wbh-config-group",
      title: pickTitle(group.title, deps.lang) || group.key,
      meta: t("config_group_meta").replace("{n}", String(group.items.length)),
      defaultOpen: true,
      children: groupRows,
    });
  }
  var cloudItems = state.items.filter(function (item) { return (item.group || "通用") === "云端"; });
  var cloudRows = null;
  if (cloudItems.length) {
    // 条件判断交给声明（configRows 内统一过滤），这里只负责把行交出去。
    cloudRows = function (options) {
      return configRows(deps, view, cloudItems, options);
    };
  }
  return jsx.jsxs("div", { className: "wbh-domain-pane-body", children: [
    jsx.jsx(schemes.SchemeBar, {
      prefix: "wbh", lang: deps.lang, schemes: state.schemes, activeId: state.scheme && state.scheme.id, busy: view.busy,
      copy: { none: t("config_scheme_none"), defaultHint: t("config_scheme_default"), syncedHint: t("config_scheme_local"),
        confirmDelete: t("config_scheme_delete"), fromDefault: t("config_scheme_from_default") },
      onCreate: function (name, from) { view.onScheme("Create", { name: name, from: from }); },
      onRename: function (id, name) { view.onScheme("Rename", { id: id, name: name }); },
      onDelete: function (id) { view.onScheme("Delete", { id: id }); },
      onActivate: function (id) { view.onScheme("Activate", { id: id }); },
    }, "schemes"),
    // 普通分组交给共享表单：条件过滤、空组丢弃、控件映射都不在这里重复；外壳统一走折叠面板。
    ConfigForm.ConfigForm({
      React: deps.React,
      items: state.items.filter(function (item) { return (item.group || "通用") !== "云端"; }),
      values: state.values,
      overrides: state.overrides,
      busy: view.busy,
      lang: deps.lang,
      t: t,
      actionOptions: state.actionOptions || [],
      modules: (deps.addons || []).filter(function (a) { return a.backup && a.backup.export; }),
    tables: backupTablesOf(deps),
      resetLabel: t("reset_default"),
      onSave: view.onSave,
      onReset: view.onReset,
      renderGroup: groupBlock,
    }),
    // 云端块同样收进折叠面板：卡片头和标题由折叠头承担，内容用 bare 模式避免双层边框。
    jsx.jsx(Disc, {
      className: "wbh-config-group",
      title: t("cloud_card_title"),
      defaultOpen: true,
      children: jsx.jsx(CloudSettings, {
        React: deps.React, jsx: jsx, api: deps.api, t: t, bare: true,
        preferenceRows: cloudRows,
        onPreferenceSave: view.onSave,
      }),
    }),
  ] });
}

/**
 * 配置页的纯渲染部分：页面只剩一个「目录 + 详情」面板。
 * 宿主偏好作为目录首项交给 DomainsConfig（`host.pane`），业务域由它自己按声明渲染；
 * `view` 里带 state/busy/toast 与保存、重置两个回调，方便自测时不用真的发请求。
 */
function configBody(deps, view) {
  var jsx = deps.jsx;
  var t = deps.t;
  var state = view.state;
  return pageShell(deps, t("tab_config"), t("config_desc"), [
    jsx.jsx(DomainsConfig, {
      React: deps.React, jsx: jsx, lang: deps.lang, call: hostApi(deps.api).call,
      resetDefault: t("reset_default"),
      schemeCopy: {
        none: t("config_scheme_none"), defaultHint: t("config_scheme_default"),
        syncedHint: t("config_scheme_local"), confirmDelete: t("config_scheme_delete"),
        fromDefault: t("config_scheme_from_default"),
      },
      host: {
        key: DomainsMod.HOST_KEY,
        label: t("config_host"),
        hint: t("config_host_hint"),
        // 目录副标题沿用「当前方案名」口径；没有方案时交给 DomainsConfig 显示「默认值」。
        meta: state.ready && !state.error && state.scheme ? state.scheme.name : "",
        badge: state.overrides ? Object.keys(state.overrides).length : 0,
        pane: hostConfigPane(deps, view),
      },
    }, "domains"),
    view.toast ? jsx.jsx("div", { className: "wb-toast", children: view.toast }) : null,
  ]);
}

/**
 * 自动化「允许调用的 action」候选项：复用宿主已有的 actionCatalog（已过滤硬底线与 automation 自身）。
 * 取不到时返回空数组，配置页退化成「只显示已选值」但不阻塞保存。
 */
function configActionCatalog(api) {
  return hostApi(api).call("host.automation.actionCatalog", {}).then(function (reply) {
    var body = reply && reply.result !== undefined ? reply.result : reply;
    var items = body && Array.isArray(body.items) ? body.items : [];
    return items.map(function (row) {
      return { name: String(row.name || ""), domain: String(row.domain || ""), description: String(row.description || "") };
    }).filter(function (row) { return row.name; });
  }).catch(function () { return []; });
}

function configPage(deps) {
  var React = deps.React;
  var api = deps.api;
  var stateS = React.useState({ ready: false, items: [], values: {}, overrides: {}, error: "" });
  var state = stateS[0], setState = stateS[1];
  var busyS = React.useState(false);
  var busy = busyS[0], setBusy = busyS[1];
  var toastS = React.useState("");
  var toast = toastS[0], setToast = toastS[1];
  React.useEffect(function () {
    var active = true;
    Promise.all([configAction(api, "wb.configGet", {}, deps.t), configActionCatalog(api)]).then(function (both) {
      var data = both[0];
      if (active) setState(Object.assign({}, data, { actionOptions: both[1] }));
    }).catch(function (e) {
      if (active) setState({ ready: true, error: String(e.message || e) });
    });
    return function () { active = false; };
  }, []);

  async function mutate(action, args) {
    setBusy(true);
    try {
      var next = await configAction(api, action, args, deps.t);
      setState(Object.assign({}, next, { actionOptions: state.actionOptions }));
      setToast(deps.t("config_saved"));
    } catch (e) { setToast(String(e.message || e)); }
    finally { setBusy(false); }
  }
  return configBody(deps, { state: state, busy: busy, toast: toast,
    onSave: function (id, value) { return mutate("wb.configSet", { values: { [id]: value } }); },
    onReset: function (id) { return mutate("wb.configReset", { ids: [id] }); },
    onScheme: function (verb, args) { return mutate("wb.configScheme" + verb, args); },
  });
}

/**
 * 组件外壳：路由分支渲染 ConfigView，而不是直接调用 configPage()，
 * 否则页面 hooks 会挂到 WorkbenchPage 上，切路由时抛 React #310。
 */
function ConfigView(props) {
  return configPage(props);
}

module.exports = { PreferenceView: PreferenceView, dataPage: dataPage, dataBody: dataBody, configPage: configPage, configBody: configBody, configRows: configRows, hostConfigPane: hostConfigPane, ConfigView: ConfigView, DataView: HostDataView, hostApi: hostApi };
