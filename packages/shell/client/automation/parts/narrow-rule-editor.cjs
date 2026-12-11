"use strict";
/**
 * 窄/中档共用：规则编辑整屏分步（全应用唯一的多步全屏）。
 *
 * design：docs/specs/narrow/automation.md §3/§6。
 * - 动作模式四步：触发（基本信息+触发）→ 条件 → 动作 → 复核；
 * - AI 模式四步：触发（基本信息+时间）→ 提示词 → 投递目标 → 复核；
 * - 顶部「第 n/4 步 + 返回」，底部 sticky「上一步/下一步/保存」；
 * - 表单/步骤/脏标记都住在容器（automation-page.cjs），换档不丢、不重置；
 * - 离开前有未保存修改先走 auto_editor_discard 确认；
 * - 校验与 payload 复用 rule-editor.cjs 的同一套函数，桌面模态与整屏语义一致。
 */
var React = require("react");
var C = require("../common.cjs");
var editorLib = require("../rule-editor.cjs");
var trig = require("../trigger-fields.cjs");
var atiming = require("../agent-timing.cjs");
var jsonLib = require("../json-editor.cjs");
var SW = require("../../../../addons/lib/switch.cjs");
var SB = require("../../../../addons/lib/sticky-bar.cjs");
var DS = require("../../../../addons/lib/dropdown-select.cjs");

function isAgent(form) {
  return form.execMode === "agent";
}

/** 每一步只对自己那组字段放行（「下一步」看本步错误，保存看全部）。 */
function stepErrors(errs, agent, step) {
  var keys;
  if (agent) {
    if (step === 0) keys = ["name"];
    else if (step === 1) keys = ["prompt"];
    else if (step === 2) keys = ["targetSession"];
    else keys = [];
  } else {
    if (step === 0) keys = ["name", "everyMinutes", "time", "domainId", "event"];
    else if (step === 1) keys = ["condition"];
    else if (step === 2) keys = ["actionName", "actionArgs"];
    else keys = [];
  }
  return keys.map(function (k) { return errs[k]; }).filter(Boolean);
}

/* ------------------------------------------------------------- 各步内容 */

function renderBasic(ctx, hh) {
  var t = ctx.t;
  var form = ctx.form;
  var set = ctx.set;
  var errs = ctx.errs;
  var locked = Boolean(form.id);
  var agentMode = isAgent(form);
  var buttons = [
    ["action", t("editor.mode.action")],
    ["agent", t("editor.mode.agent")],
  ];
  return hh("div", { className: "wba-n-form" },
    hh("label", { className: "wba-n-field" },
      hh("span", { className: "wba-n-label" }, t("editor.name")),
      hh("input", {
        className: "wba-input" + (errs.name ? " err" : ""),
        value: form.name,
        placeholder: t("editor.namePh"),
        onChange: function (e) { ctx.onTouch(); set("name", e.target.value); },
      }),
      errs.name ? hh("span", { className: "wba-err-text" }, errs.name) : null),
    hh("div", { className: "wba-n-field wba-n-row-between" },
      hh("span", { className: "wba-n-label" }, t("editor.enabled")),
      hh(SW.Switch, {
        h: hh,
        checked: Boolean(form.enabled),
        showState: true,
        onText: t("rules.status.on"),
        offText: t("rules.status.off"),
        onChange: function (next) { ctx.onTouch(); set("enabled", next); },
      })),
    hh("p", { className: "wba-n-label" }, t("editor.section.mode")),
    hh("div", { className: "wba-seg", role: "group" },
      buttons.map(function (m) {
        var off = locked || (m[0] === "agent" && !ctx.agentAvailable);
        return hh("button", {
          key: m[0],
          type: "button",
          "data-mode": m[0],
          "aria-pressed": agentMode === (m[0] === "agent"),
          disabled: off,
          title: m[0] === "agent" && !ctx.agentAvailable ? t("editor.mode.agentUnavailable") : "",
          onClick: function () {
            if (off || agentMode === (m[0] === "agent")) return;
            ctx.onTouch();
            set("execMode", m[0]);
            if (m[0] === "agent") set("actionName", "");
          },
        }, m[1]);
      })),
    agentMode
      ? hh(atiming.TimingFields, {
          h: hh, t: t, lang: ctx.lang, form: form, set: set, errs: errs, icon: ctx.icon,
          onValidChange: ctx.onNumValid,
        })
      : hh(trig.TriggerFields, {
          h: hh, t: t, lang: ctx.lang, form: form, set: set, errs: errs, icon: ctx.icon,
          onValidChange: ctx.onNumValid,
        }));
}

