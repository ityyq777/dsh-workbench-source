"use strict";
/**
 * 设置页 · 宽档兜底：沿用既有 `host-pages.cjs` 的 configPage（双栏：左目录右表单）。
 *
 * 这一档不重写：桌面宽度下现有双栏是可用且被验证过的形态，窄档只是补前几档；
 * 窄档壳的「目录点行」与宽档「目录选中」最终都落到同一份 hostConfigPane / domainPane。
 */
var HostPages = require("../../host/host-pages.cjs");

function settingsWide(props) {
  return HostPages.configPage(props);
}

module.exports = { settingsWide: settingsWide };
