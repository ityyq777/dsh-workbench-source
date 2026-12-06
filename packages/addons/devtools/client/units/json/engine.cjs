"use strict";
/**
 * JSON 解析/格式化引擎（devtools「JSON 格式化」单元使用）。
 *
 * 为什么不用 JSON.parse：
 *   1) 错误要能定位到行/列，还要能把光标送回出错字符；
 *   2) 宽容模式要修尾逗号、无引号键、单引号、注释、NaN/Infinity，并逐条报告修了什么；
 *   3) 数字要保留原文（1e3 / 1.230 不被改写成 1000 / 1.23），JSON.parse 做不到；
 *   4) 递归解析内嵌 JSON 字符串需要遍历语法树。
 *
 * 纯函数、零依赖、不碰 DOM：可以被 node:test 直接 require 做单测。
 */

var LIMITS = {
  depth: 128, // 语法树最大嵌套层数
  nodes: 200000, // 最多接受多少个节点，防卡死
  highlight: 200000, // 高亮扫描上限（字符）
  deepBytes: 200000, // 单个内嵌字符串做递归解析的长度上限
  deepDepth: 12, // 递归解析最多深入多少层
};

var NUMBER_STRICT = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/;
// 从文本流里截取一个数字时不能要求「一直到结尾」，所以另有一份前缀版本。
var NUMBER_STRICT_PREFIX = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/;
var NUMBER_LOOSE = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/;

function ParseError(message, offset) {
  this.name = "ParseError";
  this.message = message;
  this.offset = offset;
}
ParseError.prototype = Object.create(Error.prototype);

function isSpace(ch) {
  return ch === " " || ch === "\n" || ch === "\t" || ch === "\r" || ch === "\u000b" || ch === "\f" || ch === "\u00a0" || ch === "\ufeff";
}

function lineOf(text, offset) {
  var before = text.slice(0, offset);
  var line = before.split("\n").length;
  var lastBreak = before.lastIndexOf("\n");
  var column = offset - lastBreak;
  return { line: line, column: column };
}

function Parser(text, mode) {
  this.t = text;
  this.i = 0;
  this.len = text.length;
  this.mode = mode === "strict" ? "strict" : mode === "jsonc" ? "jsonc" : "lenient";
  this.lenient = this.mode === "lenient";
  this.jsonc = this.mode === "jsonc";
  this.allowComments = this.lenient || this.jsonc;
  this.allowTrailing = this.lenient || this.jsonc;
  this.nodes = 0;
  this.repairs = [];
  this.stats = { bytes: text.length, maxDepth: 0 };
}

Parser.prototype.error = function (message) {
  throw new ParseError(message, this.i);
};

Parser.prototype.repair = function (kind, start, end, message) {
  // jsonc 里注释与尾逗号是规范允许的写法，不算「修复」；其余模式逐条记账。
  if (this.jsonc && (kind === "comment" || kind === "trailing-comma")) return;
  this.repairs.push({ kind: kind, start: start, end: end, message: message });
};

Parser.prototype.skipSpace = function () {
  var t = this.t;
  for (;;) {
    while (this.i < this.len && isSpace(t[this.i])) this.i += 1;
    if (!this.allowComments || t[this.i] !== "/") return;
    if (t[this.i + 1] === "/") {
      var start = this.i;
      while (this.i < this.len && t[this.i] !== "\n") this.i += 1;
      this.repair("comment", start, this.i, "忽略了行注释");
      continue;
    }
    if (t[this.i + 1] === "*") {
      var blockStart = this.i;
      var close = t.indexOf("*/", this.i + 2);
      if (close < 0) this.error("块注释没有闭合");
      this.i = close + 2;
      this.repair("comment", blockStart, this.i, "忽略了块注释");
      continue;
    }
    return;
  }
};

Parser.prototype.count = function (depth) {
  this.nodes += 1;
  if (this.nodes > LIMITS.nodes) this.error("节点数量超过上限（" + LIMITS.nodes + "）");
  if (depth > this.stats.maxDepth) this.stats.maxDepth = depth;
  if (depth > LIMITS.depth) this.error("JSON 嵌套超过 " + LIMITS.depth + " 层");
};

