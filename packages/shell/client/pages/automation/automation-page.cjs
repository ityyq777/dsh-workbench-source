"use strict";
/**
 * 宿主「自动化」视图容器：实测容器宽度 → 分壳（narrow / mid / wide）。
 *
 * 状态全部住在这层（design：docs/specs/narrow/automation.md §1/§8）：
 * - 页签、规则筛选、运行筛选、编辑器（表单/步骤/脏标记/保存中）、面板栈、
 *   消息条、进行中的开关与立即运行；
 * - 换档只换渲染组件，不重置任何状态、不重发取数（桌面档取数器休眠，
 *   桌面视图仍按旧契约自取数据）；
 * - 面板栈走共享 panel-host（bottom 62%/92%、full 整屏编辑、dialog 危险确认）。
 * 宽度判断只在 automation/shells/index.cjs 出现一次；这里只拿档位。
 */
var C = require("../../automation/common.cjs");
var icons = C.icons;
var rulesLib = require("../../automation/rules.cjs");
var runsLib = require("../../automation/runs.cjs");
var editorLib = require("../../automation/rule-editor.cjs");
var shells = require("../../automation/shells/index.cjs");
var panels = require("../../automation/shells/panels.cjs");
var narrowEditor = require("../../automation/parts/narrow-rule-editor.cjs");
var wideShell = require("../../automation/shells/wide.cjs");
var widthHook = require("../../chrome/shell-box.cjs");
var PanelHost = require("../../../../addons/lib/panel-host.cjs");

/** 页签定义（供测试与 wide 壳引用）：[key, 文案键, 图标名]。 */
var TABS = [
  ["overview", "auto_tab_overview", "activity"],
  ["upcoming", "auto_tab_upcoming", "calendar-clock"],
  ["rules", "rules.title", "list"],
  ["runs", "runs.title", "history"],
  ["config", "config.title", "sliders-horizontal"],
];

/**
 * 档位门控取数：active=false（桌面档或未进对应页签）只休眠不发请求；
 * 已有数据（done）时换档回来也不重拉。刷新靠 refresh() 置 done=false。
 */
function useShellData(React, api, action, args, active) {
  var state = React.useState({ loading: true, data: null, error: "", done: false, tick: 0 });
  var st = state[0];
  var set = state[1];
  React.useEffect(function () {
    if (!active || st.done) return undefined;
    var alive = true;
    set(function (prev) { return Object.assign({}, prev, { loading: true, error: "" }); });
    C.call(api, action, args)
      .then(function (d) {
        if (alive) set({ loading: false, data: d, error: "", done: true, tick: 1 });
      })
      .catch(function (e) {
        if (alive) set({ loading: false, data: null, error: C.errText(e), done: true, tick: 1 });
      });
    return function () { alive = false; };
  }, [active, st.done]);
  return {
    data: st.data,
    loading: st.loading && !st.data,
    error: st.error,
    refresh: function () {
      set(function (prev) { return Object.assign({}, prev, { done: false, tick: prev.tick + 1 }); });
    },
  };
}

