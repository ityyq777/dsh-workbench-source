// 宿主客户端源码；既有 esbuild 链生成 client.js 原生单文件。
"use strict";
var react = require("react");
var jsx = require("react/jsx-runtime");
var h = react.createElement;
var NS = "workbench";
var LOCALE = require("./locale/locale.cjs");

var CSS = require("./styles/styles.cjs");
// 宿主内建页面的语义图标表（首页管理卡片与页头共用），见 host-icons.cjs。
var HOST_ICONS = require("./host/host-icons.cjs");
var createPanellistIcon = require("./parts/panellist-icon.cjs");
var addonNav = require("./chrome/addon-nav.cjs")();
// 共享 Action 视图：宿主「Action 权限」页用它的多域模式，数据源是 actions.list（宿主 action 不属于任何业务域）。
var SystemPages = require("./chrome/system-pages.cjs");
var HostPages = require("./host/host-pages.cjs");
// 共享按钮/提示与错误文案：插件页的「迁移失败」面板不自己造 Button。
var common = require("../../addons/lib/client-common.cjs")("wb");
// 页面底色契约：插件页由属主在自己的配置里声明 `ui.pageTransparent`，宿主进页面时按值
// 开关 <html data-wb-page-transparent>，离开即还原；宿主不内建开关、不读别的域。
var PageSurface = require("../../addons/lib/page-surface.cjs");
var DataPages = require("./pages/data/data-pages.cjs"); // 「数据」合并页：浏览 + 数据备份两个页签
var HomeCards = require("./pages/home/home-cards.cjs"); // 首页卡片三态（标准/紧凑/列表）与切换控件
var HomeLayout = require("./pages/home/home-layout.cjs"); // 首页排序/置顶的纯函数（配置键解析、分组、移动）
var HostVariants = require("./host/host-variants.cjs"); // 宿主内置页的窄档变体裁决（一档一个壳）
// 宿主「事件队列」页：队列三张表的运行视图 + 重投/清理。
var QueuePage = require("./pages/queue/event-queue-page.cjs");
// 宿主「自动化」页：概览/规则/运行记录/设置/Action 五页签（数据页签已并入宿主数据页）。
var AutomationPage = require("./pages/automation/automation-page.cjs");
// 跨插件界面插槽：目录（白名单）+ 注册表（纯逻辑）。贡献变更要通知页面重渲染。
var slotCatalog = require("./chrome/slot-catalog.cjs");
var slotRegistry = require("./chrome/slot-registry.cjs")(slotCatalog, function () { notifyStore(); });

