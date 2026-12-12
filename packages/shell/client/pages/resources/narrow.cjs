"use strict";
/**
 * 窄档资源页（<760）：单列卡片流，点目录进入、点文件开预览；
 * 导入/改名/移动/删除/回收站/设置与宽档共用同一套弹层。
 */
var React = require("react");
var useStore = require("./store.cjs").useStore;
var fmt = require("./format.cjs");
var Icon = require("./icons.cjs").Icon;
var dialogs = require("./dialogs.cjs");
var Preview = require("./preview.cjs");

var h = React.createElement;

function statePill(item) {
  if (item.kind === "dir") return h("span", { className: "wbr-pill" }, "目录");
  if (item.blobState === "local") return h("span", { className: "wbr-pill ok" }, "已同步");
  if (item.blobState === "corrupt") return h("span", { className: "wbr-pill error" }, "损坏");
  if (item.blobState === "missing") return h("span", { className: "wbr-pill warn" }, "缺失");
  return h("span", { className: "wbr-pill" }, "仅元数据");
}

function Narrow(props) {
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
      .then(function (r) { store.setMessage("已加入下载队列" + (r && r.queued ? "（" + r.queued + "）" : "")); })
      .catch(function (e) { store.setError(e.message); });
  }

  var info = state.store;
  var parent = state.trail.length ? state.trail[state.trail.length - 1] : null;
  var parentTrail = state.trail.slice(0, -1);

  if (!state.loading && info && info.state !== "ready") {
    return h(
      "div",
      { className: "wbr-wrap" },
      h(
        "div",
        { className: "wbr-empty-state" },
        h("span", { className: "wbr-empty-ico" }, h(Icon, { name: "folder", size: 34 })),
        h("h2", { className: "wbr-empty-title" }, "还没有资源库"),
        h("p", { className: "wbr-empty-body" }, "挑一个本机目录当根路径，之后就能导入文件了。"),
        h("button", { type: "button", className: "wbr-btn primary", onClick: function () { setDialog("settings"); } }, "选择根目录"),
      ),
      dialog === "settings" ? h(dialogs.SettingsDialog, { api: props.api, onClose: function () { setDialog(null); }, onDone: function () { store.loadStore().then(function (s) { if (s.state === "ready") store.loadTree("0", []); }); } }) : null,
    );
  }

  var dialogNode = null;
  if (dialog === "import") dialogNode = h(dialogs.ImportDialog, { api: props.api, targetDirId: state.parentId, targetLabel: parent ? parent.name : "库根", onClose: function () { setDialog(null); }, onDone: refresh });
  if (dialog === "mkdir") dialogNode = h(dialogs.NameDialog, { api: props.api, mode: "mkdir", parentId: state.parentId, onClose: function () { setDialog(null); }, onDone: refresh });
  if (dialog === "settings") dialogNode = h(dialogs.SettingsDialog, { api: props.api, onClose: function () { setDialog(null); }, onDone: function () { store.loadStore(); } });
  if (dialog && dialog.rename) dialogNode = h(dialogs.NameDialog, { api: props.api, mode: "rename", id: dialog.rename.id, initial: dialog.rename.name, onClose: function () { setDialog(null); }, onDone: refresh });
  if (dialog && dialog.move) dialogNode = h(dialogs.MoveDialog, { api: props.api, ids: dialog.move.ids, onClose: function () { setDialog(null); }, onDone: refresh });
  if (dialog && dialog.del) dialogNode = h(dialogs.ConfirmDialog, { api: props.api, title: "移入回收站", message: "删除「" + dialog.del.label + "」？之后放到回收站，可以恢复。", confirmText: "移入回收站", action: "resources.delete", args: { ids: dialog.del.ids, recursive: true }, onClose: function () { setDialog(null); }, onDone: function () { refresh(); store.setMessage("已移入回收站"); } });

  return h(
    "div",
    { className: "wbr-wrap" },
    h(
      "div",
      { className: "wbr-toolbar" },
      h("button", { type: "button", className: "wbr-btn ghost", onClick: function () { store.loadTree(parent ? parent.id : "0", parentTrail); }, disabled: !parent }, "返回"),
      h("span", { className: "wbr-inline", style: { minWidth: 0 } }, h("b", { className: "wbr-quiet", style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, parent ? parent.name : "资源")),
      h("span", { className: "wbr-spacer" }),
      h("button", { type: "button", className: "wbr-btn primary", onClick: function () { setDialog("import"); } }, "导入"),
    ),
    state.error ? h("div", { className: "wbr-note is-danger" }, state.error) : null,
    h(
      "div",
      { className: "wbr-cards" },
      state.items.length === 0 && !state.loading
        ? h("div", { className: "wbr-empty-state" }, h(Icon, { name: "folder", size: 30 }), h("p", { className: "wbr-empty-title" }, "这里还没有资源"), h("p", { className: "wbr-empty-body" }, "点右上角「导入」把文件或目录收进来。"))
        : state.items.map(function (item) {
            return h(
              "div",
              { key: item.id, className: "wbr-card" },
              h(
                "div",
                { className: "wbr-card-top" },
                h(
                  "button",
                  { type: "button", className: "wbr-name" + (item.kind === "dir" ? " is-dir" : ""), onClick: function () { if (item.kind === "dir") store.open(item); else setPreview(item); }, title: item.name },
                  h("span", { className: "wbr-name-ico" }, h(Icon, { name: item.kind === "dir" ? "folder" : fmt.iconOf(item.ext), size: 18 })),
                  h("span", null, item.name),
                ),
                statePill(item),
              ),
              h("div", { className: "wbr-vrow wbr-quiet" }, item.kind === "dir" ? "目录" : fmt.bytes(item.size) + " · " + (item.ext || "文件")),
              h(
                "div",
                { className: "wbr-card-actions" },
                item.kind === "file" && item.blobState !== "local" ? h("button", { type: "button", className: "wbr-btn ghost", onClick: function () { syncOne(item); } }, "同步到本机") : null,
                h("button", { type: "button", className: "wbr-btn ghost", onClick: function () { setDialog({ rename: { id: item.id, name: item.name } }); } }, "改名"),
                h("button", { type: "button", className: "wbr-btn ghost", onClick: function () { setDialog({ move: { ids: [item.id] } }); } }, "移动"),
                h("button", { type: "button", className: "wbr-btn ghost is-danger", onClick: function () { setDialog({ del: { ids: [item.id], label: item.name } }); } }, "删除"),
              ),
            );
          }),
    ),
    h(
      "div",
      { className: "wbr-foot" },
      h("button", { type: "button", className: "wbr-btn", onClick: function () { setDialog("mkdir"); } }, "新建目录"),
      h("button", { type: "button", className: "wbr-btn ghost", onClick: function () { setShowTrash(true); } }, "回收站"),
      h("span", { className: "wbr-grow" }),
      info ? h("span", { className: "wbr-quiet" }, fmt.bytes(info.usedBytes) + " / " + fmt.bytes(info.quotaBytes)) : null,
    ),
    dialogNode,
    preview ? h(Preview.PreviewDialog, { item: preview, onClose: function () { setPreview(null); }, onSync: function (it) { syncOne(it); setPreview(null); } }) : null,
    showTrash ? h(dialogs.TrashDialog, { api: props.api, onClose: function () { setShowTrash(false); }, onRestored: refresh }) : null,
  );
}

module.exports = { Narrow: Narrow };
