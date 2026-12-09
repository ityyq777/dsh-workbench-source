// 窄屏卡片的 D1/D2/D3 密度档：数值只在这里写一次（规格见 docs/specs/70-窄屏设计语言v2.md §2）。
//
// 为什么单独一个文件：密度 token 是 CSS 字符串（各插件直接拼进样式表），而卡片还要按档位决定
// 「露出几个字段、几行正文、几个常显动作」——那是结构，不是 CSS 能表达的。两边共用同一张表，
// 才不会出现「CSS 按 D3 缩了字号、组件还按 D2 摆五个字段」的分叉。
//
// 三条口径：
// 1. 行数 = 整卡文本行预算（标题 1 行 + 正文行），所以 `lines` 换算成正文 clamp 时要减 1；
// 2. 字段数 = 标题 + meta 条数上限（D1 2、D2 4、D3 6，即 70 §2 的 2/3~4/5~6）；
// 3. 留白不随档位变化：间距与内边距只在 `:root` 写一次，D 级只动字号与行数。
"use strict";

/** 结构口径。顺序即由疏到密，`CARD_DENSITIES` 供调用方做下拉/校验。 */
var LEVELS = {
  D1: { lines: 2, fields: 2, metaMax: 1, actions: 2 },
  D2: { lines: 3, fields: 4, metaMax: 3, actions: 2 },
  D3: { lines: 4, fields: 6, metaMax: 5, actions: 1 },
};

var CARD_DENSITIES = ["D1", "D2", "D3"];

/** 外观口径：字号、行数上限、缩略图尺寸。D 级只覆盖字号与正文 clamp，不碰留白。 */
var CSS = [
  ":root{--wb-card-gap:8px;--wb-card-pad-y:11px;--wb-card-pad-x:12px;--wb-card-thumb:56px;" +
    "--wb-card-title:14px;--wb-card-meta:13px;--wb-card-body:12px;--wb-card-lines:2}",
  '[data-wb-card-density="D1"]{--wb-card-title:15px;--wb-card-meta:13px;--wb-card-body:12px;--wb-card-lines:1}',
  '[data-wb-card-density="D2"]{--wb-card-title:14px;--wb-card-meta:13px;--wb-card-body:12px;--wb-card-lines:2}',
  '[data-wb-card-density="D3"]{--wb-card-title:13px;--wb-card-meta:13px;--wb-card-body:12px;--wb-card-lines:3}',
  // 字号只认变量：只要挂了密度属性，三类文字全部跟 token 走，模块不许再写 px。
  "[data-wb-card-density] .wbcard-title{font-size:var(--wb-card-title)}",
  "[data-wb-card-density] .wbcard-meta,[data-wb-card-density] .wbcard-badge,[data-wb-card-density] .wbcard-group-count" +
    "{font-size:var(--wb-card-meta)}",
  "[data-wb-card-density] .wbcard-body{display:-webkit-box;-webkit-box-orient:vertical;" +
    "-webkit-line-clamp:var(--wb-card-lines);overflow:hidden}",
].join("\n");

/** 归一化档位名：接受 "D1"/"d1"/"1"/1，认不出返回 null（调用方据此走原样渲染）。 */
function levelOf(density) {
  if (density === undefined || density === null || density === "") return null;
  var text = String(density).trim().toUpperCase();
  if (text === "1" || text === "2" || text === "3") text = "D" + text;
  return LEVELS[text] ? text : null;
}

/**
 * 档位 → 结构上限。认不出档位时返回 null，组件据此完全保持旧渲染路径
 * （这是六域零回归的开关：不传 density 就没有任何截断）。
 */
function caps(density) {
  var name = levelOf(density);
  if (!name) return null;
  var level = LEVELS[name];
  return {
    name: name,
    fields: level.fields,
    metaMax: level.metaMax,
    // 整卡行预算 = 标题 1 行 + 正文，正文 clamp 取剩余行数。
    bodyLines: Math.max(1, level.lines - 1),
    actions: level.actions,
  };
}

module.exports = {
  CSS: CSS,
  LEVELS: LEVELS,
  CARD_DENSITIES: CARD_DENSITIES,
  levelOf: levelOf,
  caps: caps,
};
