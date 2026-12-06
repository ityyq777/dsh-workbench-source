// 任务列表视图的入口：只挑壳，不写业务。
//
// 宽档与窄档共用 tasks-state.cjs 的状态模型，换壳不重发请求；壳里的渲染各自独立，
// 这样桌面端结构可以保持原样，窄屏端则用「屏 + 面板栈」重组信息层级。
module.exports = function createTasksView(deps) {
  var React = deps.React, configClient = deps.configClient, CFG_FALLBACK = deps.CFG_FALLBACK, COPY = deps.COPY;
  var h = React.createElement;
  var useTasksState = require("./layouts/tasks-state.cjs");
  var TasksWideLayout = require("./layouts/tasks-wide-layout.cjs")(deps);
  var TasksCompactView = require("./layouts/tasks-compact-view.cjs")(deps);
  var COMPACT_VARIANTS = { compact: 1, short: 1, "org-compact": 1 };

  function TasksView(props) {
    var lang = props.lang === "en" ? "en" : "zh";
    var cfg = configClient.useConfig(props.api, "tasks", CFG_FALLBACK);
    if (!cfg.ready) {
      return h("div", { style: { padding: "48px", textAlign: "center", fontSize: "12.5px", opacity: .6 } }, lang === "en" ? "Loading…" : "载入中…");
    }
    return h(TasksViewBody, Object.assign({}, props, { cfg: cfg.values }));
  }

  function TasksViewBody(props) {
    var lang = props.lang === "en" ? "en" : "zh";
    var t = COPY[lang];
    // 变体 id 由宿主按插件声明解析；三种窄档声明共用同一个壳，所以只要不是 default 就走窄屏。
    var compact = !!COMPACT_VARIANTS[String(props.variant || "")];
    var model = useTasksState({
      React: React, api: props.api, cfg: props.cfg || {}, viewParams: props.viewParams,
      lang: lang, t: t, allTables: deps.allTables, treeWalk: deps.treeWalk, cx: deps.cx,
      Icon: deps.Icon, TreeNode: deps.TreeNode, TagFilter: deps.TagFilter, injectCss: deps.injectCss,
      compact: compact,
    });
    // 宽档壳是纯函数（不持有 hook），直接调用拿到元素树；窄档壳要栈与滚动锁，必须作为组件挂载。
    return compact ? h(TasksCompactView, { model: model, h: h, variant: props.variant }) : TasksWideLayout({ model: model, h: h });
  }

  return TasksView;
};
