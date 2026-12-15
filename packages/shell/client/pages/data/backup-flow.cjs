"use strict";
/**
 * 备份与导入：四步塞进**同一个**整屏面板（选范围 → 校验 → 执行 → 结果）。
 *
 * 为什么合并：窄屏上原来「导出一个弹窗、导入一个弹窗、结果再一个弹窗」会连续顶掉三层，
 * 用户退回去时不知道自己在第几步。这里用一条不可跳步的 stepper 串起来，退出只有一个入口。
 *
 * 关于「校验」这一步：服务器只提供 `/workbench/api/backup/export` 与
 * `/workbench/api/backup/import`，**没有预检（preflight）与预估大小接口**，所以这一步
 * 只能做本地校验（勾了多少表、什么格式、文件有没有选），并在界面上明说这一点——
 * 不编一个假的「预计大小」进度条。
 */
var steps = require("../../../../addons/lib/stepper.cjs");
var SB = require("../../../../addons/lib/sticky-bar.cjs");
var pickTitle = require("../../parts/title-text.cjs").pickTitle;

var FORMATS = ["zip", "json", "csv", "txt"];
var POLICY = "newest";

/** 可备份表：只认「持久 + 有独立导出键」的表，与后端可导出口径一致。 */
function tablesOf(addons, lang) {
  var out = [];
  (addons || []).filter(function (a) { return a && a.backup && a.backup.export; }).forEach(function (a) {
    var defs = a.tableDefs || (a.tables || []).map(function (name) { return { name: name }; });
    defs.forEach(function (def) {
      var persistence = def.persistence === "persistent" || def.persistence === "ephemeral" ? def.persistence : "undeclared";
      var embedded = def.backupKey === null;
      if (persistence !== "persistent" || embedded) return;
      out.push({
        ref: a.id + "." + def.name,
        module: pickTitle(a.title, lang) || a.id,
        label: def.label || def.name,
      });
    });
  });
  return out;
}

