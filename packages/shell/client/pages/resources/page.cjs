"use strict";
/**
 * 宿主「资源」页：文件树与字节同步都是宿主内置能力（与事件队列、自动化同类），
 * 不再是子插件视图。页内两个页签共用同一份状态容器，宽窄两档只换渲染外壳。
 */
var React = require("react");
var h = React.createElement;
var CSS = require("./styles.cjs").CSS;
var Wide = require("./wide.cjs").Wide;
var Narrow = require("./narrow.cjs").Narrow;
var Health = require("./health.cjs").Health;

var injected = false;
function ensureStyle() {
  if (injected) return;
  injected = true;
  require("../../../../addons/lib/inject-styles.cjs")({ id: "wb-host-resources-style", css: CSS });
}

function ResourcesPage(props) {
  ensureStyle();
  var display = props.display || {};
  var wide = Number(display.width) >= 760;
  var tabState = React.useState("files");
  var tab = tabState[0];
  var setTab = tabState[1];
  var Body = tab === "health" ? Health : wide ? Wide : Narrow;
  return h(
    "div",
    { className: "wbr-host" },
    props.head ? props.head("资源", "本机对象库；字节按需下载，元数据随账号同步") : null,
    h(
      "div",
      { className: "wbr-tabs", role: "tablist" },
      h("button", { type: "button", role: "tab", className: "wbr-tab" + (tab === "files" ? " is-active" : ""), onClick: function () { setTab("files"); } }, "资源"),
      h("button", { type: "button", role: "tab", className: "wbr-tab" + (tab === "health" ? " is-active" : ""), onClick: function () { setTab("health"); } }, "同步"),
    ),
    h(Body, { api: props.api }),
  );
}

module.exports = { ResourcesPage: ResourcesPage };
