// 站点记录页主体：目录树 + 顶栏 + 列表 + 面板栈 + 弹窗装配。
// 窄档（宿主按 client.src.cjs 的 display 声明裁决出 variant:"compact"，样式用 :where([data-wb-lt600])）
// 把目录与筛选收进面板栈、表格换卡片；宽档仍是可拖拽的左右分栏 + 六列表格。两侧共用同一份取数与操作。
var React = require("react");
var h = React.createElement;
var useState = React.useState;
var useEffect = React.useEffect;
var useRef = React.useRef;
var IT = require("../../../lib/icon-toggle.cjs");
var SP = require("../../../lib/split-panel.cjs");
// 窄档的屏 + 面板栈走共享层；形态由宿主 view-outlet 按声明裁决，插件不自己量视口。
var PS = require("../../../lib/panel-host.cjs");
var kit = require("../shared/kit.cjs");
var Icon = kit.Icon;
var text = kit.text;
var hostHasAddon = kit.hostHasAddon;
var errText = kit.errText;
var callApi = kit.callApi;
var Overlays = require("./modals.cjs").Overlays;
var Topbar = require("./topbar.cjs").Topbar;
var FilterBar = require("./topbar.cjs").FilterBar;
var TableView = require("./list-view.cjs").TableView;
var Pager = require("./list-view.cjs").Pager;
var CardsView = require("./cards-view.cjs").CardsView;
var MP = require("./main-parts.cjs");
var morePanel = require("./more-panel.cjs");
var useTree = require("./tree-data.cjs").useTree;
var filterPanel = require("./filter-panel.cjs");
var formPanel = require("./form-panel.cjs");

