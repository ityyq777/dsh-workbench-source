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

  var BackupTab = backupTabFor(React, jsx);

  // 备份面板节点：只在第一次切到备份页签后创建（PreferenceView 挂载会读一次配置中心），
  // 创建后由壳用 hidden 切换，卸载才会丢半填的表单。
  var backupNode = visited ? jsx.jsx(HostPages.PreferenceView, {
    React: React, component: BackupTab, api: deps.api, t: t, lang: deps.lang, addons: deps.addons,
  }) : null;

  // 页头与页签不在这里画：宽档由宽壳画宿主页头，窄/紧凑/平板档由壳画自己的顶栏与页签条，
  // 否则窄档会出现「壳顶栏 + 合并页页头 + 页签」三层（见 docs/specs/narrow/data.md）。
  return jsx.jsxs("div", {
    className: "wb-root",
    children: [jsx.jsxs("div", {
      className: "wb-data-page",
      children: [
        jsx.jsx(DataPage.HostDataPage, {
          jsx: jsx, React: React, h: React.createElement, api: deps.api, lang: deps.lang, t: t,
          display: deps.display, addons: deps.addons,
          tab: tab,
          onTab: pick,
          head: deps.head,
          backup: backupNode,
        }),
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
