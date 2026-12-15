// 工作区筛选下拉：交互（防抖、已选置顶、滚动分页、Esc/点外关闭）全部交给 lib/search-picker.cjs，
// 这里只注入工作区的 action、字段映射、文案与「未关联工作区」这一项特例。
var React = require("react");
var h = React.createElement;
var SearchPicker = require("../../../lib/search-picker.cjs");
var PAGE_SIZE = 20;
module.exports = function WorkspaceFilter(props) {
  var api = props.api, t = props.t, Icon = props.Icon;
  var ids = (props.ids || []).map(String), noWorkspace = props.noWorkspace === true;
  var namesS = React.useState({});
  var names = namesS[0], setNames = namesS[1];
  // 服务端不返回 hasMore，用 页码 × 页长 < total 自行推导。
  var fetchPage = React.useCallback(function (keyword, pageNumber) {
    return api.call("taskWorkspaces.list", { keyword: keyword || "", pageNumber: pageNumber, pageSize: PAGE_SIZE }).then(function (res) {
      if (!res || res.ok === false) throw new Error((res && res.error) || "list failed");
      var out = res.result || {}, records = out.records || [];
      if (records.length) {
        setNames(function (prev) {
          var next = Object.assign({}, prev);
          records.forEach(function (ws) { next[String(ws.id)] = String(ws.title || ws.name || ws.id); });
          return next;
        });
      }
      return out;
    });
  }, [api]);
  var caption = t.workspaceFilter + (noWorkspace && !ids.length ? " · " + t.noWorkspace : "");
  // 直接调用共享内核（而不是 h(SearchPicker)）：把它当作自定义 hook 组合，
  // 宿主测试桩能拿到完整渲染树，行为与单独挂载一致。
  return SearchPicker({
    React: React, h: h,
    mode: "multi", selected: ids, pageSize: PAGE_SIZE, debounce: 200, reloadKey: props.reloadKey,
    fetchPage: fetchPage,
    mapPage: function (out, pageNumber) {
      var records = out.records || [], page = out.pageNumber || pageNumber, total = out.total || 0;
      return {
        rows: records.map(function (ws) {
          return { id: String(ws.id), name: String(ws.title || ws.name || ws.id), meta: String(ws.taskCount || 0) };
        }),
        total: total, page: page, hasMore: page * PAGE_SIZE < total,
      };
    },
    classes: { root: "wbt-tagfilter wbt-wsfilter", btn: "wbt-btn ghost", btnOn: "on", menu: "wbt-tagmenu wbt-wsmenu" },
    menuRole: "menu", stopPropagation: true,
    label: caption, title: t.allWorkspaces,
    icon: Icon ? h(Icon, { name: "folder", size: 13 }) : null,
    caret: Icon ? h(Icon, { name: "down", size: 12 }) : "▾",
    texts: {
      all: t.allWorkspaces, selected: t.workspaceSelected, clear: t.clear,
      searchPlaceholder: t.workspaceSearchPlaceholder, empty: t.noWorkspaces, noMatch: t.workspaceNoMatch,
      loading: t.loadingMore, noMore: t.noMore,
    },
    onChange: function (next) {
      // SearchPicker 回传完整已选数组，这里按差量还原成逐项回调，父级模型不变。
      var added = next.filter(function (id) { return ids.indexOf(id) < 0; });
      var removed = ids.filter(function (id) { return next.indexOf(id) < 0; });
      added.concat(removed).forEach(function (id) { props.onToggle(id); });
    },
    onClear: function () { props.onClear(); },
    nameOf: function (id) { return names[String(id)] || String(id); },
    renderSelected: function (ctx) {
      if (!ctx.ids.length) return null;
      return h("div", { className: "wbt-tagsel" },
        h("div", { className: "wbt-tagsel-list" }, ctx.ids.map(function (id) {
          return h("button", { key: id, type: "button", className: "wbt-tagselitem", title: t.workspaceRemove, onClick: function () { props.onToggle(id); } },
            h("span", { className: "wbt-tagnm" }, names[String(id)] || id), h("span", { className: "wbt-tagx" }, "×"));
        })));
    },
    footer: h("label", { className: "wbt-tagopt wbt-wsnone" },
      h("input", { type: "checkbox", checked: noWorkspace, onChange: function () { props.onToggleNoWorkspace(); } }),
      h("span", { className: "wbt-tagnm" }, t.noWorkspace)),
  })
};
