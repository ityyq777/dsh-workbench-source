"use strict";
/**
 * 主题页的展示件：横滑预览卡、token 行、小样、降级说明。
 *
 * 所有颜色/圆角/字号都写成 `var(--wb-*)`：这个页面的存在意义就是「展示真实生效的值」，
 * 任何一处写死色值都会让页面自己变成第九个色板（见 UI 红线第 3 条）。
 */
var HP = require("../home/home-parts.cjs");
var SS = require("../../../../addons/lib/scroll-strip.cjs");
var SF = require("../../../../addons/lib/section-fold.cjs");
var Clipboard = require("../../../../addons/lib/clipboard.cjs");

function header(deps) {
  var h = deps.h;
  var t = deps.t;
  return HP.topBar(h, {
    title: t("tab_theme"), subtitle: t("theme_desc"), lang: deps.lang,
    // 窄档顶栏四槽的第一槽：宿主页没有关闭面板的 layout API，退出路径就是回首页。
    onBack: deps.onBack || null,
    backLabel: t("back_home"),
    actions: [
      { key: "reload", label: t("theme_read_again"), icon: "more", onPress: deps.onReload },
      { key: "compare", label: t("theme_compare"), icon: "contrast", primary: true, onPress: deps.onCompare },
    ],
  });
}

/** 四张迷你样张：卡片 / 列表行 / 按钮 / 徽标，全部用当前 token 渲染。 */
function previewStrip(deps) {
  var jsx = deps.jsx;
  var t = deps.t;
  var cards = [
    {
      key: "card", label: t("theme_card_sample"),
      body: jsx.jsxs("div", { className: "wbh-theme-mini", children: [
        jsx.jsx("div", { className: "wbh-theme-mini-title", children: t("theme_card_sample") }),
        jsx.jsx("div", { className: "wbh-theme-mini-meta", children: t("theme_value_hint") }),
      ] }),
    },
    {
      key: "row", label: t("theme_row_sample"),
      body: jsx.jsxs("div", { className: "wbh-theme-mini", children: [
        jsx.jsx("div", { className: "wbh-theme-mini-row", children: jsx.jsx("span", { children: t("theme_row_sample") }) }),
        jsx.jsx("div", { className: "wbh-theme-mini-row", children: jsx.jsx("span", { children: t("theme_row_sample") }) }),
      ] }),
    },
    {
      key: "button", label: t("theme_button_sample"),
      body: jsx.jsxs("div", { className: "wbh-theme-mini", children: [
        jsx.jsx("button", { type: "button", className: "wbh-btn primary", tabIndex: -1, children: t("theme_button_sample") }),
        jsx.jsx("button", { type: "button", className: "wbh-btn", tabIndex: -1, children: t("theme_button_sample") }),
      ] }),
    },
    {
      key: "badge", label: t("theme_badge_sample"),
      body: jsx.jsxs("div", { className: "wbh-theme-mini wbh-badges", children: [
        jsx.jsx("span", { className: "wbh-badge", "data-tone": "ok", children: t("theme_ok") }),
        jsx.jsx("span", { className: "wbh-badge", "data-tone": "warn", children: t("theme_warn") }),
        jsx.jsx("span", { className: "wbh-badge", "data-tone": "danger", children: t("theme_danger") }),
      ] }),
    },
  ];
  return jsx.jsxs("section", { className: "wbh-section", "data-section": "theme-previews", children: [
    jsx.jsxs("div", { className: "wbh-section-head", children: [
      jsx.jsx("span", { className: "wbh-section-title", children: t("theme_previews") }),
      jsx.jsx("span", { className: "wbh-section-count", children: String(cards.length) }),
    ] }),
    SS.ScrollStrip({
      h: deps.h, React: deps.React, label: t("theme_previews"), snap: true, edge: true,
      groups: [{
        key: "previews", label: t("theme_previews"),
        items: cards.map(function (card) {
          return { key: card.key, label: card.label, onClick: function () {} };
        }),
      }],
      children: cards.map(function (card) {
        // 子节点必须放进 props.children：jsx-runtime 的第三参是 key，写在那里会被丢掉。
        return jsx.jsx("div", { className: "wbh-theme-preview", key: card.key, "data-sample": card.key, children: card.body });
      }),
    }),
  ] });
}

function copyButton(deps, item) {
  var jsx = deps.jsx;
  var t = deps.t;
  return jsx.jsx("button", {
    type: "button", className: "wbh-icon-btn wbh-theme-copy",
    "aria-label": t("theme_copy"), title: t("theme_copy"),
    onClick: function () {
      Clipboard.copyText(item.token);
    },
    children: deps.model && deps.model.copied === item.token ? "✓" : "⧉",
  });
}