/** 动作模式第 2 步：条件（可选）。 */
function renderCondition(ctx, hh) {
  var t = ctx.t;
  var form = ctx.form;
  var errs = ctx.errs;
  return hh("div", { className: "wba-n-form" },
    hh(SW.Switch, {
      h: hh,
      checked: Boolean(form.condOn),
      label: t("editor.conditionOn"),
      onChange: function (next) { ctx.onTouch(); ctx.set("condOn", next); },
    }),
    hh("p", { className: "wba-hint" }, t("editor.conditionHint")),
    form.condOn ? hh(jsonLib.JsonEditor, {
      h: hh, t: t, React: React, small: true, vars: false,
      label: "condition",
      value: form.condition,
      invalid: Boolean(errs.condition),
      error: errs.condition,
      onChange: function (v) { ctx.set("condition", v); },
    }) : hh("p", { className: "wba-hint" }, t("editor.conditionEmpty")));
}

/** 动作模式第 3 步：动作选择 + 参数。 */
function renderAction(ctx, hh) {
  var t = ctx.t;
  var form = ctx.form;
  var errs = ctx.errs;
  var actions = ctx.actions || [];
  // 编辑老规则时，已停用的 action 仍要出现在下拉里，否则打开就是空值。
  var names = !form.actionName || actions.indexOf(form.actionName) !== -1
    ? actions
    : [form.actionName].concat(actions);
  var example = (editorLib.examplesOf(t)[form.actionName]) || null;
  return hh("div", { className: "wba-n-form" },
    hh("label", { className: "wba-n-field" },
      hh("span", { className: "wba-n-label" }, t("editor.action")),
      hh(DS.Select, {
        className: "wba-input",
        ariaLabel: t("editor.action"),
        value: form.actionName,
        disabled: !actions.length,
        onChange: function (e) { ctx.onTouch(); ctx.set("actionName", e.target.value); },
      },
        names.length
          ? names.map(function (a) { return hh("option", { key: a, value: a }, a); })
          : hh("option", { value: "" }, t("editor.noActions"))),
      !actions.length
        ? hh("span", { className: "wba-err-text" }, t("editor.noActionsHint"))
        : null),
    example ? hh("div", { className: "wba-block" },
      hh("span", { className: "wba-n-label" }, t("editor.exampleTitle")),
      hh("pre", { className: "wba-pre" }, JSON.stringify(example, null, 2)),
      hh(C.Btn, { h: hh, onClick: function () {
        ctx.onTouch();
        ctx.set("actionArgs", JSON.stringify(example, null, 2));
      } }, t("editor.fillExample"))) : null,
    hh(jsonLib.JsonEditor, {
      h: hh, t: t, React: React,
      label: "actionArgs",
      hint: t("editor.argsHint"),
      value: form.actionArgs,
      invalid: Boolean(errs.actionArgs),
      error: errs.actionArgs,
      onChange: function (v) { ctx.set("actionArgs", v); },
      action: hh(C.Btn, { h: hh, onClick: function () {
        var next = jsonLib.formatJson(form.actionArgs);
        if (next) ctx.set("actionArgs", next);
      } }, t("editor.format")),
    }));
}

/** AI 模式第 2 步：提示词（整屏给足空间）。 */
function renderPrompt(ctx, hh) {
  var t = ctx.t;
  var form = ctx.form;
  var errs = ctx.errs;
  return hh("div", { className: "wba-n-form" },
    hh("label", { className: "wba-n-field" },
      hh("span", { className: "wba-n-label" }, t("editor.prompt")),
      hh("textarea", {
        className: "wba-code sm" + (errs.prompt ? " err" : ""),
        rows: 10,
        value: form.prompt,
        placeholder: t("editor.promptPh"),
        onChange: function (e) { ctx.set("prompt", e.target.value); },
      }),
      errs.prompt ? hh("span", { className: "wba-err-text" }, errs.prompt) : null));
}

