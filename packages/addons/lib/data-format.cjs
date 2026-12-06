// 数据浏览器的纯格式化助手：模板替换、时间、JSON 判定与详情抽屉文本。
// 与 React 无关，单独成文件是为了让 data-view.cjs 稳住行数上限，也方便单测直接 require。
"use strict";

function fmt(template, vars) {
  return String(template).replace(/\{(\w+)\}/g, function (m, key) {
    return vars[key] === undefined ? m : String(vars[key]);
  });
}

function pad2(n) { return n < 10 ? "0" + n : String(n); }

function timeText(ms) {
  var d = new Date(Number(ms));
  if (!Number.isFinite(d.getTime())) return String(ms);
  return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()) + " " + pad2(d.getHours()) + ":" + pad2(d.getMinutes());
}

function looksJson(value) {
  var text = String(value).trim();
  if (!text || (text[0] !== "{" && text[0] !== "[")) return false;
  try { JSON.parse(text); return true; } catch (e) { return false; }
}

function rawText(value, col) {
  if (value === null || value === undefined) return "";
  return String(value);
}

function drawerText(value) {
  if (value === null || value === undefined) return "NULL";
  if (typeof value === "string" && looksJson(value)) {
    try { return JSON.stringify(JSON.parse(value), null, 2); } catch (e) { return value; }
  }
  if (typeof value === "object") {
    try { return JSON.stringify(value, null, 2); } catch (e) { return String(value); }
  }
  return String(value);
}

module.exports = { fmt: fmt, pad2: pad2, timeText: timeText, looksJson: looksJson, rawText: rawText, drawerText: drawerText };
