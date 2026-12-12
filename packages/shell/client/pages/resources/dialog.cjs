"use strict";
/**
 * 资源页浮层与表单控件：外壳走共享 overlay.cjs（遮罩点击、Esc、Tab 循环、焦点归还），
 * 布尔开关与数字输入走共享 switch.cjs / number-field.cjs，下拉走 dropdown-select.cjs。
 * 这里只保留资源页自己的排版（标题栏、正文槽、底部按钮行）与「字段 + 说明」包装。
 */
var React = require("react");
var h = React.createElement;
var createOverlay = require("../../../../addons/lib/overlay.cjs");
var SW = require("../../../../addons/lib/switch.cjs");
var NF = require("../../../../addons/lib/number-field.cjs");
var DS = require("../../../../addons/lib/dropdown-select.cjs");
var Select = DS.Select;

// 忙时不响应 Esc 与遮罩点击：保存/迁移途中被关掉会留下半截状态。
var Overlay = createOverlay({
  maskClass: "wbrs-mask",
  dialogClass: "wbrs-dialog",
  dialogClassOf: function (props) {
    return props.wide ? " is-wide" : "";
  },
  header: function (props) {
    var heading = props.title;
    return h(
      "header",
      { className: "wbrs-dialog-head" },
      h("strong", { className: "wbrs-dialog-title", id: props.titleId || undefined }, heading),
      props.onClose && !props.busy
        ? h("button", { type: "button", className: "wbrs-close", onClick: props.onClose, "aria-label": "关闭" }, "×")
        : null,
    );
  },
  closeOnEscape: function (props) {
    return !props.busy;
  },
  closeOnMask: function (props) {
    return !props.busy;
  },
});

/** 统一浮层：标题栏 + 正文槽 + 底部按钮行。 */
function Modal(props) {
  return h(
    Overlay,
    props,
    h("div", { className: "wbrs-dialog-body" }, props.children),
    props.footer ? h("footer", { className: "wbrs-dialog-foot" }, props.footer) : null,
  );
}

/** 字段包装：标签 + 控件 + 可选说明。 */
function Field(props) {
  return h(
    "label",
    { className: "wbrs-field" },
    h("span", { className: "wbrs-field-label" }, props.label),
    props.children,
    props.hint ? h("span", { className: "wbrs-field-hint" }, props.hint) : null,
  );
}

/** 单行文本输入：宿主 .wb-input 的外观。 */
function TextInput(props) {
  return h("input", {
    className: "wb-input",
    type: "text",
    value: props.value,
    placeholder: props.placeholder || "",
    onChange: function (e) {
      props.onChange(e.target.value);
    },
    onKeyDown: props.onEnter
      ? function (e) {
          if (e.key === "Enter") props.onEnter();
        }
      : undefined,
  });
}

/** 下拉选择：共享 dropdown-select（不用原生 select）。 */
function SelectInput(props) {
  return h(Select, {
    value: props.value,
    options: props.options || [],
    onChange: function (e) {
      props.onChange(e.target.value);
    },
  });
}

/** 布尔开关：共享 switch.cjs。 */
function Toggle(props) {
  return h(SW.Switch, {
    h: h,
    checked: !!props.checked,
    disabled: !!props.disabled,
    label: props.label,
    onChange: function (next) {
      props.onChange(next);
    },
  });
}

/** 数字输入：共享 number-field.cjs，非法值只在字段内提示、不改写。 */
function NumberInput(props) {
  return h(NF.NumberField, {
    h: h,
    lang: props.lang === "en" ? "en" : "zh",
    value: props.value,
    min: props.min,
    max: props.max,
    integer: true,
    unit: props.unit,
    onCommit: function (next) {
      props.onChange(next);
    },
  });
}

module.exports = {
  Modal: Modal,
  Field: Field,
  TextInput: TextInput,
  SelectInput: SelectInput,
  Toggle: Toggle,
  NumberInput: NumberInput,
  componentStyles: [].concat(SW.styles || [], NF.styles || [], DS.styles || []),
};
