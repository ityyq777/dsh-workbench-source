"use strict";
/**
 * 资源管理器：按文件管理器的方式组织页面。
 *
 * - 顶部：返回、面包屑、搜索、列表/网格切换、导入、更多操作。
 * - 主体：列表（默认）或网格；单击选中、双击打开，选中项右键或底部操作条处理。
 * - 底部：项数、已选数量、本机用量；选中后可同步、上传、移动、删除。
 * 交互只调用 resources.* action，不直接碰数据表。
 */
var React = require("react");
var useStore = require("./store.cjs").useStore;
var fmt = require("./format.cjs");
var Icon = require("./icons.cjs").Icon;
var dialogs = require("./dialogs.cjs");
var Preview = require("./preview.cjs");

var h = React.createElement;

function statePill(item) {
  if (item.kind === "dir") return null;
  if (item.blobState === "local") return h("span", { className: "wbr-pill ok" }, "已同步");
  if (item.blobState === "corrupt") return h("span", { className: "wbr-pill error" }, "损坏");
  if (item.blobState === "missing") return h("span", { className: "wbr-pill warn" }, "缺失");
  return h("span", { className: "wbr-pill" }, "仅元数据");
}

function when(ts) {
  if (!ts) return "";
  var d = new Date(ts);
  if (isNaN(d.getTime())) return "";
  var pad = function (n) { return n < 10 ? "0" + n : String(n); };
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes());
}

function iconOf(item) {
  return item.kind === "dir" ? "folder" : fmt.iconOf(item.ext);
}

function sortItems(items, sort) {
  var list = items.slice();
  var key = sort.key;
  var dir = sort.dir === "desc" ? -1 : 1;
  list.sort(function (a, b) {
    if ((a.kind === "dir") !== (b.kind === "dir")) return a.kind === "dir" ? -1 : 1;
    var av = key === "name" ? String(a.name || "").toLowerCase() : key === "size" ? Number(a.size) || 0 : Number(a.updatedAt) || 0;
    var bv = key === "name" ? String(b.name || "").toLowerCase() : key === "size" ? Number(b.size) || 0 : Number(b.updatedAt) || 0;
    if (av < bv) return -1 * dir;
    if (av > bv) return 1 * dir;
    return 0;
  });
  return list;
}