/** 页面组件。props：jsx/React（宿主注入）、api、lang、t（宿主文案）、head。 */
module.exports = function AutomationView(props) {
  var React = props.React;
  var h = props.h;
  var t = C.autoT(props.t);
  var api = C.hostApi(props.api);
  var lang = props.lang === "en" ? "en" : "zh";

  // 容器实测宽度 → 档位（首帧回退 window.innerWidth；node 下 0 → wide）。
  var ref = React.useRef(null);
  var width = widthHook.useShellWidth(ref);
  var tier = shells.judgeTier(width);
  var inNarrow = tier !== "wide";

  // —— 壳之上的状态（换档不重置） ——
  var tabS = React.useState("overview");
  var tab = tabS[0];
  var wantNewS = React.useState(false);
  var msgS = React.useState(null);
  var runningS = React.useState("");
  var togglingS = React.useState("");
  var ruleFilterS = React.useState({ q: "", status: "", trigger: "", mode: "", origin: "" });
  var runFilterS = React.useState({ ruleId: "", status: "", failedOnly: false });
  var runDetailS = React.useState(null);
  var panelStore = React.useState(function () { return PanelHost.createStore(); })[0];
  var editorS = React.useState(null);
  var cfgFormS = React.useState(null);

  // —— 窄/中档容器提升的取数（桌面档休眠） ——
  var ruleList = useShellData(React, api, "host.automation.ruleList", {}, inNarrow);
  var opts = useShellData(React, api, "host.automation.actionOptions", {}, inNarrow);
  var agentStatus = useShellData(React, api, "host.automation.agentStatus", {}, inNarrow);
  var runs = useShellData(React, api, "host.automation.runList", { limit: runsLib.LIMIT }, inNarrow);
  var statsData = useShellData(React, api, "host.automation.stats", {}, inNarrow && tab === "overview");
  var cfg = useShellData(React, api, "host.automation.configGet", {}, inNarrow && tab === "config");
  var catalog = useShellData(React, api, "host.automation.actionCatalog", {}, inNarrow && tab === "config");

  // 设置表单：configGet 到了才建一次；换档保留。
  React.useEffect(function () {
    if (cfg.data && !cfgFormS[0]) {
      cfgFormS[1]({
        maxRules: String(cfg.data.maxRules),
        perHour: String(cfg.data.perHour),
        allowedActions: (cfg.data.allowedActions || []).slice(),
        pollInTimeline: cfg.data.pollInTimeline === true,
      });
    }
  }, [cfg.data]);

  var cfgForm = cfgFormS[0] || { maxRules: "", perHour: "", allowedActions: [], pollInTimeline: false };
  var cfgDirty = String(cfgForm.maxRules) !== String((cfg.data || {}).maxRules) ||
    String(cfgForm.perHour) !== String((cfg.data || {}).perHour) ||
    JSON.stringify(cfgForm.allowedActions || []) !== JSON.stringify((cfg.data || {}).allowedActions || []) ||
    (cfgForm.pollInTimeline === true) !== ((cfg.data || {}).pollInTimeline === true);

  function setCfg(key, value) {
    var next = Object.assign({}, cfgFormS[0] || cfgForm);
    next[key] = value;
    cfgFormS[1](next);
  }

  function saveCfg() {
    msgS[1]({ kind: "info", text: t("auto_common_loading") });
    C.call(api, "host.automation.configSet", {
      maxRules: Number(cfgForm.maxRules),
      perHour: Number(cfgForm.perHour),
      allowedActions: cfgForm.allowedActions || [],
      pollInTimeline: cfgForm.pollInTimeline === true,
    }).then(function () {
      msgS[1]({ kind: "ok", text: t("auto_common_saved") });
      cfg.refresh();
    }).catch(function (e) {
      msgS[1]({ kind: "error", text: C.errText(e) });
    });
  }

  // —— 编辑器（唯一的多步整屏） ——
  function openEditor(form) {
    editorS[1]({
      form: form,
      initial: JSON.parse(JSON.stringify(form)),
      step: 0,
      touched: false,
      numOk: true,
      busy: false,
    });
    narrowEditor.pushEditor(panelStore, getCtx);
  }

  function openNew() {
    var form = rulesLib.emptyForm();
    var st = agentStatus.data;
    // 宿主服务不可用就不给 AI 选项，避免四步里第三步永远是死路。
    if (st && st.available === false) form.execMode = "action";
    openEditor(form);
  }

  function openEdit(rule) {
    openEditor(rulesLib.formFromRule(rule));
  }

  function openTemplate(name) {
    var form = rulesLib.emptyForm();
    var st = agentStatus.data;
    if (st && st.available === false) form.execMode = "action";
    form.actionName = name;
    var example = editorLib.examplesOf(t)[name];
    if (example) form.actionArgs = JSON.stringify(example, null, 2);
    openEditor(form);
  }

  function editorDirty() {
    var ed = editorS[0];
    if (!ed) return false;
    return JSON.stringify(ed.form) !== JSON.stringify(ed.initial);
  }

  function closeEditor() {
    if (editorDirty() && typeof window !== "undefined" && !window.confirm(t("auto_editor_discard"))) return;
    editorS[1](null);
    panelStore.pop("rule-editor");
  }

  function stepTo(n) {
    var ed = editorS[0];
    if (!ed) return;
    editorS[1](Object.assign({}, ed, { step: n }));
  }

  function setForm(key, value) {
    var ed = editorS[0];
    if (!ed) return;
    var next = Object.assign({}, ed.form);
    next[key] = value;
    editorS[1](Object.assign({}, ed, { form: next, touched: true }));
  }

  function saveEditor() {
    var ed = editorS[0];
    if (!ed) return;
    var form = ed.form;
    var v = editorLib.validateForm(form, t);
    if (!v.valid || ed.numOk === false) return;
    editorS[1](Object.assign({}, ed, { busy: true }));
    C.call(api, form.id ? "host.automation.ruleUpdate" : "host.automation.ruleCreate",
      editorLib.buildPayload(form, t))
      .then(function () {
        editorS[1](null);
        panelStore.pop("rule-editor");
        msgS[1]({ kind: "ok", text: t("auto_common_saved") });
        ruleList.refresh();
      })
      .catch(function (e) {
        var cur = editorS[0];
        if (cur) editorS[1](Object.assign({}, cur, { busy: false }));
        msgS[1]({ kind: "error", text: C.errText(e) });
      });
  }

  // —— 规则行就地操作：开关即主任务 ——
  function toggleRule(rule) {
    togglingS[1](rule.id);
    msgS[1](null);
    C.call(api, "host.automation.ruleUpdate", { id: rule.id, enabled: !rule.enabled })
      .then(function () {
        togglingS[1]("");
        msgS[1]({ kind: "ok", text: t(rule.enabled ? "auto_common_disable" : "auto_common_enable") });
        ruleList.refresh();
      })
      .catch(function (e) {
        togglingS[1]("");
        // 失败回滚提示：开关在 UI 上不动（等刷新），行内给出原因。
        msgS[1]({ kind: "error", text: t("auto_narrow_toggleFailed", { reason: C.errText(e) }) });
      });
  }

  function runRule(rule) {
    runningS[1](rule.id);
    msgS[1](null);
    C.call(api, "host.automation.ruleRun", { id: rule.id })
      .then(function (r) {
        runningS[1]("");
        msgS[1]({
          kind: r && r.skipped ? "warn" : "ok",
          text: r && r.skipped ? t("auto_run_status_skipped") : t("auto_common_saved"),
        });
        ruleList.refresh();
        runs.refresh();
      })
      .catch(function (e) {
        runningS[1]("");
        msgS[1]({ kind: "error", text: C.errText(e) });
      });
  }

  function deleteRule(rule, close) {
    C.call(api, "host.automation.ruleDelete", { id: rule.id })
      .then(function () {
        if (close) close();
        msgS[1]({ kind: "ok", text: t("auto_narrow_deleteTitle") });
        ruleList.refresh();
        runs.refresh();
      })
      .catch(function (e) {
        if (close) close();
        msgS[1]({ kind: "error", text: C.errText(e) });
      });
  }

  function copyRule(rule) {
    var form = rulesLib.formFromRule(rule);
    form.id = "";
    form.name = t("auto_narrow_copyName", { name: rule.name });
    form.enabled = false;
    openEditor(form);
  }

  // 「⋯」菜单：AI 规则看投递历史，动作规则带筛选跳运行记录。
  function openHistory(rule) {
    if (rule.execMode === "agent") {
      panels.pushHistory(panelStore, getCtx, rule);
      return;
    }
    runFilterS[1]({ ruleId: rule.id, status: "", failedOnly: false });
    tabS[1]("runs");
  }

  function openFailRule(rule) {
    runFilterS[1]({ ruleId: rule.id, status: "", failedOnly: true });
    tabS[1]("runs");
  }

  function onTab(key) { tabS[1](key); }

  function refreshRuleData() {
    ruleList.refresh();
    agentStatus.refresh();
    opts.refresh();
  }

  function setRuleFilter(patch) {
    ruleFilterS[1](Object.assign({}, ruleFilterS[0], patch));
  }
  function setRunFilter(patch) {
    runFilterS[1](Object.assign({}, runFilterS[0], patch));
  }

  // —— 「新建」交接（来自概览/统计卡） ——
  React.useEffect(function () {
    if (!wantNewS[0]) return undefined;
    if (inNarrow) openNew();
    wantNewS[1](false);
    return undefined;
  }, [wantNewS[0], inNarrow]);

  function onNavigate(name) {
    if (name === "rules") {
      wantNewS[1](true);
      tabS[1]("rules");
      return;
    }
    if (name === "config") tabS[1]("config");
  }

  // —— 面板/壳共用的实时上下文（getter 读容器最新值） ——
  function getCtx() {
    var ed = editorS[0];
    var form = ed ? ed.form : rulesLib.emptyForm();
    var v = editorLib.validateForm(form, t);
    var st = agentStatus.data;
    return {
      h: h,
      React: React,
      t: t,
      icon: icons.icon,
      // 已包装成 call(action,args) 的宿主接口：排期视图自取数据用。
      api: api,
      lang: lang,
      viewport: {
        width: typeof window !== "undefined" ? window.innerWidth || width : width,
        height: typeof window !== "undefined" ? window.innerHeight || 800 : 800,
      },
      tier: tier,
      twoCol: tier === "mid",
      tab: tab,
      onTab: onTab,
      onNavigate: onNavigate,
      // 数据（容器提升）
      // 取数结果已是 result 本体：列表在这里拍平成数组，壳与面板只看数组。
      rules: Object.assign({}, ruleList, { data: (ruleList.data && ruleList.data.items) || [] }),
      runs: Object.assign({}, runs, { data: (runs.data && runs.data.items) || [] }),
      stats: statsData.data,
      statsError: statsData.error,
      actions: (opts.data && opts.data.actions) || [],
      agentStatus: st,
      agentAvailable: !(st && st.available === false),
      catalog: { items: (catalog.data && catalog.data.items) || [], loading: catalog.loading, error: catalog.error },
      cfg: {
        base: cfg.data || null,
        form: cfgForm,
        dirty: cfgDirty,
        busy: false,
        error: cfg.error,
        onChange: setCfg,
        onSave: saveCfg,
        refresh: cfg.refresh,
      },
      // 筛选与面板回调
      filters: ruleFilterS[0],
      onFilter: setRuleFilter,
      onClearFilter: function () { setRuleFilter({ q: "", mode: "", origin: "" }); },
      onRuleFilterPanel: function () { panels.pushRuleFilter(panelStore, getCtx); },
      runFilter: runFilterS[0],
      onRunFilter: setRunFilter,
      onClearRunFilter: function () { setRunFilter({ ruleId: "", status: "", failedOnly: false }); },
      onRunFilterPanel: function () { panels.pushRunFilter(panelStore, getCtx); },
      ruleName: function (id) {
        var hit = (ruleList.data && ruleList.data.items || []).filter(function (r) { return r.id === id; })[0];
        return hit ? hit.name : "";
      },
      runDetail: runDetailS[0],
      onRunDetail: function (run) {
        runDetailS[1](run);
        panels.pushRunDetail(panelStore, getCtx);
      },
      onFailRule: openFailRule,
      // 规则行就地操作
      togglingId: togglingS[0],
      runningId: runningS[0],
      onToggle: toggleRule,
      onRun: runRule,
      onEdit: openEdit,
      onCopy: copyRule,
      onDelete: function (rule) { panels.pushDelete(panelStore, getCtx, rule, deleteRule); },
      onHistory: openHistory,
      onNew: openNew,
      onPerms: function () { panels.pushPerms(panelStore, getCtx); },
      onTemplates: function () { panels.pushTemplates(panelStore, getCtx, templates(t)); },
      onTemplate: openTemplate,
      refreshRuleData: refreshRuleData,
      // 编辑器
      editor: ed,
      form: form,
      set: setForm,
      step: ed ? ed.step : 0,
      errs: v.errs,
      validation: v,
      numOk: ed ? ed.numOk : true,
      busy: ed ? ed.busy : false,
      touched: ed ? ed.touched : false,
      onTouch: function () {
        var ed2 = editorS[0];
        if (ed2 && !ed2.touched) editorS[1](Object.assign({}, ed2, { touched: true }));
      },
      dirty: editorDirty(),
      onStep: stepTo,
      onSave: saveEditor,
      onClose: closeEditor,
      onNumValid: function (ok) {
        var cur = editorS[0];
        if (cur && cur.numOk !== ok) editorS[1](Object.assign({}, cur, { numOk: ok }));
      },
      msg: msgS[0],
      setMsg: msgS[1],
    };
  }

  var ctx = getCtx();
  // 编辑面板是常驻闭包：每帧把最新上下文挂到面板对象上，编辑器读 panel.ctx。
  var editorPanel = panelStore.find("rule-editor");
  if (editorPanel) editorPanel.ctx = ctx;
  var Shell = inNarrow ? shells.shellFor(tier) : null;
  var body = Shell
    ? h(Shell, ctx)
    : h(wideShell, {
        h: h, React: React, api: api, lang: lang, t: t, icon: icons.icon,
        tab: tab, onTab: onTab, onNavigate: onNavigate, wantNew: wantNewS[0],
      });

  // 面板栈挂在壳之外（同 calendar frame 先例）：整屏编辑、bottom 详情、
  // 危险确认都渲染在它里面，换档与页签切换不销毁。
  // 面板栈只在窄/中档启用；桌面档仍是模态编辑器，不需要它（也避免静态渲染时
  // useSyncExternalStore 缺 server 快照报错）。
  var shellEl = h("div", { key: "shell", className: "wb-auto" },
    props.head(t("auto_page_title"), t("auto_page_desc")),
    body);
  return h("div", { className: "wb-root", ref: ref },
    inNarrow
      ? h(PanelHost.PanelHost, { h: h, React: React, store: panelStore }, [shellEl])
      : shellEl);
};

/** 模板：动作名 → 示例参数（rule-editor 的示例即模板，单一事实来源）。 */
function templates(t) {
  return Object.keys(editorLib.examplesOf(t)).map(function (name) {
    return { action: name, title: name, args: editorLib.examplesOf(t)[name] };
  });
}

module.exports.TABS = TABS;
module.exports.useShellData = useShellData;
