"use strict";
/**
 * 自动化「窄档」壳（≤519px）：一档一壳，结构差异在组件层完成，不靠 CSS 收缩。
 *
 * design：docs/specs/narrow/automation.md §2/§4/§6。
 * - 规则列表是主平面：一行一规则，右端开关就地启停（命中区 ≥44px），「⋯」就地菜单；
 * - 运行记录是竖排时间线（时间+状态点+规则名+耗时+摘要），禁表格、禁横向滚动；
 * - 概览一屏三问：正在跑几个 / 今天成败各几次 / 下次什么时候跑；
 * - 设置是分组折叠清单，危险动作走 dialog 确认；
 * - 页签收进顶栏「⋯」单层菜单，禁 chip 横滑条。
 * 状态全部住在容器（automation-page.cjs），本壳只负责版式；面板走共享 panel-host。
 */
var React = require("react");
var C = require("../common.cjs");
var rulesLib = require("../rules.cjs");
var trig = require("../trigger-fields.cjs");
var agents = require("../agent-timing.cjs");
var runsLib = require("../runs.cjs");
var SW = require("../../../../addons/lib/switch.cjs");
var SB = require("../../../../addons/lib/sticky-bar.cjs");
var SP = require("../../../../addons/lib/state-panel.cjs");
var QM = require("../../../../addons/lib/quick-menu.cjs");
var upcomingLib = require("./upcoming.cjs");

/** 页签定义与 automation-page.cjs 的 TABS 一致。 */
var TAB_TITLES = {
  overview: "auto_tab_overview",
  upcoming: "auto_tab_upcoming",
  rules: "rules.title",
  runs: "runs.title",
};
var TAB_ICONS = {
  overview: "activity",
  upcoming: "calendar-clock",
  rules: "list",
  runs: "history",
};
var TAB_KEYS = ["overview", "upcoming", "rules", "runs"];


/* ------------------------------------------------------------------- 壳根 */

function NarrowShell(ctx) {
  var h = ctx.h;
  var body = null;
  if (ctx.tab === "rules") body = h(RulesTab, ctx);
  else if (ctx.tab === "runs") body = h(RunsTab, ctx);
  else if (ctx.tab === "upcoming") body = h(upcomingLib, ctx);
  else body = h(OverviewTab, ctx);
  return h("div", { className: "wba-n-shell" },
    h(TopBar, ctx),
    h(TabStrip, ctx),
    ctx.msg ? h(C.Notice, { h: h, kind: ctx.msg.kind, text: ctx.msg.text }) : null,
    body);
};

/* ---------------------------------------------------------------- 顶栏与页签 */

/**
 * 顶栏：返回 + 页面名 + 「⋯」页级动作。
 *
 * 页签不再收进「⋯」（原来是「页面」菜单）：四个页签在 390px 下一行放得下，
 * 让用户在首屏直接看见「规则 / 运行记录」比藏两跳菜单更接近真手机习惯；
 * 「⋯」只留低频页级动作（刷新、可用动作、模板）。
 */