Parser.prototype.parseValue = function (depth) {
  this.skipSpace();
  if (this.i >= this.len) this.error("内容意外结束");
  this.count(depth);
  var ch = this.t[this.i];
  if (ch === "{") return this.parseObject(depth);
  if (ch === "[") return this.parseArray(depth);
  if (ch === '"') return this.parseString('"');
  if (ch === "'") {
    if (!this.lenient) this.error("JSON 字符串必须使用双引号");
    var singleStart = this.i;
    var single = this.parseString("'");
    this.repair("single-quote", singleStart, this.i, "单引号字符串改为双引号");
    return single;
  }
  if (ch === "-" || ch === "+" || (ch >= "0" && ch <= "9") || ch === ".") return this.parseNumber();
  if (ch === "t" || ch === "f" || ch === "n") {
    var word = this.readWord();
    if (word.text === "true") return { type: "bool", value: true, start: word.start, end: word.end };
    if (word.text === "false") return { type: "bool", value: false, start: word.start, end: word.end };
    if (word.text === "null") return { type: "null", value: null, start: word.start, end: word.end };
    if (this.lenient) {
      this.repair("bare-word", word.start, word.end, "未加引号的文本按字符串处理");
      return { type: "string", value: word.text, raw: word.text, start: word.start, end: word.end };
    }
    this.error("无法识别的字面量「" + word.text + "」");
  }
  if (this.lenient) {
    // NaN / Infinity / undefined 在宽容模式下转 null；单独扫标识符，避免整段解析失败。
    var ident = this.readWord();
    if (ident.text === "NaN" || ident.text === "Infinity" || ident.text === "undefined") {
      this.repair("nan", ident.start, ident.end, "「" + ident.text + "」不是合法 JSON，已按 null 处理");
      return { type: "null", value: null, start: ident.start, end: ident.end };
    }
    this.repair("bare-word", ident.start, ident.end, "未加引号的文本按字符串处理");
    return { type: "string", value: ident.text, raw: ident.text, start: ident.start, end: ident.end };
  }
  this.error("意外字符「" + ch + "」");
};

Parser.prototype.readWord = function () {
  var start = this.i;
  while (this.i < this.len && /[A-Za-z0-9_$]/.test(this.t[this.i])) this.i += 1;
  var text = this.t.slice(start, this.i);
  if (!text) this.error("意外字符「" + this.t[start] + "」");
  return { text: text, start: start, end: this.i };
};

Parser.prototype.parseNumber = function () {
  var start = this.i;
  var rest = this.t.slice(start);
  var strict = NUMBER_STRICT_PREFIX.exec(rest);
  var loose = strict ? strict : NUMBER_LOOSE.exec(rest);
  if (!loose) this.error("数字格式不正确");
  this.i = start + loose[0].length;
  var raw = loose[0];
  if (!strict) this.repair("number-format", start, this.i, "数字「" + raw + "」不是标准 JSON 写法，已规范化");
  var value = Number(raw.replace(/^\+/, ""));
  return { type: "number", value: value, raw: raw, start: start, end: this.i };
};

Parser.prototype.parseString = function (quote) {
  var start = this.i;
  this.i += 1;
  var out = "";
  var t = this.t;
  while (this.i < this.len) {
    var ch = t[this.i];
    if (ch === quote) {
      this.i += 1;
      return { type: "string", value: out, raw: t.slice(start, this.i), start: start, end: this.i };
    }
    if (ch === "\\") {
      var esc = t[this.i + 1];
      if (esc === undefined) this.error("字符串未闭合");
      if (esc === "u") {
        var hex = t.slice(this.i + 2, this.i + 6);
        if (!/^[0-9a-fA-F]{4}$/.test(hex)) this.error("\\u 转义需要 4 位十六进制");
        out += String.fromCharCode(parseInt(hex, 16));
        this.i += 6;
        continue;
      }
      var map = { '"': '"', "\\": "\\", "/": "/", b: "\b", f: "\f", n: "\n", r: "\r", t: "\t", "'": "'" };
      if (Object.prototype.hasOwnProperty.call(map, esc)) {
        out += map[esc];
        this.i += 2;
        continue;
      }
      if (this.lenient) {
        out += esc; // 宽容：未知转义只保留字符本身
        this.repair("escape", this.i, this.i + 2, "未知转义「\\" + esc + "」已按字面处理");
        this.i += 2;
        continue;
      }
      this.error("非法转义「\\" + esc + "」");
    }
    if (ch === "\n") this.error("字符串里出现未转义的换行");
    out += ch;
    this.i += 1;
  }
  this.i = start;
  this.error("字符串未闭合");
};

