// 数据浏览器左侧目录与「表索引 / 字段」两个页签的渲染实现。
// 状态全在 data-view.cjs：本文件只接一个 ctx（当前渲染快照 + setter），
// 拆出来是为了让 data-view.cjs 保持在规范的行数上限内，行为与原来逐行一致。
"use strict";

module.exports = function createPanels(ctx) {
  var h = ctx.h, icon = ctx.icon, P = ctx.P, lang = ctx.lang, t = ctx.t, options = ctx.options;
  var api = ctx.api, DOMAIN = ctx.DOMAIN, fmt = ctx.fmt, unwrap = ctx.unwrap;
  var active = ctx.active, current = ctx.current, index = ctx.index, indexBusy = ctx.indexBusy;
  var loadingTables = ctx.loadingTables, tables = ctx.tables, tableQuery = ctx.tableQuery, groupOpen = ctx.groupOpen;
  var setView = ctx.setView, setError = ctx.setError, setIndex = ctx.setIndex, setIndexBusy = ctx.setIndexBusy;
  var setTableQuery = ctx.setTableQuery, setGroupOpen = ctx.setGroupOpen;
  var indexReqRef = ctx.indexReqRef, reqRef = ctx.reqRef;
  var tableColumns = ctx.tableColumns, tableLabel = ctx.tableLabel, colLabel = ctx.colLabel, loadTables = ctx.loadTables;
  var defaultGroupId = ctx.defaultGroupId, groupIsOpen = ctx.groupIsOpen;
  var persistenceOf = ctx.persistenceOf, persistenceText = ctx.persistenceText, persistenceBadge = ctx.persistenceBadge;
  var refresh = ctx.refresh, selectTable = ctx.selectTable;

  /** 回到行数据：作废未完成的索引请求，清掉索引数据。 */
  function showRows() {
    indexReqRef.current++;
    setIndex(null);
    setIndexBusy(false);
    setError("");
    setView("rows");
  }

  /** 字段页签只用表清单里的列元信息，不需要额外请求；顺手把索引请求作废。 */
  function showFields() {
    indexReqRef.current++;
    setIndex(null);
    setIndexBusy(false);
    setError("");
    setView("fields");
  }

  /** 只拉本插件自己的 dataTables(stats=true)，索引页与左侧目录同口径。 */
  function showIndex() {
    setView("index");
    loadIndex();
  }

  function loadIndex() {
    reqRef.current++;
    setError("");
    var req = ++indexReqRef.current;
    setIndex([]);
    setIndexBusy(true);
    Promise.resolve(api.call(DOMAIN + ".dataTables", { stats: true }))
      .then(function (r) {
        if (req !== indexReqRef.current) return;
        if (r && r.ok === false) throw new Error(r.error || t.loadFail);
        var payload = unwrap(r) || {};
        var rows = (payload.tables || []).map(function (tb) { return { table: tb, stats: tb.stats || null }; });
        setIndex(rows);
        setError("");
        setIndexBusy(false);
      })
      .catch(function (e) {
        if (req !== indexReqRef.current) return;
        setError(String(e.message || e));
        setIndex([]);
        setIndexBusy(false);
      });
  }

  function renderIndex() {
    var row = (index || []).filter(function (r) { return r.table.name === active; })[0];
    var tb = row ? row.table : current;
    var st = row && row.stats;
    var indexes = st ? st.indexes || [] : [];
    var hasExtra = indexes.some(function (ix) { return ix.origin !== "pk"; });
    var count = st && st.rows !== undefined ? st.rows : tb && tb.count;
    return h("div", { className: P + "-idx" },
      h("div", { className: P + "-head" },
        h("div", { className: P + "-headmain" },
          h("h2", null, icon("database"), tableLabel(tb), h("span", { className: P + "-code" }, active)),
          h("div", { className: P + "-idxsub" }, t.indexSub)),
        h("button", {
          type: "button", className: P + "-btn", "aria-label": t.refresh, title: t.refresh, "aria-busy": indexBusy ? "true" : "false",
          onClick: function () { loadIndex(); },
        }, icon("refresh"), h("span", { className: P + "-btnlabel" }, t.refresh))),
      st ? h("div", { className: P + "-idxsum" },
        h("span", null, t.idxRows, " ", h("b", null, String(count))),
        h("span", null, t.idxCols, " ", h("b", null, String(st.columnCount === undefined ? (tb.columns || []).length : st.columnCount))),
        h("span", null, fmt(t.idxCount, { n: indexes.length }))) : null,
      indexBusy
        ? options.Skeleton ? h(options.Skeleton, { lang: lang, label: t.loading }) : h("div", { className: P + "-empty", role: "status", "aria-busy": "true" }, t.loading)
        : !st ? h("div", { className: P + "-empty" }, t.idxEmpty)
        : !hasExtra ? h("div", { className: P + "-empty" }, t.idxNoExtra)
        : h("div", { className: P + "-tablewrap" },
          h("table", { className: P + "-table " + P + "-idxtable" },
            h("thead", null, h("tr", null,
              [t.idxName, t.idxColumns, t.idxType, t.idxSource, t.idxRows].map(function (label) {
                return h("th", { scope: "col", key: label }, h("span", { className: P + "-thbtn" }, label));
              }))),
            h("tbody", null, indexes.map(function (ix) {
              return h("tr", { className: P + "-tr", key: ix.name },
                h("td", { className: P + "-cell mono" }, ix.name),
                h("td", { className: P + "-cell mono" }, (ix.columns || []).join(", ") || t.idxNone),
                h("td", { className: P + "-cell" }, ix.origin === "pk" ? t.idxKey : ix.unique ? t.idxUnique : t.idxNormal),
                h("td", { className: P + "-cell" }, /^sqlite_autoindex_/.test(ix.name) ? t.idxAuto : t.idxCreated),
                h("td", { className: P + "-cell num", title: t.idxRowsHelp }, String(count)));
            })))));
  }

  /**
   * 字段页签：按表结构铺字段，空表也能看全（行数据表头也不再只剩「#」）。
   * 列契约在 { name, type, kind?, label?, system?, pk? } 上可选扩 notnull / defaultValue，
   * 服务端没给就不出那两列，旧插件不会多出一排「—」。
   */
  function renderFields() {
    // 字段页签是表结构说明，不看行的可见性：系统列（id/时间戳等）也要列出来，
    // 否则主键永远显示「—」、「系统列」一栏也失去意义。系统列开关只管行数据页签。
    var cols = tableColumns();
    var hasNullable = cols.some(function (c) { return c.notnull === 0 || c.notnull === 1; });
    var hasDefault = cols.some(function (c) { return Object.prototype.hasOwnProperty.call(c, "defaultValue") && c.defaultValue !== null; });
    var headers = [t.fieldName, t.fieldLabel, t.fieldType];
    if (hasNullable) headers.push(t.fieldNullable);
    if (hasDefault) headers.push(t.fieldDefault);
    headers.push(t.fieldPrimary, t.fieldSystem);
    function dashOr(value) { return value === null || value === undefined || value === "" ? t.fieldDash : String(value); }
    return h("div", { className: P + "-idx" },
      h("div", { className: P + "-head" },
        h("div", { className: P + "-headmain" },
          h("h2", null, icon("table"), tableLabel(current), h("span", { className: P + "-code" }, active)),
          h("div", { className: P + "-idxsub" }, fmt(t.fieldsCount, { n: cols.length }) + " · " + t.fieldsSub)),
        h("button", {
          type: "button", className: P + "-btn", "aria-label": t.refresh, title: t.refresh,
          "aria-busy": loadingTables ? "true" : "false",
          onClick: function () { loadTables(); },
        }, icon("refresh"), h("span", { className: P + "-btnlabel" }, t.refresh))),
      loadingTables
        ? options.Skeleton ? h(options.Skeleton, { lang: lang, label: t.loading }) : h("div", { className: P + "-empty", role: "status", "aria-busy": "true" }, t.loading)
        : !cols.length ? h("div", { className: P + "-empty" }, t.fieldsEmpty)
        : h("div", null,
          h("div", { className: P + "-tablewrap" },
            h("table", { className: P + "-table " + P + "-idxtable" },
              h("thead", null, h("tr", null, headers.map(function (label) {
                return h("th", { scope: "col", key: label }, h("span", { className: P + "-thbtn" }, label));
              }))),
              h("tbody", null, cols.map(function (col) {
                var cells = [
                  h("td", { key: "name", className: P + "-cell mono" }, col.name),
                  h("td", { key: "label", className: P + "-cell" }, col.label ? colLabel(col) : t.fieldDash),
                  h("td", { key: "type", className: P + "-cell mono" }, dashOr(col.type && String(col.type).toLowerCase())),
                ];
                if (hasNullable) cells.push(h("td", { key: "null", className: P + "-cell" }, col.notnull === 0 ? t.yes : col.notnull === 1 ? t.no : t.fieldDash));
                if (hasDefault) cells.push(h("td", { key: "default", className: P + "-cell mono" }, dashOr(col.defaultValue)));
                cells.push(h("td", { key: "pk", className: P + "-cell" }, col.pk ? t.yes : t.fieldDash));
                cells.push(h("td", { key: "system", className: P + "-cell" }, col.system ? t.yes : t.no));
                return h("tr", { className: P + "-tr", key: col.name }, cells);
              })))),
          h("div", { className: P + "-idxsub" }, t.fieldsHint)));
  }

  /** 是否按分组展示：任一表带 group 即视为分组目录（宿主数据页），否则保持平铺。 */
  function isGrouped() { return (tables || []).some(function (tb) { return !!tb.group; }); }

  /** 分组顺序按后端下发的顺序；搜索时保留命中项所在的组，整组一起过滤。 */
  function sideGroups() {
    var kw = tableQuery.trim().toLowerCase();
    var out = [];
    var index = {};
    for (var i = 0; i < tables.length; i++) {
      var tb = tables[i];
      if (kw) {
        var hay = (String(tb.name) + " " + tableLabel(tb) + " " + (tb.groupTitle || "")).toLowerCase();
        if (hay.indexOf(kw) < 0) continue;
      }
      var key = tb.group || "";
      if (!index[key]) {
        index[key] = { id: key, title: tb.groupTitle || key, tables: [] };
        out.push(index[key]);
      }
      index[key].tables.push(tb);
    }
    return out;
  }

  /**
   * 左列表的一项：固定一行，主文本用中文名（没有中文名就用表名），右侧是行数徽标。
   * 真实表名只在 title 提示里出现，避免每张表占两行把目录拉长。
   */
  function renderTableButton(tb) {
    var label = tableLabel(tb);
    var count = tb.count === undefined || tb.count === null || tb.count === "" ? "" : String(tb.count);
    return h("button", {
      key: (tb.group || "") + "/" + tb.name, type: "button", className: P + "-stab" + (tb.name === active ? " on" : ""),
      "aria-pressed": tb.name === active,
      title: (label && label !== tb.name ? label + " · " + tb.name : tb.name) + " · " + persistenceText(persistenceOf(tb)),
      onClick: function () { selectTable(tb.name); },
    },
      h("span", { className: P + "-stabname" },
        h("span", { className: P + "-stablabel" }, label || tb.name),
        persistenceBadge(tb),
        count ? h("span", { className: P + "-sidecount" }, count) : null));
  }

  /**
   * 左侧列表：分组时每组一个可折叠标题（箭头 + 域标题 + 表数），表项收进缩进块里
   * 形成「组标题 / 表项」两级；不分组（业务插件表很少）时原样平铺。
   */
  function renderSideList() {
    if (!isGrouped()) return tables.map(renderTableButton);
    var groups = sideGroups();
    if (!groups.length) return h("div", { className: P + "-sideempty" }, t.tableSearchEmpty);
    var nodes = [];
    for (var i = 0; i < groups.length; i++) {
      var g = groups[i];
      var open = groupIsOpen(g.id);
      nodes.push(h("div", {
        key: "g:" + g.id,
        className: P + "-sidegroupblock " + (open ? "on" : "off"),
      },
        h("button", {
          type: "button", className: P + "-sidetoggle", "aria-expanded": open,
          "aria-label": (g.title || t.groupToggle) + " · " + t.groupToggle,
          onClick: function (id, fallback) {
            return function () {
              setGroupOpen(function (prev) {
                var current = Object.prototype.hasOwnProperty.call(prev, id) ? prev[id] === true : (!tableQuery.trim() && id === fallback);
                var next = Object.assign({}, prev);
                next[id] = !current;
                return next;
              });
            };
          }(g.id, defaultGroupId()),
        },
          h("span", { className: P + "-sidechev", "aria-hidden": "true" }),
          h("span", { className: P + "-sidegroup" }, g.title || g.id),
          h("span", { className: P + "-sidecount" }, String(g.tables.length))),
        open ? h("div", { className: P + "-sideitems" }, g.tables.map(renderTableButton)) : null));
    }
    return nodes;
  }

  return {
    showRows: showRows, showFields: showFields, showIndex: showIndex,
    renderIndex: renderIndex, renderFields: renderFields,
    isGrouped: isGrouped, renderSideList: renderSideList,
  };
};
