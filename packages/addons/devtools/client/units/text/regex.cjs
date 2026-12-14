"use strict";
/**
 * 正则测试：表达式 + g/i/m/s + 测试文本，实时高亮并列出每个匹配的捕获组与位置。
 *
 * 对齐 toolbox365 正则页的实际能力：该页虽然有「替换预览」文案，但 DOM 里并没有替换输入框，
 * 所以这里也不做替换，专心把匹配、分组和语法速查做完整。
 */
var React = require("react");
var engine = require("./regex-engine.cjs");
var C = require("../../ui/common.cjs");
var i18n = require("../../ui/i18n.cjs");
var session = require("../../ui/session.cjs");
var copyText = require("../../../../lib/clipboard.cjs").copyText;
var Disclosure = require("../../../../lib/disclosure.cjs").createDisclosure(React).Disclosure;

var DEFAULT_PATTERN = "\\b\\d+\\b";
var DEFAULT_TEXT = "订单 2024 已发货，共 3 件；\n另一单 2025 等待付款，共 12 件。\n联系电话 13800138000，请在 48 小时内确认。";
var FLAGS = ["g", "i", "m", "s"];
var HIGHLIGHT_LIMIT = 200 * 1024;

var CHEATS = [
  {
    label: { zh: "元字符", en: "Metacharacters" },
    items: [
      { token: ".", zh: "任意字符（不含换行）", en: "Any char except newline" },
      { token: "\\d", zh: "数字", en: "Digit" },
      { token: "\\w", zh: "字母、数字或下划线", en: "Word character" },
      { token: "\\s", zh: "空白", en: "Whitespace" },
      { token: "[abc]", zh: "字符集合", en: "Character set" },
      { token: "[^abc]", zh: "排除集合", en: "Negated set" },
    ],
  },
  {
    label: { zh: "量词", en: "Quantifiers" },
    items: [
      { token: "*", zh: "0 次或多次", en: "Zero or more" },
      { token: "+", zh: "1 次或多次", en: "One or more" },
      { token: "?", zh: "0 次或 1 次", en: "Zero or one" },
      { token: "{n,m}", zh: "n 到 m 次", en: "Between n and m" },
      { token: "*?", zh: "懒惰匹配", en: "Lazy match" },
    ],
  },
  {
    label: { zh: "锚点与边界", en: "Anchors" },
    items: [
      { token: "^", zh: "行首", en: "Start of line" },
      { token: "$", zh: "行尾", en: "End of line" },
      { token: "\\b", zh: "单词边界", en: "Word boundary" },
      { token: "\\B", zh: "非单词边界", en: "Non-word boundary" },
    ],
  },
  {
    label: { zh: "分组与断言", en: "Groups & assertions" },
    items: [
      { token: "(...)", zh: "捕获组", en: "Capture group" },
      { token: "(?:...)", zh: "非捕获组", en: "Non-capturing group" },
      { token: "(?<name>...)", zh: "具名捕获组", en: "Named capture group" },
      { token: "(?=...)", zh: "正向先行断言", en: "Positive lookahead" },
      { token: "(?!...)", zh: "负向先行断言", en: "Negative lookahead" },
      { token: "|", zh: "或", en: "Alternation" },
    ],
  },
];

