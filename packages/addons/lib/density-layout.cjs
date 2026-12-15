// 密度阶梯：切档的断点数字与档位名字，全仓只在这里写数字。
//
// 为什么需要它：视图壳自己不读宽度（裁决由 display-variants 的 resolveVariant 做），
// 但**声明**要写断点。此前 13 个插件与宿主 9 个内建页各自手写 `when: { maxWidth: 759 }`，
// 全仓 109 处字面量；同一个 id 在不同插件还落在不同宽度上（calendar 的 narrow 是 ≤759，
// storage 的 narrow 是 ≤519），看代码根本判断不出某个档位到底在多少像素切。
// 数字写错不会报错：谓词只是永不命中（那一档永远不出现），或者命中过宽（390px 用了桌面版式），
// 两种都只能靠人肉在真机上看出来。
//
// 用法：
//   var ladder = require("../../../addons/lib/density-layout.cjs").createLadder({ narrow: 759 });
//   display: [{ id: "narrow", when: ladder.when("narrow"), component: CalendarsNarrow }]
//
// `createLadder(overrides)` 返回一套 `when(id)`；不传 overrides 就是全仓默认阶梯。
// 插件若确实与默认阶梯不同（例如 calendar 的 narrow 覆盖到 759），必须在这一行里显式改，
// 于是「哪个域偏离了默认阶梯」在代码里一眼可见，而不是淹没在 8 处 `maxWidth:` 里。
//
// 纯函数，不读 window、不读 document，node 与浏览器都能直接跑。
"use strict";

/** 默认阶梯：id → 宽度/高度上限（{ maxWidth } 或 { maxHeight }），null 表示兜底档。 */
var DEFAULT_BANDS = {
  wide: null, // 兜底档：壳写在组件的 component 上，不进 display 数组
  pad: { maxWidth: 899 }, // 平板竖屏 / 窄窗口：多列收成两列
  compact: { maxWidth: 759 }, // 大手机与桌面窄栏：单列阅读宽度
  narrow: { maxWidth: 519 }, // 手机竖屏：一次一件事
  short: { maxHeight: 420 }, // 矮屏（横屏手机）：按高度判定，放在最后写
};

/** 写 display 数组的顺序：宽 → 窄。resolveVariant 同分时后写者胜，窄谓词必须靠后。 */
var ORDER = ["pad", "compact", "narrow", "short"];

/** 谓词可以额外带非尺寸条件（pointer / hover / orientation / platform）。 */
function buildLadder(overrides, extra) {
  var bands = Object.assign({}, DEFAULT_BANDS, overrides || {});
  var extras = extra || {};

  /** 声明用的谓词对象；返回新对象，调用方再补字段不会改到别人。 */
  function when(id) {
    if (!(id in bands)) {
      throw new Error("未知密度档位 " + JSON.stringify(String(id)) + "，可用：" + Object.keys(bands).join(" / "));
    }
    var base = bands[id];
    var add = extras[id] || null;
    if (!base && !add) return null;
    return Object.assign({}, base || {}, add || {});
  }

  /** 从设备能力描述符反推档位（仅默认阶梯下有意义；偏离默认阶梯的域请自己判断）。 */
  function bandOf(display) {
    var d = display || {};
    if (typeof d.height === "number" && d.height <= 420) return "short";
    if (typeof d.width !== "number" || !isFinite(d.width)) return "wide";
    if (d.width <= 519) return "narrow";
    if (d.width <= 759) return "compact";
    if (d.width <= 899) return "pad";
    return "wide";
  }

  return {
    bands: bands,
    when: when,
    bandOf: bandOf,
    ordered: function () {
      return ORDER.filter(function (id) {
        return !!bands[id];
      });
    },
  };
}

var shared = buildLadder(null, null);

module.exports = {
  DEFAULT_BANDS: DEFAULT_BANDS,
  ORDER: ORDER,
  createLadder: buildLadder,
  when: shared.when,
  bandOf: shared.bandOf,
  ordered: shared.ordered,
};
