"use strict";
/**
 * 视图总览「清单式」壳的公共实现：窄档（≤519）与紧凑档（≤759）共用一套结构与交互，
 * 只差行卡的密度与是否显示视图标题。之所以做成工厂而不是两段复制：长按菜单、复制、
 * 详情四段、面板栈的回焦都只有一份实现；两个入口文件各自返回独立组件，
 * 变体仍是「一档一个壳、component 互不相同」。
 *
 * 为什么长按而不是每行放一个 ⋯ 按钮：一行里已经要放 id、变体数、命中值、问题数，
 * 再塞按钮就把 id 挤成一截；长按是窄屏上「就地取一个值/做一件事」的固定手势。
 * 复制路径这次只能给出「缺字段」的说明——buildInventory 没有 path，不能编一个。
 */
var Parts = require("./views-parts.cjs");
var HomeParts = require("../home/home-parts.cjs");
var G = require("../../../../addons/lib/gestures.cjs");
var QM = require("../../../../addons/lib/quick-menu.cjs");
var SF = require("../../../../addons/lib/section-fold.cjs");
var Drawer = require("../../../../addons/lib/drawer-sheet.cjs");
var SP = require("../../../../addons/lib/state-panel.cjs");
var DS = require("../../../../addons/lib/dropdown-select.cjs");
var Clipboard = require("../../../../addons/lib/clipboard.cjs");
var PM = require("../../../../addons/lib/panel-host.cjs");
var Inventory = require("./views-inventory.cjs");

/**
 * 视图行：长按与点击的判定必须放在组件里（hook 不能在 map 里调），
 * 长按抬手后的 click 由 consume() 吞掉，避免「选了复制又顺手点开详情」。
 */
function ViewRow(props) {
  var h = typeof props.h === "function" ? props.h : require("react").createElement;
  var cfg = props.config || {};
  var t = props.t;
  var row = props.row;
  var lp = G.useLongPress(props.React, {
    onLongPress: function (point) { props.onLongPress(point, row); },
  });
  function onContext(event) {
    if (event.preventDefault) event.preventDefault();
    var touch = (event.touches && event.touches[0]) || event;
    props.onLongPress({ x: touch.clientX || 0, y: touch.clientY || 0 }, row);
  }
  var badges = [h("span", { className: "wbh-badge", key: "n" }, row.variants + " " + t("views_stat_variants"))];
  if (row.density) badges.push(h("span", { className: "wbh-badge", key: "d" }, row.density));
  if (row.current) badges.push(h("span", { className: "wbh-badge", key: "c", "data-tone": "ok" }, row.current));
  if (row.errors) badges.push(h("span", { className: "wbh-badge", key: "e", "data-tone": "danger" }, "E " + row.errors));
  if (row.warns) badges.push(h("span", { className: "wbh-badge", key: "w", "data-tone": "warn" }, "W " + row.warns));
  return h("button", Object.assign({
    type: "button",
    className: "wbh-row",
    "data-view-row": row.id,
    "data-wb-variant-value": row.current,
    onClick: function () {
      if (lp.consume()) return;
      props.onOpen(row);
    },
    onContextMenu: onContext,
  }, lp.handlers), [
    h("span", { className: "wbh-row-main", key: "main" }, [
      // 宿主内置页显示名称（首页/主题…）而不是路由名，图标按注册表声明取；普通插件维持原样。
      row.builtin ? h("span", { className: "wbh-row-title", key: "name" }, row.title) : null,
      row.builtin ? Parts.iconNode(h, row.icon, "wbvi-ico") : null,
      cfg.showTitle && !row.builtin ? h("span", { className: "wbh-row-title", key: "title" }, row.id) : null,
      h("span", { className: "wbh-mono", key: "id" }, row.id),
      h("span", { className: "wbh-badges", key: "badges" }, badges),
    ]),
  ]);
}

