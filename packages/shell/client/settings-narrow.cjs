"use strict";
/**
 * 设置页 · 窄档（≤519）：三组折叠目录 + 整屏子页。
 *
 * 主平面只做入口：真正要改的配置项在 push 上来的整屏面板里（kind:"full"），
 * 这样一行目录不会把开关、输入框、方案条全塞进 400px 宽，也不会出现「半屏表单 + 半屏目录」。
 */
var PM = require("../../addons/lib/panel-host.cjs");
var HP = require("./home-parts.cjs");
var SM = require("./settings-model.cjs");
var SP = require("./settings-parts.cjs");

function settingsNarrow(props) {
  var jsx = props.jsx;
  var React = props.React;
  var h = props.h || React.createElement;
  var t = props.t;
  var lang = props.lang || "zh";

  var model = SM.useSettingsModel({ jsx: jsx, React: React, api: props.api, t: t, lang: lang, addons: props.addons });
  var domains = model.entries.filter(function (entry) { return !entry.host; });
  var hostEntry = model.entries.filter(function (entry) { return entry.host; });

  var backupEntry = { key: "backup", label: t("config_backup_entry"), hint: t("config_backup_entry_hint") };
  var groups = [
    { key: "backup", title: t("config_backup_group"), entries: [backupEntry] },
    { key: "plugins", title: t("config_plugins_group"), entries: domains },
    { key: "host", title: t("config_host"), entries: hostEntry },
  ];

  function onOpen(entry) {
    if (entry.key === "backup") { model.openBackup("export"); return; }
    model.openDomain(entry);
  }

  var body;
  if (model.error && !model.entries.length) {
    body = jsx.jsxs("div", { className: "wbh-pad", children: [
      jsx.jsx("div", { className: "wbh-note", role: "alert", children: model.error }),
      jsx.jsx("button", { type: "button", className: "wbh-btn", onClick: model.reload, children: t("plugins_retry") }),
    ] });
  } else {
    body = jsx.jsxs(React.Fragment, { children: [
      SP.directory(jsx, React, groups, { onOpen: onOpen, defaultOpen: "first" }),
      domains.length ? null : jsx.jsxs("div", { className: "wbh-empty-note", children: [
        jsx.jsx("div", { className: "wbh-set-row-title", children: t("config_empty_title") }),
        jsx.jsx("div", { className: "wbh-hint", children: t("config_empty_desc") }),
        jsx.jsx("button", {
          type: "button", className: "wbh-btn", onClick: function () { if (props.go) props.go("addons"); },
          children: t("tab_addons"),
        }),
      ] }),
    ] });
  }

  return jsx.jsxs("div", {
    className: "wb-root wbh-page wbh-settings",
    "data-wb-variant": props.variant,
    children: [
      HP.topBar(h, {
        title: t("tab_config"), subtitle: t("config_desc"), lang: lang,
        // 窄档顶栏四槽的第一槽：宿主页没有关闭面板的 layout API，退出路径就是回首页。
        onBack: props.go ? function () { props.go("home"); } : null,
        backLabel: t("back_home"),
        actions: [{
          key: "backup", label: t("config_backup_entry"), icon: "download", primary: true,
          onPress: function () { model.openBackup("export"); },
        }],
      }),
      jsx.jsx("div", { className: "wbh-main", children: body }),
      h(PM.PanelHost, { h: h, React: React, store: model.store }),
    ],
  });
}

module.exports = { settingsNarrow: settingsNarrow };
