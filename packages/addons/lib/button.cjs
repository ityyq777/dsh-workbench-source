// 共享按钮：统一的按钮类名拼装与图标按钮语义（图标按钮补 aria-label 与 title）。
//
// options.prefix 决定类名前缀（wbi-btn 等），options.Icon 由插件注入，避免共享层
// 反向依赖具体业务域或图标集。
//
// 类名是可叠加的：基础类 + kind（primary/danger）+ 调用方附加的 className + 尺寸档
// + 图标变体。早期实现用 Object.assign 让 props.className 直接顶掉基础类，页面再传
// kind 或样式修饰就会把 wbr-btn 之类的基础类丢掉，按钮退化成浏览器默认样式，所以这里
// 统一拼装。
//
// 图标按钮只有一个类名：`<prefix>-icon-only`。历史上各插件自创过 -iconbtn / -ico /
// -ibtn / -icon-btn 五种写法，同一个按钮同时挂着共享件给的 -icon-only 与自创类名，
// 样式却只写在自创类名上；现在统一由这里生成，插件只写这一条选择器。
"use strict";

var React = require("react");
var defaultH = React.createElement;
// 图标节点与文字节点固定用 react 的 createElement 生成：它们要带 key（children 是数组），
// 而调用方传进来的 h 可能是 jsx 运行时的 jsx —— 那种形态下 props 里的 key 只当普通属性，
// 会报「key 被展开进 JSX」的告警。只有最外层的 <button> 用调用方的 h。
var ce = React.createElement;

// 尺寸档 → 类名后缀。像素不写在这里：`styles()` 输出的规则全部引用密度层 token，
// 这样同一个组件在 compact / comfortable / spacious 三档下自动跟着变。
var SIZE_NAMES = { xs: true, sm: true, md: true, lg: true };

/**
 * 生成某插件的按钮组件。
 *
 * 组件接受的 props：
 *   h          调用方的 createElement。可能是 react/jsx-runtime 的 jsx，它的第三参数是 key，
 *              所以子节点一律走 props.children，绝不用位置参数。
 *   kind       "primary" / "danger" 等，按原样作为附加类名（保持老调用点兼容）。
 *   className  调用方附加类名。
 *   icon       图标别名，交给 options.Icon 渲染。
 *   iconOnly   只留图标；类名收成 `<prefix>-icon-only`，文字进 aria-label/title。
 *   size       "xs" | "sm" | "md" | "lg" → `<prefix>-btn-<size>`。
 *   title      无障碍标签；没有传时回退到 aria-label、再回退到字符串子节点。
 */
module.exports = function createButton(options) {
  var opts = options || {};
  var prefix = String(opts.prefix || "wb");
  var Icon = opts.Icon;

  function Button(props) {
    var h = props.h || defaultH;
    // 图标表按插件保留（合成总表会把所有插件图标打进每个包），所以允许调用方按次传
    // props.Icon；工厂级的 options.Icon 优先级别更低，只作为默认值。
    var Icon = props.Icon || opts.Icon;
    var attrs = Object.assign({}, props, { type: props.type || "button" });
    var iconOnly = !!props.iconOnly;
    var classes = [prefix + "-btn"];
    if (props.kind) classes.push(props.kind);
    if (props.className) classes.push(props.className);
    if (props.size && SIZE_NAMES[props.size]) classes.push(prefix + "-btn-" + props.size);
    var hasIcon = !!(props.icon && Icon);
    if (hasIcon && !iconOnly) classes.push(prefix + "-icon-text");
    // iconOnly 不看有没有 icon：有的调用点自己把图标放进 children（例如传一个已包好的节点），
    // 只靠这个类名收尺寸与内边距。
    if (iconOnly) classes.push(prefix + "-icon-only");
    attrs.className = classes.filter(Boolean).join(" ");
    delete attrs.icon;
    delete attrs.iconOnly;
    delete attrs.kind;
    delete attrs.size;
    delete attrs.h;
    delete attrs.Icon;

    var text = typeof props.children === "string" || typeof props.children === "number" ? String(props.children) : undefined;
    var label = props["aria-label"] || props.title || text;
    if (iconOnly) {
      // 图标按钮没有可见文字，读屏名字与悬浮提示都靠这两个属性；调用方显式给了就不覆盖。
      attrs["aria-label"] = label;
      attrs.title = props.title || label;
    } else if (hasIcon && text && !props["aria-label"]) {
      // 图标 + 文字按钮在窄档会被基础样式隐藏 <prefix>-btn-label 里的文字，这里留一份 aria-label
      // 保证读屏与窄档仍能命名；不写 title —— 桌面端文字本来就印在按钮上，再弹提示只是噪音。
      attrs["aria-label"] = text;
    }

    // 子节点放 props.children：与 jsx 运行时行为一致，位置参数会被当成 key 丢掉。
    // 没有注入图标组件时（client-common 的 Btn 就是这种情况）退回纯文字按钮，而不是渲染空壳。
    if (hasIcon) {
      var iconNode = ce(Icon, { key: "icon", name: props.icon });
      // 图标 + 文字按钮的文字进 span：窄屏由基础样式隐藏文字、桌面端保留「图标 + 文字」。
      attrs.children = iconOnly
        ? iconNode
        : [
            iconNode,
            ce("span", { key: "label", className: prefix + "-btn-label" }, props.children),
          ];
    } else {
      attrs.children = props.children;
    }
    return h("button", attrs);
  }

  return Button;
};

