"use strict";
// Action 页的参数解读：把 JSON Schema 的 type / default / enum / 约束翻成可读文本。
// 从 action-schema-view.cjs 拆出来，一是守住单文件 600 行，二是让「类型与约束怎么显示」
// 只有一份实现（视图测试直接 require 本文件即可断言，不必渲染整页）。
// 这里只做格式化，不读注册表、不发请求，也不臆造 schema 里没有的字段。

/** JSON Schema 的 type：支持数组联合、数组元素与 oneOf/anyOf；缺省返回空串，不臆造类型。 */
function typeLabel(schema) {
  if (!schema || typeof schema !== "object") return "";
  if (Array.isArray(schema.type)) return schema.type.join(" | ");
  if (typeof schema.type === "string") {
    if (schema.type === "array" && schema.items) {
      var inner = typeLabel(schema.items);
      return inner ? inner + "[]" : "array";
    }
    return schema.type;
  }
  if (Array.isArray(schema.oneOf)) return schema.oneOf.map(typeLabel).filter(Boolean).join(" | ");
  if (Array.isArray(schema.anyOf)) return schema.anyOf.map(typeLabel).filter(Boolean).join(" | ");
  return "";
}

/** 单个参数的类型集合（供类型筛选），去掉数组后缀。 */
function typeNames(schema) {
  var label = typeLabel(schema);
  if (!label) return [];
  return label.split("|").map(function (x) {
    return x.trim().replace(/\[\]$/, "");
  }).filter(Boolean);
}

function scalar(value) {
  if (typeof value === "string") return JSON.stringify(value);
  return String(value);
}

/** 默认 / 枚举 / 数值长度约束，按出现顺序拼成短文本；没有就返回空串。 */
function extraText(schema, t) {
  if (!schema || typeof schema !== "object") return "";
  var parts = [];
  if (Object.prototype.hasOwnProperty.call(schema, "default")) {
    parts.push(t.envelope + " " + scalar(schema.default));
  }
  if (Array.isArray(schema.enum)) {
    parts.push(t.enumLabel + " " + schema.enum.map(scalar).join(" / "));
  }
  if (typeof schema.minimum === "number" || typeof schema.maximum === "number") {
    var lo = typeof schema.minimum === "number" ? schema.minimum : null;
    var hi = typeof schema.maximum === "number" ? schema.maximum : null;
    if (lo !== null && hi !== null) parts.push(t.range + " ≥" + lo + " 且 ≤" + hi);
    else if (lo !== null) parts.push(t.range + " ≥" + lo);
    else parts.push(t.range + " ≤" + hi);
  }
  if (typeof schema.minLength === "number" || typeof schema.maxLength === "number") {
    parts.push(t.length + " " + (schema.minLength ?? 0) + "–" + (schema.maxLength ?? "∞"));
  }
  if (typeof schema.minItems === "number" || typeof schema.maxItems === "number") {
    parts.push(t.items + " " + (schema.minItems ?? 0) + "–" + (schema.maxItems ?? "∞"));
  }
  if (typeof schema.pattern === "string") parts.push(t.pattern + " " + schema.pattern);
  if (typeof schema.format === "string") parts.push(t.format + " " + schema.format);
  return parts.join(" · ");
}

/** 把一个 action 的 input schema 摊成参数行（名称 / 类型 / 必填 / 说明）。 */
function paramRows(action) {
  var input = action && action.input && typeof action.input === "object" ? action.input : {};
  var props = input.properties && typeof input.properties === "object" ? input.properties : {};
  var required = Array.isArray(input.required) ? input.required : [];
  return Object.keys(props).map(function (key) {
    var schema = props[key] && typeof props[key] === "object" ? props[key] : {};
    return {
      name: key,
      schema: schema,
      type: typeLabel(schema),
      types: typeNames(schema),
      required: required.indexOf(key) >= 0,
      description: typeof schema.description === "string" ? schema.description : "",
    };
  });
}

module.exports = { typeLabel: typeLabel, typeNames: typeNames, extraText: extraText, paramRows: paramRows };
