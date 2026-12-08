// 宽档列表：六列（有标签时）表格 + 常规五枚行内操作；展开详情塞在下一行。
// 窄档不用这里（见 cards-view.cjs），但两侧共用同一份「行内操作」与「展开详情」渲染。
"use strict";

var React = require("react");
var h = React.createElement;
var kit = require("../shared/kit.cjs");
var Icon = kit.Icon;
var text = kit.text;
var DS = require("../../../lib/dropdown-select.cjs");

function TableView(p) {
  var lang = p.lang;
  var sites = p.sites || [];
  var tagsVisible = !!p.tagsVisible;
  var colCount = tagsVisible ? 6 : 5;
  return h("div", { className: "wbs-tablewrap" },
    h("table", { className: "wbs-table" },
      h("colgroup", null,
        h("col", { style: { width: 34 } }),
        h("col", null),
        tagsVisible ? h("col", { style: { width: 200 } }) : null,
        h("col", { style: { width: 96 } }),
        h("col", { style: { width: 96 } }),
        h("col", { style: { width: 252 } }),
      ),
      h("thead", null,
        h("tr", null,
          h("th", null, h("input", { type: "checkbox", checked: p.allSelected, onChange: p.onToggleAll, "aria-label": text(lang, "selectAll") })),
          h("th", null, text(lang, "siteCol")),
          tagsVisible ? h("th", { className: "wbs-c-tags" }, text(lang, "tagCol")) : null,
          h("th", { className: "wbs-th-sort wbs-c-create" + (p.sortCol === "create_time" ? " on" : ""), onClick: function () { p.onSort("create_time"); } },
            h("span", { className: "wbs-th-label" }, text(lang, "createTime"), p.sortIcon("create_time"))),
          h("th", { className: "wbs-th-sort wbs-c-update" + (p.sortCol === "update_time" ? " on" : ""), onClick: function () { p.onSort("update_time"); } },
            h("span", { className: "wbs-th-label" }, text(lang, "updateTime"), p.sortIcon("update_time"))),
          h("th", null, text(lang, "actions")),
        ),
      ),
      h("tbody", null,
        p.loading ? h("tr", null, h("td", { colSpan: colCount }, h("div", { className: "wbs-loading" }, text(lang, "loading")))) : null,
        !p.loading && !sites.length ? h("tr", null, h("td", { colSpan: colCount },
          h("div", { className: "wbs-empty" },
            h("span", { className: "wbs-empty-ico" }, h(Icon, { name: p.filtered ? "filter" : "folder-open", size: 24 })),
            h("b", null, p.filtered ? text(lang, "filteredEmpty") : text(lang, "empty")),
            p.filtered
              ? h("button", { type: "button", className: "wbs-btn sm", onClick: p.onClearFilter }, text(lang, "clearFilter"))
              : h("span", null, text(lang, "emptyHint")),
          ),
        )) : null,
        !p.loading ? sites.map(function (s) {
          var row = h("tr", { key: s.id },
            h("td", null, h("input", { type: "checkbox", checked: !!p.selected[s.id], onChange: function () { p.onToggleSelect(s); }, "aria-label": text(lang, "pick") })),
            h("td", null,
              s.defaultLink
                ? h("a", { className: "wbs-site-name", href: s.defaultLink, target: "_blank", rel: "noreferrer noopener", title: s.defaultLink }, s.siteName)
                : h("div", { className: "wbs-site-name", title: s.siteName }, s.siteName),
              s.description ? h("div", { className: "wbs-site-desc", title: s.description }, s.description) : null,
            ),
            tagsVisible ? h("td", { className: "wbs-c-tags" }, s.tags && s.tags.length ? h("div", {
              className: "wbs-tagstrip",
              onWheel: function (e) {
                if (e.currentTarget.scrollWidth > e.currentTarget.clientWidth) { e.currentTarget.scrollLeft += e.deltaY; e.stopPropagation(); }
              },
            }, s.tags.map(function (t) {
              return h("span", { className: "wbs-chip", key: t.id, title: t.name }, t.name);
            })) : h("span", { className: "wbs-muted" }, "—")) : null,
            h("td", { className: "wbs-muted wbs-c-create" }, s.createTime || "—"),
            h("td", { className: "wbs-muted wbs-c-update" }, s.updateTime || "—"),
            h("td", null, p.renderActions(s)),
          );
          if (p.expandedId !== s.id) return row;
          return h(React.Fragment, { key: s.id + ":detail" },
            row,
            h("tr", { className: "wbs-expand" }, h("td", { colSpan: colCount }, p.renderDetail(s))),
          );
        }) : null,
      ),
    ),
  );
}

function Pager(p) {
  var lang = p.lang;
  return h("div", { className: "wbs-pager" },
    h("span", null, text(lang, "total", { n: p.total })),
    h("button", {
      type: "button", className: "wbs-btn sm icononly", title: text(lang, "prev"), "aria-label": text(lang, "prev"),
      disabled: p.page <= 1, onClick: function () { p.onPage(Math.max(1, p.page - 1)); },
    }, h(Icon, { name: "chevron-left", size: 14 })),
    h("span", { className: "wbs-pager-pos" }, p.page + " / " + p.pages),
    h("button", {
      type: "button", className: "wbs-btn sm icononly", title: text(lang, "next"), "aria-label": text(lang, "next"),
      disabled: p.page >= p.pages, onClick: function () { p.onPage(Math.min(p.pages, p.page + 1)); },
    }, h(Icon, { name: "chevron-right", size: 14 })),
    p.showPageSize === false ? null : h(DS.Select, {
      value: p.pageSize,
      "aria-label": text(lang, "perPage"),
      onChange: function (e) { p.onPageSize(Number(e.target.value)); },
    }, [16, 30, 50].map(function (n) { return h("option", { key: n, value: n }, n + " / 页"); })),
  );
}

module.exports = { TableView: TableView, Pager: Pager };
