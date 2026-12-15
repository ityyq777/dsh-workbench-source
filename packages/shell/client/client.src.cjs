// 宿主客户端源码；既有 esbuild 链生成 client.js 原生单文件。
"use strict";
var react = require("react");
var jsx = require("react/jsx-runtime");
var h = react.createElement;
var NS = "workbench";
// 工作台 HTTP API 挂载前缀：桥、插件与宿主页统一从这里取，换前缀只需要改这一处。
var API_BASE = require("./shared/api-base.cjs").API_BASE;
var LOCALE = require("./locale/locale.cjs");

var CSS = require("./styles/styles.cjs");
var createPanellistIcon = require("./parts/panellist-icon.cjs");
var addonNav = require("./chrome/addon-nav.cjs")();
// 共享按钮/提示与错误文案：插件页的「迁移失败」面板不自己造 Button。
var common = require("../../addons/lib/client-common.cjs")("wb");
// 宿主「事件队列」页：队列三张表的运行视图 + 重投/清理。
var QueuePage = require("./pages/queue/event-queue-page.cjs");
// 跨插件界面插槽：目录（白名单）+ 注册表（纯逻辑）。贡献变更要通知页面重渲染。
var slotCatalog = require("./chrome/slot-catalog.cjs");
var slotRegistry = require("./chrome/slot-registry.cjs")(slotCatalog, function () { notifyStore(); });

// ── 子插件宿主桥（必须在任何 addon client.js 之前就位）──
var registry = new Map();     // addonId -> AddonClientModule
var listeners = new Set();    // 子插件事件订阅者
var eventListeners = new Set(); // 域事件订阅者（按事件类型过滤）
var apiCache = new Map();
var addonState = { addons: [], categories: null, loaded: false, shellVersion: "" };
// store 订阅走 useSyncExternalStore：只暴露「订阅 + 版本号快照」，不再手工 useState 自增。
var storeListeners = new Set();
var storeVersion = 0;
var cloudStatusListeners = new Set();
var sessionRole = require("./conversation/session-role.cjs");
var stream = null;
var lastAddonError = null;
// action → domain 路由表：归属以宿主注册表快照为准，缺失才回退前缀规则（见 action-routes.cjs）。
var actionRoutes = require("./pages/actions/action-routes.cjs")({
  fetch: function (path) { return fetch(path); },
  registry: registry,
  warn: function (message, detail) { console.warn(message, detail || ""); },
});



function notifyStore() {
  storeVersion += 1;
  storeListeners.forEach(function (fn) { try { fn(); } catch (e) { console.error(e); } });
}
// useSyncExternalStore 的两个参数：快照必须是稳定原语，否则每次渲染都判为新值会无限重渲染。
// 总览页要按 store 版本重算快照：插件是异步注册的，若只在挂载时取一次，
// 先打开总览页就会把「客户端一个都没注册」的结果缓存住（表现为满屏 E1、变体恒为 0）。
function getStoreVersion() { return storeVersion; }
function subscribeStore(fn) {
  storeListeners.add(fn);
  return function () { storeListeners.delete(fn); };
}
function getStoreSnapshot() { return storeVersion; }
/**
 * 云端状态通知：带补丁时（sync-status 事件）只合并进度，不再多打一发 /sync/status；
 * 不带补丁（sync-done / account-changed）才整体重拉一次。
 */