function ViewsList(props) {
  var cfg = props.config || {};
  var jsx = props.jsx;
  var React = props.React;
  var h = typeof props.h === "function" ? props.h : require("react").createElement;
  var t = props.t;
  var lang = props.lang;
  var model = props.model;
  var view = props.view;
  var patch = props.patch;
  var fold = SF.createSectionFold(React);
  var liveView = React.useRef(view);
  liveView.current = view;
  var liveModel = React.useRef(model);
  liveModel.current = model;
  // 复制成功的提示 2 秒后自己消失；计时器要随卸载清掉，否则会在已卸载的组件上 setState。
  var notice = React.useState("");
  var noticeText = notice[0];
  var setNotice = notice[1];
  var timer = React.useRef(null);
  React.useEffect(function () {
    return function () { if (timer.current) clearTimeout(timer.current); };
  }, []);

  function flash(text) {
    setNotice(text);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(function () { setNotice(""); }, 2000);
  }

  var menuState = React.useState(null);
  var menu = menuState[0];
  var setMenu = menuState[1];

  var groups = Parts.domainGroups(model, lang, props.pickTitle);
  var filtered = groups.map(function (group) {
    return Object.assign({}, group, {
      rows: group.rows.filter(function (row) {
        return Parts.matchesQuery(row, view.query, view.issuesOnly);
      }),
    });
  }).filter(function (group) { return group.rows.length > 0; });

  function openDetail(row) {
    var plugin = null;
    model.plugins.forEach(function (item) { if (item.key === row.pluginKey) plugin = item; });
    var target = row.raw;
    var current = { plugin: plugin, row: row, target: target };
    function render() {
      var live = liveView.current;
      var latestModel = liveModel.current;
      var currentDevice = null;
      if (live.device) latestModel.devices.forEach(function (item) { if (item.id === live.device) currentDevice = item; });
      var fact = currentDevice || latestModel.current;
      return Drawer.Sheet(h, { className: "wbdrawer-view" }, [
        h("div", { key: "meta", className: "wbvi-mono" }, [
          h("div", { key: "p" }, (plugin ? Parts.pluginTitle(plugin, lang, props.pickTitle) : row.pluginKey) + " · " + (plugin && plugin.enabled ? t("views_enabled") : t("views_disabled"))),
          h("div", { key: "d" }, plugin ? plugin.domainId + " " + plugin.version : ""),
        ]),
        h(fold.SectionFold, {
          key: "variants",
          id: "view-variants",
          title: t("views_tab_variants"),
          count: target.variants.length,
          defaultOpen: true,
          react: React,
        }, h("div", { className: "wbh-panel-stack" }, Parts.variantsList(h, {
          h: h,
          t: t,
          view: target,
          devices: latestModel.devices,
        }))),
        h(fold.SectionFold, {
          key: "simulate",
          id: "view-simulate",
          title: t("views_tab_simulate"),
          react: React,
        }, h("div", { className: "wbh-panel-stack" }, Parts.simulator(h, {
          h: h,
          Select: DS.Select,
          t: t,
          view: target,
          devices: latestModel.devices,
          device: live.device,
          fact: fact,
          onDevice: function (value) { patch({ device: value }); },
        }))),
        h(fold.SectionFold, {
          key: "slots",
          id: "view-slots",
          title: t("views_tab_slots"),
          react: React,
        }, Parts.slotsList(h, { model: latestModel, plugin: plugin, t: t })),
        h(fold.SectionFold, {
          key: "issues",
          id: "view-issues",
          title: t("views_tab_issues"),
          count: (target.issues || []).length + ((plugin && plugin.issues) || []).length,
          react: React,
        }, Parts.issuesList(h, {
          issues: (target.issues || []).concat((plugin && plugin.issues) || []),
          t: t,
          lang: lang,
          pickTitle: props.pickTitle,
        })),
      ]);
    }
    props.panels.push({ id: "view-" + row.key, kind: "full", title: row.id, subtitle: row.pluginTitle, render: render });
  }

  function openOverview() {
    props.panels.push({
      id: "views-overview",
      kind: "bottom",
      title: t("views_overview"),
      render: function () {
        var latest = liveModel.current;
        return Drawer.Sheet(h, { className: "wbdrawer-view" }, [
          h("div", { key: "sum", className: "wbvi-mono" }, Inventory.summaryText(latest.totals)),
          h("div", { key: "dev", className: "wbvi-mono" }, latest.current ? t("views_current_device") + " " + latest.current.width + "×" + latest.current.height : t("views_no_display")),
          h("div", { key: "note", className: "wbvi-note" }, t("views_sim_note")),
        ]);
      },
    });
  }

  function copyId(row) {
    Clipboard.copyText(row.id).then(function (ok) {
      flash(ok ? t("host_copied") + " " + row.id : t("host_copy_failed"));
    });
  }

  function menuItems() {
    if (!menu) return [];
    return [
      {
        key: "copy-id",
        label: t("host_copy_view_id"),
        icon: function () { return h(HomeParts.ICONS.copy, { size: 14, "aria-hidden": "true" }); },
        onSelect: function () { copyId(menu.row); },
      },
      {
        key: "copy-path",
        label: t("host_copy_path"),
        icon: function () { return h(HomeParts.ICONS.copy, { size: 14, "aria-hidden": "true" }); },
        onSelect: function () {
          // 路径字段目前不在 buildInventory 的输出里，这里只说明事实，不拼假路径。
          var path = Parts.pathOf(menu.row);
          flash(path.ok ? path.value : t("host_path_missing"));
        },
      },
      {
        key: "detail",
        label: t("views_open_detail"),
        icon: function () { return h(HomeParts.ICONS.more, { size: 14, "aria-hidden": "true" }); },
        onSelect: function () { openDetail(menu.row); },
      },
    ];
  }

  function topActions() {
    return [
      { key: "search", icon: "search", label: t("host_search"), onPress: function () { patch({ searchOpen: !view.searchOpen }); } },
      { key: "more", icon: "more", label: t("host_more"), onPress: function (event) {
        var box = event && event.currentTarget && event.currentTarget.getBoundingClientRect ? event.currentTarget.getBoundingClientRect() : null;
        setMenu({ x: box ? box.left : 0, y: box ? box.bottom : 44, global: true });
      } },
    ];
  }

  var header = HomeParts.topBar(h, {
    title: t("tab_views"),
    // 窄档不放 chips 概览：把总数、当前尺寸与 E/W 收进标题副行，一眼能看到「在哪、坏没坏」。
    subtitle: model.totals.views + " " + t("views_stat_views") + " · " +
      (model.current ? model.current.width + "×" + model.current.height : t("views_no_display")) +
      " · E " + Parts.countBy(props.issues, "error") + " W " + Parts.countBy(props.issues, "warn"),
    onBack: props.onBack,
    backLabel: t("back_home"),
    actions: topActions(),
  });

  var filterRow = view.searchOpen
    ? h("div", { className: "wbvi-filter", key: "filter" }, [
      h("input", {
        key: "input",
        type: "search",
        autoFocus: true,
        placeholder: t("host_search_placeholder"),
        value: view.query || "",
        onChange: function (event) { patch({ query: event.target.value }); },
        onKeyDown: function (event) {
          if (event.key === "Escape") patch({ searchOpen: false });
        },
      }),
      h("button", {
        key: "close",
        type: "button",
        className: "wbh-icon-btn",
        "aria-label": t("host_close"),
        onClick: function () { patch({ searchOpen: false }); },
      }, h(HomeParts.ICONS.close, { size: 15, "aria-hidden": "true" })),
    ])
    : null;

  var main;
  if (!model.plugins.length) {
    main = HomeParts.emptyState(h, React, SP, {
      title: t("views_empty_title"),
      description: t("views_empty_desc"),
      actionLabel: t("views_reload"),
      kind: "empty",
      lang: lang,
    });
  } else if (!filtered.length) {
    main = HomeParts.emptyState(h, React, SP, {
      title: t("host_no_match"),
      description: t("host_no_match_desc"),
      actionLabel: t("host_clear_search"),
      onAction: function () { patch({ query: "", issuesOnly: false, searchOpen: false }); },
      lang: lang,
    });
  } else {
    // 默认只展开第一个有问题的域：打开页面先看到「哪里不对」，其余域保持折叠。
    var firstProblem = -1;
    filtered.forEach(function (group, index) {
      if (firstProblem < 0 && (group.errors || group.warns)) firstProblem = index;
    });
    main = filtered.map(function (group, index) {
      return h(fold.SectionFold, {
        key: group.key,
        id: "domain-" + group.key,
        title: group.title,
        count: group.rows.length,
        defaultOpen: index === (firstProblem >= 0 ? firstProblem : 0),
        strategy: "never",
        react: React,
      }, h("div", { className: "wbh-panel-stack" }, group.rows.map(function (row) {
        return h(ViewRow, {
          key: row.key,
          React: React,
          h: h,
          t: t,
          config: cfg,
          row: row,
          onOpen: openDetail,
          onLongPress: function (point, target) {
            setMenu({ x: point.x, y: point.y, row: target });
          },
        });
      })));
    });
  }

  var body = h("div", { className: "wbh-main", key: "main" }, [
    noticeText ? h("div", { className: "wbvi-note wbvi-copy-note", key: "notice", role: "status" }, noticeText) : null,
    main,
  ]);

  var menus = [];
  if (menu && menu.global) {
    menus.push(h(QM.QuickMenu, {
      key: "menu-global",
      h: h,
      React: React,
      x: menu.x,
      y: menu.y,
      onClose: function () { setMenu(null); },
      items: [
        {
          key: "issues-only",
          label: (view.issuesOnly ? t("views_show_all") : t("views_errors_only")) + (view.issuesOnly ? " ✓" : ""),
          onSelect: function () { patch({ issuesOnly: !view.issuesOnly }); },
        },
        { key: "overview", label: t("views_overview"), onSelect: openOverview },
      ],
    }));
  } else if (menu) {
    menus.push(h(QM.QuickMenu, {
      key: "menu-row",
      h: h,
      React: React,
      x: menu.x,
      y: menu.y,
      onClose: function () { setMenu(null); },
      items: menuItems(),
    }));
  }

  return jsx.jsxs("div", {
    className: "wb-root wbh-page",
    "data-wb-variant": props.variant,
    children: [
      header,
      filterRow,
      body,
      jsx.jsx(PM.PanelHost, { h: h, React: React, store: props.panels }),
      menus,
    ],
  });
}

/** 生成某一档的壳组件：调用方各自导出一个独立组件，审计才能识别「一档一个 component」。 */
function createViewsList(config) {
  function ViewsListShell(props) {
    return props.h(ViewsList, Object.assign({}, props, { config: config }));
  }
  return ViewsListShell;
}

module.exports = { createViewsList: createViewsList };
