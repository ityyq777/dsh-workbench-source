"use strict";
/**
 * 宿主数据页窄档共用的零件：表卡、行卡、整行 JSON 抽屉、筛选抽屉。
 *
 * 为什么先抽零件再写壳：窄档（单列）、紧凑档（双列表卡）、平板档（表目录仍用表格）
 * 三档只是排布不同，卡里显示哪几个字段、JSON 怎么截断、筛选怎么计数必须完全一致；
 * 复制三份以后改一处口径就会让三档看到的「同一个表」长得不一样。
 *
 * 这里只做渲染，不取数、不读宽度：数据、选中表、筛选状态都在 data-page.cjs 的状态容器里，
 * 换壳不丢选中。
 */
var CL = require("../../../addons/lib/card-list.cjs");
var SP = require("../../../addons/lib/state-panel.cjs");
var SB = require("../../../addons/lib/sticky-bar.cjs");
var Clipboard = require("../../../addons/lib/clipboard.cjs");
var React = require("react");
var TitleText = require("../parts/title-text.cjs");
var refreshIcon = require("lucide-react/icons/refresh-cw").default;
var filterIcon = require("lucide-react/icons/list-filter").default;
var backIcon = require("lucide-react/icons/arrow-left").default;
var h = React.createElement;

/**
 * 数据页顶栏一行：返回首页 + 标题 + 主操作（刷新）+ 筛选计数 + ⋯；不放第二行导航。
 *
 * 窄档四槽里的 leading 是必需的：宿主页没有「返回上一层」的语义，也没有关闭工作台
 * 面板的 layout API，唯一的可退出路径就是回首页，缺了它整页进得去出不来。
 */
function dataTopBar(props) {
  var t = props.t;
  var model = props.model;
  return h("header", { className: "wbh-top" }, [
    props.onBack ? h("button", {
      key: "back",
      type: "button",
      className: "wbh-icon-btn",
      "aria-label": t("back_home"),
      title: t("back_home"),
      onClick: props.onBack,
    }, h(backIcon, { size: 16, strokeWidth: 2, "aria-hidden": "true" })) : null,
    h("div", { className: "wbh-top-text", key: "text" }, [
      h("div", { className: "wbh-top-title", key: "t" }, TitleText.pickTitle(props.title, props.lang) || t("tab_data_browse")),
      props.subtitle ? h("div", { className: "wbh-top-sub", key: "s" }, props.subtitle) : null,
    ]),
    h("div", { className: "wbh-top-actions", key: "actions" }, [
      h("button", {
        key: "refresh",
        type: "button",
        className: "wbh-icon-btn",
        "aria-label": t("host_refresh"),
        title: t("host_refresh"),
        onClick: model.reload,
      }, h(refreshIcon, { size: 16, strokeWidth: 2, "aria-hidden": "true" })),
      h("button", {
        key: "filter",
        type: "button",
        className: "wbh-chip-btn" + (model.filterCount ? " on" : ""),
        onClick: props.onFilter,
      }, [h(filterIcon, { key: "i", size: 14, strokeWidth: 2, "aria-hidden": "true" }), t("host_filter") + (model.filterCount ? " · " + model.filterCount : "")]),
      h("button", {
        key: "more",
        type: "button",
        className: "wbh-icon-btn",
        "aria-label": t("host_more"),
        onClick: props.onMore,
      }, "⋯"),
    ]),
  ]);
}


/**
 * 页签条（浏览 / 数据备份）：两个 40 高的段，贴在顶栏下面。
 *
 * 为什么由壳渲染而不是 data-pages.cjs：页头与页签原来是合并页无条件画在壳外面，
 * 窄档于是出现「壳顶栏标题 + 合并页页头 + 页签」三层，滚动时第一屏全被占满。
 * 现在合并页只留状态，页签跟谁画顶栏就由谁画。
 */
function dataTabs(props) {
  var h = props.h;
  var t = props.t;
  var tab = props.tab === "backup" ? "backup" : "data";
  var items = [
    { id: "data", label: t("tab_data_browse") },
    { id: "backup", label: t("tab_data_backup") },
  ];
  function pick(id) {
    if (typeof props.onTab === "function" && id !== tab) props.onTab(id);
  }
  return h("div", {
    className: "wbh-tabs",
    role: "tablist",
    "aria-label": t("tab_data"),
    onKeyDown: function (event) {
      var key = event && event.key;
      if (key !== "ArrowLeft" && key !== "ArrowRight") return;
      if (event.preventDefault) event.preventDefault();
      var next = tab === "data" ? "backup" : "data";
      pick(next);
      if (typeof document !== "undefined") {
        var node = document.getElementById("wb-data-tab-" + next);
        if (node && node.focus) node.focus();
      }
    },
  }, items.map(function (item) {
    var active = tab === item.id;
    return h("button", {
      key: item.id,
      type: "button",
      role: "tab",
      id: "wb-data-tab-" + item.id,
      "aria-selected": active ? "true" : "false",
      tabIndex: active ? 0 : -1,
      className: "wbh-tab" + (active ? " on" : ""),
      onClick: function () { pick(item.id); },
    }, item.label);
  }));
}

