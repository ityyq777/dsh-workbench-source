// 键盘避让：把「软键盘吃掉多高」算成一个像素值，底条与面板层共用（§7「键盘弹起不遮挡」）。
//
// 为什么不能只看 visualViewport.height：iOS 上键盘弹起时 visualViewport 可能整体上移
// （offsetTop > 0），只比高度会少算一截，底条就压在键盘边缘上；安卓有些机型 offsetTop 恒为 0。
// 所以用「窗口高 - (视口高 + 视口偏移)」。
//
// 阈值 80px：地址栏收起、输入法候选条这类小变化不算键盘，避免底条跟着抖。
"use strict";

var KEYBOARD_MIN_INSET = 80;

/** 纯函数：返回需要让出的底部高度（px，不小于 0）。 */
function insetHeight(input) {
  var windowHeight = Number(input && input.windowHeight) || 0;
  var viewportHeight = Number(input && input.viewportHeight) || 0;
  var offsetTop = Number(input && input.offsetTop) || 0;
  if (!windowHeight || !viewportHeight) return 0;
  var inset = Math.round(windowHeight - (viewportHeight + offsetTop));
  // 与宿主 keyboard.cjs 的 measureInset 对齐：等于 80px 仍算键盘（判据是「小于阈值算抖动」）。
  if (inset < KEYBOARD_MIN_INSET) return 0;
  return inset;
}

/**
 * 与宿主 `packages/shell/client/keyboard.cjs` 的 measureInset(view) 同签名：传 window（或任何
 * 带 innerHeight / visualViewport 的对象），读不到可视视口就返回 0。纯函数，不碰 DOM 全局，
 * 宿主直接 require 这一份即可，公式只保留一处。
 */
function measureInset(view) {
  var vv = view && view.visualViewport;
  if (!vv) return 0;
  return insetHeight({
    windowHeight: view.innerHeight,
    viewportHeight: vv.height,
    offsetTop: vv.offsetTop,
  });
}

/**
 * 订阅 visualViewport 的 hook。拿不到 window/visualViewport 时恒为 0，
 * 服务端渲染与 node 测试里不会炸。
 */
function useKeyboardInset(React) {
  var state = React.useState(0);
  var inset = state[0];
  var setInset = state[1];
  React.useEffect(function () {
    if (typeof window === "undefined" || !window.visualViewport) return undefined;
    var viewport = window.visualViewport;
    function sync() {
      setInset(insetHeight({
        windowHeight: window.innerHeight,
        viewportHeight: viewport.height,
        offsetTop: viewport.offsetTop,
      }));
    }
    sync();
    viewport.addEventListener("resize", sync);
    viewport.addEventListener("scroll", sync);
    return function () {
      viewport.removeEventListener("resize", sync);
      viewport.removeEventListener("scroll", sync);
    };
  }, []);
  return inset;
}

module.exports = {
  KEYBOARD_MIN_INSET: KEYBOARD_MIN_INSET,
  insetHeight: insetHeight,
  measureInset: measureInset,
  useKeyboardInset: useKeyboardInset,
};
