"use strict";
/**
 * 「同步」页签：云端连接、传输队列（取消/重试）、巡检与清理、库设置入口。
 * 队列每 3 秒刷新一次；所有操作走 resources.* action。
 */
var React = require("react");
var h = React.createElement;
var fmt = require("./format.cjs");
var dialogs = require("./dialogs.cjs");

function pct(t) {
  var total = Number(t.bytesTotal) || 0;
  if (!total) return 0;
  return Math.min(100, Math.round((Number(t.bytesDone) || 0) * 100 / total));
}

function statusLabel(t) {
  if (t.state === "queued") return "排队";
  if (t.state === "running") return "传输中";
  if (t.state === "failed") return "失败";
  if (t.state === "done") return "完成";
  if (t.state === "canceled") return "已取消";
  return t.state;
}

function SyncView(props) {
  var api = props.api;
  var statusState = React.useState(null);
  var status = statusState[0];
  var setStatus = statusState[1];
  var queueState = React.useState([]);
  var queue = queueState[0];
  var setQueue = queueState[1];
  var storeState = React.useState(null);
  var store = storeState[0];
  var setStore = storeState[1];
  var errorState = React.useState(null);
  var error = errorState[0];
  var setError = errorState[1];
  var messageState = React.useState(null);
  var message = messageState[0];
  var setMessage = messageState[1];
  var busyState = React.useState(false);
  var busy = busyState[0];
  var setBusy = busyState[1];
  var settingsState = React.useState(false);
  var showSettings = settingsState[0];
  var setShowSettings = settingsState[1];
  var trashState = React.useState(false);
  var showTrash = trashState[0];
  var setShowTrash = trashState[1];

  var load = React.useCallback(
    function () {
      return Promise.all([api.call("resources.cloud", { action: "status" }), api.call("resources.transfers", { limit: 50 }), api.call("resources.storeStatus", {})])
        .then(function (r) {
          setStatus(r[0]);
          setQueue((r[1] && r[1].items) || []);
          setStore(r[2]);
          setError(null);
        })
        .catch(function (e) {
          setError((e && e.message) || "读取失败");
        });
    },
    [api],
  );

  React.useEffect(function () {
    load();
    var timer = window.setInterval(load, 3000);
    return function () {
      window.clearInterval(timer);
    };
  }, [load]);

  function act(name, args, label) {
    setBusy(true);
    setMessage(null);
    api
      .call(name, args || {})
      .then(function (r) {
        if (label) setMessage(label(r));
        return load();
      })
      .catch(function (e) {
        setError((e && e.message) || "操作失败");
      })
      .then(function () {
        setBusy(false);
      });
  }

  var active = queue.filter(function (t) {
    return t.state === "queued" || t.state === "running";
  }).length;
  var failed = queue.filter(function (t) {
    return t.state === "failed";
  }).length;

  return h(
    "div",
    { className: "wbr-wrap" },
    store && store.state !== "ready" ? h("div", { className: "wbr-note is-danger" }, "还没有对象库根路径，先到「资源」页选择根目录。") : null,
    error ? h("div", { className: "wbr-note is-danger" }, error) : null,
    message ? h("div", { className: "wbr-note is-ok" }, message) : null,
    h(
      "div",
      { className: "wbr-kpis" },
      h("div", { className: "wbr-kpi-card" }, h("span", null, "云端"), h("b", null, status ? (status.available ? status.mode === "shared" ? "共享云端" : "私人云端" : "未配置") : "…")),
      h("div", { className: "wbr-kpi-card" }, h("span", null, "传输 / 失败"), h("b", null, active + (failed ? " · " + failed + " 失败" : ""))),
      h("div", { className: "wbr-kpi-card" }, h("span", null, "云端配额"), h("b", null, status && status.quota ? fmt.bytes(status.quota.usedBytes) + " / " + fmt.bytes(status.quota.quotaBytes) : "—")),
      h("div", { className: "wbr-kpi-card" }, h("span", null, "本机用量"), h("b", null, store ? fmt.bytes(store.usedBytes) + " / " + fmt.bytes(store.quotaBytes) : "—")),
    ),
    h(
      "div",
      { className: "wbr-panel" },
      h(
        "div",
        { className: "wbr-panel-h" },
        h("h3", null, "连接与队列"),
        h(
          "span",
          { className: "wbr-inline" },
          h("button", { type: "button", className: "wbr-btn primary", disabled: busy, onClick: function () { act("resources.cloud", { action: "drain" }, function (r) { return "处理了 " + (r.processed || 0) + " 个传输"; }); } }, "立即处理"),
          h("button", { type: "button", className: "wbr-btn", disabled: busy, onClick: function () { act("resources.cloud", { action: "reconcile" }, function (r) { return "对账完成：补传 " + (r.pushed || 0) + " 个"; }); } }, "对账补传"),
          h("button", { type: "button", className: "wbr-btn ghost", disabled: busy, onClick: function () { act("resources.cloud", { action: "check", hashes: [] }, function () { return "已刷新云端状态"; }); } }, "刷新状态"),
        ),
      ),
      h(
        "div",
        { className: "wbr-table-wrap" },
        h(
          "div",
          { className: "wbr-table-scroll" },
          h(
            "table",
            { className: "wbr-table" },
            h("thead", null, h("tr", null, h("th", null, "资源 / SHA"), h("th", { className: "wbr-col-size" }, "方向"), h("th", null, "进度"), h("th", { className: "wbr-col-state" }, "状态"), h("th", { className: "wbr-col-act" }, "操作"))),
            h(
              "tbody",
              null,
              queue.length === 0
                ? h("tr", null, h("td", { colSpan: 5 }, h("div", { className: "wbr-empty-state" }, h("p", { className: "wbr-empty-title" }, "队列是空的"), h("p", { className: "wbr-empty-body" }, "在「资源」页选中文件点「同步到本机」或「上传到云端」，任务会出现在这里。"))))
                : queue.map(function (t) {
                    return h(
                      "tr",
                      { key: t.id },
                      h("td", null, h("span", { className: "wbr-mono", title: t.sha256 }, String(t.sha256 || "").slice(0, 14) + "…"), t.reason ? h("span", { className: "wbr-quiet" }, " · " + t.reason) : null),
                      h("td", { className: "wbr-col-size" }, t.direction === "up" ? "上传" : "下载"),
                      h(
                        "td",
                        null,
                        h(
                          "span",
                          { className: "wbr-inline" },
                          h("span", { className: "wbr-progress" }, h("i", { style: { width: pct(t) + "%" } })),
                          h("span", { className: "wbr-quiet", style: { fontVariantNumeric: "tabular-nums" } }, pct(t) + "%"),
                        ),
                      ),
                      h("td", null, h("span", { className: "wbr-pill" + (t.state === "failed" ? " error" : t.state === "done" ? " ok" : "") , title: t.error || "" }, statusLabel(t))),
                      h(
                        "td",
                        null,
                        h(
                          "span",
                          { className: "wbr-act" },
                          t.state === "queued" || t.state === "running"
                            ? h("button", { type: "button", className: "wbr-link", disabled: busy, onClick: function () { act("resources.cloud", { action: "cancel", transferId: t.id }, function () { return "已取消"; }); } }, "取消")
                            : h("button", { type: "button", className: "wbr-link", disabled: busy, onClick: function () { act("resources.cloud", { action: "retry", transferId: t.id }, function () { return "已重排"; }); } }, "重试"),
                        ),
                      ),
                    );
                  }),
            ),
          ),
        ),
      ),
    ),
    h(
      "div",
      { className: "wbr-panel" },
      h(
        "div",
        { className: "wbr-panel-h" },
        h("h3", null, "维护与设置"),
        h(
          "span",
          { className: "wbr-inline" },
          h("button", { type: "button", className: "wbr-btn", disabled: busy, onClick: function () { act("resources.scan", {}, function (r) { return "巡检完成：对象 " + r.objects + "，缺失 " + r.missing + "，隔离 " + r.quarantined; }); } }, "巡检一致性"),
          h("button", { type: "button", className: "wbr-btn", disabled: busy, onClick: function () { act("resources.verify", { limit: 3 }, function (r) { var bad = (r.results || []).filter(function (x) { return !x.ok; }).length; return "抽样校验 3 份，异常 " + bad + " 份"; }); } }, "校验字节"),
          h("button", { type: "button", className: "wbr-btn", disabled: busy, onClick: function () { act("resources.gc", {}, function (r) { return "回收 " + r.blobs + " 个无引用对象，隔离区清 " + r.quarantined + " 个"; }); } }, "清理无引用"),
          h("button", { type: "button", className: "wbr-btn ghost", onClick: function () { setShowSettings(true); } }, "库设置"),
          h("button", { type: "button", className: "wbr-btn ghost", onClick: function () { setShowTrash(true); } }, "回收站"),
        ),
      ),
      store
        ? h(
            "p",
            { className: "wbr-quiet", style: { margin: 0, lineHeight: 1.6 } },
            "根路径 " + (store.rootPath || "未初始化") + " · " + String(store.nodes || 0) + " 个节点 · 本机 " + fmt.bytes(store.usedBytes) + " / " + fmt.bytes(store.quotaBytes),
          )
        : null,
    ),
    showSettings ? h(dialogs.SettingsDialog, { api: api, onClose: function () { setShowSettings(false); }, onDone: load }) : null,
    showTrash ? h(dialogs.TrashDialog, { api: api, onClose: function () { setShowTrash(false); } }) : null,
  );
}

module.exports = { SyncView: SyncView };
