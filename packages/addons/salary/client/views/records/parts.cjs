"use strict";
/**
 * 记录页的档位无关部件：按月分组表格、卡片流、工具条、顶栏、详情内容、空态与骨架。
 *
 * 这些部件不知道自己在哪个尺寸段，也不做任何宽度判断：列数、卡片列数由调用它的形态壳
 * 通过 className 决定。金额列统一右对齐并带 tabular-nums（样式在 ui/styles.cjs），
 * 各档只改像素与列数，不改金额的排版口径。
 */

/** 按月分组并按发薪月倒序；表格与卡片流共用同一份分组结果。 */
function monthGroups(items) {
  var groups = {};
  items.forEach(function (item) {
    var period = String(item.payDate).slice(0, 7);
    (groups[period] = groups[period] || []).push(item);
  });
  return { groups: groups, periods: Object.keys(groups).sort().reverse() };
}

var COLUMNS = {
  full: [
    { key: "payDate", label: "发薪日", className: "left", render: function (h, C, F, item) { return h("span", { className: "wbsal-date" }, h("b", null, String(item.payDate).slice(5)), h("span", null, F.weekday(item.payDate))); } },
    { key: "cycle", label: "结算", className: "left wbsal-c-cycle", render: function (h, C, F, item) { return h("span", null, h(C.Pill, { h: h, kind: item.cycle === "daily" ? "warn" : "ok" }, item.cycle === "daily" ? "日结" : "月结"), h("div", { className: "wbsal-muted" }, item.incomePeriod ? F.monthLabel(item.incomePeriod) : "未归属")); } },
    { key: "employmentType", label: "用工类型", className: "left wbsal-c-emp", render: function (h, C, F, item) { return h(C.Pill, { h: h, kind: item.employmentType === "regular" ? "ok" : item.employmentType === "probation" ? "warn" : "" }, F.employmentLabel(item.employmentType)); } },
    { key: "netPay", label: "实发", className: "wbsal-c-net", render: function (h, C, F, item) { return h("span", { className: "wbsal-net" }, F.money(item.netPay)); } },
    { key: "grossPay", label: "应发", className: "wbsal-opt", render: function (h, C, F, item) { return F.money(item.grossPay); } },
    { key: "social", label: "社保公积金", className: "wbsal-opt hide-md", render: function (h, C, F, item) { return F.money(F.sumValues(item, F.SOCIAL_KEYS)); } },
    { key: "incomeTax", label: "个税", className: "hide-md", render: function (h, C, F, item) { return F.money(item.incomeTax); } },
    { key: "caret", label: "", className: "", render: function (h) { return h("span", { className: "wbsal-caret" }, "›"); } },
  ],
  mid: [
    { key: "payDate", label: "发薪日", className: "left", render: function (h, C, F, item) { return h("span", { className: "wbsal-date" }, h("b", null, String(item.payDate).slice(5)), h("span", null, F.weekday(item.payDate))); } },
    { key: "cycle", label: "结算", className: "left wbsal-c-cycle", render: function (h, C, F, item) { return h("span", null, h(C.Pill, { h: h, kind: item.cycle === "daily" ? "warn" : "ok" }, item.cycle === "daily" ? "日结" : "月结"), h("div", { className: "wbsal-muted" }, item.incomePeriod ? F.monthLabel(item.incomePeriod) : "未归属")); } },
    { key: "employmentType", label: "用工类型", className: "left wbsal-c-emp", render: function (h, C, F, item) { return h(C.Pill, { h: h, kind: item.employmentType === "regular" ? "ok" : item.employmentType === "probation" ? "warn" : "" }, F.employmentLabel(item.employmentType)); } },
    { key: "netPay", label: "实发", className: "wbsal-c-net", render: function (h, C, F, item) { return h("span", { className: "wbsal-net" }, F.money(item.netPay)); } },
    { key: "grossPay", label: "应发", className: "wbsal-opt", render: function (h, C, F, item) { return F.money(item.grossPay); } },
    { key: "caret", label: "", className: "", render: function (h) { return h("span", { className: "wbsal-caret" }, "›"); } },
  ],
  short: [
    { key: "payDate", label: "发薪日", className: "left", render: function (h, C, F, item) { return h("span", { className: "wbsal-date" }, h("b", null, String(item.payDate).slice(5)), h("span", null, F.weekday(item.payDate))); } },
    { key: "netPay", label: "实发", className: "wbsal-c-net", render: function (h, C, F, item) { return h("span", { className: "wbsal-net" }, F.money(item.netPay)); } },
    { key: "grossPay", label: "应发", className: "wbsal-opt", render: function (h, C, F, item) { return F.money(item.grossPay); } },
    { key: "incomeTax", label: "个税", className: "wbsal-opt", render: function (h, C, F, item) { return F.money(item.incomeTax); } },
    { key: "caret", label: "", className: "", render: function (h) { return h("span", { className: "wbsal-caret" }, "›"); } },
  ],
};

