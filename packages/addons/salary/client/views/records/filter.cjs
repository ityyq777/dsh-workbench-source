"use strict";
/**
 * 记录页筛选面板：底部抽屉（lib/sheet.cjs 的 SheetSurface）+ 两组分段单选。
 * 改动只落本地 draft，点底栏按钮才提交——避免每点一次筛选就发一次请求；
 * 关掉面板不改筛选。宽档工具条上的下拉仍直接改筛选，两条路径共用同一个 setFilters。
 */
var sheet = require("../../../../lib/sheet.cjs");
var F = require("../../ui/fields.cjs");

var CYCLE_OPTIONS = [
  { value: "", label: "全部" },
  { value: "monthly", label: "月结" },
  { value: "daily", label: "日结" },
];

// 用工类型第一项在表单里是「未设置」，筛选这里换成「全部」，其余直接复用字段定义。
var EMPLOYMENT_OPTIONS = [{ value: "", label: "全部" }].concat(
  F.EMPLOYMENT_TYPES.slice(1).map(function (item) { return { value: item.value, label: item.label }; }),
);

function optionRow(h, label, options, value, onPick) {
  return h(
    "div",
    { className: "wbsal-sheet-group" },
    h("div", { className: "wbsal-sheet-label" }, label),
    h(
      "div",
      { className: "wbsal-metric wbsal-metric-wrap", role: "group", "aria-label": label },
      options.map(function (option) {
        return h("button", {
          key: option.value || "all",
          type: "button",
          className: value === option.value ? "on" : "",
          "aria-pressed": value === option.value,
          onClick: function () { onPick(option.value); },
        }, option.label);
      }),
    ),
  );
}

/**
 * 渲染筛选抽屉。
 * ctx: { h, React, C, open, draft: {cycle, employmentType}, changed, total,
 *        setDraft, onClose, onApply }
 */
function renderFilterSheet(ctx) {
  if (!ctx.open) return null;
  var h = ctx.h;
  var C = ctx.C;
  var draft = ctx.draft;
  var applyText = ctx.changed ? "应用筛选" : "看 " + ctx.total + " 笔";
  return h(
    "div",
    {
      className: "wbsal-sheet-mask",
      // 点遮罩空白处关闭；抽屉内部的按下事件不会冒泡到同一点（target 不同）。
      onMouseDown: function (event) {
        if (event.target === event.currentTarget) ctx.onClose();
      },
    },
    h(
      sheet.SheetSurface,
      {
        h: h,
        React: ctx.React,
        title: "筛选",
        onClose: ctx.onClose,
        footer: h(
          "div",
          { className: "wbsal-sheet-foot" },
          h(C.Btn, {
            h: h,
            onClick: function () { ctx.setDraft({ cycle: "", employmentType: "" }); },
          }, "清空"),
          h(C.Btn, { h: h, kind: "primary", onClick: ctx.onApply }, applyText),
        ),
      },
      optionRow(h, "结算方式", CYCLE_OPTIONS, draft.cycle, function (value) {
        // 用函数式更新：同一帧内连点两个分组时，闭包里的 draft 是旧值，
        // 直接合并会互相覆盖。
        ctx.setDraft(function (prev) { return Object.assign({}, prev, { cycle: value }); });
      }),
      optionRow(h, "用工类型", EMPLOYMENT_OPTIONS, draft.employmentType, function (value) {
        ctx.setDraft(function (prev) { return Object.assign({}, prev, { employmentType: value }); });
      }),
      h("p", { className: "wbsal-sheet-note" }, "年度在工具条上常驻，这里不再重复。"),
    ),
  );
}

module.exports = { renderFilterSheet: renderFilterSheet, CYCLE_OPTIONS: CYCLE_OPTIONS, EMPLOYMENT_OPTIONS: EMPLOYMENT_OPTIONS };