module.exports = function RegexUnit(props) {
  var h = props.h || React.createElement;
  var lang = props.lang === "en" ? "en" : "zh";
  var T = i18n.pick(lang);

  var [pattern, setPattern] = session.useStored(React, "regex.pattern", DEFAULT_PATTERN);
  var [flags, setFlags] = session.useStored(React, "regex.flags", "g");
  var [text, setText] = session.useStored(React, "regex.text", DEFAULT_TEXT);
  var [copied, setCopied] = React.useState("");
  var patternRef = React.useRef(null);

  var result = React.useMemo(function () {
    return engine.analyze(pattern, flags, text);
  }, [pattern, flags, text]);

  var canHighlight = text.length <= HIGHLIGHT_LIMIT;
  var parts = result.ok && !result.empty && canHighlight ? engine.highlightSegments(text, result.matches) : null;

  function toggleFlag(flag) {
    var next = flags.indexOf(flag) >= 0 ? flags.replace(flag, "") : flags + flag;
    setFlags(
      next
        .split("")
        .filter(function (item, index, all) {
          return FLAGS.indexOf(item) >= 0 && all.indexOf(item) === index;
        })
        .sort()
        .join(""),
    );
  }

  function insertToken(token) {
    var input = patternRef.current;
    var start = input && typeof input.selectionStart === "number" ? input.selectionStart : pattern.length;
    var end = input && typeof input.selectionEnd === "number" ? input.selectionEnd : start;
    var next = pattern.slice(0, start) + token + pattern.slice(end);
    setPattern(next);
    if (input) {
      input.focus();
      var pos = start + token.length;
      input.setSelectionRange(pos, pos);
    }
  }

  function copyMatch(match) {
    copyText(match.value).then(function (ok) {
      if (!ok) return;
      setCopied(String(match.index));
      setTimeout(function () {
        setCopied("");
      }, 1200);
    });
  }

  function loadSample() {
    setPattern(DEFAULT_PATTERN);
    setFlags("g");
    setText(DEFAULT_TEXT);
  }

  var flagButtons = FLAGS.map(function (flag) {
    var on = flags.indexOf(flag) >= 0;
    var label = T["regexFlag" + flag.toUpperCase()];
    return h(
      "button",
      {
        key: flag,
        type: "button",
        className: "wbdt-seg wbdt-regex-flag" + (on ? " is-on" : ""),
        "aria-pressed": on,
        "aria-label": label,
        title: label,
        onClick: function () {
          toggleFlag(flag);
        },
      },
      flag,
    );
  });

  var body;
  if (result.error) {
    body = h(C.Notice, { h: h, kind: "error", text: T.regexInvalid + "：" + result.error });
  } else if (result.empty) {
    body = h("div", { className: "wbdt-empty" }, T.regexEmpty);
  } else if (result.matches.length === 0) {
    body = h("div", { className: "wbdt-empty" }, T.regexNoMatch);
  } else {
    body = h("pre", { className: "wbdt-regex-hl" }, parts.map(function (part, index) {
      return part.match >= 0
        ? h("mark", { key: index, className: "wbdt-regex-mark" }, part.text)
        : h("span", { key: index }, part.text);
    }));
  }

  var rows = result.matches.map(function (match, index) {
    return h(
      "div",
      { key: index, className: "wbdt-regex-match" + (copied === String(match.index) ? " is-copied" : "") },
      h("span", { className: "wbdt-regex-n" }, "#" + (index + 1)),
      h(
        "button",
        {
          type: "button",
          className: "wbdt-regex-value",
          title: T.copy,
          onClick: function () {
            copyMatch(match);
          },
        },
        match.value === "" ? T.regexZeroWidth : match.value,
      ),
      h("span", { className: "wbdt-regex-pos" }, "@" + match.index + "–" + match.end),
      match.groups.length
        ? h("div", { className: "wbdt-regex-groups" }, match.groups.map(function (group) {
            return h(
              "span",
              { key: group.index, className: "wbdt-regex-group" },
              h("span", { className: "wbdt-regex-group-name" }, T.regexGroup.replace("%s", group.index)),
              h("code", null, group.value === null ? T.regexGroupEmpty : group.value),
              group.start >= 0 ? h("span", { className: "wbdt-regex-pos" }, "@" + group.start + "–" + group.end) : null,
            );
          }))
        : null,
    );
  });

  var cheat = h(
    "div",
    { className: "wbdt-regex-cheat" },
    CHEATS.map(function (group, groupIndex) {
      return h(
        "section",
        { key: groupIndex, className: "wbdt-regex-cheat-group" },
        h("div", { className: "wbdt-regex-cheat-title" }, group.label[lang]),
        h("div", { className: "wbdt-regex-cheat-items" }, group.items.map(function (item) {
          return h(
            "button",
            {
              key: item.token,
              type: "button",
              className: "wbdt-regex-cheat-item",
              title: item[lang],
              onClick: function () {
                insertToken(item.token);
              },
            },
            h("code", null, item.token),
            h("span", null, item[lang]),
          );
        })),
      );
    }),
  );

  return h(
    "div",
    { className: "wbdt-regex" },
    h(
      "div",
      { className: "wbdt-regex-bar" },
      h("input", {
        ref: patternRef,
        className: "wbdt-regex-pattern",
        value: pattern,
        placeholder: T.regexPatternPlaceholder,
        spellCheck: false,
        autoCapitalize: "off",
        autoComplete: "off",
        "aria-label": T.regexPattern,
        onChange: function (event) {
          setPattern(event.target.value);
        },
      }),
      h("div", { className: "wbdt-seg-group", role: "group", "aria-label": T.regexFlags }, flagButtons),
      h("div", { className: "wbdt-toolbar-grow" }),
      h(C.Btn, { h: h, kind: "ghost", title: T.regexSample, onClick: loadSample }, T.regexSample),
      h(
        C.Btn,
        {
          h: h,
          kind: "ghost",
          title: T.clear,
          disabled: !pattern && !text,
          onClick: function () {
            setPattern("");
            setText("");
          },
        },
        T.clear,
      ),
    ),
    h(
      "div",
      { className: "wbdt-regex-grid" + (props.stacked ? " is-stacked" : "") },
      h(
        "section",
        { className: "wbdt-regex-pane" },
        h(
          "div",
          { className: "wbdt-regex-pane-head" },
          h("span", { className: "wbdt-regex-pane-title" }, T.regexText),
          h("span", { className: "wbdt-hint" }, String(text.length) + " " + (lang === "en" ? "chars" : "字符")),
        ),
        h("div", { className: "wbdt-regex-editor" }, h("textarea", {
          className: "wbdt-regex-text",
          value: text,
          placeholder: T.regexTextPlaceholder,
          spellCheck: false,
          onChange: function (event) {
            setText(event.target.value);
          },
        })),
      ),
      h(
        "section",
        { className: "wbdt-regex-pane" },
        h(
          "div",
          { className: "wbdt-regex-pane-head" },
          h("span", { className: "wbdt-regex-pane-title" }, T.regexDetails),
          result.ok && !result.empty
            ? h(C.Pill, { h: h, kind: result.matches.length ? "ok" : "" }, T.regexCount.replace("%s", result.matches.length))
            : null,
        ),
        h("div", { className: "wbdt-regex-result" }, body),
      ),
    ),
    result.truncated
      ? h(C.Notice, { h: h, text: T.regexTruncated.replace("%s", engine.DEFAULT_MAX_MATCHES).replace("%s", result.matches.length) })
      : null,
    result.ok && !result.empty && !canHighlight ? h(C.Notice, { h: h, text: T.regexHighlightOff }) : null,
    result.matches.length ? h("div", { className: "wbdt-regex-list" }, rows) : null,
    h(Disclosure, { title: T.regexCheat, meta: T.regexCheatHint }, cheat),
  );
};
