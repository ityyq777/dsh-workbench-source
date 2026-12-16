"use strict";
/**
 * 自动化三档壳的宿主变体入口：把「壳」包成 host-variants.cjs 要的组件形状。
 *
 * 为什么这里不再判宽度：档位由宿主 display 描述符经 `resolveVariant` 裁决，
 * 声明写在 `packages/shell/client/host/host-variants.cjs` 的 PAGES.automation 里。
 * 之前这一层自己用 `judgeTier(width)` 判档、容器再自己量容器宽度，等于宿主里多出
 * 一套独立的断点；窗口一变宽窄归属就和别的宿主页不一致（UI/08 红线 6）。
 *
 * 三档的真实分化仍在各自的壳文件里：
 * - narrow ≤519：单列规则卡 / 竖排时间线 / 整屏分步编辑；
 * - compact 520–759：更宽列表行 / 两列时间线 / 仍整屏分步；
 * - wide ≥760：现有桌面形态（规则表格 + 模态三步编辑器），自带取数。
 *
 * 面板栈（整屏编辑、bottom 详情、危险确认）挂在壳之外：换档只换壳，不销毁面板。
 * 只有窄/中档需要它；桌面档仍是模态编辑器，静态渲染时也不会碰 useSyncExternalStore。
 */
var React = require("react");
var PM = require("../../../../addons/lib/panel-host.cjs");
var NarrowShell = require("./narrow.cjs").NarrowShell;
var MidShell = require("./mid.cjs");
var WideShell = require("./wide.cjs");

/** 三档共用的根：`wb-root` 供主题 token，`wb-auto` 供既有的内边距与高度规则。 */
function shellRoot(h, variant, children) {
  return h("div", { className: "wb-auto wb-root", "data-wb-variant": variant }, children);
}

/** 窄/中档：面板栈包住壳；面板挂在壳外，换档与页签切换都不销毁。 */
function withPanels(props, shell) {
  var h = props.h;
  return shellRoot(h, props.variant, h(PM.PanelHost, {
    h: h,
    React: React,
    store: props.panelStore,
  }, [shell]));
}

/** 窄档壳（≤519px）。 */
function automationNarrow(props) {
  return withPanels(props, props.h(NarrowShell, props));
}

/** 紧凑档壳（520–759px）。 */
function automationCompact(props) {
  return withPanels(props, props.h(MidShell, props));
}

/** 桌面档壳（≥760px）：页头 + 桌面视图，取数仍由桌面视图自己完成。 */
function automationWide(props) {
  var h = props.h;
  var head = typeof props.hostHead === "function"
    ? props.hostHead(props.t("auto_page_title"), props.t("auto_page_desc"))
    : null;
  return shellRoot(h, props.variant, [
    head,
    h(WideShell, {
      key: "wide",
      h: h,
      React: React,
      api: props.api,
      lang: props.lang,
      t: props.t,
      icon: props.icon,
      tab: props.tab,
      onTab: props.onTab,
      onNavigate: props.onNavigate,
      wantNew: props.wantNew,
    }),
  ]);
}

module.exports = {
  automationWide: automationWide,
  automationCompact: automationCompact,
  automationNarrow: automationNarrow,
};