/** 表格：列集合由 cols（"full" | "mid" | "short"）决定，行点击展开内联详情。 */
function table(h, C, F, opts) {
  var cols = COLUMNS[opts.columns] || COLUMNS.full;
  return h("div", { className: "wbsal-months" }, opts.periods.map(function (period) {
    var rows = opts.groups[period];
    var sum = rows.reduce(function (acc, item) { return acc + (Number(item.netPay) || 0); }, 0);
    return h("section", { key: period },
      h("div", { className: "wbsal-month" },
        h("div", { className: "wbsal-month-title" },
          h("strong", null, F.monthLabel(period)),
          h("span", null, "发薪月 · " + rows.length + " 笔")),
        h("div", { className: "wbsal-month-total" }, "实发合计", h("b", null, F.money(sum)))),
      h("div", { className: "wbsal-table-wrap" },
        h("table", { className: "wbsal-table" },
          h("thead", null, h("tr", null, cols.map(function (col) {
            return h("th", { key: col.key, className: col.className }, col.label);
          }))),
          h("tbody", null, rows.map(function (item) {
            var expanded = opts.openId === item.id;
            return [
              h("tr", {
                key: item.id,
                className: "wbsal-record-row" + (expanded ? " open" : ""),
                onClick: function () { opts.onToggle(item.id); },
              }, cols.map(function (col) {
                return h("td", { key: col.key, className: col.className }, col.render(h, C, F, item));
              })),
              expanded
                ? h("tr", { key: item.id + "-detail" }, h("td", { className: "wbsal-detail-cell", colSpan: cols.length }, detail(h, C, F, item, opts)))
                : null,
            ];
          })))));
  }));
}

/** 卡片流：窄档一列、紧凑档两列（.wbsal-cards-2），由壳加类名，不在这里量宽度。 */
function cards(h, C, F, opts) {
  return h("div", { className: "wbsal-cards-wrap" + (opts.className ? " " + opts.className : "") }, opts.periods.map(function (period) {
    var rows = opts.groups[period];
    var sum = rows.reduce(function (acc, item) { return acc + (Number(item.netPay) || 0); }, 0);
    return h("section", { key: period, className: "wbsal-card-section" },
      h("div", { className: "wbsal-month" },
        h("div", { className: "wbsal-month-title" },
          h("strong", null, F.monthLabel(period)),
          h("span", null, "发薪月 · " + rows.length + " 笔")),
        h("div", { className: "wbsal-month-total" }, "实发合计", h("b", null, F.money(sum)))),
      h("div", { className: "wbsal-cards" }, rows.map(function (item) {
        return h("button", {
          key: item.id,
          type: "button",
          className: "wbsal-card-item",
          onClick: function () { opts.onOpen(item); },
          "aria-label": item.payDate + " " + F.money(item.netPay) + "，查看明细",
        },
          h("span", { className: "wbsal-card-main" },
            h("span", { className: "wbsal-card-net" }, F.money(item.netPay)),
            h("span", { className: "wbsal-card-sub" }, (item.cycle === "daily" ? "日结" : "月结") + " · " + F.employmentLabel(item.employmentType))),
          h("span", { className: "wbsal-card-arrow" }, "›"));
      })));
  }));
}

/** 宽/中/矮壳共用的一行工具条：年份、结算、用工、笔数、记账。 */
function wideToolbar(h, C, F, DS, opts) {
  var filter = opts.filter;
  function set(key, value) {
    var patch = {};
    patch[key] = value;
    opts.onFilter(patch);
  }
  return h("div", { className: "wbsal-toolbar" },
    h("div", { className: "wbsal-year" }, h(C.Field, { h: h, label: "年份" }, h(DS.Select, { className: "wbsal-input", value: filter.year, onChange: function (e) { set("year", e.target.value); } },
      opts.yearOptions.map(function (value) { return h("option", { key: value || "all", value: value }, value ? value + " 年" : "全部年份"); })))),
    h("div", { className: "wbsal-filter-field" }, h(C.Field, { h: h, label: "结算方式" }, h(DS.Select, { className: "wbsal-input", value: filter.cycle, onChange: function (e) { set("cycle", e.target.value); } },
      h("option", { value: "" }, "全部"), h("option", { value: "monthly" }, "月结"), h("option", { value: "daily" }, "日结")))),
    h("div", { className: "wbsal-filter-field" }, h(C.Field, { h: h, label: "用工类型" }, h(DS.Select, { className: "wbsal-input", value: filter.employmentType, onChange: function (e) { set("employmentType", e.target.value); } },
      h("option", { value: "" }, "全部"), F.EMPLOYMENT_TYPES.slice(1).map(function (t) { return h("option", { key: t.value, value: t.value }, t.label); })))),
    h("div", { className: "wbsal-toolbar-end" },
      h("span", { className: "wbsal-toolbar-count" }, "共 ", h("b", null, opts.total), " 笔"),
      h(C.Btn, { h: h, kind: "primary", onClick: opts.onCreate }, opts.createLabel || "记一笔")));
}

