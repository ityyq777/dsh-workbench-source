"use strict";
/**
 * 资源页紧凑档壳（520–759px）：一屏比窄档多放一列信息，但仍然是「行的流」，不是桌面表格。
 *
 * 与窄档的三处差别都在形态上，动作逻辑一模一样（同一份 ./files-controller.cjs）：
 * ①顶栏标题带面包屑路径，长路径靠 ellipsis 收尾，不做横向滚动；
 * ②行内多两列小字（大小 / 修改时间），名称仍独占一行可点区；
 * ③贴底条多常显一个动作（主「上传/导入」+ 次「新建目录」+ 「选择」，其余进 ⋯）。
 *
 * 本文件不读宽度、没有 @media：档位由容器选壳决定（route `resources` 的 variant 表）。
 */
var inject = require("../../../../addons/lib/inject-styles.cjs");
var STYLES = require("./narrow-styles.cjs");
var SB = require("../../../../addons/lib/sticky-bar.cjs");
var SS = require("../../../../addons/lib/scroll-strip.cjs");
var QM = require("../../../../addons/lib/quick-menu.cjs");
var SP = require("../../../../addons/lib/state-panel.cjs");
var PM = require("../../../../addons/lib/panel-host.cjs");
var CTRL = require("./files-controller.cjs");
var Icons = require("./icons.cjs");
var fmt = require("./format.cjs");
var SyncView = require("./sync.cjs").SyncView;
var TrashView = require("./trash.cjs").TrashView;
var OpenPrefsView = require("./openprefs.cjs").OpenPrefsView;

var STYLE_ID = "wb-host-resources-narrow-style";
var stylesReady = false;

/** 与窄档共用同一份补充样式、同一个 id：两档同时存在时不会插出第二个 <style>。 */
function ensureStyles() {
  if (stylesReady) return;
  stylesReady = true;
  inject({ id: STYLE_ID, css: STYLES });
}

ensureStyles();

// 与 page.cjs 的 TABS 同序；这里不 require page.cjs，避免宽档 → 紧凑档的循环依赖。
var TABS = [
  { key: "files", label: "资源" },
  { key: "sync", label: "同步" },
  { key: "trash", label: "回收站" },
  { key: "openprefs", label: "默认打开方式" },
];

var PANES = { sync: SyncView, trash: TrashView, openprefs: OpenPrefsView };

var Icon = Icons.Icon;
var SearchIcon = require("lucide-react/icons/search").default;
var MoreIcon = require("lucide-react/icons/ellipsis").default;

function nameOf(item) {
  return String((item && item.name) || "未命名");
}

