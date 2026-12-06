// 窄屏列表卡片：只留「一眼判断要不要点进去」的信息。
//
// 宽档卡片把操作按钮、描述与复核全文都摊在列表里，那是给鼠标和横向空间准备的；
// 手机上一屏只够一件事，卡片再堆按钮就变成「一排按钮之间的缝隙」。所以窄档卡片：
// 标题（最多两行）+ 优先级/状态 + 少量元信息 + 标签 + 描述摘要（两行截断），
// 所有操作都进详情面板。字段不新增、不重算，仍然只读任务对象。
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

  // 描述摘要只用于列表预览：去掉 markdown 记号再截断，绝不能把它当正文渲染
  // （正文有链接、代码块与换行结构，塞进两行里只会更难读）。
  function preview(text) {
    return String(text || "")
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/[#>*`_~|-]{1,}/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  return function TaskCardCompact(props) {
    var t = props.t;
    var task = props.task;
    var st = statusInfo(task.status);
    var stName = props.lang === "en" ? st.en : st.zh;
    var openLike = String(task.status) === "0" || String(task.status) === "4";
    var myTags = Array.isArray(task.tags) ? task.tags : [];
    var shown = myTags.slice(0, 3);
    var rest = myTags.length - shown.length;

    var meta = [];
    if (task.publishDate) meta.push(h("span", { key: "p" }, t.publish + " " + task.publishDate));
    if (task.targetDate) {
      var cd = openLike ? daysBetween(task.targetDate) : null;
      meta.push(h("span", { key: "g" }, t.target + " " + task.targetDate + (cd == null ? "" : " · " + cd + "d")));
    } else if (task.doneDate) {
      meta.push(h("span", { key: "d" }, t.done + " " + task.doneDate));
    }
    if (Number(task.difficulty) > 0) {
      meta.push(h("span", { key: "s", className: "wbt-stars" }, stars(task.difficulty)));
    }
    var ws = Array.isArray(task.workspaces) && task.workspaces.length ? task.workspaces[0] : null;
    if (ws) meta.push(h("span", { key: "w", className: "wbtc-card-ws", title: ws.dir || "" }, ws.title || ws.id));

    var desc = preview(task.description);
    return h("div", { className: "wbtc-card-inner" },
      props.selectionMode
        ? h("input", {
            type: "checkbox", className: "wbt-check", checked: !!props.checked,
            onChange: function () { props.onCheck(task.id); },
            onClick: function (e) { e.stopPropagation(); },
          })
        : null,
      h("div", { className: "wbtc-card-body" },
        h("div", { className: "wbtc-card-top" },
          openLike
            ? h("span", { className: "wbt-prio " + pClass(task.priority) }, "P" + task.priority)
            : h("span", { className: "wbt-prio low" }, "—"),
          h("span", { className: "wbt-badge " + st.cls }, stName),
          h("div", { className: "wbtc-card-title" }, h(Highlight, { text: task.title, keyword: props.keyword }))
        ),
        desc ? h("div", { className: "wbtc-card-desc" }, desc) : null,
        shown.length
          ? h("div", { className: "wbt-tags wbtc-card-tags" }, shown.map(function (tag) {
              return h("span", {
                key: "tag-" + String(tag.id), className: "wbt-tag", title: tag.name,
                onClick: props.onTagPick ? function (e) { e.stopPropagation(); props.onTagPick(String(tag.id)); } : null,
              }, "#" + tag.name);
            }).concat(rest > 0 ? [h("span", { key: "more", className: "wbt-tag" }, "+" + rest)] : []))
          : null,
        meta.length ? h("div", { className: "wbtc-card-meta" }, meta) : null
      ),
      h("span", { className: "wbtc-card-go", "aria-hidden": "true" }, h(Icon, { name: "right", size: 15 }))
    );
  };
};
