"use strict";
/**
 * 开发者工具主视图：左侧单元导航（可搜索）+ 右侧工作区。
 *
 * 所有单元第一次被选中后常驻挂载（display:none 隐藏），这样切换工具不会丢输入；
 * 单元越多越依赖这一点——不会被卸载重建的编辑器才有「随手切走再切回」的体验。
 */
var React = require("react");
var i18n = require("../ui/i18n.cjs");
var ui = require("../ui/icons.cjs");
var units = require("../units/registry.cjs");

var GROUPS = [
  { id: "json", labelKey: "groupJson" },
  { id: "enc", labelKey: "groupEnc" },
  { id: "crypto", labelKey: "groupCrypto" },
  { id: "time", labelKey: "groupTime" },
];

function findUnit(id) {
  for (var i = 0; i < units.length; i += 1) if (units[i].id === id) return units[i];
  return null;
}

module.exports = function Tools(props) {
  var h = props.h || React.createElement;
  var lang = props.lang === "en" ? "en" : "zh";
  var T = i18n.pick(lang);
  var Icon = ui.Icon;

  var requested = props.viewParams && props.viewParams.unit ? String(props.viewParams.unit) : "";
  var initial = findUnit(requested) ? requested : units[0].id;

  var activeState = React.useState(initial);
  var active = activeState[0], setActive = activeState[1];
  var queryState = React.useState("");
  var query = queryState[0], setQuery = queryState[1];
  var visitedState = React.useState(function () {
    var map = {};
    map[initial] = true;
    return map;
  });
  var visited = visitedState[0], setVisited = visitedState[1];

  var activeUnit = findUnit(active) || units[0];

  function select(id) {
    if (!findUnit(id)) return;
    setActive(id);
    setVisited(function (previous) {
      if (previous[id]) return previous;
      var next = Object.assign({}, previous);
      next[id] = true;
      return next;
    });
  }

  // 深链：宿主传进来的 viewParams.unit 变化时切换（同一单元不重复触发）。
  React.useEffect(
    function () {
      if (requested && findUnit(requested) && requested !== active) select(requested);
    },
    [requested],
  );

  var keyword = query.trim().toLowerCase();
  var filtered = units.filter(function (unit) {
    if (!keyword) return true;
    var title = T[unit.titleKey].toLowerCase();
    var desc = T[unit.descKey].toLowerCase();
    return title.indexOf(keyword) >= 0 || desc.indexOf(keyword) >= 0 || unit.id.indexOf(keyword) >= 0;
  });

  var railGroups = GROUPS.map(function (group) {
    var items = filtered.filter(function (unit) {
      return unit.group === group.id;
    });
    if (!items.length) return null;
    return h(
      "div",
      { key: group.id, className: "wbdt-rail-group-wrap" },
      h("div", { className: "wbdt-rail-group" }, T[group.labelKey]),
      items.map(function (unit) {
        var on = unit.id === active;
        return h(
          "button",
          {
            key: unit.id,
            type: "button",
            className: "wbdt-rail-item" + (on ? " is-on" : ""),
            "aria-current": on ? "true" : undefined,
            title: T[unit.descKey],
            onClick: function () {
              select(unit.id);
            },
          },
          h("span", { className: "wbdt-rail-glyph" }, h(Icon, { name: unit.icon, size: 15 })),
          h(
            "span",
            { className: "wbdt-rail-body" },
            h("span", { className: "wbdt-rail-name" }, T[unit.titleKey]),
            h("span", { className: "wbdt-rail-desc" }, T[unit.descKey]),
          ),
        );
      }),
    );
  });

  var panels = units.map(function (unit) {
    if (!visited[unit.id] && unit.id !== active) return null;
    var Unit = unit.component;
    return h(
      "div",
      {
        key: unit.id,
        className: "wbdt-unit",
        hidden: unit.id !== active,
        "aria-label": T[unit.titleKey],
      },
      h(Unit, { h: h, React: React, lang: lang, active: unit.id === active }),
    );
  });

  return h(
    "div",
    { className: "wbdt-root wb-fill" },
    h(
      "aside",
      { className: "wbdt-rail" },
      h(
        "div",
        { className: "wbdt-rail-head" },
        h("h2", { className: "wbdt-rail-title" }, T.addonTitle),
        h("p", { className: "wbdt-rail-sub" }, T.addonSub),
      ),
      h(
        "div",
        { className: "wbdt-rail-search" },
        h("input", {
          type: "search",
          value: query,
          placeholder: T.search,
          "aria-label": T.search,
          onChange: function (event) {
            setQuery(event.target.value);
          },
        }),
      ),
      h("div", { className: "wbdt-rail-list" }, filtered.length ? railGroups : h("div", { className: "wbdt-rail-empty" }, T.noMatch)),
    ),
    h(
      "main",
      { className: "wbdt-main" },
      h(
        "header",
        { className: "wbdt-main-head" },
        h("h1", { className: "wbdt-main-title" }, T[activeUnit.titleKey]),
        h("span", { className: "wbdt-main-desc" }, T[activeUnit.descKey]),
      ),
      h("div", { className: "wbdt-units" }, panels),
    ),
  );
};
