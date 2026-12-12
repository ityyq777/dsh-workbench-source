"use strict";
/**
 * 设置页窄档的展示件：折叠目录、目录行、业务域子页内容。
 *
 * 目录行「整行可点，badge 与箭头不单独响应」：整行是一个 button，箭头与徽标都只是
 * 内部装饰（aria-hidden），不给它们各自的点击区，避免窄屏误触到「看起来像链接的箭头」。
 */
var SF = require("../../../../addons/lib/section-fold.cjs");
var DomainsMod = require("../../host/host-config-domains.cjs");

var COPY = DomainsMod.COPY;

/** 目录里的一条（宿主 / 业务域 / 备份入口）：整行 button，主文案 + 副文案 + 徽标 + 箭头。 */
function row(jsx, entry, onOpen) {
  return jsx.jsxs("button", {
    type: "button",
    className: "wbh-set-row",
    "data-set-key": entry.key,
    onClick: function () { onOpen(entry); },
    children: [
      jsx.jsxs("span", { className: "wbh-set-row-main", children: [
        jsx.jsx("span", { className: "wbh-set-row-title", children: entry.label }),
        entry.hint ? jsx.jsx("span", { className: "wbh-set-row-sub", children: entry.hint }) : null,
        entry.meta ? jsx.jsx("span", { className: "wbh-set-row-meta", children: entry.meta }) : null,
      ] }),
      entry.badge ? jsx.jsx("span", { className: "wbh-badge", "aria-hidden": "true", children: String(entry.badge) }) : null,
      jsx.jsx("span", { className: "wbh-set-arrow", "aria-hidden": "true", children: "›" }),
    ],
  });
}

/**
 * 配置面板里的内容外框（`.wbh-panel-pane`）。
 *
 * 窄档与紧凑档把配置页 push 成整屏面板，而面板内容区（`.wbpanel-content`）只负责滚动与
 * 纵向 flex，不给水平内边距——它是所有面板共用的，目录树、选择器都靠自己的行内边距排布。
 * 配置面板的内容根（`.wbh-domain-pane-body` 或业务域面板）本身不带卡片内边距，于是分组
 * 卡片直接贴着屏幕边缘，390 宽下左右只有卡片的描边。
 *
 * 所以把内边距放在这个只给配置面板用的外框上：面板开的时候由它给 12px，折叠面板关掉
 * 也不影响别处；底部一并带上安全区，避免最后一行被手势条压住。
 */
function paneBody(jsx, children) {
  return jsx.jsx("div", { className: "wbh-panel-pane", children: children });
}

/**
 * 折叠目录。groups 由壳按档位决定（窄档三组、紧凑档两组、pad 不用它），
 * 折叠状态记在 localStorage 前缀 wb-fold:config:*，与首页/数据页同一套外壳。
 */
function directory(jsx, React, groups, opts) {
  var fold = SF.createSectionFold(React);
  var onOpen = opts.onOpen;
  // 子节点必须走 props.children：jsx-runtime 第三参是 key，写那儿会把整个目录吞掉。
  return jsx.jsx("div", { className: "wbh-set-dir", children: groups.map(function (group, index) {
    return jsx.jsx(fold.SectionFold, {
      key: group.key,
      id: group.key,
      title: group.title,
      count: group.entries.length,
      storageKey: "config",
      strategy: "never",
      defaultOpen: opts.defaultOpen === "first" ? index === 0 : true,
      react: React,
      children: jsx.jsx("div", {
        className: "wbh-set-list",
        children: group.entries.map(function (entry) { return row(jsx, entry, onOpen); }),
      }),
    });
  }) });
}

/**
 * 业务域子页内容：按域取一次快照（无预检，进面板才加载），保存/恢复默认/方案动作走
 * wb.configCenter*，与宽档右栏完全同一套接口与共享控件。
 */
function DomainPaneView(props) {
  var React = props.React;
  var jsx = props.jsx;
  var lang = props.lang || "zh";
  var copy = COPY[lang === "en" ? "en" : "zh"];
  var st = React.useState({ data: null, busy: false, toast: "" });
  var state = st[0], setState = st[1];

  function load() {
    props.call("wb.configCenterGet", { domain: props.domain })
      .then(function (reply) {
        var body = reply && reply.result !== undefined ? reply.result : reply;
        setState(function (prev) { return Object.assign({}, prev, { data: body }); });
      })
      .catch(function (e) {
        setState(function (prev) { return Object.assign({}, prev, { data: { error: String(e.message || e) } }); });
      });
  }
  React.useEffect(function () { load(); }, [props.domain]);

  function mutate(action, args) {
    setState(function (prev) { return Object.assign({}, prev, { busy: true }); });
    return props.call(action, Object.assign({ domain: props.domain }, args))
      .then(function (reply) {
        var body = reply && reply.result !== undefined ? reply.result : reply;
        setState(function (prev) { return Object.assign({}, prev, { data: body, busy: false, toast: copy.saved }); });
      })
      .catch(function (e) {
        setState(function (prev) { return Object.assign({}, prev, { busy: false, toast: String(e.message || e) }); });
      });
  }

  var pane = DomainsMod.domainPane({
    t: copy,
    lang: lang,
    busy: state.busy,
    data: state.data,
    resetDefault: copy.save,
    schemeNone: copy.schemeDefault,
    schemeDefaultHint: "",
    schemeSyncedHint: "",
    schemeConfirmDelete: "",
    schemeFromDefault: "",
    onSave: function (key, value) {
      var values = {};
      values[key] = value;
      return mutate("wb.configCenterSet", { values: values });
    },
    onReset: function (key) { return mutate("wb.configCenterReset", { keys: [key] }); },
    onScheme: function (verb, args) { return mutate("wb.configCenterScheme" + verb, args); },
  });

  return jsx.jsxs("div", { className: "wbh-settings-pane", children: [
    pane,
    state.toast ? jsx.jsx("div", { className: "wbh-note", role: "status", children: state.toast }) : null,
  ] });
}

/**
 * 窄档与紧凑档顶栏的主按钮：备份与导入。
 *
 * 目录里不再放同一入口（那会多占一组高度且重复），所以这个按钮是这两档唯一入口；
 * 抽出来是为了让「唯一入口」这件事在测试里可断言，而不是靠读源码字符串。
 */
function topActions(t, onBackup) {
  return [{ key: "backup", label: t("config_backup_entry"), icon: "download", primary: true, onPress: onBackup }];
}

module.exports = {
  directory: directory,
  row: row,
  paneBody: paneBody,
  topActions: topActions,
  DomainPaneView: DomainPaneView,
};
