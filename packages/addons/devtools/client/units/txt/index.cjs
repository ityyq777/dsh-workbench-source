"use strict";
/**
 * TXT ⇄ JSON 单元：每行一条记录、字段用指定分隔符（默认英文逗号）。
 * 首行默认是字段名；关闭后字段名自动取 col1、col2…，便于导入无表头文本。
 */
var React = require("react");
var table = require("../shared/table.cjs");
var C = require("../../ui/common.cjs");
var i18n = require("../../ui/i18n.cjs");
var ui = require("../../ui/icons.cjs");
var copyText = require("../../../../lib/clipboard.cjs").copyText;

var DIRECTIONS = ["json2txt", "txt2json"];
var INVERSE = { json2txt: "txt2json", txt2json: "json2txt" };
var PRESETS = [
  { id: ",", labelKey: "txtComma" },
  { id: "\t", labelKey: "txtTab" },
  { id: "|", labelKey: "txtPipe" },
  { id: ";", labelKey: "txtSemicolon" },
  { id: "custom", labelKey: "txtCustom" },
];

function reasonOf(code, T) {
  if (code === "need-array") return T.csvNeedArray;
  if (code === "need-objects") return T.csvNeedObjects;
  if (code === "empty-array") return T.csvEmpty;
  if (code === "empty") return T.txtEmpty;
  if (code === "no-delimiter") return T.csvNoDelimiter;
  return code;
}

/**
 * 计算要用的分隔符：预设直接返回，自定义取输入框（限制 1–3 个字符）。
 * @param {string} presetId
 * @param {string} custom
 */
function delimiterOf(presetId, custom) {
  if (presetId !== "custom") return presetId;
  var text = String(custom || "").slice(0, 3);
  return text || ",";
}

function convert(direction, text, delimiter, header) {
  if (!text.trim()) return { ok: true, value: "" };
  if (direction === "json2txt") {
    var parsed;
    try {
      parsed = { ok: true, value: JSON.parse(text) };
    } catch (error) {
      return { ok: false, error: { message: error.message } };
    }
    var rows = table.rowsFromJson(parsed.value);
    if (!rows.ok) return { ok: false, error: rows.error };
    return { ok: true, value: table.formatDelimited(rows.keys, rows.rows, { delimiter: delimiter, header: header }) };
  }
  var sheet = table.parseDelimited(text, { delimiter: delimiter, header: header });
  if (!sheet.ok) return { ok: false, error: sheet.error };
  var list = table.jsonFromRows(sheet.keys, sheet.rows);
  return { ok: true, value: JSON.stringify(list, null, 2) };
}

module.exports = function TxtUnit(props) {
  var h = props.h || React.createElement;
  var lang = props.lang === "en" ? "en" : "zh";
  var T = i18n.pick(lang);
  var Icon = ui.Icon;

  var [direction, setDirection] = React.useState("json2txt");
  var [text, setText] = React.useState("");
  var [preset, setPreset] = React.useState(",");
  var [custom, setCustom] = React.useState("");
  var [header, setHeader] = React.useState(true);
  var [copied, setCopied] = React.useState("");

  var delimiter = delimiterOf(preset, custom);
  var result = React.useMemo(
    function () {
      return convert(direction, text, delimiter, header);
    },
    [direction, text, delimiter, header],
  );

  var output = result.ok ? result.value : "";
  var errorText = result.ok ? "" : reasonOf(result.error.message, T);

  function copyResult() {
    if (!output) return;
    copyText(output).then(function (ok) {
      setCopied(ok ? T.copied : T.copyFail);
      setTimeout(function () {
        setCopied("");
      }, 1600);
    });
  }

  return h(
    "div",
    { className: "wbdt-conv wbdt-txt" },
    h(
      "div",
      { className: "wbdt-toolbar" },
      h(
        "div",
        { className: "wbdt-seg-group", role: "group", "aria-label": T.unitTxt },
        DIRECTIONS.map(function (id) {
          return h(
            "button",
            {
              key: id,
              type: "button",
              className: "wbdt-seg" + (direction === id ? " is-on" : ""),
              "aria-pressed": direction === id,
              onClick: function () {
                setDirection(id);
              },
            },
            id === "json2txt" ? T.txtToTxt : T.txtToJson,
          );
        }),
      ),
      h(
        "label",
        { className: "wbdt-inline-field" },
        T.txtDelimiter,
        h(
          "select",
          {
            className: "wbdt-select",
            value: preset,
            onChange: function (event) {
              setPreset(event.target.value);
            },
          },
          PRESETS.map(function (item) {
            return h("option", { key: item.id, value: item.id }, T[item.labelKey]);
          }),
        ),
      ),
      preset === "custom"
        ? h("input", {
            className: "wbdt-delim-input",
            type: "text",
            value: custom,
            maxLength: 3,
            placeholder: T.txtCustomPlaceholder,
            "aria-label": T.txtCustom,
            onChange: function (event) {
              setCustom(event.target.value);
            },
          })
        : null,
      h(C.Switch, {
        h: h,
        checked: header,
        label: T.txtHeader,
        onChange: function (next) {
          setHeader(next);
        },
      }),
      h("div", { className: "wbdt-toolbar-grow" }),
      h(
        C.Btn,
        {
          h: h,
          kind: "ghost",
          disabled: !output,
          title: T.convSwap,
          onClick: function () {
            setText(output);
            setDirection(INVERSE[direction]);
          },
        },
        h(Icon, { name: "arrow-right-left", size: 13 }),
        T.convSwap,
      ),
      h(
        C.Btn,
        {
          h: h,
          kind: "ghost",
          disabled: !text,
          title: T.clear,
          onClick: function () {
            setText("");
          },
        },
        h(Icon, { name: "eraser", size: 13 }),
        T.clear,
      ),
      copied ? h("span", { className: "wbdt-status-copied" }, copied) : null,
    ),
    result.ok ? null : h(C.Notice, { h: h, kind: "error", text: T.txtBad + errorText }),
    h(
      "div",
      { className: "wbdt-enc-grid" },
      h(
        "section",
        { className: "wbdt-enc-panel" },
        h("header", { className: "wbdt-enc-head" }, h("span", null, direction === "json2txt" ? T.txtInputJson : T.txtInputTxt)),
        h("textarea", {
          className: "wbdt-textarea",
          value: text,
          placeholder: direction === "json2txt" ? T.txtJsonPlaceholder : T.txtTextPlaceholder,
          spellCheck: false,
          "aria-label": direction === "json2txt" ? T.txtInputJson : T.txtInputTxt,
          onChange: function (event) {
            setText(event.target.value);
          },
        }),
      ),
      h(
        "section",
        { className: "wbdt-enc-panel" },
        h(
          "header",
          { className: "wbdt-enc-head" },
          h("span", null, T.txtOutput),
          h(
            C.Btn,
            { h: h, kind: "ghost", onClick: copyResult, disabled: !output, title: T.copy },
            h(Icon, { name: "copy", size: 13 }),
            T.copy,
          ),
        ),
        h("textarea", {
          className: "wbdt-textarea",
          value: output,
          readOnly: true,
          placeholder: T.txtEmptyOutput,
          spellCheck: false,
          "aria-label": T.txtOutput,
        }),
      ),
    ),
    h("div", { className: "wbdt-hash-note" }, T.txtNote),
  );
};
