"use strict";
/**
 * 工资记录页 · 窄档壳（≤519px，手机竖屏）。
 *
 * 结构：顶栏一行 + 单列卡片流 + 整屏明细抽屉 + 铺整屏的记账弹层。
 * 窄档不渲染表格；明细一次只做一件事，编辑/删除都在抽屉里完成。
 */
var controller = require("./controller.cjs");
var parts = require("./parts.cjs");
var frame = require("./frame.cjs");
var drawers = require("./drawers.cjs");
var icons = require("../../ui/icons.cjs");

module.exports = function RecordsNarrow(props) {
  var h = props.h;
  var React = props.React;
  var C = require("../../ui/common.cjs");
  var F = require("../../ui/fields.cjs");
  var ctrl = controller.useRecords(React, props);
  var state = ctrl.state;
  var actions = ctrl.actions;

  var drawer = drawers.createDrawers(h, C, F, ctrl.panels, {
    state: state,
    actions: actions,
    yearOptions: ctrl.yearOptions,
    detailKind: "full",
    lang: props.lang,
  });

  var toolbar = parts.topbar(h, C, {
    title: "工资记录",
    yearLabel: state.filter.year ? state.filter.year + " 年" : "全部年份",
    onYear: drawer.openYearPanel,
    onMore: drawer.openMorePanel,
  });

  var body;
  if (state.list.loading) body = parts.skeleton(h);
  else if (state.list.error) body = parts.errorBlock(h, C, state.list.error, actions.loadList);
  else if (!ctrl.items.length) {
    body = parts.emptyBlock(h, C, icons, {
      hasFilter: ctrl.hasFilter,
      onClear: function () { actions.setFilter({ year: "", cycle: "", employmentType: "" }); },
      onCreate: actions.openCreate,
    });
  } else {
    body = parts.cards(h, C, F, {
      groups: ctrl.groups,
      periods: ctrl.periods,
      onOpen: drawer.openDetailPanel,
    });
  }

  return frame.frame(h, React, C, F, {
    ctrl: ctrl,
    props: props,
    toolbar: toolbar,
    body: body,
    shellClass: "wbsal-shell-narrow",
    sheetForm: true,
    chips: true,
  });
};
