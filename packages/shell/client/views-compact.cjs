"use strict";
/**
 * 视图总览紧凑档壳（≤759px）：仍是清单 + 全屏详情，但行卡升到 D2 并显示视图标题。
 * 这个宽度已经容得下「标题 + id + 徽标」三行信息，再只给 id 等于浪费一屏的横向空间。
 */
var ViewsList = require("./views-list.cjs");

var viewsCompact = ViewsList.createViewsList({ density: "D2", showTitle: true });

module.exports = { viewsCompact: viewsCompact };
