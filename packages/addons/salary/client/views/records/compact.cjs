"use strict";
/**
 * 工资记录页 · 紧凑档壳（520–759px，窄面板与小平板）。
 *
 * 与窄档同一套「一年一台账」：顶栏 + 年度汇总 + 发薪月分节的条目列表，
 * 差别只在密度与底条位置——年度汇总排成一行（实发 / 应发 / 代扣），
 * 「记一笔」条跟在内容流末而不是贴视口底。壳只读 props.variant 与 display 字段。
 */
var controller = require("./controller.cjs");
var parts = require("./parts.cjs");
var frame = require("./frame.cjs");
var drawers = require("./drawers.cjs");
var icons = require("../../ui/icons.cjs");

module.exports = function RecordsCompact(props) {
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
  });

  var toolbar = h("div", { className: "wbsal-v2-head" },
    parts.v2Topbar(h, C, {
      title: "工资记录",
      yearLabel: state.filter.year ? state.filter.year + " 年" : "全部年份",
      onYear: drawer.openYearPanel,
      onFilter: actions.openFilters,
      filterOpen: state.filterOpen,
      filterCount: ctrl.activeFilters.length,
    }),
    parts.paySummary(h, C, F, { summary: ctrl.paySum, scope: ctrl.payScope, inline: true }));

  var body;
  if (state.list.loading) body = parts.skeleton(h);
  else if (state.list.error) body = parts.errorBlock(h, C, state.list.error, actions.loadList);
  else if (!ctrl.items.length) {
    body = parts.emptyBlock(h, C, icons, {
      hasFilter: ctrl.hasFilter,
      onClear: function () { actions.setFilter({ year: "", cycle: "", employmentType: "", from: "", to: "" }); },
      onCreate: actions.openCreate,
    });
  } else {
    body = parts.payList(h, C, F, {
      months: ctrl.payGroups,
      multiYear: ctrl.multiYear,
      lang: props.lang,
      openId: state.openId,
      savingId: ctrl.savingId,
      confirmId: state.confirmId,
      onToggle: actions.toggleOpen,
      onEdit: actions.openEdit,
      onRemove: actions.remove,
      onConfirm: actions.setConfirm,
      onCancelConfirm: function () { actions.setConfirm(""); },
      onAmount: function (id, raw) { actions.inlineAmount(id, raw, props.lang); },
    });
  }

  var bottom = parts.quickAdd(h, React, C, F, {
    flow: "inline",
    lang: props.lang,
    amount: ctrl.quick.amount,
    cycle: ctrl.quick.cycle,
    saving: ctrl.savingQuick,
    onDraft: function (raw) { actions.setQuick({ amount: raw }); },
    onCycle: function (cycle) { actions.setQuick({ cycle: cycle }); },
    onSubmit: function () { actions.submitQuick(props.lang); },
  });

  return frame.frame(h, React, C, F, {
    ctrl: ctrl,
    props: props,
    toolbar: toolbar,
    body: body,
    shellClass: "wbsal-shell-compact",
    sheetForm: true,
    lang: props.lang,
    bottomBar: bottom,
    placeBottom: "inline",
  });
};
