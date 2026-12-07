"use strict";
var DS = require("../../../../lib/dropdown-select.cjs");
/**
 * bcrypt 单元：生成哈希与校验。运行时不联网，哈希在本页面用 bcryptjs 计算。
 *
 * 说明：bcrypt 只看前 72 字节，超长口令会被截断；cost 4–15，默认 10。
 */
var React = require("react");
var bcrypt = require("bcryptjs");
var i18n = require("../../ui/i18n.cjs");
var C = require("../../ui/common.cjs");
var ui = require("../../ui/icons.cjs");
var copyText = require("../../../../lib/clipboard.cjs").copyText;

var COSTS = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];

module.exports = function Bcrypt(props) {
  var h = props.h || React.createElement;
  var T = i18n.pick(props.lang === "en" ? "en" : "zh");
  var Icon = ui.Icon;

  var textState = React.useState("");
  var text = textState[0];
  var setText = textState[1];

  var costState = React.useState(10);
  var cost = costState[0];
  var setCost = costState[1];

  var hashState = React.useState("");
  var hash = hashState[0];
  var setHash = hashState[1];

  var busyState = React.useState(false);
  var busy = busyState[0];
  var setBusy = busyState[1];

  var errorState = React.useState("");
  var error = errorState[0];
  var setError = errorState[1];

  var checkTextState = React.useState("");
  var checkText = checkTextState[0];
  var setCheckText = checkTextState[1];

  var checkHashState = React.useState("");
  var checkHash = checkHashState[0];
  var setCheckHash = checkHashState[1];

  var verifyState = React.useState("");
  var verify = verifyState[0];
  var setVerify = verifyState[1];

  var copiedState = React.useState("");
  var copied = copiedState[0];
  var setCopied = copiedState[1];

  function run() {
    if (!text) return;
    setBusy(true);
    setError("");
    setVerify("");
    setTimeout(function () {
      try {
        setHash(bcrypt.hashSync(text, cost));
      } catch (err) {
        setError(T.bcFail);
      }
      setBusy(false);
    }, 30);
  }

  function check() {
    if (!checkText || !checkHash) return;
    try {
      setVerify(bcrypt.compareSync(checkText, checkHash) ? "ok" : "bad");
    } catch (err) {
      setVerify("bad");
    }
  }

  function copyHash() {
    if (!hash) return;
    copyText(hash).then(function (ok) {
      setCopied(ok ? T.copied : T.copyFail);
      setTimeout(function () {
        setCopied("");
      }, 1600);
    });
  }

  return h(
    "div",
    { className: "wbdt-enc wbdt-bcrypt" },
    h(
      "div",
      { className: "wbdt-toolbar" },
      h(
        "label",
        { className: "wbdt-inline-field" },
        T.bcCost,
        h(
          DS.Select,
          {
            className: "wbdt-select",
            value: cost,
            onChange: function (event) {
              setCost(Number(event.target.value));
            },
          },
          COSTS.map(function (item) {
            return h("option", { key: item, value: item }, item);
          }),
        ),
      ),
      h(C.Btn, { h: h, kind: "primary", disabled: busy || !text, onClick: run, title: T.bcGenerate }, busy ? T.bcBusy : T.bcGenerate),
      h("div", { className: "wbdt-toolbar-grow" }),
      copied ? h("span", { className: "wbdt-status-copied" }, copied) : null,
      h(
        C.Btn,
        { h: h, kind: "ghost", disabled: !hash, title: T.copy, onClick: copyHash },
        h(Icon, { name: "copy", size: 13 }),
      ),
      h(
        C.Btn,
        {
          h: h,
          kind: "ghost",
          disabled: !text && !hash,
          title: T.clear,
          onClick: function () {
            setText("");
            setHash("");
            setError("");
          },
        },
        T.clear,
      ),
    ),
    error ? h(C.Notice, { h: h, kind: "error", text: error }) : null,
    h(
      "div",
      { className: "wbdt-enc-grid" },
      h(
        "section",
        { className: "wbdt-enc-panel" },
        h("header", { className: "wbdt-enc-head" }, h("span", null, T.bcInput)),
        h("textarea", {
          className: "wbdt-textarea",
          value: text,
          placeholder: T.bcInputPlaceholder,
          spellCheck: false,
          "aria-label": T.bcInput,
          onChange: function (event) {
            setText(event.target.value);
          },
        }),
      ),
      h(
        "section",
        { className: "wbdt-enc-panel" },
        h("header", { className: "wbdt-enc-head" }, h("span", null, T.bcHash)),
        h("textarea", {
          className: "wbdt-textarea",
          value: hash,
          readOnly: true,
          spellCheck: false,
          placeholder: T.bcEmpty,
          "aria-label": T.bcHash,
        }),
      ),
    ),
    h(
      "div",
      { className: "wbdt-bcrypt-check" },
      h("input", {
        className: "wbdt-bcrypt-input",
        type: "text",
        value: checkText,
        placeholder: T.bcCheckText,
        spellCheck: false,
        autoComplete: "off",
        onChange: function (event) {
          setCheckText(event.target.value);
          setVerify("");
        },
      }),
      h("input", {
        className: "wbdt-bcrypt-input",
        type: "text",
        value: checkHash,
        placeholder: T.bcCheckHash,
        spellCheck: false,
        autoComplete: "off",
        onChange: function (event) {
          setCheckHash(event.target.value);
          setVerify("");
        },
      }),
      h(C.Btn, { h: h, kind: "ghost", disabled: !checkText || !checkHash, onClick: check, title: T.bcCheck }, T.bcCheck),
      verify === "ok" ? h(C.Notice, { h: h, kind: "ok", text: T.bcMatch }) : null,
      verify === "bad" ? h(C.Notice, { h: h, kind: "error", text: T.bcNoMatch }) : null,
    ),
    h("div", { className: "wbdt-hash-note" }, T.bcNote),
  );
};
