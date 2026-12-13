"use strict";
var DS = require("../../../addons/lib/dropdown-select.cjs");
/** 触发类型分段器与四类触发字段；切换类型只改 form.kind，四组字段值各自保留。 */
// 数字项统一使用共享数字输入控件（输入自由、失焦校验、非法红字不提交）。
var NF = require("../../../addons/lib/number-field.cjs");

/** 间隔分钟的取值范围；只用于提示与校验，不夹取键入值。 */
var INTERVAL = { min: 1, max: 10080, integer: true };

var WEEKDAYS = [1, 2, 3, 4, 5, 6, 7];
var TZ_LIST = ["Asia/Shanghai", "UTC", "Asia/Tokyo", "Europe/London", "America/New_York"];
var DOMAIN_HINTS = ["wb-addon-connector", "wb-addon-message", "wb-addon-tasks", "wb-addon-sites"];
var EVENT_HINTS = ["item.created", "message.sent", "task.created", "site.created"];

function daysOf(value) {
  return String(value || "")
    .split(",")
    .map(function (x) { return Number(String(x).trim()); })
    .filter(function (n) { return n >= 1 && n <= 7; });
}

/** 列表里的触发描述；rule.triggerConfig 优先，回落到 triggerType。 */
function triggerText(rule, t) {
  var c = (rule && rule.triggerConfig) || {};
  var kind = c.kind || (rule && rule.triggerType) || "manual";
  if (kind === "interval") {
    // 内置规则用 everySeconds（如每 30 秒扫到期项）：秒级要按秒显示，不能回落成默认 60 分钟。
    var sec = Number(c.everySeconds) || 0;
    if (sec > 0 && sec < 60) return t("trigger.interval.textSeconds", { n: sec });
    var n = Number(c.everyMinutes) || (sec ? Math.round(sec / 60) : 60);
    return n % 60 === 0 && n >= 60 ? t("trigger.interval.textHours", { n: n / 60 }) : t("trigger.interval.text", { n: n });
  }
  if (kind === "dailyAt") return t("trigger.daily.text", { time: c.time || "09:00", tz: c.tz || "UTC" });
  if (kind === "event") return t("trigger.event.text", { domain: c.domainId || "?", event: c.event || "?" });
  return t("trigger.manual.text");
}

