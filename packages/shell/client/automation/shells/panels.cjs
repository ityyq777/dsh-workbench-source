"use strict";
/**
 * 窄/中档共用面板：统一走共享 panel-host 的面板栈（不手写弹层）。
 *
 * design §3 的容器档位一览（全部由本文件压栈）：
 * - 规则筛选 bottom 62% / 运行详情 bottom 92% / 运行记录筛选 bottom 62%
 * - 可用与禁用动作 bottom 62% / 模板新建 bottom 62% / 删除 dialog / AI 投递历史 bottom 92%
 * 面板数据一律通过 getter 读容器最新值：换档、行刷新后内容自动跟随。
 * 栈里不开抽屉：同类 bottom 面板已开时用 store.replace 切内容。
 */
var React = require("react");
var C = require("../common.cjs");
var statsLib = require("../stats.cjs");
var SP = require("../../../../addons/lib/state-panel.cjs");
var DS = require("../../../../addons/lib/dropdown-select.cjs");
var runsLib = require("../runs.cjs");

/** 已开就换内容；栈顶已是 bottom 面板也直接换（PANEL_ON_SHEET 只告警不拦截，主动规避）。 */
function openBottom(store, panel) {
  if (store.find(panel.id)) {
    store.replace(panel);
    return;
  }
  var top = store.depth() ? store.top() : null;
  if (top && (top.kind || "bottom") === "bottom") {
    store.replace(panel);
    return;
  }
  store.push(panel);
}

/* ---------------------------------------------------------------- 规则筛选 */

function RuleFilterPanel(props) {
  var h = props.h;
  var t = props.t;
  var filters = props.filters;
  return h("div", { className: "wba-panel" },
    h("div", { className: "wba-field" },
      h("label", { className: "wba-label", htmlFor: "wba-nfilter-q" }, t("auto_common_search")),
      h("input", {
        id: "wba-nfilter-q", className: "wba-input", type: "text",
        value: filters.q, placeholder: t("auto_common_search"),
        onInput: function (e) { props.onFilter({ q: e.currentTarget.value }); },
      })),
    h("div", { className: "wba-field" },
      h("label", { className: "wba-label" }, t("auto_rules.col_action")),
      h(DS.Select, {
        className: "wba-input",
        ariaLabel: t("auto_rules.col_action"),
        value: filters.mode || "",
        options: [{ value: "", label: t("auto_common_all") }].concat(
          props.actions.map(function (a) { return { value: a.name, label: a.name }; })),
        onChange: function (e) { props.onFilter({ mode: e.target.value }); },
      })),
    h("div", { className: "wba-field" },
      h("label", { className: "wba-label" }, t("auto_rules.col_origin")),
      h(DS.Select, {
        className: "wba-input",
        ariaLabel: t("auto_rules.col_origin"),
        value: filters.origin || "",
        options: [
          { value: "", label: t("auto_common_all") },
          { value: "plugin", label: t("auto_rules.origin_plugin") },
          { value: "user", label: t("auto_rules.origin_user") },
        ],
        onChange: function (e) { props.onFilter({ origin: e.target.value }); },
      })),
    h("div", { className: "wba-nactions" },
      h(C.Btn, { h, kind: "ghost", onClick: props.onClearFilter }, t("auto_common_clear")),
      h("span", { className: "wba-grow" }),
      h(C.Btn, { h, kind: "primary", onClick: props.close }, t("auto_common_close"))));
}

/** 规则筛选 bottom 62%。 */
function pushRuleFilter(store, getCtx) {
  openBottom(store, {
    id: "rule-filter",
    kind: "bottom",
    title: getCtx().t("auto_narrow_filter"),
    height: "half",
    render: function (pctx) {
      var live = getCtx();
      return React.createElement(RuleFilterPanel, Object.assign({}, live, {
        close: pctx.close, store: pctx.store, panel: pctx.panel,
      }));
    },
  });
}

/* ---------------------------------------------------------------- 运行详情 */

function RunDetailPanel(props) {
  var h = props.h;
  var t = props.t;
  var run = props.runDetail;
  if (!run) {
    return h(SP.StatePanel, { h, kind: "empty", label: t, title: t("auto_common_none") });
  }
  return h("div", { className: "wba-panel" },
    h("dl", { className: "wba-kv" },
      h("dt", null, t("auto_runs.col_status")),
      h("dd", null, h(C.Pill, { h, kind: resultKind(run.status) }, t("auto_run_status_" + run.status))),
      h("dt", null, t("auto_runs.rule")),
      h("dd", null, (props.ruleName && props.ruleName(run.ruleId)) || run.ruleId),
      h("dt", null, t("auto_runs.col_trigger")),
      h("dd", null, run.trigger ? t("trigger." + run.trigger) : "—"),
      h("dt", null, t("auto_runs.col_start")),
      h("dd", null, C.fmtTime(run.startedAt, props.lang)),
      h("dt", null, t("auto_runs.col_cost")),
      h("dd", null, runsLib.cost(run))),
    h("div", { className: "wba-sec" },
      h("h3", { className: "wba-section-title" }, t("auto_narrow_runInput")),
      h("pre", { className: "wba-pre" }, JSON.stringify(run.input || {}, null, 2))),
    h("div", { className: "wba-sec" },
      h("h3", { className: "wba-section-title" }, t("auto_narrow_runOutput")),
      run.status === "error"
        ? h(C.Notice, { h, kind: "error", text: textOf(run.error || run.result) })
        : h("pre", { className: "wba-pre" }, textOf(run.result))));
}

