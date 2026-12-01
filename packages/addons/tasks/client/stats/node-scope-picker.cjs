// 统计页「任务节点」全局范围选择器：树形结构 + 可搜索 + 键盘可操作。
// 默认「全部」= 根节点，此时统计口径与旧版本完全一致（不向服务端传 nodeId）。
"use strict";
var React = require("react");
var h = React.createElement;

function walk(nodes, depth, prefix, out) {
  (nodes || []).forEach(function (n) {
    var name = String(n.name || "");
    var path = prefix.concat(name);
    var type = String(n.type) === "1" ? "1" : "0";
    out.push({ id: String(n.id), name: name, type: type, depth: depth, path: path.join(" / ") });
    if (type !== "1") walk(n.children, depth + 1, path, out);
  });
  return out;
}

function flatten(tree, allLabel) {
  return [{ id: "1", name: allLabel, type: "root", depth: 0, path: allLabel }].concat(walk(tree, 0, [], []));
}

function match(row, keyword) {
  if (!keyword) return true;
  return row.path.toLowerCase().indexOf(keyword) >= 0 || row.name.toLowerCase().indexOf(keyword) >= 0;
}

/** 搜索过滤：命中名称或完整路径，保证「搜索组名也能找到组下的表」。 */
function filterRows(rows, query) {
  var keyword = String(query || "").trim().toLowerCase();
  return (rows || []).filter(function (row) { return match(row, keyword); });
}

/** 方向键移动选中项：从当前选中/首个开始循环，返回下一个 id（无候选时返回空串）。 */
function moveActive(shown, activeId, currentId, delta) {
  if (!shown || !shown.length) return "";
  var at = -1;
  shown.forEach(function (row, i) { if (row.id === activeId) at = i; });
  if (at < 0) shown.forEach(function (row, i) { if (row.id === currentId) at = i; });
  var base = at < 0 ? (delta > 0 ? -1 : 0) : at;
  return shown[(base + delta + shown.length) % shown.length].id;
}

module.exports = function NodeScopePicker(props) {
  var labels = props.labels || {};
  var rows = React.useMemo(function () { return flatten(props.tree, labels.all || "全部"); }, [props.tree, labels.all]);
  var openPair = React.useState(false);
  var open = openPair[0], setOpen = openPair[1];
  var queryPair = React.useState("");
  var query = queryPair[0], setQuery = queryPair[1];
  var activePair = React.useState("");
  var active = activePair[0], setActive = activePair[1];
  var box = React.useRef(null), input = React.useRef(null), list = React.useRef(null), uid = React.useId();
  var current = rows.find(function (r) { return r.id === (props.value || "1"); }) || rows[0];
  var shown = filterRows(rows, query);

  function optionId(row) { return uid + "-node-" + row.id; }

  React.useEffect(function () {
    if (!open) return undefined;
    if (input.current && input.current.focus) input.current.focus();
    function onDown(e) {
      if (box.current && !box.current.contains(e.target)) { setOpen(false); setQuery(""); }
    }
    document.addEventListener("mousedown", onDown);
    return function () { document.removeEventListener("mousedown", onDown); };
  }, [open]);

  React.useEffect(function () {
    if (!open || !list.current) return;
    var id = optionId({ id: active || current.id });
    var node = list.current.ownerDocument.getElementById(id);
    if (node && node.scrollIntoView) node.scrollIntoView({ block: "nearest" });
  }, [open, active, query]);

  function pick(row) {
    setOpen(false);
    setQuery("");
    setActive("");
    if (props.onChange && row.id !== (props.value || "1")) props.onChange(row.id);
  }

  function key(e) {
    if (e.key === "Escape") { e.preventDefault(); setOpen(false); setQuery(""); return; }
    if (!open || (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Enter")) return;
    if (e.key === "Enter") {
      var hit = shown.find(function (r) { return r.id === (active || current.id); }) || shown[0];
      if (hit) { e.preventDefault(); pick(hit); }
      return;
    }
    e.preventDefault();
    var next = moveActive(shown, active, current.id, e.key === "ArrowDown" ? 1 : -1);
    if (next) setActive(next);
  }

  var trigger = h("button", {
    type: "button", className: "wbt-nsp-trigger" + (open ? " on" : ""),
    "aria-haspopup": "listbox", "aria-expanded": open,
    "aria-label": (labels.trigger || "任务节点") + "：" + current.path,
    title: current.path,
    onClick: function () { setOpen(!open); if (open) setQuery(""); },
  },
    h("span", { className: "wbt-nsp-trigger-label" }, labels.trigger || "任务节点"),
    h("span", { className: "wbt-nsp-trigger-value" }, current.name),
    h("span", { className: "wbt-nsp-caret", "aria-hidden": true }, "▾"));

  if (!open) return h("div", { className: "wbt-nsp" }, trigger);

  return h("div", { className: "wbt-nsp", ref: box, onKeyDown: key },
    trigger,
    h("div", { className: "wbt-nsp-pop" },
      h("input", {
        ref: input, className: "wbt-nsp-search", type: "text", value: query,
        placeholder: labels.search || "搜索任务组或任务表",
        "aria-label": labels.search || "搜索任务组或任务表",
        onChange: function (e) { setQuery(e.target.value); setActive(""); },
      }),
      h("div", {
        ref: list, className: "wbt-nsp-list", role: "listbox",
        "aria-label": labels.trigger || "任务节点", tabIndex: 0,
        "aria-activedescendant": shown.length ? optionId({ id: active || current.id }) : undefined,
      }, shown.map(function (row) {
        var selected = row.id === (props.value || "1");
        var isActive = row.id === (active || current.id);
        return h("div", {
          key: row.id, id: optionId(row), role: "option",
          "aria-selected": selected, title: row.path,
          className: "wbt-nsp-row" + (row.type === "1" ? " table" : "") + (row.type === "0" ? " group" : "") +
            (selected ? " on" : "") + (isActive ? " keyboard" : ""),
          style: { paddingLeft: 8 + row.depth * 14 + "px" },
          onClick: function () { pick(row); },
        },
          h("span", { className: "wbt-nsp-mark", "aria-hidden": true }, row.type === "1" ? "▤" : row.type === "0" ? "▸" : "◎"),
          h("span", { className: "wbt-nsp-name" }, row.name),
          h("span", { className: "wbt-nsp-check", "aria-hidden": true }, selected ? "✓" : ""));
      }), !shown.length ? h("div", { className: "wbt-nsp-empty", role: "status" }, labels.empty || "没有匹配的任务节点") : null)));
};
module.exports.flatten = flatten;
module.exports.filterRows = filterRows;
module.exports.moveActive = moveActive;
