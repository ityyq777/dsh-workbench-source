"use strict";
/**
 * 正则匹配引擎：只做纯计算，不碰 React，也方便单测。
 *
 * 约定：
 *   - 界面上的 g 开关决定「是否继续找后续匹配」，关闭时只看第一个；
 *   - 内部始终带 g 迭代，零宽匹配手动推进 lastIndex，避免死循环；
 *   - 浏览器支持 `d` 标志时顺带拿捕获组位置，拿不到就退化为只有值。
 */

var INDICES_SUPPORTED = (function () {
  try {
    new RegExp("", "d");
    return true;
  } catch (error) {
    return false;
  }
})();

var DEFAULT_MAX_MATCHES = 800;

function supportsIndices() {
  return INDICES_SUPPORTED;
}

/**
 * @param {string} pattern 正则表达式主体（不含斜杠）
 * @param {string} flags 用户勾选的标志，例如 "gi"
 * @param {string} text 测试文本
 * @param {{maxMatches?: number}} [options]
 * @returns {{ok: boolean, empty: boolean, error: string, matches: Array, truncated: boolean}}
 */
function analyze(pattern, flags, text, options) {
  var opts = options || {};
  var maxMatches = opts.maxMatches || DEFAULT_MAX_MATCHES;
  var source = String(pattern == null ? "" : pattern);
  var input = String(text == null ? "" : text);
  var flagText = String(flags || "");
  var userGlobal = flagText.indexOf("g") >= 0;

  if (!source) {
    return { ok: true, empty: true, error: "", matches: [], truncated: false };
  }

  var compileFlags = flagText;
  // matchAll/exec 迭代需要 g；g 关掉时只取第一个，再把迭代停下来。
  if (!userGlobal) compileFlags += "g";
  if (INDICES_SUPPORTED && compileFlags.indexOf("d") < 0) compileFlags += "d";

  var re;
  try {
    re = new RegExp(source, compileFlags);
  } catch (error) {
    return {
      ok: false,
      empty: false,
      error: String((error && error.message) || error),
      matches: [],
      truncated: false,
    };
  }

  var matches = [];
  var truncated = false;
  var match;
  while ((match = re.exec(input)) !== null) {
    if (matches.length >= maxMatches) {
      truncated = true;
      break;
    }
    var end = match.index + match[0].length;
    var groups = [];
    for (var i = 1; i < match.length; i += 1) {
      var span = match.indices && match.indices[i] ? match.indices[i] : null;
      groups.push({
        index: i,
        value: match[i] === undefined ? null : match[i],
        start: span ? span[0] : -1,
        end: span ? span[1] : -1,
      });
    }
    matches.push({ index: match.index, end: end, value: match[0], groups: groups });

    if (!userGlobal) break;
    // 零宽匹配不会推进 lastIndex，必须手动 +1；到文本末尾后下一次 exec 自然返回 null。
    if (match[0] === "") re.lastIndex = end + 1;
  }

  return { ok: true, empty: false, error: "", matches: matches, truncated: truncated };
}

/**
 * 把文本切成「普通片段 / 匹配片段」；匹配序号指向 analyze 返回的 matches 下标。
 * 零宽匹配没有可高亮的字符，跳过片段但仍会出现在详情列表里。
 */
function highlightSegments(text, matches) {
  var input = String(text == null ? "" : text);
  var parts = [];
  var cursor = 0;
  for (var i = 0; i < matches.length; i += 1) {
    var match = matches[i];
    if (match.index < cursor) continue;
    if (match.index > cursor) parts.push({ text: input.slice(cursor, match.index), match: -1 });
    if (match.end > match.index) parts.push({ text: input.slice(match.index, match.end), match: i });
    if (match.end > cursor) cursor = match.end;
  }
  if (cursor < input.length) parts.push({ text: input.slice(cursor), match: -1 });
  return parts;
}

module.exports = {
  DEFAULT_MAX_MATCHES: DEFAULT_MAX_MATCHES,
  analyze: analyze,
  highlightSegments: highlightSegments,
  supportsIndices: supportsIndices,
};
