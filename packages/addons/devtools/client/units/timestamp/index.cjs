"use strict";
/**
 * 时间戳换算单元：一个输入框，输出本地时间 / UTC / ISO / 秒 / 毫秒 / 相对时间；
 * 每个结果卡片都能单独复制，适合把日志里的时间戳直接贴进来核对。
 */
var React = require("react");
var ts = require("./ts.cjs");
var C = require("../../ui/common.cjs");
var i18n = require("../../ui/i18n.cjs");
var session = require("../../ui/session.cjs");
var copyText = require("../../../../lib/clipboard.cjs").copyText;
var configClient = require("../../../../lib/config-client.cjs");

var RELATIVE_UNIT = { second: "tsSecond", minute: "tsMinute", hour: "tsHour", day: "tsDay" };

module.exports = function TimestampUnit(props) {
  var h = props.h || React.createElement;
  var lang = props.lang === "en" ? "en" : "zh";
  var T = i18n.pick(lang);

  var [text, setText] = session.useStored(React, "timestamp.text", "");
  var [copied, setCopied] = React.useState("");
  var [tick, setTick] = React.useState(0);
  // 纯数字单位由宿主配置中心管（自动/秒/毫秒）；宿主不可达时按自动识别，与本页旧行为一致。
  var cfg = configClient.useConfig(props.api, "devtools", { "devtools.timestampUnit": "auto" });
  // useConfig 只在挂载时读一次，本视图又常驻（keepAlive），所以订阅配置变更重新取值。
  var [tsUnit, setTsUnit] = React.useState(cfg.values["devtools.timestampUnit"] || "auto");

  React.useEffect(
    function () {
      setTsUnit(cfg.values["devtools.timestampUnit"] || "auto");
    },
    [cfg.values["devtools.timestampUnit"]],
  );

  React.useEffect(
    function () {
      if (!props.api) return undefined;
      return configClient.subscribeConfigChange(props.api, "devtools", function () {
        configClient.readConfig(props.api, "devtools", { "devtools.timestampUnit": "auto" }).then(function (values) {
          setTsUnit(values["devtools.timestampUnit"] || "auto");
        }, function () {});
      });
    },
    [props.api],
  );

  React.useEffect(
    function () {
      var timer = setInterval(function () {
        setTick(function (value) {
          return value + 1;
        });
      }, 1000);
      return function () {
        clearInterval(timer);
      };
    },
    [],
  );

  var parsed = React.useMemo(
    function () {
      return ts.parse(text, tsUnit);
    },
    [text, tsUnit],
  );

  // 相对时间每秒刷新：tick 只负责触发重渲染，具体时间在渲染期现取。
  var nowMs = Date.now();
  var now = parsed.ok ? parsed.ms : 0;
  var relative = parsed.ok ? ts.relative(now, nowMs) : null;

  var relativeText = "";
  if (relative) {
    if (relative.dir === "now") relativeText = T.tsJustNow;
    else {
      var unit = T[RELATIVE_UNIT[relative.unit]];
      relativeText =
        lang === "en"
          ? relative.n + " " + unit + " " + (relative.dir === "past" ? T.tsAgo : T.tsLater)
          : relative.n + " " + unit + (relative.dir === "past" ? T.tsAgo : T.tsLater);
    }
  }

  var cards = parsed.ok
    ? [
        { key: "local", label: T.tsLocal, value: ts.formatLocal(parsed.ms) },
        { key: "utc", label: T.tsUtc, value: ts.formatUtc(parsed.ms) },
        { key: "iso", label: T.tsIso, value: ts.toIso(parsed.ms) },
        { key: "s", label: T.tsSeconds, value: String(Math.floor(parsed.ms / 1000)) },
        { key: "ms", label: T.tsMillis, value: String(parsed.ms) },
        { key: "rel", label: T.tsRelative, value: relativeText },
      ]
    : [];

  function copy(value) {
    copyText(value).then(function (ok) {
      setCopied(ok ? T.copied : T.copyFail);
      setTimeout(function () {
        setCopied("");
      }, 1600);
    });
  }

  return h(
    "div",
    { className: "wbdt-ts" },
    h(
      "div",
      { className: "wbdt-toolbar" },
      h(C.Btn, {
        h: h,
        onClick: function () {
          setText(String(Date.now()));
        },
      }, T.tsNow),
      h(C.Btn, {
        h: h,
        kind: "ghost",
        onClick: function () {
          setText("");
        },
        disabled: !text,
      }, T.clear),
      copied ? h("span", { className: "wbdt-status-copied" }, copied) : null,
    ),
    h("input", {
      className: "wbdt-ts-input",
      value: text,
      placeholder: T.tsPlaceholder,
      spellCheck: false,
      "aria-label": T.tsInput,
      onChange: function (event) {
        setText(event.target.value);
      },
    }),
    parsed.ok && parsed.unit === "s"
      ? h(C.Pill, { h: h, kind: "warn" }, T.tsSeconds)
      : null,
    !parsed.ok && !parsed.empty
      ? h(C.Notice, { h: h, kind: "error", text: T.tsBad })
      : null,
    cards.length
      ? h(
          "div",
          { className: "wbdt-ts-cards" },
          cards.map(function (card) {
            return h(
              "div",
              { key: card.key, className: "wbdt-ts-card" },
              h(
                "div",
                { className: "wbdt-ts-label" },
                h("span", null, card.label),
                h(
                  C.Btn,
                  {
                    h: h,
                    kind: "ghost",
                    onClick: function () {
                      copy(card.value);
                    },
                    title: T.copy,
                  },
                  T.copy,
                ),
              ),
              h("div", { className: "wbdt-ts-value" }, card.value),
            );
          }),
        )
      : null,
  );
};
