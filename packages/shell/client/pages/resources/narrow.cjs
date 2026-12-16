"use strict";
/**
 * 资源页窄档壳（≤519px）：顶栏 + 页签横滑 + 条目列表 + 贴底条 + 面板栈。
 *
 * 为什么单独一个壳而不是给宽档加样式：390px 下「库根 / 导入 / 选择 / 新建目录 / 设置」挤在一行，
 * 列表只剩名称一列，改名、移动到、删除只有右键菜单——触屏根本打不开。窄档把入口重新分配：
 * 顶栏放「返回 + 标题 + 搜索 + ⋯」，行尾放 40×40 的 ⋯（全部单条动作），贴底条放主操作
 * 「上传/导入」与「新建目录」，选择/刷新/设置收进底条的⋯；目录导航改成屏间 push（顶栏逐级退）。
 *
 * 形态差异只由「用哪个壳」决定：本文件不读任何宽度，也没有 @media。
 * 动作与对话框状态全部来自 ./files-controller.cjs（与紧凑档共用一份），宽档不受影响。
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

/** 注入一次即可：`inject-styles` 是幂等的（同 id 只更新文本），模块级 flag 省掉重复调用。 */
function ensureStyles() {
  if (stylesReady) return;
  stylesReady = true;
  inject({ id: STYLE_ID, css: STYLES });
}

ensureStyles();

// 页签与 page.cjs 的 TABS 同序（这里不 require page.cjs，免得宽档 → 窄档形成环）。
var TABS = [
  { key: "files", label: "资源" },
  { key: "sync", label: "同步" },
  { key: "trash", label: "回收站" },
  { key: "openprefs", label: "默认打开方式" },
];

var PANES = { sync: SyncView, trash: TrashView, openprefs: OpenPrefsView };

var Icon = Icons.Icon;
// lucide 图标由本文件自己 require（共享层不放总表，否则每个插件都会打进全部图标）。
var SearchIcon = require("lucide-react/icons/search").default;
var MoreIcon = require("lucide-react/icons/ellipsis").default;

function nameOf(item) {
  return String((item && item.name) || "未命名");
}

function resourcesNarrow(props) {
  var h = typeof props.h === "function" ? props.h : require("react").createElement;
  var React = props.React || require("react");
  var api = props.api;
  var ctrl = CTRL.useFiles(api, props);
  var store = ctrl.store;
  var state = ctrl.state;
  var helpers = ctrl.helpers;
  var actions = ctrl.itemActions;
  var tab = PANES[props.tab] ? props.tab : "files";

  // 面板栈只在这一屏用（搜索底面板），所以自己持有一个 store；没有面板时 PanelHost 不渲染基座。
  var panelsRef = React.useRef(null);
  if (!panelsRef.current) panelsRef.current = PM.createStore();
  var panels = panelsRef.current;

  var menuState = React.useState(null);
  var menu = menuState[0];
  var setMenu = menuState[1];
  var selectingState = React.useState(false);
  var selecting = selectingState[0];
  var setSelecting = selectingState[1];

  // 提示条自己收：动作成功后给一句反馈，2.4s 后撤掉，免得像窄档里最常见的「死提示」。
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

  /** 返回语义：还有上级目录就先退一级；已在库根且宿主给了 onBack 才交回首页。 */
  function goBack() {
    if (state.trail.length) {
      actions.goUp();
      return;
    }
    if (typeof props.onBack === "function") props.onBack();
  }

  function enterSelecting() {
    setSelecting(true);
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
      height: "large",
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
            h("span", { key: "meta", className: "wbrs-item-meta" }, [
              h("span", { key: "size", className: "wbrs-item-cell" }, item.kind === "dir" ? "目录" : fmt.bytes(item.size)),
              stamp ? h("span", { key: "sep", className: "wbrs-sep" }, "·") : null,
              stamp ? h("span", { key: "time", className: "wbrs-item-cell" }, stamp) : null,
              badge ? h("span", { key: "badge", className: "wbrs-badge", "data-tone": badge.tone || undefined }, badge.text) : null,
            ]),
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
      // StatePanel 只有一个动作位，locked 态取 onAction，所以第二个动作放 children：
      // 库被移走时「重新检测」是主动作，「查看设置」是退路，两个都得给。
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

  var title = state.trail.length ? nameOf(state.trail[state.trail.length - 1]) : "资源";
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
        { key: "select", label: "选择", onClick: enterSelecting },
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
    { key: "select", label: "选择", onSelect: enterSelecting },
    { key: "refresh", label: "刷新", onSelect: actions.refresh },
    {
      key: "settings",
      label: "设置",
      onSelect: function () {
        ctrl.setDialog("settings");
      },
    },
  ];

  return h("div", { className: "wb-root wbrs-page wbrs-narrow", "data-wb-variant": props.variant || "resources.narrow" }, [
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
      maxVisible: selecting ? 4 : 2,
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

module.exports = { resourcesNarrow: resourcesNarrow };
