"use strict";
/**
 * Action 权限页的「卡流式」壳：紧凑档（≤759）与窄档（≤519）共用。
 *
 * 窄档为什么不能是「把两栏压成一栏」：桌面的左侧域清单是二级信息（先选域，再看该域的 action），
 * 压成一栏会把它永远顶在首屏；11 §2 的规矩是二级信息进 panel-host——域清单与搜索收进
 * `kind:"bottom"` 抽屉，点一次顶栏的「域 · 已选 N」就能换域，回原位不用滚回页面顶部。
 * 主平面只做一件事：列出所选域的 action，一张卡一个 action（名称 + 一句描述 + 允许来源数），
 * 点卡进 `kind:"full"` 看参数与逐项来源开关。
 *
 * 工厂与 account-cards.cjs / audit-cards.cjs 同构：两档只差列距，字段与抽屉入口必须一致，
 * 复制两份以后同一批 action 在两档里会长得不一样。两档仍各自返回独立组件，满足变体表的
 * 「component 互不相同」。
 */
var PM = require("../../../../addons/lib/panel-host.cjs");
var SB = require("../../../../addons/lib/sticky-bar.cjs");
var SP = require("../../../../addons/lib/state-panel.cjs");
var backIcon = require("lucide-react/icons/arrow-left").default;

function createActionsCards(config) {
  var cfg = config || {};

  function ActionsCards(props) {
    var jsx = props.jsx;
    var React = props.React;
    var t = props.t;
    var lang = props.lang === "en" ? "en" : "zh";
    var m = props.model;
    var h = typeof props.h === "function" ? props.h : React.createElement;

    // 卡流壳挂载时才取清单：宽档自己走共享视图，不会因此多打一次 actions.list。
    React.useEffect(function () { m.ensure(); }, []);

    var domainsLabel = m.fill(t("action_domains_pick"), m.pickedCount);

    function actionCard(action) {
      var origins = Array.isArray(action.origins) ? action.origins : [];
      var declared = Array.isArray(action.originsDeclared) ? action.originsDeclared : origins;
      return jsx.jsxs("button", {
        key: action.name, type: "button",
        className: "wbh-row wbh-actions-card",
        "data-action": action.name,
        onClick: function () { m.openAction(action); },
        children: [
          jsx.jsxs("span", { key: "main", className: "wbh-row-main", children: [
            jsx.jsx("span", { key: "title", className: "wbh-row-title", children: action.name }),
            jsx.jsx("span", { key: "sub", className: "wbh-row-sub", children: action.description || action.domain }),
          ] }),
          jsx.jsx("span", { key: "badge", className: "wbh-badge", children: t("action_origins") + " " + origins.length + "/" + declared.length }),
          jsx.jsx("span", { key: "arr", className: "wbh-arr", "aria-hidden": "true", children: "›" }),
        ],
      });
    }

    var list;
    if (m.err) {
      list = jsx.jsx(SP.StatePanel, {
        h: h, React: React, kind: "error", lang: lang,
        title: t("action_load_failed"), description: m.err,
        onRetry: m.reload, retryLabel: t("action_retry"),
      });
    } else if (m.loading && !m.actions.length) {
      list = jsx.jsx(SP.StatePanel, { h: h, React: React, kind: "skeleton", lang: lang, title: t("host_loading") });
    } else if (!m.actions.length) {
      list = jsx.jsx(SP.StatePanel, {
        h: h, React: React, kind: "empty", lang: lang,
        title: t("action_empty"),
        description: m.query ? m.query : null,
        onAction: m.pickedCount ? null : m.openDomains,
        actionLabel: m.pickedCount ? null : t("action_domains"),
      });
    } else {
      list = jsx.jsx("div", { key: "list", className: "wbh-section", children: m.actions.map(actionCard) });
    }

    var body = jsx.jsxs(jsx.Fragment, { children: [
      m.toast ? jsx.jsx("div", { key: "toast", className: "wbh-note", role: "status", children: m.toast }) : null,
      list,
    ] });

    // 嵌在合并页的「列表」页签里时：页头、页签与返回按钮由合并页的壳统一给，
    // 这里不再画第二层 .wb-root / .wbh-top，只保留滚动内容区 + 贴底条 + 抽屉栈。
    // 域清单入口由贴底条承担（原来的顶栏入口会让窄档出现两行顶栏）。
    var bar = jsx.jsx(SB.StickyBar, {
      key: "bar", h: h, React: React, maxVisible: 1,
      actions: [{ key: "domains", label: domainsLabel, primary: true, onClick: m.openDomains, dataAction: "actions-open-domains" }],
    });
    var panelStack = jsx.jsx(PM.PanelHost, { key: "panels", h: h, React: React, store: props.panels });
    if (props.embedded) {
      return jsx.jsxs(jsx.Fragment, { children: [
        jsx.jsx("div", { key: "main", className: "wbh-main", style: SB.spacerStyle(), children: body }),
        bar,
        panelStack,
      ] });
    }

    return jsx.jsxs("div", {
      className: "wb-root wbh-page wbh-actions" + (cfg.className ? " " + cfg.className : ""),
      "data-wb-variant": props.variant || "actions.narrow",
      children: [
        jsx.jsxs("header", { key: "top", className: "wbh-top", children: [
          props.onBack ? jsx.jsx("button", {
            key: "back", type: "button", className: "wbh-icon-btn",
            "aria-label": t("back_home"), title: t("back_home"), onClick: props.onBack,
            // jsx.jsx 的第三参是 key：图标必须写进 children，否则按钮渲染成空方块。
            children: jsx.jsx(backIcon, { size: 16, strokeWidth: 2, "aria-hidden": "true" }),
          }) : null,
          jsx.jsxs("div", { key: "text", className: "wbh-top-text", children: [
            jsx.jsx("div", { key: "title", className: "wbh-top-title", children: t("tab_actions") }),
            jsx.jsx("div", { key: "sub", className: "wbh-top-sub", children: domainsLabel + " · " + m.fill(t("action_count"), m.actions.length) }),
          ] }),
          jsx.jsxs("div", { key: "actions", className: "wbh-top-actions", children: [
            jsx.jsx("button", {
              key: "domains", type: "button", className: "wbh-icon-btn",
              "data-wb-action": "actions-open-domains",
              "aria-label": t("action_domains"), title: domainsLabel,
              onClick: m.openDomains, children: "⌄",
            }),
            jsx.jsx("button", {
              key: "refresh", type: "button", className: "wbh-icon-btn",
              "aria-label": t("audit_refresh"), onClick: m.reload, children: "↻",
            }),
          ] }),
        ] }),
        jsx.jsx("div", { key: "main", className: "wbh-main", style: SB.spacerStyle(), children: body }),
        bar,
        panelStack,
      ],
    });
  }

  return ActionsCards;
}

module.exports = { createActionsCards: createActionsCards };
