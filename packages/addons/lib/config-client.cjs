"use strict";
/**
 * 插件客户端读取宿主统一配置中心的共享入口。
 *
 * 0.19.0 起各插件不再自带配置页，也不再注册 <域>.configGet 一类兼容 action：
 * 配置与方案只由宿主配置中心（wb.configCenterGet / Set / Reset / Scheme*）维护。
 * 本模块把「取快照 → 合并声明默认值 → 组件内状态」这套重复逻辑收在两处：
 *
 * - useConfig(api, domain, fallback)：React 视图用，形状兼容旧 configView.useConfig；
 * - readConfig(api, domain, fallback, ttlMs)：非 React 模块（悬浮球、通知器、弹幕层）用，
 *   带进程内 TTL 缓存与同域并发去重，宿主未就绪时回退 fallback。
 *
 * api 允许为空：没有 api.call 的挂载点（如弹幕覆盖层）直接向 wb-shell 域发请求。
 * 本文件只依赖 react，不 import 任何业务域，避免共享层反向依赖插件。
 */

var React = require("react");

var BASE = "/workbench/api";
var HOST_DOMAIN = "wb-shell";
var DEFAULT_TTL = 30000;

/** domain → { at, values, snapshot }；只缓存成功读到的快照。 */
var cache = new Map();
/** domain → Promise，避免同一域并发读时打多份请求。 */
var inflight = new Map();
/** domain → Set<fn>，供 subscribeConfigChange 做本地缓存失效通知。 */
var listeners = new Map();
var events = null;
var eventRefs = 0;

/**
 * 域 id 归一：视图里习惯写短名（"sites"、"tasks"），宿主配置中心只认完整域 id
 * （"wb-addon-sites"）。归一位于入口，缓存键与订阅键也因此统一，避免同一域读两次。
 */
function domainId(raw) {
  var id = String(raw == null ? "" : raw).trim();
  if (!id) return id;
  if (id.indexOf("wb-addon-") === 0 || id === "wb-shell" || id.indexOf("wb-shell") === 0) return id;
  return "wb-addon-" + id;
}

function mergeValues(fallback, values) {
  var out = {};
  var base = fallback && typeof fallback === "object" ? fallback : {};
  var key;
  for (key in base) {
    if (Object.prototype.hasOwnProperty.call(base, key)) out[key] = base[key];
  }
  if (values && typeof values === "object") {
    for (key in values) {
      if (Object.prototype.hasOwnProperty.call(values, key)) out[key] = values[key];
    }
  }
  return out;
}

/** api.call 返回 { ok, result, text, domainId } 信封；测试替身可能直接回数据。 */
function unwrap(reply) {
  if (reply && typeof reply === "object" && Object.prototype.hasOwnProperty.call(reply, "result")) return reply.result;
  return reply;
}

function fetchHost(action, args) {
  return fetch(BASE + "/domains/" + HOST_DOMAIN + "/actions/" + encodeURIComponent(action), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(args || {}),
  }).then(function (res) {
    return res.json().catch(function () {
      return { ok: false, error: "HTTP " + res.status };
    });
  });
}

/** 调宿主 action：有 api.call 走它（宿主客户端已把 wb.* 路由到 wb-shell），否则直连 HTTP。 */
function callHost(api, action, args) {
  if (api && typeof api.call === "function") {
    // api.call 可能同步抛（动作未注册、宿主路由缺失、测试替身只认本域 action）：
    // 包一层，把它变成「失败回执」而不是让渲染期同步崩掉。
    try {
      return Promise.resolve(api.call(action, args)).catch(function (error) {
        return { ok: false, error: String((error && error.message) || error) };
      });
    } catch (error) {
      return Promise.resolve({ ok: false, error: String((error && error.message) || error) });
    }
  }
  if (typeof fetch !== "function") return Promise.reject(new Error("当前环境没有 fetch，读不到宿主配置中心"));
  return fetchHost(action, args);
}

/** 宿主快照 → 本模块内部统一形状。 */
function toSnapshot(body) {
  var reply = unwrap(body);
  if (!reply || typeof reply !== "object") throw new Error("宿主配置中心没有返回快照");
  if (reply.error) throw new Error(String(reply.error));
  var declared = reply.declared && typeof reply.declared === "object" ? reply.declared : {};
  return {
    values: reply.values && typeof reply.values === "object" ? reply.values : {},
    items: Array.isArray(declared.items) ? declared.items : [],
    groups: Array.isArray(declared.groups) ? declared.groups : [],
    overrides: reply.overrides && typeof reply.overrides === "object" ? reply.overrides : {},
    schemes: Array.isArray(reply.schemes) ? reply.schemes : [],
    activeSchemeId: reply.activeSchemeId || null,
  };
}

function notify(domain, payload) {
  var set = listeners.get(domain);
  if (!set) return;
  set.forEach(function (fn) {
    try {
      fn(payload);
    } catch (error) {
      /* 单个订阅者出错不影响其它订阅者与缓存刷新 */
    }
  });
}

function storeSnapshot(domain, snapshot) {
  cache.set(domain, { at: Date.now(), values: snapshot.values, snapshot: snapshot });
}

function loadSnapshot(api, domain) {
  return callHost(api, "wb.configCenterGet", { domain: domain }).then(toSnapshot);
}

