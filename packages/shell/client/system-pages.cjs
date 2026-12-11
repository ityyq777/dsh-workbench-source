"use strict";
/**
 * 宿主系统页里与「Action 权限」有关的零散渲染逻辑（页面 + 首页「工作台管理」入口卡片）。
 *
 * 1. 「Action 权限」页：复用 addons 的共享 Action 页，打开多域模式——左侧勾选已注册的域
 *    （原生复选框 + 一键全选，默认只勾宿主的 wb-shell），右侧列所选域的 action、参数与
 *    允许来源。取数走宿主自己的 actions.list（一次回全部域与全量 schema，跨域由宿主按
 *    action 前缀路由），来源由共享视图调 actions.setActionOrigins 修改；宿主这里只负责
 *    把页面壳、语言和 wb-shell 的 action 端点接上。
 * 2. 原先的「Agent 权限清单」页已删除：按域切换后，勾几个域就能看清 agent 现在能动什么，
 *    再单开一页只读清单只是重复入口。
 *
 * 单独成文件是为了让 client.src.cjs 守住单文件 600 行红线，别把挂载逻辑再塞回去。
 */
var createActionSchemaView = require("../../addons/lib/action-schema-view.cjs");

/**
 * Action 视图的组件外壳只造一次（首次用到时才造，避免模块加载期就去注入样式）。
 * 造在 actionsPage 里会让本页每次渲染都是新的组件类型，React 整块重挂载——
 * 左侧域勾选、右侧搜索框的焦点与滚动位置都会丢。
 */
var ACTION_SCHEMA_VIEW = null;
function actionSchemaView() {
  if (!ACTION_SCHEMA_VIEW) {
    ACTION_SCHEMA_VIEW = createActionSchemaView({
      domain: "wb-shell",
      source: "actions.list",
      multiDomain: true,
      prefix: "wb",
    }).ActionSchemaView;
  }
  return ACTION_SCHEMA_VIEW;
}

/**
 * 渲染「Action 权限」整页。deps: { jsx, t, lang, api, head }。
 * head(title, desc) 由宿主传入（含返回首页按钮与标题栏），保持与其它系统页一致。
 */
function actionsPage(deps) {
  var jsx = deps.jsx;
  var t = deps.t;
  var lang = deps.lang;
  var api = deps.api;
  // multiDomain：一次取全部域，左侧按域勾选；默认选中宿主元域 wb-shell。
  var View = actionSchemaView();
  // 宿主页没有业务插件的 apiFor，直接走 wb-shell 的 action 端点；跨域由宿主按 action 前缀路由。
  var hostApi = {
    call: function (action, args) {
      return api.post("/domains/wb-shell/actions/" + encodeURIComponent(action), args || {});
    },
  };
  return jsx.jsxs("div", { className: "wb-root", children: [
    jsx.jsxs("div", { className: "wb-inner wb-wide", children: [
      deps.head(t("tab_actions"), t("actions_desc")),
      jsx.jsx(View, { api: hostApi, lang: lang }),
    ] }),
  ] });
}

/**
 * 首页「工作台管理」的入口卡片。deps: { t, systemCard }，顺序即展示顺序。
 *
 * 第二参是图标取不到时的兜底字符（正常情况由 packages/shell/client/host-icons.cjs
 * 按路由 id 给出 lucide 语义图标），所以这里写成单字，用来避免整块空白。
 */
function manageCards(deps) {
  var t = deps.t;
  var card = deps.systemCard;
  return [
    card("roles", "角", t("tab_roles"), t("roles_desc")),
    card("actions", "权", t("tab_actions"), t("actions_desc")),
    card("queue", "队", t("tab_queue"), t("queue_desc")),
    card("automation", "自", t("tab_automation"), t("automation_desc")),
    card("addons", "件", t("tab_addons"), t("addons_desc")),
    card("views", "视", t("tab_views"), t("views_desc")),
    // 「数据」一张卡里含「浏览」「数据备份」两个页签，不再单独出备份入口。
    card("data", "数", t("tab_data"), t("data_desc")),
    card("config", "配", t("tab_config"), t("config_desc")),
    // 主题页是新页：只读当前生效 token + 页内预览，仓库暂无主题切换代码（设计稿 R3）。
    card("theme", "题", t("tab_theme"), t("theme_desc")),
    card("audit", "审", t("tab_audit"), t("audit_desc")),
    card("account", "账", t("tab_account"), t("account_desc")),
  ];
}

module.exports = { actionsPage: actionsPage, manageCards: manageCards };