function SitesViewBody(props) {
  var api = props.api;
  var lang = props.lang || "zh";
  var cfg = props.cfg || {};
  var cfgSize = Math.floor(Number(cfg["list.pageSize"]));
  if (!(cfgSize > 0)) cfgSize = 16;
  var cfgSortCol = ["update_time", "create_time", "site_name"].indexOf(cfg["list.sortColumn"]) >= 0 ? cfg["list.sortColumn"] : "update_time";
  var cfgSortOrder = cfg["list.sortOrder"] === "asc" ? "asc" : "desc";
  var cfgConfirm = cfg["ui.confirmDelete"] !== false;
  var cfgToast = Math.floor(Number(cfg["ui.toastDuration"]));
  if (!(cfgToast >= 800)) cfgToast = 2600;
  var tree = useTree({ api: api, lang: lang, showToast: showToast });
  var kids = tree.kids;
  var expanded = tree.expanded;
  var refreshTree = tree.refreshTree;
  var loadChildren = tree.loadChildren;
  var toggleNode = tree.toggleNode;
  var [moveMode, setMoveMode] = useState(false);
  var [rootOver, setRootOver] = useState(false);
  var [treeWidth, setTreeWidth] = useState(236);
  var [treeCollapsed, setTreeCollapsed] = useState(false);
  var [current, setCurrent] = useState({ id: "0", path: [] });
  var [sites, setSites] = useState([]);
  var [total, setTotal] = useState(0);
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(cfgSize);
  var [textQuery, setTextQuery] = useState("");
  var [searchInput, setSearchInput] = useState("");
  var [tagFilter, setTagFilter] = useState([]);
  var [tagReload, setTagReload] = useState(0);
  var [tagOn, setTagOn] = useState(false);
  var [sortCol, setSortCol] = useState(cfgSortCol);
  var [sortOrder, setSortOrder] = useState(cfgSortOrder);
  var [loading, setLoading] = useState(false);
  var [error, setError] = useState("");
  var [tick, setTick] = useState(0);
  var [expandedRow, setExpandedRow] = useState(null);
  var [selected, setSelected] = useState({});
  var [selectOn, setSelectOn] = useState(false);
  var [editing, setEditing] = useState(null);
  var [dirDlg, setDirDlg] = useState(null);
  var [deleting, setDeleting] = useState(null);
  var [toast, setToast] = useState(null);
  var dragRef = useRef("");
  var crumbsRef = useRef(null);
  var treeBtnRef = useRef(null);
  var menuBtnRef = useRef(null);

  var tagKey = tagFilter.slice().sort().join(",");

  function showToast(msg, kind) {
    setToast({ msg: msg, kind: kind || "" });
  }

  useEffect(function () {
    if (!toast) return;
    var timer = setTimeout(function () { setToast(null); }, cfgToast);
    return function () { clearTimeout(timer); };
  }, [toast, cfgToast]);

  useEffect(function () {
    var box = crumbsRef.current;
    if (box) box.scrollLeft = box.scrollWidth;
  }, [current.id, (current.path || []).length]);

  useEffect(function () {
    refreshTree();
    callApi(api, "sites.capabilities").then(function (r) {
      var on = !!(r && r.tags) && hostHasAddon("wb-addon-tags");
      setTagOn(on);
      if (!on) setTagFilter([]);
    }).catch(function () { setTagOn(false); });
  }, []);

  useEffect(function () {
    var off = api.subscribe(function (msg) {
      if (!msg) return;
      if (msg.event === "sites-changed") setTick(function (x) { return x + 1; });
      if (msg.event === "tags-changed") setTagReload(function (x) { return x + 1; });
      if (msg.event === "site-nodes-changed") {
        setTick(function (x) { return x + 1; });
        refreshTree();
      }
    });
    return function () { if (typeof off === "function") off(); };
  }, []);

  useEffect(function () {
    var alive = true;
    setLoading(true);
    setError("");
    callApi(api, "sites.list", {
      nodeId: current.id,
      text: textQuery,
      tagIds: tagFilter,
      pageNumber: page,
      pageSize: pageSize,
      sortColumn: sortCol,
      sortOrder: sortOrder,
    }).then(function (r) {
      if (!alive) return;
      setSites(r.records || []);
      setTotal(Number(r.total || 0));
    }).catch(function (e) {
      if (!alive) return;
      setSites([]);
      setTotal(0);
      setError(text(lang, "loadFail", { msg: errText(e) }));
    }).finally(function () {
      if (alive) setLoading(false);
    });
    return function () { alive = false; };
  }, [current.id, textQuery, tagKey, page, pageSize, sortCol, sortOrder, tick]);

  useEffect(function () {
    if (current.id === "0") return;
    var alive = true;
    callApi(api, "siteNodes.path", { id: current.id }).then(function (rows) {
      if (!alive) return;
      if (!rows || !rows.length) {
        setCurrent({ id: "0", path: [] });
        return;
      }
      setCurrent({ id: current.id, path: rows });
    }).catch(function () {});
    return function () { alive = false; };
  }, [current.id, tick]);

  function selectDir(id) {
    if (id === "0") {
      setCurrent({ id: "0", path: [] });
      setPage(1);
      return;
    }
    callApi(api, "siteNodes.path", { id: id }).then(function (rows) {
      if (!rows || !rows.length) return;
      setCurrent({ id: id, path: rows });
      setPage(1);
    }).catch(function (e) {
      showToast(text(lang, "opFail", { msg: errText(e) }), "err");
    });
  }

  function applyMove(sourceId, targetId, moveType) {
    callApi(api, "siteNodes.move", { sourceId: sourceId, targetId: targetId, moveType: moveType }).then(function () {
      showToast(text(lang, "moved"));
      refreshTree();
      setTick(function (x) { return x + 1; });
    }).catch(function (e) {
      showToast(text(lang, "opFail", { msg: errText(e) }), "err");
    });
  }

  function onDropNode(e, target) {
    e.preventDefault();
    e.stopPropagation();
    if (!moveMode) return;
    var sourceId = dragRef.current;
    dragRef.current = "";
    if (!sourceId || sourceId === String(target.id)) return;
    // 拖到折叠目录上成为其子目录；拖到展开目录上排到它后面（moveType 2）。
    applyMove(sourceId, target.id, expanded[target.id] ? 2 : 0);
  }

  function onDropRoot(e) {
    e.preventDefault();
    e.stopPropagation();
    setRootOver(false);
    if (!moveMode) return;
    var sourceId = dragRef.current;
    dragRef.current = "";
    if (!sourceId) return;
    // 移回根级不改后端语义：以最后一个根级目录为参照，moveType=2 落在它的同级。
    var roots = (kids["0"] || []).filter(function (n) { return String(n.id) !== String(sourceId); });
    var last = roots[roots.length - 1];
    if (!last) {
      showToast(text(lang, "rootDropEmpty"), "err");
      return;
    }
    applyMove(sourceId, last.id, 2);
  }

  function renderNode(node, depth, pick) {
    var open = !!expanded[node.id];
    var choose = pick || function (id) { selectDir(id); };
    var list = kids[node.id] || [];
    return h("div", { key: node.id },
      h("div", {
        className: "wbs-node" + (current.id === String(node.id) ? " active" : ""),
        style: { paddingLeft: 4 + depth * 14 },
        draggable: moveMode,
        onDragStart: function (e) { if (!moveMode) return; dragRef.current = String(node.id); e.dataTransfer.effectAllowed = "move"; },
        onDragOver: function (e) { e.preventDefault(); },
        onDrop: function (e) { onDropNode(e, node); },
      },
        h("span", { className: "wbs-caret" + (open ? " open" : ""), onClick: function (e) { e.stopPropagation(); toggleNode(node); } }, h(Icon, { name: "chevron-right", size: 13 })),
        h("span", { className: "wbs-node-ico" }, h(Icon, { name: open ? "folder-open" : "folder", size: 13 })),
        h("span", { className: "wbs-node-name", onClick: function () { choose(String(node.id)); }, title: node.name }, node.name),
        h("span", { className: "wbs-node-actions" },
          h("button", { className: "wbs-mini", title: text(lang, "addChild"), "aria-label": text(lang, "addChild"), onClick: function (e) { e.stopPropagation(); setDirDlg({ mode: "create", parentId: String(node.id), name: "" }); } }, h(Icon, { name: "plus", size: 13 })),
          h("button", { className: "wbs-mini", title: text(lang, "rename"), "aria-label": text(lang, "rename"), onClick: function (e) { e.stopPropagation(); setDirDlg({ mode: "rename", id: String(node.id), name: node.name }); } }, h(Icon, { name: "edit", size: 13 })),
          h("button", { className: "wbs-mini", title: text(lang, "remove"), "aria-label": text(lang, "remove"), onClick: function (e) { e.stopPropagation(); setDirDlg({ mode: "delete", id: String(node.id), name: node.name }); } }, h(Icon, { name: "trash", size: 13 })),
        ),
      ),
      open ? list.map(function (child) { return renderNode(child, depth + 1, pick); }) : null,
    );
  }

  // 窄档只有整屏表单（面板自带 footer 保存条）；宽档仍弹居中分步对话框。
  // 判据只读宿主解析出的变体 id：宽度阈值只写在 client.src.cjs 的 display 声明里一次。
  var compact = props.variant === "compact";
  var panels = useRef(null);
  if (!panels.current) panels.current = PS.createStore();
  var tagsVisible = tagOn && hostHasAddon("wb-addon-tags");

  function openCreate() {
    if (compact) {
      formPanel.openSiteForm({
        store: panels.current, api: api, lang: lang, mode: "create", site: null,
        current: current, tagOn: tagsVisible, onSaved: onSaved,
      });
      return;
    }
    setEditing({ mode: "create", site: null });
  }

  function openEdit(site) {
    if (compact) {
      formPanel.openSiteForm({
        store: panels.current, api: api, lang: lang, mode: "edit", site: site,
        current: current, tagOn: tagsVisible, onSaved: onSaved,
      });
      return;
    }
    setEditing({ mode: "edit", site: site });
  }

  function onSaved() {
    setEditing(null);
    showToast(text(lang, "saved"));
    setTick(function (x) { return x + 1; });
  }

  function onDirDone() {
    var dlg = dirDlg;
    setDirDlg(null);
    setTick(function (x) { return x + 1; });
    refreshTree();
    if (dlg && dlg.mode === "create") {
      var parentId = String(dlg.parentId || "0");
      tree.expandNode(parentId);
      loadChildren(parentId).catch(function () {});
    }
    if (dlg && dlg.mode === "delete" && current.path.some(function (p) { return String(p.id) === String(dlg.id); })) {
      setCurrent({ id: "0", path: [] });
    }
  }

  function onSiteDeleted() {
    setDeleting(null);
    showToast(text(lang, "deleted"));
    setTick(function (x) { return x + 1; });
    refreshTree();
  }

  function removeSite(site) {
    callApi(api, "sites.delete", { id: site.id }).then(function () {
      onSiteDeleted();
    }).catch(function (e) {
      showToast(text(lang, "opFail", { msg: errText(e) }), "err");
    });
  }

  function onDeleteSite(site) {
    if (cfgConfirm) setDeleting(site);
    else removeSite(site);
  }

  function deleteSelected() {
    if (!selectedIds.length) return;
    if (cfgConfirm && !window.confirm(text(lang, "bulkConfirm", { n: selectedIds.length }))) return;
    var chain = Promise.resolve();
    selectedIds.forEach(function (id) {
      chain = chain.then(function () { return callApi(api, "sites.delete", { id: id }); });
    });
    chain.then(function () {
      setSelected({});
      setSelectOn(false);
      setTick(function (x) { return x + 1; });
      refreshTree();
      showToast(text(lang, "deleted"));
    }).catch(function (e) {
      showToast(text(lang, "opFail", { msg: errText(e) }), "err");
    });
  }

  function sortBy(col) {
    if (sortCol === col) setSortOrder(function (o) { return o === "asc" ? "desc" : "asc"; });
    else { setSortCol(col); setSortOrder("desc"); }
    setPage(1);
  }

  function sortIcon(col) {
    var on = sortCol === col;
    var name = !on ? "arrow-up-down" : sortOrder === "asc" ? "arrow-up" : "arrow-down";
    return h(Icon, { name: name, size: 12, className: "wbs-sort-ico" });
  }

  var pages = Math.max(1, Math.ceil(total / pageSize));
  var selectedIds = Object.keys(selected).filter(function (id) { return selected[id]; });
  var allSelected = sites.length > 0 && sites.every(function (s) { return selected[s.id]; });
  var filtered = !!textQuery || tagFilter.length > 0;

  function toggleSelected(site) {
    setSelected(function (prev) {
      var next = Object.assign({}, prev);
      if (next[site.id]) delete next[site.id];
      else next[site.id] = true;
      return next;
    });
  }

  function toggleAll() {
    if (allSelected) {
      setSelected({});
      return;
    }
    var next = {};
    sites.forEach(function (s) { next[s.id] = true; });
    setSelected(next);
  }

  // 长按卡片进选择模式：勾上这一张，顶栏随后换成选择条。
  function startSelect(site) {
    setSelectOn(true);
    setSelected(function (prev) {
      var next = Object.assign({}, prev);
      next[site.id] = true;
      return next;
    });
  }

  function exitSelect() {
    setSelectOn(false);
    setSelected({});
  }

  function clearFilter() {
    setSearchInput("");
    setTextQuery("");
    setTagFilter([]);
    setPage(1);
  }

  var moveDeps = {
    api: api, lang: lang, store: panels.current, current: current, sites: sites,
    showToast: showToast,
    onDone: function () {
      exitSelect();
      setTick(function (x) { return x + 1; });
      refreshTree();
    },
  };

  function openTree() {
    panels.current.push({
      id: "sites-tree",
      kind: "bottom",
      title: text(lang, "directory"),
      onClose: function () {
        if (treeBtnRef.current && treeBtnRef.current.focus) treeBtnRef.current.focus();
      },
      // 抽屉里点目录就选中并立刻关掉抽屉：一次只占一个平面，不留在屏上。
      render: function () {
        function pick(id) { selectDir(id); panels.current.pop("sites-tree"); }
        return h("div", { className: "wbs-tree-sheet" },
          h("div", {
            className: "wbs-node wbs-node-root" + (current.id === "0" ? " active" : ""),
            onClick: function () { pick("0"); },
          },
            h("span", { className: "wbs-node-ico" }, h(Icon, { name: "house", size: 13 })),
            h("span", { className: "wbs-node-name" }, text(lang, "all")),
          ),
          treePaneOf(pick));
      },
    });
  }

  function applyFilter(next) {
    setSearchInput(next.text || "");
    setTextQuery((next.text || "").trim());
    setTagFilter(next.tags);
    setSortCol(next.sortCol);
    setSortOrder(next.sortOrder);
    setPageSize(next.pageSize);
    setPage(1);
  }

  function openFilter() {
    filterPanel.openFilterPanel({
      store: panels.current,
      api: api,
      lang: lang,
      value: { text: textQuery, tags: tagFilter, sortCol: sortCol, sortOrder: sortOrder, pageSize: pageSize },
      onApply: applyFilter,
      onReset: function () { applyFilter({ text: "", tags: [], sortCol: cfgSortCol, sortOrder: cfgSortOrder, pageSize: cfgSize }); },
    });
  }

  // 窄档一个入口通到底：卡片点开就是详情抽屉，动作在抽屉底栏。
  function openDetail(s) {
    morePanel.openSiteDetail({
      store: panels.current,
      lang: lang,
      site: s,
      showToast: showToast,
      onEdit: function (site) { openEdit(site); },
      onDelete: function (site) { onDeleteSite(site); },
      onSelect: function (site) { startSelect(site); },
    });
  }

  function openMenu() {
    morePanel.openMenu({
      store: panels.current,
      lang: lang,
      currentLabel: (current.path || []).length ? current.path[current.path.length - 1].name : text(lang, "all"),
      filterLabel: [textQuery ? text(lang, "search") : "", tagFilter.length ? String(tagFilter.length) : ""].filter(Boolean).join(" · "),
      selectedCount: selectedIds.length,
      onCreate: openCreate,
      onTree: openTree,
      onFilter: openFilter,
      onSelect: function () { setSelectOn(true); },
      onDeleteSelected: deleteSelected,
    });
  }

  // 树只构造一次，窄档放进抽屉、宽档放进分栏；pick 决定选中后是否顺手关抽屉。
  function treePaneOf(pick) { return h("aside", { className: "wbs-tree" },
    h("div", { className: "wbs-tree-top" },
      h("span", { className: "wbs-tree-title" }, h(Icon, { name: "folder-tree", size: 13 }), text(lang, "directory")),
      h("span", { className: "wbs-grow" }),
      h(IT.IconToggle, {
        h: h, on: moveMode, icon: h(Icon, { name: "move", size: 14 }),
        label: text(lang, "moveMode"), title: text(lang, "moveModeTip"),
        onClick: function (next) { setMoveMode(next); dragRef.current = ""; },
      }),
      h("button", { className: "wbs-mini", title: text(lang, "addDir"), "aria-label": text(lang, "addDir"), onClick: function () { setDirDlg({ mode: "create", parentId: "0", name: "" }); } }, h(Icon, { name: "folder-plus", size: 13 })),
      h("button", { className: "wbs-mini", title: text(lang, "refresh"), "aria-label": text(lang, "refresh"), onClick: refreshTree }, h(Icon, { name: "refresh", size: 13 })),
      compact ? null : h("button", { className: "wbs-mini", title: text(lang, "collapseTree"), "aria-label": text(lang, "collapseTree"), onClick: function () { setTreeCollapsed(true); } }, h(Icon, { name: "chevron-left", size: 13 })),
    ),
    h("div", { className: "wbs-tree-scroll" },
      (kids["0"] || []).map(function (node) { return renderNode(node, 1, pick); }),
      moveMode
        ? h("div", {
          className: "wbs-rootdrop" + (rootOver ? " over" : ""),
          onDragOver: function (e) { e.preventDefault(); setRootOver(true); },
          onDragLeave: function () { setRootOver(false); },
          onDrop: onDropRoot,
        }, text(lang, "rootDrop"))
        : null,
    ),
  ); }

  // 子节点先收进数组再滤掉空项：宽档末尾必须是分页（旧断言与「分页贴底」都依赖这一点）。
  var mainNodes = [
    Topbar({
      lang: lang, compact: compact, api: api, tagsVisible: tagsVisible,
      current: current, crumbsRef: crumbsRef,
      onHome: function () { selectDir("0"); },
      onCrumb: function (node, i) { setCurrent({ id: String(node.id), path: current.path.slice(0, i + 1) }); setPage(1); },
      searchInput: searchInput,
      onSearchInput: setSearchInput,
      onSearch: function () { setTextQuery(searchInput.trim()); setPage(1); },
      onClearSearch: function () { setSearchInput(""); setTextQuery(""); setPage(1); },
      tagFilter: tagFilter, tagReload: tagReload, tagOn: tagOn,
      onTags: function (next) { setTagFilter(next); setPage(1); },
      filterCount: tagFilter.length,
      textQuery: textQuery,
      onOpenFilter: openFilter,
      onOpenSearch: openFilter,
      onOpenMenu: openMenu,
      onOpenTree: openTree,
      treeBtnRef: treeBtnRef,
      menuBtnRef: menuBtnRef,
      treeCollapsed: treeCollapsed,
      onShowTree: function () { setTreeCollapsed(false); },
      onCreate: openCreate,
      selectedCount: selectedIds.length,
      onDeleteSelected: deleteSelected,
      selectOn: selectOn,
      allSelected: allSelected,
      onToggleAll: toggleAll,
      onExit: exitSelect,
    }),
    compact && filtered ? FilterBar({
      lang: lang, textQuery: textQuery, tagCount: tagFilter.length,
      onClearText: function () { setSearchInput(""); setTextQuery(""); setPage(1); },
      onClearTags: function () { setTagFilter([]); setPage(1); },
      onClearAll: clearFilter,
    }) : null,
    error ? h("div", { className: "wbs-error" }, error) : null,
    compact
      ? CardsView({
        lang: lang, sites: sites, loading: loading, filtered: filtered,
        selectOn: selectOn, selected: selected,
        onToggleSelect: toggleSelected,
        onLongPress: startSelect,
        onOpen: openDetail,
        onClearFilter: clearFilter,
      })
      : TableView({
        lang: lang, sites: sites, loading: loading, filtered: filtered,
        tagsVisible: tagsVisible,
        sortCol: sortCol, sortIcon: sortIcon, onSort: sortBy,
        allSelected: allSelected, onToggleAll: toggleAll,
        selected: selected, onToggleSelect: toggleSelected,
        expandedId: expandedRow ? expandedRow.id : "",
        renderActions: renderActions,
        renderDetail: renderDetail,
        onClearFilter: clearFilter,
      }),
    Pager({
      lang: lang, total: total, page: page, pages: pages,
      onPage: setPage,
      pageSize: pageSize, onPageSize: function (n) { setPageSize(n); setPage(1); },
      showPageSize: !compact,
    }),
    compact && selectOn ? MP.BatchBar({
      lang: lang, count: selectedIds.length,
      onMove: function () { MP.openMoveTo(moveDeps, selectedIds); },
      onDelete: deleteSelected,
    }) : null,
  ].filter(Boolean);
  var mainPane = h.apply(null, ["section", { className: "wbs-main" }].concat(mainNodes));

  // 行内操作与展开详情都要回写本页状态，所以在这里把回调绑好再交给两个列表组件。
  function renderActions(s) {
    return MP.Actions({
      lang: lang, site: s, expandedRow: expandedRow,
      onToggle: setExpandedRow,
      onEdit: openEdit,
      onDelete: onDeleteSite,
    });
  }

  function renderDetail(s) {
    return MP.Detail({
      lang: lang, compact: compact, site: s, expandedRow: expandedRow,
      store: panels.current, showToast: showToast,
    });
  }

  // 窄档把目录收进面板栈，主区独占整屏；宽档仍是可拖拽的左右分栏。
  var bodyNode = compact
    ? h(PS.PanelHost, { h: h, React: React, store: panels.current }, mainPane)
    : h("div", { className: "wbs-body" },
      h(SP.SplitPanel, {
        h: h,
        width: treeWidth,
        minWidth: 200,
        maxWidth: 520,
        collapsed: treeCollapsed,
        onWidth: setTreeWidth,
        label: text(lang, "splitTip"),
        left: treePaneOf(),
        right: mainPane,
      }),
    );

  return h("div", { className: "wbs-root wb-fill" + (compact ? " wbs-compact" : ""), "data-wb-layout": compact ? "compact" : "wide" },
    bodyNode,

    h(Overlays, {
      api: api, lang: lang, current: current, tagOn: tagsVisible,
      editing: editing, dirDlg: dirDlg, deleting: deleting, toast: toast,
      onCloseForm: function () { setEditing(null); },
      onSaved: onSaved,
      onCloseDir: function () { setDirDlg(null); },
      onDirDone: onDirDone,
      onCloseDelete: function () { setDeleting(null); },
      onSiteDeleted: onSiteDeleted,
    }),
  );
}

module.exports = { SitesViewBody: SitesViewBody };
