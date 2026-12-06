"use strict";
/**
 * CSV ⇄ JSON 单元：JSON 对象数组 ↔ 逗号分隔表格（RFC 4180 引号规则）。
 * 表格转换逻辑与 TXT 单元共用 units/shared/table.cjs。
 */
var React = require("react");
var table = require("../shared/table.cjs");
var C = require("../../ui/common.cjs");
var i18n = require("../../ui/i18n.cjs");
var ui = require("../../ui/icons.cjs");
var copyText = require("../../../../lib/clipboard.cjs").copyText;

var DIRECTIONS = ["json2csv", "csv2json"];
var INVERSE = { json2csv: "csv2json", csv2json: "json2csv" };

function reasonOf(code, T) {
  if (code === "need-array") return T.csvNeedArray;
  if (code === "need-objects") return T.csvNeedObjects;
  if (code === "empty-array") return T.csvEmpty;
  if (code === "empty") return T.csvEmpty;
  if (code === "no-delimiter") return T.csvNoDelimiter;
  return code;
}

function convert(direction, text, header) {
  if (!text.trim()) return { ok: true, value: "" };
  if (direction === "json2csv") {
    var parsed;
    try {
      parsed = { ok: true, value: JSON.parse(text) };
    } catch (error) {
      return { ok: false, error: { message: error.message } };
    }
    var rows = table.rowsFromJson(parsed.value);
    if (!rows.ok) return { ok: false, error: rows.error };
    return { ok: true, value: table.formatDelimited(rows.keys, rows.rows, { delimiter: ",", header: header }) };
  }
  var sheet = table.parseDelimited(text, { delimiter: ",", header: header });
  if (!sheet.ok) return { ok: false, error: sheet.error };
  var list = table.jsonFromRows(sheet.keys, sheet.rows);
  return { ok: true, value: JSON.stringify(list, null, 2) };
}

module.exports = function CsvUnit(props) {
  var h = props.h || React.createElement;
  var lang = props.lang === "en" ? "en" : "zh";
  var T = i18n.pick(lang);
  var Icon = ui.Icon;

  var [direction, setDirection] = React.useState("json2csv");
  var [text, setText] = React.useState("");
  var [header, setHeader] = React.useState(true);
  var [copied, setCopied] = React.useState("");

  var result = React.useMemo(
    function () {
      return convert(direction, text, header);
    },
    [direction, text, header],
  );

  var output = result.ok ? result.value : "";
  var errorText = result.ok ? "" : reasonOf(result.error.message, T);
  var placeholder = direction === "json2csv" ? T.csvJsonPlaceholder : T.csvCsvPlaceholder;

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
    { className: "wbdt-conv wbdt-csv" },
    h(
      "div",
      { className: "wbdt-toolbar" },
      h(
        "div",
        { className: "wbdt-seg-group", role: "group", "aria-label": T.unitCsv },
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
            id === "json2csv" ? T.csvToCsv : T.csvToJson,
          );
        }),
      ),
      h(C.Switch, {
        h: h,
        checked: header,
        label: T.csvHeader,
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
    result.ok ? null : h(C.Notice, { h: h, kind: "error", text: T.csvBad + errorText }),
    h(
      "div",
      { className: "wbdt-enc-grid" },
      h(
        "section",
        { className: "wbdt-enc-panel" },
        h("header", { className: "wbdt-enc-head" }, h("span", null, direction === "json2csv" ? T.csvInputJson : T.csvInputCsv)),
        h("textarea", {
          className: "wbdt-textarea",
          value: text,
          placeholder: placeholder,
          spellCheck: false,
          "aria-label": direction === "json2csv" ? T.csvInputJson : T.csvInputCsv,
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
          h("span", null, T.csvOutput),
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
          placeholder: T.csvEmptyOutput,
          spellCheck: false,
          "aria-label": T.csvOutput,
        }),
      ),
    ),
    h("div", { className: "wbdt-hash-note" }, T.csvNote),
  );
};