function TopBar(ctx) {
  var h = ctx.h;
  var t = ctx.t;
  var icon = ctx.icon;
  var menuS = React.useState(false);
  var open = menuS[0];
  var setOpen = menuS[1];
  var anchorS = React.useState(null);
  var anchor = anchorS[0];
  var setAnchor = anchorS[1];
  var items = [
    { key: "refresh", label: t("auto_common_refresh"), onSelect: function () { setOpen(false); ctx.refreshRuleData(); } },
    { key: "perms", label: t("auto_narrow_permsTitle"), onSelect: function () { setOpen(false); ctx.onPerms(); } },
    { key: "templates", label: t("auto_narrow_templatesTitle"), onSelect: function () { setOpen(false); ctx.onTemplates(); } },
  ].map(function (item) {
    return Object.assign({}, item, {
      icon: function () {
        var name = item.key === "refresh" ? "repeat" : (item.key === "perms" ? "shield-check" : "layers");
        return icon(name, 14);
      },
    });
  });
  return h("div", { className: "wba-n-top" },
    typeof ctx.onBack === "function"
      ? h("button", {
          type: "button",
          className: "wba-n-back",
          "aria-label": t("auto_narrow_back"),
          onClick: function () { ctx.onBack(); },
        }, icon("chevron-left", 18))
      : null,
    h("span", { className: "wba-n-title" }, t("auto_page_title")),
    h("button", {
      type: "button",
      className: "wba-n-topmore",
      "aria-label": t("auto_narrow_moreActions"),
      "aria-haspopup": "menu",
      "aria-expanded": open ? "true" : "false",
      onClick: function (e) {
        var rect = e.currentTarget.getBoundingClientRect();
        setAnchor({
          left: rect.left, top: rect.top, right: rect.right,
          bottom: rect.bottom, width: rect.width, height: rect.height,
        });
        setOpen(!open);
      },
    }, "⋯"),
    open && anchor ? h(QM.QuickMenu, {
      h: h,
      React: React,
      anchorRect: anchor,
      viewport: ctx.viewport,
      label: t("auto_narrow_moreActions"),
      width: 200,
      items: items,
      onClose: function () { setOpen(false); },
    }) : null);
}

/** 页签条：一行四段，只横滑不折行；当前段用强调色标出。 */
function TabStrip(ctx) {
  var h = ctx.h;
  var t = ctx.t;
  var icon = ctx.icon;
  return h("div", { className: "wba-n-tabs", role: "tablist", "aria-label": t("auto_narrow_tabs") },
    TAB_KEYS.map(function (key) {
      var active = ctx.tab === key;
      return h("button", {
        key: key,
        type: "button",
        role: "tab",
        "aria-selected": active ? "true" : "false",
        className: "wba-n-tab" + (active ? " on" : ""),
        onClick: function () { if (!active) ctx.onTab(key); },
      },
        h("span", { className: "wba-n-tabicon" }, icon(TAB_ICONS[key], 14)),
        h("span", { className: "wba-n-tabtext" }, t(TAB_TITLES[key])));
    }));
}

/* -------------------------------------------------------------------- 概览 */

/** 一屏三问：正在跑几个 / 今天成败各几次 / 下次什么时候跑。 */
function OverviewTab(ctx) {
  var h = ctx.h;
  var t = ctx.t;
  var icon = ctx.icon;
  var stats = ctx.stats;
  var runs = ctx.runs.data || [];
  var today = (stats && stats.today) || {};
  var running = runs.filter(function (r) { return !r.finishedAt; }).length;
  var nextTs = nextRunTs(ctx.rules.data);
  var recent = runs.slice(0, 5);
  var failing = (ctx.rules.data || []).filter(function (r) {
    return r.lastRun && r.lastRun.status === "error";
  });
  return h("div", { className: "wba-n-page" },
    h("div", { className: "wba-n-body" },
      ctx.statsError
        ? h(C.Notice, { h: h, kind: "error", text: ctx.statsError })
        : null,
      h("div", { className: "wba-n-qcards" },
        h(QCard, {
          h, t, icon,
          title: t("auto_narrow_qRunning"),
          value: running > 0 ? String(running) : t("auto_narrow_qRunningNone"),
          ico: "activity",
        }),
        h(QCard, {
          h, t, icon,
          title: t("auto_narrow_qToday"),
          value: String(today.ok || 0) + " / " + String(today.error || 0),
          ico: "check-circle",
        }),
        h(QCard, {
          h, t, icon,
          title: t("auto_narrow_qNext"),
          value: nextTs ? nextText(nextTs, ctx.lang, t) : t("auto_narrow_nextNone"),
          ico: "clock",
        })),
      h("div", { className: "wba-n-sec" },
        h("div", { className: "wba-n-sech" },
          h("span", { className: "wba-n-sect" }, t("auto_narrow_recent")),
          h("button", {
            type: "button", className: "wba-n-linkbtn",
            onClick: function () { ctx.onTab("runs"); },
          }, t("auto_narrow_openRuns"))),
        h(TimelineList, { ctx: ctx, rows: recent, twoCol: !!ctx.twoCol })),
      failing.length ? h("div", { className: "wba-n-failcard" },
        h("div", { className: "wba-n-sech" },
          h("span", { className: "wba-n-sect" }, t("auto_narrow_failing"))),
        failing.slice(0, 5).map(function (rule) {
          return h("button", {
            key: rule.id, type: "button", className: "wba-n-failrow",
            onClick: function () { ctx.onFailRule(rule); },
          },
            h("span", { className: "wba-n-failname" }, rule.name),
            h("span", { className: "wba-n-failerr" },
              String(rule.lastRun.error || "—").slice(0, 80)));
        })) : null,
      h("button", {
        type: "button", className: "wba-n-linkbtn wba-n-center",
        onClick: function () { ctx.onTab("rules"); },
      }, t("auto_narrow_overviewAll"))));
}

