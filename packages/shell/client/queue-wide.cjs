"use strict";
/**
 * 事件队列宽档壳（兜底）：沿用原页面的健康条 + 指标 + 速览 + 表格。
 *
 * 为什么不把宽档也改成卡流：宽档的多列速览、表格与列语义都在原页面里维护一份；
 * 窄屏要解决的只是「别把 7 列表格硬塞进 390px」。
 */
var QueuePage = require("./event-queue-page.cjs");

function queueWide(props) {
  return props.jsx.jsx(QueuePage.QueueView, {
    jsx: props.jsx, React: props.React, h: props.h, api: props.api, lang: props.lang,
    t: props.t, head: props.head, defaults: props.defaults, display: props.display,
  });
}

module.exports = { queueWide: queueWide };
