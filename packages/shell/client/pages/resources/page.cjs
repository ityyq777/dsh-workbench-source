"use strict";
/**
 * 宿主「资源」页：文件树与字节同步都是宿主内置能力（与事件队列、自动化同类），
 * 不再是子插件视图。页内两个页签共用宿主页签样式，内容槽自己管滚动。
 */
var React = require("react");
var h = React.createElement;
var CSS = require("./styles.cjs").CSS;
var FilesView = require("./wide.cjs").FilesView;
var SyncView = require("./sync.cjs").SyncView;

var injected = false;
function ensureStyle() {
  if (injected) return;
  injected = true;
  require("../../../../addons/lib/inject-styles.cjs")({ id: "wb-host-resources-style", css: CSS });
}

var TABS = [
  { key: "files", label: "资源" },
  { key: "sync", label: "同步" },
];

function ResourcesPage(props) {
  ensureStyle();
  var tabState = React.useState("files");
  var tab = tabState[0];
  var setTab = tabState[1];
  var Body = tab === "sync" ? SyncView : FilesView;
  // 宿主把内建页直接挂进 DSH 主内容槽（0.3.0 起不再有 .wb-immersive 外壳），
  // 主题 token 定义在 .wb-root 上，页面必须自己带上这一层，否则 --wb-* 全部取不到。
  return h(
    "div",
    { className: "wb-root wbrs-page" },
    props.head ? props.head("资源", "本机对象库；元数据随账号同步，字节按需下载") : null,
    h(
      "div",
      { className: "wb-tabs", role: "tablist" },
      TABS.map(function (item) {
        var on = tab === item.key;
        return h(
          "button",
          {
            key: item.key,
            type: "button",
            role: "tab",
            "aria-selected": on,
            className: "wb-tab" + (on ? " on" : ""),
            onClick: function () {
              setTab(item.key);
            },
          },
          item.label,
        );
      }),
    ),
    h(Body, { api: props.api, lang: props.lang, onNavigate: setTab, onSwitchTab: setTab }),
  );
}

module.exports = { ResourcesPage: ResourcesPage, TABS: TABS };
