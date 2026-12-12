"use strict";
/**
 * 宿主「视图注册总览」页：只读诊断仪表盘。
 *
 * 它回答三个问题：这个插件到底注册了哪些视图？每个视图声明了几套形态、按什么条件挑？
 * 我把设备切成某一种时，解析器会挑哪一套、和运行时真实渲染是否一致？
 *
 * 三条纪律（见 `docs/specs/64-视图总览页设计.md`）：
 * 1. 只读：不写注册、不调业务 action、不挂载插件视图组件（挂载会触发真实请求，探针就不是探针了）。
 * 2. 聚合逻辑在 `views-inventory.cjs` 的纯函数里，页面只画结果。
 * 3. 模拟器与运行时共用 `resolveVariant`，保证「模拟结果 == 真实 data-wb-variant」。
 *
 * 结构：这里只包状态（选中插件/视图、模拟设备、只看问题、搜索词、面板栈），
 * 具体形态交给 `HostVariants` 按屏宽裁决到某一个壳。状态放在这一层，
 * 换壳（拖宽窗口）时选中项与筛选条件不会丢。
 */
var React = require("react");
var h = require("react").createElement;
var engine = require("../../../../addons/lib/display-variants.cjs");
var inventory = require("./views-inventory.cjs");
var injectStyles = require("../../../../addons/lib/inject-styles.cjs");
var PS = require("../../../../addons/lib/panel-host.cjs");
var HostVariants = require("../../host/host-variants.cjs");
var ViewsStyles = require("./views-styles.cjs");

var STYLE_ID = "wb-inventory-style";

/**
 * 页面组件。
 * deps：`{jsx, React, h, t, lang, head, snapshot, storeVersion, display, go}`。
 * `snapshot()` 返回 `{domains, addons, slots, contributions, display}`，由宿主外壳提供。
 */
module.exports = function InventoryPage(deps) {
  injectStyles({ id: STYLE_ID, css: ViewsStyles.CSS });
  var t = deps.t;
  var lang = deps.lang || "zh";
  var snapshot = deps.snapshot;
  var storeVersion = deps.storeVersion;
  // store 版本变了就重取：插件注册晚于挂载时不能把旧快照缓存住。
  var raw = React.useMemo(function () { return snapshot ? snapshot() : {}; }, [snapshot, storeVersion]);
  var model = React.useMemo(function () {
    // 宿主内置页既不是服务端域也不是客户端 addon，注册表也不在 snapshot 里：这里把
    // host-variants 的 PAGES 翻成聚合层认的条目传进去。标题走 titleKey（locale 的 tab_*）、
    // 图标走 icon（host-icons），两处都是单一来源，本页不再自己拼名称或兜底首字母。
    var hostPages = inventory.hostPagesOf(HostVariants.PAGES, { t: t });
    return inventory.buildInventory(Object.assign({
      lang: lang,
      hostPages: hostPages,
      hostPagesTitle: t("host_pages_group"),
    }, raw));
  }, [raw, lang, storeVersion, t]);
  var plugins = model.plugins;
  // 默认停在第一个业务插件上：宿主内置页置顶是为了让人看见它，不是为了让诊断台一进来就选中它。
  var firstReal = null;
  plugins.forEach(function (item) { if (!firstReal && !item.builtin) firstReal = item; });
  var state = React.useState({
    plugin: firstReal ? firstReal.key : plugins.length ? plugins[0].key : "",
    view: "",
    device: "",
    tab: "variants",
    issuesOnly: false,
    query: "",
    searchOpen: false,
  });
  var view = state[0];
  var setView = state[1];
  var panels = React.useRef(null);
  if (!panels.current) panels.current = PS.createStore();

  function patch(next) {
    setView(function (prev) { return Object.assign({}, prev, next); });
  }

  var issues = inventory.collectIssues(model);
  var shownIssues = view.issuesOnly
    ? issues.filter(function (item) { return (item.severity || "info") !== "info"; })
    : issues;
  var device = null;
  if (view.device) model.devices.forEach(function (item) { if (item.id === view.device) device = item; });
  var fact = device || model.current;

  var display = deps.display || raw.display || null;

  return h(HostVariants.PageHost, {
    h: h,
    pageId: "views",
    display: display,
    props: {
      jsx: deps.jsx,
      React: React,
      h: h,
      t: t,
      lang: lang,
      head: deps.head,
      snapshot: snapshot,
      storeVersion: storeVersion,
      go: deps.go,
      model: model,
      view: view,
      patch: patch,
      issues: issues,
      shownIssues: shownIssues,
      device: device,
      fact: fact,
      panels: panels.current,
      pickTitle: require("../../parts/title-text.cjs").pickTitle,
      onBack: deps.go ? function () { deps.go("home"); } : undefined,
    },
  });
};
