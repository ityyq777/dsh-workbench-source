"use strict";
/**
 * 文案查表：插件只提供自己的 {zh:{...}, en:{...}} 字典，查表、缺键回退与 {name} 插值在这里做。
 *
 * 以前 sites 与 tasks 各写一份 text(lang, key)，缺键时一处回退中文、一处直接给 undefined，
 * 插值也只有 sites 那份支持。这里只留一份。
 */

/** 取某语言的字典；语言不认识时回退中文。 */
function dictOf(COPY, lang) {
  return (COPY && (COPY[lang] || COPY.zh)) || {};
}

/**
 * 生成某插件的文案函数：text(lang, key, vars)。
 *
 * 缺键回退到中文，中文也没有时回退 key 本身——界面上出现英文 key 比整块空白好定位。
 * vars 里的值按 {k} 占位替换，没给的占位符原样留着，便于一眼看出漏传的变量。
 */
function createText(COPY) {
  var zh = (COPY && COPY.zh) || {};
  return function text(lang, key, vars) {
    var dict = dictOf(COPY, lang);
    var value = dict[key] !== undefined ? dict[key] : zh[key] !== undefined ? zh[key] : key;
    if (typeof value !== "string" || !vars) return value;
    return value.replace(/\{(\w+)\}/g, function (whole, name) {
      return vars[name] === undefined ? whole : String(vars[name]);
    });
  };
}

module.exports = { createText: createText, dictOf: dictOf };