/**
 * 两个页面板：浏览面板与备份面板同时挂在树上，用 hidden 切换。
 *
 * 不切换时卸载：备份面板挂载会读一次配置中心，卸载再挂会重读，用户在备份表单里
 * 填到一半的内容也会丢（手机上还连带丢焦点）。这与合并页当初的取舍一致。
 */
function dataPanes(props) {
  var h = props.h;
  var tab = props.tab === "backup" ? "backup" : "data";
  // 面板带 id：既有测试与外部脚本按 `wb-data-panel-*` 找面板，换壳不改这层契约。
  // 类名同时保留 `wb-data-pane`（宿主样式表里有 `[hidden]{display:none}` 与 min-width:0）
  // 与 `wbh-pane`（窄档壳的纵向排版），两块面板同时留在树上用 hidden 切换。
  return [
    h("div", { key: "browse", id: "wb-data-panel-data", className: "wb-data-pane wbh-pane", role: "tabpanel", hidden: tab !== "data" }, props.browse),
    props.backup
      ? h("div", { key: "backup", id: "wb-data-panel-backup", className: "wb-data-pane wbh-pane", role: "tabpanel", hidden: tab !== "backup" }, props.backup)
      : null,
  ];
}

/** 数字一律走千分位，行数/列数在窄屏上更容易扫。 */
function countText(value) {
  if (value === null || value === undefined) return "—";
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** 表的主键列名（没有主键时退回 id，也没有就返回空串）。 */
function pkOf(columns) {
  var list = Array.isArray(columns) ? columns : [];
  for (var i = 0; i < list.length; i += 1) {
    if (list[i] && list[i].pk) return list[i].name;
  }
  for (var j = 0; j < list.length; j += 1) {
    if (list[j] && list[j].name === "id") return "id";
  }
  return "";
}

/** 行卡最多取 4 个非系统列的值；系统列/主键放在副标题里，避免卡面重复。 */
function cellsOf(columns, row) {
  var list = (Array.isArray(columns) ? columns : []).filter(function (col) {
    return col && !col.system;
  }).slice(0, 4);
  if (!list.length) list = (Array.isArray(columns) ? columns : []).slice(0, 3);
  return list.map(function (col) {
    var value = row ? row[col.name] : undefined;
    return { name: col.label || col.name, raw: value, value: inline(value) };
  });
}

/** 单行值：对象/数组给 JSON 片段，其余给字符串；空值统一显示「—」。 */
function inline(value) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "object") {
    try { return JSON.stringify(value); } catch (err) { return String(value); }
  }
  return String(value);
}

/** 整行 JSON：按 2 空格缩进，超长由抽屉自己滚动，不在这里截断字段。 */
function jsonText(row) {
  try { return JSON.stringify(row, null, 2); } catch (err) { return String(row); }
}

/** 表卡：名称 + 行数·列数 + 主键，两个动作（打开、卡片内 ⋯）。 */
/**
 * 表卡（窄/紧凑档的主平面）：**整张卡就是「打开」**，不再额外放一个「打开」文字按钮。
 *
 * 原来的卡面同时有「打开」文字钮与「⋯」两个目标，触屏上两个 32px 的小目标挨着，
 * 误触率高、卡片本身又不响应点击。现在点卡任意位置进表，只有右下「⋯」是第二个
 * 目标（40×40，且阻止冒泡），行菜单里的第一项仍是「打开」。
 *
 * 用 div + role="button" 而不是 <button>：里面要嵌 ⋯ 按钮，button 套 button 是非法结构，
 * 浏览器会把它拆开，命中区反而错位。
 */
function tableCard(props) {
  var table = props.table;
  var t = props.t;
  var columns = Array.isArray(table.columns) ? table.columns : [];
  var pk = pkOf(columns);
  var meta = countText(table.count) + " " + t("host_rows") + " · " + columns.length + " " + t("host_columns");
  return h("div", {
    className: "wbh-card wbh-table-card",
    "data-table": table.name,
    role: "button",
    tabIndex: 0,
    "aria-label": (table.label || table.name) + " · " + meta,
    onClick: function () { props.onOpen(table); },
    onKeyDown: function (event) {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      props.onOpen(table);
    },
  }, [
    h("div", { className: "wbh-card-head", key: "head" }, [
      h("div", { className: "wbh-card-title", key: "title" }, table.label || table.name),
      h("div", { className: "wbh-card-meta", key: "meta" }, meta),
    ]),
    h("div", { className: "wbh-card-sub", key: "sub" }, [
      pk ? t("host_pk") + " " + pk : t("host_no_pk"),
      table.persistence === "ephemeral" ? " · " + t("host_ephemeral") : null,
    ]),
    h("div", { className: "wbh-card-actions", key: "actions" }, [
      h("button", {
        key: "open",
        type: "button",
        className: "wbh-icon-btn",
        "aria-label": t("host_more"),
        onClick: function (event) {
          if (event && event.stopPropagation) event.stopPropagation();
          props.onMore(event, table);
        },
      }, "⋯"),
    ]),
  ]);
}

