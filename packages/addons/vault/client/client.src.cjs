"use strict";
var ICONSET = require("./ui/icons.cjs");
var GLYPHS = ICONSET.ICONS;

// 凭据保险箱客户端：首页 / 凭据 / 凭据集组 / 设置 / 数据 / Action 六个视图。
// 只调用本插件注册的 vault.* action。
(function () {
  // 版本号只认 package.json，避免 package.json / 客户端注册 / 服务端注册三处漂移。
  var root = typeof window !== "undefined" ? window : null;
  var host = root && root.__WB_HOST__;
  if (!host) {
    if (typeof console !== "undefined") console.error("[dsh-workbench-vault] 宿主前端未就绪，无法注册插件界面");
    module.exports = { name: "dsh-workbench-vault", inject: [], apply: function () {} };
    return;
  }
  // React 从宿主共享模块表取：构建 external 掉 react，运行时由 factory(require) 解析。
  var React = require("react");
  var h = React.createElement;
  var CSS_ARR = require("./ui/styles.cjs");
  var CSS = Array.isArray(CSS_ARR) ? CSS_ARR.join("\n") : String(CSS_ARR || "");

  // 视图标签图标：统一走共享图标工厂（尺寸档位 inline），不在客户端自建 Icon。
  function tabIcon(name) {
    return function () { return h(ICONSET.Icon, { name: name, size: "inline" }); };
  }

  // 注册壳只补自己负责的上下文，宿主下发的 display / density / variant 原样透传给视图。
  // 以前这里手写白名单只挑 api/lang/h/React/title，display 被吃掉，视图的窄档判定就永远拿不到宽度。
  var withProps = require("../../lib/view-props.cjs")(h, React, host.Slot);

  // 样式模块可能返回数组（基础样式层），统一交给共享注入器规范化，避免逗号拼接成非法 CSS。
  var injectStyles = require("../../lib/inject-styles.cjs");
  function ensureStyles() {
    injectStyles({ id: "wb-vault-style", css: CSS, addon: "wb-addon-vault" });
  }

  ensureStyles();

  // 插槽贡献：站点记录行上的「凭据集组」入口由保险箱渲染，站点只放落点（host.Slot）。
  // 组件只认 item.kind === "site"，装在邮件等别的落点上时自动渲染成 null。
  var slotBindSiteGroups = require("./views/slot-bind-site-groups.cjs")({
    React: React,
    h: h,
    injectCss: ensureStyles,
  });

  // 视图入口先抽成变量：display 变体必须指向同一个入口组件，不能指向窄档壳。
  // 宿主只下发 viewProps（含 variant / display），壳本身拿状态模型会是 undefined，
  // 所以变体只负责「什么时候用这套形态」，窄档壳仍由入口按 props.variant 自己挑。
  var StatusView = withProps(require("./views/status.cjs"), "保险箱");
  var SecretsView = withProps(require("./views/secrets.cjs"), "凭据");
  var SetsView = withProps(require("./views/sets.cjs"), "凭据集");
  var GroupsView = withProps(require("./views/groups.cjs"), "凭据集组");
  var ConfigView = withProps(require("./views/config.cjs"), "设置");

  // 阈值只出现在下面的声明里：899 与样式里的 `[data-wb-lt900]` 同一档（宽度 < 900），
  // 视图与样式都不再写第二处宽度判断。结构切换（两栏 → 一屏列表 + 面板栈）
  // 由宿主 resolveVariant 裁决并下发 variant。
  host.registerAddon({
    id: "wb-addon-vault",
    version: __ADDON_VERSION__,
    icon: GLYPHS["shield-check"],
    slots: [{ slot: "item.actions", id: "vault.bind-site-groups", order: 90, component: slotBindSiteGroups }],
    views: [
      {
        id: "status", icon: tabIcon("shield"), title: { zh: "保险箱", en: "Vault" }, component: StatusView,
        display: [{ id: "compact", when: { maxWidth: 899 }, component: StatusView }],
      },
      {
        id: "secrets", icon: tabIcon("key-round"), title: { zh: "凭据", en: "Secrets" }, component: SecretsView,
        display: [{ id: "compact", when: { maxWidth: 899 }, component: SecretsView }],
      },
      {
        id: "sets", icon: tabIcon("layers"), title: { zh: "凭据集", en: "Sets" }, component: SetsView,
        display: [{ id: "compact", when: { maxWidth: 899 }, component: SetsView }],
      },
      {
        id: "groups", icon: tabIcon("folder"), title: { zh: "凭据集组", en: "Groups" }, component: GroupsView,
        display: [{ id: "compact", when: { maxWidth: 899 }, component: GroupsView }],
      },
      { id: "config", icon: tabIcon("sliders-horizontal"), title: { zh: "设置", en: "Settings" }, component: ConfigView },
    ],
  });

  module.exports = { name: "dsh-workbench-vault", inject: [], apply: function () {} };
})();
