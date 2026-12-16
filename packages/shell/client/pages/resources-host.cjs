"use strict";
/**
 * 资源页的路由挂载点：容器只持有「当前页签」，档位由宿主变体表裁决。
 *
 * 为什么页签留在这一层而不是各壳里：四个页签共用一份页签条，切档（旋转、改窗口）
 * 时页签不能跳回「资源」；同时「同步 / 回收站 / 默认打开方式」三页仍是宽档视图，
 * 由壳决定放在主平面的哪个位置，容器不参与版式。
 *
 * 这一层单独成文件而不是塞进 resources/page.cjs：`host-variants.cjs` 需要一个
 * 纯宽档渲染器当兜底 `component`，如果那个文件反过来 require 变体表就成环了。
 */
var React = require("react");

var HostVariants = require("../host/host-variants.cjs");

function ResourcesHost(props) {
  var h = typeof props.h === "function" ? props.h : React.createElement;
  var tabState = React.useState("files");
  var tab = tabState[0];
  var setTab = tabState[1];
  return h(HostVariants.PageHost, {
    h: h,
    pageId: "resources",
    display: props.display,
    props: Object.assign({}, props, {
      h: h,
      React: props.React || React,
      tab: tab,
      // 壳只读 tab、调 setTab；不把 setTab 命名成 onTab，避免和数据页的约定混淆。
      setTab: function (next) { if (next) setTab(next); },
    }),
  });
}

module.exports = { ResourcesHost: ResourcesHost };
