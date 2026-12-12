"use strict";
/**
 * 可折叠分区：在共享 folding 控件（disclosure.cjs）之上补三件事——
 * 计数、默认展开策略、按 key 持久化展开状态。
 *
 * 为什么必须复用 disclosure：折叠面板此前在 4 个包里各手写一处，观感与语义早就分叉；
 * 这里只用它做外壳，不再复制 <details>/<summary>。
 *
 * 用法：
 *   var SF = require("../../lib/section-fold.cjs").createSectionFold(React);
 *   h(SF.SectionFold, { id: "today", title: "今天", count: 5, strategy: "always",
 *     storageKey: "tasks-compact", react: React }, rows)
 *   并把 SF.css 追加进插件样式表。
 *
 * 默认展开策略：`strategy: "first"`（默认，只有第一段展开）｜"always"｜"never"；
 * 想看某一段的展开态就传 `defaultOpen`，它优先级最高。传了 `storageKey` 之后用户的
 * 展开/收起会写进 localStorage（键 `wb-fold:<storageKey>:<id>`），下次进入沿用。
 *
 * 收起后要让人不用展开也知道里面有什么，就传 `hint`（如组内前两个名称）：
 * 它渲染成折叠头里计数徽标左侧的弱化摘要，超宽省略，不换行、不撑高行头。
 */

var disclosure = require("./disclosure.cjs");

/** localStorage 键前缀：共享层独占的前缀，避免和插件自己的 key 撞。 */
var KEY_PREFIX = "wb-fold:";

var FOLD_STYLES = [
  // 折叠头右侧那一簇：摘要（可选）+ 计数徽标。flex 是为了让摘要在窄屏上省略而不是换行。
  ".wbfold-meta{display:flex;align-items:center;gap:6px;min-width:0}",
  // 收起态的摘要：只说「里面大概有什么」，超宽截断，字号与计数一致（12px 口径）。
  ".wbfold-hint{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;color:var(--wb-muted)}",
  // 计数徽标：折叠头右侧的小胶囊，比裸文字更像「数量」而不是「备注」。
  ".wbfold-count{flex:none;min-width:18px;padding:0 5px;border-radius:999px;border:1px solid var(--wb-line);" +
    "background:var(--wb-surface);color:var(--wb-muted);font-size:11px;line-height:1.6;text-align:center;" +
    "font-variant-numeric:tabular-nums}",
  // 折叠区分段之间的呼吸位：不做分割线，靠间距分层（分割线会和卡片边框打架）。
  ".wbfold{min-width:0}",
  ".wbfold+.wbfold{margin-top:2px}",
].join("\n");

/** `wb-fold:<scope>:<id>`：同一个分区在不同视图里可以各自记住。 */
function foldKey(id, scope) {
  var tail = String(id === undefined || id === null ? "section" : id);
  return KEY_PREFIX + (scope ? String(scope) + ":" : "") + tail;
}

/** 读一个键：没有记录返回 null（调用方据此回落到默认策略），读不到存储也返回 null。 */
function readFold(key, storage) {
  try {
    var box = storage || (typeof localStorage !== "undefined" ? localStorage : null);
    if (!box || !key) return null;
    var raw = box.getItem(key);
    if (raw === null || raw === undefined) return null;
    if (raw === "1" || raw === "true") return true;
    if (raw === "0" || raw === "false") return false;
    return null;
  } catch (error) {
    // 隐私模式下 localStorage 读写会抛：展开状态丢了不影响功能。
    return null;
  }
}

/** 写一个键：失败静默（同上）。 */
function writeFold(key, open, storage) {
  try {
    var box = storage || (typeof localStorage !== "undefined" ? localStorage : null);
    if (!box || !key) return false;
    box.setItem(key, open ? "1" : "0");
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * 默认展开策略（纯函数）：显式 defaultOpen > strategy > 第一段展开。
 * `strategy` 取 "first" | "always" | "never"，认不出按 "first"。
 */
function defaultOpenFor(input) {
  var opts = input || {};
  if (typeof opts.defaultOpen === "boolean") return opts.defaultOpen;
  var strategy = opts.strategy || "first";
  if (strategy === "always" || strategy === "all") return true;
  if (strategy === "never" || strategy === "none") return false;
  return Number(opts.index) === 0;
}

/**
 * 造一个绑定到 React 的 SectionFold 组件。
 * options.React 由插件传入（共享层不自己 require("react")，保持测试桩同源）。
 */
function createSectionFold(React) {
  var h = React.createElement;
  var D = disclosure.createDisclosure(React);

  function SectionFold(props) {
    var key = props.storageKey ? foldKey(props.id, props.storageKey) : null;
    var stored = key ? readFold(key) : null;
    var open = stored === null
      ? defaultOpenFor({ defaultOpen: props.defaultOpen, strategy: props.strategy, index: props.index })
      : stored;
    var meta;
    if (props.count === undefined || props.count === null) meta = props.meta;
    else {
      // 计数与摘要同处折叠头右侧：摘要在前（先回答「有什么」），计数在后（再回答「几个」）。
      meta = h("span", { className: "wbfold-meta" }, [
        props.hint
          ? h("span", { className: "wbfold-hint", key: "hint", title: typeof props.hint === "string" ? props.hint : undefined }, props.hint)
          : null,
        h("span", { className: "wbfold-count", key: "count", "aria-label": (props.countLabel || "条数") + " " + props.count }, String(props.count)),
      ]);
    }
    return h(D.Disclosure, {
      className: ("wbfold " + (props.className || "")).trim(),
      title: props.title,
      meta: meta,
      attrs: { "data-wb-fold": String(props.id || "") },
      // 受控时直接把 open 交出去；否则用 defaultOpen 保留原生开合行为。
      open: props.open,
      defaultOpen: props.open === undefined ? open : undefined,
      onToggle: function (event) {
        var next = !!(event && event.currentTarget && event.currentTarget.open);
        if (key && props.open === undefined) writeFold(key, next);
        if (typeof props.onToggle === "function") props.onToggle(next, props.id);
      },
    }, props.children);
  }

  return { SectionFold: SectionFold, css: disclosure.css.concat(FOLD_STYLES) };
}

module.exports = {
  KEY_PREFIX: KEY_PREFIX,
  foldKey: foldKey,
  readFold: readFold,
  writeFold: writeFold,
  defaultOpenFor: defaultOpenFor,
  createSectionFold: createSectionFold,
  css: require("./disclosure-styles.cjs").concat(FOLD_STYLES),
};
