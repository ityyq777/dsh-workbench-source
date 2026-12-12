// 窄档视图菜单：视图页签在窄屏（61 号方案的 narrow 档，宽 < 520）收进顶栏的「⋯」。
//
// 为什么不用横向滚动条：窄屏横滑没有可见提示，用户看不出右边还藏着页签；
// 顶栏第四条预算（≤420 只留 返回/标题/主操作/「⋯」）本来就要一个「⋯」，
// 两者合成一个容器，窄档只有一套视图入口，行为也一致（见 docs/AGENTS规范/UI/11）。
//
// 菜单本体复用共享件 quick-menu：固定定位、Esc/点外关闭、关闭后焦点归还、
// 上下键在条目间移动都由它实现，这里只负责「从哪些视图生成哪些条目」与锚点换算。
//
// 菜单要挂在顶栏**外面**（`.wb-root.wb-immersive` 下、`.wb-immersive-main` 之后）：
// `.wb-root .wb-immersive-bar` 带 `backdrop-filter`，自己就是一个层叠上下文，菜单的
// `z-index:70` 只在那个上下文内部生效；而页面内容里的粘性日期条（`z-index:1/2`）与
// 相对定位行在更外层的上下文里，反而盖住整条顶栏上下文——窄档第三项被日期条压住就是这么来的。
// 不要用「给顶栏加 z-index」来绕：那会把页面里 `z-index:900` 的面板栈一起压到顶栏底下。
// 也不要挂 `document.body`：`--wb-*` token 定义在 `.wb-root` 上，挂 body 会丢主题色。
"use strict";
var QM = require("../../../addons/lib/quick-menu.cjs");
// 浮层用宿主共享模块表里的 react-dom（与 conversation/session-role.cjs 同一条取法）。
// 某个宿主版本没暴露它时退回内联渲染：菜单会被顶栏的层叠上下文困住，但功能不会崩。
var reactDom = require("react-dom") || {};
var createPortal = typeof reactDom.createPortal === "function" ? reactDom.createPortal : null;

var MENU_WIDTH = 200;
var ROW_HEIGHT = 38;
var MARGIN = 8;

/** 菜单项：当前视图打勾，点选走 addon:<id>:<view> 路由（与页签同一条路）。 */
function menuItems(props, pickTitle) {
  var views = Array.isArray(props.views) ? props.views : [];
  var activeId = props.activeView && props.activeView.id;
  return views.map(function (view) {
    var title = (pickTitle && pickTitle(view.title, props.lang)) || view.title || view.id;
    return {
      key: view.id,
      label: (view.id === activeId ? "✓ " : "") + title,
      onSelect: function () {
        props.go("addon:" + props.addonId + ":" + view.id);
      },
    };
  });
}

/**
 * 锚点换算（纯函数，供单测）：先按真实视口把菜单位置夹好，再反推成一个矩形交给共享件。
 * 共享件按 `rect.bottom + 2` 摆位、按它自己的默认视口夹边，所以这里替它做一遍真视口
 * 的夹取，320 宽的小屏才不会把右侧 32px 挤到屏幕外。
 */
function anchorFor(rect, rows, box) {
  if (!rect) return rect;
  var vw = box && box.width > 0 ? box.width : 0;
  var vh = box && box.height > 0 ? box.height : 0;
  if (!vw || !vh) return rect;
  var height = Math.max(1, rows) * ROW_HEIGHT + 12;
  var width = Math.min(MENU_WIDTH, Math.max(120, vw - MARGIN * 2));
  var left = Math.max(MARGIN, Math.min(Number(rect.left) || 0, vw - width - MARGIN));
  var top = (Number(rect.bottom) || 0) + 2;
  if (top + height > vh - MARGIN) {
    var above = (Number(rect.top) || 0) - height - 2;
    top = above >= MARGIN ? above : Math.max(MARGIN, vh - height - MARGIN);
  }
  return { left: left, top: top - 2, right: left + width, bottom: top, width: width, height: Number(rect.height) || 0 };
}

/**
 * 菜单挂载点（纯函数，供单测）：触发器往上找最近的 `.wb-root` 作为 portal 容器。
 * 这个容器同时是 `--wb-*` token 的定义处与 `.wbqm` 固定定位的包含块，所以换容器不换坐标系。
 * 拿不到（垫片里没有真 DOM、或将来顶栏不在 `.wb-root` 里）就返回 null，让调用方退回内联渲染。
 */
function menuHostFor(node) {
  if (!node || typeof node.closest !== "function") return null;
  return node.closest(".wb-root");
}

function createViewMenu(react, pickTitle) {
  var h = react.createElement;

  /** 把纯数据条目补上图标渲染：共享件只接受返回元素的 icon 函数。 */
  function buildItems(props) {
    return menuItems(props, pickTitle).map(function (item, i) {
      var view = props.views[i] || {};
      var Icon = typeof view.icon === "function" ? view.icon : null;
      return {
        key: item.key,
        label: item.label,
        icon: Icon
          ? function () {
              return h(Icon, { size: 14, strokeWidth: 2, "aria-hidden": "true" });
            }
          : undefined,
        onSelect: item.onSelect,
      };
    });
  }

  function ViewMenu(props) {
    var openState = react.useState(false);
    var open = openState[0], setOpen = openState[1];
    var button = react.useRef(null);
    var items = buildItems(props);
    // 单视图不需要菜单，和页签一样直接不渲染，省出一个顶栏位。
    if (items.length < 2) return null;
    var rect = null;
    var node = button.current;
    if (open && node && typeof node.getBoundingClientRect === "function") {
      var raw = node.getBoundingClientRect();
      // 只传数字，避免把随滚动失效的 live DOMRect 交给共享件。
      rect = anchorFor(
        { left: raw.left, top: raw.top, bottom: raw.bottom, width: raw.width, height: raw.height },
        items.length,
        { width: typeof window === "undefined" ? 0 : window.innerWidth, height: typeof window === "undefined" ? 0 : window.innerHeight },
      );
    }
    var label = props.t ? props.t("view_menu") : "视图";
    // 锚点仍是视口坐标：挂载点 `.wb-root.wb-immersive` 是 `position:fixed;inset:0`，
    // 它同时也是 `.wbqm` 的固定定位包含块，所以两边坐标系一致，不因换容器偏移。
    var menuHost = open ? menuHostFor(node) : null;
    var menu = open
      ? h(QM.QuickMenu, {
          key: "menu",
          h: h,
          React: react,
          items: items,
          label: label,
          anchorRect: rect,
          width: rect ? rect.width : MENU_WIDTH,
          onClose: function () { setOpen(false); },
        })
      : null;
    return h("div", { className: "wb-view-menu" }, [
      h(
        "button",
        {
          key: "trigger",
          ref: button,
          type: "button",
          className: "wb-menu-btn",
          "aria-label": label,
          "aria-haspopup": "menu",
          "aria-expanded": open ? "true" : "false",
          onClick: function () { setOpen(!open); },
        },
        "⋯",
      ),
      menu && menuHost && createPortal ? createPortal(menu, menuHost) : menu,
    ]);
  }

  return ViewMenu;
}

module.exports = {
  createViewMenu: createViewMenu,
  menuItems: menuItems,
  anchorFor: anchorFor,
  menuHostFor: menuHostFor,
  MENU_WIDTH: MENU_WIDTH,
};
