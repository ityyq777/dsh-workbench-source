"use strict";
/**
 * 自动化「排期」视图：未来窗口内会触发的规则时间线。
 *
 * 只在服务端展开时间点：interval/dailyAt 的下一次时间依赖时区与 DST 校正，
 * 前端另写一份必然与调度器漂移；这里只消费 host.automation.upcoming 的结果。
 * 三档共用同一组件（宽档由 automation/shells/wide.cjs 挂载，窄/中档由窄壳分发），
 * 版式差异全部交给 wba-up-* 的 CSS，不在 JS 里分支。
 *
 * 只读：不给开关与编辑入口，避免与规则页的容器状态（编辑器、筛选）重复。
 */
var React = require("react");
var C = require("../common.cjs");
var trig = require("../trigger-fields.cjs");
var agents = require("../agent-timing.cjs");
var SP = require("../../../../addons/lib/state-panel.cjs");

/** 窗口选项：24 小时看当天，7 天看一周。 */
var WINDOWS = [
  { hours: 24, label: "auto_upcoming_window24" },
  { hours: 168, label: "auto_upcoming_window7d" },
];

module.exports = function UpcomingView(props) {
  var h = props.h;
  var t = props.t;
  var icon = props.icon;
  var lang = props.lang === "en" ? "en" : "zh";
  var api = props.api;
  var hoursS = React.useState(24);
  var hours = hoursS[0];
  var dataS = React.useState({ loading: true, data: null, error: "" });
  var reloadS = React.useState(0);
  var st = dataS[0];

  React.useEffect(function () {
    var alive = true;
    dataS[1](function (prev) { return { loading: true, data: prev.data, error: "" }; });
    C.call(api, "host.automation.upcoming", { hours: hours, limit: 120 })
      .then(function (d) {
        if (alive) dataS[1]({ loading: false, data: d, error: "" });
      })
      .catch(function (err) {
        if (alive) dataS[1]({ loading: false, data: null, error: C.errText(err) });
      });
    return function () { alive = false; };
  }, [hours, reloadS[0]]);

  var data = st.data;
  var items = (data && data.items) || [];
  var groups = groupByDay(items, lang, t);

  return h("div", { className: "wba-up-page" },
    h("div", { className: "wba-up-head" },
      h("div", { className: "wba-up-headtext" },
        h("h2", { className: "wba-panel-title" }, t("auto_upcoming_title")),
        h("p", { className: "wba-sub" }, t("auto_upcoming_subtitle"))),
      h("div", { className: "wba-up-actions" },
        h("div", { className: "wba-pills", role: "group", "aria-label": t("auto_upcoming_window") },
          WINDOWS.map(function (w) {
            var on = hours === w.hours;
            return h("button", {
              key: w.hours,
              type: "button",
              className: "wba-chip" + (on ? " on" : ""),
              "aria-pressed": on ? "true" : "false",
              onClick: function () { hoursS[1](w.hours); },
            }, t(w.label));
          })),
        h("button", {
          type: "button",
          className: "wba-chip",
          onClick: function () { reloadS[1](reloadS[0] + 1); },
        }, icon("repeat", 13), t("auto_common_refresh")))),
    st.error
      ? h(SP.StatePanel, {
          h: h,
          kind: "error",
          lang: lang,
          label: t("auto_upcoming_title"),
          title: st.error,
          onRetry: function () { reloadS[1](reloadS[0] + 1); },
          retryLabel: t("auto_common_retry"),
        })
      : st.loading && !data
        ? h(SP.StatePanel, {
            h: h, kind: "skeleton", prefix: "wba", lang: lang,
            label: t("auto_upcoming_title"),
          })
        : h("div", { className: "wba-up-body" },
            h("div", { className: "wba-up-kpis" },
              h(UpKpi, {
                h: h, icon: icon,
                ico: "calendar-clock",
                label: t("auto_upcoming_kpiCount"),
                value: String(data ? data.total : 0),
              }),
              h(UpKpi, {
                h: h, icon: icon,
                ico: "list",
                label: t("auto_upcoming_kpiRules"),
                value: String(data ? data.scheduledRules : 0),
              }),
              h(UpKpi, {
                h: h, icon: icon,
                ico: "bot",
                label: t("auto_upcoming_kpiAgent"),
                value: String(data ? data.agentRules : 0),
              })),
            data && data.capped
              ? h(C.Notice, { h: h, kind: "warn", text: t("auto_upcoming_capped") })
              : null,
            items.length
              ? h("div", { className: "wba-up-days" },
                  groups.map(function (group) {
                    return h("section", { key: group.key, className: "wba-up-day" },
                      h("div", { className: "wba-up-dayhead" }, group.label),
                      h("ul", { className: "wba-up-list" },
                        group.items.map(function (item) {
                          return h(UpRow, { key: item.ruleId + "@" + item.at, h: h, t: t, lang: lang, item: item, icon: icon });
                        })));
                  }))
              : h(SP.StatePanel, {
                  h: h,
                  kind: "empty",
                  lang: lang,
                  label: t("auto_upcoming_title"),
                  title: t("auto_upcoming_emptyTitle", { hours: hours }),
                  description: t("auto_upcoming_emptyBody"),
                }),
            h("p", { className: "wba-sub wba-up-note" },
              t("auto_upcoming_note", {
                event: data ? data.eventRules : 0,
                manual: data ? data.manualRules : 0,
                disabled: data ? data.disabledRules : 0,
              })),
            data && data.pollRules
              ? h("p", { className: "wba-sub wba-up-note" },
                  t("auto_upcoming_poll", {
                    n: data.pollRules,
                    names: (data.pollNames || []).join(lang === "en" ? ", " : "、"),
                  }))
              : null));
};

