"use strict";
// 资源页的轻量浮层：遮罩 + 居中对话框。宿主页面没有 react-dom，因此用 fixed 定位的
// 普通节点而不是 portal；Esc、点遮罩、点关闭都能退出，宽档给宽表单留了 is-wide。
var React = require("react");
var DS = require("../../../../addons/lib/dropdown-select.cjs");
var h = React.createElement;

function Modal(props) {
  React.useEffect(function () {
    if (!props.onClose) return undefined;
    function onKey(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        props.onClose();
      }
    }
    window.addEventListener("keydown", onKey);
    return function () {
      window.removeEventListener("keydown", onKey);
    };
  }, [props.onClose]);
  return h(
    "div",
    {
      className: "wbr-mask",
      onMouseDown: function (e) {
        if (e.target === e.currentTarget && props.onClose) props.onClose();
      },
    },
    h(
      "section",
      { className: "wbr-dialog" + (props.wide ? " is-wide" : ""), role: "dialog", "aria-modal": "true", "aria-label": props.title },
      h(
        "div",
        { className: "wbr-dialog-head" },
        h("h2", { className: "wbr-dialog-title" }, props.title),
        props.onClose ? h("button", { type: "button", className: "wbr-icon-btn", onClick: props.onClose, "aria-label": "关闭" }, "×") : null,
      ),
      h("div", { className: "wbr-dialog-body" }, props.children),
      props.footer ? h("div", { className: "wbr-dialog-foot" }, props.footer) : null,
    ),
  );
}

function Field(props) {
  return h(
    "label",
    { className: "wbr-field" },
    h("span", { className: "wbr-field-label" }, props.label),
    props.children,
    props.hint ? h("span", { className: "wbr-field-hint" }, props.hint) : null,
  );
}

function TextInput(props) {
  return h("input", {
    className: "wbr-input",
    type: "text",
    value: props.value,
    placeholder: props.placeholder || "",
    onChange: function (e) {
      props.onChange(e.target.value);
    },
  });
}

function SelectInput(props) {
  return h(DS.Select, {
    value: props.value,
    options: props.options || [],
    onChange: function (e) {
      props.onChange(e.target.value);
    },
  });
}

function Toggle(props) {
  return h(
    "label",
    { className: "wbr-toggle" },
    h("input", {
      type: "checkbox",
      checked: !!props.checked,
      onChange: function (e) {
        props.onChange(e.target.checked);
      },
    }),
    h("span", null, props.label),
  );
}

module.exports = { Modal: Modal, Field: Field, TextInput: TextInput, SelectInput: SelectInput, Toggle: Toggle };
