// 任务流分段：把一页记录按「何时该做」切成四段（逾期/今天/本周/稍后）+ 已完成。
//
// 分段的依据是目标日期而不是服务端顺序——用户在手机上打开任务屏，第一个问题是
// 「今天还剩什么」，不是「最近发布了什么」。这里只有纯函数，方便单测与跨壳复用。
"use strict";

var SECTIONS = ["overdue", "today", "week", "later", "done"];

var LABELS = {
  zh: {
    overdue: "逾期", today: "今天", week: "本周", later: "稍后", done: "已完成",
    all: "全部", back: "返回", search: "搜索", filter: "筛选", tree: "目录", more: "更多",
    newTask: "新建", detail: "详情", complete: "完成", reopen: "重新开启", reschedule: "改期",
    move: "移到别的表", priority: "优先级", edit: "编辑", del: "删除", timeline: "时间线",
    workspace: "工作区", desc: "正文", review: "复核", source: "来源", subtasks: "子任务",
    next: "下一步", prev: "上一步", submit: "保存", cancel: "取消", belong: "归属",
    titleLabel: "标题", descLabel: "描述", dateLabel: "日期", difficulty: "难度", tags: "标签",
    table: "任务表", timelineLabel: "时间线", noTask: "当前范围没有任务",
    pickTask: "从左侧列表选一条任务，详情显示在这里",
    loading: "载入中…",
    retry: "重试", selectedCount: "已选", items: "条", page: "第", pageOf: "页 / 共",
    refresh: "刷新", manage: "管理", addGroup: "加组", addTable: "加表", select: "选择",
    clearDate: "清除日期", dueToday: "今天", dueTomorrow: "明天", dueWeekEnd: "本周日",
    doneToast: "已完成", movedToast: "已移动", savedToast: "已保存", noDesc: "没有填写正文",
    noReview: "还没有复核", noTimeline: "没有加入时间线", noWorkspace: "没有关联工作区",
    noSource: "没有来源信息", emptySection: "这一段没有任务", undo: "撤销", close: "关闭",
    titlePh: "要做什么", descPh: "补充说明（可选）", filterHint: "标签与难度决定列表范围",
    step1: "标题", step2: "时间与优先级", step3: "归属",
    pickTable: "选任务表", needTitle: "标题不能为空", needTable: "请选择任务表",
    moveTo: "移到", openTimeline: "打开时间线", taskId: "任务", count: "条",
  },
  en: {
    overdue: "Overdue", today: "Today", week: "This week", later: "Later", done: "Done",
    all: "All", back: "Back", search: "Search", filter: "Filter", tree: "Folders", more: "More",
    newTask: "New", detail: "Detail", complete: "Complete", reopen: "Reopen", reschedule: "Reschedule",
    move: "Move to table", priority: "Priority", edit: "Edit", del: "Delete", timeline: "Timeline",
    workspace: "Workspaces", desc: "Body", review: "Review", source: "Source", subtasks: "Subtasks",
    next: "Next", prev: "Back", submit: "Save", cancel: "Cancel", belong: "Belongs to",
    titleLabel: "Title", descLabel: "Description", dateLabel: "Date", difficulty: "Difficulty", tags: "Tags",
    table: "Table", timelineLabel: "Timeline", noTask: "No tasks in this scope",
    pickTask: "Pick a task from the list to see its details",
    loading: "Loading…",
    retry: "Retry", selectedCount: "Selected", items: "items", page: "Page", pageOf: "/",
    refresh: "Refresh", manage: "Manage", addGroup: "Add group", addTable: "Add table", select: "Select",
    clearDate: "Clear date", dueToday: "Today", dueTomorrow: "Tomorrow", dueWeekEnd: "This Sunday",
    doneToast: "Completed", movedToast: "Moved", savedToast: "Saved", noDesc: "No body text",
    noReview: "No review yet", noTimeline: "Not in a timeline", noWorkspace: "No workspace linked",
    noSource: "No source info", emptySection: "Nothing in this section", undo: "Undo", close: "Close",
    titlePh: "What to do", descPh: "Extra notes (optional)", filterHint: "Tags and difficulty scope the list",
    step1: "Title", step2: "When & priority", step3: "Belongs to",
    pickTable: "Pick a table", needTitle: "Title is required", needTable: "Pick a table",
    moveTo: "Move to", openTimeline: "Open timeline", taskId: "Task", count: "items",
  },
};