function TriggerFields(props) {
  var h = props.h;
  var t = props.t;
  var form = props.form;
  var set = props.set;
  var errs = props.errs || {};
  var icon = props.icon;
  var lang = props.lang;
  function unitOf(minutes) {
    var n = Number(minutes) || 60;
    return n >= 60 && n % 60 === 0 ? 60 : 1;
  }
  // 换单位只做换算，不再用 Math.min/Math.max 把用户填的值夹回边界。
  function changeUnit(unit) {
    var n = Number(form.everyMinutes);
    if (!isFinite(n)) return;
    if (unit === 60) {
      var hours = Math.round(n / 60);
      set("everyMinutes", (hours < 1 ? 1 : hours) * 60);
    } else set("everyMinutes", n);
  }
  // 把数字框的合法性报给上层，供保存按钮禁用（非法草稿不允许保存）。
  function reportValid(ok) {
    if (typeof props.onValidChange === "function") props.onValidChange(ok);
  }
  function reportDraft(raw) {
    reportValid(NF.validateNumber(raw, { min: INTERVAL.min, max: INTERVAL.max, integer: INTERVAL.integer, lang: lang }).ok);
  }
  function toggleDay(day) {
    var days = daysOf(form.weekdays);
    var i = days.indexOf(day);
    if (i === -1) days.push(day);
    else days.splice(i, 1);
    days.sort(function (a, b) { return a - b; });
    set("weekdays", days.join(","));
  }
  var kinds = [
    ["interval", "timer", t("trigger.interval")],
    ["dailyAt", "alarm-clock", t("trigger.dailyAt")],
    ["event", "radio", t("trigger.event")],
    ["manual", "hand", t("trigger.manual")],
  ];
  var unit = unitOf(form.everyMinutes);
  var days = daysOf(form.weekdays);
  return h("div", { className: "wba-block" },
    h("div", { className: "wba-seg", role: "group" },
      kinds.map(function (k) {
        return h("button", {
          key: k[0],
          type: "button",
          "aria-pressed": form.kind === k[0],
          onClick: function () {
            // 切到别的触发类型时，数字项的非法状态不再影响保存。
            reportValid(true);
            set("kind", k[0]);
          },
        }, icon ? h("span", { className: "wba-inline" }, icon(k[1], 12), k[2]) : k[2]);
      })),
    form.kind === "interval" ? h("div", { className: "wba-grid-2" },
      h("label", { className: "wba-field" },
        h("span", { className: "wba-label" }, t("trigger.every")),
        h("div", { className: "wba-inline" },
          h(NF.NumberField, {
            h: h,
            lang: lang,
            value: form.everyMinutes,
            min: INTERVAL.min,
            max: INTERVAL.max,
            integer: INTERVAL.integer,
            className: "wba-num",
            // 范围提示由本行下方的 wba-hint/wba-err-text 统一展示，避免出现两条提示。
            hint: false,
            ariaLabel: t("trigger.every"),
            onCommit: function (next) { set("everyMinutes", next); },
            onDraft: reportDraft,
            onValidChange: function (ok) { reportValid(ok); },
          }),
          h(DS.Select, {
            className: "wba-input wba-w-96",
            value: unit,
            "aria-label": t("trigger.minutes"),
            onChange: function (e) { changeUnit(Number(e.target.value)); },
          },
            h("option", { value: 1 }, t("trigger.minutes")),
            h("option", { value: 60 }, t("trigger.hours")))),
        errs.everyMinutes ? h("span", { className: "wba-err-text" }, errs.everyMinutes) : h("span", { className: "wba-hint" }, t("trigger.intervalHint")))) : null,
    form.kind === "dailyAt" ? h("div", { className: "wba-grid-3" },
      h("label", { className: "wba-field" },
        h("span", { className: "wba-label" }, t("trigger.time")),
        h("input", { className: "wba-input" + (errs.time ? " err" : ""), type: "time", value: form.time, onChange: function (e) { set("time", e.target.value); } }),
        errs.time ? h("span", { className: "wba-err-text" }, errs.time) : null),
      h("label", { className: "wba-field" },
        h("span", { className: "wba-label" }, t("trigger.tz")),
        h(DS.Select, { className: "wba-input", value: form.tz, onChange: function (e) { set("tz", e.target.value); } },
          (TZ_LIST.indexOf(form.tz) === -1 ? [form.tz].concat(TZ_LIST) : TZ_LIST).map(function (z) {
            return h("option", { key: z, value: z }, z);
          }))),
      h("div", { className: "wba-field" },
        h("span", { className: "wba-label" }, t("trigger.weekdays")),
        h("div", { className: "wba-chips" },
          WEEKDAYS.map(function (d) {
            return h("button", {
              key: d,
              type: "button",
              className: "wba-chip",
              "aria-pressed": days.indexOf(d) !== -1,
              onClick: function () { toggleDay(d); },
            }, t("trigger.wd." + d));
          })),
        h("span", { className: "wba-hint" }, t("trigger.weekdaysHint")))) : null,
    form.kind === "event" ? h("div", { className: "wba-grid-2" },
      h("label", { className: "wba-field" },
        h("span", { className: "wba-label" }, t("trigger.domain")),
        h("input", {
          className: "wba-input" + (errs.domainId ? " err" : ""),
          value: form.domainId,
          list: "wba-domain-hints",
          placeholder: "wb-addon-connector",
          onChange: function (e) { set("domainId", e.target.value); },
        }),
        h("datalist", { id: "wba-domain-hints" }, DOMAIN_HINTS.map(function (d) { return h("option", { key: d, value: d }); })),
        errs.domainId ? h("span", { className: "wba-err-text" }, errs.domainId) : h("span", { className: "wba-hint" }, t("trigger.eventHint"))),
      h("label", { className: "wba-field" },
        h("span", { className: "wba-label" }, t("trigger.eventName")),
        h("input", {
          className: "wba-input" + (errs.event ? " err" : ""),
          value: form.event,
          list: "wba-event-hints",
          placeholder: "item.created",
          onChange: function (e) { set("event", e.target.value); },
        }),
        h("datalist", { id: "wba-event-hints" }, EVENT_HINTS.map(function (d) { return h("option", { key: d, value: d }); })),
        errs.event ? h("span", { className: "wba-err-text" }, errs.event) : null)) : null,
    form.kind === "manual" ? h("p", { className: "wba-sub" }, t("trigger.manualHint")) : null);
}

module.exports = { TriggerFields: TriggerFields, triggerText: triggerText, daysOf: daysOf, TZ_LIST: TZ_LIST, WEEKDAYS: WEEKDAYS };