function QCard(props) {
  return props.h("div", { className: "wba-n-qcard" },
    props.h("span", { className: "wba-n-qhead" },
      props.icon(props.ico, 13),
      props.title),
    props.h("span", { className: "wba-n-qvalue" }, props.value));
}

/* ---------------------------------------------------------------- 规则列表 */

/** 主平面：开关即主任务。>8 条按启用/停用分组（组头小标题，非折叠器）。 */
function RulesTab(ctx) {
  var h = ctx.h;
  var t = ctx.t;
  var icon = ctx.icon;
  // data 在首拉前是 null，过滤与空态判断都要兜住。
  var rows = rulesLib.filterRules(ctx.rules.data || [], ctx.filters);
  var noActions = ctx.actions.length === 0;
  var offline = ctx.agentStatus && ctx.agentStatus.available === false;
  var orphans = ctx.agentStatus && ctx.agentStatus.orphans && ctx.agentStatus.orphans.length;
  var loading = ctx.rules.loading && !(ctx.rules.data || []).length;
  var groups = rows.length > 8 ? groupRules(rows) : [{ on: null, items: rows }];
  return h("div", { className: "wba-n-page" },
    h("div", { className: "wba-n-body", style: SB.spacerStyle() },
      offline ? h(C.Notice, { h: h, kind: "warn", text: t("rules.agentOffline") }) : null,
      orphans ? h(C.Notice, { h: h, kind: "warn", text: t("rules.orphans") }) : null,
      loading
        ? h(SP.StatePanel, { h: h, kind: "skeleton", prefix: "wba", label: t })
        : ctx.rules.error
          ? h(SP.StatePanel, {
              h: h, kind: "error", label: t, title: ctx.rules.error,
              onRetry: ctx.rules.refresh, retryLabel: t("auto_common_retry"),
            })
          : rows.length === 0
            ? h(SP.StatePanel, {
                h: h, kind: "empty", label: t,
                title: t("auto_narrow_emptyList"),
                description: noActions ? t("rules.empty.noActionBody") : t("auto_narrow_emptyListBody"),
              })
            : groups.map(function (group, i) {
                return h("div", { key: i, className: "wba-n-group" },
                  group.on !== null ? h("div", { className: "wba-n-grouph" },
                    group.on ? t("auto_narrow_groupOn") : t("auto_narrow_groupOff")) : null,
                  group.items.map(function (rule) {
                    return h(RuleRowN, { key: rule.id, ctx: ctx, rule: rule });
                  }));
              })),
    h(RulesStickyBar, { ctx: ctx, filterable: true }));
}

function groupRules(rows) {
  var on = rows.filter(function (r) { return r.enabled; });
  var off = rows.filter(function (r) { return !r.enabled; });
  return [
    on.length ? { on: true, items: on } : null,
    off.length ? { on: false, items: off } : null,
  ].filter(Boolean);
}