Parser.prototype.parseObject = function (depth) {
  var start = this.i;
  this.i += 1;
  var entries = [];
  var seen = Object.create(null);
  this.skipSpace();
  if (this.t[this.i] === "}") {
    this.i += 1;
    return { type: "object", entries: entries, start: start, end: this.i };
  }
  for (;;) {
    this.skipSpace();
    if (this.i >= this.len) this.error("对象没有闭合");
    var keyStart = this.i;
    var key;
    var keyRaw;
    var ch = this.t[this.i];
    if (ch === '"') {
      var keyNode = this.parseString('"');
      key = keyNode.value;
      keyRaw = keyNode.raw;
    } else if (ch === "'") {
      if (!this.lenient) this.error("键名必须使用双引号");
      var singleKey = this.parseString("'");
      key = singleKey.value;
      keyRaw = singleKey.raw;
      this.repair("single-quote", keyStart, singleKey.end, "单引号键名改为双引号");
    } else if (this.lenient && /[A-Za-z_$]/.test(ch || "")) {
      var word = this.readWord();
      key = word.text;
      keyRaw = word.text;
      this.repair("unquoted-key", word.start, word.end, "键名「" + key + "」补上了引号");
    } else {
      this.error("对象成员的键名必须是字符串");
    }
    this.skipSpace();
    if (this.t[this.i] !== ":") this.error("对象成员缺少冒号");
    this.i += 1;
    var value = this.parseValue(depth + 1);
    if (seen[key] !== undefined) {
      this.repair("duplicate-key", keyStart, value.end, "重复键「" + key + "」后者生效");
      entries[seen[key]].value = value;
    } else {
      seen[key] = entries.length;
      entries.push({ key: key, keyRaw: keyRaw, value: value, keyStart: keyStart });
    }
    this.skipSpace();
    ch = this.t[this.i];
    if (ch === ",") {
      var commaAt = this.i;
      this.i += 1;
      this.skipSpace();
      if (this.t[this.i] === "}") {
        if (!this.allowTrailing) this.error("对象末尾不允许出现逗号");
        this.repair("trailing-comma", commaAt, this.i, "去掉了对象末尾的逗号");
        this.i += 1;
        return { type: "object", entries: entries, start: start, end: this.i };
      }
      continue;
    }
    if (ch === "}") {
      this.i += 1;
      return { type: "object", entries: entries, start: start, end: this.i };
    }
    this.error("对象成员之间缺少逗号");
  }
};

Parser.prototype.parseArray = function (depth) {
  var start = this.i;
  this.i += 1;
  var items = [];
  this.skipSpace();
  if (this.t[this.i] === "]") {
    this.i += 1;
    return { type: "array", items: items, start: start, end: this.i };
  }
  for (;;) {
    items.push(this.parseValue(depth + 1));
    this.skipSpace();
    var ch = this.t[this.i];
    if (ch === ",") {
      var commaAt = this.i;
      this.i += 1;
      this.skipSpace();
      if (this.t[this.i] === "]") {
        if (!this.allowTrailing) this.error("数组末尾不允许出现逗号");
        this.repair("trailing-comma", commaAt, this.i, "去掉了数组末尾的逗号");
        this.i += 1;
        return { type: "array", items: items, start: start, end: this.i };
      }
      continue;
    }
    if (ch === "]") {
      this.i += 1;
      return { type: "array", items: items, start: start, end: this.i };
    }
    this.error("数组元素之间缺少逗号");
  }
};

/** 语法树 → JS 值（数字用 Number；NaN/Infinity 这类非法 JSON 数值保留特殊值，输出时转 null）。 */
function toValue(node) {
  switch (node.type) {
    case "object": {
      var obj = {};
      for (var i = 0; i < node.entries.length; i += 1) {
        var entry = node.entries[i];
        // 用 defineProperty 避免 __proto__ 这类键污染原型。
        Object.defineProperty(obj, entry.key, {
          value: toValue(entry.value),
          writable: true,
          enumerable: true,
          configurable: true,
        });
      }
      return obj;
    }
    case "array":
      return node.items.map(toValue);
    case "number":
      return node.value;
    default:
      return node.value;
  }
}

