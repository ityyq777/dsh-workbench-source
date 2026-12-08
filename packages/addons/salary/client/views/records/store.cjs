"use strict";
/**
 * 工资记录页的模块级状态：筛选、选中、表单、抽屉栈、滚动位置都在这里。
 *
 * 形态壳（宽/中/矮/紧凑/窄）只负责排结构：换档时宿主换壳重挂，但状态留在本模块，
 * 因此不重发请求、不丢选中、不丢填到一半的表单，滚动位置也在新壳挂载后恢复。
 */
var storeLib = require("../store.cjs");
var panelHost = require("../../../../lib/panel-host.cjs");
var C = require("../../ui/common.cjs");
var F = require("../../ui/fields.cjs");
var NF = require("../../../../lib/number-field.cjs");

function seed(api, props) {
  props = props || {};
  return {
    api: api || null,
    loaded: false,
    filter: { year: String(new Date().getFullYear()), cycle: "", employmentType: "" },
    openId: String(props.initialOpenId || ""),
    confirmId: "",
    form: props.initialForm || null,
    formStep: props.initialStep || 1,
    msg: null,
    saving: false,
    badKeys: {},
    closeAsk: false,
    filterOpen: false,
    draftFilter: { cycle: "", employmentType: "" },
    status: { loading: true, data: null, error: "" },
    list: { loading: true, data: null, error: "" },
  };
}

var bus = storeLib.create(seed(null, null));
var panels = panelHost.createStore();
var listSeq = 0;
var statusSeq = 0;
// 滚动位置不放进可通知状态：滚动时每帧都通知会让整页重渲染；换壳时按这个值恢复。
var scrollMemory = 0;

function get() {
  return bus.get();
}

function set(patch) {
  if (patch && typeof patch === "object" && Object.keys(patch).length === 0) return;
  bus.set(patch);
}

function loadStatus() {
  var state = get();
  var api = state.api;
  if (!api) return;
  var my = ++statusSeq;
  set({ status: { loading: true, data: state.status.data, error: "" } });
  C.call(api, "salary.status", {})
    .then(function (data) {
      if (my !== statusSeq) return;
      set({ status: { loading: false, data: data, error: "" } });
    })
    .catch(function (e) {
      if (my !== statusSeq) return;
      set({ status: { loading: false, data: null, error: C.errText(e) } });
    });
}

function listArgs(filter) {
  return {
    year: filter.year ? Number(filter.year) : undefined,
    cycle: filter.cycle || undefined,
    employmentType: filter.employmentType || undefined,
    limit: 400,
  };
}

function loadList() {
  var state = get();
  var api = state.api;
  if (!api) return;
  var my = ++listSeq;
  set({ list: { loading: true, data: null, error: "" } });
  C.call(api, "salary.recordList", listArgs(state.filter))
    .then(function (data) {
      if (my !== listSeq) return;
      set({ list: { loading: false, data: data, error: "" } });
    })
    .catch(function (e) {
      if (my !== listSeq) return;
      set({ list: { loading: false, data: null, error: C.errText(e) } });
    });
}

/** 壳挂载时调用：首次进入取一次数，之后换壳沿用同一份数据。 */
function ensure(api, props) {
  var state = get();
  if (state.api !== api) {
    panels.closeAll();
    bus.set(seed(api, props));
    state = get();
  }
  if (state.loaded) return;
  set({ loaded: true });
  loadStatus();
  loadList();
}

function refreshAll() {
  loadStatus();
  loadList();
}

function setFilter(next) {
  var state = get();
  var filter = Object.assign({}, state.filter, next);
  if (filter.year === state.filter.year && filter.cycle === state.filter.cycle && filter.employmentType === state.filter.employmentType) return;
  set({ filter: filter, openId: "", confirmId: "" });
  loadList();
}

function pickDate(cycle) {
  var now = new Date();
  var year = now.getFullYear();
  var month = String(now.getMonth() + 1).padStart(2, "0");
  return cycle === "monthly" ? year + "-" + month + "-15" : year + "-" + month + "-" + String(now.getDate()).padStart(2, "0");
}

function defaultPeriod(payDate, cycle) {
  if (cycle === "daily") return payDate;
  if (payDate === "" || payDate.startsWith("2000-01-")) return "";
  return F.incomePeriod(payDate);
}

