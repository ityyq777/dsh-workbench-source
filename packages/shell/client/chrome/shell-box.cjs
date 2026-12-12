// 壳层宽度：顶栏要不要把视图页签收进「⋯」，看的是顶栏实际拿到的宽度，不是屏幕宽度。
//
// 为什么不并进 display.cjs：描述符是视图形态裁决的输入，量的是视图真正拿到的盒；
// 顶栏宽度是壳层自己的布局事，混进描述符会让同一视图在不同顶栏下被判成不同形态，
// 甚至因为多写一份 data-wb-* 而互相覆盖。这里只供壳层内部用，不下发给插件。
"use strict";
var React = require("react");

// 页签收进菜单的阈值：61 号方案的 narrow 档是 519，即宽 < 520。
// 不新增 data-wb-lt520 属性——阈值只在宿主常量里出现一次，插件不该认识它。
var NARROW_BAR = 520;

/** 量壳层（含顶栏的整屏盒）宽度；首帧先用窗口宽度，量到之后按容器为准。 */
function useShellWidth(ref) {
  var initial = React.useState(function () {
    return typeof window === "undefined" ? 0 : Math.round(window.innerWidth || 0);
  });
  var width = initial[0], setWidth = initial[1];
  React.useEffect(function () {
    var observer = null;
    var timer = null;
    var tries = 0;
    function read() {
      var node = ref && ref.current;
      var next = 0;
      if (node && typeof node.getBoundingClientRect === "function") next = Math.round(node.getBoundingClientRect().width || 0);
      if (!next && typeof window !== "undefined") next = Math.round(window.innerWidth || 0);
      if (next > 0) setWidth(next);
    }
    read();
    if (typeof ResizeObserver === "function") {
      observer = new ResizeObserver(read);
      if (ref && ref.current) observer.observe(ref.current);
    }
    if (typeof window !== "undefined" && window.addEventListener) {
      window.addEventListener("resize", read);
      window.addEventListener("orientationchange", read);
      // 节点可能还没挂上（ref 在挂载后才填），量不到就轻量重试，拿到即停。
      // 桩环境可能没有 setInterval：没有就不重试，量不到顶栏只是多渲染一次页签，不能因此崩页。
      if ((!observer || !ref || !ref.current) && typeof setInterval === "function") {
        timer = setInterval(function () {
          tries += 1;
          if ((ref && ref.current) || tries > 60) {
            clearInterval(timer);
            timer = null;
            if (observer && ref && ref.current) observer.observe(ref.current);
            read();
          }
        }, 32);
      }
    }
    return function () {
      if (observer) observer.disconnect();
      if (timer && typeof clearInterval === "function") clearInterval(timer);
      if (typeof window !== "undefined" && window.removeEventListener) {
        window.removeEventListener("resize", read);
        window.removeEventListener("orientationchange", read);
      }
    };
  }, []);
  return width;
}

module.exports = { useShellWidth: useShellWidth, NARROW_BAR: NARROW_BAR };