function notifyCloudStatus(patch) {
  cloudStatusListeners.forEach(function (fn) {
    try { fn(patch || null); } catch (e) { console.error(e); }
  });
}
function broadcast(payload) {
  listeners.forEach(function (fn) { try { fn(payload); } catch (e) { console.error(e); } });
  eventListeners.forEach(function (entry) {
    if (!entry.types.has(payload && payload.event)) return;
    try { entry.handler(payload); } catch (e) { console.error(e); }
  });
}
// 客户端能力探测：目录尚未加载时按可用处理，避免页面在启动阶段把入口藏掉；后端仍会兜底。
var caps = {
  has: function (domainId) {
    var id = String(domainId || "");
    if (!addonState.loaded) return true;
    return addonState.addons.some(function (item) { return item && item.id === id && item.enabled !== false; });
  },
};
function normalizeEventTypes(types) {
  var list = Array.isArray(types) ? types : [types];
  return new Set(list.filter(function (item) { return typeof item === "string" && item; }));
}
function apiFor(id) {
  var cached = apiCache.get(id);
  if (cached) return cached;
  var api = {
    // 当前实例所属域：共享查询层用它做缓存键的默认 domain。
    domainId: id,
    basePath: API_BASE,
    caps: caps,
    /**
     * 调用 action。目标域由宿主注册表快照（/workbench/api/schema）里的
     * action→domain 映射决定，不再按 action 名前缀猜；映射缺失时
     * action-routes.cjs 会回退旧前缀规则并告警一次。
     * 第三个参数 {signal} 供共享查询层在卸载时 abort 在途请求。
     */
    call: function (action, args, opts) {
      var name = String(action || "");
      var init = {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(args || {}),
      };
      if (opts && opts.signal) init.signal = opts.signal;
      return actionRoutes.targetFor(id, name).then(function (targetId) {
        return fetch(API_BASE + "/domains/" + encodeURIComponent(targetId) + "/actions/" + encodeURIComponent(action), init)
          .then(function (r) { return r.json(); })
          .catch(function (e) {
            // 网络层失败（含 abort）补上目标域，日志里能直接看出打到哪去了。
            var message = String((e && e.message) || e);
            return { ok: false, error: "请求域 " + targetId + " 失败：" + message };
          });
      }).catch(function (e) { return { ok: false, error: String((e && e.message) || e) }; });
    },
    // 只读 schema 快照：宿主 /workbench/api/schema 与 actions.list(detail=true) 同源，
    // 供工作台 Action 页渲染运行时注册；不走 action 执行链路，也不会产生审计记录。
    schema: function (domain) {
      var q = domain ? "?domain=" + encodeURIComponent(domain) : "";
      return fetch(API_BASE + "/schema" + q)
        .then(function (r) { return r.json(); })
        .catch(function (e) { return { ok: false, error: String((e && e.message) || e) }; });
    },
    subscribe: function (fn) { listeners.add(fn); return function () { listeners.delete(fn); }; },
    /**
     * 订阅宿主转发的域事件（走宿主唯一的那条 SSE，插件不再各开 EventSource）。
     * 只按事件类型精确匹配，不按 api.domainId 过滤：host.config-changed 由 wb-shell
     * 发出，目标域在 payload.data.domain 里，调用方按需自行判断。
     */
    onDomainEvent: function (types, handler) {
      if (typeof handler !== "function") return function () {};
      var entry = { types: normalizeEventTypes(types), handler: handler };
      eventListeners.add(entry);
      ensureStream();
      return function () { eventListeners.delete(entry); };
    },
    // 连接状态：共享查询层在「断→通」时补一轮兜底全量。
    isConnected: function () { return Boolean(streamState.connected); },
    onConnection: function (fn) {
      streamState.listeners.add(fn);
      return function () { streamState.listeners.delete(fn); };
    },
  };
  apiCache.set(id, api);
  return api;
}
// 插槽落点：贡献者拿到的 api 是它自己域的（跨域写入仍走它自己的 action 与审计）；
// 贡献变更沿用 store 通知链，注册晚于渲染也能补上。
var slotOutlet = require("./chrome/slot-outlet.cjs")(react, {
  registry: slotRegistry,
  apiFor: apiFor,
  navigate: function (addonId, viewId, params) { return addonNav.navigate(NS, addonId, viewId, params); },
  subscribe: subscribeStore,
});
function registerAddon(mod) {
  if (!mod || typeof mod.id !== "string" || !Array.isArray(mod.views)) {
    console.error("[dsh-workbench] registerAddon 参数不合法", mod);
    return;
  }
  // 同一个 id 重复注册（热重载）先撤掉旧贡献，否则新声明会被判成重复 id 而整批丢失。
  if (registry.has(mod.id)) slotRegistry.removeAddon(mod.id);
  registry.set(mod.id, mod);
  if (Array.isArray(mod.slots) && mod.slots.length) slotRegistry.addAll(mod.slots, mod.id);
  notifyStore();
}
function setAddons(list) {
  addonState.addons = Array.isArray(list) ? list : [];
  addonState.loaded = true;
  var alive = {};
  addonState.addons.forEach(function (a) { alive[a.id] = a; });
  registry.forEach(function (_m, id) {
    if (alive[id]) return;
    registry.delete(id);
    // 插件被卸掉，它对别的插件界面的贡献必须一起消失，不能留一个渲染即报错的孤儿。
    slotRegistry.removeAddon(id);
  });
  notifyStore();
}
function refreshAddons() {
  return fetch(API_BASE + "/domains")
    .then(function (r) { return r.json(); })
    .then(function (j) {
      if (!j || !j.domains) return j;
      addonState.shellVersion = j.shellVersion || addonState.shellVersion;
      addonState.categories = Array.isArray(j.categories) && j.categories.length ? j.categories : null;
      setAddons(j.domains); return j;
    })
    .catch(function (e) { console.warn("[dsh-workbench] 读取业务插件失败", e); return null; });
}
/**
 * 插件加载失败时的只读提示：说明失败原因与迁移备份位置。
 *
 * 「重试初始化」与「导出本域库」原来挂在插件页上；插件页下线后这两个后端入口一并移除，
 * 恢复办法是用 DSH 的插件页重装该插件，让宿主重新执行初始化与结构迁移。
 */
