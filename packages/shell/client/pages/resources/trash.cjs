"use strict";
/**
 * 「回收站」页签：按删除批次列出回收站内容，可整批恢复或彻底删除。
 * 回收站是长期存在的空间，所以和「资源」「同步」并列成页签，不再用宽弹窗承载；
 * 恢复非破坏性、点了就执行，彻底删除不可逆、先走共享的 ConfirmDialog 二次确认。
 */
var React = require("react");
var h = React.createElement;
var fmt = require("./format.cjs");
var dialogs = require("./dialogs.cjs");

// 批次元信息：路径 · 项数 · 占用 · 删除时间（时间为 0 时不显示，避免出现 1970）。
function metaOf(b) {
  var parts = [b.path || "/"];
  parts.push(String(b.count) + " 项");
  if (b.bytes) parts.push(fmt.bytes(b.bytes));
  if (b.deletedAt) parts.push("删除于 " + fmt.time(b.deletedAt));
  return parts.join(" · ");
}

function TrashView(props) {
  var api = props.api;
  var batchesState = React.useState(null);
  var batches = batchesState[0];
  var setBatches = batchesState[1];
  var errorState = React.useState(null);
  var error = errorState[0];
  var setError = errorState[1];
  var busyState = React.useState(false);
  var busy = busyState[0];
  var setBusy = busyState[1];
  var messageState = React.useState(null);
  var message = messageState[0];
  var setMessage = messageState[1];
  var purgeState = React.useState(null);
  var purging = purgeState[0];
  var setPurging = purgeState[1];

  function load() {
    return api
      .call("resources.trash", {})
      .then(function (r) {
        setBatches(r.batches || []);
        setError(null);
      })
      .catch(function (e) {
        setError((e && e.message) || "读取回收站失败");
      });
  }

  React.useEffect(function () {
    load();
  }, []);

  function restore(b) {
    setBusy(true);
    setError(null);
    setMessage(null);
    api
      .call("resources.restore", { ids: [b.batch], recursive: true })
      .then(function () {
        return load();
      })
      .then(function () {
        setMessage("已恢复「" + b.name + "」");
      })
      .catch(function (e) {
        setError((e && e.message) || "恢复失败");
      })
      .then(function () {
        setBusy(false);
      });
  }

  var total = (batches || []).reduce(
    function (acc, b) {
      acc.count += Number(b.count) || 0;
      acc.bytes += Number(b.bytes) || 0;
      return acc;
    },
    { count: 0, bytes: 0 },
  );

  var head = h(
    "div",
    { className: "wbrs-trash-head" },
    h(
      "span",
      null,
      batches === null
        ? "回收站"
        : String(batches.length) + " 个批次 · " + String(total.count) + " 项" + (total.bytes ? " · " + fmt.bytes(total.bytes) : ""),
    ),
    h("span", { className: "wbrs-grow" }),
    h(
      "button",
      {
        type: "button",
        className: "wb-btn ghost",
        disabled: busy,
        onClick: function () {
          setMessage(null);
          load();
        },
      },
      "刷新",
    ),
  );

  var list;
  if (error && !batches) {
    list = null;
  } else if (!batches) {
    list = h("p", { className: "wbrs-quiet" }, "读取中…");
  } else if (batches.length === 0) {
    list = h(
      "div",
      { className: "wbrs-empty" },
      h("strong", null, "回收站是空的"),
      h("p", null, "删除的资源会先停在这里，确认后再彻底清掉。"),
    );
  } else {
    list = h(
      "div",
      { className: "wbrs-trash-list" },
      batches.map(function (b) {
        return h(
          "div",
          { key: b.batch, className: "wbrs-trash" },
          h("div", { className: "wbrs-trash-main" }, h("strong", null, b.name), h("span", null, metaOf(b))),
          h(
            "span",
            { className: "wbrs-inline" },
            h(
              "button",
              {
                type: "button",
                className: "wb-btn ghost",
                disabled: busy,
                onClick: function () {
                  restore(b);
                },
              },
              "恢复",
            ),
            h(
              "button",
              {
                type: "button",
                className: "wb-btn danger",
                disabled: busy,
                onClick: function () {
                  setMessage(null);
                  setPurging(b);
                },
              },
              "彻底删除",
            ),
          ),
        );
      }),
    );
  }

  return h(
    "div",
    { className: "wbrs-trash-page" },
    head,
    error
      ? h(
          "div",
          { className: "wbrs-inline" },
          h("span", { className: "wb-err" }, error),
          h(
            "button",
            {
              type: "button",
              className: "wb-btn ghost",
              onClick: function () {
                setError(null);
                load();
              },
            },
            "重试",
          ),
        )
      : null,
    list,
    message ? h("div", { className: "wb-toast", role: "status" }, message) : null,
    purging
      ? h(dialogs.ConfirmDialog, {
          api: api,
          title: "彻底删除",
          message: "「" + purging.name + "」及其 " + String(purging.count) + " 项将被永久删除，无法恢复。",
          confirmText: "彻底删除",
          action: "resources.purge",
          args: { ids: [purging.batch], recursive: true },
          onClose: function () {
            setPurging(null);
          },
          onDone: function () {
            setMessage("已彻底删除「" + purging.name + "」");
            load();
          },
        })
      : null,
  );
}

module.exports = { TrashView: TrashView };
