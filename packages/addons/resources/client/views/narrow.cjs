// 窄档资源页（<760）：单列卡片，操作收进行内按钮，返回上级走顶部面包屑。
var React = require("react");
var useStore = require("./store.cjs").useStore;
var fmt = require("../ui/format.cjs");
var Icon = require("../ui/icons.cjs").Icon;

var h = React.createElement;

function chip(item) {
  if (item.kind === "dir") return h("span", { className: "wbr-chip" }, "目录");
  if (item.blobState === "local") return h("span", { className: "wbr-chip is-local" }, "已同步");
  if (item.blobState === "corrupt") return h("span", { className: "wbr-chip is-danger" }, "损坏");
  if (item.blobState === "missing") return h("span", { className: "wbr-chip is-warn" }, "缺失");
  return h("span", { className: "wbr-chip" }, "仅元数据");
}

function Narrow(props) {
  var store = useStore(props.api);
  var state = store.state;

  React.useEffect(function () {
    store.loadStore().then(function (s) {
      if (s.state === "ready") store.loadTree("0", []);
    });
  }, []);

  function importPath() {
    var source = window.prompt("要纳管的绝对路径", "");
    if (!source) return;
    var move = window.confirm("选「确定」表示迁移（源文件删除），「取消」表示复制（源文件保留）");
    store
      .call("resources.import", { sourcePath: source, mode: move ? "move" : "copy", targetDirPath: "", createDirs: true })
      .then(function () {
        store.setMessage("已导入");
        return store.loadTree(state.parentId, state.trail);
      })
      .catch(function (e) { store.setError(e.message); });
  }

  var storeInfo = state.store;
  var parent = state.trail.length ? state.trail[state.trail.length - 1] : null;
  var parentTrail = state.trail.slice(0, -1);

  if (!state.loading && storeInfo && storeInfo.state !== "ready") {
    return h("div", { className: "wbr-wrap" },
      h("div", { className: "wbr-empty" },
        h("h2", null, "还没有资源库"),
        h("p", null, "选一个本机目录作为对象库根路径。"),
        h("button", { type: "button", className: "wbr-primary", onClick: function () {
          var root = window.prompt("对象库根目录（绝对路径）", "");
          if (!root) return;
          store.call("wb.configCenterSet", { domain: "wb-addon-resource", values: { "store.rootPath": root } }).then(function () { store.loadStore().then(function (s) { if (s.state === "ready") store.loadTree("0", []); }); });
        } }, "选择根目录"),
      ),
    );
  }

  return h("div", { className: "wbr-wrap" },
    h("div", { className: "wbr-bar" },
      h("button", { type: "button", className: "wbr-btn", onClick: function () { store.loadTree(parent ? parent.id : "0", parentTrail); } }, "返回"),
      h("span", { className: "wbr-crumb" }, (state.trail.length ? state.trail[state.trail.length - 1].name : "资源")),
      h("button", { type: "button", className: "wbr-btn", onClick: importPath }, "导入"),
    ),
    state.error ? h("div", { className: "wbr-note is-danger" }, state.error) : null,
    state.message ? h("div", { className: "wbr-note" }, state.message) : null,
    h("div", { className: "wbr-cards" },
      state.items.map(function (item) {
        return h("div", { key: item.id, className: "wbr-card" },
          h("button", { type: "button", className: "wbr-name", onClick: function () { store.open(item); } },
            h(Icon, { name: item.kind === "dir" ? "folder" : fmt.iconOf(item.ext), size: 18 }),
            h("span", null, item.name),
          ),
          h("span", { className: "wbr-meta" }, item.kind === "dir" ? "" : fmt.bytes(item.size)),
          chip(item),
          h("span", { className: "wbr-card-actions" },
            item.kind === "file" && item.blobState !== "local"
              ? h("button", { type: "button", className: "wbr-link", onClick: function () { store.call("resources.cloud", { action: "toLocal", ids: [item.id] }).then(function () { store.setMessage("已加入下载队列"); }); } }, "同步")
              : null,
            h("button", { type: "button", className: "wbr-link is-danger", onClick: function () {
              if (!window.confirm("删除「" + item.name + "」？")) return;
              store.run("resources.delete", { ids: [item.id], recursive: true }).then(function () { store.setMessage("已移入回收站"); });
            } }, "删除"),
          ),
        );
      }),
      state.items.length === 0 && !state.loading ? h("div", { className: "wbr-blank" }, "这里还没有资源") : null,
    ),
    h("div", { className: "wbr-foot" },
      h("button", { type: "button", className: "wbr-btn", onClick: function () { var name = window.prompt("新目录名"); if (name) store.run("resources.mkdir", { parentId: state.parentId, name: name }).then(function () { store.setMessage("已新建目录"); }); } }, "新建目录"),
      h("button", { type: "button", className: "wbr-btn", onClick: function () { store.call("resources.cloud", { action: "drain" }).then(function (r) { store.setMessage("处理了 " + r.processed + " 个传输"); }); } }, "同步队列"),
      storeInfo ? h("span", { className: "wbr-quiet" }, fmt.bytes(storeInfo.usedBytes) + " / " + fmt.bytes(storeInfo.quotaBytes)) : null,
    ),
  );
}

module.exports = { Narrow: Narrow };
