"use strict";
/**
 * 共享客户端查询层：useQuery / useAction。
 *
 * 目标（替代各插件手写的 useState + useEffect + 自增 tick）：
 * - loading / error 内置，重取时保留上一份数据，页面不闪空；
 * - 同参数并发去重：同一个缓存键只有一条在途请求，后到的调用者共享结果；
 * - 卸载即 abort：最后一个使用者释放时，用 AbortController 取消在途请求；
 * - 缓存键规范：`<domain>::<action>::<参数稳定序列化>`，参数按字典序序列化，
 *   保证 `{a:1,b:2}` 与 `{b:2,a:1}` 命中同一条缓存；
 * - 事件失效：查询声明 `invalidateOn`（事件名 + 可选匹配函数/键模式），
 *   宿主 domain-event 到达时只失效命中的查询，同一事件窗口内合并成一轮重取；
 * - 断线重连：连接从断到通时对「仍有人在看」的查询补一轮兜底全量。
 *
 * 不引入第三方依赖；React 一律 require("react")（构建时 external）。
 */

var React = require("react");

// 默认不把跨挂载的数据当新鲜货：新订阅者先用缓存渲染，再补一条请求（与旧 useLoad 行为一致，
// 但保留上一份数据不闪空）。需要更长的复用窗口时由页面传 staleTime。
var DEFAULT_STALE_TIME = 0;
var DEFAULT_THROTTLE = 80;
var DEFAULT_MAX_ENTRIES = 200;

/** 参数稳定序列化：对象键排序，数组保序；函数/undefined 归一成占位符。 */
function stableStringify(value) {
  var seen = [];
  function walk(node) {
    if (node === undefined) return "undefined";
    if (node === null) return "null";
    var type = typeof node;
    if (type === "function") return "[function]";
    if (type === "number" || type === "boolean") return String(node);
    if (type === "bigint") return node.toString() + "n";
    if (type === "string") return JSON.stringify(node);
    if (type !== "object") return JSON.stringify(String(node));
    if (seen.indexOf(node) >= 0) return "[circular]";
    seen.push(node);
    var out;
    if (Array.isArray(node)) {
      out = "[" + node.map(walk).join(",") + "]";
    } else {
      var keys = Object.keys(node).sort();
      out = "{" + keys.map(function (k) { return JSON.stringify(k) + ":" + walk(node[k]); }).join(",") + "}";
    }
    seen.pop();
    return out;
  }
  return walk(value);
}

/** 缓存键规范：domain::action::参数。插件不要自己拼字符串，统一走这里。 */
function makeKey(domain, action, args) {
  return String(domain || "-") + "::" + String(action || "-") + "::" + stableStringify(args || {});
}

/** 解包宿主 {ok,result} 信封，并把失败整理成可读错误（带域与 action 上下文）。 */
function unwrapResult(response, domain, action) {
  if (response && response.ok === false) {
    var message = response.error || response.message || "服务端拒绝了这次调用";
    var err = new Error("域 " + domain + " 的 action " + action + " 调用失败：" + message);
    err.payload = response;
    if (response.code !== undefined) err.code = response.code;
    throw err;
  }
  return response && response.result !== undefined ? response.result : response;
}

/** 键模式匹配：支持 `*` 通配，其余按子串包含；用于 invalidateOn.keys。 */
function matchKeyPattern(pattern, key) {
  if (!pattern) return true;
  var parts = String(pattern).split("*");
  if (parts.length === 1) return key.indexOf(parts[0]) >= 0;
  var rest = key;
  for (var i = 0; i < parts.length; i += 1) {
    var part = parts[i];
    if (!part) continue;
    var at = rest.indexOf(part);
    if (at < 0) return false;
    rest = rest.slice(at + part.length);
  }
  return true;
}

function normalizeRules(spec, options) {
  var rules = []
    .concat(spec && spec.invalidateOn ? spec.invalidateOn : [])
    .concat(options && options.invalidateOn ? options.invalidateOn : []);
  return rules
    .map(function (rule) {
      if (!rule) return null;
      if (typeof rule === "string") return { event: rule };
      if (!rule.event) return null;
      return rule;
    })
    .filter(Boolean);
}

/**
 * 查询层：与 React 无关的核心。hooks 只是它的薄包装，测试可以直接驱动这一层。
 * @param {{now?:Function,setTimeout?:Function,clearTimeout?:Function,staleTime?:number,throttleMs?:number,maxEntries?:number}} config
 */