function FilesView(props) {
  var store = useStore(props.api);
  var state = store.state;
  var dialogState = React.useState(null);
  var dialog = dialogState[0];
  var setDialog = dialogState[1];
  var previewState = React.useState(null);
  var preview = previewState[0];
  var setPreview = previewState[1];
  var trashState = React.useState(false);
  var showTrash = trashState[0];
  var setShowTrash = trashState[1];
  var settingsState = React.useState(false);
  var showSettings = settingsState[0];
  var setShowSettings = settingsState[1];
  var viewState = React.useState(function () {
    try {
      return window.localStorage.getItem("wbr-view") === "grid" ? "grid" : "list";
    } catch (e) {
      return "list";
    }
  });
  var viewMode = viewState[0];
  var setViewMode = viewState[1];
  var sortState = React.useState({ key: "name", dir: "asc" });
  var sort = sortState[0];
  var setSort = sortState[1];
  var menuState = React.useState(null);
  var menu = menuState[0];
  var setMenu = menuState[1];

  React.useEffect(function () {
    store.loadStore().then(function (s) {
      if (s.state === "ready") store.loadTree("0", []);
    });
  }, []);

  React.useEffect(function () {
    if (!menu) return undefined;
    var close = function () { setMenu(null); };
    window.addEventListener("click", close);
    window.addEventListener("keydown", close);
    return function () {
      window.removeEventListener("click", close);
      window.removeEventListener("keydown", close);
    };
  }, [menu]);

  function changeView(mode) {
    setViewMode(mode);
    try {
      window.localStorage.setItem("wbr-view", mode);
    } catch (e) {
      /* 本地存储不可用时只影响本次会话 */
    }
  }

  function refresh() {
    store.loadTree(state.parentId, state.trail);
  }

  function goUp() {
    if (!state.trail.length) return;
    var trail = state.trail.slice(0, -1);
    store.loadTree(trail.length ? trail[trail.length - 1].id : "0", trail);
  }

  function open(item) {
    if (item.kind === "dir") return store.open(item);
    if (item.blobState === "local") return setPreview(item);
    return syncOne(item);
  }

  function syncOne(item) {
    store
      .call("resources.cloud", { action: "toLocal", ids: [item.id] })
      .then(function (r) {
        store.setMessage("已加入下载队列" + (r && r.queued ? "（" + r.queued + "）" : "") + "，完成后可打开");
      })
      .catch(function (e) {
        store.setError(e.message);
      });
  }

  function selectOnly(item, additive) {
    if (additive) return store.toggle(item.id);
    store.setState(function (s) {
      var next = {};
      next[item.id] = true;
      return Object.assign({}, s, { selected: next });
    });
  }

  function openMenu(e, item) {
    e.preventDefault();
    e.stopPropagation();
    if (item && !state.selected[item.id]) selectOnly(item, false);
    setMenu({ x: Math.min(e.clientX, window.innerWidth - 200), y: Math.min(e.clientY, window.innerHeight - 260) });
  }

  var info = state.store;
  var items = sortItems(state.items, sort);
  var selected = store.selectedIds;

  if (!state.loading && info && info.state !== "ready") {
    return h(
      "div",
      { className: "wbr-wrap" },
      h(
        "div",
        { className: "wbr-empty-state" },
        h("span", { className: "wbr-empty-ico" }, h(Icon, { name: "folder", size: 36 })),
        h("h2", { className: "wbr-empty-title" }, "还没有资源库"),
        h("p", { className: "wbr-empty-body" }, "先选一个本机目录当对象库根路径。不同设备可以选不同目录，库里的对象按 sha256 对齐。"),
        h("button", { type: "button", className: "wbr-btn primary", onClick: function () { setShowSettings(true); } }, "选择根目录"),
      ),
      showSettings ? h(dialogs.SettingsDialog, { api: props.api, onClose: function () { setShowSettings(false); }, onDone: function () { store.loadStore().then(function (s) { if (s.state === "ready") store.loadTree("0", []); }); } }) : null,
    );
  }

  var dialogNode = null;
  if (dialog === "import") dialogNode = h(dialogs.ImportDialog, { api: props.api, targetDirId: state.parentId, targetLabel: state.trail.length ? state.trail[state.trail.length - 1].name : "库根", onClose: function () { setDialog(null); }, onDone: refresh });
  if (dialog === "mkdir") dialogNode = h(dialogs.NameDialog, { api: props.api, mode: "mkdir", parentId: state.parentId, onClose: function () { setDialog(null); }, onDone: refresh });
  if (dialog && dialog.rename) dialogNode = h(dialogs.NameDialog, { api: props.api, mode: "rename", id: dialog.rename.id, initial: dialog.rename.name, onClose: function () { setDialog(null); }, onDone: refresh });
  if (dialog && dialog.move) dialogNode = h(dialogs.MoveDialog, { api: props.api, ids: dialog.move.ids, onClose: function () { setDialog(null); }, onDone: refresh });
  if (dialog && dialog.del) dialogNode = h(dialogs.ConfirmDialog, { api: props.api, title: "移入回收站", message: "删除「" + dialog.del.label + "」？目录会连同内容一起进回收站，之后可以恢复。", confirmText: "移入回收站", action: "resources.delete", args: { ids: dialog.del.ids, recursive: true }, onClose: function () { setDialog(null); }, onDone: function () { store.clearSelection(); refresh(); store.setMessage("已移入回收站"); } });

  var body = null;
  if (state.items.length === 0 && !state.loading) {
    body = h(
      "div",
      { className: "wbr-empty-state" },
      h(Icon, { name: state.query ? "search" : "folder", size: 34 }),
      h("h2", { className: "wbr-empty-title" }, state.query ? "没有匹配的文件" : "这个目录是空的"),
      h("p", { className: "wbr-empty-body" }, state.query ? "换个关键词，或清空搜索框。" : "点右上角「导入」把文件或目录收进来，也可以先新建目录。"),
    );
  } else if (viewMode === "grid") {
    body = h(
      "div",
      { className: "wbr-grid" },
      items.map(function (item) {
        return h(
          "button",
          {
            key: item.id,
            type: "button",
            className: "wbr-tile" + (state.selected[item.id] ? " is-selected" : ""),
            onClick: function (e) { selectOnly(item, e.metaKey || e.ctrlKey); },
            onDoubleClick: function () { open(item); },
            onContextMenu: function (e) { openMenu(e, item); },
            title: item.name,
          },
          h("span", { className: "wbr-tile-ico" }, h(Icon, { name: iconOf(item), size: 34 })),
          h("span", { className: "wbr-tile-name" }, item.name),
          h("span", { className: "wbr-tile-meta" }, item.kind === "dir" ? "目录" : fmt.bytes(item.size)),
          statePill(item) ? h("span", { className: "wbr-tile-state" }, statePill(item)) : null,
        );
      }),
    );
  } else {
    body = h(
      "div",
      { className: "wbr-fm-list", role: "list" },
      h(
        "div",
        { className: "wbr-fm-head" },
        h("button", { type: "button", className: "wbr-fm-sort" + (sort.key === "name" ? " is-sorted" : ""), onClick: function () { setSort({ key: "name", dir: sort.key === "name" && sort.dir === "asc" ? "desc" : "asc" }); } }, "名称"),
        h("span", { className: "wbr-fm-c-size" }, "本机"),
        h("button", { type: "button", className: "wbr-fm-sort wbr-fm-c-size", onClick: function () { setSort({ key: "size", dir: sort.key === "size" && sort.dir === "asc" ? "desc" : "asc" }); } }, "大小"),
        h("button", { type: "button", className: "wbr-fm-sort wbr-fm-c-time", onClick: function () { setSort({ key: "updated", dir: sort.key === "updated" && sort.dir === "asc" ? "desc" : "asc" }); } }, "修改时间"),
      ),
      items.map(function (item) {
        return h(
          "div",
          {
            key: item.id,
            role: "listitem",
            tabIndex: 0,
            className: "wbr-fm-row" + (state.selected[item.id] ? " is-selected" : ""),
            onClick: function (e) { selectOnly(item, e.metaKey || e.ctrlKey); },
            onDoubleClick: function () { open(item); },
            onContextMenu: function (e) { openMenu(e, item); },
            onKeyDown: function (e) {
              if (e.key === "Enter") open(item);
            },
          },
          h(
            "span",
            { className: "wbr-fm-name" },
            h("span", { className: "wbr-fm-ico" + (item.kind === "dir" ? " is-dir" : "") }, h(Icon, { name: iconOf(item), size: 18 })),
            h("span", { className: "wbr-fm-text" }, item.name),
            item.note ? h("span", { className: "wbr-fm-note" }, item.note) : null,
          ),
          h("span", { className: "wbr-fm-state" }, statePill(item) || ""),
          h("span", { className: "wbr-fm-size" }, item.kind === "dir" ? "—" : fmt.bytes(item.size)),
          h("span", { className: "wbr-fm-time" }, when(item.updatedAt)),
        );
      }),
    );
  }

  return h(
    "div",
    { className: "wbr-wrap", onContextMenu: function (e) { e.preventDefault(); openMenu(e, null); } },
    h(
      "div",
      { className: "wbr-toolbar" },
      h("button", { type: "button", className: "wbr-icon-btn", onClick: goUp, disabled: !state.trail.length, "aria-label": "返回上一级", title: "返回上一级" }, h(Icon, { name: "chevron-left", size: 16 })),
      h(
        "div",
        { className: "wbr-crumb", "aria-label": "当前目录" },
        h("button", { type: "button", className: "wbr-crumb-item", onClick: function () { store.loadTree("0", []); } }, "资源"),
        state.trail.map(function (node) {
          return h(
            "span",
            { key: node.id, className: "wbr-inline" },
            h("span", { className: "wbr-crumb-sep" }, "›"),
            h("button", { type: "button", className: "wbr-crumb-item", onClick: function () { store.loadTree(node.id, state.trail.slice(0, state.trail.indexOf(node) + 1)); } }, node.name),
          );
        }),
      ),
      h("span", { className: "wbr-spacer" }),
      h("input", {
        className: "wbr-search",
        placeholder: "搜索名字或备注",
        value: state.query,
        "aria-label": "搜索资源",
        onChange: function (e) {
          store.setState(function (s) { return Object.assign({}, s, { query: e.target.value }); });
          store.search(e.target.value);
        },
      }),
      h(
        "span",
        { className: "wbr-seg", role: "group", "aria-label": "视图" },
        h("button", { type: "button", className: "wbr-seg-btn" + (viewMode === "list" ? " is-active" : ""), onClick: function () { changeView("list"); }, title: "列表" }, h(Icon, { name: "list", size: 16 })),
        h("button", { type: "button", className: "wbr-seg-btn" + (viewMode === "grid" ? " is-active" : ""), onClick: function () { changeView("grid"); }, title: "网格" }, h(Icon, { name: "grid", size: 16 })),
      ),
      h("button", { type: "button", className: "wbr-btn primary", onClick: function () { setDialog("import"); } }, "导入"),
      h("button", { type: "button", className: "wbr-btn", onClick: function () { setDialog("mkdir"); } }, "新建目录"),
      h("button", { type: "button", className: "wbr-btn ghost", onClick: function () { setShowTrash(true); } }, "回收站"),
      h("button", { type: "button", className: "wbr-btn ghost", onClick: function () { setShowSettings(true); } }, "设置"),
    ),
    state.error ? h("div", { className: "wbr-note is-danger" }, state.error) : null,
    h("div", { className: "wbr-fm-scroll" }, body),
    h(
      "div",
      { className: "wbr-fm-status" },
      h("span", null, state.items.length + " 项"),
      selected.length ? h("span", { className: "wbr-fm-sel" }, "已选 " + selected.length + " 项") : null,
      h("span", { className: "wbr-grow" }),
      selected.length
        ? h(
            "span",
            { className: "wbr-inline" },
            h("button", { type: "button", className: "wbr-btn", onClick: function () { store.call("resources.cloud", { action: "toLocal", ids: selected }).then(function (r) { store.setMessage("已排队下载 " + (r.queued || 0) + " 个"); store.clearSelection(); }); } }, "同步到本机"),
            h("button", { type: "button", className: "wbr-btn", onClick: function () { store.call("resources.cloud", { action: "toCloud", ids: selected }).then(function (r) { store.setMessage("已排队上传 " + (r.queued || 0) + " 个"); store.clearSelection(); }); } }, "上传"),
            h("button", { type: "button", className: "wbr-btn", onClick: function () { setDialog({ move: { ids: selected } }); } }, "移动"),
            h("button", { type: "button", className: "wbr-btn is-danger", onClick: function () { setDialog({ del: { ids: selected, label: selected.length + " 项" } }); } }, "删除"),
          )
        : h("span", { className: "wbr-quiet" }, info ? "本机 " + fmt.bytes(info.usedBytes) + " / " + fmt.bytes(info.quotaBytes) : ""),
    ),
    menu
      ? h(
          "div",
          { className: "wbr-menu", style: { left: menu.x + "px", top: menu.y + "px" }, role: "menu", onClick: function (e) { e.stopPropagation(); setMenu(null); } },
          !selected.length
            ? h("div", { className: "wbr-menu-label" }, "没有选中项")
            : h(
                React.Fragment,
                null,
                !state.selected.length || selected.length === 1 ? h("button", { type: "button", className: "wbr-menu-item", onClick: function () { var one = items.filter(function (i) { return state.selected[i.id]; })[0]; if (one) open(one); } }, "打开") : null,
                h("button", { type: "button", className: "wbr-menu-item", onClick: function () { setDialog({ rename: { id: selected[0], name: (items.filter(function (i) { return i.id === selected[0]; })[0] || {}).name || "" } }); } }, "改名"),
                h("button", { type: "button", className: "wbr-menu-item", onClick: function () { setDialog({ move: { ids: selected } }); } }, "移动到…"),
                h("button", { type: "button", className: "wbr-menu-item", onClick: function () { store.call("resources.cloud", { action: "toLocal", ids: selected }).then(function (r) { store.setMessage("已排队下载 " + (r.queued || 0) + " 个"); store.clearSelection(); }); } }, "同步到本机"),
                h("button", { type: "button", className: "wbr-menu-item", onClick: function () { store.call("resources.cloud", { action: "toCloud", ids: selected }).then(function (r) { store.setMessage("已排队上传 " + (r.queued || 0) + " 个"); store.clearSelection(); }); } }, "上传到云端"),
                h("div", { className: "wbr-menu-sep" }),
                h("button", { type: "button", className: "wbr-menu-item is-danger", onClick: function () { setDialog({ del: { ids: selected, label: selected.length === 1 ? "选中项" : selected.length + " 项" } }); } }, "删除"),
              ),
        )
      : null,
    dialogNode,
    preview ? h(Preview.PreviewDialog, { item: preview, onClose: function () { setPreview(null); }, onSync: function (it) { syncOne(it); setPreview(null); } }) : null,
    showTrash ? h(dialogs.TrashDialog, { api: props.api, onClose: function () { setShowTrash(false); }, onRestored: refresh }) : null,
    showSettings ? h(dialogs.SettingsDialog, { api: props.api, onClose: function () { setShowSettings(false); }, onDone: function () { store.loadStore(); } }) : null,
  );
}

module.exports = { FilesView: FilesView, Wide: FilesView };