function AddonErrorPanel(props) {
  var addon = props.addon, t = props.t;
  var mig = addon.migration || null;
  return jsx.jsxs("div", { className: "wb-card", children: [
    jsx.jsx("div", { className: "wb-err", role: "alert", children: t("addon_error") + ": " + (addon.error || (mig && mig.error) || "") }),
    mig && !mig.ok
      ? jsx.jsx("div", { className: "wb-msg", style: { marginTop: 8 }, children: t("migration_failed") + "：" + (mig.error || "—") + (mig.at ? "（" + new Date(mig.at).toLocaleString() + "）" : "") })
      : null,
    mig && mig.backup
      ? jsx.jsx("div", { className: "wb-msg", children: t("migration_backup") + "：" + mig.backup })
      : null,
    jsx.jsx("div", { className: "wb-msg", style: { marginTop: 8 }, children: t("migration_retry_hint") }),
  ] });
}

// SSE 连接状态：连上就停掉 15s 兜底轮询，断开才重新启用，重连时补拉一次。
var streamState = { connected: false, listeners: new Set() };
function setStreamConnected(ok) {
  if (streamState.connected === ok) return;
  streamState.connected = ok;
  streamState.listeners.forEach(function (fn) { try { fn(ok); } catch (e) { console.error(e); } });
}

function ensureStream() {
  if (stream) return;
  stream = new EventSource(API_BASE + "/events");
  // 重连成功：插件目录与云端状态各补一次，补偿断线期间错过的事件。
  stream.addEventListener("open", function () {
    var was = streamState.connected;
    setStreamConnected(true);
    if (was) return;
    refreshAddons();
    notifyCloudStatus();
  });
  stream.addEventListener("error", function () { setStreamConnected(false); });
  stream.addEventListener("domains-changed", function (e) {
    // 插件安装/卸载会改变 action 归属，旧快照必须作废，否则会路由到已不存在的域。
    actionRoutes.reset();
    try { setAddons(JSON.parse(e.data)); } catch (err) { console.warn(err); }
  });
  stream.addEventListener("domain-event", function (e) {
    try { broadcast(JSON.parse(e.data)); } catch (err) { console.warn(err); }
  });
  sessionRole.attachStream(stream);
  stream.addEventListener("sync-done", function () { notifyCloudStatus(); });
  // 同步进度事件自带进度快照，直接合并进状态即可，不必再请求 /sync/status。
  stream.addEventListener("sync-status", function (e) {
    var patch = null;
    try { patch = JSON.parse(e.data); } catch (err) { console.warn(err); }
    notifyCloudStatus(patch);
  });
  stream.addEventListener("account-changed", function () { notifyCloudStatus(); });
}
function useAddonStore() {
  // 版本号随 notifyStore 递增；插件注册/卸载、插槽贡献变化都会让它 +1，React 据此重渲染。
  react.useSyncExternalStore(subscribeStore, getStoreSnapshot);
  react.useEffect(function () {
    ensureStream();
    if (!addonState.loaded) refreshAddons();
  }, []);
  return addonState;
}

