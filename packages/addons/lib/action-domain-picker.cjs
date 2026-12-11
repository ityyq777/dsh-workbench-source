"use strict";
// 共享 Action 页的域选择器：宿主「Action 权限」页左侧的域清单，原生复选框逐域勾选，
// 另有「全选」一次勾/清全部域。只负责展示与勾选状态；取数、过滤、来源修改都留在
// action-schema-view.cjs，插件页固定单域不渲染它。
// 原生 checkbox 是硬要求：用户明确不接受自绘开关，键盘焦点与读屏语义都靠它。
var React = require("react");
var h = React.createElement;

var COPY = {
  zh: {
    title: "域",
    selectAll: "全选",
    count: function (picked, total) { return "已选 " + picked + " / " + total; },
    empty: "没有可选的域",
  },
  en: {
    title: "Domains",
    selectAll: "Select all",
    count: function (picked, total) { return picked + " / " + total + " selected"; },
    empty: "No domain available",
  },
};

/**
 * 生成域选择器组件。P 是页面前缀（与 action-schema-style.cjs 用同一套类名）。
 * props: { domains: [{ id, title, actionCount }], picked: [id], onChange(nextIds), lang }
 */
module.exports = function createDomainPicker(P) {
  return function DomainPicker(props) {
    var t = COPY[props.lang === "en" ? "en" : "zh"];
    var domains = Array.isArray(props.domains) ? props.domains : [];
    var picked = Array.isArray(props.picked) ? props.picked : [];
    var allPicked = domains.length > 0 && domains.every(function (d) { return picked.indexOf(d.id) >= 0; });
    // 窄档把整张清单收进一行摘要按钮：首屏先回答「已选几个域」，点一下就地展开，
    // 切换域不必滚回页面顶部；宽档这个按钮被 CSS 隐藏，清单照旧常显。
    var foldState = React.useState(false); var open = foldState[0]; var setOpen = foldState[1];
    var summary = t.count(picked.length, domains.length);

    function emit(next) {
      if (typeof props.onChange === "function") props.onChange(next);
    }

    return h("aside", { className: P + "-domains", "data-domain-picker": "1", "data-collapsed": open ? "0" : "1" },
      h("button", {
        type: "button",
        className: P + "-domains-toggle",
        "aria-expanded": open,
        "data-domain-toggle": "1",
        onClick: function () { setOpen(!open); },
      },
        h("span", { className: P + "-domains-toggle-text" }, t.title + " · " + summary),
        h("span", { className: P + "-domains-caret", "aria-hidden": "true" }, open ? "\u25be" : "\u25b8")),
      h("div", { className: P + "-domains-body" },
        h("div", { className: P + "-domains-head" },
          h("strong", { className: P + "-domains-title" }, t.title),
          h("span", { className: P + "-none" }, summary)),
        domains.length
          ? h("label", { className: P + "-domain " + P + "-domain-all" },
            h("input", {
              type: "checkbox",
              checked: allPicked,
              "data-domain-all": "1",
              "aria-label": t.selectAll,
              onChange: function () { emit(allPicked ? [] : domains.map(function (d) { return d.id; })); },
            }),
            h("span", { className: P + "-domain-name" }, t.selectAll))
          : h("div", { className: P + "-none" }, t.empty),
        domains.map(function (d) {
          return h("label", { className: P + "-domain", key: d.id, title: d.id },
            h("input", {
              type: "checkbox",
              checked: picked.indexOf(d.id) >= 0,
              "data-domain": d.id,
              onChange: function () {
                emit(picked.indexOf(d.id) >= 0
                  ? picked.filter(function (id) { return id !== d.id; })
                  : picked.concat([d.id]));
              },
            }),
            h("span", { className: P + "-domain-name" }, d.title || d.id),
            typeof d.actionCount === "number"
              ? h("span", { className: P + "-domain-count" }, String(d.actionCount))
              : null);
        })));
  };
};