/**
 * 读取某域生效值（声明默认值 + 当前方案覆盖项）。
 * 命中 TTL 缓存直接返回；失败时用 fallback 合并上次缓存，绝不因此抛错挡住界面。
 */
function readConfig(api, domain, fallback, ttlMs) {
  domain = domainId(domain);
  var ttl = typeof ttlMs === "number" ? ttlMs : DEFAULT_TTL;
  var hit = cache.get(domain);
  if (hit && Date.now() - hit.at < ttl) return Promise.resolve(mergeValues(fallback, hit.values));
  if (inflight.has(domain)) {
    return inflight.get(domain).then(
      function (values) { return mergeValues(fallback, values); },
      function () { return mergeValues(fallback, hit ? hit.values : null); },
    );
  }
  var pending = loadSnapshot(api, domain).then(function (snapshot) {
    storeSnapshot(domain, snapshot);
    notify(domain, { reason: "read", values: snapshot.values });
    return snapshot.values;
  });
  inflight.set(domain, pending);
  var clear = function () { inflight.delete(domain); };
  pending.then(clear, clear);
  return pending.then(
    function (values) { return mergeValues(fallback, values); },
    function () { return mergeValues(fallback, hit ? hit.values : null); },
  );
}

/** 写入配置（悬浮球拖动后保存位置这类单点写入），成功后同步本地缓存。 */
function writeConfig(api, domain, values) {
  domain = domainId(domain);
  return callHost(api, "wb.configCenterSet", { domain: domain, values: values || {} }).then(function (body) {
    var snapshot = toSnapshot(body);
    storeSnapshot(domain, snapshot);
    notify(domain, { reason: "set", values: snapshot.values });
    return snapshot.values;
  });
}

/** 手动作废某域缓存：外部已有事件通道时调它，下次读取自然回到宿主。 */
function invalidateConfig(domain) {
  domain = domainId(domain);
  cache.delete(domain);
}

/**
 * 订阅宿主配置变更（尽力而为）：宿主通过 SSE 的 domain-event 投递 host.config-changed。
 * 浏览器没有 EventSource 时不建立连接，仅保留 TTL 兜底；返回退订函数。
 */
function subscribeConfigChange(api, domain, cb) {
  domain = domainId(domain);
  if (typeof window === "undefined" || typeof window.EventSource !== "function") return function () {};
  var set = listeners.get(domain);
  if (!set) {
    set = new Set();
    listeners.set(domain, set);
  }
  var handler = typeof cb === "function" ? cb : function () {};
  set.add(handler);
  if (!events) {
    events = new window.EventSource(BASE + "/events");
    events.addEventListener("domain-event", function (event) {
      var payload;
      try {
        payload = JSON.parse(event.data);
      } catch (error) {
        return;
      }
      if (!payload || payload.event !== "host.config-changed") return;
      var data = payload.data || {};
      var target = data.domain || payload.domainId;
      if (!target) return;
      invalidateConfig(target);
      notify(target, data);
    });
  }
  eventRefs += 1;
  var closed = false;
  return function () {
    if (closed) return;
    closed = true;
    set.delete(handler);
    if (!set.size) listeners.delete(domain);
    eventRefs -= 1;
    if (eventRefs <= 0 && events) {
      try { events.close(); } catch (error) { /* 已断开 */ }
      events = null;
      eventRefs = 0;
    }
  };
}

/**
 * React 视图读配置：形状兼容旧 configView.useConfig(api, fallback)。
 * ready=false 时视图照旧显示加载态；宿主不可用时用 fallback 渲染并带 error，避免白屏。
 * 第四个参数供测试/隔离渲染传入自定义 React 运行时（hooks 实现可能不同）。
 */
function useConfig(api, domain, fallback, ReactImpl) {
  var R = ReactImpl || React;
  domain = domainId(domain);
  // 首帧形状：不依赖 useMemo，隔离渲染环境只实现 useState/useEffect 也能工作。
  var initial = {
    ready: false,
    values: mergeValues(fallback, null),
    items: [],
    groups: [],
    overrides: {},
    schemes: [],
    activeSchemeId: null,
    error: "",
  };
  var state = R.useState(initial);
  var current = state[0];
  var set = state[1];
  R.useEffect(function () {
    var alive = true;
    loadSnapshot(api, domain).then(
      function (snapshot) {
        if (!alive) return;
        storeSnapshot(domain, snapshot);
        set({
          ready: true,
          values: mergeValues(fallback, snapshot.values),
          items: snapshot.items,
          groups: snapshot.groups,
          overrides: snapshot.overrides,
          schemes: snapshot.schemes,
          activeSchemeId: snapshot.activeSchemeId,
          error: "",
        });
      },
      function (error) {
        if (!alive) return;
        set(function (prev) {
          return {
            ready: true,
            values: prev.values,
            items: prev.items,
            groups: prev.groups,
            overrides: prev.overrides,
            schemes: prev.schemes,
            activeSchemeId: prev.activeSchemeId,
            error: String((error && error.message) || error),
          };
        });
      },
    );
    return function () {
      alive = false;
    };
  }, [api, domain]);
  return current;
}

module.exports = {
  domainId: domainId,
  useConfig: useConfig,
  readConfig: readConfig,
  writeConfig: writeConfig,
  invalidateConfig: invalidateConfig,
  subscribeConfigChange: subscribeConfigChange,
};
