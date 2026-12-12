"use strict";
/**
 * 事件队列页的入口：先起状态容器，再按屏宽裁决到某一档壳。
 *
 * 为什么把 useQueue 放在 PageHost 外面而不是每档壳里：四档共用「当前页签、筛选、
 * 页码、自动刷新、抽屉栈」。状态在壳里的话，换形态会重新取数、丢掉刚勾的筛选，
 * 也会同时打四份请求。宽档壳继续渲染原页面（它自带旧状态），这里多取的一份总览
 * 只用于卡片壳，不会写任何数据。
 */
var React = require("react");
var Queue = require("./queue-controller.cjs");
var HostVariants = require("../../host/host-variants.cjs");

function QueueHost(props) {
  var q = Queue.useQueue(Object.assign({}, props, { h: props.h || React.createElement }));
  return React.createElement(HostVariants.PageHost, {
    h: React.createElement,
    pageId: "queue",
    display: props.display,
    props: Object.assign({}, props, { h: React.createElement, q: q }),
  });
}

module.exports = { QueueHost: QueueHost };