function quoteString(node) {
  // 拦截「整段纯文本」镜像：raw 为 null 表示它不是 JSON 字符串，原样输出。
  if (node.raw === null) return String(node.value);
  if (node.raw && node.raw[0] === '"') {
    try {
      if (JSON.parse(node.raw) === node.value) return node.raw;
    } catch (error) {
      // 落到下面重新编码
    }
  }
  return JSON.stringify(node.value);
}

function numberText(node) {
  if (typeof node.value === "number" && isFinite(node.value)) {
    return NUMBER_STRICT.test(node.raw) ? node.raw : String(node.value);
  }
  return "null"; // NaN / Infinity 不是合法 JSON
}

/** 序列化：indent 为空串表示压缩（minify）。 */
function serialize(node, indent, level) {
  var pad = "";
  var childPad = "";
  if (indent) {
    pad = new Array(level + 1).join(indent);
    childPad = new Array(level + 2).join(indent);
  }
  if (node.type === "object") {
    if (!node.entries.length) return "{}";
    var parts = node.entries.map(function (entry) {
      var keyRaw = entry.keyRaw && entry.keyRaw[0] === '"' ? entry.keyRaw : JSON.stringify(entry.key);
      var key = keyRaw;
      try {
        if (keyRaw[0] !== '"' || JSON.parse(keyRaw) !== entry.key) key = JSON.stringify(entry.key);
      } catch (error) {
        key = JSON.stringify(entry.key);
      }
      return key + ":" + (indent ? " " : "") + serialize(entry.value, indent, level + 1);
    });
    if (!indent) return "{" + parts.join(",") + "}";
    return "{\n" + childPad + parts.join(",\n" + childPad) + "\n" + pad + "}";
  }
  if (node.type === "array") {
    if (!node.items.length) return "[]";
    var items = node.items.map(function (item) {
      return serialize(item, indent, level + 1);
    });
    if (!indent) return "[" + items.join(",") + "]";
    return "[\n" + childPad + items.join(",\n" + childPad) + "\n" + pad + "]";
  }
  if (node.type === "string") return quoteString(node);
  if (node.type === "number") return numberText(node);
  if (node.type === "bool") return node.value ? "true" : "false";
  return "null";
}

function indentText(indent) {
  if (indent === "\t" || indent === "tab") return "\t";
  var n = Number(indent);
  if (!isFinite(n) || n < 0) n = 2;
  n = Math.max(0, Math.min(8, Math.round(n)));
  return new Array(n + 1).join(" ");
}

