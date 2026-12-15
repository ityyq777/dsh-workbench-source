"use strict";
/**
 * 站点视图的纯函数：树拍平、表单首错定位、卡片链接收敛。
 *
 * 这三件都是站点自己的信息结构（目录树、三步表单、链接卡），不属于共享层；
 * 以前它们和请求助手、对话框外壳一起塞在 client/shared/kit.cjs 里，才被误当成
 * 「该复用却没复用」的轮子。它们无副作用、只吃普通对象，放在 ui/ 下与样式表同级。
 */

/** 目录树拍平：返回 [{ node, depth }]，深度从 0 起，供树面板按缩进渲染。 */
function flattenTree(nodes, depth, out) {
  out = out || [];
  (nodes || []).forEach(function (node) {
    out.push({ node: node, depth: depth || 0 });
    if (node.children && node.children.length) flattenTree(node.children, (depth || 0) + 1, out);
  });
  return out;
}

/**
 * 首次校验不通过的位置：返回 { index, key, message, field }，全通过返回 null。
 *
 * 每一步提供 `validate()`（返回错误文案，空串即通过），并给出出错的字段名——整屏面板
 * 据此把焦点送到那一格，居中弹窗忽略它。字段名允许写死字符串，也允许写成函数。
 */
function pickFirstError(steps) {
  var list = steps || [];
  for (var i = 0; i < list.length; i += 1) {
    var step = list[i];
    if (!step || typeof step.validate !== "function") continue;
    var message = String(step.validate() || "");
    if (!message) continue;
    var raw = typeof step.field === "function" ? step.field() : step.field;
    return { index: i, key: step.key || "", message: message, field: raw ? String(raw) : "" };
  }
  return null;
}

// 卡片里内联展示的链接：最多 5 条，多的走「查看全部」；5 是设计稿定的阈值
// （8 条 ≈ 360px，一张卡片就吃掉半屏）。
var CARD_LINK_LIMIT = 5;

function cardVisibleLinks(site) {
  var all = (site && site.siteLinks) || [];
  var shown = all.slice(0, CARD_LINK_LIMIT);
  return { links: shown, total: all.length, more: Math.max(0, all.length - shown.length) };
}

module.exports = {
  flattenTree: flattenTree,
  pickFirstError: pickFirstError,
  CARD_LINK_LIMIT: CARD_LINK_LIMIT,
  cardVisibleLinks: cardVisibleLinks,
};
