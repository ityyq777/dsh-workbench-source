"use strict";
/**
 * 首页窄档/紧凑档共用的零件：顶栏、插件卡、管理入口网格、空态。
 *
 * 为什么收在一处：两个壳只差「列数、是否折叠、是否可整理」，卡片本身的图标、
 * 标题归一（本地化对象必须过 pickTitle）、错误角标完全一样；各写一份必然长歪。
 * 这里只做渲染，不读宽度、不读取配置——形态由宿主裁决，密度由调用方给定。
 */
var TitleText = require("../../parts/title-text.cjs");

var ICONS = {
  back: require("lucide-react/icons/arrow-left").default,
  search: require("lucide-react/icons/search").default,
  more: require("lucide-react/icons/more-horizontal").default,
  pin: require("lucide-react/icons/pin").default,
  check: require("lucide-react/icons/check").default,
  grip: require("lucide-react/icons/grip-vertical").default,
  copy: require("lucide-react/icons/copy").default,
  close: require("lucide-react/icons/x").default,
  // 设置页主操作（备份与导入）与主题页主操作（浅深对照）各要一个能自解释的图标，
  // 顶栏动作是纯图标按钮，没有图标就只能退回把中文塞进小圆点里。
  download: require("lucide-react/icons/download").default,
  contrast: require("lucide-react/icons/contrast").default,
  sliders: require("lucide-react/icons/sliders-horizontal").default,
};

/**
 * 顶栏一行：返回（可选）+ 标题/副标题 + 最多两个图标动作。
 * 没有第二行、没有搜索输入框：搜索是主操作，点开进 full 屏，主平面不预置输入控件。
 */
function topBar(h, config) {
  var actions = Array.isArray(config.actions) ? config.actions : [];
  return h("header", { className: "wbh-top" }, [
    config.onBack
      ? h("button", {
        key: "back",
        type: "button",
        className: "wbh-icon-btn",
        "aria-label": config.backLabel || "返回",
        title: config.backLabel || "返回",
        onClick: config.onBack,
      }, h(ICONS.back, { size: 16, strokeWidth: 2, "aria-hidden": "true" }))
      : null,
    h("div", { className: "wbh-top-text", key: "text" }, [
      h("div", { className: "wbh-top-title", key: "t" }, TitleText.pickTitle ? TitleText.pickTitle(config.title, config.lang) : config.title),
      config.subtitle ? h("div", { className: "wbh-top-sub", key: "s" }, config.subtitle) : null,
    ]),
    h("div", { className: "wbh-top-actions", key: "actions" }, actions.map(function (action) {
      var Icon = action.icon ? ICONS[action.icon] : null;
      return h("button", {
        key: action.key || action.label,
        type: "button",
        className: "wbh-icon-btn" + (action.primary ? " primary" : ""),
        "aria-label": action.label,
        title: action.label,
        "data-key": action.key,
        onClick: action.onPress,
      }, Icon ? h(Icon, { size: 16, strokeWidth: 2, "aria-hidden": "true" }) : action.label);
    })),
  ]);
}

/** 插件卡：整卡是 button，进入插件第一个视图；密度只影响说明与徽标这类次要信息。 */
function addonButton(h, deps, addon, density) {
  var mod = deps.registry && deps.registry.get ? deps.registry.get(addon.id) : null;
  var view = (mod && mod.views && mod.views[0]) || (addon.views && addon.views[0]) || null;
  var title = deps.pickTitle(addon.title, deps.lang) || deps.pickTitle(view && view.title, deps.lang) || addon.id;
  var dense = density === "D1";
  return h("button", {
    key: addon.id,
    type: "button",
    className: "wbh-home-card",
    "data-density": density,
    "data-addon": addon.id,
    title: addon.description ? title + " · " + addon.description : title,
    onClick: function () {
      deps.openAddon(addon);
    },
  }, [
    h("span", { className: "wbh-home-icon", key: "icon", "aria-hidden": "true" },
      deps.cardIcon(addon.id, deps.pickTitle(addon.title, deps.lang) || title)),
    h("span", { className: "wbh-home-body", key: "body" }, [
      h("span", { className: "wbh-home-name", key: "name" }, title),
      !dense && addon.description
        ? h("span", { className: "wbh-home-desc", key: "desc" }, addon.description)
        : null,
      addon.error
        ? h("span", { className: "wbh-home-error", key: "err" }, addon.error)
        : null,
    ]),
    !dense && addon.version
      ? h("span", { className: "wbh-home-badge", key: "v" }, "v" + addon.version)
      : null,
  ]);
}

/** 管理入口：宿主内置页的固定入口，不参与整理态排序与持久化。 */
function manageGrid(h, deps) {
  if (typeof deps.manageCards !== "function") return null;
  var cards = deps.manageCards({
    t: deps.t,
    systemCard: function (key, icon, title, desc) {
      return h("button", {
        key: key,
        type: "button",
        className: "wbh-home-card",
        "data-density": "D1",
        title: desc ? title + " · " + desc : title,
        onClick: function () {
          deps.go(key);
        },
      }, [
        h("span", { className: "wbh-home-icon", key: "icon", "aria-hidden": "true" }, deps.cardIcon(key, icon)),
        h("span", { className: "wbh-home-body", key: "body" }, [
          h("span", { className: "wbh-home-name", key: "name" }, title),
          desc ? h("span", { className: "wbh-home-desc", key: "desc" }, desc) : null,
        ]),
      ]);
    },
  });
  if (!cards || !cards.length) return null;
  return h("section", { className: "wbh-section", "data-section": "manage" }, [
    h("div", { className: "wbh-section-head", key: "head" }, [
      h("span", { className: "wbh-section-title", key: "t" }, deps.t("manage")),
      h("span", { className: "wbh-section-count", key: "c" }, String(cards.length)),
    ]),
    h("div", { className: "wbh-home-grid compact", key: "grid" }, cards),
  ]);
}

/** 空态：交给共享 state-panel，标题 ≤12 字、说明 ≤40 字、只给一个动作。 */
function emptyState(h, React, SP, options) {
  return h(SP.StatePanel, {
    h: h,
    React: React,
    kind: options.kind || "empty",
    prefix: "wb",
    title: options.title,
    description: options.description,
    actionLabel: options.actionLabel,
    onAction: options.onAction,
    onRetry: options.onRetry,
    lang: options.lang,
  });
}

module.exports = {
  ICONS: ICONS,
  topBar: topBar,
  addonButton: addonButton,
  manageGrid: manageGrid,
  emptyState: emptyState,
};
