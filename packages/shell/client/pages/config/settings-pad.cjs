"use strict";
/**
 * 设置页 · pad 档（≤899）：顶栏下横滑目录 + 单栏详情，不回到双栏。
 *
 * 为什么这一档要内联而不是 push：pad 宽度已经能同时看到目录与一组配置项，横滑目录贴顶
 * 常驻，点一下就在下方换内容，比"进整屏再返回"少两次跳转；但两栏在这个宽度会把输入框
 * 压到 260px 以下，所以详情仍然只有一栏。
 *
 * 选中项是这一档独有的形态状态（窄/紧凑档没有"同时可见的目录"），所以留在壳里，
 * 不进 settings-model —— 它换档即失效，没有共享意义。
 */
var SS = require("../../../../addons/lib/scroll-strip.cjs");
var PM = require("../../../../addons/lib/panel-host.cjs");
var HostPages = require("../../host/host-pages.cjs");
var HP = require("../home/home-parts.cjs");
var SM = require("./settings-model.cjs");
var SP = require("./settings-parts.cjs");

function settingsPad(props) {
  var jsx = props.jsx;
  var React = props.React;
  var h = props.h || React.createElement;
  var t = props.t;
  var lang = props.lang || "zh";

  var model = SM.useSettingsModel({ jsx: jsx, React: React, api: props.api, t: t, lang: lang, addons: props.addons, onHostValues: props.onHostValues });
  var sel = React.useState(model.entries.length ? model.entries[0].key : "");
  var selected = sel[0], setSelected = sel[1];

  var items = model.entries.map(function (entry) {
    return {
      key: entry.key,
      label: entry.label,
      active: entry.key === selected,
      onClick: function () { setSelected(entry.key); },
    };
  });

  var current = model.entries.filter(function (entry) { return entry.key === selected; })[0] || model.entries[0] || null;
  var detail;
  if (!current) {
    detail = jsx.jsxs("div", { className: "wbh-empty-note", children: [
      jsx.jsx("div", { className: "wbh-set-row-title", children: t("config_empty_title") }),
      jsx.jsx("div", { className: "wbh-hint", children: t("config_empty_desc") }),
    ] });
  } else if (current.host) {
    detail = jsx.jsx("div", { className: "wbh-settings-pane", children: HostPages.hostConfigPane(model.deps, model.hostView) });
  } else {
    // 每个域一个独立实例：切走再切回要重新取快照，不能复用同一个组件里的旧 state。
    detail = jsx.jsx(SP.DomainPaneView, {
      key: current.key, React: React, jsx: jsx, t: t, lang: lang,
      domain: current.key, call: model.call,
    });
  }

  return jsx.jsxs("div", {
    className: "wb-root wbh-page wbh-settings wbh-settings-pad",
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
      SS.ScrollStrip({
        h: jsx.jsx, React: React, label: t("config_desc"), snap: true, edge: true,
        activeKey: selected, onSelect: function (key) { setSelected(key); },
        groups: [{ key: "config", label: t("tab_config"), items: items }],
      }),
      jsx.jsxs("div", { className: "wbh-main", children: [
        model.error ? jsx.jsx("div", { className: "wbh-note", role: "alert", children: model.error }) : null,
        detail,
      ] }),
      h(PM.PanelHost, { h: h, React: React, store: model.store }),
    ],
  });
}

module.exports = { settingsPad: settingsPad };
