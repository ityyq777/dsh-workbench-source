"use strict";
/**
 * 记录页窄档：卡片流 + 抽屉（年度 / 更多操作 / 明细）。
 * 主平面一次只做一件事——一块列表、一卡一笔，点卡进整屏抽屉看全部字段；
 * 宽档仍然用表格（见 views/records.cjs），这里不渲染 table。
 */
module.exports = function createNarrow(source) {
  var h = source.h, C = source.C, F = source.F, panels = source.panels;

  // 抽屉里的单列选项：一次一个任务，点一行就完成。
  function pickList(options, active, onPick) {
    return h("div", { className: "wbsal-pick-list" }, options.map(function (option) {
      return h("button", {
        key: option.value || "all",
        type: "button",
        className: "wbsal-pick-item" + (option.value === active ? " on" : ""),
        onClick: function () { onPick(option.value); },
      },
        option.label,
        option.value === active ? h("span", { className: "wbsal-pick-flag" }, "当前") : null);
    }));
  }

  function openYearPanel() {
    panels.push({
      id: "year",
      kind: "bottom",
      title: "年份",
      render: function (ctx) {
        return pickList(source.yearOptions.map(function (value) {
          return { value: value, label: value ? value + " 年" : "全部年份" };
        }), source.filter.year, function (value) {
          source.setFilter(Object.assign({}, source.filter, { year: value }));
          ctx.close();
        });
      },
    });
  }

  function openMorePanel() {
    panels.push({
      id: "more",
      kind: "bottom",
      title: "更多操作",
      render: function (ctx) {
        return h("div", { className: "wbsal-pick-list" },
          h("button", {
            type: "button", className: "wbsal-pick-item",
            onClick: function () { ctx.close(); source.openFilters(); },
          },
            "筛选",
            source.activeFilters.length ? h("span", { className: "wbsal-pick-flag" }, "已启用 " + source.activeFilters.length + " 项") : null),
          source.activeFilters.length
            ? h("button", {
              type: "button", className: "wbsal-pick-item",
              onClick: function () { ctx.close(); source.setFilter(Object.assign({}, source.filter, { cycle: "", employmentType: "" })); },
            }, "清除筛选")
            : null,
          h("button", {
            type: "button", className: "wbsal-pick-item",
            onClick: function () { ctx.close(); source.openCreate(); },
          }, "记一笔工资"));
      },
    });
  }

  // 整屏明细抽屉：单列、动作条固定，编辑/删除都在抽屉里完成。
  function openDetailPanel(item) {
    var panelId = "detail-" + item.id;
    panels.push({
      id: panelId,
      kind: "full",
      title: F.monthLabel(item.payDate) + " · " + F.money(item.netPay),
      // 删除二次确认记在面板自己身上：点「删除」时替换面板即可重渲染，不依赖组件层 state。
      confirm: false,
      render: function () {
        return h("div", { className: "wbsal-drawer-body" },
          h("div", { className: "wbsal-drawer-info" },
            "到账日 " + item.payDate + "（" + F.weekday(item.payDate) + "） · " +
            (item.cycle === "daily" ? "日结" : "月结") + " · " + F.employmentLabel(item.employmentType) +
            (item.incomePeriod ? " · 所属期 " + F.monthLabel(item.incomePeriod) : "") +
            (item.note ? " · 备注 " + item.note : "")),
          source.detailBlocks(item));
      },
      footer: function (ctx) {
        var panel = ctx.panel;
        return h("div", { className: "wbsal-drawer-actions" },
          panel.confirm
            ? [
              h(C.Btn, {
                key: "confirm", h: h, kind: "danger",
                onClick: function () { panels.pop(panelId); source.remove(item.id); },
              }, "确认删除"),
              h(C.Btn, {
                key: "cancel", h: h, kind: "ghost",
                onClick: function () { panel.confirm = false; panels.replace(panel); },
              }, "取消"),
            ]
            : [
              h(C.Btn, {
                key: "edit", h: h,
                onClick: function () { panels.pop(panelId); source.openEdit(item); },
              }, "编辑"),
              h(C.Btn, {
                key: "remove", h: h, kind: "danger",
                onClick: function () { panel.confirm = true; panels.replace(panel); },
              }, "删除"),
              h(C.Btn, { key: "close", h: h, kind: "ghost", onClick: function () { ctx.close(); } }, "关闭"),
            ]);
      },
    });
  }

  // 窄档卡片流：一张卡只讲「这一笔实发多少」，点整张卡进抽屉看全部字段。
  function renderCards() {
    return h("div", { className: "wbsal-months" }, source.periods.map(function (period) {
      var rows = source.groups[period];
      var sum = rows.reduce(function (acc, item) { return acc + (Number(item.netPay) || 0); }, 0);
      return h("section", { key: period },
        h("div", { className: "wbsal-month" },
          h("div", { className: "wbsal-month-title" },
            h("strong", null, F.monthLabel(period)),
            h("span", null, rows.length + " 笔")),
          h("div", { className: "wbsal-month-total" }, "实发合计", h("b", null, F.money(sum)))),
        h("div", { className: "wbsal-cards" }, rows.map(function (item) {
          return h("button", {
            key: item.id,
            type: "button",
            className: "wbsal-card-item",
            "aria-label": item.payDate + " " + F.money(item.netPay) + "，查看明细",
            onClick: function () { openDetailPanel(item); },
          },
            h("span", { className: "wbsal-card-main" },
              h("span", { className: "wbsal-card-net" }, F.money(item.netPay)),
              h("span", { className: "wbsal-card-sub" }, (item.cycle === "daily" ? "日结" : "月结") + " · " + F.employmentLabel(item.employmentType))),
            h("span", { className: "wbsal-card-arrow", "aria-hidden": "true" }, "›"));
        })));
    }));
  }

  return { openYearPanel: openYearPanel, openMorePanel: openMorePanel, openDetailPanel: openDetailPanel, renderCards: renderCards };
};