function formSignature(form) {
  var values = F.KEYS.map(function (key) { return F.num(form.values[key]) || 0; }).join(",");
  return [form.payDate, form.cycle, form.employmentType, form.incomePeriod, form.note, values].join("|");
}

function formDirty() {
  var form = get().form;
  return !!(form && form.baseline && form.baseline !== formSignature(form));
}

function openCreate() {
  set({ confirmId: "", openId: "", msg: null, badKeys: {}, closeAsk: false });
  var payDate = pickDate("monthly");
  var next = {
    mode: "create", id: "", payDate: payDate, incomePeriod: defaultPeriod(payDate, "monthly"),
    cycle: "monthly", employmentType: "", note: F.defaultNote(payDate, "monthly"),
    values: F.blankValues(), lockGross: false,
  };
  next.baseline = formSignature(next);
  set({ form: next, formStep: 1 });
}

function openEdit(item) {
  var values = F.blankValues();
  F.KEYS.forEach(function (key) {
    values[key] = key === "grossPay" || key === "netPay" ? F.fmtAmount(item[key]) : item[key] ? F.fmtAmount(item[key]) : "";
  });
  var incomeZero = F.INCOME_KEYS.every(function (key) { return !F.num(item[key]); });
  set({ badKeys: {}, confirmId: "", openId: "", msg: null, closeAsk: false });
  var next = {
    mode: "edit", id: item.id, payDate: item.payDate, incomePeriod: item.incomePeriod || "",
    cycle: item.cycle || "monthly", employmentType: item.employmentType || "",
    note: item.note || "", values: values, original: item,
    lockGross: incomeZero && F.num(item.grossPay) > 0,
  };
  next.baseline = formSignature(next);
  set({ form: next, formStep: 1 });
}

function closeForm(force) {
  if (force !== true && formDirty()) {
    set({ closeAsk: true });
    return;
  }
  set({ closeAsk: false, form: null, msg: null, badKeys: {}, formStep: 1 });
}

function setFilterOpen(value) {
  set({ filterOpen: !!value });
}

function openFilters() {
  var filter = get().filter;
  set({ draftFilter: { cycle: filter.cycle, employmentType: filter.employmentType }, filterOpen: true });
}

function applyFilters() {
  var state = get();
  var next = Object.assign({}, state.filter, state.draftFilter);
  // draft 与已生效筛选一致时只关抽屉，不重发请求。
  var changed = next.cycle !== state.filter.cycle || next.employmentType !== state.filter.employmentType;
  set({ filter: next, filterOpen: false, openId: "", confirmId: "" });
  if (changed) loadList();
}

function clearFilter(key) {
  setFilter(key === "cycle" ? { cycle: "" } : { employmentType: "" });
}

function setDraftFilter(patch) {
  set(function (state) {
    return { draftFilter: Object.assign({}, state.draftFilter, typeof patch === "function" ? patch(state.draftFilter) : patch) };
  });
}

function setField(key, value) {
  set(function (state) {
    var prev = state.form;
    if (!prev) return {};
    var next = Object.assign({}, prev);
    next[key] = value;
    if (key === "incomePeriod") next.periodTouched = true;
    if (key === "note") next.noteTouched = true;
    if (prev.mode === "create" && (key === "payDate" || key === "cycle")) {
      if (!prev.periodTouched) next.incomePeriod = defaultPeriod(next.payDate, next.cycle);
      else if (key === "cycle" && next.cycle !== prev.cycle && prev.incomePeriod) {
        next.incomePeriod = next.cycle === "monthly" ? prev.incomePeriod.slice(0, 7) : "";
      }
    }
    if (prev.mode === "create" && !next.noteTouched) {
      next.note = next.cycle === "monthly" && next.incomePeriod ? F.monthLabel(next.incomePeriod.slice(0, 7)) + "工资" : "";
    }
    return { form: next };
  });
}

function setValue(key, value) {
  set(function (state) {
    var prev = state.form;
    if (!prev) return {};
    var values = Object.assign({}, prev.values);
    values[key] = value;
    return { form: Object.assign({}, prev, { values: values }) };
  });
}

function markAmount(key, ok) {
  set(function (state) {
    var known = !!state.badKeys[key];
    if (known === !ok) return {};
    var next = Object.assign({}, state.badKeys);
    if (ok) delete next[key];
    else next[key] = true;
    return { badKeys: next };
  });
}

