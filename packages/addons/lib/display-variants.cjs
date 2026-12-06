// 形态变体解析：插件声明「有序变体集合」，宿主按设备能力描述符挑一个壳。
//
// 为什么实现放在共享层而不是 packages/sdk：
// 宿主客户端与各插件客户端都是 esbuild 打出来的 CJS 单文件产物，SDK 是 ESM + TypeScript 包，
// CJS 侧无法同步 require 它；把同一份逻辑写两遍又会立刻漂移。所以运行时实现只有这一份，
// SDK 侧只导出契约类型（packages/sdk/src/display.ts），两边共用同一套字段名。
//
// 这里的函数全部是纯函数：不读 window、不读 document、不写缓存，node 与浏览器都能直接跑。
// 设计细节见 docs/specs/61-多端布局与交互适配方案.md 的 §5.2.1 与
// docs/specs/63-多端适配概念手册.md 的「谓词 / 变体 / 解析器」三张卡片。
"use strict";

// 直接参与判定的叶子键。新增判定轴（stylus、fold 等）时在这里加一个，宿主多算一个字段，
// 解析器与插件声明都不用改结构。
var LEAF_KEYS = [
  "minWidth",
  "maxWidth",
  "minHeight",
  "maxHeight",
  "minAspect",
  "maxAspect",
  "orientation",
  "pointer",
  "hover",
  "platform",
];

var NUMERIC_KEYS = { minWidth: 1, maxWidth: 1, minHeight: 1, maxHeight: 1, minAspect: 1, maxAspect: 1 };

// 已告警过的非法谓词描述，避免每次重解析都刷一遍控制台。
var warned = Object.create(null);

/** 面向开发期的告警；生产环境静默跳过，渲染期永不抛错。 */
function warnOnce(label, message) {
  if (warned[label]) return;
  warned[label] = true;
  try {
    if (typeof console !== "undefined" && console && typeof console.warn === "function") console.warn("[display] " + message);
  } catch (e) {
    /* 控制台不可用就算了，不能因为它打断渲染 */
  }
}

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/**
 * 单个叶子键是否命中。
 * 返回 true / false；谓词本身非法时返回 null（调用方据此把该变体判为不命中）。
 */
function matchLeaf(key, expected, display) {
  if (NUMERIC_KEYS[key]) {
    if (typeof expected !== "number" || !isFinite(expected)) { warnOnce("num:" + key, key + " 必须是有限数字，已忽略该变体"); return null; }
    var actual;
    if (key === "minAspect" || key === "maxAspect") actual = display.aspect;
    else if (key === "minHeight" || key === "maxHeight") actual = display.height;
    else actual = display.width;
    if (typeof actual !== "number" || !isFinite(actual)) return null;
    // 全部按闭区间判定：minWidth: 760 命中 760，避免 759/760 之间出现空档。
    if (key.indexOf("min") === 0) return actual >= expected;
    return actual <= expected;
  }
  if (key === "hover") {
    if (typeof expected !== "boolean") { warnOnce("hover", "hover 只能是布尔值，已忽略该变体"); return null; }
    return display.hover === expected;
  }
  if (key === "platform") {
    // 允许写成数组，表示「这几种平台都算命中」；数组只算一个叶子，不额外加权。
    if (Array.isArray(expected)) return expected.indexOf(display.platform) >= 0;
    if (typeof expected === "string") return display.platform === expected;
    warnOnce("platform", "platform 只能是字符串或字符串数组，已忽略该变体");
    return null;
  }
  if (typeof expected === "string") return display[key] === expected;
  warnOnce(key, key + " 只能是字符串，已忽略该变体");
  return null;
}

/**
 * 计算一个谓词在给定描述符下的「具体度」，没命中返回 null。
 *
 * 具体度 = 命中路径上的叶子数：直接键每个 +1；all 求和；any 只取命中的那一支里最大的。
 * any 不把所有命中支相加是有意为之——否则 {any:[{pointer:"coarse"},{maxWidth:759}]}
 * 在手机会得到 2，凭空压过只写 {maxWidth:759} 的变体，裁决结果没法向用户解释。
 */