// ── 子插件宿主桥（必须在任何 addon client.js 之前就位）──
var registry = new Map();     // addonId -> AddonClientModule
var listeners = new Set();    // 子插件事件订阅者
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
}
function apiFor(id) {
  var cached = apiCache.get(id);
  if (cached) return cached;
  var api = {
    // 当前实例所属域：共享查询层用它做缓存键的默认 domain。
    domainId: id,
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
        return fetch("/workbench/api/domains/" + encodeURIComponent(targetId) + "/actions/" + encodeURIComponent(action), init)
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
      return fetch("/workbench/api/schema" + q)
        .then(function (r) { return r.json(); })
        .catch(function (e) { return { ok: false, error: String((e && e.message) || e) }; });
    },
    subscribe: function (fn) { listeners.add(fn); return function () { listeners.delete(fn); }; },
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
  return fetch("/workbench/api/domains")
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
  stream = new EventSource("/workbench/api/events");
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
  var base = "/workbench/api";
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
var homeCategory = require("./pages/home/home-categories.cjs");
var ViewTabs = require("./chrome/view-tabs.cjs")(react, pickTitle);
// 窄档视图入口：宽 < 520 时页签收进顶栏的「⋯」，与第 6 条的顶栏预算共用同一个容器。
var ViewMenu = require("./chrome/view-menu.cjs").createViewMenu(react, pickTitle);
// 键盘避让：visualViewport 量出的键盘高度只压主区，顶栏与底部操作条不动（见 keyboard.cjs）。
var keyboard = require("./host/keyboard.cjs");
// 顶栏宽度：决定页签是否收进「⋯」，量的是壳层容器而不是屏幕（见 shell-box.cjs）。
var shellBox = require("./chrome/shell-box.cjs");
var ViewOutlet = require("./chrome/view-outlet.cjs");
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

function SearchPanel(props) {
  var api = props.api;
  var st = react.useState("");
  var rs = react.useState([]);
  var bs = react.useState(false);
  var es = react.useState("");
  var os = react.useState(false);
  var inputRef = react.useRef(null);
  var q = st[0];
  var results = rs[0];
  var loading = bs[0];
  var error = es[0];
  var open = os[0];
  var t = props.t;
  var lang = props.lang || "zh";

  react.useEffect(function () {
    function onKey(e) {
      if ((e.metaKey || e.ctrlKey) && String(e.key).toLowerCase() === "k") {
        e.preventDefault();
        os[1](true);
        setTimeout(function () { if (inputRef.current) inputRef.current.focus(); }, 0);
      }
      if (e.key === "Escape") os[1](false);
    }
    document.addEventListener("keydown", onKey);
    return function () { document.removeEventListener("keydown", onKey); };
  }, []);

  react.useEffect(function () {
    var text = String(q || "").trim();
    if (!text) { rs[1]([]); es[1](""); return; }
    var alive = true;
    bs[1](true); es[1]("");
    var timer = setTimeout(function () {
      api.post("/domains/wb-shell/actions/search.query", { q: text, limit: 20 })
        .then(function (j) {
          if (!alive) return;
          var data = (j && j.result) || j || {};
          rs[1](data.items || []);
          if (data.partial) es[1](t("search_partial") + ": " + (data.failed || []).join("、"));
        })
        .catch(function (e) { if (alive) es[1](String((e && e.message) || e)); })
        .then(function () { if (alive) bs[1](false); });
    }, 220);
    return function () { alive = false; clearTimeout(timer); };
  }, [q]);

  function pick(hit) {
    os[1](false);
    st[1]("");
    if (hit.url) {
      window.open(hit.url, "_blank", "noopener,noreferrer");
      return;
    }
    var addon = (props.addons || []).filter(function (a) { return a.id === hit.domainId; })[0];
    if (addon) props.go("addon:" + addon.id + ":" + (hit.view || ""));
  }

  return jsx.jsxs("div", { className: "wb-search-wrap", children: [
    jsx.jsxs("div", { className: "wb-search-bar", children: [
      jsx.jsx("span", { className: "wb-search-icon", children: "⌕" }),
      jsx.jsx("input", {
        ref: inputRef,
        className: "wb-search-input",
        value: q,
        placeholder: t("search_placeholder"),
        onFocus: function () { os[1](true); },
        onChange: function (e) { st[1](e.target.value); os[1](true); },
        onKeyDown: function (e) { if (e.key === "Enter" && results.length) pick(results[0]); },
      }),
      jsx.jsx("kbd", { className: "wb-search-kbd", children: "⌘K" }),
    ] }),
    open && String(q || "").trim()
      ? jsx.jsxs("div", { className: "wb-search-panel", children: [
        loading ? jsx.jsx("div", { className: "wb-search-empty", children: t("searching") }) : null,
        error ? jsx.jsx("div", { className: "wb-search-empty", children: error }) : null,
        !loading && !error && results.length === 0 ? jsx.jsx("div", { className: "wb-search-empty", children: t("search_none") }) : null,
        results.map(function (hit) {
          var addon = (props.addons || []).filter(function (a) { return a.id === hit.domainId; })[0];
          var title = addon ? (pickTitle(addon.title, lang) || addon.id) : hit.domainId;
          return jsx.jsxs("button", { type: "button", className: "wb-search-hit", onClick: function () { pick(hit); }, children: [
            jsx.jsx("span", { className: "wb-search-domain", children: title }),
            jsx.jsxs("span", { className: "wb-search-hit-main", children: [
              jsx.jsx("span", { className: "wb-search-hit-title", children: pickTitle(hit.title, lang) }),
              hit.snippet ? jsx.jsx("span", { className: "wb-search-hit-snippet", children: hit.snippet }) : null,
            ] }),
          ] }, hit.domainId + ":" + hit.id);
        }),
      ] })
      : null,
  ] });
}

function WorkbenchPage(props) {
  var t = props.t;
  // 外壳订阅描述符：宿主页（首页、视图总览……）不经过视图出口，形态由这里的裁决结果决定，
  // 所以描述符必须在进入工作台时就拿到并一路传下去；窄档阶梯属性（data-wb-lt*）也靠它写。
  var display = displayFacts.useDisplay(hostBoxRef);
  // 键盘弹起只改 CSS 变量 --wb-kb：顶栏与底部操作条不动，只有主区与它里面的滚动槽变矮。
  keyboard.useKeyboardAvoidance();
  // 顶栏宽度：宽 < 520 时视图页签收进「⋯」（见 view-menu.cjs 的说明）。
  var shellWidth = shellBox.useShellWidth(shellBoxRef);
  var store = useAddonStore();
  var rs = react.useState("home"); var route = rs[0]; var setRoute = rs[1];
  var navigation = react.useState({}); var viewParams = navigation[0];
  // 宿主配置（界面/事件队列等偏好）以 wb.configGet 为唯一真相；卡片密度旧 localStorage 值只迁移一次。
  var hostConfigState = react.useState(null);
  var hostConfig = hostConfigState[0], setHostConfig = hostConfigState[1];
  var cardMode = HomeCards.normalizeMode(hostConfig && hostConfig.values && hostConfig.values["ui.homeCardMode"]);
  var lang = currentLang();
  var api = useApi();
  var hostValues = (hostConfig && hostConfig.values) || {};
  // 宿主内建页的呈现方式（配置项 ui.pageShell）：follow = 挂在 DSH 主内容槽里，随主区滚动（历史形态）；
  // fullscreen = 套既有的 .wb-immersive 外壳盖满窗口，与子插件视图点击后的观感一致。
  // 首页是「跟随首页」的参照物，两种档位下都不套壳；设置页里内嵌的那份工作台也不套
  // （它本身就在一个面板里，再盖满窗口会把宿主设置页整片挡住）。
  var hostFullscreen = hostValues["ui.pageShell"] === "fullscreen" && !props.inline;
  // 首页的置顶与顺序落宿主配置（ui.homeCardPins / ui.homeCardOrder），不放 localStorage：
  // 换设备、重装插件后布局应当还在，localStorage 做不到。
  var homePins = HomeLayout.parseIds(hostValues["ui.homeCardPins"]);
  var homeOrder = HomeLayout.parseIds(hostValues["ui.homeCardOrder"]);
  // 首页底色：默认透明（透出皮肤壁纸），关掉后与其它内置页一样用主题底色铺满。
  // 首帧还没读到回执时按默认值走，别让首页先闪一帧不透明。
  var homeTransparent = hostValues["ui.homeTransparent"] !== false;
  react.useEffect(function () { ensureCss(); }, []);

  /** wb.configGet / wb.configSet 的回执外壳（{ ok, result }）在这里统一拆开。 */
  function configBodyOf(reply) {
    var body = reply && reply.result !== undefined ? reply.result : reply;
    return { values: (body && body.values) || {}, overrides: (body && body.overrides) || {} };
  }

  /** 保存一项或多项宿主配置：先本地生效，再落库；失败时下一次读取会回滚显示。 */
  function applyHostValues(values) {
    if (!values) return;
    setHostConfig({ values: Object.assign({}, hostValues, values), overrides: Object.assign({}, (hostConfig && hostConfig.overrides) || {}, values) });
  }
  function saveHostConfig(values) {
    applyHostValues(values);
    api.post("/domains/wb-shell/actions/wb.configSet", { values: values }).catch(function () {});
  }

  react.useEffect(function () {
    var active = true;
    api.post("/domains/wb-shell/actions/wb.configGet", {}).then(function (reply) {
      var cfg = configBodyOf(reply);
      if (!active) return;
      // 一次性迁移：旧 localStorage 值只在配置没有覆盖项时写成覆盖项，迁完打标记，之后旧键不再生效。
      var legacy = HomeCards.readStoredMode();
      if (legacy && HomeCards.needsMigration() && cfg.overrides["ui.homeCardMode"] === undefined) {
        saveHostConfig({ "ui.homeCardMode": legacy });
        cfg = { values: Object.assign({}, cfg.values, { "ui.homeCardMode": legacy }), overrides: Object.assign({}, cfg.overrides, { "ui.homeCardMode": legacy }) };
      }
      if (HomeCards.needsMigration()) HomeCards.markMigrated();
      setHostConfig(cfg);
    }).catch(function () { if (active) setHostConfig({ values: {}, overrides: {} }); });
    return function () { active = false; };
  }, []);

  var addons = (store.addons || []).filter(function (a) { return a && a.enabled; });
  var currentAddon = null;
  if (route.indexOf("addon:") === 0) {
    var parts = route.split(":");
    var wanted = parts[1] || "";
    addons.forEach(function (a) { if (a.id === wanted) currentAddon = a; });
  }
  var mod = currentAddon ? registry.get(currentAddon.id) : null;
  var clientViews = mod && Array.isArray(mod.views) ? mod.views : [];
  var manifestViews = currentAddon && Array.isArray(currentAddon.views) ? currentAddon.views : [];
  var viewList = clientViews.length ? clientViews : manifestViews;
  // 宿主统一配置中心接管后，插件自带的「配置」视图不再出现（宿主配置页统一渲染）。
  if (currentAddon && currentAddon.hostConfig && currentAddon.hostConfig.declared) {
    viewList = viewList.filter(function (v) { return v && v.id !== "config"; });
  }
  var wantedView = route.indexOf("addon:") === 0 ? (route.split(":")[2] || "") : "";
  var activeView = null;
  viewList.forEach(function (v) { if (v.id === wantedView) activeView = v; });
  if (!activeView && viewList.length) activeView = viewList[0];
  // 视图 props 的身份只在「真的该重新取数」时变：换插件、换语言、换视图参数。
  // 尺寸/朝向/键盘变化不在依赖里——旋转与拖动窗口只换壳，不重挂数据层。
  var viewAddonId = currentAddon ? currentAddon.id : "";
  var stableViewProps = react.useMemo(function () {
    if (!viewAddonId) return null;
    return { api: apiFor(viewAddonId), lang: lang, addonId: viewAddonId, t: t, viewParams: viewParams, onNavigate: navigateView };
  }, [viewAddonId, lang, t, viewParams, navigateView]);

  // 导航句柄用 useCallback 固定引用：旋转屏幕、键盘弹起、窗口拖动时宿主会重渲染，
  // 视图 props 若每次都换新对象，插件里以 props 为依赖的取数 effect 就会重发请求。
  var go = react.useCallback(function (next, params) {
    navigation[1](params || {});
    setRoute(next);
  }, []);
  // 视图内跳转：闭包每次渲染重建，但经 ref 读当前插件与视图表，引用始终不变。
  var navRef = react.useRef({ addonId: "", views: [] });
  var navigateView = react.useCallback(function (viewId, params) {
    var current = navRef.current;
    if (current.addonId && current.views.some(function (v) { return v.id === viewId; })) {
      navigation[1](params || {});
      setRoute("addon:" + current.addonId + ":" + viewId);
    }
  }, []);
  // 把当前插件与视图表交给稳定的跳转句柄（闭包每次重建，引用不变）。
  navRef.current = { addonId: currentAddon ? currentAddon.id : "", views: viewList };
  /**
   * 插件页底色：只认属主自己声明的 `ui.pageTransparent`。
   *
   * 宿主在这里替插件页读一次本域配置快照（与配置页同一个 wb.configCenterGet），true 时
   * 打开共享属性、false/未声明时关闭；离开插件页（回到首页或换插件）立刻还原，避免影响到
   * 不透明的宿主页。宿主不提供全局开关，插件没声明这一项就永远是不透明。
   */
  // 注册表里的 addon id 可能已带域前缀（`wb-addon-mail`），也可能只写短名（`mail`）：
  // 统一去掉前缀后按域规范拼回，避免拼成 `wb-addon-wb-addon-mail` 被后端判未知域。
  var surfaceAddonId = currentAddon ? String(currentAddon.id || "").replace(/^wb-addon-/, "") : "";
  react.useEffect(function () {
    PageSurface.apply(false);
    if (!surfaceAddonId) return undefined;
    var alive = true;
    api.call("wb.configCenterGet", { domain: "wb-addon-" + surfaceAddonId }).then(function (reply) {
      var body = reply && reply.result !== undefined ? reply.result : reply;
      var values = body && body.values ? body.values : {};
      if (alive) PageSurface.apply(values["ui.pageTransparent"] === true);
    }).catch(function () {
      // 配置中心不可用（插件未声明配置）时保持不透明，不能因为一次读失败把底色改掉。
      if (alive) PageSurface.apply(false);
    });
    return function () { alive = false; PageSurface.apply(false); };
  }, [surfaceAddonId, api]);
  /** 图标兜底顺序：宿主内建表 → 插件注册表 → 标题首字符（最后一级只是防空白）。 */
  function cardIcon(id, title) {
    var HostIcon = HOST_ICONS.hostIcon(id);
    if (HostIcon) return h(HostIcon, { size: 18, strokeWidth: 1.9, "aria-hidden": "true" });
    var m = registry.get(id) || registry.get("wb-addon-" + id);
    if (m && m.icon) return h(m.icon, { size: 18, strokeWidth: 1.9, "aria-hidden": "true" });
    return String(title || "?").slice(0, 1);
  }
  function openAddon(a, viewId, params) {
    var m = registry.get(a.id);
    var list = (m && m.views) || (a.views) || [];
    if (a.hostConfig && a.hostConfig.declared) list = list.filter(function (v) { return v && v.id !== "config"; });
    var hit = viewId ? list.filter(function (v) { return v && v.id === viewId; })[0] : null;
    var v = hit || list[0] || null;
    go("addon:" + a.id + ":" + (v && v.id ? v.id : ""), params);
  }
  react.useEffect(function () { // 登记页面内跳转钩子，并消费「切面板前暂存的目标」直达插件视图
    var off = addonNav.setHook(function (addonId, viewId, params) {
      var t = addons.filter(function (a) { return a && a.id === addonId; })[0];
      if (t) openAddon(t, viewId, params); // 命中插件就跳它，交给它自己兜第一视图
      return !!t;
    });
    var want = addons.length ? addonNav.takePending() : null; // 列表没到前先别取，否则会丢待办
    var hit = want ? addons.filter(function (a) { return a && a.id === want.addonId; })[0] : null;
    if (hit) openAddon(hit, want.viewId, want.params);
    return off;
  }, [addons]);
  // 页头一行说完：返回按钮、页面图标、标题同处一个 flex 行，副标题宽屏放行尾、
  // 容器 <900 时只留给读屏（sr-only），不再为「只有一颗返回按钮」单独占一行。
  function pageHead(title, desc, iconKey) {
    return jsx.jsx("div", { className: "wb-page-head", children:
      jsx.jsxs("div", { className: "wb-page-title", children: [
        jsx.jsx("button", { className: "wb-back", type: "button", "aria-label": t("back_home"), title: t("back_home"), onClick: function () { go("home"); }, children: [jsx.jsx("span", { className: "wb-back-icon", "aria-hidden": "true", children: "←" }),jsx.jsx("span", { className: "wb-back-label", children: t("back_home") }),] }),
        jsx.jsx("span", { className: "wb-home-icon", children: cardIcon(iconKey || route, title) }),
        jsx.jsx("h2", { children: title }),
        desc ? jsx.jsx("span", { className: "wb-page-desc", children: desc }) : null,
      ] }),
    });
  }

  /**
   * 宿主内建页的外壳：跟随档原样返回页面；全屏档套一层子插件同款的 .wb-immersive。
   *
   * 为什么不另起一条 .wb-immersive-bar：宿主页的每一个变体壳（宽档的 .wb-page-head、
   * 窄档的 .wbh-top）自己就带「返回首页 + 标题 + 本页操作」，再叠一条顶栏必然出现
   * 两个返回按钮、两份标题。这里只补外层框架（盖满窗口、页面占满剩余高度），
   * 退出路径交给页面自己的顶栏；.wb-immersive-main 去掉内边距，内边距仍由页面根节点给，
   * 否则窄档会在窗口两侧多留一条底色带（UI 红线 2）。
   */
  function hostShell(node) {
    if (!hostFullscreen) return node;
    return jsx.jsx("div", { className: "wb-root wb-immersive wb-host-shell", children:
      jsx.jsx("div", { className: "wb-immersive-main wb-host-shell-main", children: node }) });
  }

  if (route === "roles") return hostShell(h(require("./conversation/catalog.cjs"), { api: api, lang: lang, head: pageHead }));
  if (route === "actions") {
    // 与账号、审计两页同一套裁决：页面自己按屏宽落到宽/紧凑/窄三档壳。宽档仍复用共享的
    // Action 视图（左域右 action），窄档把域选择与搜索收进抽屉、action 改成卡片流；
    // 已选域与搜索词在 actions-page.cjs 的容器里，换壳不会把用户勾好的域清回默认。
    return hostShell(jsx.jsx(require("./pages/actions/actions-page.cjs").HostActionsPage, {
      jsx: jsx, React: react, h: h, api: api, t: t, lang: lang,
      display: display, head: pageHead,
      onBack: function () { go("home"); },
      key: "actions",
    }));
  }
  // 「数据」与「数据备份」已合并为同一个入口的两个页签；route==="backup" 保留为兼容入口
  // （旧书签、插件页的「先备份」），落到同一页并默认选中备份页签。
  // 必须按组件挂载（DataPagesView）：合并页工厂内部有 useState，直接调用会把 hook
  // 挂到 WorkbenchPage 上，切路由时 hook 数量变化抛 React #310（整页白屏）。
  if (route === "data" || route === "backup") {
    return hostShell(jsx.jsx(DataPages.DataPagesView, {
      jsx: jsx, React: react, api: api, lang: lang, t: t, head: pageHead, addons: addons, display: display,
      initialTab: route === "backup" || (viewParams && viewParams.tab) === "backup" ? "backup" : "data",
      // 窄档顶栏的 leading 槽：宿主页只有「回首页」这一条退出路径。
      onBack: function () { go("home"); },
    }));
  }
  if (route === "audit") {
    // 页面自己按屏宽裁决到窄/紧凑/宽三档壳；筛选草稿、翻页与抽屉栈都在 audit-page.cjs 的容器里，
    // 所以换壳（旋转、改窗口）不会把用户筛好的条件与第 5 页翻回默认。
    return hostShell(jsx.jsx(HostPages.PreferenceView, {
      React: react,
      component: require("./pages/audit/audit-page.cjs").HostAuditPage,
      jsx: jsx, h: h, api: api, t: t, lang: lang,
      display: display,
      head: pageHead,
      onBack: function () { go("home"); },
      key: "audit",
    }));
  }
  if (route === "queue") {
    return hostShell(jsx.jsx(require("./pages/queue/queue-host.cjs").QueueHost, {
      jsx: jsx, React: react, h: react.createElement, api: api, lang: lang, t: t, head: pageHead, display: display,
      onBack: function () { go("home"); },
      defaults: {
        pageSize: hostValues["ui.queuePageSize"],
        autoRefresh: hostValues["ui.queueAutoRefresh"],
        refreshSeconds: hostValues["ui.queueRefreshSeconds"],
        retentionDays: hostValues["ui.queueRetentionDays"],
      },
    }));
  }
  if (route === "resources") return hostShell(jsx.jsx(require("./pages/resources/page.cjs").ResourcesPage, { jsx: jsx, React: react, api: api, lang: lang, t: t, display: display, head: pageHead }));
  if (route === "automation") {
    return hostShell(jsx.jsx(AutomationPage, { h: h, jsx: jsx, React: react, api: api, lang: lang, t: t, head: pageHead }));
  }
  if (route === "views") {
    // 总览页只读，不经过 hostApi：它读的是宿主内存里的注册表快照，不是业务 action。
    // 页面自己按屏宽裁决到窄/紧凑/平板/宽四个壳，外壳不再套一层 wb-inner，避免两套留白叠加。
    var InventoryPage = require("./pages/views/inventory-page.cjs");
    return hostShell(jsx.jsx(InventoryPage, {
      jsx: jsx, React: react, h: h, t: t, lang: lang, display: display,
      head: pageHead, go: go,
      snapshot: inventorySnapshot, storeVersion: getStoreVersion(),
    }));
  }
  if (route === "config") {
    // 设置页同样交给宿主变体裁决：宽档仍是既有双栏，窄档走「折叠目录 → 整屏子页」。
    return hostShell(h(HostVariants.PageHost, {
      h: h, pageId: "config", display: display,
      props: {
        addons: addons, jsx: jsx, React: react, h: h, api: api, lang: lang, t: t, head: pageHead,
        go: go, openAddon: openAddon,
        // 配置页保存成功后把新值回灌宿主页状态：刚切换的呈现方式当场生效，不用刷新。
        onHostValues: applyHostValues,
      },
    }));
  }
  if (route === "theme") {
    // 主题页只读 token（getComputedStyle），不写任何配置；窄档预览也不落 localStorage。
    return hostShell(h(HostVariants.PageHost, {
      h: h, pageId: "theme", display: display,
      props: { jsx: jsx, React: react, h: h, api: api, lang: lang, t: t, head: pageHead, go: go },
    }));
  }
  if (route === "account") {
    // 页面自己按屏宽裁决到窄/紧凑/宽三档壳；状态与取数在 account-page.cjs 的容器里，
    // 换壳（旋转、改窗口）不会清掉登录表单与抽屉栈。PreferenceView 只补一份配置值。
    return hostShell(jsx.jsx(HostPages.PreferenceView, {
      React: react,
      component: require("./pages/account/account-page.cjs").HostAccountPage,
      jsx: jsx, h: h, api: api, t: t, lang: lang,
      display: display,
      head: pageHead,
      openConfig: function () { go("config"); },
      onBack: function () { go("home"); },
      key: "account",
    }));
  }
  if (currentAddon) {
    var canRender = activeView && typeof activeView.component === "function";
    var addonTitle = pickTitle(currentAddon.title, lang) || pickTitle(activeView && activeView.title, lang) || currentAddon.id;
    // 顶栏形态（由壳层宽度决定，不写进 @media）：
    //   < 520（61 号的 narrow 档）页签收进「⋯」，顶栏只剩 返回 / 标题 / 主操作 / 「⋯」；
    //   520–759 页签还放得下，标题退让；≥ 760 标题与页签同一行。
    var narrowBar = shellWidth > 0 && shellWidth < shellBox.NARROW_BAR;
    var titleShown = narrowBar || shellWidth === 0 || shellWidth >= 760;
    var barClass = "wb-immersive-bar" + (narrowBar ? " wb-bar-narrow" : "");
    return jsx.jsxs("div", { className: "wb-root wb-immersive", ref: function (node) { shellBoxRef.current = node; }, children: [
      jsx.jsxs("div", { className: barClass, children: [
        jsx.jsxs("div", { className: "wb-immersive-left", children: [
          narrowBar ? null : jsx.jsx("span", { className: "wb-immersive-icon", children: cardIcon(currentAddon.id, addonTitle) }),
          jsx.jsx("button", { className: "wb-back", type: "button", "aria-label": t("back_home"), title: t("back_home"), onClick: function () { go("home"); }, children: [jsx.jsx("span", { className: "wb-back-icon", "aria-hidden": "true", children: "←" }),jsx.jsx("span", { className: "wb-back-label", children: t("back_home") }),] }),
          narrowBar ? null : jsx.jsx(ViewTabs, { views: viewList, activeView: activeView, addonId: currentAddon.id, lang: lang, go: go }),
        ] }),
        titleShown ? jsx.jsxs("div", { className: "wb-immersive-title", children: [
          jsx.jsx("span", { children: addonTitle }),
          // 版本徽标在窄档让位：顶栏四项预算是硬约束，版本号不是操作。
          narrowBar ? null : jsx.jsx("span", { className: "wb-badge", children: "v" + (currentAddon.version || "?") }),
        ] }) : null,
        // 顶栏主操作位：插件向 view.toolbar 插槽贡献的按钮渲染在这里，宿主不内建业务动作；
        // 没有贡献者时渲染 null，容器宽度为 0，不占顶栏预算。
        jsx.jsx("div", { className: "wb-bar-actions", children: jsx.jsx(slotOutlet.Slot, { slot: "view.toolbar", view: { addonId: currentAddon.id, viewId: activeView ? activeView.id : "" }, lang: lang, t: t, ownerId: currentAddon.id }) }),
        narrowBar ? jsx.jsx(ViewMenu, { views: viewList, activeView: activeView, addonId: currentAddon.id, lang: lang, t: t, go: go }) : null,
      ] }),
      jsx.jsxs("div", { className: "wb-immersive-main", ref: function (node) { hostBoxRef.current = node; }, children: [
        jsx.jsxs("div", { className: "wb-inner wb-wide wb-view", children: [
          currentAddon.error
            ? jsx.jsx(AddonErrorPanel, { api: api, addon: currentAddon, t: t })
            : canRender
              ? jsx.jsx(ViewOutlet, { view: activeView, hostRef: hostBoxRef, viewProps: stableViewProps || { api: apiFor(currentAddon.id), lang: lang, addonId: currentAddon.id, t: t, viewParams: viewParams, onNavigate: navigateView } }, currentAddon.id)
              : !viewList.length
                ? jsx.jsx("div", { className: "wb-card", children: jsx.jsx("div", { className: "wb-msg", children: t("no_views") }) })
                : jsx.jsx("div", { className: "wb-card", children: jsx.jsx("div", { className: "wb-page-loading", children: jsx.jsx("div", { className: "wb-msg", style: { padding: "4px 0" }, children: lastAddonError ? t("addon_unavailable") + " · " + lastAddonError : t("addon_loading") }) }) }),
        ] }),
      ] }),
    ] });
  }

  // 首页：宽档仍是 home-cards.cjs 的三态卡片区，窄/紧凑档换成单列卡流或双列折叠；
  // 这里只准备上下文与布局状态，具体结构由 host-variants.cjs 裁决选壳。
  return h(HostVariants.PageHost, {
    h: h,
    pageId: "home",
    display: display,
    props: {
      jsx: jsx, React: react, api: api, t: t, lang: lang, addons: addons, categories: addonState.categories,
      go: go, openAddon: openAddon, cardIcon: cardIcon, pickTitle: pickTitle, registry: registry,
      Search: SearchPanel, CloudPill: CloudStatusPill, homeSection: homeCategory.homeSection,
      manageCards: SystemPages.manageCards,
      mode: cardMode,
      pins: homePins,
      order: homeOrder,
      transparent: homeTransparent,
      onLayoutChange: function (layout) {
        saveHostConfig({
          "ui.homeCardOrder": layout.order,
          "ui.homeCardPins": layout.pins,
        });
      },
      onPick: function (next) { saveHostConfig({ "ui.homeCardMode": HomeCards.normalizeMode(next) }); },
    },
  });
}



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
