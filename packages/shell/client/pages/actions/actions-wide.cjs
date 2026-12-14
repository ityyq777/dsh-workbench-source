"use strict";
/**
 * Action 权限页 · 宽档兜底：沿用桌面「左侧列域、右侧列 action」的两栏。
 *
 * 为什么不在这里画卡片流：桌面一屏能同时看到域清单与所选域的 action，勾一个域右侧立刻换，
 * 这是宽档最省点击的形态；卡片流是窄档「一次一件事」的形态，桌面上反而每次都要点开抽屉。
 *
 * 组件外壳只造一次：造在这里会让每次渲染都是新组件类型，React 整块重挂载——左侧勾选、
 * 右侧搜索框焦点与滚动位置都会丢（与 system-pages.cjs 原先的缓存理由一致）。
 */
var createActionSchemaView = require("../../../../addons/lib/action-schema-view.cjs");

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

/** 宿主没有业务插件的 apiFor：跨域由宿主按 action 前缀路由，路径固定打 wb-shell。 */
function hostApiOf(api) {
  return {
    call: function (action, args) {
      return api.post("/domains/wb-shell/actions/" + encodeURIComponent(action), args || {});
    },
  };
}

/**
 * deps: { jsx, t, lang, api, head, variant?, hostApi? }。
 * head(title, desc) 由宿主传入（含返回首页按钮与标题栏），保持与其它系统页一致。
 */
function actionsWide(deps) {
  var jsx = deps.jsx;
  var t = deps.t;
  var View = actionSchemaView();
  var hostApi = deps.hostApi || hostApiOf(deps.api);
  // 嵌在合并页的「列表」页签里时：页头与页签由合并页的壳统一给，这里只画共享视图。
  if (deps.embedded) {
    return jsx.jsx("div", {
      className: "wb-action-panel",
      "data-wb-variant": deps.variant || "actions.wide",
      children: jsx.jsx(View, { api: hostApi, lang: deps.lang }),
    });
  }
  return jsx.jsxs("div", {
    className: "wb-root",
    "data-wb-variant": deps.variant || "actions.wide",
    children: [jsx.jsxs("div", { className: "wb-inner wb-wide", children: [
      deps.head(t("tab_actions"), t("actions_desc")),
      jsx.jsx(View, { api: hostApi, lang: deps.lang }),
    ] })],
  });
}

module.exports = { actionsWide: actionsWide, hostApiOf: hostApiOf, actionSchemaView: actionSchemaView };
