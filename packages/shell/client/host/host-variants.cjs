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
var variants = require("../../../addons/lib/display-variants.cjs");
var HomeWide = require("../pages/home/home-wide.cjs");
var HomeNarrow = require("../pages/home/home-narrow.cjs");
var HomeCompact = require("../pages/home/home-compact.cjs");
var ViewsWide = require("../pages/views/views-wide.cjs");
var ViewsNarrow = require("../pages/views/views-narrow.cjs");
var ViewsCompact = require("../pages/views/views-compact.cjs");
var ViewsPad = require("../pages/views/views-pad.cjs");
var DataWide = require("../pages/data/data-wide.cjs");
var DataNarrow = require("../pages/data/data-narrow.cjs");
var DataCompact = require("../pages/data/data-compact.cjs");
var DataPad = require("../pages/data/data-pad.cjs");
var AutomationShells = require("../automation/shells/index.cjs");
var ResourcesWide = require("../pages/resources/page.cjs");
var ResourcesNarrow = require("../pages/resources/narrow.cjs");
var ResourcesCompact = require("../pages/resources/compact.cjs");
var RolesWide = require("../conversation/catalog.cjs");
var RolesNarrow = require("../pages/roles/roles-narrow.cjs");
var RolesCompact = require("../pages/roles/roles-compact.cjs");
var QueueWide = require("../pages/queue/queue-wide.cjs");
var QueueNarrow = require("../pages/queue/queue-narrow.cjs");
var QueueCompact = require("../pages/queue/queue-compact.cjs");
var QueuePad = require("../pages/queue/queue-pad.cjs");
var QueueShort = require("../pages/queue/queue-short.cjs");
var SettingsWide = require("../pages/config/settings-wide.cjs");
var SettingsNarrow = require("../pages/config/settings-narrow.cjs");
var SettingsCompact = require("../pages/config/settings-compact.cjs");
var SettingsPad = require("../pages/config/settings-pad.cjs");
var ThemeWide = require("../pages/theme/theme-wide.cjs");
var ThemeNarrow = require("../pages/theme/theme-narrow.cjs");
var ThemeCompact = require("../pages/theme/theme-compact.cjs");
var AccountWide = require("../pages/account/account-wide.cjs");
var AccountNarrow = require("../pages/account/account-narrow.cjs");
var AccountCompact = require("../pages/account/account-compact.cjs");
var AuditWide = require("../pages/audit/audit-wide.cjs");
var AuditNarrow = require("../pages/audit/audit-narrow.cjs");
var AuditCompact = require("../pages/audit/audit-compact.cjs");
var ActionsWide = require("../pages/actions/actions-wide.cjs");
var ActionsNarrow = require("../pages/actions/actions-narrow.cjs");
var ActionsCompact = require("../pages/actions/actions-compact.cjs");
var ActionShells = require("../pages/action/action-shells.cjs");
var L = require("../../../addons/lib/density-layout.cjs").createLadder({ short: { maxHeight: 560 } });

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
      { id: "compact", when: L.when("compact"), component: HomeCompact.homeCompact },
      { id: "narrow", when: L.when("narrow"), component: HomeNarrow.homeNarrow },
    ],
  },
  data: {
    id: "data",
    titleKey: "tab_data",
    icon: "data",
    component: DataWide.dataWide,
    display: [
      { id: "pad", when: L.when("pad"), component: DataPad.dataPad },
      { id: "compact", when: L.when("compact"), component: DataCompact.dataCompact },
      { id: "narrow", when: L.when("narrow"), component: DataNarrow.dataNarrow },
    ],
  },
  queue: {
    id: "queue",
    titleKey: "tab_queue",
    icon: "queue",
    component: QueueWide.queueWide,
    display: [
      { id: "pad", when: L.when("pad"), component: QueuePad.queuePad },
      { id: "compact", when: L.when("compact"), component: QueueCompact.queueCompact },
      { id: "narrow", when: L.when("narrow"), component: QueueNarrow.queueNarrow },
      { id: "short", when: L.when("short"), component: QueueShort.queueShort },
    ],
  },
  config: {
    id: "config",
    titleKey: "tab_config",
    icon: "config",
    component: SettingsWide.settingsWide,
    display: [
      { id: "pad", when: L.when("pad"), component: SettingsPad.settingsPad },
      { id: "compact", when: L.when("compact"), component: SettingsCompact.settingsCompact },
      { id: "narrow", when: L.when("narrow"), component: SettingsNarrow.settingsNarrow },
    ],
  },
  theme: {
    id: "theme",
    titleKey: "tab_theme",
    icon: "theme",
    component: ThemeWide.themeWide,
    display: [
      { id: "compact", when: L.when("pad"), component: ThemeCompact.themeCompact },
      { id: "narrow", when: L.when("narrow"), component: ThemeNarrow.themeNarrow },
    ],
  },
  account: {
    id: "account",
    titleKey: "tab_account",
    icon: "account",
    component: AccountWide.accountWide,
    display: [
      { id: "compact", when: L.when("compact"), component: AccountCompact.accountCompact },
      { id: "narrow", when: L.when("narrow"), component: AccountNarrow.accountNarrow },
    ],
  },
  action: {
    id: "action",
    titleKey: "tab_action",
    icon: "actions",
    component: ActionShells.actionWide,
    display: [
      { id: "compact", when: L.when("compact"), component: ActionShells.actionCompact },
      { id: "narrow", when: L.when("narrow"), component: ActionShells.actionNarrow },
    ],
  },
  views: {
    id: "views",
    titleKey: "tab_views",
    icon: "views",
    component: ViewsWide.viewsWide,
    display: [
      { id: "pad", when: L.when("pad"), component: ViewsPad.viewsPad },
      { id: "compact", when: L.when("compact"), component: ViewsCompact.viewsCompact },
      { id: "narrow", when: L.when("narrow"), component: ViewsNarrow.viewsNarrow },
    ],
  },
  // 自动化：三档各有独立壳。窄/中档是「规则即主平面」的重构形态，
  // 桌面档仍是规则表格 + 模态三步编辑器。档位只由这里裁决，容器不再量宽度。
  automation: {
    id: "automation",
    titleKey: "tab_automation",
    icon: "automation",
    component: AutomationShells.automationWide,
    display: [
      { id: "compact", when: L.when("compact"), component: AutomationShells.automationCompact },
      { id: "narrow", when: L.when("narrow"), component: AutomationShells.automationNarrow },
    ],
  },
  // 资源：宽档是「库根 + 六个工具条按钮 + 四列列表」，窄/紧凑档改成「顶栏 + 页签横滑 +
  // 条目卡 + 贴底条」，单条动作从右键菜单搬到行尾 ⋯，目录导航改成屏间 push。
  resources: {
    id: "resources",
    titleKey: "tab_resources",
    icon: "resources",
    component: ResourcesWide.resourcesWide,
    display: [
      { id: "compact", when: L.when("compact"), component: ResourcesCompact.resourcesCompact },
      { id: "narrow", when: L.when("narrow"), component: ResourcesNarrow.resourcesNarrow },
    ],
  },
  // 角色管理：宽档仍是「列表 + 详情」两栏，窄/紧凑档是「列表 → 详情 → 编辑」的屏间栈。
  // 两档壳共用同一份 useRoleCatalog 状态，换档不丢筛选条件与屏指针。
  roles: {
    id: "roles",
    titleKey: "tab_roles",
    icon: "roles",
    component: RolesWide,
    display: [
      { id: "compact", when: L.when("compact"), component: RolesCompact.rolesCompact },
      { id: "narrow", when: L.when("narrow"), component: RolesNarrow.rolesNarrow },
    ],
  },
};

