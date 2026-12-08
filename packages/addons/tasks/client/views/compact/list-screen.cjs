// 窄屏列表屏。整屏只有这里在滚动，顶栏、作用域行、chips 与底条都不动（§4.1）。
//
// 屏本身不持有数据：状态在 tasks-state.cjs，面板栈与导航在 compact-view.cjs。
// 这里只负责把「当前状态」翻译成「顶栏 + 作用域行 + 两排 chips + 卡片列表 + 底条」。
"use strict";
var DS = require("../../../../lib/dropdown-select.cjs");

var CL = require("../../../../lib/card-list.cjs");
var QM = require("../../../../lib/quick-menu.cjs");
var SB = require("../../../../lib/sticky-bar.cjs");

module.exports = function createListScreen(deps) {
  var React = deps.React, h = React.createElement;
  var Icon = deps.Icon, cx = deps.cx;
  var TaskCardCompact = require("../../item/task-card-compact.cjs")(deps);

  var PER_PAGE = [12, 24, 48, 96];

  /** 生效条件数：只有 ≥2 才在目录按钮上显示数字，1 个条件不值得占一个角标（§4.3）。 */
  function activeCount(value, tagIds, missing) {
    var n = value.statuses.length ? 1 : 0;
    ["publish", "done", "shutdown", "claimed", "target"].forEach(function (key) {
      if (value[key] && (value[key].from || value[key].to)) n += 1;
    });
    if ((value.priority.min && value.priority.min !== "0") || (value.priority.max && value.priority.max !== "10")) n += 1;
    if ((value.difficulty.min && value.difficulty.min !== "0") || (value.difficulty.max && value.difficulty.max !== "5")) n += 1;
    if (value.workspaceIds && value.workspaceIds.length) n += 1;
    if (value.noWorkspace) n += 1;
    if (tagIds && tagIds.length) n += 1;
    if (missing) n += 1;
    return n;
  }

  /** 底条：普通模式「翻页 + 每页 + 新建」，选择模式换成操作条（§4.6）。 */
  function BottomBar(props) {
    var m = props.m, t = m.t;
    if (m.selectionMode) {
      var none = !m.selectedIds.size;
      return h(SB.StickyBar, { h: h, tone: "accent", flow: "inline", label: t.select },
        h("button", {
          type: "button", className: "wbtc-btn", disabled: none,
          onClick: function () { m.claimSelected(); },
        }, h(Icon, { name: "check", size: 15 }), t.claimSelected),
        h("button", {
          type: "button", className: "wbtc-btn is-danger", disabled: none,
          onClick: function () { m.batchDelete(); },
        }, h(Icon, { name: "trash", size: 15 }), t.batchDelete),
        h("button", {
          type: "button", className: "wbtc-btn", disabled: none,
          onClick: function () { m.openSelected(); },
        }, h(Icon, { name: "more", size: 15 }), t.more)
      );
    }
    var pages = m.totalPages || 1;
    return h(SB.StickyBar, { h: h, flow: "inline", label: t.title },
      h("div", { className: "wbtc-pager" },
        h("button", {
          type: "button", className: "wbtc-icon", "aria-label": t.page,
          disabled: m.pageNumber <= 1,
          onClick: function () { m.setPageNumber(Math.max(1, m.pageNumber - 1)); },
        }, h(Icon, { name: "left", size: 17 })),
        h("span", { className: "wbtc-pageno", "aria-live": "polite" }, m.pageNumber + " / " + pages),
        h("button", {
          type: "button", className: "wbtc-icon", "aria-label": t.page,
          disabled: m.pageNumber >= pages,
          onClick: function () { m.setPageNumber(Math.min(pages, m.pageNumber + 1)); },
        }, h(Icon, { name: "right", size: 17 }))
      ),
      h(DS.Select, {
        className: "wbtc-perpage",
        "aria-label": t.perPage,
        value: String(m.pageSize),
        onChange: function (e) { m.setPageSize(Number(e.target.value)); m.setPageNumber(1); },
      }, PER_PAGE.map(function (n) {
        // 选项只写数字：底条在 320 宽时每页切换只剩 ~50px，写「每页 12」会被浏览器截成省略号；
        // 含义由 select 的 aria-label 承担。
        return h("option", { key: n, value: String(n) }, String(n));
      })),
      h("button", {
        type: "button", className: "wbtc-primary",
        onClick: props.onNew,
      }, h(Icon, { name: "plus", size: 17 }), h("span", { className: "wbtc-primary-label" }, t.newTask))
    );
  }

  /** 长按目标元素的矩形；拿不到（测试里的事件对象）时返回 undefined，由坐标兜底。 */
  function rectOf(target) {
    if (!target || typeof target.getBoundingClientRect !== "function") return undefined;
    var rect = target.getBoundingClientRect();
    return rect && rect.width >= 0 ? rect : undefined;
  }

  /**
   * 快捷面板的动作表：与详情屏「更多」、动作底 sheet 同一套语义，只是就地弹出。
   * 删除走面板内的二次确认（`confirm`），不用 window.confirm——窄屏系统弹窗会压住底条。
   */
  function quickItems(model, viewProps, task) {
    var m = model;
    var t = m.t;
    var openLike = String(task.status) === "0" || String(task.status) === "4";
    var items = [
      { key: "edit", label: t.edit, icon: icon("pencil"), onSelect: function () { viewProps.onEdit(task); } },
      openLike
        ? { key: "done", label: t.complete, icon: icon("check"), onSelect: function () { viewProps.onDone(task); } }
        : { key: "restart", label: t.restart, icon: icon("restart"), onSelect: function () { viewProps.onRestart(task); } },
      { key: "timeline", label: t.timeline, icon: icon("timeline"), onSelect: function () { viewProps.onTimeline(task); } },
      {
        key: "select", label: t.select, icon: icon("select"),
        onSelect: function () { m.setSelectionMode(true); m.toggleSelect(task.id); },
      },
      {
        key: "delete", label: t.del, tone: "danger", icon: icon("trash"),
        confirm: { text: t.deleteTaskConfirm, label: t.del },
        onSelect: function () { m.deleteTask(task); },
      },
    ];
    return items;
  }

  function icon(name) {
    return function render() { return h(Icon, { name: name, size: 15 }); };
  }

  function ListScreen(props) {
    var m = props.m, t = m.t, bars = props.bars, view = props.view;
    // 矮窗（横向手机，390 高）时纵向预算被顶栏/作用域行/chips/底条吃光，先砍预设 chips：
    // 状态 chips 保语义，预设只是快捷方式，可以从「更多」里进筛选面板再用（§3 允许收进面板）。
    var dense = props.dense === true;
    // 列数也由壳定：双列档把卡片码成两列，单列档保持一条流水（这里只决定类名，不量宽度）。
    var twoCol = props.columns === 2;
    var records = (m.data && m.data.records) || [];
    var total = m.data && typeof m.data.total === "number" ? m.data.total : 0;
    var path = m.currentPath || [];
    var nodeName = path.length ? String(path[path.length - 1].name || "") : "";
    var listRef = React.useRef ? React.useRef(null) : { current: null };
    // 长按快捷面板：记住被按住的那条任务与按下的位置（贴卡片弹，不跳到屏幕底部）。
    var menuS = React.useState(null), menu = menuS[0], setMenu = menuS[1];

    // 返回恢复：滚动位置从容器上回填，焦点回到被点开的那张卡（§4.4）。
    // 返回时列表会重新挂载、数据也会重新拉一次，卡片先按骨架渲一轮再按真实高度重排，
    // 中间任何一次重排都会把 scrollTop 打回 0。所以不是「设一次就好」，而是在几拍上重复落，
    // 直到最后一次仍然成立；只有「刚从详情返回」才做，翻页时不会把用户拽回原处。
    React.useEffect(function () {
      if (!view.needRestore || !view.needRestore.current) return undefined;
      if (!listRef.current || !records.length) return undefined;
      var target = view.scrollPos.current || 0;
      var timers = [];
      function apply() {
        var el = listRef.current;
        if (!el) return;
        if (Math.abs(el.scrollTop - target) > 1) el.scrollTop = target;
        if (!view.focusId) return;
        var card = el.querySelector('[data-task-id="' + view.focusId + '"]');
        if (card && card.focus && document.activeElement !== card) card.focus();
      }
      [16, 80, 200, 400].forEach(function (delay) {
        timers.push(setTimeout(apply, delay));
      });
      return function () {
        timers.forEach(function (id) { clearTimeout(id); });
        view.needRestore.current = false;
      };
    }, [records.length]);

    // 顶栏副标题只放「现在在哪个目录」；条数归作用域行，两处都写会互相打架。
    var sub = m.titleKey ? t.searchCount.replace("{n}", String(total)) : nodeName;

    var headProps = {
      t: t,
      selection: m.selectionMode
        ? {
          count: m.selectedIds.size,
          onCancel: function () { m.clearSelection(); m.setSelectionMode(false); },
          onSelectAll: function () {
            var next = new Set(m.selectedIds);
            var allOn = records.length && records.every(function (r) { return next.has(String(r.id)); });
            records.forEach(function (r) {
              if (allOn) next.delete(String(r.id)); else next.add(String(r.id));
            });
            m.setSelectedIds(next);
          },
          onClear: function () { m.clearSelection(); },
        }
        : null,
      total: total,
      title: t.records,
      sub: sub,
      backDisabled: m.selectionMode ? false : path.length < 2,
      onBack: props.onBack,
      onTitleClick: function () { view.openCatalog(); },
      searchOpen: view.searchOpen,
      searchValue: m.searchDraft,
      searchInput: function (v) { m.setSearchDraft(v); },
      searchSubmit: function () { m.setTitleKey(m.searchDraft); m.setPageNumber(1); },
      searchClose: function () {
        view.setSearchOpen(false);
        m.setSearchDraft(""); m.setTitleKey(""); m.setPageNumber(1);
      },
      onSearch: function () { view.setSearchOpen(!view.searchOpen); },
      onMore: function () { view.openMore(); },
    };

    // 空态分两种：目录本来就空 → 引导新建；搜索没命中 → 引导清除条件，
    // 否则用户会以为「这个目录没有任务」，其实是搜索词还挂在那里（§7 空态）。
    var emptyNode = h("div", { className: "wbtc-empty" },
      h(Icon, { name: "list", size: 26 }),
      h("div", null, m.titleKey ? t.emptySearch : t.emptyDir),
      m.titleKey
        ? h("button", { type: "button", className: "wbtc-btn", onClick: function () {
            m.setSearchDraft(""); m.setTitleKey(""); m.setPageNumber(1);
          } },
          h(Icon, { name: "close", size: 15 }), t.clear)
        : h("button", { type: "button", className: "wbtc-btn", onClick: props.onNew },
          h(Icon, { name: "plus", size: 15 }), t.newTask));

    // 列表容器兼下拉刷新：拖动由共享 PullRefresh 接管（阈值 60px，未到阈值松手回弹到 0），
    // 滚动位置仍旧记在 view.scrollPos 上，切详情返回时按原样落回。
    var list = h(CL.PullRefresh, {
      h: h, React: React,
      className: "wbtc-list",
      scrollRef: listRef,
      onScroll: function (e) {
        view.scrollPos.current = e.currentTarget.scrollTop;
        // 同时写回状态层：换档重挂时新壳从这里接着滚，而不是回到顶部。
        if (typeof m.setScrollTop === "function") m.setScrollTop(e.currentTarget.scrollTop);
      },
      onRefresh: function () { return m.refreshList(); },
      refreshingLabel: t.refreshing,
      releaseLabel: t.releaseRefresh,
      disabled: m.selectionMode || m.loading,
    },
      h(CL.CardList, {
        h: h, React: React,
        items: records,
        keyOf: function (item) { return String(item.id); },
        loading: m.loading && !records.length,
        className: "wbtc-cards",
        empty: emptyNode,
        error: m.error ? t.error + m.error : null,
        onRetry: function () { m.refreshList(); },
        retryLabel: t.refresh,
        onItemClick: function (item) {
          if (m.selectionMode) { m.toggleSelect(item.id); return; }
          // 直接把当前滚动位置交给上层：只靠 onScroll 记录会在某些浏览器里漏掉最后一次
          // 惯性滚动，返回时就会跳回顶部。
          props.onDetail(item, listRef.current ? listRef.current.scrollTop : 0);
        },
        // 长按就地弹快捷面板（贴着卡片，与手指位置同处）：编辑/完成/时间线/选择/删除一次到位，
        // 不用先进详情屏。单击仍由 CardRow 的 consume() 与长按分开，两者不互抢。
        onItemLongPress: function (item, point) { setMenu({ task: item, point: point || {} }); },
        renderItem: function (item) {
          return h(TaskCardCompact, {
            t: t, lang: m.lang, task: item, keyword: m.titleKey,
            selectionMode: m.selectionMode,
            checked: m.selectedIds.has(String(item.id)),
            onCheck: function () { m.toggleSelect(item.id); },
            onKeyboardOpen: function (x) {
              if (m.selectionMode) { m.toggleSelect(x.id); return; }
              props.onDetail(x);
            },
          });
        },
      })
    );

    return h("div", { className: "wbtc-screen" + (twoCol ? " wbtc-screen-2col" : ""), "data-dense": dense ? "true" : undefined },
      h(bars.TopBar, headProps),
      m.selectionMode ? null : h(bars.ScopeRow, {
        t: t,
        path: path,
        title: t.title,
        count: total,
        onPick: function (p, i, arr) { m.pickPath(p, i, arr); },
        onCatalog: function () { view.openCatalog(); },
        onFilter: function () { view.openFilter(); },
        filterCount: activeCount(m.filterValue, m.filterTagIds, m.difficultyMissing),
      }),
      m.selectionMode ? null : h("div", { className: "wbtc-chips" },
        h(bars.StatusChips, {
          t: t, lang: m.lang, value: m.filterValue,
          onChange: function (next) { m.setFilterValue(next); m.setPageNumber(1); },
        })),
      m.selectionMode || dense ? null : h(bars.PresetChips, {
        t: t, lang: m.lang, value: m.filterValue,
        onChange: function (next) { m.setFilterValue(next); m.setPageNumber(1); },
      }),
      list,
      h(BottomBar, { m: m, onNew: props.onNew }),
      menu ? h(QM.QuickMenu, {
        h: h, React: React,
        x: menu.point.clientX || 0,
        y: menu.point.clientY || 0,
        // 有卡片矩形就贴卡片下沿（与卡片同位置）；拿不到时退回按下坐标。
        anchorRect: rectOf(menu.point.target),
        label: t.actions,
        width: 196,
        items: quickItems(m, props, menu.task),
        onClose: function () { setMenu(null); },
      }) : null
    );
  }

  return { ListScreen: ListScreen, BottomBar: BottomBar, activeCount: activeCount, PER_PAGE: PER_PAGE };
};
