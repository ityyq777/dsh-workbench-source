"use strict";
/**
 * 设置页 · 紧凑档（≤759）：两组目录（通用 / 插件设置），行更矮、不重复副标题。
 *
 * 与窄档的差别只有信息密度：这一档高度够放下两行文字，但宽度仍不足以摆宽档的双栏，
 * 所以依旧是「目录 → 整屏子页」，只是分组更少、组头带条目数、默认全部展开。
 */
var PM = require("../../addons/lib/panel-host.cjs");
var HP = require("./home-parts.cjs");
var SM = require("./settings-model.cjs");
var SP = require("./settings-parts.cjs");

function settingsCompact(props) {
  var jsx = props.jsx;
  var React = props.React;
  var h = props.h || React.createElement;
  var t = props.t;
  var lang = props.lang || "zh";

  var model = SM.useSettingsModel({ jsx: jsx, React: React, api: props.api, t: t, lang: lang, addons: props.addons });
  var domains = model.entries.filter(function (entry) { return !entry.host; });
  var hostEntry = model.entries.filter(function (entry) { return entry.host; });

  // 紧凑档不再给每行写 hint（宽度换给标题），备份入口并进「通用」组，省掉一个只有一行的折叠组。
  function slim(entry) { return { key: entry.key, label: entry.label, meta: entry.meta, badge: entry.badge }; }
  var common = hostEntry.map(slim);
  common.push({ key: "backup", label: t("config_backup_entry"), meta: t("config_backup_entry_hint") });

  var groups = [
    { key: "common", title: t("config_backup_group"), entries: common },
    { key: "plugins", title: t("config_plugins_group"), entries: domains.map(slim) },
  ];

  function onOpen(entry) {
    if (entry.key === "backup") { model.openBackup("export"); return; }
    model.openDomain(entry);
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
      jsx.jsxs("div", { className: "wbh-main", children: [
        model.error ? jsx.jsx("div", { className: "wbh-note", role: "alert", children: model.error }) : null,
        SP.directory(jsx, React, groups, { onOpen: onOpen, defaultOpen: "all" }),
        domains.length ? null : jsx.jsxs("div", { className: "wbh-empty-note", children: [
          jsx.jsx("div", { className: "wbh-set-row-title", children: t("config_empty_title") }),
          jsx.jsx("div", { className: "wbh-hint", children: t("config_empty_desc") }),
          jsx.jsx("button", {
            type: "button", className: "wbh-btn", onClick: function () { if (props.go) props.go("addons"); },
            children: t("tab_addons"),
          }),
        ] }),
      ] }),
      h(PM.PanelHost, { h: h, React: React, store: model.store }),
    ],
  });
}

module.exports = { settingsCompact: settingsCompact };
