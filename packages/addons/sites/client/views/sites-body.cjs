var DS = require("../../../lib/dropdown-select.cjs");
// 站点记录页主体：目录树 + 搜索/筛选工具条 + 分页表格 + 弹窗装配。
// 只为把 client.src.cjs 收到 600 行内而拆；行为与拆分前一致。
var React = require("react");
var h = React.createElement;
var useState = React.useState;
var useEffect = React.useEffect;
var useRef = React.useRef;
var useMemo = React.useMemo;
var TagFilter = require("../ui/tagfilter.cjs");
var IT = require("../../../lib/icon-toggle.cjs");
var SP = require("../../../lib/split-panel.cjs");
// 窄档的屏 + 面板栈与窄档判据都走共享层，插件不自己量视口。
var PS = require("../../../lib/panel-host.cjs");
var DV = require("../../../lib/display-variants.cjs");
var kit = require("../shared/kit.cjs");
var Icon = kit.Icon;
var text = kit.text;
var hostHasAddon = kit.hostHasAddon;
var Slot = kit.Slot;
var errText = kit.errText;
var callApi = kit.callApi;
var pathLabel = kit.pathLabel;
var modals = require("./modals.cjs");
var SiteFormModal = modals.SiteFormModal;
var DirModal = modals.DirModal;
var DeleteSiteModal = modals.DeleteSiteModal;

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
  var [kids, setKids] = useState({});
  var kidsRef = useRef({});
  var [expanded, setExpanded] = useState({});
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
  var tagOnRef = useRef(false);
  var [sortCol, setSortCol] = useState(cfgSortCol);
  var [sortOrder, setSortOrder] = useState(cfgSortOrder);
  var [loading, setLoading] = useState(false);
  var [error, setError] = useState("");
  var [tick, setTick] = useState(0);
  var [expandedRow, setExpandedRow] = useState(null);
  var [selected, setSelected] = useState({});
  var [editing, setEditing] = useState(null);
  var [dirDlg, setDirDlg] = useState(null);
  var [deleting, setDeleting] = useState(null);
  var [toast, setToast] = useState(null);
  var dragRef = useRef("");
  var crumbsRef = useRef(null);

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

  function refreshTree() {
    return callApi(api, "siteNodes.children", { id: 0 }).then(function (root) {
      var map = { "0": root || [] };
      var ids = Object.keys(kidsRef.current).filter(function (id) { return id !== "0"; });
      return Promise.all(ids.map(function (id) {
        return callApi(api, "siteNodes.children", { id: id }).then(function (rows) {
          map[id] = rows || [];
        }).catch(function () {});
      })).then(function () {
        kidsRef.current = map;
        setKids(map);
      });
    }).catch(function (e) {
      showToast(text(lang, "loadFail", { msg: errText(e) }), "err");
    });
  }

  function loadChildren(id) {
    return callApi(api, "siteNodes.children", { id: id }).then(function (rows) {
      var map = Object.assign({}, kidsRef.current);
      map[id] = rows || [];
      kidsRef.current = map;
      setKids(map);
    });
  }

  useEffect(function () {
    refreshTree();
    callApi(api, "sites.capabilities").then(function (r) {
      var on = !!(r && r.tags) && hostHasAddon("wb-addon-tags");
      tagOnRef.current = on;
      setTagOn(on);
      if (!on) setTagFilter([]);
    }).catch(function () {
      tagOnRef.current = false;
      setTagOn(false);
    });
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

  function toggleNode(node) {
    var open = !!expanded[node.id];
    if (!open && !Object.prototype.hasOwnProperty.call(kidsRef.current, node.id)) {
      loadChildren(node.id).catch(function (e) { showToast(errText(e), "err"); });
    }
    setExpanded(function (prev) {
      var next = Object.assign({}, prev);
      if (open) delete next[node.id];
      else next[node.id] = true;
      return next;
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
    // 与源系统一致：拖到折叠目录上成为其子目录，拖到展开目录上排到它后面。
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

  function renderNode(node, depth) {
    var open = !!expanded[node.id];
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
        h("span", { className: "wbs-node-name", onClick: function () { selectDir(String(node.id)); }, title: node.name }, node.name),
        h("span", { className: "wbs-node-actions" },
          h("button", { className: "wbs-mini", title: text(lang, "addChild"), onClick: function (e) { e.stopPropagation(); setDirDlg({ mode: "create", parentId: String(node.id), name: "" }); } }, h(Icon, { name: "plus", size: 13 })),
          h("button", { className: "wbs-mini", title: text(lang, "rename"), onClick: function (e) { e.stopPropagation(); setDirDlg({ mode: "rename", id: String(node.id), name: node.name }); } }, h(Icon, { name: "edit", size: 13 })),
          h("button", { className: "wbs-mini", title: text(lang, "remove"), onClick: function (e) { e.stopPropagation(); setDirDlg({ mode: "delete", id: String(node.id), name: node.name }); } }, h(Icon, { name: "trash", size: 13 })),
        ),
      ),
      open ? list.map(function (child) { return renderNode(child, depth + 1); }) : null,
    );
  }

  function openCreate() { setEditing({ mode: "create", site: null }); }
  function openEdit(site) { setEditing({ mode: "edit", site: site }); }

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
      setExpanded(function (prev) {
        var next = Object.assign({}, prev);
        next[parentId] = true;
        return next;
      });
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

  function toggleSelected(id) {
    setSelected(function (prev) {
      var next = Object.assign({}, prev);
      if (next[id]) delete next[id];
      else next[id] = true;
      return next;
    });
  }

  var selectedIds = Object.keys(selected).filter(function (id) { return selected[id]; });
  var allSelected = sites.length > 0 && sites.every(function (s) { return selected[s.id]; });

  function toggleAll() {
    if (allSelected) {
      setSelected(function (prev) {
        var next = Object.assign({}, prev);
        sites.forEach(function (s) { delete next[s.id]; });
        return next;
      });
      return;
    }
    setSelected(function (prev) {
      var next = Object.assign({}, prev);
      sites.forEach(function (s) { next[s.id] = true; });
      return next;
    });
  }

  function removeSite(site) {
    callApi(api, "sites.delete", { id: site.id }).then(function () {
      onSiteDeleted();
    }).catch(function (e) {
      showToast(text(lang, "opFail", { msg: errText(e) }), "err");
    });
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
  var tagsVisible = tagOn && hostHasAddon("wb-addon-tags");
  var colCount = tagsVisible ? 6 : 5;

  // 窄档：目录进面板栈、表格换卡片——手机上横向滚动一张六列表格没法用。
  var compact = DV.isCompact(props.display);
  var panels = useRef(null);
  if (!panels.current) panels.current = PS.createStore();
  function openTree() {
    panels.current.push({
      id: "sites-tree",
      kind: "bottom",
      title: text(lang, "directory"),
      render: function () { return h("div", { className: "wbs-tree-sheet" }, treePane); },
    });
  }

  // 行内操作只写一份：宽档表格与窄档卡片共用同一组按钮。
  function actionsOf(s) {
    return h("div", { className: "wbs-actions" },
    h("button", { className: "wbs-btn sm", title: text(lang, "links") + " · " + String(s.siteLinks ? s.siteLinks.length : 0), "aria-label": text(lang, "links"), onClick: function () { setExpandedRow(expandedRow && expandedRow.id === s.id && expandedRow.type === "links" ? null : { id: s.id, type: "links" }); } }, h(Icon, { name: "link", size: 12 })),
    h("button", { className: "wbs-btn sm", title: text(lang, "dirs") + " · " + String(s.dirs ? s.dirs.length : 0), "aria-label": text(lang, "dirs"), onClick: function () { setExpandedRow(expandedRow && expandedRow.id === s.id && expandedRow.type === "dirs" ? null : { id: s.id, type: "dirs" }); } }, h(Icon, { name: "folder", size: 12 })),
    h(Slot, {
      slot: "item.actions",
      item: { kind: "site", id: s.id, title: s.siteName },
      lang: lang,
      ownerId: "wb-addon-sites",
    }),
    h("button", { className: "wbs-btn sm icononly", title: text(lang, "edit"), onClick: function () { openEdit(s); } }, h(Icon, { name: "edit", size: 13 })),
    h("button", { className: "wbs-btn sm danger icononly", title: text(lang, "del"), onClick: function () { if (cfgConfirm) setDeleting(s); else removeSite(s); } }, h(Icon, { name: "trash", size: 13 })),
  );
  }

  // 展开详情（链接表 / 目录路径）：宽档塞在表格下一行，窄档塞在卡片里，内容同一份。
  function renderExpanded(s) {
    return expandedRow.type === "links"
    ? (s.siteLinks && s.siteLinks.length ? h("table", { className: "wbs-subtable" },
      h("thead", null, h("tr", null, h("th", null, "描述"), h("th", null, "网址"))),
      h("tbody", null, s.siteLinks.map(function (l, i) {
        return h("tr", { key: i },
          h("td", null, l.isDefault ? h("span", { className: "wbs-def", title: text(lang, "default") }, h(Icon, { name: "star", size: 11 })) : null, l.description || "—"),
          h("td", null, l.link ? h("a", { href: l.link, target: "_blank", rel: "noreferrer noopener" }, l.link) : "—"),
        );
      })),
    ) : h("div", { className: "wbs-muted" }, text(lang, "noLink")))
    : (s.dirs && s.dirs.length ? h("div", { className: "wbs-dirpath" }, s.dirs.map(function (d) {
      return h("div", { key: d.id }, h(Icon, { name: "folder", size: 12 }), (d.path || []).map(function (p) { return p.name; }).join(" / "));
    })) : h("div", { className: "wbs-muted" }, "未关联目录"));
  }

  var treePane = h("aside", { className: "wbs-tree" },
        h("div", { className: "wbs-tree-top" },
          h("span", { className: "wbs-tree-title" }, h(Icon, { name: "folder-tree", size: 13 }), text(lang, "directory")),
          h("span", { className: "wbs-grow" }),
          h(IT.IconToggle, {
            h: h, on: moveMode, icon: h(Icon, { name: "move", size: 14 }),
            label: text(lang, "moveMode"), title: text(lang, "moveModeTip"),
            onClick: function (next) { setMoveMode(next); dragRef.current = ""; },
          }),
          h("button", { className: "wbs-mini", title: text(lang, "addDir"), onClick: function () { setDirDlg({ mode: "create", parentId: "0", name: "" }); } }, h(Icon, { name: "folder-plus", size: 13 })),
          h("button", { className: "wbs-mini", title: text(lang, "refresh"), onClick: refreshTree }, h(Icon, { name: "refresh", size: 13 })),
          h("button", { className: "wbs-mini", title: text(lang, "collapseTree"), onClick: function () { setTreeCollapsed(true); } }, h(Icon, { name: "chevron-left", size: 13 })),
        ),
        h("div", { className: "wbs-tree-scroll" },
        (kids["0"] || []).map(function (node) { return renderNode(node, 1); }),
        moveMode
          ? h("div", {
              className: "wbs-rootdrop" + (rootOver ? " over" : ""),
              onDragOver: function (e) { e.preventDefault(); setRootOver(true); },
              onDragLeave: function () { setRootOver(false); },
              onDrop: onDropRoot,
            }, text(lang, "rootDrop"))
          : null,
        ),
      );

  var mainPane = h("section", { className: "wbs-main" },
        h("div", { className: "wbs-topbar" },
        h("div", {
          className: "wbs-crumbs",
          ref: crumbsRef,
          onWheel: function (e) { var box = e.currentTarget; if (box.scrollWidth > box.clientWidth) { box.scrollLeft += e.deltaY; e.stopPropagation(); } },
        },
          h("button", {
            className: "wbs-crumb home" + (current.id === "0" ? " cur" : ""),
            title: text(lang, "all"),
            "aria-label": text(lang, "all"),
            onClick: function () { selectDir("0"); },
          }, h(Icon, { name: "house", size: 13 })),
          (current.path || []).map(function (p, i) {
            var last = i === current.path.length - 1;
            return h(React.Fragment, { key: String(p.id) },
              h("span", { className: "wbs-sep", "aria-hidden": "true" }, h(Icon, { name: "chevron-right", size: 11 })),
              h("button", {
                className: "wbs-crumb" + (last ? " cur" : ""),
                title: p.name,
                onClick: function () { setCurrent({ id: String(p.id), path: current.path.slice(0, i + 1) }); setPage(1); },
              }, h(Icon, { name: last ? "folder-open" : "folder", size: 12 }), h("span", null, p.name)),
            );
          }),
        ),
        h("div", { className: "wbs-topactions" },
          compact ? h("button", { className: "wbs-btn sm", title: text(lang, "directory"), onClick: openTree }, h(Icon, { name: "folder", size: 13 }), text(lang, "directory")) : null,
          !compact && treeCollapsed ? h("button", { className: "wbs-btn sm", title: text(lang, "showTree"), onClick: function () { setTreeCollapsed(false); } }, h(Icon, { name: "chevron-right", size: 13 }), text(lang, "directory")) : null,
          h("div", { className: "wbs-search" },
            h("input", {
              value: searchInput,
              placeholder: text(lang, "search"),
              onChange: function (e) { setSearchInput(e.target.value); },
              onKeyDown: function (e) {
                if (e.key === "Enter") { setTextQuery(searchInput.trim()); setPage(1); }
              },
            }),
            h("button", { title: "搜索", onClick: function () { setTextQuery(searchInput.trim()); setPage(1); } }, h(Icon, { name: "search", size: 14 })),
            searchInput ? h("button", { title: "清空", onClick: function () { setSearchInput(""); setTextQuery(""); setPage(1); } }, h(Icon, { name: "x", size: 14 })) : null,
          ),
          h(TagFilter, {
            api: api, text: function (k) { return text(lang, k); }, Icon: Icon, visible: tagsVisible,
            ids: tagFilter, reloadKey: tagReload,
            onChange: function (next) { setTagFilter(next); setPage(1); },
          }),
          h("div", { className: "wbs-grow" }),
          selectedIds.length ? h("button", { className: "wbs-btn danger", onClick: deleteSelected }, h(Icon, { name: "trash", size: 13 }), text(lang, "deleteSelected") + " (" + selectedIds.length + ")") : null,
          h("button", { className: "wbs-btn primary", onClick: openCreate }, h(Icon, { name: "plus", size: 14 }), text(lang, "newSite")),
        ),
      ),
        error ? h("div", { className: "wbs-error" }, error) : null,
        compact ? h("div", { className: "wbs-cards" },
          loading ? h("div", { className: "wbs-loading" }, text(lang, "loading")) : null,
          !loading && !sites.length ? h("div", { className: "wbs-empty" },
            h("span", { className: "wbs-empty-ico" }, h(Icon, { name: "folder-open", size: 24 })),
            h("b", null, text(lang, "empty")),
            h("span", null, text(lang, "emptyHint")),
          ) : null,
          !loading ? sites.map(function (s) {
            var open = expandedRow && expandedRow.id === s.id;
            return h("div", { className: "wbs-card", key: s.id, "data-expanded": open ? "1" : "0" },
              h("div", { className: "wbs-card-head" },
                h("input", { type: "checkbox", checked: !!selected[s.id], onChange: function () { toggleSelected(s.id); }, "aria-label": "选择" }),
                s.defaultLink
                  ? h("a", { className: "wbs-site-name", href: s.defaultLink, target: "_blank", rel: "noreferrer noopener", title: s.defaultLink }, s.siteName)
                  : h("div", { className: "wbs-site-name", title: s.siteName }, s.siteName),
              ),
              s.description ? h("div", { className: "wbs-site-desc" }, s.description) : null,
              s.tags && s.tags.length ? h("div", { className: "wbs-tagstrip" },
                s.tags.map(function (t) { return h("span", { className: "wbs-chip", key: t.id, title: t.name }, t.name); }),
              ) : null,
              h("div", { className: "wbs-card-meta" },
                h("span", null, s.updateTime || s.createTime || "—"),
                s.siteLinks && s.siteLinks.length ? h("span", null, s.siteLinks.length + " 个链接") : null,
                s.dirs && s.dirs.length ? h("span", null, s.dirs.length + " 个目录") : null,
              ),
              h("div", { className: "wbs-card-actions" }, actionsOf(s)),
              open ? h("div", { className: "wbs-card-detail" }, renderExpanded(s)) : null,
            );
          }) : null,
        ) : h("div", { className: "wbs-tablewrap" },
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
                h("th", null, h("input", { type: "checkbox", checked: allSelected, onChange: toggleAll, "aria-label": "全选" })),
                h("th", null, text(lang, "siteCol")),
                tagsVisible ? h("th", { className: "wbs-c-tags" }, text(lang, "tagCol")) : null,
                h("th", { className: "wbs-th-sort wbs-c-create" + (sortCol === "create_time" ? " on" : ""), onClick: function () { sortBy("create_time"); } }, h("span", { className: "wbs-th-label" }, text(lang, "createTime"), sortIcon("create_time"))),
                h("th", { className: "wbs-th-sort wbs-c-update" + (sortCol === "update_time" ? " on" : ""), onClick: function () { sortBy("update_time"); } }, h("span", { className: "wbs-th-label" }, text(lang, "updateTime"), sortIcon("update_time"))),
                h("th", null, text(lang, "actions")),
              ),
            ),
            h("tbody", null,
              loading ? h("tr", null, h("td", { colSpan: colCount }, h("div", { className: "wbs-loading" }, text(lang, "loading")))) : null,
              !loading && !sites.length ? h("tr", null, h("td", { colSpan: colCount },
                h("div", { className: "wbs-empty" },
                  h("span", { className: "wbs-empty-ico" }, h(Icon, { name: "folder-open", size: 24 })),
                  h("b", null, text(lang, "empty")),
                  h("span", null, text(lang, "emptyHint")),
                ),
              )) : null,
              !loading ? sites.map(function (s) {
                var row = h("tr", { key: s.id },
                  h("td", null, h("input", { type: "checkbox", checked: !!selected[s.id], onChange: function () { toggleSelected(s.id); }, "aria-label": "选择" })),
                  h("td", null,
                    s.defaultLink
                      ? h("a", { className: "wbs-site-name", href: s.defaultLink, target: "_blank", rel: "noreferrer noopener", title: s.defaultLink }, s.siteName)
                      : h("div", { className: "wbs-site-name", title: s.siteName }, s.siteName),
                    s.description ? h("div", { className: "wbs-site-desc", title: s.description }, s.description) : null,
                    null,
                  ),
                  tagsVisible ? h("td", { className: "wbs-c-tags" }, s.tags && s.tags.length ? h("div", {
                    className: "wbs-tagstrip",
                    onWheel: function (e) { if (e.currentTarget.scrollWidth > e.currentTarget.clientWidth) { e.currentTarget.scrollLeft += e.deltaY; e.stopPropagation(); } },
                  }, s.tags.map(function (t) {
                    return h("span", { className: "wbs-chip", key: t.id, title: t.name }, t.name);
                  })) : h("span", { className: "wbs-muted" }, "—")) : null,
                  h("td", { className: "wbs-muted wbs-c-create" }, s.createTime || "—"),
                  h("td", { className: "wbs-muted wbs-c-update" }, s.updateTime || "—"),
                  h("td", null,
                    actionsOf(s),
                  ),
                );
                if (!expandedRow || expandedRow.id !== s.id) return row;
                return h(React.Fragment, { key: s.id + ":detail" },
                  row,
                  h("tr", { className: "wbs-expand" }, h("td", { colSpan: colCount }, renderExpanded(s))),
                );
              }) : null,
            ),
          ),
        ),
        h("div", { className: "wbs-pager" },
          h("span", null, "共 " + total + " 条"),
          h("button", { className: "wbs-btn sm icononly", title: text(lang, "prev"), "aria-label": text(lang, "prev"), disabled: page <= 1, onClick: function () { setPage(Math.max(1, page - 1)); } }, h(Icon, { name: "chevron-left", size: 14 })),
          h("span", { className: "wbs-pager-pos" }, page + " / " + pages),
          h("button", { className: "wbs-btn sm icononly", title: text(lang, "next"), "aria-label": text(lang, "next"), disabled: page >= pages, onClick: function () { setPage(Math.min(pages, page + 1)); } }, h(Icon, { name: "chevron-right", size: 14 })),
          h(DS.Select, {
            value: pageSize,
            onChange: function (e) { setPageSize(Number(e.target.value)); setPage(1); },
          }, [16, 30, 50].map(function (n) { return h("option", { key: n, value: n }, n + " / 页"); })),
        ),
      );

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
        left: treePane,
        right: mainPane,
      }),
    );

  return h("div", { className: "wbs-root wb-fill" + (compact ? " wbs-compact" : ""), "data-wb-layout": compact ? "compact" : "wide" },
    bodyNode,

    editing ? h(SiteFormModal, {
      api: api,
      lang: lang,
      mode: editing.mode,
      site: editing.site,
      current: current,
      tagOn: tagsVisible,
      onClose: function () { setEditing(null); },
      onSaved: onSaved,
    }) : null,
    dirDlg ? h(DirModal, {
      api: api,
      lang: lang,
      dlg: dirDlg,
      onClose: function () { setDirDlg(null); },
      onDone: onDirDone,
    }) : null,
    deleting ? h(DeleteSiteModal, {
      api: api,
      lang: lang,
      site: deleting,
      onClose: function () { setDeleting(null); },
      onDone: onSiteDeleted,
    }) : null,
    toast ? h("div", { className: "wbs-toast" + (toast.kind === "err" ? " err" : "") }, toast.msg) : null,
  );
}


module.exports = { SitesViewBody: SitesViewBody };
