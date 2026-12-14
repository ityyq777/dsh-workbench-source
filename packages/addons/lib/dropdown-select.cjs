"use strict";
/**
 * 共享下拉选择：全仓唯一的「选项列表」控件，取代原生 <select>。
 *
 * 为什么要换：原生 select 的弹出层由操作系统绘制，配色、圆角、阴影、字号都不跟 DSH 主题，
 * 深色下会闪出一块白板；「窄档弹层不溢出」也做不到（macOS 的原生菜单会跑到窗口外）。
 * 这里用按钮 + `role="listbox"` 浮层自己画：颜色只取主题 token，浮层按触发器矩形做 fixed
 * 定位并夹在视口内，下方放不下自动上翻。
 *
 * 用法一（与原生 select 同形，替换时只换标签，onChange 读 e.target.value 的代码不用改）：
 *   var DS = require("../../lib/dropdown-select.cjs");
 *   h(DS.Select, { className: "wbt-select", value: form.status,
 *                  onChange: function (e) { setField("status", e.target.value); } },
 *     h("option", { value: "0" }, "待办"),
 *     h("option", { value: "1" }, "进行中"))
 * 用法二（新代码推荐直接给选项数组）：
 *   h(DS.Select, { value: v, options: [{ value: "a", label: "A" }], onChange: function (next) { … } })
 *
 * 约定：
 * - `onChange` 只调用一次，第一个参数是原生形状的伪事件 `{ target: { value } }`，
 *   所以老代码 `e.target.value` / `Number(e.target.value)` 照旧能跑；第二个参数是选项对象；
 * - 选项值一律转成字符串，与原生 select 的 `e.target.value` 行为一致；
 * - 触发按钮就是根元素：调用方的 className/style/id/aria-* 全部落在按钮上，插件既有尺寸类
 *   继续生效；浮层不占布局，所以不需要额外包一层定位容器；
 * - 无障碍：按钮是 combobox（aria-haspopup=listbox / aria-expanded / aria-activedescendant），
 *   焦点始终留在按钮上；上下键移动高亮、Enter/Space 选中、Esc 关闭并归还焦点、Tab 关闭后
 *   继续走正常 tab 顺序，可打印字符做前缀跳转（typeahead）。
 */
var React = require("react");
var h = React.createElement;
// 浮层门户：分阶段弹窗的 `.wbctl-dialog` 带 backdrop-filter，且对话框 overflow:hidden，
// 固定定位的菜单留在弹窗里时坐标原点是弹窗盒子，还会被弹窗裁掉。挂到最近的 `.wb-root`
// 既能逃出弹窗的包含块与裁剪，又保留 `--wb-*` 主题 token；取不到或宿主没暴露 react-dom 时
// 退回内联渲染（功能不丢，只是位置按下面的包含块换算来兜底）。
var reactDom = null;
try {
  // 用变量取 require：写成字面量 require("react-dom") 时，测试里的 esbuild 会把整份
  // react-dom 打进产物（它们的 external 只有 react）。运行时仍走宿主共享模块表。
  var req = typeof require === "function" ? require : null;
  reactDom = req ? req("react-dom") : null;
} catch (e) {
  reactDom = null;
}
var createPortal = reactDom && typeof reactDom.createPortal === "function" ? reactDom.createPortal : null;

var UID = 0;
var MENU_MAX_HEIGHT = 280;
var OPTION_HEIGHT = 29;

var STYLES = [
  ".wbdd{display:contents}",
  ".wbdd-trigger{box-sizing:border-box;min-height:28px;padding:4px 22px 4px 8px;border:1px solid var(--wb-border);border-radius:6px;background:var(--wb-surface);color:inherit;font:inherit;font-size:12px;line-height:1.4;text-align:left;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
  ".wbdd-trigger:disabled{opacity:.5;cursor:not-allowed}",
  ".wbdd-trigger:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
  ".wbdd-trigger--empty{color:var(--wb-muted)}",
  ".wbdd-trigger--open{border-color:color-mix(in srgb,var(--wb-accent) 60%,var(--wb-border))}",
  ".wbdd-chev{position:absolute;right:9px;top:50%;width:6px;height:6px;margin-top:-5px;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:rotate(45deg);opacity:.6;transition:transform .15s ease,margin .15s ease;pointer-events:none}",
  ".wbdd-trigger[aria-expanded=true] .wbdd-chev{margin-top:-2px;transform:rotate(-135deg)}",
  ".wbdd-menu{position:fixed;z-index:60;box-sizing:border-box;padding:4px;overflow-y:auto;overscroll-behavior:contain;border:1px solid var(--wb-border);border-radius:8px;background:var(--wb-card);box-shadow:0 12px 32px color-mix(in srgb,var(--wb-line) 30%,transparent)}",
  ".wbdd-opt{padding:6px 8px;border-radius:5px;font-size:12px;line-height:1.4;color:inherit;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
  ".wbdd-opt--active{background:color-mix(in srgb,var(--wb-accent) 14%,transparent)}",
  ".wbdd-opt--selected{font-weight:600;color:var(--wb-accent)}",
  ".wbdd-opt--disabled{opacity:.45;cursor:not-allowed}",
  ".wbdd-empty{padding:8px;color:var(--wb-muted);font-size:12px;text-align:center}",
  "@media (prefers-reduced-motion:reduce){.wbdd-chev{transition:none}}",
];

