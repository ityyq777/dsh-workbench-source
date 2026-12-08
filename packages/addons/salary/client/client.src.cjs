"use strict";
var GLYPHS = require("./ui/icons.cjs").ICONS;

(function () {
  var root = typeof window !== "undefined" ? window : null;
  var host = root && root.__WB_HOST__;
  if (!host) {
    if (typeof console !== "undefined") console.error("[dsh-workbench-salary] 宿主前端未就绪");
    module.exports = { name: "dsh-workbench-salary", inject: [], apply: function () {} };
    return;
  }
  // React 从宿主共享模块表取：构建 external 掉 react，运行时由 factory(require) 解析。
  var React = require("react");
  var h = React.createElement;
  var CSS = require("./ui/styles.cjs");
  var ICONS = {
    records: GLYPHS["wallet"],
    stats: GLYPHS["chart-column"],
    actions: GLYPHS["list"],
  };
  function Icon(props) { var C = ICONS[props.name] || ICONS.records; return h(C, { size: props.size || 14, strokeWidth: 2, "aria-hidden": "true", className: "wbsal-svg" }); }
  function tabIcon(name) { return function () { return h(Icon, { name: name, size: 14 }); }; }
  // 视图 props 由共享助手统一透传：display / variant / density / active 原样到达视图，
  // 注册壳只覆盖自己负责的 h / React / title / lang（见 packages/addons/lib/view-props.cjs）。
  // 手写白名单曾把 display 吃掉，导致窄面板里视图读不到形态、整条窄档断链。
  var withProps = require("../../lib/view-props.cjs")(h, React, host.Slot);
  // 两个入口组件各只造一次：所有变体都指回同一个组件，组件内部按 props.variant 挑壳。
  // 分别指向不同壳会把状态与数据一起清掉（tasks 的窄档白屏事故就是这么来的）。
  var StatsView = withProps(require("./views/stats.cjs"), "统计");
  var RecordsView = withProps(require("./views/records.cjs"), "记录");
  // 样式模块可能返回数组（基础样式层），统一交给共享注入器规范化，避免逗号拼接成非法 CSS。
  var injectStyles = require("../../lib/inject-styles.cjs");
  function ensureStyles() {
    injectStyles({ id: "wb-salary-style", css: CSS, addon: "wb-addon-salary" });
  }
  ensureStyles();
  host.registerAddon({
    id: "wb-addon-salary",
    version: __ADDON_VERSION__,
    icon: GLYPHS["wallet"],
    views: [
      {
        id: "stats", icon: tabIcon("stats"), title: { zh: "统计", en: "Stats" }, component: StatsView,
        // 形态声明：两条谓词都是单叶 maxWidth，具体度相同，引擎同分取后写者。
        // 所以 compact(759) 写在 narrow(519) 前面，≤519 才会落到 narrow；两个都指向同一个入口组件。
        display: [
          { id: "compact", when: { maxWidth: 759 }, component: StatsView },
          { id: "narrow", when: { maxWidth: 519 }, component: StatsView },
        ],
      },
      {
        id: "records", icon: tabIcon("records"), title: { zh: "记录", en: "Records" }, component: RecordsView,
        // 同上：宽度 ≤519 时 compact 与 narrow 同时命中，靠声明顺序让 narrow 胜出。
        // 另加一条 short（矮屏）：手机横屏 844×390、矮窗 1280×520 都只有三百来像素高，
        // 三列表格连同月头只剩两行可见，因此矮屏同样走卡片流；参数上它落在 compact 档。
        display: [
          { id: "short", when: { maxHeight: 560 }, component: RecordsView },
          { id: "compact", when: { maxWidth: 759 }, component: RecordsView },
          { id: "narrow", when: { maxWidth: 519 }, component: RecordsView },
        ],
      },
    ],
  });
  module.exports = { name: "dsh-workbench-salary", inject: [], apply: function () {} };
})();