function createQueryLayer(config) {
  var cfg = config || {};
  var now = cfg.now || function () { return Date.now(); };
  var setTimer = cfg.setTimeout || function (fn, ms) { return setTimeout(fn, ms); };
  var clearTimer = cfg.clearTimeout || function (id) { clearTimeout(id); };
  var throttleMs = cfg.throttleMs === undefined ? DEFAULT_THROTTLE : cfg.throttleMs;
  var staleTime = cfg.staleTime === undefined ? DEFAULT_STALE_TIME : cfg.staleTime;
  var maxEntries = cfg.maxEntries || DEFAULT_MAX_ENTRIES;

  var entries = new Map(); // key -> entry
  var eventIndex = new Map(); // "domain::event" -> Set(entry)
  var pending = new Set(); // 待失效的 key（同一窗口合并成一轮）
  var timer = null;
  var bound = null; // {api, offEvent, offConn}
  var lastConnected = null;
  var stats = { requests: 0, rounds: 0, errors: 0, aborted: 0, releases: 0 };

  function emit(entry) {
    entry.listeners.forEach(function (fn) {
      try { fn(entry.snap); } catch (e) { console.error(e); }
    });
  }

  function setState(entry, patch) {
    var next = {};
    for (var k in entry.snap) next[k] = entry.snap[k];
    for (var j in patch) next[j] = patch[j];
    entry.snap = next;
    emit(entry);
  }

  function abortEntry(entry, reason) {
    if (!entry.controller) return;
    try { entry.controller.abort(reason || "released"); stats.aborted += 1; } catch (e) { /* 老浏览器忽略 */ }
    entry.controller = null;
    entry.inflight = null;
  }

  /** 真正发起一次请求；调用方已保证 entry.inflight 为空。 */
  function start(entry, force) {
    if (entry.inflight) return entry.inflight;
    var controller = typeof AbortController === "function" ? new AbortController() : null;
    entry.controller = controller;
    var seq = entry.seq + 1;
    entry.seq = seq;
    stats.requests += 1;
    setState(entry, { fetching: true, status: entry.snap.data === undefined || force === "cold" ? "loading" : entry.snap.status, error: "" });

    var callArgs = [entry.action, entry.args];
    if (controller) callArgs.push({ signal: controller.signal });
    // 同步发起：retain 之后立刻算「在途」，避免同帧内的 release 与去重判断落空。
    var started;
    try {
      if (!entry.api) throw new Error("查询层未绑定宿主的 api，无法调用 action " + entry.action);
      started = Promise.resolve(entry.api.call.apply(entry.api, callArgs));
    } catch (e) {
      started = Promise.reject(e);
    }
    var promise = started
      .then(function (response) { return unwrapResult(response, entry.domain, entry.action); })
      .then(function (data) {
        if (entry.seq !== seq) return undefined; // 已被更新的一轮取代
        entry.inflight = null;
        entry.controller = null;
        entry.stale = false;
        setState(entry, { status: "success", data: data, error: "", fetching: false, updatedAt: now() });
        return data;
      })
      .catch(function (e) {
        if (entry.seq !== seq) return undefined;
        entry.inflight = null;
        entry.controller = null;
        if (e && (e.name === "AbortError" || (controller && controller.signal.aborted))) {
          // 主动 abort 不算错误：保留旧数据，状态回到未取。
          setState(entry, { fetching: false, status: entry.snap.data === undefined ? "idle" : "success" });
          return undefined;
        }
        stats.errors += 1;
        setState(entry, { status: "error", error: readableError(e), fetching: false });
        throw e;
      });
    entry.inflight = promise;
    // 共享给后来者：调用方若已卸载，吞掉这条 rejection 避免 unhandledRejection。
    promise.catch(function () {});
    return promise;
  }

  function readableError(e) {
    if (!e) return "查询失败";
    if (typeof e === "string") return e;
    return e.message || e.error || String(e);
  }

  function ensureRules(entry, rules) {
    entry.rules = rules;
    rules.forEach(function (rule) {
      var idxKey = entry.domain + "::" + rule.event;
      var set = eventIndex.get(idxKey);
      if (!set) { set = new Set(); eventIndex.set(idxKey, set); }
      set.add(entry);
    });
  }

  function rulesMatch(entry, event, data) {
    return entry.rules.some(function (rule) {
      if (rule.event !== event) return false;
      if (typeof rule.match === "function") {
        try { return Boolean(rule.match(data, entry.args)); } catch (e) { return false; }
      }
      if (rule.keys) {
        var patterns = Array.isArray(rule.keys) ? rule.keys : [rule.keys];
        return patterns.some(function (pattern) { return matchKeyPattern(pattern, entry.key); });
      }
      return true;
    });
  }

  function evictIfNeeded() {
    if (entries.size <= maxEntries) return;
    var idle = [];
    entries.forEach(function (entry) { if (entry.users === 0 && !entry.inflight) idle.push(entry); });
    idle.sort(function (a, b) { return (a.snap.updatedAt || 0) - (b.snap.updatedAt || 0); });
    for (var i = 0; i < idle.length && entries.size > maxEntries; i += 1) drop(idle[i]);
  }

  function drop(entry) {
    entries.delete(entry.key);
    entry.rules.forEach(function (rule) {
      var set = eventIndex.get(entry.domain + "::" + rule.event);
      if (set) { set.delete(entry); if (!set.size) eventIndex.delete(entry.domain + "::" + rule.event); }
    });
  }

  /**
   * 取得（或创建）一条查询句柄。spec = {action, args, domain?, invalidateOn?, staleTime?}
   * options = {invalidateOn?, staleTime?}
   */
  function observe(spec, options) {
    var opts = options || {};
    var domainDefault = spec.domain || (bound && bound.api && bound.api.domainId) || "-";
    var key = spec.key || makeKey(domainDefault, spec.action, spec.args);
    var entry = entries.get(key);
    if (!entry) {
      entry = {
        key: key,
        domain: domainDefault,
        action: spec.action,
        args: spec.args || {},
        api: bound && bound.api,
        users: 0,
        listeners: new Set(),
        inflight: null,
        controller: null,
        seq: 0,
        stale: true,
        rules: [],
        snap: { status: "idle", data: undefined, error: "", fetching: false, updatedAt: 0 },
      };
      entries.set(key, entry);
      evictIfNeeded();
    } else {
      entry.args = spec.args || entry.args;
      entry.action = spec.action || entry.action;
      entry.domain = domainDefault;
    }
    if (spec.api) entry.api = spec.api;
    ensureRules(entry, normalizeRules(spec, opts));
    if (!entry.api && bound) entry.api = bound.api;

    return {
      key: key,
      layer: layerApi,
      get snap() { return entry.snap; },
      get rules() { return entry.rules; },
      subscribe: function (fn) {
        entry.listeners.add(fn);
        return function () { entry.listeners.delete(fn); };
      },
      /** 标记还有人在看；首帧立刻取数（有新鲜缓存则直接命中）。 */
      retain: function (force) {
        entry.users += 1;
        if (!entry.api && bound) entry.api = bound.api;
        if (force || entry.stale || entry.snap.status === "idle" || entry.snap.status === "error") return start(entry);
        var ttl = spec.staleTime === undefined ? (opts.staleTime === undefined ? staleTime : opts.staleTime) : spec.staleTime;
        // ttl=0 表示「新订阅者一律补一条」，不能依赖毫秒差（同毫秒内会误判成新鲜）。
        if (ttl <= 0 || now() - (entry.snap.updatedAt || 0) >= ttl) return start(entry);
        return entry.inflight;
      },
      release: function () {
        entry.users = Math.max(0, entry.users - 1);
        stats.releases += 1;
        if (entry.users === 0) abortEntry(entry, "unmounted");
      },
      refetch: function () { return start(entry); },
      invalidate: function (hard) {
        entry.stale = true;
        if (hard && !entry.inflight) entry.snap = { status: "idle", data: entry.snap.data, error: "", fetching: false, updatedAt: 0 };
        if (entry.users > 0) return start(entry);
        return Promise.resolve();
      },
      abort: function () { abortEntry(entry, "manual"); },
      peek: function () { return entry; },
    };
  }

  function markStale(key) {
    var entry = entries.get(key);
    if (!entry) return;
    entry.stale = true;
  }

  /**
   * 收到宿主 domain-event：{domainId,event,data}。
   * 只把命中的查询排进待失效集合，同一 throttle 窗口合并成一轮重取。
   */
  function handleEvent(payload) {
    if (!payload || !payload.event) return 0;
    var domain = payload.domainId || payload.domain;
    var idxKey = String(domain) + "::" + String(payload.event);
    var set = eventIndex.get(idxKey);
    if (!set || !set.size) return 0;
    var hits = 0;
    set.forEach(function (entry) {
      if (!entries.has(entry.key)) return;
      if (!rulesMatch(entry, payload.event, payload.data)) return;
      pending.add(entry.key);
      hits += 1;
    });
    if (hits) scheduleFlush();
    return hits;
  }

  function scheduleFlush() {
    if (timer) return;
    timer = setTimer(function () { timer = null; flush(); }, throttleMs);
  }

  /** 把待失效集合落成一轮请求（每个 key 最多一条，在途的合并）。测试可直接调用。 */
  function flush() {
    if (timer) { clearTimer(timer); timer = null; }
    if (!pending.size) return [];
    var keys = Array.from(pending);
    pending.clear();
    stats.rounds += 1;
    keys.forEach(function (key) {
      var entry = entries.get(key);
      if (!entry) return;
      entry.stale = true;
      if (entry.users > 0) start(entry);
    });
    return keys;
  }

  function invalidate(match) {
    var keys = [];
    entries.forEach(function (entry) {
      if (!match || match(entry)) keys.push(entry.key);
    });
    keys.forEach(function (key) { pending.add(key); markStale(key); });
    if (keys.length) scheduleFlush();
    return keys;
  }

  /** 断线→恢复：对所有仍在被观察的查询补一轮兜底全量（空转时只标脏）。 */
  function refetchAll() {
    entries.forEach(function (entry) {
      entry.stale = true;
      if (entry.users > 0) pending.add(entry.key);
    });
    if (pending.size) scheduleFlush();
    return pending.size;
  }

  function onConnected(ok) {
    var was = lastConnected;
    lastConnected = Boolean(ok);
    if (was === false && ok === true) refetchAll();
  }

  var layerApi = {
    observe: observe,
    handleEvent: handleEvent,
    flush: flush,
    invalidate: invalidate,
    refetchAll: refetchAll,
    setConnected: onConnected,
    stats: function () { return { entries: entries.size, inflight: countInflight(), pending: pending.size, requests: stats.requests, rounds: stats.rounds, errors: stats.errors, aborted: stats.aborted }; },
    keys: function () { return Array.from(entries.keys()); },
    reset: function () {
      entries.forEach(function (entry) { abortEntry(entry, "reset"); });
      entries.clear();
      eventIndex.clear();
      pending.clear();
      if (timer) { clearTimer(timer); timer = null; }
      stats = { requests: 0, rounds: 0, errors: 0, aborted: 0, releases: 0 };
    },
    /** 绑定宿主能力：domain-event 订阅 + 连接状态；重复调用幂等。 */
    bind: function (api) {
      if (!api) return layerApi;
      if (bound && bound.api === api) return layerApi;
      layerApi.unbind();
      var offEvent = typeof api.subscribe === "function"
        ? api.subscribe(function (payload) { handleEvent(payload); })
        : function () {};
      var offConn = typeof api.onConnection === "function"
        ? api.onConnection(function (ok) { onConnected(ok); })
        : function () {};
      if (typeof api.isConnected === "function") lastConnected = Boolean(api.isConnected());
      bound = { api: api, offEvent: offEvent || function () {}, offConn: offConn || function () {} };
      return layerApi;
    },
    unbind: function () {
      if (!bound) return;
      try { bound.offEvent(); } catch (e) { /* 忽略 */ }
      try { bound.offConn(); } catch (e) { /* 忽略 */ }
      bound = null;
    },
    isBound: function () { return Boolean(bound); },
  };

  function countInflight() {
    var n = 0;
    entries.forEach(function (entry) { if (entry.inflight) n += 1; });
    return n;
  }

  return layerApi;
}

