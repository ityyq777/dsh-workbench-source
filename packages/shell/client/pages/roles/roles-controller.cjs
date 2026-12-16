"use strict";
/**
 * 角色目录数据层：取数、SSE 订阅、提交与筛选状态。
 *
 * 为什么单独拆出来：窄档（≤519px）与紧凑档（520–759px）是两个独立壳，但「目录、
 * 筛选、选中、草稿、提交」必须共用同一份；状态放在壳里的话，换形态会重新取数，
 * 用户刚筛好的条件也会跟着旧壳一起被卸载。
 *
 * 取数 / 竞态 / 提交锁的逻辑从 conversation/catalog.cjs 原样搬来（宽档仍用原页面），
 * 只补两件事：首次读取期间给 loading；缺 EventSource 的环境跳过订阅。
 */
var React = require("react");
var common = require("../../../../addons/lib/client-common.cjs")("wb");
var unwrap = common.unwrap;
var groups = require("../../conversation/catalog-groups.cjs");
var API_BASE = require("../../shared/api-base.cjs").API_BASE;

var endpoint = "/role-catalog";
var EVENTS = ["role-catalog", "domains-changed", "open"];
var EMPTY_FILTER = { q: "", source: "", domain: "" };

/** 目录响应：先按共享 api 约定解包，再校验 roles 数组；形状不对就报错而不是渲染半页。 */
function catalogRows(response) {
  var value = unwrap(response);
  if (!Array.isArray(value && value.roles)) throw new Error("Invalid role catalog");
  return value.roles;
}

function blankDraft() {
  return { mode: "create", id: "", name: "", description: "", instructions: "", actions: [] };
}

function draftOf(role) {
  return {
    mode: "update",
    id: role.id,
    name: role.name || "",
    description: role.description || "",
    instructions: role.instructions || "",
    actions: (role.actions || []).slice(),
  };
}

/** 提交载荷：actions 只是原样带上已有值，界面不再编辑它。 */
function payloadOf(draft) {
  return {
    op: draft.mode,
    ...(draft.id ? { id: draft.id } : {}),
    name: String(draft.name || "").trim(),
    description: String(draft.description || "").trim(),
    instructions: String(draft.instructions || "").trim(),
    actions: groups.dedupe(draft.actions || []),
  };
}

/** 生效中的筛选条数：顶栏筛选按钮的小圆点徽标靠它判断。 */
function countFilters(filter) {
  var value = filter || EMPTY_FILTER;
  return (String(value.q || "").trim() ? 1 : 0) + (value.source ? 1 : 0) + (value.domain ? 1 : 0);
}

function clearFilter() {
  return { q: "", source: "", domain: "" };
}

function useRoleCatalog(api) {
  var rowsState = React.useState(null), rows = rowsState[0], setRows = rowsState[1];
  var errorState = React.useState(""), error = errorState[0], setError = errorState[1];
  var filterState = React.useState(EMPTY_FILTER), filter = filterState[0], setFilter = filterState[1];
  var selectState = React.useState(""), selected = selectState[0], setSelected = selectState[1];
  var draftState = React.useState(null), draft = draftState[0], setDraft = draftState[1];
  var deleteState = React.useState(""), pendingDelete = deleteState[0], setDelete = deleteState[1];
  var busyState = React.useState(false), busy = busyState[0], setBusy = busyState[1];
  // 提交串行化用 ref：busy 是渲染态，同一帧里连点两次读到的还是旧值。
  var lock = React.useRef(false), sequence = React.useRef(0);

  async function refresh() {
    var req = ++sequence.current;
    try {
      var next = catalogRows(await api.get(endpoint));
      if (req !== sequence.current) return;
      setRows(next);
      setError("");
    } catch (e) {
      if (req === sequence.current) setError((e && e.message) || String(e));
    }
  }

  React.useEffect(function () {
    refresh();
    // 测试与预览环境没有 EventSource：只做一次性取数，不因为订阅缺失把页面判成错误。
    if (typeof EventSource === "undefined") {
      return function () { ++sequence.current; };
    }
    var stream = new EventSource(API_BASE + "/events");
    EVENTS.forEach(function (event) { stream.addEventListener(event, refresh); });
    return function () {
      ++sequence.current;
      stream.close();
    };
  }, []);

  async function mutate(payload) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      var next = catalogRows(await api.post(endpoint, payload));
      ++sequence.current;
      setRows(next);
      setDraft(null);
      setDelete("");
    } catch (e) {
      setError((e && e.message) || String(e));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  function submit() {
    if (!draft) return Promise.resolve();
    return mutate(payloadOf(draft));
  }

  // 首次读取还没回来、也没报错时才算 loading：刷新期间保留旧列表，不闪骨架。
  var loading = rows === null && !error;
  var list = rows || [];
  var filtered = groups.filterRoles(list, filter);
  var domains = groups.domainsOf(list);
  var current = list.filter(function (role) { return role.id === selected; })[0] || null;

  return {
    rows: rows,
    error: error,
    loading: loading,
    filter: filter,
    setFilter: setFilter,
    filtered: filtered,
    domains: domains,
    selected: selected,
    setSelected: setSelected,
    current: current,
    draft: draft,
    setDraft: setDraft,
    pendingDelete: pendingDelete,
    setPendingDelete: setDelete,
    busy: busy,
    refresh: refresh,
    mutate: mutate,
    submit: submit,
    blankDraft: blankDraft,
    draftOf: draftOf,
    payloadOf: payloadOf,
    filterCount: countFilters(filter),
    clearFilter: clearFilter,
    total: list.length,
  };
}

module.exports = {
  endpoint: endpoint,
  EMPTY_FILTER: EMPTY_FILTER,
  catalogRows: catalogRows,
  blankDraft: blankDraft,
  draftOf: draftOf,
  payloadOf: payloadOf,
  countFilters: countFilters,
  clearFilter: clearFilter,
  useRoleCatalog: useRoleCatalog,
};
