// 任务行：窄档主平面的唯一「一件事」，520–759 双层列表也复用它（紧凑形态）。
//
// 一行只做三件事：勾选完成、进入详情、长按出动作，其余信息压成摘要。
// 勾选是行内直接完成（手机上的第一意图），长按才是第二入口——按 08/11 号规范，
// 触屏行内常显主操作、第二入口走 quick-menu，不做滑动手势。
"use strict";

var G = require("../../../../lib/gestures.cjs");

function createRows(deps) {
  var React = deps.React;
  var h = React.createElement;
  var Icon = deps.Icon;
  var dueText = deps.dueText;
  var pClass = deps.pClass;

  function isDone(task) {
    var status = String(task && task.status);
    return status === "1" || status === "2" || status === "3";
  }

  function tagCount(task) {
    return (task.tags && task.tags.length) || 0;
  }

  function workCount(task) {
    return (task.workspaces && task.workspaces.length) || 0;
  }

  /** 摘要：剩余天数 + 优先级 + 标签/工作区数量。数量用图标而非文字，省一列宽度。 */
  function Meta(props) {
    var task = props.task;
    var gap = props.gap;
    var cls = "wbn-due" + (gap !== null && gap < 0 ? " is-overdue" : gap === 0 ? " is-today" : "");
    return h(
      "span",
      { className: "wbn-meta" },
      h("span", { className: cls }, dueText(task, props.lang)),
      Number(task.priority) > 0 ? h("span", { className: "wbn-prio " + pClass(task.priority) }, "P" + task.priority) : null,
      tagCount(task) ? h("span", { className: "wbn-count" }, h(Icon, { name: "tag", size: 12 }), tagCount(task)) : null,
      workCount(task) ? h("span", { className: "wbn-count" }, h(Icon, { name: "layers", size: 12 }), workCount(task)) : null
    );
  }

  /**
   * 窄档行（≤519）：两行版式，标题独占一行。
   * 勾选框与正文按钮分开——勾选不能被长按菜单抢走，读屏也要能分别定位。
   */
  function NarrowRow(props) {
    var task = props.task;
    var lang = props.lang;
    var gap = props.gap;
    var lp = G.useLongPress(React, {
      onLongPress: function (point) {
        if (props.selectionMode) return;
        props.onMenu(task, point);
      },
      disabled: props.disabled,
    });
    var handlers = props.selectionMode ? {} : lp.handlers;

    function onOpen(event) {
      if (lp.consume()) return; // 长按已出菜单，抬手的那次 click 不算进入
      if (props.selectionMode) {
        props.onCheck(task);
        return;
      }
      // 只忽略「行内其它按钮」（勾选框、尾部按钮）的点击：正文本体也是 <button>，
      // 用 closest("button") 会把行点击整体吞掉（真机上表现为「点任务没反应」）。
      var inner = event && event.target && event.target.closest ? event.target.closest("button") : null;
      if (inner && inner !== event.currentTarget) return;
      props.onOpen(task);
    }

    return h(
      "div",
      {
        className: "wbn-row" + (props.checked ? " is-checked" : "") + (isDone(task) ? " is-done" : ""),
        "data-task-id": task.id,
      },
      h(
        "button",
        {
          type: "button",
          className: "wbn-check",
          role: "checkbox",
          "aria-checked": props.checked ? "true" : "false",
          "aria-label": (lang === "en" ? "Complete " : "完成 ") + (task.title || ""),
          onClick: function (event) {
            event.stopPropagation();
            props.onToggle(task);
          },
        },
        props.checked || isDone(task) ? h(Icon, { name: "check", size: 14 }) : null
      ),
      h(
        "button",
        Object.assign(
          { type: "button", className: "wbn-main", onClick: onOpen, "data-no-swipe-back": "1" },
          handlers
        ),
        h("span", { className: "wbn-title" }, task.title || (lang === "en" ? "(untitled)" : "（未命名）")),
        h(Meta, { task: task, gap: gap, lang: lang })
      ),
      h("span", { className: "wbn-tail" }, h(Icon, { name: "right", size: 14 }))
    );
  }

  /** 双层列表的行（520–759）：单行版式，分组在外层，行内只留摘要。 */
  function CompactRow(props) {
    var task = props.task;
    var gap = props.gap;
    var lp = G.useLongPress(React, {
      onLongPress: function (point) {
        if (props.selectionMode) return;
        props.onMenu(task, point);
      },
    });
    function onOpen() {
      if (lp.consume()) return;
      if (props.selectionMode) return props.onCheck(task);
      props.onOpen(task);
    }
    return h(
      "div",
      { className: "wbn-crow" + (props.checked ? " is-checked" : ""), "data-task-id": task.id },
      h(
        "button",
        {
          type: "button",
          className: "wbn-check",
          role: "checkbox",
          "aria-checked": props.checked ? "true" : "false",
          "aria-label": (props.lang === "en" ? "Complete " : "完成 ") + (task.title || ""),
          onClick: function (event) {
            event.stopPropagation();
            props.onToggle(task);
          },
        },
        props.checked || isDone(task) ? h(Icon, { name: "check", size: 14 }) : null
      ),
      h(
        "button",
        Object.assign({ type: "button", className: "wbn-main", onClick: onOpen }, lp.handlers),
        h("span", { className: "wbn-title" }, task.title || ""),
        h(Meta, { task: task, gap: gap, lang: props.lang })
      )
    );
  }


  return { NarrowRow: NarrowRow, CompactRow: CompactRow, Meta: Meta, isDone: isDone };
}

module.exports = createRows;
