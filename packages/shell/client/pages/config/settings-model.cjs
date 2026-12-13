"use strict";
/**
 * 设置页的状态容器：目录数据 + 宿主偏好快照 + 面板栈。
 *
 * 为什么把状态抬到壳外面：三档壳（窄/紧凑/pad）结构不同，但目录条目、宿主偏好的读写、
 * 子页面板的打开方式完全一样；状态留在壳里会让切档重发请求，也会把 Wb 的两套配置通道
 * （宿主 wb.config* / 业务域 wb.configCenter*）各复制一遍。
 *
 * 子页内容复用既有渲染：宿主导出 host-pages.cjs 的 hostConfigPane，业务域用
 * host-config-domains.cjs 的 domainPane —— 这里只补「按域取快照 + 写回」，不重写控件。
 */
var React = require("react");
var PM = require("../../../../addons/lib/panel-host.cjs");
var HostPages = require("../../host/host-pages.cjs");
var DomainsMod = require("../../host/host-config-domains.cjs");
var pickTitle = require("../../parts/title-text.cjs").pickTitle;
var SettingsParts = require("./settings-parts.cjs");

var HOST_KEY = DomainsMod.HOST_KEY;

function unwrap(reply, action) {
  if (reply && reply.ok === false) throw new Error(reply.error || action || "request failed");
  return reply && reply.result !== undefined ? reply.result : reply;
}

/** 配置读取：必须带 values，缺了说明接口形状不对，宁可报错也不要画一个空表单。 */
function readConfig(call, action, args) {
  return call(action, args).then(function (reply) {
    var body = unwrap(reply, action);
    if (!body || !body.values) throw new Error("config_read_error");
    return Object.assign({ ready: true, items: [], overrides: {}, schemes: [] }, body);
  });
}

/**
 * 业务域目录：只取列表，快照留到打开子页时再读（懒加载，首屏不发 N 个请求）。
 *
 * hostApi.call 给的是完整信封 {ok,result}，这里必须解包——以前直接读 body.domains，
 * 于是目录永远是空数组，配置页对着一堆有配置的插件显示「没有可配置的插件」。
 */
function readDomains(call) {
  return call("wb.configCenterDomains", {}).then(function (reply) {
    var body = unwrap(reply, "wb.configCenterDomains");
    return (body && body.domains) || [];
  });
}

