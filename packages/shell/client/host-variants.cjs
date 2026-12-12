"use strict";
/**
 * 宿主内置页的窄档变体裁决。
 *
 * 为什么宿主也需要这一层：插件的视图可以声明 display 数组交给共享裁决器，
 * 宿主自己的页面却各自在组件里用 `width < 760` 或容器查询硬切结构，结果「一档一个壳、
 * 状态在壳之上」这条规则只有插件在遵守。这里把同一份 `resolveVariant` 接到宿主页上：
 * 每个页面只声明「哪一档、用什么壳」，裁决结果由共享件算，壳内不读宽度。
 *
 * 声明顺序的约定：宽档是兜底 `component`，不进 `display` 数组；数组里从宽到窄写
 * （pad → compact → narrow），因为共享裁决器在同分时「后写者胜」——窄的谓词必须后写，
 * 否则 390px 会被更宽的档先命中。`short`（矮屏）最后写，横屏手机优先按高度判。
 */
var variants = require("../../addons/lib/display-variants.cjs");
var HomeWide = require("./home-wide.cjs");
var HomeNarrow = require("./home-narrow.cjs");
var HomeCompact = require("./home-compact.cjs");
var ViewsWide = require("./views-wide.cjs");
var ViewsNarrow = require("./views-narrow.cjs");
var ViewsCompact = require("./views-compact.cjs");
var ViewsPad = require("./views-pad.cjs");
var DataWide = require("./data-wide.cjs");
var DataNarrow = require("./data-narrow.cjs");
var DataCompact = require("./data-compact.cjs");
var DataPad = require("./data-pad.cjs");
var QueueWide = require("./queue-wide.cjs");
var QueueNarrow = require("./queue-narrow.cjs");
var QueueCompact = require("./queue-compact.cjs");
var QueuePad = require("./queue-pad.cjs");
var QueueShort = require("./queue-short.cjs");
var AddonsWide = require("./addons-wide.cjs");
var AddonsNarrow = require("./addons-narrow.cjs");
var AddonsCompact = require("./addons-compact.cjs");
var AddonsPad = require("./addons-pad.cjs");
var AddonsShort = require("./addons-short.cjs");
var SettingsWide = require("./settings-wide.cjs");
var SettingsNarrow = require("./settings-narrow.cjs");
var SettingsCompact = require("./settings-compact.cjs");
var SettingsPad = require("./settings-pad.cjs");
var ThemeWide = require("./theme-wide.cjs");
var ThemeNarrow = require("./theme-narrow.cjs");
var ThemeCompact = require("./theme-compact.cjs");
var AccountWide = require("./account-wide.cjs");
var AccountNarrow = require("./account-narrow.cjs");
var AccountCompact = require("./account-compact.cjs");
var AuditWide = require("./audit-wide.cjs");
var AuditNarrow = require("./audit-narrow.cjs");
var AuditCompact = require("./audit-compact.cjs");
var ActionsWide = require("./actions-wide.cjs");
var ActionsNarrow = require("./actions-narrow.cjs");
var ActionsCompact = require("./actions-compact.cjs");

/**
 * 页面 id → 变体声明。`id` 同时是页面标识（写进 `data-wb-variant` 的前缀），
 * 所以审计脚本能像读插件视图一样读到 `id` + 兜底 `component` + `display` 数组。
 */
