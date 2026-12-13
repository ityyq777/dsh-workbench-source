"use strict";
/**
 * 自动化窄/中档「设置」页签：分组折叠清单 + 底条（design §3/§6）。
 * 限额（默认展开）/ 允许清单 / 人工约束；保存与危险确认走底条与 dialog。
 */
var React = require("react");
var C = require("../common.cjs");
var SB = require("../../../../addons/lib/sticky-bar.cjs");
var NF = require("../../../../addons/lib/number-field.cjs");
var SW = require("../../../../addons/lib/switch.cjs");
var AP = require("../action-picker.cjs");
/** disclosure 组件需要模块级缓存：每次 createDisclosure 换元素类型会整树重挂。 */
var D = require("../../../../addons/lib/disclosure.cjs").createDisclosure(React);


/** 分组折叠清单：限额（默认展开）/ 允许清单 / 人工约束；危险确认走 dialog。 */
function ConfigTab(ctx) {
  var h = ctx.h;
  var t = ctx.t;
  return h("div", { className: "wba-n-page" },
    h("div", { className: "wba-n-body", style: SB.spacerStyle() },
      ctx.cfg.error ? h(C.Notice, { h: h, kind: "error", text: ctx.cfg.error }) : null,
      LimitGroup(ctx),
      PickerGroup(ctx),
      ConstraintsGroup(ctx)),
    h(ConfigStickyBar, { ctx: ctx }));
}

function LimitGroup(ctx) {
  var h = ctx.h;
  var t = ctx.t;
  var cfg = ctx.cfg;
  if (!cfg.base) return null;
  return h(D.Disclosure, {
    title: t("config.limit.title"),
    meta: "",
    defaultOpen: true,
    className: "wba-n-disc",
  },
    h("div", { className: "wba-field" },
      h("label", { className: "wba-label" }, t("config.limit.maxRules")),
      h(NF.NumberField, {
        h: h, lang: ctx.lang, wide: true, integer: true, min: 1, max: 500,
        value: cfg.form.maxRules,
        ariaLabel: t("config.limit.maxRules"),
        onCommit: function (v) { cfg.onChange("maxRules", v); },
      })),
    h("div", { className: "wba-field" },
      h("label", { className: "wba-label" }, t("config.limit.perHour")),
      h(NF.NumberField, {
        h: h, lang: ctx.lang, wide: true, integer: true, min: 1, max: 600,
        value: cfg.form.perHour,
        ariaLabel: t("config.limit.perHour"),
        onCommit: function (v) { cfg.onChange("perHour", v); },
      })),
    h("div", { className: "wba-field" },
      h("label", { className: "wba-label" }, t("config.limit.poll")),
      h(SW.Switch, {
        h: h,
        checked: cfg.form.pollInTimeline === true,
        onChange: function (v) { cfg.onChange("pollInTimeline", v); },
      })),
    h("p", { className: "wba-hint" }, t("config.limit.pollHint")),
    h("p", { className: "wba-hint" }, t("config.limit.hint")));
}

function PickerGroup(ctx) {
  var h = ctx.h;
  var cfg = ctx.cfg;
  return h(AP.ActionPicker, {
    h: ctx.h,
    React: React,
    t: ctx.t,
    icon: ctx.icon,
    items: (ctx.catalog && ctx.catalog.items) || [],
    selected: cfg.form.allowedActions || [],
    onChange: function (list) { cfg.onChange("allowedActions", list); },
    loading: !!(ctx.catalog && ctx.catalog.loading),
    error: (ctx.catalog && ctx.catalog.error) || "",
  });
}

function ConstraintsGroup(ctx) {
  var h = ctx.h;
  var t = ctx.t;
  var cfg = ctx.cfg;
  if (!cfg.base) return null;
  return h(D.Disclosure, {
    title: t("config.constraints.title"),
    meta: "",
    defaultOpen: false,
    className: "wba-n-disc",
  },
    (configConstraints()).map(function (key) {
      return h("div", { key: key, className: "wba-n-cons" },
        h("span", { className: "wba-n-cons-t" }, t("config.c." + key)));
    }));
}

function configConstraints() {
  return require("../config.cjs").CONSTRAINTS;
}

function ConfigStickyBar(props) {
  var ctx = props.ctx;
  var h = ctx.h;
  var t = ctx.t;
  return h(SB.StickyBar, {
    h: h,
    React: React,
    actions: [
      {
        key: "save", label: t("auto_narrow_settingsSave"), primary: true,
        disabled: !ctx.cfg.dirty || ctx.cfg.busy,
        onClick: ctx.cfg.onSave,
      },
      { key: "refresh", label: t("auto_common_refresh"), onClick: ctx.cfg.refresh },
    ],
    maxVisible: 1,
    moreLabel: t("auto_narrow_moreActions"),
    label: t("config.title"),
  });
}

module.exports = {
  ConfigTab: ConfigTab,
  LimitGroup: LimitGroup,
  PickerGroup: PickerGroup,
  ConstraintsGroup: ConstraintsGroup,
  ConfigStickyBar: ConfigStickyBar,
};
