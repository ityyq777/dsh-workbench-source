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
  // 图标、文案、请求助手、配置注入与对话框外壳都收在 client/shared/kit.cjs。
  var kit = require("./shared/kit.cjs");
  var icons = kit.icons, tabIcon = kit.tabIcon;
  var statsView = require("./views/stats.cjs");
  var sitesView = require("./views/sites-body.cjs");

  // 变体声明只能指向本文件里出现过的标识符：先把各档的壳抽成本文件的 var，审计脚本才认得出它们。
  var SitesStatsWide = statsView.SitesStatsView;
  var SitesStatsMid = statsView.SitesStatsMid;
  var SitesWide = sitesView.SitesView;
  var SitesMid = sitesView.SitesMid;
  var SitesCompact = sitesView.SitesCompact;
  var SitesNarrow = sitesView.SitesNarrow;

  // 样式注入统一走 lib/inject-styles.cjs：样式模块可能返回数组，直接赋给 textContent 会拼成非法 CSS。
  var injectStyles = require("../../lib/inject-styles.cjs");
  var cssText = require("./ui/styles.cjs");

  injectStyles({ id: "wb-addon-sites-css", css: cssText });

  host.registerAddon({
    id: "wb-addon-sites",
    version: __ADDON_VERSION__,
    icon: icons.ICONS["globe"],
    views: [
      // 每个尺寸段一个独立壳：宿主用 resolveVariant 裁决命中哪一个，只挂载那一个组件。
      // 阈值只在这里出现一次；宽档（不声明）回落 component。
      {
        id: "stats", icon: tabIcon("chart"), title: { zh: "统计", en: "Stats" }, component: SitesStatsWide,
        // 统计页只有宽/中两种真实结构差异：mid 的 spec 已承载全部结构决策（KPI 两列、卡片整宽、
        // 排行表白名单裁列）。mid 之下再窄只剩间距/字号/表头折行这类像素差，按 63 §2.5
        // 「变体用于换整棵树」不设独立壳，改由 ui/styles.cjs 的 :where([data-wb-lt600]) 收口。
        display: [{ id: "mid", when: { maxWidth: 899 }, component: SitesStatsMid }],
      },
      {
        id: "sites", icon: tabIcon("globe"), title: { zh: "记录", en: "Records" }, component: SitesWide,
        display: [
          // 声明按宽度降序：同分时后写者胜，narrow 必须放最后，390 宽才会选到它。
          { id: "mid", when: { maxWidth: 899 }, component: SitesMid },
          { id: "compact", when: { maxWidth: 759 }, component: SitesCompact },
          { id: "narrow", when: { maxWidth: 519 }, component: SitesNarrow },
        ],
      },
    ],
  });

  module.exports = { name: "dsh-workbench-sites", inject: [], apply: function () {} };
})();