/** token 行：色块/小样 + 等宽 token 名 + 运行时值 + 复制。点整行 = 页内预览（不写任何东西）。 */
function tokenRow(deps, group, item) {
  var jsx = deps.jsx;
  var t = deps.t;
  var value = item.value || "";
  var swatchStyle = group.kind === "color" && value ? { background: value } : null;
  var sampleStyle = group.kind === "size" && value ? { fontSize: value } : null;
  return jsx.jsxs("button", {
    type: "button",
    className: "wbh-theme-row" + (item.picked ? " is-picked" : ""),
    "data-token": item.token,
    "aria-pressed": item.picked ? "true" : "false",
    onClick: function () { deps.model.pick(item.token); },
    children: [
      group.kind === "color"
        ? jsx.jsx("span", { className: "wbh-theme-swatch", style: swatchStyle, "aria-hidden": "true" })
        : jsx.jsx("span", {
          className: "wbh-theme-swatch wbh-theme-swatch-empty",
          "aria-hidden": "true",
          children: jsx.jsx("span", { style: sampleStyle, children: "Aa" }),
        }),
      jsx.jsx("span", { className: "wbh-theme-token wbh-mono", children: item.token }),
      jsx.jsx("span", { className: "wbh-theme-value", children: value || t("theme_missing") }),
      copyButton(deps, item),
    ],
  });
}

function groups(deps, model, opts) {
  var jsx = deps.jsx;
  var React = deps.React;
  var t = deps.t;
  var fold = SF.createSectionFold(React);
  var openAll = opts && opts.openAll;
  return jsx.jsx("div", { className: "wbh-theme-groups", children: model.groups.map(function (group, index) {
    return jsx.jsx(fold.SectionFold, {
      key: group.key, id: group.key, title: group.label,
      count: group.items.length, storageKey: "theme", strategy: "never",
      defaultOpen: openAll ? true : index === 0, react: React,
      children: jsx.jsx("div", {
        className: "wbh-theme-list",
        children: group.items.map(function (item) {
          return tokenRow(deps, group, item);
        }),
      }),
    });
  }) });
}

/** 选中项的页内预览：把值贴到一块样张上，并明说「未应用」。 */
function pickedPreview(deps, model) {
  var jsx = deps.jsx;
  var t = deps.t;
  if (!model.picked) return null;
  var isColor = /^color|surface|card|line|border|accent|text|muted|ok|warn|danger|--wb-(accent|on-accent)/.test(model.picked.token);
  var style = isColor && model.picked.value ? { background: model.picked.value } : null;
  return jsx.jsxs("div", { className: "wbh-theme-picked", children: [
    jsx.jsx("div", { className: "wbh-theme-picked-head", children: [
      jsx.jsx("span", { className: "wbh-mono", children: model.picked.token }),
      jsx.jsx("span", { className: "wbh-hint", children: model.picked.value || t("theme_missing") }),
    ] }),
    jsx.jsx("div", { className: "wbh-theme-picked-body", children: jsx.jsx("div", { className: "wbh-theme-picked-block", style: style }) }),
    jsx.jsx("div", { className: "wbh-note", role: "status", children: t("theme_not_applied") }),
  ] });
}

/** 深色对照：仓库没有主题切换/自定义色链路，只能给占位卡并说清原因。 */
function darkPanel(deps, model) {
  var jsx = deps.jsx;
  var t = deps.t;
  return jsx.jsxs("section", { className: "wbh-theme-dark", "data-section": "theme-compare", children: [
    jsx.jsx("div", { className: "wbh-section-head", children: [
      jsx.jsx("span", { className: "wbh-section-title", children: t("theme_compare") }),
      jsx.jsx("span", { className: "wbh-badge", "data-tone": model.dark ? "ok" : "warn", children: model.dark ? t("theme_dark") : t("theme_light") }),
    ] }),
    jsx.jsx("div", { className: "wbh-empty-note", children: [
      jsx.jsx("div", { className: "wbh-set-row-title", children: t("theme_dark_unavailable") }),
      jsx.jsx("div", { className: "wbh-hint", children: t("theme_not_applied") }),
    ] }),
  ] });
}

module.exports = {
  header: header,
  previewStrip: previewStrip,
  groups: groups,
  pickedPreview: pickedPreview,
  darkPanel: darkPanel,
  tokenRow: tokenRow,
};