// 跨插件跳转（页面内路由 / 切面板后补跳）统一在 addon-nav.cjs：路由是局部 state，没有深链锚点。

// 共享控件表：必须在任何插件客户端注册之前挂好——插件在模块体里就会取这些控件，
// 晚一步就是「window.__WB_SHARED__ 不存在」而不是降级。表里放的是 packages/addons/lib
// 的原始导出，插件侧的构建期 shim 只负责查表，不包装语义。
require("./host/shared-runtime.cjs").install();

// 插件取 React 一律走 require("react")（构建 external，运行时由 factory(require) 查共享模块表）；
// 宿主桥这里只留注册、路由、插槽这些宿主能力，不再代发 React，避免两套取法并存。
window.__WB_HOST__ = {
  basePath: API_BASE,
  // 非 React 的插件模块（通知器、弹幕层、配置客户端）从这里取本域桥 API。
  apiFor: apiFor,
  caps: caps,
  registerAddon: registerAddon,
  get addons() { return addonState.addons; },
  error: function () { return lastAddonError; },
  // 第二个参数是插件内的视图 id（如消息的 inbox）；不传保持落到 views[0]，旧插件不受影响。
  // 第三个参数是视图参数（如 {messageId}），由宿主路由带过去，插件用 viewParams 读。
  navigateAddon: function (addonId, viewId, params) { return addonNav.navigate(NS, addonId, viewId, params); },
  // ── 跨插件界面插槽 ──
  // 落点组件：属主插件在自己界面里 h(host.Slot, {slot, item, lang, t, ownerId})。
  Slot: slotOutlet.Slot,
  // 宿主目录（白名单），插件可据此判断某个插槽是否存在。
  slots: slotCatalog.slots,
  // 单独注册一个贡献：registerSlot({slot,id,order,component,addonId}) 或 registerSlot(addonId, contrib)。
  // 推荐写在 registerAddon 的 slots 数组里——那样卸载插件时宿主能按 addonId 一起撤销。
  registerSlot: function (a, b) {
    var addonId = typeof a === "string" ? a : (a && a.addonId ? String(a.addonId) : "unknown");
    var contrib = typeof a === "string" ? b : a;
    return slotRegistry.add(contrib, addonId);
  },
  // 诊断快照（可 JSON 化）：[{slot,id,addonId,order,title,ok,error}]
  slotContributions: function (slotId) { return slotRegistry.describe(slotId); },
  // 当前设备能力描述符快照；总览页用它对照「模拟器结果 == 真实 data-wb-variant」。
  display: function () { return displayFacts.snapshot(); },
};