// ── 默认实例：按插件 api 分开，同一个插件内共享缓存与事件索引 ──
// 这份模块现在挂在宿主共享表上，所有插件拿到的是同一个模块对象；若只留一个单例，
// 后一个插件 bind(api) 会先把前一个的订阅解绑（bind 的 bound 是单槽），前一个插件的
// domain-event 刷新与连接状态会静默失效。宿主 apiFor 按插件 id 缓存 api 对象，同一个
// 插件跨挂载、跨视图拿到的是同一个引用，所以按 api 弱引用分实例既够用也不会漏。
var layerByApi = typeof WeakMap === "function" ? new WeakMap() : null;
var sharedLayer = null;

/** 无 api 的默认层：测试与非视图代码用，一个进程内仍是一份。 */
function defaultLayer() {
  if (!sharedLayer) sharedLayer = createQueryLayer();
  return sharedLayer;
}

function layerFor(api) {
  if (!api) return defaultLayer();
  if (!layerByApi) return defaultLayer().bind(api);
  var layer = layerByApi.get(api);
  if (!layer) {
    layer = createQueryLayer();
    layerByApi.set(api, layer);
  }
  return layer.bind(api);
}

/**
 * 查询 hook。
 * @param {object} React 插件视图拿到的 React（与 useLoad 同一约定：避免测试桩里的假 React 失配）
 * @param {object} api 插件视图拿到的 api（需要 domainId / call / subscribe / onConnection）
 * @param {{action:string,args?:object,domain?:string,key?:string,invalidateOn?:Array,staleTime?:number}} spec
 * @param {{invalidateOn?:Array,staleTime?:number,enabled?:boolean}} [options]
 * @returns {{status:string,loading:boolean,fetching:boolean,data:any,error:string,refetch:Function,invalidate:Function,key:string}}
 */
