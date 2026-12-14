"use strict";
// 「打开方式」对话框：列出内置预览 / 浏览器 / 系统默认应用，可选记住为该后缀的默认方式。
var React = require("react");
var h = React.createElement;
var D = require("./dialog.cjs");

function normExt(ext) {
  return String(ext || "").toLowerCase().replace(/^\.+/, "");
}

function extLabel(ext) {
  return ext ? "后缀 ." + ext + " 的文件" : "没有扩展名的文件";
}

function OpenWithDialog(props) {
  var item = props.item || {};
  var methods = props.methods && props.methods.length ? props.methods : [{ id: "preview", label: "内置预览", hint: "" }];
  var ext = normExt(item.ext);
  var current = props.currentDefault || "";
  var methodState = React.useState(current || methods[0].id);
  var method = methodState[0];
  var setMethod = methodState[1];
  var rememberState = React.useState(false);
  var remember = rememberState[0];
  var setRemember = rememberState[1];
  var busyState = React.useState(false);
  var busy = busyState[0];
  var setBusy = busyState[1];
  var errorState = React.useState(null);
  var error = errorState[0];
  var setError = errorState[1];
  var clearingState = React.useState(false);
  var clearing = clearingState[0];
  var setClearing = clearingState[1];

  function labelOf(id) {
    var hit = methods.filter(function (m) {
      return m.id === id;
    })[0];
    return hit ? hit.label : id;
  }

  function submit() {
    if (busy || !method) return;
    setBusy(true);
    setError(null);
    Promise.resolve()
      .then(function () {
        return props.onOpen(method, remember);
      })
      .then(function () {
        props.onClose();
      })
      .catch(function (e) {
        setBusy(false);
        setError((e && e.message) || "打开失败");
      });
  }

  function clearDefault() {
    if (clearing) return;
    setClearing(true);
    setError(null);
    Promise.resolve()
      .then(function () {
        return props.onClearDefault && props.onClearDefault();
      })
      .catch(function (e) {
        setError((e && e.message) || "清除失败");
      })
      .then(function () {
        setClearing(false);
      });
  }

  var footer = h(
    React.Fragment,
    null,
    h("button", { type: "button", className: "wb-btn ghost", disabled: busy, onClick: props.onClose }, "取消"),
    h("button", { type: "button", className: "wb-btn", disabled: busy || !method, onClick: submit }, busy ? "打开中…" : "打开"),
  );

  return h(
    D.Modal,
    { title: "打开方式 · " + (item.name || ""), onClose: props.onClose, busy: busy, footer: footer },
    h(
      "div",
      { className: "wbrs-stack" },
      h(
        "div",
        { className: "wbrs-open-list", role: "radiogroup", "aria-label": "打开方式" },
        methods.map(function (m) {
          var active = method === m.id;
          return h(
            "button",
            {
              key: m.id,
              type: "button",
              role: "radio",
              "aria-checked": active,
              className: "wbrs-open-item" + (active ? " on" : ""),
              disabled: busy,
              onClick: function () {
                setMethod(m.id);
              },
            },
            h("span", { className: "wbrs-open-radio", "aria-hidden": "true" }),
            h(
              "span",
              { className: "wbrs-open-text" },
              h("strong", null, m.label),
              m.hint ? h("span", { className: "wbrs-open-hint" }, m.hint) : null,
            ),
            m.id === current ? h("span", { className: "wbrs-badge ok" }, "默认") : null,
          );
        }),
      ),
      h(
        "label",
        { className: "wbrs-check-row" },
        h("input", {
          type: "checkbox",
          checked: remember,
          disabled: busy || method === current,
          onChange: function (e) {
            setRemember(e.target.checked);
          },
        }),
        h("span", null, "以后都用这种方式打开" + extLabel(ext)),
      ),
      current && current !== method
        ? h(
            "div",
            { className: "wbrs-inline" },
            h("span", { className: "wbrs-quiet" }, "当前默认：" + labelOf(current)),
            h(
              "button",
              { type: "button", className: "wb-btn ghost", disabled: busy || clearing, onClick: clearDefault },
              clearing ? "清除中…" : "清除默认",
            ),
          )
        : current && current === method
          ? h("span", { className: "wbrs-quiet" }, "当前默认：" + labelOf(current))
          : null,
      error ? h("div", { className: "wb-err" }, error) : null,
    ),
  );
}

module.exports = { OpenWithDialog: OpenWithDialog, normExt: normExt };