var STYLE_ID = "wb-dropdown-select-css";

/**
 * 样式随组件自注入（同 stats-charts 的做法）：下拉出现的地方太多，逐个插件往样式表里
 * 追加一份容易漏，漏掉的那个视图就退回「按钮没边框、浮层没阴影」的半成品样。
 * 只在浏览器环境执行；同一个 id 只保留一份，内容变了就替换。
 */
function ensureStyles() {
  if (typeof document === "undefined" || !document.head) return;
  var css = STYLES.join("\n");
  var el = document.getElementById(STYLE_ID);
  if (el) {
    if (el.textContent !== css) el.textContent = css;
    return;
  }
  el = document.createElement("style");
  el.id = STYLE_ID;
  el.textContent = css;
  document.head.appendChild(el);
}

function textOf(node) {
  if (node == null || node === false || node === true) return "";
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (node.props) return textOf(node.props.children);
  return "";
}

/** 把 <option> 子节点摊平成选项表；字符串/数字也当成「值等于文案」的选项。 */
function collectOptions(children, out) {
  var list = Array.isArray(children) ? children : [children];
  for (var i = 0; i < list.length; i++) {
    var node = list[i];
    if (node == null || node === false) continue;
    if (Array.isArray(node)) {
      collectOptions(node, out);
      continue;
    }
    if (typeof node === "string" || typeof node === "number") {
      out.push({ value: String(node), label: String(node), disabled: false });
      continue;
    }
    if (node.props && (node.type === "option" || node.type === "optgroup")) {
      if (node.type === "optgroup") {
        collectOptions(node.props.children, out);
        continue;
      }
      var raw = node.props.value === undefined ? textOf(node.props.children) : node.props.value;
      out.push({
        value: String(raw == null ? "" : raw),
        label: node.props.label == null ? textOf(node.props.children) : String(node.props.label),
        disabled: node.props.disabled === true || node.props.disabled === "true",
      });
    }
  }
  return out;
}

function normalize(options) {
  return (Array.isArray(options) ? options : []).map(function (option) {
    if (option == null) return { value: "", label: "", disabled: false };
    if (typeof option !== "object") return { value: String(option), label: String(option), disabled: false };
    return {
      value: String(option.value == null ? "" : option.value),
      label: String(option.label == null ? option.value : option.label),
      disabled: !!option.disabled,
    };
  });
}

// 固定定位的坐标原点不是视口，而是最近一个会建立「固定定位包含块」的祖先：
// transform / perspective / filter / backdrop-filter / contain 都会抢走它。
// 返回该祖先，没有则返回 null（视口为原点）。
function fixedContainingBlock(node) {
  if (!node || typeof window === "undefined" || typeof window.getComputedStyle !== "function") return null;
  var parent = node.parentElement;
  while (parent && parent.nodeType === 1) {
    if (parent.tagName === "HTML" || parent.tagName === "BODY") return null;
    var cs = window.getComputedStyle(parent);
    var will = cs.willChange || "";
    if (
      cs.transform !== "none" ||
      cs.perspective !== "none" ||
      cs.filter !== "none" ||
      (cs.backdropFilter && cs.backdropFilter !== "none") ||
      (cs.webkitBackdropFilter && cs.webkitBackdropFilter !== "none") ||
      will.indexOf("transform") >= 0 ||
      will.indexOf("filter") >= 0 ||
      will.indexOf("perspective") >= 0 ||
      (cs.contain && cs.contain !== "none") ||
      (cs.containerType && cs.containerType !== "normal")
    ) {
      return parent;
    }
    parent = parent.parentElement;
  }
  return null;
}

