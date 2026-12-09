// 站点统计页的两个壳：宽档（默认）、中档（≤899）。中档已经承载全部结构决策
// （KPI 两列、每张卡片整宽、排行表白名单裁列），mid 之下再窄只剩间距/字号/表头折行
// 这类像素差——按 63 §2.5「变体用于换整棵树」不设独立壳，改由 ui/styles.cjs 的
// :where([data-wb-lt600]) 容器查询收口像素细节（见 69 号稿 §4.1）。
// 每档的差别写死在各自的卡片规格里（网格列数、每张卡占几列、表格保留哪几列），
// 壳内不看宽度、不量容器，尺寸段由宿主按 client.src.cjs 的 display 声明裁决。
"use strict";

var React = require("react");
var h = React.createElement;
var kit = require("../shared/kit.cjs");
var parts = require("./stats-parts.cjs");

var useStats = parts.useStats;
var StatsFrame = parts.StatsFrame;
var CFG_FALLBACK = parts.CFG_FALLBACK;

// 宽档：12 列网格，指标一行最多四个，图表与表格成对排。
var WIDE = {
  kpis: true,
  links: 4, fresh: 4, nodes: 4, trend: 8, topTags: 4,
  stale: 6, dup: 6, orphan: 6, emptyNodes: 6,
};

// 中档：8 列网格，指标一行两个，趋势与列表整宽，表格去掉最右一列。
var MID = {
  kpis: true, kpisCls: "wbs-kpis-2",
  links: 12, fresh: 12, nodes: 12, trend: 12, topTags: 12,
  stale: 12, dup: 12, orphan: 12, emptyNodes: 12,
  cols: { stale: ["name", "ageDays"], dup: ["url"], emptyNodes: ["name"] },
};

function StatsWide(props) {
  var m = useStats(props);
  return StatsFrame(m, WIDE);
}

function StatsMid(props) {
  var m = useStats(props);
  return StatsFrame(m, MID);
}

module.exports = {
  SitesStatsView: kit.withConfig(StatsWide, CFG_FALLBACK),
  SitesStatsMid: kit.withConfig(StatsMid, CFG_FALLBACK),
};
