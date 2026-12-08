"use strict";
/**
 * 记录页四个形态壳共用的外框：唯一滚动叶子、筛选 chip、提示、弹层、抽屉层与滚动恢复。
 *
 * 壳只决定 toolbar 与 body 的结构；外框不读宽度，也不做任何 if (宽度) 分支。
 */
var panelHost = require("../../../../lib/panel-host.cjs");
var filterSheet = require("./filter.cjs");
var form = require("./form.cjs");

/**
 * opts: { ctrl, props, toolbar, body, shellClass?, sheetForm?, chips? }
 * chips 只在卡片流壳打开：宽/中/矮档的筛选下拉常驻工具条，不需要再挂一排 chip。
 */
function frame(h, React, C, F, opts) {
  var ctrl = opts.ctrl;
  var props = opts.props;
  var state = ctrl.state;
  var actions = ctrl.actions;
  var pageRef = React.useRef ? React.useRef(null) : { current: null };

  // 换壳重挂后把上一次的滚动位置还回去；滚动过程不写回 React 状态，避免每帧重渲染。
  React.useEffect(function () {
    if (pageRef.current) pageRef.current.scrollTop = actions.getScroll();
  }, []);

  function onScroll(event) {
    actions.setScroll(event.currentTarget.scrollTop);
  }

  var chips = opts.chips && ctrl.activeFilters.length
    ? h("div", { className: "wbsal-chips" }, ctrl.activeFilters.map(function (item) {
      return h("span", { key: item.key, className: "wbsal-chip" }, item.label,
        h("button", {
          type: "button", className: "wbsal-chip-x", "aria-label": "移除筛选：" + item.label,
          onClick: function () { actions.clearFilter(item.key); },
        }, "×"));
    }))
    : null;

  var page = h("div", { className: "wbsal-page", ref: pageRef, onScroll: onScroll },
    opts.toolbar,
    chips,
    h(C.Notice, { h: h, kind: state.msg && state.msg.kind, text: state.msg && !state.form ? state.msg.text : "" }),
    opts.body,
    form.renderModal(h, React, C, F, props, state, actions, {
      items: ctrl.items,
      sheet: !!opts.sheetForm,
    }));

  return h("div", { className: "wbsal-shell" + (opts.shellClass ? " " + opts.shellClass : "") },
    h(panelHost.PanelHost, { h: h, React: React, store: ctrl.panels }, page),
    filterSheet.renderFilterSheet({
      h: h, React: React, C: C,
      open: state.filterOpen,
      draft: state.draftFilter,
      changed: ctrl.filterChanged,
      total: ctrl.total,
      setDraft: actions.setDraftFilter,
      onClose: function () { actions.setFilterOpen(false); },
      onApply: actions.applyFilters,
    }));
}

module.exports = { frame: frame };
