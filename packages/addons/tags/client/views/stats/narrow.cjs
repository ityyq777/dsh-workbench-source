// 标签统计页 · 窄档壳（≤519）：单列流，KPI 2 列、图表压到 ≤150、Top 榜卡内滚收紧，
// 沉睡标签改「标签名 + 闲置天数」、近期新增留「标签名 + 使用数」。
"use strict";

var statsView = require("../stats.cjs");
var SPEC = require("../../stats/spec.cjs").SPEC;

function TagsStatsNarrow(props) {
  return statsView.TagsStatsBody(Object.assign({}, props, { shellOpts: SPEC.narrow }));
}

module.exports = TagsStatsNarrow;
