"use strict";
/**
 * 宽档资源页（≥760）：页内工具栏 + 面包屑 + 可滚动表格。
 * 导入、新建目录、改名、移动、删除都走弹层；文件点开是预览，目录点开进入。
 */
var React = require("react");
var useStore = require("./store.cjs").useStore;
var fmt = require("./format.cjs");
var Icon = require("./icons.cjs").Icon;
var dialogs = require("./dialogs.cjs");
var Preview = require("./preview.cjs");
var DS = require("../../../../addons/lib/dropdown-select.cjs");

var h = React.createElement;

function statePill(item) {
  if (item.kind === "dir") return null;
  if (item.blobState === "local") return h("span", { className: "wbr-pill ok" }, "已同步");
  if (item.blobState === "corrupt") return h("span", { className: "wbr-pill error" }, "损坏");
  if (item.blobState === "missing") return h("span", { className: "wbr-pill warn" }, "缺失");
  return h("span", { className: "wbr-pill" }, "仅元数据");
}


function emptyRow(query) {
  return h(
    "tr",
    null,
    h(
      "td",
      { colSpan: 5 },
      h(
        "div",
        { className: "wbr-empty-state" },
        h(Icon, { name: query ? "search" : "folder", size: 30 }),
        h("p", { className: "wbr-empty-title" }, query ? "没有匹配的资源" : "这个目录还是空的"),
        h("p", { className: "wbr-empty-body" }, query ? "换个关键词，或清空搜索框。" : "点右上角「导入」把文件或目录收进来，也可以先「新建目录」。"),
      ),
    ),
  );
}