function useSettingsModel(props) {
  var api = props.api;
  var t = props.t;
  var lang = props.lang || "zh";
  var addons = props.addons || [];
  var jsx = props.jsx;
  var call = HostPages.hostApi(api).call;

  var hostS = React.useState({ ready: false, items: [], values: {}, overrides: {}, error: "" });
  var hostState = hostS[0], setHostState = hostS[1];
  var busyS = React.useState(false);
  var busy = busyS[0], setBusy = busyS[1];
  var toastS = React.useState("");
  var toast = toastS[0], setToast = toastS[1];
  var domS = React.useState(null);
  var domains = domS[0], setDomains = domS[1];
  var errS = React.useState("");
  var error = errS[0], setError = errS[1];

  var deps = { jsx: jsx, React: React, t: t, lang: lang, addons: addons, api: api };
  var storeRef = React.useRef(null);
  if (!storeRef.current) storeRef.current = PM.createStore();

  function loadHost() {
    Promise.all([
      readConfig(call, "wb.configGet", {}),
      // 自动化候选 action：取不到就退化成空列表，不阻塞保存。
      call("host.automation.actionCatalog", {}).then(function (reply) {
        var body = unwrap(reply, "host.automation.actionCatalog");
        var items = (body && Array.isArray(body.items) ? body.items : []).map(function (row) {
          return { name: String(row.name || ""), domain: String(row.domain || ""), description: String(row.description || "") };
        }).filter(function (row) { return row.name; });
        return items;
      }).catch(function () { return []; }),
    ]).then(function (both) {
      setHostState(Object.assign({}, both[0], { actionOptions: both[1] }));
    }).catch(function (e) {
      setHostState({ ready: true, error: String(e.message || e) });
    });
  }

  React.useEffect(function () {
    loadHost();
    readDomains(call).then(function (list) {
      setDomains(list);
    }).catch(function (e) {
      setDomains([]);
      setError(String(e.message || e));
    });
  }, []);

  function mutateHost(action, args) {
    setBusy(true);
    return readConfig(call, action, args).then(function (next) {
      setHostState(Object.assign({}, next, { actionOptions: hostState.actionOptions }));
      if (props.onHostValues) props.onHostValues(next.values);
      setToast(t("config_saved"));
    }).catch(function (e) {
      setToast(String(e.message || e));
    }).finally(function () { setBusy(false); });
  }

  var hostView = {
    state: hostState,
    busy: busy,
    onSave: function (id, value) {
      var values = {};
      values[id] = value;
      return mutateHost("wb.configSet", { values: values });
    },
    onReset: function (id) { return mutateHost("wb.configReset", { ids: [id] }); },
    onScheme: function (verb, args) { return mutateHost("wb.configScheme" + verb, args); },
  };

  // 目录条目：宿主固定第一项，其余是已注册的业务域；副标题口径与宽档目录一致。
  var entries = [];
  entries.push({
    key: HOST_KEY, host: true,
    label: t("config_host"),
    hint: t("config_host_hint"),
    meta: hostState.ready && !hostState.error && hostState.scheme ? hostState.scheme.name : "",
    badge: hostState.overrides ? Object.keys(hostState.overrides).length : 0,
  });
  (domains || []).forEach(function (item) {
    entries.push({
      key: item.domain,
      host: false,
      label: String(item.domain || "").replace(/^wb-addon-/, ""),
      hint: item.domain,
      meta: item.activeSchemeName || t("config_scheme_default"),
      badge: item.overrideCount || 0,
    });
  });

  /** 打开子页：整屏 push，宿主与业务域各用各的既有 pane 渲染。 */
  function openDomain(entry) {
    storeRef.current.push({
      id: "config:" + entry.key,
      kind: "full",
      title: entry.host ? t("config_host") : pickTitle(entry.label, lang) || entry.key,
      subtitle: entry.host ? t("config_host_hint") : String(entry.key),
      render: function (ctx) {
        // 面板内容区不带水平内边距（它被所有面板共用），配置面板必须自带这一层，
        // 否则分组卡片贴着屏幕边缘。见 settings-parts.cjs 的 paneBody。
        if (entry.host) {
          return SettingsParts.paneBody(jsx, jsx.jsx("div", { className: "wbh-settings-pane", children: HostPages.hostConfigPane(deps, hostView) }));
        }
        return SettingsParts.paneBody(jsx, jsx.jsx(SettingsParts.DomainPaneView, {
          React: React, jsx: jsx, t: t, lang: lang, domain: entry.key, call: call, close: ctx && ctx.close,
        }));
      },
    });
  }

  /** 备份与导入：四种动作合成同一个整屏面板（见 backup-flow.cjs），不再散成多个弹窗。 */
  function openBackup(initialMode) {
    var BackupFlow = require("../data/backup-flow.cjs").BackupFlow;
    storeRef.current.push({
      id: "config:backup",
      kind: "full",
      title: t("backup_flow_title"),
      render: function (ctx) {
        return jsx.jsx(BackupFlow, {
          React: React, jsx: jsx, h: jsx.jsx, t: t, lang: lang, addons: addons,
          initialMode: initialMode || "export", close: ctx && ctx.close,
        });
      },
    });
  }

  return {
    store: storeRef.current,
    deps: deps,
    entries: entries,
    hostView: hostView,
    hostState: hostState,
    busy: busy,
    toast: toast,
    toastSet: setToast,
    error: error,
    domains: domains || [],
    reload: function () { loadHost(); readDomains(call).then(setDomains).catch(function () {}); },
    call: call,
    openDomain: openDomain,
    openBackup: openBackup,
  };
}

module.exports = {
  useSettingsModel: useSettingsModel,
  HOST_KEY: HOST_KEY,
  readConfig: readConfig,
  unwrap: unwrap,
};
