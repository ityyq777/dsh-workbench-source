"use strict";
/**
 * 记录页控制器：把模块级 store 接成壳能直接用的一个对象。
 *
 * 壳只拿数据与动作，不碰取值细节；四个形态壳调的是同一个 hook，所以换档时状态、
 * 筛选与抽屉栈都不会重置。
 */
var storeLib = require("../store.cjs");
var store = require("./store.cjs");
var F = require("../../ui/fields.cjs");

function useRecords(React, props) {
  var state = storeLib.useSnapshot(React, store.bus);
  React.useEffect(function () {
    store.ensure(props.api, props);
  }, [props.api]);

  var items = (state.list.data && state.list.data.items) || [];
  var grouped = {};
  items.forEach(function (item) {
    var period = String(item.payDate).slice(0, 7);
    (grouped[period] = grouped[period] || []).push(item);
  });
  var periods = Object.keys(grouped).sort().reverse();
  var total = Number(state.list.data && state.list.data.total) || items.length;
  var currentYear = new Date().getFullYear();
  var yearOptions = ["", String(currentYear + 1), String(currentYear), String(currentYear - 1), String(currentYear - 2)];

  var activeFilters = [];
  if (state.filter.cycle) activeFilters.push({ key: "cycle", label: state.filter.cycle === "daily" ? "日结" : "月结" });
  if (state.filter.employmentType) activeFilters.push({ key: "employmentType", label: F.employmentLabel(state.filter.employmentType) });
  var filterChanged = state.draftFilter.cycle !== state.filter.cycle || state.draftFilter.employmentType !== state.filter.employmentType;

  var actions = {
    ensure: store.ensure,
    refreshAll: store.refreshAll,
    loadList: store.loadList,
    setFilter: store.setFilter,
    setDraftFilter: store.setDraftFilter,
    openCreate: store.openCreate,
    openEdit: store.openEdit,
    closeForm: store.closeForm,
    setCloseAsk: function (value) { store.set({ closeAsk: !!value }); },
    setFilterOpen: store.setFilterOpen,
    openFilters: store.openFilters,
    applyFilters: store.applyFilters,
    clearFilter: store.clearFilter,
    setField: store.setField,
    setValue: store.setValue,
    markAmount: store.markAmount,
    amountRules: store.amountRules,
    recalcFromDetail: store.recalcFromDetail,
    submit: store.submit,
    remove: store.remove,
    toggleOpen: store.toggleOpen,
    setConfirm: store.setConfirm,
    setScroll: store.setScroll,
    getScroll: store.getScroll,
  };

  return {
    state: state,
    actions: actions,
    panels: store.panels,
    items: items,
    total: total,
    groups: grouped,
    periods: periods,
    yearOptions: yearOptions,
    activeFilters: activeFilters,
    filterChanged: filterChanged,
    hasFilter: !!(state.filter.year || state.filter.cycle || state.filter.employmentType),
  };
}

/** 内联详情/抽屉详情共用的回调集合，避免四个壳各写一遍。 */
function detailOptions(ctrl, lang, extra) {
  return Object.assign({
    lang: lang,
    confirmId: ctrl.state.confirmId,
    onEdit: ctrl.actions.openEdit,
    onRemove: ctrl.actions.remove,
    onConfirm: ctrl.actions.setConfirm,
    onCancelConfirm: function () { ctrl.actions.setConfirm(""); },
  }, extra || {});
}

module.exports = { useRecords: useRecords, detailOptions: detailOptions };