function resultKind(status) {
  if (status === "error") return "error";
  if (status === "skipped") return "warn";
  return "ok";
}

function textOf(value) {
  if (value === undefined || value === null) return "—";
  if (typeof value === "string") return value;
  try { return JSON.stringify(value, null, 2); } catch (e) { return String(value); }
}

/** 运行详情 bottom 92%。 */
function pushRunDetail(store, getCtx) {
  openBottom(store, {
    id: "run-detail",
    kind: "bottom",
    title: getCtx().t("auto_runs.detail_title"),
    height: "large",
    render: function (pctx) {
      var live = getCtx();
      return React.createElement(RunDetailPanel, Object.assign({}, live, {
        close: pctx.close, store: pctx.store, panel: pctx.panel,
      }));
    },
  });
}

/* ------------------------------------------------------------ 运行记录筛选 */

function RunFilterPanel(props) {
  var h = props.h;
  var t = props.t;
  var filters = props.runFilter;
  return h("div", { className: "wba-panel" },
    h("div", { className: "wba-field" },
      h("label", { className: "wba-label" }, t("auto_runs.filterRule")),
      h(DS.Select, {
        className: "wba-input",
        ariaLabel: t("auto_runs.filterRule"),
        value: filters.ruleId || "",
        options: [{ value: "", label: t("auto_common_all") }].concat(
          props.rules.map(function (r) { return { value: r.id, label: r.name }; })),
        onChange: function (e) { props.onRunFilter({ ruleId: e.target.value }); },
      })),
    h("div", { className: "wba-field" },
      h("label", { className: "wba-label" }, t("auto_runs.col_status")),
      h(DS.Select, {
        className: "wba-input",
        ariaLabel: t("auto_runs.col_status"),
        value: filters.status || "",
        options: [
          { value: "", label: t("auto_common_all") },
          { value: "ok", label: t("auto_run_status_ok") },
          { value: "error", label: t("auto_run_status_error") },
          { value: "skipped", label: t("auto_run_status_skipped") },
        ],
        onChange: function (e) { props.onRunFilter({ status: e.target.value }); },
      })),
    h("div", { className: "wba-nactions" },
      h(C.Btn, { h, kind: "ghost", onClick: props.onClearRunFilter }, t("auto_common_clear")),
      h("span", { className: "wba-grow" }),
      h(C.Btn, { h, kind: "primary", onClick: props.close }, t("auto_common_close"))));
}

/** 运行记录筛选 bottom 62%。 */
function pushRunFilter(store, getCtx) {
  openBottom(store, {
    id: "run-filter",
    kind: "bottom",
    title: getCtx().t("auto_narrow_filter"),
    height: "half",
    render: function (pctx) {
      var live = getCtx();
      return React.createElement(RunFilterPanel, Object.assign({}, live, {
        close: pctx.close, store: pctx.store, panel: pctx.panel,
      }));
    },
  });
}

/* ---------------------------------------------------------- 可用与禁用动作 */

function PermsPanel(props) {
  var h = props.h;
  var t = props.t;
  var icon = props.icon;
  var allowed = (props.actions || []).map(function (a) { return a.name; });
  var denied = statsLib.DENIED;
  return h("div", { className: "wba-panel" },
    h("p", { className: "wba-sub" }, t("auto_stats.allowedHint")),
    h("div", { className: "wba-pills" },
      allowed.length
        ? allowed.map(function (name) {
            return h("span", { key: name, className: "wba-chip" },
              icon("check", 12), " ", name);
          })
        : h("span", { className: "wba-sub" }, t("auto_stats.allowedEmpty"))),
    h("h3", { className: "wba-section-title" }, t("auto_stats.denied")),
    h("div", { className: "wba-pills" },
      denied.map(function (name) {
        return h("span", { key: name, className: "wba-chip muted" }, icon("shield-off", 12), " ", name);
      })),
    h("div", { className: "wba-nactions" },
      h(C.Btn, { h, kind: "primary", onClick: function () { props.close(); props.onTab("config"); } },
        t("auto_stats.gotoSettings"))));
}

/** 可用与禁用动作 bottom 62%。 */
function pushPerms(store, getCtx) {
  openBottom(store, {
    id: "action-perms",
    kind: "bottom",
    title: getCtx().t("auto_narrow_permsTitle"),
    height: "half",
    render: function (pctx) {
      var live = getCtx();
      return React.createElement(PermsPanel, Object.assign({}, live, {
        close: pctx.close, store: pctx.store, panel: pctx.panel,
      }));
    },
  });
}

/* ---------------------------------------------------------------- 模板新建 */