function specificityOnPath(when, display) {
  if (when === undefined || when === null) return 0; // 空谓词恒真，作兜底
  if (!isPlainObject(when)) { warnOnce("shape", "when 必须是对象"); return null; }
  var keys = Object.keys(when);
  var total = 0;
  for (var i = 0; i < keys.length; i++) {
    var key = keys[i];
    if (key === "all" || key === "any") continue;
    if (LEAF_KEYS.indexOf(key) < 0) {
      warnOnce("key:" + key, "未知谓词键 " + key + "，已忽略该变体");
      return null;
    }
    var hit = matchLeaf(key, when[key], display || {});
    if (hit === null) return null;
    if (!hit) return null; // 不命中直接短路
    total += 1;
  }
  if ("all" in when) {
    if (!Array.isArray(when.all)) { warnOnce("all", "all 必须是数组"); return null; }
    for (var a = 0; a < when.all.length; a++) {
      var sub = specificityOnPath(when.all[a], display);
      if (sub === null) return null;
      total += sub;
    }
  }
  if ("any" in when) {
    if (!Array.isArray(when.any)) { warnOnce("any", "any 必须是数组"); return null; }
    var best = -1;
    for (var b = 0; b < when.any.length; b++) {
      var branch = specificityOnPath(when.any[b], display);
      if (branch !== null && branch > best) best = branch;
    }
    if (best < 0) return null; // 一支都没命中
    total += best;
  }
  return total;
}

/** 谓词是否命中（外部只需要布尔值时用它）。 */
function matchWhen(when, display) {
  return specificityOnPath(when, display) !== null;
}

/** 谓词的具体度；没命中返回 -1，便于排序。 */
function specificityOf(when, display) {
  var score = specificityOnPath(when, display);
  return score === null ? -1 : score;
}

/**
 * 在视图声明里挑一个变体。
 *
 * view.display 缺省 / 空数组 → 不声明多形态，直接用 view.component（verdict 一栏会让总览页看得见）。
 * 有声明但一条都不命中 → 同样回落 view.component，不白屏、不报错。
 * 命中多条 → 具体度高的胜；同分取声明里靠后的（后写覆盖先写，和 CSS 层叠直觉一致）。
 *
 * 返回 { id, component, variant, specificity, index, unsupported, reason }。
 */
function resolveVariant(view, display) {
  var source = view || {};
  var component = source.component;
  var variants = Array.isArray(source.display) ? source.display : null;
  if (!variants || !variants.length) {
    return { id: "default", component: component, variant: null, specificity: 0, index: -1, unsupported: false, reason: "no-variants" };
  }
  if (!display) {
    return { id: "default", component: component, variant: null, specificity: 0, index: -1, unsupported: false, reason: "no-display" };
  }
  var best = null;
  for (var i = 0; i < variants.length; i++) {
    var variant = variants[i];
    if (!isPlainObject(variant)) { warnOnce("variant:" + i, "变体必须是对象，已跳过第 " + i + " 条"); continue; }
    if (!variant.id) { warnOnce("variant-id:" + i, "变体缺少 id，已跳过第 " + i + " 条"); continue; }
    if (typeof variant.component !== "function") { warnOnce("variant-comp:" + i, "变体 " + variant.id + " 没有 component，已跳过"); continue; }
    var score = specificityOnPath(variant.when, display);
    if (score === null) continue;
    // >= 让同分的后写者覆盖先写者。
    if (!best || score >= best.specificity) best = { variant: variant, specificity: score, index: i };
  }
  if (!best) {
    return { id: "default", component: component, variant: null, specificity: 0, index: -1, unsupported: false, reason: "no-match" };
  }
  return {
    id: best.variant.id,
    component: best.variant.component,
    variant: best.variant,
    specificity: best.specificity,
    index: best.index,
    unsupported: Boolean(best.variant.unsupported),
    reason: "matched",
  };
}

