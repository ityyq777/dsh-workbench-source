"use strict";
/**
 * 宿主「Action」合并页的三档外壳。
 *
 * 为什么单独有这一页：Action 权限与审计日志改的是同一个对象（action 的允许来源 / 调用记录），
 * 拆成两个首页入口后，用户要先想「我该去哪一页」；合并成一页两个页签后，页头只写一次「Action」，
 * 两件事靠页签切，与「数据 / 数据备份」同构。
 *
 * 外壳分工：宽档沿用 .wb-page-head，紧凑档与窄档换成 .wbh-top（返回 + 标题 + 页签一行），
 * 页签下面是两块面板；面板内容由各自的容器给出（见 action-page.cjs），这里只负责架子，
 * 所以换壳不会丢掉各面板里的勾选、筛选与抽屉栈。
 *
 * 三档壳必须是互不相同的组件：同一份 CSS 切结构会连同抽屉栈与输入框焦点一起重置。
 */
var backIcon = require("lucide-react/icons/arrow-left").default;

/** 页签顺序：「列表」在前并作为默认页签。 */
var TABS = ["list", "audit"];

/** 页签按钮：选中态同时给 aria-selected 与 .on，键盘用 ←/→ 在两个页签间切换。 */
function tabButton(jsx, id, label, active, onPick) {
  return jsx.jsx("button", {
    type: "button",
    role: "tab",
    id: "wb-action-tab-" + id,
    className: "wb-tab" + (active ? " on" : ""),
    "aria-selected": active,
    "aria-controls": "wb-action-panel-" + id,
    tabIndex: active ? 0 : -1,
    onClick: function () { onPick(id); },
    children: label,
  });
}

function tabList(jsx, props) {
  var t = props.t;
  return jsx.jsxs("div", {
    className: "wb-page-tabs",
    role: "tablist",
    "aria-label": t("tab_action"),
    onKeyDown: props.onKeyDown,
    children: [
      tabButton(jsx, "list", t("tab_action_list"), props.tab === "list", props.onPick),
      tabButton(jsx, "audit", t("tab_action_audit"), props.tab === "audit", props.onPick),
    ],
  });
}

/** 一块页签面板：hidden 只隐藏不卸载，切回来时筛选、翻页与勾选都还在原处。 */
function pane(jsx, props, id, node) {
  if (!node) return null;
  return jsx.jsx("div", {
    className: "wb-action-pane",
    role: "tabpanel",
    id: "wb-action-panel-" + id,
    "aria-labelledby": "wb-action-tab-" + id,
    hidden: props.tab !== id,
    children: node,
  });
}

/** 页签 + 两块面板，三档壳共用同一份顺序，避免某一档把页签与面板对调。 */
function actionSection(jsx, props) {
  return jsx.jsxs(jsx.Fragment, {
    children: [
      tabList(jsx, props),
      pane(jsx, props, "list", props.panes.list),
      pane(jsx, props, "audit", props.panes.audit),
    ],
  });
}

/** 宽档：桌面一屏能同时看到页签与内容，页头与「数据」合并页同款。 */
function actionWide(props) {
  var jsx = props.jsx;
  var t = props.t;
  return jsx.jsx("div", {
    className: "wb-root",
    "data-wb-variant": props.variant || "action.wide",
    children: jsx.jsx("div", {
      className: "wb-inner wb-wide",
      children: jsx.jsxs("div", {
        className: "wb-action-page",
        children: [
          props.head(t("tab_action"), t("action_desc"), "actions"),
          actionSection(jsx, props),
        ],
      }),
    }),
  });
}

/**
 * 紧凑档与窄档：同一套顶栏 + 页签 + 面板，只差容器类名。
 *
 * 顶栏只放「返回 + 标题」：各页签自己的入口（域清单 / 筛选）在各自面板的底部 sticky bar 上，
 * 这里再摆一份会和页签挤在同一行，窄档一屏 340px 内会挤成两层。
 */
function actionCards(props, className, variant) {
  var jsx = props.jsx;
  var t = props.t;
  return jsx.jsxs("div", {
    className: "wb-root wbh-page wbh-action" + (className ? " " + className : ""),
    "data-wb-variant": variant,
    children: [
      jsx.jsxs("header", {
        className: "wbh-top",
        children: [
          props.onBack ? jsx.jsx("button", {
            className: "wbh-icon-btn",
            type: "button",
            "aria-label": t("back_home"),
            title: t("back_home"),
            onClick: props.onBack,
            children: jsx.jsx(backIcon, { size: 16, strokeWidth: 2, "aria-hidden": "true" }),
          }) : null,
          jsx.jsx("div", {
            className: "wbh-top-text",
            children: jsx.jsx("div", { className: "wbh-top-title", children: t("tab_action") }),
          }),
        ],
      }),
      jsx.jsx("div", {
        className: "wbh-action-tabs",
        children: tabList(jsx, props),
      }),
      jsx.jsxs("div", {
        className: "wbh-action-body",
        children: [
          pane(jsx, props, "list", props.panes.list),
          pane(jsx, props, "audit", props.panes.audit),
        ],
      }),
    ],
  });
}

function actionCompact(props) {
  return actionCards(props, "", props.variant || "action.compact");
}

function actionNarrow(props) {
  return actionCards(props, "wbh-action-narrow", props.variant || "action.narrow");
}

module.exports = {
  TABS: TABS,
  actionWide: actionWide,
  actionCompact: actionCompact,
  actionNarrow: actionNarrow,
  actionSection: actionSection,
  tabList: tabList,
  tabButton: tabButton,
};
