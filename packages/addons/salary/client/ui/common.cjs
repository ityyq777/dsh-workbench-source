"use strict";
/**
 * 客户端公共件：实现见 packages/addons/lib/client-common.cjs，仅注入本插件 CSS 前缀。
 * 这里只补两件工资插件自己的东西：分档阈值常量与容器宽度实测。
 */

var base = require("../../../lib/client-common.cjs")("wbsal");

// 与 ui/styles.cjs 里 @container wbsal 的阈值一一对应：改一处必须改另一处。
// NARROW 决定明细两列 / 折线默认两条线，MIDDLE 决定表格裁列与弹窗整屏。
var NARROW = 520;
var MIDDLE = 760;

/**
 * 量自身容器的内容宽度。
 *
 * 为什么不用 props.display.width：它是 viewport 宽度，桌面窄面板（viewport 1280、
 * 面板被侧栏挤到 390）会说谎；宿主下发的 [data-wb-lt*] 同样来自 viewport。
 * 返回 0 表示还没量到（脚本渲染、老宿主没有 ResizeObserver），调用方应保持宽档默认。
 */
function useBoxWidth(React, ref) {
  var state = React.useState(0);
  var width = state[0];
  var setWidth = state[1];
  React.useEffect(function () {
    var el = ref && ref.current;
    if (!el || typeof el.getBoundingClientRect !== "function") return undefined;
    function measure(next) {
      var value = typeof next === "number" ? next : el.getBoundingClientRect().width;
      if (!value) return;
      // 宽度变化不足 0.5px 不重渲染，避免拖动面板时每帧刷一次视图。
      setWidth(function (prev) { return Math.abs(prev - value) >= 0.5 ? value : prev; });
    }
    // 先同步量一次：ResizeObserver 的回调在后台标签页会被节流，
    // 只靠它会让窄面板先按宽档渲染、甚至一直停在宽档。
    measure();
    if (typeof ResizeObserver !== "function") return undefined;
    var observer = new ResizeObserver(function (list) {
      var box = list[0] && list[0].contentRect;
      if (box) measure(box.width);
    });
    observer.observe(el);
    return function () { observer.disconnect(); };
  }, []);
  return width;
}

module.exports = Object.assign({}, base, { NARROW: NARROW, MIDDLE: MIDDLE, useBoxWidth: useBoxWidth });
