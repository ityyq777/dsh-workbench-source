// 标签插件客户端入口：注册「统计」「记录」两个视图与它们的尺寸变体。
// 变体只声明结构差异，壳内不判断宽度；三档 + 宽档兜底的 component 全部互不相同。
"use strict";
var L = require("../../lib/density-layout.cjs");

var React = require("react");
var h = React.createElement;
var host = typeof window !== "undefined" ? window.__WB_HOST__ : null;
if (!host) throw new Error("[tags] window.__WB_HOST__ 不存在");

var icons = require("./ui/icons.cjs");
var ICONS = icons.ICONS;
var tabIcon = icons.tabIcon;

var TagsStatsWide = require("./views/stats/wide.cjs");
var TagsStatsMid = require("./views/stats/mid.cjs");
var TagsStatsCompact = require("./views/stats/compact.cjs");
var TagsStatsNarrow = require("./views/stats/narrow.cjs");

var TagsRecordsWide = require("./views/records/wide.cjs");
var TagsRecordsMid = require("./views/records/mid.cjs");
var TagsRecordsCompact = require("./views/records/compact.cjs");
var TagsRecordsNarrow = require("./views/records/narrow.cjs");

host.registerAddon({
  id: "wb-addon-tags",
  version: __ADDON_VERSION__,
  icon: ICONS.tag,
  views: [
    {
      id: "stats",
      icon: tabIcon("chart"),
      title: { zh: "统计", en: "Stats" },
      component: TagsStatsWide,
      display: [
        { id: "mid", when: L.when("pad"), component: TagsStatsMid },
        { id: "compact", when: L.when("compact"), component: TagsStatsCompact },
        { id: "narrow", when: L.when("narrow"), component: TagsStatsNarrow },
      ],
    },
    {
      id: "tags",
      icon: tabIcon("tags"),
      title: { zh: "记录", en: "Records" },
      component: TagsRecordsWide,
      display: [
        { id: "mid", when: L.when("pad"), component: TagsRecordsMid },
        { id: "compact", when: L.when("compact"), component: TagsRecordsCompact },
        { id: "narrow", when: L.when("narrow"), component: TagsRecordsNarrow },
      ],
    },
  ],
});

module.exports = { name: "dsh-workbench-tags", inject: [], apply: function () {} };