/** 底条：新建规则常显，其余（刷新/权限/模板/筛选）收进 ⋯。 */
function RulesStickyBar(props) {
  var ctx = props.ctx;
  var h = ctx.h;
  var t = ctx.t;
  var icon = ctx.icon;
  return h(SB.StickyBar, {
    h: h,
    React: React,
    actions: [
      { key: "new", label: t("auto_common_create"), primary: true, icon: function () { return icon("plus", 14); }, onClick: ctx.onNew },
      { key: "refresh", label: t("auto_common_refresh"), onClick: ctx.refreshRuleData },
      { key: "perms", label: t("auto_narrow_permsTitle"), onClick: ctx.onPerms },
      { key: "templates", label: t("auto_narrow_templatesTitle"), onClick: ctx.onTemplates },
      { key: "filter", label: t("auto_narrow_filter"), onClick: ctx.onRuleFilterPanel },
    ],
    maxVisible: 1,
    moreLabel: t("auto_narrow_moreActions"),
    label: t("rules.title"),
  });
}

/** 一行一规则：主行（名称+触发摘要）+说明行（下次/上次/失败原因）+右端开关与 ⋯。 */
function RuleRowN(props) {
  var ctx = props.ctx;
  var rule = props.rule;
  var h = ctx.h;
  var t = ctx.t;
  var icon = ctx.icon;
  var builtin = rule.origin === "plugin";
  var agentRule = rule.execMode === "agent";
  var summary = agentRule
    ? agents.timingText(rule.agent && rule.agent.timing, t)
    : trig.triggerText(rule, t);
  var toggling = ctx.togglingId === rule.id;
  var running = ctx.runningId === rule.id;
  var last = rule.lastRun
    || (rule.lastRunAt ? { status: rule.lastStatus || "ok", startedAt: rule.lastRunAt, error: rule.lastError } : null);
  var menuS = React.useState(false);
  var menuOpen = menuS[0];
  var setMenu = menuS[1];
  var anchorS = React.useState(null);
  var anchor = anchorS[0];
  var setAnchor = anchorS[1];

  var items = [];
  if (!agentRule || !rule.scheduleMissing) {
    items.push({
      key: "run", label: t("auto_common_run"),
      icon: function () { return icon("play", 14); },
      onSelect: function () { setMenu(false); ctx.onRun(rule); },
    });
  }
  if (!builtin) {
    items.push({
      key: "edit", label: t("auto_common_edit"),
      icon: function () { return icon("pencil", 14); },
      onSelect: function () { setMenu(false); ctx.onEdit(rule); },
    });
    items.push({
      key: "copy", label: t("auto_narrow_copy"),
      icon: function () { return icon("layers", 14); },
      onSelect: function () { setMenu(false); ctx.onCopy(rule); },
    });
  }
  items.push({
    key: "runs", label: agentRule ? t("auto_narrow_historyTitle") : t("auto_narrow_openRuns"),
    icon: function () { return icon("history", 14); },
    onSelect: function () { setMenu(false); ctx.onHistory(rule); },
  });
  if (!builtin) {
    items.push({
      key: "delete", label: t("auto_common_delete"), tone: "danger",
      icon: function () { return icon("trash-2", 14); },
      confirm: { text: t("auto_narrow_deleteBody", { name: rule.name }), label: t("auto_common_delete") },
      onSelect: function () { setMenu(false); ctx.onDelete(rule); },
    });
  }

  return h("div", { className: "wba-n-row" },
    // 主行：名称块（名称+触发摘要）占满，开关与「⋯」固定右端；命中区 ≥44px。
    h("div", { className: "wba-n-rowtop" },
      h("div", {
        className: "wba-n-nameblk" + (builtin ? " locked" : ""),
        role: builtin ? null : "button", tabIndex: builtin ? null : 0,
        onClick: function () { if (!builtin) ctx.onEdit(rule); },
        onKeyDown: function (e) { if (e.key === "Enter" && !builtin) ctx.onEdit(rule); },
      },
        h("div", { className: "wba-n-name" },
          h("span", { className: "wba-n-nametxt" }, rule.name),
          builtin ? h(C.Pill, { h: h, kind: "info" }, t("rules.origin_plugin")) : null,
          agentRule ? h(C.Pill, { h: h, kind: "" }, t("rules.agentAction")) : null,
          rule.enabled === false ? h(C.Pill, { h: h, kind: "warn" }, t("rules.status_off")) : null),
        h("div", { className: "wba-n-sub" }, summary || "—")),
      h("div", { className: "wba-n-rowops" },
        h(SW.Switch, {
          h: h,
          className: "wba-n-switch",
          checked: rule.enabled,
          disabled: toggling,
          ariaLabel: (rule.enabled ? t("auto_common_disable") : t("auto_common_enable")) + " · " + rule.name,
          onChange: function () { ctx.onToggle(rule); },
        }),
        h("button", {
          type: "button",
          className: "wba-n-more",
          "aria-label": t("auto_narrow_moreActions"),
          "aria-haspopup": "menu",
          "aria-expanded": menuOpen ? "true" : "false",
          onClick: function (e) {
            var rect = e.currentTarget.getBoundingClientRect();
            setAnchor({
              left: rect.left, top: rect.top, right: rect.right,
              bottom: rect.bottom, width: rect.width, height: rect.height,
            });
            setMenu(!menuOpen);
          },
        }, "⋯"))),
    // 说明行：下次/上次/失败原因/进行中状态，单独一行铺满。
    h("div", {
      className: "wba-n-rowmeta" + (builtin ? " locked" : ""),
      role: builtin ? null : "button", tabIndex: builtin ? null : 0,
      onClick: function () { if (!builtin) ctx.onEdit(rule); },
    },
      h("div", { className: "wba-n-meta" },
        h("span", null, rule.enabled
          ? (rule.nextRunAt
            ? t("auto_narrow_next", { when: shortTime(rule.nextRunAt, ctx.lang) })
            : t("auto_narrow_nextNone"))
          : t("auto_narrow_never")),
        last ? h("span", null, t("auto_narrow_last", {
          status: t("run.status." + last.status),
          when: C.fmtTime(last.startedAt, ctx.lang),
        })) : null),
      last && last.status === "error" && last.error
        ? h("div", { className: "wba-n-err" }, String(last.error).slice(0, 120))
        : null,
      toggling ? h("span", { className: "wba-n-note" }, t("auto_narrow_toggleSaving")) : null,
      running ? h(C.Pill, { h: h, kind: "info" }, t("auto_narrow_running")) : null),
    // 就地菜单（quick-menu）：锚定「⋯」按钮。
    menuOpen && anchor ? h(QM.QuickMenu, {
      h: h,
      React: React,
      anchorRect: anchor,
      viewport: ctx.viewport,
      label: rule.name,
      width: 210,
      items: items,
      onClose: function () { setMenu(false); },
    }) : null);
}