/** 把谓词翻译成一句中文，给总览页与调试面板看，不参与裁决。 */
function whenText(when) {
  if (when === undefined || when === null) return "兜底（无条件）";
  if (!isPlainObject(when)) return "非法谓词";
  var parts = [];
  var label = {
    minWidth: "宽度 ≥", maxWidth: "宽度 ≤", minHeight: "高度 ≥", maxHeight: "高度 ≤",
    minAspect: "宽高比 ≥", maxAspect: "宽高比 ≤", orientation: "方向 =",
    pointer: "指针 =", hover: "可悬停 =", platform: "平台 =",
  };
  Object.keys(when).forEach(function (key) {
    if (key === "all" || key === "any") return;
    var value = when[key];
    if (Array.isArray(value)) parts.push(label[key] + " " + value.join("/"));
    else parts.push((label[key] || key) + " " + String(value));
  });
  if (Array.isArray(when.all) && when.all.length) parts.push("全部满足（" + when.all.map(whenText).join("；") + "）");
  if (Array.isArray(when.any) && when.any.length) parts.push("任一满足（" + when.any.map(whenText).join("；") + "）");
  return parts.length ? parts.join(" 且 ") : "兜底（无条件）";
}

/**
 * 解析缓存的键：只有它变化才重新裁决、才可能换壳重挂。
 * 取整是为了压掉 500→498 这类像素抖动；安全区与键盘高度不进键，避免输入法弹起时换树。
 */
function displayCacheKey(display) {
  if (!display) return "";
  var w = Math.round(Number(display.width) || 0);
  var h = Math.round(Number(display.height) || 0);
  return w + "x" + h + "|" + (display.pointer || "-") + "|" + (display.hover === true ? "hover" : "nohover") + "|" + (display.platform || "-");
}

/** 视图是否需要按形态换壳：声明了非空 display 且里面有可用变体。 */
function hasVariants(view) {
  return Boolean(view && Array.isArray(view.display) && view.display.some(function (v) { return v && typeof v.component === "function"; }));
}

/**
 * 由「容器盒尺寸 + 环境探测结果」组装能力描述符。纯函数，宿主与测试共用同一套推导，
 * 避免两处对 orientation/aspect 的取整口径不一致。
 * box: {width, height}；env: {pointer, hover, platform, safe}。
 */
function describeFromBox(box, env) {
  var width = Math.max(0, Math.round(Number((box && box.width) || 0)));
  var height = Math.max(0, Math.round(Number((box && box.height) || 0)));
  var e = env || {};
  // 宽高比只留两位小数：一位会让 16:9 与 16:10 难分，三位以上没有判定意义还会抖动。
  var aspect = height > 0 ? Math.round((width / height) * 100) / 100 : 0;
  var orientation = width > height ? "landscape" : width < height ? "portrait" : "square";
  return {
    width: width,
    height: height,
    aspect: aspect,
    orientation: orientation,
    pointer: e.pointer === "coarse" ? "coarse" : e.pointer === "none" ? "none" : "fine",
    hover: e.hover === true,
    platform: typeof e.platform === "string" && e.platform ? e.platform : "web",
    safe: e.safe && typeof e.safe === "object" ? e.safe : { top: 0, right: 0, bottom: 0, left: 0 },
  };
}

/**
 * 没有声明变体时的兜底判据：触控优先或容器窄，就按「一屏一件事」渲染。
 * 声明了 display 变体的插件以声明为准，这里只服务于「还没声明」的平滑迁移。
 */
function isCompact(display) {
  if (!display) return false;
  return display.pointer === "coarse" || Number(display.width) < 760;
}

module.exports = {
  isCompact: isCompact,
  LEAF_KEYS: LEAF_KEYS,
  matchWhen: matchWhen,
  specificityOf: specificityOf,
  resolveVariant: resolveVariant,
  whenText: whenText,
  displayCacheKey: displayCacheKey,
  hasVariants: hasVariants,
  describeFromBox: describeFromBox,
};
