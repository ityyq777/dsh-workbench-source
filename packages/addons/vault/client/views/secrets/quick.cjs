"use strict";
/**
 * 凭据列表的就地动作：复制用户名、复制密码、显示 / 隐藏。
 *
 * 为什么明文复制不刷新列表：复制是一次性动作，拉一次 `vault.secretReveal` 即可，
 * 明文既不进 store、也不进 DOM；写入剪贴板后由 `ui/clip.cjs` 统一在 30 秒后清空。
 * 撞上锁定态与详情页「显示明文」同一条路：给锁层 hint 并停下，绝不在前端缓存明文。
 */
var C = require("../../ui/common.cjs");
var clip = require("../../ui/clip.cjs");
var Parts = require("./parts.cjs");

var LOCKED_TEXT = /保险箱已锁定|请先解锁/;

function note(M, text) {
  if (M && M.msgS) M.msgS[1](text);
}

function metaOf(row) {
  try {
    return Parts.metaOf(row);
  } catch (e) {
    return {};
  }
}

/** 复制用户名：用户名在 meta 里，不需要解锁。 */
function copyUsername(M, row) {
  var name = String(metaOf(row).username || "");
  if (!name) { note(M, "这条凭据没有填用户名。"); return Promise.resolve(false); }
  return clip.copy(name).then(function (r) {
    note(M, r.ok ? "已复制用户名（剪贴板 30 秒后自动清空）。" : r.reason);
    return r.ok;
  });
}

/** 复制密码：必须过一次 secretReveal；锁定态提示先解锁，不自动重试。 */
function copySecret(M, row) {
  return C.call(M.api, "vault.secretReveal", { id: row.id }).then(function (r) {
    var secret = (r && r.secret) || "";
    if (!secret) { note(M, "这一条没有可复制的明文。"); return false; }
    return clip.copy(secret).then(function (res) {
      note(M, res.ok ? "已复制密码（剪贴板 30 秒后自动清空）。" : res.reason);
      return res.ok;
    });
  }, function (e) {
    var text = C.errText(e);
    if (LOCKED_TEXT.test(text)) {
      note(M, "保险箱已锁定，请先解锁再复制密码。");
      if (typeof M.askUnlock === "function") M.askUnlock("保险箱已锁定，输入主口令后即可复制密码。");
      return false;
    }
    note(M, text);
    return false;
  });
}

/** 长按快捷菜单：显示 / 隐藏 / 复制密码 / 复制用户名 / 编辑。 */
function menuItems(M, row, opts) {
  var o = opts || {};
  var revealed = typeof M.reveal.isOpen === "function" && M.reveal.isOpen();
  return [
    revealed
      ? { key: "hide", label: "隐藏明文", icon: "eye", onSelect: function () { M.reveal.close(); if (o.onClose) o.onClose(); } }
      : { key: "show", label: "显示明文", icon: "eye", onSelect: function () { M.reveal.show(row); if (o.onClose) o.onClose(); } },
    { key: "copy-secret", label: "复制密码", icon: "key-round", onSelect: function () { copySecret(M, row); if (o.onClose) o.onClose(); } },
    { key: "copy-user", label: "复制用户名", icon: "user-round", onSelect: function () { copyUsername(M, row); if (o.onClose) o.onClose(); } },
    { key: "edit", label: "编辑", icon: "pencil", onSelect: function () { if (o.onEdit) o.onEdit(row); if (o.onClose) o.onClose(); } },
  ];
}

module.exports = {
  copyUsername: copyUsername,
  copySecret: copySecret,
  menuItems: menuItems,
  metaOf: metaOf,
};