/* -------------------------------------------------------------- 运行时间线 */

/**
 * 竖排时间线（design §5：禁表格、禁横向滚动）。
 * narrow：无时间栏，时间并进首行；mid（twoCol）：左侧时间栏 + 状态点 + 内容两列。
 */
function TimelineList(props) {
  var ctx = props.ctx;
  var rows = props.rows;
  var twoCol = props.twoCol;
  var h = ctx.h;
  var t = ctx.t;
  if (!rows || !rows.length) return null;
  return h("ul", { className: twoCol ? "wba-m-tl" : "wba-n-tl" },
    rows.map(function (run) {
      var status = run.status || "ok";
      var name = (ctx.ruleName && ctx.ruleName(run.ruleId)) || run.ruleId;
      var open = function () { ctx.onRunDetail(run); };
      if (twoCol) {
        return h("li", {
          key: run.id, className: "wba-m-tl-item",
          role: "button", tabIndex: 0, onClick: open,
          onKeyDown: function (e) { if (e.key === "Enter") open(); },
        },
          h("span", { className: "wba-m-tl-time" }, shortTime(run.startedAt, ctx.lang)),
          h("span", { className: "wba-n-dot " + status }),
          h("span", { className: "wba-m-tl-main" },
            h("span", { className: "wba-n-tl-name" }, name),
            h("span", { className: "wba-n-tl-sum" }, summaryText(run, t)),
            h("span", { className: "wba-n-tl-cost" }, runsLib.cost(run))));
      }
      return h("li", {
        key: run.id, className: "wba-n-tl-item",
        role: "button", tabIndex: 0, onClick: open,
        onKeyDown: function (e) { if (e.key === "Enter") open(); },
      },
        h("span", { className: "wba-n-tl-top" },
          h("span", { className: "wba-n-dot " + status }),
          h("span", { className: "wba-n-tl-time" }, shortTime(run.startedAt, ctx.lang)),
          h("span", { className: "wba-n-tl-grow" }),
          h("span", { className: "wba-n-tl-cost" }, runsLib.cost(run))),
        h("span", { className: "wba-n-tl-name" }, name),
        h("span", { className: "wba-n-tl-sum" }, summaryText(run, t)));
    }));
}