function BackupFlow(props) {
  var React = props.React;
  var jsx = props.jsx;
  var t = props.t;
  var lang = props.lang || "zh";
  var addons = props.addons || [];
  var tables = tablesOf(addons, lang);
  var modules = [];
  var byModule = {};
  tables.forEach(function (item) {
    if (!byModule[item.module]) { byModule[item.module] = []; modules.push(item.module); }
    byModule[item.module].push(item);
  });

  var st = React.useState({
    step: 0, maxVisited: 0, mode: props.initialMode || "export", format: "zip",
    chosen: {}, file: null, busy: false, msg: null, receipt: null,
  });
  var state = st[0], setState = st[1];

  function patch(next) { setState(function (prev) { return Object.assign({}, prev, next); }); }

  var chosen = tables.filter(function (item) {
    return state.chosen[item.ref] !== undefined ? state.chosen[item.ref] : true;
  });
  var chosenRefs = chosen.map(function (item) { return item.ref; });

  function toggle(ref) {
    var next = Object.assign({}, state.chosen);
    var current = state.chosen[ref] !== undefined ? state.chosen[ref] : true;
    next[ref] = !current;
    patch({ chosen: next });
  }
  function selectAll(flag) {
    var next = {};
    tables.forEach(function (item) { next[item.ref] = flag; });
    patch({ chosen: next });
  }
  function go(step) {
    patch({ step: step, maxVisited: Math.max(state.maxVisited, step) });
  }

  function runExport() {
    if (!chosenRefs.length) { patch({ msg: { kind: "error", text: t("backup_export_pick_tables") } }); return; }
    patch({ busy: true, msg: null });
    var url = require("../../shared/api-base.cjs").API_BASE + "/backup/export?tables=" + chosenRefs.map(encodeURIComponent).join(",") + "&format=" + encodeURIComponent(state.format);
    fetch(url).then(function (r) {
      if (!r.ok) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          throw new Error((j && j.error) || ("HTTP " + r.status));
        });
      }
      var hit = /filename="?([^";]+)"?/.exec(r.headers.get("content-disposition") || "");
      var name = hit ? hit[1] : "dsh-workbench-export." + state.format;
      return r.blob().then(function (blob) {
        var href = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = href;
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(href); }, 1500);
        var moduleCount = modules.filter(function (name) {
          return byModule[name].some(function (item) { return chosenRefs.indexOf(item.ref) >= 0; });
        }).length;
        return { format: state.format, filename: name, size: blob.size, rows: chosen.length, moduleCount: moduleCount };
      });
    }).then(function (receipt) {
      patch({ busy: false, receipt: receipt, step: 3, maxVisited: 3, msg: { kind: "ok", text: t("backup_flow_export_started") } });
    }).catch(function (e) {
      patch({ busy: false, msg: { kind: "error", text: t("backup_export_failed") + "：" + String((e && e.message) || e) } });
    });
  }

  function runImport() {
    if (!state.file) { patch({ msg: { kind: "error", text: t("backup_flow_need_file") } }); return; }
    patch({ busy: true, msg: null });
    var policyMap = {};
    tables.forEach(function (item) { policyMap[item.ref] = POLICY; });
    fetch(require("../../shared/api-base.cjs").API_BASE + "/backup/import", {
      method: "POST",
      headers: { "content-type": "application/zip", "x-wb-backup-policy": JSON.stringify(policyMap) },
      body: state.file,
    }).then(function (r) {
      if (r.status === 422) {
        return r.json().catch(function () { return {}; }).then(function () {
          return { ok: false, incompatible: true };
        });
      }
      return r.json().catch(function () { return null; }).then(function (j) {
        if (!r.ok) throw new Error((j && j.error) || ("HTTP " + r.status));
        if (!j) throw new Error(t("backup_invalid"));
        return j;
      });
    }).then(function (report) {
      if (report && report.incompatible) {
        patch({ busy: false, msg: { kind: "error", text: t("backup_incompatible") } });
        return;
      }
      patch({ busy: false, receipt: report, step: 3, maxVisited: 3, msg: { kind: report && report.ok ? "ok" : "error", text: report && report.ok ? t("backup_flow_import_ok") : t("backup_import_result") } });
    }).catch(function (e) {
      var text = String((e && e.message) || e);
      if (/非持久表|临时表/.test(text)) text = t("backup_import_reject");
      patch({ busy: false, msg: { kind: "error", text: t("backup_import_failed") + "：" + text } });
    });
  }

  var stepList = [
    { key: "scope", label: t("backup_flow_step_scope") },
    { key: "check", label: t("backup_flow_step_check") },
    { key: "run", label: t("backup_flow_step_run") },
    { key: "done", label: t("backup_flow_step_done") },
  ];

  var scopeBody = state.mode === "export" ? jsx.jsxs("div", { className: "wbh-flow-scope", children: [
    jsx.jsxs("div", { className: "wbh-flow-row", children: [
      jsx.jsx("button", { type: "button", className: "wbh-btn", onClick: function () { selectAll(true); }, children: t("backup_select_all") }),
      jsx.jsx("button", { type: "button", className: "wbh-btn", onClick: function () { selectAll(false); }, children: t("backup_select_none") }),
      jsx.jsx("span", { className: "wbh-grow" }),
      jsx.jsx("span", { className: "wbh-hint", children: String(chosenRefs.length) + "/" + String(tables.length) }),
    ] }),
    jsx.jsx("div", {
      className: "wbh-flow-group",
      children: [
        jsx.jsx("label", { className: "wbh-flow-label", children: t("backup_export_format") }),
        jsx.jsx("div", {
          className: "wbh-chips",
          children: FORMATS.map(function (fmt) {
            return jsx.jsx("button", {
              key: fmt, type: "button", className: "wbh-chip-btn" + (state.format === fmt ? " on" : ""),
              "aria-pressed": state.format === fmt ? "true" : "false",
              onClick: function () { patch({ format: fmt }); },
            }, fmt);
          }),
        }),
      ],
    }),
    modules.map(function (name) {
      return jsx.jsxs("div", { className: "wbh-flow-group", key: name, children: [
        jsx.jsx("div", { className: "wbh-flow-head", children: name }),
        byModule[name].map(function (item) {
          var on = state.chosen[item.ref] !== undefined ? state.chosen[item.ref] : true;
          return jsx.jsx("label", { className: "wbh-filter-row", children: [
            jsx.jsx("input", {
              type: "checkbox", checked: on, onChange: function () { toggle(item.ref); },
              "aria-label": item.module + " " + item.label,
            }),
            jsx.jsx("span", { className: "wbh-grow", children: item.label }),
            jsx.jsx("span", { className: "wbh-hint wbh-mono", children: item.ref }),
          ] });
        }),
      ] });
    }),
  ] }) : jsx.jsxs("div", { className: "wbh-flow-scope", children: [
    jsx.jsx("div", { className: "wbh-note", children: t("backup_flow_import_scope") }),
    jsx.jsx("label", { className: "wbh-flow-group", children: [
      jsx.jsx("span", { className: "wbh-flow-label", children: t("backup_import_drop") }),
      jsx.jsx("input", {
        type: "file", accept: ".zip", className: "wbh-input",
        onChange: function (e) {
          var file = e.target.files && e.target.files[0];
          e.target.value = "";
          patch({ file: file || null, msg: null });
        },
      }),
    ] }),
    state.file ? jsx.jsx("div", { className: "wbh-kv-row", children: [
      jsx.jsx("span", { className: "wbh-kv-name", children: state.file.name }),
      jsx.jsx("span", { className: "wbh-kv-value", children: String(Math.round(state.file.size / 1024)) + " KB" }),
    ] }) : null,
  ] });

  var checkBody = jsx.jsxs("div", { className: "wbh-flow-check", children: [
    jsx.jsx("div", { className: "wbh-kv", children: state.mode === "export"
      ? jsx.jsxs(React.Fragment, { children: [
        jsx.jsx("div", { className: "wbh-kv-row", children: [jsx.jsx("span", { className: "wbh-kv-name", children: t("backup_flow_step_scope") }), jsx.jsx("span", { className: "wbh-kv-value", children: t("backup_flow_check_tables").replace("{n}", String(chosenRefs.length)).replace("{m}", String(modules.length)).replace("{fmt}", state.format) })] }),
        jsx.jsx("div", { className: "wbh-kv-row", children: [jsx.jsx("span", { className: "wbh-kv-name", children: t("backup_flow_est") }), jsx.jsx("span", { className: "wbh-kv-value", children: t("backup_flow_est_unknown") })] }),
      ] })
      : jsx.jsxs(React.Fragment, { children: [
        jsx.jsx("div", { className: "wbh-kv-row", children: [jsx.jsx("span", { className: "wbh-kv-name", children: t("backup_flow_step_scope") }), jsx.jsx("span", { className: "wbh-kv-value", children: state.file ? state.file.name : t("backup_flow_need_file") })] }),
        jsx.jsx("div", { className: "wbh-kv-row", children: [jsx.jsx("span", { className: "wbh-kv-name", children: t("backup_flow_est") }), jsx.jsx("span", { className: "wbh-kv-value", children: t("backup_flow_est_unknown") })] }),
      ] }) }),
    jsx.jsx("div", { className: "wbh-note", role: "status", children: t("backup_flow_local_check") }),
  ] });

  var runBody = jsx.jsxs("div", { className: "wbh-flow-run", children: [
    state.mode === "export"
      ? jsx.jsx("button", { type: "button", className: "wbh-btn primary", disabled: state.busy, onClick: runExport, children: state.busy ? t("backup_flow_running") : t("backup_flow_run_export") })
      : jsx.jsx("button", { type: "button", className: "wbh-btn primary", disabled: state.busy || !state.file, onClick: runImport, children: state.busy ? t("backup_flow_running") : t("backup_flow_run_import") }),
    state.msg ? jsx.jsx("div", { className: "wbh-note wbh-note-" + (state.msg.kind === "ok" ? "ok" : "error"), role: "alert", children: state.msg.text }) : null,
  ] });

  var receipt = state.receipt;
  var doneBody = jsx.jsxs("div", { className: "wbh-flow-done", children: [
    jsx.jsx("div", { className: "wbh-note wbh-note-ok", role: "status", children: state.msg && state.msg.text ? state.msg.text : t("backup_flow_close") }),
    receipt && state.mode === "export"
      ? jsx.jsx("div", { className: "wbh-kv", children: [
        jsx.jsx("div", { className: "wbh-kv-row", children: [jsx.jsx("span", { className: "wbh-kv-name", children: "file" }), jsx.jsx("span", { className: "wbh-kv-value wbh-mono", children: receipt.filename })] }),
        jsx.jsx("div", { className: "wbh-kv-row", children: [jsx.jsx("span", { className: "wbh-kv-name", children: t("backup_flow_est") }), jsx.jsx("span", { className: "wbh-kv-value", children: String(Math.round((receipt.size || 0) / 1024)) + " KB" })] }),
        jsx.jsx("div", { className: "wbh-kv-row", children: [jsx.jsx("span", { className: "wbh-kv-name", children: t("backup_flow_step_scope") }), jsx.jsx("span", { className: "wbh-kv-value", children: t("backup_flow_check_tables").replace("{n}", String(receipt.rows || 0)).replace("{m}", String(receipt.moduleCount || 0)).replace("{fmt}", receipt.format || "") })] }),
      ] })
      : null,
    receipt && state.mode === "import" && Array.isArray(receipt.tables)
      ? jsx.jsx("div", { className: "wbh-table-wrap", children: jsx.jsxs("table", { className: "wbh-table", children: [
        jsx.jsx("thead", { children: jsx.jsx("tr", { children: [jsx.jsx("th", { children: "table" }), jsx.jsx("th", { children: t("backup_imported") })] }) }),
        jsx.jsx("tbody", { children: receipt.tables.map(function (row) {
          return jsx.jsx("tr", { children: [
            jsx.jsx("td", { className: "wbh-mono", children: String((row && row.id) || "") }),
            jsx.jsx("td", { children: String((row && row.imported) || 0) }),
          ] }, String((row && row.id) || Math.random()));
        }) }),
      ] }) })
      : null,
  ] });

  var bodies = [scopeBody, checkBody, runBody, doneBody];
  var disabled = state.busy;
  var bar = SB.StickyBar({
    h: jsx.jsx,
    React: React,
    flow: "inline",
    actions: state.step === 0
      ? [{ key: "next", label: t("backup_flow_step_check"), primary: true, onClick: function () { go(1); } }]
      : state.step === 1
        ? [
          { key: "back", label: t("backup_flow_retry"), onClick: function () { go(0); } },
          { key: "next", label: t("backup_flow_step_run"), primary: true, onClick: function () { go(2); } },
        ]
        : state.step === 2
          ? [{ key: "back", label: t("backup_flow_retry"), onClick: function () { go(1); } }]
          : [{ key: "done", label: t("backup_flow_close"), primary: true, onClick: function () { if (props.close) props.close(); } }],
  });

  return jsx.jsxs("div", { className: "wbh-flow", children: [
    steps.Steps({ h: jsx.jsx, steps: stepList, current: state.step, maxVisited: state.maxVisited, disabled: disabled, label: t("backup_flow_title") }),
    jsx.jsx("div", { className: "wbh-flow-mode", role: "radiogroup", "aria-label": t("backup_flow_title"), children: [
      ["export", t("backup_flow_mode_export")], ["import", t("backup_flow_mode_import")],
    ].map(function (pair) {
      var on = state.mode === pair[0];
      return jsx.jsx("button", {
        key: pair[0], type: "button", role: "radio", "aria-checked": on ? "true" : "false",
        className: "wbh-chip-btn" + (on ? " on" : ""),
        onClick: function () { if (on) return; patch({ mode: pair[0], step: 0, maxVisited: 0, msg: null, receipt: null }); },
      }, pair[1]);
    }) }),
    jsx.jsx("div", { className: "wbh-flow-body", children: bodies[state.step] }),
    bar,
  ] });
}

module.exports = { BackupFlow: BackupFlow, tablesOf: tablesOf };