function amountRules(key, lang) {
  return { min: key === "performanceBonus" ? undefined : 0, step: 0.01, allowEmpty: true, lang: lang };
}

function firstBadAmount(lang) {
  var form = get().form;
  if (!form) return null;
  var keys = F.KEYS;
  for (var i = 0; i < keys.length; i += 1) {
    var check = NF.validateNumber(form.values[keys[i]], amountRules(keys[i], lang));
    if (!check.ok) return { key: keys[i], error: check.error };
  }
  return null;
}

function recalcFromDetail() {
  set(function (state) {
    var prev = state.form;
    if (!prev) return {};
    var computed = F.totals(prev.values);
    var values = Object.assign({}, prev.values, { grossPay: F.fmtAmount(computed.gross), netPay: F.fmtAmount(computed.net) });
    return { form: Object.assign({}, prev, { values: values, lockGross: false }) };
  });
}

function submit(lang, done) {
  var state = get();
  var form = state.form;
  if (!form || state.saving) return;
  var bad = firstBadAmount(lang);
  if (bad) {
    set({ msg: { kind: "error", text: F.LABELS[bad.key] + "：" + bad.error } });
    return;
  }
  var computed = F.totals(form.values);
  var payload = {
    payDate: form.payDate,
    cycle: form.cycle,
    incomePeriod: form.incomePeriod || "",
    employmentType: form.employmentType || "",
    note: form.note || "",
  };
  // 只改日期、所属期或备注时，不把金额重新提交给后端。
  var moneyChanged = !form.original || F.KEYS.some(function (key) { return F.num(form.values[key]) !== F.num(form.original[key]); });
  if (moneyChanged) F.KEYS.forEach(function (key) {
    if (key === "grossPay" && form.lockGross) { payload.grossPay = F.num(form.values.grossPay); return; }
    if (key === "grossPay" || key === "netPay") {
      payload[key] = F.num(form.values[key]) || computed[key === "grossPay" ? "gross" : "net"];
      return;
    }
    payload[key] = F.num(form.values[key]);
  });
  set({ saving: true });
  var request = form.mode === "edit"
    ? C.call(state.api, "salary.recordUpdate", Object.assign({ id: form.id }, payload))
    : C.call(state.api, "salary.recordCreate", payload);
  request.then(function () {
    set({ saving: false });
    closeForm(true);
    refreshAll();
    set({ msg: { kind: "ok", text: "已保存" } });
    if (done) done();
  }).catch(function (e) {
    set({ saving: false, msg: { kind: "error", text: C.errText(e) } });
  });
}

function remove(id) {
  var state = get();
  C.call(state.api, "salary.recordDelete", { id: id }).then(function () {
    set({ confirmId: "", msg: { kind: "ok", text: "已删除" } });
    refreshAll();
    panels.pop("detail-" + id);
  }).catch(function (e) {
    set({ msg: { kind: "error", text: C.errText(e) } });
  });
}

function toggleOpen(id) {
  set(function (state) {
    return { openId: state.openId === id ? "" : id, confirmId: "" };
  });
}

function setConfirm(id) {
  set({ confirmId: id });
}

function setScroll(top) {
  if (typeof top === "number") scrollMemory = top;
}

function getScroll() {
  return scrollMemory;
}

function reset() {
  listSeq = 0;
  statusSeq = 0;
  scrollMemory = 0;
  panels.closeAll();
  bus.set(seed(null, null));
}

module.exports = {
  bus: bus,
  panels: panels,
  get: get,
  set: set,
  ensure: ensure,
  refreshAll: refreshAll,
  loadList: loadList,
  setFilter: setFilter,
  setDraftFilter: setDraftFilter,
  openCreate: openCreate,
  openEdit: openEdit,
  closeForm: closeForm,
  setFilterOpen: setFilterOpen,
  openFilters: openFilters,
  applyFilters: applyFilters,
  clearFilter: clearFilter,
  setField: setField,
  setValue: setValue,
  markAmount: markAmount,
  amountRules: amountRules,
  recalcFromDetail: recalcFromDetail,
  submit: submit,
  remove: remove,
  toggleOpen: toggleOpen,
  setConfirm: setConfirm,
  setScroll: setScroll,
  getScroll: getScroll,
  reset: reset,
  defaultPeriod: defaultPeriod,
  pickDate: pickDate,
};
