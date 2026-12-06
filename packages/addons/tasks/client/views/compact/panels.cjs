// 窄屏的各种浮层：目录面板、筛选面板、更多菜单、长按动作菜单。
//
// 统一约定（§4.2/§4.3/§4.6）：目录走可拖高的底 sheet，筛选走整屏 sheet（条件多、要滚），
// 菜单走底 sheet 的一列整行按钮。删除一律在面板内做二次确认，不用 window.confirm——
// 系统弹窗在窄屏会压住底条，还会把「取消」和「确认」左右调换。
"use strict";

var filters = require("../task-filter-model.cjs");

module.exports = function createPanels(deps) {
  var React = deps.React, h = React.createElement;
  var Icon = deps.Icon;
  var SB = require("../../../../lib/sticky-bar.cjs");

  /** 一行整行按钮：动作菜单与更多菜单共用，触屏目标高度 ≥40px。 */
  function MenuRow(props) {
    return h("button", {
      type: "button",
      className: "wbtc-btn" + (props.danger ? " is-danger" : ""),
      onClick: props.onClick,
      "data-action": props.action,
    }, props.icon ? h(Icon, { name: props.icon, size: 15 }) : null, props.children);
  }

  /**
   * 目录面板：叶子点了就关（选完目录要立刻看见结果），目录节点点了只展开——
   * 展开是「浏览」，跳转是「决定」，两者用同一个点击会让人误以为已经切走了（§4.2）。
   *
   * 这里不再复用宽档的树：宽档那棵树 248px 侧栏里的行高、hover 才出现的改名/删除、
   * 拖拽落点都是鼠标语汇，塞进手机的底 sheet 会变成「看得见、点不准、点完没反应」。
   * 窄屏这版只保留触屏需要的东西——展开箭头、图标、名字、条数、当前项圆点。
   */
  function CatalogBody(props) {
    var m = props.m, t = m.t;
    var query = String(m.treeQuery || "").trim().toLowerCase();
    var expanded = m.expanded || new Set();
    var tree = Array.isArray(m.tree) ? m.tree : [];
    var currentTable = String((m.target && m.target.tableId) || "");
    var currentGroup = String((m.target && m.target.groupId) || "");

    function isTable(node) { return String(node.type) === "1"; }
    function isCurrent(node) {
      return isTable(node) ? String(node.id) === currentTable : (!currentTable && String(node.id) === currentGroup);
    }
    function countOf(node) {
      return !isTable(node) && node.children && node.children.length ? node.children.length : 0;
    }

    // 打开面板时把「当前目录的祖先链」摊开：否则用户点了客户、再进目录面板，
    // 看到的是收起的整棵树，还得自己一层层点回去（§4.2 的「保持展开便于继续导航」）。
    function trailOf(nodes, id, trail) {
      for (var i = 0; i < (nodes || []).length; i += 1) {
        var node = nodes[i];
        var next = trail.concat([String(node.id)]);
        if (String(node.id) === id) return next;
        var hit = node.children ? trailOf(node.children, id, next) : null;
        if (hit) return hit;
      }
      return null;
    }
    var currentId = currentTable || currentGroup;
    React.useEffect(function () {
      if (!currentId || !m.expandIds) return;
      var trail = trailOf(tree, currentId, []);
      if (trail && trail.length > 1) m.expandIds(trail.slice(0, -1));
    }, [currentId, tree.length]);

    // 搜索时把整棵树摊平（命中就显示，不管祖先展开没展开），否则只走已展开的分支。
    var rows = [];
    function walk(nodes, depth) {
      (nodes || []).forEach(function (node) {
        var name = String(node.name || "");
        var hit = !query || name.toLowerCase().indexOf(query) >= 0;
        if (hit) rows.push({ node: node, depth: depth });
        var open = query ? true : expanded.has(String(node.id));
        if (!isTable(node) && open && node.children && node.children.length) walk(node.children, depth + 1);
      });
    }
    walk(tree, 0);

    function pick(node) {
      var id = String(node.id);
      if (!isTable(node)) {
        // 目录节点：切到它并把它的子层展开，但不关面板——「浏览」还在继续，
        // 用户通常要再往下点一层才会离开（§4.2「只展开不关」）。
        if (m.pickNode) m.pickNode(node);
        if (m.toggleExpanded && !expanded.has(id)) m.toggleExpanded(id);
        return;
      }
      if (m.pickNode) m.pickNode(node);
      props.close();
    }

    return h("div", { className: "wbtc-sheet is-catalog" },
      h("form", {
        className: "wbtc-tree-search",
        onSubmit: function (e) { e.preventDefault(); },
      },
        h("input", {
          className: "wbt-input",
          // 面板打开时焦点落在搜索框：手机上「找目录」几乎总是从输入开始（§4.2）。
          "data-autofocus": true,
          ref: m.treeSearchRef,
          type: "search",
          placeholder: t.treeSearch,
          "aria-label": t.treeSearch,
          value: m.treeQuery,
          onChange: function (e) { m.setTreeQuery(e.target.value); },
        })
      ),
      h("div", { className: "wbtc-tree", role: "tree", "aria-label": t.tree },
        rows.length ? rows.map(function (row) {
          var node = row.node, leaf = isTable(node), kids = countOf(node);
          var open = query ? true : expanded.has(String(node.id));
          var cur = isCurrent(node);
          return h("div", {
            key: String(node.id),
            className: "wbtc-node" + (leaf ? " is-leaf" : "") + (cur ? " is-current" : ""),
            role: "treeitem",
            "aria-selected": cur,
            "aria-expanded": leaf ? undefined : !!open,
            "data-node-id": String(node.id),
            style: { paddingLeft: (6 + row.depth * 16) + "px" },
          },
            leaf ? h("span", { className: "wbtc-node-chev", "aria-hidden": true }) : h("button", {
              type: "button",
              className: "wbtc-node-chev",
              "aria-label": open ? t.hide : t.appear,
              onClick: function () { if (m.toggleExpanded) m.toggleExpanded(String(node.id)); },
            }, h(Icon, { name: open ? "down" : "right", size: 14 })),
            h("button", {
              type: "button",
              className: "wbtc-node-main",
              onClick: function () { pick(node); },
            },
              h(Icon, { name: leaf ? "table" : "folder", size: 14 }),
              h("span", { className: "wbtc-node-name" }, String(node.name || "")),
              kids ? h("span", { className: "wbtc-node-count" }, String(kids)) : null
            ),
            cur ? h("span", { className: "wbtc-node-dot", "aria-hidden": true }) : null
          );
        }) : h("div", { className: "wbtc-empty", role: "status" }, h("div", { className: "wbtc-empty-title" }, t.treeNoMatch))
      ),
      h("div", { className: "wbtc-tree-adds" },
        h(MenuRow, { icon: "folderPlus", action: "add-group", onClick: function () { m.setManager("add-group"); props.close(); } }, t.addGroup),
        h(MenuRow, { icon: "filePlus", action: "add-table", onClick: function () { m.setManager("add-table"); props.close(); } }, t.addTable),
        h(MenuRow, { icon: "settings", action: "manager", onClick: function () { m.setManager(true); props.close(); } }, t.manager)
      )
    );
  }

  /** 筛选面板：条件改动立刻生效（面板不拦截），底条只报「显示 N 条结果」。 */
  /**
   * 筛选面板拆成「滚动区 + 面板底条」两段：底条挂在 `panel.footer` 上，只随面板固定，
   * 不随分组列表滚走（§4.3 的「显示 N 条结果」必须一直可见）。
   */
  function FilterBody(props) {
    var m = props.m;
    return h("div", { className: "wbtc-sheet" }, m.filterPanel);
  }

  function FilterFooter(props) {
    var m = props.m, t = m.t;
    var total = m.data && typeof m.data.total === "number" ? m.data.total : 0;
    return h(SB.StickyBar, { h: h, flow: "inline", label: t.filter },
      m.filterHint ? h("div", { className: "wbbar-note", role: "status" }, m.filterHint) : null,
      h("button", {
        type: "button", className: "wbtc-primary",
        onClick: function () { props.close(); },
      }, h(Icon, { name: "filter", size: 16 }), t.results.replace("{n}", String(total))),
      h("button", {
        type: "button", className: "wbtc-btn",
        onClick: function () { m.setFilterValue(filters.empty()); m.setFilterTagIds([]); m.setDifficultyMissing(false); m.setPageNumber(1); },
      }, t.reset)
    );
  }

  /** 动作菜单：长按卡片、详情屏「更多」、以及选择模式底条的「更多」都开这一个。 */
  function ActionsBody(props) {
    var m = props.m, t = m.t, task = props.task;
    var confirmS = React.useState(""), confirm = confirmS[0], setConfirm = confirmS[1];
    var openLike = String(task.status) === "0" || String(task.status) === "4";

    if (confirm === "delete") {
      return h("div", { className: "wbtc-sheet" },
        h("div", { className: "wbtc-note", role: "alert" }, t.deleteTaskConfirm),
        h(MenuRow, {
          danger: true, action: "delete-confirm",
          onClick: function () { m.deleteTask(task); props.close(); },
        }, h(Icon, { name: "trash", size: 15 }), t.del + " · " + task.title),
        h(MenuRow, { action: "delete-cancel", onClick: function () { setConfirm(""); } }, t.cancel)
      );
    }

    return h("div", { className: "wbtc-sheet" },
      h(MenuRow, { icon: "pencil", action: "edit", onClick: function () { props.onEdit(task); props.close(); } }, t.edit),
      openLike
        ? h(MenuRow, { icon: "check", action: "done", onClick: function () { props.onDone(task); props.close(); } }, t.complete)
        : h(MenuRow, { icon: "restart", action: "restart", onClick: function () { props.onRestart(task); props.close(); } }, t.restart),
      openLike
        ? h(MenuRow, { icon: "stop", action: "shutdown", onClick: function () { m.update(task, { type: "STATUS", status: "1", date: new Date().toISOString().slice(0, 10) }); props.close(); } }, t.shutdownOp)
        : null,
      h(MenuRow, { icon: "timeline", action: "timeline", onClick: function () { props.onTimeline(task); props.close(); } }, t.timeline),
      h(MenuRow, {
        icon: "select", action: "select",
        onClick: function () { m.setSelectionMode(true); m.toggleSelect(task.id); props.close(); },
      }, t.select),
      h(MenuRow, { danger: true, icon: "trash", action: "delete", onClick: function () { setConfirm("delete"); } }, t.del)
    );
  }

  /** 顶栏「更多」：把宽档 6 个动作收进一个底 sheet，顺序按使用频率排。 */
  function MoreBody(props) {
    var m = props.m, t = m.t;
    function run(fn) { fn(); props.close(); }
    return h("div", { className: "wbtc-sheet" },
      h(MenuRow, { icon: "plus", action: "new", onClick: function () { run(props.onNew); } }, t.newTask),
      h(MenuRow, { icon: "folderPlus", action: "add-group", onClick: function () { run(function () { m.setManager("add-group"); }); } }, t.addGroup),
      h(MenuRow, { icon: "filePlus", action: "add-table", onClick: function () { run(function () { m.setManager("add-table"); }); } }, t.addTable),
      h(MenuRow, { icon: "settings", action: "manager", onClick: function () { run(function () { m.setManager(true); }); } }, t.manager),
      h(MenuRow, { icon: "refresh", action: "refresh", onClick: function () { run(m.refreshList); } }, t.refresh),
      h(MenuRow, {
        icon: "select", action: "select",
        onClick: function () { run(function () { m.setSelectionMode(true); }); },
      }, t.select)
    );
  }

  return {
    MenuRow: MenuRow,
    CatalogBody: CatalogBody,
    FilterBody: FilterBody,
    FilterFooter: FilterFooter,
    ActionsBody: ActionsBody,
    MoreBody: MoreBody,
  };
};