/** 模板：按动作给一组示例初始值，选一条进入编辑器再改。 */
function TemplatesPanel(props) {
  var h = props.h;
  var t = props.t;
  var icon = props.icon;
  return h("div", { className: "wba-panel" },
    h("p", { className: "wba-sub" }, t("auto_narrow_templatesHint")),
    h("div", { className: "wba-nlist" },
      props.templates.map(function (tpl) {
        return h("button", {
          key: tpl.action,
          type: "button",
          className: "wba-nrow",
          onClick: function () { props.onTemplate(tpl.action); },
        },
          h("span", { className: "wba-nrow-ico" }, icon("wand-2", 14)),
          h("span", { className: "wba-nrow-main" },
            h("span", { className: "wba-nrow-title" }, tpl.title),
            h("span", { className: "wba-nrow-sub" }, tpl.action)));
      })));
}

/** 模板新建 bottom 62%。 */
function pushTemplates(store, getCtx, templates) {
  openBottom(store, {
    id: "rule-templates",
    kind: "bottom",
    title: getCtx().t("auto_narrow_templatesTitle"),
    height: "half",
    render: function (pctx) {
      var live = getCtx();
      return React.createElement(TemplatesPanel, Object.assign({}, live, {
        templates: templates,
        close: pctx.close,
        store: pctx.store,
        panel: pctx.panel,
      }));
    },
  });
}

/* ------------------------------------------------------------ AI 投递历史 */

function HistoryPanel(props) {
  var h = props.h;
  var t = props.t;
  var rule = props.rule;
  var cursorS = React.useState("");
  var cursor = cursorS[0];
  var load = C.useLoad(props.React, props.api, "host.automation.ruleHistory",
    { id: rule.id, limit: 20, before: cursor || undefined },
    [rule.id, cursor]);
  var data = load.data || {};
  var records = data.records || [];
  var missing = rule.scheduleMissing
    || (data.earlierRecordsUnavailable && !records.length);
  var oldest = records.length ? records[records.length - 1].messageId : "";
  return h("div", { className: "wba-panel" },
    h("p", { className: "wba-sub" }, t("auto_hist_subtitle")),
    load.error
      ? h(SP.StatePanel, { h, kind: "error", label: t, title: t("auto_common_error"), description: load.error, onRetry: load.refresh })
      : !records.length
        ? h(SP.StatePanel, { h, kind: "empty", label: t, title: t("auto_hist_empty") })
        : h("ul", { className: "wba-hist" },
            records.map(function (rec) {
              return h("li", { key: rec.messageId, className: "wba-hist-row" },
                h("span", { className: "wba-hist-time" }, C.fmtTime(rec.deliveredAt || rec.scheduledAt, props.lang)),
                h("span", { className: "wba-hist-body" }, rec.prompt || "—"));
            })),
    missing
      ? h(C.Notice, { h, kind: "warn", text: t("auto_hist_missing") })
      : null,
    data.earlierRecordsUnavailable
      ? h("p", { className: "wba-sub" }, t("auto_hist_pruned"))
      : null,
    records.length === 20 && oldest
      ? h("button", {
          type: "button", className: "wba-btn",
          onClick: function () { cursorS[1](oldest); },
        }, t("auto_common_more"))
      : null);
}

/** AI 规则的投递历史 bottom 92%。 */
function pushHistory(store, getCtx, rule) {
  openBottom(store, {
    id: "rule-history-" + rule.id,
    kind: "bottom",
    title: getCtx().t("auto_narrow_historyTitle"),
    subtitle: rule.name,
    height: "large",
    render: function (pctx) {
      var live = getCtx();
      return React.createElement(HistoryPanel, Object.assign({}, live, {
        rule: rule, close: pctx.close, store: pctx.store, panel: pctx.panel,
      }));
    },
  });
}

/* ---------------------------------------------------------------- 删除确认 */

function DeleteDialog(props) {
  var h = props.h;
  var t = props.t;
  return h("div", { className: "wba-stack" },
    h("p", null, t("auto_narrow_deleteBody", { name: props.rule.name })),
    h("div", { className: "wba-nactions" },
      h(C.Btn, { h, kind: "ghost", onClick: props.close }, t("auto_common_cancel")),
      h(C.Btn, { h, kind: "danger", onClick: function () { props.onConfirm(props.rule, props.close); } },
        t("auto_common_delete"))));
}

/** 删除确认 dialog：危险动作不走下滑面板。 */
function pushDelete(store, getCtx, rule, onConfirm) {
  store.push({
    id: "rule-delete",
    kind: "dialog",
    title: getCtx().t("auto_narrow_deleteTitle"),
    render: function (pctx) {
      var live = getCtx();
      return React.createElement(DeleteDialog, Object.assign({}, live, {
        rule: rule, onConfirm: onConfirm, close: pctx.close, store: pctx.store, panel: pctx.panel,
      }));
    },
  });
}

module.exports = {
  openBottom: openBottom,
  pushRuleFilter: pushRuleFilter,
  pushRunDetail: pushRunDetail,
  pushRunFilter: pushRunFilter,
  pushPerms: pushPerms,
  pushTemplates: pushTemplates,
  pushHistory: pushHistory,
  pushDelete: pushDelete,
};
