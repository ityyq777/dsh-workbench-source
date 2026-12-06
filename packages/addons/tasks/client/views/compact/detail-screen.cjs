// 窄屏详情屏：从列表 push 进来的整屏，不是浮层（§4.4）。
//
// 为什么是屏而不是 sheet：sheet 天生「可拖走、可露出底下的列表」，而详情页要能被上下滚动读
// 描述，边读边看到半截列表会让人误以为还能上下滑去下一条。push 屏的返回只有一个动作，
// 语义干净，也才能把「返回后恢复滚动位置与焦点」做成确定行为。
"use strict";

var SB = require("../../../../lib/sticky-bar.cjs");

module.exports = function createDetailScreen(deps) {
  var React = deps.React, h = React.createElement;
  var Icon = deps.Icon;
  var TaskItem = deps.TaskItem;

  /** 已关闭/已完成只给「重启 + 编辑」：这两种状态下完成与关闭都没有意义（§4.4）。 */
  function openLike(task) {
    var s = String(task && task.status);
    return s === "0" || s === "4";
  }

  function DetailScreen(props) {
    var m = props.m, t = m.t, task = props.task, bars = props.bars, view = props.view;

    var primary = openLike(task)
      ? h("button", {
        type: "button", className: "wbtc-primary",
        onClick: function () { props.onDone(task); },
      }, h(Icon, { name: "check", size: 17 }), t.complete)
      : h("button", {
        type: "button", className: "wbtc-primary",
        onClick: function () { props.onRestart(task); },
      }, h(Icon, { name: "restart", size: 17 }), t.restart);

    return h("div", { className: "wbtc-screen" },
      h("div", { className: "wbtc-top", role: "toolbar" },
        h(bars.IconButton, { name: "left", label: t.back, onClick: props.onBack }),
        h("div", { className: "wbtc-headtext" },
          h("div", { className: "wbtc-headtitle" }, t.detail),
          task.path && task.path.length
            ? h("div", { className: "wbtc-headsub" }, task.path[task.path.length - 1].name || "")
            : null),
        h(bars.IconButton, { name: "more", label: t.more, onClick: function () { view.openActions(task); } })
      ),
      h("div", { className: "wbtc-detail" },
        h(TaskItem, {
          task: task,
          t: t,
          lang: m.lang,
          bodyMode: m.cfg["ui.bodyMode"],
          update: m.update,
          onEdit: function (x) { props.onEdit(x); },
          onDone: function (x) { props.onDone(x); },
          onRestart: function (x) { props.onRestart(x); },
          onTimeline: function (x) { view.openTimeline(x); },
          onDelete: null,
          onPathPick: function (p, i, arr) { m.pickPath(p, i, arr); },
          onTagPick: function (id) { m.toggleTagId(id); },
        })
      ),
      h(SB.StickyBar, { h: h, flow: "inline", label: t.detail },
        primary,
        h("button", {
          type: "button", className: "wbtc-btn",
          onClick: function () { props.onEdit(task); },
        }, h(Icon, { name: "pencil", size: 15 }), t.edit),
        openLike(task)
          ? h("button", {
            type: "button", className: "wbtc-btn",
            "aria-label": t.more,
            onClick: function () { view.openActions(task); },
          }, h(Icon, { name: "more", size: 15 }))
          : null
      )
    );
  }

  return { DetailScreen: DetailScreen, openLike: openLike };
};
