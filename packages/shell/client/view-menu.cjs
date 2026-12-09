// 窄档视图菜单：视图页签在窄屏（61 号方案的 narrow 档，宽 < 520）收进顶栏的「⋯」。
//
// 为什么不用横向滚动条：窄屏横滑没有可见提示，用户看不出右边还藏着页签；
// 顶栏第四条预算（≤420 只留 返回/标题/主操作/「⋯」）本来就要一个「⋯」，
// 两者合成一个容器，窄档只有一套视图入口，行为也一致（见 docs/AGENTS规范/UI/11）。
//
// 菜单本体复用共享件 quick-menu：固定定位、Esc/点外关闭、关闭后焦点归还、
// 上下键在条目间移动都由它实现，这里只负责「从哪些视图生成哪些条目」与锚点换算。
"use strict";
var QM = require("../../addons/lib/quick-menu.cjs");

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
      open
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
        : null,
    ]);
  }

  return ViewMenu;
}

module.exports = { createViewMenu: createViewMenu, menuItems: menuItems, anchorFor: anchorFor, MENU_WIDTH: MENU_WIDTH };
