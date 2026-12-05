"use strict";
/**
 * 「忘记主口令 → 重建保险箱」引导。
 *
 * 只出现在锁定页：口令唯一且不落库，忘了就没有任何找回途径，唯一出路是清空重建。
 * 弹层外壳走 lib/overlay.cjs（Esc 关闭、Tab 环内、焦点归还），内容里的三个输入框
 * 都不自动聚焦，避免一进来就按回车误触发；真正的门禁是服务端对确认短语的比对。
 */
var Dialog = require("./dialog.cjs").Dialog;
var SecretField = require("../../../lib/secret-field.cjs");
var iconLabel = require("../../../lib/icon-label.cjs");
var GLYPHS = require("./icons.cjs").ICONS;

// 与服务端 RESET_PHRASE 同一份口径；测试会核对两处字面量一致。
var PHRASE = "重置保险箱";

module.exports = function ResetGuide(props) {
  var h = props.h;
  var C = props.C;
  var api = props.api;
  var React = props.React;
  var onDone = props.onDone || function () {};

  var openS = React.useState(false);
  var passS = React.useState("");
  var pass2S = React.useState("");
  var phraseS = React.useState("");
  var showS = React.useState(false);
  var show2S = React.useState(false);
  var busyS = React.useState(false);
  var msgS = React.useState("");

  var ready =
    !busyS[0] &&
    phraseS[0].trim() === PHRASE &&
    passS[0].length >= 12 &&
    passS[0] === pass2S[0];

  function start() {
    passS[1]("");
    pass2S[1]("");
    phraseS[1]("");
    msgS[1]("");
    openS[1](true);
  }

  function close() {
    if (busyS[0]) return;
    openS[1](false);
  }

  function submit() {
    if (busyS[0]) return;
    if (phraseS[0].trim() !== PHRASE) return msgS[1]("请手输确认短语「" + PHRASE + "」");
    if (passS[0].length < 12) return msgS[1]("新口令至少 12 个字符");
    if (passS[0] !== pass2S[0]) return msgS[1]("两次输入的新口令不一致");
    busyS[1](true);
    msgS[1]("");
    C.call(api, "vault.reset", { confirm: PHRASE, passphrase: passS[0] })
      .then(function () {
        busyS[1](false);
        openS[1](false);
        passS[1]("");
        pass2S[1]("");
        phraseS[1]("");
        onDone();
      })
      .catch(function (e) {
        busyS[1](false);
        msgS[1](C.errText(e));
      });
  }

  var hint = h(
    "p",
    { className: "wbv-muted wbv-reset-hint" },
    "忘记主口令后，已保存的凭据无法再解密。",
    h(C.Btn, { h: h, kind: "ghost", onClick: start }, iconLabel(h, GLYPHS["key-round"], "忘记主口令？")));

  var dialog = !openS[0]
    ? null
    : h(
        Dialog,
        {
          h: h,
          React: React,
          title: "重建保险箱",
          titleId: "wbv-reset-title",
          busy: busyS[0],
          onClose: close,
        },
        h(C.Notice, {
          h: h,
          kind: "error",
          text: "这是不可撤销的破坏性操作：本机的全部凭据、集合与分组会被清空，没有导出、没有恢复码。",
        }),
        h(
          "ul",
          { className: "wbv-guide" },
          h("li", null, "旧密文用旧主口令包裹，忘记口令就再也解不开——重建只是给你一条重新开始的路。"),
          h("li", null, "清空只针对这个保险箱的凭据、集合与分组，其它模块的数据不受影响。"),
          h("li", null, "重建后立刻生效：本机直接就是已解锁的空保险箱，可以马上录入新凭据。"),
        ),
        h(
          "div",
          { className: "wbv-form-grid" },
          h(C.Field, { h: h, label: "新主口令（至少 12 位）", hint: "用于派生新密钥，请自行妥善保存" },
            h(SecretField, {
              h: h,
              autoComplete: "new-password",
              ariaLabel: "新主口令",
              value: passS[0],
              show: showS[0],
              onChange: passS[1],
              onToggle: function () { showS[1](!showS[0]); },
            })),
          h(C.Field, { h: h, label: "确认新主口令" },
            h(SecretField, {
              h: h,
              autoComplete: "new-password",
              ariaLabel: "确认新主口令",
              value: pass2S[0],
              show: show2S[0],
              onChange: pass2S[1],
              onToggle: function () { show2S[1](!show2S[0]); },
            })),
          h(C.Field, { h: h, label: "确认短语", hint: "手输「" + PHRASE + "」以确认你理解后果" },
            h("input", {
              className: "wbv-input",
              type: "text",
              autoComplete: "off",
              "aria-label": "确认短语",
              placeholder: PHRASE,
              value: phraseS[0],
              onChange: function (e) { phraseS[1](e.target.value); },
            })),
        ),
        h(C.Notice, { h: h, kind: "error", text: msgS[0] }),
        h(
          "div",
          { className: "wbv-modal-foot" },
          h("span", { className: "wbv-grow wbv-muted" }, "按钮要等三个输入框都填对才会变可用。"),
          h(C.Btn, { h: h, disabled: busyS[0], onClick: close }, "取消"),
          h(C.Btn, { h: h, kind: "danger", disabled: !ready, onClick: submit },
            iconLabel(h, GLYPHS["shield-off"], busyS[0] ? "重建中…" : "清空并重建")),
        ));

  return h("div", { className: "wbv-reset" }, hint, dialog);
};
