"use strict";

/**
 * 文案字典取值：宿主透传的 `t` 不是字典。
 *
 * 宿主的视图出口会把 locale 绑定函数（`ctx.locale.bind(NS)`）放进 viewProps 的 `t`，
 * 它是 `t(key)` 形态的函数；插件若直接 `props.t || COPY[lang]`，函数是真值，
 * 自己的 COPY 永远用不上，所有 `t.unreadCount` 一类取值恒为 undefined。
 * 收件箱宽档曾因此在主内容槽抛 `reading 'replace'`，错误边界再把整个工作台渲染成 null。
 *
 * 所以这里只接受「看起来是本插件文案字典」的普通对象，函数、数组、空对象一律忽略，
 * 统一回落到插件自己的 COPY（与 tasks 插件 shell-base 自己算 `t: COPY[lang]` 同口径）。
 */

var COPY = require("./copy.cjs");
var dictOf = require("../../../lib/client/i18n.cjs").dictOf;

/** 判定候选值是否真的是一份可用字典：普通对象且三个关键模板都是字符串。 */
function isDict(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  return typeof value.unreadCount === "string"
    && typeof value.total === "string"
    && typeof value.pageInfo === "string";
}

function pick(lang, candidate) {
  var dict = dictOf(COPY, lang);
  return isDict(candidate) ? candidate : dict;
}

module.exports = { pick: pick, isDict: isDict };
