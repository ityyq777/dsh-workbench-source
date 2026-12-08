"use strict";
/**
 * 工资记录页 · 中档壳（760–899px，平板竖屏与半宽分屏）。
 *
 * 与宽档的区别是结构：表格砍到六列（社保公积金、个税两列不出现），详情固定两列排列。
 * 工具条与弹窗沿用共用部件；这里不读宽度，命中哪一档由宿主按变体裁决。
 */
var DS = require("../../../../lib/dropdown-select.cjs");
var controller = require("./controller.cjs");
var parts = require("./parts.cjs");
var frame = require("./frame.cjs");
var icons = require("../../ui/icons.cjs");

module.exports = function RecordsMid(props) {
  var h = props.h;
  var React = props.React;
  var C = require("../../ui/common.cjs");
  var F = require("../../ui/fields.cjs");
  var ctrl = controller.useRecords(React, props);
  var state = ctrl.state;
  var actions = ctrl.actions;

  var toolbar = parts.wideToolbar(h, C, F, DS, {
    filter: state.filter,
    yearOptions: ctrl.yearOptions,
    total: ctrl.total,
    onFilter: actions.setFilter,
    onCreate: actions.openCreate,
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
      columns: "mid",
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
    shellClass: "wbsal-shell-mid",
  });
};