/* ---------------------------------------------------------------- 运行记录 */

function filterRuns(rows, filters) {
  return (rows || []).filter(function (run) {
    if (filters.failedOnly && run.status !== "error") return false;
    if (!filters.failedOnly && filters.status && run.status !== filters.status) return false;
    if (filters.ruleId && run.ruleId !== filters.ruleId) return false;
    return true;
  });
}

/** bottom 时间线 + 失败筛选入口；筛选面板走容器挂的 panel-host。 */
function RunsTab(ctx) {
  var h = ctx.h;
  var t = ctx.t;
  var icon = ctx.icon;
  var rows = filterRuns(ctx.runs.data, ctx.runFilter);
  var loading = ctx.runs.loading && !(ctx.runs.data || []).length;
  var active = ctx.runFilter.failedOnly || ctx.runFilter.status || ctx.runFilter.ruleId;
  return h("div", { className: "wba-n-page" },
    h("div", { className: "wba-n-body" },
      h("div", { className: "wba-n-runbar" },
        h("button", {
          type: "button",
          className: "wba-n-chipbtn" + (ctx.runFilter.failedOnly ? " on" : ""),
          "aria-pressed": ctx.runFilter.failedOnly ? "true" : "false",
          onClick: function () { ctx.onRunFilter({ failedOnly: !ctx.runFilter.failedOnly }); },
        }, icon("alert-triangle", 13), t("auto_narrow_failedOnly")),
        h("button", {
          type: "button",
          className: "wba-n-chipbtn" + (active && !ctx.runFilter.failedOnly ? " on" : ""),
          onClick: ctx.onRunFilterPanel,
        }, icon("filter", 13), t("auto_narrow_filter"))),
      loading
        ? h(SP.StatePanel, { h: h, kind: "skeleton", prefix: "wba", label: t })
        : ctx.runs.error
          ? h(SP.StatePanel, {
              h: h, kind: "error", label: t, title: ctx.runs.error,
              onRetry: ctx.runs.refresh, retryLabel: t("auto_common_retry"),
            })
          : rows.length
            ? h(TimelineList, { ctx: ctx, rows: rows, twoCol: !!ctx.twoCol })
            : h(SP.StatePanel, {
                h: h, kind: "empty", label: t,
                title: t("runs.empty.title"),
                description: t("runs.empty.body"),
              }),
      h("p", { className: "wba-n-limit" }, t("runs.limitNote"))));
}

/* ------------------------------------------------------------------ 时间值 */

