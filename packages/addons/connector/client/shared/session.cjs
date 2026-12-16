"use strict";
// connector 的模块级会话：视图筛选、展开项、重跑中状态、Notice 与面板栈挂在这里
// （按 api 实例分桶）；数据请求、缓存、去重与域事件失效统一交给宿主共享查询层。
// 壳只负责画，换壳不重发请求、不丢筛选。
var C = require("../ui/common.cjs");
var PS = require("../../../lib/panel-host.cjs");
var Query = require("../../../lib/client/query.cjs");

var sessions = new WeakMap();
var EVENT_RULE = { event: "connector.changed" };
// 这些查询会被来源/条目/运行记录的变化影响；驱动与保险箱凭据列表不跟着刷新。
var EVENT_REFRESHED = {
  "connector.sourceList": true,
  "connector.runList": true,
  "connector.stats": true,
  "connector.itemList": true,
  "connector.status": true,
};

function createSession() {
  return {
    view: Object.create(null),
    panels: Object.create(null),
    running: Object.create(null),
    runningAll: false,
    notice: null,
    listeners: [],
  };
}

function sessionOf(api) {
  var s = api ? sessions.get(api) : null;
  if (!s) {
    s = createSession();
    if (api) sessions.set(api, s);
  }
  return s;
}

function notify(api) {
  var s = sessionOf(api);
  s.listeners.slice().forEach(function (fn) {
    try {
      fn();
    } catch (e) {
      // 单个订阅者出错不拖垮其它壳。
    }
  });
}

/** 刷新某个 action 仍在使用的查询分支（列表、带筛选的列表、统计一起更新）。 */
function refreshActions(api, actions) {
  var layer = Query.layerFor(api);
  layer.invalidate(function (entry) {
    return entry && actions.indexOf(entry.action) >= 0;
  });
  // 写操作完成后的刷新不等节流窗口；与稍后到达的同域事件共用 pending，不会重复发一轮。
  layer.flush();
}

function setNotice(api, notice) {
  sessionOf(api).notice = notice;
  notify(api);
}

function useSession(React, api) {
  var s = sessionOf(api);
  var tick = React.useState(0);
  React.useEffect(function () {
    function bump() {
      tick[1](function (n) {
        return n + 1;
      });
    }
    s.listeners.push(bump);
    return function () {
      var i = s.listeners.indexOf(bump);
      if (i >= 0) s.listeners.splice(i, 1);
    };
  }, [api]);
  return s;
}

function useQuery(React, api, action, args) {
  var q = Query.useQuery(React, api, {
    action: action,
    args: args || {},
    // 旧会话在来源存活期间一直复用 ok/loading 结果；需要更新时由写操作或域事件显式失效。
    staleTime: Infinity,
    invalidateOn: EVENT_REFRESHED[action] ? [EVENT_RULE] : [],
  });
  return {
    key: q.key,
    loading: q.loading || q.fetching,
    data: q.data === undefined ? null : q.data,
    error: q.error || "",
    hasData: !!q.data,
    refresh: function () {
      return q.refetch();
    },
  };
}

/** 视图状态：筛选、选中、展开、滚动位置都在这里；默认值只在第一次挂载时写入。 */
function useViewState(React, api, view, defaults) {
  useSession(React, api);
  var s = sessionOf(api);
  if (!s.view[view]) s.view[view] = Object.assign({}, defaults);
  var state = s.view[view];
  function patch(next) {
    Object.keys(next).forEach(function (k) {
      state[k] = next[k];
    });
    notify(api);
  }
  return [state, patch];
}

function panelsOf(api, view) {
  var s = sessionOf(api);
  if (!s.panels[view]) s.panels[view] = PS.createStore();
  return s.panels[view];
}

/** 重跑单个来源：按钮立刻进「运行中」，完成后刷新来源/运行记录/统计。 */
function runSource(api, src) {
  var s = sessionOf(api);
  s.running[src.id] = true;
  notify(api);
  return C.call(api, "connector.sourceRun", { id: src.id, force: false }).then(
    function (r) {
      delete s.running[src.id];
      refreshActions(api, ["connector.sourceList", "connector.runList", "connector.stats"]);
      notify(api);
      return r;
    },
    function (e) {
      delete s.running[src.id];
      setNotice(api, { tone: "error", text: "重跑失败：" + C.errText(e) });
      throw e;
    },
  );
}

/** 运行全部启用的来源：一次并发，结束只刷新一轮。 */
function runAll(api, sources) {
  var s = sessionOf(api);
  var targets = (sources || []).filter(function (x) {
    return x.enabled !== false;
  });
  if (!targets.length) return Promise.resolve([]);
  s.runningAll = true;
  targets.forEach(function (x) {
    s.running[x.id] = true;
  });
  notify(api);
  var jobs = targets.map(function (src) {
    return C.call(api, "connector.sourceRun", { id: src.id, force: false }).catch(function (e) {
      setNotice(api, { tone: "error", text: "「" + src.name + "」重跑失败：" + C.errText(e) });
      return null;
    });
  });
  return Promise.all(jobs).then(function (out) {
    s.runningAll = false;
    targets.forEach(function (x) {
      delete s.running[x.id];
    });
    refreshActions(api, ["connector.sourceList", "connector.runList", "connector.stats"]);
    notify(api);
    return out;
  });
}

/** 局部更新来源（暂停/启用、绑定凭据、投递开关都走它）。 */
function updateSource(api, id, patch) {
  return C.call(api, "connector.sourceUpdate", Object.assign({ id: id }, patch)).then(function (r) {
    refreshActions(api, ["connector.sourceList", "connector.stats"]);
    notify(api);
    return r;
  });
}

function deleteSource(api, src) {
  return C.call(api, "connector.sourceDelete", { id: src.id }).then(function (r) {
    refreshActions(api, ["connector.sourceList", "connector.stats"]);
    notify(api);
    return r;
  });
}

/** 保存来源：源存在就 update，否则 create；成功后刷新来源列表。 */
function saveSource(api, form) {
  var payload = {
    name: String(form.name || "").trim(),
    driver: form.driver,
    config: form.config || {},
    scheduleSec: form.driver === "webhook" ? 0 : Number(form.scheduleSec) || 0,
    sink: form.sink,
    enabled: !!form.enabled,
    secretId: form.secretId || "",
  };
  var p = form.id ? C.call(api, "connector.sourceUpdate", Object.assign({ id: form.id }, payload)) : C.call(api, "connector.sourceCreate", payload);
  return p.then(function (r) {
    refreshActions(api, ["connector.sourceList", "connector.stats"]);
    notify(api);
    return r;
  });
}

module.exports = {
  sessionOf: sessionOf,
  notify: notify,
  refreshActions: refreshActions,
  setNotice: setNotice,
  useSession: useSession,
  useQuery: useQuery,
  useViewState: useViewState,
  panelsOf: panelsOf,
  runSource: runSource,
  runAll: runAll,
  updateSource: updateSource,
  deleteSource: deleteSource,
  saveSource: saveSource,
};
