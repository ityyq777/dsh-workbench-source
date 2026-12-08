// 中档壳（520–899 之间、宽档阈值以内的平板与横屏手机）：单列文档流，目录进抽屉，表格去掉创建时间列。
// 与宽档的差别是结构性的——没有分栏、没有行内展开，点站点名进整屏详情；
// 与紧凑档的差别是还保留表格与页码。这些都是写死的，不靠宽度规则改结构。
"use strict";

var React = require("react");
var h = React.createElement;
var PS = require("../../../../lib/panel-host.cjs");
var kit = require("../../shared/kit.cjs");
var Icon = kit.Icon;
var text = kit.text;
var TB = require("../parts/topbar.cjs");
var TagFilter = require("../../ui/tagfilter.cjs");
var TableView = require("../parts/list-view.cjs").TableView;
var Pager = require("../parts/list-view.cjs").Pager;
var MP = require("../parts/main-parts.cjs");
var SParts = require("./shell-parts.cjs");
var useSitesState = require("./sites-state.cjs").useSitesState;

function SitesMid(props) {
  var lang = props.lang || "zh";
  var cfg = props.cfg || {};
  var m = useSitesState({ api: props.api, lang: lang, cfg: cfg, paging: "pages", form: "dialog" });
  var scroll = SParts.useListScroll(m);
  var crumbsRef = React.useRef(null);
  var treeBtnRef = React.useRef(null);

  React.useEffect(function () {
    var box = crumbsRef.current;
    if (box) box.scrollLeft = box.scrollWidth;
  }, [m.current.id, (m.current.path || []).length]);

  // 抽屉关掉后把焦点还给打开它的按钮，键盘用户不会掉到页面开头。
  function openTree() {
    m.openTree();
  }

  var topbar = m.selectOn ? SParts.SelectTopbar({ m: m }) : h("div", { className: "wbs-topbar" },
    SParts.Crumbs({ m: m, crumbsRef: crumbsRef }),
    h("div", { className: "wbs-topactions" },
      h(TB.IconAction, { icon: "folder-tree", label: text(lang, "directory"), onClick: openTree, btnRef: treeBtnRef }),
      TB.SearchBox({
        lang: lang, value: m.searchInput,
        onInput: m.setSearchInput, onSubmit: m.submitSearch, onClear: m.clearSearch,
      }),
      h(TagFilter, {
        api: m.api, text: function (k) { return text(lang, k); }, Icon: Icon,
        visible: m.tagsVisible, ids: m.tagFilter, reloadKey: m.tagReload,
        onChange: m.setTagFilter,
      }),
      h("div", { className: "wbs-grow" }),
      SParts.NewSiteButton({ m: m }),
    ),
  );

  // 表格里不放操作列以外的行内展开：点站点名就是进详情屏。
  function renderActions(site) {
    return MP.Actions({
      lang: lang, site: site, expandedRow: null, dense: true,
      onToggle: function () {},
      onOpenDetail: m.openDetail,
      onEdit: m.openEdit,
      onDelete: m.openDeleteSite,
    });
  }

  var main = h("section", { className: "wbs-main" },
    topbar,
    SParts.ErrorStrip({ m: m }),
    h("div", { className: "wbs-scroll", ref: scroll.ref, onScroll: scroll.onScroll },
      h(TableView, {
        lang: lang, sites: m.sites, loading: m.loading, filtered: m.filtered,
        columns: "mid", expandable: false, tagsVisible: m.tagsVisible,
        sortCol: m.sortCol, sortIcon: m.sortIcon, onSort: m.sortBy,
        allSelected: m.allSelected, onToggleAll: m.toggleAll,
        selected: m.selected, onToggleSelect: m.toggleSelected,
        expandedId: "",
        onOpenName: m.openDetail,
        renderActions: renderActions,
        renderDetail: null,
        onClearFilter: m.clearFilter,
      }),
    ),
    h(Pager, {
      lang: lang, total: m.total, page: m.page, pages: m.pages,
      onPage: m.setPage, pageSize: m.pageSize, onPageSize: m.setPageSize,
      showPageSize: false,
    }),
  );

  // 点名字进详情：表格没有展开行，详情只能走面板栈。
  var body = h(PS.PanelHost, { h: h, React: React, store: m.panels }, main);
  return SParts.Root({ m: m, layout: "mid", children: body });
}

module.exports = { SitesMid: SitesMid };
