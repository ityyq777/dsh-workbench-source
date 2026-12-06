// 窄档布局：一屏一件事 + 面板栈。
//
// 窄屏不再是「把三栏压成一栏」：列表仍是唯一的常驻屏，目录/筛选/详情都进面板栈——
// 面板有滚动锁、Esc、焦点归还和返回顺序，靠共享件 panel-host 统一实现，插件只填内容。
// 状态全部来自 tasks-state 的模型，这里不取数、不写请求。
module.exports = function createCompactView(deps) {
  var React = deps.React;
  var h = React.createElement;
  var PS = require("../../../../lib/panel-host.cjs");
  var CL = require("../../../../lib/card-list.cjs");
  var SB = require("../../../../lib/sticky-bar.cjs");
  var TaskItem = deps.TaskItem;
  // 列表用窄屏卡片（信息密度低、操作全在详情里），详情面板仍用完整 TaskItem。
  var TaskCardCompact = require("../../item/task-card-compact.cjs")(deps);
  var Icon = deps.Icon;
  var renderOverlays = require("./tasks-overlays.cjs")(deps);

  function CompactView(props) {
    var m = props.model;
    var t = m.t;
    var store = React.useMemo(function () { return PS.createStore(); }, []);
    function cardProps(task) {
      return {
        key: task.id, task: task, t: t, lang: m.lang, keyword: m.titleKey.trim(),
        bodyMode: m.cfg["ui.bodyMode"], selectionMode: m.selectionMode,
        checked: m.selectedIds.has(String(task.id)), onCheck: m.toggleSelect,
        update: m.update, toast: m.say,
        onEdit: function (x) { m.setEditTask(x); },
        onDone: function (x) { m.setDoneTask(x); },
        onRestart: function (x) { m.setCreateState({ source: "2", originTask: x }); },
        onTimeline: function (x) { m.setTimelineTask(x); },
        onDelete: m.deleteTask,
        onPathPick: m.pickPath,
        onTagPick: m.toggleTagId,
      };
    }

    function openTree() {
      store.push({
        id: "tree", kind: "bottom", title: t.tree, render: function (panel) {
          return h("div", { className: "wbtc-sheet" },
            h("div", { className: "wbt-drawer-search" },
              h("input", {
                className: "wbt-input", ref: m.treeSearchRef, placeholder: t.treeSearch, value: m.treeQuery,
                onChange: function (e) { m.setTreeQuery(e.target.value); },
              }),
              m.treeQuery ? h("button", {
                className: "wbt-search-clear", title: t.clear, "aria-label": t.clear,
                onClick: function () { m.setTreeQuery(""); },
              }, h(Icon, { name: "close", size: 13 })) : null
            ),
            h("div", { className: "wbtc-sheet" }, m.treeBody),
            h("div", { className: "wbtc-foot-acts" },
              h("button", { className: "wbt-addbtn", onClick: function () { if (m.footGroupId) m.addNode(m.footGroupId, "0"); } },
                h(Icon, { name: "folderPlus", size: 13 }), t.addGroup),
              h("button", { className: "wbt-addbtn", onClick: function () { if (m.footGroupId) m.addNode(m.footGroupId, "1"); } },
                h(Icon, { name: "filePlus", size: 13 }), t.addTable),
              h("button", { className: "wbt-addbtn", onClick: function () { m.setManager(!m.manager); } },
                h(Icon, { name: "pencil", size: 13 }), t.manager),
              h("button", { className: "wbt-addbtn", onClick: panel.close }, t.close)
            )
          );
        },
      });
    }

    function openFilter() {
      store.push({ id: "filter", kind: "bottom", title: t.filter, render: function () { return h("div", { className: "wbtc-sheet" }, m.filterPanel); } });
    }

    /**
     * 长按快捷菜单：不用右键菜单（触屏没有右键），也不把动作塞进卡片（窄屏会变成按钮缝隙）。
     * 动作与详情面板里的按钮同源，都是模型已有的方法。
     */
    function openActions(task) {
      var active = task.status === 0 || task.status === 4;
      var actions = [
        { key: "edit", label: t.edit, run: function () { m.setEditTask(task); } },
        active ? { key: "done", label: t.complete, run: function () { m.setDoneTask(task); } } : null,
        { key: "timeline", label: t.timeline, run: function () { m.setTimelineTask(task); } },
        { key: "select", label: t.select, run: function () { m.setSelectionMode(true); m.toggleSelect(task); } },
        { key: "del", label: t.del, run: function () { m.deleteTask(task); }, danger: true },
      ].filter(Boolean);
      store.push({
        id: "actions-" + task.id, kind: "bottom", title: task.title || t.editTitle,
        render: function (panel) {
          return h("div", { className: "wbtc-actions" }, actions.map(function (item) {
            return h("button", {
              key: item.key,
              className: "wbt-btn" + (item.danger ? " danger" : ""),
              onClick: function () { panel.close(); item.run(); },
            }, item.label);
          }));
        },
      });
    }

    function openDetail(task) {
      store.push({
        id: "detail-" + task.id, kind: "full", title: t.detail,
        render: function () { return h("div", { className: "wbtc-detail" }, h(TaskItem, cardProps(task))); },
      });
    }

    var filtered = !!(m.filterValue && JSON.stringify(m.filterValue) !== JSON.stringify(require("../task-filter-model.cjs").empty())) || m.difficultyMissing;

    var head = h("div", { className: "wbtc-head" },
      h("button", { className: "wbt-btn ghost", title: t.tree, "aria-label": t.tree, onClick: function () { openTree(); m.refreshTree(); } },
        h(Icon, { name: "tree", size: 16 })),
      h("div", { className: "wbtc-crumbs" }, h(deps.PathCrumbs, { path: m.currentPath, onPick: m.pickPath })),
      h("span", { className: "wbtc-sum", role: "status" }, String(m.data.total)),
      h("button", {
        className: "wbt-btn ghost", title: t.filter, "aria-label": t.filter, style: { position: "relative" }, onClick: openFilter,
      }, h(Icon, { name: "filter", size: 16 }), filtered ? h("span", { className: "wbtc-filter-dot" }) : null),
      h("button", {
        className: "wbt-btn ghost", title: t.refresh, "aria-label": t.refresh, disabled: m.loading,
        onClick: function () { m.refreshList(); m.refreshTagNav(); },
      }, h(Icon, { name: "refresh", size: 16 }))
    );

    var list = h(CL.PullRefresh, {
      h: h, React: React,
      // 下拉刷新同时刷列表与标签导航：窄屏没有刷新按钮的位置感，手势就是主入口。
      onRefresh: function () { m.refreshList(); m.refreshTagNav(); },
      refreshingLabel: t.refreshing, releaseLabel: t.releaseRefresh,
    }, h(CL.CardList, {
      h: h, React: React, items: m.data.records || [], loading: m.loading, error: m.error, onRetry: m.refreshList,
      empty: t.empty, keyOf: function (task) { return task.id; },
      onItemClick: function (task, event) {
        if (event && event.target && event.target.closest && event.target.closest("input,button,select,.wbt-tag")) return;
        openDetail(task);
      },
      onItemLongPress: function (task) { openActions(task); },
      renderItem: function (task) {
        // 列表里只放摘要卡片：操作按钮一律进详情面板或长按菜单，窄屏才不会变成「按钮之间的缝隙」。
        return h("div", { className: "wbtc-card" }, h(TaskCardCompact, cardProps(task)));
      },
    }));

    var sticky = m.selectionMode
      ? h(SB.StickyBar, {
          h: h, tone: "accent",
          children: [
            h("span", { key: "n", className: "wbtc-sum" }, t.selected + " " + m.selectedIds.size),
            h("button", {
              key: "all", className: "wbt-btn ghost",
              onClick: function () { m.setSelectedIds(new Set((m.data.records || []).map(function (x) { return String(x.id); }))); },
            }, t.selectAll),
            h("button", { key: "batch", className: "wbt-btn", onClick: function () { m.setBatchMode("timeline"); m.setSelectedOpen(true); } }, t.batchTimeline),
            h("button", { key: "del", className: "wbt-btn danger", onClick: m.batchDelete }, t.del),
            h("button", { key: "clear", className: "wbt-btn ghost", onClick: m.clearSelection }, t.clear),
            h("button", {
              key: "off", className: "wbt-btn ghost",
              onClick: function () { m.setSelectionMode(false); m.clearSelection(); },
            }, t.cancelSelect),
          ],
        })
      : h(SB.StickyBar, {
          h: h,
          children: [
            h("button", {
              key: "new", className: "wbt-btn primary",
              onClick: function () { m.setCreateState({ source: "0", originTask: null, defaultTableId: m.target.tableId }); },
            }, h(Icon, { name: "plus", size: 15 }), t.newTask),
            m.pageable ? h("div", { key: "pager", className: "wbtc-foot-acts" },
              h("button", { className: "wbt-btn ghost", disabled: m.pageNumber <= 1, onClick: function () { m.setPageNumber(Math.max(1, m.pageNumber - 1)); } }, h(Icon, { name: "left", size: 14 })),
              h("span", { className: "wbtc-pagerinfo" }, m.pageNumber + " / " + m.totalPages),
              h("button", { className: "wbt-btn ghost", disabled: m.pageNumber >= m.totalPages, onClick: function () { m.setPageNumber(Math.min(m.totalPages, m.pageNumber + 1)); } }, h(Icon, { name: "right", size: 14 }))
            ) : null,
            h("button", {
              key: "sel", className: "wbt-btn ghost", title: t.select, "aria-label": t.select,
              onClick: function () { m.setSelectionMode(true); },
            }, h(Icon, { name: "select", size: 15 })),
          ],
        });

    return h("div", { className: "wbt-root wbtc" },
      h(PS.PanelHost, { h: h, React: React, store: store },
        h("div", { className: "wbtc-screen" }, head, m.curDesc ? h("div", { className: "wbtc-desc" }, m.curDesc) : null, list, sticky)),
      renderOverlays(m)
    );
  }

  return CompactView;
};
