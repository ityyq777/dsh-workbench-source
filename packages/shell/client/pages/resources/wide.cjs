// 宽档资源页（≥760）：顶栏 + 选择条 + 表格行；数据源只用本插件 action。
var React = require("react");
var useStore = require("./store.cjs").useStore;
var fmt = require("./format.cjs");
var Icon = require("./icons.cjs").Icon;
var DS = require("../../../../addons/lib/dropdown-select.cjs");

var h = React.createElement;

function chip(item) {
  if (item.kind === "dir") return null;
  if (item.blobState === "local") return h("span", { className: "wbr-chip is-local" }, "已同步");
  if (item.blobState === "corrupt") return h("span", { className: "wbr-chip is-danger" }, "损坏");
  if (item.blobState === "missing") return h("span", { className: "wbr-chip is-warn" }, "缺失");
  return h("span", { className: "wbr-chip" }, "仅元数据");
}

function Row(props) {
  var item = props.item;
  var selected = !!props.selected;
  return h(
    "div",
    { className: "wbr-row" + (selected ? " is-selected" : "") },
    h("input", { type: "checkbox", checked: selected, onChange: function () { props.onToggle(item.id); }, "aria-label": "选择 " + item.name }),
    h(
      "button",
      { className: "wbr-name", type: "button", onClick: function () { props.onOpen(item); }, title: item.name },
      h(Icon, { name: item.kind === "dir" ? "folder" : fmt.iconOf(item.ext), size: 16 }),
      h("span", null, item.name),
    ),
    h("span", { className: "wbr-meta" }, item.kind === "dir" ? "目录" : fmt.bytes(item.size)),
    h("span", { className: "wbr-state" }, chip(item)),
    h(
      "span",
      { className: "wbr-actions" },
      item.kind === "file" && item.blobState !== "local"
        ? h("button", { type: "button", className: "wbr-link", onClick: function () { props.onSyncOne(item); } }, "同步到本机")
        : null,
      h("button", { type: "button", className: "wbr-link", onClick: function () { props.onRename(item); } }, "改名"),
      item.kind === "dir" ? h("button", { type: "button", className: "wbr-link", onClick: function () { props.onMove(item); } }, "移动") : null,
      h("button", { type: "button", className: "wbr-link is-danger", onClick: function () { props.onDelete(item); } }, "删除"),
    ),
  );
}