/** 行卡（D2）：主键值 + 最多 4 个字段 + 打开整行 JSON。 */
function rowCard(props) {
  var row = props.row;
  var columns = props.columns;
  var t = props.t;
  var pk = pkOf(columns);
  var title = pk && row ? inline(row[pk]) : t("host_row") + " " + (props.index + 1);
  var cells = cellsOf(columns, row).slice(0, 3);
  return h("button", {
    type: "button",
    className: "wbh-card wbh-row-card",
    onClick: function () { props.onOpen(row); },
  }, [
    h("div", { className: "wbh-card-title", key: "title" }, title),
    h("div", { className: "wbh-kv", key: "kv" }, cells.map(function (cell) {
      return h("div", { className: "wbh-kv-row", key: cell.name }, [
        h("span", { className: "wbh-kv-name", key: "n" }, cell.name),
        h("span", { className: "wbh-kv-value", key: "v", title: cell.value }, cell.value),
      ]);
    })),
  ]);
}

/** 行卡流的空态文案按表名说清楚，避免「没有数据」和「筛选掉了」混在一起。 */
function rowsEmpty(t, table) {
  return h(SP.StatePanel, {
    h: h,
    kind: "empty",
    title: t("host_rows_empty"),
    description: table ? table + " · " + t("host_rows_empty_desc") : t("host_rows_empty_desc"),
  });
}

/** 整行 JSON 抽屉：单列、可滚，底部固定「复制」「关闭」。 */
function jsonSheet(props) {
  var t = props.t;
  var text = jsonText(props.row);
  return h("div", { className: "wbh-json-sheet" }, [
    h("pre", { key: "pre", className: "wbh-json" }, text),
    h(SB.StickyBar, {
      key: "bar",
      h: h,
      React: React,
      actions: [
        {
          key: "copy",
          label: t("host_copy"),
          onClick: function () {
            Clipboard.copyText(text).then(function (ok) { props.onNote(ok ? t("host_copied") : t("host_copy_failed")); });
          },
        },
        { key: "close", label: t("host_close"), primary: true, onClick: props.onClose },
      ],
    }),
  ]);
}

/**
 * 筛选抽屉：按域分组列出表，勾选即生效；主平面只显示「筛选 · N」。
 * 用原生 checkbox 而不是自绘开关——这里允许一次勾多个，而 switch 是布尔语义。
 */
function filterSheet(props) {
  var t = props.t;
  var groups = Array.isArray(props.groups) ? props.groups : [];
  var selected = props.selected || {};
  var total = 0;
  groups.forEach(function (group) { total += (group.tables || []).length; });
  return h("div", { className: "wbh-filter-sheet" }, [
    h("div", { className: "wbh-hint", key: "hint" }, t("host_filter_hint")),
    h("div", { className: "wbh-filter-actions", key: "all" }, [
      h("button", { key: "all", type: "button", className: "wbh-btn", onClick: function () { props.onAll(true); } }, t("host_filter_all")),
      h("button", { key: "none", type: "button", className: "wbh-btn", onClick: function () { props.onAll(false); } }, t("host_filter_none")),
      h("span", { key: "count", className: "wbh-hint" }, total + " " + t("host_tables")),
    ]),
    h("div", { key: "list", className: "wbh-filter-list" }, groups.map(function (group) {
      // 组标题可能来自插件本地化对象，先落到变量再由 pickTitle 归一，避免直接把对象塞进文案。
      var groupTitle = group.title;
      return h("section", { key: group.id, className: "wbh-filter-group" }, [
        h("div", { key: "head", className: "wbh-filter-head" }, TitleText.pickTitle(groupTitle || group.id, props.lang)),
        h("div", { key: "rows" }, (group.tables || []).map(function (table) {
          var checked = selected[table.name] !== false;
          return h("label", { key: table.name, className: "wbh-filter-row" }, [
            h("input", {
              key: "box",
              type: "checkbox",
              checked: checked,
              onChange: function () { props.onToggle(table.name); },
            }),
            h("span", { key: "name" }, table.label || table.name),
            h("span", { key: "count", className: "wbh-hint" }, countText(table.count)),
          ]);
        })),
      ]);
    })),
  ]);
}

module.exports = {
  dataTopBar: dataTopBar,
  dataTabs: dataTabs,
  dataPanes: dataPanes,
  countText: countText,
  pkOf: pkOf,
  cellsOf: cellsOf,
  inline: inline,
  jsonText: jsonText,
  tableCard: tableCard,
  rowCard: rowCard,
  rowsEmpty: rowsEmpty,
  jsonSheet: jsonSheet,
  filterSheet: filterSheet,
  CardList: CL,
};
