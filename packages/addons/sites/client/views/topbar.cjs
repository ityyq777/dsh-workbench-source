// 站点列表的顶栏：宽档一行（面包屑 + 搜索 + 标签筛选 + 新建）。
// 窄档同样只有一行：路径 + 搜索图标 + 一个「⋯」——搜索与筛选进抽屉，不在主平面
// 常驻输入框；进入选择模式后整条被替换成「取消 / 已选 N 条 / 全选」。
// 拆出来是为了让 sites-body.cjs 只留状态与取数。
"use strict";

var React = require("react");
var h = React.createElement;
var kit = require("../shared/kit.cjs");
var Icon = kit.Icon;
var text = kit.text;
var TagFilter = require("../ui/tagfilter.cjs");

function Crumbs(p) {
  var lang = p.lang;
  var current = p.current || { id: "0", path: [] };
  var path = current.path || [];
  return h("div", {
    className: "wbs-crumbs",
    ref: p.crumbsRef,
    onWheel: function (e) {
      var box = e.currentTarget;
      if (box.scrollWidth > box.clientWidth) { box.scrollLeft += e.deltaY; e.stopPropagation(); }
    },
  },
    h("button", {
      className: "wbs-crumb home" + (current.id === "0" ? " cur" : ""),
      title: text(lang, "all"),
      "aria-label": text(lang, "all"),
      onClick: function () { p.onHome(); },
    }, h(Icon, { name: "house", size: 13 })),
    path.map(function (node, i) {
      var last = i === path.length - 1;
      return h(React.Fragment, { key: String(node.id) },
        h("span", { className: "wbs-sep", "aria-hidden": "true" }, h(Icon, { name: "chevron-right", size: 11 })),
        h("button", {
          className: "wbs-crumb" + (last ? " cur" : ""),
          title: node.name,
          onClick: function () { p.onCrumb(node, i); },
        }, h(Icon, { name: last ? "folder-open" : "folder", size: 12 }), h("span", null, node.name)),
      );
    }),
  );
}

// 搜索框：回车与放大镜都提交，非空时右侧多一个清空按钮。
function Search(p) {
  var lang = p.lang;
  return h("div", { className: "wbs-search" },
    h("input", {
      value: p.value,
      placeholder: text(lang, "search"),
      "aria-label": text(lang, "search"),
      onChange: function (e) { p.onInput(e.target.value); },
      onKeyDown: function (e) { if (e.key === "Enter") p.onSubmit(); },
    }),
    h("button", { type: "button", title: text(lang, "search"), "aria-label": text(lang, "search"), onClick: p.onSubmit }, h(Icon, { name: "search", size: 14 })),
    p.value ? h("button", { type: "button", title: text(lang, "close"), "aria-label": text(lang, "close"), onClick: p.onClear }, h(Icon, { name: "x", size: 14 })) : null,
  );
}

// 32×32 的图标按钮：窄档顶栏只放得下图标，文字留给读屏（.wbs-sr）。
function IconAction(p) {
  return h("button", {
    type: "button",
    className: "wbs-iconbtn" + (p.on ? " on" : "") + (p.primary ? " primary" : ""),
    title: p.label,
    "aria-label": p.label,
    "aria-pressed": p.pressed === undefined ? undefined : (p.pressed ? "true" : "false"),
    onClick: p.onClick,
    ref: p.btnRef,
  },
    h(Icon, { name: p.icon, size: 16 }),
    h("span", { className: "wbs-sr" }, p.label),
    p.badge ? h("span", { className: "wbs-badge", "aria-hidden": "true" }, p.badge) : null,
  );
}