/** 摘要卡：与统计页 KPI 同形，三档都可用。 */
function UpKpi(props) {
  var h = props.h;
  return h("div", { className: "wba-card" },
    h("span", { className: "wba-card-top" },
      props.icon(props.ico, 14),
      h("span", { className: "wba-card-label" }, props.label)),
    h("span", { className: "wba-card-num" }, props.value));
}

/** 时间线一行：时刻 + 相对时间 + 规则名 + 触发描述 + 执行方式。 */
function UpRow(props) {
  var h = props.h;
  var t = props.t;
  var item = props.item;
  var at = new Date(item.at);
  var time = pad2(at.getHours()) + ":" + pad2(at.getMinutes());
  var desc = item.execMode === "agent"
    ? item.agentTiming
      ? agents.timingText(item.agentTiming, t)
      : t("auto_upcoming_badgeAgent")
    : trig.triggerText({ triggerConfig: item.triggerConfig, triggerType: "schedule" }, t);
  var tzNote = item.tz && item.tz !== localTz() ? " · " + item.tz : "";
  return h("li", { className: "wba-up-row" },
    h("span", { className: "wba-up-time" },
      h("b", null, time),
      h("em", null, relText(item.at - Date.now(), t))),
    h("span", { className: "wba-up-main" },
      h("span", { className: "wba-up-name" }, item.name),
      h("span", { className: "wba-up-sub" }, desc + tzNote)),
    h("span", { className: "wba-up-side" },
      h("span", { className: "wba-pill " + (item.execMode === "agent" ? "info" : "") },
        props.icon(item.execMode === "agent" ? "bot" : "zap", 12),
        item.execMode === "agent" ? t("auto_upcoming_badgeAgent") : t("auto_upcoming_badgeAction")),
      item.origin === "plugin"
        ? h("span", { className: "wba-pill" }, t("auto_upcoming_badgeBuiltin"))
        : null));
}

/* ------------------------------------------------------------- 时间与分组 */

function pad2(n) {
  return (n < 10 ? "0" : "") + n;
}

/** 浏览器本地时区名；SSR 或旧运行时没有 Intl 时返回空串。 */
function localTz() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  } catch (e) {
    return "";
  }
}

/** 相对时间：即将 / N 分钟后 / N 小时后 / N 天后。 */
function relText(diff, t) {
  var minutes = Math.round(diff / 60000);
  if (minutes <= 0) return t("auto_upcoming_due");
  if (minutes < 60) return t("auto_upcoming_inMinutes", { n: minutes });
  var hours = Math.round(minutes / 60);
  if (hours < 24) return t("auto_upcoming_inHours", { n: hours });
  return t("auto_upcoming_inDays", { n: Math.round(hours / 24) });
}

/** 按本地日期分组，组头写「今天 / 明天 / M-D 周X」，组内已按时间升序。 */
function groupByDay(items, lang, t) {
  var today = startOfDay(new Date());
  var out = [];
  var index = {};
  (items || []).forEach(function (item) {
    var d = startOfDay(new Date(item.at));
    var key = d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
    if (!index[key]) {
      index[key] = { key: key, label: dayLabel(d, today, lang, t), items: [] };
      out.push(index[key]);
    }
    index[key].items.push(item);
  });
  return out;
}

function startOfDay(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function dayLabel(d, today, lang, t) {
  var diff = Math.round((d.getTime() - today.getTime()) / 86400000);
  if (diff === 0) return t("auto_upcoming_today");
  if (diff === 1) return t("auto_upcoming_tomorrow");
  var weekday = "";
  try {
    weekday = new Intl.DateTimeFormat(lang === "en" ? "en-US" : "zh-CN", { weekday: "short" }).format(d);
  } catch (e) {
    weekday = "";
  }
  var monthDay = (d.getMonth() + 1) + "-" + d.getDate();
  return weekday ? monthDay + " " + weekday : monthDay;
}
