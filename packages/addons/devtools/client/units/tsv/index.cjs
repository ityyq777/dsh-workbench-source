"use strict";
/**
 * TSV 单元：制表符表格 ⇄ JSON，以及 TSV ⇄ CSV。
 * 四个方向共用「左源右果」布局；CSV 与 TSV 互转只换分隔符，不改变单元格内容。
 */
var React = require("react");
var table = require("../shared/table.cjs");
var C = require("../../ui/common.cjs");
var i18n = require("../../ui/i18n.cjs");
var ui = require("../../ui/icons.cjs");
var copyText = require("../../../../lib/clipboard.cjs").copyText;

var TAB = "\t";
var COMMA = ",";
var DIRECTIONS = ["tsv2json", "json2tsv", "tsv2csv", "csv2tsv"];
var INVERSE = { tsv2json: "json2tsv", json2tsv: "tsv2json", tsv2csv: "csv2tsv", csv2tsv: "tsv2csv" };

function reasonOf(code, T) {
  if (code === "need-array") return T.csvNeedArray;
  if (code === "need-objects") return T.csvNeedObjects;
  if (code === "empty-array" || code === "empty") return T.csvEmpty;
  if (code === "no-delimiter") return T.csvNoDelimiter;
  return code;
}

/**
 * @param {string} direction
 * @param {string} text
 * @param {boolean} header
 */
function convert(direction, text, header) {
  if (!text.trim()) return { ok: true, value: "" };
  var sheet;
  if (direction === "tsv2json") {
    sheet = table.parseDelimited(text, { delimiter: TAB, header: header });
    if (!sheet.ok) return { ok: false, error: sheet.error };
    return { ok: true, value: JSON.stringify(table.jsonFromRows(sheet.keys, sheet.rows), null, 2) };
  }
  if (direction === "tsv2csv" || direction === "csv2tsv") {
    var from = direction === "tsv2csv" ? TAB : COMMA;
    var to = direction === "tsv2csv" ? COMMA : TAB;
    sheet = table.parseDelimited(text, { delimiter: from, header: true });
    if (!sheet.ok) return { ok: false, error: sheet.error };
    return { ok: true, value: table.formatDelimited(sheet.keys, sheet.rows, { delimiter: to, header: header }) };
  }
  var parsed;
  try {
    parsed = { ok: true, value: JSON.parse(text) };
  } catch (error) {
    return { ok: false, error: { message: error.message } };
  }
  var rows = table.rowsFromJson(parsed.value);
  if (!rows.ok) return { ok: false, error: rows.error };
  return {
    ok: true,
    value: table.formatDelimited(rows.keys, rows.rows, { delimiter: direction === "json2tsv" ? TAB : COMMA, header: header }),
  };
}

var LABELS = {
  tsv2json: "TSV → JSON",
  json2tsv: "JSON → TSV",
  tsv2csv: "TSV → CSV",
  csv2tsv: "CSV → TSV",
};
var INPUT_LABEL = {
  tsv2json: "tsvInputTsv",
  json2tsv: "tsvInputJson",
  tsv2csv: "tsvInputTsv",
  csv2tsv: "tsvInputCsv",
};
var PLACEHOLDER = {
  tsv2json: "tsvTsvPlaceholder",
  json2tsv: "tsvJsonPlaceholder",
  tsv2csv: "tsvTsvPlaceholder",
  csv2tsv: "tsvCsvPlaceholder",
};

module.exports = function TsvUnit(props) {
  var h = props.h || React.createElement;
  var lang = props.lang === "en" ? "en" : "zh";
  var T = i18n.pick(lang);
  var Icon = ui.Icon;

  var [direction, setDirection] = React.useState("tsv2json");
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
    { className: "wbdt-conv wbdt-tsv" },
    h(
      "div",
      { className: "wbdt-toolbar" },
      h(
        "div",
        { className: "wbdt-seg-group", role: "group", "aria-label": T.unitTsv },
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
            LABELS[id],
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
    result.ok ? null : h(C.Notice, { h: h, kind: "error", text: T.tsvBad + errorText }),
    h(
      "div",
      { className: "wbdt-enc-grid" },
      h(
        "section",
        { className: "wbdt-enc-panel" },
        h("header", { className: "wbdt-enc-head" }, h("span", null, T[INPUT_LABEL[direction]])),
        h("textarea", {
          className: "wbdt-textarea",
          value: text,
          placeholder: T[PLACEHOLDER[direction]],
          spellCheck: false,
          "aria-label": T[INPUT_LABEL[direction]],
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
          h("span", null, T.tsvOutput),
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
          "aria-label": T.tsvOutput,
        }),
      ),
    ),
    h("div", { className: "wbdt-hash-note" }, T.tsvNote),
  );
};
