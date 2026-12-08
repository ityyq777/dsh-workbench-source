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
  // 视图 props 整体透传，不再手工挑字段：宿主下发的 display/density/variant 是窄档判断的唯一依据，
  // 旧的白名单只捞 api/lang/h/React/title/Slot/viewParams，把 display 吃掉，于是手机与窄容器下
  // isCompact() 首行 `if (!display) return false` 恒为宽档，588 行窄档逻辑在生产里从不生效。
  // 共享助手只覆盖 h/React/title/lang/Slot（Slot 是宿主插槽落点，见 views/slot-back-to-message.cjs），
  // 其余字段原样转发给视图。
  var withProps = require("../../lib/view-props.cjs")(h, React, host.Slot);
  // 邮件数据视图统一过保险箱门禁：锁定期间不挂载视图，切页与轮询都拿不到任何邮件字段。
  var C = require("./ui/common.cjs"); var Gate = require("./ui/lock-gate.cjs");
  function gated(Inner, title) { return Gate.gate(withProps(Inner, title), h, React, C); }
  // 样式模块可能返回数组，交给共享注入器规范化，避免逗号拼接成非法 CSS。
  require("../../lib/inject-styles.cjs")({ id: "wb-mail-style", css: CSS, addon: "wb-addon-mail" });
  // 贡献声明写在 registerAddon 里：卸载邮件时宿主按 addonId 一起撤销。
  // 「原邮件」回链由邮件自己提供——任务只给描述原文，不解析任何来源标记。
  var slotBackToMessage = require("./views/slot-back-to-message.cjs")({ React: React, h: h, C: C, Icon: Icon });
  host.registerAddon({ id: "wb-addon-mail", version: __ADDON_VERSION__,
    icon: GLYPHS["mail"],
    slots: [{ slot: "item.actions", id: "mail.back-to-message", order: 100, component: slotBackToMessage }],
    views: [
    { id: "messages", icon: tab("mail"), title: { zh: "邮件", en: "Messages" }, component: gated(require("./views/messages.cjs"), "邮件") },
    { id: "compose", icon: tab("send"), title: { zh: "写信", en: "Compose" }, component: gated(require("./views/compose.cjs"), "写信") },
    { id: "accounts", icon: tab("users"), title: { zh: "账户", en: "Accounts" }, component: gated(require("./views/accounts.cjs"), "账户") },
  ] });
  module.exports = { name: "dsh-workbench-mail", inject: [], apply: function () {} };
})();