/**
 * 按钮相关的共享样式：图标按钮的唯一外观 + 尺寸档。
 *
 * 关系是「补充」而不是「替换基础样式」：`<prefix>-btn` 的边框/主色仍由
 * client-base-styles.cjs 或插件自己的基础规则给，这里只补 iconOnly 与尺寸档。
 * 全部引用密度层 token，不允许出现具体像素。
 */
module.exports.styles = function buttonStyles(prefix) {
  var p = "." + String(prefix || "wb");
  return [
    // 只有图标的按钮：外观保持「无边框图标热区」，命中区由 --wb-btn-icon 决定（粗指针设备上
    // density-tokens.cjs 会把按钮整体抬到 32px，这一条不用各插件再写一遍）。
    p + "-icon-only{display:inline-flex;align-items:center;justify-content:center;flex:none;"
      + "width:var(--wb-btn-icon,32px);height:var(--wb-btn-icon,32px);"
      + "min-width:var(--wb-btn-icon,32px);min-height:var(--wb-btn-icon,32px);"
      + "padding:0;border:1px solid transparent;border-radius:8px;"
      + "background:transparent;color:inherit;cursor:pointer}",
    p + "-icon-only:hover:not(:disabled){background:color-mix(in oklab,var(--wb-accent) 10%,transparent);"
      + "border-color:color-mix(in oklab,var(--wb-accent) 30%,var(--wb-border))}",
    p + "-icon-only:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
    p + "-icon-only:disabled{opacity:.45;cursor:not-allowed}",
    // 窄档把「图标 + 文字」收成纯图标的那两条规则已经在 client-base-styles.cjs 里，这里不再重复声明，
    // 否则两边都注入时只能靠注入顺序决定胜负。
    // 尺寸档：只改高度/内边距/字号，不动结构；对应 client-base-styles.cjs 里 -btn 的默认 md。
    p + "-btn-xs{min-height:var(--wb-ctl-h-xs,22px);padding:0 var(--wb-ctl-px-xs,6px);font-size:var(--wb-ctl-font-sm,11px)}",
    p + "-btn-sm{min-height:var(--wb-btn-row,26px);padding:0 var(--wb-ctl-px-sm,10px);font-size:var(--wb-ctl-font-sm,11px)}",
    p + "-btn-md{min-height:var(--wb-btn-toolbar,32px);padding:0 var(--wb-ctl-px-md,14px);font-size:var(--wb-ctl-font-md,12px)}",
    p + "-btn-lg{min-height:var(--wb-btn-primary,40px);padding:0 var(--wb-ctl-px-lg,18px);font-size:var(--wb-ctl-font-lg,13px)}",
  ];
};