function Wide(props) {
  var store = useStore(props.api);
  var state = store.state;
  var [pathInput, setPathInput] = React.useState("");
  var [mode, setMode] = React.useState("copy");

  React.useEffect(function () {
    store.loadStore().then(function (s) {
      if (s.state === "ready") store.loadTree("0", []);
    });
  }, []);

  function importPath() {
    var source = window.prompt("要纳管的绝对路径（文件或目录）", pathInput);
    if (!source) return;
    var dirPath = window.prompt("放进库内哪个目录？留空表示根目录", "/");
    store
      .call("resources.import", { sourcePath: source, mode: mode, targetDirPath: dirPath === "/" ? "" : dirPath, createDirs: true })
      .then(function (r) {
        store.setMessage(r.state === "done" ? "已导入" : "部分导入，失败 " + (r.failed || 0) + " 个");
        return store.loadTree(state.parentId, state.trail);
      })
      .catch(function (e) { store.setError(e.message); });
  }

  function initRoot() {
    var root = window.prompt("选择对象库根目录（绝对路径）", "/Users/me/Resources");
    if (!root) return;
    store
      .call("wb.configCenterSet", { domain: "wb-shell-resources", values: { "store.rootPath": root } })
      .then(function () {
        store.loadStore().then(function (s) {
          if (s.state === "ready") store.loadTree("0", []);
        });
      })
      .catch(function (e) { store.setError(e.message); });
  }

  var storeInfo = state.store;
  if (!state.loading && storeInfo && storeInfo.state !== "ready") {
    return h(
      "div",
      { className: "wbr-wrap" },
      h("div", { className: "wbr-empty" },
        h("h2", null, "还没有资源库"),
        h("p", null, "选一个本机目录作为对象库根路径。不同设备可以选不同目录，库里的内容按 sha256 对齐。"),
        h("button", { type: "button", className: "wbr-primary", onClick: initRoot }, "选择根目录"),
      ),
    );
  }

  var selectedCount = store.selectedIds.length;
  return h(
    "div",
    { className: "wbr-wrap" },
    h("div", { className: "wbr-bar" },
      h("div", { className: "wbr-crumb" },
        h("button", { type: "button", className: "wbr-link", onClick: function () { store.setState(function (s) { return Object.assign({}, s, { trail: [] }); }); store.loadTree("0", []); } }, "资源"),
        state.trail.map(function (node) {
          return h("span", { key: node.id }, " / ", h("button", { type: "button", className: "wbr-link", onClick: function () { store.loadTree(node.id, state.trail.slice(0, state.trail.indexOf(node) + 1)); } }, node.name));
        }),
      ),
      h("input", { className: "wbr-search", placeholder: "搜索名字或备注", value: state.query, onChange: function (e) { store.setState(function (s) { return Object.assign({}, s, { query: e.target.value }); }); store.search(e.target.value); } }),
      h("button", { type: "button", className: "wbr-btn", onClick: importPath }, "导入"),
      h(DS.Select, {
        className: "wbr-select",
        value: mode,
        options: [{ value: "copy", label: "复制" }, { value: "move", label: "迁移" }],
        onChange: function (e) { setMode(e.target.value); },
      }),
      h("button", { type: "button", className: "wbr-btn", onClick: function () { store.call("resources.scan", {}).then(function (r) { store.setMessage("巡检完成：对象 " + r.objects + "，缺失 " + r.missing); }); } }, "巡检"),
      h("button", { type: "button", className: "wbr-btn", onClick: function () { store.call("resources.cloud", { action: "drain" }).then(function (r) { store.setMessage("处理了 " + r.processed + " 个传输"); }); } }, "同步队列"),
      h("button", { type: "button", className: "wbr-btn", onClick: initRoot }, "库设置"),
    ),
    selectedCount
      ? h("div", { className: "wbr-selbar" },
          h("span", null, "已选 " + selectedCount + " 项"),
          h("button", { type: "button", className: "wbr-btn", onClick: function () { store.call("resources.cloud", { action: "toLocal", ids: store.selectedIds }).then(function (r) { store.setMessage("已排队 " + r.queued + " 个下载"); store.clearSelection(); }); } }, "同步到本机"),
          h("button", { type: "button", className: "wbr-btn", onClick: function () { store.call("resources.cloud", { action: "toCloud", ids: store.selectedIds }).then(function (r) { store.setMessage("已排队 " + r.queued + " 个上传"); store.clearSelection(); }); } }, "上传到云端"),
          h("button", { type: "button", className: "wbr-btn is-danger", onClick: function () { if (!window.confirm("删除所选 " + selectedCount + " 项到回收站？")) return; store.run("resources.delete", { ids: store.selectedIds, recursive: true }, store.clearSelection).then(function () { store.setMessage("已移入回收站"); }); } }, "删除"),
          h("button", { type: "button", className: "wbr-btn", onClick: store.clearSelection }, "取消"),
        )
      : null,
    state.error ? h("div", { className: "wbr-note is-danger" }, state.error) : null,
    state.message ? h("div", { className: "wbr-note" }, state.message) : null,
    h("div", { className: "wbr-table" },
      h("div", { className: "wbr-row wbr-head" },
        h("span", null, ""),
        h("span", null, "名称"),
        h("span", null, "大小"),
        h("span", null, "本机字节"),
        h("span", null, "操作"),
      ),
      state.items.length === 0 && !state.loading
        ? h("div", { className: "wbr-blank" }, state.query ? "没有匹配的资源" : "这个目录还是空的，点右上角导入文件或新建目录")
        : state.items.map(function (item) {
            return h(Row, {
              key: item.id,
              item: item,
              selected: !!state.selected[item.id],
              onToggle: store.toggle,
              onOpen: store.open,
              onSyncOne: function () { store.call("resources.cloud", { action: "toLocal", ids: [item.id] }).then(function () { store.setMessage("已加入下载队列"); }); },
              onRename: function () { var name = window.prompt("新名字", item.name); if (name) store.run("resources.rename", { id: item.id, name: name }).then(function () { store.setMessage("已改名"); }); },
              onMove: function () { var path = window.prompt("移动到库内哪个目录", "/"); if (path !== null) store.run("resources.move", { ids: [item.id], targetDirPath: path === "/" ? "" : path }).then(function () { store.setMessage("已移动"); }); },
              onDelete: function () { if (!window.confirm("删除「" + item.name + "」？目录会连同内容一起进回收站")) return; store.run("resources.delete", { ids: [item.id], recursive: true }).then(function () { store.setMessage("已移入回收站"); }); },
            });
          }),
    ),
    h("div", { className: "wbr-foot" },
      h("button", { type: "button", className: "wbr-btn", onClick: function () { var name = window.prompt("新目录名"); if (name) store.run("resources.mkdir", { parentId: state.parentId, name: name }).then(function () { store.setMessage("已新建目录"); }); } }, "新建目录"),
      h("button", { type: "button", className: "wbr-btn", onClick: function () { store.call("resources.gc", {}).then(function (r) { store.setMessage("回收 " + r.blobs + " 个无引用对象"); }); } }, "清理"),
      storeInfo ? h("span", { className: "wbr-quiet" }, "本机 " + fmt.bytes(storeInfo.usedBytes) + " / " + fmt.bytes(storeInfo.quotaBytes) + " · " + storeInfo.nodes + " 个节点") : null,
    ),
  );
}

module.exports = { Wide: Wide };
