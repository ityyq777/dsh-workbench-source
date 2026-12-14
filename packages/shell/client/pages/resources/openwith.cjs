"use strict";
// 「打开方式」对话框：列出系统里能打开该后缀的具体应用，可设为该后缀的默认应用或清除默认。
var React = require("react");
var h = React.createElement;
var D = require("./dialog.cjs");
var pickTitle = require("../../parts/title-text.cjs").pickTitle;

function normExt(ext) {
  return String(ext || "").toLowerCase().replace(/^\.+/, "");
}

function extLabel(ext) {
  return ext ? "后缀 ." + ext + " 的文件" : "没有扩展名的文件";
}

function OpenWithDialog(props) {
  var item = props.item || {};
  var apps = props.apps || [];
  var loading = !!props.loading;
  var error = props.error || "";
  var currentDefault = props.currentDefault || null;
  var currentId = currentDefault ? currentDefault.id : "";
  var ext = normExt(item.ext);
  var selectedState = React.useState(currentId);
  var selected = selectedState[0];
  var setSelected = selectedState[1];
  var rememberState = React.useState(false);
  var remember = rememberState[0];
  var setRemember = rememberState[1];
  var busyState = React.useState(false);
  var busy = busyState[0];
  var setBusy = busyState[1];
  var localErrorState = React.useState(null);
  var localError = localErrorState[0];
  var setLocalError = localErrorState[1];
  var clearingState = React.useState(false);
  var clearing = clearingState[0];
  var setClearing = clearingState[1];

  React.useEffect(
    function () {
      setSelected(function (prev) {
        if (prev && apps.some(function (a) { return a.id === prev; })) return prev;
        if (currentId && apps.some(function (a) { return a.id === currentId; })) return currentId;
        return apps.length ? apps[0].id : "";
      });
    },
    [currentId, apps],
  );

  var active = apps.filter(function (a) {
    return a.id === selected;
  })[0] || null;

  function submit() {
    if (busy || loading || !selected || !active) return;
    setBusy(true);
    setLocalError(null);
    Promise.resolve()
      .then(function () {
        return props.onOpen(selected, remember);
      })
      .then(function () {
        props.onClose();
      })
      .catch(function (e) {
        setBusy(false);
        setLocalError((e && e.message) || "打开失败");
      });
  }

  function clearDefault() {
    if (clearing || !props.onClearDefault) return;
    setClearing(true);
    setLocalError(null);
    Promise.resolve()
      .then(function () {
        return props.onClearDefault();
      })
      .catch(function (e) {
        setLocalError((e && e.message) || "清除失败");
      })
      .then(function () {
        setClearing(false);
      });
  }

  var confirmLabel = props.confirmLabel || "打开";
  var footer = h(
    React.Fragment,
    null,
    h("button", { type: "button", className: "wb-btn ghost", disabled: busy, onClick: props.onClose }, "取消"),
    h(
      "button",
      { type: "button", className: "wb-btn", disabled: busy || loading || !active, onClick: submit },
      busy ? confirmLabel + "中…" : confirmLabel,
    ),
  );

  var shownError = localError || error;
  // 标题先归一为字符串，避免把本地化标题对象直接渲染。
  var title =
    pickTitle(props.title, "zh") || "打开方式 · " + (item.name || "");

  return h(
    D.Modal,
    { title: title, onClose: props.onClose, busy: busy, footer: footer },
    h(
      "div",
      { className: "wbrs-stack" },
      h("div", { className: "wbrs-quiet" }, props.hint || (ext ? "选择用哪个应用打开 ." + ext + " 文件" : "选择用哪个应用打开没有扩展名的文件")),
      loading
        ? h("div", { className: "wbrs-blank" }, "正在读取系统里可用的应用…")
        : apps.length
          ? h(
              "div",
              { className: "wbrs-open-list", role: "radiogroup", "aria-label": "打开方式" },
              apps.map(function (app) {
                var on = selected === app.id;
                var isDefault = currentId && currentId === app.id;
                return h(
                  "button",
                  {
                    key: app.id,
                    type: "button",
                    role: "radio",
                    "aria-checked": on,
                    className: "wbrs-open-item" + (on ? " on" : ""),
                    disabled: busy,
                    title: app.path || app.name,
                    onClick: function () {
                      setSelected(app.id);
                    },
                  },
                  h("span", { className: "wbrs-open-radio", "aria-hidden": "true" }),
                  h(
                    "span",
                    { className: "wbrs-open-text" },
                    h("strong", null, app.name),
                    app.path ? h("span", { className: "wbrs-open-hint" }, app.path) : null,
                  ),
                  isDefault ? h("span", { className: "wbrs-badge ok" }, "默认") : null,
                );
              }),
            )
          : h("div", { className: "wbrs-blank" }, shownError || "系统里没有找到可打开这种文件的应用。"),
      loading || apps.length
        ? null
        : props.onReload
          ? h(
              "div",
              { className: "wbrs-inline" },
              h("button", { type: "button", className: "wb-btn ghost", disabled: busy, onClick: props.onReload }, "重新读取"),
            )
          : null,
      loading ? null : shownError && apps.length ? h("div", { className: "wb-err" }, shownError) : null,
      apps.length && !props.hideRemember
        ? h(
            "label",
            { className: "wbrs-check-row" },
            h("input", {
              type: "checkbox",
              checked: remember,
              disabled: busy || selected === currentId,
              onChange: function (e) {
                setRemember(e.target.checked);
              },
            }),
            h("span", null, "以后都用这种方式打开" + extLabel(ext)),
          )
        : null,
      currentDefault
        ? h(
            "div",
            { className: "wbrs-inline" },
            h("span", { className: "wbrs-quiet" }, "当前默认：" + currentDefault.name),
            h(
              "button",
              { type: "button", className: "wb-btn ghost", disabled: busy || clearing, onClick: clearDefault },
              clearing ? "清除中…" : "清除默认",
            ),
          )
        : null,
    ),
  );
}

module.exports = { OpenWithDialog: OpenWithDialog, normExt: normExt };
