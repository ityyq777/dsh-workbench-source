"use strict";
/**
 * 视图总览窄档壳（≤519px）：D1 行卡 + 按域折叠清单 + 全屏详情。
 * 结构与交互都在 `views-list.cjs` 的清单壳里，这一档只给密度与「不显示标题列」。
 */
var ViewsList = require("./views-list.cjs");

var viewsNarrow = ViewsList.createViewsList({ density: "D1", showTitle: false });

module.exports = { viewsNarrow: viewsNarrow };