function Select(props) {
  ensureStyles();
  var options = props.options !== undefined ? normalize(props.options) : collectOptions(props.children, []);
  var disabled = !!props.disabled;
  var value = props.value == null ? "" : String(props.value);
  var selectedIndex = -1;
  for (var i = 0; i < options.length; i++) if (options[i].value === value) selectedIndex = i;
  var selectedLabel = selectedIndex >= 0 ? options[selectedIndex].label : "";
  var placeholder = props.placeholder == null ? "请选择" : String(props.placeholder);

  var idRef = React.useRef(null);
  if (!idRef.current) idRef.current = "wbdd-" + ++UID;
  var openState = React.useState(false);
  var open = openState[0];
  var setOpen = openState[1];
  var activeState = React.useState(-1);
  var active = activeState[0];
  var setActive = activeState[1];
  var rectState = React.useState(null);
  var rect = rectState[0];
  var setRect = rectState[1];
  var triggerRef = React.useRef(null);
  var menuRef = React.useRef(null);
  var typeaheadRef = React.useRef({ text: "", at: 0 });

  function firstEnabled(from, step) {
    for (var n = 0; n < options.length; n++) {
      var probe = from + step * n;
      if (probe < 0 || probe >= options.length) break;
      if (!options[probe].disabled) return probe;
    }
    for (var m = 0; m < options.length; m++) if (!options[m].disabled) return m;
    return -1;
  }

  var place = React.useCallback(function () {
    // 服务端/测试渲染没有 window，位置计算直接跳过（首帧样式给的是屏幕外占位）。
    if (typeof window === "undefined") return;
    var el = triggerRef.current;
    if (!el || !el.getBoundingClientRect) return;
    var box = el.getBoundingClientRect();
    var width = Math.max(box.width, props.menuMinWidth || 140);
    var height = Math.min(options.length * OPTION_HEIGHT + 10, MENU_MAX_HEIGHT);
    var gap = 4;
    var below = (window.innerHeight || 0) - box.bottom - gap - 8;
    var above = box.top - gap - 8;
    var up = below < Math.min(height, 120) && above > below;
    var top = up ? Math.max(8, box.top - gap - height) : Math.min(box.bottom + gap, (window.innerHeight || 0) - height - 8);
    var left = Math.min(Math.max(8, box.left), Math.max(8, (window.innerWidth || 0) - width - 8));
    // 上面算的是视口坐标；菜单的定位坐标系若被祖先抢走，要换算成包含块本地坐标。
    var cb = fixedContainingBlock(menuRef.current || el);
    if (cb && cb.getBoundingClientRect) {
      var origin = cb.getBoundingClientRect();
      top -= origin.top;
      left -= origin.left;
    }
    setRect({ top: top, left: left, width: width, maxHeight: height });
  }, [options.length, props.menuMinWidth]);

  function openMenu(startIndex) {
    if (disabled) return;
    setActive(startIndex >= 0 ? startIndex : firstEnabled(0, 1));
    setOpen(true);
  }

  function closeMenu(restoreFocus) {
    setOpen(false);
    if (restoreFocus && triggerRef.current && triggerRef.current.focus) triggerRef.current.focus();
  }

  function choose(index) {
    var option = options[index];
    if (!option || option.disabled) return;
    closeMenu(true);
    if (typeof props.onChange !== "function") return;
    // 原生 select 的事件形状：老代码里的 e.target.value / Number(e.target.value) 原样可用；
    // 第二个参数直接给选项对象，新代码想读 label 也不用再回查数组。
    props.onChange({ target: { value: option.value } }, option);
  }

  // 打开时测量位置；滚动/缩放跟随触发器；触发器离开文档或点到外面就关闭。
  React.useEffect(function () {
    if (!open) {
      setRect(null);
      return undefined;
    }
    place();
    if (typeof window === "undefined" || typeof document === "undefined") return undefined;
    function onMove() {
      if (!triggerRef.current || trimConnected(triggerRef.current) === false) closeMenu(false);
      else place();
    }
    function onDown(event) {
      var el = triggerRef.current;
      var menu = menuRef.current;
      var target = event.target;
      if (el && el.contains && el.contains(target)) return;
      if (menu && menu.contains && menu.contains(target)) return;
      closeMenu(false);
    }
    window.addEventListener("resize", onMove);
    window.addEventListener("scroll", onMove, true);
    document.addEventListener("mousedown", onDown);
    return function () {
      window.removeEventListener("resize", onMove);
      window.removeEventListener("scroll", onMove, true);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open, place]);

  function trimConnected(el) {
    return el && el.isConnected === false ? false : true;
  }

  function onKeyDown(event) {
    var key = event.key;
    if (disabled) return;
    if (!open) {
      if (key === "ArrowDown" || key === "ArrowUp" || key === "Enter" || key === " ") {
        event.preventDefault();
        openMenu(key === "ArrowUp" ? options.length - 1 : selectedIndex);
        return;
      }
      return;
    }
    if (key === "Escape") {
      event.preventDefault();
      closeMenu(true);
      return;
    }
    if (key === "Tab") {
      closeMenu(false);
      return;
    }
    if (key === "Enter" || key === " ") {
      event.preventDefault();
      choose(active);
      return;
    }
    if (key === "ArrowDown" || key === "ArrowUp") {
      event.preventDefault();
      var step = key === "ArrowDown" ? 1 : -1;
      var from = active < 0 ? (step > 0 ? -1 : options.length) : active;
      for (var n = from + step; n >= 0 && n < options.length; n += step) {
        if (!options[n].disabled) {
          setActive(n);
          break;
        }
      }
      return;
    }
    if (key === "Home" || key === "End") {
      event.preventDefault();
      setActive(firstEnabled(key === "Home" ? 0 : options.length - 1, key === "Home" ? 1 : -1));
      return;
    }
    if (key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
      // 前缀跳转：600ms 内连续输入的字符拼成词，从当前高亮之后开始找。
      var now = Date.now();
      var buf = typeaheadRef.current;
      buf.text = now - buf.at > 600 ? key.toLowerCase() : buf.text + key.toLowerCase();
      buf.at = now;
      for (var k = 0; k < options.length; k++) {
        var probe2 = (active + 1 + k) % options.length;
        if (!options[probe2].disabled && options[probe2].label.toLowerCase().indexOf(buf.text) === 0) {
          setActive(probe2);
          break;
        }
      }
    }
  }

  var className =
    "wbdd-trigger" +
    (props.className ? " " + props.className : "") +
    (selectedLabel ? "" : " wbdd-trigger--empty") +
    (open ? " wbdd-trigger--open" : "");
  var triggerStyle = Object.assign({ position: "relative" }, props.style || {});
  // data-* / aria-* 原样透到按钮上：调用方用它们做定位、埋点或测试钩子，控件不该吞掉。
  var passthrough = {};
  for (var key in props) {
    if (key.indexOf("data-") === 0 || key.indexOf("aria-") === 0) passthrough[key] = props[key];
  }
  var menuStyle = rect
    ? { top: rect.top + "px", left: rect.left + "px", width: rect.width + "px", maxHeight: rect.maxHeight + "px" }
    : { top: 0, left: -9999, width: 0, maxHeight: MENU_MAX_HEIGHT };

  // 菜单优先挂到最近的 `.wb-root`（逃出弹窗的 backdrop-filter 包含块与 overflow:hidden 裁剪）；
  // 找不到或没有 portal 能力时退回内联渲染。
  var portalHost = null;
  if (open && triggerRef.current && typeof triggerRef.current.closest === "function") {
    portalHost = triggerRef.current.closest(".wb-root");
  }
  var menu = open
    ? h(
        "div",
        {
          ref: menuRef,
          className: "wbdd-menu",
          role: "listbox",
          id: idRef.current + "-list",
          "aria-label": props.ariaLabel || props.label || undefined,
          style: menuStyle,
        },
        options.length === 0
          ? h("div", { className: "wbdd-empty" }, props.emptyText || "没有可选项")
          : options.map(function (option, index) {
              return h(
                "div",
                {
                  key: idRef.current + "-" + index,
                  id: idRef.current + "-" + index,
                  role: "option",
                  "data-value": option.value,
                  "aria-selected": option.value === value ? "true" : "false",
                  "aria-disabled": option.disabled ? "true" : undefined,
                  className:
                    "wbdd-opt" +
                    (index === active ? " wbdd-opt--active" : "") +
                    (option.value === value ? " wbdd-opt--selected" : "") +
                    (option.disabled ? " wbdd-opt--disabled" : ""),
                  onMouseDown: function (event) {
                    event.preventDefault();
                  },
                  onMouseEnter: function () {
                    setActive(index);
                  },
                  onClick: function () {
                    choose(index);
                  },
                },
                option.label
              );
            })
      )
    : null;
  var menuNode = menu && portalHost && createPortal ? createPortal(menu, portalHost) : menu;

  return h(
    "span",
    { className: "wbdd" },
    h(
      "button",
      Object.assign({
        ref: triggerRef,
        type: "button",
        className: className,
        style: triggerStyle,
        id: props.id,
        name: props.name,
        disabled: disabled,
        title: props.title || selectedLabel || placeholder,
        "aria-label": props.ariaLabel || props.label || undefined,
        "aria-haspopup": "listbox",
        // 当前值也挂在触发器上：调用方/测试要按「哪个下拉当前选中 x」定位时不用摸内部状态。
        "data-value": value,
        "aria-expanded": open ? "true" : "false",
        "aria-controls": open ? idRef.current + "-list" : undefined,
        "aria-activedescendant": open && active >= 0 ? idRef.current + "-" + active : undefined,
        onClick: function () {
          if (open) closeMenu(true);
          else openMenu(selectedIndex);
        },
        onKeyDown: onKeyDown,
      }, passthrough),
      selectedLabel || placeholder,
      h("span", { className: "wbdd-chev", "aria-hidden": "true" })
    ),
    menuNode
  );
}

module.exports = { Select: Select, styles: STYLES, ensureStyles: ensureStyles, normalize: normalize, collectOptions: collectOptions };
