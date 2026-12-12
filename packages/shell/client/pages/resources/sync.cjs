"use strict";
/**
 * 「同步」页签：云端连接、传输队列（取消/重试）、巡检与清理、库设置入口。
 * 队列每 3 秒刷新一次；所有操作走 resources.* action，控件用宿主全局类。
 */
var React = require("react");
var h = React.createElement;
var fmt = require("./format.cjs");
var dialogs = require("./dialogs.cjs");

function pct(t) {
  var total = Number(t.bytesTotal) || 0;
  if (!total) return 0;
  return Math.min(100, Math.round(((Number(t.bytesDone) || 0) * 100) / total));
}

function statusLabel(t) {
  if (t.state === "queued") return "排队";
  if (t.state === "running") return "传输中";
  if (t.state === "failed") return "失败";
  if (t.state === "done") return "完成";
  if (t.state === "canceled") return "已取消";
  return t.state;
}

function Kpi(props) {
  return h("div", { className: "wbrs-kpi" }, h("span", null, props.label), h("b", null, props.value));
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
      return Promise.all([
        api.call("resources.cloud", { action: "status" }),
        api.call("resources.transfers", { limit: 50 }),
        api.call("resources.storeStatus", {}),
      ])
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

  var cloudText = status ? (status.available ? (status.mode === "shared" ? "共享云端" : "私人云端") : "未配置") : "…";

  return h(
    "div",
    { className: "wbrs-sync" },
    store && store.state !== "ready" ? h("div", { className: "wb-err" }, "还没有可用的对象库根路径，先到「资源」页重新检测或查看设置。") : null,
    error ? h("div", { className: "wb-err" }, error) : null,
    message ? h("div", { className: "wb-toast", role: "status" }, message) : null,
    h(
      "div",
      { className: "wbrs-kpis" },
      h(Kpi, { label: "云端", value: cloudText }),
      h(Kpi, { label: "传输 / 失败", value: active + (failed ? " · " + failed + " 失败" : "") }),
      h(Kpi, {
        label: "云端配额",
        value: status && status.quota ? fmt.bytes(status.quota.usedBytes) + " / " + fmt.bytes(status.quota.quotaBytes) : "—",
      }),
      h(Kpi, { label: "本机用量", value: store ? fmt.bytes(store.usedBytes) + " / " + fmt.bytes(store.quotaBytes) : "—" }),
    ),
    h(
      "section",
      { className: "wbrs-panel" },
      h(
        "div",
        { className: "wbrs-panel-head" },
        h("h3", null, "连接与队列"),
        h("span", { className: "wbrs-grow" }),
        h(
          "button",
          {
            type: "button",
            className: "wb-btn",
            disabled: busy,
            onClick: function () {
              act("resources.cloud", { action: "drain" }, function (r) {
                return "处理了 " + (r.processed || 0) + " 个传输";
              });
            },
          },
          "立即处理",
        ),
        h(
          "button",
          {
            type: "button",
            className: "wb-btn ghost",
            disabled: busy,
            onClick: function () {
              act("resources.cloud", { action: "reconcile" }, function (r) {
                return "对账完成：补传 " + (r.pushed || 0) + " 个";
              });
            },
          },
          "对账补传",
        ),
        h(
          "button",
          {
            type: "button",
            className: "wb-btn ghost",
            disabled: busy,
            onClick: function () {
              act("resources.cloud", { action: "check", hashes: [] }, function () {
                return "已刷新云端状态";
              });
            },
          },
          "刷新状态",
        ),
      ),
      h(
        "div",
        { className: "wbrs-table-wrap" },
        h(
          "table",
          { className: "wbrs-table" },
          h(
            "thead",
            null,
            h("tr", null, h("th", null, "资源 / SHA"), h("th", null, "方向"), h("th", null, "进度"), h("th", null, "状态"), h("th", null, "操作")),
          ),
          h(
            "tbody",
            null,
            queue.length === 0
              ? h(
                  "tr",
                  null,
                  h(
                    "td",
                    { colSpan: 5 },
                    h(
                      "div",
                      { className: "wbrs-empty", style: { padding: "32px 12px" } },
                      h("strong", null, "队列是空的"),
                      h("p", null, "在「资源」页选中文件点「同步到本机」或「上传到云端」，任务会出现在这里。"),
                    ),
                  ),
                )
              : queue.map(function (t) {
                  return h(
                    "tr",
                    { key: t.id },
                    h(
                      "td",
                      null,
                      h("span", { className: "wbrs-mono", title: t.sha256 }, String(t.sha256 || "").slice(0, 14) + "…"),
                      t.reason ? h("span", { className: "wbrs-quiet" }, " · " + t.reason) : null,
                    ),
                    h("td", null, t.direction === "up" ? "上传" : "下载"),
                    h(
                      "td",
                      null,
                      h(
                        "span",
                        { className: "wbrs-inline" },
                        h("span", { className: "wbrs-progress" }, h("i", { style: { width: pct(t) + "%" } })),
                        h("span", { className: "wbrs-quiet", style: { fontVariantNumeric: "tabular-nums" } }, pct(t) + "%"),
                      ),
                    ),
                    h(
                      "td",
                      null,
                      h(
                        "span",
                        { className: "wb-badge wbrs-badge" + (t.state === "failed" ? " bad" : t.state === "done" ? " ok" : ""), title: t.error || "" },
                        statusLabel(t),
                      ),
                    ),
                    h(
                      "td",
                      null,
                      t.state === "queued" || t.state === "running"
                        ? h(
                            "button",
                            {
                              type: "button",
                              className: "wb-link",
                              disabled: busy,
                              onClick: function () {
                                act("resources.cloud", { action: "cancel", transferId: t.id }, function () {
                                  return "已取消";
                                });
                              },
                            },
                            "取消",
                          )
                        : h(
                            "button",
                            {
                              type: "button",
                              className: "wb-link",
                              disabled: busy,
                              onClick: function () {
                                act("resources.cloud", { action: "retry", transferId: t.id }, function () {
                                  return "已重排";
                                });
                              },
                            },
                            "重试",
                          ),
                    ),
                  );
                }),
          ),
        ),
      ),
    ),
    h(
      "section",
      { className: "wbrs-panel" },
      h(
        "div",
        { className: "wbrs-panel-head" },
        h("h3", null, "维护与设置"),
        h("span", { className: "wbrs-grow" }),
        h(
          "button",
          {
            type: "button",
            className: "wb-btn ghost",
            disabled: busy,
            onClick: function () {
              act("resources.scan", {}, function (r) {
                return "巡检完成：对象 " + r.objects + "，缺失 " + r.missing + "，隔离 " + r.quarantined;
              });
            },
          },
          "巡检一致性",
        ),
        h(
          "button",
          {
            type: "button",
            className: "wb-btn ghost",
            disabled: busy,
            onClick: function () {
              act("resources.verify", { limit: 3 }, function (r) {
                var bad = (r.results || []).filter(function (x) {
                  return !x.ok;
                }).length;
                return "抽样校验 3 份，异常 " + bad + " 份";
              });
            },
          },
          "校验字节",
        ),
        h(
          "button",
          {
            type: "button",
            className: "wb-btn ghost",
            disabled: busy,
            onClick: function () {
              act("resources.gc", {}, function (r) {
                return "回收 " + r.blobs + " 个无引用对象，隔离区清 " + r.quarantined + " 个";
              });
            },
          },
          "清理无引用",
        ),
        h("button", { type: "button", className: "wb-btn ghost", onClick: function () { setShowSettings(true); } }, "库设置"),
        h("button", { type: "button", className: "wb-btn ghost", onClick: function () { setShowTrash(true); } }, "回收站"),
      ),
      store
        ? h(
            "p",
            { className: "wbrs-quiet" },
            "根路径 " + (store.rootPath || "未初始化") + " · " + String(store.nodes || 0) + " 个节点 · 本机 " + fmt.bytes(store.usedBytes) + " / " + fmt.bytes(store.quotaBytes),
          )
        : null,
    ),
    showSettings ? h(dialogs.SettingsDialog, { api: api, lang: props.lang, onClose: function () { setShowSettings(false); }, onDone: load }) : null,
    showTrash ? h(dialogs.TrashDialog, { api: api, onClose: function () { setShowTrash(false); } }) : null,
  );
}

module.exports = { SyncView: SyncView };
