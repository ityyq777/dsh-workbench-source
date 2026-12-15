"use strict";
/**
 * 宿主客户端的 action → domain 路由表。
 *
 * 旧实现按 action 名的前缀猜域：`tags.dataTables` → `wb-addon-tags`。一旦跨插件调用
 * 的不是「前缀恰好等于插件 id」，或者插件 id 与 action 前缀不一致，请求就会发到错误
 * 的域路径上并 404。这里改为读取宿主注册表快照 `/workbench/api/schema` 里的
 * `actions[].name` 与 `actions[].domain`，由宿主给出权威归属。
 *
 * 约束：
 * - 不新增后端 action，schema 是宿主已有只读接口；
 * - 快照失败、超时或 action 不在表里时回退旧前缀规则，并只告警一次；
 * - 快照按 TTL 复用，`domains-changed`（安装/卸载插件）时调用 reset() 让它重取。
 */

var HOST_DOMAIN = "wb-shell";
var ADDON_PREFIX = "wb-addon-";
var SCHEMA_PATH = require("../../shared/api-base.cjs").API_BASE + "/schema";
var SCHEMA_TTL = 60000;
var SCHEMA_TIMEOUT = 3000;
var FAILURE_COOLDOWN = 5000;
var WARN_LIMIT = 200;

module.exports = function createActionRoutes(options) {
  var opts = options || {};
  var fetchImpl = opts.fetch;
  var registry = opts.registry;
  var warn = typeof opts.warn === "function" ? opts.warn : function () {};
  var now = typeof opts.now === "function" ? opts.now : function () { return Date.now(); };

  /** action 名 → domainId；null 表示还没成功取到。 */
  var table = null;
  var tableAt = 0;
  var loading = null;
  var failedAt = 0;
  var warned = new Set();

  function warnOnce(message, detail) {
    if (warned.has(message)) return;
    if (warned.size >= WARN_LIMIT) warned.clear();
    warned.add(message);
    warn(message, detail);
  }

  /** 旧行为：wb.* 归宿主，其余按第一个点号前的前缀尝试匹配已注册插件。 */
  function legacyTarget(currentId, name) {
    if (name.indexOf("wb.") === 0) return HOST_DOMAIN;
    var dot = name.indexOf(".");
    if (dot > 0) {
      var hinted = ADDON_PREFIX + name.slice(0, dot);
      if (hinted !== currentId && registry && typeof registry.has === "function" && registry.has(hinted)) return hinted;
    }
    return currentId;
  }

  function loadTable() {
    if (table && now() - tableAt < SCHEMA_TTL) return Promise.resolve(table);
    if (loading) return loading;
    if (failedAt && now() - failedAt < FAILURE_COOLDOWN) return Promise.resolve(null);

    var timer = null;
    var request = Promise.resolve()
      .then(function () { return fetchImpl(SCHEMA_PATH); })
      .then(function (res) {
        if (!res || typeof res.json !== "function") throw new Error("schema 响应缺少 json()");
        return res.json();
      })
      .then(function (snapshot) {
        var next = new Map();
        var actions = snapshot && Array.isArray(snapshot.actions) ? snapshot.actions : [];
        actions.forEach(function (entry) {
          if (!entry || !entry.name || !entry.domain) return;
          next.set(String(entry.name), String(entry.domain));
        });
        table = next;
        tableAt = now();
        failedAt = 0;
        return next;
      })
      .catch(function (error) {
        failedAt = now();
        warn("[dsh-workbench] action→domain 映射读取失败，回退旧前缀路由", error);
        return null;
      });

    var timeout = new Promise(function (resolve) {
      timer = setTimeout(function () { resolve(null); }, SCHEMA_TIMEOUT);
    });

    loading = Promise.race([request, timeout]).then(function (result) {
      if (timer) clearTimeout(timer);
      // 超时先到但 schema 稍后成功时，下一次调用仍能命中 table。
      loading = null;
      if (result) return result;
      if (table) return table;
      warnOnce("[dsh-workbench] action→domain 映射读取超时，本次回退旧前缀路由");
      return null;
    });
    return loading;
  }

  /**
   * 解析一次 action 调用的目标域。永远 resolve，不因 schema 失败阻断业务调用。
   * @param {string} currentId 当前插件域 id（apiFor 入参）
   * @param {string} action action 名
   * @returns {Promise<string>} 目标 domainId
   */
  function targetFor(currentId, action) {
    var name = String(action || "");
    if (name.indexOf("wb.") === 0) return Promise.resolve(HOST_DOMAIN);
    return loadTable().then(function (map) {
      if (map && map.has(name)) return map.get(name);
      warnOnce("[dsh-workbench] action 未在宿主注册表中找到归属域，回退旧前缀路由：" + name);
      return legacyTarget(currentId, name);
    });
  }

  /** 插件目录变化（domains-changed）后丢弃快照，下次调用重新读取注册表。 */
  function reset() {
    table = null;
    tableAt = 0;
    loading = null;
    failedAt = 0;
  }

  return {
    targetFor: targetFor,
    reset: reset,
    legacyTarget: legacyTarget,
    // 测试与诊断用：不暴露给业务代码。
    _debug: function () { return table ? Array.from(table.entries()) : null; },
  };
};

module.exports.ADDON_PREFIX = ADDON_PREFIX;
module.exports.HOST_DOMAIN = HOST_DOMAIN;
