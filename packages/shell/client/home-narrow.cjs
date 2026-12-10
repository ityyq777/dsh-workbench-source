"use strict";
/**
 * 首页窄档壳（≤519px）：顶栏一行 + 单列卡流 + 长按整理。
 *
 * 为什么整棵树另起一份而不是给宽档加类名：窄档把 hero、三态切换、常驻搜索框全撤了，
 * 结构从「网格 + 控件」变成「卡流 + 顶栏动作」。靠 CSS 把宽档挤窄只会留下看不见的节点
 * （搜索输入框、三态按钮仍在 DOM 里），读屏与 Tab 顺序都会穿过它们。
 */
var HomeLayout = require("./home-layout.cjs");
var HomeParts = require("./home-parts.cjs");
var CL = require("../../addons/lib/card-list.cjs");
var SP = require("../../addons/lib/state-panel.cjs");
var PM = require("../../addons/lib/panel-host.cjs");
var QM = require("../../addons/lib/quick-menu.cjs");
var SB = require("../../addons/lib/sticky-bar.cjs");

function homeNarrow(props) {
  var jsx = props.jsx;
  var React = props.React;
  var h = typeof props.h === "function" ? props.h : require("react").createElement;
  var t = props.t;
  var lang = props.lang;
  var layout = HomeLayout.applyLayout(
    props.addons,
    props.categories,
    { pins: props.pins, order: props.order },
    t,
    lang,
  );
  var density = HomeLayout.densityOfMode(props.mode);

  var arrangeS = React.useState(false);
  var arranging = arrangeS[0], setArranging = arrangeS[1];
  var draftS = React.useState([]);
  var draft = draftS[0], setDraft = draftS[1];
  var pinsS = React.useState(HomeLayout.parseIds(props.pins));
  var pinSet = pinsS[0], setPinSet = pinsS[1];
  var grabbedS = React.useState(-1);
  var grabbed = grabbedS[0], setGrabbed = grabbedS[1];
  var menuS = React.useState(null);
  var menu = menuS[0], setMenu = menuS[1];
  var noteS = React.useState("");
  var note = noteS[0], setNote = noteS[1];
  var panelStore = React.useRef(PM.createStore());
  var dragFrom = React.useRef(-1);
  var noteTimer = React.useRef(null);
  var addonRef = React.useRef(props.addons);
  addonRef.current = props.addons;

  function say(text) {
    setNote(text);
    if (noteTimer.current) clearTimeout(noteTimer.current);
    noteTimer.current = setTimeout(function () {
      setNote("");
    }, 2000);
  }

  React.useEffect(function () {
    return function () {
      if (noteTimer.current) clearTimeout(noteTimer.current);
    };
  }, []);

  function enterArrange(initialIndex) {
    var ids = layout.pinned
      .map(function (item) { return item.id; })
      .concat(layout.items.map(function (item) { return item.id; }));
    setDraft(ids);
    setPinSet(layout.pins.slice());
    setGrabbed(initialIndex === undefined ? -1 : initialIndex);
    setArranging(true);
    setMenu(null);
  }

  function cancelArrange() {
    setArranging(false);
    setGrabbed(-1);
    setDraft([]);
  }

  function commitArrange() {
    var pins = draft.filter(function (id) {
      return pinSet.indexOf(id) >= 0;
    }).slice(0, HomeLayout.MAX_PINS);
    setArranging(false);
    setGrabbed(-1);
    props.onLayoutChange({ order: draft.slice(), pins: pins });
    say(t("host_saved"));
  }

  // Esc 是整理态的唯一出口「不保存就退出」：整理态里没有返回按钮，键盘用户不能被困住。
  React.useEffect(function () {
    if (!arranging) return undefined;
    function onKey(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        cancelArrange();
      }
    }
    document.addEventListener("keydown", onKey);
    return function () {
      document.removeEventListener("keydown", onKey);
    };
  }, [arranging]);

  function openSearch() {
    if (typeof props.Search !== "function") return;
    panelStore.current.push({
      id: "home-search",
      kind: "full",
      title: t("host_search"),
      render: function () {
        return jsx.jsx(props.Search, { api: props.api, addons: addonRef.current, go: props.go, t: t });
      },
    });
  }

  function openMenu(event) {
    var box = event && event.currentTarget && event.currentTarget.getBoundingClientRect
      ? event.currentTarget.getBoundingClientRect()
      : { left: 0, bottom: 48 };
    setMenu({ x: box.left, y: box.bottom });
  }

  var menuItems = [
    { key: "search", label: t("host_search"), onSelect: openSearch },
    { key: "arrange", label: t("host_arrange"), onSelect: function () { enterArrange(); } },
    { key: "views", label: t("tab_views"), onSelect: function () { props.go("views"); } },
  ];

  function arrangeRow(item, index) {
    var pinned = pinSet.indexOf(item.id) >= 0;
    var title = props.pickTitle(item.title, lang) || item.id;
    return h("li", {
      key: item.id,
      className: "wbh-sort-row",
      role: "listitem",
      "data-index": index,
      "aria-grabbed": grabbed === index,
      draggable: true,
      onDragStart: function () {
        dragFrom.current = index;
      },
      onDragOver: function (event) {
        event.preventDefault();
      },
      onDrop: function (event) {
        event.preventDefault();
        var from = dragFrom.current;
        dragFrom.current = -1;
        if (from < 0 || from === index) return;
        setDraft(HomeLayout.moveKey(draft, from, index));
        setGrabbed(index);
      },
      onDragEnd: function () {
        dragFrom.current = -1;
      },
      onKeyDown: function (event) {
        if (event.key === " ") {
          event.preventDefault();
          setGrabbed(grabbed === index ? -1 : index);
          return;
        }
        if (event.key === "ArrowUp" && index > 0) {
          event.preventDefault();
          setDraft(HomeLayout.moveKey(draft, index, index - 1));
          setGrabbed(index - 1);
          return;
        }
        if (event.key === "ArrowDown" && index < draft.length - 1) {
          event.preventDefault();
          setDraft(HomeLayout.moveKey(draft, index, index + 1));
          setGrabbed(index + 1);
        }
      },
    }, [
      h("button", {
        key: "handle",
        type: "button",
        className: "wbh-handle",
        "aria-label": t("host_move"),
        title: t("host_move"),
        onClick: function () { setGrabbed(index); },
      }, h(HomeParts.ICONS.grip, { size: 16, "aria-hidden": "true" })),
      h("span", { className: "wbh-sort-name", key: "name" }, title),
      h("button", {
        key: "pin",
        type: "button",
        className: "wbh-pin-btn",
        "aria-pressed": pinned,
        "aria-label": pinned ? t("host_unpin") : t("host_pin"),
        title: pinned ? t("host_unpin") : t("host_pin"),
        onClick: function () {
          if (!pinned && pinSet.length >= HomeLayout.MAX_PINS) {
            say(t("host_pin_limit"));
            return;
          }
          var next = pinSet.slice();
          var at = next.indexOf(item.id);
          if (at >= 0) next.splice(at, 1);
          else next.push(item.id);
          setPinSet(next);
        },
      }, pinned ? h(HomeParts.ICONS.check, { size: 15, "aria-hidden": "true" }) : h(HomeParts.ICONS.pin, { size: 15, "aria-hidden": "true" })),
    ]);
  }

  function renderCard(item) {
    return HomeParts.addonButton(h, props, item, density);
  }

  var groups = [];
  if (layout.pinned.length) {
    groups.push({
      key: "pinned",
      title: t("host_pinned"),
      count: layout.pinned.length,
      items: layout.pinned,
    });
  }
  layout.groups.forEach(function (group) {
    groups.push({
      key: group.key || group.id,
      title: group.title,
      count: group.count === undefined ? group.items.length : group.count,
      items: group.items,
    });
  });

  var body;
  if (!props.addons.length) {
    body = HomeParts.emptyState(h, React, SP, {
      title: t("host_home_empty"),
      description: t("host_home_empty_desc"),
      actionLabel: t("host_go_plugins"),
      onAction: function () { props.go("addons"); },
      lang: lang,
    });
  } else if (arranging) {
    var byId = {};
    layout.pinned.concat(layout.items).forEach(function (item) { byId[item.id] = item; });
    var sortable = draft
      .map(function (id) { return byId[id]; })
      .filter(Boolean);
    body = h("section", { className: "wbh-arrange", "aria-label": t("host_arrange") }, [
      h("p", { className: "wbh-hint", key: "hint" }, t("host_arrange_hint")),
      h("ol", { className: "wbh-sort", key: "list", role: "list" }, sortable.map(arrangeRow)),
      h(SB.StickyBar, {
        key: "bar",
        h: h,
        React: React,
        actions: [
          { key: "cancel", label: t("host_cancel"), onClick: cancelArrange },
          { key: "done", label: t("host_arrange_done"), primary: true, onClick: commitArrange },
        ],
      }),
    ]);
  } else {
    body = h(React.Fragment, null, [
      h(CL.CardList, {
        key: "list",
        h: h,
        React: React,
        groups: groups,
        itemKeys: undefined,
        keyOf: function (item) { return item.id; },
        renderItem: renderCard,
        density: density,
        onItemClick: function (item) { props.openAddon(item); },
        onItemLongPress: function (item, point) {
          enterArrange(draftIndexOf(item.id));
        },
        empty: t("host_home_empty"),
      }),
      HomeParts.manageGrid(h, props),
    ]);
  }

  function draftIndexOf(id) {
    var ids = layout.pinned.map(function (item) { return item.id; }).concat(layout.items.map(function (item) { return item.id; }));
    var at = ids.indexOf(id);
    return at < 0 ? undefined : at;
  }

  var header = HomeParts.topBar(h, {
    title: t("title"),
    subtitle: props.CloudPill ? null : undefined,
    actions: [
      { key: "search", icon: "search", label: t("host_search"), onPress: openSearch },
      { key: "more", icon: "more", label: t("host_more"), onPress: openMenu },
    ],
  });

  return jsx.jsxs("div", {
    className: "wb-root wbh-page wbh-home",
    "data-wb-variant": props.variant,
    children: [
      header,
      note ? jsx.jsx("div", { className: "wbh-note", role: "status", children: note }) : null,
      jsx.jsx("div", { className: "wbh-main", id: "wbh-home-main", children: body }),
      menu
        ? jsx.jsx(QM.QuickMenu, {
          h: h,
          React: React,
          x: menu.x,
          y: menu.y,
          items: menuItems,
          onClose: function () { setMenu(null); },
        })
        : null,
      jsx.jsx(PM.PanelHost, { h: h, React: React, store: panelStore.current }),
    ],
  });
}

module.exports = { homeNarrow: homeNarrow };
