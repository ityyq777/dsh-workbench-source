"use strict";
/**
 * 宿主「数据」合并页：只读浏览（原「数据」页）与「数据备份」合并成同一入口下的两个页签。
 *
 * 页面只有一个入口、一个页头，两件事靠页签切换：
 * - 「浏览」页签就是原来的宿主数据页，复用共享数据视图，只读取数、不写配置；
 * - 「备份」页签就是原来的宿主备份页，复用 PreferenceView + BackupTab。
 *
 * 备份页签惰性挂载：只有第一次切到它才挂 PreferenceView（它在挂载时会读一次配置中心），
 * 切回浏览页签后仍留在树上（用 hidden 隐藏），所以来回切换不会重复读配置，
 * 用户在备份表单里填到一半的内容也不会丢。
 *
 * 注意：这里所有元素都把 children 放进 props（jsx(type, props) 形态），
 * 不要用 createElement 的第三参写法，否则真实 jsx-runtime 会丢掉子树。
 */
var HostPages = require("../../host/host-pages.cjs");
var DataPage = require("./data-page.cjs");
var createBackupTab = require("./backup-tab.cjs");

/** 两个页签的顺序：「浏览」在前并作为默认页签。 */
var TABS = ["data", "backup"];

/**
 * 备份页签的组件外壳只造一次（按 React + jsx 组合缓存）。
 * 直接写在 dataPage 里会让它每次渲染都是新的组件类型，React 于是整块卸载重挂——
 * 注释里「切回浏览页签仍留在树上、半填的表单不丢」就失效了，手机上还会连带丢焦点。
 */
var BACKUP_TABS = new Map();
function backupTabFor(React, jsx) {
  var hit = BACKUP_TABS.get(React);
  if (hit && hit.jsx === jsx) return hit.Tab;
  var Tab = createBackupTab(React, jsx).BackupTab;
  BACKUP_TABS.set(React, { jsx: jsx, Tab: Tab });
  return Tab;
}

/** 页签按钮：选中态同时给 aria-selected 与 .on，键盘用 ←/→ 在两者间切换。 */
function tabButton(jsx, id, label, active, onPick) {
  return jsx.jsx("button", {
    type: "button",
    role: "tab",
    id: "wb-data-tab-" + id,
    className: "wb-tab" + (active ? " on" : ""),
    "aria-selected": active,
    "aria-controls": "wb-data-panel-" + id,
    tabIndex: active ? 0 : -1,
    onClick: function () { onPick(id); },
    children: label,
  });
}

function dataPages(deps) {
  var jsx = deps.jsx;
  var React = deps.React;
  var t = deps.t;
  var initial = deps.initialTab === "backup" ? "backup" : "data";
  var tabState = React.useState(initial);
  var tab = tabState[0], setTab = tabState[1];
  // 备份页签打开过就一直挂在树上：既避免重复读配置，也保住半填的表单。
  var visitedState = React.useState(initial === "backup");
  var visited = visitedState[0], setVisited = visitedState[1];

  function pick(id) {
    setTab(id);
    if (id === "backup" && !visited) setVisited(true);
  }

  // ←/→ 在页签间切换，并把手动焦点一起搬过去，键盘用户不必再 Tab 一次。
  function onKeyDown(e) {
    var key = e && e.key;
    if (key !== "ArrowLeft" && key !== "ArrowRight") return;
    if (e.preventDefault) e.preventDefault();
    var next = tab === "data" ? "backup" : "data";
    pick(next);
    var node = typeof document !== "undefined" && document.getElementById("wb-data-tab-" + next);
    if (node && node.focus) node.focus();
  }

  var BackupTab = backupTabFor(React, jsx);

  var dataPanel = jsx.jsx("div", {
    className: "wb-data-pane",
    role: "tabpanel",
    id: "wb-data-panel-data",
    "aria-labelledby": "wb-data-tab-data",
    hidden: tab !== "data",
    children: jsx.jsx(DataPage.HostDataPage, {
      jsx: jsx, React: React, h: React.createElement, api: deps.api, lang: deps.lang, t: t,
      display: deps.display, addons: deps.addons,
    }),
  });

  var backupPanel = visited ? jsx.jsx("div", {
    className: "wb-data-pane",
    role: "tabpanel",
    id: "wb-data-panel-backup",
    "aria-labelledby": "wb-data-tab-backup",
    hidden: tab !== "backup",
    children: jsx.jsx(HostPages.PreferenceView, {
      React: React, component: BackupTab, api: deps.api, t: t, lang: deps.lang, addons: deps.addons,
    }),
  }) : null;

  return jsx.jsxs("div", {
    className: "wb-root",
    children: [jsx.jsxs("div", {
      className: "wb-data-page",
      children: [
        deps.head(t("tab_data"), t("data_desc"), "data"),
        jsx.jsxs("div", {
          className: "wb-page-tabs",
          role: "tablist",
          "aria-label": t("tab_data"),
          onKeyDown: onKeyDown,
          children: [
            tabButton(jsx, "data", t("tab_data_browse"), tab === "data", pick),
            tabButton(jsx, "backup", t("tab_data_backup"), tab === "backup", pick),
          ],
        }),
        dataPanel,
        backupPanel,
      ],
    })],
  });
}

/**
 * 组件壳：路由分支必须写成 jsx.jsx(DataPagesView, deps) 按组件挂载。
 *
 * 不能直接调用 dataPages(deps)：工厂内部有 useState，直接调用会让这些 hook 记账到
 * WorkbenchPage 上，首页（hook 少）切到数据页（hook 多）时 hook 数量变化，抛 React #310。
 * 与 host-pages.cjs 的 ConfigView 同一处理方式，是本页 hooks 与路由分支之间的唯一入口。
 */
function DataPagesView(props) {
  return dataPages(props);
}

module.exports = { dataPages: dataPages, DataPagesView: DataPagesView, TABS: TABS };