/** 统一入口：解析文本；返回结构见 docs/specs/60-开发者工具插件设计.md §6.2。 */
function parse(text, options) {
  var source = typeof text === "string" ? text : String(text == null ? "" : text);
  var mode = (options && options.mode) || "lenient";
  if (!source.trim()) {
    return { ok: false, empty: true, value: undefined, root: null, repairs: [], error: null, stats: { bytes: 0 } };
  }
  var parser = new Parser(source, mode);
  try {
    var root = parser.parseValue(1);
    parser.skipSpace();
    if (parser.i < parser.len) {
      var trailingFrom = parser.i;
      if (!parser.lenient) parser.error("根节点之后还有多余内容");
      // 宽容模式：顶层多个值 → 数组（json.site 的 {a:1},b:[1,2] 行为）；
      // 值之间可能用逗号分隔，先跳过逗号再判断后面是不是又一个值。
      parser.skipSpace();
      if (parser.t[parser.i] === ",") {
        parser.i += 1;
        parser.skipSpace();
      }
      var rest = parser.t.slice(parser.i);
      var looksLikeMore =
        /^[{\["']/.test(rest) || /^-?\d/.test(rest) || /^(?:true|false|null)\b/.test(rest) || /^[A-Za-z_$][\w$]*\s*:/.test(rest);
      if (!looksLikeMore) {
        // 不是结构化片段（例如 `true story`、`hello world`），整段按字符串镜像。
        return StringResult(source, parser.repairs, parser.stats);
      }
      var items = [root];
      while (parser.i < parser.len) {
        parser.skipSpace();
        if (parser.t[parser.i] === ",") {
          parser.i += 1;
          parser.skipSpace();
        }
        if (parser.i >= parser.len) break;
        // `b:[1,2]` 这种「裸键:值」片段：跳过键名与冒号，只把值并入数组。
        var keyPrefix = /^[A-Za-z_$][\w$]*\s*:/.exec(parser.t.slice(parser.i));
        if (keyPrefix) {
          parser.i += keyPrefix[0].length;
          parser.skipSpace();
        }
        items.push(parser.parseValue(1));
        parser.skipSpace();
      }
      parser.repair("multi-value", 0, source.length, "顶层有多个值，已合并为数组");
      root = { type: "array", items: items, start: 0, end: source.length, implicit: true };
    }
    return {
      ok: true,
      value: toValue(root),
      root: root,
      repairs: parser.repairs,
      error: null,
      stats: parser.stats,
    };
  } catch (error) {
    if (!(error instanceof ParseError)) throw error;
    var at = typeof error.offset === "number" ? error.offset : 0;
    var place = lineOf(source, at);
    return {
      ok: false,
      value: undefined,
      root: null,
      repairs: parser.repairs,
      error: { message: error.message, offset: at, line: place.line, column: place.column },
      stats: parser.stats,
    };
  }
}

function StringResult(source, repairs, stats) {
  return {
    ok: true,
    value: source,
    root: { type: "string", value: source, raw: null, start: 0, end: source.length },
    repairs: repairs.concat([{ kind: "plain-text", start: 0, end: source.length, message: "内容不是 JSON，已按纯文本处理" }]),
    error: null,
    stats: stats,
  };
}

function formatText(text, options) {
  var parsed = parse(text, options);
  if (!parsed.ok) return parsed;
  var indent = indentText(options && options.indent);
  return {
    ok: true,
    value: parsed.value,
    text: serialize(parsed.root, indent, 0),
    repairs: parsed.repairs,
    error: null,
    stats: parsed.stats,
  };
}

function minifyText(text, options) {
  var parsed = parse(text, options);
  if (!parsed.ok) return parsed;
  return {
    ok: true,
    value: parsed.value,
    text: serialize(parsed.root, "", 0),
    repairs: parsed.repairs,
    error: null,
    stats: parsed.stats,
  };
}

function stringifyText(text, options) {
  var parsed = parse(text, options);
  if (!parsed.ok) return parsed;
  return {
    ok: true,
    text: JSON.stringify(serialize(parsed.root, "", 0)),
    repairs: parsed.repairs,
    error: null,
    stats: parsed.stats,
  };
}

function unescapeText(text) {
  var source = String(text == null ? "" : text).trim();
  if (!source) return { ok: false, error: { message: "内容为空" } };
  if (source[0] !== '"' || source[source.length - 1] !== '"') {
    return { ok: false, error: { message: "当前内容不是字符串字面量（需要以双引号包裹）" } };
  }
  try {
    var value = JSON.parse(source);
    if (typeof value !== "string") return { ok: false, error: { message: "解出来的不是字符串" } };
    return { ok: true, text: value };
  } catch (error) {
    return { ok: false, error: { message: "转义写法不合法：" + (error && error.message ? error.message : "无法解析") } };
  }
}

/** 递归解析：把「长得像 JSON 的字符串」解析成子树；返回新的值，不修改入参。 */
function deepParseValue(value, maxDepth) {
  var state = { count: 0, depth: 0 };
  var limit = typeof maxDepth === "number" && maxDepth > 0 ? maxDepth : LIMITS.deepDepth;

  function walk(node, depth) {
    if (depth > limit) return node;
    if (typeof node === "string") {
      var trimmed = node.trim();
      if (trimmed.length > 1 && (trimmed[0] === "{" || trimmed[0] === "[") && trimmed.length <= LIMITS.deepBytes) {
        var inner = parse(trimmed, { mode: "lenient" });
        if (inner.ok && inner.root && (inner.root.type === "object" || inner.root.type === "array")) {
          state.count += 1;
          if (depth + 1 > state.depth) state.depth = depth + 1;
          return walk(inner.value, depth + 1);
        }
      }
      return node;
    }
    if (Array.isArray(node)) {
      return node.map(function (item) {
        return walk(item, depth);
      });
    }
    if (node && typeof node === "object") {
      var out = {};
      Object.keys(node).forEach(function (key) {
        Object.defineProperty(out, key, { value: walk(node[key], depth), writable: true, enumerable: true, configurable: true });
      });
      return out;
    }
    return node;
  }

  var result = walk(value, 0);
  return { value: result, count: state.count, depth: state.depth };
}

function deepParseText(text, options) {
  var parsed = parse(text, options);
  if (!parsed.ok) return parsed;
  var deep = deepParseValue(parsed.value, LIMITS.deepDepth);
  var root = toAst(deep.value, 0);
  var indent = indentText(options && options.indent);
  return {
    ok: true,
    value: deep.value,
    text: serialize(root, indent, 0),
    count: deep.count,
    depth: deep.depth,
    repairs: parsed.repairs,
    error: null,
    stats: parsed.stats,
  };
}

/** JS 值 → 最小语法树（只为复用同一个序列化器，数字原文已丢失，按 String(value) 输出）。 */
function toAst(value, depth) {
  if (depth > LIMITS.depth) throw new Error("递归解析结果过深");
  if (Array.isArray(value)) {
    return { type: "array", items: value.map(function (item) { return toAst(item, depth + 1); }) };
  }
  if (value && typeof value === "object") {
    return {
      type: "object",
      entries: Object.keys(value).map(function (key) {
        return { key: key, keyRaw: JSON.stringify(key), value: toAst(value[key], depth + 1) };
      }),
    };
  }
  if (typeof value === "string") return { type: "string", value: value, raw: JSON.stringify(value) };
  if (typeof value === "number") return { type: "number", value: value, raw: String(value) };
  if (typeof value === "boolean") return { type: "bool", value: value };
  return { type: "null", value: null };
}

/**
 * 高亮分词：宽松扫描，永不抛错；编辑器用它给文本上色。
 * 返回 [{start, end, type}]，type ∈ string | key | number | literal | comment | punct | plain
 */
function tokenize(text) {
  var t = typeof text === "string" ? text : String(text == null ? "" : text);
  if (t.length > LIMITS.highlight) return [{ start: 0, end: t.length, type: "plain" }];
  var out = [];
  var i = 0;
  var n = t.length;

  function push(start, end, type) {
    if (end > start) out.push({ start: start, end: end, type: type });
  }

  function afterSpaces(pos) {
    var j = pos;
    while (j < n && /\s/.test(t[j])) j += 1;
    return j;
  }

  while (i < n) {
    var ch = t[i];
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }
    if (ch === "/" && t[i + 1] === "/") {
      var lineStart = i;
      while (i < n && t[i] !== "\n") i += 1;
      push(lineStart, i, "comment");
      continue;
    }
    if (ch === "/" && t[i + 1] === "*") {
      var close = t.indexOf("*/", i + 2);
      var end = close < 0 ? n : close + 2;
      push(i, end, "comment");
      i = end;
      continue;
    }
    if (ch === '"' || ch === "'") {
      var start = i;
      i += 1;
      while (i < n) {
        if (t[i] === "\\") {
          i += 2;
          continue;
        }
        if (t[i] === ch) {
          i += 1;
          break;
        }
        if (t[i] === "\n") break;
        i += 1;
      }
      var isKey = t[afterSpaces(i)] === ":";
      push(start, i, isKey ? "key" : "string");
      continue;
    }
    if ((ch >= "0" && ch <= "9") || ch === "-" || ch === "+") {
      var numStart = i;
      i += 1;
      while (i < n && /[0-9eE+\-.]/.test(t[i])) i += 1;
      push(numStart, i, "number");
      continue;
    }
    if (/[A-Za-z_$]/.test(ch)) {
      var wordStart = i;
      while (i < n && /[A-Za-z0-9_$]/.test(t[i])) i += 1;
      var word = t.slice(wordStart, i);
      var nextIsColon = t[afterSpaces(i)] === ":";
      if (nextIsColon) push(wordStart, i, "key");
      else if (/^(true|false|null|NaN|Infinity|undefined)$/.test(word)) push(wordStart, i, "literal");
      else push(wordStart, i, "key");
      continue;
    }
    push(i, i + 1, "punct");
    i += 1;
  }
  return out;
}

module.exports = {
  LIMITS: LIMITS,
  tokenize: tokenize,
  parse: parse,
  toValue: toValue,
  serialize: serialize,
  formatText: formatText,
  minifyText: minifyText,
  stringifyText: stringifyText,
  unescapeText: unescapeText,
  deepParseValue: deepParseValue,
  deepParseText: deepParseText,
  toAst: toAst,
  indentText: indentText,
};