function txt(lang) {
  return LABELS[lang === "en" ? "en" : "zh"];
}

function pad(n) {
  return String(n).padStart(2, "0");
}

function todayISO() {
  var d = new Date();
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
}

function addDays(n) {
  var d = new Date();
  d.setDate(d.getDate() + Number(n || 0));
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
}

/** 目标日期与今天的差（天）；没有日期或格式不合法返回 null。 */
function dayGap(dateText) {
  if (!dateText) return null;
  var d = new Date(String(dateText) + "T00:00:00");
  if (Number.isNaN(d.getTime())) return null;
  var today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((d.getTime() - today.getTime()) / 86400000);
}

function isFinished(task) {
  var status = String(task && task.status);
  return status === "1" || status === "2" || status === "3";
}

/** 记录 → 分段 id。已完成/已关闭/已重启都进「已完成」，避免它们占着待办段。 */
function bucketOf(task) {
  if (isFinished(task)) return "done";
  var gap = dayGap(task.targetDate);
  if (gap === null) return "later";
  if (gap < 0) return "overdue";
  if (gap === 0) return "today";
  if (gap <= 7) return "week";
  return "later";
}

/** 组内顺序：未完成按目标日期近→远（无日期排最后），已完成按完成日期近→远。 */
function compareInBucket(a, b, bucket) {
  if (bucket === "done") {
    var da = String(a.doneDate || a.shutdownDate || a.targetDate || "");
    var db = String(b.doneDate || b.shutdownDate || b.targetDate || "");
    if (da !== db) return da < db ? 1 : -1;
  } else {
    var ta = String(a.targetDate || "9999-12-31");
    var tb = String(b.targetDate || "9999-12-31");
    if (ta !== tb) return ta < tb ? -1 : 1;
  }
  var pa = Number(a.priority || 0);
  var pb = Number(b.priority || 0);
  if (pa !== pb) return pb - pa;
  return String(a.id) < String(b.id) ? -1 : 1;
}

/** 一页记录 → 有内容的分段数组（空段不返回，避免段头堆在屏幕上）。 */
function bucketize(records) {
  var buckets = {};
  for (var i = 0; i < SECTIONS.length; i += 1) buckets[SECTIONS[i]] = [];
  (records || []).forEach(function (task) {
    buckets[bucketOf(task)].push(task);
  });
  var out = [];
  for (var j = 0; j < SECTIONS.length; j += 1) {
    var id = SECTIONS[j];
    var tasks = buckets[id];
    if (!tasks.length) continue;
    tasks.sort(function (a, b) { return compareInBucket(a, b, id); });
    out.push({ id: id, label: id, count: tasks.length, tasks: tasks });
  }
  return out;
}

/** 剩余天数文案：负数说逾期几天，0 说今天，正数说还有几天。 */
function dueText(task, lang) {
  var gap = dayGap(task.targetDate);
  if (!task.targetDate) return lang === "en" ? "No date" : "未定日期";
  if (gap === null) return String(task.targetDate);
  if (gap < 0) return lang === "en" ? -gap + "d late" : "逾期 " + -gap + " 天";
  if (gap === 0) return lang === "en" ? "today" : "今天";
  if (gap === 1) return lang === "en" ? "tomorrow" : "明天";
  return lang === "en" ? "in " + gap + "d" : gap + " 天后";
}

module.exports = {
  SECTIONS: SECTIONS, txt: txt, todayISO: todayISO, addDays: addDays, dayGap: dayGap,
  isFinished: isFinished, bucketOf: bucketOf, bucketize: bucketize, dueText: dueText,
};
