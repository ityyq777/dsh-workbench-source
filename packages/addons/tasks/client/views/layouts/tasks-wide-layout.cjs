var DS = require("../../../../lib/dropdown-select.cjs");
// 宽档布局：左筛选 + 列表 + 分页，保持改造前的结构与像素不变。
//
// 这里刻意只做「把模型字段绑回局部名」这一件事，渲染树与改造前逐行一致——窄屏改造
// 不该顺带改变桌面观感，否则回归核对就没有基线了。弹层统一交给 tasks-overlays。
module.exports = function createWideLayout(deps) {
  var React = deps.React;
  var h = React.createElement;
  var IT = require("../../../../lib/icon-toggle.cjs");
  var renderSelectionBar = require("../selection-bar.cjs");
  var TaskItem = deps.TaskItem;
  var PathCrumbs = deps.PathCrumbs;
  var Icon = deps.Icon;
  var renderOverlays = require("./tasks-overlays.cjs")(deps);

  return function TasksWideLayout(props) {
    var m = props.model;
    var h = props.h || React.createElement;
    var IconToggle = IT.IconToggle;
    var t = m.t, lang = m.lang, cfg = m.cfg, tree = m.tree, target = m.target, currentPath = m.currentPath, treeQuery = m.treeQuery, titleKey = m.titleKey, pageNumber = m.pageNumber, pageSize = m.pageSize, data = m.data, loading = m.loading, error = m.error, drawer = m.drawer, manager = m.manager, selectionMode = m.selectionMode, selectedIds = m.selectedIds, toast = m.toast, treeSearchRef = m.treeSearchRef, refreshTree = m.refreshTree, refreshTagNav = m.refreshTagNav, update = m.update, pickPath = m.pickPath, addNode = m.addNode, deleteTask = m.deleteTask, batchDelete = m.batchDelete, claimSelected = m.claimSelected, toggleTagId = m.toggleTagId, toggleSelect = m.toggleSelect, openSelected = m.openSelected, clearSelection = m.clearSelection, say = m.say, refreshList = m.refreshList, setPageNumber = m.setPageNumber, setPageSize = m.setPageSize, setTreeQuery = m.setTreeQuery, setDrawer = m.setDrawer, setManager = m.setManager, setSelectionMode = m.setSelectionMode, setBatchMode = m.setBatchMode, setCreateState = m.setCreateState, setTimelineTask = m.setTimelineTask, setDoneTask = m.setDoneTask, setEditTask = m.setEditTask, tables = m.tables, pageable = m.pageable, totalPages = m.totalPages, treeBody = m.treeBody, curDesc = m.curDesc, groupCount = m.groupCount, tableCount = m.tableCount, footGroupId = m.footGroupId, filterPanel = m.filterPanel;

    var listBody = loading
      ? h("div", { className: "wbt-empty" }, t.loading)
      : error
        ? h("div", { className: "wbt-err" }, t.error + error)
        : data.records.length === 0
          ? h("div", { className: "wbt-empty" }, t.empty)
          : h("div", { className: "wbt-list" }, data.records.map(function (task) {
              return h(TaskItem, {
                key: task.id, task: task, t: t, lang: lang, keyword: titleKey.trim(),
                bodyMode: cfg["ui.bodyMode"], selectionMode: selectionMode, checked: selectedIds.has(String(task.id)),
                onCheck: toggleSelect, update: update, toast: say,
                onEdit: function (x) { setEditTask(x); },
                onDone: function (x) { setDoneTask(x); },
                onRestart: function (x) { setCreateState({ source: "2", originTask: x }); },
                onTimeline: function (x) { setTimelineTask(x); },
                onDelete: deleteTask,
                onPathPick: pickPath,
                onTagPick: toggleTagId,
              });
            }));

    return h("div", { className: "wbt-root" },
      h("div", { className: "wbt-pathrow" },
        h("div", { className: "wbt-tree-slot" },
          h("button", { className: "wbt-btn", onClick: function () { setDrawer(true); refreshTree(); } }, h(Icon, { name: "tree", size: 13 }), t.tree)
        ),
        h("span", { className: "wbt-sum", role: "status", "aria-live": "polite" }, t.total + " " + data.total + " " + t.items),
        h(PathCrumbs, { path: currentPath, onPick: pickPath }),
        h("div", { className: "wbt-grow" }),
        h("button", {
          className: "wbt-btn ghost", title: t.refresh, "aria-label": t.refresh, disabled: loading,
          onClick: function () { refreshList(); refreshTagNav(); },
        }, h(Icon, { name: "refresh", size: 13 }), t.refresh),
        h("button", { className: "wbt-btn " + (selectionMode ? "primary" : "ghost"), onClick: function () {
          if (selectionMode) { setSelectionMode(false); clearSelection(); }
          else setSelectionMode(true);
        } }, h(Icon, { name: "select", size: 13 }), selectionMode ? t.cancelSelect : t.select),
        h("button", { className: "wbt-btn primary", onClick: function () {
          setCreateState({ source: "0", originTask: null, defaultTableId: target.tableId });
        } }, h(Icon, { name: "plus", size: 14 }), t.newTask)
      ),
      curDesc ? h("div", { className: "wbt-tabledesc", title: curDesc }, curDesc.length > 220 ? curDesc.slice(0, 220) + "…" : curDesc) : null,
      h("div", { className: "wbt-body" },
        filterPanel,
        h("div", { className: "wbt-content" },
          h("div", { className: "wbt-list-scroll", tabIndex: 0, role: "region", "aria-label": lang === "en" ? "Task list" : "任务列表", key: pageNumber + ":" + pageSize }, listBody),
          pageable ? h("div", { className: "wbt-pager" },
            h("button", { className: "wbt-btn ghost", disabled: pageNumber <= 1, onClick: function () { setPageNumber(Math.max(1, pageNumber - 1)); } }, h(Icon, { name: "left", size: 14 })),
            h("span", null, t.page + " " + pageNumber + " / " + totalPages),
            h(DS.Select, { className: "wbt-select", value: pageSize, onChange: function (e) { setPageSize(Number(e.target.value)); setPageNumber(1); } },
              [6, 12, 24].map(function (n) { return h("option", { key: n, value: n }, n + " / " + t.page); })),
            h("button", { className: "wbt-btn ghost", disabled: pageNumber >= totalPages, onClick: function () { setPageNumber(Math.min(totalPages, pageNumber + 1)); } }, h(Icon, { name: "right", size: 14 }))
          ) : null
        )
      ),
      selectionMode && selectedIds.size ? renderSelectionBar(h, Icon, {
        t: t, count: selectedIds.size, openSelected: openSelected, batchDelete: batchDelete, claimSelected: claimSelected, clear: clearSelection,
        batchTimeline: function () { setBatchMode("timeline"); openSelected(); },
        batchMigrate: function () { setBatchMode("migrate"); openSelected(); },
      }) : null,
      drawer ? h("div", { className: "wbt-drawer-mask", onMouseDown: function (e) { if (e.target === e.currentTarget) setDrawer(false); } },
        h("div", { className: "wbt-drawer", role: "dialog", "aria-label": t.tree },
          h("div", { className: "wbt-drawer-head" },
            h(Icon, { name: "tree", size: 15 }),
            h("div", { className: "wbt-drawer-title" },
              h("b", null, t.tree),
              h("span", { className: "wbt-drawer-meta" }, groupCount + " " + t.groups + " · " + tableCount + " " + t.tables)
            ),
            h(IT.IconToggle, {
              h: h, on: manager, icon: h(Icon, { name: "pencil", size: 14 }),
              label: t.manager, onClick: function (next) { setManager(next); },
            }),
            h("button", { className: "wbt-icon", title: t.close, "aria-label": t.close, onClick: function () { setDrawer(false); } }, h(Icon, { name: "close", size: 15 }))
          ),
          h("div", { className: "wbt-drawer-search" },
            h("input", {
              className: "wbt-input", ref: treeSearchRef, placeholder: t.treeSearch, value: treeQuery,
              onChange: function (e) { setTreeQuery(e.target.value); },
              onKeyDown: function (e) { if (e.key === "Escape") { e.stopPropagation(); setTreeQuery(""); setDrawer(false); } },
            }),
            treeQuery ? h("button", {
              className: "wbt-search-clear", title: t.clear, "aria-label": t.clear,
              onClick: function () { setTreeQuery(""); if (treeSearchRef.current) treeSearchRef.current.focus(); },
            }, h(Icon, { name: "close", size: 13 })) : null
          ),
          h("div", { className: "wbt-drawer-body" }, treeBody),
          h("div", { className: "wbt-drawer-foot" },
            h("div", { className: "wbt-drawer-acts" },
              h("button", { className: "wbt-addbtn", title: t.addGroup, onClick: function () { if (footGroupId) addNode(footGroupId, "0"); } },
                h(Icon, { name: "folderPlus", size: 13 }), t.addGroup),
              h("button", { className: "wbt-addbtn", title: t.addTable, onClick: function () { if (footGroupId) addNode(footGroupId, "1"); } },
                h(Icon, { name: "filePlus", size: 13 }), t.addTable)
            ),
            h("div", { className: "wbt-drawer-hint" }, t.treeHint)
          )
        )
      ) : null,
      renderOverlays(m)
    );
  };
};