// 选择模式顶栏：整条替换掉搜索与筛选，避免误触其它动作。
function SelectBar(p) {
  var lang = p.lang;
  return h("div", { className: "wbs-topbar wbs-selbar" },
    h("button", { type: "button", className: "wbs-iconbtn", title: text(lang, "exitSelect"), "aria-label": text(lang, "exitSelect"), onClick: p.onExit },
      h(Icon, { name: "x", size: 16 }), h("span", { className: "wbs-sr" }, text(lang, "exitSelect"))),
    h("span", { className: "wbs-selcount", "aria-live": "polite" }, text(lang, "selectTitle", { n: p.count })),
    h("div", { className: "wbs-grow" }),
    h("button", { type: "button", className: "wbs-btn sm", onClick: p.onToggleAll },
      h(Icon, { name: p.allSelected ? "check" : "check-square", size: 13 }), text(lang, "selectAll")),
  );
}

function Topbar(p) {
  var lang = p.lang;
  var compact = !!p.compact;
  if (compact && p.selectOn) {
    return SelectBar({
      lang: lang,
      count: p.selectedCount,
      allSelected: p.allSelected,
      onToggleAll: p.onToggleAll,
      onExit: p.onExit,
    });
  }

  // 窄档：一行、三个入口。搜索与「⋯」都开抽屉，顶栏不再并排摆工具。
  if (compact) {
    return h("div", { className: "wbs-topbar wbs-topbar-slim" },
      Crumbs(p),
      IconAction({
        icon: "search",
        label: text(lang, "searchTitle"),
        on: !!p.textQuery,
        onClick: p.onOpenSearch,
      }),
      IconAction({
        icon: "more-horizontal",
        label: text(lang, "more"),
        badge: (p.filterCount || 0) + (p.textQuery ? 1 : 0),
        on: (p.filterCount || 0) > 0 || !!p.textQuery,
        onClick: p.onOpenMenu,
        btnRef: p.menuBtnRef,
      }),
    );
  }

  var treeBtn = !p.treeCollapsed ? null : h("button", { type: "button", className: "wbs-btn sm", title: text(lang, "showTree"), onClick: p.onShowTree },
    h(Icon, { name: "chevron-right", size: 13 }), text(lang, "directory"));

  var actions = h("div", { className: "wbs-topactions" },
    treeBtn,
    Search({
      lang: lang,
      value: p.searchInput,
      onInput: p.onSearchInput,
      onSubmit: p.onSearch,
      onClear: p.onClearSearch,
    }),
    h(TagFilter, {
      api: p.api, text: function (k) { return text(lang, k); }, Icon: Icon, visible: p.tagsVisible,
      ids: p.tagFilter, reloadKey: p.tagReload,
      onChange: p.onTags,
    }),
    h("div", { className: "wbs-grow" }),
    p.selectedCount
      ? h("button", { type: "button", className: "wbs-btn danger", onClick: p.onDeleteSelected },
        h(Icon, { name: "trash", size: 13 }), text(lang, "deleteSelected") + " (" + p.selectedCount + ")")
      : null,
    h("button", { type: "button", className: "wbs-btn primary", onClick: p.onCreate }, h(Icon, { name: "plus", size: 14 }), text(lang, "newSite")),
  );

  return h("div", { className: "wbs-topbar" }, Crumbs(p), actions);
}

// 已生效的筛选：一条 chip 行，全部清掉后整行消失（窄档顶栏不再常驻标签下拉）。
function FilterBar(p) {
  var lang = p.lang;
  return h("div", { className: "wbs-filterbar" },
    p.textQuery ? h("span", { className: "wbs-chip" }, text(lang, "search") + "：" + p.textQuery,
      h("button", { type: "button", "aria-label": text(lang, "clearFilter"), onClick: p.onClearText }, h(Icon, { name: "x", size: 12 }))) : null,
    p.tagCount ? h("span", { className: "wbs-chip" }, text(lang, "filter") + " · " + p.tagCount,
      h("button", { type: "button", "aria-label": text(lang, "clearFilter"), onClick: p.onClearTags }, h(Icon, { name: "x", size: 12 }))) : null,
    h("button", { type: "button", className: "wbs-btn sm", onClick: p.onClearAll }, text(lang, "clearFilter")),
  );
}

module.exports = { Topbar: Topbar, Crumbs: Crumbs, IconAction: IconAction, FilterBar: FilterBar };