function useQuery(ReactImpl, api, spec, options) {
  var React = ReactImpl || require("react");
  var opts = options || {};
  var layer = layerFor(api);
  var handle = layer.observe(Object.assign({}, spec, { api: api }), opts);
  var initial = React.useState(handle.snap);
  var snap = initial[0];
  var setSnap = initial[1];
  var enabled = opts.enabled === undefined ? true : Boolean(opts.enabled);

  React.useEffect(function () {
    var off = handle.subscribe(function (next) { setSnap(next); });
    // 订阅瞬间对齐一次：effect 与首个响应之间不会丢更新。
    setSnap(handle.snap);
    if (enabled) handle.retain();
    return function () {
      off();
      if (enabled) handle.release();
    };
  }, [handle.key, enabled]);

  return {
    key: handle.key,
    status: snap.status,
    // 首帧（还没 retain）也算 loading：页面不会先闪一下空态再变加载中。
    loading: (snap.status === "loading" || snap.status === "idle") && snap.data === undefined,
    fetching: Boolean(snap.fetching),
    data: snap.data,
    error: snap.error || "",
    updatedAt: snap.updatedAt || 0,
    refetch: function () { return handle.refetch(); },
    invalidate: function (hard) { return handle.invalidate(hard); },
  };
}

/**
 * 变更 hook：给写操作提供 loading / error / abort，不参与查询缓存。
 * @returns {{run:Function,reset:Function,loading:boolean,error:string,data:any}}
 */
