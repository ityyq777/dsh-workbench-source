"use strict";
/**
 * 格式互转单元：YAML ⇄ JSON 与 XML ⇄ JSON。
 * 四个方向共用一套「左源右果」布局；「换回」会把结果填进左侧并翻转方向，方便来回核对。
 */
var React = require("react");
var yaml = require("./yaml.cjs");
var xml = require("../xml/xml.cjs");
var C = require("../../ui/common.cjs");
var i18n = require("../../ui/i18n.cjs");
var ui = require("../../ui/icons.cjs");
var copyText = require("../../../../lib/clipboard.cjs").copyText;

var DIRECTIONS = ["yaml2json", "json2yaml", "xml2json", "json2xml"];
var INVERSE = {
  yaml2json: "json2yaml",
  json2yaml: "yaml2json",
  xml2json: "json2xml",
  json2xml: "xml2json",
};

function jsonParse(text) {
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch (error) {
    return { ok: false, error: { message: error.message } };
  }
}

function convert(direction, text) {
  var parsed;
  if (direction === "yaml2json") {
    parsed = yaml.parse(text);
    if (!parsed.ok) return parsed;
    return { ok: true, value: JSON.stringify(parsed.value, null, 2) };
  }
  if (direction === "json2yaml") {
    parsed = jsonParse(text);
    if (!parsed.ok) return parsed;
    return { ok: true, value: yaml.stringify(parsed.value) };
  }
  if (direction === "xml2json") {
    return xml.xmlToJson(text, { indent: 2 });
  }
  parsed = jsonParse(text);
  if (!parsed.ok) return parsed;
  return xml.jsonToXml(parsed.value, { indent: 2 });
}

module.exports = function ConvertUnit(props) {
  var h = props.h || React.createElement;
  var lang = props.lang === "en" ? "en" : "zh";
  var T = i18n.pick(lang);
  var Icon = ui.Icon;

  var [direction, setDirection] = React.useState("yaml2json");
  var [text, setText] = React.useState("");
  var [copied, setCopied] = React.useState("");

  var labels = {
    yaml2json: "YAML → JSON",
    json2yaml: "JSON → YAML",
    xml2json: "XML → JSON",
    json2xml: "JSON → XML",
  };

  var placeholder = {
    yaml2json: T.convYamlPlaceholder,
    json2yaml: T.convJsonPlaceholder,
    xml2json: T.convXmlPlaceholder,
    json2xml: T.convJsonPlaceholder,
  };

  var inputLabel = {
    yaml2json: T.convYamlInput,
    json2yaml: T.convJsonInput,
    xml2json: T.convXmlInput,
    json2xml: T.convJsonInput,
  };

  var result = React.useMemo(
    function () {
      if (!text.trim()) return { ok: true, value: "" };
      return convert(direction, text);
    },
    [direction, text],
  );

  var output = result.ok ? result.value : "";
  var errorText = result.ok
    ? ""
    : result.error.message +
      (result.error.line
        ? "（" + T.errAt.replace("%s", result.error.line).replace("%s", result.error.column) + "）"
        : "");

  function copyResult() {
    if (!output) return;
    copyText(output).then(function (ok) {
      setCopied(ok ? T.copied : T.copyFail);
      setTimeout(function () {
        setCopied("");
      }, 1600);
    });
  }

  function swapResult() {
    if (!output) return;
    setText(output);
    setDirection(INVERSE[direction]);
  }

  return h(
    "div",
    { className: "wbdt-conv" },
    h(
      "div",
      { className: "wbdt-toolbar" },
      h(
        "div",
        { className: "wbdt-seg-group", role: "group", "aria-label": T.unitConvert },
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
            labels[id],
          );
        }),
      ),
      h("div", { className: "wbdt-toolbar-grow" }),
      h(
        C.Btn,
        { h: h, kind: "ghost", onClick: swapResult, disabled: !output, title: T.convSwap },
        h(Icon, { name: "arrow-right-left", size: 13 }),
        T.convSwap,
      ),
      h(
        C.Btn,
        {
          h: h,
          kind: "ghost",
          onClick: function () {
            setText("");
          },
          disabled: !text,
          title: T.clear,
        },
        h(Icon, { name: "eraser", size: 13 }),
        T.clear,
      ),
      copied ? h("span", { className: "wbdt-status-copied" }, copied) : null,
    ),
    result.ok ? null : h(C.Notice, { h: h, kind: "error", text: T.convBad + errorText }),
    h(
      "div",
      { className: "wbdt-enc-grid" },
      h(
        "section",
        { className: "wbdt-enc-panel" },
        h("header", { className: "wbdt-enc-head" }, h("span", null, inputLabel[direction])),
        h("textarea", {
          className: "wbdt-textarea",
          value: text,
          placeholder: placeholder[direction],
          spellCheck: false,
          "aria-label": inputLabel[direction],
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
          h("span", null, T.convOutput),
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
          placeholder: T.convEmpty,
          spellCheck: false,
          "aria-label": T.convOutput,
        }),
      ),
    ),
  );
};
