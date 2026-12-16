"use strict";
/**
 * 宿主「资源」页：文件树、字节同步与回收站都是宿主内置能力（与事件队列、自动化同类），
 * 不再是子插件视图。页内四个页签共用宿主页签样式，内容槽自己管滚动。
 */
var React = require("react");
var h = React.createElement;
var CSS = require("./styles.cjs").CSS;
var FilesView = require("./wide.cjs").FilesView;
var SyncView = require("./sync.cjs").SyncView;
var TrashView = require("./trash.cjs").TrashView;
var OpenPrefsView = require("./openprefs.cjs").OpenPrefsView;

var injected = false;
function ensureStyle() {
  if (injected) return;
  injected = true;
  require("../../../../addons/lib/inject-styles.cjs")({ id: "wb-host-resources-style", css: CSS });
}

var TABS = [
  { key: "files", label: "资源" },
  { key: "sync", label: "同步" },
  { key: "trash", label: "回收站" },
  { key: "openprefs", label: "默认打开方式" },
];

// 页签与视图一一对应：切换页签即挂载目标视图、卸载旧视图，数据每次进入重取，
// 因此从回收站恢复或彻底删除后切回「资源」即可看到最新状态。
var VIEWS = { files: FilesView, sync: SyncView, trash: TrashView, openprefs: OpenPrefsView };

/**
 * 宽档渲染器：宿主页头 + 一行桌面页签 + 当前页签的视图。
 *
 * 窄/紧凑档各有一套壳（`./narrow.cjs`、`./compact.cjs`）：它们自己画顶栏、页签条与贴底条，
 * 也不调用 `props.head()`。三档共用 `pages/resources-host.cjs` 里的页签状态，
 * 换档只换渲染树，页签不重置。
 */
function resourcesWide(props) {
  ensureStyle();
  var tab = TABS.some(function (item) { return item.key === props.tab; }) ? props.tab : "files";
  var setTab = typeof props.setTab === "function" ? props.setTab : function () {};
  var Body = VIEWS[tab] || FilesView;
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

// ResourcesPage 是旧名字（路由曾经直接挂它）：保留导出，语义与宽档渲染器相同，
// 既有的挂载测试与外部脚本不用改。
module.exports = { ResourcesPage: resourcesWide, resourcesWide: resourcesWide, TABS: TABS };
