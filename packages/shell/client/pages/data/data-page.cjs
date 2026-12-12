"use strict";
/**
 * 宿主数据页的状态容器（变体壳之上唯一持有状态的一层）。
 *
 * 为什么把取数搬到这里：窄档、紧凑档、平板档共用「选了哪张表、翻到第几页、
 * 筛掉了哪些表、抽屉栈里有什么」这一份状态。如果每档壳自己 useState，
 * 屏宽变化触发换壳就会把选中和滚动位置清零——这正是 08 禁止的「状态跟着壳走」。
 * 宽档仍复用共享数据视图（表格、列钩子、排序都是一份实现），它自带的老状态只服务自己。
 *
 * 这里不做任何容器测量：形态由 host-variants.cjs 裁决，
 * 容器只读 props.variant 决定渲染哪一档的内容（仅顶栏副标题文案有差异）。
 */
var React = require("react");
var h = React.createElement;
var PM = require("../../../../addons/lib/panel-host.cjs");
var SP = require("../../../../addons/lib/state-panel.cjs");
var Parts = require("../../host/host-data-parts.cjs");
var HostVariants = require("../../host/host-variants.cjs");

/** 每条表目录/查询错误都变成一句可重试的说明，不把原始对象塞进界面。 */
function errorText(error) {
  if (!error) return "";
  return String(error.message || error.error || error);
}

/** 把 dataTables 的返回拍平成「组 + 表」；老接口没有 groups 时按 domain 兜底分组。 */
function catalogOf(payload) {
  var groups = Array.isArray(payload && payload.groups) ? payload.groups : [];
  if (!groups.length && payload && Array.isArray(payload.tables)) {
    var map = {};
    payload.tables.forEach(function (table) {
      var id = table.group || table.domain || "other";
      map[id] = map[id] || { id: id, title: table.groupTitle || table.domain || id, tables: [] };
      map[id].tables.push(table);
    });
    groups = Object.keys(map).map(function (key) { return map[key]; });
  }
  var tables = [];
  groups.forEach(function (group) {
    (group.tables || []).forEach(function (table) {
      table.group = group.id;
      var groupTitle = group.title;
      table.groupTitle = groupTitle || group.id;
      tables.push(table);
    });
  });
  return { groups: groups, tables: tables };
}

/** 行卡的主键值；没有主键时用行序号，保证 key 稳定到「这一页的这一行」。 */
function rowKey(columns, row, index) {
  var pk = Parts.pkOf(columns);
  return pk && row && row[pk] !== undefined ? String(row[pk]) : "row-" + index;
}

/** 行卡流：D2 三行摘要 + 加载更多；点卡打开整行 JSON 抽屉。 */
function RowsScreen(props) {
  var t = props.t;
  var model = props.model;
  var rows = model.rows || [];
  var columns = model.columns || [];
  if (model.loading && !rows.length) {
    return h("div", { className: "wbh-main" }, h(SP.StatePanel, { h: h, React: React, kind: "skeleton" }));
  }
  if (model.error) {
    return h("div", { className: "wbh-main" }, h(SP.StatePanel, {
      h: h, React: React, kind: "error", title: t("host_load_failed"), description: errorText(model.error), onRetry: model.reload,
    }));
  }
  if (!rows.length) {
    return h("div", { className: "wbh-main" }, Parts.rowsEmpty(t, props.tableName));
  }
  return h("div", { className: "wbh-main" }, [
    h("div", { key: "count", className: "wbh-hint" }, Parts.countText(model.total) + " " + t("host_rows")),
    h("div", { key: "list", className: "wbh-home-grid wbh-rows-grid" }, rows.map(function (row, index) {
      return h("div", { key: rowKey(columns, row, index) }, Parts.rowCard({
        row: row, columns: columns, index: index, t: t, onOpen: function () { props.onOpenRow(row); },
      }));
    })),
    model.page < model.pages
      ? h("button", {
        key: "more",
        type: "button",
        className: "wbh-btn wbh-more",
        disabled: model.loading,
        onClick: props.onLoadMore,
      }, model.loading ? t("host_loading") : t("host_load_more"))
      : null,
  ]);
}

/**
 * 数据页容器：先读目录，再按选中的表读行；所有抽屉共享同一个 panel store。
 * props 里只有 api/lang/t 等宿主上下文，形态通过 PageHost 裁决后传给壳。
 */