/** 当天显示 HH:mm，跨天显示 M-D HH:mm；时间轴短格式。 */
function shortTime(ts, lang) {
  if (!ts) return "—";
  var d = new Date(ts);
  if (isNaN(d.getTime())) return String(ts);
  var now = new Date();
  var time = pad2(d.getHours()) + ":" + pad2(d.getMinutes());
  var day = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  var that = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  if (that === day) return time;
  return (d.getMonth() + 1) + "-" + d.getDate() + " " + time;
}

function nextText(ts, lang, t) {
  var d = new Date(ts);
  if (isNaN(d.getTime())) return t("auto_narrow_next", { when: C.fmtTime(ts, lang) });
  var now = new Date();
  var time = pad2(d.getHours()) + ":" + pad2(d.getMinutes());
  var day = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  var that = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  var DAY = 86400000;
  if (that === day) return t("auto_narrow_todayAt", { time: time });
  if (that === day + DAY) return t("auto_narrow_tomorrowAt", { time: time });
  return t("auto_narrow_next", { when: shortTime(ts, lang) });
}

function nextRunTs(rules) {
  var best = null;
  (rules || []).forEach(function (rule) {
    if (!rule.enabled || !rule.nextRunAt) return;
    var ts = new Date(rule.nextRunAt).getTime();
    if (isNaN(ts)) return;
    if (best === null || ts < best) best = ts;
  });
  return best;
}

function pad2(n) {
  return (n < 10 ? "0" : "") + n;
}

/**
 * 运行结果的一行摘要：**不铺 JSON**。
 *
 * 原来直接 `JSON.stringify(run.result)`，手机上读到的是一屏花括号
 * （例如排期器返回的 `{"ran":0,"fetched":0,"due":0,"limit":3}`）。
 * 这里只挑已知计数键翻成人话，最多三项，其余留给详情面板的原始 JSON。
 */
var RESULT_LABELS = {
  ran: "auto_narrow_res_ran",
  fetched: "auto_narrow_res_fetched",
  due: "auto_narrow_res_due",
  limit: "auto_narrow_res_limit",
  count: "auto_narrow_res_count",
  pages: "auto_narrow_res_pages",
  created: "auto_narrow_res_created",
  updated: "auto_narrow_res_updated",
  deleted: "auto_narrow_res_deleted",
  skipped: "auto_narrow_res_skipped",
  sent: "auto_narrow_res_sent",
  ok: "auto_narrow_res_ok",
  failed: "auto_narrow_res_failed",
};

function summaryText(run, t) {
  if (run.error) return run.error;
  var v = run.result;
  if (v === undefined || v === null) return "—";
  if (typeof v === "string") return v;
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  var tr = typeof t === "function" ? t : function (key) { return key; };
  if (Array.isArray(v)) return v.length + " " + tr("auto_narrow_res_items");
  if (typeof v !== "object") return String(v);
  var parts = [];
  Object.keys(v).forEach(function (key) {
    var val = v[key];
    if (val === null || val === undefined || val === "" || val === false) return;
    if (typeof val === "object") return;
    var label = RESULT_LABELS[key] ? tr(RESULT_LABELS[key]) : key;
    parts.push(label + " " + val);
  });
  if (!parts.length) return "—";
  return parts.slice(0, 3).join(" · ");
}

/* 供中档壳复用的导出：规则行与时间线。 */
module.exports = {
  NarrowShell: NarrowShell,
  OverviewTab: OverviewTab,
  RunsTab: RunsTab,
  QCard: QCard,
  nextRunTs: nextRunTs,
  nextText: nextText,
  filterRuns: filterRuns,
  RulesTab: RulesTab,
  TimelineList: TimelineList,
  TopBar: TopBar,
  TabStrip: TabStrip,
  TAB_KEYS: TAB_KEYS,
  TAB_TITLES: TAB_TITLES,
  TAB_ICONS: TAB_ICONS,
};
