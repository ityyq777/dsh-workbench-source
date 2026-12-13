"use strict";
/**
 * 自动化「桌面档」壳（≥760px）：现有桌面形态原样保留。
 *
 * 五个页签照旧一行分段；规则/运行/设置/排期/概览仍是各自带取数的桌面视图
 * （7 列规则表格、6 列运行表格 + 行内展开、KPI 卡、两栏设置），
 * 规则编辑仍是三步模态（staged-dialog）。窄/中档才走容器提升的状态，
 * 桌面档视图自取数据，容器里的取数在桌面档保持休眠。
 */
var rules = require("../rules.cjs");
var runsLib = require("../runs.cjs");
var configLib = require("../config.cjs");
var statsLib = require("../stats.cjs");
var narrow = require("./narrow.cjs");
var upcomingLib = require("./upcoming.cjs");
module.exports = function WideShell(props) {
  var h = props.h;
  var t = props.t;
  var icon = props.icon;
  var tab = props.tab;
  var body = null;
  if (tab === "rules") {
    body = h(rules, {
      h: h, api: props.api, React: props.React, lang: props.lang, t: t, icon: icon,
      viewParams: props.wantNew ? { new: true } : null,
    });
  } else if (tab === "runs") {
    body = h(runsLib, { h: h, api: props.api, React: props.React, lang: props.lang, t: t, icon: icon });
  } else if (tab === "config") {
    body = h(configLib, { h: h, api: props.api, React: props.React, lang: props.lang, t: t, icon: icon });
  } else if (tab === "upcoming") {
    // 桌面档视图自取数据，这里把宿主 /workbench/api 客户端包成 call(action,args)。
    body = h(upcomingLib, {
      h: h, api: props.api, React: props.React, lang: props.lang, t: t, icon: icon,
    });
  } else {
    body = h(statsLib, {
      h: h, api: props.api, React: props.React, lang: props.lang, t: t, icon: icon,
      onNavigate: props.onNavigate,
    });
  }
  return h("div", { className: "wba-wide" },
    h("div", { className: "wb-tabs", role: "tablist" },
      narrow.TAB_KEYS.map(function (key) {
        var active = tab === key;
        return h("button", {
          key: key,
          type: "button",
          role: "tab",
          "aria-selected": active,
          className: "wb-tab" + (active ? " on" : ""),
          onClick: function () { props.onTab(key); },
        },
          h("span", { className: "wba-inline" }, icon(narrow.TAB_ICONS[key], 13), t(narrow.TAB_TITLES[key])));
      })),
    body);
};