function useAction(ReactImpl, api, action, options) {
  var React = ReactImpl || require("react");
  var opts = options || {};
  var state = React.useState({ loading: false, error: "", data: null });
  var st = state[0];
  var setSt = state[1];
  var seq = React.useRef(0);
  var mounted = React.useRef(true);
  var controller = React.useRef(null);

  React.useEffect(function () {
    mounted.current = true;
    return function () {
      mounted.current = false;
      var ctl = controller.current;
      if (ctl && typeof ctl.abort === "function") { try { ctl.abort("unmounted"); } catch (e) { /* 忽略 */ } }
    };
  }, []);

  function run(args) {
    var my = seq.current + 1;
    seq.current = my;
    var ctl = typeof AbortController === "function" ? new AbortController() : null;
    controller.current = ctl;
    setSt({ loading: true, error: "", data: st.data });
    var callArgs = [action, args || {}];
    if (ctl) callArgs.push({ signal: ctl.signal });
    return Promise.resolve()
      .then(function () { return api.call.apply(api, callArgs); })
      .then(function (response) { return unwrapResult(response, opts.domain || api.domainId || "-", action); })
      .then(function (data) {
        if (seq.current === my && mounted.current) setSt({ loading: false, error: "", data: data });
        return data;
      })
      .catch(function (e) {
        if (e && (e.name === "AbortError" || (ctl && ctl.signal.aborted))) return undefined;
        var message = e && e.message ? e.message : String(e);
        if (seq.current === my && mounted.current) setSt({ loading: false, error: message, data: st.data });
        throw e;
      });
  }

  return {
    run: run,
    reset: function () { setSt({ loading: false, error: "", data: null }); },
    loading: st.loading,
    error: st.error,
    data: st.data,
  };
}

module.exports = {
  useQuery: useQuery,
  useAction: useAction,
  createQueryLayer: createQueryLayer,
  defaultLayer: defaultLayer,
  // 暴露按 api 取层的入口：插件写操作后要按 action 主动失效，并和事件失效共用同一份缓存。
  layerFor: layerFor,
  makeKey: makeKey,
  stableStringify: stableStringify,
  unwrapResult: unwrapResult,
  matchKeyPattern: matchKeyPattern,
  DEFAULT_STALE_TIME: DEFAULT_STALE_TIME,
  DEFAULT_THROTTLE: DEFAULT_THROTTLE,
};
