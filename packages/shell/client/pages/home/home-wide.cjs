"use strict";
/**
 * 首页宽档壳：沿用既有的 `homeCards`（hero + 分区网格 + 管理模式切换）。
 *
 * 为什么只是包一层：宽档的行为已经稳定，重写只会引入回归；结构差异全部留给窄档壳，
 * 宽档的唯一变化是根节点带上 `data-wb-variant`。
 */
var HomeCards = require("./home-cards.cjs");

/**
 * 宽档壳：直接把 `variant` 交给 homeCards，由它在根节点上写 `data-wb-variant`。
 * 不用 cloneElement——单测的 React 垫片没有这个方法，且根节点本来就只有一个。
 */
function homeWide(props) {
  return HomeCards.homeCards(props);
}

module.exports = { homeWide: homeWide };