var PAGE_IDS = Object.keys(PAGES);

/**
 * 合并页内部两个面板的变体表。
 *
 * 为什么不放进 PAGES：PAGES 是「宿主内置页」的唯一清单，视图总览页与变体审计都按它逐条核对；
 * 面板只是合并页的内容块，不是独立入口，写进 PAGES 会让总览多出两条不存在的页面。
 * 裁决规则与 PAGES 完全一致（同一份 resolveVariant），面板壳只画内容、不画页头。
 */
var PANEL_VARIANTS = {
  actions: {
    id: "actions",
    component: ActionsWide.actionsWide,
    display: [
      { id: "compact", when: L.when("compact"), component: ActionsCompact.actionsCompact },
      { id: "narrow", when: L.when("narrow"), component: ActionsNarrow.actionsNarrow },
    ],
  },
  audit: {
    id: "audit",
    component: AuditWide.auditWide,
    display: [
      { id: "compact", when: L.when("compact"), component: AuditCompact.auditCompact },
      { id: "narrow", when: L.when("narrow"), component: AuditNarrow.auditNarrow },
    ],
  },
};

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

/**
 * 合并页面板的变体裁决：与 resolveHostVariant 同一套规则，只是查的是 PANEL_VARIANTS。
 * 缺 display 时同样回落宽档——单测桩与首帧量不到宽度，不能因此闪一下卡片流。
 */
function resolvePanelVariant(panelId, display) {
  var panel = PANEL_VARIANTS[panelId];
  if (!panel) return null;
  if (!display || !(Number(display.width) > 0)) {
    return { id: "default", component: panel.component, variant: null, specificity: 0, reason: "no-display", panelId: panelId };
  }
  var result = variants.resolveVariant(panel, display);
  return Object.assign({}, result, { panelId: panelId });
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
  PANEL_VARIANTS: PANEL_VARIANTS,
  resolveHostVariant: resolveHostVariant,
  resolvePanelVariant: resolvePanelVariant,
  PageHost: PageHost,
};
