"use strict";
/**
 * 宿主系统页里与「Action 权限」有关的零散渲染逻辑（兼容入口 + 首页「工作台管理」卡片）。
 *
 * 1. 「Action 权限」页的渲染已搬到 `packages/shell/client/actions-wide.cjs`：页面现在按屏宽
 *    落到宽/紧凑/窄三档壳（变体表 `host-variants.cjs` 的 `PAGES.actions`），宽档兜底就是
 *    `actionsWide`。本文件只留一个转发入口 `actionsPage`，给老调用点与静态接线测试用，
 *    避免同一页在两处各写一份渲染。
 * 2. 原先的「Agent 权限清单」页已删除：按域切换后，勾几个域就能看清 agent 现在能动什么，
 *    再单开一页只读清单只是重复入口。
 *
 * 单独成文件是为了让 client.src.cjs 守住单文件 600 行红线，别把挂载逻辑再塞回去。
 */

/**
 * 渲染「Action 权限」宽档整页。deps: { jsx, t, lang, api, head }。
 * head(title, desc) 由宿主传入（含返回首页按钮与标题栏），保持与其它系统页一致。
 */
function actionsPage(deps) {
  return require("../pages/actions/actions-wide.cjs").actionsWide(deps);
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
    card("resources", "资", t("tab_resources"), t("resources_desc")),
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
