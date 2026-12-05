"use strict";
/**
 * 明文查看：凭据页与凭据集详情页共用这一份逻辑与弹层。
 *
 * 明文只活在 revealS 里，弹层关闭即置空；不写日志、不进 URL、不提到模块级变量。
 * 锁定兼容：会话超时后再点小眼睛，服务端会拒绝，这里顺手拉起主口令弹层，
 * 解锁成功后自动把刚才那条重试一次（只重试一次，避免反复弹框）。
 *
 * 用法：var reveal = Reveal({ api, C, React, h, onError });
 *  - reveal.show(row)：row 至少带 { id, name }
 *  - reveal.busy：正在取明文
 *  - reveal.view：渲染解锁弹层与明文弹层（放在视图根部即可）
 */
var Dialog = require("./dialog.cjs").Dialog;
var AskPassphrase = require("./ask-passphrase.cjs");

/** 服务端拒绝（锁定）时的原文，用来决定要不要顺手弹解锁框。 */
function isLockedText(text) {
  return /保险箱已锁定|请先解锁/.test(String(text || ""));
}

module.exports = function useReveal(ctx) {
  var React = ctx.React;
  var h = ctx.h;
  var api = ctx.api;
  var C = ctx.C;
  var onError = ctx.onError || function () {};

  var revealS = React.useState(null); // { name, secret }
  var unlockS = React.useState(null); // { value, busy, error, show }
  var pendingS = React.useState(null); // { id, name, retried } 解锁后要重试的那一条
  var noteS = React.useState(""); // 复制结果 / 无剪贴板时的回退提示
  var busyS = React.useState(false);

  function show(row, retried) {
    if (!row) return;
    busyS[1](true);
    noteS[1]("");
    C.call(api, "vault.secretReveal", { id: row.id }).then(function (r) {
      busyS[1](false);
      revealS[1]({ name: row.name, secret: (r && r.secret) || "" });
    }).catch(function (e) {
      busyS[1](false);
      var text = C.errText(e);
      // 会话超时被锁：给一次重试机会，弹主口令框；用户取消就只留错误提示。
      if (isLockedText(text) && !retried) {
        pendingS[1]({ id: row.id, name: row.name, retried: true });
        unlockS[1]({ value: "", busy: false, error: "保险箱已锁定，输入主口令后会自动继续查看。", show: false });
        return;
      }
      onError(text);
    });
  }

  function cancelUnlock() {
    if (unlockS[0] && unlockS[0].busy) return;
    unlockS[1](null);
    pendingS[1](null);
  }

  function confirmUnlock() {
    var u = unlockS[0];
    if (!u || !u.value) return;
    unlockS[1](Object.assign({}, u, { busy: true, error: "" }));
    C.call(api, "vault.unlock", { passphrase: u.value }).then(function () {
      var p = pendingS[0];
      unlockS[1](null);
      pendingS[1](null);
      if (p) show(p, true);
    }).catch(function (e) {
      unlockS[1](Object.assign({}, u, { busy: false, error: C.errText(e) }));
    });
  }

  function copyRevealed() {
    if (!revealS[0]) return;
    var clip = typeof navigator !== "undefined" ? navigator.clipboard : null;
    if (!clip) {
      noteS[1]("当前环境没有剪贴板权限，请手动选中复制。");
      return;
    }
    clip.writeText(revealS[0].secret).then(function () {
      noteS[1]("已复制");
    }, function () {
      noteS[1]("复制失败，请手动选中复制。");
    });
  }

  function closeReveal() {
    revealS[1](null);
    noteS[1]("");
  }

  var view = h(React.Fragment, null,
    unlockS[0] ? h(AskPassphrase, {
      h: h,
      React: React,
      C: C,
      title: "解锁保险箱",
      hint: "解锁状态只保存在当前进程内存，空闲超时会自动锁定。",
      label: "主口令",
      value: unlockS[0].value,
      busy: unlockS[0].busy,
      error: unlockS[0].error,
      show: unlockS[0].show,
      onChange: function (v) { unlockS[1](Object.assign({}, unlockS[0], { value: v })); },
      onToggle: function () { unlockS[1](Object.assign({}, unlockS[0], { show: !unlockS[0].show })); },
      onCancel: cancelUnlock,
      onConfirm: confirmUnlock,
    }) : null,

    revealS[0] ? h(Dialog, {
      h: h,
      React: React,
      title: "凭据明文 · " + revealS[0].name,
      titleId: "wbv-reveal-title",
      onClose: closeReveal,
    },
      h("div", { className: "wbv-modal-body" },
        h("div", { className: "wbv-secret" }, revealS[0].secret),
        h("p", { className: "wbv-modal-sub" }, noteS[0] || "明文不会写入日志；复制后请尽快用到目标处。")),
      h("div", { className: "wbv-modal-foot" },
        h(C.Btn, { h: h, onClick: copyRevealed }, "复制"),
        h("span", { className: "wbv-grow" }),
        h(C.Btn, { h: h, onClick: closeReveal }, "关闭"))) : null);

  return { show: show, close: closeReveal, busy: busyS[0], view: view };
};
