// 窄屏幕的公共零部件：顶栏、作用域行、chips 行。
//
// 列表屏与详情屏共用同一套顶栏语汇（返回在左、标题居中偏左、动作在右），所以它们必须
// 是同一个实现——两屏各写一份的话，返回按钮的位置会在两屏之间错开几像素，触屏上很扎眼。
"use strict";

var filters = require("../task-filter-model.cjs");
var renderFilterPanel = require("../task-filter-panel.cjs");

module.exports = function createBars(deps) {
  var React = deps.React, h = React.createElement;
  var Icon = deps.Icon, statusInfo = deps.statusInfo, cx = deps.cx;
  var SS = require("../../../../lib/scroll-strip.cjs");

  var STATUS_IDS = ["0", "2", "1", "4", "3"];

  /** 方形图标按钮：顶栏与作用域行都用它，尺寸由所在行的 CSS 覆写。 */
  function IconButton(props) {
    return h("button", {
      type: "button",
      className: "wbtc-icon" + (props.className ? " " + props.className : ""),
      title: props.label,
      "aria-label": props.label,
      "aria-pressed": props.pressed === undefined ? undefined : !!props.pressed,
      disabled: !!props.disabled,
      onClick: props.onClick,
    }, h(Icon, { name: props.name, size: props.size || 17 }), props.children || null);
  }

  /**
   * 顶栏。三种形态互斥：选择模式 > 搜索 > 普通。
   * 选择模式替换整条顶栏（而不是在旁边加一排），这样「已选 N 项」永远是屏上最强的信息。
   */
  function TopBar(props) {
    var t = props.t;
    if (props.selection) {
      var sel = props.selection;
      return h("div", { className: "wbtc-top", role: "toolbar", "aria-label": t.select },
        h(IconButton, { name: "close", label: t.cancelSelect, onClick: sel.onCancel }),
        h("div", { className: "wbtc-headtext" },
          h("div", { className: "wbtc-headtitle" }, t.selectedCount.replace("{n}", String(sel.count))),
          h("div", { className: "wbtc-headsub" }, t.all + " " + (props.total || 0))),
        h("button", { type: "button", className: "wbtc-btn", onClick: sel.onSelectAll }, t.selectAll),
        // 右侧按 §4.6 收成「全选 / 取消」两个动作：取消退出选择模式，与左侧 ✕ 等价，
        // 留两份是因为单手拿手机时拇指更常落在右边。
        h("button", { type: "button", className: "wbtc-btn", onClick: sel.onCancel }, t.cancel)
      );
    }
    if (props.searchOpen) {
      return h("div", { className: "wbtc-top" },
        h(IconButton, { name: "left", label: t.back, onClick: props.searchClose }),
        h("form", {
          className: "wbtc-search",
          onSubmit: function (e) { e.preventDefault(); props.searchSubmit(); },
        },
          h("input", {
            className: "wbtc-search-input",
            type: "search",
            inputMode: "search",
            enterKeyHint: "search",
            placeholder: t.search,
            "aria-label": t.search,
            value: props.searchValue,
            autoFocus: true,
            onChange: function (e) { props.searchInput(e.target.value); },
          }),
          h(IconButton, { name: "search", label: t.search, onClick: props.searchSubmit })
        )
      );
    }
    return h("div", { className: "wbtc-top", role: "toolbar" },
      h(IconButton, { name: "left", label: t.back, onClick: props.onBack, disabled: props.backDisabled }),
      h("button", {
        type: "button", className: "wbtc-headtext", onClick: props.onTitleClick || null,
        "aria-label": props.title + (props.sub ? " · " + props.sub : ""),
      },
        h("div", { className: "wbtc-headtitle" }, props.title),
        props.sub ? h("div", { className: "wbtc-headsub" }, props.sub) : null),
      h(IconButton, { name: "search", label: t.search, onClick: props.onSearch }),
      h(IconButton, { name: "more", label: t.more, onClick: props.onMore })
    );
  }

  /**
   * 作用域行：上级链 + 条数 + 筛选 + 目录入口。
   * 只渲染上级链——当前目录名已经占着顶栏标题位，这里再来一次就会把「条数」挤成省略号。
   */
  function ScopeRow(props) {
    var t = props.t;
    var path = (props.path || []).slice(0, -1);
    var crumb = path.length
      ? h("div", { className: "wbt-path" }, path.map(function (p, i) {
        return h(React.Fragment, { key: String(p.id) + "-" + i },
          i > 0 ? h("span", { className: "sep", children: "›" }) : null,
          h("button", {
            type: "button",
            title: p.name || p.id,
            onClick: function (e) { e.stopPropagation(); props.onPick(p, i, props.path); },
          }, (p.name || p.id)));
      }))
      : h("div", { className: "wbt-path" }, t.all);
    return h("div", { className: "wbtc-scope" },
      crumb,
      h("span", { className: "wbtc-scope-count" }, props.count + " " + t.items),
      props.onFilter
        ? h("span", { className: "wbtc-iconpos" },
          h(IconButton, { name: "filter", label: t.filter, size: 15, onClick: props.onFilter }),
          props.filterCount >= 2 ? h("span", { className: "wbtc-badge-dot", "aria-hidden": "true" }, String(props.filterCount)) : null)
        : null,
      h(IconButton, { name: "layers", label: t.catalog, size: 15, onClick: props.onCatalog })
    );
  }

  /** 状态 chips：多选语义与宽档 checkbox 完全一致，只是横着排。 */
  function StatusChips(props) {
    var t = props.t, value = props.value;
    var all = !value.statuses.length;
    return h(SS.ScrollStrip, { h: h, React: React, label: t.status },
      h("button", {
        type: "button", className: "wbtc-chip", "aria-pressed": all,
        onClick: function () { props.onChange(filters.toggle(value, "all")); },
      }, t.all),
      STATUS_IDS.map(function (id) {
        var info = statusInfo(id);
        var on = !all && filters.includes(value, id);
        return h("button", {
          key: id, type: "button", className: "wbtc-chip", "aria-pressed": on,
          "data-status": id,
          onClick: function () { props.onChange(filters.toggle(value, id)); },
        }, props.lang === "en" ? info.en : info.zh);
      })
    );
  }

  /** 快捷预设 chips：默认只占一行，点「更多」展开成两行（§4.1 的折叠形态）。 */
  function PresetChips(props) {
    var t = props.t, value = props.value;
    var active = filters.activePreset(value);
    var openS = React.useState(false), open = openS[0], setOpen = openS[1];
    var names = renderFilterPanel.presetNames(props.lang);
    return h("div", { className: "wbtc-chips wbtc-presets", "data-open": open ? "true" : "false" },
      h(SS.ScrollStrip, { h: h, React: React, label: t.filter },
        filters.presets.map(function (id) {
          var on = active === id;
          return h("button", {
            key: id, type: "button", className: "wbtc-chip is-preset", "data-preset": id,
            "aria-pressed": on,
            onClick: function () { props.onChange(on ? filters.empty() : filters.presetValue(id)); },
          }, names[id] || id);
        }),
        h("button", {
          type: "button", className: "wbtc-more", "aria-expanded": open,
          onClick: function () { setOpen(!open); },
        }, open ? t.hide : t.more, h(Icon, { name: open ? "up" : "down", size: 12 }))
      )
    );
  }

  return { IconButton: IconButton, TopBar: TopBar, ScopeRow: ScopeRow, StatusChips: StatusChips, PresetChips: PresetChips, STATUS_IDS: STATUS_IDS };
};