/** 紧凑/窄壳的顶栏：标题 + 年度按钮 + 更多；其余控件全部收进抽屉。 */
function topbar(h, C, opts) {
  return h("div", { className: "wbsal-topbar" },
    h("div", { className: "wbsal-topbar-title" }, opts.title),
    h(C.Btn, {
      h: h,
      className: "wbsal-topbar-year",
      onClick: opts.onYear,
      "aria-label": opts.yearAria || "选择年份",
    }, (opts.yearLabel || "全部年份") + " ▾"),
    h(C.Btn, {
      h: h,
      className: "wbsal-topbar-more",
      onClick: opts.onMore,
      "aria-label": "更多操作",
    }, "⋯"));
}

/** 详情内容：字段分组 + 汇总 + 元信息 + 编辑/删除；表格展开与抽屉共用。 */
function detail(h, C, F, item, opts) {
  var blocks = F.GROUPS.map(function (group) {
    return h("div", { key: group.id, className: "wbsal-detail-block" },
      h("div", { className: "wbsal-group-title" }, group.title),
      h("div", { className: "wbsal-fields" }, group.keys.map(function (key) {
        return h("div", { key: key }, h("span", null, F.LABELS[key]), h("b", null, F.money(item[key])));
      })));
  });
  blocks.push(h("div", { key: "sum", className: "wbsal-detail-block" },
    h("div", { className: "wbsal-group-title" }, "汇总"),
    h("div", { className: "wbsal-fields" },
      h("div", { className: "wbsal-field-sum" }, h("span", null, "应发税前"), h("b", null, F.money(item.grossPay))),
      h("div", { className: "wbsal-field-sum" }, h("span", null, "社保公积金"), h("b", null, F.money(F.sumValues(item, F.SOCIAL_KEYS)))),
      h("div", { className: "wbsal-field-sum" }, h("span", null, "个税+税后"), h("b", null, F.money(F.sumValues(item, F.TAX_KEYS)))),
      h("div", { className: "wbsal-field-sum" }, h("span", null, "实发工资"), h("b", null, F.money(item.netPay))))));
  return h("div", { className: "wbsal-detail" + (opts && opts.detailClass ? " " + opts.detailClass : "") },
    blocks,
    h("div", { className: "wbsal-detail-foot" },
      h("div", { className: "wbsal-muted" },
        "用工类型：" + F.employmentLabel(item.employmentType) + " · 结算方式：" + (item.cycle === "daily" ? "日结" : "月结") + " · 工资所属期：" + (item.incomePeriod ? F.monthLabel(item.incomePeriod) : "未归属") + " · " +
        (item.note ? "备注：" + item.note + " · " : "") + "更新于 " + C.fmtTime(item.updatedAt, opts && opts.lang)),
      h("div", { className: "wbsal-detail-actions" },
        h(C.Btn, { h: h, onClick: function () { opts.onEdit(item); } }, "编辑"),
        opts.confirmId === item.id
          ? h("span", { className: "wbsal-confirm" },
            h("span", { className: "wbsal-danger" }, "确认删除？"),
            h(C.Btn, { h: h, kind: "danger", onClick: function () { opts.onRemove(item.id); } }, "删除"),
            h(C.Btn, { h: h, kind: "ghost", onClick: function () { opts.onCancelConfirm(); } }, "取消"))
          : h(C.Btn, { h: h, kind: "danger", onClick: function () { opts.onConfirm(item.id); } }, "删除"))));
}

function skeleton(h) {
  return h("div", { className: "wbsal-skeleton", role: "status", "aria-busy": "true" },
    [0, 1, 2].map(function (index) { return h("div", { key: index, className: "wbsal-skeleton-row" }); }),
    h("span", { className: "wbsal-sr-only" }, "加载中…"));
}

function errorBlock(h, C, error, onRetry) {
  return h("div", { className: "wbsal-error" },
    h(C.Notice, { h: h, kind: "error", text: error }),
    h(C.Btn, { h: h, onClick: onRetry }, "重试"));
}

function emptyBlock(h, C, icons, opts) {
  return h("div", { className: "wbsal-empty" },
    h("div", null, opts.hasFilter ? "这个筛选条件下没有记录" : "还没有工资记录，先记一笔"),
    h("div", { className: "wbsal-empty-actions" },
      opts.hasFilter
        ? h(C.Btn, { h: h, onClick: opts.onClear }, "清除筛选")
        : null,
      h(C.Btn, { h: h, kind: "primary", onClick: opts.onCreate }, icons.label("plus", "记账", { short: true }))));
}

module.exports = {
  COLUMNS: COLUMNS,
  monthGroups: monthGroups,
  table: table,
  cards: cards,
  wideToolbar: wideToolbar,
  topbar: topbar,
  detail: detail,
  skeleton: skeleton,
  errorBlock: errorBlock,
  emptyBlock: emptyBlock,
};
