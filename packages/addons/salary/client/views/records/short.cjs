"use strict";
/**
 * 工资记录页 · 矮档壳（高度 ≤560px，手机横屏 844×390 与矮窗 1280×520）。
 *
 * 宽度够但高度不够：仍用表格（横向信息更省纵向空间），砍到五列并压紧行高；
 * 一行顶栏替代完整工具条，其余收进底部抽屉。这里不读高度，命中由宿主按 maxHeight 裁决。
 */
var controller = require("./controller.cjs");
var parts = require("./parts.cjs");
var frame = require("./frame.cjs");
var drawers = require("./drawers.cjs");
var icons = require("../../ui/icons.cjs");

module.exports = function RecordsShort(props) {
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
    detailKind: "bottom",
    lang: props.lang,
    detailClass: "wbsal-detail-2",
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
    body = parts.table(h, C, F, Object.assign({
      columns: "short",
      groups: ctrl.groups,
      periods: ctrl.periods,
      openId: state.openId,
      onToggle: actions.toggleOpen,
    }, controller.detailOptions(ctrl, props.lang, { detailClass: "wbsal-detail-2" })));
  }

  return frame.frame(h, React, C, F, {
    ctrl: ctrl,
    props: props,
    toolbar: toolbar,
    body: body,
    shellClass: "wbsal-shell-short",
    sheetForm: true,
  });
};
