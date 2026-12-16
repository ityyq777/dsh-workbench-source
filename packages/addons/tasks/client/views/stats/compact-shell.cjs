"use strict";
/**
 * 任务统计页 · 紧凑壳（≤759）。
 *
 * 与中档的真结构差异：12 列栅格收成单列、KPI 两列一行、排行/明细表裁掉次要列
 * （样式挂根类名 .wbt-stats-compact，见 stats/charts.cjs）；图表整体收矮一档
 * （histHeight 像素注入）。
 *
 * 顶栏在紧凑档也不再内联：桌面那条「5 个分段 + 日历 + 刷新 + 截至」在 520–759 会折成两行、
 * 控件互相顶到边缘，所以这里与窄档一样改成「当前范围 chip + 截至 + 刷新」，范围与节点选择
 * 进底部面板（同一份 RangeSwitch / NodeScopePicker，换的是承载控件而不是数据）。
 * 壳内不写宽度判断；取数状态走模块级 store，切壳不重发请求。
 */
var statsView = require("../stats.cjs");
var panelHost = require("../../../../lib/panel-host.cjs");

module.exports = function TasksStatsCompactShell(props) {
  // React/h 与 views/stats.cjs 同一取法：require("react")（构建 external、运行时共享模块表）。
  var React = require("react");
  var h = props.h || React.createElement;
  var stackRef = React.useRef(null);
  if (!stackRef.current) stackRef.current = panelHost.createStore();
  var stack = stackRef.current;

  function openFilters(parts) {
    stack.push({
      id: "stats-filters",
      kind: "bottom",
      title: props.lang === "en" ? "Stats range" : "统计范围",
      render: function () {
        return h("div", { className: "wbt-stats-panel" }, parts.picker, parts.nodePicker);
      },
    });
  }

  var body = statsView.TasksStatsBody(Object.assign({}, props, {
    shellOpts: {
      shellClass: "wbt-stats-compact", histHeight: 120, layoutTag: "compact",
      toolbarMode: "panel", inlineNodePicker: false, openFilters: openFilters,
    },
  }));
  return h(panelHost.PanelHost, { h: h, React: React, store: stack }, body);
};