function useApi() {
  var base = API_BASE;
  return react.useMemo(function () {
    return {
      get: function (p) { return fetch(base + p).then(function (r) { return r.json(); }); },
      post: function (p, b) { return fetch(base + p, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b || {}) }).then(function (r) { return r.json(); }); },
      del: function (p) { return fetch(base + p, { method: "DELETE" }).then(function (r) { return r.json(); }); },
      /**
       * 按 action 名直接执行宿主 action。
       *
       * 宿主页拿到的 api 以前只有 HTTP 三件套，而共享视图、队列页、数据页都按插件侧的
       * `api.call(name, args)` 写；缺了这一件就是整页 `api.call is not a function` 白屏。
       * 宿主 action 全部注册在 wb-shell 域（注册名自带 `wb.` 前缀，见 host-data.ts /
       * host-events.ts），所以路径固定打 /domains/wb-shell/actions/<action>，与
       * host-pages.cjs 的 hostApi 同一口径。
       * 返回值也按插件侧收口：ok:false 抛错（否则调用方的 .catch 是死代码），成功只给
       * result 本体。
       */
      call: function (action, args) {
        return fetch(base + "/domains/wb-shell/actions/" + encodeURIComponent(String(action || "")), {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(args || {}),
        }).then(function (r) { return r.json(); }).then(function (reply) {
          if (reply && reply.ok === false) {
            var error = new Error(reply.error || reply.message || "操作失败");
            if (reply.code !== undefined) error.code = reply.code;
            error.payload = reply;
            throw error;
          }
          return reply && reply.result !== undefined ? reply.result : reply;
        });
      },
    };
  }, []);
}
function useCloudStatus() {
  var api = useApi();
  var st = react.useState(null);
  var status = st[0]; var setStatus = st[1];
  react.useEffect(function () {
    var alive = true;
    var pending = false;
    var timer = null;
    function load() {
      // 同一时刻只留一发：SSE 重连与页面回到前台可能同时触发补拉。
      if (pending) return;
      pending = true;
      api.get("/sync/status").then(function (r) {
        if (alive && r && r.ok) setStatus(r);
      }).catch(function () { /* 网络异常时保留上一次已知状态 */ })
        .then(function () { pending = false; });
    }
    // SSE 连着就不轮询；断线期间才有 15s 兜底。
    function syncPolling() {
      if (!streamState.connected && !timer) timer = setInterval(load, 15000);
      else if (streamState.connected && timer) { clearInterval(timer); timer = null; }
    }
    function onStatus(patch) {
      if (!patch) { load(); return; }
      // 进度事件直接合并，避免「事件 + 轮询」双份请求；failed_tables 等收尾字段一并带上。
      setStatus(function (prev) {
        if (!prev) return prev;
        var progress = Object.assign({}, prev.progress || {}, patch);
        return Object.assign({}, prev, patch, { progress: progress });
      });
    }
    function onConn() { syncPolling(); }
    load();
    ensureStream();
    syncPolling();
    streamState.listeners.add(onConn);
    cloudStatusListeners.add(onStatus);
    function onVisible() {
      if (typeof document !== "undefined" && document.visibilityState === "visible") load();
    }
    if (typeof document !== "undefined") document.addEventListener("visibilitychange", onVisible);
    return function () {
      alive = false;
      if (timer) clearInterval(timer);
      if (typeof document !== "undefined") document.removeEventListener("visibilitychange", onVisible);
      streamState.listeners.delete(onConn);
      cloudStatusListeners.delete(onStatus);
    };
  }, [api]);
  return status;
}

function cloudView(status, t) {
  if (!status) return { kind: "local", label: t("cloud_checking"), hint: t("cloud_checking_hint") };
  var failed = Array.isArray(status.failed_tables) ? status.failed_tables : [];
  if (!status.logged_in) return { kind: "local", label: t("cloud_local"), hint: t("cloud_local_hint") };
  if (status.running || (status.progress && status.progress.running)) {
    var pg = status.progress || null;
    var done = pg && pg.total ? Math.min(pg.index || 0, pg.total) : 0;
    var pct = pg && pg.total ? Math.round((done / pg.total) * 100) : 0;
    var label = pg && pg.total ? t("cloud_syncing") + " " + done + "/" + pg.total : t("cloud_syncing");
    var hint = pg && pg.current ? t("sync_current_table") + "：" + pg.current : t("cloud_syncing_hint");
    return { kind: "syncing", label: label, hint: hint, pct: pct, progress: pg };
  }
  if (status.cloud && status.cloud.reachable === false) return { kind: "off", label: t("cloud_offline"), hint: t("cloud_offline_hint") };
  if (!status.last_sync_at) return { kind: "warn", label: t("cloud_never"), hint: t("cloud_never_hint") };
  if (status.last_sync_ok === false || failed.length) return { kind: "warn", label: t("cloud_sync_failed"), hint: t("cloud_sync_failed_hint") };
  // 表都成功、但个别行没落库：仍然是黄色告警。绿点＋「已同步」会把「有行没进来」藏起来，
  // 这正是保险箱那次事故骗过界面的地方。
  var rowFailed = Number(status.row_failures_total) || 0;
  if (rowFailed > 0) return { kind: "warn", label: t("cloud_sync_partial"), hint: t("cloud_sync_partial_hint").replace("{n}", String(rowFailed)) };
  return { kind: "on", label: t("cloud_online"), hint: t("cloud_online_hint") };
}

