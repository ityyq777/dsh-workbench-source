"use strict";
/**
 * 插件页 · 宽档（兜底）：沿用原表格页，不改任何行为。
 *
 * 变体机制要求每档都挂在一个独立组件上，这里只是把既有页面工厂包一层，
 * 保证「宽档没有回归」这件事由老代码本身保证，而不是由新代码复刻。
 */
var addonsPage = require("./addons-page.cjs");

function addonsWide(props) {
  return addonsPage(props);
}

module.exports = { addonsWide: addonsWide };