function HostDataPage(props) {
  var api = props.api;
  var t = props.t;
  var display = props.display;
  var panels = React.useRef(null);
  if (!panels.current) panels.current = PM.createStore();

  var catalogState = React.useState({ loading: true, error: null, groups: [], tables: [] });
  var catalog = catalogState[0], setCatalog = catalogState[1];
  var activeState = React.useState("");
  var activeName = activeState[0], setActiveName = activeState[1];
  var pageState = React.useState(1);
  var page = pageState[0], setPage = pageState[1];
  var offState = React.useState({});
  var offTables = offState[0], setOffTables = offState[1];
  var queryState = React.useState({ loading: false, error: null, rows: [], columns: [], total: 0, pages: 1 });
  var query = queryState[0], setQuery = queryState[1];
  var tickState = React.useState(0);
  var tick = tickState[0], setTick = tickState[1];
  var noteState = React.useState("");
  var note = noteState[0], setNote = noteState[1];

  React.useEffect(function () {
    var alive = true;
    setCatalog(function (prev) { return { loading: true, error: null, groups: prev.groups, tables: prev.tables }; });
    api.call("wb.dataTables", {}).then(function (payload) {
      if (!alive) return;
      var next = catalogOf(payload);
      setCatalog({ loading: false, error: null, groups: next.groups, tables: next.tables });
    }).catch(function (error) {
      if (!alive) return;
      setCatalog({ loading: false, error: error, groups: [], tables: [] });
    });
    return function () { alive = false; };
  }, [api, tick]);

  var active = null;
  catalog.tables.forEach(function (table) { if (table.name === activeName) active = table; });

  // 行数据按「当前表 + 页码」取；翻页只在同一张表内追加，换表一律回到第 1 页。
  React.useEffect(function () {
    if (!active) return undefined;
    var alive = true;
    setQuery(function (prev) {
      return page > 1
        ? { loading: true, error: null, rows: prev.rows, columns: prev.columns, total: prev.total, pages: prev.pages }
        : { loading: true, error: null, rows: [], columns: [], total: 0, pages: 1 };
    });
    api.call("wb.dataQuery", {
      table: active.name,
      domain: active.domain,
      page: page,
      pageSize: 25,
    }).then(function (data) {
      if (!alive) return;
      setQuery(function (prev) {
        var rows = page > 1 ? (prev.rows || []).concat(data.rows || []) : (data.rows || []);
        return {
          loading: false,
          error: null,
          rows: rows,
          columns: data.columns || [],
          total: data.total || 0,
          pages: data.pages || 1,
        };
      });
    }).catch(function (error) {
      if (!alive) return;
      setQuery(function (prev) { return { loading: false, error: error, rows: prev.rows, columns: prev.columns, total: prev.total, pages: prev.pages }; });
    });
    return function () { alive = false; };
  }, [api, activeName, page, tick]);

  // 抽屉里渲染的内容读这份快照，避免 push 时把旧 state 闭进去导致抽屉不刷新。
  var live = React.useRef(null);
  live.current = {
    rows: query.rows,
    columns: query.columns,
    rowsLoading: query.loading,
    rowsError: query.error,
    total: query.total,
    pages: query.pages,
    page: page,
    tableName: active ? (active.label || active.name) : "",
    onLoadMore: function () { if (page < query.pages && !query.loading) setPage(page + 1); },
    onOpenRow: openRow,
    reload: function () { setPage(1); setTick(tick + 1); },
  };

  /** 把整行 JSON 放进 bottom 抽屉；底部固定复制/关闭。 */
  function openRow(row) {
    panels.current.push({
      id: "row:" + (active ? active.name : "") + ":" + JSON.stringify(rowKey(query.columns, row, 0)),
      kind: "bottom",
      title: t("host_row_json"),
      render: function (panel) {
        return Parts.jsonSheet({
          row: row,
          t: t,
          onNote: flash,
          onClose: panel.close,
        });
      },
    });
  }

  /** 打开一张表：主平面进入行卡流（full 屏），返回只关这一层。 */
  function openTable(table) {
    setActiveName(table.name);
    setPage(1);
    panels.current.push({
      id: "table:" + table.name,
      kind: "full",
      title: table.label || table.name,
      subtitle: t("host_rows") + " " + Parts.countText(table.count),
      back: t("host_back"),
      render: function () {
        var snap = live.current;
        return h(RowsScreen, {
          h: h, React: React, t: t, model: snap, tableName: snap.tableName,
          onLoadMore: snap.onLoadMore,
          onOpenRow: function (row) { live.current.onOpenRow(row); },
        });
      },
    });
  }

  /** 筛选抽屉：勾选即生效；筛选数 = 被关掉的表数。 */
  function openFilters() {
    panels.current.push({
      id: "filters",
      kind: "bottom",
      title: t("host_filter"),
      render: function (panel) {
        return Parts.filterSheet({
          t: t,
          groups: catalog.groups,
          selected: offTables,
          onToggle: function (name) {
            setOffTables(function (prev) {
              var next = Object.assign({}, prev);
              next[name] = prev[name] === false ? true : false;
              return next;
            });
          },
          onAll: function (on) {
            var next = {};
            catalog.tables.forEach(function (table) { next[table.name] = on; });
            setOffTables(next);
          },
        });
      },
    });
  }

  function flash(message) {
    setNote(message);
    setTimeout(function () { setNote(""); }, 2000);
  }

  var groups = catalog.groups.map(function (group) {
    return Object.assign({}, group, {
      tables: (group.tables || []).filter(function (table) { return offTables[table.name] !== false; }),
    });
  }).filter(function (group) { return group.tables.length; });
  var filterCount = Object.keys(offTables).filter(function (name) { return offTables[name] === false; }).length;

  var model = {
    loading: catalog.loading,
    error: catalog.error,
    groups: groups,
    tables: catalog.tables,
    active: active,
    query: query,
    page: page,
    filterCount: filterCount,
    note: note,
    reload: function () { setTick(tick + 1); },
    openTable: openTable,
    openFilters: openFilters,
    openRow: openRow,
    loadMore: function () { if (page < query.pages && !query.loading) setPage(page + 1); },
    copy: function (text) {
      require("../../../../addons/lib/clipboard.cjs").copyText(text).then(function (ok) {
        flash(ok ? t("host_copied") : t("host_copy_failed"));
      });
    },
  };

  return h(HostVariants.PageHost, {
    pageId: "data",
    display: display,
    props: Object.assign({}, props, {
      variant: "data",
      React: React,
      h: h,
      model: model,
      panels: panels.current,
    }),
  });
}

module.exports = { HostDataPage: HostDataPage };