function Wide(props) {
  var store = useStore(props.api);
  var state = store.state;
  var dialogState = React.useState(null);
  var dialog = dialogState[0];
  var setDialog = dialogState[1];
  var modeState = React.useState("copy");
  var mode = modeState[0];
  var setMode = modeState[1];
  var previewState = React.useState(null);
  var preview = previewState[0];
  var setPreview = previewState[1];
  var trashState = React.useState(false);
  var showTrash = trashState[0];
  var setShowTrash = trashState[1];
  var settingsState = React.useState(false);
  var showSettings = settingsState[0];
  var setShowSettings = settingsState[1];

  React.useEffect(function () {
    store.loadStore().then(function (s) {
      if (s.state === "ready") store.loadTree("0", []);
    });
  }, []);

  function refresh() {
    store.loadTree(state.parentId, state.trail);
  }

  function syncOne(item) {
    store
      .call("resources.cloud", { action: "toLocal", ids: [item.id] })
      .then(function (r) {
        store.setMessage("已加入下载队列" + (r && r.queued ? "（" + r.queued + "）" : "") + "，完成后可预览");
      })
      .catch(function (e) {
        store.setError(e.message);
      });
  }

  var info = state.store;
  if (!state.loading && info && info.state !== "ready") {
    return h(
      "div",
      { className: "wbr-wrap" },
      h(
        "div",
        { className: "wbr-empty-state" },
        h("span", { className: "wbr-empty-ico" }, h(Icon, { name: "folder", size: 34 })),
        h("h2", { className: "wbr-empty-title" }, "还没有资源库"),
        h("p", { className: "wbr-empty-body" }, "挑一个本机目录当对象库根路径。不同设备可以选不同目录，库里的对象按 sha256 对齐。"),
        h("button", { type: "button", className: "wbr-btn primary", onClick: function () { setShowSettings(true); } }, "选择根目录"),
      ),
      showSettings ? h(dialogs.SettingsDialog, { api: props.api, onClose: function () { setShowSettings(false); }, onDone: function () { store.loadStore().then(function (s) { if (s.state === "ready") store.loadTree("0", []); }); } }) : null,
    );
  }

  var selected = store.selectedIds;
  var dialogNode = null;
  if (dialog === "import") dialogNode = h(dialogs.ImportDialog, { api: props.api, targetDirId: state.parentId, mode: mode, targetLabel: state.trail.length ? state.trail[state.trail.length - 1].name : "库根", onClose: function () { setDialog(null); }, onDone: refresh });
  if (dialog === "mkdir") dialogNode = h(dialogs.NameDialog, { api: props.api, mode: "mkdir", parentId: state.parentId, onClose: function () { setDialog(null); }, onDone: refresh });
  if (dialog && dialog.rename) dialogNode = h(dialogs.NameDialog, { api: props.api, mode: "rename", id: dialog.rename.id, initial: dialog.rename.name, onClose: function () { setDialog(null); }, onDone: refresh });
  if (dialog && dialog.move) dialogNode = h(dialogs.MoveDialog, { api: props.api, ids: dialog.move.ids, onClose: function () { setDialog(null); }, onDone: refresh });
  if (dialog && dialog.del) dialogNode = h(dialogs.ConfirmDialog, { api: props.api, title: "移入回收站", message: "删除「" + dialog.del.label + "」？目录会连同内容一起进回收站，之后可以恢复。", confirmText: "移入回收站", action: "resources.delete", args: { ids: dialog.del.ids, recursive: true }, onClose: function () { setDialog(null); }, onDone: function () { store.clearSelection(); refresh(); store.setMessage("已移入回收站"); } });

  return h(
    "div",
    { className: "wbr-wrap" },
    h(
      "div",
      { className: "wbr-toolbar" },
      h(
        "div",
        { className: "wbr-crumb wbr-inline", "aria-label": "当前目录" },
        h("button", { type: "button", className: "wbr-link", onClick: function () { store.loadTree("0", []); } }, "资源"),
        state.trail.map(function (node) {
          return h(
            "span",
            { key: node.id, className: "wbr-inline" },
            h("span", { className: "wbr-quiet" }, "/"),
            h("button", { type: "button", className: "wbr-link", onClick: function () { store.loadTree(node.id, state.trail.slice(0, state.trail.indexOf(node) + 1)); } }, node.name),
          );
        }),
      ),
      h("span", { className: "wbr-spacer" }),
      h("input", { className: "wbr-search", placeholder: "搜索名字或备注", value: state.query, onChange: function (e) { store.setState(function (s) { return Object.assign({}, s, { query: e.target.value }); }); store.search(e.target.value); }, "aria-label": "搜索资源" }),
      h(
        "span",
        { className: "wbr-inline" },
        h("button", { type: "button", className: "wbr-btn primary", onClick: function () { setDialog("import"); } }, "导入"),
        h(DS.Select, { className: "wbr-select", value: mode, options: [{ value: "copy", label: "复制（保留源）" }, { value: "move", label: "迁移（删源）" }], onChange: function (e) { setMode(e.target.value); }, "aria-label": "导入方式" }),
      ),
      h("button", { type: "button", className: "wbr-btn", onClick: function () { setDialog("mkdir"); } }, "新建目录"),
      h("button", { type: "button", className: "wbr-btn ghost", onClick: function () { setShowTrash(true); } }, "回收站"),
      h("button", { type: "button", className: "wbr-btn ghost", onClick: function () { setShowSettings(true); } }, "库设置"),
    ),
    selected.length
      ? h(
          "div",
          { className: "wbr-selbar" },
          h("span", { className: "wbr-selcount" }, "已选 " + selected.length + " 项"),
          h("button", { type: "button", className: "wbr-btn", onClick: function () { store.call("resources.cloud", { action: "toLocal", ids: selected }).then(function (r) { store.setMessage("已排队下载 " + (r.queued || 0) + " 个"); store.clearSelection(); }); } }, "同步到本机"),
          h("button", { type: "button", className: "wbr-btn", onClick: function () { store.call("resources.cloud", { action: "toCloud", ids: selected }).then(function (r) { store.setMessage("已排队上传 " + (r.queued || 0) + " 个"); store.clearSelection(); }); } }, "上传到云端"),
          h("button", { type: "button", className: "wbr-btn", onClick: function () { setDialog({ move: { ids: selected } }); } }, "移动"),
          h("button", { type: "button", className: "wbr-btn is-danger", onClick: function () { setDialog({ del: { ids: selected, label: selected.length + " 项" } }); } }, "删除"),
          h("button", { type: "button", className: "wbr-btn ghost", onClick: store.clearSelection }, "取消"),
        )
      : null,
    state.error ? h("div", { className: "wbr-note is-danger" }, state.error) : null,
    h(
      "div",
      { className: "wbr-table-wrap" },
      h(
        "div",
        { className: "wbr-table-scroll" },
        h(
          "table",
          { className: "wbr-table" },
          h("thead", null, h("tr", null, h("th", { className: "wbr-col-check" }, ""), h("th", null, "名称"), h("th", { className: "wbr-col-size" }, "大小"), h("th", { className: "wbr-col-state" }, "本机字节"), h("th", { className: "wbr-col-act" }, "操作"))),
          h(
            "tbody",
            null,
            state.items.length === 0 && !state.loading
              ? emptyRow(state.query)
              : state.items.map(function (item) {
                  return h(
                    "tr",
                    { key: item.id, className: state.selected[item.id] ? "is-selected" : "" },
                    h("td", null, h("input", { type: "checkbox", checked: !!state.selected[item.id], onChange: function () { store.toggle(item.id); }, "aria-label": "选择 " + item.name })),
                    h("td", null, h("button", { type: "button", className: "wbr-name" + (item.kind === "dir" ? " is-dir" : ""), onClick: function () { if (item.kind === "dir") store.open(item); else setPreview(item); }, title: item.name }, h("span", { className: "wbr-name-ico" }, h(Icon, { name: item.kind === "dir" ? "folder" : fmt.iconOf(item.ext), size: 16 })), h("span", null, item.name))),
                    h("td", { className: "wbr-col-size" }, item.kind === "dir" ? "目录" : fmt.bytes(item.size)),
                    h("td", null, statePill(item)),
                    h(
                      "td",
                      null,
                      h(
                        "span",
                        { className: "wbr-act" },
                        item.kind === "file" && item.blobState !== "local" ? h("button", { type: "button", className: "wbr-link is-accent", onClick: function () { syncOne(item); } }, "同步") : null,
                        h("button", { type: "button", className: "wbr-link", onClick: function () { setDialog({ rename: { id: item.id, name: item.name } }); } }, "改名"),
                        h("button", { type: "button", className: "wbr-link", onClick: function () { setDialog({ move: { ids: [item.id] } }); } }, "移动"),
                        h("button", { type: "button", className: "wbr-link is-danger", onClick: function () { setDialog({ del: { ids: [item.id], label: item.name } }); } }, "删除"),
                      ),
                    ),
                  );
                }),
          ),
        ),
      ),
    ),
    h(
      "div",
      { className: "wbr-foot" },
      h("span", null, state.items.length + " 项"),
      h("span", { className: "wbr-grow" }),
      info ? h("span", { className: "wbr-quiet" }, "本机 " + fmt.bytes(info.usedBytes) + " / " + fmt.bytes(info.quotaBytes) + (info.nodes ? " · " + info.nodes + " 个节点" : "")) : null,
    ),
    dialogNode,
    preview ? h(Preview.PreviewDialog, { item: preview, onClose: function () { setPreview(null); }, onSync: function (it) { syncOne(it); setPreview(null); } }) : null,
    showTrash ? h(dialogs.TrashDialog, { api: props.api, onClose: function () { setShowTrash(false); }, onRestored: refresh }) : null,
    showSettings ? h(dialogs.SettingsDialog, { api: props.api, onClose: function () { setShowSettings(false); }, onDone: function () { store.loadStore(); } }) : null,
  );
}

module.exports = { Wide: Wide };
