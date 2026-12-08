"use strict";
/**
 * 插件视图 props 透传：注册壳只补自己负责的上下文，不过滤宿主下发的形态字段。
 *
 * 为什么需要它：宿主 `packages/shell/client/view-outlet.cjs` 下发给视图的是
 * 「viewProps + { active, display, density, variant }」，而各插件注册壳里习惯手写一个
 * `withProps` 白名单，只挑 api / lang / h / React / title。结果 `display` 被吃掉，
 * 视图里 `isCompact(display)` 首行 `if (!display) return false` —— 窄档在真机上永远不生效，
 * 开发期还看不出来（宽屏本来就该走宽档）。每新增一个形态字段都要同步改 N 个插件，迟早再漏一次，
 * 所以改成「原样透传 + 只覆盖壳自己负责的几项」。
 *
 * 用法（在插件客户端注册壳里）：
 *   var withProps = require("../../lib/view-props.cjs")(h, React, host.Slot);
 *   ... component: withProps(require("./views/records.cjs"), "记录")
 *
 * 形态判定本身仍然只在 `packages/addons/lib/display-variants.cjs` 里实现，这里不复制任何判定逻辑。
 */
var LANG_FALLBACK = "zh";

/** 语言归一：宿主可能传 en / zh / undefined，插件侧只认这两种。 */
function normalizeLang(lang) {
  return lang === "en" ? "en" : LANG_FALLBACK;
}

/**
 * 造一个注册壳用的 withProps。
 * @param {Function} h React.createElement
 * @param {object} React React 本体（各插件视图按注入的 React 取 hooks）
 * @param {Function} [Slot] 宿主插槽组件，传了才注入
 * @returns {(Inner: Function, title: string) => Function}
 */
module.exports = function createWithProps(h, React, Slot) {
  if (typeof h !== "function") throw new TypeError("view-props: h 必须是函数，注册壳应传各自的 h");
  return function withProps(Inner, title) {
    if (typeof Inner !== "function") throw new TypeError("view-props: Inner 必须是组件函数");
    function Wrapped(props) {
      var p = props || {};
      // 先铺开宿主给的：display / density / variant / active / viewParams 与未来新增的键都原样到达视图。
      var next = Object.assign({}, p, {
        h: h,
        React: React,
        title: title,
        lang: normalizeLang(p.lang),
      });
      if (typeof Slot === "function") next.Slot = Slot;
      return h(Inner, next);
    }
    Wrapped.displayName = "wbViewProps(" + (Inner.displayName || Inner.name || "View") + ")";
    return Wrapped;
  };
};

module.exports.normalizeLang = normalizeLang;
