// dsh-workbench-sites 浏览器侧源码。构建：node scripts/build-addon-clients.mjs → lib/client.js
var React = require("react");
var h = React.createElement;
var TagFilter = require("./ui/tagfilter.cjs");
var IT = require("../../lib/icon-toggle.cjs");
var SP = require("../../lib/split-panel.cjs");
var createOverlay = require("../../lib/overlay.cjs");
var staged = require("../../lib/staged-dialog.cjs");

(function () {
  var host = window.__WB_HOST__;
  if (!host) {
    console.error("[wb-addon-sites] 缺少 window.__WB_HOST__，无法注册站点视图");
    module.exports = { name: "dsh-workbench-sites", inject: [], apply: function () {} };
    return;
  }
  var React = require("react");
  var h = React.createElement;
  var statsView = require("./views/stats.cjs");
  // 配置统一从宿主配置中心读取，不再有插件自带的配置视图。
  var configClient = require("../../lib/config-client.cjs");

  // 图标、文案、请求助手与对话框外壳都收在 client/shared/kit.cjs：本文件只留注册与三处装配。
  var kit = require("./shared/kit.cjs");
  var icons = kit.icons, Icon = kit.Icon, tabIcon = kit.tabIcon;
  var modals = require("./views/modals.cjs");
  var SiteFormModal = modals.SiteFormModal, DirModal = modals.DirModal, DeleteSiteModal = modals.DeleteSiteModal;
  var SitesViewBody = require("./views/sites-body.cjs").SitesViewBody;



  // 样式注入统一走 lib/inject-styles.cjs：样式模块可能返回数组，直接赋给 textContent 会拼成非法 CSS。
  var injectStyles = require("../../lib/inject-styles.cjs");
  var cssText = require("./ui/styles.cjs");





  var CFG_FALLBACK = {
    "list.pageSize": 16, "list.sortColumn": "update_time", "list.sortOrder": "desc",
    "ui.confirmDelete": true, "ui.toastDuration": 2600,
    "stats.range": "30d", "stats.top": 10, "stats.showKpi": true,
    "stats.sections": ["links", "fresh", "nodes", "trend", "topTags", "stale", "dup", "orphan", "emptyNodes"],
  };

  function SitesView(props) {
    var lang = props.lang === "en" ? "en" : "zh";
    var cfg = configClient.useConfig(props.api, "sites", CFG_FALLBACK);
    if (!cfg.ready) {
      return h("div", { style: { padding: "48px", textAlign: "center", fontSize: "12.5px", opacity: .6 } }, lang === "en" ? "Loading…" : "载入中…");
    }
    return h(SitesViewBody, Object.assign({}, props, { cfg: cfg.values }));
  }

  injectStyles({ id: "wb-addon-sites-css", css: cssText });

  host.registerAddon({
    id: "wb-addon-sites",
    version: __ADDON_VERSION__,
    icon: icons.ICONS["globe"],
    views: [
      { id: "stats", icon: tabIcon("chart"), title: { zh: "统计", en: "Stats" }, component: statsView.SitesStatsView },
      { id: "sites", icon: tabIcon("globe"), title: { zh: "记录", en: "Records" }, component: SitesView },
    ],
  });

  module.exports = { name: "dsh-workbench-sites", inject: [], apply: function () {} };
})();
