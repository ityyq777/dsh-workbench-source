"use strict";
var GLYPHS = require("./ui/icons.cjs").ICONS;

(function () {
  var root = typeof window !== "undefined" ? window : null;
  var host = root && root.__WB_HOST__;
  if (!host) { module.exports = { name: "dsh-workbench-mail", inject: [], apply: function () {} }; return; }
  // React 从宿主共享模块表取：构建 external 掉 react，运行时由 factory(require) 解析。
  var React = require("react"); var h = React.createElement; var CSS = require("./ui/styles.cjs");
  var I = { mail: GLYPHS["mail"], send: GLYPHS["send"], users: GLYPHS["users"], list: GLYPHS["list"], sliders: GLYPHS["sliders"] };
  function Icon(p) { var C = I[p.name] || I.mail; return h(C, { size: 14, strokeWidth: 2, className: "wbg-svg" }); }
  function tab(n) { return function () { return h(Icon, { name: n }); }; }
  // 视图 props 整体透传，不再手工挑字段：宿主下发的 display/density/variant 都原样进视图。
  // 窄档形态现在由本文件的 views[].display 声明、宿主 view-outlet 调 resolveVariant 裁决，
  // 命中后把 variant 透传给入口组件；入口只读 props.variant，不再自己量宽度。
  // 旧白名单曾把 display 吃掉，导致组件内的 isCompact(display) 恒为宽档（上一轮已随
  // 共享 view-props 修好），那条兜底路径本轮一并删除——宽度阈值只在声明里出现一次。
  // 共享助手只覆盖 h/React/title/lang/Slot（Slot 是宿主插槽落点，见 views/slot-back-to-message.cjs），
  // 其余字段原样转发给视图。
  var withProps = require("../../lib/view-props.cjs")(h, React, host.Slot);
  // 邮件数据视图统一过保险箱门禁：锁定期间不挂载视图，切页与轮询都拿不到任何邮件字段。
  var C = require("./ui/common.cjs"); var Gate = require("./ui/lock-gate.cjs");
  function gated(Inner, title) { return Gate.gate(withProps(Inner, title), h, React, C); }
  // 入口组件先落成变量，视图与它的形态变体必须指向同一个入口：变体指向窄档壳会拿不到
  // 状态模型（tasks 的窄档白屏事故），所以 component 与 display[].component 是同名变量。
  var MessagesView = gated(require("./views/messages.cjs"), "邮件");
  var ComposeView = gated(require("./views/compose.cjs"), "写信");
  // 样式模块可能返回数组，交给共享注入器规范化，避免逗号拼接成非法 CSS。
  require("../../lib/inject-styles.cjs")({ id: "wb-mail-style", css: CSS, addon: "wb-addon-mail" });
  // 贡献声明写在 registerAddon 里：卸载邮件时宿主按 addonId 一起撤销。
  // 「原邮件」回链由邮件自己提供——任务只给描述原文，不解析任何来源标记。
  var slotBackToMessage = require("./views/slot-back-to-message.cjs")({ React: React, h: h, C: C, Icon: Icon });
  host.registerAddon({ id: "wb-addon-mail", version: __ADDON_VERSION__,
    icon: GLYPHS["mail"],
    slots: [{ slot: "item.actions", id: "mail.back-to-message", order: 100, component: slotBackToMessage }],
    views: [
    // 形态声明：窄于 900 时换一棵树（三栏 → 屏 + 面板栈），阈值只在这里出现一次，
    // 与样式侧 `[data-wb-lt900]` 同档；入口按 props.variant === "compact" 挑壳。
    { id: "messages", icon: tab("mail"), title: { zh: "邮件", en: "Messages" }, component: MessagesView,
      display: [{ id: "compact", when: { maxWidth: 899 }, component: MessagesView }] },
    // 写信窄档把编辑器推成整屏面板、主操作进 footer，同样是结构切换，一并交给变体裁决。
    { id: "compose", icon: tab("send"), title: { zh: "写信", en: "Compose" }, component: ComposeView,
      display: [{ id: "compact", when: { maxWidth: 899 }, component: ComposeView }] },
    { id: "accounts", icon: tab("users"), title: { zh: "账户", en: "Accounts" }, component: gated(require("./views/accounts.cjs"), "账户") },
  ] });
  module.exports = { name: "dsh-workbench-mail", inject: [], apply: function () {} };
})();
