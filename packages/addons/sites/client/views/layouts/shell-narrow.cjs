// 最窄一档壳（≤519）：一行一个站点，追加式加载，顶栏只留路径、一个主按钮和一个「⋯」。
// 搜索、标签筛选、目录、选择、删除所选全部收进「⋯」菜单打开的面板；
// 不再有页码概念（LoadMore 往回捞），也没有常驻搜索框——一屏只做一件事。
"use strict";

var React = require("react");
var h = React.createElement;
var PS = require("../../../../lib/panel-host.cjs");
var kit = require("../../shared/kit.cjs");
var text = kit.text;
var TB = require("../parts/topbar.cjs");
var RowsView = require("../parts/cards-view.cjs").RowsView;
var LoadMore = require("../parts/list-view.cjs").LoadMore;
var SParts = require("./shell-parts.cjs");
var useSitesState = require("./sites-state.cjs").useSitesState;

function SitesNarrow(props) {
  var lang = props.lang || "zh";
  var cfg = props.cfg || {};
  // append：列表只追加不翻页；panel：目录/筛选/详情/表单都进面板栈。
  var m = useSitesState({ api: props.api, lang: lang, cfg: cfg, paging: "append", form: "panel" });
  var scroll = SParts.useListScroll(m);
  var crumbsRef = React.useRef(null);
  var menuBtnRef = React.useRef(null);

  React.useEffect(function () {
    var box = crumbsRef.current;
    if (box) box.scrollLeft = box.scrollWidth;
  }, [m.current.id, (m.current.path || []).length]);

  var topbar = m.selectOn ? SParts.SelectTopbar({ m: m }) : h("div", { className: "wbs-topbar wbs-topbar-slim wbs-topbar-narrow" },
    SParts.Crumbs({ m: m, crumbsRef: crumbsRef }),
    h(TB.IconAction, {
      icon: "plus", primary: true, label: text(lang, "newSite"),
      onClick: m.openCreate,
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
      h(RowsView, {
        lang: lang, sites: m.sites, loading: m.loading, filtered: m.filtered,
        selectOn: m.selectOn, selected: m.selected,
        onToggleSelect: m.toggleSelected,
        onLongPress: m.startSelect,
        onOpen: m.openDetail,
        onClearFilter: m.clearFilter,
      }),
    ),
    h(LoadMore, {
      lang: lang, sites: m.sites, total: m.total, hasMore: m.hasMore,
      loading: m.loading, onLoadMore: m.loadMore,
    }),
    SParts.BatchBar({ m: m }),
  );

  var body = h(PS.PanelHost, { h: h, React: React, store: m.panels }, main);
  return SParts.Root({ m: m, layout: "narrow", children: body });
}

module.exports = { SitesNarrow: SitesNarrow };