/** AI 模式第 3 步：投递目标。 */
function renderTarget(ctx, hh) {
  var t = ctx.t;
  var form = ctx.form;
  var set = ctx.set;
  var errs = ctx.errs;
  var kind = form.targetKind || "new_once";
  return hh("div", { className: "wba-n-form" },
    hh("label", { className: "wba-n-field" },
      hh("span", { className: "wba-n-label" }, t("editor.target")),
      hh(DS.Select, {
        className: "wba-input",
        ariaLabel: t("editor.target"),
        value: kind,
        onChange: function (e) { set("targetKind", e.target.value); },
      },
        ["new_once", "new", "session"].map(function (k) {
          return hh("option", { key: k, value: k }, t("editor.target." + k));
        }))),
    kind === "session"
      ? hh("label", { className: "wba-n-field" },
          hh("span", { className: "wba-n-label" }, t("editor.targetSession")),
          hh("input", {
            className: "wba-input" + (errs.targetSession ? " err" : ""),
            value: form.targetSession || "",
            placeholder: t("editor.targetSessionPh"),
            onChange: function (e) { set("targetSession", e.target.value); },
          }),
          errs.targetSession ? hh("span", { className: "wba-err-text" }, errs.targetSession) : null)
      : hh("div", null,
          hh("label", { className: "wba-n-field" },
            hh("span", { className: "wba-n-label" }, t("editor.targetCwd")),
            hh("input", {
              className: "wba-input",
              value: form.targetCwd || "",
              placeholder: "/Users/me/work",
              onChange: function (e) { set("targetCwd", e.target.value); },
            })),
          hh("label", { className: "wba-n-field" },
            hh("span", { className: "wba-n-label" }, t("editor.targetPreset")),
            hh("input", {
              className: "wba-input",
              value: form.targetPreset || "",
              placeholder: t("editor.targetPresetPh"),
              onChange: function (e) { set("targetPreset", e.target.value); },
            }))),
    hh("p", { className: "wba-hint" }, t("editor.targetHint")));
}

/** 复核步：只读摘要 + 关键 JSON，整屏空间足够。 */
function renderReview(ctx, hh) {
  var t = ctx.t;
  var form = ctx.form;
  var agentMode = isAgent(form);
  return hh("div", { className: "wba-n-form" },
    hh("dl", { className: "wba-kv" },
      hh("dt", null, t("editor.name")),
      hh("dd", null, String(form.name || "").trim() || "—"),
      hh("dt", null, t("editor.enabled")),
      hh("dd", null, form.enabled ? t("rules.status.on") : t("rules.status.off")),
      hh("dt", null, t("editor.section.mode")),
      hh("dd", null, agentMode ? t("editor.mode.agent") : t("editor.mode.action")),
      agentMode
        ? hh("dt", null, t("editor.section.timing"))
        : hh("dt", null, t("editor.section.trigger")),
      hh("dd", null, agentMode
        ? atiming.timingText(atiming.buildTiming(form), t)
        : trig.triggerText({ triggerConfig: { kind: form.kind, time: form.time, weekdays: form.weekdays, domainId: form.domainId, event: form.event, everyMinutes: form.everyMinutes } }, t)),
      agentMode ? hh("dt", null, t("editor.prompt")) : hh("dt", null, t("editor.action")),
      hh("dd", null, agentMode ? String(form.prompt || "").trim() || "—" : form.actionName || "—"),
      !agentMode && form.condOn ? hh("dt", null, t("editor.section.condition")) : null,
      !agentMode && form.condOn ? hh("dd", null, String(form.condition || "—")) : null,
      agentMode ? hh("dt", null, t("editor.section.target")) : null,
      agentMode ? hh("dd", null, (form.targetKind || "new_once") === "session"
        ? form.targetSession || "—"
        : (form.targetCwd || "") + (form.targetPreset ? " · " + form.targetPreset : "") || "—") : null),
    !agentMode ? hh("div", { className: "wba-sec" },
      hh("h3", { className: "wba-section-title" }, t("editor.section.run")),
      hh("pre", { className: "wba-pre" }, String(form.actionArgs || ""))) : null);
}