function cloudTitle(view, status, t) {
  var parts = [view.hint];
  if (status && status.logged_in) {
    parts.push(t("sync_last") + ": " + (status.last_sync_at ? new Date(status.last_sync_at).toLocaleString() : t("sync_never")));
    if (status.conflicts) parts.push(t("sync_conflicts") + ": " + status.conflicts);
    var failed = Array.isArray(status.failed_tables) ? status.failed_tables : [];
    if (failed.length) parts.push(t("sync_failed_tables") + ": " + failed.join(", "));
    // 行级失败单独列：只给最近几条表名#行 id，完整清单在同步面板里看。
    var rowFailed = Number(status.row_failures_total) || 0;
    if (rowFailed) {
      var rowList = Array.isArray(status.row_failures) ? status.row_failures.slice(0, 3) : [];
      var brief = rowList.map(function (it) { return String(it.table) + "#" + String(it.row_id); }).join(", ");
      parts.push(t("cloud_sync_partial") + ": " + rowFailed + (brief ? "（" + brief + (rowFailed > rowList.length ? " …" : "") + "）" : ""));
    }
    if (status.last_sync_error) parts.push(status.last_sync_error);
    if (status.cloud && status.cloud.error) parts.push(status.cloud.error);
  }
  return parts.join(" · ");
}

function CloudStatusPill(props) {
  var t = props.t;
  var status = useCloudStatus();
  var view = cloudView(status, t);
  var title = cloudTitle(view, status, t);
  return jsx.jsxs("button", {
    type: "button",
    className: "wb-cloud " + view.kind,
    onClick: props.onOpen,
    title: title,
    "aria-label": t("cloud_status") + ": " + view.label + " — " + view.hint + " · " + t("cloud_open"),
    "data-cloud-state": view.kind,
    children: [
      jsx.jsx("span", { className: "wb-cloud-dot" }),
      jsx.jsx("span", { className: "wb-cloud-label", children: view.label }),
      view.kind === "syncing"
        ? jsx.jsx("span", { className: "wb-cloud-bar", "aria-hidden": "true", children: jsx.jsx("span", { style: { width: (view.pct || 0) + "%" } }) })
        : null,
    ],
  });
}

// 本地化标题归一（`title: {zh,en}`）统一由 title-text.cjs 实现，宿主各处共用一份。
var pickTitle = require("./parts/title-text.cjs").pickTitle;
function currentLang() {
  var raw = (document && document.documentElement && document.documentElement.lang) || (typeof navigator !== "undefined" && navigator.language) || "zh";
  return String(raw).toLowerCase().indexOf("zh") === 0 ? "zh" : "en";
}

var systemTabs = require("./chrome/system-tabs.cjs")(react, jsx, useApi);
var BackupTab = systemTabs.BackupTab;
// 设备能力描述符：量可用区域并写 CSS 上下文（见 display.cjs 与 61 方案 §5.1）。
var displayFacts = require("./host/display.cjs");
// 视图容器盒的落点：view-outlet 通过它量宽高，宿主不猜视口。
var hostBoxRef = { current: null };
// 壳层整屏盒（顶栏 + 主区）：只给壳层自己量顶栏宽度用，不下发给插件。
var shellBoxRef = { current: null };
/**
 * 视图注册总览页的数据快照：把四处来源拼成一份可直接渲染的对象。
 * 这里只读注册表与当前设备事实，不挂载任何插件视图——挂载会打真实请求，
 * 诊断页必须保证「看的时候不影响被看的东西」。
 */
function inventorySnapshot() {
  var contributions = [];
  slotCatalog.slots.forEach(function (slot) {
    (slotRegistry.describe(slot.id) || []).forEach(function (item) { contributions.push(item); });
  });
  var clientAddons = [];
  registry.forEach(function (mod) { if (mod) clientAddons.push(mod); });
  return {
    domains: addonState.addons || [],
    addons: clientAddons,
    slots: slotCatalog.slots,
    contributions: contributions,
    display: displayFacts.snapshot(),
  };
}

