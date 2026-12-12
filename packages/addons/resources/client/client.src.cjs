// 浏览器入口；构建产物为 lib/client.js，react 由宿主共享模块表提供。
var host = window.__WB_HOST__;
if (host) {
  var injectStyles = require("../../lib/inject-styles.cjs");
  injectStyles({ id: "wb-addon-resource-style", css: require("./ui/styles.cjs").CSS, addon: "wb-addon-resource" });

  var h = require("react").createElement;
  var Icon = require("./ui/icons.cjs").Icon;
  function tabIcon(name) {
    return function ResourceTabIcon() {
      return h(Icon, { name: name, size: 14 });
    };
  }

  var Wide = require("./views/wide.cjs").Wide;
  var Narrow = require("./views/narrow.cjs").Narrow;
  var Health = require("./views/health.cjs").Health;

  host.registerAddon({
    id: "wb-addon-resource",
    version: __ADDON_VERSION__,
    icon: tabIcon("folder"),
    views: [
      {
        id: "resources",
        icon: tabIcon("folder"),
        title: { zh: "资源", en: "Resources" },
        component: Wide,
        display: [{ id: "narrow", when: { maxWidth: 759 }, component: Narrow }],
      },
      {
        id: "health",
        icon: tabIcon("sync"),
        title: { zh: "同步", en: "Sync" },
        component: Health,
      },
    ],
  });
} else console.error("[wb-addon-resource] Missing workbench host");
module.exports = { name: "dsh-workbench-resources", inject: [], apply: function () {} };
