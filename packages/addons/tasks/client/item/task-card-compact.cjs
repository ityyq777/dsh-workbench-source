// 窄屏列表卡片：只留「一眼判断要不要点进去」的四类信息。
//
// 宽档卡片把操作按钮、描述与复核全文都摊在列表里，那是给鼠标和横向空间准备的；
// 手机上一屏只够一件事，卡片再堆按钮就变成「一排按钮之间的缝隙」。所以窄档卡片固定四行：
// 优先级 + 状态 + 标题（两行截断）／标签／目标日期与「还剩 N 天」+ 难度与发布时间。
// 描述与复核不进卡片——它们是详情屏的内容，卡内塞摘要只会把一屏能看的任务数压到 1.5 条。
// 字段不新增、不重算，仍然只读任务对象。
"use strict";
module.exports = function createTaskCardCompact(deps) {
  var React = deps.React;
  var h = React.createElement;
  var Highlight = require("../ui/highlight.cjs")(React);
  var statusInfo = deps.statusInfo;
  var stars = deps.stars;
  var pClass = deps.pClass;
  var daysBetween = deps.daysBetween;
  var Icon = deps.Icon;

  // 目标日期只留月-日：卡片里没有年份的位置，跨年靠 title 兜住完整日期。
  function shortDate(text) {
    var v = String(text || "");
    return /^\d{4}-\d{2}-\d{2}$/.test(v) ? v.slice(5) : v;
  }

  /** 卡片左下角：目标日期 + 还剩几天；已关闭/已完成只显示日期，逾期直接标红。 */
  function dueOf(task, t) {
    if (!task.targetDate) return { text: "", over: false };
    var label = t.target + " " + shortDate(task.targetDate);
    var openLike = String(task.status) === "0" || String(task.status) === "4";
    if (!openLike) return { text: label, over: false };
    var days = daysBetween(task.targetDate);
    if (days === null || days === undefined) return { text: label, over: false };
    if (days < 0) return { text: label + " · " + t.overdue.replace("{n}", String(-days)), over: true };
    // 0 天说「还剩 0 天」是机器的说法：今天到期、明天到期才是人一眼能判断的时间点。
    if (days === 0) return { text: label + " · " + t.dueToday, over: true };
    if (days === 1) return { text: label + " · " + t.dueTomorrow, over: false };
    return { text: label + " · " + t.daysLeft.replace("{n}", String(days)), over: false };
  }

  function TaskCardCompact(props) {
    var t = props.t;
    var task = props.task;
    var st = statusInfo(task.status);
    var stName = props.lang === "en" ? st.en : st.zh;
    var openLike = String(task.status) === "0" || String(task.status) === "4";
    var tags = (task.tags || []).slice(0, 3);
    var rest = (task.tags || []).length - tags.length;
    var due = dueOf(task, t);
    // 点击与长按由 card-list 的 CardRow 统一接管（它带 500ms 长按与「长按后吞掉这次 click」），
    // 卡片自己只负责画内容；键盘 Enter 另给一条通路，否则 div 卡片没法用 Tab 打开。
    return h("div", {
      className: "wbtc-card",
      role: "button",
      tabIndex: props.selectionMode ? -1 : 0,
      "aria-selected": props.selectionMode ? !!props.checked : undefined,
      "data-task-id": String(task.id),
      onKeyDown: function (e) {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        if (props.onKeyboardOpen) props.onKeyboardOpen(task);
      },
    },
      props.selectionMode
        ? h("input", {
          type: "checkbox",
          className: "wbtc-check",
          checked: !!props.checked,
          "aria-label": task.title,
          onChange: function (e) { e.stopPropagation(); props.onCheck(task); },
          onClick: function (e) { e.stopPropagation(); },
        })
        : null,
      h("div", { className: "wbtc-card-inner" },
        h("div", { className: "wbtc-card-body" },
          h("div", { className: "wbtc-card-top" },
            h("span", { className: "wbt-prio " + (openLike ? pClass(task.priority) : "low") },
              openLike ? "P" + task.priority : "—"),
            h("span", { className: "wbt-badge " + st.cls }, stName),
            h("div", { className: "wbtc-card-title" }, h(Highlight, { text: task.title, keyword: props.keyword }))),
          tags.length
            ? h("div", { className: "wbtc-card-tags" }, tags.map(function (tag) {
              return h("span", { key: String(tag.id), className: "wbt-tag", title: tag.name }, "#" + tag.name);
            }).concat(rest > 0 ? [h("span", { key: "rest", className: "wbt-tag" }, "+" + rest)] : []))
            : null,
          (due.text || Number(task.difficulty) > 0 || task.publishDate)
            ? h("div", { className: "wbtc-card-foot" },
              due.text ? h("span", { className: "wbtc-card-due" + (due.over ? " is-over" : "") }, due.text) : null,
              h("span", { className: "wbtc-card-right" },
                Number(task.difficulty) > 0
                  ? h("span", {
                    className: "wbtc-card-stars",
                    title: t.difficulty + " " + Number(task.difficulty).toFixed(1),
                    "aria-label": t.difficulty + " " + Number(task.difficulty).toFixed(1),
                  }, stars(task.difficulty))
                  : null,
                task.publishDate ? h("span", { className: "wbtc-card-pub" }, shortDate(task.publishDate)) : null))
            : null)
      ),
      props.selectionMode ? null : h("span", { className: "wbtc-card-go", "aria-hidden": "true" },
        h(Icon, { name: "right", size: 15 }))
    );
  }

  return TaskCardCompact;
};