function resourcesCompact(props) {
  var h = typeof props.h === "function" ? props.h : require("react").createElement;
  var React = props.React || require("react");
  var api = props.api;
  var ctrl = CTRL.useFiles(api, props);
  var store = ctrl.store;
  var state = ctrl.state;
  var helpers = ctrl.helpers;
  var actions = ctrl.itemActions;
  var tab = PANES[props.tab] ? props.tab : "files";

  var panelsRef = React.useRef(null);
  if (!panelsRef.current) panelsRef.current = PM.createStore();
  var panels = panelsRef.current;

  var menuState = React.useState(null);
  var menu = menuState[0];
  var setMenu = menuState[1];
  var selectingState = React.useState(false);
  var selecting = selectingState[0];
  var setSelecting = selectingState[1];

  React.useEffect(
    function () {
      if (!state.message) return undefined;
      var timer = setTimeout(function () {
        store.setMessage(null);
      }, 2400);
      return function () {
        clearTimeout(timer);
      };
    },
    [state.message],
  );

  function openMenuAt(event, payload) {
    if (event && event.preventDefault) event.preventDefault();
    var point = event && event.touches && event.touches[0] ? event.touches[0] : event;
    setMenu({
      x: (point && point.clientX) || 0,
      y: (point && point.clientY) || 0,
      item: (payload && payload.item) || null,
    });
  }

  function goBack() {
    if (state.trail.length) {
      actions.goUp();
      return;
    }
    if (typeof props.onBack === "function") props.onBack();
  }

  function exitSelecting() {
    setSelecting(false);
    store.clearSelection();
  }

  function openSearch() {
    panels.push({
      id: "search",
      kind: "bottom",
      title: "搜索资源",
      height: "half",
      render: function (box) {
        return h(CTRL.SearchPanel, {
          h: h,
          React: React,
          api: api,
          onPick: function (item) {
            box.close();
            actions.goInto(item);
          },
        });
      },
    });
  }

  function rowMenuItems(item) {
    var isDir = item.kind === "dir";
    var local = item.blobState === "local";
    var list = [
      {
        key: "open",
        label: isDir ? "进入目录" : "打开",
        onSelect: function () {
          actions.open(item);
        },
      },
    ];
    if (!isDir)
      list.push({
        key: "openwith",
        label: "打开方式",
        onSelect: function () {
          actions.openWithDialog(item);
        },
      });
    list.push({
      key: "rename",
      label: "改名",
      onSelect: function () {
        ctrl.setDialog({ rename: { id: item.id, name: item.name } });
      },
    });
    list.push({
      key: "move",
      label: "移动到",
      onSelect: function () {
        ctrl.setDialog({ move: { ids: [item.id] } });
      },
    });
    if (!isDir && !local)
      list.push({
        key: "toLocal",
        label: "同步到本机",
        onSelect: function () {
          actions.syncOne(item);
        },
      });
    if (!isDir && local)
      list.push({
        key: "toCloud",
        label: "上传到云端",
        onSelect: function () {
          actions.cloudOne(item, "toCloud");
        },
      });
    list.push({
      key: "delete",
      label: "删除",
      tone: "danger",
      onSelect: function () {
        ctrl.setDialog({ del: { ids: [item.id], label: nameOf(item) } });
      },
    });
    return list;
  }

  /** 紧凑档的行：名称占可点区，大小/时间两列小字固定在右侧，超长只 ellipsis 不换行。 */
  function rowNode(item) {
    var badge = helpers.badgeOf(item);
    var selected = !!state.selected[item.id];
    var stamp = helpers.when(item.updatedAt);
    return h("li", { key: item.id, className: "wbrs-item", "data-selected": selected ? "1" : undefined }, [
      selecting
        ? h("input", {
            key: "check",
            type: "checkbox",
            className: "wbrs-item-check",
            checked: selected,
            "aria-label": "选择 " + nameOf(item),
            onChange: function () {
              store.toggle(item.id);
            },
          })
        : null,
      h(
        "button",
        {
          key: "open",
          type: "button",
          className: "wbrs-item-open",
          onClick: function () {
            if (selecting) store.toggle(item.id);
            else actions.goInto(item);
          },
        },
        [
          h("span", { key: "ico", className: "wbrs-item-ico" }, h(Icon, { name: helpers.iconOf(item), size: 18 })),
          h("span", { key: "text", className: "wbrs-item-text" }, [
            h("span", { key: "name", className: "wbrs-item-name", title: nameOf(item) }, nameOf(item)),
            badge
              ? h("span", { key: "tags", className: "wbrs-item-tags" }, [
                  h("span", { key: "k", className: "wbrs-item-cell" }, item.kind === "dir" ? "目录" : "文件"),
                  h("span", { key: "badge", className: "wbrs-badge", "data-tone": badge.tone || undefined }, badge.text),
                ])
              : null,
          ]),
          h("span", { key: "cols", className: "wbrs-item-cols" }, [
            h("span", { key: "size", className: "wbrs-item-size" }, item.kind === "dir" ? "—" : fmt.bytes(item.size)),
            h("span", { key: "time", className: "wbrs-item-time" }, stamp || "—"),
          ]),
        ],
      ),
      h(
        "button",
        {
          key: "more",
          type: "button",
          className: "wbrs-item-more",
          "aria-label": "更多操作：" + nameOf(item),
          "aria-haspopup": "menu",
          onClick: function (event) {
            event.stopPropagation();
            openMenuAt(event, { item: item });
          },
        },
        h(MoreIcon, { size: 18 }),
      ),
    ]);
  }

  function filesBody() {
    if (state.error)
      return h(SP.StatePanel, {
        h: h,
        React: React,
        kind: "error",
        title: "读不到资源",
        description: String(state.error).slice(0, 40),
        onRetry: actions.refresh,
        retryLabel: "重试",
      });
    if (state.store && state.store.state !== "ready")
      // 同窄档：StatePanel 一个动作位放「查看设置」，主动作「重新检测」走 children。
      return h(SP.StatePanel, {
        h: h,
        React: React,
        kind: "locked",
        title: "对象库未就绪",
        description: "默认库在 ~/.dsh/workbench/resources",
        onAction: function () {
          ctrl.setDialog("settings");
        },
        actionLabel: "查看设置",
      }, h("div", { className: "wbrs-extra" }, h("button", {
        type: "button",
        className: "wbrs-btn",
        onClick: actions.reloadStore,
      }, "重新检测")));
    if (state.loading && !state.items.length) return h(SP.StatePanel, { h: h, React: React, kind: "skeleton" });
    if (!state.items.length)
      return h(SP.StatePanel, {
        h: h,
        React: React,
        kind: "empty",
        title: "这里还是空的",
        description: "上传文件或新建目录，开始整理本机资源",
        onAction: function () {
          ctrl.setDialog(state.trail.length ? "mkdir" : "import");
        },
        actionLabel: state.trail.length ? "新建目录" : "上传/导入",
      });
    return h(
      "ul",
      { className: "wbrs-list", role: "list" },
      helpers.sortItems(state.items).map(rowNode),
    );
  }

  function tabsNode() {
    return h(SS.ScrollStrip, {
      h: h,
      React: React,
      label: "资源页签",
      className: "wbrs-tabs",
      children: TABS.map(function (item) {
        var on = item.key === tab;
        return h(
          "button",
          {
            key: item.key,
            type: "button",
            role: "tab",
            "aria-selected": on ? "true" : "false",
            className: "wb-tab" + (on ? " on" : ""),
            onClick: function () {
              if (typeof props.setTab === "function") props.setTab(item.key);
            },
          },
          item.label,
        );
      }),
    });
  }

  // 紧凑档标题带面包屑：资源 › 目录 › 子目录；太长由 .wbrs-top-title 自己 ellipsis。
  var crumbs = ["资源"].concat(
    state.trail.map(function (node) {
      return nameOf(node);
    }),
  );
  var title = crumbs.join(" › ");
  var sub = helpers.quotaText(state.store, state.total);
  var canBack = state.trail.length > 0 || typeof props.onBack === "function";

  var barActions = selecting
    ? [
        {
          key: "toCloud",
          label: "上传到云端",
          onClick: function () {
            actions.queueSelected("toCloud");
          },
        },
        {
          key: "toLocal",
          label: "同步到本机",
          onClick: function () {
            actions.queueSelected("toLocal");
          },
        },
        {
          key: "delete",
          label: "删除",
          tone: "danger",
          onClick: function () {
            ctrl.setDialog({ del: { ids: ctrl.selectedIds, label: ctrl.selectedIds.length + " 项" } });
          },
        },
        { key: "cancel", label: "取消", onClick: exitSelecting },
      ]
    : [
        {
          key: "import",
          label: "上传/导入",
          primary: true,
          onClick: function () {
            ctrl.setDialog("import");
          },
        },
        {
          key: "mkdir",
          label: "新建目录",
          onClick: function () {
            ctrl.setDialog("mkdir");
          },
        },
        { key: "select", label: "选择", onClick: function () { setSelecting(true); } },
        { key: "refresh", label: "刷新", onClick: actions.refresh },
        {
          key: "settings",
          label: "设置",
          onClick: function () {
            ctrl.setDialog("settings");
          },
        },
      ];

  var pageItems = [
    {
      key: "mkdir",
      label: "新建目录",
      onSelect: function () {
        ctrl.setDialog("mkdir");
      },
    },
    { key: "select", label: "选择", onSelect: function () { setSelecting(true); } },
    { key: "refresh", label: "刷新", onSelect: actions.refresh },
    {
      key: "settings",
      label: "设置",
      onSelect: function () {
        ctrl.setDialog("settings");
      },
    },
  ];

  return h("div", { className: "wb-root wbrs-page wbrs-compact", "data-wb-variant": props.variant || "resources.compact" }, [
    h("header", { key: "top", className: "wbrs-top" }, [
      canBack
        ? h(
            "button",
            {
              key: "back",
              type: "button",
              className: "wbrs-nicon",
              "aria-label": state.trail.length ? "返回上级目录" : "返回工作台",
              onClick: goBack,
            },
            h("span", { "aria-hidden": "true" }, "‹"),
          )
        : null,
      h("div", { key: "text", className: "wbrs-top-text" }, [
        h("span", { key: "title", className: "wbrs-top-title", title: title }, title),
        sub ? h("span", { key: "sub", className: "wbrs-top-sub" }, sub) : null,
      ]),
      h("div", { key: "acts", className: "wbrs-top-actions" }, [
        h(
          "button",
          { key: "search", type: "button", className: "wbrs-nicon", "aria-label": "搜索", onClick: openSearch },
          h(SearchIcon, { size: 18 }),
        ),
        h(
          "button",
          {
            key: "more",
            type: "button",
            className: "wbrs-nicon",
            "aria-label": "更多操作",
            "aria-haspopup": "menu",
            onClick: function (event) {
              openMenuAt(event);
            },
          },
          h(MoreIcon, { size: 18 }),
        ),
      ]),
    ]),
    tabsNode(),
    h("div", { key: "main", className: "wbrs-main", style: SB.spacerStyle() }, PANES[tab] ? h(PANES[tab], { api: api, lang: props.lang }) : filesBody()),
    h(SB.StickyBar, {
      key: "bar",
      h: h,
      React: React,
      label: "资源操作",
      note: selecting ? "已选 " + ctrl.selectedIds.length + " 项" : null,
      actions: barActions,
      maxVisible: selecting ? 4 : 3,
    }),
    h(PM.PanelHost, { key: "panels", h: h, React: React, store: panels }),
    menu
      ? h(QM.QuickMenu, {
          key: "menu",
          h: h,
          React: React,
          x: menu.x,
          y: menu.y,
          label: menu.item ? nameOf(menu.item) : "页面操作",
          items: menu.item ? rowMenuItems(menu.item) : pageItems,
          onClose: function () {
            setMenu(null);
          },
        })
      : null,
    ctrl.dialogNodes(),
    state.message ? h("div", { key: "toast", className: "wb-toast", role: "status" }, state.message) : null,
  ]);
}

module.exports = { resourcesCompact: resourcesCompact };
