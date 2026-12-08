// 紧凑档壳（≤759）：一屏一件事。目录、筛选、详情、表单全部进面板栈，主平面只有卡片流。
// 顶栏压缩成一行三个入口（路径 / 搜索 / 更多），标签筛选不再常驻下拉，改在筛选面板里选。
"use strict";

var React = require("react");
var h = React.createElement;
var PS = require("../../../../lib/panel-host.cjs");
var kit = require("../../shared/kit.cjs");
var text = kit.text;
var TB = require("../parts/topbar.cjs");
var CardsView = require("../parts/cards-view.cjs").CardsView;
var Pager = require("../parts/list-view.cjs").Pager;
var SParts = require("./shell-parts.cjs");
var useSitesState = require("./sites-state.cjs").useSitesState;

function SitesCompact(props) {
  var lang = props.lang || "zh";
  var cfg = props.cfg || {};
  // panel：目录/筛选/详情/表单都进面板栈；pages：卡片流仍用页码翻页。
  var m = useSitesState({ api: props.api, lang: lang, cfg: cfg, paging: "pages", form: "panel" });
  var scroll = SParts.useListScroll(m);
  var crumbsRef = React.useRef(null);
  var menuBtnRef = React.useRef(null);

  React.useEffect(function () {
    var box = crumbsRef.current;
    if (box) box.scrollLeft = box.scrollWidth;
  }, [m.current.id, (m.current.path || []).length]);

  // 顶栏只有三个入口：路径、搜索（其实是筛选面板，搜索框在面板顶部）、更多。
  var topbar = m.selectOn ? SParts.SelectTopbar({ m: m }) : h("div", { className: "wbs-topbar wbs-topbar-slim" },
    SParts.Crumbs({ m: m, crumbsRef: crumbsRef }),
    h(TB.IconAction, {
      icon: "search", label: text(lang, "searchTitle"), on: !!m.textQuery,
      onClick: m.openFilter,
    }),
    h(TB.IconAction, {
      icon: "more-horizontal", label: text(lang, "more"),
      on: (m.tagFilter.length > 0) || !!m.textQuery,
      badge: m.tagFilter.length + (m.textQuery ? 1 : 0),
      onClick: m.openMenu, btnRef: menuBtnRef,
    }),
  );

  var main = h("section", { className: "wbs-main" },
    topbar,
    SParts.ErrorStrip({ m: m }),
    m.filtered
      ? TB.FilterBar({
        lang: lang, textQuery: m.textQuery, tagCount: m.tagFilter.length,
        onClearText: m.clearSearch, onClearTags: function () { m.setTagFilter([]); },
        onClearAll: m.clearFilter,
      })
      : null,
    h("div", { className: "wbs-scroll", ref: scroll.ref, onScroll: scroll.onScroll },
      h(CardsView, {
        lang: lang, sites: m.sites, loading: m.loading, filtered: m.filtered,
        selectOn: m.selectOn, selected: m.selected,
        onToggleSelect: m.toggleSelected,
        onLongPress: m.startSelect,
        onOpen: m.openDetail,
        onClearFilter: m.clearFilter,
      }),
    ),
    h(Pager, {
      lang: lang, total: m.total, page: m.page, pages: m.pages,
      onPage: m.setPage, pageSize: m.pageSize, onPageSize: m.setPageSize,
      showPageSize: false,
    }),
    SParts.BatchBar({ m: m }),
  );

  var body = h(PS.PanelHost, { h: h, React: React, store: m.panels }, main);
  return SParts.Root({ m: m, layout: "compact", children: body });
}

module.exports = { SitesCompact: SitesCompact };