function ensureCss() {
  if (typeof document === "undefined") return;
  if (document.getElementById("wb-css")) return;
  var s = document.createElement("style");
  s.id = "wb-css";
  s.setAttribute("data-plugin-css", NS);
  s.textContent = CSS;
  document.head.appendChild(s);
}

var SearchPanel = require("./pages/workbench/search.cjs")({ react: react, jsx: jsx, pickTitle: pickTitle });

var WorkbenchPage = require("./pages/workbench/page.cjs")({
  react: react, jsx: jsx, h: h,
  addonNav: addonNav, addonState: addonState, registry: registry,
  getLastAddonError: function () { return lastAddonError; },
  slotOutlet: slotOutlet, AddonErrorPanel: AddonErrorPanel,
  hostBoxRef: hostBoxRef, shellBoxRef: shellBoxRef,
  ensureCss: ensureCss, apiFor: apiFor, useApi: useApi, useAddonStore: useAddonStore,
  currentLang: currentLang, getStoreVersion: getStoreVersion,
  inventorySnapshot: inventorySnapshot, SearchPanel: SearchPanel, CloudStatusPill: CloudStatusPill,
});

var exports_ = {
  name: NS,
  // layout：跨页跳转需要把工作台面板切到前台（见 __WB_HOST__.navigateAddon 的第 2 条分支）。
  inject: ["slots", "locale", "theme", "layout"],
  apply: function (ctx) {
    try {
      ensureCss();
      // 手机 / 内置 WebView 打开工作台时，如果宿主页面没声明视口，浏览器会按 980px 排版再缩小，
      // 媒体查询全部落在桌面档——表现就是「手机上两侧留白很大、控件比例怪」。这里兜底补一条。
      try {
        var head = document.head || document.getElementsByTagName("head")[0];
        if (head && !document.querySelector('meta[name="viewport"]')) {
          var vp = document.createElement("meta");
          vp.setAttribute("name", "viewport");
          vp.setAttribute("content", "width=device-width, initial-scale=1, viewport-fit=cover");
          head.insertBefore(vp, head.firstChild);
        }
      }
      catch (e) { /* 非浏览器环境直接跳过 */ }
      addonNav.setLayout(ctx && ctx.layout);
      ctx.effect(function () { return function () { addonNav.setLayout(null); }; }, "wb-layout-api");
      var PanellistIcon = createPanellistIcon(h);
      ctx.effect(function () { return ctx.locale.register(NS, LOCALE); }, "wb-locale");
      var t = ctx.locale.bind(NS);
      ctx.slots.inject("sidebar.panellist", function () {
        return ctx.slots.register(
          { name: "sidebar.panellist", id: NS, order: 62, label: function () { return t("nav"); } },
          function (props) { return h(PanellistIcon, props); }
        );
      });
      ctx.slots.inject("main", function () {
        return ctx.slots.register(
          { name: "main", key: NS, locale: NS, inject: function () { return { t: t }; } },
          function () { try { return jsx.jsx(WorkbenchPage, { t: t }); } catch (e) { window.__wbSlotErr = String((e && e.stack) || e); throw e; } }
        );
      });
      ctx.slots.inject("settings.plugins.tab", function () {
        return ctx.slots.register(
          { name: "settings.plugins.tab", id: NS, order: 65, label: function () { return t("nav"); }, locale: NS, inject: function () { return { t: t }; } },
          // 设置页里内嵌的这份工作台不套全屏外壳（宿主页呈现方式=全屏时也一样）：
          // 它本身就在设置面板里，再盖满窗口会把宿主设置页整片挡住。
          function () { return h(WorkbenchPage, { t: t, inline: true }); }
        );
      });
      ctx.slots.inject("conversation.input.left", function () {
        return ctx.slots.register(
          { name: "conversation.input.left", id: NS + "-role", order: 40, label: function () { return t("role_title"); } },
          function (props) { return h(sessionRole.SessionRole, { key: props.sessionId, sessionId: props.sessionId, t: t, ensureStream: ensureStream }); }
        );
      });
    } catch (e) { console.error("[dsh-workbench] apply crashed:", e, e && e.stack); throw e; }
  },
};
module.exports = exports_;
