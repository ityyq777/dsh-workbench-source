// 窄档容器：一个视图 = 一个面板栈 + 一叠屏（§2）。窄档的几个尺寸段共用这份屏栈与
// 面板栈实现，各档的形态差异（单列/双列/矮屏/主从分栏）由壳通过 props.options 传进来，
// 这里只按「壳已经定好的形态」摆，不再按变体 id 或宽度自己判断。
//
// 这里只做四件事：①建一次面板栈（壳重建也不重置栈，否则筛选条件会丢）；②把「屏之间的
// 导航」翻译成栈操作；③记住列表的滚动位置与被点开的卡片，返回时原样恢复；④把浮层内容
// 交给 panels.cjs。列表屏与详情屏都不碰栈，所以它们的重绘不会把用户弹回列表。
"use strict";

module.exports = function createCompactView(deps) {
  var React = deps.React;
  var h = React.createElement;
  var PS = require("../../../../lib/panel-host.cjs");
  var G = require("../../../../lib/gestures.cjs");
  var bars = require("../compact/bars.cjs")(deps);
  var panels = require("../compact/panels.cjs")(deps);
  var listScreen = require("../compact/list-screen.cjs")(deps);
  var detailScreen = require("../compact/detail-screen.cjs")(deps);
  var renderOverlays = require("./tasks-overlays.cjs")(deps);

  function CompactView(props) {
    var m = props.model;
    // 形态由壳写死：columns 决定卡片列数，dense 给矮屏收掉预设行，pane=split 走主从分栏。
    var opts = props.options || {};
    var pane = opts.pane === "split" ? "split" : "stack";
    var columns = opts.columns === 2 ? 2 : 1;
    var dense = opts.dense === true;
    // 新建/编辑/完成/重启/时间线都只是「给状态层塞一张弹层」：窄屏不用另造一套入口，
    // 这样宽窄两壳打开的是同一份弹层实现，回归只需要测一处。
    var actions = {
      newTask: function () {
        m.setCreateState({ source: "0", originTask: null, defaultTableId: m.target ? m.target.tableId : "" });
      },
      edit: function (task) { m.setEditTask(task); },
      done: function (task) { m.setDoneTask(task); },
      restart: function (task) { m.setCreateState({ source: "2", originTask: task }); },
      timeline: function (task) { m.setTimelineTask(task); },
    };
    var store = React.useMemo(function () { return PS.createStore(); }, []);
    // 面板里渲染的是「打开那一刻的 m」还是「最新的 m」是关键：store.push 的 render 闭包
    // 捕获的是 push 那一帧的模型，之后筛选/展开/搜索再变，面板内容不会跟着重渲——
    // 表现就是「点勾选没反应、点展开没反应」。用 ref 让面板每次渲染都读到最新模型。
    var modelRef = React.useRef(m);
    modelRef.current = m;
    function panelModel() { return modelRef.current; }
    var searchS = React.useState(false), searchOpen = searchS[0], setSearchOpen = searchS[1];
    // 屏栈：空栈 = 列表屏，栈顶 = 当前详情。每个元素是 { kind, id }。
    var screensS = React.useState([]), screens = screensS[0], setScreens = screensS[1];
    // 列表滚动位置与被点开的卡片 id：返回时恢复，否则详情一开一关就回到顶部。
    // 初值取状态层的模块级缓存：换档重挂后同样从离开时那一屏接着看，而不是跳回顶部。
    var scrollPos = React.useRef(m.scrollTop || 0);
    // 「还没回填滚动」的标记：列表屏看到它才恢复，翻页时不会误触发；换档重挂时同样为真。
    var needRestore = React.useRef(!!(m.scrollTop && m.scrollTop > 0));
    var focusS = React.useState(""), focusId = focusS[0], setFocusId = focusS[1];

    function topScreen() { return screens.length ? screens[screens.length - 1] : null; }

    /** 回退优先级（§7）：先关浮层，再退屏，最后才交给「上级目录」或页面导航。 */
    function goBack() {
      if (store.depth()) { store.pop(); return; }
      if (screens.length) {
        var leaving = topScreen();
        setFocusId(leaving && leaving.id ? leaving.id : "");
        needRestore.current = true;
        setScreens(screens.slice(0, -1));
        return;
      }
      var path = m.currentPath || [];
      if (path.length > 1) { m.pickPath(path[path.length - 2], path.length - 2, path); return; }
      if (props.onExit) props.onExit();
    }

    function openDetail(task, top) {
      if (typeof top === "number") scrollPos.current = top;
      setFocusId("");
      setScreens(screens.concat([{ kind: "detail", id: String(task.id) }]));
    }

    function currentTask() {
      var screen = topScreen();
      if (!screen || screen.kind !== "detail") return null;
      var records = (m.data && m.data.records) || [];
      for (var i = 0; i < records.length; i += 1) {
        if (String(records[i].id) === screen.id) return records[i];
      }
      return null;
    }

    // 同一个面板不叠第二层：顶栏按钮与作用域行按钮都能开目录/筛选，连点两下会 push 两份
    // 同 id 的 sheet，看起来像「关不掉」——面板层的 id 就是它的身份，已存在就不再入栈。
    function openPanel(spec) {
      if (store.find(spec.id)) return;
      store.push(spec);
    }

    var view = {
      searchOpen: searchOpen,
      setSearchOpen: setSearchOpen,
      scrollPos: scrollPos,
      needRestore: needRestore,
      focusId: focusId,
      openCatalog: function () {
        openPanel({
          id: "catalog",
          // 目录是「选完就走」的导航，不是来回翻的上下文：打开即占满整个视图（整屏面板），
          // 选叶子直接回到列表。底 sheet 只露一半时手机上既看不清层级、又挡住列表。
          kind: "full",
          title: m.t.catalog,
          render: function (arg) { return h(panels.CatalogBody, { m: panelModel(), close: arg.close }); },
        });
        m.refreshTree();
      },
      openFilter: function () {
        // 宽档的筛选面板是常驻侧栏，靠 panelOpen 控制展开；窄档它常开，条件才会实时生效。
        if (!m.panelOpen) m.setPanelOpen(true);
        openPanel({
          id: "filter", kind: "full", title: m.t.filter,
          render: function () { return h(panels.FilterBody, { m: panelModel() }); },
          footer: function (arg) { return h(panels.FilterFooter, { m: panelModel(), close: arg.close }); },
        });
      },
      openMore: function () {
        openPanel({
          id: "more", kind: "bottom", title: m.t.more,
          render: function (arg) { return h(panels.MoreBody, { m: panelModel(), close: arg.close, onNew: actions.newTask }); },
        });
      },
      openActions: function (task) {
        if (!task) return;
        openPanel({
          id: "actions-" + String(task.id), kind: "bottom", title: task.title,
          render: function (arg) {
            return h(panels.ActionsBody, {
              m: panelModel(), task: task, close: arg.close,
              onEdit: actions.edit, onDone: actions.done, onRestart: actions.restart,
              onTimeline: actions.timeline,
            });
          },
        });
      },
      openTimeline: function (task) {
        actions.timeline(task);
        if (store.depth()) store.closeAll();
        setScreens([]);
      },
    };

    var task = currentTask();

    // 详情屏右滑返回：只认左边缘 48px 起手，滑过 80px（或达到速度）才真的退屏，
    // 跟手位移由 gestures 封顶在容器宽的 1/3。标签条、时间线这类自己的横滑区用
    // ignoreSelector 排除，免得两个方向打架。列表屏（task 为空）不挂。
    var swipe = G.useEdgeSwipeBack(React, {
      // 主从分栏下详情常驻右栏，不存在「退屏」，右滑手势会跟滚动打架，直接不挂。
      enabled: !!task && pane !== "split",
      onBack: goBack,
      ignoreSelector: "[data-no-swipe-back],.wbtc-chips,.wbt-nav,.wbtc-scroll-x",
    });
    var swipeStyle = swipe.offset > 0 ? { transform: "translateX(" + swipe.offset + "px)" } : undefined;

    var listEl = h(listScreen.ListScreen, {
      m: m, bars: bars, view: view,
      dense: dense, columns: columns,
      onBack: goBack,
      onNew: actions.newTask,
      onDetail: openDetail,
      onEdit: actions.edit,
      onDone: actions.done,
      onRestart: actions.restart,
      onTimeline: actions.timeline,
      onSelect: function (item) {
        var next = new Set(m.selectedIds);
        next.add(String(item.id));
        m.setSelectedIds(next);
        m.setSelectionMode(true);
      },
    });
    var detailEl = task
      ? h(detailScreen.DetailScreen, {
        m: m, task: task, bars: bars, view: view,
        onBack: goBack,
        onEdit: actions.edit,
        onDone: actions.done,
        onRestart: actions.restart,
      })
      : null;
    // 主从分栏：列表常驻左栏，右栏放详情；没选任务时右栏给一句提示。
    var base = pane === "split"
      ? h("div", { className: "wbtc-split" },
        h("div", { className: "wbtc-split-list" }, listEl),
        h("div", { className: "wbtc-split-detail" }, detailEl || h("div", { className: "wbtc-split-empty" }, m.t.pickTask))
      )
      : (task ? detailEl : listEl);

    // 右滑时给容器一个明确的视觉反馈：跟手位移 + 松手回弹（CSS 里 .wbtc-swipe 带过渡，
    // 拖动中打 data-swiping 关掉过渡，否则会拖出一个 160ms 的粘滞感）。
    var screen = h("div", Object.assign({
      className: "wbtc-swipe",
      "data-swiping": swipe.offset > 0 ? "true" : undefined,
      style: swipeStyle,
    }, swipe.handlers), base);

    return h("div", { className: "wbt-root wbtc" + (pane === "split" ? " wbtc-split-root" : "") },
      h(PS.PanelHost, { h: h, React: React, store: store }, screen),
      renderOverlays(m)
    );
  }

  return CompactView;
};