/* --------------------------------------------------------------- 整屏体 */

/**
 * props：容器 live ctx + 面板回调（close/store/panel）。
 * 步进与保存回调都在容器：editorNext/editorPrev/editorSave/onEditorClose。
 */
function NarrowEditorBody(props) {
  var h = props.h;
  var t = props.t;
  var form = props.form;
  var set = props.set;
  var step = props.step;
  var agentMode = isAgent(form);
  var errs = props.errs;
  var steps = agentMode
    ? [t("auto_narrow_stepTrigger"), t("auto_narrow_stepPrompt"), t("auto_narrow_stepTarget"), t("auto_narrow_stepReview")]
    : [t("auto_narrow_stepTrigger"), t("auto_narrow_stepCondition"), t("auto_narrow_stepAction"), t("auto_narrow_stepReview")];
  var stepErr = stepErrors(errs, agentMode, step);
  // 未碰过表单不喊错：错误提示与红框只在 touched 之后出现，「下一步」仍按真实校验拦。
  var errsShown = props.touched ? props.errs : {};
  var showErr = props.touched && (stepErr.length > 0 || props.numOk === false);
  var canNext = stepErr.length === 0 && props.numOk !== false;
  var canSave = props.validation.valid && props.numOk !== false && !props.busy;
  var p2 = Object.assign({}, props, { errs: errsShown });
  var body = null;
  if (step === 0) body = renderBasic(p2, h);
  else if (agentMode) body = step === 1 ? renderPrompt(p2, h) : step === 2 ? renderTarget(p2, h) : renderReview(p2, h);
  else body = step === 1 ? renderCondition(p2, h) : step === 2 ? renderAction(p2, h) : renderReview(p2, h);
  return h("div", { className: "wba-n-editor" },
    h("div", { className: "wba-ned-top" },
      h("button", {
        type: "button", className: "wba-icon-btn",
        "aria-label": t("auto_narrow_back"),
        onClick: props.onClose,
      }, props.icon("chevron-left", 16)),
      h("span", { className: "wba-ned-step" }, t("auto_narrow_step", { n: step + 1 }), " · ", steps[step]),
      h("span", { className: "wba-grow" }),
      h("span", { className: "wba-ned-title" }, String(form.name || "").trim() || t("auto_common_create"))),
    showErr
      ? h(C.Notice, { h: h, kind: "error", text: stepErr[0] || t("trigger.intervalHint") })
      : null,
    h("div", { className: "wba-ned-body" }, body),
    h(SB.StickyBar, {
      h: h,
      React: React,
      flow: "inline",
      label: steps[step],
      actions: [
        step > 0
          ? { key: "prev", label: t("auto_common_back"), onClick: function () { props.onStep(step - 1); } }
          : null,
        step < steps.length - 1
          ? { key: "next", label: t("auto_common_next"), primary: true, disabled: !canNext, onClick: function () { props.onStep(step + 1); } }
          : {
              key: "save", label: t("auto_common_save"), primary: true,
              disabled: !canSave, onClick: function () { props.onSave(); },
            },
      ].filter(Boolean),
      moreLabel: "",
      maxVisible: 2,
    }));
}

/* ------------------------------------------------------------- 面板压栈 */

/** 整屏 full 面板：不可下滑关闭（防丢草稿），返回交给内容自己的「返回」。 */
function pushEditor(store, getCtx) {
  if (store.find("rule-editor")) return;
  store.push({
    id: "rule-editor",
    kind: "full",
    title: getCtx().t("auto_common_edit"),
    dismissible: false,
    hideBase: true,
    render: function (pctx) {
      // 面板闭包里的 getCtx 是 push 那一刻的快照，编辑过程中的表单值要以容器每帧
      // 重新挂到 panel.ctx 上的最新上下文为准（换档/数据刷新都不会带回旧值）。
      var live = (pctx.panel && pctx.panel.ctx) || getCtx();
      return React.createElement(NarrowEditorBody, Object.assign({}, live, {
        close: pctx.close, store: pctx.store, panel: pctx.panel,
      }));
    },
  });
}

module.exports = {
  NarrowEditorBody: NarrowEditorBody,
  pushEditor: pushEditor,
};