var PAGES = {
  home: {
    id: "home",
    titleKey: "tab_home",
    icon: "home",
    component: HomeWide.homeWide,
    display: [
      { id: "compact", when: { maxWidth: 759 }, component: HomeCompact.homeCompact },
      { id: "narrow", when: { maxWidth: 519 }, component: HomeNarrow.homeNarrow },
    ],
  },
  data: {
    id: "data",
    titleKey: "tab_data",
    icon: "data",
    component: DataWide.dataWide,
    display: [
      { id: "pad", when: { maxWidth: 899 }, component: DataPad.dataPad },
      { id: "compact", when: { maxWidth: 759 }, component: DataCompact.dataCompact },
      { id: "narrow", when: { maxWidth: 519 }, component: DataNarrow.dataNarrow },
    ],
  },
  queue: {
    id: "queue",
    titleKey: "tab_queue",
    icon: "queue",
    component: QueueWide.queueWide,
    display: [
      { id: "pad", when: { maxWidth: 899 }, component: QueuePad.queuePad },
      { id: "compact", when: { maxWidth: 759 }, component: QueueCompact.queueCompact },
      { id: "narrow", when: { maxWidth: 519 }, component: QueueNarrow.queueNarrow },
      { id: "short", when: { maxHeight: 560 }, component: QueueShort.queueShort },
    ],
  },
  addons: {
    id: "addons",
    titleKey: "tab_addons",
    icon: "addons",
    component: AddonsWide.addonsWide,
    display: [
      { id: "pad", when: { maxWidth: 899 }, component: AddonsPad.addonsPad },
      { id: "compact", when: { maxWidth: 759 }, component: AddonsCompact.addonsCompact },
      { id: "narrow", when: { maxWidth: 519 }, component: AddonsNarrow.addonsNarrow },
      // 横屏手机高度不够时同样退回单列卡，避免表格被压成两条缝还保留五列。
      { id: "short", when: { maxHeight: 560 }, component: AddonsShort.addonsShort },
    ],
  },
  config: {
    id: "config",
    titleKey: "tab_config",
    icon: "config",
    component: SettingsWide.settingsWide,
    display: [
      { id: "pad", when: { maxWidth: 899 }, component: SettingsPad.settingsPad },
      { id: "compact", when: { maxWidth: 759 }, component: SettingsCompact.settingsCompact },
      { id: "narrow", when: { maxWidth: 519 }, component: SettingsNarrow.settingsNarrow },
    ],
  },
  theme: {
    id: "theme",
    titleKey: "tab_theme",
    icon: "theme",
    component: ThemeWide.themeWide,
    display: [
      { id: "compact", when: { maxWidth: 899 }, component: ThemeCompact.themeCompact },
      { id: "narrow", when: { maxWidth: 519 }, component: ThemeNarrow.themeNarrow },
    ],
  },
  account: {
    id: "account",
    titleKey: "tab_account",
    icon: "account",
    component: AccountWide.accountWide,
    display: [
      { id: "compact", when: { maxWidth: 759 }, component: AccountCompact.accountCompact },
      { id: "narrow", when: { maxWidth: 519 }, component: AccountNarrow.accountNarrow },
    ],
  },
  audit: {
    id: "audit",
    titleKey: "tab_audit",
    icon: "audit",
    component: AuditWide.auditWide,
    display: [
      { id: "compact", when: { maxWidth: 759 }, component: AuditCompact.auditCompact },
      { id: "narrow", when: { maxWidth: 519 }, component: AuditNarrow.auditNarrow },
    ],
  },
  actions: {
    id: "actions",
    titleKey: "tab_actions",
    icon: "actions",
    component: ActionsWide.actionsWide,
    display: [
      { id: "compact", when: { maxWidth: 759 }, component: ActionsCompact.actionsCompact },
      { id: "narrow", when: { maxWidth: 519 }, component: ActionsNarrow.actionsNarrow },
    ],
  },
  views: {
    id: "views",
    titleKey: "tab_views",
    icon: "views",
    component: ViewsWide.viewsWide,
    display: [
      { id: "pad", when: { maxWidth: 899 }, component: ViewsPad.viewsPad },
      { id: "compact", when: { maxWidth: 759 }, component: ViewsCompact.viewsCompact },
      { id: "narrow", when: { maxWidth: 519 }, component: ViewsNarrow.viewsNarrow },
    ],
  },
};

var PAGE_IDS = Object.keys(PAGES);

/**
 * 缺 display（首帧尚未量到、单测桩里宽度为 0）一律按宽档处理。
 * 不能因为「量不到」就默认窄档——那会让桌面端在首帧闪一下单列，也会让单测全落到窄档。
 */
function resolveHostVariant(pageId, display) {
  var page = PAGES[pageId];
  if (!page) return null;
  if (!display || !(Number(display.width) > 0)) {
    return { id: "default", component: page.component, variant: null, specificity: 0, reason: "no-display", pageId: pageId };
  }
  var result = variants.resolveVariant(page, display);
  return Object.assign({}, result, { pageId: pageId });
}

/** 壳的入口：解析出组件后，把 `variant` 一起传下去，壳只负责把值写到根节点。 */
function PageHost(props) {
  var resolved = resolveHostVariant(props.pageId, props.display);
  if (!resolved) return null;
  var variantId = resolved.id === "default" ? props.pageId + ".wide" : props.pageId + "." + resolved.id;
  // 宿主插槽在部分渲染路径（回归测试的极小 React 桩、早期调用）不会透传 h，缺省回落共享 react。
  var h = typeof props.h === "function" ? props.h : require("react").createElement;
  return h(resolved.component, Object.assign({}, props.props, {
    variant: variantId,
    variantId: resolved.id,
  }));
}

module.exports = {
  PAGES: PAGES,
  PAGE_IDS: PAGE_IDS,
  resolveHostVariant: resolveHostVariant,
  PageHost: PageHost,
};
