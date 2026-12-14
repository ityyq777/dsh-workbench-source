"use strict";
/**
 * 宿主「Action」合并页：Action 权限（「列表」页签）与审计日志（「审计」页签）。
 *
 * 为什么合成一页：两页改的是同一个对象——一个决定某个 action 允许谁调用，另一个记录谁调用过；
 * 分两个首页入口后，用户先要判断「这条线索该去哪一页」。合并后页头只写一次「Action」，
 * 旧的 route 标识 actions 与 audit 仍能进，只是落到对应页签。
 *
 * 状态分两层：本文件只持「当前页签 / 哪些页签挂过」，每条面板自己的勾选、筛选、翻页与抽屉栈
 * 仍在各自的容器里（actions-page.cjs / audit-page.cjs）。因此切页签、换窄档壳都不会把
 * 用户勾好的域或筛好的条件清回默认。
 *
 * 「审计」页签惰性挂载：它挂载时走 PreferenceView 读一次配置中心（页大小默认值），
 * 默认落在「列表」时不必替它付这次读；挂过之后就一直留在树上（hidden 隐藏，不卸载）。
 */
var HostPages = require("../../host/host-pages.cjs");
var HostVariants = require("../../host/host-variants.cjs");

var HostActionsPage = require("../actions/actions-page.cjs").HostActionsPage;
var HostAuditPage = require("../audit/audit-page.cjs").HostAuditPage;

var TAB_IDS = ["list", "audit"];

function actionPages(deps) {
  var jsx = deps.jsx;
  var React = deps.React;
  var t = deps.t;
  var initial = deps.initialTab === "audit" ? "audit" : "list";

  var tabState = React.useState(initial);
  var tab = tabState[0], setTab = tabState[1];
  var visitedState = React.useState(initial === "audit");
  var visited = visitedState[0], setVisited = visitedState[1];

  function pick(id) {
    setTab(id);
    if (id === "audit" && !visited) setVisited(true);
  }

  // ←/→ 在页签间切换，并把手动焦点一起搬过去，键盘用户不必再 Tab 一次。
  function onKeyDown(e) {
    var key = e && e.key;
    if (key !== "ArrowLeft" && key !== "ArrowRight") return;
    if (e.preventDefault) e.preventDefault();
    var next = tab === "list" ? "audit" : "list";
    pick(next);
    var node = typeof document !== "undefined" && document.getElementById("wb-action-tab-" + next);
    if (node && node.focus) node.focus();
  }

  var common = {
    jsx: jsx, React: React, h: deps.h, api: deps.api, t: t, lang: deps.lang,
    display: deps.display, head: deps.head, onBack: deps.onBack,
    // 面板只画自己的内容：页头、页签与返回按钮由合并页的三档壳统一给。
    embedded: true,
  };

  var listPane = jsx.jsx(HostActionsPage, Object.assign({}, common, { key: "actions" }));

  var auditPane = visited ? jsx.jsx(HostPages.PreferenceView, Object.assign({}, common, {
    key: "audit",
    component: HostAuditPage,
  })) : null;

  var shellProps = {
    jsx: jsx, React: React, h: deps.h, t: t, lang: deps.lang,
    head: deps.head, onBack: deps.onBack, display: deps.display,
    tab: tab, onPick: pick, onKeyDown: onKeyDown,
    panes: { list: listPane, audit: auditPane },
  };

  return jsx.jsx(HostVariants.PageHost, { pageId: "action", display: deps.display, h: deps.h, props: shellProps });
}

/**
 * 组件壳：路由分支必须写成 jsx.jsx(ActionPagesView, deps) 按组件挂载。
 *
 * 不能直接调用 actionPages(deps)：工厂内部有 useState，直接调用会让这些 hook 记账到
 * WorkbenchPage 上，切路由时 hook 数量变化抛 React #310（整页白屏）。与 DataPagesView 同一处理。
 */
function ActionPagesView(props) {
  return actionPages(props);
}

module.exports = { actionPages: actionPages, ActionPagesView: ActionPagesView, TAB_IDS: TAB_IDS };
