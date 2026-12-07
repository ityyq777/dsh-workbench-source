// 由 scripts/build-addon-clients.mjs 生成；请修改对应 client/client.src.cjs 后重新构建。
window.__ModuleLoader__ = window.__ModuleLoader__ || { modules: {}, load: function (m) { this.modules[m.id] = m.factory; } };
window.__ModuleLoader__.load({
  id: "dsh-workbench-tasks",
  factory: function (require) {
    var module = { exports: {} };
    var exports = module.exports;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// packages/addons/tasks/shared/tree/limits.cjs
var require_limits = __commonJS({
  "packages/addons/tasks/shared/tree/limits.cjs"(exports2, module2) {
    "use strict";
    module2.exports = Object.freeze({ NAME_MAX: 40, PATH_MAX: 32, PATH_LEN_MAX: 2048 });
  }
});

// packages/addons/lib/filter-checklist.cjs
var require_filter_checklist = __commonJS({
  "packages/addons/lib/filter-checklist.cjs"(exports2, module2) {
    "use strict";
    var React = require("react");
    var h = React.createElement;
    var NEAR = 24;
    function nearBottom(el, threshold) {
      if (!el) return false;
      var gap = Number(threshold);
      if (!isFinite(gap) || gap < 0) gap = NEAR;
      return el.scrollTop + el.clientHeight >= el.scrollHeight - gap;
    }
    function FilterChecklist(props) {
      var items = props.items || [];
      var selected = props.selected || [];
      var disabled = props.disabled === true;
      var loading = props.loading === true;
      var hasMore = props.hasMore === true;
      var query = props.query || "";
      var total = typeof props.total === "number" ? props.total : items.length;
      var title = props.title || "\u5168\u90E8";
      var selectedText = props.selectedText || "\u5DF2\u9009";
      var clearText = props.clearText || "\u6E05\u7A7A";
      var searchPlaceholder = props.searchPlaceholder || "\u641C\u7D22";
      var emptyText = props.emptyText || "\u6682\u65E0\u6570\u636E";
      var noMatchText = props.noMatchText || "\u6CA1\u6709\u5339\u914D\u9879";
      var loadingText = props.loadingText || "\u52A0\u8F7D\u4E2D\u2026";
      var noMoreText = typeof props.noMoreText === "string" ? props.noMoreText : "\u6CA1\u6709\u66F4\u591A";
      var onToggle = props.onToggle || function() {
      };
      var onQuery = props.onQuery || function() {
      };
      var onLoadMore = props.onLoadMore;
      var onClear = props.onClear || function() {
      };
      var onSelectAll = typeof props.onSelectAll === "function" ? props.onSelectAll : null;
      var selectAllText = props.selectAllText || "\u5168\u9009";
      var single = props.mode === "single";
      var disabledIds = Array.isArray(props.disabledIds) ? props.disabledIds.map(String) : [];
      var hideClear = props.hideClear === true;
      var selectedSuffix = props.selectedSuffix || "";
      var rowDisabled = function(id) {
        return disabled || disabledIds.indexOf(String(id)) >= 0;
      };
      var onPick = typeof props.onPick === "function" ? props.onPick : onToggle;
      function toggle(id) {
        if (disabled) return;
        onToggle(id);
      }
      function scroll(e) {
        if (disabled || loading || !hasMore || !onLoadMore) return;
        if (nearBottom(e.currentTarget)) onLoadMore();
      }
      var head = h(
        "div",
        { className: "wbck-head" },
        h("span", { className: "wbck-grow" }, title + (total ? " \xB7 " + total : "")),
        !single && selected.length ? h("span", { className: "wbck-sel" }, selectedText + " " + selected.length + selectedSuffix) : null,
        !single && onSelectAll ? h("button", {
          type: "button",
          className: "wbck-all",
          title: selectAllText,
          disabled,
          onClick: function() {
            if (disabled) return;
            onSelectAll();
          }
        }, selectAllText) : null,
        !single && !hideClear && (selected.length || query) ? h("button", {
          type: "button",
          className: "wbck-clear",
          title: clearText,
          disabled,
          onClick: function() {
            if (disabled) return;
            onClear();
          }
        }, clearText) : null
      );
      var body;
      if (!items.length) {
        body = h("div", { className: "wbck-note", role: "status" }, loading ? loadingText : query ? noMatchText : emptyText);
      } else {
        body = items.map(function(x) {
          var on = selected.indexOf(String(x.id)) >= 0;
          if (single) {
            return h(
              "button",
              {
                key: x.id,
                type: "button",
                role: "radio",
                "aria-checked": on ? "true" : "false",
                className: "wbck-opt" + (on ? " is-on" : ""),
                disabled,
                onClick: function() {
                  if (disabled) return;
                  onPick(x.id);
                }
              },
              h("span", { className: "wbck-nm", title: x.name }, x.name),
              x.meta ? h("span", { className: "wbck-meta" }, x.meta) : null
            );
          }
          return h(
            "label",
            { key: x.id, className: "wbck-opt" + (on ? " is-on" : "") },
            h("input", {
              type: "checkbox",
              checked: on,
              disabled: rowDisabled(x.id),
              onChange: function() {
                toggle(x.id);
              }
            }),
            x.dot ? h("span", {
              className: "wbck-dot",
              style: { background: x.dot },
              "aria-hidden": "true"
            }) : null,
            h("span", { className: "wbck-nm", title: x.name }, x.name),
            x.meta ? h("span", { className: "wbck-meta" }, x.meta) : null
          );
        });
        var more = loading ? loadingText : hasMore ? "" : noMoreText;
        if (more) body = body.concat([h("div", { key: "__more", className: "wbck-more", role: "status" }, more)]);
      }
      return h(
        "div",
        { className: "wbck", "data-role": "checklist" },
        h(
          "div",
          { className: "wbck-search" },
          h("input", {
            type: "search",
            autoFocus: props.autoFocus !== false,
            className: "wbck-input",
            placeholder: searchPlaceholder,
            "aria-label": searchPlaceholder,
            value: query,
            disabled,
            onChange: function(e) {
              onQuery(e.target.value);
            }
          })
        ),
        props.beforeHead || null,
        head,
        h("div", {
          className: "wbck-list",
          onScroll: scroll,
          role: single ? "radiogroup" : void 0,
          "aria-label": single ? props.groupLabel || searchPlaceholder : void 0,
          "aria-busy": loading ? "true" : "false"
        }, body)
      );
    }
    module2.exports = FilterChecklist;
    module2.exports.nearBottom = nearBottom;
  }
});

// packages/addons/lib/search-picker.cjs
var require_search_picker = __commonJS({
  "packages/addons/lib/search-picker.cjs"(exports2, module2) {
    "use strict";
    var React = require("react");
    var h = React.createElement;
    var FilterChecklist = require_filter_checklist();
    var DEFAULT_TEXTS = {
      all: "\u5168\u90E8",
      selected: "\u5DF2\u9009",
      clear: "\u6E05\u7A7A",
      searchPlaceholder: "\u641C\u7D22",
      empty: "\u6682\u65E0\u6570\u636E",
      noMatch: "\u6CA1\u6709\u5339\u914D\u9879",
      loading: "\u52A0\u8F7D\u4E2D\u2026",
      noMore: "\u6CA1\u6709\u66F4\u591A",
      selectAll: "\u5168\u9009"
    };
    function asText(x) {
      return String(x == null ? "" : x).toLowerCase();
    }
    function filterLocal(items, query) {
      var q = String(query || "").trim();
      if (!q) return items;
      var needle = asText(q);
      return items.filter(function(x) {
        return asText(x.name).indexOf(needle) >= 0 || asText(x.meta).indexOf(needle) >= 0;
      });
    }
    function useRemoteSource(conf) {
      var RT = conf.React || React;
      var open = conf.open;
      var query = conf.query;
      var fetchPage = conf.fetchPage;
      var pageSize = conf.pageSize;
      var debounce = conf.debounce;
      var dedupe = conf.dedupe;
      var mapPage = conf.mapPage;
      var reloadKey = conf.reloadKey;
      var rowsS = RT.useState([]);
      var totalS = RT.useState(0);
      var pageS = RT.useState(0);
      var moreS = RT.useState(false);
      var loadS = RT.useState(false);
      var seq = RT.useRef ? RT.useRef(0) : { current: 0 };
      function load(q, pageNumber, append) {
        var mine = ++seq.current;
        loadS[1](true);
        return Promise.resolve(fetchPage(q, pageNumber)).then(function(raw) {
          if (mine !== seq.current) return;
          loadS[1](false);
          var next = mapPage ? mapPage(raw, pageNumber) : raw || {};
          var list = next.rows || [];
          rowsS[1](function(prev) {
            if (!append) return list;
            var joined = dedupe === false ? prev.concat(list) : prev.concat(list);
            if (dedupe === false) return joined;
            var seen = {};
            return joined.filter(function(x) {
              var key = String(x.id);
              if (seen[key]) return false;
              seen[key] = true;
              return true;
            });
          });
          totalS[1](typeof next.total === "number" ? next.total : list.length);
          pageS[1](next.page || pageNumber);
          moreS[1](!!next.hasMore);
        }).catch(function() {
          if (mine === seq.current) loadS[1](false);
        });
      }
      RT.useEffect(
        function() {
          if (!open) return void 0;
          var timer = setTimeout(
            function() {
              load(query, 1, false);
            },
            query ? debounce : 0
          );
          return function() {
            clearTimeout(timer);
          };
        },
        [open, query, reloadKey]
      );
      return {
        rows: rowsS[0],
        total: totalS[0],
        page: pageS[0],
        hasMore: moreS[0],
        loading: loadS[0],
        loadQuery: load,
        reset: function() {
          seq.current += 1;
          rowsS[1]([]);
          totalS[1](0);
          pageS[1](0);
          moreS[1](false);
          loadS[1](false);
        }
      };
    }
    function SearchPicker(props) {
      var RT = props.React || React;
      var texts = Object.assign({}, DEFAULT_TEXTS, props.texts || {});
      var classes = props.classes || {};
      var mode = props.mode === "single" ? "single" : "multi";
      var disabled = props.disabled === true;
      var selected = (props.selected || []).map(String);
      var items = props.items || null;
      var fetchPage = props.fetchPage || null;
      var pageSize = props.pageSize || 20;
      var debounce = props.debounce === void 0 ? 200 : props.debounce;
      var allItems = items || [];
      var openS = RT.useState(false);
      var open = openS[0];
      var queryS = RT.useState("");
      var query = queryS[0];
      var boxRef = RT.useRef ? RT.useRef(null) : { current: null };
      var remote = fetchPage ? useRemoteSource({
        React: RT,
        open,
        query,
        fetchPage,
        pageSize,
        debounce,
        dedupe: props.dedupe,
        mapPage: props.mapPage,
        reloadKey: props.reloadKey
      }) : null;
      var rows = remote ? remote.rows : filterLocal(allItems, query);
      var loading = remote ? remote.loading : false;
      var total = remote ? remote.total : rows.length;
      var hasMore = remote ? remote.hasMore : false;
      RT.useEffect(function() {
        if (!open || typeof document === "undefined") return void 0;
        function onDown(e) {
          var box = boxRef.current;
          if (box && !box.contains(e.target)) openS[1](false);
        }
        function onKey(e) {
          if (e.key === "Escape") openS[1](false);
        }
        document.addEventListener("mousedown", onDown);
        document.addEventListener("keydown", onKey);
        return function() {
          document.removeEventListener("mousedown", onDown);
          document.removeEventListener("keydown", onKey);
        };
      }, [open]);
      function commit(next) {
        if (props.onChange) props.onChange(next);
      }
      function toggle(id) {
        if (disabled) return;
        var key = String(id);
        if (mode === "single") {
          openS[1](false);
          if (props.onPick) props.onPick(key, rowOf(key));
          commit([key]);
          return;
        }
        var next = selected.slice();
        var i = next.indexOf(key);
        if (i >= 0) next.splice(i, 1);
        else next.push(key);
        commit(next);
      }
      function rowOf(id) {
        var hit = rows.filter(function(x) {
          return String(x.id) === String(id);
        })[0];
        if (hit) return hit;
        return (allItems || []).filter(function(x) {
          return String(x.id) === String(id);
        })[0] || null;
      }
      var label = props.label || texts.all;
      var caret = props.caret === void 0 ? "\u25BE" : props.caret;
      var count = selected.length;
      var chips = props.renderSelected ? props.renderSelected({ ids: selected, toggle, nameOf: props.nameOf || rowOf, texts }) : null;
      return h(
        "div",
        { className: classes.root, ref: boxRef },
        h(
          "button",
          {
            type: "button",
            className: classes.btn + (count ? " " + (classes.btnOn || "is-on") : ""),
            "aria-haspopup": "dialog",
            "aria-expanded": open ? "true" : "false",
            disabled,
            onClick: function(e) {
              if (props.stopPropagation) e.stopPropagation();
              openS[1](!open);
            }
          },
          props.icon ? props.icon : null,
          label + (count ? " \xB7 " + count : ""),
          typeof caret === "function" ? caret : caret
        ),
        chips,
        open ? h(
          "div",
          {
            className: classes.menu,
            role: props.menuRole,
            style: props.menuStyle,
            onClick: props.stopPropagation ? function(e) {
              e.stopPropagation();
            } : void 0
          },
          h(FilterChecklist, {
            mode,
            items: rows,
            selected,
            onToggle: toggle,
            onPick: toggle,
            query,
            onQuery: queryS[1],
            title: props.title || label,
            total,
            selectedText: texts.selected,
            clearText: texts.clear,
            onClear: function() {
              commit([]);
              queryS[1]("");
            },
            onSelectAll: props.selectAll ? function() {
              var pool = remote ? rows : allItems;
              commit(pool.map(function(x) {
                return String(x.id);
              }));
            } : null,
            selectAllText: texts.selectAll,
            searchPlaceholder: texts.searchPlaceholder,
            loading,
            hasMore,
            onLoadMore: remote ? function() {
              remote.loadQuery(query, (remote.page || 1) + 1, true);
            } : void 0,
            emptyText: texts.empty,
            noMatchText: texts.noMatch,
            loadingText: texts.loading,
            noMoreText: texts.noMore,
            groupLabel: props.title || label,
            autoFocus: props.autoFocus,
            beforeHead: props.beforeHead || null
          }),
          props.footer || null
        ) : null
      );
    }
    module2.exports = SearchPicker;
    module2.exports.filterLocal = filterLocal;
    module2.exports.DEFAULT_TEXTS = DEFAULT_TEXTS;
  }
});

// packages/addons/lib/tag-filter.cjs
var require_tag_filter = __commonJS({
  "packages/addons/lib/tag-filter.cjs"(exports2, module2) {
    "use strict";
    var React = require("react");
    var h = React.createElement;
    var SearchPicker = require_search_picker();
    module2.exports = function createTagFilter(options) {
      var conf = options || {};
      var classes = conf.classes || {};
      var pageSize = conf.pageSize || 20;
      var debounce = conf.debounce === void 0 ? 200 : conf.debounce;
      var dedupe = conf.dedupe !== false;
      var mapPage = conf.mapPage || function(out, pageNumber) {
        return {
          rows: out.records || [],
          total: out.total || 0,
          page: out.current || pageNumber,
          hasMore: !!out.hasNext
        };
      };
      var items = conf.items || function(rows) {
        return rows.map(function(x) {
          return { id: x.id, name: x.name };
        });
      };
      var text = conf.text || function() {
        return {};
      };
      var icon = conf.icon || function() {
        return null;
      };
      var caret = conf.caret === void 0 ? "\u25BE" : conf.caret;
      var enabled = conf.enabled || function() {
        return true;
      };
      var renderSelected = conf.renderSelected || null;
      return function TagFilter(props) {
        var api = props.api;
        var ids = props.ids || [];
        var onChange = props.onChange || function() {
        };
        var tx = text(props);
        var namesS = React.useState({});
        var names = namesS[0];
        function mergeNames(rows) {
          if (!rows || !rows.length) return;
          namesS[1](function(prev) {
            var next = Object.assign({}, prev);
            var changed = false;
            rows.forEach(function(x) {
              if (next[String(x.id)] !== x.name) {
                next[String(x.id)] = x.name;
                changed = true;
              }
            });
            return changed ? next : prev;
          });
        }
        React.useEffect(
          function() {
            if (!ids.length || !conf.names) return;
            var wanted = ids.filter(function(id) {
              return !names[String(id)];
            });
            if (!wanted.length) return;
            var args = conf.names.args ? conf.names.args(wanted) : { ids: wanted };
            api.call(conf.names.action, args).then(function(r) {
              if (!r || !r.ok) return;
              mergeNames(r.result && r.result.records || []);
            }).catch(function() {
            });
          },
          [ids.join(",")]
        );
        function fetchPage(q, pageNumber) {
          return api.call(conf.action, { text: q || "", pageNumber, pageSize }).then(function(r) {
            if (!r || !r.ok) return { rows: [], total: 0, page: pageNumber, hasMore: false };
            var next = mapPage(r.result || {}, pageNumber);
            mergeNames(next.rows);
            return { rows: items(next.rows), total: next.total, page: next.page, hasMore: next.hasMore };
          });
        }
        function nameOf(id) {
          return names[String(id)] || String(id).slice(0, 6);
        }
        if (!enabled(props)) return null;
        return h(SearchPicker, {
          h,
          React,
          mode: "multi",
          label: tx.label,
          title: tx.all,
          fetchPage,
          pageSize,
          debounce,
          dedupe,
          classes,
          menuRole: conf.menuRole,
          menuStyle: conf.menuStyle,
          stopPropagation: conf.stopPropagation,
          reloadKey: props.reloadKey,
          texts: {
            all: tx.all,
            selected: tx.selected,
            clear: tx.clear,
            searchPlaceholder: tx.searchPlaceholder,
            empty: tx.empty,
            noMatch: tx.noMatch,
            loading: tx.loading,
            noMore: tx.noMore
          },
          icon: icon(props, "tag", 13),
          caret: typeof caret === "function" ? caret(props) : caret,
          selected: ids,
          onChange,
          nameOf,
          renderSelected: renderSelected ? function(ctx) {
            return renderSelected({
              ids: ctx.ids,
              names,
              toggle: ctx.toggle,
              text: tx,
              classes,
              h
            });
          } : null
        });
      };
    };
  }
});

// packages/addons/tasks/client/ui/tagfilter.cjs
var require_tagfilter = __commonJS({
  "packages/addons/tasks/client/ui/tagfilter.cjs"(exports2, module2) {
    var React = require("react");
    var h = React.createElement;
    var createTagFilter = require_tag_filter();
    module2.exports = createTagFilter({
      action: "tasks.tagOptions",
      // 标签是 tasks 的可选子插件：探针确认后端是否启用标签域。
      probe: {
        action: "tasks.tagOptions",
        args: { pageSize: 1 },
        available: function(out) {
          return !!(out && out.available);
        }
      },
      classes: { root: "wbt-tagfilter", btn: "wbt-btn ghost", btnOn: "on", menu: "wbt-tagmenu" },
      menuRole: "menu",
      dedupe: false,
      text: function(props) {
        var t = props.t || {};
        return {
          label: t.tagFilter,
          selected: t.tagSelected,
          all: t.allTags,
          clear: t.clear,
          searchPlaceholder: t.tagSearchPlaceholder,
          empty: t.noTags,
          noMatch: t.tagNoMatch,
          loading: t.loadingMore,
          noMore: t.noMore,
          remove: t.tagRemove
        };
      },
      icon: function(props, name, size) {
        return h(props.Icon, { name, size });
      },
      caret: function(props) {
        return h(props.Icon, { name: "down", size: 12 });
      },
      items: function(rows) {
        return rows.map(function(x) {
          return { id: x.id, name: x.name, meta: x.total };
        });
      },
      mapPage: function(out, pageNumber) {
        return {
          rows: out.tags || [],
          total: out.total || 0,
          page: out.pageNumber || pageNumber,
          hasMore: !!out.hasMore
        };
      },
      renderSelected: function(ctx) {
        if (!ctx.ids.length) return null;
        return h(
          "div",
          { className: "wbt-tagsel" },
          h(
            "div",
            { className: "wbt-tagmenu-head" },
            h("span", null, ctx.text.selected + " " + ctx.ids.length),
            h("span", { className: "wbt-grow" })
          ),
          h(
            "div",
            { className: "wbt-tagsel-list" },
            ctx.ids.map(function(id) {
              return h(
                "button",
                {
                  key: id,
                  className: "wbt-tagselitem",
                  title: ctx.text.remove,
                  onClick: function() {
                    ctx.toggle(id);
                  }
                },
                h("span", { className: "wbt-tagnm" }, ctx.names[String(id)] || "#" + id),
                h("span", { className: "wbt-tagx" }, "\xD7")
              );
            })
          )
        );
      }
    });
  }
});

// packages/addons/tasks/client/ui/workspacefilter.cjs
var require_workspacefilter = __commonJS({
  "packages/addons/tasks/client/ui/workspacefilter.cjs"(exports2, module2) {
    var React = require("react");
    var h = React.createElement;
    var PAGE_SIZE = 20;
    module2.exports = function WorkspaceFilter(props) {
      var api = props.api, t = props.t, Icon2 = props.Icon;
      var ids = props.ids || [], noWorkspace = props.noWorkspace === true;
      var openState = React.useState(false), open = openState[0], setOpen = openState[1];
      var queryState = React.useState(""), query = queryState[0], setQuery = queryState[1];
      var viewState = React.useState({ records: [], total: 0, page: 0, hasMore: false }), view = viewState[0], setView = viewState[1];
      var loadingState = React.useState(false), loading = loadingState[0], setLoading = loadingState[1];
      var errorState = React.useState(""), error = errorState[0], setError = errorState[1];
      var namesState = React.useState({}), names = namesState[0], setNames = namesState[1];
      var load = React.useCallback(function(keyword, pageNumber, append) {
        setLoading(true);
        setError("");
        return api.call("taskWorkspaces.list", { keyword: keyword || "", pageNumber, pageSize: PAGE_SIZE }).then(function(res) {
          setLoading(false);
          if (!res || res.ok === false) {
            setError(res && res.error || "list failed");
            return;
          }
          var out = res.result || {}, records2 = out.records || [], page = out.pageNumber || pageNumber, total = out.total || 0;
          setView(function(prev) {
            return { records: append ? prev.records.concat(records2) : records2, total, page, hasMore: page * PAGE_SIZE < total };
          });
          if (!records2.length) return;
          setNames(function(prev) {
            var next = Object.assign({}, prev);
            records2.forEach(function(ws) {
              next[String(ws.id)] = String(ws.title || ws.name || ws.id);
            });
            return next;
          });
        }).catch(function(e) {
          setLoading(false);
          setError(String(e && e.message || e));
        });
      }, [api]);
      React.useEffect(function() {
        if (!open) return void 0;
        var timer = setTimeout(function() {
          load(query, 1, false);
        }, query ? 200 : 0);
        return function() {
          clearTimeout(timer);
        };
      }, [open, query, load, props.reloadKey]);
      function onScroll(e) {
        var el = e && e.target;
        if (!el || !view.hasMore || loading) return;
        if (el.scrollTop + el.clientHeight >= el.scrollHeight - 24) load(query, view.page + 1, true);
      }
      function name(id) {
        return names[String(id)] || String(id);
      }
      var caption = t.workspaceFilter + (ids.length ? " \xB7 " + ids.length : "") + (noWorkspace && !ids.length ? " \xB7 " + t.noWorkspace : "");
      var head = h(
        "button",
        {
          type: "button",
          className: "wbt-btn ghost" + (ids.length || noWorkspace ? " on" : ""),
          "aria-expanded": open,
          title: caption,
          onClick: function() {
            setOpen(!open);
          }
        },
        Icon2 ? h(Icon2, { name: "folder", size: 13 }) : null,
        caption,
        Icon2 ? h(Icon2, { name: "down", size: 12 }) : null
      );
      if (!open) return h("div", { className: "wbt-tagfilter wbt-wsfilter" }, head);
      var records = view.records || [];
      var menu = h(
        "div",
        { className: "wbt-tagmenu wbt-wsmenu", role: "menu" },
        h("div", { className: "wbt-tagsearch" }, h("input", {
          className: "wbt-input",
          autoFocus: true,
          value: query,
          placeholder: t.workspaceSearchPlaceholder,
          "aria-label": t.workspaceSearchPlaceholder,
          onChange: function(e) {
            setQuery(e.target.value);
          },
          onKeyDown: function(e) {
            if (e.key === "Escape") setOpen(false);
          }
        })),
        ids.length ? h(
          "div",
          { className: "wbt-tagsel" },
          h("div", { className: "wbt-tagmenu-head" }, t.workspaceSelected + " " + ids.length),
          h("div", { className: "wbt-tagsel-list" }, ids.map(function(id) {
            return h(
              "button",
              { key: String(id), type: "button", className: "wbt-tagselitem", title: t.workspaceRemove, onClick: function() {
                props.onToggle(String(id));
              } },
              h("span", { className: "wbt-tagnm" }, name(id)),
              h("span", { className: "wbt-tagx" }, "\xD7")
            );
          }))
        ) : null,
        h(
          "div",
          { className: "wbt-tagmenu-head" },
          t.allWorkspaces + " " + view.total,
          h("span", { className: "wbt-grow" }),
          h("button", { type: "button", className: "wbt-mini", onClick: function() {
            setQuery("");
            props.onClear();
          } }, t.clear)
        ),
        records.length ? h("div", { className: "wbt-taglist", onScroll }, records.map(function(ws) {
          var id = String(ws.id), checked = ids.indexOf(id) >= 0;
          return h(
            "label",
            { key: id, className: "wbt-tagopt" },
            h("input", { type: "checkbox", checked, onChange: function() {
              props.onToggle(id);
            } }),
            h("span", { className: "wbt-tagnm" }, String(ws.title || ws.name || id)),
            h("span", { className: "wbt-tagcnt" }, String(ws.taskCount || 0))
          );
        })) : h("div", { className: "wbt-note" }, loading ? t.loadingMore : error ? error : query ? t.workspaceNoMatch : t.noWorkspaces),
        error && records.length ? h("div", { className: "wbt-note" }, error) : null,
        h(
          "label",
          { className: "wbt-tagopt wbt-wsnone" },
          h("input", { type: "checkbox", checked: noWorkspace, onChange: function() {
            props.onToggleNoWorkspace();
          } }),
          h("span", { className: "wbt-tagnm" }, t.noWorkspace)
        ),
        h("div", { className: "wbt-tagmore" }, loading ? t.loadingMore : view.hasMore ? "" : t.noMore)
      );
      return h("div", { className: "wbt-tagfilter wbt-wsfilter" }, head, menu);
    };
  }
});

// packages/addons/lib/display-variants.cjs
var require_display_variants = __commonJS({
  "packages/addons/lib/display-variants.cjs"(exports2, module2) {
    "use strict";
    var LEAF_KEYS = [
      "minWidth",
      "maxWidth",
      "minHeight",
      "maxHeight",
      "minAspect",
      "maxAspect",
      "orientation",
      "pointer",
      "hover",
      "platform"
    ];
    var NUMERIC_KEYS = { minWidth: 1, maxWidth: 1, minHeight: 1, maxHeight: 1, minAspect: 1, maxAspect: 1 };
    var warned = /* @__PURE__ */ Object.create(null);
    function warnOnce(label, message) {
      if (warned[label]) return;
      warned[label] = true;
      try {
        if (typeof console !== "undefined" && console && typeof console.warn === "function") console.warn("[display] " + message);
      } catch (e) {
      }
    }
    function isPlainObject(value) {
      return value !== null && typeof value === "object" && !Array.isArray(value);
    }
    function matchLeaf(key, expected, display) {
      if (NUMERIC_KEYS[key]) {
        if (typeof expected !== "number" || !isFinite(expected)) {
          warnOnce("num:" + key, key + " \u5FC5\u987B\u662F\u6709\u9650\u6570\u5B57\uFF0C\u5DF2\u5FFD\u7565\u8BE5\u53D8\u4F53");
          return null;
        }
        var actual;
        if (key === "minAspect" || key === "maxAspect") actual = display.aspect;
        else if (key === "minHeight" || key === "maxHeight") actual = display.height;
        else actual = display.width;
        if (typeof actual !== "number" || !isFinite(actual)) return null;
        if (key.indexOf("min") === 0) return actual >= expected;
        return actual <= expected;
      }
      if (key === "hover") {
        if (typeof expected !== "boolean") {
          warnOnce("hover", "hover \u53EA\u80FD\u662F\u5E03\u5C14\u503C\uFF0C\u5DF2\u5FFD\u7565\u8BE5\u53D8\u4F53");
          return null;
        }
        return display.hover === expected;
      }
      if (key === "platform") {
        if (Array.isArray(expected)) return expected.indexOf(display.platform) >= 0;
        if (typeof expected === "string") return display.platform === expected;
        warnOnce("platform", "platform \u53EA\u80FD\u662F\u5B57\u7B26\u4E32\u6216\u5B57\u7B26\u4E32\u6570\u7EC4\uFF0C\u5DF2\u5FFD\u7565\u8BE5\u53D8\u4F53");
        return null;
      }
      if (typeof expected === "string") return display[key] === expected;
      warnOnce(key, key + " \u53EA\u80FD\u662F\u5B57\u7B26\u4E32\uFF0C\u5DF2\u5FFD\u7565\u8BE5\u53D8\u4F53");
      return null;
    }
    function specificityOnPath(when, display) {
      if (when === void 0 || when === null) return 0;
      if (!isPlainObject(when)) {
        warnOnce("shape", "when \u5FC5\u987B\u662F\u5BF9\u8C61");
        return null;
      }
      var keys = Object.keys(when);
      var total = 0;
      for (var i = 0; i < keys.length; i++) {
        var key = keys[i];
        if (key === "all" || key === "any") continue;
        if (LEAF_KEYS.indexOf(key) < 0) {
          warnOnce("key:" + key, "\u672A\u77E5\u8C13\u8BCD\u952E " + key + "\uFF0C\u5DF2\u5FFD\u7565\u8BE5\u53D8\u4F53");
          return null;
        }
        var hit = matchLeaf(key, when[key], display || {});
        if (hit === null) return null;
        if (!hit) return null;
        total += 1;
      }
      if ("all" in when) {
        if (!Array.isArray(when.all)) {
          warnOnce("all", "all \u5FC5\u987B\u662F\u6570\u7EC4");
          return null;
        }
        for (var a = 0; a < when.all.length; a++) {
          var sub = specificityOnPath(when.all[a], display);
          if (sub === null) return null;
          total += sub;
        }
      }
      if ("any" in when) {
        if (!Array.isArray(when.any)) {
          warnOnce("any", "any \u5FC5\u987B\u662F\u6570\u7EC4");
          return null;
        }
        var best = -1;
        for (var b = 0; b < when.any.length; b++) {
          var branch = specificityOnPath(when.any[b], display);
          if (branch !== null && branch > best) best = branch;
        }
        if (best < 0) return null;
        total += best;
      }
      return total;
    }
    function matchWhen(when, display) {
      return specificityOnPath(when, display) !== null;
    }
    function specificityOf(when, display) {
      var score = specificityOnPath(when, display);
      return score === null ? -1 : score;
    }
    function resolveVariant(view, display) {
      var source = view || {};
      var component = source.component;
      var variants = Array.isArray(source.display) ? source.display : null;
      if (!variants || !variants.length) {
        return { id: "default", component, variant: null, specificity: 0, index: -1, unsupported: false, reason: "no-variants" };
      }
      if (!display) {
        return { id: "default", component, variant: null, specificity: 0, index: -1, unsupported: false, reason: "no-display" };
      }
      var best = null;
      for (var i = 0; i < variants.length; i++) {
        var variant = variants[i];
        if (!isPlainObject(variant)) {
          warnOnce("variant:" + i, "\u53D8\u4F53\u5FC5\u987B\u662F\u5BF9\u8C61\uFF0C\u5DF2\u8DF3\u8FC7\u7B2C " + i + " \u6761");
          continue;
        }
        if (!variant.id) {
          warnOnce("variant-id:" + i, "\u53D8\u4F53\u7F3A\u5C11 id\uFF0C\u5DF2\u8DF3\u8FC7\u7B2C " + i + " \u6761");
          continue;
        }
        if (typeof variant.component !== "function") {
          warnOnce("variant-comp:" + i, "\u53D8\u4F53 " + variant.id + " \u6CA1\u6709 component\uFF0C\u5DF2\u8DF3\u8FC7");
          continue;
        }
        var score = specificityOnPath(variant.when, display);
        if (score === null) continue;
        if (!best || score >= best.specificity) best = { variant, specificity: score, index: i };
      }
      if (!best) {
        return { id: "default", component, variant: null, specificity: 0, index: -1, unsupported: false, reason: "no-match" };
      }
      return {
        id: best.variant.id,
        component: best.variant.component,
        variant: best.variant,
        specificity: best.specificity,
        index: best.index,
        unsupported: Boolean(best.variant.unsupported),
        reason: "matched"
      };
    }
    function whenText(when) {
      if (when === void 0 || when === null) return "\u515C\u5E95\uFF08\u65E0\u6761\u4EF6\uFF09";
      if (!isPlainObject(when)) return "\u975E\u6CD5\u8C13\u8BCD";
      var parts = [];
      var label = {
        minWidth: "\u5BBD\u5EA6 \u2265",
        maxWidth: "\u5BBD\u5EA6 \u2264",
        minHeight: "\u9AD8\u5EA6 \u2265",
        maxHeight: "\u9AD8\u5EA6 \u2264",
        minAspect: "\u5BBD\u9AD8\u6BD4 \u2265",
        maxAspect: "\u5BBD\u9AD8\u6BD4 \u2264",
        orientation: "\u65B9\u5411 =",
        pointer: "\u6307\u9488 =",
        hover: "\u53EF\u60AC\u505C =",
        platform: "\u5E73\u53F0 ="
      };
      Object.keys(when).forEach(function(key) {
        if (key === "all" || key === "any") return;
        var value = when[key];
        if (Array.isArray(value)) parts.push(label[key] + " " + value.join("/"));
        else parts.push((label[key] || key) + " " + String(value));
      });
      if (Array.isArray(when.all) && when.all.length) parts.push("\u5168\u90E8\u6EE1\u8DB3\uFF08" + when.all.map(whenText).join("\uFF1B") + "\uFF09");
      if (Array.isArray(when.any) && when.any.length) parts.push("\u4EFB\u4E00\u6EE1\u8DB3\uFF08" + when.any.map(whenText).join("\uFF1B") + "\uFF09");
      return parts.length ? parts.join(" \u4E14 ") : "\u515C\u5E95\uFF08\u65E0\u6761\u4EF6\uFF09";
    }
    function displayCacheKey(display) {
      if (!display) return "";
      var w = Math.round(Number(display.width) || 0);
      var h = Math.round(Number(display.height) || 0);
      return w + "x" + h + "|" + (display.pointer || "-") + "|" + (display.hover === true ? "hover" : "nohover") + "|" + (display.platform || "-");
    }
    function hasVariants(view) {
      return Boolean(view && Array.isArray(view.display) && view.display.some(function(v) {
        return v && typeof v.component === "function";
      }));
    }
    function describeFromBox(box, env) {
      var width = Math.max(0, Math.round(Number(box && box.width || 0)));
      var height = Math.max(0, Math.round(Number(box && box.height || 0)));
      var e = env || {};
      var aspect = height > 0 ? Math.round(width / height * 100) / 100 : 0;
      var orientation = width > height ? "landscape" : width < height ? "portrait" : "square";
      return {
        width,
        height,
        aspect,
        orientation,
        pointer: e.pointer === "coarse" ? "coarse" : e.pointer === "none" ? "none" : "fine",
        hover: e.hover === true,
        platform: typeof e.platform === "string" && e.platform ? e.platform : "web",
        safe: e.safe && typeof e.safe === "object" ? e.safe : { top: 0, right: 0, bottom: 0, left: 0 }
      };
    }
    function isCompact(display) {
      if (!display) return false;
      return display.pointer === "coarse" || Number(display.width) < 760;
    }
    module2.exports = {
      isCompact,
      LEAF_KEYS,
      matchWhen,
      specificityOf,
      resolveVariant,
      whenText,
      displayCacheKey,
      hasVariants,
      describeFromBox
    };
  }
});

// packages/addons/lib/date-picker.cjs
var require_date_picker = __commonJS({
  "packages/addons/lib/date-picker.cjs"(exports2, module2) {
    "use strict";
    var ReactDefault = require("react");
    var MONTH_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    function pad(n) {
      return String(n).padStart(2, "0");
    }
    function todayISO() {
      var d = /* @__PURE__ */ new Date();
      return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
    }
    function validDate(value) {
      if (!value) return false;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
      var d = /* @__PURE__ */ new Date(value + "T00:00:00Z");
      return isFinite(d.getTime()) && d.toISOString().slice(0, 10) === value && value.slice(0, 4) !== "0000";
    }
    function toUTC(iso) {
      return /* @__PURE__ */ new Date(iso + "T00:00:00Z");
    }
    function shiftDate(iso, days) {
      var d = toUTC(iso);
      d.setUTCDate(d.getUTCDate() + days);
      return d.toISOString().slice(0, 10);
    }
    function shiftMonth(month, delta) {
      var d = toUTC(month + "-01");
      d.setUTCMonth(d.getUTCMonth() + delta);
      return d.toISOString().slice(0, 7);
    }
    function monthKey(iso) {
      return (iso || todayISO()).slice(0, 7);
    }
    function monthLabel(month, en) {
      return en ? month.slice(0, 4) + "-" + month.slice(5) : month.slice(0, 4) + "\u5E74" + Number(month.slice(5)) + "\u6708";
    }
    function daysInMonth(month) {
      return new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)), 0)).getUTCDate();
    }
    function normalizeRange(value) {
      var from = value && validDate(value.from) ? value.from : "";
      var to = value && validDate(value.to) ? value.to : "";
      if (from && to && from > to) return { from: to, to: from, swapped: true };
      return { from, to, swapped: false };
    }
    function clampDay(iso, min, max) {
      if (min && iso < min) return false;
      if (max && iso > max) return false;
      return true;
    }
    function ctx(props) {
      var R = props && props.React || ReactDefault;
      return { R, h: props && props.h || R.createElement };
    }
    function usePopover(R, open, setOpen, root) {
      R.useEffect(function() {
        if (!open) return void 0;
        function onDoc(ev) {
          if (root.current && !root.current.contains(ev.target)) setOpen(false);
        }
        function onKey(ev) {
          if (ev.key === "Escape") setOpen(false);
        }
        if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
          document.addEventListener("mousedown", onDoc);
          document.addEventListener("keydown", onKey);
          return function() {
            document.removeEventListener("mousedown", onDoc);
            document.removeEventListener("keydown", onKey);
          };
        }
        return void 0;
      }, [open]);
    }
    function Calendar(props) {
      var h = props.h, p = props.prefix, en = props.lang === "en";
      var month = props.month, cells = [];
      var offset = toUTC(month + "-01").getUTCDay();
      var count = daysInMonth(month);
      var i;
      for (i = 0; i < offset; i++) cells.push(h("span", { key: "e" + i, "aria-hidden": "true" }));
      for (i = 1; i <= count; i++) {
        var day = month + "-" + pad(i);
        var disabled = !clampDay(day, props.min, props.max);
        var selected = props.isSelected ? props.isSelected(day) : false;
        var between = props.isBetween ? props.isBetween(day) : false;
        cells.push(h("button", {
          key: day,
          type: "button",
          disabled,
          "data-day": day,
          "aria-label": day,
          "aria-pressed": selected,
          "aria-current": day === todayISO() ? "date" : void 0,
          className: p + "-dp-day" + (selected ? " is-on" : "") + (between ? " is-between" : "") + (day === todayISO() ? " is-today" : ""),
          onClick: props.onPick.bind(null, day),
          onKeyDown: function(ev) {
            var delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[ev.key];
            if (!delta) return;
            ev.preventDefault();
            var next = shiftDate(ev.currentTarget.getAttribute("data-day"), delta);
            if (clampDay(next, props.min, props.max)) props.onMove(monthKey(next), next);
          }
        }, i));
      }
      return h(
        "div",
        { className: p + "-dp-cal", role: "group", "aria-label": en ? "Calendar" : "\u65E5\u5386" },
        h(
          "div",
          { className: p + "-dp-head" },
          h("button", { type: "button", className: p + "-dp-nav", "aria-label": en ? "Previous month" : "\u4E0A\u4E2A\u6708", onClick: function() {
            props.onMove(shiftMonth(month, -1), "");
          } }, "\u2039"),
          h("strong", { className: p + "-dp-title", "aria-live": "polite" }, monthLabel(month, en)),
          h("button", { type: "button", className: p + "-dp-nav", "aria-label": en ? "Next month" : "\u4E0B\u4E2A\u6708", onClick: function() {
            props.onMove(shiftMonth(month, 1), "");
          } }, "\u203A")
        ),
        h(
          "div",
          { className: p + "-dp-weekdays", "aria-hidden": "true" },
          (en ? ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] : ["\u65E5", "\u4E00", "\u4E8C", "\u4E09", "\u56DB", "\u4E94", "\u516D"]).map(function(w) {
            return h("span", { key: w }, w);
          })
        ),
        h("div", { className: p + "-dp-grid" }, cells)
      );
    }
    function DatePicker(props) {
      var c = ctx(props), R = c.R, h = c.h;
      var p = props.prefix, en = props.lang === "en";
      var value = validDate(props.value) ? props.value : "";
      var openS = R.useState(!!props.defaultOpen), open = openS[0], setOpen = openS[1];
      var monthS = R.useState(monthKey(value || props.max || todayISO())), month = monthS[0], setMonth = monthS[1];
      var root = R.useRef(null);
      usePopover(R, open, setOpen, root);
      function pick(day) {
        if (props.onChange) props.onChange(day);
        setOpen(false);
      }
      function toggle() {
        setMonth(monthKey(validDate(props.value) ? props.value : props.max || todayISO()));
        setOpen(!open);
      }
      return h(
        "div",
        { className: p + "-dp" + (props.className ? " " + props.className : ""), ref: root },
        h(
          "div",
          { className: p + "-dp-field" },
          h(
            "button",
            {
              type: "button",
              className: p + "-dp-trigger",
              disabled: !!props.disabled,
              "aria-haspopup": "dialog",
              "aria-expanded": open,
              "aria-label": (props.label ? props.label + ": " : "") + (value || props.placeholder || (en ? "Pick a date" : "\u9009\u62E9\u65E5\u671F")),
              onClick: toggle
            },
            h("span", { className: p + "-dp-glyph", "aria-hidden": "true" }),
            h("span", { className: p + "-dp-value" + (value ? "" : " is-empty") }, value || props.placeholder || (en ? "Pick a date" : "\u9009\u62E9\u65E5\u671F"))
          ),
          value && !props.disabled && props.clearable !== false ? h("button", { type: "button", className: p + "-dp-clear", "aria-label": en ? "Clear date" : "\u6E05\u9664\u65E5\u671F", onClick: function() {
            if (props.onChange) props.onChange("");
          } }, "\xD7") : null
        ),
        open ? h(
          "div",
          { className: p + "-dp-pop", role: "dialog", "aria-modal": "false", "aria-label": props.label || (en ? "Pick a date" : "\u9009\u62E9\u65E5\u671F") },
          h(Calendar, { h, prefix: p, lang: props.lang, month, min: props.min, max: props.max, onMove: function(m) {
            setMonth(m);
          }, isSelected: function(d) {
            return d === value;
          }, onPick: pick }),
          h(
            "div",
            { className: p + "-dp-foot" },
            h("button", { type: "button", className: p + "-dp-link", onClick: function() {
              pick(todayISO());
            } }, en ? "Today" : "\u4ECA\u5929"),
            props.min || props.max ? h("span", { className: p + "-dp-hint" }, [props.min, props.max].filter(Boolean).join(" \u2014 ")) : null
          )
        ) : null
      );
    }
    function RangePicker(props) {
      var c = ctx(props), R = c.R, h = c.h;
      var p = props.prefix, en = props.lang === "en";
      var range = normalizeRange(props.value);
      var from = range.from, to = range.to;
      var openS = R.useState(!!props.defaultOpen), open = openS[0], setOpen = openS[1];
      var startS = R.useState(""), start = startS[0], setStart = startS[1];
      var monthS = R.useState(monthKey(from || to || props.max || todayISO())), month = monthS[0], setMonth = monthS[1];
      var root = R.useRef(null);
      usePopover(R, open, setOpen, root);
      function apply(next) {
        if (typeof props.onChange === "function") props.onChange(normalizeRange(next));
        setStart("");
        setOpen(false);
      }
      function pick(day) {
        if (!start) {
          setStart(day);
          return;
        }
        apply({ from: start, to: day });
      }
      function toggle() {
        setStart("");
        setMonth(monthKey(from || to || props.max || todayISO()));
        setOpen(!open);
      }
      var summary = from && to ? from + " \u2014 " + to : from ? from + (en ? " onward" : " \u8D77") : to ? (en ? "Until " : "\u622A\u81F3 ") + to : props.placeholder || (en ? "Choose date range" : "\u9009\u62E9\u65E5\u671F\u8303\u56F4");
      return h(
        "div",
        { className: p + "-dr" + (props.className ? " " + props.className : ""), ref: root },
        h(
          "div",
          { className: p + "-dp-field" },
          h(
            "button",
            {
              type: "button",
              className: p + "-dp-trigger",
              "aria-haspopup": "dialog",
              "aria-expanded": open,
              "aria-label": (props.label || (en ? "Date range" : "\u65E5\u671F\u8303\u56F4")) + ": " + summary,
              onClick: toggle
            },
            h("span", { className: p + "-dp-glyph", "aria-hidden": "true" }),
            h("span", { className: p + "-dp-value" + (from || to ? "" : " is-empty") }, summary)
          ),
          (from || to) && props.clearable !== false ? h("button", { type: "button", className: p + "-dp-clear", "aria-label": en ? "Clear range" : "\u6E05\u9664\u8303\u56F4", onClick: function() {
            apply({ from: "", to: "" });
          } }, "\xD7") : null
        ),
        open ? h(
          "div",
          { className: p + "-dp-pop", role: "dialog", "aria-modal": "false", "aria-label": props.label || (en ? "Date range" : "\u65E5\u671F\u8303\u56F4") },
          h(Calendar, {
            h,
            prefix: p,
            lang: props.lang,
            month,
            min: props.min,
            max: props.max,
            onMove: function(m) {
              setMonth(m);
            },
            isSelected: function(d) {
              return start ? d === start : d === from || d === to;
            },
            isBetween: function(d) {
              return start ? start < d && d < (to || "") : !!(from && to && d > from && d < to);
            },
            onPick: pick
          }),
          h(
            "p",
            { className: p + "-dp-hint", role: "status" },
            start ? en ? "Start " + start + " \xB7 pick the end date" : "\u8D77\u59CB " + start + " \xB7 \u8BF7\u9009\u62E9\u7ED3\u675F\u65E5\u671F" : en ? "Pick start, then end date" : "\u5148\u9009\u5F00\u59CB\u65E5\u671F\uFF0C\u518D\u9009\u7ED3\u675F\u65E5\u671F"
          ),
          start ? h(
            "div",
            { className: p + "-dp-acts" },
            h("button", { type: "button", className: p + "-dp-link", onClick: function() {
              apply({ from: start, to: "" });
            } }, en ? "Only start" : "\u4EC5\u8D77\u59CB\u65E5\u671F"),
            h("button", { type: "button", className: p + "-dp-link", onClick: function() {
              apply({ from: "", to: start });
            } }, en ? "Only end" : "\u4EC5\u622A\u6B62\u65E5\u671F")
          ) : null,
          h(
            "div",
            { className: p + "-dp-foot" },
            h("button", { type: "button", className: p + "-dp-link", onClick: function() {
              setOpen(false);
              setStart("");
            } }, en ? "Cancel" : "\u53D6\u6D88")
          )
        ) : null
      );
    }
    function MonthPicker(props) {
      var c = ctx(props), R = c.R, h = c.h;
      var p = props.prefix, en = props.lang === "en";
      var value = /^\d{4}-\d{2}$/.test(props.value || "") ? props.value : "";
      var base = value || monthKey(props.max || todayISO());
      var openS = R.useState(!!props.defaultOpen), open = openS[0], setOpen = openS[1];
      var yearS = R.useState(Number(base.slice(0, 4))), year = yearS[0], setYear = yearS[1];
      var root = R.useRef(null);
      usePopover(R, open, setOpen, root);
      function pick(month) {
        if (props.onChange) props.onChange(month);
        setOpen(false);
      }
      var months = [];
      for (var m = 1; m <= 12; m++) {
        var key = year + "-" + pad(m);
        months.push(h("button", {
          key,
          type: "button",
          "data-month": key,
          "aria-pressed": key === value,
          className: p + "-dp-day" + (key === value ? " is-on" : "") + (key === monthKey(todayISO()) ? " is-today" : ""),
          onClick: pick.bind(null, key)
        }, en ? MONTH_EN[m - 1] : m + "\u6708"));
      }
      return h(
        "div",
        { className: p + "-dp" + (props.className ? " " + props.className : ""), ref: root },
        h(
          "div",
          { className: p + "-dp-field" },
          h(
            "button",
            {
              type: "button",
              className: p + "-dp-trigger",
              "aria-haspopup": "dialog",
              "aria-expanded": open,
              "aria-label": (props.label || (en ? "Pick a month" : "\u9009\u62E9\u6708\u4EFD")) + ": " + (value ? monthLabel(value, en) : ""),
              onClick: function() {
                setYear(Number((value || base).slice(0, 4)));
                setOpen(!open);
              }
            },
            h("span", { className: p + "-dp-glyph", "aria-hidden": "true" }),
            h("span", { className: p + "-dp-value" + (value ? "" : " is-empty") }, value ? monthLabel(value, en) : props.placeholder || (en ? "Pick a month" : "\u9009\u62E9\u6708\u4EFD"))
          ),
          value && props.clearable !== false ? h("button", { type: "button", className: p + "-dp-clear", "aria-label": en ? "Clear month" : "\u6E05\u9664\u6708\u4EFD", onClick: function() {
            if (props.onChange) props.onChange("");
          } }, "\xD7") : null
        ),
        open ? h(
          "div",
          { className: p + "-dp-pop is-months", role: "dialog", "aria-modal": "false", "aria-label": props.label || (en ? "Pick a month" : "\u9009\u62E9\u6708\u4EFD") },
          h(
            "div",
            { className: p + "-dp-head" },
            h("button", { type: "button", className: p + "-dp-nav", "aria-label": en ? "Previous year" : "\u4E0A\u4E00\u5E74", onClick: function() {
              setYear(year - 1);
            } }, "\u2039"),
            h("strong", { className: p + "-dp-title", "aria-live": "polite" }, en ? String(year) : year + "\u5E74"),
            h("button", { type: "button", className: p + "-dp-nav", "aria-label": en ? "Next year" : "\u4E0B\u4E00\u5E74", onClick: function() {
              setYear(year + 1);
            } }, "\u203A")
          ),
          h("div", { className: p + "-dp-months" }, months),
          h(
            "div",
            { className: p + "-dp-foot" },
            h("button", { type: "button", className: p + "-dp-link", onClick: function() {
              pick(monthKey(todayISO()));
            } }, en ? "This month" : "\u672C\u6708"),
            h("button", { type: "button", className: p + "-dp-link", onClick: function() {
              setOpen(false);
            } }, en ? "Cancel" : "\u53D6\u6D88")
          )
        ) : null
      );
    }
    function InlineCalendar(props) {
      var c = ctx(props), R = c.R, h = c.h;
      var p = props.prefix;
      var value = validDate(props.value) ? props.value : "";
      var monthS = R.useState(monthKey(props.month || value || props.max || todayISO())), month = monthS[0], setMonth = monthS[1];
      return h(
        "div",
        { className: p + "-dp is-inline" },
        h(Calendar, {
          h,
          prefix: p,
          lang: props.lang,
          month,
          min: props.min,
          max: props.max,
          onMove: function(m) {
            setMonth(m);
            if (props.onMonthChange) props.onMonthChange(m);
          },
          isSelected: function(d) {
            return d === value;
          },
          isBetween: props.isBetween,
          onPick: function(d) {
            if (props.onChange) props.onChange(d);
          }
        }),
        props.footer ? h("div", { className: p + "-dp-foot" }, props.footer) : null
      );
    }
    module2.exports = {
      DatePicker,
      RangePicker,
      MonthPicker,
      InlineCalendar,
      todayISO,
      validDate,
      shiftDate,
      shiftMonth,
      normalizeRange,
      monthLabel,
      daysInMonth
    };
  }
});

// packages/addons/lib/date-picker-styles.cjs
var require_date_picker_styles = __commonJS({
  "packages/addons/lib/date-picker-styles.cjs"(exports2, module2) {
    "use strict";
    module2.exports = function datePickerStyles(prefix) {
      var p = String(prefix || "wb");
      return [
        ".{p}-dp,.{p}-dr{position:relative;min-width:0}",
        ".{p}-dp-field{display:flex;align-items:center;gap:6px;min-width:0}",
        ".{p}-dp-trigger{display:flex;align-items:center;gap:8px;min-width:0;width:100%;padding:8px 10px;border:1px solid var(--wb-border);border-radius:8px;background:var(--wb-surface);color:var(--wb-text,inherit);font:inherit;text-align:left;cursor:pointer;transition:border-color .15s,box-shadow .15s}",
        ".{p}-dp-trigger:hover{border-color:var(--wb-accent)}",
        ".{p}-dp-trigger:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
        ".{p}-dp-trigger[disabled]{opacity:.55;cursor:not-allowed}",
        ".{p}-dp-glyph{width:13px;height:13px;flex:none;border:1.5px solid currentColor;border-radius:3px;position:relative;opacity:.72}",
        '.{p}-dp-glyph::before{content:"";position:absolute;left:-1.5px;right:-1.5px;top:3px;border-top:1.5px solid currentColor}',
        '.{p}-dp-glyph::after{content:"";position:absolute;left:3px;top:-3px;width:1.5px;height:3px;background:currentColor;box-shadow:4px 0 currentColor}',
        ".{p}-dp-value{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-variant-numeric:tabular-nums}",
        ".{p}-dp-value.is-empty{color:var(--wb-muted)}",
        ".{p}-dp-clear{flex:none;width:22px;height:22px;padding:0;border:0;border-radius:50%;background:color-mix(in srgb,var(--wb-muted) 14%,transparent);color:var(--wb-muted);font:inherit;line-height:1;cursor:pointer}",
        ".{p}-dp-clear:hover{color:var(--wb-danger);background:color-mix(in srgb,var(--wb-danger) 16%,transparent)}",
        ".{p}-dp-pop{position:absolute;z-index:40;top:calc(100% + 6px);left:0;width:272px;padding:10px;border:1px solid var(--wb-border);border-radius:12px;background:var(--wb-card);box-shadow:0 16px 40px color-mix(in srgb,var(--wb-text,var(--wb-border)) 18%,transparent);animation:{p}-dp-in .14s ease-out}",
        ".{p}-dp-head{display:flex;align-items:center;gap:6px;margin-bottom:8px}",
        ".{p}-dp-title{flex:1;text-align:center;font-size:13px;font-weight:600;font-variant-numeric:tabular-nums}",
        ".{p}-dp-nav{width:26px;height:26px;padding:0;border:1px solid var(--wb-border);border-radius:7px;background:transparent;color:inherit;font:inherit;line-height:1;cursor:pointer}",
        ".{p}-dp-nav:hover{border-color:var(--wb-accent);color:var(--wb-accent)}",
        ".{p}-dp-weekdays,.{p}-dp-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:2px}",
        ".{p}-dp-weekdays{margin-bottom:4px;font-size:11px;color:var(--wb-muted);text-align:center}",
        ".{p}-dp-day{min-width:0;height:30px;padding:0;border:0;border-radius:7px;background:transparent;color:inherit;font:inherit;font-variant-numeric:tabular-nums;cursor:pointer}",
        ".{p}-dp-day:hover{background:color-mix(in srgb,var(--wb-accent) 12%,transparent)}",
        ".{p}-dp-day.is-between{background:color-mix(in srgb,var(--wb-accent) 16%,transparent);border-radius:0}",
        ".{p}-dp-day.is-today{box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--wb-accent) 55%,transparent)}",
        ".{p}-dp-day.is-on{background:var(--wb-accent);color:var(--wb-on-accent,inherit);font-weight:600}",
        ".{p}-dp-day:disabled{opacity:.35;cursor:not-allowed}",
        ".{p}-dp-day:focus-visible{outline:2px solid var(--wb-accent);outline-offset:-2px}",
        ".{p}-dp-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px;padding-top:8px;border-top:1px solid var(--wb-line)}",
        ".{p}-dp-acts{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}",
        ".{p}-dp-link{padding:4px 8px;border:0;border-radius:6px;background:color-mix(in srgb,var(--wb-muted) 12%,transparent);color:inherit;font:inherit;font-size:12px;cursor:pointer}",
        ".{p}-dp-link:hover{background:color-mix(in srgb,var(--wb-accent) 16%,transparent);color:var(--wb-accent)}",
        ".{p}-dp-hint{margin:6px 0 0;font-size:11px;color:var(--wb-muted)}",
        ".{p}-dp-pop.is-months{width:248px}",
        ".{p}-dp-months{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin-bottom:6px}",
        ".{p}-dp-months .{p}-dp-day{height:34px}",
        "@keyframes {p}-dp-in{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}"
      ].join("\n").replace(/\{p\}/g, p);
    };
  }
});

// packages/addons/lib/stats-charts.cjs
var require_stats_charts = __commonJS({
  "packages/addons/lib/stats-charts.cjs"(exports2, module2) {
    "use strict";
    var React = require("react");
    var h = React.createElement;
    var DP = require_date_picker();
    var COLORS = [
      "var(--dsw-alias-state-business-primary)",
      "var(--dsw-alias-state-success-primary)",
      "var(--dsw-alias-state-warn-primary)",
      "var(--dsw-alias-state-error-primary)",
      "var(--dsw-alias-state-done-primary)",
      "var(--dsw-alias-state-idle-primary)"
    ];
    function css(prefix, extra) {
      return [
        ".@-stats{display:flex;flex-direction:column;gap:14px;padding:4px 2px 24px;color:var(--dsw-alias-label-primary)}",
        ".@-stoolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
        ".@-seg{display:inline-flex;border:1px solid var(--dsw-alias-border-l2);border-radius:9px;overflow:hidden;background:var(--dsw-alias-bg-layer-1)}",
        ".@-seg button{appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-secondary);font-size:12px;padding:6px 10px;cursor:pointer;white-space:nowrap}",
        ".@-seg button.@-on{background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary-inverted)}",
        ".@-range{display:inline-flex;align-items:center;gap:4px}",
        ".@-date{appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-secondary);font-family:inherit;font-size:12px;padding:4px 2px;width:116px;outline:none}",
        ".@-date::-webkit-calendar-picker-indicator{opacity:.55;cursor:pointer}",
        ".@-dash{color:var(--dsw-alias-label-tertiary);font-size:12px}",
        ".@-clear{appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-tertiary);font-size:14px;line-height:1;padding:2px 4px;cursor:pointer;border-radius:4px}",
        ".@-clear:hover{color:var(--dsw-alias-state-error-primary);background:var(--dsw-alias-bg-skeleton)}",
        ".@-hint{font-size:11px;color:var(--dsw-alias-state-error-primary);white-space:nowrap}",
        ".@-ghost{appearance:none;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);border-radius:8px;font-size:12px;padding:6px 10px;cursor:pointer;display:inline-flex;align-items:center;gap:5px;font-family:inherit}",
        ".@-ghost:disabled{opacity:.6;cursor:progress}",
        ".@-ico{display:block;flex:none}",
        ".@-kpi-l .@-ico{opacity:.7}",
        ".@-ghost:hover{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}",
        ".@-muted{color:var(--dsw-alias-label-tertiary);font-size:12px}",
        ".@-sgrid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:12px}",
        ".@-scard{grid-column:span 6;min-width:0;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l2);border-radius:12px;padding:14px 16px}",
        ".@-span-3{grid-column:span 3}.@-span-4{grid-column:span 4}.@-span-6{grid-column:span 6}.@-span-8{grid-column:span 8}.@-span-12{grid-column:span 12}",
        ".@-chead{display:flex;align-items:baseline;gap:8px;margin-bottom:10px;flex-wrap:wrap}",
        ".@-ctitle{font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary)}",
        ".@-cnote{font-size:11px;color:var(--dsw-alias-label-tertiary)}",
        ".@-kpis{grid-column:span 12;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}",
        ".@-kpi{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l2);border-radius:12px;padding:12px 14px;min-width:0}",
        ".@-kpi-l{font-size:12px;color:var(--dsw-alias-label-tertiary);display:flex;align-items:center;gap:6px}",
        ".@-kpi-v{font-size:26px;line-height:1.25;font-weight:650;margin-top:4px;font-variant-numeric:tabular-nums}",
        ".@-kpi-u{font-size:12px;font-weight:400;color:var(--dsw-alias-label-tertiary);margin-left:3px}",
        ".@-kpi-h{font-size:11px;color:var(--dsw-alias-label-tertiary);margin-top:3px}",
        ".@-kpi.@-danger .@-kpi-v{color:var(--dsw-alias-state-error-primary)}",
        ".@-kpi.@-warn .@-kpi-v{color:var(--dsw-alias-state-warn-primary)}",
        ".@-kpi.@-ok .@-kpi-v{color:var(--dsw-alias-state-success-primary)}",
        ".@-donut{display:flex;align-items:center;gap:16px;flex-wrap:wrap}",
        ".@-donut svg{flex:0 0 auto}",
        ".@-legend{display:flex;flex-direction:column;gap:7px;min-width:120px;flex:1}",
        ".@-leg{display:flex;align-items:center;gap:7px;font-size:12px;color:var(--dsw-alias-label-secondary)}",
        ".@-dot{width:8px;height:8px;border-radius:50%;flex:0 0 auto}",
        ".@-leg b{margin-left:auto;font-weight:600;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums}",
        ".@-bars{display:flex;flex-direction:column;gap:9px}",
        ".@-bar{display:grid;grid-template-columns:minmax(72px,1.2fr) 3fr auto;gap:8px;align-items:center;font-size:12px}",
        ".@-bar-l{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--dsw-alias-label-secondary)}",
        ".@-bar-t{display:block;height:8px;border-radius:6px;background:var(--dsw-alias-bg-skeleton);overflow:hidden}",
        ".@-bar-f{display:block;height:100%;border-radius:6px;background:var(--dsw-alias-state-business-primary);min-width:2px}",
        ".@-bar-v{font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-primary);font-weight:600;min-width:34px;text-align:right}",
        ".@-stack{display:flex;flex-direction:column;gap:10px}",
        ".@-srow-l{font-size:12px;color:var(--dsw-alias-label-secondary);margin-bottom:4px;display:flex}",
        ".@-srow-l b{margin-left:auto;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums}",
        ".@-strack{display:flex;height:10px;border-radius:6px;overflow:hidden;background:var(--dsw-alias-bg-skeleton)}",
        ".@-seg-f{height:100%}",
        ".@-hist{display:flex;align-items:flex-end;gap:8px;height:150px;padding-top:16px}",
        ".@-hbar{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:5px;min-width:0;height:100%}",
        ".@-hbar-v{font-size:11px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}",
        ".@-hbar-f{width:100%;max-width:44px;border-radius:5px 5px 0 0;background:var(--dsw-alias-state-business-primary);min-height:2px}",
        ".@-hbar-l{font-size:11px;color:var(--dsw-alias-label-tertiary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}",
        ".@-trend{width:100%;height:auto;display:block}",
        ".@-tlegend{display:flex;gap:14px;flex-wrap:wrap;margin-top:6px;font-size:11px;color:var(--dsw-alias-label-tertiary)}",
        ".@-trend-wrap{position:relative}",
        ".@-trend-hit{fill:transparent}",
        ".@-trend-slot{fill:transparent;cursor:crosshair}",
        ".@-trend-cross{stroke:var(--dsw-alias-border-l2);stroke-width:1;stroke-dasharray:3 3}",
        ".@-tlegend{display:flex;gap:10px;flex-wrap:wrap;margin-top:6px;font-size:11px;color:var(--dsw-alias-label-tertiary)}",
        ".@-tleg-item{appearance:none;border:0;background:transparent;color:inherit;font:inherit;display:inline-flex;align-items:center;gap:5px;padding:2px 4px;border-radius:5px;cursor:pointer}",
        ".@-tleg-item.off{opacity:.45;text-decoration:line-through}",
        ".@-tleg-item:hover{background:var(--dsw-alias-bg-skeleton)}",
        ".@-table-scroll{max-width:100%;overflow-x:auto}.@-table{width:100%;border-collapse:collapse;font-size:12px}",
        ".@-table th{text-align:left;font-weight:500;color:var(--dsw-alias-label-tertiary);padding:6px 8px;border-bottom:1px solid var(--dsw-alias-border-l2);white-space:nowrap}",
        ".@-table td{padding:7px 8px;border-bottom:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary);vertical-align:top}",
        ".@-table tr:last-child td{border-bottom:0}",
        ".@-table th.@-num,.@-table td.@-num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}",
        ".@-empty{padding:26px 8px;text-align:center;color:var(--dsw-alias-label-tertiary);font-size:12px}",
        ".@-err{display:flex;align-items:center;gap:10px;background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 8%,transparent);border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 30%,transparent);color:var(--dsw-alias-state-error-primary);border-radius:10px;padding:10px 12px;font-size:12px}",
        ".@-warn{grid-column:span 12;border:1px dashed var(--dsw-alias-state-warn-primary);border-radius:10px;padding:9px 12px;font-size:12px;color:var(--dsw-alias-state-warn-primary);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 6%,transparent)}",
        ".@-sk{height:14px;border-radius:6px;background:var(--dsw-alias-bg-skeleton);margin:7px 0;animation:@-pulse 1.2s ease-in-out infinite}",
        "@keyframes @-pulse{0%,100%{opacity:.55}50%{opacity:1}}",
        ":where([data-wb-lt900]) .@-scard{grid-column:span 12}:where([data-wb-lt900]) .@-span-3, :where([data-wb-lt900]) .@-span-4, :where([data-wb-lt900]) .@-span-6, :where([data-wb-lt900]) .@-span-8{grid-column:span 12}:where([data-wb-lt900]) .@-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}",
        ":where([data-wb-lt600]) .@-stats{padding-bottom:16px}:where([data-wb-lt600]) .@-hist{height:130px}:where([data-wb-lt600]) .@-kpi-v{font-size:22px}",
        "@media (prefers-reduced-motion:reduce){.@-sk{animation:none}}"
      ].concat(extra || []).concat([require_date_picker_styles()(prefix)]).join("\n").replace(/@-/g, prefix + "-");
    }
    function primitives(prefix, options) {
      var opts = options || {};
      var ICONS = opts.icons || {};
      var showNote = !!opts.showNote;
      function ico(name, size) {
        var C = ICONS[name];
        if (!C) return null;
        return h(C, { size: size || 13, strokeWidth: 2, "aria-hidden": "true", className: prefix + "-ico" });
      }
      function num(lang, n) {
        var v = Number(n);
        if (!isFinite(v)) return "\u2014";
        try {
          return new Intl.NumberFormat(lang === "en" ? "en-US" : "zh-CN").format(v);
        } catch (e) {
          return String(v);
        }
      }
      function pct(v, digits) {
        if (v === null || v === void 0 || !isFinite(Number(v))) return "\u2014";
        return (Number(v) * 100).toFixed(digits === void 0 ? 1 : digits) + "%";
      }
      function timeText(ms) {
        if (!ms) return "";
        var d = new Date(Number(ms));
        function p(n) {
          return String(n).padStart(2, "0");
        }
        return p(d.getHours()) + ":" + p(d.getMinutes()) + ":" + p(d.getSeconds());
      }
      function dateText(ms) {
        if (!ms) return "\u2014";
        var d = new Date(Number(ms));
        function p(n) {
          return String(n).padStart(2, "0");
        }
        return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
      }
      function Card(props) {
        var cls = prefix + "-scard" + (props.span ? " " + prefix + "-span-" + props.span : "");
        return h(
          "section",
          { className: cls },
          props.title || props.right ? h(
            "div",
            { className: prefix + "-chead" },
            h("span", { className: prefix + "-ctitle" }, props.title),
            props.note ? h("span", { className: prefix + "-cnote" }, props.note) : null,
            props.right ? h("span", { style: { marginLeft: "auto" } }, props.right) : null
          ) : null,
          props.children
        );
      }
      function Kpi(props) {
        var tone = props.tone ? " " + prefix + "-" + props.tone : "";
        return h(
          "div",
          { className: prefix + "-kpi" + tone },
          h("div", { className: prefix + "-kpi-l" }, ico(props.icon, 13), props.label),
          h(
            "div",
            { className: prefix + "-kpi-v" },
            props.value === null || props.value === void 0 ? "\u2014" : typeof props.value === "number" ? num(props.lang, props.value) : props.value,
            props.unit ? h("span", { className: prefix + "-kpi-u" }, props.unit) : null
          ),
          props.hint ? h("div", { className: prefix + "-kpi-h" }, props.hint) : null
        );
      }
      function Donut(props) {
        var data = (props.data || []).filter(function(d) {
          return Number(d.count) > 0;
        });
        var total = Number(props.total || 0);
        var size = props.size || 168;
        var r = size / 2 - 16;
        var c = 2 * Math.PI * r;
        var offset = 0;
        var aria = props.aria || data.map(function(d) {
          return d.label + " " + d.count;
        }).join("\uFF0C");
        return h(
          "div",
          { className: prefix + "-donut" },
          h(
            "svg",
            { width: size, height: size, viewBox: "0 0 " + size + " " + size, role: "img", "aria-label": aria },
            h("circle", { cx: size / 2, cy: size / 2, r, fill: "none", stroke: "var(--dsw-alias-bg-skeleton)", strokeWidth: 18 }),
            total > 0 ? data.map(function(d, i) {
              var len = Number(d.count) / total * c;
              var seg = h("circle", {
                key: d.key || d.label || i,
                cx: size / 2,
                cy: size / 2,
                r,
                fill: "none",
                stroke: d.color || COLORS[i % COLORS.length],
                strokeWidth: 18,
                strokeDasharray: len + " " + (c - len),
                strokeDashoffset: -offset,
                transform: "rotate(-90 " + size / 2 + " " + size / 2 + ")",
                strokeLinecap: "butt"
              }, h("title", null, d.label + "\uFF1A" + d.count + (showNote && d.note ? "\uFF08" + d.note + "\uFF09" : "")));
              offset += len;
              return seg;
            }) : null,
            h("text", { x: size / 2, y: size / 2 - 2, textAnchor: "middle", fill: "var(--dsw-alias-label-primary)", fontSize: 24, fontWeight: 650 }, num(props.lang, total)),
            h("text", { x: size / 2, y: size / 2 + 18, textAnchor: "middle", fill: "var(--dsw-alias-label-tertiary)", fontSize: 11 }, props.centerLabel || "")
          ),
          h("div", { className: prefix + "-legend" }, (props.data || []).map(function(d, i) {
            return h(
              "div",
              { key: d.key || d.label || i, className: prefix + "-leg" },
              h("span", { className: prefix + "-dot", style: { background: d.color || COLORS[i % COLORS.length] } }),
              h("span", null, d.label, showNote && d.note ? h("i", { className: prefix + "-leg-note" }, "\xB7 " + d.note) : null),
              h("b", null, num(props.lang, d.count))
            );
          }))
        );
      }
      function BarList(props) {
        var data = props.data || [];
        var max = Number(props.max || 0) || data.reduce(function(m, d) {
          return Math.max(m, Number(d.value || 0));
        }, 0) || 1;
        return h("div", { className: prefix + "-bars" }, data.map(function(d, i) {
          var v = Number(d.value || 0);
          return h(
            "div",
            { key: d.key || d.label || i, className: prefix + "-bar" },
            h("span", { className: prefix + "-bar-l", title: d.title || d.label }, d.label),
            h("span", { className: prefix + "-bar-t" }, h("span", { className: prefix + "-bar-f", style: { width: Math.max(2, v / max * 100) + "%", background: d.color || props.color || COLORS[0] } })),
            h("span", { className: prefix + "-bar-v" }, props.format ? props.format(v) : num(props.lang, v))
          );
        }));
      }
      function StackedRows(props) {
        var rows = props.rows || [];
        var keys = props.keys || [];
        return h("div", { className: prefix + "-stack" }, rows.map(function(row, ri) {
          var total = Number(row.total || 0) || 1;
          return h(
            "div",
            { key: row.key || ri },
            h("div", { className: prefix + "-srow-l" }, h("span", null, row.label), h("b", null, num(props.lang, row.total))),
            h("div", { className: prefix + "-strack" }, keys.map(function(k, i) {
              var v = Number(row.parts && row.parts[k.key] || 0);
              if (v <= 0) return null;
              return h("span", {
                key: k.key,
                className: prefix + "-seg-f",
                title: k.label + " " + v,
                style: { width: v / total * 100 + "%", background: k.color || COLORS[i % COLORS.length] }
              });
            }))
          );
        }));
      }
      function useWidth() {
        if (typeof React.useRef !== "function" || typeof React.useEffect !== "function") return [null, 0];
        var state = React.useState(0);
        var ref = React.useRef(null);
        var setWidth = state[1];
        var useIso = React.useLayoutEffect || React.useEffect;
        useIso(function() {
          var node = ref.current;
          if (!node) return void 0;
          function read() {
            var w = node.clientWidth || 0;
            if (w > 0) setWidth(w);
          }
          read();
          if (typeof ResizeObserver === "undefined") return void 0;
          var ro = new ResizeObserver(read);
          ro.observe(node);
          return function() {
            ro.disconnect();
          };
        }, []);
        return [ref, state[0]];
      }
      function Trend(props) {
        var data = props.data || [];
        var series = props.series || [];
        var lang = props.lang;
        var fmt = typeof props.format === "function" ? props.format : function(v) {
          return num(lang, v);
        };
        var visible = props.visible || null;
        var shown = series.filter(function(s) {
          return !visible || visible[s.key] !== false;
        });
        if (!data.length) return h("div", { className: prefix + "-empty" }, props.emptyText || "\u6682\u65E0\u6570\u636E");
        var size = useWidth();
        var width = Math.max(260, size[1] || props.width || 640);
        var height = props.height || 200;
        var left = props.left || 60, right = 12, top = 14, bottom = 26;
        var pw = width - left - right, ph = height - top - bottom;
        var max = 0;
        data.forEach(function(d) {
          shown.forEach(function(s) {
            max = Math.max(max, Math.abs(Number(d[s.key] || 0)));
          });
        });
        var raw = Math.max(max, 1) / 4;
        var exp = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10));
        var norm = raw / exp;
        var mult = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10;
        var step = mult * exp;
        var axisMax = step * 4;
        function x(i2) {
          return left + (data.length <= 1 ? pw / 2 : i2 / (data.length - 1) * pw);
        }
        function y(v) {
          return top + ph - Math.max(0, Number(v) || 0) / axisMax * ph;
        }
        var active = typeof props.active === "number" ? props.active : null;
        var band = data.length > 1 ? pw / (data.length - 1) : pw;
        var labelIdx = [];
        var labelStep = Math.max(1, Math.ceil(data.length / 8));
        for (var i = 0; i < data.length; i += labelStep) labelIdx.push(i);
        if (labelIdx[labelIdx.length - 1] !== data.length - 1) labelIdx.push(data.length - 1);
        var aria = props.aria || shown.map(function(s) {
          return s.label + " " + data.reduce(function(n, d) {
            return n + Number(d[s.key] || 0);
          }, 0);
        }).join("\uFF0C");
        var ticks = [];
        for (var t = 0; t <= 4; t++) ticks.push(step * t);
        var children = [];
        if (typeof props.onHover === "function") {
          children.push(h("rect", {
            key: "hit-area",
            x: left,
            y: top,
            width: pw,
            height: ph,
            className: prefix + "-trend-hit",
            onMouseLeave: function() {
              props.onHover(null);
            }
          }));
          data.forEach(function(d, di) {
            children.push(h("rect", {
              key: "hit" + di,
              x: x(di) - band / 2,
              y: top,
              width: band,
              height: ph,
              className: prefix + "-trend-slot",
              onMouseEnter: function() {
                props.onHover(di);
              }
            }));
          });
        }
        ticks.forEach(function(v, ti) {
          children.push(h(
            "g",
            { key: "t" + ti },
            h("line", { x1: left, x2: width - right, y1: y(v), y2: y(v), stroke: "var(--dsw-alias-border-l1)", strokeWidth: 1 }),
            h("text", { x: left - 8, y: y(v) + 3, textAnchor: "end", fontSize: 11, fill: "var(--dsw-alias-label-tertiary)" }, fmt(v))
          ));
        });
        if (active !== null && data[active]) {
          children.push(h("line", {
            key: "cross",
            x1: x(active),
            y1: top,
            x2: x(active),
            y2: top + ph,
            className: prefix + "-trend-cross"
          }));
        }
        shown.forEach(function(s, si) {
          var color = s.color || COLORS[series.indexOf(s) % COLORS.length];
          var pts = data.map(function(d, di) {
            return x(di) + "," + y(d[s.key]);
          }).join(" ");
          if (data.length > 1) {
            children.push(h("polyline", {
              key: "line" + s.key,
              points: pts,
              fill: "none",
              stroke: color,
              strokeWidth: 2,
              strokeLinejoin: "round",
              strokeLinecap: "round",
              // className 供插件用自有色调样式挂靠，也方便测试按系列归类
              className: prefix + "-trend-line" + (s.className ? " " + s.className : "")
            }));
          }
          data.forEach(function(d, di) {
            children.push(h("circle", {
              key: "dot" + s.key + di,
              cx: x(di),
              cy: y(d[s.key]),
              fill: color,
              r: di === active ? 5 : 3,
              className: prefix + "-trend-dot" + (di === active ? " is-hot" : "")
            }, h("title", null, labelOf(d, di) + " \xB7 " + s.label + " " + fmt(d[s.key]) + (props.note ? " \xB7 " + props.note(d) : ""))));
          });
        });
        function labelOf(d, di) {
          if (typeof props.label === "function") return props.label(d, di);
          return String(d.bucket === void 0 ? di + 1 : d.bucket).slice(5);
        }
        labelIdx.forEach(function(di) {
          children.push(h("text", { key: "x" + di, x: x(di), y: height - 8, textAnchor: "middle", fontSize: 11, fill: "var(--dsw-alias-label-tertiary)" }, labelOf(data[di], di)));
        });
        var legend = props.showLegend === false ? null : h("div", { className: prefix + "-tlegend" }, series.map(function(s, si) {
          var off = !!(visible && visible[s.key] === false);
          var color = s.color || COLORS[si % COLORS.length];
          var inner = [h("span", { key: "d", className: prefix + "-dot", style: { background: color } }), s.label];
          if (typeof props.onToggle !== "function") {
            return h("span", { key: s.key, className: prefix + "-tleg-item" + (off ? " off" : "") }, inner);
          }
          return h("button", {
            key: s.key,
            type: "button",
            className: prefix + "-tleg-item" + (off ? " off" : ""),
            "aria-pressed": !off,
            title: (off ? "\u663E\u793A" : "\u9690\u85CF") + s.label,
            onClick: function() {
              props.onToggle(s.key);
            }
          }, inner);
        }));
        return h(
          "div",
          { className: prefix + "-trend-wrap", ref: size[0] },
          h("svg", { className: prefix + "-trend", viewBox: "0 0 " + width + " " + height, width, height, role: "img", "aria-label": aria }, children),
          legend
        );
      }
      function Histogram(props) {
        var data = props.data || [];
        var max = data.reduce(function(m, d) {
          return Math.max(m, Number(d.count || 0));
        }, 0) || 1;
        return h(
          "div",
          { className: prefix + "-hist", role: "img", "aria-label": props.aria || data.map(function(d) {
            return d.label + " " + d.count;
          }).join("\uFF0C") },
          data.map(function(d, i) {
            return h(
              "div",
              { key: d.key || d.label || i, className: prefix + "-hbar", title: d.label + "\uFF1A" + d.count },
              h("span", { className: prefix + "-hbar-v" }, num(props.lang, d.count)),
              h("span", { className: prefix + "-hbar-f", style: { height: Math.max(2, Number(d.count || 0) / max * 100) + "%", background: d.color || props.color || COLORS[0] } }),
              h("span", { className: prefix + "-hbar-l" }, d.label)
            );
          })
        );
      }
      function DataTable(props) {
        var cols = props.columns || [];
        var rows = props.rows || [];
        if (!rows.length) return h("div", { className: prefix + "-empty" }, props.empty || "\u6682\u65E0\u6570\u636E");
        return h("div", { className: prefix + "-table-scroll", tabIndex: 0, role: "region", "aria-label": props.lang === "en" ? "Data table" : "\u6570\u636E\u8868\u683C" }, h(
          "table",
          { className: prefix + "-table" },
          h("thead", null, h("tr", null, cols.map(function(c) {
            return h("th", { key: c.key, className: c.num ? prefix + "-num" : "" }, c.label);
          }))),
          h("tbody", null, rows.map(function(row, ri) {
            return h("tr", { key: row.id || row.key || ri }, cols.map(function(c) {
              return h("td", { key: c.key, className: c.num ? prefix + "-num" : "" }, c.render ? c.render(row) : row[c.key]);
            }));
          }))
        ));
      }
      function RangeSwitch(props) {
        var custom = props.custom || null;
        var from = custom && custom.from ? custom.from : "";
        var to = custom && custom.to ? custom.to : "";
        function setDate(key, value) {
          if (typeof props.onCustomChange !== "function") return;
          var next = { from, to };
          next[key] = value;
          props.onCustomChange(next);
        }
        return h(
          "div",
          { className: prefix + "-stoolbar" },
          h("div", { className: prefix + "-seg", role: "group", "aria-label": props.aria || "\u65F6\u95F4\u8303\u56F4" }, (props.options || []).map(function(o) {
            return h("button", {
              key: o.key,
              type: "button",
              className: o.key === props.value ? prefix + "-on" : "",
              "aria-pressed": !!props.value && o.key === props.value,
              onClick: function() {
                props.onChange(o.key);
              }
            }, o.label);
          })),
          h(
            "div",
            { className: prefix + "-range", role: "group", "aria-label": props.customAria || "\u81EA\u5B9A\u4E49\u65E5\u671F\u8303\u56F4" },
            h(DP.RangePicker, {
              React,
              h,
              prefix,
              lang: props.lang,
              label: props.customAria || "\u81EA\u5B9A\u4E49\u65E5\u671F\u8303\u56F4",
              value: { from, to },
              max: props.today || void 0,
              clearable: false,
              onChange: function(next) {
                if (typeof props.onCustomChange !== "function") return;
                props.onCustomChange({ from: next.from, to: next.to });
              }
            }),
            from || to ? h("button", {
              type: "button",
              className: prefix + "-clear",
              "aria-label": props.clearLabel || "\u6E05\u9664\u81EA\u5B9A\u4E49\u8303\u56F4",
              title: props.clearLabel || "\u6E05\u9664\u81EA\u5B9A\u4E49\u8303\u56F4",
              onClick: function() {
                if (props.onCustomClear) props.onCustomClear();
              }
            }, "\xD7") : null
          ),
          props.customHint ? h("span", { className: prefix + "-hint", role: "status" }, props.customHint) : null,
          h("button", { type: "button", className: prefix + "-ghost", disabled: !!props.loading, onClick: props.onRefresh }, ico("refresh", 13), props.refreshLabel || "\u5237\u65B0"),
          h("span", { className: prefix + "-muted" }, props.generatedAt ? (props.timeLabel || "\u622A\u81F3") + " " + timeText(props.generatedAt) : ""),
          props.right ? h("span", { style: { marginLeft: "auto" } }, props.right) : null
        );
      }
      function Empty(props) {
        return h("div", { className: prefix + "-empty" }, props.text || "\u6682\u65E0\u6570\u636E");
      }
      function Skeleton() {
        return h(
          "div",
          { className: prefix + "-sgrid" },
          h("div", { className: prefix + "-kpis" }, [0, 1, 2, 3].map(function(i) {
            return h(
              "div",
              { key: i, className: prefix + "-kpi" },
              h("div", { className: prefix + "-sk", style: { width: "40%" } }),
              h("div", { className: prefix + "-sk", style: { width: "65%", height: 26 } })
            );
          })),
          [0, 1].map(function(i) {
            return h(
              "div",
              { key: "c" + i, className: prefix + "-scard " + prefix + "-span-6" },
              h("div", { className: prefix + "-sk", style: { width: "30%" } }),
              h("div", { className: prefix + "-sk", style: { height: 120 } })
            );
          })
        );
      }
      function ErrorBar(props) {
        return h(
          "div",
          { className: prefix + "-err", role: "alert" },
          h("span", null, props.message),
          props.onRetry ? h("button", { type: "button", className: prefix + "-ghost", onClick: props.onRetry }, props.retryLabel || "\u91CD\u8BD5") : null
        );
      }
      function Warnings(props) {
        var items = props.items || [];
        if (!items.length) return null;
        return h("div", { className: prefix + "-warn", role: "status" }, items.map(function(w) {
          return w.message;
        }).join("\uFF1B"));
      }
      return {
        Card,
        Kpi,
        Donut,
        BarList,
        StackedRows,
        Trend,
        Histogram,
        DataTable,
        RangeSwitch,
        Empty,
        Skeleton,
        ErrorBar,
        Warnings,
        num,
        pct,
        timeText,
        dateText,
        colors: COLORS,
        useWidth
      };
    }
    function makeCharts(prefix, options) {
      var opts = options || {};
      if (typeof document !== "undefined" && !document.getElementById(prefix + "-charts-css")) {
        var el = document.createElement("style");
        el.id = prefix + "-charts-css";
        el.textContent = css(prefix, opts.styles);
        document.head.appendChild(el);
      }
      return primitives(prefix, opts);
    }
    module2.exports = { makeCharts, primitives, css, colors: COLORS };
  }
});

// packages/addons/tasks/client/stats/trend-interaction.cjs
var require_trend_interaction = __commonJS({
  "packages/addons/tasks/client/stats/trend-interaction.cjs"(exports2, module2) {
    function isVisible(hidden, key) {
      return !(hidden && hidden[key]);
    }
    function visibleSeries(series, hidden) {
      return (series || []).filter(function(s) {
        return s && isVisible(hidden, s.key);
      });
    }
    function rangeMax(data, series, hidden) {
      if (!data || !data.length) return 1;
      var list = visibleSeries(series, hidden);
      var max = 1;
      (data || []).forEach(function(d) {
        list.forEach(function(s) {
          max = Math.max(max, Number(d[s.key] || 0));
        });
      });
      return Math.ceil(max * 1.15) || 1;
    }
    function toggle(hidden, series, key) {
      var next = Object.assign({}, hidden);
      if (isVisible(hidden, key)) {
        if (visibleSeries(series, hidden).length <= 1) return { hidden, blocked: true };
        next[key] = true;
      } else {
        delete next[key];
      }
      return { hidden: next, blocked: false };
    }
    function indexAt(ratio, length) {
      if (!length) return 0;
      var i = Math.round(Number(ratio) * (length - 1));
      if (!isFinite(i)) return 0;
      return Math.min(length - 1, Math.max(0, i));
    }
    function moveIndex(index, delta, length) {
      if (!length) return 0;
      if (index === null || index === void 0 || index < 0) return delta > 0 ? 0 : length - 1;
      return Math.min(length - 1, Math.max(0, index + delta));
    }
    function tipAnchor(ratio, plotLeftPct, plotWidthPct) {
      var r = Math.min(1, Math.max(0, Number(ratio) || 0));
      var left = plotLeftPct + r * plotWidthPct;
      var flip = left > 72 ? "right" : left < 18 ? "left" : "center";
      return { left: Math.round(left * 100) / 100, flip };
    }
    function tipTransform(flip) {
      if (flip === "right") return "translateX(-100%)";
      if (flip === "left") return "translateX(0)";
      return "translateX(-50%)";
    }
    function tipRows(data, series, hidden, index) {
      var row = (data || [])[index];
      if (!row) return [];
      return visibleSeries(series, hidden).map(function(s) {
        return { key: s.key, label: s.label, color: s.color, value: Number(row[s.key] || 0) };
      });
    }
    function summaryText(data, series, hidden, sep) {
      var list = visibleSeries(series, hidden);
      return list.map(function(s) {
        return s.label + " " + (data || []).reduce(function(n, d) {
          return n + Number(d[s.key] || 0);
        }, 0);
      }).join(sep || "\uFF0C");
    }
    module2.exports = {
      isVisible,
      visibleSeries,
      rangeMax,
      toggle,
      indexAt,
      moveIndex,
      tipAnchor,
      tipTransform,
      tipRows,
      summaryText
    };
  }
});

// packages/addons/tasks/client/stats/charts.cjs
var require_charts = __commonJS({
  "packages/addons/tasks/client/stats/charts.cjs"(exports2, module2) {
    var React = require("react");
    var h = React.createElement;
    var DP = require_date_picker();
    var LIB = require_stats_charts();
    var COLORS = [
      "var(--dsw-alias-state-business-primary)",
      "var(--dsw-alias-state-success-primary)",
      "var(--dsw-alias-state-warn-primary)",
      "var(--dsw-alias-state-error-primary)",
      "var(--dsw-alias-state-done-primary)",
      "var(--dsw-alias-state-idle-primary)"
    ];
    var STATUS_COLORS = { "0": COLORS[0], "1": COLORS[3], "2": COLORS[1], "4": COLORS[2] };
    function css(prefix) {
      return [
        ".@-table-link{border:0;padding:0;background:none;font:inherit;color:var(--dsw-alias-brand-primary);text-align:left;cursor:pointer}.@-table-link:hover{text-decoration:underline}.@-table-link:focus-visible{outline:2px solid currentColor;outline-offset:3px}.@-recent-difficulty{white-space:nowrap}.@-recent-reason{opacity:.65}",
        ".@-stats{display:flex;flex-direction:column;gap:18px;padding:4px 2px 24px;color:var(--dsw-alias-label-primary)}",
        ".@-stoolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
        ".@-seg{display:inline-flex;border:1px solid var(--dsw-alias-border-l2);border-radius:9px;overflow:hidden;background:var(--dsw-alias-bg-layer-1)}",
        ".@-seg button{appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-secondary);font-size:12px;padding:6px 10px;cursor:pointer;white-space:nowrap}",
        ".@-seg button.@-on{background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary-inverted)}",
        ".@-range{display:inline-flex;align-items:center;gap:4px}",
        ".@-date{appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-secondary);font-family:inherit;font-size:12px;padding:4px 2px;width:116px;outline:none}",
        ".@-date::-webkit-calendar-picker-indicator{opacity:.55;cursor:pointer}",
        ".@-dash{color:var(--dsw-alias-label-tertiary);font-size:12px}",
        ".@-clear{appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-tertiary);font-size:14px;line-height:1;padding:2px 4px;cursor:pointer;border-radius:4px}",
        ".@-clear:hover{color:var(--dsw-alias-state-error-primary);background:var(--dsw-alias-bg-skeleton)}",
        ".@-hint{font-size:11px;color:var(--dsw-alias-state-error-primary);white-space:nowrap}",
        ".@-ghost{appearance:none;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);border-radius:8px;font-size:12px;padding:6px 10px;cursor:pointer}",
        ".@-ghost:hover{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}",
        ".@-muted{color:var(--dsw-alias-label-tertiary);font-size:12px}",
        // 时间线排行：条数选择、粘顶表头、斑马纹与零值收敛，颜色全部来自主题 token。
        ".@-tl-limit{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--dsw-alias-label-secondary)}",
        ".@-tl-limit-l{opacity:.75}",
        ".@-tl-select{appearance:none;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;padding:4px 8px;cursor:pointer}",
        ".@-tl-select:hover{border-color:var(--dsw-alias-brand-primary)}",
        ".@-tl-select:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}",
        ".@-tl-count{display:flex;align-items:center;gap:6px;font-size:11.5px;color:var(--dsw-alias-label-tertiary);margin:2px 0 6px;flex-wrap:wrap}",
        ".@-tl-trunc{color:var(--dsw-alias-state-warn-primary)}",
        ".@-tl-scroll{max-width:100%;overflow-x:auto;border-radius:10px}",
        ".@-tl-scroll:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}",
        ".@-tl-table{width:100%;border-collapse:separate;border-spacing:0;font-size:12.5px}",
        ".@-tl-table thead th{position:sticky;top:0;z-index:1;background:var(--dsw-alias-bg-layer-1)}",
        ".@-tl-th-name{text-align:left}",
        ".@-tl-th-act{text-align:left}",
        ".@-tl-row td{transition:background .12s ease}",
        ".@-tl-row.alt td{background:color-mix(in oklab,var(--dsw-alias-label-primary) 3%,transparent)}",
        ".@-tl-row:hover td{background:color-mix(in oklab,var(--dsw-alias-brand-primary) 6%,transparent)}",
        ".@-tl-row.on td{background:color-mix(in oklab,var(--dsw-alias-brand-primary) 9%,transparent)}",
        ".@-tl-name{min-width:200px;max-width:420px}",
        ".@-tl-toggle{appearance:none;display:inline-flex;align-items:center;gap:6px;max-width:100%;border:0;background:none;padding:0;margin:0;font:inherit;color:var(--dsw-alias-label-primary);cursor:pointer;text-align:left}",
        ".@-tl-toggle svg{flex:none;opacity:.5}",
        ".@-tl-toggle:hover .@-tl-title{color:var(--dsw-alias-brand-primary)}",
        ".@-tl-toggle:hover svg{opacity:.9}",
        ".@-tl-toggle:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:3px;border-radius:6px}",
        ".@-tl-title{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:520}",
        ".@-tl-zero{color:var(--dsw-alias-label-tertiary);opacity:.55;font-variant-numeric:tabular-nums}",
        ".@-tl-rate-cell{width:132px}",
        ".@-tl-rate{display:inline-flex;align-items:center;gap:6px;justify-content:flex-end;width:100%}",
        ".@-tl-rate-track{position:relative;flex:1;min-width:38px;max-width:72px;height:5px;border-radius:3px;background:color-mix(in oklab,var(--dsw-alias-label-primary) 10%,transparent);overflow:hidden}",
        ".@-tl-rate-fill{display:block;height:100%;border-radius:3px;background:var(--dsw-alias-state-idle-primary);transition:width .2s ease}",
        ".@-tl-rate.ok .@-tl-rate-fill{background:var(--dsw-alias-state-business-primary)}",
        ".@-tl-rate.full .@-tl-rate-fill{background:var(--dsw-alias-state-success-primary)}",
        ".@-tl-rate.low .@-tl-rate-fill{background:var(--dsw-alias-state-warn-primary)}",
        ".@-tl-rate-v{font-variant-numeric:tabular-nums;font-size:12px;color:var(--dsw-alias-label-secondary);min-width:44px;text-align:right}",
        ".@-tl-badge{display:inline-block;min-width:20px;padding:1px 6px;border-radius:999px;font-size:11.5px;font-weight:600;color:var(--dsw-alias-state-error-primary);background:color-mix(in oklab,var(--dsw-alias-state-error-primary) 14%,transparent)}",
        ".@-tl-act{white-space:nowrap;color:var(--dsw-alias-label-tertiary)}",
        ".@-tl-members-row td{background:color-mix(in oklab,var(--dsw-alias-label-primary) 4%,transparent);border-bottom:1px solid var(--dsw-alias-border-l2)}",
        ".@-tl-members{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:4px 2px;font-size:12px;color:var(--dsw-alias-label-secondary)}",
        ".@-tl-mem-label{font-weight:600;color:var(--dsw-alias-label-tertiary);font-size:11.5px}",
        ".@-tl-chips{display:flex;flex-wrap:wrap;gap:6px;min-width:0}",
        ".@-tl-chip{max-width:240px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:2px 8px;border-radius:999px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);font-size:11.5px}",
        ".@-tl-mem-more{color:var(--dsw-alias-label-tertiary);font-size:11.5px}",
        ".@-tl-mem-hint{color:var(--dsw-alias-label-tertiary)}",
        ":where([data-wb-lt760]) .@-tl-table{min-width:620px}:where([data-wb-lt760]) .@-tl-name{min-width:170px;max-width:240px}:where([data-wb-lt760]) .@-tl-rate-cell{width:104px}:where([data-wb-lt760]) .@-tl-limit-l{display:none}:where([data-wb-lt760]) .@-tl-act{display:none}:where([data-wb-lt760]) .@-tl-th-act{display:none}",
        // 「任务节点」全局范围选择器：按钮 + 可搜索树形浮层，颜色全部来自主题 token。
        ".@-nsp{position:relative;display:inline-flex}",
        ".@-nsp-trigger{appearance:none;display:inline-flex;align-items:center;gap:6px;max-width:240px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);border-radius:8px;font:inherit;font-size:12px;padding:5px 9px;cursor:pointer}",
        ".@-nsp-trigger:hover,.@-nsp-trigger.on{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary)}",
        ".@-nsp-trigger:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}",
        ".@-nsp-trigger-label{opacity:.55;font-size:11px;white-space:nowrap}",
        ".@-nsp-trigger-value{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}",
        ".@-nsp-caret{opacity:.45;font-size:10px}",
        ".@-nsp-pop{position:absolute;right:0;top:calc(100% + 6px);z-index:60;width:288px;max-width:min(88vw,320px);display:flex;flex-direction:column;gap:6px;padding:8px;border-radius:10px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);box-shadow:0 12px 30px color-mix(in oklab,var(--dsw-alias-label-primary) 18%,transparent)}",
        ".@-nsp-search{box-sizing:border-box;width:100%;border:1px solid var(--dsw-alias-border-l2);border-radius:7px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;padding:5px 8px}",
        ".@-nsp-search:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}",
        ".@-nsp-list{max-height:280px;overflow:auto;display:flex;flex-direction:column;gap:1px}",
        ".@-nsp-list:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px;border-radius:7px}",
        ".@-nsp-row{display:flex;align-items:center;gap:6px;min-height:28px;padding:3px 6px;border-radius:7px;cursor:pointer;color:var(--dsw-alias-label-primary);font-size:12.5px}",
        ".@-nsp-row:hover{background:color-mix(in oklab,var(--dsw-alias-label-primary) 6%,transparent)}",
        ".@-nsp-row.keyboard{background:color-mix(in oklab,var(--dsw-alias-brand-primary) 10%,transparent)}",
        ".@-nsp-row.on{background:color-mix(in oklab,var(--dsw-alias-brand-primary) 13%,transparent)}",
        ".@-nsp-row.on .@-nsp-name{color:var(--dsw-alias-brand-primary);font-weight:620}",
        ".@-nsp-ic{display:inline-flex;align-items:center;justify-content:center;width:16px;flex:none;opacity:.55;color:inherit}",
        ".@-nsp-row.on .@-nsp-ic{opacity:.95}",
        ".@-nsp-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
        ".@-nsp-check{display:inline-flex;align-items:center;color:var(--dsw-alias-brand-primary);flex:none}",
        ".@-nsp-empty{padding:10px 8px;color:var(--dsw-alias-label-tertiary);font-size:12px;text-align:center}",
        ".@-nsp-scope{padding:2px 2px 0;color:var(--dsw-alias-label-tertiary);font-size:11.5px;overflow-wrap:anywhere}",
        ":where([data-wb-lt760]) .@-nsp-trigger{max-width:170px}:where([data-wb-lt760]) .@-nsp-trigger-value{max-width:96px}:where([data-wb-lt760]) .@-nsp-pop{width:min(84vw,300px)}",
        // 难度分布的口径切换：轻量 tablist，视觉上与页首时间范围分段保持一致。
        ".@-dims{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:0 0 8px}",
        ".@-dims button{appearance:none;border:1px solid transparent;background:transparent;color:inherit;font:inherit;font-size:11.5px;padding:3px 8px;border-radius:6px;cursor:pointer;opacity:.7;white-space:nowrap}",
        ".@-dims button:hover{background:var(--dsw-alias-bg-skeleton);opacity:1}",
        ".@-dims button[aria-selected=true]{border-color:var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-skeleton);font-weight:600;opacity:1}",
        ".@-dims button:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}",
        ".@-sgrid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:12px}",
        /* 窄档：12 列栅格收成单列，图表与宽表在卡片内横向滚，不再挤压。 */
        ".wbt-compact .@-sgrid{display:flex;flex-direction:column;gap:12px}",
        ".wbt-compact .@-sgrid>*{grid-column:auto;min-width:0}",
        ".wbt-compact .@-card{overflow-x:auto}",
        // 分区容器：把 12 栅格切成「一眼看清 → 结构 → 风险 → 排行 → 明细」几段，
        // 每段自己一条标题带，卡片之间仍按 span 排；段与段之间用更大的间距制造阅读停顿。
        ".@-sect{grid-column:span 12;display:flex;flex-direction:column;gap:8px;min-width:0}",
        ".@-sect-head{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;padding:2px 2px 0}",
        ".@-sect-title{margin:0;font-size:13px;font-weight:650;letter-spacing:.2px;color:var(--dsw-alias-label-primary)}",
        ".@-sect-note{font-size:11px;color:var(--dsw-alias-label-tertiary)}",
        ".@-sect-body{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:12px;min-width:0}",
        ".@-scard{grid-column:span 6;min-width:0;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l2);border-radius:12px;padding:14px 16px}",
        ".@-span-3{grid-column:span 3}.@-span-4{grid-column:span 4}.@-span-6{grid-column:span 6}.@-span-8{grid-column:span 8}.@-span-12{grid-column:span 12}",
        ".@-chead{display:flex;align-items:baseline;gap:8px;margin-bottom:10px;flex-wrap:wrap}",
        ".@-ctitle{font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary)}",
        ".@-cnote{font-size:11px;color:var(--dsw-alias-label-tertiary)}",
        ".@-kpis{grid-column:span 12;display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:12px}",
        // 核心指标与次级指标分两行：核心 4 张给足字号，次级 4 张收紧，避免 8 张 KPI 抢同一层的视觉重量。
        ".@-kpis-main{grid-template-columns:repeat(4,minmax(0,1fr))}",
        ".@-kpis-sub{grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}",
        ".@-kpi-lg{padding:14px 16px}",
        ".@-kpi-lg .@-kpi-v{font-size:30px}",
        ".@-kpi-sm{padding:9px 12px}",
        ".@-kpi-sm .@-kpi-l{font-size:11.5px}",
        ".@-kpi-sm .@-kpi-v{font-size:19px}",
        ".@-kpi-sm .@-kpi-h{font-size:10.5px;margin-top:1px}",
        ".@-kpi{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l2);border-radius:12px;padding:12px 14px;min-width:0}",
        ".@-kpi-l{font-size:12px;color:var(--dsw-alias-label-tertiary);display:flex;align-items:center;gap:6px}",
        ".@-kpi-v{font-size:26px;line-height:1.25;font-weight:650;margin-top:4px;font-variant-numeric:tabular-nums}",
        ".@-kpi-u{font-size:12px;font-weight:400;color:var(--dsw-alias-label-tertiary);margin-left:3px}",
        ".@-kpi-h{font-size:11px;color:var(--dsw-alias-label-tertiary);margin-top:3px}",
        ".@-kpi.@-kpi-tone-danger .@-kpi-v{color:var(--dsw-alias-state-error-primary)}",
        ".@-kpi.@-kpi-tone-warn .@-kpi-v{color:var(--dsw-alias-state-warn-primary)}",
        ".@-kpi.@-kpi-tone-ok .@-kpi-v{color:var(--dsw-alias-state-success-primary)}",
        ".@-donut{display:flex;align-items:center;gap:16px;flex-wrap:wrap}",
        ".@-donut svg{flex:0 0 auto}",
        ".@-legend{display:flex;flex-direction:column;gap:7px;min-width:120px;flex:1}",
        ".@-leg{display:flex;align-items:center;gap:7px;font-size:12px;color:var(--dsw-alias-label-secondary)}",
        ".@-dot{width:8px;height:8px;border-radius:50%;flex:0 0 auto}",
        ".@-leg b{margin-left:auto;font-weight:600;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums}",
        ".@-bars{display:flex;flex-direction:column;gap:9px}",
        ".@-bar{display:grid;grid-template-columns:minmax(72px,1.2fr) 3fr auto;gap:8px;align-items:center;font-size:12px}",
        ".@-bar-l{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--dsw-alias-label-secondary)}",
        ".@-bar-t{display:block;height:8px;border-radius:6px;background:var(--dsw-alias-bg-skeleton);overflow:hidden}",
        ".@-bar-f{display:block;height:100%;border-radius:6px;background:var(--dsw-alias-state-business-primary);min-width:2px}",
        ".@-bar-v{font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-primary);font-weight:600;min-width:34px;text-align:right}",
        ".@-stack{display:flex;flex-direction:column;gap:10px}",
        ".@-srow-l{font-size:12px;color:var(--dsw-alias-label-secondary);margin-bottom:4px;display:flex}",
        ".@-srow-l b{margin-left:auto;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums}",
        ".@-strack{display:flex;height:10px;border-radius:6px;overflow:hidden;background:var(--dsw-alias-bg-skeleton)}",
        ".@-seg-f{height:100%}",
        ".@-hist{display:flex;align-items:flex-end;gap:8px;height:150px;padding-top:16px}",
        ".@-hbar{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:5px;min-width:0;height:100%}",
        ".@-hbar-v{font-size:11px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}",
        ".@-hbar-f{width:100%;max-width:44px;border-radius:5px 5px 0 0;background:var(--dsw-alias-state-business-primary);min-height:2px}",
        ".@-hbar-l{font-size:11px;color:var(--dsw-alias-label-tertiary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}",
        ".@-hbar-link{cursor:pointer;border-radius:6px;padding-top:2px}",
        ".@-hbar-link:hover{background:var(--dsw-alias-bg-skeleton)}",
        ".@-hbar-link:hover .@-hbar-l,.@-hbar-link:focus-visible .@-hbar-l{color:var(--dsw-alias-brand-primary)}",
        ".@-hbar-link:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}",
        ".@-trend{width:100%;height:auto;display:block}",
        ".@-tlegend{display:flex;gap:14px;flex-wrap:wrap;margin-top:6px;font-size:11px;color:var(--dsw-alias-label-tertiary)}",
        ".@-trend-wrap{position:relative}",
        ".@-trend-box{position:relative;border-radius:10px}",
        ".@-trend-box:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}",
        ".@-trend-tip{position:absolute;top:4px;z-index:3;pointer-events:none;display:flex;flex-direction:column;gap:2px;min-width:104px;padding:6px 8px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-layer-1);box-shadow:0 6px 20px color-mix(in srgb,var(--dsw-alias-label-primary) 16%,transparent);font-size:11px;color:var(--dsw-alias-label-primary)}",
        ".@-tip-day{font-size:11.5px;margin-bottom:2px}",
        ".@-tip-row{display:flex;align-items:center;gap:6px;white-space:nowrap}",
        ".@-tip-name{color:var(--dsw-alias-label-secondary)}",
        ".@-tip-row b{margin-left:auto;font-variant-numeric:tabular-nums}",
        ".@-tlegend-item{display:inline-flex;align-items:center;gap:5px;appearance:none;border:0;background:none;padding:2px 0;font:inherit;font-size:11px;color:inherit;cursor:pointer;border-radius:4px}",
        ".@-tlegend-item:hover:not(:disabled){color:var(--dsw-alias-label-primary)}",
        ".@-tlegend-item[aria-pressed=false]{opacity:.45}",
        ".@-tlegend-item[aria-pressed=false] .@-dot{background:transparent;border:1px solid currentColor}",
        ".@-tlegend-item:disabled{cursor:default}",
        ".@-tlegend-item:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}",
        ".@-dot-off{width:8px;height:8px;border-radius:50%;border:1px solid;flex:0 0 auto}",
        ".@-table-scroll{max-width:100%;overflow-x:auto}.@-table{width:100%;border-collapse:collapse;font-size:12px}",
        // 窄屏按列裁剪：统计页的两张排行/明细表在 390px 只保留主列与关键数值列。
        ":where([data-wb-lt600]) .@-table .wbt-c-total, :where([data-wb-lt600]) .@-table .wbt-c-open, :where([data-wb-lt600]) .@-table .wbt-c-difficulty, :where([data-wb-lt600]) .@-table .wbt-c-tabletitle{display:none}:where([data-wb-lt600]) .@-table th, :where([data-wb-lt600]) .@-table td{padding-left:6px;padding-right:6px}:where([data-wb-lt600]) .@-table .wbt-table-link{white-space:normal;text-align:left}",
        ".@-table th{text-align:left;font-weight:500;color:var(--dsw-alias-label-tertiary);padding:6px 8px;border-bottom:1px solid var(--dsw-alias-border-l2);white-space:nowrap}",
        ".@-table td{padding:7px 8px;border-bottom:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary);vertical-align:top}",
        ".@-table tr:last-child td{border-bottom:0}",
        ".@-table th.@-num,.@-table td.@-num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}",
        ".@-empty{padding:26px 8px;text-align:center;color:var(--dsw-alias-label-tertiary);font-size:12px}",
        ".@-err{display:flex;align-items:center;gap:10px;background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 8%,transparent);border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 30%,transparent);color:var(--dsw-alias-state-error-primary);border-radius:10px;padding:10px 12px;font-size:12px}",
        ".@-warnbar{grid-column:span 12;border:1px dashed var(--dsw-alias-state-warn-primary);border-radius:10px;padding:9px 12px;font-size:12px;color:var(--dsw-alias-state-warn-primary);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 6%,transparent)}",
        ".@-sk{height:14px;border-radius:6px;background:var(--dsw-alias-bg-skeleton);margin:7px 0;animation:@-pulse 1.2s ease-in-out infinite}",
        "@keyframes @-pulse{0%,100%{opacity:.55}50%{opacity:1}}",
        /* 卡片跨列与 KPI 排布由窄档声明承担（.wbt-compact），媒体查询只留字号与高度这类像素细节。 */
        ".wbt-compact .@-scard,.wbt-compact .@-span-3,.wbt-compact .@-span-4,.wbt-compact .@-span-6,.wbt-compact .@-span-8{grid-column:auto}",
        ".wbt-compact .@-kpis,.wbt-compact .@-kpis-main,.wbt-compact .@-kpis-sub{grid-template-columns:repeat(2,minmax(0,1fr))}",
        ":where([data-wb-lt600]) .@-stats{padding-bottom:16px;gap:14px}:where([data-wb-lt600]) .@-hist{height:130px}:where([data-wb-lt600]) .@-kpi-v{font-size:22px}:where([data-wb-lt600]) .@-kpi-lg .@-kpi-v{font-size:24px}:where([data-wb-lt600]) .@-kpi-sm .@-kpi-v{font-size:18px}",
        "@media (prefers-reduced-motion:reduce){.@-sk{animation:none}}",
        require_date_picker_styles()(prefix)
      ].join("\n").replace(/@-/g, prefix + "-");
    }
    function makeCharts(prefix) {
      if (typeof document !== "undefined" && !document.getElementById(prefix + "-charts-css")) {
        var el = document.createElement("style");
        el.id = prefix + "-charts-css";
        el.textContent = css(prefix);
        document.head.appendChild(el);
      }
      var base = LIB.primitives(prefix);
      var num = base.num, pct = base.pct, timeText = base.timeText, dateText = base.dateText;
      var Donut = base.Donut, BarList = base.BarList, StackedRows = base.StackedRows;
      var ErrorBar = base.ErrorBar, Empty = base.Empty, Skeleton = base.Skeleton;
      function Card(props) {
        var cls = prefix + "-scard" + (props.span ? " " + prefix + "-span-" + props.span : "");
        return h(
          "section",
          { className: cls },
          props.title || props.right ? h(
            "div",
            { className: prefix + "-chead" },
            h("span", { className: prefix + "-ctitle" }, props.title),
            props.note ? h("span", { className: prefix + "-cnote" }, props.note) : null,
            props.right ? h("span", { style: { marginLeft: "auto" } }, props.right) : null
          ) : null,
          props.children
        );
      }
      function Section(props) {
        var body = props.children || [];
        var list = Array.isArray(body) ? body.filter(function(n) {
          return n !== null && n !== void 0 && n !== false;
        }) : body;
        if (Array.isArray(list) && !list.length) return null;
        return h(
          "section",
          { className: prefix + "-sect", "aria-label": props.title },
          h(
            "div",
            { className: prefix + "-sect-head" },
            h("h2", { className: prefix + "-sect-title" }, props.title),
            props.note ? h("span", { className: prefix + "-sect-note" }, props.note) : null,
            props.right ? h("span", { className: prefix + "-sect-note", style: { marginLeft: "auto" } }, props.right) : null
          ),
          h("div", { className: prefix + "-sect-body" }, list)
        );
      }
      function Kpi(props) {
        var tone = props.tone ? " " + prefix + "-kpi-tone-" + props.tone : "";
        var size = props.size === "lg" || props.size === "sm" ? " " + prefix + "-kpi-" + props.size : "";
        return h(
          "div",
          { className: prefix + "-kpi" + size + tone },
          h("div", { className: prefix + "-kpi-l" }, props.label),
          h(
            "div",
            { className: prefix + "-kpi-v" },
            props.value === null || props.value === void 0 ? "\u2014" : typeof props.value === "number" ? num(props.lang, props.value) : props.value,
            props.unit ? h("span", { className: prefix + "-kpi-u" }, props.unit) : null
          ),
          props.hint ? h("div", { className: prefix + "-kpi-h" }, props.hint) : null
        );
      }
      function Trend(props) {
        var data = props.data || [];
        var series = props.series || [];
        var size = base.useWidth();
        var width = Math.max(260, size[1] || 640);
        var height = props.height || 200;
        var left = 30, right = 10, top = 12, bottom = 24;
        var pw = width - left - right, ph = height - top - bottom;
        var ix = require_trend_interaction();
        var hiddenS = React.useState({});
        var activeS = React.useState(null);
        var hidden = hiddenS[0];
        var active = activeS[0];
        var visible = ix.visibleSeries(series, hidden);
        var max = ix.rangeMax(data, series, hidden);
        function x(i2) {
          return left + (data.length <= 1 ? pw / 2 : i2 / (data.length - 1) * pw);
        }
        function y(v) {
          return top + ph - Number(v || 0) / max * ph;
        }
        var ticks = [];
        for (var t = 0; t <= 3; t++) ticks.push(Math.round(max / 3 * t));
        var labelIdx = [];
        if (data.length) {
          var step = Math.max(1, Math.floor(data.length / 5));
          for (var i = 0; i < data.length; i += step) labelIdx.push(i);
          if (labelIdx[labelIdx.length - 1] !== data.length - 1) labelIdx.push(data.length - 1);
        }
        var aria = ix.summaryText(data, series, hidden, "\uFF0C");
        var band = data.length > 1 ? pw / (data.length - 1) : pw;
        function bandBox(i2) {
          var bx = Math.max(left, x(i2) - band / 2);
          return { x: bx, width: Math.max(1, Math.min(width - right, x(i2) + band / 2) - bx) };
        }
        var tipLeftPct = left / width * 100, tipWidthPct = pw / width * 100;
        var activeRow = active !== null && data[active] ? data[active] : null;
        var anchor = activeRow ? ix.tipAnchor((x(active) - left) / pw, tipLeftPct, tipWidthPct) : null;
        var tip = activeRow ? h(
          "div",
          {
            className: prefix + "-trend-tip",
            style: { left: anchor.left + "%", transform: ix.tipTransform(anchor.flip) }
          },
          h("b", { className: prefix + "-tip-day" }, String(activeRow.bucket)),
          ix.tipRows(data, series, hidden, active).map(function(r) {
            return h(
              "span",
              { key: r.key, className: prefix + "-tip-row" },
              h("span", { className: prefix + "-dot", style: { background: r.color } }),
              h("span", { className: prefix + "-tip-name" }, r.label),
              h("b", null, num(props.lang, r.value))
            );
          })
        ) : null;
        return h(
          "div",
          { className: prefix + "-trend-wrap", ref: size[0] },
          h(
            "div",
            {
              className: prefix + "-trend-box",
              role: "group",
              tabIndex: 0,
              "aria-label": props.aria || aria,
              onMouseLeave: function() {
                activeS[1](null);
              },
              onBlur: function() {
                activeS[1](null);
              },
              onKeyDown: function(e) {
                if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                  e.preventDefault();
                  activeS[1](ix.moveIndex(active, e.key === "ArrowRight" ? 1 : -1, data.length));
                } else if (e.key === "Escape") {
                  activeS[1](null);
                }
              }
            },
            h(
              "svg",
              { className: prefix + "-trend", viewBox: "0 0 " + width + " " + height, width, height, "aria-hidden": "true" },
              ticks.map(function(v, i2) {
                return h(
                  "g",
                  { key: "t" + i2 },
                  h("line", { x1: left, x2: width - right, y1: y(v), y2: y(v), stroke: "var(--dsw-alias-border-l1)", strokeWidth: 1 }),
                  h("text", { x: left - 6, y: y(v) + 3, textAnchor: "end", fontSize: 11, fill: "var(--dsw-alias-label-tertiary)" }, num(props.lang, v))
                );
              }),
              activeRow ? h("line", {
                className: prefix + "-trend-guide",
                x1: x(active),
                x2: x(active),
                y1: top,
                y2: top + ph,
                stroke: "var(--dsw-alias-border-l2)",
                strokeWidth: 1,
                strokeDasharray: "3 3"
              }) : null,
              visible.map(function(s, si) {
                var pts = data.map(function(d, i2) {
                  return x(i2) + "," + y(d[s.key]);
                }).join(" ");
                return h(
                  "g",
                  { key: s.key },
                  h("polyline", { points: pts, fill: "none", stroke: s.color || COLORS[si % COLORS.length], strokeWidth: 2, strokeLinejoin: "round", strokeLinecap: "round" }),
                  data.map(function(d, i2) {
                    if (data.length > 40 && i2 % 3 !== 0 && i2 !== active) return null;
                    return h("circle", { key: i2, cx: x(i2), cy: y(d[s.key]), r: i2 === active ? 4 : 2.4, fill: s.color || COLORS[si % COLORS.length] });
                  })
                );
              }),
              labelIdx.map(function(i2) {
                var textAnchor = i2 === data.length - 1 ? "end" : "middle";
                return h("text", { key: "x" + i2, x: x(i2), y: height - 6, textAnchor, fontSize: 9, fill: "var(--dsw-alias-label-tertiary)" }, String(data[i2].bucket).slice(5));
              }),
              data.map(function(d, i2) {
                var box = bandBox(i2);
                return h("rect", {
                  key: "h" + i2,
                  x: box.x,
                  y: top,
                  width: box.width,
                  height: ph + 8,
                  fill: "transparent",
                  style: { cursor: "crosshair" },
                  onMouseEnter: function() {
                    activeS[1](i2);
                  },
                  onTouchStart: function() {
                    activeS[1](i2);
                  }
                });
              })
            ),
            tip
          ),
          h("div", { className: prefix + "-tlegend" }, series.map(function(s, i2) {
            var on = ix.isVisible(hidden, s.key);
            var last = on && ix.visibleSeries(series, hidden).length <= 1;
            return h(
              "button",
              {
                key: s.key,
                type: "button",
                className: prefix + "-tlegend-item",
                "aria-pressed": on ? "true" : "false",
                disabled: last,
                title: last ? props.lang === "en" ? "At least one series stays visible" : "\u81F3\u5C11\u8981\u4FDD\u7559\u4E00\u6761\u66F2\u7EBF" : void 0,
                onClick: function() {
                  var r = ix.toggle(hidden, series, s.key);
                  if (!r.blocked) hiddenS[1](r.hidden);
                }
              },
              h("span", { className: prefix + "-dot" + (on ? "" : " " + prefix + "-dot-off"), style: on ? { background: s.color || COLORS[i2 % COLORS.length] } : { borderColor: s.color || COLORS[i2 % COLORS.length] } }),
              s.label
            );
          }))
        );
      }
      function Histogram(props) {
        var data = props.data || [];
        var max = data.reduce(function(m, d) {
          return Math.max(m, Number(d.count || 0));
        }, 0) || 1;
        var interactive = typeof props.onSelect === "function";
        var hint = props.selectHint || "";
        return h(
          "div",
          { className: prefix + "-hist", role: interactive ? "group" : "img", "aria-label": props.aria || data.map(function(d) {
            return d.label + " " + d.count;
          }).join("\uFF0C") },
          data.map(function(d, i) {
            var count = Number(d.count || 0), canPick = interactive && count > 0;
            return h(
              "div",
              {
                key: d.key || d.label || i,
                className: prefix + "-hbar" + (canPick ? " " + prefix + "-hbar-link" : ""),
                title: canPick && hint ? d.label + "\uFF1A" + count + " \xB7 " + hint : d.label + "\uFF1A" + count,
                role: canPick ? "button" : void 0,
                tabIndex: canPick ? 0 : void 0,
                "aria-label": canPick ? d.label + "\uFF1A" + count + (hint ? "\uFF0C" + hint : "") : void 0,
                onClick: canPick ? function() {
                  props.onSelect(d);
                } : void 0,
                onKeyDown: canPick ? function(e) {
                  if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
                    e.preventDefault();
                    props.onSelect(d);
                  }
                } : void 0
              },
              h("span", { className: prefix + "-hbar-v" }, num(props.lang, d.count)),
              h("span", { className: prefix + "-hbar-f", style: { height: Math.max(2, count / max * 100) + "%", background: d.color || props.color || COLORS[0] } }),
              h("span", { className: prefix + "-hbar-l" }, d.label)
            );
          })
        );
      }
      function DataTable(props) {
        var cols = props.columns || [];
        var rows = props.rows || [];
        if (props.missing) return h(Missing, { text: props.missingText });
        if (!rows.length) return h("div", { className: prefix + "-empty" }, props.empty || "\u6682\u65E0\u6570\u636E");
        return h("div", { className: prefix + "-table-scroll", tabIndex: 0, role: "region", "aria-label": props.lang === "en" ? "Data table" : "\u6570\u636E\u8868\u683C" }, h(
          "table",
          { className: prefix + "-table" },
          h("thead", null, h("tr", null, cols.map(function(c) {
            var cls = [c.num ? prefix + "-num" : "", c.className || ""].filter(Boolean).join(" ");
            return h("th", { key: c.key, className: cls || void 0 }, c.label);
          }))),
          h("tbody", null, rows.map(function(row, ri) {
            return h("tr", { key: row.id || row.key || ri }, cols.map(function(c) {
              var cls = [c.num ? prefix + "-num" : "", c.className || ""].filter(Boolean).join(" ");
              return h("td", { key: c.key, className: cls || void 0 }, c.render ? c.render(row) : row[c.key]);
            }));
          }))
        ));
      }
      function DateRangePicker(props) {
        var custom = props.custom || null;
        var from = custom && custom.from ? custom.from : "";
        var to = custom && custom.to ? custom.to : "";
        return h(
          "div",
          { className: prefix + "-stoolbar" },
          (props.options || []).length ? h("div", { className: prefix + "-seg", role: "group", "aria-label": props.aria || "\u65F6\u95F4\u8303\u56F4" }, (props.options || []).map(function(o) {
            return h("button", {
              key: o.key,
              type: "button",
              className: o.key === props.value ? prefix + "-on" : "",
              "aria-pressed": !!props.value && o.key === props.value,
              onClick: function() {
                props.onChange(o.key);
              }
            }, o.label);
          })) : null,
          h(
            "div",
            { className: prefix + "-range", role: "group", "aria-label": props.customAria || "\u81EA\u5B9A\u4E49\u65E5\u671F\u8303\u56F4" },
            h(DP.RangePicker, {
              React,
              h,
              prefix,
              lang: props.lang,
              label: props.customAria || "\u81EA\u5B9A\u4E49\u65E5\u671F\u8303\u56F4",
              value: { from, to },
              max: props.today || void 0,
              clearable: false,
              onChange: function(next) {
                if (typeof props.onCustomChange !== "function") return;
                props.onCustomChange({ from: next.from, to: next.to });
              }
            }),
            from || to ? h("button", {
              type: "button",
              className: prefix + "-clear",
              "aria-label": props.clearLabel || "\u6E05\u9664\u81EA\u5B9A\u4E49\u8303\u56F4",
              title: props.clearLabel || "\u6E05\u9664\u81EA\u5B9A\u4E49\u8303\u56F4",
              onClick: function() {
                if (props.onCustomClear) props.onCustomClear();
              }
            }, "\xD7") : null
          ),
          props.customHint ? h("span", { className: prefix + "-hint", role: "status" }, props.customHint) : null
        );
      }
      function RangeSwitch(props) {
        return h(
          "div",
          { className: prefix + "-stoolbar" },
          h(DateRangePicker, props),
          h("button", { type: "button", className: prefix + "-ghost", disabled: !!props.loading, onClick: props.onRefresh }, props.refreshLabel || "\u5237\u65B0"),
          h("span", { className: prefix + "-muted" }, props.generatedAt ? (props.timeLabel || "\u622A\u81F3") + " " + timeText(props.generatedAt) : ""),
          props.right ? h("span", { style: { marginLeft: "auto" } }, props.right) : null
        );
      }
      function Missing(props) {
        return h("div", { className: prefix + "-empty " + prefix + "-missing", role: "status" }, props.text || "\u6682\u65E0\u6570\u636E");
      }
      function Warnings(props) {
        var items = props.items || [];
        if (!items.length) return null;
        return h("div", { className: prefix + "-warnbar", role: "status" }, items.map(function(w) {
          return w.message;
        }).join("\uFF1B"));
      }
      return {
        Section,
        Card,
        Kpi,
        Donut,
        BarList,
        StackedRows,
        Trend,
        Histogram,
        DataTable,
        RangeSwitch,
        DateRangePicker,
        Empty,
        Missing,
        Skeleton,
        ErrorBar,
        Warnings,
        num,
        pct,
        timeText,
        dateText,
        colors: COLORS,
        statusColors: STATUS_COLORS
      };
    }
    module2.exports = { makeCharts, stylesFor: css };
  }
});

// packages/addons/lib/config-client.cjs
var require_config_client = __commonJS({
  "packages/addons/lib/config-client.cjs"(exports2, module2) {
    "use strict";
    var React = require("react");
    var BASE = "/workbench/api";
    var HOST_DOMAIN = "wb-shell";
    var DEFAULT_TTL = 3e4;
    var cache = /* @__PURE__ */ new Map();
    var inflight = /* @__PURE__ */ new Map();
    var listeners = /* @__PURE__ */ new Map();
    var events = null;
    var eventRefs = 0;
    function domainId(raw) {
      var id = String(raw == null ? "" : raw).trim();
      if (!id) return id;
      if (id.indexOf("wb-addon-") === 0 || id === "wb-shell" || id.indexOf("wb-shell") === 0) return id;
      return "wb-addon-" + id;
    }
    function mergeValues(fallback, values) {
      var out = {};
      var base = fallback && typeof fallback === "object" ? fallback : {};
      var key;
      for (key in base) {
        if (Object.prototype.hasOwnProperty.call(base, key)) out[key] = base[key];
      }
      if (values && typeof values === "object") {
        for (key in values) {
          if (Object.prototype.hasOwnProperty.call(values, key)) out[key] = values[key];
        }
      }
      return out;
    }
    function unwrap(reply) {
      if (reply && typeof reply === "object" && Object.prototype.hasOwnProperty.call(reply, "result")) return reply.result;
      return reply;
    }
    function fetchHost(action, args) {
      return fetch(BASE + "/domains/" + HOST_DOMAIN + "/actions/" + encodeURIComponent(action), {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(args || {})
      }).then(function(res) {
        return res.json().catch(function() {
          return { ok: false, error: "HTTP " + res.status };
        });
      });
    }
    function callHost(api, action, args) {
      if (api && typeof api.call === "function") {
        return Promise.resolve(api.call(action, args)).catch(function(error) {
          return { ok: false, error: String(error && error.message || error) };
        });
      }
      if (typeof fetch !== "function") return Promise.reject(new Error("\u5F53\u524D\u73AF\u5883\u6CA1\u6709 fetch\uFF0C\u8BFB\u4E0D\u5230\u5BBF\u4E3B\u914D\u7F6E\u4E2D\u5FC3"));
      return fetchHost(action, args);
    }
    function toSnapshot(body) {
      var reply = unwrap(body);
      if (!reply || typeof reply !== "object") throw new Error("\u5BBF\u4E3B\u914D\u7F6E\u4E2D\u5FC3\u6CA1\u6709\u8FD4\u56DE\u5FEB\u7167");
      if (reply.error) throw new Error(String(reply.error));
      var declared = reply.declared && typeof reply.declared === "object" ? reply.declared : {};
      return {
        values: reply.values && typeof reply.values === "object" ? reply.values : {},
        items: Array.isArray(declared.items) ? declared.items : [],
        groups: Array.isArray(declared.groups) ? declared.groups : [],
        overrides: reply.overrides && typeof reply.overrides === "object" ? reply.overrides : {},
        schemes: Array.isArray(reply.schemes) ? reply.schemes : [],
        activeSchemeId: reply.activeSchemeId || null
      };
    }
    function notify(domain, payload) {
      var set = listeners.get(domain);
      if (!set) return;
      set.forEach(function(fn) {
        try {
          fn(payload);
        } catch (error) {
        }
      });
    }
    function storeSnapshot(domain, snapshot) {
      cache.set(domain, { at: Date.now(), values: snapshot.values, snapshot });
    }
    function loadSnapshot(api, domain) {
      return callHost(api, "wb.configCenterGet", { domain }).then(toSnapshot);
    }
    function readConfig(api, domain, fallback, ttlMs) {
      domain = domainId(domain);
      var ttl = typeof ttlMs === "number" ? ttlMs : DEFAULT_TTL;
      var hit = cache.get(domain);
      if (hit && Date.now() - hit.at < ttl) return Promise.resolve(mergeValues(fallback, hit.values));
      if (inflight.has(domain)) {
        return inflight.get(domain).then(
          function(values) {
            return mergeValues(fallback, values);
          },
          function() {
            return mergeValues(fallback, hit ? hit.values : null);
          }
        );
      }
      var pending = loadSnapshot(api, domain).then(function(snapshot) {
        storeSnapshot(domain, snapshot);
        notify(domain, { reason: "read", values: snapshot.values });
        return snapshot.values;
      });
      inflight.set(domain, pending);
      var clear = function() {
        inflight.delete(domain);
      };
      pending.then(clear, clear);
      return pending.then(
        function(values) {
          return mergeValues(fallback, values);
        },
        function() {
          return mergeValues(fallback, hit ? hit.values : null);
        }
      );
    }
    function writeConfig(api, domain, values) {
      domain = domainId(domain);
      return callHost(api, "wb.configCenterSet", { domain, values: values || {} }).then(function(body) {
        var snapshot = toSnapshot(body);
        storeSnapshot(domain, snapshot);
        notify(domain, { reason: "set", values: snapshot.values });
        return snapshot.values;
      });
    }
    function invalidateConfig(domain) {
      domain = domainId(domain);
      cache.delete(domain);
    }
    function subscribeConfigChange(api, domain, cb) {
      domain = domainId(domain);
      if (typeof window === "undefined" || typeof window.EventSource !== "function") return function() {
      };
      var set = listeners.get(domain);
      if (!set) {
        set = /* @__PURE__ */ new Set();
        listeners.set(domain, set);
      }
      var handler = typeof cb === "function" ? cb : function() {
      };
      set.add(handler);
      if (!events) {
        events = new window.EventSource(BASE + "/events");
        events.addEventListener("domain-event", function(event) {
          var payload;
          try {
            payload = JSON.parse(event.data);
          } catch (error) {
            return;
          }
          if (!payload || payload.event !== "host.config-changed") return;
          var data = payload.data || {};
          var target = data.domain || payload.domainId;
          if (!target) return;
          invalidateConfig(target);
          notify(target, data);
        });
      }
      eventRefs += 1;
      var closed = false;
      return function() {
        if (closed) return;
        closed = true;
        set.delete(handler);
        if (!set.size) listeners.delete(domain);
        eventRefs -= 1;
        if (eventRefs <= 0 && events) {
          try {
            events.close();
          } catch (error) {
          }
          events = null;
          eventRefs = 0;
        }
      };
    }
    function useConfig(api, domain, fallback, ReactImpl) {
      var R = ReactImpl || React;
      domain = domainId(domain);
      var initial = {
        ready: false,
        values: mergeValues(fallback, null),
        items: [],
        groups: [],
        overrides: {},
        schemes: [],
        activeSchemeId: null,
        error: ""
      };
      var state = R.useState(initial);
      var current = state[0];
      var set = state[1];
      R.useEffect(function() {
        var alive = true;
        loadSnapshot(api, domain).then(
          function(snapshot) {
            if (!alive) return;
            storeSnapshot(domain, snapshot);
            set({
              ready: true,
              values: mergeValues(fallback, snapshot.values),
              items: snapshot.items,
              groups: snapshot.groups,
              overrides: snapshot.overrides,
              schemes: snapshot.schemes,
              activeSchemeId: snapshot.activeSchemeId,
              error: ""
            });
          },
          function(error) {
            if (!alive) return;
            set(function(prev) {
              return {
                ready: true,
                values: prev.values,
                items: prev.items,
                groups: prev.groups,
                overrides: prev.overrides,
                schemes: prev.schemes,
                activeSchemeId: prev.activeSchemeId,
                error: String(error && error.message || error)
              };
            });
          }
        );
        return function() {
          alive = false;
        };
      }, [api, domain]);
      return current;
    }
    module2.exports = {
      domainId,
      useConfig,
      readConfig,
      writeConfig,
      invalidateConfig,
      subscribeConfigChange
    };
  }
});

// packages/addons/tasks/client/stats/task-link.cjs
var require_task_link = __commonJS({
  "packages/addons/tasks/client/stats/task-link.cjs"(exports2, module2) {
    var React = require("react");
    var h = React.createElement;
    module2.exports = function taskTitle(lang, onNavigate) {
      var en = lang === "en";
      return function(row) {
        var title = row.title == null ? "" : String(row.title);
        var id = row.id == null ? "" : String(row.id);
        if (!id || typeof onNavigate !== "function") return title;
        return h("button", {
          type: "button",
          className: "wbt-table-link",
          "data-task-id": id,
          "aria-label": (en ? "Search by task ID: " : "\u6309\u4EFB\u52A1 ID \u68C0\u7D22\uFF1A") + id,
          title: en ? "Search by task ID: " + id : "\u6309\u4EFB\u52A1 ID \u68C0\u7D22\uFF1A" + id,
          onClick: function() {
            onNavigate("tasks", { taskId: id });
          }
        }, title);
      };
    };
  }
});

// packages/addons/tasks/client/item/recent-columns.cjs
var require_recent_columns = __commonJS({
  "packages/addons/tasks/client/item/recent-columns.cjs"(exports2, module2) {
    var React = require("react");
    var h = React.createElement;
    var taskTitle = require_task_link();
    module2.exports = function recentColumns(t, lang, onNavigate, options) {
      var en = lang === "en";
      var cols = [
        { key: "title", label: t.colTitle, render: taskTitle(lang, onNavigate) },
        { key: "difficulty", label: en ? "Difficulty" : "\u96BE\u5EA6", className: "wbt-c-difficulty", render: function(row) {
          var n = Number(row.difficulty);
          if (!(n > 0)) return "\u2014";
          var bounded = Math.min(5, n), full = Math.floor(bounded), half = bounded - full >= 0.5;
          return h(
            "span",
            { className: "wbt-recent-difficulty", "aria-label": (en ? "Difficulty: " : "\u96BE\u5EA6\uFF1A") + n },
            h("span", { "aria-hidden": true }, "\u2605".repeat(full) + (half ? "\u2BEA" : "") + "\u2606".repeat(5 - full - (half ? 1 : 0))),
            " " + n
          );
        } },
        { key: "tableTitle", label: t.colTable, className: "wbt-c-tabletitle", render: function(row) {
          if (row.tableDeleted || !row.tableId) return h("span", { title: en ? "Task table deleted; cannot open" : "\u4EFB\u52A1\u8868\u5DF2\u5220\u9664\uFF0C\u65E0\u6CD5\u6253\u5F00" }, row.tableTitle || (en ? "Deleted task table" : "\u5DF2\u5220\u9664\u4EFB\u52A1\u8868"));
          if (typeof onNavigate !== "function") return row.tableTitle;
          return h("button", {
            type: "button",
            className: "wbt-table-link",
            "aria-label": (en ? "Open task table: " : "\u6253\u5F00\u4EFB\u52A1\u8868\uFF1A") + row.tableTitle,
            onClick: function() {
              onNavigate("tasks", { tableId: String(row.tableId), groupId: row.groupId == null ? null : String(row.groupId), allTableTasks: true });
            }
          }, row.tableTitle);
        } },
        { key: "date", label: t.colDate, render: function(row) {
          return row.date || "\u2014";
        } }
      ];
      if (options && options.owner) {
        cols.splice(2, 0, {
          key: "owner",
          label: t.colOwner || (en ? "Claimed by" : "\u63A5\u53D6\u4EBA"),
          className: "wbt-c-owner",
          render: function(row) {
            var who = row.owner === null || row.owner === void 0 ? "" : String(row.owner).trim();
            return who || "\u2014";
          }
        });
      }
      return cols;
    };
  }
});

// packages/addons/tasks/client/item/ranking-name.cjs
var require_ranking_name = __commonJS({
  "packages/addons/tasks/client/item/ranking-name.cjs"(exports2, module2) {
    var React = require("react");
    var h = React.createElement;
    module2.exports = function rankingName(t, lang, onNavigate, kind) {
      var en = lang === "en", table = kind === "table", workspace = kind === "workspace";
      return { key: "title", label: t.colName, render: function(row) {
        var none = workspace && row.id === "__none__";
        if (!row.id || row.id === "__missing__" || row.id === "__ungrouped__") {
          return h("span", { title: en ? "Deleted task table / unfiled; cannot open" : "\u5DF2\u5220\u9664\u4EFB\u52A1\u8868/\u672A\u5F52\u6863\uFF0C\u65E0\u6CD5\u6253\u5F00" }, row.title);
        }
        if (typeof onNavigate !== "function") return row.title;
        var base = none ? en ? "Open tasks without workspace: " : "\u6253\u5F00\u672A\u5173\u8054\u5DE5\u4F5C\u533A\u7684\u4EFB\u52A1\uFF1A" : en ? table ? "Open task table: " : workspace ? "Open tasks in workspace: " : "Open task group: " : table ? "\u6253\u5F00\u4EFB\u52A1\u8868\uFF1A" : workspace ? "\u6253\u5F00\u5DE5\u4F5C\u533A\u4EFB\u52A1\uFF1A" : "\u6253\u5F00\u4EFB\u52A1\u7EC4\uFF1A";
        return h("button", {
          type: "button",
          className: "wbt-table-link" + (none ? " wbt-muted-link" : ""),
          title: workspace ? row.dir || "" : void 0,
          "aria-label": base + row.title,
          onClick: function() {
            if (none) {
              onNavigate("tasks", { noWorkspace: true, workspaceIds: [], tableId: null, groupId: null });
              return;
            }
            onNavigate("tasks", workspace ? { workspaceIds: [String(row.id)], noWorkspace: false, tableId: null, groupId: null } : table ? { tableId: String(row.id), groupId: row.groupId == null ? null : String(row.groupId), allTableTasks: true } : { groupId: String(row.id), tableId: null });
          }
        }, row.title);
      } };
    };
  }
});

// packages/addons/tasks/client/stats/heatmap-model.cjs
var require_heatmap_model = __commonJS({
  "packages/addons/tasks/client/stats/heatmap-model.cjs"(exports2, module2) {
    var FILTER_TYPES = ["done", "publish", "shutdown", "claimed"];
    var TYPES = FILTER_TYPES.concat(["target"]);
    var LEVELS = [{ min: 1, max: 1, label: "1" }, { min: 2, max: 3, label: "2\u20133" }, { min: 4, max: 6, label: "4\u20136" }, { min: 7, max: null, label: "7+" }];
    var COPY = {
      zh: { title: "\u5E74\u5EA6\u6D3B\u52A8", previous: "\u4E0A\u4E00\u5E74", next: "\u4E0B\u4E00\u5E74", done: "\u5B8C\u6210", publish: "\u53D1\u5E03", shutdown: "\u5173\u95ED", claimed: "\u63A5\u53D6", target: "\u76EE\u6807", empty: { done: "\u672C\u5E74\u5EA6\u6CA1\u6709\u5B8C\u6210\u8BB0\u5F55", publish: "\u672C\u5E74\u5EA6\u6CA1\u6709\u53D1\u5E03\u8BB0\u5F55", shutdown: "\u672C\u5E74\u5EA6\u6CA1\u6709\u5173\u95ED\u8BB0\u5F55", claimed: "\u672C\u5E74\u5EA6\u6CA1\u6709\u63A5\u53D6\u8BB0\u5F55", target: "\u672C\u5E74\u5EA6\u6CA1\u6709\u76EE\u6807\u8BA1\u5212" }, loading: "\u6B63\u5728\u52A0\u8F7D\u5E74\u5EA6\u6D3B\u52A8", error: "\u5E74\u5EA6\u6D3B\u52A8\u52A0\u8F7D\u5931\u8D25", retry: "\u91CD\u8BD5", future: "\u672A\u6765\u65E5\u671F", none: "\u65E0\u6D3B\u52A8", nonePlan: "\u65E0\u8BA1\u5212", clear: "\u6E05\u9664\u6D3B\u52A8\u7B5B\u9009", filter: "\u6D3B\u52A8\u7B5B\u9009", total: "\u6D3B\u52A8\u603B\u6570", dailyCount: "\u6BCF\u65E5\u6B21\u6570", weekdays: ["\u4E00", "\u4E8C", "\u4E09", "\u56DB", "\u4E94", "\u516D", "\u65E5"], claimedNote: "\u5DF2\u63A5\u53D6/\u5DF2\u5B8C\u6210\u4EFB\u52A1\uFF1B\u5386\u53F2\u4EFB\u52A1\u672A\u8BB0\u5F55\u63A5\u53D6\u65F6\u95F4\uFF0C\u6309\u53D1\u5E03\u65E5\u671F\u8BA1", targetNote: "\u6309\u76EE\u6807\u8BA1\u5212\u65E5\u671F\u7EDF\u8BA1\uFF0C\u5C5E\u4E8E\u8BA1\u5212\u53E3\u5F84\uFF0C\u4E0D\u8BA1\u5165\u6D3B\u52A8\u603B\u6570", targetTotal: "\u76EE\u6807\u603B\u6570" },
      en: { title: "Annual task activity", previous: "Previous year", next: "Next year", done: "Done", publish: "Published", shutdown: "Closed", claimed: "Claimed", target: "Target", empty: { done: "No completed tasks this year", publish: "No published tasks this year", shutdown: "No closed tasks this year", claimed: "No claimed tasks this year", target: "No target dates this year" }, loading: "Loading annual activity", error: "Could not load annual activity", retry: "Retry", future: "Future date", none: "No activity", nonePlan: "No plan", clear: "Clear activity filter", filter: "Activity filter", total: "Total events", dailyCount: "Daily count", weekdays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], claimedNote: "claimed or completed tasks; historical tasks without a claim time use the publish date", targetNote: "counted by target plan date; planning scope, not included in total events", targetTotal: "Planned" }
    };
    function localDay(d) {
      return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    }
    function calendar(year) {
      var start = Date.UTC(year, 0, 1), count2 = (Date.UTC(year + 1, 0, 1) - start) / 864e5;
      var offset = (new Date(start).getUTCDay() + 6) % 7;
      return { weeks: Math.ceil((offset + count2) / 7), days: Array.from({ length: count2 }, function(_, i) {
        var d = new Date(start + i * 864e5);
        return { date: d.toISOString().slice(0, 10), row: (offset + i) % 7 + 1, column: Math.floor((offset + i) / 7) + 1, month: d.getUTCMonth(), first: d.getUTCDate() === 1 };
      }) };
    }
    function level(n) {
      return LEVELS.reduce(function(value, entry, index) {
        return n >= entry.min ? index + 1 : value;
      }, 1);
    }
    function legendLabel(lang) {
      return COPY[lang].dailyCount + (lang === "en" ? ": " : "\uFF1A") + LEVELS.map(function(entry) {
        if (lang === "en") return entry.max === null ? entry.min + " or more events" : entry.min === entry.max ? entry.min + " event" : entry.min + " to " + entry.max + " events";
        return entry.max === null ? entry.min + " \u6B21\u4EE5\u4E0A" : entry.min === entry.max ? entry.min + " \u6B21" : entry.min + " \u5230 " + entry.max + " \u6B21";
      }).join(lang === "en" ? "; " : "\uFF1B");
    }
    function count(day, type) {
      return Number(day[type]) || 0;
    }
    function suppressFuture(type) {
      return FILTER_TYPES.indexOf(type) >= 0;
    }
    function isFuture(date, today, type) {
      return !!suppressFuture(type) && date > today;
    }
    function background(day, type) {
      return count(day, type) ? "var(--hm-" + type + "-" + level(count(day, type)) + ")" : "var(--hm-empty)";
    }
    function label(date, day, t, type) {
      return date + " \xB7 " + t[type] + " " + count(day, type);
    }
    function activityParams(params) {
      if (!params || !/^\d{4}-\d{2}-\d{2}$/.test(params.activityDate || "")) return null;
      return { activityDate: params.activityDate, activityType: FILTER_TYPES.indexOf(params.activityType) >= 0 ? params.activityType : "done" };
    }
    module2.exports = { TYPES, FILTER_TYPES, LEVELS, COPY, legendLabel, localDay, calendar, level, count, suppressFuture, isFuture, background, label, activityParams };
  }
});

// packages/addons/tasks/client/stats/heatmap-styles.cjs
var require_heatmap_styles = __commonJS({
  "packages/addons/tasks/client/stats/heatmap-styles.cjs"(exports2, module2) {
    module2.exports = [
      ".wbt-heatmap{",
      // 作为统计页「活动与趋势」分区的一员时占满一行；脱离栅格容器时该声明无副作用。
      "grid-column:span 12;",
      "--hm-gap:3px;",
      "--hm-hue-done:var(--wb-ok);",
      "--hm-hue-publish:var(--wbt-accent,var(--wb-accent));",
      "--hm-hue-shutdown:var(--wb-danger);",
      "--hm-hue-claimed:var(--wb-warn);",
      // 目标是计划口径，用中性灰蓝，弱于四类彩色事件；灰阶在浅底上对比度低，
      // 四档取 26/42/58/74%（比四类事件更高），保证与空白格、与相邻档都能分辨。
      "--hm-hue-target:var(--wb-muted);",
      "--hm-surface:var(--wbt-surface,color-mix(in oklab,currentColor 4%,transparent));",
      "--hm-empty:color-mix(in oklab,var(--wbt-line,color-mix(in oklab,currentColor 18%,transparent)) 55%,var(--hm-surface));",
      "--hm-done-1:color-mix(in oklab,var(--hm-hue-done) 14%,var(--hm-surface));",
      "--hm-done-2:color-mix(in oklab,var(--hm-hue-done) 26%,var(--hm-surface));",
      "--hm-done-3:color-mix(in oklab,var(--hm-hue-done) 38%,var(--hm-surface));",
      "--hm-done-4:color-mix(in oklab,var(--hm-hue-done) 52%,var(--hm-surface));",
      "--hm-publish-1:color-mix(in oklab,var(--hm-hue-publish) 14%,var(--hm-surface));",
      "--hm-publish-2:color-mix(in oklab,var(--hm-hue-publish) 26%,var(--hm-surface));",
      "--hm-publish-3:color-mix(in oklab,var(--hm-hue-publish) 38%,var(--hm-surface));",
      "--hm-publish-4:color-mix(in oklab,var(--hm-hue-publish) 52%,var(--hm-surface));",
      "--hm-shutdown-1:color-mix(in oklab,var(--hm-hue-shutdown) 14%,var(--hm-surface));",
      "--hm-shutdown-2:color-mix(in oklab,var(--hm-hue-shutdown) 26%,var(--hm-surface));",
      "--hm-shutdown-3:color-mix(in oklab,var(--hm-hue-shutdown) 38%,var(--hm-surface));",
      "--hm-shutdown-4:color-mix(in oklab,var(--hm-hue-shutdown) 52%,var(--hm-surface));",
      "--hm-claimed-1:color-mix(in oklab,var(--hm-hue-claimed) 14%,var(--hm-surface));",
      "--hm-claimed-2:color-mix(in oklab,var(--hm-hue-claimed) 26%,var(--hm-surface));",
      "--hm-claimed-3:color-mix(in oklab,var(--hm-hue-claimed) 38%,var(--hm-surface));",
      "--hm-claimed-4:color-mix(in oklab,var(--hm-hue-claimed) 52%,var(--hm-surface));",
      "--hm-target-1:color-mix(in oklab,var(--hm-hue-target) 26%,var(--hm-surface));",
      "--hm-target-2:color-mix(in oklab,var(--hm-hue-target) 42%,var(--hm-surface));",
      "--hm-target-3:color-mix(in oklab,var(--hm-hue-target) 58%,var(--hm-surface));",
      "--hm-target-4:color-mix(in oklab,var(--hm-hue-target) 74%,var(--hm-surface));",
      // 四档都保留正文色：最深档只混到 52%，深色主题里前景文字对比度仍 ≥4.7，浅色主题 ≥7。
      "--hm-fg-1:currentColor;--hm-fg-2:currentColor;--hm-fg-3:currentColor;--hm-fg-4:currentColor;",
      "min-width:0;max-width:100%;border:1px solid var(--wbt-line,color-mix(in oklab,currentColor 15%,transparent));border-radius:12px;padding:16px;margin-bottom:16px;color:inherit;font-size:12px;box-sizing:border-box}",
      ".wbt-hm-head,.wbt-hm-legend{display:flex;align-items:center;gap:10px;flex-wrap:wrap}",
      ".wbt-hm-head{justify-content:space-between;margin-bottom:16px}",
      ".wbt-hm-head h3{margin:0;font-size:14px}",
      ".wbt-hm-years{display:flex;align-items:center;gap:12px;font-variant-numeric:tabular-nums}",
      ".wbt-heatmap button{font:inherit;color:inherit}",
      ".wbt-hm-control{border:1px solid color-mix(in oklab,currentColor 20%,transparent);background:transparent;border-radius:5px;cursor:pointer;padding:4px 8px}",
      ".wbt-hm-control[role=tab]{border:0;outline:none;box-shadow:none}",
      ".wbt-hm-control[role=tab]:hover{background:color-mix(in oklab,currentColor 6%,transparent)}",
      ".wbt-hm-control[aria-selected=true]{font-weight:700;background:color-mix(in oklab,currentColor 10%,transparent)}",
      ".wbt-hm-control[role=tab]:focus-visible{outline:2px solid var(--hm-hue-publish);outline-offset:2px}",
      // 铺满：格子宽度按容器等分，格子之间固定 --hm-gap，既不右侧留白也不把方块拉扁。
      ".wbt-hm-scroll{overflow-x:auto;padding:3px 0;max-width:100%;container-type:inline-size}",
      ".wbt-hm-layout{display:flex;gap:8px;align-items:stretch;min-width:0}",
      ".wbt-hm-weekdays{display:grid;grid-template-rows:repeat(7,1fr);gap:var(--hm-gap);padding-top:22px;font-size:10px;line-height:1;opacity:.65;align-items:center;justify-items:center}",
      ".wbt-hm-body{flex:1 1 auto;min-width:min-content}",
      ".wbt-hm-months{display:grid;grid-template-columns:repeat(var(--hm-weeks),minmax(14px,1fr));column-gap:var(--hm-gap);height:22px;font-size:10px;line-height:1}",
      ".wbt-hm-months span{white-space:nowrap}",
      ".wbt-hm-grid{display:grid;grid-template-columns:repeat(var(--hm-weeks),minmax(14px,1fr));gap:var(--hm-gap)}",
      ".wbt-heatmap .wbt-hm-day{border:0;border-radius:3px;width:100%;height:auto;aspect-ratio:1;padding:0;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;overflow:hidden;font-size:10px;font-weight:600;line-height:1;font-variant-numeric:tabular-nums}",
      '.wbt-hm-day[data-level="1"]{color:var(--hm-fg-1)}',
      '.wbt-hm-day[data-level="2"]{color:var(--hm-fg-2)}',
      '.wbt-hm-day[data-level="3"]{color:var(--hm-fg-3)}',
      '.wbt-hm-day[data-level="4"]{color:var(--hm-fg-4)}',
      ".wbt-heatmap .wbt-hm-num{font-size:clamp(7px,1cqw,11px);font-weight:600;line-height:1;font-variant-numeric:tabular-nums;pointer-events:none}",
      ".wbt-hm-day[aria-disabled=true]{cursor:default}",
      ".wbt-hm-day{outline:none}",
      ".wbt-hm-day:focus-visible{outline:2px solid var(--hm-hue-publish);outline-offset:1px}",
      ".wbt-hm-day:hover{filter:brightness(.94)}",
      ".wbt-heatmap .wbt-hm-future{opacity:.4}",
      ".wbt-hm-legend{margin-top:14px}",
      ".wbt-hm-swatch{display:inline-block;width:12px;height:12px;border-radius:2px;vertical-align:-2px;margin-right:5px}",
      ".wbt-hm-types{display:flex;align-items:center;gap:10px}",
      ".wbt-hm-intensity{display:flex;align-items:center;flex-wrap:wrap;gap:10px;border-inline-start:1px solid color-mix(in oklab,currentColor 20%,transparent);padding-inline-start:12px;font-size:11px}",
      ".wbt-hm-intensity-label{color:color-mix(in oklab,currentColor 70%,transparent)}",
      ".wbt-hm-intensity-item{display:inline-flex;align-items:center;gap:4px;white-space:nowrap}",
      ".wbt-hm-intensity-item .wbt-hm-swatch{flex:none;margin:0}",
      ".wbt-hm-summary{font-variant-numeric:tabular-nums;overflow-wrap:anywhere}",
      ".wbt-hm-state{padding:28px 8px;text-align:center}",
      ".wbt-hm-skeleton{height:152px;border-radius:3px;background:repeating-linear-gradient(90deg,var(--hm-empty) 0 14px,transparent 14px 17px);opacity:.55}",
      "@media(prefers-reduced-motion:reduce){.wbt-heatmap *{animation:none!important;transition:none!important}}"
    ].join("");
  }
});

// packages/addons/tasks/client/stats/heatmap.cjs
var require_heatmap = __commonJS({
  "packages/addons/tasks/client/stats/heatmap.cjs"(exports2, module2) {
    var React = require("react");
    var h = React.createElement;
    var model = require_heatmap_model();
    var css = require_heatmap_styles();
    function Heatmap(props) {
      var lang = props.lang === "en" ? "en" : "zh", t = model.COPY[lang];
      var yearState = React.useState((/* @__PURE__ */ new Date()).getFullYear()), year = yearState[0], setYear = yearState[1];
      var typeState = React.useState("done"), type = typeState[0], setType = typeState[1];
      var resultState = React.useState(null), result = resultState[0], setResult = resultState[1];
      var errorState = React.useState(false), error = errorState[0], setError = errorState[1];
      var tipState = React.useState(""), tip = tipState[0], setTip = tipState[1];
      var refreshState = React.useState(0), refresh = refreshState[0], setRefresh = refreshState[1];
      var cache = React.useMemo(function() {
        return /* @__PURE__ */ new Map();
      }, [props.api]);
      var scopeKey = String(props.nodeId || "");
      var key = year + "|" + scopeKey;
      React.useEffect(function() {
        if (props.active === false) return;
        var alive = true;
        setResult(null);
        setError(false);
        setTip("");
        if (!cache.has(key)) {
          var args = { year };
          if (scopeKey) args.nodeId = scopeKey;
          var request = Promise.resolve().then(function() {
            return props.api.call("tasks.activityCalendar", args);
          }).then(function(r) {
            if (!r || r.ok === false) throw new Error("calendar unavailable");
            var data = r.result === void 0 ? r : r.result;
            if (data.year !== year || !Array.isArray(data.days)) throw new Error("invalid calendar");
            return data;
          });
          cache.set(key, request);
          request.catch(function() {
            if (cache.get(key) === request) cache.delete(key);
          });
        }
        cache.get(key).then(function(data) {
          if (alive) setResult(data);
        }, function() {
          if (alive) setError(true);
        });
        return function() {
          alive = false;
        };
      }, [props.api, props.active, year, key, scopeKey, cache, refresh]);
      React.useEffect(function() {
        if (!props.api.subscribe) return;
        return props.api.subscribe(function(p) {
          if (p && p.event === "tasks-changed") {
            cache.clear();
            setRefresh(function(n) {
              return n + 1;
            });
          }
        });
      }, [props.api, cache]);
      var geometry = model.calendar(year), today = model.localDay(/* @__PURE__ */ new Date()), byDate = {};
      if (result) result.days.forEach(function(d) {
        byDate[d.date] = d;
      });
      var ready = result && result.year === year;
      var total = ready ? result.days.reduce(function(n, d) {
        return n + model.count(d, type);
      }, 0) : 0;
      var content;
      if (error) content = h("div", { className: "wbt-hm-state", role: "alert" }, t.error, " \xB7 ", h("button", { className: "wbt-hm-control", onClick: function() {
        cache.delete(key);
        setRefresh(function(n) {
          return n + 1;
        });
      } }, t.retry));
      else if (!ready) content = h("div", { role: "status", "aria-label": t.loading }, h("div", { className: "wbt-hm-skeleton", "aria-hidden": true }), t.loading);
      else if (!total) content = h("div", { className: "wbt-hm-state", role: "status" }, t.empty[type]);
      else content = h(
        React.Fragment,
        null,
        h("div", { className: "wbt-hm-scroll" }, h(
          "div",
          { className: "wbt-hm-layout", style: { "--hm-weeks": geometry.weeks } },
          h("div", { className: "wbt-hm-weekdays", "aria-hidden": true }, t.weekdays.map(function(s) {
            return h("span", { key: s }, s);
          })),
          h(
            "div",
            { className: "wbt-hm-body" },
            h("div", { className: "wbt-hm-months", "aria-hidden": true }, geometry.days.filter(function(d) {
              return d.first;
            }).map(function(d) {
              return h("span", { key: d.date, style: { gridColumn: d.column } }, new Date(Date.UTC(year, d.month, 1)).toLocaleString(lang === "en" ? "en-US" : "zh-CN", { month: "short", timeZone: "UTC" }));
            })),
            h("div", { className: "wbt-hm-grid" }, geometry.days.map(function(d) {
              var day = byDate[d.date] || {}, future = model.isFuture(d.date, today, type), n = future ? 0 : model.count(day, type), enabled = !future && n > 0;
              var clickable = enabled && type !== "target";
              var text = !future && n > 0 ? n >= 100 ? "99+" : String(n) : "";
              var title = model.label(d.date, day, t, type) + (future ? " \xB7 " + t.future : !n ? " \xB7 " + (type === "target" ? t.nonePlan : t.none) : "");
              return h("button", {
                key: d.date,
                type: "button",
                className: "wbt-hm-day" + (future ? " wbt-hm-future" : ""),
                "data-date": d.date,
                "data-level": future ? 0 : n ? model.level(n) : 0,
                "data-type": type,
                title,
                "aria-label": title,
                "aria-disabled": !clickable,
                style: { gridColumn: d.column, gridRow: d.row, background: future ? "var(--hm-empty)" : model.background(day, type) },
                onMouseEnter: function() {
                  setTip(title);
                },
                onMouseLeave: function() {
                  setTip("");
                },
                onFocus: function() {
                  setTip(title);
                },
                onBlur: function() {
                  setTip("");
                },
                onClick: function() {
                  if (clickable && props.onNavigate) props.onNavigate("tasks", { activityDate: d.date, activityType: type });
                }
              }, text ? h("span", { className: "wbt-hm-num", "aria-hidden": true }, text) : null);
            }))
          )
        ))
      );
      return h(
        "section",
        { className: "wbt-heatmap", "aria-label": t.title },
        h("style", null, css),
        h("div", { className: "wbt-hm-head" }, h("h3", null, t.title), h(
          "div",
          { className: "wbt-hm-years" },
          h("button", { type: "button", className: "wbt-hm-control", "aria-label": t.previous, disabled: year <= 1900, onClick: function() {
            setYear(year - 1);
          } }, "\u2039"),
          h("strong", { "aria-live": "polite" }, year),
          h("button", { type: "button", className: "wbt-hm-control", "aria-label": t.next, disabled: year >= 9999, onClick: function() {
            setYear(year + 1);
          } }, "\u203A")
        )),
        content,
        h(
          "div",
          { className: "wbt-hm-legend" },
          h("div", { className: "wbt-hm-types", role: "tablist", "aria-label": t.title }, model.TYPES.map(function(k) {
            return h("button", { key: k, type: "button", className: "wbt-hm-control", role: "tab", "aria-selected": type === k, onClick: function() {
              setType(k);
              setTip("");
            } }, h("span", { className: "wbt-hm-swatch", style: { background: "var(--hm-" + k + "-4)" }, "aria-hidden": true }), t[k]);
          })),
          ready && h("span", { className: "wbt-hm-summary", "aria-live": "polite" }, tip || (type === "target" ? t.targetTotal : t.total) + " \xB7 " + total),
          type === "claimed" && h("span", { className: "wbt-hm-intensity-label" }, t.claimedNote),
          type === "target" && h("span", { className: "wbt-hm-intensity-label" }, t.targetNote),
          h(
            "div",
            { className: "wbt-hm-intensity", role: "img", "aria-label": model.legendLabel(lang) },
            h("span", { className: "wbt-hm-intensity-label", "aria-hidden": true }, t.dailyCount),
            model.LEVELS.map(function(entry, index) {
              return h(
                "span",
                { key: entry.label, className: "wbt-hm-intensity-item", "aria-hidden": true },
                h("span", { className: "wbt-hm-swatch", style: { background: "var(--hm-" + type + "-" + (index + 1) + ")" }, "aria-hidden": true }),
                entry.label
              );
            })
          )
        )
      );
    }
    module2.exports = Heatmap;
  }
});

// packages/addons/tasks/client/stats/today.cjs
var require_today = __commonJS({
  "packages/addons/tasks/client/stats/today.cjs"(exports2, module2) {
    var React = require("react");
    var h = React.createElement;
    var COPY = {
      zh: { title: "\u4ECA\u65E5", published: "\u4ECA\u65E5\u53D1\u5E03", claimed: "\u4ECA\u65E5\u63A5\u53D6", done: "\u4ECA\u65E5\u5B8C\u6210", shutdown: "\u4ECA\u65E5\u5173\u95ED", average: "\u5E73\u5747\u96BE\u5EA6", sample: "\u6837\u672C\u6570", noSample: "\u65E0\u6837\u672C", clock: "\u4EE5\u670D\u52A1\u7AEF\u5F53\u524D\u65F6\u95F4\u4E3A\u51C6" },
      en: { title: "Today", published: "Published today", claimed: "Claimed today", done: "Completed today", shutdown: "Closed today", average: "Avg difficulty", sample: "samples", noSample: "No samples", clock: "Based on the server's current time" }
    };
    var css = ".wbt-today{margin:12px 0;grid-column:span 12}";
    function Today(props) {
      var data = props.today;
      if (!data || typeof data !== "object") return null;
      var lang = props.lang === "en" ? "en" : "zh", t = COPY[lang];
      var sample = Number.isFinite(data.avgSample) && data.avgSample > 0 ? data.avgSample : 0;
      var average = sample && Number.isFinite(data.avgDifficultyDone) ? data.avgDifficultyDone.toFixed(1) : "\u2014";
      var metrics = ["published", "claimed", "done", "shutdown"].map(function(key) {
        var value = Number.isFinite(data[key]) ? data[key] : 0;
        return { key, label: t[key], value, aria: lang === "zh" ? t[key] + value + "\u6761" : t[key] + ": " + value + " tasks" };
      });
      metrics.push({
        key: "average",
        label: t.average,
        value: average,
        aria: t.average + (lang === "zh" ? "" : ": ") + average + ", " + (sample ? t.sample + " " + sample : t.noSample),
        sample
      });
      return h(
        "section",
        { className: "wbt-today", "aria-label": t.title, "aria-description": data.date, title: t.clock },
        h("style", null, css),
        h("div", { className: "wbt-kpis" }, metrics.map(function(metric) {
          return h(
            "div",
            { key: metric.key, className: "wbt-kpi", role: "group", "aria-label": metric.aria },
            h("div", { className: "wbt-kpi-l", "aria-hidden": true }, metric.label),
            h(
              "div",
              { className: "wbt-kpi-v", "aria-hidden": true },
              metric.value,
              metric.sample !== void 0 ? h("span", { className: "wbt-kpi-u" }, "\xB1" + metric.sample) : null
            )
          );
        }))
      );
    }
    module2.exports = Today;
  }
});

// packages/addons/lib/dropdown-select.cjs
var require_dropdown_select = __commonJS({
  "packages/addons/lib/dropdown-select.cjs"(exports2, module2) {
    "use strict";
    var React = require("react");
    var h = React.createElement;
    var UID = 0;
    var MENU_MAX_HEIGHT = 280;
    var OPTION_HEIGHT = 29;
    var STYLES = [
      ".wbdd{display:contents}",
      ".wbdd-trigger{box-sizing:border-box;min-height:28px;padding:4px 22px 4px 8px;border:1px solid var(--wb-border);border-radius:6px;background:var(--wb-surface);color:inherit;font:inherit;font-size:12px;line-height:1.4;text-align:left;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      ".wbdd-trigger:disabled{opacity:.5;cursor:not-allowed}",
      ".wbdd-trigger:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
      ".wbdd-trigger--empty{color:var(--wb-muted)}",
      ".wbdd-trigger--open{border-color:color-mix(in srgb,var(--wb-accent) 60%,var(--wb-border))}",
      ".wbdd-chev{position:absolute;right:9px;top:50%;width:6px;height:6px;margin-top:-5px;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:rotate(45deg);opacity:.6;transition:transform .15s ease,margin .15s ease;pointer-events:none}",
      ".wbdd-trigger[aria-expanded=true] .wbdd-chev{margin-top:-2px;transform:rotate(-135deg)}",
      ".wbdd-menu{position:fixed;z-index:60;box-sizing:border-box;padding:4px;overflow-y:auto;overscroll-behavior:contain;border:1px solid var(--wb-border);border-radius:8px;background:var(--wb-card);box-shadow:0 12px 32px color-mix(in srgb,var(--wb-line) 30%,transparent)}",
      ".wbdd-opt{padding:6px 8px;border-radius:5px;font-size:12px;line-height:1.4;color:inherit;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      ".wbdd-opt--active{background:color-mix(in srgb,var(--wb-accent) 14%,transparent)}",
      ".wbdd-opt--selected{font-weight:600;color:var(--wb-accent)}",
      ".wbdd-opt--disabled{opacity:.45;cursor:not-allowed}",
      ".wbdd-empty{padding:8px;color:var(--wb-muted);font-size:12px;text-align:center}",
      "@media (prefers-reduced-motion:reduce){.wbdd-chev{transition:none}}"
    ];
    var STYLE_ID = "wb-dropdown-select-css";
    function ensureStyles() {
      if (typeof document === "undefined" || !document.head) return;
      var css = STYLES.join("\n");
      var el = document.getElementById(STYLE_ID);
      if (el) {
        if (el.textContent !== css) el.textContent = css;
        return;
      }
      el = document.createElement("style");
      el.id = STYLE_ID;
      el.textContent = css;
      document.head.appendChild(el);
    }
    function textOf(node) {
      if (node == null || node === false || node === true) return "";
      if (Array.isArray(node)) return node.map(textOf).join("");
      if (typeof node === "string" || typeof node === "number") return String(node);
      if (node.props) return textOf(node.props.children);
      return "";
    }
    function collectOptions(children, out) {
      var list = Array.isArray(children) ? children : [children];
      for (var i = 0; i < list.length; i++) {
        var node = list[i];
        if (node == null || node === false) continue;
        if (Array.isArray(node)) {
          collectOptions(node, out);
          continue;
        }
        if (typeof node === "string" || typeof node === "number") {
          out.push({ value: String(node), label: String(node), disabled: false });
          continue;
        }
        if (node.props && (node.type === "option" || node.type === "optgroup")) {
          if (node.type === "optgroup") {
            collectOptions(node.props.children, out);
            continue;
          }
          var raw = node.props.value === void 0 ? textOf(node.props.children) : node.props.value;
          out.push({
            value: String(raw == null ? "" : raw),
            label: node.props.label == null ? textOf(node.props.children) : String(node.props.label),
            disabled: node.props.disabled === true || node.props.disabled === "true"
          });
        }
      }
      return out;
    }
    function normalize(options) {
      return (Array.isArray(options) ? options : []).map(function(option) {
        if (option == null) return { value: "", label: "", disabled: false };
        if (typeof option !== "object") return { value: String(option), label: String(option), disabled: false };
        return {
          value: String(option.value == null ? "" : option.value),
          label: String(option.label == null ? option.value : option.label),
          disabled: !!option.disabled
        };
      });
    }
    function Select(props) {
      ensureStyles();
      var options = props.options !== void 0 ? normalize(props.options) : collectOptions(props.children, []);
      var disabled = !!props.disabled;
      var value = props.value == null ? "" : String(props.value);
      var selectedIndex = -1;
      for (var i = 0; i < options.length; i++) if (options[i].value === value) selectedIndex = i;
      var selectedLabel = selectedIndex >= 0 ? options[selectedIndex].label : "";
      var placeholder = props.placeholder == null ? "\u8BF7\u9009\u62E9" : String(props.placeholder);
      var idRef = React.useRef(null);
      if (!idRef.current) idRef.current = "wbdd-" + ++UID;
      var openState = React.useState(false);
      var open = openState[0];
      var setOpen = openState[1];
      var activeState = React.useState(-1);
      var active = activeState[0];
      var setActive = activeState[1];
      var rectState = React.useState(null);
      var rect = rectState[0];
      var setRect = rectState[1];
      var triggerRef = React.useRef(null);
      var menuRef = React.useRef(null);
      var typeaheadRef = React.useRef({ text: "", at: 0 });
      function firstEnabled(from, step) {
        for (var n = 0; n < options.length; n++) {
          var probe = from + step * n;
          if (probe < 0 || probe >= options.length) break;
          if (!options[probe].disabled) return probe;
        }
        for (var m = 0; m < options.length; m++) if (!options[m].disabled) return m;
        return -1;
      }
      var place = React.useCallback(function() {
        if (typeof window === "undefined") return;
        var el = triggerRef.current;
        if (!el || !el.getBoundingClientRect) return;
        var box = el.getBoundingClientRect();
        var width = Math.max(box.width, props.menuMinWidth || 140);
        var height = Math.min(options.length * OPTION_HEIGHT + 10, MENU_MAX_HEIGHT);
        var gap = 4;
        var below = (window.innerHeight || 0) - box.bottom - gap - 8;
        var above = box.top - gap - 8;
        var up = below < Math.min(height, 120) && above > below;
        var top = up ? Math.max(8, box.top - gap - height) : Math.min(box.bottom + gap, (window.innerHeight || 0) - height - 8);
        var left = Math.min(Math.max(8, box.left), Math.max(8, (window.innerWidth || 0) - width - 8));
        setRect({ top, left, width, maxHeight: height });
      }, [options.length, props.menuMinWidth]);
      function openMenu(startIndex) {
        if (disabled) return;
        setActive(startIndex >= 0 ? startIndex : firstEnabled(0, 1));
        setOpen(true);
      }
      function closeMenu(restoreFocus) {
        setOpen(false);
        if (restoreFocus && triggerRef.current && triggerRef.current.focus) triggerRef.current.focus();
      }
      function choose(index) {
        var option = options[index];
        if (!option || option.disabled) return;
        closeMenu(true);
        if (typeof props.onChange !== "function") return;
        props.onChange({ target: { value: option.value } }, option);
      }
      React.useEffect(function() {
        if (!open) {
          setRect(null);
          return void 0;
        }
        place();
        if (typeof window === "undefined" || typeof document === "undefined") return void 0;
        function onMove() {
          if (!triggerRef.current || trimConnected(triggerRef.current) === false) closeMenu(false);
          else place();
        }
        function onDown(event) {
          var el = triggerRef.current;
          var menu = menuRef.current;
          var target = event.target;
          if (el && el.contains && el.contains(target)) return;
          if (menu && menu.contains && menu.contains(target)) return;
          closeMenu(false);
        }
        window.addEventListener("resize", onMove);
        window.addEventListener("scroll", onMove, true);
        document.addEventListener("mousedown", onDown);
        return function() {
          window.removeEventListener("resize", onMove);
          window.removeEventListener("scroll", onMove, true);
          document.removeEventListener("mousedown", onDown);
        };
      }, [open, place]);
      function trimConnected(el) {
        return el && el.isConnected === false ? false : true;
      }
      function onKeyDown(event) {
        var key2 = event.key;
        if (disabled) return;
        if (!open) {
          if (key2 === "ArrowDown" || key2 === "ArrowUp" || key2 === "Enter" || key2 === " ") {
            event.preventDefault();
            openMenu(key2 === "ArrowUp" ? options.length - 1 : selectedIndex);
            return;
          }
          return;
        }
        if (key2 === "Escape") {
          event.preventDefault();
          closeMenu(true);
          return;
        }
        if (key2 === "Tab") {
          closeMenu(false);
          return;
        }
        if (key2 === "Enter" || key2 === " ") {
          event.preventDefault();
          choose(active);
          return;
        }
        if (key2 === "ArrowDown" || key2 === "ArrowUp") {
          event.preventDefault();
          var step = key2 === "ArrowDown" ? 1 : -1;
          var from = active < 0 ? step > 0 ? -1 : options.length : active;
          for (var n = from + step; n >= 0 && n < options.length; n += step) {
            if (!options[n].disabled) {
              setActive(n);
              break;
            }
          }
          return;
        }
        if (key2 === "Home" || key2 === "End") {
          event.preventDefault();
          setActive(firstEnabled(key2 === "Home" ? 0 : options.length - 1, key2 === "Home" ? 1 : -1));
          return;
        }
        if (key2.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
          var now = Date.now();
          var buf = typeaheadRef.current;
          buf.text = now - buf.at > 600 ? key2.toLowerCase() : buf.text + key2.toLowerCase();
          buf.at = now;
          for (var k = 0; k < options.length; k++) {
            var probe2 = (active + 1 + k) % options.length;
            if (!options[probe2].disabled && options[probe2].label.toLowerCase().indexOf(buf.text) === 0) {
              setActive(probe2);
              break;
            }
          }
        }
      }
      var className = "wbdd-trigger" + (props.className ? " " + props.className : "") + (selectedLabel ? "" : " wbdd-trigger--empty") + (open ? " wbdd-trigger--open" : "");
      var triggerStyle = Object.assign({ position: "relative" }, props.style || {});
      var passthrough = {};
      for (var key in props) {
        if (key.indexOf("data-") === 0 || key.indexOf("aria-") === 0) passthrough[key] = props[key];
      }
      var menuStyle = rect ? { top: rect.top + "px", left: rect.left + "px", width: rect.width + "px", maxHeight: rect.maxHeight + "px" } : { top: 0, left: -9999, width: 0, maxHeight: MENU_MAX_HEIGHT };
      return h(
        "span",
        { className: "wbdd" },
        h(
          "button",
          Object.assign({
            ref: triggerRef,
            type: "button",
            className,
            style: triggerStyle,
            id: props.id,
            name: props.name,
            disabled,
            title: props.title || selectedLabel || placeholder,
            "aria-label": props.ariaLabel || props.label || void 0,
            "aria-haspopup": "listbox",
            // 当前值也挂在触发器上：调用方/测试要按「哪个下拉当前选中 x」定位时不用摸内部状态。
            "data-value": value,
            "aria-expanded": open ? "true" : "false",
            "aria-controls": open ? idRef.current + "-list" : void 0,
            "aria-activedescendant": open && active >= 0 ? idRef.current + "-" + active : void 0,
            onClick: function() {
              if (open) closeMenu(true);
              else openMenu(selectedIndex);
            },
            onKeyDown
          }, passthrough),
          selectedLabel || placeholder,
          h("span", { className: "wbdd-chev", "aria-hidden": "true" })
        ),
        open ? h(
          "div",
          {
            ref: menuRef,
            className: "wbdd-menu",
            role: "listbox",
            id: idRef.current + "-list",
            "aria-label": props.ariaLabel || props.label || void 0,
            style: menuStyle
          },
          options.length === 0 ? h("div", { className: "wbdd-empty" }, props.emptyText || "\u6CA1\u6709\u53EF\u9009\u9879") : options.map(function(option, index) {
            return h(
              "div",
              {
                key: idRef.current + "-" + index,
                id: idRef.current + "-" + index,
                role: "option",
                "data-value": option.value,
                "aria-selected": option.value === value ? "true" : "false",
                "aria-disabled": option.disabled ? "true" : void 0,
                className: "wbdd-opt" + (index === active ? " wbdd-opt--active" : "") + (option.value === value ? " wbdd-opt--selected" : "") + (option.disabled ? " wbdd-opt--disabled" : ""),
                onMouseDown: function(event) {
                  event.preventDefault();
                },
                onMouseEnter: function() {
                  setActive(index);
                },
                onClick: function() {
                  choose(index);
                }
              },
              option.label
            );
          })
        ) : null
      );
    }
    module2.exports = { Select, styles: STYLES, ensureStyles, normalize, collectOptions };
  }
});

// packages/addons/lib/icon-label.cjs
var require_icon_label = __commonJS({
  "packages/addons/lib/icon-label.cjs"(exports2, module2) {
    "use strict";
    var VISUALLY_HIDDEN = "position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap";
    module2.exports = function iconLabel(h, Icon2, text, options) {
      var opts = options || {};
      var cls = "wb-icon-label" + (opts.short ? " wb-icon-label-short" : "") + (Icon2 ? "" : " wb-icon-label-fallback");
      return h(
        "span",
        { className: cls, title: typeof text === "string" ? text : void 0 },
        Icon2 ? h(Icon2, { size: 14, strokeWidth: 2, "aria-hidden": true, focusable: false }) : null,
        h("span", { className: "wb-icon-label-text" }, text)
      );
    };
    module2.exports.styles = ".wb-icon-label{display:inline-flex;align-items:center;gap:5px;max-width:100%;vertical-align:middle;text-align:start}.wb-icon-label>svg{flex:none}.wb-icon-label>span{min-width:0;overflow-wrap:anywhere}button .wb-icon-label:not(.wb-icon-label-fallback) .wb-icon-label-text{" + VISUALLY_HIDDEN + "}button .wb-icon-label.wb-icon-label-short .wb-icon-label-text{position:static;width:auto;height:auto;margin:0;overflow:visible;clip-path:none;white-space:normal}";
  }
});

// packages/addons/lib/icons.cjs
var require_icons = __commonJS({
  "packages/addons/lib/icons.cjs"(exports2, module2) {
    "use strict";
    var h = require("react").createElement;
    function create(prefix, glyphs, options) {
      var opts = options || {};
      var ICONS = Object.assign({}, glyphs);
      function Icon2(props) {
        var C = ICONS[props.name] || (opts.fallback ? ICONS[opts.fallback] : null);
        if (!C) return null;
        var size = typeof opts.sizeOf === "function" ? opts.sizeOf(props) : props.size || 14;
        var cls = prefix + "-svg" + (opts.classNameAppend && props.className ? " " + props.className : "");
        var attrs = {
          size,
          strokeWidth: props.strokeWidth || 2,
          "aria-hidden": "true",
          className: cls
        };
        if (opts.focusable) attrs.focusable = false;
        return h(C, attrs);
      }
      var set = { ICONS, Icon: Icon2 };
      set.label = function(name, text, options2) {
        return require_icon_label()(h, function NamedIcon(props) {
          return h(Icon2, Object.assign({ name }, props));
        }, text, options2);
      };
      if (opts.tabIcon) {
        set.tabIcon = function(name) {
          return function TabIcon() {
            return h(Icon2, { name, size: 14 });
          };
        };
      }
      return set;
    }
    module2.exports = { create };
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/toKebabCase.mjs
var toKebabCase;
var init_toKebabCase = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/toKebabCase.mjs"() {
    toKebabCase = (string) => string?.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/toLucideIconData.mjs
function toLucideIconData(iconName, iconNode, aliases = []) {
  if (iconNode == null) {
    throw new Error("[lucide]: iconNode is required when icon name is used");
  }
  return {
    name: toKebabCase(iconName),
    size: 24,
    node: iconNode,
    ...aliases.length > 0 ? { aliases } : {}
  };
}
var init_toLucideIconData = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/toLucideIconData.mjs"() {
    init_toKebabCase();
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/toCamelCase.mjs
var toCamelCase;
var init_toCamelCase = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/toCamelCase.mjs"() {
    toCamelCase = (string) => {
      let out = "";
      let upperNext = false;
      for (const ch of string) {
        if (ch === "-" || ch === "_" || ch <= " ") {
          upperNext = out.length > 0;
          continue;
        }
        if (out.length === 0) {
          out += ch.toLowerCase();
        } else {
          out += upperNext ? ch.toUpperCase() : ch;
        }
        upperNext = false;
      }
      return out;
    };
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/toPascalCase.mjs
var toPascalCase;
var init_toPascalCase = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/toPascalCase.mjs"() {
    init_toCamelCase();
    toPascalCase = (string) => {
      const camelCase = toCamelCase(string);
      return camelCase.charAt(0).toUpperCase() + camelCase.slice(1);
    };
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/mergeClasses.mjs
var mergeClasses;
var init_mergeClasses = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/mergeClasses.mjs"() {
    mergeClasses = (...classes) => classes.filter((className, index, array) => {
      return Boolean(className) && className.trim() !== "" && array.indexOf(className) === index;
    }).join(" ").trim();
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/build/defaultAttributes.mjs
var defaultAttributes;
var init_defaultAttributes = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/build/defaultAttributes.mjs"() {
    defaultAttributes = {
      xmlns: "http://www.w3.org/2000/svg",
      width: 24,
      height: 24,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": 2,
      "stroke-linecap": "round",
      "stroke-linejoin": "round"
    };
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconNode.mjs
function isDefined(value) {
  return value !== null && value !== void 0;
}
function buildLucideIconNode(icon, params = {}) {
  const attributeNames = params.attributeNames ?? {};
  const getAttributeName = (attributeName) => attributeNames[attributeName] ?? attributeName;
  const viewBoxWidth = icon.size ?? icon.width ?? defaultAttributes["width"];
  const viewBoxHeight = icon.size ?? icon.height ?? defaultAttributes["height"];
  const aliasClassNames = icon.aliases?.filter((alias) => typeof alias === "string" && alias.trim() !== "").map((alias) => `lucide-${alias}`) ?? [];
  const iconClassNames = [...icon.name ? [`lucide-${icon.name}`] : [], ...aliasClassNames];
  const classNamesFromClassName = params.className?.split(" ").filter(Boolean) ?? [];
  const className = params.includeDefaultClasses === false ? mergeClasses(...classNamesFromClassName) : mergeClasses("lucide", ...iconClassNames, ...classNamesFromClassName);
  const calculatedStrokeWidth = params.absoluteStrokeWidth ? Number(params.strokeWidth ?? defaultAttributes["stroke-width"]) * Number(icon.size ?? icon.width ?? defaultAttributes["width"]) / Number(params.size ?? params.width ?? defaultAttributes["width"]) : params.strokeWidth ?? defaultAttributes["stroke-width"];
  const attributes = {
    ...Object.entries(defaultAttributes).reduce((attrs, [attrName, value]) => {
      attrs[getAttributeName(attrName)] = value;
      return attrs;
    }, {}),
    ..."color" in params && params.color && {
      [getAttributeName("stroke")]: params.color
    },
    ..."size" in params && isDefined(params.size) && {
      [getAttributeName("width")]: params.size,
      [getAttributeName("height")]: params.size
    },
    ..."width" in params && isDefined(params.width) && {
      [getAttributeName("width")]: params.width
    },
    ..."height" in params && isDefined(params.height) && {
      [getAttributeName("height")]: params.height
    },
    [getAttributeName("stroke-width")]: calculatedStrokeWidth,
    ...className && {
      [getAttributeName("class")]: className
    },
    [getAttributeName("viewBox")]: `0 0 ${viewBoxWidth} ${viewBoxHeight}`,
    ...params.hasA11yProp === false ? {
      [getAttributeName("aria-hidden")]: "true"
    } : {},
    ..."attributes" in params && params.attributes
  };
  return [
    "svg",
    attributes,
    icon.node.map((child) => {
      const [name, attrs, children] = child;
      const nextAttrs = params.nonScalingStroke ? { [getAttributeName("vector-effect")]: "non-scaling-stroke", ...attrs } : attrs;
      return children ? [name, nextAttrs, children] : [name, nextAttrs];
    })
  ];
}
var init_buildLucideIconNode = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconNode.mjs"() {
    init_defaultAttributes();
    init_mergeClasses();
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconForReact.mjs
function buildLucideIconForReact(icon, params = {}) {
  return buildLucideIconNode(icon, {
    ...params,
    attributeNames: {
      ...params.attributeNames,
      class: "className",
      "stroke-width": "strokeWidth",
      "stroke-linecap": "strokeLinecap",
      "stroke-linejoin": "strokeLinejoin",
      "vector-effect": "vectorEffect"
    }
  });
}
var init_buildLucideIconForReact = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconForReact.mjs"() {
    init_buildLucideIconNode();
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/hasA11yProp.mjs
var hasA11yProp;
var init_hasA11yProp = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/hasA11yProp.mjs"() {
    hasA11yProp = (props) => {
      for (const prop in props) {
        if (prop.startsWith("aria-") || prop === "role" || prop === "title") {
          return true;
        }
      }
      return false;
    };
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/context.mjs
var import_react, LucideContext, useLucideContext;
var init_context = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/context.mjs"() {
    "use strict";
    "use client";
    import_react = require("react");
    LucideContext = (0, import_react.createContext)({});
    useLucideContext = () => (0, import_react.useContext)(LucideContext);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/Icon.mjs
var import_react2, Icon;
var init_Icon = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/Icon.mjs"() {
    "use strict";
    "use client";
    import_react2 = require("react");
    init_mergeClasses();
    init_buildLucideIconForReact();
    init_hasA11yProp();
    init_context();
    Icon = (0, import_react2.forwardRef)(
      ({
        color,
        size,
        width,
        height,
        strokeWidth,
        absoluteStrokeWidth,
        nonScalingStroke,
        className = "",
        children,
        iconNode = [],
        icon = {
          node: iconNode,
          aliases: [],
          size: 24
        },
        ...rest
      }, ref) => {
        const {
          size: contextSize = 24,
          strokeWidth: contextStrokeWidth = 2,
          absoluteStrokeWidth: contextAbsoluteStrokeWidth = false,
          nonScalingStroke: contextNonScalingStroke = false,
          color: contextColor = "currentColor",
          className: contextClass = ""
        } = useLucideContext() ?? {};
        const hasAccessibleProp = Boolean(children) || hasA11yProp(rest);
        const [name, svgAttributes, builtIconNode = []] = buildLucideIconForReact(icon, {
          color: color ?? contextColor,
          width: width ?? size ?? contextSize,
          height: height ?? size ?? contextSize,
          strokeWidth: strokeWidth ?? contextStrokeWidth,
          absoluteStrokeWidth: absoluteStrokeWidth ?? contextAbsoluteStrokeWidth,
          nonScalingStroke: nonScalingStroke ?? contextNonScalingStroke,
          className: mergeClasses(contextClass, className),
          hasA11yProp: hasAccessibleProp,
          attributes: rest
        });
        return (0, import_react2.createElement)(
          name,
          {
            ref,
            ...svgAttributes
          },
          [
            ...builtIconNode.map(([tag, attrs]) => (0, import_react2.createElement)(tag, attrs)),
            ...Array.isArray(children) ? children : [children]
          ]
        );
      }
    );
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/createLucideIcon.mjs
function createLucideIcon(iconDataOrName, iconNode = [], aliases = []) {
  const iconData = typeof iconDataOrName === "string" ? toLucideIconData(iconDataOrName, iconNode, aliases) : iconDataOrName;
  const Component = (0, import_react3.forwardRef)(
    ({ className, ...props }, ref) => (0, import_react3.createElement)(Icon, {
      ref,
      icon: iconData,
      className,
      ...props
    })
  );
  if (iconData.name) {
    Component.displayName = toPascalCase(iconData.name);
  }
  return Component;
}
var import_react3;
var init_createLucideIcon = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/createLucideIcon.mjs"() {
    import_react3 = require("react");
    init_toLucideIconData();
    init_toPascalCase();
    init_Icon();
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/sliders-horizontal.mjs
var sliders_horizontal_exports = {};
__export(sliders_horizontal_exports, {
  __iconData: () => __iconData,
  default: () => SlidersHorizontal
});
var __iconData, SlidersHorizontal;
var init_sliders_horizontal = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/sliders-horizontal.mjs"() {
    init_createLucideIcon();
    __iconData = {
      name: "sliders-horizontal",
      size: 24,
      node: [
        ["path", { d: "M10 5H3", key: "1qgfaw" }],
        ["path", { d: "M12 19H3", key: "yhmn1j" }],
        ["path", { d: "M14 3v4", key: "1sua03" }],
        ["path", { d: "M16 17v4", key: "1q0r14" }],
        ["path", { d: "M21 12h-9", key: "1o4lsq" }],
        ["path", { d: "M21 19h-5", key: "1rlt1p" }],
        ["path", { d: "M21 5h-7", key: "1oszz2" }],
        ["path", { d: "M8 10v4", key: "tgpxqk" }],
        ["path", { d: "M8 12H3", key: "a7s4jb" }]
      ]
    };
    __iconData.node;
    SlidersHorizontal = createLucideIcon(__iconData);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/chart-column.mjs
var chart_column_exports = {};
__export(chart_column_exports, {
  __iconData: () => __iconData2,
  default: () => ChartColumn
});
var __iconData2, ChartColumn;
var init_chart_column = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/chart-column.mjs"() {
    init_createLucideIcon();
    __iconData2 = {
      name: "chart-column",
      size: 24,
      node: [
        ["path", { d: "M3 3v16a2 2 0 0 0 2 2h16", key: "c24i48" }],
        ["path", { d: "M18 17V9", key: "2bz60n" }],
        ["path", { d: "M13 17V5", key: "1frdt8" }],
        ["path", { d: "M8 17v-3", key: "17ska0" }]
      ],
      aliases: ["bar-chart-3"]
    };
    __iconData2.node;
    ChartColumn = createLucideIcon(__iconData2);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/settings.mjs
var settings_exports = {};
__export(settings_exports, {
  __iconData: () => __iconData3,
  default: () => Settings
});
var __iconData3, Settings;
var init_settings = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/settings.mjs"() {
    init_createLucideIcon();
    __iconData3 = {
      name: "settings",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915",
            key: "1i5ecw"
          }
        ],
        ["circle", { cx: "12", cy: "12", r: "3", key: "1v7zrd" }]
      ]
    };
    __iconData3.node;
    Settings = createLucideIcon(__iconData3);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/database.mjs
var database_exports = {};
__export(database_exports, {
  __iconData: () => __iconData4,
  default: () => Database
});
var __iconData4, Database;
var init_database = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/database.mjs"() {
    init_createLucideIcon();
    __iconData4 = {
      name: "database",
      size: 24,
      node: [
        ["ellipse", { cx: "12", cy: "5", rx: "9", ry: "3", key: "msslwz" }],
        ["path", { d: "M3 5V19A9 3 0 0 0 21 19V5", key: "1wlel7" }],
        ["path", { d: "M3 12A9 3 0 0 0 21 12", key: "mv7ke4" }]
      ]
    };
    __iconData4.node;
    Database = createLucideIcon(__iconData4);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/calendar-days.mjs
var calendar_days_exports = {};
__export(calendar_days_exports, {
  __iconData: () => __iconData5,
  default: () => CalendarDays
});
var __iconData5, CalendarDays;
var init_calendar_days = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/calendar-days.mjs"() {
    init_createLucideIcon();
    __iconData5 = {
      name: "calendar-days",
      size: 24,
      node: [
        ["path", { d: "M8 2v3", key: "1ioesn" }],
        ["path", { d: "M16 2v3", key: "otl347" }],
        ["rect", { x: "3", y: "3", width: "18", height: "18", rx: "2", key: "h1oib" }],
        ["path", { d: "M3 9h18", key: "1pudct" }],
        ["path", { d: "M8 13h.01", key: "1sbv64" }],
        ["path", { d: "M12 13h.01", key: "y0uutt" }],
        ["path", { d: "M16 13h.01", key: "wip0gl" }],
        ["path", { d: "M8 17h.01", key: "p3bg7i" }],
        ["path", { d: "M12 17h.01", key: "p32p05" }],
        ["path", { d: "M16 17h.01", key: "ql8jdd" }]
      ]
    };
    __iconData5.node;
    CalendarDays = createLucideIcon(__iconData5);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/code-xml.mjs
var code_xml_exports = {};
__export(code_xml_exports, {
  __iconData: () => __iconData6,
  default: () => CodeXml
});
var __iconData6, CodeXml;
var init_code_xml = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/code-xml.mjs"() {
    init_createLucideIcon();
    __iconData6 = {
      name: "code-xml",
      size: 24,
      node: [
        ["path", { d: "m18 16 4-4-4-4", key: "1inbqp" }],
        ["path", { d: "m6 8-4 4 4 4", key: "15zrgr" }],
        ["path", { d: "m14.5 4-5 16", key: "e7oirm" }]
      ],
      aliases: ["code-2"]
    };
    __iconData6.node;
    CodeXml = createLucideIcon(__iconData6);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/terminal.mjs
var terminal_exports = {};
__export(terminal_exports, {
  __iconData: () => __iconData7,
  default: () => Terminal
});
var __iconData7, Terminal;
var init_terminal = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/terminal.mjs"() {
    init_createLucideIcon();
    __iconData7 = {
      name: "terminal",
      size: 24,
      node: [
        ["path", { d: "M12 19h8", key: "baeox8" }],
        ["path", { d: "m4 17 6-6-6-6", key: "1yngyt" }]
      ]
    };
    __iconData7.node;
    Terminal = createLucideIcon(__iconData7);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/pilcrow.mjs
var pilcrow_exports = {};
__export(pilcrow_exports, {
  __iconData: () => __iconData8,
  default: () => Pilcrow
});
var __iconData8, Pilcrow;
var init_pilcrow = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/pilcrow.mjs"() {
    init_createLucideIcon();
    __iconData8 = {
      name: "pilcrow",
      size: 24,
      node: [
        ["path", { d: "M13 4v16", key: "8vvj80" }],
        ["path", { d: "M17 4v16", key: "7dpous" }],
        ["path", { d: "M19 4H9.5a4.5 4.5 0 0 0 0 9H13", key: "sh4n9v" }]
      ]
    };
    __iconData8.node;
    Pilcrow = createLucideIcon(__iconData8);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/plus.mjs
var plus_exports = {};
__export(plus_exports, {
  __iconData: () => __iconData9,
  default: () => Plus
});
var __iconData9, Plus;
var init_plus = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/plus.mjs"() {
    init_createLucideIcon();
    __iconData9 = {
      name: "plus",
      size: 24,
      node: [
        ["path", { d: "M5 12h14", key: "1ays0h" }],
        ["path", { d: "M12 5v14", key: "s699le" }]
      ]
    };
    __iconData9.node;
    Plus = createLucideIcon(__iconData9);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/minus.mjs
var minus_exports = {};
__export(minus_exports, {
  __iconData: () => __iconData10,
  default: () => Minus
});
var __iconData10, Minus;
var init_minus = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/minus.mjs"() {
    init_createLucideIcon();
    __iconData10 = {
      name: "minus",
      size: 24,
      node: [["path", { d: "M5 12h14", key: "1ays0h" }]]
    };
    __iconData10.node;
    Minus = createLucideIcon(__iconData10);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/check.mjs
var check_exports = {};
__export(check_exports, {
  __iconData: () => __iconData11,
  default: () => Check
});
var __iconData11, Check;
var init_check = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/check.mjs"() {
    init_createLucideIcon();
    __iconData11 = {
      name: "check",
      size: 24,
      node: [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]
    };
    __iconData11.node;
    Check = createLucideIcon(__iconData11);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/square.mjs
var square_exports = {};
__export(square_exports, {
  __iconData: () => __iconData12,
  default: () => Square
});
var __iconData12, Square;
var init_square = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/square.mjs"() {
    init_createLucideIcon();
    __iconData12 = {
      name: "square",
      size: 24,
      node: [["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }]]
    };
    __iconData12.node;
    Square = createLucideIcon(__iconData12);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/rotate-ccw.mjs
var rotate_ccw_exports = {};
__export(rotate_ccw_exports, {
  __iconData: () => __iconData13,
  default: () => RotateCcw
});
var __iconData13, RotateCcw;
var init_rotate_ccw = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/rotate-ccw.mjs"() {
    init_createLucideIcon();
    __iconData13 = {
      name: "rotate-ccw",
      size: 24,
      node: [
        ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
        ["path", { d: "M3 3v5h5", key: "1xhq8a" }]
      ]
    };
    __iconData13.node;
    RotateCcw = createLucideIcon(__iconData13);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/list-tree.mjs
var list_tree_exports = {};
__export(list_tree_exports, {
  __iconData: () => __iconData14,
  default: () => ListTree
});
var __iconData14, ListTree;
var init_list_tree = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/list-tree.mjs"() {
    init_createLucideIcon();
    __iconData14 = {
      name: "list-tree",
      size: 24,
      node: [
        ["path", { d: "M8 5h13", key: "1pao27" }],
        ["path", { d: "M13 12h8", key: "h98zly" }],
        ["path", { d: "M13 19h8", key: "c3s6r1" }],
        ["path", { d: "M3 10a2 2 0 0 0 2 2h3", key: "1npucw" }],
        ["path", { d: "M3 5v12a2 2 0 0 0 2 2h3", key: "x1gjn2" }]
      ]
    };
    __iconData14.node;
    ListTree = createLucideIcon(__iconData14);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/folder-tree.mjs
var folder_tree_exports = {};
__export(folder_tree_exports, {
  __iconData: () => __iconData15,
  default: () => FolderTree
});
var __iconData15, FolderTree;
var init_folder_tree = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/folder-tree.mjs"() {
    init_createLucideIcon();
    __iconData15 = {
      name: "folder-tree",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M20 10a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-2.5a1 1 0 0 1-.8-.4l-.9-1.2A1 1 0 0 0 15 3h-2a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1Z",
            key: "hod4my"
          }
        ],
        [
          "path",
          {
            d: "M20 21a1 1 0 0 0 1-1v-3a1 1 0 0 0-1-1h-2.9a1 1 0 0 1-.88-.55l-.42-.85a1 1 0 0 0-.92-.6H13a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1Z",
            key: "w4yl2u"
          }
        ],
        ["path", { d: "M3 5a2 2 0 0 0 2 2h3", key: "f2jnh7" }],
        ["path", { d: "M3 3v13a2 2 0 0 0 2 2h3", key: "k8epm1" }]
      ]
    };
    __iconData15.node;
    FolderTree = createLucideIcon(__iconData15);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/search.mjs
var search_exports = {};
__export(search_exports, {
  __iconData: () => __iconData16,
  default: () => Search
});
var __iconData16, Search;
var init_search = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/search.mjs"() {
    init_createLucideIcon();
    __iconData16 = {
      name: "search",
      size: 24,
      node: [
        ["path", { d: "m21 21-4.34-4.34", key: "14j7rj" }],
        ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }]
      ]
    };
    __iconData16.node;
    Search = createLucideIcon(__iconData16);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/layout-grid.mjs
var layout_grid_exports = {};
__export(layout_grid_exports, {
  __iconData: () => __iconData17,
  default: () => LayoutGrid
});
var __iconData17, LayoutGrid;
var init_layout_grid = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/layout-grid.mjs"() {
    init_createLucideIcon();
    __iconData17 = {
      name: "layout-grid",
      size: 24,
      node: [
        ["rect", { width: "7", height: "7", x: "3", y: "3", rx: "1", key: "1g98yp" }],
        ["rect", { width: "7", height: "7", x: "14", y: "3", rx: "1", key: "6d4xhi" }],
        ["rect", { width: "7", height: "7", x: "14", y: "14", rx: "1", key: "nxv5o0" }],
        ["rect", { width: "7", height: "7", x: "3", y: "14", rx: "1", key: "1bb6yr" }]
      ]
    };
    __iconData17.node;
    LayoutGrid = createLucideIcon(__iconData17);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/list.mjs
var list_exports = {};
__export(list_exports, {
  __iconData: () => __iconData18,
  default: () => List
});
var __iconData18, List;
var init_list = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/list.mjs"() {
    init_createLucideIcon();
    __iconData18 = {
      name: "list",
      size: 24,
      node: [
        ["path", { d: "M3 5h.01", key: "18ugdj" }],
        ["path", { d: "M3 12h.01", key: "nlz23k" }],
        ["path", { d: "M3 19h.01", key: "noohij" }],
        ["path", { d: "M8 5h13", key: "1pao27" }],
        ["path", { d: "M8 12h13", key: "1za7za" }],
        ["path", { d: "M8 19h13", key: "m83p4d" }]
      ]
    };
    __iconData18.node;
    List = createLucideIcon(__iconData18);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/list-checks.mjs
var list_checks_exports = {};
__export(list_checks_exports, {
  __iconData: () => __iconData19,
  default: () => ListChecks
});
var __iconData19, ListChecks;
var init_list_checks = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/list-checks.mjs"() {
    init_createLucideIcon();
    __iconData19 = {
      name: "list-checks",
      size: 24,
      node: [
        ["path", { d: "M13 5h8", key: "a7qcls" }],
        ["path", { d: "M13 12h8", key: "h98zly" }],
        ["path", { d: "M13 19h8", key: "c3s6r1" }],
        ["path", { d: "m3 17 2 2 4-4", key: "1jhpwq" }],
        ["path", { d: "m3 7 2 2 4-4", key: "1obspn" }]
      ]
    };
    __iconData19.node;
    ListChecks = createLucideIcon(__iconData19);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/square-check-big.mjs
var square_check_big_exports = {};
__export(square_check_big_exports, {
  __iconData: () => __iconData20,
  default: () => SquareCheckBig
});
var __iconData20, SquareCheckBig;
var init_square_check_big = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/square-check-big.mjs"() {
    init_createLucideIcon();
    __iconData20 = {
      name: "square-check-big",
      size: 24,
      node: [
        [
          "path",
          { d: "M21 10.656V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12.344", key: "2acyp4" }
        ],
        ["path", { d: "m9 11 3 3L22 4", key: "1pflzl" }]
      ],
      aliases: ["check-square"]
    };
    __iconData20.node;
    SquareCheckBig = createLucideIcon(__iconData20);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/chevron-left.mjs
var chevron_left_exports = {};
__export(chevron_left_exports, {
  __iconData: () => __iconData21,
  default: () => ChevronLeft
});
var __iconData21, ChevronLeft;
var init_chevron_left = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/chevron-left.mjs"() {
    init_createLucideIcon();
    __iconData21 = {
      name: "chevron-left",
      size: 24,
      node: [["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]]
    };
    __iconData21.node;
    ChevronLeft = createLucideIcon(__iconData21);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/chevron-right.mjs
var chevron_right_exports = {};
__export(chevron_right_exports, {
  __iconData: () => __iconData22,
  default: () => ChevronRight
});
var __iconData22, ChevronRight;
var init_chevron_right = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/chevron-right.mjs"() {
    init_createLucideIcon();
    __iconData22 = {
      name: "chevron-right",
      size: 24,
      node: [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]]
    };
    __iconData22.node;
    ChevronRight = createLucideIcon(__iconData22);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/folder.mjs
var folder_exports = {};
__export(folder_exports, {
  __iconData: () => __iconData23,
  default: () => Folder
});
var __iconData23, Folder;
var init_folder = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/folder.mjs"() {
    init_createLucideIcon();
    __iconData23 = {
      name: "folder",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z",
            key: "1kt360"
          }
        ]
      ]
    };
    __iconData23.node;
    Folder = createLucideIcon(__iconData23);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/folder-open.mjs
var folder_open_exports = {};
__export(folder_open_exports, {
  __iconData: () => __iconData24,
  default: () => FolderOpen
});
var __iconData24, FolderOpen;
var init_folder_open = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/folder-open.mjs"() {
    init_createLucideIcon();
    __iconData24 = {
      name: "folder-open",
      size: 24,
      node: [
        [
          "path",
          {
            d: "m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2",
            key: "usdka0"
          }
        ]
      ]
    };
    __iconData24.node;
    FolderOpen = createLucideIcon(__iconData24);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/table-2.mjs
var table_2_exports = {};
__export(table_2_exports, {
  __iconData: () => __iconData25,
  default: () => Table2
});
var __iconData25, Table2;
var init_table_2 = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/table-2.mjs"() {
    init_createLucideIcon();
    __iconData25 = {
      name: "table-2",
      size: 24,
      node: [
        ["path", { d: "M3 9h18", key: "1pudct" }],
        ["path", { d: "M9 3v18", key: "fh3hqa" }],
        ["rect", { x: "3", y: "3", width: "18", height: "18", rx: "2", key: "h1oib" }]
      ]
    };
    __iconData25.node;
    Table2 = createLucideIcon(__iconData25);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/house.mjs
var house_exports = {};
__export(house_exports, {
  __iconData: () => __iconData26,
  default: () => House
});
var __iconData26, House;
var init_house = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/house.mjs"() {
    init_createLucideIcon();
    __iconData26 = {
      name: "house",
      size: 24,
      node: [
        ["path", { d: "M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8", key: "5wwlr5" }],
        [
          "path",
          {
            d: "M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
            key: "r6nss1"
          }
        ]
      ],
      aliases: ["home"]
    };
    __iconData26.node;
    House = createLucideIcon(__iconData26);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/folder-plus.mjs
var folder_plus_exports = {};
__export(folder_plus_exports, {
  __iconData: () => __iconData27,
  default: () => FolderPlus
});
var __iconData27, FolderPlus;
var init_folder_plus = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/folder-plus.mjs"() {
    init_createLucideIcon();
    __iconData27 = {
      name: "folder-plus",
      size: 24,
      node: [
        ["path", { d: "M12 10v6", key: "1bos4e" }],
        ["path", { d: "M9 13h6", key: "1uhe8q" }],
        [
          "path",
          {
            d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z",
            key: "1kt360"
          }
        ]
      ]
    };
    __iconData27.node;
    FolderPlus = createLucideIcon(__iconData27);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/file-plus.mjs
var file_plus_exports = {};
__export(file_plus_exports, {
  __iconData: () => __iconData28,
  default: () => FilePlus
});
var __iconData28, FilePlus;
var init_file_plus = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/file-plus.mjs"() {
    init_createLucideIcon();
    __iconData28 = {
      name: "file-plus",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",
            key: "1oefj6"
          }
        ],
        ["path", { d: "M14 2v5a1 1 0 0 0 1 1h5", key: "wfsgrz" }],
        ["path", { d: "M9 15h6", key: "cctwl0" }],
        ["path", { d: "M12 18v-6", key: "17g6i2" }]
      ]
    };
    __iconData28.node;
    FilePlus = createLucideIcon(__iconData28);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/pencil.mjs
var pencil_exports = {};
__export(pencil_exports, {
  __iconData: () => __iconData29,
  default: () => Pencil
});
var __iconData29, Pencil;
var init_pencil = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/pencil.mjs"() {
    init_createLucideIcon();
    __iconData29 = {
      name: "pencil",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",
            key: "1a8usu"
          }
        ],
        ["path", { d: "m15 5 4 4", key: "1mk7zo" }]
      ]
    };
    __iconData29.node;
    Pencil = createLucideIcon(__iconData29);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/trash.mjs
var __iconData30, Trash;
var init_trash = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/trash.mjs"() {
    init_createLucideIcon();
    __iconData30 = {
      name: "trash",
      size: 24,
      node: [
        ["path", { d: "M10 11v6", key: "nco0om" }],
        ["path", { d: "M14 11v6", key: "outv1u" }],
        ["path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6", key: "miytrc" }],
        ["path", { d: "M3 6h18", key: "d0wm0j" }],
        ["path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2", key: "e791ji" }]
      ],
      aliases: ["trash-2"]
    };
    __iconData30.node;
    Trash = createLucideIcon(__iconData30);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/trash-2.mjs
var trash_2_exports = {};
__export(trash_2_exports, {
  default: () => Trash
});
var init_trash_2 = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/trash-2.mjs"() {
    init_trash();
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/x.mjs
var x_exports = {};
__export(x_exports, {
  __iconData: () => __iconData31,
  default: () => X
});
var __iconData31, X;
var init_x = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/x.mjs"() {
    init_createLucideIcon();
    __iconData31 = {
      name: "x",
      size: 24,
      node: [
        ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
        ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
      ]
    };
    __iconData31.node;
    X = createLucideIcon(__iconData31);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/chevron-down.mjs
var chevron_down_exports = {};
__export(chevron_down_exports, {
  __iconData: () => __iconData32,
  default: () => ChevronDown
});
var __iconData32, ChevronDown;
var init_chevron_down = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/chevron-down.mjs"() {
    init_createLucideIcon();
    __iconData32 = {
      name: "chevron-down",
      size: 24,
      node: [["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]]
    };
    __iconData32.node;
    ChevronDown = createLucideIcon(__iconData32);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/tag.mjs
var tag_exports = {};
__export(tag_exports, {
  __iconData: () => __iconData33,
  default: () => Tag
});
var __iconData33, Tag;
var init_tag = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/tag.mjs"() {
    init_createLucideIcon();
    __iconData33 = {
      name: "tag",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z",
            key: "vktsd0"
          }
        ],
        ["circle", { cx: "7.5", cy: "7.5", r: ".5", fill: "currentColor", key: "kqv944" }]
      ]
    };
    __iconData33.node;
    Tag = createLucideIcon(__iconData33);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/clock.mjs
var clock_exports = {};
__export(clock_exports, {
  __iconData: () => __iconData34,
  default: () => Clock
});
var __iconData34, Clock;
var init_clock = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/clock.mjs"() {
    init_createLucideIcon();
    __iconData34 = {
      name: "clock",
      size: 24,
      node: [
        ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
        ["path", { d: "M12 6v6l4 2", key: "mmk7yg" }]
      ]
    };
    __iconData34.node;
    Clock = createLucideIcon(__iconData34);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/refresh-cw.mjs
var refresh_cw_exports = {};
__export(refresh_cw_exports, {
  __iconData: () => __iconData35,
  default: () => RefreshCw
});
var __iconData35, RefreshCw;
var init_refresh_cw = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/refresh-cw.mjs"() {
    init_createLucideIcon();
    __iconData35 = {
      name: "refresh-cw",
      size: 24,
      node: [
        ["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", key: "v9h5vc" }],
        ["path", { d: "M21 3v5h-5", key: "1q7to0" }],
        ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", key: "3uifl3" }],
        ["path", { d: "M8 16H3v5", key: "1cv678" }]
      ]
    };
    __iconData35.node;
    RefreshCw = createLucideIcon(__iconData35);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/ellipsis.mjs
var ellipsis_exports = {};
__export(ellipsis_exports, {
  __iconData: () => __iconData36,
  default: () => Ellipsis
});
var __iconData36, Ellipsis;
var init_ellipsis = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/ellipsis.mjs"() {
    init_createLucideIcon();
    __iconData36 = {
      name: "ellipsis",
      size: 24,
      node: [
        ["circle", { cx: "12", cy: "12", r: "1", key: "41hilf" }],
        ["circle", { cx: "19", cy: "12", r: "1", key: "1wjl8i" }],
        ["circle", { cx: "5", cy: "12", r: "1", key: "1pcz8c" }]
      ],
      aliases: ["more-horizontal"]
    };
    __iconData36.node;
    Ellipsis = createLucideIcon(__iconData36);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/chevron-up.mjs
var chevron_up_exports = {};
__export(chevron_up_exports, {
  __iconData: () => __iconData37,
  default: () => ChevronUp
});
var __iconData37, ChevronUp;
var init_chevron_up = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/chevron-up.mjs"() {
    init_createLucideIcon();
    __iconData37 = {
      name: "chevron-up",
      size: 24,
      node: [["path", { d: "m18 15-6-6-6 6", key: "153udz" }]]
    };
    __iconData37.node;
    ChevronUp = createLucideIcon(__iconData37);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/layers.mjs
var layers_exports = {};
__export(layers_exports, {
  __iconData: () => __iconData38,
  default: () => Layers
});
var __iconData38, Layers;
var init_layers = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/layers.mjs"() {
    init_createLucideIcon();
    __iconData38 = {
      name: "layers",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",
            key: "zw3jo"
          }
        ],
        [
          "path",
          {
            d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",
            key: "1wduqc"
          }
        ],
        [
          "path",
          {
            d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",
            key: "kqbvx6"
          }
        ]
      ],
      aliases: ["layers-3"]
    };
    __iconData38.node;
    Layers = createLucideIcon(__iconData38);
  }
});

// packages/addons/tasks/client/ui/icons.cjs
var require_icons2 = __commonJS({
  "packages/addons/tasks/client/ui/icons.cjs"(exports2, module2) {
    "use strict";
    var icons = require_icons();
    var set = icons.create("wbt", {
      filter: (init_sliders_horizontal(), __toCommonJS(sliders_horizontal_exports)).default,
      chart: (init_chart_column(), __toCommonJS(chart_column_exports)).default,
      settings: (init_settings(), __toCommonJS(settings_exports)).default,
      database: (init_database(), __toCommonJS(database_exports)).default,
      calendar: (init_calendar_days(), __toCommonJS(calendar_days_exports)).default,
      "code-2": (init_code_xml(), __toCommonJS(code_xml_exports)).default,
      terminal: (init_terminal(), __toCommonJS(terminal_exports)).default,
      pilcrow: (init_pilcrow(), __toCommonJS(pilcrow_exports)).default,
      plus: (init_plus(), __toCommonJS(plus_exports)).default,
      minus: (init_minus(), __toCommonJS(minus_exports)).default,
      check: (init_check(), __toCommonJS(check_exports)).default,
      stop: (init_square(), __toCommonJS(square_exports)).default,
      restart: (init_rotate_ccw(), __toCommonJS(rotate_ccw_exports)).default,
      timeline: (init_list_tree(), __toCommonJS(list_tree_exports)).default,
      tree: (init_folder_tree(), __toCommonJS(folder_tree_exports)).default,
      search: (init_search(), __toCommonJS(search_exports)).default,
      grid: (init_layout_grid(), __toCommonJS(layout_grid_exports)).default,
      list: (init_list(), __toCommonJS(list_exports)).default,
      "list-checks": (init_list_checks(), __toCommonJS(list_checks_exports)).default,
      select: (init_square_check_big(), __toCommonJS(square_check_big_exports)).default,
      left: (init_chevron_left(), __toCommonJS(chevron_left_exports)).default,
      right: (init_chevron_right(), __toCommonJS(chevron_right_exports)).default,
      folder: (init_folder(), __toCommonJS(folder_exports)).default,
      folderOpen: (init_folder_open(), __toCommonJS(folder_open_exports)).default,
      table: (init_table_2(), __toCommonJS(table_2_exports)).default,
      house: (init_house(), __toCommonJS(house_exports)).default,
      folderPlus: (init_folder_plus(), __toCommonJS(folder_plus_exports)).default,
      filePlus: (init_file_plus(), __toCommonJS(file_plus_exports)).default,
      pencil: (init_pencil(), __toCommonJS(pencil_exports)).default,
      trash: (init_trash_2(), __toCommonJS(trash_2_exports)).default,
      close: (init_x(), __toCommonJS(x_exports)).default,
      down: (init_chevron_down(), __toCommonJS(chevron_down_exports)).default,
      tag: (init_tag(), __toCommonJS(tag_exports)).default,
      clock: (init_clock(), __toCommonJS(clock_exports)).default,
      refresh: (init_refresh_cw(), __toCommonJS(refresh_cw_exports)).default,
      // 窄屏顶栏与 chips 行：更多用三点、展开用上下折角、目录入口用叠层。
      more: (init_ellipsis(), __toCommonJS(ellipsis_exports)).default,
      up: (init_chevron_up(), __toCommonJS(chevron_up_exports)).default,
      layers: (init_layers(), __toCommonJS(layers_exports)).default
      // 「原邮件」回链：从邮件建出来的任务要能跳回去看一眼原文。
    }, {});
    module2.exports = { ICONS: set.ICONS, Icon: set.Icon, label: set.label };
  }
});

// packages/addons/tasks/client/stats/timeline-section.cjs
var require_timeline_section = __commonJS({
  "packages/addons/tasks/client/stats/timeline-section.cjs"(exports2, module2) {
    var DS = require_dropdown_select();
    var React = require("react");
    var h = React.createElement;
    var Icon2 = require_icons2().Icon;
    var LIMIT_OPTIONS = [10, 20, 50, 100];
    var DEFAULT_LIMIT = 20;
    var MEMBER_CHIP_LIMIT = 10;
    var COPY = {
      zh: {
        title: "\u65F6\u95F4\u7EBF",
        note: "\u5F53\u524D\u5B58\u91CF\uFF1B\u5DF2\u91CD\u542F\u4EFB\u52A1\u4E0D\u8BA1\u5165\uFF0C\u65E0\u65F6\u95F4\u7EBF\u4E0D\u662F\u9519\u8BEF",
        lines: "\u65F6\u95F4\u7EBF",
        withTasks: "\u6709\u4EFB\u52A1",
        empty: "\u7A7A\u7EBF",
        emptyRatio: "\u7A7A\u7EBF\u5360\u6BD4",
        tasks: "\u6709\u6548\u4EFB\u52A1",
        coverage: "\u5F52\u5C5E\u8986\u76D6\u7387",
        unassigned: "\u672A\u5F52\u5C5E {n} \u6761",
        distribution: "\u89C4\u6A21\u5206\u5E03",
        distributionNote: "\u6309\u6BCF\u6761\u7EBF\u6709\u6548\u4EFB\u52A1\u6570",
        ranking: "\u65F6\u95F4\u7EBF\u6392\u884C",
        rankingNote: "\u6309\u6709\u6548\u4EFB\u52A1\u6570\u964D\u5E8F\uFF0C\u540C\u6570\u6309 id \u5347\u5E8F",
        limitLabel: "\u663E\u793A",
        limitUnit: "\u6761",
        limitAria: "\u6392\u884C\u663E\u793A\u6761\u6570",
        countAll: "\u5171 {n} \u6761\u6709\u4EFB\u52A1\u7684\u65F6\u95F4\u7EBF",
        countShown: "\u663E\u793A\u524D {m} \u6761",
        hintWithTasks: "\u6709\u4EFB\u52A1 {n}",
        overdue: "\u903E\u671F\u65F6\u95F4\u7EBF",
        overdueNote: "\u6309\u903E\u671F\u4EFB\u52A1\u6570\u964D\u5E8F\uFF0C\u6700\u591A 20 \u6761",
        trend: "\u8303\u56F4\u5185\u8D8B\u52BF",
        trendNote: "\u53EA\u7EDF\u8BA1\u8303\u56F4\u5185\u4E8B\u4EF6\uFF0C\u4E0D\u6539\u53D8\u5B58\u91CF",
        colName: "\u65F6\u95F4\u7EBF",
        colTotal: "\u4EFB\u52A1",
        colOpen: "\u5DF2\u5F00\u542F",
        colDone: "\u5DF2\u5B8C\u6210",
        colShutdown: "\u5DF2\u5173\u95ED",
        colRate: "\u5B8C\u6210\u7387",
        colOverdue: "\u903E\u671F",
        colActivity: "\u6700\u8FD1\u6D3B\u52A8",
        openLabel: "\u5C55\u5F00\u6210\u5458",
        closeLabel: "\u6536\u8D77\u6210\u5458",
        members: "\u6210\u5458",
        memberCount: "\u6210\u5458 {n}",
        moreMembers: "\u8FD8\u6709 {n} \u6761",
        memberEmpty: "\u6CA1\u6709\u6709\u6548\u6210\u5458",
        loadFail: "\u65F6\u95F4\u7EBF\u7EDF\u8BA1\u6682\u4E0D\u53EF\u7528",
        noData: "\u8FD8\u6CA1\u6709\u65F6\u95F4\u7EBF\u3002\u5728\u300C\u65F6\u95F4\u7EBF\u300D\u91CC\u521B\u5EFA\u540E\u4F1A\u51FA\u73B0\u5728\u8FD9\u91CC",
        noOverdue: "\u6CA1\u6709\u903E\u671F\u65F6\u95F4\u7EBF",
        newLines: "\u65B0\u589E\u65F6\u95F4\u7EBF",
        newTasks: "\u65B0\u589E\u4EFB\u52A1",
        doneTasks: "\u5B8C\u6210\u4EFB\u52A1"
      },
      en: {
        title: "Timelines",
        note: "Current stock; restarted tasks excluded, no timeline is not an error",
        lines: "Timelines",
        withTasks: "With tasks",
        empty: "Empty",
        emptyRatio: "Empty share",
        tasks: "Active tasks",
        coverage: "Coverage",
        unassigned: "{n} unassigned",
        distribution: "Size distribution",
        distributionNote: "By active tasks per line",
        ranking: "Timeline ranking",
        rankingNote: "Sorted by active tasks, ties by id",
        limitLabel: "Show",
        limitUnit: "rows",
        limitAria: "Ranking rows shown",
        countAll: "{n} timelines with tasks",
        countShown: "showing first {m}",
        hintWithTasks: "{n} with tasks",
        overdue: "Overdue timelines",
        overdueNote: "By overdue count, up to 20",
        trend: "In-range trend",
        trendNote: "Events only; stock unchanged",
        colName: "Timeline",
        colTotal: "Tasks",
        colOpen: "Active",
        colDone: "Done",
        colShutdown: "Closed",
        colRate: "Completion",
        colOverdue: "Overdue",
        colActivity: "Last activity",
        openLabel: "Show members",
        closeLabel: "Hide members",
        members: "Members",
        memberCount: "{n} members",
        moreMembers: "{n} more",
        memberEmpty: "No active members",
        loadFail: "Timeline stats unavailable",
        noData: "No timelines yet. Create one and it appears here.",
        noOverdue: "No overdue timelines",
        newLines: "New timelines",
        newTasks: "New tasks",
        doneTasks: "Done tasks"
      }
    };
    function text(lang) {
      return COPY[lang === "en" ? "en" : "zh"];
    }
    function fmt(v) {
      return v === null || v === void 0 ? "\u2014" : v;
    }
    function fill(template, key, value) {
      return String(template).replace("{" + key + "}", String(value));
    }
    function numCell(value, extra) {
      var zero = !value;
      return h("td", { className: "num" + (zero ? " wbt-tl-zero" : "") + (extra ? " " + extra : "") }, zero ? 0 : value);
    }
    function rateCell(ch, line) {
      if (line.doneRate === null || line.doneRate === void 0) {
        return h("td", { className: "num wbt-tl-zero" }, "\u2014");
      }
      var pct = Math.max(0, Math.min(100, Number(line.doneRate)));
      var tone = pct >= 100 ? " full" : pct >= 60 ? " ok" : " low";
      return h(
        "td",
        { className: "num wbt-tl-rate-cell" },
        h(
          "span",
          { className: "wbt-tl-rate" + tone },
          h(
            "span",
            { className: "wbt-tl-rate-track", "aria-hidden": "true" },
            h("span", { className: "wbt-tl-rate-fill", style: { width: pct + "%" } })
          ),
          h("span", { className: "wbt-tl-rate-v" }, ch.pct(pct / 100))
        )
      );
    }
    function overdueCell(count) {
      if (!count) return h("td", { className: "num wbt-tl-zero" }, 0);
      return h("td", { className: "num" }, h("span", { className: "wbt-tl-badge" }, count));
    }
    function memberBlock(ch, t, line, memberRows) {
      if (memberRows === void 0) return h("div", { className: "wbt-tl-members" }, h("span", { className: "wbt-tl-mem-hint" }, "\u2026"));
      if (!memberRows.length) return h("div", { className: "wbt-tl-members" }, h("span", { className: "wbt-tl-mem-hint" }, t.memberEmpty));
      var shown = memberRows.slice(0, MEMBER_CHIP_LIMIT);
      var rest = memberRows.length - shown.length;
      return h(
        "div",
        { className: "wbt-tl-members" },
        h("span", { className: "wbt-tl-mem-label" }, fill(t.memberCount, "n", memberRows.length)),
        h("span", { className: "wbt-tl-chips" }, shown.map(function(task, i) {
          return h(
            "span",
            { key: task && task.id || i, className: "wbt-tl-chip", title: task && task.title ? String(task.title) : "" },
            task && task.title || "\u2014"
          );
        })),
        rest > 0 ? h("span", { className: "wbt-tl-mem-more" }, fill(t.moreMembers, "n", rest)) : null
      );
    }
    function buildSection(data, ctx) {
      var ch = ctx.ch, t = ctx.t, lang = ctx.lang;
      var members = ctx.members || {}, openId = ctx.openId || "", toggle = ctx.toggle || function() {
      };
      var limit = Number(ctx.limit) > 0 ? Number(ctx.limit) : DEFAULT_LIMIT;
      var onLimit = typeof ctx.onLimit === "function" ? ctx.onLimit : function() {
      };
      var totals = data.totals || {};
      var top = data.top || {};
      var rows = top.records || [];
      var withTasks = top.total === void 0 || top.total === null ? rows.length : Number(top.total);
      var truncated = top.truncated === true || withTasks > rows.length;
      var children = [];
      children.push(h(
        ch.Card,
        {
          key: "tl",
          span: 12,
          title: t.title,
          note: t.note,
          right: h(
            "label",
            { className: "wbt-tl-limit" },
            h("span", { className: "wbt-tl-limit-l" }, t.limitLabel),
            h(DS.Select, {
              className: "wbt-select wbt-tl-select",
              value: String(limit),
              "aria-label": t.limitAria,
              onChange: function(e) {
                onLimit(Number(e.target.value));
              }
            }, LIMIT_OPTIONS.map(function(n) {
              return h("option", { key: n, value: String(n) }, n + " " + t.limitUnit);
            }))
          )
        },
        h(
          "div",
          { className: "wbt-kpis" },
          h(ch.Kpi, { label: t.lines, value: fmt(totals.timelines), hint: t.emptyRatio + " " + fmt(totals.emptyRatio) + (totals.emptyRatio === null ? "" : "%"), lang }),
          h(ch.Kpi, { label: t.withTasks, value: fmt(totals.timelinesWithTasks), hint: t.empty + " " + fmt(totals.emptyTimelines), lang }),
          h(ch.Kpi, { label: t.empty, value: fmt(totals.emptyTimelines), tone: totals.emptyTimelines > 0 ? "warn" : "", hint: fill(t.hintWithTasks, "n", fmt(totals.timelinesWithTasks)), lang }),
          h(ch.Kpi, { label: t.coverage, value: totals.coverage === null || totals.coverage === void 0 ? "\u2014" : ch.pct(totals.coverage / 100), hint: fill(t.unassigned, "n", fmt(totals.unassignedTasks)) + " / " + fmt(totals.tasks), lang })
        ),
        totals.timelines === 0 ? h(ch.Empty, { text: t.noData }) : null,
        totals.timelines > 0 ? h(
          "div",
          { className: "wbt-tl-count" },
          h("span", null, fill(t.countAll, "n", withTasks)),
          truncated ? h("span", { className: "wbt-tl-trunc" }, "\xB7 " + fill(t.countShown, "m", rows.length)) : null
        ) : null,
        totals.timelines > 0 ? h(
          "div",
          { className: "wbt-tl-scroll", tabIndex: 0, role: "region", "aria-label": t.ranking },
          h(
            "table",
            { className: "wbt-table wbt-tl-table", "data-ranking": t.ranking },
            h("thead", null, h(
              "tr",
              null,
              h("th", { className: "wbt-tl-th-name" }, t.colName),
              h("th", { className: "num" }, t.colTotal),
              h("th", { className: "num" }, t.colOpen),
              h("th", { className: "num" }, t.colDone),
              h("th", { className: "num" }, t.colShutdown),
              h("th", { className: "num" }, t.colRate),
              h("th", { className: "num" }, t.colOverdue),
              h("th", { className: "wbt-tl-th-act" }, t.colActivity)
            )),
            h("tbody", null, rows.map(function(line, index) {
              var expanded = openId === line.id;
              return h(
                React.Fragment,
                { key: line.id },
                h(
                  "tr",
                  { className: "wbt-tl-row" + (expanded ? " on" : "") + (index % 2 ? " alt" : "") },
                  h("td", { className: "wbt-tl-name" }, h(
                    "button",
                    {
                      type: "button",
                      className: "wbt-tl-toggle",
                      "aria-expanded": expanded,
                      "aria-label": (expanded ? t.closeLabel : t.openLabel) + "\uFF1A" + (line.title || line.id),
                      onClick: function() {
                        toggle(line);
                      }
                    },
                    h(Icon2, { name: expanded ? "down" : "right", size: 13 }),
                    h("span", { className: "wbt-tl-title" }, line.title || line.id)
                  )),
                  numCell(line.taskCount),
                  numCell(line.openCount),
                  numCell(line.doneCount),
                  numCell(line.shutdownCount),
                  rateCell(ch, line),
                  overdueCell(line.overdueCount),
                  h("td", { className: "wbt-tl-act" }, line.lastActivityDate || h("span", { className: "wbt-tl-zero" }, "\u2014"))
                ),
                expanded ? h(
                  "tr",
                  { key: line.id + "-members", className: "wbt-tl-members-row" },
                  h("td", { colSpan: 8 }, memberBlock(ch, t, line, members[line.id]))
                ) : null
              );
            }))
          )
        ) : null
      ));
      if (totals.timelines > 0) {
        children.push(h(
          ch.Card,
          { key: "tldist", span: 6, title: t.distribution, note: t.distributionNote },
          h(ch.Histogram, { data: data.distribution || [], lang, color: ch.colors[3] })
        ));
        var overdue = data.overdue && data.overdue.lines || [];
        children.push(h(
          ch.Card,
          { key: "tloverdue", span: 6, title: t.overdue, note: t.overdueNote },
          h(ch.DataTable, {
            rows: overdue,
            lang,
            empty: t.noOverdue,
            columns: [
              { key: "title", label: t.colName },
              { key: "taskCount", label: t.colTotal, num: true },
              { key: "overdueCount", label: t.colOverdue, num: true },
              { key: "lastActivityDate", label: t.colActivity }
            ]
          })
        ));
      }
      if (data.trend) {
        children.push(h(
          ch.Card,
          { key: "tltrend", span: 12, title: t.trend, note: t.trendNote },
          h(
            "div",
            { className: "wbt-kpis" },
            h(ch.Kpi, { label: t.newLines, value: data.trend.newTimelines, hint: data.trend.from + " ~ " + data.trend.to, lang }),
            h(ch.Kpi, { label: t.newTasks, value: data.trend.newTasks, lang }),
            h(ch.Kpi, { label: t.doneTasks, value: data.trend.doneTasks, lang })
          )
        ));
      }
      return children;
    }
    function TimelineSection(props) {
      var api = props.api;
      var ch = props.ch;
      var lang = props.lang;
      var t = text(lang);
      var state = React.useState(null);
      var data = state[0], setData = state[1];
      var failPair = React.useState("");
      var err = failPair[0], setErr = failPair[1];
      var openPair = React.useState("");
      var openId = openPair[0], setOpenId = openPair[1];
      var memberPair = React.useState({});
      var members = memberPair[0], setMembers = memberPair[1];
      var limitPair = React.useState(DEFAULT_LIMIT);
      var limit = limitPair[0], setLimit = limitPair[1];
      var load = React.useCallback(function() {
        return Promise.resolve(api.call("tasks.timelineStats", { topLimit: limit })).then(function(r) {
          return r && r.result !== void 0 ? r.result : r;
        }).then(function(d) {
          setData(d || null);
          setErr("");
        }).catch(function(e) {
          setErr(String(e && e.message || e || "load failed"));
        });
      }, [api, limit]);
      React.useEffect(function() {
        if (props.active !== false) load();
      }, [load, props.active]);
      React.useEffect(function() {
        if (props.active === false || !api || typeof api.subscribe !== "function") return void 0;
        var timer = null;
        var off = api.subscribe(function(payload) {
          var ev = payload && payload.event;
          if (ev !== "tasks-changed" && ev !== "task-timelines-changed") return;
          if (timer) clearTimeout(timer);
          timer = setTimeout(function() {
            load();
          }, 800);
        });
        return function() {
          if (timer) clearTimeout(timer);
          if (typeof off === "function") off();
        };
      }, [api, load, props.active]);
      function toggle(line) {
        var next = openId === line.id ? "" : line.id;
        setOpenId(next);
        if (!next || members[next]) return;
        Promise.resolve(api.call("tasks.timeline", { timelineId: line.id, pageNumber: 1, pageSize: 100 })).then(function(r) {
          return r && r.result !== void 0 ? r.result : r;
        }).then(function(r) {
          setMembers(function(prev) {
            var copy = Object.assign({}, prev);
            copy[next] = r && r.records || [];
            return copy;
          });
        }).catch(function() {
          setMembers(function(prev) {
            var copy = Object.assign({}, prev);
            copy[next] = [];
            return copy;
          });
        });
      }
      if (err && !data) {
        return h(ch.Card, { key: "tlerr", span: 12, title: t.title }, h(ch.Empty, { text: t.loadFail }));
      }
      if (!data) return h(ch.Card, { key: "tlsk", span: 12, title: t.title }, h(ch.Skeleton, {}));
      return h(React.Fragment, null, buildSection(data, {
        ch,
        t,
        lang,
        members,
        openId,
        toggle,
        limit,
        onLimit: setLimit
      }));
    }
    module2.exports = { TimelineSection, buildSection, text, LIMIT_OPTIONS, DEFAULT_LIMIT, MEMBER_CHIP_LIMIT };
  }
});

// packages/addons/tasks/client/stats/list-state.cjs
var require_list_state = __commonJS({
  "packages/addons/tasks/client/stats/list-state.cjs"(exports2, module2) {
    var LISTS = ["overdue", "recentPublish", "recentDone", "recentShutdown", "recentClaimed"];
    var COPY = {
      zh: "\u7EDF\u8BA1\u63A5\u53E3\u672A\u8FD4\u56DE\u300C{key}\u300D\u6E05\u5355\uFF0C\u524D\u540E\u7AEF\u7248\u672C\u53EF\u80FD\u4E0D\u4E00\u81F4\uFF1B\u8BF7\u91CD\u542F\u63D2\u4EF6\u670D\u52A1\u540E\u91CD\u8BD5",
      en: 'Stats API did not return the "{key}" list; frontend and backend versions may differ. Restart the plugin service and retry.'
    };
    function listState(data, key) {
      if (LISTS.indexOf(key) < 0) throw new Error("unknown list: " + key);
      var lists = data && data.lists;
      var declared = data && data.capabilities && Array.isArray(data.capabilities.lists) ? data.capabilities.lists : null;
      var missing = !lists || !Object.prototype.hasOwnProperty.call(lists, key);
      if (!missing && declared && declared.indexOf(key) < 0) missing = true;
      var rows = !missing && Array.isArray(lists[key]) ? lists[key] : [];
      return { key, missing, rows };
    }
    function missingText(lang, key) {
      return (lang === "en" ? COPY.en : COPY.zh).replace("{key}", key);
    }
    module2.exports = { LISTS, listState, missingText };
  }
});

// packages/addons/tasks/client/stats/node-scope-picker.cjs
var require_node_scope_picker = __commonJS({
  "packages/addons/tasks/client/stats/node-scope-picker.cjs"(exports2, module2) {
    "use strict";
    var React = require("react");
    var h = React.createElement;
    var Icon2 = require_icons2().Icon;
    function walk(nodes, depth, prefix, out) {
      (nodes || []).forEach(function(n) {
        var name = String(n.name || "");
        var path = prefix.concat(name);
        var type = String(n.type) === "1" ? "1" : "0";
        out.push({ id: String(n.id), name, type, depth, path: path.join(" / ") });
        if (type !== "1") walk(n.children, depth + 1, path, out);
      });
      return out;
    }
    function flatten(tree, allLabel) {
      var nodes = tree || [];
      var prefix = [];
      if (nodes.length && String(nodes[0].id) === "1") {
        prefix = [String(nodes[0].name || "")];
        nodes = [].concat(nodes[0].children || []);
      }
      return [{ id: "1", name: allLabel, type: "root", depth: 0, path: allLabel }].concat(walk(nodes, 0, prefix, []));
    }
    function match(row, keyword) {
      if (!keyword) return true;
      return row.path.toLowerCase().indexOf(keyword) >= 0 || row.name.toLowerCase().indexOf(keyword) >= 0;
    }
    function filterRows(rows, query) {
      var keyword = String(query || "").trim().toLowerCase();
      return (rows || []).filter(function(row) {
        return match(row, keyword);
      });
    }
    function moveActive(shown, activeId, currentId, delta) {
      if (!shown || !shown.length) return "";
      var at = -1;
      shown.forEach(function(row, i) {
        if (row.id === activeId) at = i;
      });
      if (at < 0) shown.forEach(function(row, i) {
        if (row.id === currentId) at = i;
      });
      var base = at < 0 ? delta > 0 ? -1 : 0 : at;
      return shown[(base + delta + shown.length) % shown.length].id;
    }
    module2.exports = function NodeScopePicker(props) {
      var labels = props.labels || {};
      var rows = React.useMemo(function() {
        return flatten(props.tree, labels.all || "\u5168\u90E8");
      }, [props.tree, labels.all]);
      var openPair = React.useState(false);
      var open = openPair[0], setOpen = openPair[1];
      var queryPair = React.useState("");
      var query = queryPair[0], setQuery = queryPair[1];
      var activePair = React.useState("");
      var active = activePair[0], setActive = activePair[1];
      var box = React.useRef(null), input = React.useRef(null), list = React.useRef(null), uid = React.useId();
      var current = rows.find(function(r) {
        return r.id === (props.value || "1");
      }) || rows[0];
      var focusId = active || "";
      var shown = filterRows(rows, query);
      function optionId(row) {
        return uid + "-node-" + row.id;
      }
      React.useEffect(function() {
        if (!open) return void 0;
        if (input.current && input.current.focus) input.current.focus();
        function onDown(e) {
          if (box.current && !box.current.contains(e.target)) {
            setOpen(false);
            setQuery("");
          }
        }
        document.addEventListener("mousedown", onDown);
        return function() {
          document.removeEventListener("mousedown", onDown);
        };
      }, [open]);
      React.useEffect(function() {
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
        if (e.key === "Escape") {
          e.preventDefault();
          setOpen(false);
          setQuery("");
          return;
        }
        if (!open || e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Enter") return;
        if (e.key === "Enter") {
          var hit = shown.find(function(r) {
            return r.id === (active || current.id);
          }) || shown[0];
          if (hit) {
            e.preventDefault();
            pick(hit);
          }
          return;
        }
        e.preventDefault();
        var delta = e.key === "ArrowDown" ? 1 : -1;
        setActive(function(prev) {
          return moveActive(shown, prev, current.id, delta) || prev;
        });
      }
      var trigger = h(
        "button",
        {
          type: "button",
          className: "wbt-nsp-trigger" + (open ? " on" : ""),
          "aria-haspopup": "listbox",
          "aria-expanded": open,
          "aria-label": (labels.trigger || "\u4EFB\u52A1\u8282\u70B9") + "\uFF1A" + current.path,
          title: current.path,
          onClick: function() {
            setOpen(!open);
            if (open) setQuery("");
          }
        },
        h("span", { className: "wbt-nsp-trigger-label" }, labels.trigger || "\u4EFB\u52A1\u8282\u70B9"),
        h("span", { className: "wbt-nsp-trigger-value" }, current.name),
        h("span", { className: "wbt-nsp-caret", "aria-hidden": true }, "\u25BE")
      );
      if (!open) return h("div", { className: "wbt-nsp" }, trigger);
      return h(
        "div",
        { className: "wbt-nsp", ref: box, onKeyDown: key },
        trigger,
        h(
          "div",
          { className: "wbt-nsp-pop" },
          h("input", {
            ref: input,
            className: "wbt-nsp-search",
            type: "text",
            value: query,
            placeholder: labels.search || "\u641C\u7D22\u4EFB\u52A1\u7EC4\u6216\u4EFB\u52A1\u8868",
            "aria-label": labels.search || "\u641C\u7D22\u4EFB\u52A1\u7EC4\u6216\u4EFB\u52A1\u8868",
            onChange: function(e) {
              setQuery(e.target.value);
              setActive("");
            }
          }),
          h("div", {
            ref: list,
            className: "wbt-nsp-list",
            role: "listbox",
            "aria-label": labels.trigger || "\u4EFB\u52A1\u8282\u70B9",
            tabIndex: 0,
            "aria-activedescendant": shown.length && active ? optionId({ id: active }) : void 0
          }, shown.map(function(row) {
            var selected = row.id === (props.value || "1");
            var isActive = !!active && row.id === active;
            return h(
              "div",
              {
                key: row.id,
                id: optionId(row),
                role: "option",
                "aria-selected": selected,
                title: row.path,
                className: "wbt-nsp-row" + (row.type === "1" ? " table" : "") + (row.type === "0" ? " group" : "") + (selected ? " on" : "") + (isActive ? " keyboard" : ""),
                style: { paddingLeft: 8 + row.depth * 14 + "px" },
                onClick: function() {
                  pick(row);
                }
              },
              h(
                "span",
                { className: "wbt-nsp-ic", "aria-hidden": true },
                h(Icon2, { name: row.type === "1" ? "table" : row.type === "0" ? "folder" : "tree", size: 13 })
              ),
              h("span", { className: "wbt-nsp-name" }, row.name),
              selected ? h("span", { className: "wbt-nsp-check" }, h(Icon2, { name: "check", size: 13 })) : null
            );
          }), !shown.length ? h("div", { className: "wbt-nsp-empty", role: "status" }, labels.empty || "\u6CA1\u6709\u5339\u914D\u7684\u4EFB\u52A1\u8282\u70B9") : null)
        )
      );
    };
    module2.exports.flatten = flatten;
    module2.exports.filterRows = filterRows;
    module2.exports.moveActive = moveActive;
  }
});

// packages/addons/tasks/client/views/stats.cjs
var require_stats = __commonJS({
  "packages/addons/tasks/client/views/stats.cjs"(exports2, module2) {
    var React = require("react");
    var DV = require_display_variants();
    var h = React.createElement;
    var charts = require_charts();
    var configClient = require_config_client();
    var recentColumns = require_recent_columns();
    var taskTitle = require_task_link();
    var rankingName = require_ranking_name();
    var Heatmap = require_heatmap();
    var Today = require_today();
    var TimelineSection = require_timeline_section().TimelineSection;
    var listState = require_list_state();
    var NodeScopePicker = require_node_scope_picker();
    var COPY = {
      zh: {
        title: "\u4EFB\u52A1\u7EDF\u8BA1",
        range7: "\u8FD1 7 \u5929",
        range30: "\u8FD1 30 \u5929",
        range90: "\u8FD1 90 \u5929",
        range365: "\u8FD1 1 \u5E74",
        rangeAll: "\u5168\u90E8",
        secToday: "\u4ECA\u65E5",
        secTodayNote: "\u670D\u52A1\u7AEF\u5F53\u65E5\u5FEB\u7167\uFF0C\u4E0D\u968F\u4E0A\u65B9\u65F6\u95F4\u8303\u56F4\u53D8\u5316\uFF1B\u8DDF\u968F\u4E0A\u65B9\u4EFB\u52A1\u8282\u70B9\u8303\u56F4",
        secHealth: "\u603B\u4F53\u5065\u5EB7\u5EA6",
        secHealthNote: "\u5B58\u91CF\u53E3\u5F84\uFF1B\u300C\u8303\u56F4\u5185\u300D\u4E24\u9879\u8DDF\u968F\u65F6\u95F4\u8303\u56F4",
        secActivity: "\u6D3B\u52A8\u4E0E\u8D8B\u52BF",
        secActivityNote: "\u4E8B\u4EF6\u8D8B\u52BF\u8DDF\u968F\u65F6\u95F4\u8303\u56F4\uFF0C\u5E74\u5EA6\u6D3B\u52A8\u8986\u76D6\u6574\u5E74\uFF1B\u4E24\u8005\u90FD\u8DDF\u968F\u4EFB\u52A1\u8282\u70B9\u8303\u56F4",
        secDist: "\u5206\u5E03",
        secDistNote: "\u5F53\u524D\u5B58\u91CF\u7ED3\u6784\uFF0C\u70B9\u67F1\u5F62\u53EF\u4E0B\u94BB\u5230\u8BB0\u5F55\u9875",
        secRisk: "\u98CE\u9669",
        secRiskNote: "\u5F53\u524D\u5B58\u91CF\uFF1B\u8D26\u9F84\u4E0E\u6E05\u5355\u540C\u4E00\u53E3\u5F84",
        secRank: "\u6392\u884C",
        secRankNote: "\u6309\u4EFB\u52A1\u8868 / \u4EFB\u52A1\u7EC4 / \u5DE5\u4F5C\u533A\u805A\u5408",
        refresh: "\u5237\u65B0",
        asOf: "\u622A\u81F3",
        retry: "\u91CD\u8BD5",
        loadFail: "\u7EDF\u8BA1\u670D\u52A1\u672A\u5C31\u7EEA\uFF0C\u8BF7\u5347\u7EA7\u63D2\u4EF6\u540E\u91CD\u8BD5",
        rangeFrom: "\u8D77\u59CB\u65E5\u671F",
        rangeTo: "\u7EC8\u6B62\u65E5\u671F",
        rangeClear: "\u6E05\u9664\u81EA\u5B9A\u4E49\u8303\u56F4",
        rangeCustom: "\u81EA\u5B9A\u4E49\u65E5\u671F\u8303\u56F4",
        rangeIncomplete: "\u8BF7\u9009\u62E9\u5B8C\u6574\u7684\u8D77\u59CB\u4E0E\u7EC8\u6B62\u65E5\u671F",
        rangeInvalid: "\u8D77\u59CB\u65E5\u671F\u4E0D\u80FD\u665A\u4E8E\u7EC8\u6B62\u65E5\u671F",
        nodeScope: "\u4EFB\u52A1\u8282\u70B9",
        nodeScopeAll: "\u5168\u90E8",
        nodeScopeSearch: "\u641C\u7D22\u4EFB\u52A1\u7EC4\u6216\u4EFB\u52A1\u8868",
        nodeScopeEmpty: "\u6CA1\u6709\u5339\u914D\u7684\u4EFB\u52A1\u8282\u70B9",
        nodeScopeAria: "\u4EFB\u52A1\u8282\u70B9\u8303\u56F4\uFF1A\u4F5C\u7528\u4E8E\u672C\u9875\u5168\u90E8\u7EDF\u8BA1",
        nodeScopeTables: "{n} \u5F20\u4EFB\u52A1\u8868",
        nodeScopeTreeFail: "\u8282\u70B9\u6811\u8BFB\u53D6\u5931\u8D25\uFF0C\u5DF2\u6309\u300C\u5168\u90E8\u300D\u7EDF\u8BA1",
        noDataScope: "\u6240\u9009\u4EFB\u52A1\u8282\u70B9\u4E0B\u8FD8\u6CA1\u6709\u4EFB\u52A1\u3002\u6362\u4E00\u4E2A\u8282\u70B9\uFF0C\u6216\u5728\u300C\u8BB0\u5F55\u300D\u91CC\u521B\u5EFA\u4EFB\u52A1",
        total: "\u603B\u4EFB\u52A1",
        active: "\u5DF2\u5F00\u542F",
        overdue: "\u903E\u671F",
        completion: "\u5B8C\u6210\u7387",
        dueToday: "\u4ECA\u65E5\u5230\u671F",
        dueNext7: "\u672A\u6765 7 \u5929\u5230\u671F",
        newInRange: "\u8303\u56F4\u5185\u65B0\u589E",
        avgCycle: "\u5E73\u5747\u5B8C\u6210\u5468\u671F",
        days: "\u5929",
        current: "\u5F53\u524D",
        inRange: "\u8303\u56F4\u5185",
        ofTotal: "\u5360\u603B\u91CF",
        ofActive: "\u5360\u5DF2\u5F00\u542F",
        eventTrend: "\u4E8B\u4EF6\u8D8B\u52BF",
        eventTrendNote: "\u4E0E\u5E74\u5EA6\u6D3B\u52A8\u540C\u53E3\u5F84\uFF1B\u6309\u65E5 / \u5468 / \u6708\u5206\u6876\uFF0C\u76EE\u6807\u6309\u8BA1\u5212\u5B8C\u6210\u65E5\u671F\u7EDF\u8BA1",
        publish: "\u53D1\u5E03",
        target: "\u76EE\u6807",
        evShutdown: "\u5173\u95ED",
        evClaimed: "\u63A5\u53D6",
        created: "\u65B0\u589E",
        done: "\u5B8C\u6210",
        due: "\u5230\u671F",
        status: "\u72B6\u6001\u6784\u6210",
        statusNote: "\u5F53\u524D\u5B58\u91CF",
        priority: "\u4F18\u5148\u7EA7\u5206\u5E03",
        priorityNote: "\u5F53\u524D\u5B58\u91CF\uFF1B\u4E0D\u542B\u5DF2\u5173\u95ED/\u5DF2\u5B8C\u6210\uFF1B\u70B9\u67F1\u5F62\u67E5\u770B\u4EFB\u52A1",
        pickHint: "\u70B9\u51FB\u67F1\u5F62\u67E5\u770B\u5BF9\u5E94\u4EFB\u52A1",
        difficulty: "\u96BE\u5EA6\u5206\u5E03",
        difficultyNote: "\u5F53\u524D\u5B58\u91CF\uFF1B\u5305\u542B\u672A\u8BBE\u7F6E",
        difficultyMissing: "\u672A\u586B\u96BE\u5EA6 {n} \u6761",
        difficultyMissingLink: "\u67E5\u770B\u5E76\u8865\u9F50\u96BE\u5EA6",
        difficultyDimension: "\u96BE\u5EA6\u5206\u5E03\u53E3\u5F84",
        dimAll: "\u5168\u90E8",
        dimDone: "\u5B8C\u6210",
        dimPublish: "\u53D1\u5E03",
        dimClaimed: "\u63A5\u53D6",
        dimShutdown: "\u5173\u95ED",
        difficultyNoteRange: "\u5E74\u5EA6\u6D3B\u52A8\u53E3\u5F84 {from} ~ {to}\uFF1B\u5305\u542B\u672A\u8BBE\u7F6E",
        aging: "\u903E\u671F\u8D26\u9F84",
        agingNote: "\u5F53\u524D\u903E\u671F\u4EFB\u52A1",
        overdueList: "\u903E\u671F\u6E05\u5355",
        overdueNote: "\u6309\u8D26\u9F84\u964D\u5E8F",
        tables: "\u4EFB\u52A1\u8868\u6392\u884C",
        tablesNote: "\u6309\u5DF2\u5F00\u542F + \u903E\u671F\u6743\u91CD",
        groups: "\u4EFB\u52A1\u7EC4\u6392\u884C",
        groupsNote: "\u4E00\u7EA7\u4EFB\u52A1\u7EC4",
        workspaces: "\u5DE5\u4F5C\u533A\u6392\u884C",
        workspacesNote: "\u5B58\u91CF\u53E3\u5F84\uFF1B\u4EFB\u52A1\u53EF\u6302\u591A\u4E2A\u5DE5\u4F5C\u533A\uFF0C\u5404\u884C\u5408\u8BA1\u53EF\u80FD\u5927\u4E8E\u4EFB\u52A1\u603B\u6570",
        noWorkspaceRow: "\u672A\u5173\u8054\u5DE5\u4F5C\u533A",
        noWorkspaceNote: "\u6B63\u5E38\u72B6\u6001\uFF1A\u8FD9\u4E9B\u4EFB\u52A1\u6CA1\u6709\u5F52\u5C5E\u4EFB\u4F55\u5DE5\u4F5C\u533A",
        noWorkspacesEmpty: "\u8FD8\u6CA1\u6709\u5DE5\u4F5C\u533A\uFF0C\u4E5F\u6CA1\u6709\u672A\u5173\u8054\u5DE5\u4F5C\u533A\u7684\u4EFB\u52A1",
        colName: "\u540D\u79F0",
        colTotal: "\u603B\u6570",
        colOpen: "\u5DF2\u5F00\u542F",
        colOverdue: "\u903E\u671F",
        colDone: "\u5DF2\u5B8C\u6210",
        colRate: "\u5B8C\u6210\u7387",
        colTitle: "\u4EFB\u52A1",
        colTarget: "\u8BA1\u5212\u5B8C\u6210",
        colAge: "\u903E\u671F\u5929\u6570",
        colTable: "\u4EFB\u52A1\u8868",
        recentTasks: "\u6700\u8FD1\u4EFB\u52A1",
        recentTasksNote: "\u5207\u6362\u7EF4\u5EA6\u67E5\u770B\u6700\u8FD1\u53D1\u5E03 / \u5B8C\u6210 / \u5173\u95ED / \u63A5\u53D6\u7684\u4EFB\u52A1\uFF1B\u63A5\u53D6\u7EF4\u5EA6\u4E5F\u542B\u5DF2\u5B8C\u6210\u3001\u5DF2\u5173\u95ED\u4EFB\u52A1\u7684\u771F\u5B9E\u63A5\u53D6\u65F6\u95F4",
        recentTabPublish: "\u6700\u8FD1\u53D1\u5E03",
        recentTabDone: "\u6700\u8FD1\u5B8C\u6210",
        recentTabShutdown: "\u6700\u8FD1\u5173\u95ED",
        recentTabClaimed: "\u6700\u8FD1\u63A5\u53D6",
        recentPublish: "\u6700\u8FD1\u53D1\u5E03",
        recentPublishNote: "\u6309\u53D1\u5E03\u65E5\u671F\u5012\u5E8F",
        noRecentPublish: "\u8FD8\u6CA1\u6709\u53D1\u5E03\u7684\u4EFB\u52A1",
        recentDone: "\u6700\u8FD1\u5B8C\u6210",
        recentDoneNote: "\u6309\u5B8C\u6210\u65E5\u671F\u5012\u5E8F",
        recentShutdown: "\u6700\u8FD1\u5173\u95ED",
        recentShutdownNote: "\u6309\u5173\u95ED\u65E5\u671F\u5012\u5E8F",
        colDate: "\u65E5\u671F",
        colOwner: "\u63A5\u53D6\u4EBA\xB7\u529E\u7ED3\u4EBA",
        noRecentDone: "\u8FD8\u6CA1\u6709\u5DF2\u5B8C\u6210\u7684\u4EFB\u52A1",
        noRecentShutdown: "\u8FD8\u6CA1\u6709\u5DF2\u5173\u95ED\u7684\u4EFB\u52A1",
        noRecentClaimed: "\u8FD8\u6CA1\u6709\u53EF\u67E5\u7684\u63A5\u53D6\u8BB0\u5F55\uFF085.8.0 \u524D\u5B8C\u6210\u6216\u5173\u95ED\u7684\u4EFB\u52A1\uFF0C\u63A5\u53D6\u65F6\u95F4\u66FE\u88AB\u6E05\u7A7A\uFF0C\u53EF\u7528\u5237\u65B0\u811A\u672C\u6309\u53D1\u5E03\u65E5\u671F\u56DE\u586B\uFF09",
        noOverdue: "\u6CA1\u6709\u903E\u671F\u4EFB\u52A1",
        noData: "\u8FD8\u6CA1\u6709\u4EFB\u52A1\u3002\u5728\u300C\u8BB0\u5F55\u300D\u91CC\u521B\u5EFA\u540E\uFF0C\u8FD9\u91CC\u4F1A\u81EA\u52A8\u6C47\u603B",
        open: "\u5DF2\u5F00\u542F",
        claimed: "\u5DF2\u63A5\u53D6",
        shutdown: "\u5DF2\u5173\u95ED",
        restarted: "\u5DF2\u91CD\u542F"
      },
      en: {
        title: "Task stats",
        range7: "7 days",
        range30: "30 days",
        range90: "90 days",
        range365: "1 year",
        rangeAll: "All",
        secToday: "Today",
        secTodayNote: "Server-side snapshot for today; the range above does not affect it, the task node scope does",
        secHealth: "Health",
        secHealthNote: "Current stock; the two in-range figures follow the range above",
        secActivity: "Activity & trend",
        secActivityNote: "Event trend follows the range and the whole year for annual activity; both follow the task node scope",
        secDist: "Distribution",
        secDistNote: "Current stock; click a bar to list matching tasks",
        secRisk: "Risk",
        secRiskNote: "Current stock; aging and the overdue list share one scope",
        secRank: "Rankings",
        secRankNote: "Grouped by task table / group / workspace",
        refresh: "Refresh",
        asOf: "As of",
        retry: "Retry",
        loadFail: "Stats service not ready. Upgrade the plugin and retry.",
        rangeFrom: "Start date",
        rangeTo: "End date",
        rangeClear: "Clear custom range",
        rangeCustom: "Custom date range",
        rangeIncomplete: "Pick both start and end dates",
        rangeInvalid: "Start date must not be after end date",
        nodeScope: "Task node",
        nodeScopeAll: "All",
        nodeScopeSearch: "Search task groups or tables",
        nodeScopeEmpty: "No matching task node",
        nodeScopeAria: "Task node scope: applies to every figure on this page",
        nodeScopeTables: "{n} task tables",
        nodeScopeTreeFail: "Could not load the node tree; counting all tasks",
        noDataScope: "No tasks under the selected task node. Pick another node or create tasks in Tasks",
        total: "Tasks",
        active: "Active",
        overdue: "Overdue",
        completion: "Completion",
        dueToday: "Due today",
        dueNext7: "Due next 7d",
        newInRange: "New in range",
        avgCycle: "Avg cycle",
        days: "d",
        current: "Current",
        inRange: "In range",
        ofTotal: "of total",
        ofActive: "of active",
        eventTrend: "Event trend",
        eventTrendNote: "Same scope as annual activity; bucketed by day / week / month, target by planned date",
        publish: "Published",
        target: "Target",
        evShutdown: "Closed",
        evClaimed: "Claimed",
        created: "Created",
        done: "Done",
        due: "Due",
        status: "Status",
        statusNote: "Current",
        priority: "Priority",
        priorityNote: "Current; excludes closed/completed; click a bar to list tasks",
        pickHint: "Click a bar to list matching tasks",
        difficulty: "Difficulty",
        difficultyNote: "Current; includes unset",
        difficultyMissing: "{n} tasks without difficulty",
        difficultyMissingLink: "Review missing difficulty",
        difficultyDimension: "Difficulty scope",
        dimAll: "All",
        dimDone: "Done",
        dimPublish: "Published",
        dimClaimed: "Claimed",
        dimShutdown: "Closed",
        difficultyNoteRange: "Annual activity scope {from} ~ {to}; includes unset",
        aging: "Overdue aging",
        agingNote: "Current overdue",
        overdueList: "Overdue list",
        overdueNote: "Oldest first",
        tables: "Task tables",
        tablesNote: "Weighted by active + overdue",
        groups: "Task groups",
        groupsNote: "First-level groups",
        workspaces: "Workspaces",
        workspacesNote: "Current stock; a task can sit in several workspaces, so rows may add up to more than the total",
        noWorkspaceRow: "No workspace",
        noWorkspaceNote: "Normal state: these tasks belong to no workspace",
        noWorkspacesEmpty: "No workspaces and no tasks without one yet",
        colName: "Name",
        colTotal: "Total",
        colOpen: "Active",
        colOverdue: "Overdue",
        colDone: "Done",
        colRate: "Completion",
        colTitle: "Task",
        colTarget: "Target",
        colAge: "Days late",
        colTable: "Table",
        recentTasks: "Recent tasks",
        recentTasksNote: "Switch the dimension: recently published / completed / closed / claimed; claimed also lists finished tasks by their real claim time",
        recentTabPublish: "Published",
        recentTabDone: "Completed",
        recentTabShutdown: "Closed",
        recentTabClaimed: "Claimed",
        recentPublish: "Recently published",
        recentPublishNote: "Newest publication first",
        noRecentPublish: "No published tasks yet",
        recentDone: "Recently completed",
        recentDoneNote: "Newest completion first",
        recentShutdown: "Recently closed",
        recentShutdownNote: "Newest closure first",
        colDate: "Date",
        colOwner: "Claimed / closed by",
        noRecentDone: "No completed tasks yet",
        noRecentShutdown: "No closed tasks yet",
        noRecentClaimed: "No claim records yet (tasks finished before 5.8.0 lost their claim time; the refresh script can backfill it from the publish date)",
        noOverdue: "No overdue tasks",
        noData: "No tasks yet. Create one in Tasks and the summary appears here.",
        open: "Active",
        shutdown: "Closed",
        restarted: "Restarted"
      }
    };
    var RANGES = ["7d", "30d", "90d", "365d", "all"];
    function listProps(data, key, lang, rest) {
      var st = listState.listState(data, key);
      return Object.assign({ rows: st.rows, missing: st.missing, missingText: listState.missingText(lang, key) }, rest);
    }
    function visibleBins(list) {
      return (list || []).filter(function(b) {
        return !b.hidden;
      });
    }
    function priorityPicker(onNavigate) {
      if (typeof onNavigate !== "function") return null;
      return function(bin) {
        var n = Number(bin && bin.key);
        if (!Number.isInteger(n) || n < 1 || n > 10) return;
        onNavigate("tasks", { priorityMin: n, priorityMax: n });
      };
    }
    function difficultyPicker(onNavigate, dimension, range) {
      if (typeof onNavigate !== "function") return null;
      return function(bin) {
        var key = bin && bin.key;
        if (key === "unset") {
          onNavigate("tasks", { difficultyMissing: true });
          return;
        }
        var n = Number(key);
        if (!(n >= 0.5 && n <= 5)) return;
        if (!dimension || dimension === "all") {
          onNavigate("tasks", { difficultyMin: n, difficultyMax: n });
          return;
        }
        var params = { filterRoot: true, difficultyMin: n, difficultyMax: n };
        if (range && range.from && range.to) {
          params[dimension + "From"] = range.from;
          params[dimension + "To"] = range.to;
        }
        onNavigate("tasks", params);
      };
    }
    var CFG_FALLBACK = { "stats.range": "30d", "stats.top": 10, "stats.showKpi": true, "stats.recentPublishLimit": 10, "stats.recentDoneLimit": 10, "stats.recentShutdownLimit": 10, "stats.recentClaimedLimit": 10 };
    function TasksStatsView(props) {
      var lang = props.lang === "en" ? "en" : "zh";
      var cfg = configClient.useConfig(props.api, "tasks", CFG_FALLBACK);
      if (!cfg.ready) {
        return h("div", { style: { padding: "48px", textAlign: "center", fontSize: "12.5px", opacity: 0.6 } }, lang === "en" ? "Loading\u2026" : "\u8F7D\u5165\u4E2D\u2026");
      }
      return h(TasksStatsBody, Object.assign({}, props, { cfg: cfg.values }));
    }
    function TasksStatsBody(props) {
      var lang = props.lang === "en" ? "en" : "zh";
      var compactDisplay = props.display;
      var t = COPY[lang];
      var api = props.api;
      var cfg = props.cfg || {};
      var cfgRange = RANGES.indexOf(cfg["stats.range"]) >= 0 ? cfg["stats.range"] : "30d";
      var cfgTop = Math.floor(Number(cfg["stats.top"]));
      if (!(cfgTop >= 5)) cfgTop = 10;
      if (cfgTop > 20) cfgTop = 20;
      var cfgSections = Array.isArray(cfg["stats.sections"]) ? cfg["stats.sections"] : null;
      function sectionOn(key) {
        return !cfgSections || cfgSections.indexOf(key) >= 0;
      }
      var ch = React.useMemo(function() {
        return charts.makeCharts("wbt");
      }, []);
      var rangePair = React.useState(cfgRange);
      var range = rangePair[0], setRange = rangePair[1];
      var dimPair = React.useState("all");
      var dimension = dimPair[0], setDimension = dimPair[1];
      var recentPair = React.useState("publish");
      var recentType = recentPair[0], setRecentType = recentPair[1];
      var dataPair = React.useState(null);
      var data = dataPair[0], setData = dataPair[1];
      var errPair = React.useState("");
      var err = errPair[0], setErr = errPair[1];
      var loadPair = React.useState(true);
      var loading = loadPair[0], setLoading = loadPair[1];
      var nodePair = React.useState("");
      var nodeId = nodePair[0], setNodeId = nodePair[1];
      var treePair = React.useState(null);
      var tree = treePair[0], setTree = treePair[1];
      var treeFailPair = React.useState(false);
      var treeFail = treeFailPair[0], setTreeFail = treeFailPair[1];
      var req = React.useRef(0);
      var customPair = React.useState(null);
      var custom = customPair[0], setCustom = customPair[1];
      var todayDay = React.useMemo(function() {
        var d = /* @__PURE__ */ new Date();
        function p(n) {
          return String(n).padStart(2, "0");
        }
        return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
      }, []);
      var customFrom = custom && custom.from ? custom.from : "";
      var customTo = custom && custom.to ? custom.to : "";
      var customOk = !!(customFrom && customTo && customFrom <= customTo);
      var customHint = "";
      if (!customOk && (customFrom || customTo)) {
        customHint = customFrom && customTo ? t.rangeInvalid : t.rangeIncomplete;
      }
      function cfgLimit(key) {
        var n = Number(cfg[key]);
        if (!Number.isFinite(n)) return 10;
        return Math.max(1, Math.min(50, Math.floor(n)));
      }
      var load = React.useCallback(function(silent) {
        if ((customFrom || customTo) && !customOk) return Promise.resolve();
        var id = ++req.current;
        if (!silent) setLoading(true);
        var args = {
          dimension,
          top: cfgTop,
          recentPublishLimit: cfgLimit("stats.recentPublishLimit"),
          recentDoneLimit: cfgLimit("stats.recentDoneLimit"),
          recentShutdownLimit: cfgLimit("stats.recentShutdownLimit"),
          recentClaimedLimit: cfgLimit("stats.recentClaimedLimit")
        };
        if (nodeId) args.nodeId = nodeId;
        if (customOk) {
          args.from = customFrom;
          args.to = customTo;
        } else {
          args.range = range;
        }
        return Promise.resolve(api.call("tasks.statsReport", args)).then(function(r) {
          return r && r.result !== void 0 ? r.result : r;
        }).then(function(d) {
          if (id !== req.current) return;
          setData(d);
          setErr("");
        }).catch(function(e) {
          if (id !== req.current) return;
          setErr(String(e && e.message || e || "load failed"));
        }).then(function() {
          if (id === req.current) setLoading(false);
        });
      }, [api, range, dimension, nodeId, customOk, customFrom, customTo, cfgTop, cfg]);
      React.useEffect(function() {
        if (props.active !== false) load(true);
      }, [load, props.active]);
      React.useEffect(function() {
        if (props.active === false || tree) return void 0;
        var alive = true;
        Promise.resolve().then(function() {
          return api.call("taskNodes.tree", {});
        }).then(function(r) {
          if (!alive) return;
          var data2 = r && r.result !== void 0 ? r.result : r;
          var nodes = data2 && Array.isArray(data2.tree) ? data2.tree : Array.isArray(data2) ? data2 : [];
          setTree(nodes);
          setTreeFail(false);
        }).catch(function() {
          if (alive) {
            setTree([]);
            setTreeFail(true);
          }
        });
        return function() {
          alive = false;
        };
      }, [api, props.active, tree]);
      React.useEffect(function() {
        if (props.active === false || !api || typeof api.subscribe !== "function") return void 0;
        var timer = null;
        var pending = false;
        var off = api.subscribe(function(payload) {
          var ev = payload && payload.event;
          if (ev !== "tasks-changed" && ev !== "task-nodes-changed") return;
          if (typeof document !== "undefined" && document.visibilityState && document.visibilityState !== "visible") {
            pending = true;
            return;
          }
          if (timer) clearTimeout(timer);
          timer = setTimeout(function() {
            load(true);
          }, 800);
        });
        function onVisible() {
          if (typeof document !== "undefined" && document.visibilityState === "visible" && pending) {
            pending = false;
            load(true);
          }
        }
        if (typeof document !== "undefined") document.addEventListener("visibilitychange", onVisible);
        return function() {
          if (timer) clearTimeout(timer);
          if (typeof document !== "undefined") document.removeEventListener("visibilitychange", onVisible);
          if (typeof off === "function") off();
        };
      }, [api, load, props.active]);
      var options = RANGES.map(function(key) {
        return { key, label: t["range" + (key === "all" ? "All" : key.replace("d", ""))] };
      });
      var children = [];
      var totals = data ? data.totals || {} : {};
      var rates = data ? data.rates || {} : {};
      var b = data ? data.breakdowns || {} : {};
      if (!data && loading) children.push(h(ch.Skeleton, { key: "sk" }));
      if (!data && !loading && err) {
        children.push(h(ch.Card, { key: "err", span: 12 }, h(ch.Empty, { text: t.loadFail })));
      }
      if (data) {
        children.push(h(
          ch.Section,
          { key: "today", title: t.secToday, note: t.secTodayNote },
          data.today ? h(Today, { today: data.today, lang }) : null
        ));
      }
      if (data && totals.total === 0) {
        children.push(h(ch.Card, { key: "empty", span: 12 }, h(ch.Empty, { text: nodeId ? t.noDataScope : t.noData })));
      }
      if (data && totals.total > 0) {
        if (cfg["stats.showKpi"] !== false) {
          children.push(h(ch.Section, { key: "health", title: t.secHealth, note: t.secHealthNote }, [
            h(
              "div",
              { key: "kpiMain", className: "wbt-kpis wbt-kpis-main" },
              h(ch.Kpi, { label: t.total, value: totals.total, hint: t.current, size: "lg", lang }),
              h(ch.Kpi, { label: t.active, value: totals.active, hint: t.ofTotal + " " + ch.pct(totals.total ? totals.active / totals.total : 0), size: "lg", lang }),
              h(ch.Kpi, { label: t.overdue, value: totals.overdue, hint: t.ofActive + " " + ch.pct(rates.overdue), tone: totals.overdue > 0 ? "danger" : "", size: "lg", lang }),
              h(ch.Kpi, { label: t.completion, value: ch.pct(rates.completion), hint: totals.done + " / " + totals.total, tone: "ok", size: "lg", lang })
            ),
            h(
              "div",
              { key: "kpiSub", className: "wbt-kpis wbt-kpis-sub" },
              h(ch.Kpi, { label: t.dueToday, value: totals.dueToday, hint: t.current, tone: totals.dueToday > 0 ? "warn" : "", size: "sm", lang }),
              h(ch.Kpi, { label: t.dueNext7, value: totals.dueNext7, hint: t.current, size: "sm", lang }),
              h(ch.Kpi, { label: t.newInRange, value: totals.newInRange, hint: t.inRange, size: "sm", lang }),
              h(ch.Kpi, { label: t.avgCycle, value: rates.avgCycleDays === null || rates.avgCycleDays === void 0 ? "\u2014" : rates.avgCycleDays, unit: t.days, hint: t.inRange, size: "sm", lang })
            )
          ]));
        }
        var activity = [];
        if (sectionOn("eventTrend")) {
          activity.push(h(
            ch.Card,
            { key: "eventTrend", span: 12, title: t.eventTrend, note: t.eventTrendNote },
            h(ch.Trend, {
              data: data.eventTrend || [],
              lang,
              // 顺序按用户要求：发布 → 目标 → 接取 → 关闭 → 完成；
              // 颜色跟着含义走不跟着位置走（换序不换色），否则读者要重新认一遍颜色。
              series: [
                { key: "publish", label: t.publish, color: ch.colors[0] },
                { key: "target", label: t.target, color: ch.colors[5] },
                { key: "claimed", label: t.evClaimed, color: ch.colors[2] },
                { key: "shutdown", label: t.evShutdown, color: ch.colors[3] },
                { key: "done", label: t.done, color: ch.colors[1] }
              ]
            })
          ));
        }
        activity.push(h(Heatmap, { key: "heatmap", api, lang, active: props.active, nodeId, onNavigate: props.onNavigate }));
        children.push(h(ch.Section, { key: "activity", title: t.secActivity, note: t.secActivityNote }, activity));
        var dist = [];
        if (sectionOn("status")) {
          var statusData = (b.status || []).filter(function(s) {
            return Object.prototype.hasOwnProperty.call(ch.statusColors, s.key);
          }).map(function(s) {
            return { key: s.key, label: String(s.key) === "0" ? t.open : String(s.key) === "1" ? t.shutdown : String(s.key) === "4" ? t.claimed : t.colDone, count: s.count, color: ch.statusColors[s.key] };
          });
          var statusTotal = statusData.reduce(function(sum, s) {
            return sum + Number(s.count || 0);
          }, 0);
          dist.push(h(
            ch.Card,
            { key: "status", span: 4, title: t.status, note: t.statusNote },
            h(ch.Donut, {
              data: statusData,
              total: statusTotal,
              lang,
              centerLabel: t.total,
              aria: t.total + " " + statusTotal + "; " + statusData.map(function(s) {
                return s.label + " " + s.count;
              }).join("; ")
            })
          ));
        }
        if (sectionOn("priority")) {
          dist.push(h(
            ch.Card,
            { key: "priority", span: 4, title: t.priority, note: t.priorityNote },
            h(ch.Histogram, { data: visibleBins(b.priority), lang, color: ch.colors[0], onSelect: priorityPicker(props.onNavigate), selectHint: lang === "en" ? "click to list" : "\u70B9\u51FB\u67E5\u770B\u4EFB\u52A1" })
          ));
        }
        if (sectionOn("difficulty")) {
          var missingBin = (b.difficulty || []).find(function(bin) {
            return bin.key === "unset";
          });
          var dims = [["all", t.dimAll], ["done", t.dimDone], ["publish", t.dimPublish], ["claimed", t.dimClaimed], ["shutdown", t.dimShutdown]];
          var rangeBox = data.range || {};
          var diffNote = dimension === "all" ? t.difficultyNote : t.difficultyNoteRange.replace("{from}", String(rangeBox.from || "")).replace("{to}", String(rangeBox.to || ""));
          dist.push(h(
            ch.Card,
            { key: "difficulty", span: 4, title: t.difficulty, note: diffNote },
            h(
              "div",
              { className: "wbt-dims", role: "tablist", "aria-label": t.difficultyDimension },
              dims.map(function(item) {
                return h("button", {
                  key: item[0],
                  type: "button",
                  role: "tab",
                  className: "wbt-dims-tab",
                  "aria-selected": dimension === item[0],
                  onClick: function() {
                    setDimension(item[0]);
                  }
                }, item[1]);
              })
            ),
            h(ch.Histogram, { data: (b.difficulty || []).map(function(bin) {
              return bin.key === "unset" ? Object.assign({}, bin, { label: lang === "en" ? "Unset" : "\u672A\u8BBE\u7F6E" }) : bin;
            }), lang, color: ch.colors[4], onSelect: difficultyPicker(props.onNavigate, dimension, dims.length ? data.range || null : null), selectHint: lang === "en" ? "click to list" : "\u70B9\u51FB\u67E5\u770B\u4EFB\u52A1" }),
            h(
              "p",
              null,
              t.difficultyMissing.replace("{n}", String(missingBin ? missingBin.count : 0)),
              " ",
              typeof props.onNavigate === "function" ? h("button", { type: "button", className: "wbt-btn ghost", onClick: function() {
                props.onNavigate("tasks", { difficultyMissing: true });
              } }, t.difficultyMissingLink) : null
            )
          ));
        }
        children.push(h(ch.Section, { key: "distribution", title: t.secDist, note: t.secDistNote }, dist));
        var risk = [];
        if (sectionOn("aging")) {
          risk.push(h(
            ch.Card,
            { key: "aging", span: 6, title: t.aging, note: t.agingNote },
            h(ch.Histogram, { data: data.aging || [], lang, color: ch.colors[2] })
          ));
        }
        if (sectionOn("overdue")) {
          risk.push(h(
            ch.Card,
            { key: "overdue", span: 6, title: t.overdueList, note: t.overdueNote },
            h(ch.DataTable, listProps(data, "overdue", lang, {
              lang,
              empty: t.noOverdue,
              columns: [
                { key: "title", label: t.colTitle, render: taskTitle(lang, props.onNavigate) },
                { key: "targetDate", label: t.colTarget },
                { key: "daysOverdue", label: t.colAge, num: true },
                { key: "tableTitle", label: t.colTable }
              ]
            }))
          ));
        }
        children.push(h(ch.Section, { key: "risk", title: t.secRisk, note: t.secRiskNote }, risk));
        var rank = [];
        if (sectionOn("tables")) {
          rank.push(h(
            ch.Card,
            { key: "tables", span: 6, title: t.tables, note: t.tablesNote },
            h(ch.DataTable, {
              rows: data.rankings && data.rankings.tables || [],
              lang,
              columns: [
                rankingName(t, lang, props.onNavigate, "table"),
                { key: "total", label: t.colTotal, num: true, className: "wbt-c-total" },
                { key: "open", label: t.colOpen, num: true, className: "wbt-c-open" },
                { key: "overdue", label: t.colOverdue, num: true },
                { key: "completion", label: t.colRate, num: true, render: function(r) {
                  return ch.pct(r.completion);
                } }
              ]
            })
          ));
        }
        if (sectionOn("groups")) {
          rank.push(h(
            ch.Card,
            { key: "groups", span: 6, title: t.groups, note: t.groupsNote },
            h(ch.DataTable, {
              rows: data.rankings && data.rankings.groups || [],
              lang,
              columns: [
                rankingName(t, lang, props.onNavigate, "group"),
                { key: "total", label: t.colTotal, num: true, className: "wbt-c-total" },
                { key: "open", label: t.colOpen, num: true, className: "wbt-c-open" },
                { key: "overdue", label: t.colOverdue, num: true },
                { key: "completion", label: t.colRate, num: true, render: function(r) {
                  return ch.pct(r.completion);
                } }
              ]
            })
          ));
        }
        if (sectionOn("workspaces")) {
          var wsRows = (data.rankings && data.rankings.workspaces || []).slice();
          var noneRow = data.rankings && data.rankings.noWorkspace;
          if (noneRow && (wsRows.length || noneRow.total > 0)) {
            wsRows.push(Object.assign({}, noneRow, { title: t.noWorkspaceRow }));
          }
          rank.push(h(
            ch.Card,
            { key: "workspaces", span: 12, title: t.workspaces, note: t.workspacesNote },
            h(ch.DataTable, {
              rows: wsRows,
              lang,
              empty: t.noWorkspacesEmpty,
              columns: [
                rankingName(t, lang, props.onNavigate, "workspace"),
                // 窄屏按列裁剪：≤600px 只留「名称 / 逾期 / 完成率」，总数与已开启收进 逾期 的语义里。
                { key: "total", label: t.colTotal, num: true, className: "wbt-c-total" },
                { key: "open", label: t.colOpen, num: true, className: "wbt-c-open" },
                { key: "overdue", label: t.colOverdue, num: true },
                { key: "completion", label: t.colRate, num: true, render: function(r) {
                  return ch.pct(r.completion);
                } }
              ]
            })
          ));
        }
        children.push(h(ch.Section, { key: "rank", title: t.secRank, note: t.secRankNote }, rank));
        if (sectionOn("timeline")) {
          children.push(h(TimelineSection, { key: "timeline", api, lang, active: props.active, ch }));
        }
        if (sectionOn("recent")) {
          var recentTabs = [
            ["publish", t.recentTabPublish, "recentPublish", t.noRecentPublish],
            ["done", t.recentTabDone, "recentDone", t.noRecentDone],
            ["shutdown", t.recentTabShutdown, "recentShutdown", t.noRecentShutdown],
            ["claimed", t.recentTabClaimed, "recentClaimed", t.noRecentClaimed]
          ];
          var recentTab = recentTabs[0];
          recentTabs.forEach(function(item) {
            if (item[0] === recentType) recentTab = item;
          });
          var recentCols = recentColumns(t, lang, props.onNavigate, { owner: recentTab[0] === "claimed" });
          children.push(h(
            ch.Card,
            { key: "recent", span: 12, title: t.recentTasks, note: t.recentTasksNote },
            h(
              "div",
              { className: "wbt-dims", role: "tablist", "aria-label": t.recentTasks },
              recentTabs.map(function(item) {
                return h("button", {
                  key: item[0],
                  type: "button",
                  role: "tab",
                  className: "wbt-dims-tab",
                  "aria-selected": recentType === item[0],
                  onClick: function() {
                    setRecentType(item[0]);
                  }
                }, item[1]);
              })
            ),
            h(ch.DataTable, listProps(data, recentTab[2], lang, { lang, empty: recentTab[3], columns: recentCols }))
          ));
        }
      }
      if (data) children.push(h(ch.Warnings, { key: "warn", items: data.warnings || [] }));
      var compact = DV.isCompact(compactDisplay);
      return h(
        "div",
        { className: "wbt-stats" + (compact ? " wbt-compact" : ""), "data-wb-layout": compact ? "compact" : "wide" },
        h(ch.RangeSwitch, {
          options,
          value: customFrom || customTo ? null : range,
          onChange: function(key) {
            setCustom(null);
            setRange(key);
          },
          custom: { from: customFrom, to: customTo },
          onCustomChange: function(next) {
            setCustom({ from: next.from || "", to: next.to || "" });
          },
          onCustomClear: function() {
            setCustom(null);
          },
          customHint,
          today: todayDay,
          fromLabel: t.rangeFrom,
          toLabel: t.rangeTo,
          clearLabel: t.rangeClear,
          customAria: t.rangeCustom,
          onRefresh: function() {
            load(false);
          },
          loading,
          generatedAt: data && data.generatedAt,
          refreshLabel: t.refresh,
          timeLabel: t.asOf,
          right: h(NodeScopePicker, {
            tree: tree || [],
            value: nodeId,
            onChange: setNodeId,
            labels: {
              trigger: t.nodeScope,
              all: t.nodeScopeAll,
              search: t.nodeScopeSearch,
              empty: t.nodeScopeEmpty,
              aria: t.nodeScopeAria
            }
          })
        }),
        data && data.scope && !data.scope.isRoot ? h(
          "div",
          { className: "wbt-nsp-scope", role: "status" },
          t.nodeScope + "\uFF1A" + (data.scope.nodePath || data.scope.nodeTitle) + " \xB7 " + t.nodeScopeTables.replace("{n}", String(data.scope.tableCount))
        ) : null,
        treeFail ? h("div", { className: "wbt-nsp-scope", role: "status" }, t.nodeScopeTreeFail) : null,
        err && data ? h(ch.ErrorBar, { message: err, onRetry: function() {
          load(false);
        }, retryLabel: t.retry }) : null,
        h("div", { className: "wbt-sgrid" }, children)
      );
    }
    module2.exports = { TasksStatsView };
  }
});

// packages/addons/lib/body-copy.cjs
var require_body_copy = __commonJS({
  "packages/addons/lib/body-copy.cjs"(exports2, module2) {
    module2.exports = {
      zh: { desc: "\u63CF\u8FF0", markdown: "Markdown \u6E32\u67D3", plainText: "\u7EAF\u6587\u672C", bodyModeToggle: "{field} \xB7 \u5F53\u524D\uFF1A{current}\uFF1B\u5207\u6362\u4E3A{target}" },
      en: { desc: "Description", markdown: "Rendered Markdown", plainText: "Plain text", bodyModeToggle: "{field} \xB7 Current: {current}; switch to {target}" }
    };
  }
});

// packages/addons/tasks/client/ui/copy.cjs
var require_copy = __commonJS({
  "packages/addons/tasks/client/ui/copy.cjs"(exports2, module2) {
    "use strict";
    var bodyCopy = require_body_copy();
    module2.exports = {
      zh: {
        timelineTasks: "\u4EFB\u52A1\u6570",
        timelineActivity: "\u6700\u8FD1\u6D3B\u52A8",
        timelineMerge: "\u5408\u5E76",
        timelineSingletons: "\u5305\u542B\u7A7A\u7EBF\u548C\u5355\u4EFB\u52A1\u65F6\u95F4\u7EBF",
        timelineSearch: "\u641C\u7D22\u65F6\u95F4\u7EBF\u6807\u9898\u6216\u63CF\u8FF0",
        timelineSearchButton: "\u641C\u7D22",
        timelineMembers: "\u6210\u5458\u4EFB\u52A1",
        timelineOrder: "\u6309\u53D1\u5E03\u65F6\u95F4\u6B63\u5E8F\u6392\u5217\uFF0C\u70B9\u51FB\u4EFB\u52A1\u6253\u5F00\u9884\u89C8",
        timelineSearchEmpty: "\u6CA1\u6709\u627E\u5230\u5305\u542B \u201C{query}\u201D \u7684\u65F6\u95F4\u7EBF",
        timelineEmpty: "\u6682\u65E0\u65F6\u95F4\u7EBF\uFF0C\u53EF\u70B9\u51FB\u201C\u65B0\u5EFA\u65F6\u95F4\u7EBF\u201D\u624B\u52A8\u5EFA\u7ACB\u3002",
        timelineOpen: "\u5F00\u542F",
        timelineDone: "\u5B8C\u6210",
        timelinePrevious: "\u4E0A\u4E00\u9875",
        timelineNext: "\u4E0B\u4E00\u9875",
        timelineTarget: "\u5408\u5E76\u5230\u65F6\u95F4\u7EBF",
        timelineMergeHint: "\u9009\u4E2D\u65F6\u95F4\u7EBF\u7684\u5168\u90E8\u6709\u6548\u4EFB\u52A1\u5C06\u5F52\u5E76\u5230\u76EE\u6807\u65F6\u95F4\u7EBF\uFF0C\u5305\u542B\u5F53\u524D\u9875\u5916\u7684\u4EFB\u52A1\uFF0C\u6392\u9664\u5DF2\u91CD\u542F\u548C\u5DF2\u5220\u9664\u4EFB\u52A1\u3002\u8BF7\u5148\u9884\u89C8\u518D\u786E\u8BA4\u3002",
        timelinePreview: "\u9884\u89C8\u5408\u5E76",
        timelinePreviewCount: "\u5C06\u79FB\u52A8 {n} \u6761\u4EFB\u52A1\u5230\u76EE\u6807\u65F6\u95F4\u7EBF\u3002",
        timelineConfirm: "\u786E\u8BA4\u5408\u5E76",
        previewLabel: "\u4EFB\u52A1\u9884\u89C8",
        previewUntitled: "\u672A\u547D\u540D\u4EFB\u52A1",
        previewOpen: "\u70B9\u51FB\u9884\u89C8\u4EFB\u52A1",
        previewHint: "\u53EA\u8BFB\u9884\u89C8\uFF1B\u9700\u8981\u4FEE\u6539\u8BF7\u70B9\u4E0B\u65B9\u300C\u7F16\u8F91\u4EFB\u52A1\u300D\u3002",
        bodyModeToggle: bodyCopy.zh.bodyModeToggle,
        bodyMode: "\u63CF\u8FF0\u4E0E\u611F\u53D7\u663E\u793A\u6A21\u5F0F",
        markdown: "Markdown \u6E32\u67D3",
        plainText: "\u7EAF\u6587\u672C",
        bodyModeLocal: "\u5DF2\u5728\u5F53\u524D\u6D4F\u89C8\u5668\u5207\u6362\uFF0C\u914D\u7F6E\u4FDD\u5B58\u5931\u8D25\uFF1A",
        title: "\u4EFB\u52A1",
        search: "\u641C\u7D22\u6807\u9898 / \u63CF\u8FF0 / \u611F\u53D7 / \u4EFB\u52A1 ID",
        newTask: "\u65B0\u5EFA\u4EFB\u52A1",
        tree: "\u4EFB\u52A1\u6811",
        filter: "\u7B5B\u9009",
        selectAll: "\u5168\u9009",
        detail: "\u4EFB\u52A1\u8BE6\u60C5",
        select: "\u9009\u62E9",
        cancelSelect: "\u9000\u51FA\u9009\u62E9",
        all: "\u5168\u90E8",
        empty: "\u8FD9\u4E2A\u89C6\u56FE\u8FD8\u6CA1\u6709\u4EFB\u52A1",
        loading: "\u52A0\u8F7D\u4E2D\u2026",
        // 窄屏（屏 + 面板栈）专用文案：顶栏、作用域行、底条与选择模式各占一组。
        records: "\u8BB0\u5F55",
        dueToday: "\u4ECA\u5929\u5230\u671F",
        dueTomorrow: "\u660E\u5929\u5230\u671F",
        back: "\u8FD4\u56DE",
        more: "\u66F4\u591A",
        actions: "\u64CD\u4F5C",
        catalog: "\u76EE\u5F55",
        perPage: "\u6BCF\u9875",
        reset: "\u91CD\u7F6E",
        results: "\u663E\u793A {n} \u6761\u7ED3\u679C",
        emptyDir: "\u8FD9\u4E2A\u76EE\u5F55\u8FD8\u6CA1\u6709\u4EFB\u52A1",
        emptySearch: "\u6CA1\u6709\u5339\u914D\u7684\u4EFB\u52A1",
        daysLeft: "\u8FD8\u5269 {n} \u5929",
        overdue: "\u5DF2\u903E\u671F {n} \u5929",
        selectedCount: "\u5DF2\u9009 {n} \u9879",
        searchCount: "\u641C\u7D22 \xB7 {n} \u6761",
        viewAll: "\u67E5\u770B\u5168\u90E8",
        pageOf: "\u7B2C {n} / {total} \u9875",
        error: "\u64CD\u4F5C\u5931\u8D25\uFF1A",
        save: "\u4FDD\u5B58",
        cancel: "\u53D6\u6D88",
        create: "\u521B\u5EFA",
        close: "\u5173\u95ED",
        taskId: "\u4EFB\u52A1 ID",
        stepContent: "\u5185\u5BB9",
        stepContentHint: "\u6807\u9898\u3001\u63CF\u8FF0\u4E0E\u8BA1\u5212",
        stepTags: "\u6807\u7B7E",
        stepTagsHint: "\u641C\u7D22\u5DF2\u6709\u6807\u7B7E\uFF0C\u6216\u8F93\u5165\u65B0\u6807\u7B7E\u56DE\u8F66\u6DFB\u52A0",
        stepTable: "\u4EFB\u52A1\u8868",
        stepTableHint: "\u9009\u62E9\u4EFB\u52A1\u5F52\u5230\u54EA\u5F20\u8868",
        stepTimeline: "\u65F6\u95F4\u7EBF",
        stepTimelineHint: "\u5173\u8054\u73B0\u6709\u65F6\u95F4\u7EBF\u6216\u65B0\u5EFA",
        stepWorkspace: "\u5DE5\u4F5C\u533A",
        stepWorkspaceHint: "\u5173\u8054\u5230\u5DE5\u4F5C\u533A\uFF08\u53EF\u9009\uFF09",
        stepConfirm: "\u786E\u8BA4",
        stepConfirmHint: "\u6838\u5BF9\u540E\u521B\u5EFA",
        stepBelong: "\u5F52\u5C5E",
        stepBelongHint: "\u65F6\u95F4\u7EBF\u3001\u5DE5\u4F5C\u533A\u4E0E\u4EFB\u52A1\u8868",
        stepPlan: "\u8BA1\u5212",
        stepPlanHint: "\u72B6\u6001\u3001\u4F18\u5148\u7EA7\u4E0E\u65E5\u671F",
        confirmHint: "\u786E\u8BA4\u65E0\u8BEF\u540E\u70B9\u300C\u521B\u5EFA\u300D\uFF1B\u521B\u5EFA\u540E\u4ECD\u53EF\u7F16\u8F91\u6807\u9898\u3001\u63CF\u8FF0\u4E0E\u5F52\u5C5E\u3002",
        createSteps: "\u521B\u5EFA\u6B65\u9AA4",
        nextStep: "\u4E0B\u4E00\u6B65",
        prevStep: "\u4E0A\u4E00\u6B65",
        workspace: "\u5DE5\u4F5C\u533A",
        addGroup: "\u65B0\u5EFA\u7EC4",
        addTable: "\u65B0\u5EFA\u8868",
        rename: "\u91CD\u547D\u540D",
        del: "\u5220\u9664",
        editGroup: "\u7F16\u8F91\u4EFB\u52A1\u7EC4",
        editTable: "\u7F16\u8F91\u4EFB\u52A1\u8868",
        nodeName: "\u540D\u79F0",
        nodeDesc: "\u63CF\u8FF0\uFF08\u53EF\u9009\uFF09",
        nodeDescPh: "\u5199\u6E05\u8FD9\u5F20\u8868\u662F\u505A\u4EC0\u4E48\u7684\uFF0C\u4EE5\u540E\u53EF\u6309\u63CF\u8FF0\u5173\u952E\u8BCD\u68C0\u7D22\u5B9A\u4F4D",
        needName: "\u540D\u79F0\u4E0D\u80FD\u4E3A\u7A7A",
        nodeDescSave: "\u63CF\u8FF0\u5DF2\u4FDD\u5B58",
        deleteConfirm: "\u786E\u5B9A\u5220\u9664\u8FD9\u4E2A\u8282\u70B9\u53CA\u5176\u5B50\u6811\uFF1F\u5B50\u6811\u4E2D\u7684\u4EFB\u52A1\u4F1A\u88AB\u8F6F\u5220\u9664\u3002",
        deleteTaskConfirm: "\u786E\u5B9A\u5220\u9664\u8FD9\u6761\u4EFB\u52A1\u5417\uFF1F\u5220\u9664\u540E\u4E0D\u53EF\u6062\u590D\u3002",
        batchDelete: "\u6279\u91CF\u5220\u9664",
        batchDeleteConfirm: "\u786E\u5B9A\u5220\u9664\u9009\u4E2D\u7684 {n} \u6761\u4EFB\u52A1\u5417\uFF1F\u5220\u9664\u540E\u4E0D\u53EF\u6062\u590D\u3002",
        deletePartial: "\u90E8\u5206\u5220\u9664\u5931\u8D25",
        claimSelected: "\u63A5\u53D6\u9009\u4E2D",
        claimSummary: "\u6210\u529F {ok} \u6761\uFF1B\u5931\u8D25 {fail} \u6761\uFF1A\u5DF2\u88AB\u63A5\u53D6 {already}\u3001\u72B6\u6001\u4E0D\u652F\u6301 {notClaimable}\u3001\u4E0D\u5B58\u5728 {missing}",
        claimedCount: "\u5DF2\u63A5\u53D6 {n} \u6761\u4EFB\u52A1",
        root: "\u5168\u90E8\u4EFB\u52A1\u7EC4",
        manager: "\u7BA1\u7406\u6A21\u5F0F",
        treeSearch: "\u641C\u7D22\u4EFB\u52A1\u7EC4 / \u4EFB\u52A1\u8868",
        treeHint: "\u70B9\u4EFB\u52A1\u8868\u7B5B\u9009\u4EFB\u52A1\uFF1B\u7BA1\u7406\u6A21\u5F0F\u53EF\u62D6\u62FD\u6392\u5E8F\u3001\u6539\u540D\u6216\u5220\u9664",
        groups: "\u4E2A\u4EFB\u52A1\u7EC4",
        tables: "\u5F20\u4EFB\u52A1\u8868",
        treeNoMatch: "\u6CA1\u6709\u5339\u914D\u7684\u8282\u70B9",
        tags: "\u6807\u7B7E",
        tagsHint: "\u7528\u6807\u7B7E\u5F52\u7C7B\uFF08\u5DE5\u4F5C/\u751F\u6D3B/\u5B66\u4E60/\u5F00\u53D1 \u5DF2\u662F\u6807\u7B7E\uFF09",
        tagPlaceholder: "\u591A\u4E2A\u6807\u7B7E\u7528\u9017\u53F7\u5206\u9694\uFF0C\u4F8B\u5982\uFF1A\u5DE5\u4F5C, \u5F00\u53D1",
        tagFilter: "\u6807\u7B7E\u7B5B\u9009",
        allTags: "\u5168\u90E8\u6807\u7B7E",
        noTags: "\u6682\u65E0\u6807\u7B7E",
        tagSearchPlaceholder: "\u641C\u7D22\u6807\u7B7E\u540D\u79F0",
        tagNoMatch: "\u6CA1\u6709\u5339\u914D\u7684\u6807\u7B7E",
        loadingMore: "\u52A0\u8F7D\u4E2D\u2026",
        noMore: "\u6CA1\u6709\u66F4\u591A",
        tagSelected: "\u5DF2\u9009",
        tagRemove: "\u79FB\u9664",
        tagSearchExisting: "\u641C\u7D22\u5DF2\u6709\u6807\u7B7E",
        tagNewPlaceholder: "\u65B0\u5EFA\u6807\u7B7E\uFF0C\u56DE\u8F66\u6DFB\u52A0\uFF0C\u591A\u4E2A\u7528\u9017\u53F7\u5206\u9694",
        tagAdd: "\u6DFB\u52A0",
        tagNoPick: "\u8FD8\u6CA1\u6709\u9009\u6807\u7B7E\uFF0C\u4ECE\u4E0B\u9762\u70B9\u4E00\u4E2A\u6216\u76F4\u63A5\u8F93\u5165\u65B0\u6807\u7B7E\u540D",
        workspaceFilter: "\u5DE5\u4F5C\u533A\u7B5B\u9009",
        allWorkspaces: "\u5168\u90E8\u5DE5\u4F5C\u533A",
        noWorkspaces: "\u6682\u65E0\u5DE5\u4F5C\u533A",
        noWorkspace: "\u672A\u5173\u8054\u5DE5\u4F5C\u533A",
        workspaceSearchPlaceholder: "\u641C\u7D22\u5DE5\u4F5C\u533A\u540D\u79F0",
        workspaceNoMatch: "\u6CA1\u6709\u5339\u914D\u7684\u5DE5\u4F5C\u533A",
        workspaceSelected: "\u5DF2\u9009\u5DE5\u4F5C\u533A",
        workspaceRemove: "\u79FB\u9664",
        untagged: "\u672A\u6253\u6807\u7B7E",
        publish: "\u53D1\u5E03",
        target: "\u8BA1\u5212\u5B8C\u6210",
        done: "\u5B9E\u9645\u5B8C\u6210",
        shutdown: "\u5173\u95ED\u65F6\u95F4",
        priority: "\u4F18\u5148\u7EA7",
        difficulty: "\u96BE\u5EA6",
        desc: "\u63CF\u8FF0",
        difficultyUnset: "\u672A\u8BBE\u7F6E",
        difficultyMissing: "\u4EC5\u672A\u586B\u96BE\u5EA6",
        difficultyUnsetHint: "\u4E0D\u586B=\u672A\u8BBE\u7F6E\uFF080\uFF09\uFF0C\u4E0D\u662F\u6700\u7B80\u5355\uFF1B\u5EFA\u8BAE\u586B\u5199 1\u20135",
        difficultyGuideTitle: "\u5982\u4F55\u5224\u65AD\u96BE\u5EA6",
        difficultyGuide: "1\uFF1A\u6587\u6848/\u6837\u5F0F\u7B49\u5355\u70B9\u5C0F\u6539\uFF1B2\uFF1A\u5355\u6A21\u5757\u5185\u5C40\u90E8\u529F\u80FD\uFF1B3\uFF1A\u8DE8 2\u20133 \u4E2A\u6A21\u5757\u6216\u6570\u636E\u8BFB\u53D6\u53D8\u66F4\uFF1B4\uFF1A\u5B58\u50A8\u3001\u8FC1\u79FB\u3001\u540C\u6B65\u6216\u6784\u5EFA\u94FE\u8DEF\uFF1B5\uFF1A\u8DE8\u8FDB\u7A0B\u67B6\u6784\u91CD\u6784\u6216\u591A\u9636\u6BB5\u9A8C\u8BC1\u3002\u7ED3\u5408\u6539\u52A8\u6587\u4EF6\u6570\u3001\u662F\u5426\u6D89\u53CA\u6570\u636E\u8FC1\u79FB\u548C\u6D4B\u8BD5\u9762\u5224\u65AD\u3002",
        review: "\u611F\u53D7",
        reviewHint: "\u4EFB\u4F55\u72B6\u6001\u90FD\u53EF\u8BB0\u5F55\u611F\u53D7\uFF08\u53EF\u9009\uFF09",
        reviewPlaceholder: "\u4F8B\u5982\uFF1A\u601D\u8DEF\u5F88\u987A / \u5361\u5728\u63A5\u53E3\u8C03\u8BD5 / \u6BD4\u9884\u60F3\u8F7B\u677E",
        reviewAdd: "\u8BB0\u5F55\u611F\u53D7",
        status: "\u72B6\u6001",
        publishDate: "\u53D1\u5E03\u65E5\u671F",
        targetDate: "\u8BA1\u5212\u5B8C\u6210\u65E5\u671F",
        doneDate: "\u5B8C\u6210\u65E5\u671F",
        shutdownDate: "\u5173\u95ED\u65E5\u671F",
        table: "\u4EFB\u52A1\u8868",
        titleField: "\u6807\u9898",
        timeline: "\u65F6\u95F4\u7EBF",
        restart: "\u91CD\u542F",
        complete: "\u5B8C\u6210",
        shutdownOp: "\u5173\u95ED",
        refreshing: "\u5237\u65B0\u4E2D\u2026",
        releaseRefresh: "\u677E\u5F00\u5237\u65B0",
        selected: "\u5DF2\u9009",
        selectedTasks: "\u9009\u4E2D\u4EFB\u52A1",
        batchTimeline: "\u5F52\u5E76\u65F6\u95F4\u7EBF",
        batchMigrate: "\u8FC1\u79FB\u4EFB\u52A1\u8868",
        refresh: "\u5237\u65B0",
        clear: "\u6E05\u7A7A",
        chooseBase: "\u9009\u62E9\u57FA\u51C6\u4EFB\u52A1\uFF08\u4F7F\u7528\u5B83\u7684\u65F6\u95F4\u7EBF\uFF09",
        chooseTable: "\u9009\u62E9\u76EE\u6807\u4EFB\u52A1\u8868",
        searchTable: "\u641C\u7D22\u4EFB\u52A1\u8868",
        noTable: "\u6CA1\u6709\u5339\u914D\u7684\u4EFB\u52A1\u8868",
        baseLabel: "\u57FA\u51C6\u4EFB\u52A1",
        targetLabel: "\u76EE\u6807\u4EFB\u52A1\u8868",
        batchCount: "\u5DF2\u9009",
        hasTimeline: "\u6709\u65F6\u95F4\u7EBF",
        noTimelineTag: "\u65E0\u65F6\u95F4\u7EBF",
        group: "\u4EFB\u52A1\u7EC4",
        timelineTitle: "\u4EFB\u52A1\u65F6\u95F4\u7EBF",
        newTimeline: "\u65B0\u5EFA\u65F6\u95F4\u7EBF\u4EFB\u52A1",
        restartTitle: "\u91CD\u542F\u4EFB\u52A1",
        noTimeline: "\u6CA1\u6709\u5173\u8054\u65F6\u95F4\u7EBF",
        restartPriorityHint: "\u91CD\u542F\u4EFB\u52A1\u9700\u8981\u4F18\u5148\u7EA7 1\u201310\uFF0C0 \u4EC5\u7528\u4E8E\u5DF2\u5B8C\u6210/\u5DF2\u5173\u95ED",
        restartPriorityError: "\u91CD\u542F\u4EFB\u52A1\u7684\u4F18\u5148\u7EA7\u5FC5\u987B\u586B\u5199 1\u201310\uFF1B0 \u4EC5\u7528\u4E8E\u5DF2\u5B8C\u6210/\u5DF2\u5173\u95ED",
        activePriorityError: "\u5DF2\u5F00\u542F\u4EFB\u52A1\u7684\u4F18\u5148\u7EA7\u5FC5\u987B\u586B\u5199 1\u201310\uFF1B0 \u4EC5\u7528\u4E8E\u5DF2\u5B8C\u6210/\u5DF2\u5173\u95ED",
        confirm: "\u786E\u5B9A",
        difficultyHint: "\u5EFA\u8BAE\u5B8C\u6210\u524D\u586B\u5199 1\u20135 \u96BE\u5EA6\uFF1B0 \u4F1A\u7EDF\u8BA1\u4E3A\u672A\u8BBE\u7F6E",
        emptyTree: "\u4EFB\u52A1\u6811\u8FD8\u6CA1\u6709\u6570\u636E",
        appear: "\u663E\u793A",
        hide: "\u9690\u85CF",
        move: "\u79FB\u52A8\u5230",
        source: "\u6765\u6E90",
        page: "\u9875",
        total: "\u5171",
        items: "\u6761",
        doneSuccess: "\u5DF2\u5B8C\u6210",
        saved: "\u5DF2\u4FDD\u5B58",
        created: "\u5DF2\u521B\u5EFA",
        updated: "\u5DF2\u66F4\u65B0",
        edit: "\u7F16\u8F91",
        editTitle: "\u7F16\u8F91\u4EFB\u52A1",
        editHintDone: "\u5DF2\u5B8C\u6210\uFF1A\u6807\u9898\u3001\u63CF\u8FF0\u3001\u611F\u53D7\u3001\u96BE\u5EA6\u53EF\u6539\uFF1B\u4F18\u5148\u7EA7\u5728\u5B8C\u6210\u65F6\u5DF2\u6E05\u96F6\u3002",
        editHintOpen: "\u672A\u5B8C\u6210\uFF1A\u6807\u9898\u3001\u63CF\u8FF0\u3001\u4F18\u5148\u7EA7\u3001\u611F\u53D7\u548C\u96BE\u5EA6\u53EF\u6539\u3002",
        deleted: "\u5DF2\u5220\u9664",
        needTitle: "\u6807\u9898\u4E0D\u80FD\u4E3A\u7A7A",
        needTable: "\u8BF7\u9009\u62E9\u4EFB\u52A1\u8868",
        needDate: "\u65E5\u671F\u4E0D\u80FD\u4E3A\u7A7A",
        needBase: "\u8BF7\u9009\u62E9\u57FA\u51C6\u4EFB\u52A1",
        needDifficulty: "\u8BF7\u9009\u62E9\u96BE\u5EA6"
      },
      en: {
        timelineTasks: "Tasks",
        timelineActivity: "Last activity",
        timelineMerge: "Merge",
        timelineSingletons: "Include empty and single-task timelines",
        timelineSearch: "Search timeline titles or descriptions",
        timelineSearchButton: "Search",
        timelineMembers: "Member tasks",
        timelineOrder: "Oldest publication first. Click a task to open a preview.",
        timelineSearchEmpty: "No timelines contain \u201C{query}\u201D.",
        timelineEmpty: "No timelines yet. Use New timeline to create one manually.",
        timelineOpen: "Open",
        timelineDone: "Done",
        timelinePrevious: "Previous page",
        timelineNext: "Next page",
        timelineTarget: "Merge into timeline",
        timelineMergeHint: "Merge all valid tasks in the selected timelines, including tasks beyond the current page and excluding restarted and deleted tasks. Preview before confirming.",
        timelinePreview: "Preview merge",
        timelinePreviewCount: "{n} tasks will move into the target timeline.",
        timelineConfirm: "Confirm merge",
        previewLabel: "Task preview",
        previewUntitled: "Untitled task",
        previewOpen: "Click to preview task",
        previewHint: "Read-only preview. Use Edit task below to make changes.",
        bodyModeToggle: bodyCopy.en.bodyModeToggle,
        bodyMode: "Description and reflection display mode",
        markdown: "Render Markdown",
        plainText: "Plain text",
        bodyModeLocal: "Changed in this browser; could not save config:",
        title: "Tasks",
        search: "Search title / description / feeling / task ID",
        newTask: "New task",
        tree: "Task tree",
        filter: "Filter",
        selectAll: "Select all",
        detail: "Task details",
        select: "Select",
        cancelSelect: "Exit select",
        all: "All",
        empty: "No tasks in this view",
        loading: "Loading\u2026",
        // Narrow (screen + panel stack) copy: top bar, scope row, bottom bar, selection mode.
        records: "Records",
        dueToday: "Due today",
        dueTomorrow: "Due tomorrow",
        back: "Back",
        more: "More",
        actions: "Actions",
        catalog: "Folders",
        perPage: "Per page",
        reset: "Reset",
        results: "Show {n} results",
        emptyDir: "No tasks in this folder yet",
        emptySearch: "No matching tasks",
        daysLeft: "{n} days left",
        overdue: "{n} days overdue",
        selectedCount: "{n} selected",
        searchCount: "Search \xB7 {n}",
        viewAll: "View all",
        pageOf: "Page {n} / {total}",
        error: "Failed: ",
        save: "Save",
        cancel: "Cancel",
        create: "Create",
        close: "Close",
        taskId: "Task ID",
        stepContent: "Content",
        stepContentHint: "Title, description, schedule",
        stepTags: "Tags",
        stepTagsHint: "Search existing tags, or type a new one and press Enter",
        stepTable: "Table",
        stepTableHint: "Pick the table this task belongs to",
        stepTimeline: "Timeline",
        stepTimelineHint: "Attach to an existing timeline or create one",
        stepWorkspace: "Workspace",
        stepWorkspaceHint: "Link to a workspace (optional)",
        stepConfirm: "Review",
        stepConfirmHint: "Check before creating",
        stepBelong: "Placement",
        stepBelongHint: "Timeline, workspace, table",
        stepPlan: "Schedule",
        stepPlanHint: "Status, priority, dates",
        confirmHint: "Review the summary, then Create. Title, description and placement stay editable afterwards.",
        createSteps: "Create steps",
        nextStep: "Next",
        prevStep: "Back",
        workspace: "Workspace",
        addGroup: "New group",
        addTable: "New table",
        rename: "Rename",
        del: "Delete",
        editGroup: "Edit group",
        editTable: "Edit table",
        nodeName: "Name",
        nodeDesc: "Description (optional)",
        nodeDescPh: "Say what this table is for; agents can find it by description keywords",
        needName: "Name is required",
        nodeDescSave: "Description saved",
        deleteConfirm: "Delete this node and its subtree? Tasks under it will be soft-deleted.",
        deleteTaskConfirm: "Delete this task? This cannot be undone.",
        batchDelete: "Delete",
        batchDeleteConfirm: "Delete {n} selected tasks? This cannot be undone.",
        deletePartial: "some deletes failed",
        claimSelected: "Claim",
        claimSummary: "Claimed {ok}; failed {fail}: already claimed {already}, not claimable {notClaimable}, missing {missing}",
        claimedCount: "Claimed {n} task(s)",
        root: "All tasks",
        manager: "Manage",
        treeSearch: "Search groups / tables",
        treeHint: "Pick a table to filter tasks; Manage mode allows drag, rename and delete",
        groups: "groups",
        tables: "tables",
        treeNoMatch: "No matching node",
        tags: "Tags",
        tagsHint: "Group tasks with tags (Work/Life/Study/Dev are tags now)",
        tagPlaceholder: "Comma separated, e.g. Work, Dev",
        tagFilter: "Filter by tag",
        allTags: "All tags",
        noTags: "No tags",
        tagSearchPlaceholder: "Search tag name",
        tagNoMatch: "No matching tag",
        loadingMore: "Loading\u2026",
        noMore: "No more",
        tagSelected: "Selected",
        tagRemove: "Remove",
        tagSearchExisting: "Search existing tags",
        tagNewPlaceholder: "New tag \u2014 press Enter to add, comma for several",
        tagAdd: "Add",
        tagNoPick: "No tags picked yet \u2014 click one below or type a new name",
        workspaceFilter: "Filter by workspace",
        allWorkspaces: "All workspaces",
        noWorkspaces: "No workspaces",
        noWorkspace: "No workspace",
        workspaceSearchPlaceholder: "Search workspace name",
        workspaceNoMatch: "No matching workspace",
        workspaceSelected: "Selected workspaces",
        workspaceRemove: "Remove",
        untagged: "Untagged",
        publish: "Published",
        target: "Target",
        done: "Done",
        shutdown: "Closed",
        priority: "Priority",
        difficulty: "Difficulty",
        desc: "Description",
        difficultyUnset: "Unset",
        difficultyMissing: "Missing difficulty only",
        difficultyUnsetHint: "Blank = unset (0), not easiest; choose 1\u20135",
        difficultyGuideTitle: "How to rate difficulty",
        difficultyGuide: "1: a small copy/style change; 2: a local feature in one module; 3: 2\u20133 modules or data-reading changes; 4: storage, migrations, sync or build pipelines; 5: cross-process architecture changes or multi-stage validation. Consider changed file count, data migrations and test scope.",
        review: "Reflection",
        reviewHint: "Record a feeling in any status (optional)",
        reviewPlaceholder: "e.g. smooth, stuck on the API, easier than expected",
        reviewAdd: "Add feeling",
        status: "Status",
        publishDate: "Publish date",
        targetDate: "Target date",
        doneDate: "Done date",
        shutdownDate: "Close date",
        table: "Task table",
        titleField: "Title",
        timeline: "Timeline",
        restart: "Restart",
        complete: "Complete",
        shutdownOp: "Close",
        refreshing: "Refreshing\u2026",
        releaseRefresh: "Release to refresh",
        selected: "Selected",
        selectedTasks: "Selected tasks",
        batchTimeline: "Merge timeline",
        batchMigrate: "Move table",
        refresh: "Refresh",
        clear: "Clear",
        searchTable: "Search tables",
        noTable: "No matching table",
        baseLabel: "Base task",
        targetLabel: "Target table",
        batchCount: "Selected",
        hasTimeline: "has timeline",
        noTimelineTag: "no timeline",
        group: "Group",
        chooseBase: "Choose a base task (it supplies the timeline)",
        chooseTable: "Choose target table",
        timelineTitle: "Task timeline",
        newTimeline: "New timeline task",
        restartTitle: "Restart task",
        noTimeline: "No associated timeline",
        restartPriorityHint: "Restarted tasks require priority 1\u201310; 0 is only for completed or closed tasks.",
        restartPriorityError: "Enter a priority from 1 to 10 to restart; 0 is only for completed or closed tasks.",
        activePriorityError: "Active tasks require a priority from 1 to 10; 0 is only for completed or closed tasks.",
        confirm: "OK",
        difficultyHint: "Set difficulty 1\u20135 before completing; 0 is counted as unset",
        emptyTree: "Task tree is empty",
        appear: "Show",
        hide: "Hide",
        move: "Move to",
        source: "Source",
        page: "Page",
        total: "Total",
        items: "items",
        doneSuccess: "Completed",
        saved: "Saved",
        created: "Created",
        updated: "Updated",
        edit: "Edit",
        editTitle: "Edit task",
        editHintDone: "Completed: title, description, feeling and difficulty can change; priority was cleared on completion.",
        editHintOpen: "Not completed: title, description, priority, feeling and difficulty can change.",
        deleted: "Deleted",
        needTitle: "Title is required",
        needTable: "Pick a task table",
        needDate: "Date is required",
        needBase: "Pick a base task",
        needDifficulty: "Pick a difficulty"
      }
    };
  }
});

// packages/addons/lib/overlay.cjs
var require_overlay = __commonJS({
  "packages/addons/lib/overlay.cjs"(exports2, module2) {
    "use strict";
    var defaultReact = require("react");
    var FOCUSABLE = "button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled),a[href]";
    var SHEET_STYLES = [
      ".wbov-mask.is-sheet.is-sheet{display:block;padding:0;background:var(--wb-card,#141414)}",
      ".wbov-sheet.wbov-sheet{position:static;inset:auto;width:auto;max-width:none;height:100%;max-height:none;border-radius:0;box-shadow:none;display:flex;flex-direction:column;overflow:hidden;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}",
      ".wbov-sheet.wbov-sheet>*{max-width:100%}"
    ].join("\n");
    module2.exports = function createOverlay(options) {
      var opts = options || {};
      var React = opts.React || defaultReact;
      var h = React.createElement;
      var tag = opts.tag || "section";
      var maskClass = opts.maskClass;
      var dialogClass = opts.dialogClass;
      var dialogClassOf = opts.dialogClassOf || function() {
        return "";
      };
      var ariaLabelOf = opts.ariaLabelOf || function(props) {
        return props["aria-label"] || props.title;
      };
      var ariaLabelledByOf = opts.ariaLabelledByOf || function() {
        return null;
      };
      var header = opts.header || null;
      var closeOnEscape = opts.closeOnEscape || function() {
        return true;
      };
      var closeOnMask = opts.closeOnMask || function() {
        return true;
      };
      var extraKeyDown = opts.onKeyDown || null;
      var autoFocusDialog = opts.autoFocusDialog !== false;
      var focusableSelector = opts.focusableSelector || FOCUSABLE;
      function Modal(props) {
        var R = props.React || React;
        var ref = R.useRef(null);
        R.useEffect(function() {
          var previous = typeof document !== "undefined" ? document.activeElement : null;
          var focusIt = props.autoFocus !== void 0 ? props.autoFocus : autoFocusDialog;
          if (focusIt && ref.current) ref.current.focus();
          return function() {
            if (previous && previous.isConnected) previous.focus();
          };
        }, []);
        function onKeyDown(e) {
          if (extraKeyDown && extraKeyDown(e, props, ref)) return;
          if (e.key === "Escape") {
            if (!(props.closeOnEscape !== void 0 ? props.closeOnEscape : closeOnEscape(props))) return;
            e.preventDefault();
            e.stopPropagation();
            if (props.onClose) props.onClose();
            return;
          }
          if (e.key !== "Tab" || !ref.current) return;
          var els = ref.current.querySelectorAll(focusableSelector);
          if (!els.length) {
            e.preventDefault();
            return;
          }
          var first = els[0];
          var last = els[els.length - 1];
          if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) {
            e.preventDefault();
            last.focus();
          }
          if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
        var labelledBy = ariaLabelledByOf(props);
        var sheet = props.sheet === true;
        return h(
          "div",
          {
            className: maskClass + (sheet ? " is-sheet" : ""),
            onMouseDown: function(e) {
              var allowed = props.closeOnMask !== void 0 ? props.closeOnMask : closeOnMask(props);
              if (e.target === e.currentTarget && props.onClose && allowed) props.onClose();
            }
          },
          h(
            tag,
            {
              className: dialogClass + dialogClassOf(props) + (sheet ? " wbov-sheet" : ""),
              role: "dialog",
              "aria-modal": true,
              "aria-label": labelledBy ? null : ariaLabelOf(props),
              "aria-labelledby": labelledBy || null,
              ref,
              tabIndex: -1,
              onKeyDown
            },
            header ? header(props) : null,
            props.children
          )
        );
      }
      return Modal;
    };
    module2.exports.sheetStyles = SHEET_STYLES;
  }
});

// packages/addons/tasks/client/views/workspace-view.cjs
var require_workspace_view = __commonJS({
  "packages/addons/tasks/client/views/workspace-view.cjs"(exports2, module2) {
    "use strict";
    module2.exports = function(deps) {
      var React = deps.React, h = React.createElement;
      var DV = require_display_variants();
      var createOverlay = deps.createOverlay;
      var FormOverlay = createOverlay({
        React,
        maskClass: "wbt-modal-mask",
        dialogClass: "wbt-modal",
        ariaLabelOf: function(props) {
          return props.mode === "edit" ? props.t.formEdit : props.t.formCreate;
        },
        closeOnMask: false
      });
      var Icon2 = typeof deps.Icon === "function" ? deps.Icon : null;
      function icon(name, size) {
        return Icon2 ? h(Icon2, { name, size: size || 13 }) : null;
      }
      var COPY = {
        zh: {
          title: "\u5DE5\u4F5C\u533A",
          hint: "\u76EE\u5F55\u53EA\u4FDD\u5B58\u4E0E\u56DE\u663E\uFF0C\u4E0D\u6821\u9A8C\u662F\u5426\u5B58\u5728\uFF1B\u4EFB\u52A1\u6570\u53EF\u70B9\u5F00\u8BB0\u5F55\u9875",
          create: "\u65B0\u5EFA\u5DE5\u4F5C\u533A",
          search: "\u641C\u7D22\u6807\u9898\u3001\u6807\u8BC6\u3001\u76EE\u5F55\u4E0E\u63CF\u8FF0",
          refresh: "\u5237\u65B0",
          count: function(n) {
            return "\u5171 " + n + " \u4E2A";
          },
          match: function(n) {
            return "\u5339\u914D " + n + " \u4E2A";
          },
          tasks: function(n) {
            return n + " \u4E2A\u4EFB\u52A1";
          },
          noDir: "\u672A\u8BBE\u7F6E\u76EE\u5F55",
          edit: "\u7F16\u8F91",
          del: "\u5220\u9664",
          cancel: "\u53D6\u6D88",
          confirm: "\u786E\u8BA4\u5220\u9664",
          empty: "\u8FD8\u6CA1\u6709\u5DE5\u4F5C\u533A\u3002\u65B0\u5EFA\u4E00\u4E2A\uFF0C\u5C31\u80FD\u5728\u4EFB\u52A1\u91CC\u5173\u8054\u672C\u673A\u4F1A\u8BDD\u76EE\u5F55\u3002",
          noMatch: "\u6CA1\u6709\u5339\u914D\u7684\u5DE5\u4F5C\u533A\u3002",
          loading: "\u6B63\u5728\u8BFB\u53D6\u5DE5\u4F5C\u533A\u2026",
          error: "\u5DE5\u4F5C\u533A\u52A0\u8F7D\u5931\u8D25",
          retry: "\u91CD\u8BD5",
          formCreate: "\u65B0\u5EFA\u5DE5\u4F5C\u533A",
          formEdit: "\u7F16\u8F91\u5DE5\u4F5C\u533A",
          fTitle: "\u6807\u9898 *",
          fName: "\u6807\u8BC6\uFF08\u53EF\u7A7A\uFF09",
          fDir: "\u76EE\u5F55\uFF08\u672C\u673A\u7EDD\u5BF9\u8DEF\u5F84\uFF0C\u53EF\u7A7A\uFF09",
          fDesc: "\u63CF\u8FF0\uFF08\u53EF\u7A7A\uFF09",
          save: "\u4FDD\u5B58",
          titleRequired: "\u6807\u9898\u4E0D\u80FD\u4E3A\u7A7A",
          dirInvalid: "\u76EE\u5F55\u5FC5\u987B\u662F\u672C\u673A\u7EDD\u5BF9\u8DEF\u5F84\uFF08/ \u6216 X:\\\uFF09",
          created: "\u5DF2\u521B\u5EFA\u5DE5\u4F5C\u533A",
          updated: "\u5DF2\u66F4\u65B0\u5DE5\u4F5C\u533A",
          removed: "\u5DF2\u5220\u9664\u5DE5\u4F5C\u533A",
          deleteWithTasks: function(title, n) {
            return "\u5220\u9664\u300C" + title + "\u300D\uFF1F\u5B83\u5173\u8054\u4E86 " + n + " \u4E2A\u4EFB\u52A1\uFF0C\u5220\u9664\u540E\u8FD9\u4E9B\u4EFB\u52A1\u4F1A\u89E3\u9664\u5173\u8054\uFF0C\u4EFB\u52A1\u672C\u8EAB\u4E0D\u4F1A\u88AB\u5220\u9664\u3002";
          },
          deletePlain: function(title) {
            return "\u5220\u9664\u300C" + title + "\u300D\uFF1F\u6B64\u64CD\u4F5C\u4E0D\u53EF\u64A4\u9500\u3002";
          },
          openTasks: "\u5728\u8BB0\u5F55\u9875\u67E5\u770B\u8BE5\u5DE5\u4F5C\u533A\u7684\u4EFB\u52A1"
        },
        en: {
          title: "Workspaces",
          hint: "Directories are displayed only, never checked; click a task count to open Records",
          create: "New workspace",
          search: "Search title, name, directory and description",
          refresh: "Refresh",
          count: function(n) {
            return n + (n === 1 ? " workspace" : " workspaces");
          },
          match: function(n) {
            return n + " match" + (n === 1 ? "" : "es");
          },
          tasks: function(n) {
            return n + (n === 1 ? " task" : " tasks");
          },
          noDir: "No directory",
          edit: "Edit",
          del: "Delete",
          cancel: "Cancel",
          confirm: "Confirm delete",
          empty: "No workspaces yet. Create one to link local session directories to tasks.",
          noMatch: "No matching workspaces.",
          loading: "Loading workspaces\u2026",
          error: "Failed to load workspaces",
          retry: "Retry",
          formCreate: "New workspace",
          formEdit: "Edit workspace",
          fTitle: "Title *",
          fName: "Name (optional)",
          fDir: "Directory (absolute local path, optional)",
          fDesc: "Description (optional)",
          save: "Save",
          titleRequired: "Title is required",
          dirInvalid: "Directory must be an absolute local path (/ or X:\\)",
          created: "Workspace created",
          updated: "Workspace updated",
          removed: "Workspace deleted",
          deleteWithTasks: function(title, n) {
            return 'Delete "' + title + '"? ' + n + " task(s) will be unlinked; the tasks themselves are kept.";
          },
          deletePlain: function(title) {
            return 'Delete "' + title + '"? This cannot be undone.';
          },
          openTasks: "Open the tasks of this workspace in Records"
        }
      };
      var CSS = [
        /* 窄档：卡片单列铺满，操作按钮整行靠右，长标题换行不截断。 */
        ".wbt-compact .wbt-ws-row{flex-direction:column;align-items:stretch;gap:10px}",
        ".wbt-compact .wbt-ws-titleline{flex-wrap:wrap}",
        ".wbt-compact .wbt-ws-ops{justify-content:flex-end;width:100%;flex-wrap:wrap}",
        ".wbt-ws-heading{display:flex;flex-direction:column;gap:2px;min-width:0}",
        ".wbt-ws-h2{margin:0;font-size:17px;line-height:1.3;font-weight:600}",
        ".wbt-ws-hint{font-size:12px;line-height:1.4;color:var(--dsw-alias-label-secondary,inherit);overflow-wrap:anywhere}",
        ".wbt-ws-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;flex:none}",
        ".wbt-ws-toolbar .wbt-input{flex:1 1 220px;min-width:0}",
        ".wbt-ws-count{font-size:12px;color:var(--dsw-alias-label-secondary,inherit);white-space:nowrap}",
        ".wbt-ws-row{align-items:flex-start}",
        ".wbt-ws-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}",
        ".wbt-ws-titleline{display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0}",
        ".wbt-ws-title{font-weight:600;font-size:13.5px;line-height:1.4;overflow-wrap:anywhere}",
        ".wbt-ws-name{font-size:11px;line-height:1.6;border:1px solid var(--wbt-line);border-radius:999px;padding:0 8px;color:var(--dsw-alias-label-secondary,inherit)}",
        ".wbt-ws-dir{font-size:12px;line-height:1.5;overflow-wrap:anywhere}",
        ".wbt-ws-dir code{background:color-mix(in oklab,currentColor 6%,transparent);padding:1px 6px;border-radius:4px}",
        ".wbt-ws-nodir{color:var(--dsw-alias-label-secondary,inherit)}",
        ".wbt-ws-desc{margin:0;font-size:12.5px;line-height:1.55;color:var(--dsw-alias-label-secondary,inherit);overflow-wrap:anywhere}",
        ".wbt-ws-ops{display:flex;gap:6px;flex:none;flex-wrap:wrap;justify-content:flex-end}",
        ".wbt-ws-ask{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:2px;border:1px solid color-mix(in oklab,var(--dsw-alias-state-error-primary) 45%,transparent);border-radius:var(--wb-radius-sm);padding:7px 9px;font-size:12.5px;line-height:1.5}",
        ".wbt-ws-ask .wbt-btn[data-danger]{color:var(--dsw-alias-state-error-primary)}",
        ".wbt-ws-toast{font-size:12px;color:var(--dsw-alias-label-secondary,inherit);white-space:nowrap}",
        ".wbt-ws-fields{display:flex;flex-direction:column;gap:8px}",
        ".wbt-ws-fields .wbt-input{width:100%;box-sizing:border-box}",
        ".wbt-ws-fields textarea.wbt-input{min-height:64px;resize:vertical;font:inherit}"
      ].join("");
      function result(r) {
        if (!r || !r.ok) throw new Error(r && r.error || "Request failed");
        return r.result || {};
      }
      function WorkspaceForm(props) {
        var t = props.t;
        var ws = props.workspace || {};
        var ss = React.useState({
          title: String(ws.title || ""),
          name: String(ws.name || ""),
          dir: String(ws.dir || ""),
          description: String(ws.description || "")
        });
        var draft = ss[0], setDraft = ss[1];
        var es = React.useState(""), err = es[0], setErr = es[1];
        var bs = React.useState(false), busy = bs[0], setBusy = bs[1];
        function field(key) {
          return function(event) {
            var value = event.target.value;
            setDraft(function(prev) {
              return Object.assign({}, prev, { [key]: value });
            });
          };
        }
        function submit() {
          var title = draft.title.trim();
          if (!title) {
            setErr(t.titleRequired);
            return;
          }
          var dir = draft.dir.trim();
          if (dir && !(/^\//.test(dir) || /^[A-Za-z]:[\\/]/.test(dir) || /^\\\\/.test(dir))) {
            setErr(t.dirInvalid);
            return;
          }
          setErr("");
          setBusy(true);
          var args = { title, name: draft.name.trim(), description: draft.description };
          if (props.mode === "edit") args.id = String(ws.id);
          args.dir = dir || null;
          props.api.call(props.mode === "edit" ? "taskWorkspaces.update" : "taskWorkspaces.create", args).then(function(r) {
            setBusy(false);
            try {
              result(r);
            } catch (e) {
              setErr(String(e && e.message || e));
              return;
            }
            props.onSaved(props.mode);
          }, function(e) {
            setBusy(false);
            setErr(String(e && e.message || e));
          });
        }
        return h(
          FormOverlay,
          { t, mode: props.mode, onClose: props.onCancel, closeOnMask: false },
          h("div", { className: "wbt-modal-head" }, h("h3", null, props.mode === "edit" ? t.formEdit : t.formCreate)),
          h(
            "div",
            { className: "wbt-ws-fields" },
            h("input", { className: "wbt-input", value: draft.title, placeholder: t.fTitle, "aria-label": t.fTitle, onChange: field("title") }),
            h("input", { className: "wbt-input", value: draft.name, placeholder: t.fName, "aria-label": t.fName, onChange: field("name") }),
            h("input", { className: "wbt-input", value: draft.dir, placeholder: t.fDir, "aria-label": t.fDir, onChange: field("dir") }),
            h("textarea", { className: "wbt-input", value: draft.description, placeholder: t.fDesc, "aria-label": t.fDesc, onChange: field("description") })
          ),
          err ? h("div", { className: "wbt-err", role: "alert" }, err) : null,
          h(
            "div",
            { className: "wbt-modal-foot" },
            h("button", { className: "wbt-btn primary", type: "button", disabled: busy, onClick: submit }, t.save),
            h("button", { className: "wbt-btn ghost", type: "button", onClick: props.onCancel }, t.cancel)
          )
        );
      }
      function WorkspaceView(props) {
        var lang = props.lang === "en" ? "en" : "zh", t = COPY[lang];
        var compact = DV.isCompact(props.display);
        var api = props.api;
        var listS = React.useState(null), records = listS[0], setRecords = listS[1];
        var busyS = React.useState(true), busy = busyS[0], setBusy = busyS[1];
        var errS = React.useState(""), error = errS[0], setError = errS[1];
        var tickS = React.useState(0), tick = tickS[0], setTick = tickS[1];
        var queryS = React.useState(""), query = queryS[0], setQuery = queryS[1];
        var formS = React.useState(null), form = formS[0], setForm = formS[1];
        var askS = React.useState(null), ask = askS[0], setAsk = askS[1];
        var toastS = React.useState(""), toast = toastS[0], setToast = toastS[1];
        React.useEffect(function() {
          var cancelled = false;
          setBusy(true);
          setError("");
          api.call("taskWorkspaces.list", { pageSize: 100 }).then(result).then(function(r) {
            if (cancelled) return;
            setRecords(Array.isArray(r.records) ? r.records : []);
            setBusy(false);
          }).catch(function(e) {
            if (cancelled) return;
            setBusy(false);
            setError(String(e && e.message || e));
          });
          return function() {
            cancelled = true;
          };
        }, [api, tick]);
        React.useEffect(function() {
          if (!api || typeof api.subscribe !== "function") return void 0;
          var off = api.subscribe(function(p) {
            if (!p) return;
            if (p.event === "task-workspaces-changed" || p.event === "tasks-changed") setTick(function(n) {
              return n + 1;
            });
          });
          return off;
        }, [api]);
        React.useEffect(function() {
          if (!toast) return;
          var id = setTimeout(function() {
            setToast("");
          }, 2600);
          return function() {
            clearTimeout(id);
          };
        }, [toast]);
        function reload() {
          setTick(function(n) {
            return n + 1;
          });
        }
        function say(msg) {
          setToast(msg);
        }
        function openTasks(id) {
          if (typeof props.onNavigate === "function") props.onNavigate("tasks", { workspaceIds: [String(id)] });
        }
        function confirmDelete() {
          if (!ask) return;
          api.call("taskWorkspaces.delete", { id: String(ask.id) }).then(function(r) {
            try {
              result(r);
            } catch (e) {
              say(String(e && e.message || e));
              return;
            }
            setAsk(null);
            say(t.removed);
            reload();
          }, function(e) {
            say(String(e && e.message || e));
          });
        }
        var list = records || [];
        var keyword = query.trim().toLowerCase();
        var shown = list.filter(function(w) {
          if (!keyword) return true;
          return [w.title, w.name, w.dir, w.description].some(function(v) {
            return String(v || "").toLowerCase().indexOf(keyword) >= 0;
          });
        });
        function row(w) {
          var id = String(w.id), name = String(w.title || w.name || id);
          var count = Number(w.taskCount) || 0;
          return h(
            "article",
            { className: "wbt-item wbt-ws-row", key: id },
            h(
              "div",
              { className: "wbt-ws-main" },
              h(
                "div",
                { className: "wbt-ws-titleline" },
                h("span", { className: "wbt-ws-title" }, name),
                w.name && w.name !== w.title ? h("span", { className: "wbt-ws-name" }, String(w.name)) : null,
                h("button", {
                  className: "wbt-btn ghost",
                  type: "button",
                  title: t.openTasks,
                  "aria-label": t.openTasks + " " + name,
                  onClick: function() {
                    openTasks(id);
                  }
                }, icon("list"), t.tasks(count))
              ),
              h(
                "div",
                { className: "wbt-ws-dir" },
                w.dir ? h("code", null, String(w.dir)) : h("span", { className: "wbt-ws-nodir" }, t.noDir)
              ),
              w.description ? h("p", { className: "wbt-ws-desc" }, String(w.description)) : null,
              ask && String(ask.id) === id ? h(
                "div",
                { className: "wbt-ws-ask", role: "alert" },
                h("span", null, count ? t.deleteWithTasks(name, count) : t.deletePlain(name)),
                h("button", { className: "wbt-btn", type: "button", "data-danger": "1", onClick: confirmDelete }, icon("trash"), t.confirm),
                h("button", { className: "wbt-btn ghost", type: "button", onClick: function() {
                  setAsk(null);
                } }, t.cancel)
              ) : null
            ),
            h(
              "div",
              { className: "wbt-ws-ops" },
              h("button", { className: "wbt-btn ghost", type: "button", onClick: function() {
                setForm({ mode: "edit", workspace: w });
              } }, icon("pencil"), t.edit),
              h("button", { className: "wbt-btn ghost", type: "button", onClick: function() {
                setAsk({ id, title: name });
              } }, icon("trash"), t.del)
            )
          );
        }
        var body;
        if (busy) body = h("p", { className: "wbt-empty", role: "status" }, t.loading);
        else if (error) {
          body = h(
            "div",
            { className: "wbt-err", role: "alert" },
            h("div", null, t.error + "\uFF1A" + error),
            h("button", { className: "wbt-btn", type: "button", onClick: reload }, icon("refresh"), t.retry)
          );
        } else if (!list.length) body = h("p", { className: "wbt-empty", role: "status" }, t.empty);
        else if (!shown.length) body = h("p", { className: "wbt-empty", role: "status" }, t.noMatch);
        else body = shown.map(row);
        return h(
          "div",
          { className: "wbt-root wbt-ws" + (compact ? " wbt-compact" : ""), "data-wb-layout": compact ? "compact" : "wide" },
          h("style", null, CSS),
          h(
            "div",
            { className: "wbt-pathrow" },
            h(
              "div",
              { className: "wbt-ws-heading" },
              h("h2", { className: "wbt-ws-h2" }, t.title),
              h("span", { className: "wbt-ws-hint" }, t.hint)
            ),
            h("div", { className: "wbt-grow" }),
            toast ? h("span", { className: "wbt-ws-toast", "aria-live": "polite" }, toast) : null,
            h("button", { className: "wbt-btn ghost", type: "button", title: t.refresh, "aria-label": t.refresh, onClick: reload }, icon("refresh"), t.refresh),
            h("button", {
              className: "wbt-btn primary",
              type: "button",
              onClick: function() {
                setForm({ mode: "create", workspace: null });
              }
            }, icon("plus", 14), t.create)
          ),
          h(
            "div",
            { className: "wbt-ws-toolbar" },
            h("input", {
              className: "wbt-input",
              value: query,
              placeholder: t.search,
              "aria-label": t.search,
              onChange: function(e) {
                setQuery(e.target.value);
              }
            }),
            busy ? null : h("span", { className: "wbt-ws-count", role: "status" }, keyword ? t.count(list.length) + " \xB7 " + t.match(shown.length) : t.count(list.length))
          ),
          h(
            "div",
            { className: "wbt-content" },
            h("div", { className: "wbt-list-scroll" }, body)
          ),
          form ? h(WorkspaceForm, {
            api,
            t,
            mode: form.mode,
            workspace: form.workspace,
            onCancel: function() {
              setForm(null);
            },
            onSaved: function(mode) {
              setForm(null);
              say(mode === "edit" ? t.updated : t.created);
              reload();
            }
          }) : null
        );
      }
      return { WorkspaceView, CSS };
    };
  }
});

// packages/addons/lib/markdown.cjs
var require_markdown = __commonJS({
  "packages/addons/lib/markdown.cjs"(exports2, module2) {
    "use strict";
    var cache = /* @__PURE__ */ new Map();
    var cacheChars = 0;
    function node(tag, children, props) {
      return { tag, children, props: props || {} };
    }
    function inline(text, depth) {
      if ((depth || 0) > 8) return [text];
      var out = [], re = /(\\[\\\x60*\[\]#!_>+-]|!?\[[^\[\]\n]+\]\([^\s)\[\]]*\)|\x60[^\x60\n]+\x60|\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g, at = 0, m;
      while (m = re.exec(text)) {
        if (m.index > at) out.push(text.slice(at, m.index));
        var s = m[0], link = /^\[([^\]]+)\]\(([^)]*)\)$/.exec(s);
        if (s[0] === "\\") out.push(s.slice(1));
        else if (link && /^(https?:\/\/|mailto:)[^\s\u0000-\u001f\u007f]+$/i.test(link[2]))
          out.push(node("a", inline(link[1], (depth || 0) + 1), { href: link[2], target: "_blank", rel: "noopener noreferrer nofollow" }));
        else if (s[0] === "[" || s[0] === "!") out.push(s);
        else if (s[0] === "`") out.push(node("code", [s.slice(1, -1)]));
        else if (s.slice(0, 2) === "**") out.push(node("strong", inline(s.slice(2, -2), (depth || 0) + 1)));
        else out.push(node("em", inline(s.slice(1, -1), (depth || 0) + 1)));
        at = re.lastIndex;
      }
      if (at < text.length) out.push(text.slice(at));
      return out;
    }
    function blocks(lines, depth) {
      var out = [], i = 0;
      function listMatch(s) {
        return /^( *)([-+*]|\d+\.) +(.+)$/.exec(s);
      }
      function special(s) {
        return /^\s*$|^\x60\x60\x60|^#{1,6} +|^> ?|^\s*(?:---+|\*\*\*+|___+)\s*$/.test(s) || listMatch(s);
      }
      while (i < lines.length) {
        var line = lines[i], m;
        if (!line.trim()) {
          i++;
          continue;
        }
        if (/^\x60\x60\x60/.test(line)) {
          var end = i + 1;
          while (end < lines.length && !/^\x60\x60\x60\s*$/.test(lines[end])) end++;
          if (end === lines.length) {
            out.push(node("p", [lines.slice(i).join("\n")]));
            break;
          }
          out.push(node("pre", [node("code", [lines.slice(i + 1, end).join("\n")])]));
          i = end + 1;
          continue;
        }
        if (m = /^(#{1,6}) +(.+)$/.exec(line)) {
          out.push(node("h" + m[1].length, inline(m[2])));
          i++;
          continue;
        }
        if (/^\s*(?:---+|\*\*\*+|___+)\s*$/.test(line)) {
          out.push(node("hr", []));
          i++;
          continue;
        }
        if (/^> ?/.test(line) && depth < 2) {
          var quote = [];
          while (i < lines.length && /^> ?/.test(lines[i])) quote.push(lines[i++].replace(/^> ?/, ""));
          out.push(node("blockquote", blocks(quote, depth + 1)));
          continue;
        }
        if ((m = listMatch(line)) && depth < 2) {
          var base = m[1].length, ordered = /\d/.test(m[2]), items = [], start = parseInt(m[2], 10);
          while (i < lines.length) {
            m = listMatch(lines[i]);
            if (!m || m[1].length !== base || /\d/.test(m[2]) !== ordered) break;
            var children = inline(m[3]), nested = [];
            i++;
            while (i < lines.length && (m = listMatch(lines[i])) && m[1].length > base) nested.push(lines[i++].slice(base + 2));
            if (nested.length) children = children.concat(blocks(nested, depth + 1));
            items.push(node("li", children));
          }
          out.push(node(ordered ? "ol" : "ul", items, ordered ? { start } : {}));
          continue;
        }
        var paragraph = [line];
        i++;
        while (i < lines.length && !special(lines[i])) paragraph.push(lines[i++]);
        var parts = [];
        paragraph.forEach(function(s, j) {
          if (j) parts.push(node("br", []));
          var children2 = inline(s);
          for (var k = 0; k < children2.length; k++) parts.push(children2[k]);
        });
        out.push(node("p", parts));
      }
      return out;
    }
    function parse(text, mode) {
      text = String(text == null ? "" : text);
      mode = mode === "text" ? "text" : "markdown";
      var key = mode + ":" + text;
      if (cache.has(key)) return cache.get(key);
      var ast = mode === "text" ? [text] : blocks(text.replace(/\r\n?/g, "\n").split("\n"), 0);
      if (text.length <= 1e5) {
        while (cache.size >= 100 || cacheChars + key.length > 1e6) {
          var first = cache.keys().next().value;
          cacheChars -= first.length;
          cache.delete(first);
        }
        cache.set(key, ast);
        cacheChars += key.length;
      }
      return ast;
    }
    function createBody(React, Highlight) {
      var h = React.createElement;
      return function Body(props) {
        function render(items, path) {
          return items.map(function(item, i) {
            var key = path + "-" + i;
            if (typeof item === "string") return Highlight ? h(Highlight, { key, text: item, keyword: props.keyword }) : item;
            var attrs = Object.assign({ key }, item.props);
            if (item.tag === "br" || item.tag === "hr") return h(item.tag, attrs);
            return h(item.tag, attrs, render(item.children, key));
          });
        }
        return h("div", { className: props.mode === "text" ? "wb-body-text" : "wb-markdown" }, render(parse(props.text, props.mode), "md"));
      };
    }
    module2.exports = { parse, createBody };
  }
});

// packages/addons/lib/body-toggle.cjs
var require_body_toggle = __commonJS({
  "packages/addons/lib/body-toggle.cjs"(exports2, module2) {
    module2.exports = function(React) {
      var h = React.createElement;
      return function BodyMode(props) {
        var plain = props.mode === "text", t = props.t;
        var label = t.bodyModeToggle.replace("{field}", props.label).replace("{current}", t[plain ? "plainText" : "markdown"]).replace("{target}", t[plain ? "markdown" : "plainText"]);
        return h("button", {
          type: "button",
          className: "wb-body-toggle" + (props.className ? " " + props.className : ""),
          title: label,
          "aria-label": label,
          "aria-pressed": !plain,
          onClick: function(e) {
            e.stopPropagation();
            props.onChange(plain ? "markdown" : "text");
          }
        }, h("span", { key: props.mode, className: "wb-body-toggle-icon", "aria-hidden": true }, h(props.Icon, { name: plain ? "pilcrow" : "code-2", size: 14 })));
      };
    };
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/code-2.mjs
var code_2_exports = {};
__export(code_2_exports, {
  default: () => CodeXml
});
var init_code_2 = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/code-2.mjs"() {
    init_code_xml();
  }
});

// packages/addons/lib/body-styles.cjs
var require_body_styles = __commonJS({
  "packages/addons/lib/body-styles.cjs"(exports2, module2) {
    module2.exports = `
.wb-body-label{float:left;position:relative;z-index:1;margin:1px 6px 0 0;padding:1px 4px;border-radius:4px;font-size:11px;font-weight:600;letter-spacing:.06em;line-height:1.6;color:color-mix(in srgb,var(--dsw-alias-brand-primary) 56%,var(--wb-text));background:color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,var(--wb-card));white-space:nowrap}
.wb-body-label.wb-review-label{color:color-mix(in srgb,var(--wb-ok) 58%,var(--wb-text));background:color-mix(in srgb,var(--wb-ok) 10%,var(--wb-card))}
.wb-markdown{white-space:normal;min-width:0;overflow-wrap:anywhere}.wb-markdown:after{content:'';display:table;clear:both}
.wb-markdown p{margin:0 0 6px;white-space:pre-wrap}.wb-markdown>:last-child{margin-bottom:0}
.wb-markdown h1,.wb-markdown h2,.wb-markdown h3,.wb-markdown h4,.wb-markdown h5,.wb-markdown h6{margin:6px 0;font-weight:650;line-height:1.6}
.wb-markdown>:first-child{margin-top:0}.wb-markdown h1{font-size:16px}.wb-markdown h2{font-size:15px}.wb-markdown h3{font-size:14px}.wb-markdown h4,.wb-markdown h5,.wb-markdown h6{font-size:13px}
.wb-markdown ul,.wb-markdown ol{margin:4px 0;padding-left:24px;display:flow-root}.wb-markdown li{margin:1px 0}
.wb-markdown blockquote{border-left:2px solid currentColor;padding-left:9px;margin:4px 0;display:flow-root}
.wb-markdown pre{white-space:pre-wrap;overflow-wrap:anywhere;padding:8px;border-radius:6px;background:color-mix(in srgb,currentColor 7%,transparent);display:flow-root;margin:5px 0}
.wb-markdown code,.wb-body-text{font-family:ui-monospace,SFMono-Regular,Menlo,monospace}.wb-markdown code{background:color-mix(in srgb,currentColor 7%,transparent);border-radius:3px;padding:1px 3px}.wb-markdown pre code{padding:0;background:none}
.wb-markdown a{color:inherit;text-decoration:underline}.wb-markdown hr{border:0;border-top:1px solid currentColor;opacity:.3;clear:both}
.wb-body-text{white-space:pre-wrap;overflow-wrap:anywhere}.wb-body-text:after{content:'';display:table;clear:both}
.wb-body-section{min-width:0;overflow-anchor:none}
.wb-body-heading{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;padding-left:12px;min-height:24px}
.wb-body-heading .wb-body-label{float:none;margin:0;padding:0;border-radius:0;background:none;color:inherit;font-size:11.5px;font-weight:600;letter-spacing:.06em;opacity:.72}
.wb-body-toggle{display:inline-flex;align-items:center;justify-content:center;flex:none;width:24px;height:24px;border:0;background:transparent;color:inherit;padding:0;border-radius:4px;cursor:pointer;opacity:.7}
.wb-body-toggle:hover{opacity:1;background:color-mix(in srgb,currentColor 5%,transparent)}
.wb-body-toggle:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.wb-body-toggle-icon{display:flex;animation:wb-body-icon-in 140ms ease-out}
@keyframes wb-body-icon-in{from{opacity:0}to{opacity:1}}
@media(prefers-reduced-motion:reduce){.wb-body-toggle-icon{animation:none}}
.wbt-item.closed:has(.wb-body-label){opacity:1}
`;
  }
});

// packages/addons/lib/body-id.cjs
var require_body_id = __commonJS({
  "packages/addons/lib/body-id.cjs"(exports2, module2) {
    var nextId = 0;
    module2.exports = function useBodyId(React) {
      return typeof React.useId === "function" ? React.useId() : React.useState("wb-body-" + ++nextId)[0];
    };
  }
});

// packages/addons/lib/description.cjs
var require_description = __commonJS({
  "packages/addons/lib/description.cjs"(exports2, module2) {
    var React = require("react");
    var h = React.createElement;
    var Body = require_markdown().createBody(React);
    var bodies = typeof WeakMap === "function" ? /* @__PURE__ */ new WeakMap() : null;
    function bodyFor(Highlight) {
      if (!Highlight) return Body;
      if (!bodies) return require_markdown().createBody(React, Highlight);
      if (!bodies.has(Highlight)) bodies.set(Highlight, require_markdown().createBody(React, Highlight));
      return bodies.get(Highlight);
    }
    var BodyMode = require_body_toggle()(React);
    var copy = require_body_copy();
    var Code = (init_code_2(), __toCommonJS(code_2_exports)).default;
    var Pilcrow2 = (init_pilcrow(), __toCommonJS(pilcrow_exports)).default;
    function BodyIcon(props) {
      return h(props.name === "pilcrow" ? Pilcrow2 : Code, { size: props.size, "aria-hidden": true, focusable: false });
    }
    var css = require_body_styles() + `
.wb-desc{margin-top:4px;font-size:12.5px;line-height:1.6;white-space:pre-wrap;word-break:break-word;overflow-wrap:anywhere;max-width:100%;min-width:0;box-sizing:border-box;padding:6px 10px;border-radius:0 8px 8px 0;border-left:2px solid color-mix(in oklab,#5b7fd6 34%,transparent);background:color-mix(in oklab,#5b7fd6 7%,transparent);color:inherit}
.wb-description{margin-top:10px}.wb-description>.wb-desc{margin-top:0}
.wb-desc-text{display:block}.wb-desc-clamped{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}
.wb-desc-toggle{display:block;border:1px solid transparent;background:transparent;color:inherit;font:inherit;font-size:12px;min-width:32px;min-height:32px;padding:3px 6px;border-radius:6px;cursor:pointer;white-space:normal}
.wb-desc-toggle:hover{background:color-mix(in oklab,currentColor 8%,transparent)}.wb-desc-toggle:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
`;
    function Description(props) {
      var mode = React.useState(props.bodyMode === "text" ? "text" : "markdown");
      var labelId = require_body_id()(React) + "-desc", t = copy[props.lang === "en" ? "en" : "zh"];
      var text = props.text == null ? "" : String(props.text);
      var DescBody = bodyFor(props.Highlight);
      var expanded = React.useState(false), overflow = React.useState(false), ref = React.useRef(null);
      React.useEffect(function() {
        expanded[1](false);
      }, [text]);
      React.useEffect(function() {
        var node = ref.current;
        if (!node) return;
        function measure() {
          if (!expanded[0]) overflow[1](node.scrollHeight > node.clientHeight + 1);
        }
        measure();
        var observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
        if (observer) observer.observe(node);
        return function() {
          if (observer) observer.disconnect();
        };
      }, [text, expanded[0], mode[0]]);
      if (!text.trim()) return null;
      return h(
        "section",
        { className: "wb-body-section wb-description", "aria-labelledby": labelId },
        h(
          "div",
          { className: "wb-body-heading" },
          h("span", { id: labelId, className: "wb-body-label" }, t.desc),
          h(BodyMode, { label: t.desc, mode: mode[0], onChange: mode[1], t, Icon: props.Icon || BodyIcon })
        ),
        h(
          "div",
          { className: "wb-desc" },
          h(
            "div",
            { ref, className: "wb-desc-text" + (expanded[0] ? "" : " wb-desc-clamped") },
            h(DescBody, { text, mode: mode[0], keyword: props.keyword })
          ),
          overflow[0] || expanded[0] ? h("button", {
            type: "button",
            className: "wb-desc-toggle",
            "aria-expanded": expanded[0],
            onClick: function() {
              expanded[1](!expanded[0]);
            }
          }, props.lang === "en" ? expanded[0] ? "Collapse" : "Expand" : expanded[0] ? "\u6536\u8D77" : "\u5C55\u5F00") : null
        )
      );
    }
    module2.exports = { css, Description };
  }
});

// packages/addons/lib/density-tokens.cjs
var require_density_tokens = __commonJS({
  "packages/addons/lib/density-tokens.cjs"(exports2, module2) {
    "use strict";
    var CSS = [
      // 基础尺寸：全仓唯一允许出现控件高度像素的地方。
      ":root{--wb-ctl-h-xs:22px;--wb-ctl-h-sm:26px;--wb-ctl-h-md:32px;--wb-ctl-h-lg:40px;--wb-ctl-h-xl:46px;--wb-ctl-px-xs:6px;--wb-ctl-px-sm:10px;--wb-ctl-px-md:14px;--wb-ctl-px-lg:18px;--wb-ctl-font-sm:11px;--wb-ctl-font-md:12px;--wb-ctl-font-lg:13px}",
      // 缺省密度 = comfortable：没有 [data-wb-density] 时（独立预览页、老宿主）也有一组合法映射。
      ':root,[data-wb-density="comfortable"]{--wb-btn-primary:var(--wb-ctl-h-lg);--wb-btn-toolbar:var(--wb-ctl-h-md);--wb-btn-row:var(--wb-ctl-h-sm);--wb-btn-icon:var(--wb-ctl-h-md);--wb-field-h:var(--wb-ctl-h-md);--wb-gap-block:14px;--wb-font-body:var(--wb-ctl-font-md)}',
      // 桌面大屏：更紧的间距，控件高度下降一档。
      '[data-wb-density="compact"]{--wb-btn-primary:var(--wb-ctl-h-md);--wb-btn-toolbar:var(--wb-ctl-h-sm);--wb-btn-row:var(--wb-ctl-h-xs);--wb-btn-icon:var(--wb-ctl-h-sm);--wb-field-h:var(--wb-ctl-h-sm);--wb-gap-block:10px;--wb-font-body:var(--wb-ctl-font-md)}',
      // 显式声明的宽松档：只放大尺寸与间距，不引入第三套结构。
      '[data-wb-density="spacious"]{--wb-btn-primary:var(--wb-ctl-h-xl);--wb-btn-toolbar:var(--wb-ctl-h-lg);--wb-btn-row:var(--wb-ctl-h-md);--wb-btn-icon:var(--wb-ctl-h-lg);--wb-field-h:var(--wb-ctl-h-lg);--wb-gap-block:18px;--wb-font-body:var(--wb-ctl-font-lg)}',
      // 触控底线：粗指针设备上把按钮撑到 32px，宽档（fine pointer）像素不变。
      '[data-wb-pointer="coarse"] :is(button,[role="button"],input[type="button"],input[type="submit"],select){min-height:var(--wb-ctl-h-md);min-width:var(--wb-ctl-h-sm)}',
      // 触控端表单控件同样不能低于 32px，否则点按会漏。
      '[data-wb-pointer="coarse"] :is(input:not([type="checkbox"]):not([type="radio"]),textarea,select){min-height:var(--wb-ctl-h-md)}'
    ].join("\n");
    module2.exports = CSS;
  }
});

// packages/addons/lib/visual-tokens.cjs
var require_visual_tokens = __commonJS({
  "packages/addons/lib/visual-tokens.cjs"(exports2, module2) {
    module2.exports = require_density_tokens() + `
:where(.wbt-root,.wbi-root,.wbi-cfg,.wbt-data,.wbs-data,.wbg-data,.wbi-data,.wb-desc){--wb-radius-sm:8px;--wb-radius-card:12px;--wb-space-sm:8px;--wb-space-md:14px;--wb-border:var(--dsw-alias-border-l2,color-mix(in oklab,currentColor 16%,transparent));--wb-description-bg:color-mix(in oklab,var(--dsw-alias-brand-primary,#5b7fd6) 7%,transparent);--wb-description-line:color-mix(in oklab,var(--dsw-alias-brand-primary,#5b7fd6) 34%,transparent);--wb-motion:140ms;--wb-btn-bg:transparent;--wb-btn-hover-bg:color-mix(in oklab,currentColor 6%,transparent);--wb-btn-active-bg:color-mix(in oklab,currentColor 11%,transparent);--wb-btn-primary-bg:var(--dsw-alias-brand-primary,#2563eb);--wb-btn-primary-fg:var(--dsw-alias-label-primary-inverted,#fff);--wb-btn-danger-fg:var(--dsw-alias-state-error-primary,#b91c1c);--wb-btn-size-sm:32px;--wb-btn-focus:2px solid var(--dsw-alias-brand-primary,#2563eb);--wb-btn-focus-offset:2px}
.wb-desc{background:var(--wb-description-bg);border-left-color:var(--wb-description-line);border-radius:0 var(--wb-radius-sm) var(--wb-radius-sm) 0}
`;
  }
});

// packages/addons/lib/scroll-strip.cjs
var require_scroll_strip = __commonJS({
  "packages/addons/lib/scroll-strip.cjs"(exports2, module2) {
    "use strict";
    var STYLES = [
      ".wbstrip{position:relative;min-width:0}",
      ".wbstrip-inner{display:flex;gap:6px;align-items:center;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-ms-overflow-style:none;scroll-behavior:smooth;padding:2px 0;overscroll-behavior-x:contain}",
      ".wbstrip-inner::-webkit-scrollbar{display:none}",
      ".wbstrip-inner>*{flex:none}",
      ".wbstrip[data-edge=start] .wbstrip-inner,.wbstrip[data-edge=both] .wbstrip-inner{mask-image:linear-gradient(to right,transparent,currentColor 18px)}",
      ".wbstrip[data-edge=end] .wbstrip-inner,.wbstrip[data-edge=both] .wbstrip-inner{mask-image:linear-gradient(to left,transparent,currentColor 18px)}",
      ".wbstrip[data-edge=both] .wbstrip-inner{mask-image:linear-gradient(to right,transparent,currentColor 18px,currentColor calc(100% - 18px),transparent)}",
      ".wbstrip-inner:focus-visible{outline:0;box-shadow:inset 0 0 0 2px var(--wb-accent);border-radius:8px}",
      "@media (prefers-reduced-motion: reduce){.wbstrip-inner{scroll-behavior:auto}}"
    ].join("\n");
    function wheelDelta(input) {
      var deltaX = Number(input && input.deltaX) || 0;
      var deltaY = Number(input && input.deltaY) || 0;
      if (Math.abs(deltaX) >= Math.abs(deltaY)) return deltaX;
      return deltaY;
    }
    function edgeState(input) {
      var scrollLeft = Number(input && input.scrollLeft) || 0;
      var scrollWidth = Number(input && input.scrollWidth) || 0;
      var clientWidth = Number(input && input.clientWidth) || 0;
      var overflow = scrollWidth - clientWidth > 1;
      if (!overflow) return { scrollable: false, edge: "none" };
      var atStart = scrollLeft <= 1;
      var atEnd = scrollLeft + clientWidth >= scrollWidth - 1;
      if (atStart && atEnd) return { scrollable: false, edge: "none" };
      if (atStart) return { scrollable: true, edge: "end" };
      if (atEnd) return { scrollable: true, edge: "start" };
      return { scrollable: true, edge: "both" };
    }
    function ScrollStrip(props) {
      var h = props.h;
      var React = props.React;
      var ref = React.useRef ? React.useRef(null) : { current: null };
      var state = React.useState("none");
      var edge = state[0];
      var setEdge = state[1];
      function refresh() {
        var node = ref.current;
        if (!node) return;
        var next = edgeState({ scrollLeft: node.scrollLeft, scrollWidth: node.scrollWidth, clientWidth: node.clientWidth });
        setEdge(next.edge);
      }
      React.useEffect(function() {
        refresh();
        var node = ref.current;
        if (!node) return void 0;
        node.addEventListener("scroll", refresh, { passive: true });
        var observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(refresh) : null;
        if (observer) observer.observe(node);
        return function() {
          node.removeEventListener("scroll", refresh);
          if (observer) observer.disconnect();
        };
      }, []);
      function onWheel(event) {
        var node = ref.current;
        if (!node) return;
        var delta = wheelDelta({ deltaX: event.deltaX, deltaY: event.deltaY });
        if (!delta) return;
        var max = node.scrollWidth - node.clientWidth;
        if (max <= 0) return;
        event.preventDefault();
        node.scrollLeft = Math.max(0, Math.min(max, node.scrollLeft + delta));
      }
      function onKeyDown(event) {
        var node = ref.current;
        if (!node) return;
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        node.scrollLeft += event.key === "ArrowLeft" ? -120 : 120;
      }
      return h("div", { className: "wbstrip", "data-edge": edge }, [
        h("div", {
          className: "wbstrip-inner",
          key: "inner",
          ref,
          tabIndex: 0,
          role: props.role || "group",
          "aria-label": props.label,
          onWheel,
          onKeyDown
        }, props.children)
      ]);
    }
    module2.exports = {
      styles: STYLES,
      wheelDelta,
      edgeState,
      ScrollStrip
    };
  }
});

// packages/addons/tasks/client/ui/compact-styles.cjs
var require_compact_styles = __commonJS({
  "packages/addons/tasks/client/ui/compact-styles.cjs"(exports2, module2) {
    "use strict";
    module2.exports = [
      // ── 屏骨架：屏自己是一列，中间那段是唯一滚动区，底条由 flex 压到底 ─────────────
      ".wbtc{display:flex;flex-direction:column;flex:1;min-height:0;min-width:0;position:relative}",
      ".wbtc-screen{display:flex;flex-direction:column;flex:1;min-height:0;min-width:0;background:var(--wb-surface)}",
      // 右滑返回的容器：屏本身仍是 .wbtc-screen，这层只负责跟手位移与松手回弹。
      ".wbtc-swipe{display:flex;flex-direction:column;flex:1;min-height:0;min-width:0;transition:transform .16s ease-out}",
      ".wbtc-swipe[data-swiping=true]{transition:none}",
      // ── 顶栏：一层装下返回、标题、动作；搜索展开时整行让给输入框 ─────────────────
      ".wbtc-top{display:flex;align-items:center;gap:6px;flex:none;padding:6px 10px 6px 6px;background:var(--wb-surface);border-bottom:1px solid var(--wb-line)}",
      ".wbtc-icon{display:inline-flex;align-items:center;justify-content:center;flex:none;width:36px;height:36px;border-radius:9px;border:1px solid transparent;background:transparent;color:var(--wb-text,currentColor);cursor:pointer}",
      ".wbtc-icon:hover{background:color-mix(in oklab,var(--wb-text,currentColor) 8%,transparent)}",
      ".wbtc-icon:focus-visible{outline:2px solid color-mix(in oklab,var(--wb-accent) 60%,transparent);outline-offset:1px}",
      ".wbtc-icon:disabled{opacity:.35;cursor:default;background:transparent}",
      ".wbtc-icon[aria-pressed=true]{background:color-mix(in oklab,var(--wb-accent) 16%,transparent);color:var(--wb-accent)}",
      ".wbtc-headtext{display:flex;flex-direction:column;gap:1px;flex:1;min-width:0;text-align:left;border:0;background:transparent;padding:0 2px;color:inherit;font:inherit;cursor:pointer}",
      ".wbtc-headtitle{font-size:15px;font-weight:600;line-height:1.25;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbtc-headsub{font-size:11.5px;color:var(--wb-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbtc-search{display:flex;align-items:center;gap:6px;flex:1;min-width:0;padding-right:2px}",
      ".wbtc-search input{flex:1;min-width:0;height:36px;border-radius:9px;border:1px solid var(--wb-line);background:var(--wb-surface);color:var(--wb-text,currentColor);padding:0 10px;font:inherit;font-size:13.5px}",
      ".wbtc-search input:focus-visible{outline:2px solid color-mix(in oklab,var(--wb-accent) 55%,transparent);outline-offset:-1px}",
      ".wbtc-badge-dot{position:absolute;top:5px;right:5px;min-width:15px;height:15px;border-radius:8px;background:var(--wb-accent);color:var(--wb-on-accent,var(--dsw-alias-label-primary-inverted,#fff));font-size:10px;line-height:15px;text-align:center;padding:0 3px;font-variant-numeric:tabular-nums}",
      ".wbtc-iconpos{position:relative}",
      // ── 作用域行：面包屑 + 条数 + 目录入口 ────────────────────────────────────────
      // 矮窗（横向手机）：纵向预算只够「顶栏 + 作用域行 + 一排 chips + 底条 + 两张卡」，
      // 所以整屏每个部件都收一档，预设 chips 由 list-screen 直接不渲染。
      ".wbtc-screen[data-dense=true]{gap:4px}",
      ".wbtc-screen[data-dense=true] .wbtc-top{padding:4px 8px 4px 4px}",
      ".wbtc-screen[data-dense=true] .wbtc-icon{width:32px;height:32px}",
      ".wbtc-screen[data-dense=true] .wbtc-scope{min-height:28px;padding:2px 12px}",
      ".wbtc-screen[data-dense=true] .wbtc-chip{height:26px;font-size:12px}",
      ".wbtc-screen[data-dense=true] .wbtc-list{padding:6px 12px 8px;gap:6px}",
      ".wbtc-screen[data-dense=true] .wbtc-card{padding:8px}",
      ".wbtc-screen[data-dense=true] .wbtc-btn,.wbtc-screen[data-dense=true] .wbtc-primary{height:34px}",
      ".wbtc-screen[data-dense=true] .wbbar{padding:4px 12px calc(4px + var(--wb-safe-bottom,0px))}",
      ".wbtc-scope{display:flex;align-items:center;gap:8px;flex:none;padding:4px 12px;background:var(--wb-surface);font-size:12px;color:var(--wb-muted);min-height:32px}",
      ".wbtc-scope .wbt-path{display:flex;align-items:center;gap:1px;flex:1;min-width:0;overflow:hidden}",
      ".wbtc-scope .wbt-path button{max-width:9em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbtc-scope-count{flex:none;font-variant-numeric:tabular-nums;white-space:nowrap}",
      ".wbtc-scope .wbtc-icon{width:28px;height:28px}",
      // ── chips 行（状态 + 快捷预设）：横滑，预设默认一行、可展开两行 ────────────────
      ".wbtc-chips{padding:2px 0 4px 12px;background:var(--wb-surface)}",
      ".wbtc-chips .wbstrip-inner{gap:6px;padding-right:12px}",
      ".wbtc-presets .wbstrip-inner{flex-wrap:nowrap}",
      ".wbtc-presets[data-open=true] .wbstrip-inner{flex-wrap:wrap;overflow:visible}",
      ".wbtc-chip{display:inline-flex;align-items:center;gap:5px;flex:none;height:30px;padding:0 11px;border-radius:999px;border:1px solid var(--wb-line);background:var(--wb-card);color:var(--wb-text,currentColor);font-size:12.5px;cursor:pointer;white-space:nowrap}",
      ".wbtc-chip:hover{border-color:var(--wb-border)}",
      ".wbtc-chip:focus-visible{outline:2px solid color-mix(in oklab,var(--wb-accent) 55%,transparent);outline-offset:1px}",
      ".wbtc-chip[aria-pressed=true]{border-color:color-mix(in oklab,var(--wb-accent) 55%,var(--wb-line));background:color-mix(in oklab,var(--wb-accent) 14%,transparent);color:var(--wb-accent);font-weight:600}",
      ".wbtc-chip .n{font-size:11px;opacity:.72;font-variant-numeric:tabular-nums}",
      ".wbtc-chip.is-preset{height:26px;padding:0 10px;font-size:12px}",
      ".wbtc-more{display:inline-flex;align-items:center;gap:3px;flex:none;height:26px;padding:0 8px;border-radius:999px;border:1px dashed var(--wb-line);background:transparent;color:var(--wb-muted);font-size:11.5px;cursor:pointer}",
      // ── 列表：唯一滚动层 ─────────────────────────────────────────────────────────
      ".wbtc-list{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:8px 12px 12px;display:flex;flex-direction:column;gap:8px;-webkit-overflow-scrolling:touch}",
      ".wbtc-list.is-empty{justify-content:center;align-items:center;padding-bottom:32px}",
      ".wbtc-empty{display:flex;flex-direction:column;align-items:center;gap:10px;color:var(--wb-muted);font-size:13px;text-align:center;padding:24px 12px}",
      ".wbtc-note{padding:10px 12px;border-radius:9px;border:1px solid color-mix(in oklab,var(--wb-danger) 40%,var(--wb-line));background:color-mix(in oklab,var(--wb-danger) 8%,transparent);color:var(--wb-danger);font-size:12.5px}",
      // ── 卡片：卡内不留操作按钮，长按出菜单 ───────────────────────────────────────
      ".wbtc-card{display:flex;align-items:flex-start;gap:8px;cursor:pointer;border:1px solid var(--wb-line);border-radius:10px;background:var(--wb-card);padding:10px}",
      ".wbtc-card:hover{border-color:var(--wb-border)}",
      ".wbtc-card:focus-visible{outline:2px solid color-mix(in oklab,var(--wb-accent) 55%,transparent);outline-offset:1px}",
      ".wbtc-card[aria-selected=true]{border-color:color-mix(in oklab,var(--wb-accent) 60%,var(--wb-line));background:color-mix(in oklab,var(--wb-accent) 8%,var(--wb-card))}",
      ".wbtc-card-inner{display:flex;align-items:flex-start;gap:8px;flex:1;min-width:0}",
      ".wbtc-card-body{display:flex;flex-direction:column;gap:5px;flex:1;min-width:0}",
      ".wbtc-card-top{display:flex;align-items:center;gap:6px;min-width:0}",
      ".wbtc-card-title{flex:1;min-width:0;font-size:14px;font-weight:600;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}",
      ".wbtc-card-tags{display:flex;flex-wrap:wrap;gap:4px;min-width:0}",
      // 目标日期左、难度与发布时间右：一行装完，日期写「还剩 N 天」而不是倒计时秒数。
      ".wbtc-card-foot{display:flex;align-items:baseline;flex-wrap:wrap;gap:2px 8px;font-size:11px;color:var(--wb-muted);min-width:0}",
      ".wbtc-card-due{flex:none;font-variant-numeric:tabular-nums;white-space:nowrap}",
      ".wbtc-card-due.is-over{color:var(--wb-danger)}",
      ".wbtc-card-right{margin-left:auto;display:flex;align-items:center;gap:8px;min-width:0;overflow:hidden}",
      ".wbtc-card-stars{flex:none;letter-spacing:-1px}",
      // 发布日期不许被压成半截数字（320 宽时最容易发生）：给右侧组撑住，必要时整体换行。
      ".wbtc-card-pub{flex:none;font-variant-numeric:tabular-nums;white-space:nowrap}",
      ".wbtc-card-right{flex:none;margin-left:auto;display:inline-flex;align-items:center;gap:8px}",
      ".wbtc-card-ws{max-width:9em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbtc-card-go{flex:none;display:flex;align-items:center;color:var(--wb-muted);padding-top:2px}",
      ".wbtc-check{flex:none;width:20px;height:20px;margin-top:2px;accent-color:var(--wb-accent)}",
      // ── 底条内部件 ───────────────────────────────────────────────────────────────
      ".wbtc-pager{display:flex;align-items:center;gap:2px;flex:0 0 auto;min-width:0}",
      ".wbtc-pager .wbtc-icon{width:32px;height:32px}",
      ".wbtc-primary-label{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      // 320 宽时主按钮只剩约 32px 内容宽，标签必须能截断而不是撑破底条
      ".wbtc-pageno{min-width:0;flex:0 1 auto;padding:0 2px;text-align:center;font-size:12px;color:var(--wb-muted);font-variant-numeric:tabular-nums;white-space:nowrap}",
      ".wbtc-perpage{flex:none;height:32px;border-radius:8px;border:1px solid var(--wb-line);background:var(--wb-card);color:var(--wb-text,currentColor);font:inherit;font-size:12px;padding:0 4px}",
      ".wbtc-primary{display:inline-flex;align-items:center;justify-content:center;gap:4px;flex:1 1 auto;min-width:76px;padding:0 6px;height:40px;border-radius:10px;border:1px solid var(--wb-accent);background:var(--wb-accent);color:var(--wb-on-accent,var(--dsw-alias-label-primary-inverted,#fff));font:inherit;font-size:14px;font-weight:600;cursor:pointer}",
      ".wbtc-primary:disabled{opacity:.5;cursor:default}",
      ".wbtc-primary:focus-visible{outline:2px solid color-mix(in oklab,var(--wb-accent) 55%,transparent);outline-offset:2px}",
      ".wbtc-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:40px;padding:0 12px;border-radius:10px;border:1px solid var(--wb-line);background:var(--wb-card);color:var(--wb-text,currentColor);font:inherit;font-size:13.5px;cursor:pointer;flex:none}",
      ".wbtc-btn:hover{border-color:var(--wb-border)}",
      ".wbtc-btn:disabled{opacity:.5;cursor:default}",
      ".wbtc-btn.is-danger{color:var(--wb-danger);border-color:color-mix(in oklab,var(--wb-danger) 45%,var(--wb-line))}",
      // ── 详情屏：整页滚动，顶栏与底条固定 ─────────────────────────────────────────
      ".wbtc-detail .wbt-ops{display:none}",
      // 详情屏的操作搬到底条（拇指区），正文里不再挂第二份入口
      ".wbtc-detail{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:12px 12px 16px;display:flex;flex-direction:column;gap:12px}",
      ".wbtc-detail-top{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:12px;color:var(--wb-muted)}",
      ".wbtc-detail-title{font-size:18px;font-weight:650;line-height:1.35;word-break:break-word}",
      ".wbtc-detail-facts{display:flex;flex-direction:column;gap:4px;font-size:12.5px;color:var(--wb-muted)}",
      ".wbtc-detail-facts .wbt-path{margin:0}",
      ".wbtc-detail-id{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11.5px;color:var(--wb-muted);word-break:break-all;border:0;background:transparent;padding:0;text-align:left;cursor:copy}",
      // ── 长按菜单与筛选/目录面板内部 ──────────────────────────────────────────────
      ".wbtc-actions{display:flex;flex-direction:column;gap:8px;padding:4px 0 calc(8px + var(--wb-safe-bottom,0px))}",
      ".wbtc-actions .wbtc-btn{justify-content:flex-start;width:100%}",
      // 面板内容自己管滚动：目录树占满剩余高度、底部「新建组/新建表/管理模式」钉在面板底，
      // 否则树短的时候按钮会浮在半空、留下一大片空白。
      ".wbtc-sheet{display:flex;flex-direction:column;gap:8px;flex:1;min-height:0;overflow:auto;padding:2px 0 8px}",
      ".wbtc-sheet>.wbtc-tree-search,.wbtc-sheet>.wbtc-tree,.wbtc-sheet>.wbtc-tree-adds{flex:none}",
      ".wbtc-sheet.is-catalog{overflow:hidden}",
      ".wbtc-sheet.is-catalog>.wbtc-tree{flex:1 1 auto;min-height:0;overflow:auto;border-bottom:1px solid var(--wb-line)}",
      ".wbtc-sheet .wbt-filter-panel{width:100%;max-height:none;flex:none;border:0;padding:0}",
      ".wbtc-sheet .wbt-filter-toggle{display:none}",
      // 目录面板的窄屏树：一行一个 44px 高的触屏目标，展开箭头在左、名字在中间可点、
      // 条数在右、当前项用一个圆点而不是整行高亮（高亮在深色下会盖掉目录名）。
      ".wbtc-tree{display:flex;flex-direction:column;gap:2px;padding:2px 0}",
      ".wbtc-node{display:flex;align-items:center;gap:4px;min-height:44px;border-radius:8px}",
      ".wbtc-node.is-current{background:var(--wb-surface)}",
      ".wbtc-node-chev{flex:none;width:26px;height:32px;display:inline-flex;align-items:center;justify-content:center;border:0;background:none;color:var(--wb-muted);padding:0}",
      ".wbtc-node-main{flex:1;display:flex;align-items:center;gap:8px;min-width:0;min-height:44px;border:0;background:none;color:var(--wb-text);font:inherit;text-align:left;padding:0 4px;cursor:pointer}",
      ".wbtc-node-main .wbtc-node-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbtc-node-count{flex:none;color:var(--wb-muted);font-size:12px;font-variant-numeric:tabular-nums}",
      ".wbtc-node-dot{flex:none;width:8px;height:8px;border-radius:50%;background:var(--wb-accent);margin-right:6px}",
      // 折叠的日期分组比常驻分组矮一档，标题字重也收一点，避免整页看起来全是标题。
      ".wbtc-sheet .wb-disc.wbt-filter-fold{border-bottom:1px solid var(--wb-line);padding:2px 0}",
      ".wbtc-sheet .wb-disc.wbt-filter-fold+ .wb-disc.wbt-filter-fold{border-top:0}",
      ".wbtc-sheet-foot{flex:none;padding:8px 0 0;border-top:1px solid var(--wb-line);display:flex;gap:8px;align-items:center}",
      ".wbtc-sheet-foot .wbtc-primary{flex:1}",
      ".wbtc-tree-search{display:flex;gap:6px;flex:none}",
      ".wbtc-tree-adds{display:flex;gap:6px;flex-wrap:wrap;flex:none;padding-top:8px;border-top:1px solid var(--wb-line)}",
      ".wbtc-tree-adds:first-of-type{border-top:0}",
      ".wbtc-crumb-bar{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--wb-muted)}"
    ].join("\n");
  }
});

// packages/addons/lib/filter-checklist-styles.cjs
var require_filter_checklist_styles = __commonJS({
  "packages/addons/lib/filter-checklist-styles.cjs"(exports2, module2) {
    "use strict";
    module2.exports = [
      ".wbck{display:flex;flex-direction:column;min-width:0}",
      ".wbck-search{padding:0 0 6px}",
      ".wbck-input{width:100%;box-sizing:border-box;font:inherit;font-size:12.5px;padding:6px 9px;border:1px solid var(--wb-border);border-radius:8px;background:var(--wb-surface);color:inherit}",
      ".wbck-input:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
      ".wbck-input:disabled{opacity:.6;cursor:not-allowed}",
      ".wbck-head{display:flex;align-items:center;gap:6px;font-size:11.5px;color:var(--wb-muted);padding:2px 4px 7px}",
      ".wbck-grow{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbck-sel{flex:none;color:var(--wb-accent)}",
      ".wbck-clear{appearance:none;flex:none;border:0;background:transparent;color:inherit;border-radius:4px;margin:0;padding:3px 5px;font:inherit;font-size:11.5px;line-height:1;cursor:pointer;opacity:.75}",
      ".wbck-clear:hover:enabled{opacity:1;background:color-mix(in srgb, currentColor 8%, transparent)}",
      ".wbck-clear:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
      ".wbck-clear:disabled{opacity:.4;cursor:not-allowed}",
      // 「全选」与「清空」同一外形：两者都是头部的小号文字按钮，只靠位置区分。
      ".wbck-all{appearance:none;flex:none;border:0;background:transparent;color:inherit;border-radius:4px;margin:0;padding:3px 5px;font:inherit;font-size:11.5px;line-height:1;cursor:pointer;opacity:.75}",
      ".wbck-all:hover:enabled{opacity:1;background:color-mix(in srgb, currentColor 8%, transparent)}",
      ".wbck-all:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
      ".wbck-all:disabled{opacity:.4;cursor:not-allowed}",
      ".wbck-list{max-height:220px;overflow:auto;overscroll-behavior:contain;border:1px solid var(--wb-border);border-radius:10px;padding:2px}",
      ".wbck-opt{display:flex;align-items:center;gap:7px;padding:6px;border-radius:6px;font-size:12.5px;cursor:pointer}",
      ".wbck-opt:hover{background:color-mix(in srgb, currentColor 7%, transparent)}",
      ".wbck-opt.is-on{background:color-mix(in srgb, var(--wb-accent) 10%, transparent)}",
      ".wbck-opt input{margin:0;flex:none;accent-color:var(--wb-accent)}",
      // 单选变体用 button 渲染（role="radio"），这里把浏览器默认按钮样式清掉，视觉与多选行一致。
      '.wbck-opt[role="radio"]{appearance:none;width:100%;box-sizing:border-box;border:0;background:transparent;color:inherit;font:inherit;text-align:left}',
      '.wbck-opt[role="radio"]:disabled{opacity:.55;cursor:not-allowed}',
      '.wbck-opt[role="radio"]:focus-visible{outline:2px solid var(--wb-accent);outline-offset:-2px}',
      ".wbck-dot{flex:none;width:8px;height:8px;border-radius:50%;box-shadow:inset 0 0 0 1px color-mix(in srgb, currentColor 18%, transparent)}",
      ".wbck-nm{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbck-meta{margin-left:auto;flex:none;font-size:11.5px;color:var(--wb-muted)}",
      ".wbck-note{font-size:12px;color:var(--wb-muted);padding:8px 6px}",
      ".wbck-more{font-size:11px;color:var(--wb-muted);text-align:center;padding:6px 0 2px;opacity:.8}",
      ":where([data-wb-lt760]) .wbck-list{max-height:200px}"
    ];
  }
});

// packages/addons/lib/switch.cjs
var require_switch = __commonJS({
  "packages/addons/lib/switch.cjs"(exports2, module2) {
    "use strict";
    var SWITCH_STYLES = [
      ".wbctl-switch{display:inline-flex;align-items:center;gap:7px;white-space:nowrap;min-height:24px;padding:2px;border:0;background:transparent;font:inherit;font-size:12px;color:var(--wb-muted);cursor:pointer;user-select:none;border-radius:999px}",
      ".wbctl-switch-track{position:relative;display:inline-flex;align-items:center;box-sizing:border-box;width:34px;height:20px;padding:2px;border-radius:999px;background:color-mix(in oklab,currentColor 22%,transparent);transition:background .16s ease;flex:none}",
      ".wbctl-switch-knob{display:block;width:16px;height:16px;border-radius:50%;background:var(--wb-card);box-shadow:0 1px 2px rgba(0,0,0,.25);transition:transform .16s ease}",
      ".wbctl-switch[aria-checked=true]{color:var(--wb-accent)}",
      ".wbctl-switch[aria-checked=true] .wbctl-switch-track{background:var(--wb-accent)}",
      ".wbctl-switch[aria-checked=true] .wbctl-switch-knob{transform:translateX(14px)}",
      ".wbctl-switch:hover:not(:disabled) .wbctl-switch-track{outline:1px solid var(--wb-accent)}",
      ".wbctl-switch:focus-visible{outline:2px solid var(--wb-accent);outline-offset:2px}",
      ".wbctl-switch:disabled{opacity:.45;cursor:not-allowed}",
      ".wbctl-switch-text{white-space:nowrap}",
      "@media (prefers-reduced-motion:reduce){.wbctl-switch-track,.wbctl-switch-knob{transition:none}}"
    ];
    function Switch(props) {
      var h = props.h;
      var on = props.checked === true || props.checked === "true";
      var disabled = !!props.disabled;
      var text = props.label;
      if (props.showState) text = on ? props.onText || "\u5F00" : props.offText || "\u5173";
      return h(
        "button",
        {
          type: "button",
          role: "switch",
          "aria-checked": on ? "true" : "false",
          className: "wbctl-switch" + (props.className ? " " + props.className : ""),
          disabled,
          title: props.title,
          "aria-label": text ? void 0 : props.ariaLabel,
          onClick: function(e) {
            e.preventDefault();
            if (disabled) return;
            if (typeof props.onChange === "function") props.onChange(!on);
          }
        },
        h(
          "span",
          { className: "wbctl-switch-track", "aria-hidden": "true" },
          h("span", { className: "wbctl-switch-knob" })
        ),
        text ? h("span", { className: "wbctl-switch-text" }, text) : null
      );
    }
    module2.exports = { Switch, styles: SWITCH_STYLES };
  }
});

// packages/addons/lib/icon-toggle.cjs
var require_icon_toggle = __commonJS({
  "packages/addons/lib/icon-toggle.cjs"(exports2, module2) {
    "use strict";
    var ICON_TOGGLE_STYLES = [
      ".wbctl-icon-toggle{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;width:26px;height:26px;padding:0;border:1px solid transparent;border-radius:7px;background:transparent;color:var(--wb-muted);font:inherit;line-height:1;cursor:pointer;flex:none;opacity:.72;transition:background .12s ease,color .12s ease,border-color .12s ease,opacity .12s ease}",
      ".wbctl-icon-toggle:hover:not(:disabled){opacity:1;background:color-mix(in oklab,var(--wb-accent) 12%,transparent);color:var(--wb-accent)}",
      ".wbctl-icon-toggle[aria-pressed=true]{opacity:1;background:color-mix(in oklab,var(--wb-accent) 18%,transparent);border-color:color-mix(in oklab,var(--wb-accent) 46%,transparent);color:var(--wb-accent)}",
      ".wbctl-icon-toggle[aria-pressed=true]:hover:not(:disabled){background:color-mix(in oklab,var(--wb-accent) 24%,transparent)}",
      ".wbctl-icon-toggle:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
      ".wbctl-icon-toggle:disabled{opacity:.4;cursor:not-allowed}",
      "@media (prefers-reduced-motion:reduce){.wbctl-icon-toggle{transition:none}}"
    ];
    function pickIcon(props) {
      if (props.icon) return props.icon;
      if (typeof props.Icon === "function" && props.name) {
        return props.h(props.Icon, { name: props.name, size: props.iconSize || 14 });
      }
      return null;
    }
    function IconToggle(props) {
      var h = props.h;
      var on = props.on === true || props.on === "true";
      var disabled = !!props.disabled;
      var label = props.label || props.title || "";
      return h(
        "button",
        {
          type: "button",
          role: "button",
          "aria-pressed": on ? "true" : "false",
          className: "wbctl-icon-toggle" + (props.className ? " " + props.className : ""),
          disabled,
          title: props.title || label || void 0,
          "aria-label": label || void 0,
          onClick: function(e) {
            e.preventDefault();
            if (disabled) return;
            if (typeof props.onClick === "function") props.onClick(!on);
          }
        },
        pickIcon(props)
      );
    }
    module2.exports = { IconToggle, styles: ICON_TOGGLE_STYLES };
  }
});

// packages/addons/lib/number-field.cjs
var require_number_field = __commonJS({
  "packages/addons/lib/number-field.cjs"(exports2, module2) {
    "use strict";
    var React = require("react");
    var NUM = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/;
    var TEXT = {
      zh: {
        required: "\u8BF7\u586B\u5199\u6570\u5B57",
        invalid: "\u8BF7\u8F93\u5165\u6570\u5B57",
        integer: "\u9700\u8981\u662F\u6574\u6570",
        min: "\u4E0D\u80FD\u5C0F\u4E8E {min}",
        max: "\u4E0D\u80FD\u5927\u4E8E {max}",
        range: "\u9700\u8981\u5728 {min}\u2013{max} \u4E4B\u95F4",
        step: "\u9700\u8981\u662F {step} \u7684\u500D\u6570",
        unit: "\u5355\u4F4D"
      },
      en: {
        required: "Please enter a number",
        invalid: "Please enter a number",
        integer: "Must be a whole number",
        min: "Must be at least {min}",
        max: "Must be at most {max}",
        range: "Must be between {min} and {max}",
        step: "Must be a multiple of {step}",
        unit: "unit"
      }
    };
    function messages(lang) {
      return lang === "en" ? TEXT.en : TEXT.zh;
    }
    function fill(text, vars) {
      return String(text).replace(/\{(\w+)\}/g, function(m, key) {
        return vars && vars[key] !== void 0 ? String(vars[key]) : m;
      });
    }
    function validateNumber(raw, opts) {
      var o = opts || {};
      var M = messages(o.lang);
      var text = raw === null || raw === void 0 ? "" : String(raw).trim();
      if (text === "") {
        return o.allowEmpty ? { ok: true, value: null, error: "" } : { ok: false, value: null, error: M.required };
      }
      if (!NUM.test(text)) return { ok: false, value: null, error: M.invalid };
      var n = Number(text);
      if (!isFinite(n)) return { ok: false, value: null, error: M.invalid };
      if (o.integer && Math.round(n) !== n) return { ok: false, value: null, error: M.integer };
      var hasMin = o.min !== void 0 && o.min !== null && o.min !== "";
      var hasMax = o.max !== void 0 && o.max !== null && o.max !== "";
      if (hasMin && hasMax && n >= o.min && n <= o.max) {
      } else if (hasMin && hasMax) {
        return { ok: false, value: null, error: fill(M.range, { min: o.min, max: o.max }) };
      } else if (hasMin && n < o.min) {
        return { ok: false, value: null, error: fill(M.min, { min: o.min }) };
      } else if (hasMax && n > o.max) {
        return { ok: false, value: null, error: fill(M.max, { max: o.max }) };
      }
      if (o.step && Number(o.step) > 0) {
        var q = n / Number(o.step);
        if (Math.abs(q - Math.round(q)) > 1e-9) {
          return { ok: false, value: null, error: fill(M.step, { step: o.step }) };
        }
      }
      return { ok: true, value: n, error: "" };
    }
    function rangeHint(opts, lang) {
      var o = opts || {};
      var M = messages(lang);
      var en = lang === "en";
      var hasMin = o.min !== void 0 && o.min !== null && o.min !== "";
      var hasMax = o.max !== void 0 && o.max !== null && o.max !== "";
      var parts = [];
      if (hasMin && hasMax) parts.push(String(o.min) + "\u2013" + String(o.max));
      else if (hasMin) parts.push((en ? "\u2265 " : "\u2265 ") + String(o.min));
      else if (hasMax) parts.push((en ? "\u2264 " : "\u2264 ") + String(o.max));
      if (o.integer) parts.push(en ? "whole numbers" : "\u6574\u6570");
      else if (o.step && Number(o.step) > 0) parts.push((en ? "step " : "\u6B65\u957F ") + String(o.step));
      return parts.join(en ? ", " : "\uFF0C");
    }
    function NumberField(props) {
      var h = props.h || React.createElement;
      var lang = props.lang;
      var M = messages(lang);
      var text = props.value === null || props.value === void 0 ? "" : String(props.value);
      var draftS = React.useState(text);
      var draft = draftS[0];
      var setDraft = draftS[1];
      var focusS = React.useState(false);
      var focused = focusS[0];
      var setFocused = focusS[1];
      var errS = React.useState("");
      var err = errS[0];
      var setErr = errS[1];
      var lastRef = React.useRef(text);
      var skipBlurRef = React.useRef(false);
      React.useEffect(
        function() {
          if (focused) return;
          if (lastRef.current === text) return;
          lastRef.current = text;
          setDraft(text);
          setErr("");
        },
        [text, focused]
      );
      function commit(raw) {
        var r = validateNumber(raw, props);
        if (!r.ok) {
          setErr(r.error);
          if (typeof props.onValidChange === "function") props.onValidChange(false, r.error);
          return false;
        }
        setErr("");
        if (typeof props.onValidChange === "function") props.onValidChange(true, "");
        var cur = props.value === null || props.value === void 0 ? null : Number(props.value);
        if (r.value !== cur) {
          lastRef.current = r.value === null ? "" : String(r.value);
          if (typeof props.onCommit === "function") props.onCommit(r.value);
        }
        return true;
      }
      var hint = props.hint !== void 0 ? props.hint : rangeHint(props, lang);
      var shown = props.hint === false ? "" : hint;
      return h(
        "span",
        { className: "wbctl-num" + (props.wide ? " is-wide" : "") + (props.className ? " " + props.className : "") },
        h(
          "span",
          { className: "wbctl-num-box" },
          h("input", {
            className: "wbctl-num-input" + (err ? " is-invalid" : ""),
            type: "text",
            inputMode: props.integer || Number(props.step) === 1 ? "numeric" : "decimal",
            value: draft,
            disabled: !!props.disabled,
            placeholder: props.placeholder,
            title: props.title,
            "aria-label": props.ariaLabel,
            "aria-invalid": err ? "true" : void 0,
            onFocus: function() {
              setFocused(true);
            },
            onChange: function(e) {
              setDraft(e.target.value);
              if (err) setErr("");
              if (typeof props.onDraft === "function") props.onDraft(e.target.value);
            },
            onBlur: function() {
              setFocused(false);
              if (skipBlurRef.current) {
                skipBlurRef.current = false;
                return;
              }
              commit(draft);
            },
            onKeyDown: function(e) {
              if (e.key === "Enter") {
                e.preventDefault();
                if (e.target && e.target.blur) e.target.blur();
              } else if (e.key === "Escape") {
                e.preventDefault();
                skipBlurRef.current = true;
                setDraft(text);
                setErr("");
                if (e.target && e.target.blur) e.target.blur();
              }
            }
          }),
          props.unit ? h("span", { className: "wbctl-num-unit" }, props.unit) : null
        ),
        err ? h("span", { className: "wbctl-num-err", role: "alert" }, err) : shown ? h("span", { className: "wbctl-num-hint" }, shown) : null
      );
    }
    var NUMBER_STYLES = [
      ".wbctl-num{display:inline-flex;flex-direction:column;gap:3px;min-width:0;max-width:100%}",
      ".wbctl-num.is-wide{display:flex;width:100%}",
      ".wbctl-num-box{display:inline-flex;align-items:center;gap:6px;min-width:0}",
      ".wbctl-num-input{box-sizing:border-box;width:96px;min-width:0;padding:6px 9px;border:1px solid var(--wb-line,rgba(127,127,127,.35));border-radius:6px;background:var(--wb-surface,var(--wb-card,transparent));color:inherit;font:inherit;font-size:13px;font-variant-numeric:tabular-nums;transition:border-color .14s ease,outline-color .14s ease}",
      ".wbctl-num-input:hover:not(:disabled){border-color:var(--wb-border,var(--wb-line))}",
      ".wbctl-num-input:focus-visible{outline:2px solid color-mix(in oklab,var(--wb-accent) 55%,transparent);outline-offset:1px;border-color:var(--wb-accent)}",
      ".wbctl-num-input.is-invalid{border-color:var(--wb-danger)}",
      ".wbctl-num-input.is-invalid:focus-visible{outline-color:color-mix(in oklab,var(--wb-danger) 55%,transparent)}",
      ".wbctl-num-input:disabled{opacity:.5;cursor:not-allowed}",
      ".wbctl-num-unit{color:var(--wb-muted,inherit);font-size:12px;white-space:nowrap}",
      ".wbctl-num-hint{color:var(--wb-muted,inherit);font-size:11px;line-height:1.4}",
      ".wbctl-num-err{color:var(--wb-danger);font-size:11px;line-height:1.4}",
      "@media (prefers-reduced-motion:reduce){.wbctl-num-input{transition:none}}"
    ];
    module2.exports = {
      NumberField,
      validateNumber,
      rangeHint,
      messages,
      styles: NUMBER_STYLES
    };
  }
});

// packages/addons/lib/stepper.cjs
var require_stepper = __commonJS({
  "packages/addons/lib/stepper.cjs"(exports2, module2) {
    "use strict";
    function stepState(index, current, maxVisited) {
      if (index === current) return "current";
      if (index < current) return "done";
      if (index <= maxVisited) return "visited";
      return "todo";
    }
    function Steps(props) {
      var h = props.h;
      var steps = props.steps || [];
      var current = props.current || 0;
      var maxVisited = props.maxVisited === void 0 ? current : props.maxVisited;
      var invalid = props.invalid || {};
      var disabled = !!props.disabled;
      var label = props.label || "\u6B65\u9AA4";
      return h(
        "nav",
        { className: "wbctl-steps" + (props.className ? " " + props.className : ""), "aria-label": label },
        h(
          "ol",
          { className: "wbctl-step-list" },
          steps.map(function(step, index) {
            var state = stepState(index, current, maxVisited);
            var canJump = !disabled && typeof props.onJump === "function" && state !== "current" && state !== "todo";
            var isInvalid = !!invalid[index] || !!invalid[step.key];
            return h(
              "li",
              { key: step.key || index, className: "wbctl-step-item" },
              h(
                "button",
                {
                  type: "button",
                  className: "wbctl-step",
                  "data-state": state,
                  "data-invalid": isInvalid ? "true" : null,
                  "aria-current": state === "current" ? "step" : void 0,
                  "aria-label": index + 1 + " \xB7 " + step.label + (state === "done" ? "\uFF08\u5DF2\u5B8C\u6210\uFF09" : ""),
                  disabled: disabled || state === "todo",
                  title: step.hint || "",
                  onClick: function() {
                    if (canJump) props.onJump(index);
                  }
                },
                h("span", { className: "wbctl-step-index", "aria-hidden": "true" }, state === "done" ? "\u2713" : String(index + 1)),
                h("span", { className: "wbctl-step-label" }, step.label),
                step.hint ? h("span", { className: "wbctl-step-hint" }, step.hint) : null,
                step.optional ? h("span", { className: "wbctl-step-opt" }, "\u53EF\u9009") : null
              )
            );
          })
        )
      );
    }
    var STYLES = [
      ".wbctl-steps{display:block;min-width:0}",
      ".wbctl-step-list{display:flex;align-items:stretch;gap:6px;list-style:none;margin:0 0 14px;padding:0;min-width:0}",
      ".wbctl-step-item{display:flex;flex:1 1 0;min-width:0}",
      ".wbctl-step{display:flex;align-items:center;gap:7px;flex:1 1 auto;min-width:0;padding:7px 9px;border:1px solid var(--wb-line,var(--wb-border));border-radius:10px;background:transparent;color:var(--wb-muted,inherit);font:inherit;font-size:12px;line-height:1.35;text-align:left;cursor:default;transition:background .14s ease,border-color .14s ease,color .14s ease}",
      ".wbctl-step[data-state=done],.wbctl-step[data-state=visited]{color:inherit;cursor:pointer}",
      ".wbctl-step[data-state=done]{border-color:color-mix(in oklab,var(--wb-ok,var(--wb-accent)) 36%,var(--wb-border))}",
      ".wbctl-step[data-state=current]{border-color:color-mix(in oklab,var(--wb-accent) 58%,var(--wb-border));background:color-mix(in oklab,var(--wb-accent) 8%,transparent);color:inherit;font-weight:600}",
      ".wbctl-step[data-state=visited]:hover,.wbctl-step[data-state=done]:hover{background:color-mix(in oklab,currentColor 7%,transparent)}",
      ".wbctl-step[data-invalid=true]{border-color:var(--wb-danger)}",
      ".wbctl-step:focus-visible{outline:2px solid var(--wb-accent);outline-offset:2px}",
      ".wbctl-step:disabled{cursor:default;opacity:.72}",
      ".wbctl-step-index{display:inline-flex;align-items:center;justify-content:center;flex:none;width:20px;height:20px;border-radius:50%;font-size:11px;font-variant-numeric:tabular-nums;background:color-mix(in oklab,currentColor 15%,transparent)}",
      ".wbctl-step[data-state=current] .wbctl-step-index{background:var(--wb-accent);color:var(--wb-on-accent)}",
      ".wbctl-step[data-state=done] .wbctl-step-index{background:color-mix(in oklab,var(--wb-ok,var(--wb-accent)) 20%,transparent);color:var(--wb-ok,var(--wb-accent))}",
      // 标题优先可读：label 不收缩、不省略，宽度不够时让 hint 先让位（截断或整体隐藏），
      // 不再出现「关联凭…」这种把步骤标题截掉的结果。
      ".wbctl-step-label{flex:0 0 auto;min-width:0;white-space:nowrap}",
      ".wbctl-step-hint{flex:1 1 0;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px;font-weight:400;opacity:.62}",
      ".wbctl-step-opt{flex:none;font-size:10px;font-weight:400;opacity:.55}",
      // 窄屏先藏提示，标题仍占满整行；再窄就把标题折行，宁可变高也不截字。
      ":where([data-wb-lt760]) .wbctl-step-list{flex-wrap:wrap}:where([data-wb-lt760]) .wbctl-step{padding:6px 7px;font-size:11.5px}:where([data-wb-lt760]) .wbctl-step-hint, :where([data-wb-lt760]) .wbctl-step-opt{display:none}:where([data-wb-lt760]) .wbctl-step-index{width:18px;height:18px;font-size:10px}",
      ":where([data-wb-lt520]) .wbctl-step-list{gap:4px}:where([data-wb-lt520]) .wbctl-step-label{white-space:normal;overflow-wrap:anywhere}:where([data-wb-lt520]) .wbctl-step{gap:5px}",
      "@media (prefers-reduced-motion:reduce){.wbctl-step{transition:none}}"
    ];
    module2.exports = { Steps, stepState, styles: STYLES };
  }
});

// packages/addons/lib/staged-dialog.cjs
var require_staged_dialog = __commonJS({
  "packages/addons/lib/staged-dialog.cjs"(exports2, module2) {
    "use strict";
    var defaultReact = require("react");
    var overlayFactory = require_overlay();
    var stepper = require_stepper();
    function validateStep(step) {
      if (!step || typeof step.validate !== "function") return "";
      var message = step.validate();
      return message ? String(message) : "";
    }
    function firstFailing(steps) {
      var list = steps || [];
      for (var i = 0; i < list.length; i += 1) {
        var message = validateStep(list[i]);
        if (message) return { index: i, key: list[i] && list[i].key, message };
      }
      return null;
    }
    var ENTER_OWN_SELECTOR = [
      "[data-role=checklist]",
      "[data-role=datepicker]",
      "[role=combobox]",
      "[role=listbox]",
      "[role=menu]",
      "[aria-haspopup]",
      ".wbctl-step"
    ].join(",");
    var INPUT_TYPES_OWN_ENTER = [
      "checkbox",
      "radio",
      "file",
      "range",
      "color",
      "button",
      "submit",
      "reset",
      "search"
    ];
    function isEnterTarget(target) {
      if (!target || typeof target.tagName !== "string") return false;
      if (target.isContentEditable) return false;
      if (target.tagName.toUpperCase() !== "INPUT") return false;
      var type = String(target.type || "text").toLowerCase();
      if (INPUT_TYPES_OWN_ENTER.indexOf(type) >= 0) return false;
      if (target.disabled || target.readOnly) return false;
      if (typeof target.closest === "function" && target.closest(ENTER_OWN_SELECTOR)) return false;
      return true;
    }
    var STEP_FIELD_SELECTOR = [
      "input:not([type=hidden]):not([disabled]):not([readonly])",
      "textarea:not([disabled]):not([readonly])",
      "select:not([disabled])",
      "[contenteditable=true]"
    ].join(",");
    function createStagedDialog(options) {
      var opts = options || {};
      var React = opts.React || defaultReact;
      var h = React.createElement;
      var dialogClass = ((opts.dialogClass || "") + " wbctl-dialog").trim();
      var maskClass = ((opts.maskClass || "") + " wbctl-mask").trim();
      var Overlay = overlayFactory(
        Object.assign({}, opts, {
          React,
          dialogClass,
          maskClass,
          // 首焦点由外壳送进对话框，字段由 focusStep 负责，避免打开瞬间落进第一个输入框。
          autoFocusDialog: opts.autoFocusDialog !== false
        })
      );
      function StagedDialog(props) {
        var R = props.React || React;
        var steps = props.steps || [];
        var count = steps.length;
        var busy = !!props.submitting || !!props.busy;
        var indexState = R.useState(props.initialStep || 0);
        var rawIndex = indexState[0];
        var setIndex = indexState[1];
        var index = count === 0 ? 0 : Math.min(Math.max(rawIndex, 0), count - 1);
        var visitedState = R.useState(props.initialStep || 0);
        var maxVisited = count === 0 ? 0 : Math.min(Math.max(visitedState[0], index), count - 1);
        var setMaxVisited = visitedState[1];
        var errorState = R.useState("");
        var stepError = errorState[0];
        var setStepError = errorState[1];
        var invalidState = R.useState({});
        var invalid = invalidState[0];
        var setInvalid = invalidState[1];
        var bodyRef = R.useRef(null);
        var mounted = R.useRef(true);
        function runValidate(step) {
          return validateStep(step);
        }
        function markInvalid(i, bad) {
          setInvalid(function(prev) {
            var next2 = Object.assign({}, prev);
            if (bad) next2[i] = true;
            else delete next2[i];
            return next2;
          });
        }
        function focusBody() {
          var el = bodyRef.current;
          if (el && typeof el.focus === "function") el.focus();
        }
        function focusFirstField() {
          var el = bodyRef.current;
          if (!el || typeof el.querySelector !== "function") {
            focusBody();
            return;
          }
          var field = el.querySelector(STEP_FIELD_SELECTOR);
          if (field && typeof field.focus === "function") field.focus();
          else focusBody();
        }
        var firstStep = R.useRef(true);
        R.useEffect(
          function() {
            if (!mounted.current) return;
            if (firstStep.current) {
              firstStep.current = false;
              focusBody();
              return;
            }
            focusFirstField();
          },
          [index]
        );
        R.useEffect(function() {
          mounted.current = true;
          return function() {
            mounted.current = false;
          };
        }, []);
        function goTo(i) {
          if (busy || i < 0 || i >= count) return;
          setIndex(i);
          if (i > maxVisited) setMaxVisited(i);
          setStepError("");
        }
        function fail(i, message) {
          markInvalid(i, true);
          goTo(i);
          setStepError(message);
          focusBody();
        }
        function next() {
          if (busy) return;
          var message = runValidate(steps[index]);
          if (message) {
            fail(index, message);
            return;
          }
          markInvalid(index, false);
          goTo(Math.min(index + 1, count - 1));
        }
        function back() {
          if (busy || index === 0) return;
          goTo(index - 1);
        }
        function jump(i) {
          if (busy || i > maxVisited) return;
          goTo(i);
        }
        function submit() {
          if (busy) return;
          var bad = firstFailing(steps);
          if (bad) {
            fail(bad.index, bad.message);
            return;
          }
          for (var i = 0; i < count; i++) markInvalid(i, false);
          setStepError("");
          if (typeof props.onSubmit === "function") props.onSubmit();
        }
        function cancel() {
          if (busy) return;
          if (typeof props.onClose === "function") props.onClose();
        }
        var current = steps[index];
        var isLast = index >= count - 1;
        var saveText = props.submitText || "\u4FDD\u5B58";
        var shownError = stepError || props.error || "";
        return h(
          Overlay,
          props,
          count > 1 ? h(stepper.Steps, {
            h,
            steps: steps.map(function(step) {
              return { key: step.key, label: step.label, hint: step.hint, optional: step.optional };
            }),
            current: index,
            maxVisited,
            onJump: jump,
            invalid,
            disabled: busy,
            label: props.stepsLabel || "\u521B\u5EFA\u6B65\u9AA4"
          }) : null,
          h(
            "div",
            {
              className: "wbctl-dialog-body" + (props.bodyClassName ? " " + props.bodyClassName : ""),
              ref: bodyRef,
              tabIndex: -1,
              // Enter 在当前步的单个输入框里等于「下一步 / 保存」：连续回车能一路走完表单。
              onKeyDown: function(e) {
                if (e.key !== "Enter") return;
                if (e.isComposing || e.keyCode === 229) return;
                if (e.shiftKey || e.altKey || e.ctrlKey || e.metaKey) return;
                if (busy || !isEnterTarget(e.target)) return;
                e.preventDefault();
                if (isLast) submit();
                else next();
              }
            },
            current ? current.render(h, props) : null
          ),
          props.footerExtra || null,
          shownError ? h("div", { className: "wbctl-dialog-err", role: "alert" }, shownError) : null,
          h(
            "div",
            { className: "wbctl-dialog-foot" },
            count > 1 ? h("span", { className: "wbctl-dialog-progress" }, index + 1 + " / " + count) : null,
            props.footerNote ? h("span", { className: "wbctl-dialog-note" }, props.footerNote) : null,
            h("span", { className: "wbctl-dialog-spacer" }),
            index > 0 ? h(
              "button",
              { type: "button", className: "wbctl-btn", onClick: back, disabled: busy },
              props.backText || "\u4E0A\u4E00\u6B65"
            ) : null,
            h("button", { type: "button", className: "wbctl-btn", onClick: cancel, disabled: busy }, props.cancelText || "\u53D6\u6D88"),
            h(
              "button",
              {
                type: "button",
                className: "wbctl-btn wbctl-btn-p",
                onClick: isLast ? submit : next,
                // submitDisabled 只作用于末步的保存：插件据此把「结构性不合法」（JSON 语法、无可选 action）
                // 提前反映成禁用态，避免用户点到保存才被弹回第一步。
                disabled: busy || isLast && !!props.submitDisabled
              },
              busy ? saveText + "\u4E2D\u2026" : isLast ? saveText : props.nextText || "\u4E0B\u4E00\u6B65"
            )
          )
        );
      }
      StagedDialog.displayName = opts.displayName || "StagedDialog";
      return StagedDialog;
    }
    var STYLES = [
      // 遮罩：比各插件原来的 45% 更深，并模糊背后内容——自定义主题把底色写成半透明时，
      // 背后的表格文字也不会透出来（用双类名压过插件自己的 .xxx-modal 单类规则，不依赖拼接顺序）。
      ".wbctl-mask.wbctl-mask{background:color-mix(in oklab,var(--wb-muted,var(--wb-border,currentColor)) 58%,transparent);backdrop-filter:blur(4px)}",
      // 弹窗底板：先铺主题的页面底色（一般是实色），再把可能带透明的卡片色叠上去，
      // 最后模糊背后内容；任何主题下弹窗本体都可读，不再依赖各插件自己写背景。
      ".wbctl-dialog.wbctl-dialog{background-color:var(--dsw-alias-bg-layer-1,var(--dsw-alias-bg-layer-2,var(--wb-card,transparent)));background-image:linear-gradient(var(--wb-card,transparent),var(--wb-card,transparent));backdrop-filter:blur(12px) saturate(1.04)}",
      // 宽表单：内容多时给足横向空间，窄屏留 16px 边距后铺满。
      ".wbctl-dialog{width:min(880px,calc(100vw - 32px));max-height:min(92vh,760px);display:flex;flex-direction:column;overflow:hidden}",
      ".wbctl-dialog-body{flex:1 1 auto;min-height:0;overflow:auto;overscroll-behavior:contain;padding:2px 2px 10px;outline:none}",
      ".wbctl-dialog-body:focus-visible{outline:none}",
      ".wbctl-dialog-foot{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding-top:10px;margin-top:10px;border-top:1px solid var(--wb-line,var(--wb-border))}",
      ".wbctl-dialog-progress{font-size:11.5px;color:var(--wb-muted,#666);font-variant-numeric:tabular-nums}",
      ".wbctl-dialog-note{font-size:11.5px;color:var(--wb-muted,#666);min-width:0}",
      ".wbctl-dialog-spacer{flex:1 1 auto}",
      ".wbctl-dialog-err{margin-top:8px;padding:7px 10px;border-radius:8px;border:1px solid color-mix(in oklab,var(--wb-danger,#d33) 45%,transparent);background:color-mix(in oklab,var(--wb-danger,#d33) 8%,transparent);color:var(--wb-danger,#d33);font-size:12px}",
      ".wbctl-btn{padding:6px 14px;border:1px solid var(--wb-border,#d0d5dd);border-radius:8px;background:var(--wb-card,#fff);color:inherit;font:inherit;font-size:12.5px;cursor:pointer}",
      ".wbctl-btn:hover:not(:disabled){background:color-mix(in oklab,currentColor 7%,transparent)}",
      ".wbctl-btn:focus-visible{outline:2px solid var(--wb-accent,#2563eb);outline-offset:2px}",
      ".wbctl-btn:disabled{opacity:.55;cursor:default}",
      ".wbctl-btn.wbctl-btn-p{background:var(--wb-accent,#2563eb);border-color:transparent;color:var(--wb-on-accent,#fff)}",
      ".wbctl-btn.wbctl-btn-p:hover:not(:disabled){background:color-mix(in oklab,var(--wb-accent,#2563eb) 88%,transparent)}",
      // 确认步：键值对清单，各插件共用，避免再各写一套只读摘要。
      ".wbctl-review{display:flex;flex-direction:column;border:1px solid var(--wb-line,var(--wb-border));border-radius:10px;overflow:hidden}",
      ".wbctl-review-row{display:grid;grid-template-columns:96px minmax(0,1fr);gap:10px;padding:8px 12px;font-size:12.5px;background:var(--wb-surface,transparent)}",
      ".wbctl-review-row+.wbctl-review-row{border-top:1px solid var(--wb-line,var(--wb-border))}",
      ".wbctl-review-k{color:var(--wb-muted,inherit);font-size:11.5px;line-height:1.6}",
      ".wbctl-review-v{min-width:0;word-break:break-word;line-height:1.6}",
      ".wbctl-note{margin:10px 0 0;font-size:11.5px;color:var(--wb-muted,inherit)}",
      // 两列字段布局：内容多的弹窗不再单列拉长，窄屏回落单列。
      ".wbctl-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 14px}",
      ".wbctl-form>.full{grid-column:1/-1}",
      ":where([data-wb-lt760]) .wbctl-dialog{width:calc(100vw - 16px);max-height:94vh}:where([data-wb-lt760]) .wbctl-form{grid-template-columns:1fr}:where([data-wb-lt760]) .wbctl-form>.full{grid-column:auto}",
      "@media (prefers-reduced-motion:reduce){.wbctl-btn{transition:none}}"
    ];
    module2.exports = {
      createStagedDialog,
      validateStep,
      firstFailing,
      isEnterTarget,
      enterOwnSelector: ENTER_OWN_SELECTOR,
      stepFieldSelector: STEP_FIELD_SELECTOR,
      styles: STYLES
    };
  }
});

// packages/addons/lib/disclosure-styles.cjs
var require_disclosure_styles = __commonJS({
  "packages/addons/lib/disclosure-styles.cjs"(exports2, module2) {
    "use strict";
    module2.exports = [
      ".wb-disc{min-width:0;border:0;padding:0;margin:0}",
      // 原生 details/summary 保留键盘与无障碍语义，这里只接管观感：去掉默认三角并铺满整行。
      ".wb-disc>summary{display:flex;align-items:center;gap:6px;cursor:pointer;font-size:12.5px;font-weight:600;line-height:1.6;color:inherit;user-select:none;list-style:none;padding:2px 8px 2px 2px;margin:-2px -8px -2px -2px;border-radius:7px}",
      ".wb-disc>summary::-webkit-details-marker{display:none}",
      '.wb-disc>summary::marker{content:""}',
      ".wb-disc>summary:hover{background:color-mix(in oklab,currentColor 6%,transparent)}",
      ".wb-disc>summary:focus-visible{outline:2px solid var(--wb-accent,var(--dsw-alias-brand-primary,Highlight));outline-offset:2px}",
      ".wb-disc-chev{flex:0 0 auto;width:14px;height:14px;transition:transform 160ms ease}",
      ".wb-disc[open]>summary .wb-disc-chev{transform:rotate(90deg)}",
      ".wb-disc-title{min-width:0;overflow-wrap:anywhere}",
      ".wb-disc-meta{font-weight:400;font-size:12px;color:var(--wb-muted,var(--dsw-alias-label-tertiary,GrayText))}",
      ".wb-disc-body{margin-top:8px;min-width:0;animation:wb-disc-in 160ms ease}",
      "@keyframes wb-disc-in{from{opacity:0;transform:translateY(-2px)}to{opacity:1;transform:none}}",
      "@media(prefers-reduced-motion:reduce){.wb-disc-chev{transition:none}.wb-disc-body{animation:none}}"
    ].join("\n");
  }
});

// packages/addons/lib/gestures.cjs
var require_gestures = __commonJS({
  "packages/addons/lib/gestures.cjs"(exports2, module2) {
    "use strict";
    var LONG_PRESS_MS = 500;
    var LONG_PRESS_TOLERANCE = 10;
    var PULL_THRESHOLD = 60;
    var PULL_MAX = 120;
    var PULL_RESISTANCE = 0.55;
    var SWIPE_BACK_DISTANCE = 80;
    var SWIPE_BACK_VELOCITY = 0.5;
    var SWIPE_BACK_EDGE = 48;
    function longPressDecision(input) {
      var elapsed = Number(input && input.elapsed) || 0;
      var moved = Number(input && input.moved) || 0;
      var ms = Number(input && input.ms) > 0 ? Number(input.ms) : LONG_PRESS_MS;
      var tolerance = Number(input && input.tolerance) > 0 ? Number(input.tolerance) : LONG_PRESS_TOLERANCE;
      return elapsed >= ms && moved <= tolerance;
    }
    function pullDecision(input) {
      var dy = Number(input && input.dy) || 0;
      var atTop = !(input && input.atTop === false);
      var threshold = Number(input && input.threshold) > 0 ? Number(input.threshold) : PULL_THRESHOLD;
      var max = Number(input && input.max) > 0 ? Number(input.max) : PULL_MAX;
      if (!atTop || dy <= 0) return { distance: 0, trigger: false };
      var distance = Math.min(max, Math.round(dy * PULL_RESISTANCE));
      return { distance, trigger: dy >= threshold };
    }
    function swipeBackDecision(input) {
      var dx = Number(input && input.dx) || 0;
      var dy = Number(input && input.dy) || 0;
      var velocity = Number(input && input.velocity) || 0;
      var distance = Number(input && input.distance) > 0 ? Number(input.distance) : SWIPE_BACK_DISTANCE;
      var minVelocity = Number(input && input.velocityThreshold) > 0 ? Number(input.velocityThreshold) : SWIPE_BACK_VELOCITY;
      if (dx <= 0) return false;
      if (Math.abs(dy) > dx) return false;
      return dx >= distance || velocity >= minVelocity;
    }
    function followOffset(dx, width) {
      var limit = Math.max(80, (Number(width) || 360) / 3);
      return Math.max(0, Math.min(limit, Math.round(Number(dx) || 0)));
    }
    function useLongPress(React, options) {
      var opts = options || {};
      var ref = React.useRef ? React.useRef(null) : { current: null };
      var firedRef = React.useRef ? React.useRef(false) : { current: false };
      var state = React.useState(false);
      var pressing = state[0], setPressing = state[1];
      function clear() {
        var st = ref.current;
        if (st && st.timer) {
          clearTimeout(st.timer);
          st.timer = null;
        }
        ref.current = null;
        if (pressing) setPressing(false);
      }
      React.useEffect(function() {
        return clear;
      }, []);
      function onPointerDown(event) {
        if (opts.disabled) return;
        if (event.pointerType === "mouse" && event.button !== 0) return;
        firedRef.current = false;
        var timer = setTimeout(function() {
          var st = ref.current;
          if (!st) return;
          firedRef.current = true;
          setPressing(true);
          st.timer = null;
          if (typeof opts.onLongPress === "function") opts.onLongPress({ clientX: st.x, clientY: st.y, target: st.target });
        }, Number(opts.ms) > 0 ? Number(opts.ms) : LONG_PRESS_MS);
        ref.current = { x: event.clientX, y: event.clientY, target: event.currentTarget, timer };
      }
      function onPointerMove(event) {
        var st = ref.current;
        if (!st) return;
        var moved = Math.abs(event.clientX - st.x) + Math.abs(event.clientY - st.y);
        var tolerance = Number(opts.tolerance) > 0 ? Number(opts.tolerance) : LONG_PRESS_TOLERANCE;
        if (moved <= tolerance) return;
        if (st.timer) clearTimeout(st.timer);
        ref.current = null;
      }
      function onPointerUp() {
        clear();
      }
      function onPointerCancel() {
        clear();
      }
      return {
        pressing,
        /** 取一次「刚刚发生过长按」并复位：用于在 onClick 里吞掉长按之后紧跟的点击。 */
        consume: function() {
          var fired = firedRef.current;
          firedRef.current = false;
          return fired;
        },
        handlers: {
          onPointerDown,
          onPointerMove,
          onPointerUp,
          onPointerCancel,
          onPointerLeave: onPointerUp
        }
      };
    }
    function usePullToRefresh(React, options) {
      var opts = options || {};
      var startRef = React.useRef ? React.useRef(null) : { current: null };
      var pullState = React.useState(0);
      var pull = pullState[0], setPull = pullState[1];
      var refreshState = React.useState(false);
      var refreshing = refreshState[0], setRefreshing = refreshState[1];
      function containerOf(event) {
        return opts.containerRef && opts.containerRef.current || event.currentTarget;
      }
      function onPointerDown(event) {
        if (opts.disabled || refreshing) return;
        var node = containerOf(event);
        var atTop = !node || node.scrollTop <= 0;
        startRef.current = { y: event.clientY, x: event.clientX, atTop };
      }
      function onPointerMove(event) {
        var st = startRef.current;
        if (!st) return;
        var dy = event.clientY - st.y;
        var dx = event.clientX - st.x;
        if (Math.abs(dx) > Math.abs(dy)) {
          startRef.current = null;
          setPull(0);
          return;
        }
        var verdict = pullDecision({ dy, atTop: st.atTop, threshold: opts.threshold, max: opts.max });
        setPull(verdict.distance);
        st.trigger = verdict.trigger;
      }
      function onPointerUp() {
        var st = startRef.current;
        startRef.current = null;
        if (!st || !st.trigger) {
          setPull(0);
          return;
        }
        setRefreshing(true);
        setPull(Number(opts.threshold) > 0 ? Number(opts.threshold) : PULL_THRESHOLD);
        var result = null;
        try {
          result = typeof opts.onRefresh === "function" ? opts.onRefresh() : null;
        } catch (error) {
          if (typeof console !== "undefined") console.error("[gestures] \u4E0B\u62C9\u5237\u65B0\u56DE\u8C03\u629B\u9519", error);
        }
        var done = function() {
          setRefreshing(false);
          setPull(0);
        };
        if (result && typeof result.then === "function") result.then(done, done);
        else done();
      }
      return {
        pull,
        refreshing,
        handlers: {
          onPointerDown,
          onPointerMove,
          onPointerUp,
          onPointerCancel: onPointerUp
        }
      };
    }
    function useEdgeSwipeBack(React, options) {
      var opts = options || {};
      var enabled = opts.enabled !== false;
      var startRef = React.useRef ? React.useRef(null) : { current: null };
      var offsetState = React.useState(0);
      var offset = offsetState[0], setOffset = offsetState[1];
      function onPointerDown(event) {
        if (!enabled) return;
        if (event.pointerType === "mouse" && event.button !== 0) return;
        if (opts.ignoreSelector && event.target && typeof event.target.closest === "function") {
          if (event.target.closest(opts.ignoreSelector)) return;
        }
        var rect = event.currentTarget && typeof event.currentTarget.getBoundingClientRect === "function" ? event.currentTarget.getBoundingClientRect() : { left: 0, width: 360 };
        var edge = Number(opts.edge) > 0 ? Number(opts.edge) : SWIPE_BACK_EDGE;
        if (event.clientX - rect.left > edge) return;
        startRef.current = { x: event.clientX, y: event.clientY, lastX: event.clientX, lastAt: Date.now(), width: rect.width, velocity: 0 };
      }
      function onPointerMove(event) {
        var st = startRef.current;
        if (!st) return;
        var now = Date.now();
        var dt = now - st.lastAt;
        if (dt > 0) st.velocity = (event.clientX - st.lastX) / dt;
        st.lastX = event.clientX;
        st.lastAt = now;
        var dx = event.clientX - st.x;
        if (dx <= 0) {
          setOffset(0);
          return;
        }
        setOffset(followOffset(dx, st.width));
      }
      function onPointerUp(event) {
        var st = startRef.current;
        startRef.current = null;
        if (!st) return;
        var dx = event && typeof event.clientX === "number" ? event.clientX - st.x : 0;
        var dy = event && typeof event.clientY === "number" ? event.clientY - st.y : 0;
        var verdict = swipeBackDecision({ dx, dy, velocity: st.velocity, distance: opts.distance, velocityThreshold: opts.velocityThreshold });
        setOffset(0);
        if (verdict && typeof opts.onBack === "function") opts.onBack();
      }
      return {
        offset,
        handlers: enabled ? { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: function() {
          startRef.current = null;
          setOffset(0);
        } } : {}
      };
    }
    module2.exports = {
      LONG_PRESS_MS,
      LONG_PRESS_TOLERANCE,
      PULL_THRESHOLD,
      PULL_MAX,
      SWIPE_BACK_DISTANCE,
      SWIPE_BACK_EDGE,
      longPressDecision,
      pullDecision,
      swipeBackDecision,
      followOffset,
      useLongPress,
      usePullToRefresh,
      useEdgeSwipeBack
    };
  }
});

// packages/addons/lib/panel-host.cjs
var require_panel_host = __commonJS({
  "packages/addons/lib/panel-host.cjs"(exports2, module2) {
    "use strict";
    var gestures = require_gestures();
    var PANEL_CLOSE_DISTANCE = 96;
    var PANEL_CLOSE_VELOCITY = 0.5;
    var STYLES = [
      // 基础层必须自己撑满视图并成为纵向 flex 容器：宿主用 display:contents 包了一层，
      // 若这里不给约束，子视图的 flex:1 + min-height:0 就失效，长列表会把整页撑高，
      // 固定底条被推到内容末尾（窄屏表现为「底部按钮要滚到底才看得到」）。
      ".wbpanel-base{display:flex;flex-direction:column;flex:1;min-height:0;overflow:hidden}",
      // 整屏面板打开时基础层「藏起来但不撤掉布局」：用 hidden/display:none 会让视图根节点的
      // 高度塌成 0，面板再按祖先盒定位就只剩一条缝。visibility 保留布局与高度，同时挡住交互。
      ".wbpanel-base[data-veiled=true]{visibility:hidden;pointer-events:none}",
      // 面板层要盖住「宿主视图」而不是「整个窗口」：工作台可能被 DSH 嵌在侧栏或分屏里，
      // 用 fixed inset:0 会横跨整个窗口，窄屏一侧露着别的内容。位置由 JS 按宿主视图盒量出，
      // 这里的默认值只用于没量到盒子时的兜底。
      ".wbpanel{position:fixed;left:0;top:0;width:100%;height:100%;z-index:900;display:flex}",
      ".wbpanel[data-kind=bottom]{align-items:flex-end}",
      ".wbpanel[data-kind=right]{align-items:stretch;justify-content:flex-end}",
      ".wbpanel[data-kind=full]{align-items:stretch}",
      ".wbpanel[data-kind=dialog]{align-items:center;justify-content:center;padding:16px}",
      ".wbpanel-mask{position:absolute;inset:0;background:color-mix(in oklab,var(--wb-text,currentColor) 42%,transparent);border:0;padding:0;margin:0;cursor:default}",
      ".wbpanel-body{position:relative;display:flex;flex-direction:column;min-height:0;background:var(--wb-card);color:var(--wb-text);box-shadow:0 -8px 28px color-mix(in oklab,var(--wb-text,currentColor) 18%,transparent)}",
      // 底部 sheet 默认占 62%：既露出后面列表的位置感，又够放下搜索与几层树。
      // 高度百分比相对「面板层」而不是视口，因为面板层本身已经是宿主视图盒。
      ".wbpanel[data-kind=bottom] .wbpanel-body{width:100%;height:var(--wbpanel-h,62%);max-height:92%;border-radius:14px 14px 0 0;padding-bottom:var(--wb-safe-bottom,0px);transition:height .16s ease-out}",
      ".wbpanel[data-kind=bottom][data-resizing] .wbpanel-body{transition:none}",
      // 拖拽把手：36×4 的横条，命中区放大到 22px 高，手指才好抓。
      ".wbpanel-grab{flex:none;display:flex;align-items:center;justify-content:center;height:22px;cursor:grab;touch-action:none;background:transparent;border:0;padding:0}",
      '.wbpanel-grab::before{content:"";width:36px;height:4px;border-radius:2px;background:var(--wb-line)}',
      ".wbpanel-grab:active{cursor:grabbing}",
      "@media (prefers-reduced-motion: reduce){.wbpanel[data-kind=bottom] .wbpanel-body{transition:none}}",
      ".wbpanel[data-kind=right] .wbpanel-body{width:min(420px,92vw);height:100%;border-left:1px solid var(--wb-line)}",
      ".wbpanel[data-kind=full] .wbpanel-body{width:100%;height:100%}",
      ".wbpanel[data-kind=dialog] .wbpanel-body{width:min(520px,100%);max-height:86dvh;border-radius:12px;border:1px solid var(--wb-line)}",
      ".wbpanel-head{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--wb-line);flex:none}",
      ".wbpanel-title{flex:1;min-width:0;font-size:14px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbpanel-close{flex:none;width:32px;height:32px;border-radius:8px;border:0;background:transparent;color:var(--wb-muted);cursor:pointer;font:inherit;font-size:18px;line-height:1}",
      ".wbpanel-close:hover,.wbpanel-close:focus-visible{background:var(--wb-surface);color:var(--wb-text);outline:0}",
      // 内容区做成 flex 列：面板里的内容想「占满剩余高度、自己决定谁滚」时可以直接 flex:1，
      // 否则子元素量到的高度只有内容高，底部的固定行会浮在半空（目录树就踩过这个坑）。
      ".wbpanel-content{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;display:flex;flex-direction:column}",
      // 不在这里给子元素写 flex:none：那会比插件自己的 .wbtc-sheet{flex:1} 选择器更具体，
      // 把「占满剩余高度」的意图按死（目录树就是这么第一次没撑开的）。
      // 底条不属于滚动区：放进 content 里会跟着内容一起滚走（「显示 N 条结果」必须一直在手边）。
      ".wbpanel-foot{flex:none;border-top:1px solid var(--wb-line);background:var(--wb-card);padding-bottom:var(--wb-safe-bottom,0px)}",
      // 右滑返回：跟手位移直接写在 transform 上（不走 React 状态），松手后按过渡回位。
      ".wbpanel-body{transition:transform .16s ease-out}",
      ".wbpanel-body[data-swiping=1]{transition:none}",
      "@media (prefers-reduced-motion: no-preference){.wbpanel-body{animation:wbpanel-in .16s ease-out}@keyframes wbpanel-in{from{transform:translateY(8px);opacity:.6}to{transform:none;opacity:1}}}"
    ].join("\n");
    function createStore(initial) {
      var panels = Array.isArray(initial) ? initial.slice() : [];
      var listeners = [];
      var seq = 0;
      function snapshot() {
        return panels;
      }
      function emit() {
        var list = listeners.slice();
        for (var i = 0; i < list.length; i += 1) {
          try {
            list[i](panels);
          } catch (error) {
            if (typeof console !== "undefined") console.error("[panel-stack] \u8BA2\u9605\u8005\u629B\u9519", error);
          }
        }
      }
      var store = {
        /** 当前栈（自底向上）。 */
        get list() {
          return panels;
        },
        depth: function() {
          return panels.length;
        },
        top: function() {
          return panels.length ? panels[panels.length - 1] : null;
        },
        subscribe: function(fn) {
          listeners.push(fn);
          return function() {
            var index = listeners.indexOf(fn);
            if (index >= 0) listeners.splice(index, 1);
          };
        },
        /** 压入一层。缺 id 时自动生成，便于调用方临时开一个匿名面板。 */
        push: function(panel) {
          if (!panel) return null;
          var item = panel;
          if (!item.id) {
            seq += 1;
            item = Object.assign({}, panel, { id: "panel-" + seq });
          }
          panels = panels.concat([item]);
          emit();
          return item;
        },
        /**
         * 关掉栈顶（或指定 id 的那层）。返回被关掉的面板，栈空时返回 null。
         * 幂等：重复关闭同一个 id 不会再触发一次关闭回调。
         */
        pop: function(id) {
          if (!panels.length) return null;
          var index = panels.length - 1;
          if (id !== void 0 && id !== null) {
            for (var i = panels.length - 1; i >= 0; i -= 1) {
              if (panels[i] && panels[i].id === id) {
                index = i;
                break;
              }
            }
            if (!panels[index] || panels[index].id !== id) return null;
          }
          var removed = panels[index];
          if (removed && typeof removed.onClose === "function") {
            try {
              removed.onClose();
            } catch (error) {
              if (typeof console !== "undefined") console.error("[panel-stack] onClose \u629B\u9519", error);
            }
          }
          panels = panels.slice(0, index).concat(panels.slice(index + 1));
          emit();
          return removed;
        },
        /** 关掉全部面板（例如切视图/切插件时统一收口）。 */
        closeAll: function() {
          while (panels.length) store.pop();
        },
        /** 用新面板替换栈顶（同一层内容变化时避免「关一个再开一个」的闪动）。 */
        replace: function(panel) {
          if (!panels.length) return store.push(panel);
          var item = panel && panel.id ? panel : Object.assign({}, panel, { id: panels[panels.length - 1].id });
          panels = panels.slice(0, panels.length - 1).concat([item]);
          emit();
          return item;
        },
        /** 找到指定 id 的面板（详情屏判断「是不是我」时用）。 */
        find: function(id) {
          for (var i = panels.length - 1; i >= 0; i -= 1) {
            if (panels[i] && panels[i].id === id) return panels[i];
          }
          return null;
        }
      };
      return store;
    }
    function usePanels(React, store) {
      if (!React || typeof store.subscribe !== "function") return { list: store && store.list ? store.list : [], depth: 0 };
      var list = typeof React.useSyncExternalStore === "function" ? React.useSyncExternalStore(store.subscribe, function() {
        return store.list;
      }) : (function() {
        var state = React.useState(store.list);
        React.useEffect(function() {
          return store.subscribe(function(next) {
            state[1](next);
          });
        }, [store]);
        return state[0];
      })();
      return { list: list || [], depth: (list || []).length };
    }
    function PanelHost(props) {
      var h = props.h;
      var React = props.React;
      var store = props.store;
      var state = usePanels(React, store);
      var list = state.list || [];
      var doc = typeof document !== "undefined" ? document : null;
      var lastFocus = React.useRef ? React.useRef(null) : { current: null };
      var locked = React.useRef ? React.useRef(false) : { current: false };
      var baseRef = React.useRef ? React.useRef(null) : { current: null };
      var boxState = React.useState(null);
      var box = boxState[0], setBox = boxState[1];
      React.useEffect(function() {
        if (!doc || typeof window === "undefined") return void 0;
        function containingBlock(el) {
          var node = el && el.parentElement;
          while (node && node !== doc.documentElement) {
            var cs = window.getComputedStyle(node);
            var will = cs.willChange || "";
            if (cs.transform !== "none" || cs.perspective !== "none" || cs.filter !== "none" || cs.backdropFilter && cs.backdropFilter !== "none" || will.indexOf("transform") >= 0 || will.indexOf("filter") >= 0 || cs.contain && cs.contain !== "none" || cs.containerType && cs.containerType !== "normal") {
              return node;
            }
            node = node.parentElement;
          }
          return null;
        }
        function measure() {
          var base = baseRef.current;
          if (!base) return;
          var frame = base.closest ? base.closest(".wb-immersive") : null;
          var rect = frame ? frame.getBoundingClientRect() : null;
          if (!rect || rect.width < 1 || rect.height < 1) {
            rect = { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
          }
          var block = containingBlock(base);
          var origin = block ? block.getBoundingClientRect() : { left: 0, top: 0 };
          setBox({
            left: Math.round(rect.left - origin.left),
            top: Math.round(rect.top - origin.top),
            width: Math.round(rect.width),
            height: Math.round(rect.height)
          });
        }
        measure();
        window.addEventListener("resize", measure);
        window.addEventListener("orientationchange", measure);
        return function() {
          window.removeEventListener("resize", measure);
          window.removeEventListener("orientationchange", measure);
        };
      }, [doc]);
      React.useEffect(function() {
        if (!list.length || !doc) return void 0;
        function onKey(event) {
          if (event.key !== "Escape") return;
          var top = store.top();
          if (!top) return;
          if (top.dismissible === false) return;
          event.stopPropagation();
          store.pop();
        }
        doc.addEventListener("keydown", onKey, true);
        return function() {
          doc.removeEventListener("keydown", onKey, true);
        };
      }, [list.length, store]);
      React.useEffect(function() {
        if (!list.length || !doc) return void 0;
        var top = store.top();
        if (!top) return void 0;
        function surfaceOf() {
          return doc.querySelector('[data-panel-id="' + String(top.id).replace(/["\\]/g, "\\$&") + '"] .wbpanel-body');
        }
        function items() {
          var surface = surfaceOf();
          if (!surface) return [];
          var list2 = surface.querySelectorAll('button:not([disabled]),[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])');
          return Array.prototype.slice.call(list2).filter(function(el) {
            return el.offsetParent !== null;
          });
        }
        var timer = setTimeout(function() {
          var surface = surfaceOf();
          if (!surface) return;
          if (doc.activeElement && surface.contains(doc.activeElement)) return;
          var wanted = surface.querySelector("[data-autofocus]");
          var first = wanted || items()[0];
          if (first && first.focus) {
            first.focus();
            return;
          }
          if (surface.focus) {
            surface.setAttribute("tabindex", "-1");
            surface.focus();
          }
        }, 0);
        function onTab(event) {
          if (event.key !== "Tab") return;
          var surface = surfaceOf();
          if (!surface) return;
          var focusables = items();
          if (!focusables.length) return;
          var first = focusables[0];
          var last = focusables[focusables.length - 1];
          if (!surface.contains(doc.activeElement)) {
            event.preventDefault();
            first.focus();
            return;
          }
          if (event.shiftKey && doc.activeElement === first) {
            event.preventDefault();
            last.focus();
            return;
          }
          if (!event.shiftKey && doc.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }
        doc.addEventListener("keydown", onTab, true);
        return function() {
          clearTimeout(timer);
          doc.removeEventListener("keydown", onTab, true);
        };
      }, [list.length, store]);
      React.useEffect(function() {
        if (!doc || !doc.body) return void 0;
        if (list.length && !locked.current) {
          locked.current = true;
          lastFocus.current = doc.activeElement || null;
          doc.body.setAttribute("data-wb-panel-lock", "1");
          var prev = doc.body.style.overflow;
          doc.body.style.overflow = "hidden";
          return function() {
            doc.body.style.overflow = prev;
            doc.body.removeAttribute("data-wb-panel-lock");
            locked.current = false;
            var back = lastFocus.current;
            if (back && typeof back.focus === "function") {
              try {
                back.focus();
              } catch (error) {
              }
            }
            lastFocus.current = null;
          };
        }
        return void 0;
      }, [list.length]);
      var dragHeights = React.useRef ? React.useRef({}) : { current: {} };
      function grabProps(panel) {
        return {
          className: "wbpanel-grab",
          role: "separator",
          "aria-label": "\u62D6\u52A8\u8C03\u6574\u9AD8\u5EA6",
          onPointerDown: function(event) {
            var surface = event.currentTarget.parentElement;
            var layer = surface && surface.parentElement;
            if (!surface || !layer) return;
            var box2 = layer.getBoundingClientRect();
            if (box2.height < 1) return;
            var saved = dragHeights.current[panel.id];
            var startH = saved ? saved : box2.height * 0.62;
            var startY = event.clientY;
            if (event.currentTarget.setPointerCapture) {
              try {
                event.currentTarget.setPointerCapture(event.pointerId);
              } catch (error) {
              }
            }
            layer.setAttribute("data-resizing", "1");
            var drag = { dy: 0, velocity: 0, lastY: startY, lastAt: Date.now() };
            function move(moveEvent) {
              var now = Date.now();
              var dt = now - drag.lastAt;
              if (dt > 0) drag.velocity = (moveEvent.clientY - drag.lastY) / dt;
              drag.dy = moveEvent.clientY - startY;
              drag.lastY = moveEvent.clientY;
              drag.lastAt = now;
              var next = startH + (startY - moveEvent.clientY);
              next = Math.max(box2.height * 0.3, Math.min(box2.height * 0.92, next));
              surface.style.setProperty("--wbpanel-h", Math.round(next / box2.height * 100) + "%");
            }
            function end() {
              layer.removeAttribute("data-resizing");
              window.removeEventListener("pointermove", move);
              window.removeEventListener("pointerup", end);
              window.removeEventListener("pointercancel", end);
              var closed = drag.dy > PANEL_CLOSE_DISTANCE || drag.velocity > PANEL_CLOSE_VELOCITY;
              if (closed && panel.dismissible !== false) {
                store.pop(panel.id);
                return;
              }
              dragHeights.current[panel.id] = surface.style.getPropertyValue("--wbpanel-h") || void 0;
            }
            window.addEventListener("pointermove", move);
            window.addEventListener("pointerup", end);
            window.addEventListener("pointercancel", end);
            event.preventDefault();
          }
        };
      }
      function swipeBackProps(panel) {
        if (panel.kind !== "full" && panel.kind !== "right") return {};
        if (panel.dismissible === false) return {};
        var start = null;
        return {
          onPointerDown: function(event) {
            if (event.pointerType === "mouse" && event.button !== 0) return;
            var body = event.currentTarget;
            var rect = body.getBoundingClientRect();
            if (event.clientX - rect.left > gestures.SWIPE_BACK_EDGE) return;
            start = { x: event.clientX, y: event.clientY, lastX: event.clientX, lastAt: Date.now(), width: rect.width, velocity: 0 };
            body.setAttribute("data-swiping", "1");
            if (body.setPointerCapture) {
              try {
                body.setPointerCapture(event.pointerId);
              } catch (error) {
              }
            }
          },
          onPointerMove: function(event) {
            if (!start) return;
            var now = Date.now();
            var dt = now - start.lastAt;
            if (dt > 0) start.velocity = (event.clientX - start.lastX) / dt;
            start.lastX = event.clientX;
            start.lastAt = now;
            var dx = event.clientX - start.x;
            event.currentTarget.style.transform = dx > 0 ? "translateX(" + gestures.followOffset(dx, start.width) + "px)" : "none";
          },
          onPointerUp: function(event) {
            if (!start) return;
            var body = event.currentTarget;
            var dx = event.clientX - start.x;
            var dy = event.clientY - start.y;
            var velocity = start.velocity;
            start = null;
            body.removeAttribute("data-swiping");
            body.style.transform = "none";
            if (gestures.swipeBackDecision({ dx, dy, velocity })) store.pop(panel.id);
          },
          onPointerCancel: function(event) {
            start = null;
            event.currentTarget.removeAttribute("data-swiping");
            event.currentTarget.style.transform = "none";
          }
        };
      }
      function renderPanel(panel) {
        var kind = panel.kind || "bottom";
        var dismissible = panel.dismissible !== false;
        var place = box ? { left: box.left + "px", top: box.top + "px", width: box.width + "px", height: box.height + "px" } : null;
        var savedH = dragHeights.current[panel.id];
        if (place && kind === "bottom" && savedH) place["--wbpanel-h"] = savedH;
        return h("div", { className: "wbpanel", "data-kind": kind, "data-panel-id": panel.id, key: panel.id, style: place || void 0 }, [
          dismissible && panel.mask !== false ? h("button", { type: "button", className: "wbpanel-mask", key: "mask", "aria-label": panel.maskLabel || "\u5173\u95ED", onClick: function() {
            store.pop(panel.id);
          } }) : h("div", { className: "wbpanel-mask", key: "mask", "aria-hidden": "true" }),
          h("section", Object.assign({
            className: "wbpanel-body",
            key: "body",
            // 有遮罩的面板都是模态的：role 必须是 dialog、aria-modal 必须是 true，否则读屏软件
            // 会把焦点跳到被遮住的列表上（§9 的无障碍判据）。
            role: dismissible && panel.mask !== false ? "dialog" : "region",
            "aria-modal": dismissible && panel.mask !== false ? "true" : void 0,
            "aria-label": typeof panel.title === "string" ? panel.title : void 0
          }, swipeBackProps(panel)), [
            kind === "bottom" ? h("div", { key: "grab", ...grabProps(panel) }) : null,
            panel.title || dismissible ? h("div", { className: "wbpanel-head", key: "head" }, [
              h("div", { className: "wbpanel-title", key: "title" }, panel.title || ""),
              panel.headExtra || null,
              dismissible ? h("button", { type: "button", className: "wbpanel-close", key: "close", "aria-label": "\u5173\u95ED", onClick: function() {
                store.pop(panel.id);
              } }, "\xD7") : null
            ]) : null,
            h("div", { className: "wbpanel-content", key: "content" }, typeof panel.render === "function" ? panel.render({ close: function() {
              store.pop(panel.id);
            }, store, panel }) : panel.children || null),
            panel.footer ? h("div", { className: "wbpanel-foot", key: "foot" }, typeof panel.footer === "function" ? panel.footer({ close: function() {
              store.pop(panel.id);
            }, store, panel }) : panel.footer) : null
          ])
        ]);
      }
      return h("div", { className: "wbpanel-host", style: { display: "contents" } }, [
        h("div", {
          className: "wbpanel-base",
          key: "base",
          ref: baseRef,
          "data-veiled": list.some(function(panel) {
            return panel.kind === "full" || panel.hideBase;
          }) ? "true" : void 0,
          "aria-hidden": list.some(function(panel) {
            return panel.kind === "full" || panel.hideBase;
          }) ? "true" : void 0
        }, props.children)
      ].concat(list.map(renderPanel)));
    }
    module2.exports = {
      styles: STYLES,
      createStore,
      usePanels,
      PanelHost
    };
  }
});

// packages/addons/lib/sheet.cjs
var require_sheet = __commonJS({
  "packages/addons/lib/sheet.cjs"(exports2, module2) {
    "use strict";
    var CLOSE_DISTANCE = 96;
    var CLOSE_VELOCITY = 0.5;
    var EXPAND_DISTANCE = 48;
    var SNAP_COLLAPSED = "50dvh";
    var SNAP_EXPANDED = "92dvh";
    var STYLES = [
      ".wbsheet{position:relative;display:flex;flex-direction:column;min-height:0;width:100%;background:var(--wb-card);color:var(--wb-text);border-radius:14px 14px 0 0;box-shadow:0 -6px 24px color-mix(in oklab,var(--wb-text,currentColor) 16%,transparent);transition:height .16s ease}",
      ".wbsheet[data-dragging=1]{transition:none}",
      ".wbsheet-grip{flex:none;display:flex;justify-content:center;align-items:center;height:22px;cursor:grab;touch-action:none;background:transparent;border:0;padding:0;width:100%}",
      ".wbsheet-grip::before{content:'';width:36px;height:4px;border-radius:2px;background:var(--wb-line)}",
      ".wbsheet-grip:focus-visible{outline:0;box-shadow:inset 0 0 0 2px var(--wb-accent)}",
      ".wbsheet-head{flex:none;display:flex;align-items:center;gap:8px;padding:0 14px 8px}",
      ".wbsheet-title{flex:1;min-width:0;font-size:14px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbsheet-close{flex:none;width:32px;height:32px;border-radius:8px;border:0;background:transparent;color:var(--wb-muted);font:inherit;font-size:17px;cursor:pointer}",
      ".wbsheet-close:hover,.wbsheet-close:focus-visible{background:var(--wb-surface);color:var(--wb-text);outline:0}",
      ".wbsheet-body{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:0 14px}",
      ".wbsheet-foot{flex:none;display:flex;gap:8px;align-items:center;padding:10px 14px calc(10px + var(--wb-safe-bottom,0px));border-top:1px solid var(--wb-line)}",
      "@media (prefers-reduced-motion: reduce){.wbsheet{transition:none}}"
    ].join("\n");
    function sheetDrag(input) {
      var dy = Number(input && input.dy) || 0;
      var velocity = Number(input && input.velocity) || 0;
      var expanded = !!(input && input.expanded);
      var closeDistance = Number(input && input.closeDistance) > 0 ? Number(input.closeDistance) : CLOSE_DISTANCE;
      var closeVelocity = Number(input && input.closeVelocity) > 0 ? Number(input.closeVelocity) : CLOSE_VELOCITY;
      var expandDistance = Number(input && input.expandDistance) > 0 ? Number(input.expandDistance) : EXPAND_DISTANCE;
      if (dy > closeDistance || velocity > closeVelocity) return { action: "close", expanded: false };
      if (dy < -expandDistance && !expanded) return { action: "expand", expanded: true };
      if (dy > expandDistance && expanded) return { action: "collapse", expanded: false };
      return { action: "none", expanded };
    }
    function sheetHeight(expanded) {
      return expanded ? SNAP_EXPANDED : SNAP_COLLAPSED;
    }
    function SheetSurface(props) {
      var h = props.h;
      var React = props.React;
      var state = React.useState(!!props.expanded);
      var expanded = state[0];
      var setExpanded = state[1];
      var startRef = React.useRef ? React.useRef(null) : { current: null };
      var dragState = React.useState(null);
      var drag = dragState[0];
      var setDrag = dragState[1];
      React.useEffect(function() {
        if (props.expanded !== void 0 && props.expanded !== expanded) setExpanded(!!props.expanded);
      }, [props.expanded]);
      function onPointerDown(event) {
        if (props.draggable === false) return;
        if (event.pointerType === "mouse" && event.button !== 0) return;
        event.preventDefault();
        startRef.current = { y: event.clientY, lastY: event.clientY, lastAt: Date.now() };
        setDrag({ dy: 0, velocity: 0 });
        var target = event.currentTarget;
        if (target && typeof target.setPointerCapture === "function") {
          try {
            target.setPointerCapture(event.pointerId);
          } catch (error) {
          }
        }
      }
      function onPointerMove(event) {
        var st = startRef.current;
        if (!st || !drag) return;
        var now = Date.now();
        var dt = now - st.lastAt;
        var velocity = dt > 0 ? (event.clientY - st.lastY) / dt : 0;
        st.lastY = event.clientY;
        st.lastAt = now;
        var dy = event.clientY - st.y;
        setDrag({ dy, velocity });
      }
      function onPointerUp() {
        if (!drag) return;
        var outcome = sheetDrag({ dy: drag.dy, velocity: drag.velocity, expanded });
        startRef.current = null;
        setDrag(null);
        if (outcome.action === "close") {
          if (typeof props.onClose === "function") props.onClose();
          return;
        }
        if (outcome.action === "expand" || outcome.action === "collapse") {
          setExpanded(outcome.expanded);
          if (typeof props.onExpanded === "function") props.onExpanded(outcome.expanded);
        }
      }
      var offset = drag ? drag.dy > 0 ? Math.min(drag.dy, 320) : Math.max(drag.dy, -24) : 0;
      return h("section", {
        className: "wbsheet",
        "data-dragging": drag ? "1" : "0",
        style: Object.assign({ height: sheetHeight(expanded), maxHeight: SNAP_EXPANDED, transform: offset ? "translateY(" + Math.round(offset) + "px)" : "none" }, props.style)
      }, [
        h("button", {
          key: "grip",
          type: "button",
          className: "wbsheet-grip",
          "aria-label": expanded ? "\u6536\u8D77\u62BD\u5C49" : "\u6491\u5F00\u62BD\u5C49",
          onPointerDown,
          onPointerMove,
          onPointerUp,
          onPointerCancel: onPointerUp,
          onKeyDown: function(event) {
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            setExpanded(!expanded);
          },
          onClick: props.draggable === false ? function() {
            setExpanded(!expanded);
          } : void 0
        }),
        props.title || props.onClose ? h("div", { className: "wbsheet-head", key: "head" }, [
          h("div", { className: "wbsheet-title", key: "title" }, props.title || ""),
          props.headExtra || null,
          typeof props.onClose === "function" ? h("button", { key: "close", type: "button", className: "wbsheet-close", "aria-label": "\u5173\u95ED", onClick: props.onClose }, "\xD7") : null
        ]) : null,
        h("div", { className: "wbsheet-body", key: "body" }, props.children),
        props.footer ? h("div", { className: "wbsheet-foot", key: "foot" }, props.footer) : null
      ]);
    }
    module2.exports = {
      styles: STYLES,
      CLOSE_DISTANCE,
      CLOSE_VELOCITY,
      EXPAND_DISTANCE,
      sheetDrag,
      sheetHeight,
      SheetSurface
    };
  }
});

// packages/addons/lib/card-list.cjs
var require_card_list = __commonJS({
  "packages/addons/lib/card-list.cjs"(exports2, module2) {
    "use strict";
    var gestures = require_gestures();
    var STYLES = [
      ".wbcard-list{display:flex;flex-direction:column;gap:8px;min-width:0}",
      // 下拉刷新：滚动容器由共享件提供，插件不再各自建一个 overflow:auto 再配一套指示条。
      ".wbcard-scroll{flex:1;min-height:0;overflow:auto;overscroll-behavior-y:contain;display:flex;flex-direction:column}",
      ".wbcard-pull{flex:none;display:flex;align-items:center;justify-content:center;overflow:hidden;color:var(--wb-muted);font-size:12px;transition:height .12s ease}",
      ".wbcard-pull[data-refreshing=1] .wbcard-pull-text{color:var(--wb-accent)}",
      ".wbcard-item[data-pressing=1]{opacity:.72}",
      ".wbcard-list-bar{display:flex;align-items:center;gap:8px;justify-content:center;padding:10px 0;color:var(--wb-muted);font-size:12px}",
      ".wbcard{border:1px solid var(--wb-line);border-radius:var(--wb-radius-card,10px);background:var(--wb-card);color:var(--wb-text);padding:11px 12px;display:flex;flex-direction:column;gap:8px;min-width:0;cursor:pointer;transition:border-color .12s ease,background .12s ease}",
      ".wbcard:hover{border-color:var(--wb-border)}",
      ".wbcard:focus-visible{outline:0;box-shadow:inset 0 0 0 2px var(--wb-accent)}",
      ".wbcard[data-active=1]{border-color:var(--wb-accent)}",
      ".wbcard-top{display:flex;align-items:flex-start;gap:8px;min-width:0}",
      ".wbcard-title{flex:1;min-width:0;font-size:14px;font-weight:600;line-height:1.35;overflow-wrap:anywhere}",
      ".wbcard-badges{display:flex;flex-wrap:wrap;gap:4px}",
      ".wbcard-badge{font-size:11px;line-height:1.6;padding:0 6px;border-radius:999px;border:1px solid var(--wb-line);color:var(--wb-muted);background:var(--wb-surface);white-space:nowrap}",
      ".wbcard-badge[data-tone=ok]{color:var(--wb-ok);border-color:color-mix(in oklab,var(--wb-ok) 40%,var(--wb-line))}",
      ".wbcard-badge[data-tone=warn]{color:var(--wb-warn);border-color:color-mix(in oklab,var(--wb-warn) 40%,var(--wb-line))}",
      ".wbcard-badge[data-tone=danger]{color:var(--wb-danger);border-color:color-mix(in oklab,var(--wb-danger) 40%,var(--wb-line))}",
      ".wbcard-meta{display:flex;flex-wrap:wrap;gap:6px 10px;font-size:12px;color:var(--wb-muted);min-width:0}",
      ".wbcard-meta>span{min-width:0;overflow-wrap:anywhere}",
      ".wbcard-body{font-size:13px;line-height:1.5;color:var(--wb-text)}",
      ".wbcard-actions{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end}",
      ".wbcard-actions .wbcard-btn{min-height:32px}",
      ".wbcard-empty{padding:28px 12px;text-align:center;color:var(--wb-muted);font-size:13px}",
      ".wbcard-error{padding:14px 12px;border:1px solid color-mix(in oklab,var(--wb-danger) 40%,var(--wb-line));border-radius:10px;color:var(--wb-danger);font-size:13px;display:flex;gap:10px;align-items:center;justify-content:space-between}",
      ".wbcard-skel{border:1px solid var(--wb-line);border-radius:10px;padding:12px;display:flex;flex-direction:column;gap:8px}",
      ".wbcard-skel i{display:block;height:10px;border-radius:5px;background:var(--wb-surface);animation:wbcard-pulse 1.3s ease-in-out infinite}",
      ".wbcard-skel i:nth-child(1){width:56%}.wbcard-skel i:nth-child(2){width:88%}.wbcard-skel i:nth-child(3){width:34%}",
      "@media (prefers-reduced-motion: reduce){.wbcard-skel i{animation:none}}",
      "@keyframes wbcard-pulse{0%,100%{opacity:.55}50%{opacity:1}}"
    ].join("\n");
    function pageState(input) {
      var loading = !!(input && input.loading);
      var hasMore = !!(input && input.hasMore);
      var count = Number(input && input.count) || 0;
      if (loading) return "loading";
      if (!count) return "empty";
      if (hasMore) return "more";
      return "end";
    }
    function skeletonRows(count) {
      var n = count === void 0 || count === null || count === "" ? 3 : Number(count);
      return Math.max(1, Math.min(6, Math.round(n)));
    }
    function Card(props) {
      var h = props.h;
      var badges = Array.isArray(props.badges) ? props.badges : [];
      var meta = Array.isArray(props.meta) ? props.meta : [];
      return h(props.href ? "a" : "div", {
        className: "wbcard" + (props.className ? " " + props.className : ""),
        "data-active": props.active ? "1" : "0",
        href: props.href,
        role: props.href ? void 0 : "button",
        tabIndex: props.href ? void 0 : 0,
        onClick: props.onClick,
        onKeyDown: props.href ? void 0 : function(event) {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          if (typeof props.onClick === "function") props.onClick(event);
        }
      }, [
        h("div", { className: "wbcard-top", key: "top" }, [
          h("div", { className: "wbcard-title", key: "t" }, props.title || ""),
          badges.length ? h("div", { className: "wbcard-badges", key: "b" }, badges.map(function(badge, index) {
            var item = typeof badge === "string" ? { text: badge } : badge;
            return h("span", { className: "wbcard-badge", "data-tone": item.tone || "neutral", key: (item.text || "") + index }, item.text || "");
          })) : null
        ]),
        meta.length ? h("div", { className: "wbcard-meta", key: "m" }, meta.filter(Boolean).map(function(text, index) {
          return h("span", { key: index }, typeof text === "string" ? text : text && text.text || "");
        })) : null,
        props.body ? h("div", { className: "wbcard-body", key: "body" }, props.body) : null,
        props.actions ? h("div", { className: "wbcard-actions", key: "a" }, props.actions) : null
      ]);
    }
    function CardRow(props) {
      var h = props.h;
      var React = props.React;
      var longPress = gestures.useLongPress(React, {
        disabled: !props.onLongPress,
        onLongPress: props.onLongPress ? function(point) {
          props.onLongPress(point);
        } : void 0
      });
      var handlers = props.onLongPress ? longPress.handlers : {};
      return h("div", Object.assign({
        className: "wbcard-item",
        "data-pressing": longPress.pressing ? "1" : "0",
        onClick: props.onLongPress ? function(event) {
          if (longPress.consume()) return;
          if (typeof props.onClick === "function") props.onClick(event);
        } : props.onClick
      }, handlers), props.children);
    }
    function CardList(props) {
      var h = props.h;
      var React = props.React;
      var items = Array.isArray(props.items) ? props.items : [];
      var state = pageState({ loading: props.loading, hasMore: props.hasMore, count: items.length });
      var sentinel = React.useRef ? React.useRef(null) : { current: null };
      React.useEffect(function() {
        if (typeof props.onLoadMore !== "function" || !props.hasMore || props.loading) return void 0;
        var node = sentinel.current;
        if (!node || typeof IntersectionObserver === "undefined") return void 0;
        var observer = new IntersectionObserver(function(entries) {
          if (entries.some(function(entry) {
            return entry.isIntersecting;
          })) props.onLoadMore();
        }, { rootMargin: "160px" });
        observer.observe(node);
        return function() {
          observer.disconnect();
        };
      }, [props.hasMore, props.loading, props.onLoadMore, items.length]);
      function keyOf(item, index) {
        if (typeof props.keyOf === "function") {
          var key = props.keyOf(item, index);
          return key === void 0 || key === null ? String(index) : String(key);
        }
        return String(index);
      }
      var children = [];
      if (props.loading && !items.length) {
        for (var i = 0; i < skeletonRows(props.skeletonCount); i += 1) {
          children.push(h("div", { className: "wbcard-skel", key: "skel-" + i, "aria-hidden": "true" }, [
            h("i", { key: "a" }),
            h("i", { key: "b" }),
            h("i", { key: "c" })
          ]));
        }
      } else if (props.error) {
        children.push(h("div", { className: "wbcard-error", key: "err", role: "alert" }, [
          h("span", { key: "t" }, String(props.error)),
          typeof props.onRetry === "function" ? h("button", { key: "r", type: "button", className: "wbcard-btn", onClick: props.onRetry }, props.retryLabel || "\u91CD\u8BD5") : null
        ]));
      } else if (!items.length) {
        children.push(h("div", { className: "wbcard-empty", key: "empty" }, props.empty || "\u6CA1\u6709\u6570\u636E"));
      } else {
        items.forEach(function(item, index) {
          children.push(h(CardRow, {
            key: keyOf(item, index),
            h,
            React,
            onClick: props.onItemClick ? function(event) {
              props.onItemClick(item, event);
            } : void 0,
            onLongPress: props.onItemLongPress ? function(point) {
              props.onItemLongPress(item, point);
            } : void 0
          }, typeof props.renderItem === "function" ? props.renderItem(item, index) : h(Card, { h, title: String(item && item.title) })));
        });
      }
      if (items.length && state === "more") {
        children.push(h(
          "div",
          { className: "wbcard-list-bar", key: "more", ref: sentinel },
          props.loading ? "\u52A0\u8F7D\u4E2D\u2026" : typeof props.onLoadMore === "function" ? h("button", { type: "button", className: "wbcard-btn", onClick: props.onLoadMore }, props.moreLabel || "\u52A0\u8F7D\u66F4\u591A") : "\u8FD8\u6709\u66F4\u591A"
        ));
      } else if (items.length && state === "end" && props.endLabel) {
        children.push(h("div", { className: "wbcard-list-bar", key: "end" }, props.endLabel));
      }
      return h("div", { className: "wbcard-list" + (props.className ? " " + props.className : "") }, children);
    }
    function PullRefresh(props) {
      var h = props.h;
      var React = props.React;
      var ref = React.useRef ? React.useRef(null) : { current: null };
      var external = props.scrollRef;
      function attach(node) {
        ref.current = node;
        if (!external) return;
        if (typeof external === "object" && "current" in external) external.current = node;
        else if (typeof external === "function") external(node);
      }
      var pull = gestures.usePullToRefresh(React, {
        containerRef: ref,
        onRefresh: props.onRefresh,
        disabled: props.disabled,
        threshold: props.threshold,
        max: props.max
      });
      var label = pull.refreshing ? props.refreshingLabel || "\u5237\u65B0\u4E2D\u2026" : pull.pull > 0 ? props.releaseLabel || "\u677E\u5F00\u5237\u65B0" : "";
      return h("div", Object.assign({
        className: "wbcard-scroll" + (props.className ? " " + props.className : ""),
        ref: attach,
        onScroll: props.onScroll
      }, pull.handlers), [
        h("div", {
          className: "wbcard-pull",
          key: "pull",
          "data-refreshing": pull.refreshing ? "1" : "0",
          style: { height: pull.pull ? pull.pull + "px" : "0px" },
          "aria-hidden": pull.pull || pull.refreshing ? "false" : "true"
        }, h("span", { className: "wbcard-pull-text" }, label)),
        h("div", { className: "wbcard-list-body", key: "body" }, props.children)
      ]);
    }
    module2.exports = {
      styles: STYLES,
      pageState,
      skeletonRows,
      Card,
      CardList,
      CardRow,
      PullRefresh
    };
  }
});

// packages/addons/lib/sticky-bar.cjs
var require_sticky_bar = __commonJS({
  "packages/addons/lib/sticky-bar.cjs"(exports2, module2) {
    "use strict";
    var BAR_HEIGHT = 56;
    var STYLES = [
      ".wbbar{position:fixed;left:0;right:0;bottom:0;z-index:850;display:flex;gap:8px;align-items:center;padding:8px 12px calc(8px + var(--wb-safe-bottom,0px));background:var(--wb-card);border-top:1px solid var(--wb-line);box-shadow:0 -4px 18px color-mix(in oklab,var(--wb-text,currentColor) 12%,transparent);min-height:calc(" + BAR_HEIGHT + "px + var(--wb-safe-bottom,0px))}",
      ".wbbar[data-tone=accent]{border-top-color:color-mix(in oklab,var(--wb-accent) 45%,var(--wb-line))}",
      ".wbbar-grow{flex:1;min-width:0}",
      ".wbbar .wbcard-btn,.wbbar button{min-height:40px}",
      ".wbbar-note{flex:1;min-width:0;font-size:12px;color:var(--wb-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      // 面板里的底条：整屏面板本身已是 position:fixed 的盒子，条子再 fixed 会以视口为准，
      // 在桌面内嵌里掉到窗口底部。flow=inline 让条子回到文档流，由所在屏的 flex 列压到底。
      ".wbbar[data-flow=inline]{position:static;left:auto;right:auto;bottom:auto;z-index:auto;box-shadow:none;flex:none}"
    ].join("\n");
    function spacerStyle(extra) {
      var pad = Number(extra) > 0 ? Number(extra) : 0;
      return { paddingBottom: "calc(" + (BAR_HEIGHT + pad) + "px + var(--wb-safe-bottom,0px))" };
    }
    function StickyBar(props) {
      var h = props.h;
      return h("div", {
        className: "wbbar" + (props.className ? " " + props.className : ""),
        "data-tone": props.tone || "default",
        "data-flow": props.flow || "fixed",
        role: "toolbar",
        "aria-label": props.label
      }, [
        props.note ? h("div", { className: "wbbar-note", key: "note" }, props.note) : null,
        props.children
      ]);
    }
    module2.exports = {
      styles: STYLES,
      BAR_HEIGHT,
      spacerStyle,
      StickyBar
    };
  }
});

// packages/addons/tasks/client/ui/styles.cjs
var require_styles = __commonJS({
  "packages/addons/tasks/client/ui/styles.cjs"(exports2, module2) {
    "use strict";
    module2.exports = [
      ".wbt-crumb{min-width:0;max-width:100%}.wbt-crumb button{min-width:0;max-width:100%;overflow-wrap:anywhere}.wbt-path button span{min-width:0;overflow:hidden;text-overflow:ellipsis;overflow-wrap:anywhere}.wbt-modal{box-sizing:border-box}.wbt-field>span,.wbt-ownership-preview{overflow-wrap:anywhere}.wbt-tn .wbt-input{max-width:100%;box-sizing:border-box}.wbt-table-picker .wbt-bpick{box-sizing:border-box}",
      ".wbt-date-clear{border:0;background:transparent;color:inherit;padding:5px;cursor:pointer;border-radius:4px}.wbt-date-clear:focus-visible{outline:2px solid var(--wbt-accent);outline-offset:1px}",
      ".wbt-body-section{margin-top:5px}.wbt-body-section .wbt-desc,.wbt-body-section .wbt-review{margin-top:0}",
      ".wbt-root{--wbt-hit-bg:#ffe4e6;--wbt-hit-fg:#881337}.wbt-root mark.wbt-hit{background:var(--wbt-hit-bg);color:var(--wbt-hit-fg);border-radius:2px;padding:0;font:inherit;box-decoration-break:clone;-webkit-box-decoration-break:clone}",
      ".wbt-root .wbt-item.closed:has(mark.wbt-hit){opacity:1}",
      ".wbt-root{--wbt-line:var(--wb-border);--wbt-surface:var(--dsw-alias-bg-layer-1,color-mix(in oklab,currentColor 4%,transparent));--wbt-bg:var(--dsw-alias-bg-layer-1,var(--dsw-alias-bg-base));--wbt-accent:var(--dsw-alias-brand-primary);display:flex;flex-direction:column;gap:10px;min-height:0;color:inherit;font-size:13px}",
      // 只接管当前可见任务视图的高度链；其他插件和统计页继续使用宿主页面滚动。
      ".wb-immersive-main:has(> .wb-inner > [data-view-id=tasks]:not([hidden]) .wbt-root){overflow:hidden;display:flex;flex-direction:column}",
      ".wb-immersive-main > .wb-inner:has(> [data-view-id=tasks]:not([hidden]) .wbt-root){flex:1;min-height:0;overflow:hidden}",
      ".wb-immersive-main > .wb-inner > [data-view-id=tasks]:not([hidden]):has(.wbt-root){display:flex;flex-direction:column;flex:1;min-height:0;overflow:hidden}",
      ".wbt-root{flex:1;overflow:hidden}.wbt-pathrow{flex:none;display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:0 0 2px}.wbt-tabledesc{flex:none;max-height:64px;overflow:auto}",
      ".wbt-tree-slot{flex:0 0 auto;display:flex;align-items:center}",
      ".wbt-grow{flex:1;min-width:0}",
      ".wbt-btn{border:1px solid var(--wbt-line);background:var(--wbt-surface);color:inherit;border-radius:var(--wb-radius-sm);padding:6px 11px;font-size:12.5px;cursor:pointer;white-space:nowrap;line-height:1.3;display:inline-flex;align-items:center;gap:5px}",
      ".wbt-svg{display:block;flex:none}",
      ".wbt-btn:hover{border-color:var(--wbt-accent)}",
      ".wbt-btn.primary{background:var(--wbt-accent);border-color:var(--wbt-accent);color:var(--dsw-alias-label-primary-inverted);font-weight:600}",
      ".wbt-btn.ghost{background:transparent}",
      ".wbt-btn.danger{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in oklab,var(--dsw-alias-state-error-primary) 45%,transparent)}",
      ".wbt-btn:disabled{opacity:.5;cursor:not-allowed}",
      ".wbt-input,.wbt-select,.wbt-textarea{border:1px solid var(--wbt-line);background:transparent;color:inherit;border-radius:8px;padding:7px 10px;font-size:13px;outline:none;min-width:0}",
      ".wbt-input:focus,.wbt-select:focus,.wbt-textarea:focus-visible{border-color:var(--wbt-accent)}",
      ".wbt-input:focus-visible,.wbt-select:focus-visible,.wbt-textarea:focus-visible{outline:none !important;border-color:var(--wbt-accent) !important;box-shadow:0 0 0 3px color-mix(in oklab,var(--wbt-accent) 18%,transparent) !important}",
      ".wbt-btn:focus-visible,.wbt-icon:focus-visible,.wbt-tw:focus-visible,.wbt-tab:focus-visible,.wbt-tacts button:focus-visible,.wbt-addbtn:focus-visible,.wbt-search-clear:focus-visible{outline:2px solid color-mix(in oklab,var(--wbt-accent) 55%,transparent);outline-offset:1px}",
      ".wbt-search{width:220px;max-width:46vw}",
      ".wbt-body{display:flex;gap:14px;align-items:stretch;min-height:0;flex:1;overflow:hidden}",
      ".wbt-filter-panel{flex:0 0 248px;width:248px;min-width:0;max-height:100%;overflow-y:auto;overscroll-behavior:contain;border:1px solid var(--wbt-line);border-radius:10px;background:var(--wbt-bg);box-sizing:border-box;padding:12px}",
      ".wbt-filter-content{display:flex;flex-direction:column;gap:12px}.wbt-filter-toggle{display:none}.wbt-filter-group{display:flex;flex-direction:column;gap:8px;min-width:0;margin:0;padding:10px 0;border:0;border-bottom:1px solid var(--wbt-line)}.wbt-filter-group legend{font-weight:600;padding:0}.wbt-filter-search{display:flex;gap:4px}.wbt-filter-search input{width:100%;min-width:0}.wbt-filter-panel .wbt-check{white-space:normal}.wbt-filter-panel .wbt-tagmenu{position:static;width:100%;box-sizing:border-box;max-height:240px}.wbt-filter-panel .wbt-tagfilter{flex-wrap:wrap}.wbt-filter-panel input:disabled{opacity:.45;cursor:not-allowed}.wbt-filter-panel .wbt-mhint{margin:0;line-height:1.6}.wbt-filter-panel .wbt-field input{width:100%;box-sizing:border-box}",
      ".wbt-limit-row{display:flex;flex-direction:column;gap:4px;min-width:0}.wbt-limit-head{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;min-width:0}.wbt-limit-hint{margin:0;font-size:11.5px;line-height:1.6;opacity:.65;overflow-wrap:anywhere}.wbt-limit-head>strong{font-weight:560;font-size:12.5px;flex:none}.wbt-limit-fields{display:flex;align-items:flex-start;gap:4px;min-width:0}.wbt-limit-fields .wbctl-num{flex:1 1 0;min-width:0;width:0}.wbt-limit-fields .wbctl-num-box{width:100%}.wbt-limit-fields .wbctl-num-input{width:100%;box-sizing:border-box;text-align:center;padding:6px 4px;border-radius:8px;border-color:var(--wbt-line);background-color:var(--wbt-surface)}.wbt-limit-fields>span{flex:none;opacity:.55;font-size:11.5px}.wbt-limit-fields .wbt-limit-join{padding-top:7px}.wbt-limit-fields .wbt-limit-clear{margin-top:1px}.wbt-limit-clear{flex:none;padding:2px 6px;line-height:1.2}.wbt-limit-fields .wbctl-num-err{overflow-wrap:anywhere}.wbt-limit-unit{font-size:11px;opacity:.55;overflow-wrap:anywhere;min-width:0}",
      ".wbt-presets{gap:6px}.wbt-preset-list{display:flex;flex-wrap:wrap;gap:6px}.wbt-preset{padding:4px 9px;border:1px solid var(--wbt-line);border-radius:999px;background:var(--wbt-surface);color:inherit;font-size:12px;line-height:1.5;white-space:normal}.wbt-preset:hover{border-color:var(--wbt-accent)}.wbt-preset.active{background:var(--wbt-accent);border-color:var(--wbt-accent);color:var(--dsw-alias-label-primary-inverted)}.wbt-preset:focus-visible{outline:2px solid var(--wbt-accent);outline-offset:2px}.wbt-target-group{gap:8px}",
      ".wbt-status-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 8px}.wbt-status-grid .wbt-check{min-width:0;overflow-wrap:anywhere}.wbt-pathrow>.wbt-sum{flex:none;white-space:nowrap}",
      ".wbt-nav{display:flex;flex-direction:column;gap:2px;flex:0 0 138px;width:138px;padding:3px 0;border-right:1px solid var(--wbt-line)}",
      ".wbt-content{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;border:1px solid var(--wbt-line);border-radius:10px;background:var(--wbt-surface);overflow:hidden}.wbt-list-scroll{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:10px;scrollbar-gutter:stable}.wbt-content>.wbt-pager{flex:none;margin:0;padding:8px 10px;border-top:1px solid var(--wbt-line)}",
      ".wbt-nav-sep{height:1px;background:var(--wbt-line);margin:5px 9px;opacity:.7}",
      ".wbt-tab{display:flex;align-items:center;text-align:left;width:100%;border:none;background:transparent;color:inherit;opacity:.62;border-radius:8px;padding:8px 10px;cursor:pointer;font-size:12.5px;line-height:1.35;transition:background .12s ease,color .12s ease,opacity .12s ease}",
      ".wbt-tab:hover{opacity:1;background:color-mix(in oklab,currentColor 7%,transparent)}",
      ".wbt-tab.on{opacity:1;font-weight:650;background:color-mix(in oklab,var(--wbt-accent) 15%,transparent);color:var(--wbt-accent);box-shadow:inset 2px 0 0 var(--wbt-accent)}",
      ".wbt-filters{display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:12px;opacity:.85}",
      ".wbt-check{display:inline-flex;align-items:center;gap:4px;cursor:pointer;white-space:nowrap}",
      ".wbt-check input{accent-color:var(--wbt-accent)}",
      ".wbt-crumb{display:flex;align-items:center;gap:3px;flex-wrap:wrap;font-size:12px;opacity:.8}",
      ".wbt-crumb button{border:none;background:none;color:inherit;cursor:pointer;padding:2px 4px;border-radius:5px;font-size:12px}",
      ".wbt-crumb button:hover{background:color-mix(in oklab,currentColor 9%,transparent)}",
      ".wbt-crumb .sep{opacity:.35}",
      ".wbt-list{display:flex;flex-direction:column;gap:7px;min-height:0}",
      ".wbt-item{display:flex;gap:12px;align-items:flex-start;border:1px solid var(--wbt-line);border-radius:var(--wb-radius-card);background:var(--wbt-surface);padding:var(--wb-space-md);min-width:0;max-width:100%;box-sizing:border-box;min-height:0;overflow:hidden;overflow-wrap:anywhere;transition:border-color .14s ease,box-shadow .14s ease}",
      ".wbt-item:hover{border-color:color-mix(in oklab,var(--wbt-accent) 30%,var(--wbt-line));box-shadow:0 2px 10px color-mix(in oklab,var(--wbt-accent) 10%,transparent)}",
      ".wbt-item.closed{opacity:.62}",
      ".wbt-item.closed .wbt-title{text-decoration:line-through}",
      ".wbt-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}",
      ".wbt-item-id{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;line-height:1.4;letter-spacing:.2px;opacity:.55;color:inherit;user-select:text;-webkit-user-select:text;overflow-wrap:anywhere;word-break:break-all;border-top:1px dashed color-mix(in oklab,var(--wbt-line) 80%,transparent);margin-top:2px;padding-top:5px;cursor:text}",
      ".wbt-item-id:hover{opacity:.8}",
      ".wbt-chead{display:flex;align-items:flex-start;gap:10px;min-width:0}",
      ".wbt-line1{display:flex;align-items:center;gap:6px;min-width:0;flex-wrap:wrap;flex:1 1 auto}",
      ".wbt-title{font-weight:620;font-size:14px;line-height:1.38;letter-spacing:.1px;word-break:break-word;overflow-wrap:anywhere;max-width:100%}",
      require_description().css + require_visual_tokens(),
      ".wbt-foot{display:flex;align-items:center;gap:6px 12px;flex-wrap:wrap;margin-top:1px}",
      ".wbt-meta{display:flex;gap:4px 12px;flex-wrap:wrap;font-size:11.5px;opacity:.64;min-width:0;max-width:100%;font-variant-numeric:tabular-nums}",
      ".wbt-meta b{font-weight:560;opacity:.9;margin-right:1px}",
      ".wbt-path{display:flex;gap:3px;flex-wrap:wrap;align-items:center;font-size:11.5px;opacity:.58}",
      ".wbt-taskpath{display:flex;align-items:center;gap:6px;margin-top:3px;min-width:0;max-width:100%;overflow:hidden}",
      ".wbt-taskpath .wbt-path{flex:1 1 auto;flex-wrap:nowrap;overflow:hidden;min-width:0;gap:0;opacity:.52;-webkit-mask-image:linear-gradient(90deg,currentColor 91%,transparent);mask-image:linear-gradient(90deg,currentColor 91%,transparent)}",
      ".wbt-taskpath .wbt-path button{white-space:nowrap}",
      ".wbt-taskpath .wbt-path .sep{margin:0 1px;opacity:.4}",
      ".wbt-review{margin-top:5px;font-size:12.5px;line-height:1.6;white-space:pre-wrap;word-break:break-word;overflow-wrap:anywhere;max-width:100%;box-sizing:border-box;padding:6px 10px;border-radius:0 8px 8px 0;border-left:2px solid color-mix(in oklab,var(--wbt-accent) 42%,transparent);background:color-mix(in oklab,var(--wbt-accent) 6%,transparent)}",
      ".wbt-path button{border:none;background:none;color:inherit;padding:2px 3px;border-radius:5px;cursor:pointer;font-size:11.5px;display:inline-flex;align-items:center;gap:4px;line-height:1.2;min-width:0;max-width:100%;overflow:hidden;text-overflow:ellipsis}",
      ".wbt-path button .wbt-svg{opacity:.7;margin-top:-1px}",
      ".wbt-path button:hover{background:color-mix(in oklab,currentColor 8%,transparent);text-decoration:underline}",
      ".wbt-prio{font-size:10px;font-weight:650;padding:2px 6px;border-radius:999px;border:none;background:color-mix(in oklab,currentColor 12%,transparent);opacity:.92;flex:none;font-variant-numeric:tabular-nums}",
      ".wbt-prio.high{color:var(--dsw-alias-state-error-primary)}.wbt-prio.mid{color:var(--dsw-alias-state-warn-primary)}.wbt-prio.low{color:var(--dsw-alias-label-tertiary)}",
      ".wbt-tag{font-size:11.5px;line-height:1.5;padding:0 6px;border-radius:999px;background:color-mix(in oklab,var(--wbt-accent) 12%,transparent);color:var(--wbt-accent);cursor:pointer;white-space:nowrap}",
      ".wbt-tag:hover{background:color-mix(in oklab,var(--wbt-accent) 22%,transparent)}",
      ".wbt-tags{display:flex;flex-wrap:wrap;align-items:center;gap:5px;margin-top:5px;min-width:0;max-width:100%}",
      ".wbt-metazone{display:flex;flex-direction:column;gap:4px;min-width:0;max-width:100%;margin-top:5px}",
      ".wbt-metazone > *{margin-top:0}",
      ".wbt-metazone + .wbt-desc{margin-top:7px}",
      ".wbt-wschips{display:flex;flex-wrap:wrap;gap:4px;min-width:0}",
      ".wbt-wschip{display:inline-flex;align-items:center;gap:4px;max-width:100%;padding:1px 8px;border-radius:999px;border:1px solid var(--wbt-line);background:color-mix(in oklab,var(--wbt-accent) 8%,transparent);font-size:11.5px;line-height:1.7}",
      ".wbt-wschip b{font-weight:560;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:22em}",
      ".wbt-wschip button{border:0;background:transparent;color:inherit;cursor:pointer;font-size:13px;line-height:1;padding:0 2px;opacity:.6}",
      ".wbt-wschip button:hover{opacity:1}",
      ".wbt-wschip-ro{opacity:.85;background:transparent}",
      ".wbt-wsfilter{width:100%}",
      ".wbt-wslist{display:flex;flex-direction:column;gap:1px;max-height:200px;overflow:auto;border:1px solid var(--wbt-line);border-radius:8px;padding:4px;background:var(--wbt-bg);box-sizing:border-box;min-width:0}",
      ".wbt-wsopt{display:flex;flex-direction:column;gap:2px;width:100%;text-align:left;border:1px solid transparent;background:transparent;color:inherit;font:inherit;padding:5px 8px;border-radius:6px;cursor:pointer;min-width:0;box-sizing:border-box}",
      ".wbt-wsopt:hover{background:color-mix(in oklab,var(--wbt-accent) 7%,transparent)}",
      ".wbt-wsopt.on{background:color-mix(in oklab,var(--wbt-accent) 11%,transparent);border-color:color-mix(in oklab,var(--wbt-accent) 40%,transparent)}",
      ".wbt-wsopt:focus-visible{outline:2px solid var(--wbt-accent);outline-offset:-2px}",
      ".wbt-wsopt-title{display:flex;align-items:center;gap:6px;min-width:0;font-size:12.5px;font-weight:560;line-height:1.35}",
      ".wbt-wsopt-name{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbt-wsopt-check{flex:none;font-size:11px;font-weight:700;color:var(--wbt-accent)}",
      ".wbt-wsopt-meta{display:flex;align-items:center;gap:6px;min-width:0;font-size:11px;opacity:.55;line-height:1.3}",
      ".wbt-wsopt-count{flex:none;font-variant-numeric:tabular-nums}",
      ".wbt-wsopt-meta code{flex:0 1 auto;min-width:0;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10.5px;background:color-mix(in oklab,currentColor 8%,transparent);border-radius:4px;padding:0 4px}",
      ".wbt-wsrow{display:flex;align-items:center;gap:6px;min-width:0}",
      ".wbt-wsrow .wbt-input{flex:1 1 auto;min-width:0}",
      ".wbt-wsrow .wbt-btn{flex:none}",
      ".wbt-wscreate{display:flex;flex-direction:column;gap:5px;min-width:0}",
      ".wbt-wscreate .wbt-input{width:100%;box-sizing:border-box}",
      ".wbt-hint{font-size:11.5px;opacity:.62;line-height:1.5;overflow-wrap:anywhere}",
      ".wbt-muted-link{opacity:.7;text-decoration-style:dashed}",
      ".wbt-wsmenu .wbt-tagopt{padding:5px 6px}",
      ".wbt-wsmenu .wbt-wsnone{border-top:1px dashed var(--wbt-line);margin-top:4px;padding-top:7px}",
      ".wbt-ws-group .wbt-check{min-width:0;overflow-wrap:anywhere}",
      ".wbt-ws-select{display:flex;flex-direction:column;gap:6px;min-width:0}",
      ".wbt-ws-select .wbt-picker-list{max-height:180px}",
      ".wbt-tagfilter{position:relative;display:flex;align-items:center;gap:5px;min-width:0}",
      ".wbt-tagfilter .wbt-btn.on{border-color:var(--wbt-accent);color:var(--wbt-accent);background:color-mix(in oklab,var(--wbt-accent) 12%,transparent)}",
      ".wbt-tagsearch{padding:0 0 6px}",
      ".wbt-tagsearch .wbt-input{width:100%;box-sizing:border-box;font-size:12.5px;padding:6px 9px}",
      ".wbt-tagsel{border-bottom:1px dashed var(--wbt-line);margin-bottom:6px;padding-bottom:5px}",
      ".wbt-tagsel-list{display:flex;flex-wrap:wrap;gap:4px;padding:0 2px 2px}",
      ".wbt-tagselitem{display:inline-flex;align-items:center;gap:4px;max-width:100%;border:1px solid color-mix(in oklab,var(--wbt-accent) 40%,transparent);background:color-mix(in oklab,var(--wbt-accent) 10%,transparent);color:var(--wbt-accent);border-radius:999px;padding:2px 7px;font-size:11.5px;cursor:pointer;font-family:inherit}",
      ".wbt-tagselitem .wbt-tagnm{max-width:150px}",
      ".wbt-tagx{opacity:.7;font-size:12px;line-height:1}",
      ".wbt-taglist{max-height:236px;overflow:auto;overscroll-behavior:contain}",
      ".wbt-tagmore{font-size:11px;opacity:.5;text-align:center;padding:6px 0 2px}",
      ".wbt-tagmenu{position:absolute;z-index:60;top:calc(100% + 6px);right:0;width:236px;max-height:320px;overflow:auto;padding:8px;border-radius:10px;border:1px solid var(--wbt-line);box-shadow:0 14px 34px rgba(26,20,12,.2);background-color:var(--wbt-bg);background-image:linear-gradient(var(--wbt-bg),var(--wbt-bg)),linear-gradient(var(--wbt-bg),var(--wbt-bg));-webkit-backdrop-filter:blur(24px) saturate(1.4);backdrop-filter:blur(24px) saturate(1.4)}",
      ".wbt-tagmenu-head{display:flex;align-items:center;gap:6px;font-size:11px;opacity:.6;padding:2px 4px 7px}",
      ".wbt-tagopt{display:flex;align-items:center;gap:7px;padding:6px;border-radius:6px;cursor:pointer;font-size:12.5px}",
      ".wbt-tagopt:hover{background:color-mix(in oklab,currentColor 7%,transparent)}",
      ".wbt-tagopt input{margin:0;accent-color:var(--wbt-accent)}",
      ".wbt-mini{appearance:none;border:0;background:transparent;color:inherit;border-radius:4px;cursor:pointer;font-size:11.5px;line-height:1;padding:3px 5px;font-family:inherit;opacity:.7}",
      ".wbt-mini:hover{background:color-mix(in oklab,currentColor 8%,transparent);opacity:1}",
      ".wbt-note{font-size:11.5px;opacity:.6;padding:6px}",
      ".wbt-tagcnt{font-size:10.5px;opacity:.55;font-variant-numeric:tabular-nums;margin-left:auto}",
      ".wbt-tagnm{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbt-badge{font-size:10.5px;padding:1px 6px;border-radius:999px;border:none;background:color-mix(in oklab,currentColor 9%,transparent);opacity:.86;white-space:nowrap}",
      '.wbt-badge::before{content:"";display:inline-block;width:5px;height:5px;border-radius:50%;background:currentColor;margin-right:4px;vertical-align:1px;opacity:.8}',
      ".wbt-badge.active{color:var(--dsw-alias-brand-primary)}",
      ".wbt-badge.done{color:var(--dsw-alias-state-success-primary)}",
      ".wbt-badge.shutdown{color:var(--dsw-alias-label-tertiary)}.wbt-badge.restarted{color:var(--dsw-alias-state-business-primary)}.wbt-badge.claimed{color:var(--dsw-alias-state-warning-primary)}",
      ".wbt-ops{display:flex;gap:3px;align-items:center;flex-wrap:wrap;flex:0 1 auto;min-width:0;max-width:100%;justify-content:flex-end;padding-top:1px}",
      ".wbt-icon{border:none;background:color-mix(in oklab,currentColor 5%,transparent);color:inherit;width:24px;height:24px;border-radius:6px;cursor:pointer;font-size:12.5px;line-height:1;display:inline-flex;align-items:center;justify-content:center;flex:none;opacity:.7;padding:0}",
      ".wbt-icon:hover{opacity:1;background:color-mix(in oklab,var(--wbt-accent) 13%,transparent);color:var(--wbt-accent)}",
      ".wbt-icon.danger:hover{background:color-mix(in oklab,var(--dsw-alias-state-error-primary) 12%,transparent);color:var(--dsw-alias-state-error-primary)}",
      ".wbt-ops .wbt-btn{border-color:transparent;background:transparent;padding:5px 8px;font-size:12px;border-radius:7px;opacity:.72}",
      ".wbt-ops .wbt-btn:hover{opacity:1;background:color-mix(in oklab,currentColor 7%,transparent)}",
      ".wbt-ops .wbt-act-done{color:var(--dsw-alias-state-success-primary);background:color-mix(in oklab,var(--dsw-alias-state-success-primary) 10%,transparent);opacity:.96}",
      ".wbt-ops .wbt-act-done:hover{background:color-mix(in oklab,var(--dsw-alias-state-success-primary) 16%,transparent)}",
      ".wbt-ops .wbt-act-close{color:var(--dsw-alias-state-error-primary)}",
      ".wbt-ops .wbt-act-close:hover{background:color-mix(in oklab,var(--dsw-alias-state-error-primary) 10%,transparent)}",
      ".wbt-empty{border:1px dashed var(--wbt-line);border-radius:11px;padding:34px 12px;text-align:center;opacity:.5;font-size:12.5px}",
      ".wbt-err{font-size:12.5px;color:var(--dsw-alias-state-error-primary);line-height:1.5}",
      ".wbt-pager{display:flex;gap:8px;align-items:center;justify-content:flex-end;font-size:12px;opacity:.8;flex-wrap:wrap}",
      ".wbt-drawer-mask{position:fixed;inset:0;z-index:800;display:flex;background:rgba(26,20,12,.26);animation:wbt-fade .16s ease}",
      ".wbt-drawer{width:max(392px,50vw);max-width:94vw;flex:none;box-sizing:border-box;height:100%;display:flex;flex-direction:column;background-color:var(--wbt-bg);background-image:linear-gradient(var(--wbt-bg),var(--wbt-bg)),linear-gradient(var(--wbt-bg),var(--wbt-bg)),linear-gradient(var(--wbt-bg),var(--wbt-bg));-webkit-backdrop-filter:blur(30px) saturate(1.4);backdrop-filter:blur(30px) saturate(1.4);border-right:1px solid var(--wbt-line);box-shadow:0 24px 70px rgba(26,20,12,.3);animation:wbt-slide .18s ease}",
      ".wbt-drawer-head{display:flex;align-items:center;gap:8px;padding:14px 16px 10px}",
      ".wbt-drawer-head>.wbt-svg{opacity:.7}",
      ".wbt-drawer-title{display:flex;align-items:baseline;gap:8px;flex:1;min-width:0}",
      ".wbt-drawer-title b{font-size:14px;font-weight:650;letter-spacing:.2px}",
      ".wbt-drawer-meta{font-size:11px;opacity:.5;white-space:nowrap;font-variant-numeric:tabular-nums}",
      ".wbt-drawer-search{padding:0 14px 8px;display:flex;align-items:center;gap:6px}",
      ".wbt-search-clear{flex:none;width:26px;height:26px;border:none;background:color-mix(in oklab,currentColor 6%,transparent);color:inherit;border-radius:7px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;opacity:.6;padding:0}",
      ".wbt-search-clear:hover{opacity:1;background:color-mix(in oklab,currentColor 11%,transparent)}",
      ".wbt-drawer-search .wbt-input{width:100%;box-sizing:border-box;padding:6px 9px;font-size:12.5px;border-radius:8px;background:color-mix(in oklab,currentColor 4%,transparent)}",
      ".wbt-drawer-body{flex:1;overflow:auto;padding:2px 8px 18px}",
      ".wbt-drawer-foot{display:flex;flex-direction:column;gap:7px;padding:10px 14px 12px;border-top:1px solid var(--wbt-line)}",
      ".wbt-drawer-acts{display:flex;gap:6px}",
      ".wbt-addbtn{display:inline-flex;align-items:center;gap:5px;border:1px solid var(--wbt-line);background:color-mix(in oklab,currentColor 3%,transparent);color:inherit;font:inherit;font-size:11.5px;line-height:1;padding:7px 11px;border-radius:8px;cursor:pointer;opacity:.78;transition:opacity .12s ease,background .12s ease,border-color .12s ease,color .12s ease}",
      ".wbt-addbtn:hover{opacity:1;border-color:color-mix(in oklab,var(--wbt-accent) 42%,transparent);color:var(--wbt-accent);background:color-mix(in oklab,var(--wbt-accent) 10%,transparent)}",
      ".wbt-drawer-hint{font-size:10.5px;opacity:.45;line-height:1.55}",
      ".wbt-tree-row{display:flex;align-items:center;gap:1px;border-radius:8px;padding:0 4px 0 2px;height:30px;position:relative}",
      ".wbt-tree-row:hover{background:color-mix(in oklab,currentColor 6%,transparent)}",
      ".wbt-tree-row.sel{background:color-mix(in oklab,var(--wbt-accent) 13%,transparent)}",
      '.wbt-tree-row.sel::before{content:"";position:absolute;left:-4px;top:7px;bottom:7px;width:2.5px;border-radius:2px;background:var(--wbt-accent)}',
      ".wbt-tree-row.sel .nm{color:var(--wbt-accent);font-weight:620}",
      ".wbt-tree-row.drop{outline:1px dashed var(--wbt-accent);outline-offset:-1px}",
      ".wbt-tw{width:16px;height:30px;border:none;background:none;color:inherit;cursor:pointer;opacity:.45;flex:none;display:inline-flex;align-items:center;justify-content:center;padding:0}",
      ".wbt-tw:hover{opacity:.9}",
      ".wbt-tw.void{visibility:hidden;cursor:default}",
      ".wbt-ti{display:inline-flex;align-items:center;justify-content:center;width:16px;flex:none;opacity:.55}",
      ".wbt-tree-row.sel .wbt-ti{opacity:.95}",
      ".wbt-tn{flex:1;min-width:0;height:100%;display:flex;align-items:center;gap:5px;cursor:pointer;font-size:12.5px}",
      ".wbt-tn .nm{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbt-tcnt{font-size:10px;opacity:.38;font-variant-numeric:tabular-nums;flex:none}",
      ".wbt-tdesc{font-size:11px;opacity:.42;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:0 1 auto;max-width:150px}",
      ".wbt-tabledesc{margin:0 0 8px 2px;padding:6px 10px;border-left:2px solid color-mix(in oklab,var(--wbt-accent) 32%,transparent);border-radius:0 8px 8px 0;background:color-mix(in oklab,var(--wbt-accent) 6%,transparent);font-size:12px;line-height:1.6;opacity:.8;white-space:pre-wrap;max-width:110ch}",
      ".wbt-tacts{display:flex;gap:0;opacity:0;flex:none;transition:opacity .12s ease}",
      ".wbt-tree-row:hover .wbt-tacts{opacity:1}",
      ".wbt-tacts button{border:none;background:none;color:inherit;cursor:pointer;width:23px;height:23px;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;opacity:.5;padding:0}",
      ".wbt-tacts button:hover{background:color-mix(in oklab,currentColor 11%,transparent);opacity:.95}",
      ".wbt-tacts button.wbt-danger:hover{color:var(--dsw-alias-state-error-primary);background:color-mix(in oklab,var(--dsw-alias-state-error-primary) 12%,transparent)}",
      "@keyframes wbt-fade{from{opacity:0}to{opacity:1}}",
      "@keyframes wbt-slide{from{transform:translateX(-14px);opacity:.5}to{transform:none;opacity:1}}",
      /* 窄档整屏 sheet：遮罩变页面背景，表单占满可用高度，指纹区固定为内边距。 */
      ".wbt-modal-mask.is-sheet{align-items:stretch;justify-content:stretch;padding:0;background:var(--wbt-bg)}",
      ".wbt-modal.wbov-sheet{width:auto;max-width:none;max-height:none;height:100%;border:0;border-radius:0;box-shadow:none;padding:14px 14px calc(14px + env(safe-area-inset-bottom,0px))}",
      ".wbt-modal.wbov-sheet .wbt-form{grid-template-columns:1fr}",
      ".wbt-modal.wbov-sheet .wbt-modal-foot,.wbt-modal.wbov-sheet .wbt-formfoot{position:sticky;bottom:0;background:var(--wbt-bg);padding-top:10px}",
      ".wbt-modal-mask{position:fixed;inset:0;background:rgba(0,0,0,.28);z-index:1000;display:flex;align-items:center;justify-content:center;padding:16px}",
      ".wbt-modal{width:560px;max-width:96vw;max-height:90vh;overflow:auto;background-color:var(--wbt-bg);background-image:linear-gradient(var(--wbt-bg),var(--wbt-bg)),linear-gradient(var(--wbt-bg),var(--wbt-bg)),linear-gradient(var(--wbt-bg),var(--wbt-bg));-webkit-backdrop-filter:blur(30px) saturate(1.4);backdrop-filter:blur(30px) saturate(1.4);border:1px solid var(--wbt-line);border-radius:14px;box-shadow:0 20px 60px rgba(26,20,12,.3);padding:15px 17px;display:flex;flex-direction:column;gap:11px}",
      ".wbt-modal.wide{width:820px}",
      ".wbt-modal-head{display:flex;align-items:center;gap:8px}",
      ".wbt-modal-head h3{margin:0;font-size:14.5px;font-weight:650;flex:1}",
      ".wbt-form{display:grid;grid-template-columns:1fr 1fr;gap:9px}",
      ".wbt-field{display:flex;flex-direction:column;gap:4px;font-size:12px;min-width:0}",
      ".wbt-field.full{grid-column:1 / -1}",
      ".wbt-create-tl{grid-column:1 / -1;display:flex;flex-direction:column;gap:6px;min-width:0;padding:9px 10px;border:1px solid var(--wbt-line);border-radius:10px;background:color-mix(in oklab,var(--wbt-accent) 4%,transparent);box-sizing:border-box}",
      ".wbt-create-tl-head{display:flex;align-items:baseline;gap:8px;min-width:0;font-size:12px}",
      ".wbt-create-tl-head>span:first-child{font-weight:600}",
      ".wbt-create-tl-hint{font-size:11px;opacity:.55;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbt-create-tl .wbt-timeline-picker{display:flex;flex-direction:column;gap:6px;min-width:0}",
      ".wbt-create-tl .wbt-picker-list{max-height:180px;scrollbar-gutter:stable}",
      ".wbt-create-tl .wbt-timeline-pager{margin-top:4px;font-size:11.5px}",
      // 标签步：已选 chip + 共享勾选清单 + 新标签输入，清单限高内部滚动。
      ".wbt-tagpick{display:flex;flex-direction:column;gap:8px;min-width:0}",
      ".wbt-tagchips{display:flex;flex-wrap:wrap;gap:6px}",
      ".wbt-tagchip{display:inline-flex;align-items:center;gap:6px;padding:3px 8px;border:1px solid var(--wbt-line);border-radius:999px;background:color-mix(in oklab,var(--wbt-accent) 10%,transparent);color:inherit;font:inherit;font-size:12px;cursor:pointer}",
      ".wbt-tagchip:hover{border-color:var(--wbt-accent)}",
      ".wbt-tagchip-x{opacity:.55;font-size:12px}",
      ".wbt-tagpick .wbck-list{max-height:220px}",
      ".wbt-tagnew{display:flex;gap:8px;align-items:center}",
      ".wbt-tagnew .wbt-input{flex:1;min-width:0}",
      ".wbt-field>span{opacity:.62;font-size:11.5px}.wbt-field>span.wbctl-num{opacity:1;font-size:12px;align-self:stretch}.wbt-field .wbt-difficulty-num{width:110px}",
      ".wbt-modal-foot{display:flex;gap:8px;justify-content:flex-end;align-items:center;margin-top:2px}",
      // 预览面板：只让内容区滚动，头部标题与右上角 × 固定不动（滚动壳限定在 .wbt-preview，不影响其它弹窗）。
      ".wbt-preview{overflow:hidden}",
      ".wbt-preview-head{flex:none}",
      ".wbt-preview-body{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding-right:2px;scrollbar-width:thin;scrollbar-color:color-mix(in oklab,var(--wbt-line) 85%,transparent) transparent}",
      ".wbt-preview-body::-webkit-scrollbar{width:10px;height:10px}",
      ".wbt-preview-body::-webkit-scrollbar-track{background:transparent}",
      ".wbt-preview-body::-webkit-scrollbar-thumb{background-color:color-mix(in oklab,var(--wbt-line) 78%,transparent);border-radius:999px;border:3px solid transparent;background-clip:content-box}",
      ".wbt-preview-body::-webkit-scrollbar-thumb:hover{background-color:color-mix(in oklab,var(--wbt-line) 100%,transparent)}",
      ".wbt-preview-body::-webkit-scrollbar-corner{background:transparent}",
      ".wbt-timeline{display:flex;flex-direction:column;gap:0;margin:2px 0}",
      ".wbt-tl-item{display:flex;gap:9px;min-height:40px}",
      ".wbt-tl-rail{width:12px;display:flex;flex-direction:column;align-items:center;flex:none}",
      ".wbt-tl-dot{width:8px;height:8px;border-radius:50%;background:var(--wbt-accent);margin-top:5px}",
      ".wbt-tl-line{width:1px;flex:1;background:var(--wbt-line)}",
      ".wbt-tl-body{padding:0 0 10px;min-width:0;flex:1}",
      ".wbt-tl-title{font-weight:600;font-size:12.5px}",
      ".wbt-tl-meta{font-size:11px;opacity:.58;display:flex;gap:7px;flex-wrap:wrap;margin-top:2px}",
      ".wbt-selbar .wbt-act-del{color:var(--dsw-alias-state-error-primary);background:color-mix(in oklab,var(--dsw-alias-state-error-primary) 9%,transparent)}",
      ".wbt-selbar .wbt-act-del:hover{background:color-mix(in oklab,var(--dsw-alias-state-error-primary) 16%,transparent)}",
      ".wbt-selbar{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:900;display:flex;gap:8px;align-items:center;background-color:var(--wbt-bg);background-image:linear-gradient(var(--wbt-bg),var(--wbt-bg)),linear-gradient(var(--wbt-bg),var(--wbt-bg)),linear-gradient(var(--wbt-bg),var(--wbt-bg));-webkit-backdrop-filter:blur(30px) saturate(1.4);backdrop-filter:blur(30px) saturate(1.4);border:1px solid var(--wbt-line);box-shadow:0 10px 34px rgba(26,20,12,.24);border-radius:12px;padding:8px 11px;max-width:94vw;flex-wrap:wrap}",
      ".wbt-toast{position:fixed;left:50%;bottom:70px;transform:translateX(-50%);z-index:1100;background:var(--dsw-alias-toast-bg);color:var(--dsw-alias-toast-label);border-radius:9px;padding:8px 14px;font-size:12.5px;box-shadow:0 8px 24px rgba(0,0,0,.25);max-width:90vw;text-align:center}",
      ".wbt-stars{color:var(--dsw-alias-state-warn-primary);font-size:11px;letter-spacing:.5px;white-space:nowrap}",
      ".wbt-sum{display:flex;gap:5px;flex-wrap:wrap;font-size:11px;opacity:.55}",
      ".wbt-nowrap{white-space:nowrap}",
      ".wbt-row{display:flex;gap:6px;align-items:center;flex-wrap:wrap}",
      ".wbt-split{display:flex;gap:12px;align-items:flex-start}",
      ".wbt-col{flex:1;min-width:0}",
      ".wbt-mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px}",
      ".wbt-pill{font-size:11px;padding:2px 7px;border-radius:999px;background:color-mix(in oklab,var(--wbt-accent) 12%,transparent);color:var(--wbt-accent)}",
      ".wbt-mhint{font-size:11.5px;opacity:.62;line-height:1.5}",
      ".wbt-modal.batch{width:min(720px,96vw);gap:9px}",
      ".wbt-table-picker{display:flex;flex-direction:column;gap:8px;min-width:0}.wbt-picker-detail{white-space:pre-wrap;overflow-wrap:anywhere;min-width:0;line-height:1.6;font-size:12px}.wbt-bpick.keyboard{outline:1px solid var(--wbt-accent);outline-offset:-2px}",
      ".wbt-batch{display:flex;flex-direction:column;gap:8px;min-height:0}",
      ".wbt-batch-body{display:flex;flex-direction:column;gap:1px;border:1px solid var(--wbt-line);border-radius:10px;padding:5px;max-height:min(52vh,420px);overflow:auto;overscroll-behavior:contain}",
      ".wbt-bpick{display:flex;align-items:flex-start;gap:8px;width:100%;text-align:left;border:1px solid transparent;background:transparent;color:inherit;font:inherit;font-size:12.5px;padding:7px 9px;border-radius:8px;cursor:pointer;min-width:0;line-height:1.45}",
      ".wbt-bpick:hover{background:color-mix(in oklab,var(--wbt-accent) 8%,transparent)}",
      ".wbt-bpick.on{background:color-mix(in oklab,var(--wbt-accent) 13%,transparent);border-color:color-mix(in oklab,var(--wbt-accent) 40%,transparent)}",
      ".wbt-bpick input{margin:3px 0 0;flex:none;accent-color:var(--wbt-accent)}",
      ".wbt-bpick-ind{flex:none;align-self:stretch}",
      ".wbt-bpick-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}",
      ".wbt-bpick-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbt-bpick.wrap .wbt-bpick-name{white-space:normal;word-break:break-word}",
      ".wbt-bpick-meta{font-size:11px;opacity:.55;font-variant-numeric:tabular-nums;display:flex;gap:6px;align-items:center;min-width:0}",
      ".wbt-bpick-meta code{font-family:inherit;opacity:.85;background:color-mix(in oklab,currentColor 8%,transparent);border-radius:4px;padding:0 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:190px}",
      ".wbt-bpick-check{flex:none;width:16px;display:inline-flex;justify-content:center;color:var(--wbt-accent);opacity:.95;padding-top:2px}",
      ".wbt-bgroup{display:flex;align-items:center;gap:6px;font-size:11px;font-weight:560;opacity:.5;padding:7px 9px 2px}",
      ".wbt-bgroup .wbt-svg{opacity:.7}",
      ".wbt-batch-sel{display:flex;align-items:center;gap:6px;font-size:11.5px;opacity:.62;min-width:0}",
      ".wbt-batch-sel b{font-weight:600;opacity:.95;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}",
      ".wbt-batch-empty{font-size:12px;opacity:.5;text-align:center;padding:22px 8px}",
      ".wbt-danger{color:var(--dsw-alias-state-error-primary)}",
      ".wbt-countdown{display:inline-flex;align-items:center;gap:3px;margin-left:5px;padding:1px 6px 1px 5px;border-radius:6px;font-size:10.5px;font-weight:600;letter-spacing:.2px;color:var(--dsw-alias-state-error-primary);background:color-mix(in oklab,var(--dsw-alias-state-error-primary) 9%,transparent);border:1px solid color-mix(in oklab,var(--dsw-alias-state-error-primary) 20%,transparent);vertical-align:1px}",
      '.wbt-countdown .wbt-cd-num{font-variant-numeric:tabular-nums;font-feature-settings:"tnum"}',
      ".wbt-countdown.soon{background:color-mix(in oklab,var(--dsw-alias-state-error-primary) 14%,transparent);border-color:color-mix(in oklab,var(--dsw-alias-state-error-primary) 32%,transparent)}",
      ".wbt-countdown.overdue{color:var(--dsw-alias-label-primary-inverted);background:var(--dsw-alias-state-error-primary);border-color:transparent}",
      ":where([data-wb-lt760]) .wbt-body{flex-direction:column;gap:8px}:where([data-wb-lt760]) .wbt-nav{flex-direction:row;width:100%;flex:0 0 auto;overflow-x:auto;border-right:none;border-bottom:1px solid var(--wbt-line);padding:0 0 6px}:where([data-wb-lt760]) .wbt-tab{width:auto;white-space:nowrap;padding:6px 9px}:where([data-wb-lt760]) .wbt-tab.on{box-shadow:inset 0 -2px 0 var(--wbt-accent)}:where([data-wb-lt760]) .wbt-nav-sep{width:1px;height:18px;flex:none;margin:auto 4px}:where([data-wb-lt760]) .wbt-tree-slot{flex:0 0 auto;width:auto;margin-right:0}:where([data-wb-lt760]) .wbt-pathrow .wbt-search{flex:1 1 160px;max-width:none}",
      ":where([data-wb-lt760]) .wbt-filter-panel{width:100%;flex:0 0 auto;padding:8px;max-height:40%}:where([data-wb-lt760]) .wbt-filter-toggle{display:inline-flex}:where([data-wb-lt760]) .wbt-filter-panel:not(.expanded) .wbt-filter-content{display:none}:where([data-wb-lt760]) .wbt-filter-panel.expanded .wbt-filter-content{padding-top:10px}:where([data-wb-lt760]) .wbt-content{width:100%;box-sizing:border-box}",
      ":where([data-wb-lt640]) .wbt-form{grid-template-columns:1fr}:where([data-wb-lt640]) .wbt-drawer{width:94vw}:where([data-wb-lt640]) .wbt-search{width:100%}:where([data-wb-lt640]) .wbt-item{padding:9px}:where([data-wb-lt640]) .wbt-ops{width:100%;justify-content:flex-end}",
      // ── 插槽贡献：渲染在别的插件的界面里（如邮件详情动作条） ──
      // 那里没有 .wbt-root，--wbt-* 变量不存在，所以每个变量都带主题变量兜底。
      ".wbt-metazone:empty{display:none}",
      ".wbtx-slot{position:relative;display:inline-flex;align-items:center;gap:6px}",
      ".wbtx-slot-btn{font-size:12.5px;white-space:nowrap}",
      ".wbtx-slot-btn[aria-expanded=true]{border-color:var(--wbt-accent,var(--wb-accent));color:var(--wbt-accent,var(--wb-accent))}",
      ".wbtx-slot-panel{position:absolute;top:calc(100% + 6px);right:0;z-index:40;display:flex;flex-direction:column;gap:8px;width:264px;padding:10px;border-radius:10px;border:1px solid var(--wbt-line,var(--wb-border));background:var(--dsw-alias-bg-layer-1,var(--wb-card,transparent));box-shadow:0 12px 28px color-mix(in oklab,var(--wbt-line,var(--wb-border)) 60%,transparent);text-align:left}",
      ".wbtx-slot-row{display:flex;flex-direction:column;gap:4px;font-size:11.5px;color:var(--wbt-muted,var(--wb-muted))}",
      ".wbtx-slot-input{width:100%;box-sizing:border-box;font-size:12.5px}",
      ".wbtx-slot-muted{font-size:12px;color:var(--wbt-muted,var(--wb-muted))}",
      ".wbtx-slot-foot{display:flex;justify-content:flex-end;gap:8px}",
      ".wbtx-slot-done{display:inline-flex;align-items:center;gap:8px;font-size:12px}",
      ".wbtx-slot-note{color:var(--wbt-muted,var(--wb-muted))}",
      ".wbtx-slot-link{border:0;background:transparent;padding:0;font:inherit;font-size:12px;color:var(--wbt-accent,var(--wb-accent));cursor:pointer;text-decoration:underline}",
      ".wbt-mailback{font-size:11.5px;padding:2px 7px}",
      require_overlay().sheetStyles,
      // 窄屏 chips 用 scroll-strip 的横滑容器：少了这份样式，chips 会退化成 block 然后换行。
      require_scroll_strip().styles,
      require_compact_styles()
    ].concat(require_filter_checklist_styles(), require_date_picker_styles()("wbt"), require_switch().styles, require_icon_toggle().styles, require_number_field().styles, require_stepper().styles, require_staged_dialog().styles, require_disclosure_styles(), require_panel_host().styles, require_sheet().styles, require_card_list().styles, require_sticky_bar().styles).join("\n");
  }
});

// packages/addons/tasks/client/timeline/timeline-styles.cjs
var require_timeline_styles = __commonJS({
  "packages/addons/tasks/client/timeline/timeline-styles.cjs"(exports2, module2) {
    "use strict";
    module2.exports = [
      ".wbt-timeline-view{padding:0;color:inherit;box-sizing:border-box;overflow:auto}",
      ".wbt-timeline-toolbar,.wbt-timeline-search,.wbt-timeline-pager,.wbt-timeline-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
      ".wbt-timeline-toolbar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:12px}",
      ".wbt-timeline-toolbar-main{display:flex;align-items:center;gap:8px;flex:1 1 320px;min-width:0;flex-wrap:wrap}",
      ".wbt-timeline-toolbar-main .wbt-timeline-search{flex:1 1 220px;min-width:0}",
      ".wbt-timeline-toolbar-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-left:auto}",
      ".wbt-timeline-columns{display:grid;grid-template-columns:minmax(240px,32%) minmax(0,1fr);gap:12px;align-items:start}",
      /* 窄档：两列改上下，列表按内容高度、成员占剩余空间，各自滚动。 */
      ".wbt-compact .wbt-timeline-columns{display:flex;flex-direction:column;gap:12px}",
      ".wbt-compact .wbt-timeline-left,.wbt-compact .wbt-timeline-right{width:100%;padding:12px}",
      ".wbt-compact .wbt-timeline-list{max-height:45vh}",
      ".wbt-timeline-left,.wbt-timeline-right{min-width:0;border:1px solid var(--wbt-line);border-radius:var(--wb-radius-card,10px);padding:12px}",
      ".wbt-timeline-search input{min-width:0;flex:1}",
      ".wbt-timeline-list{max-height:840px;overflow:auto;overscroll-behavior:contain}.wbt-timeline-left>.wbt-timeline-list,.wbt-timeline-left>.wbt-err{margin-top:2px}.wbt-timeline-view .wbt-timeline-option{position:relative;box-sizing:border-box;min-height:56px;padding:10px 12px;border:0;border-bottom:1px solid var(--wbt-line);border-radius:var(--wb-radius-sm,6px);display:flex;flex-direction:column;gap:4px;cursor:pointer;color:inherit;background:transparent;background-image:none}",
      ".wbt-timeline-option-title{display:flex;gap:8px;align-items:center;min-width:0}.wbt-timeline-option-title strong{font-size:13px;font-weight:560;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}.wbt-timeline-option>span{font-size:11.5px;opacity:.6;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}",
      ".wbt-timeline-option>.wbt-timeline-excerpt{display:block;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      ".wbt-timeline-view .wbt-timeline-option.current{box-shadow:inset 3px 0 var(--wbt-accent),inset 0 0 0 1px var(--wbt-line);background:color-mix(in oklab,var(--wbt-accent) 8%,transparent);background-image:none}.wbt-timeline-view .wbt-timeline-option:hover{background:color-mix(in oklab,var(--wbt-accent) 12%,transparent)}",
      ".wbt-timeline-option:focus-visible,.wbt-timeline-view button:focus-visible,.wbt-timeline-modal button:focus-visible{outline:2px solid var(--wbt-accent);outline-offset:2px}.wbt-timeline-option input[type=checkbox]{appearance:auto;width:15px;height:15px;flex:none;accent-color:var(--wbt-accent)}",
      ".wbt-timeline-pager{justify-content:space-between;font-size:12px;margin-top:12px}.wbt-timeline-right h3,.wbt-timeline-summary h4{font-size:15px;font-weight:600;margin:0 0 8px;overflow-wrap:anywhere}.wbt-timeline-eyebrow{font-size:11.5px;opacity:.55;margin-bottom:4px;overflow-wrap:anywhere}",
      ".wbt-timeline-summary{min-width:0}.wbt-timeline-desc{max-height:64px;overflow:hidden;margin:0 0 8px;white-space:pre-wrap;overflow-wrap:anywhere}.wbt-timeline-actions{margin:8px 0}.wbt-timeline-actions>.wbt-act-del{margin-left:auto}",
      ".wbt-timeline-right>.wbt-timeline-members{min-height:0;max-height:65vh;overflow-y:auto;overscroll-behavior-y:contain;scrollbar-gutter:stable}",
      // Scoped reset defeats ordinary host button surfaces without touching unrelated task controls.
      ":is(.wbt-timeline-view,.wbt-timeline-modal) button:is(.wbt-timeline-member,.wbt-timeline-remove,.wbt-timeline-id){appearance:none;background:transparent;background-image:none;color:inherit;border:0;box-shadow:none;border-radius:var(--wb-radius-sm,6px);font:inherit;cursor:pointer;min-width:0;min-height:0;width:auto;margin:0}",
      ":is(.wbt-timeline-view,.wbt-timeline-modal) .wbt-timeline-id{display:inline-flex;align-items:center;gap:4px;padding:4px;max-width:180px}.wbt-timeline-id code{font-size:11.5px;opacity:.5;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ":is(.wbt-timeline-view,.wbt-timeline-modal) .wbt-act-del{color:var(--dsw-alias-state-error-primary,var(--wbt-accent));background:transparent;border-color:var(--wbt-line)}",
      '.wbt-timeline-members{list-style:none;padding:0;margin:8px 0;min-width:0}.wbt-timeline-member-row{display:grid;grid-template-columns:92px 14px minmax(0,1fr) auto 28px;gap:8px;align-items:center;min-height:40px;position:relative;padding:0;margin:0}.wbt-timeline-date{font-size:11.5px;font-variant-numeric:tabular-nums;text-align:right;white-space:nowrap;opacity:.7}.wbt-timeline-node{align-self:stretch;position:relative}.wbt-timeline-node:before{content:"";position:absolute;width:1px;left:50%;top:0;bottom:0;background:var(--wbt-line)}.wbt-timeline-node:after{content:"";position:absolute;width:6px;height:6px;left:calc(50% - 2.5px);top:calc(50% - 3px);border-radius:50%;background:var(--wbt-accent)}',
      ":is(.wbt-timeline-view,.wbt-timeline-modal) button.wbt-timeline-member{padding:8px 0;text-align:left;font-size:13px;line-height:1.5;overflow-wrap:anywhere;white-space:normal}:is(.wbt-timeline-view,.wbt-timeline-modal) button.wbt-timeline-member:hover{text-decoration:underline;text-underline-offset:3px}:is(.wbt-timeline-view,.wbt-timeline-modal) button.wbt-timeline-remove{display:flex;justify-content:center;align-items:center;width:28px;height:28px;padding:4px;opacity:.35}:is(.wbt-timeline-view,.wbt-timeline-modal) button.wbt-timeline-remove:is(:hover,:focus-visible){opacity:.9;background:var(--wbt-surface)}.wbt-timeline-member-row>.wbt-badge{white-space:nowrap;margin:0}.wbt-timeline-remove:disabled{cursor:default}",
      ".wbt-timeline-member-footer{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;border-top:1px solid var(--wbt-line);padding-top:8px}.wbt-timeline-member-footer>span{font-size:11.5px;opacity:.65}.wbt-timeline-member-footer .wbt-timeline-pager{margin:0}",
      ".wbt-modal.wide.wbt-timeline-modal{display:flex;flex-direction:column;max-height:90vh;overflow:hidden}.wbt-timeline-modal-body{min-height:0;overflow:auto;flex:1;padding:12px}.wbt-timeline-member-section{min-width:0;margin-top:12px}.wbt-timeline-member-scroll{max-height:40vh;overflow:auto;overscroll-behavior:contain}.wbt-timeline-pick{border-top:1px solid var(--wbt-line);padding-top:12px;margin-top:12px}.wbt-timeline-empty{padding:12px 0}.wbt-picker-selected{font-size:12px;margin:6px 0;min-height:16px}.wbt-picker-list{max-height:220px;overflow:auto;overscroll-behavior:contain;border:1px solid var(--wbt-line);border-radius:var(--wb-radius-sm,6px);padding:4px;background:var(--wbt-surface)}.wbt-picker-note{margin:6px;font-size:12px;opacity:.7}.wbt-picker-opt{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;padding:6px 8px;border:0;border-radius:var(--wb-radius-sm,6px);background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}.wbt-picker-opt:hover,.wbt-picker-opt:focus-visible{background:color-mix(in oklab,var(--wbt-accent) 12%,transparent)}.wbt-picker-opt:focus-visible{outline:2px solid var(--wbt-accent);outline-offset:-2px}.wbt-picker-opt.selected{background:color-mix(in oklab,var(--wbt-accent) 16%,transparent);font-weight:600}.wbt-picker-opt-title{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.wbt-picker-opt-count{font-size:11px;opacity:.6;white-space:nowrap}.wbt-timeline-confirm{padding:12px;border:1px solid var(--wbt-line);border-radius:var(--wb-radius-card,10px);margin:8px 0;line-height:1.6;background:var(--wbt-surface)}.wbt-timeline-confirm .wbt-btn{margin:8px 8px 0 0}",
      ".wbt-timeline-desc.expanded{max-height:none}.wbt-timeline-selected{min-width:0;overflow-wrap:anywhere;flex:1}.wbt-modal-foot.wbt-timeline-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;flex:none}.wbt-timeline-modal .wbt-empty{padding:12px;margin:8px 0;border:1px solid var(--wbt-line);border-radius:var(--wb-radius-card,10px);background:var(--wbt-surface);line-height:1.6}",
      // 窄屏：搜索独占一行，操作按钮靠左并允许换行，避免「刷新」被推出屏幕。
      ":where([data-wb-lt600]) .wbt-timeline-toolbar{flex-direction:column;align-items:stretch}:where([data-wb-lt600]) .wbt-timeline-toolbar-main{flex:1 1 100%}:where([data-wb-lt600]) .wbt-timeline-toolbar-main .wbt-timeline-search{flex:1 1 100%}:where([data-wb-lt600]) .wbt-timeline-toolbar-actions{margin-left:0;justify-content:flex-start;gap:6px}:where([data-wb-lt600]) .wbt-timeline-toolbar-actions .wbt-btn{padding-left:10px;padding-right:10px}",
      ":where([data-wb-lt720]) .wbt-timeline-selected{flex:1 1 100%}:where([data-wb-lt720]) .wbt-picker-list{max-height:180px}:where([data-wb-lt720]) wbt-timeline-toolbar-main{flex:1 1 100%}:where([data-wb-lt720]) .wbt-timeline-toolbar-actions{flex:1 1 100%;justify-content:flex-end;margin-left:0}:where([data-wb-lt720]) .wbt-timeline-list{max-height:320px}:where([data-wb-lt720]) .wbt-timeline-toolbar{flex-wrap:wrap}:where([data-wb-lt720]) .wbt-timeline-member-row{grid-template-columns:76px 8px minmax(0,1fr) auto 28px;gap:4px}:where([data-wb-lt720]) .wbt-timeline-left, :where([data-wb-lt720]) .wbt-timeline-right{padding:12px}:where([data-wb-lt720]) .wbt-timeline-date{font-size:10.5px}:where([data-wb-lt720]) .wbt-timeline-member-row>.wbt-badge{font-size:10.5px;padding:2px 4px}:where([data-wb-lt720]) .wbt-timeline-actions>.wbt-act-del{margin-left:0}:where([data-wb-lt720]) .wbt-timeline-id{max-width:140px}"
    ].join("\n");
  }
});

// packages/addons/tasks/client/ui/inject-css.cjs
var require_inject_css = __commonJS({
  "packages/addons/tasks/client/ui/inject-css.cjs"(exports2, module2) {
    "use strict";
    var CSS = require_styles() + "\n" + require_timeline_styles();
    module2.exports = function injectTasksCss() {
      if (typeof document === "undefined") return;
      var old = document.getElementById("wb-addon-tasks-v2-css");
      if (old) {
        old.textContent = CSS;
        return;
      }
      var s = document.createElement("style");
      s.id = "wb-addon-tasks-v2-css";
      s.setAttribute("data-wb-addon", "wb-addon-tasks");
      s.textContent = CSS;
      document.head.appendChild(s);
    };
  }
});

// packages/addons/lib/highlight.cjs
var require_highlight = __commonJS({
  "packages/addons/lib/highlight.cjs"(exports2, module2) {
    "use strict";
    module2.exports = function(React) {
      var h = React.createElement;
      function sourceOf(keyword) {
        var pattern = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return pattern.replace(/[a-zA-Z]/g, function(letter) {
          return "[" + letter.toLowerCase() + letter.toUpperCase() + "]";
        });
      }
      return function createHighlight(prefix) {
        var className = String(prefix || "wb") + "-hit";
        function hit(rawText, rawKeyword) {
          var text = rawText == null ? "" : String(rawText);
          var keyword = rawKeyword == null ? "" : String(rawKeyword);
          if (!keyword) return text;
          var matcher, match, end = 0, parts = [];
          try {
            matcher = new RegExp(sourceOf(keyword), "g");
          } catch (error) {
            return text;
          }
          while (match = matcher.exec(text)) {
            if (match.index > end) parts.push(text.slice(end, match.index));
            parts.push(h("mark", { className, key: match.index }, match[0]));
            end = match.index + match[0].length;
            if (!match[0]) matcher.lastIndex += 1;
          }
          if (!parts.length) return text;
          if (end < text.length) parts.push(text.slice(end));
          return parts;
        }
        function Highlight(props) {
          return hit(props.text, props.keyword);
        }
        Highlight.hit = hit;
        return Highlight;
      };
    };
  }
});

// packages/addons/tasks/client/ui/highlight.cjs
var require_highlight2 = __commonJS({
  "packages/addons/tasks/client/ui/highlight.cjs"(exports2, module2) {
    "use strict";
    module2.exports = function(React) {
      return require_highlight()(React)("wbt");
    };
  }
});

// packages/addons/tasks/client/ui/body-mode.cjs
var require_body_mode = __commonJS({
  "packages/addons/tasks/client/ui/body-mode.cjs"(exports2, module2) {
    module2.exports = require_body_toggle();
  }
});

// packages/addons/tasks/client/item/task-item.cjs
var require_task_item = __commonJS({
  "packages/addons/tasks/client/item/task-item.cjs"(exports2, module2) {
    "use strict";
    module2.exports = function(deps) {
      var React = deps.React, h = React.createElement;
      var Highlight = require_highlight2()(React);
      var Body = require_markdown().createBody(React, Highlight);
      var BodyMode = require_body_mode()(React);
      var statusInfo = deps.statusInfo, stars = deps.stars, pClass = deps.pClass;
      var today = deps.today, daysBetween = deps.daysBetween, cx = deps.cx;
      var Icon2 = deps.Icon, Countdown = deps.Countdown, PathCrumbs = deps.PathCrumbs;
      var Slot = deps.Slot;
      function TaskItem(props) {
        var t = props.t;
        var initialMode = props.bodyMode === "text" ? "text" : "markdown";
        var descMode = React.useState(initialMode), reviewMode = React.useState(initialMode);
        var bodyId = require_body_id()(React);
        function bodySection(label, text, state, review) {
          var labelId = bodyId + (review ? "-review" : "-desc");
          if (!String(text || "").trim()) return null;
          return h(
            "section",
            { className: "wbt-body-section wb-body-section", "aria-labelledby": labelId },
            h(
              "div",
              { className: "wbt-body-heading wb-body-heading" },
              h("span", { id: labelId, className: "wb-body-label" + (review ? " wb-review-label" : "") }, label),
              h(BodyMode, { className: "wbt-body-toggle", label, mode: state[0], onChange: state[1], t, Icon: Icon2 })
            ),
            h(
              "div",
              { className: review ? "wbt-review" : "wbt-desc wb-desc" },
              h(Body, { text, mode: state[0], keyword: props.keyword })
            )
          );
        }
        var task = props.task;
        var st = statusInfo(task.status);
        var stName = props.lang === "en" ? st.en : st.zh;
        var myTags = task.tags || [];
        var openLike = String(task.status) === "0" || String(task.status) === "4";
        var isActive = openLike;
        var countdown = openLike ? daysBetween(task.targetDate) : null;
        var cdTarget = openLike && task.targetDate ? (/* @__PURE__ */ new Date(String(task.targetDate) + "T23:59:59")).getTime() : NaN;
        var tagNodes = myTags.map(function(tag) {
          return h("span", {
            key: "tag-" + String(tag.id),
            className: "wbt-tag",
            title: tag.name,
            onClick: props.onTagPick ? function(e) {
              e.stopPropagation();
              props.onTagPick(String(tag.id));
            } : null
          }, "#" + tag.name);
        });
        var meta = [];
        if (task.publishDate) meta.push(h("span", { key: "p" }, h("b", null, t.publish), " ", task.publishDate));
        if (openLike && task.targetDate) {
          meta.push(h(
            "span",
            { key: "g" },
            h("b", null, t.target),
            " ",
            task.targetDate,
            Number.isFinite(cdTarget) ? h(Countdown, { target: cdTarget }) : null
          ));
        } else if (String(task.status) === "2") {
          if (task.targetDate) meta.push(h("span", { key: "g" }, h("b", null, t.target), " ", task.targetDate));
          if (task.doneDate) meta.push(h("span", { key: "d" }, h("b", null, t.done), " ", task.doneDate));
        } else {
          if (task.targetDate) meta.push(h("span", { key: "g" }, h("b", null, t.target), " ", task.targetDate));
          if (task.shutdownDate) meta.push(h("span", { key: "s" }, h("b", null, t.shutdown), " ", task.shutdownDate));
        }
        if (Number(task.difficulty) > 0) meta.push(h("span", { key: "difficulty", className: "wbt-stars", "aria-label": t.difficulty + " " + task.difficulty + " / 5", children: stars(task.difficulty) + " " + Number(task.difficulty).toFixed(1) }));
        var ops = [];
        ops.push(h("button", {
          key: "edit",
          className: "wbt-icon",
          title: t.edit,
          "aria-label": t.edit,
          onClick: function() {
            props.onEdit(task);
          }
        }, h(Icon2, { name: "pencil", size: 14 })));
        if (isActive) {
          ops.push(h("button", { key: "p+", className: "wbt-icon", title: t.priority + " +1", onClick: function() {
            if (Number(task.priority) < 10) props.update(task, { type: "PRIORITY", priority: Math.max(1, Number(task.priority) + 1) });
          } }, h(Icon2, { name: "plus", size: 14 })));
          ops.push(h("button", { key: "p-", className: "wbt-icon", title: t.priority + " -1", onClick: function() {
            if (Number(task.priority) > 1) props.update(task, { type: "PRIORITY", priority: Number(task.priority) - 1 });
          } }, h(Icon2, { name: "minus", size: 14 })));
          ops.push(h("button", { key: "done", className: "wbt-btn wbt-act-done", onClick: function() {
            props.onDone(task);
          } }, h(Icon2, { name: "check", size: 14 }), t.complete));
          ops.push(h("button", { key: "shut", className: "wbt-btn wbt-act-close", onClick: function() {
            props.update(task, { type: "STATUS", status: "1", date: today() });
          } }, h(Icon2, { name: "stop", size: 14 }), t.shutdownOp));
        }
        ops.push(h("button", { key: "restart", className: "wbt-btn ghost", onClick: function() {
          props.onRestart(task);
        } }, h(Icon2, { name: "restart", size: 14 }), t.restart));
        ops.push(h("button", { key: "timeline", className: "wbt-btn ghost", onClick: function() {
          props.onTimeline(task);
        } }, h(Icon2, { name: "timeline", size: 14 }), t.timeline));
        if (props.onDelete) {
          ops.push(h("button", {
            key: "del",
            className: "wbt-icon wbt-danger",
            title: t.del,
            "aria-label": t.del,
            onClick: function() {
              props.onDelete(task);
            }
          }, h(Icon2, { name: "trash", size: 14 })));
        }
        var titleNode = h("div", { className: "wbt-title" }, h(Highlight, { text: task.title, keyword: props.keyword }));
        var descNode = bodySection(t.desc, task.description, descMode, false);
        var reviewNode = bodySection(t.review, task.review, reviewMode, true);
        var line1 = h(
          "div",
          { className: "wbt-line1" },
          openLike ? h("span", { className: "wbt-prio " + pClass(task.priority), children: "P" + task.priority }) : h("span", { className: "wbt-prio low", title: t.priority + " 0", children: "\u2014" }),
          h("span", { className: "wbt-badge " + st.cls, children: stName }),
          titleNode
        );
        var opsNode = h("div", { className: "wbt-ops", key: "ops" }, ops);
        var tagBlock = tagNodes.length ? h("div", { className: "wbt-tags", key: "tags" }, tagNodes) : null;
        var sourceBlock = h(Slot, {
          slot: "item.actions",
          ownerId: "wb-addon-tasks",
          lang: props.lang,
          key: "source",
          item: {
            kind: "task",
            id: String(task.id || ""),
            title: String(task.title || ""),
            description: String(task.description || "")
          }
        });
        var wsList = Array.isArray(task.workspaces) ? task.workspaces : [];
        var wsBlock = wsList.length ? h("div", { className: "wbt-wschips", key: "workspaces" }, wsList.map(function(w) {
          return h("span", { className: "wbt-wschip wbt-wschip-ro", key: String(w.id), title: w.dir || "" }, (w.dir ? "" : "\u25E6 ") + (w.title || w.id));
        })) : null;
        var metaBlock = meta.length ? h("div", { className: "wbt-foot", key: "meta" }, h("div", { className: "wbt-meta" }, meta)) : null;
        var pathBlock = task.path && task.path.length ? h("div", { className: "wbt-taskpath", key: "path" }, h(PathCrumbs, { path: task.path, t, onPick: props.onPathPick })) : null;
        var metaZone = tagBlock || sourceBlock || wsBlock || metaBlock || pathBlock ? h("div", { className: "wbt-metazone", key: "metazone" }, tagBlock, sourceBlock, wsBlock, metaBlock, pathBlock) : null;
        var idNode = String(task.id || "") ? h("div", {
          className: "wbt-item-id",
          key: "taskid",
          title: String(task.id),
          onClick: function(e) {
            e.stopPropagation();
          }
        }, t.taskId + " \xB7 " + String(task.id)) : null;
        return h(
          "div",
          { className: cx("wbt-item", String(task.status) === "1" && "closed") },
          props.selectionMode ? h("input", { type: "checkbox", className: "wbt-check", checked: !!props.checked, onChange: function() {
            props.onCheck(task.id);
          } }) : null,
          h(
            "div",
            { className: "wbt-main" },
            h("div", { className: "wbt-chead" }, line1, opsNode),
            metaZone,
            descNode,
            reviewNode,
            idNode
          )
        );
      }
      return TaskItem;
    };
  }
});

// packages/addons/tasks/client/timeline/timeline-copy.cjs
var require_timeline_copy = __commonJS({
  "packages/addons/tasks/client/timeline/timeline-copy.cjs"(exports2, module2) {
    "use strict";
    var english = {
      "\u5173\u95ED": "Close",
      "\u6210\u5458": "Members",
      "\u79FB\u51FA\u5F53\u524D\u4EFB\u52A1": "Remove current task",
      "\u786E\u8BA4\u79FB\u51FA\u4EFB\u52A1\uFF1F": "Remove this task from the timeline?",
      "\u4EC5\u89E3\u9664\u5173\u8054\uFF0C\u4EFB\u52A1\u4ECD\u4FDD\u7559\u3002": "Only the association is removed. The task is kept.",
      "\u786E\u8BA4\u79FB\u51FA": "Confirm removal",
      "\u5C55\u5F00\u63CF\u8FF0": "Expand description",
      "\u6536\u8D77\u63CF\u8FF0": "Collapse description",
      "\u6309\u53D1\u5E03\u65F6\u95F4\u6B63\u5E8F\u6392\u5217": "Oldest publication first",
      "\u6309\u53D1\u5E03\u65F6\u95F4\u6B63\u5E8F\u6392\u5217\uFF0C\u70B9\u51FB\u4EFB\u52A1\u6253\u5F00\u9884\u89C8": "Oldest publication first. Click a task to open a preview.",
      "\u65B0\u5EFA\u65F6\u95F4\u7EBF\u6216\u9009\u62E9\u5DF2\u6709\u65F6\u95F4\u7EBF\uFF0C\u5C06\u76F8\u5173\u4EFB\u52A1\u96C6\u4E2D\u67E5\u770B\u3002": "Create or choose a timeline to view related tasks together.",
      "\u5176\u4ED6\u65F6\u95F4\u7EBF": "Other timelines",
      "\u8BF7\u9009\u62E9\u5DF2\u6709\u65F6\u95F4\u7EBF\uFF1B\u65E0\u5339\u914D\u65F6\u53EF\u65B0\u5EFA": "Choose a timeline, or create one if there is no match",
      "\u641C\u7D22\u5DF2\u6709\u65F6\u95F4\u7EBF": "Search existing timelines",
      "\u9009\u62E9\u5DF2\u6709\u65F6\u95F4\u7EBF": "Choose an existing timeline",
      "\u4E0D\u5173\u8054\u65F6\u95F4\u7EBF": "No timeline",
      "\u5DF2\u9009\u65F6\u95F4\u7EBF": "Selected timeline",
      "\u672A\u547D\u540D\u65F6\u95F4\u7EBF": "Untitled timeline",
      " \u4E2A\u4EFB\u52A1": " tasks",
      "\u4E0A\u4E00\u9875": "Previous page",
      "\u4E0B\u4E00\u9875": "Next page",
      "\u91CD\u8BD5": "Retry",
      "\u7F16\u8F91\u65F6\u95F4\u7EBF": "Edit timeline",
      "\u65B0\u5EFA\u65F6\u95F4\u7EBF": "New timeline",
      "\u65F6\u95F4\u7EBF\u6807\u9898": "Timeline title",
      "\u65F6\u95F4\u7EBF\u63CF\u8FF0": "Timeline description",
      "\u53D6\u6D88": "Cancel",
      "\u4FDD\u5B58\u4E2D\u2026": "Saving\u2026",
      "\u4FDD\u5B58\u65F6\u95F4\u7EBF": "Save timeline",
      "\u4EFB\u52A1\u65F6\u95F4\u7EBF": "Task timeline",
      "\u52A0\u8F7D\u4E2D\u2026": "Loading\u2026",
      "\u6682\u65E0\u63CF\u8FF0": "No description",
      "\u79FB\u51FA\u65F6\u95F4\u7EBF": "Remove from timeline",
      "\u6DFB\u52A0\u65B0\u4EFB\u52A1": "Add a new task",
      "\u6682\u65E0\u53EF\u663E\u793A\u6210\u5458": "No visible members",
      "\u6CA1\u6709\u5173\u8054\u65F6\u95F4\u7EBF": "No associated timeline",
      "\u5173\u8054\u6240\u9009\u65F6\u95F4\u7EBF": "Associate selected timeline",
      "\u6DFB\u52A0\u5DF2\u6709\u4EFB\u52A1": "Add existing tasks",
      "\u9009\u4E2D\u7684\u4EFB\u52A1\u5C06\u5173\u8054\u5230\u6B64\u65F6\u95F4\u7EBF\uFF1B\u539F\u6709\u5173\u8054\u4F1A\u88AB\u66FF\u6362\u3002": "Selected tasks will join this timeline, replacing any existing association.",
      "\u641C\u7D22\u5DF2\u6709\u4EFB\u52A1": "Search existing tasks",
      "\u5173\u8054\u4EFB\u52A1 (": "Associate tasks (",
      "\u590D\u5236 ID": "Copy ID",
      "\u5220\u9664\u65F6\u95F4\u7EBF": "Delete timeline",
      "\u5220\u9664\u65F6\u95F4\u7EBF\u5C06\u79FB\u51FA\u5168\u90E8\u6210\u5458\uFF0C\u4FDD\u7559\u4EFB\u52A1\u53CA\u91CD\u542F\u94FE\u3002": "Deleting this timeline detaches all members. Tasks and restart chains are preserved.",
      "\u53D6\u6D88\u5220\u9664": "Cancel deletion",
      "\u786E\u8BA4\u5220\u9664\u65F6\u95F4\u7EBF": "Confirm timeline deletion",
      "\u8BF7\u5148\u624B\u52A8\u5EFA\u7ACB\u5E76\u5173\u8054\u65F6\u95F4\u7EBF\uFF0C\u518D\u91CD\u542F": "Manually create and associate a timeline before restarting",
      "\u8BF7\u9009\u62E9\u5DF2\u6709\u65F6\u95F4\u7EBF": "Choose an existing timeline",
      "\u5411\u5DF2\u6709\u65F6\u95F4\u7EBF\u6DFB\u52A0\u4EFB\u52A1": "Add a task to an existing timeline",
      " \xB7 \u81EA\u52A8\u7EE7\u627F\u539F\u65F6\u95F4\u7EBF": " \xB7 Inherits the original timeline",
      "\u9009\u62E9\u5DF2\u6709\u65F6\u95F4\u7EBF\uFF08\u542B\u7A7A\u7EBF\u548C\u5355\u6210\u5458\u7EBF\uFF09": "Choose an existing timeline (including empty and single-task timelines)"
    };
    module2.exports = function(t) {
      return function(text) {
        return t && t.timeline === "Timeline" ? english[text] || text : text;
      };
    };
  }
});

// packages/addons/tasks/client/timeline/timeline-controls.cjs
var require_timeline_controls = __commonJS({
  "packages/addons/tasks/client/timeline/timeline-controls.cjs"(exports2, module2) {
    "use strict";
    var createOverlay = require_overlay();
    function result(r) {
      if (!r || !r.ok) throw Error(r && r.error || "\u8BF7\u6C42\u5931\u8D25");
      return r.result;
    }
    module2.exports = function(React) {
      var h = React.createElement;
      var EditorOverlay = createOverlay({
        maskClass: "wbt-modal-mask",
        dialogClass: "wbt-modal",
        ariaLabelOf: function(p) {
          var tr = require_timeline_copy()(p.t);
          return p.item ? tr("\u7F16\u8F91\u65F6\u95F4\u7EBF") : tr("\u65B0\u5EFA\u65F6\u95F4\u7EBF");
        },
        // 表单弹窗点遮罩容易误关，保持原有行为：只有 Esc 与取消按钮关闭。
        closeOnMask: false
      });
      function Picker(p) {
        var tr = require_timeline_copy()(p.t);
        var PAGE_SIZE = 20;
        var ds = React.useState({ records: [], total: 0 }), data = ds[0], setData = ds[1];
        var ps = React.useState(1), page = ps[0], setPage = ps[1];
        var qs = React.useState(""), query = qs[0], setQuery = qs[1];
        var es = React.useState(""), error = es[0], setError = es[1];
        var bs = React.useState(false), busy = bs[0], setBusy = bs[1];
        var ms = React.useState(false), more = ms[0], setMore = ms[1];
        var rs = React.useState(0), retry = rs[0], setRetry = rs[1];
        var as = React.useState(-1), active = as[0], setActive = as[1];
        var list = React.useRef(null);
        var loading = React.useRef(false);
        React.useEffect(function() {
          var cancelled = false, first = page <= 1;
          if (first) setBusy(true);
          else setMore(true);
          setError("");
          loading.current = true;
          p.api.call("tasks.timelines", { includeSingletons: true, titleKey: query, pageNumber: page, pageSize: PAGE_SIZE }).then(result).then(function(r) {
            if (cancelled) return;
            loading.current = false;
            setData(function(prev) {
              if (first) return r;
              return { records: (prev.records || []).concat(r.records || []), total: r.total };
            });
            setActive(-1);
            setBusy(false);
            setMore(false);
          }).catch(function(e) {
            if (cancelled) return;
            loading.current = false;
            setError(String(e.message || e));
            setBusy(false);
            setMore(false);
          });
          return function() {
            cancelled = true;
          };
        }, [p.api, page, query, retry]);
        var rows = data.records || [], pages = Math.max(1, Math.ceil(data.total / PAGE_SIZE));
        function choose(row) {
          if (row) p.onChange(row.timelineId || row.timelineKey, row.title || "");
        }
        function optionAt(index) {
          var nodes = list.current ? list.current.querySelectorAll('[role="option"]') : [];
          return nodes[index];
        }
        function move(next) {
          if (!rows.length) return;
          var index = Math.max(0, Math.min(rows.length - 1, next));
          setActive(index);
          var node = optionAt(index);
          if (node) node.focus();
        }
        function focusedIndex() {
          var nodes = list.current ? list.current.querySelectorAll('[role="option"]') : [];
          return Array.prototype.indexOf.call(nodes, document.activeElement);
        }
        function loadMore() {
          if (loading.current || busy || more || page >= pages) return;
          setPage(page + 1);
        }
        function onScroll(e) {
          var el = e.currentTarget;
          if (!el || !el.scrollHeight) return;
          if (el.scrollTop + el.clientHeight >= el.scrollHeight - 48) loadMore();
        }
        function onKeyDown(e) {
          var base = focusedIndex() >= 0 ? focusedIndex() : active;
          if (e.key === "ArrowDown") {
            e.preventDefault();
            move(base + 1);
            loadMore();
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            move(base <= 0 ? 0 : base - 1);
          } else if (e.key === "Home") {
            e.preventDefault();
            move(0);
          } else if (e.key === "End") {
            e.preventDefault();
            move(rows.length - 1);
            loadMore();
          } else if (e.key === "Enter") {
            if (document.activeElement && document.activeElement.getAttribute("role") === "option") return;
            e.preventDefault();
            choose(rows[active < 0 ? 0 : active]);
          }
        }
        return h(
          "div",
          { className: "wbt-timeline-picker" },
          h(
            "label",
            { className: "wbt-field" },
            tr("\u641C\u7D22\u5DF2\u6709\u65F6\u95F4\u7EBF"),
            h("input", {
              className: "wbt-input",
              "aria-label": tr("\u641C\u7D22\u5DF2\u6709\u65F6\u95F4\u7EBF"),
              value: query,
              onChange: function(e) {
                setQuery(e.target.value);
                setPage(1);
              }
            })
          ),
          h("div", { className: "wbt-picker-selected", role: "status" }, p.value ? tr("\u5DF2\u9009\u65F6\u95F4\u7EBF") + "\uFF1A" + (p.title || p.value) : tr("\u5C1A\u672A\u9009\u62E9\u65F6\u95F4\u7EBF")),
          h(
            "div",
            { ref: list, className: "wbt-picker-list", role: "listbox", "aria-label": tr("\u9009\u62E9\u5DF2\u6709\u65F6\u95F4\u7EBF"), "aria-busy": busy ? "true" : "false", onKeyDown, onScroll },
            busy ? h("p", { className: "wbt-picker-note" }, tr("\u52A0\u8F7D\u4E2D\u2026")) : null,
            error ? h("div", { className: "wbt-picker-note wbt-err", role: "alert" }, error, h("button", { type: "button", className: "wbt-btn", onClick: function() {
              setRetry(retry + 1);
            } }, tr("\u91CD\u8BD5"))) : null,
            !busy && !error && !rows.length ? h("p", { className: "wbt-picker-note" }, query ? tr("\u6CA1\u6709\u5339\u914D\u7684\u65F6\u95F4\u7EBF\uFF0C\u53EF\u5728\u4E0B\u65B9\u65B0\u5EFA\u3002") : tr("\u6682\u65E0\u65F6\u95F4\u7EBF\uFF0C\u53EF\u5728\u4E0B\u65B9\u65B0\u5EFA\u3002")) : null,
            !busy && !error ? rows.map(function(row, index) {
              var id = row.timelineId || row.timelineKey, selected = id === p.value;
              return h(
                "button",
                { key: id, type: "button", role: "option", "aria-selected": selected ? "true" : "false", "data-id": id, title: row.title || tr("\u672A\u547D\u540D\u65F6\u95F4\u7EBF"), tabIndex: index === active ? 0 : -1, className: "wbt-picker-opt" + (selected ? " selected" : ""), onMouseEnter: function() {
                  setActive(index);
                }, onClick: function() {
                  choose(row);
                } },
                h("span", { className: "wbt-picker-opt-title" }, row.title || tr("\u672A\u547D\u540D\u65F6\u95F4\u7EBF")),
                h("span", { className: "wbt-picker-opt-count" }, row.taskCount + tr(" \u4E2A\u4EFB\u52A1"))
              );
            }) : null,
            more ? h("p", { className: "wbt-picker-note" }, tr("\u52A0\u8F7D\u66F4\u591A\u2026")) : null,
            !busy && !error && rows.length && page >= pages ? h("p", { className: "wbt-picker-note" }, tr("\u5DF2\u5230\u6700\u540E\u4E00\u6761")) : null
          )
        );
      }
      function Editor(p) {
        var tr = require_timeline_copy()(p.t);
        var item = p.item, pending = React.useRef(false);
        var ts = React.useState(item && item.title || ""), title = ts[0], setTitle = ts[1];
        var ds = React.useState(item && item.description || ""), description = ds[0], setDescription = ds[1];
        var bs = React.useState(false), busy = bs[0], setBusy = bs[1];
        var es = React.useState(""), error = es[0], setError = es[1];
        function save() {
          if (pending.current) return;
          pending.current = true;
          setBusy(true);
          setError("");
          var args = { title, description };
          if (item) args.timelineId = item.timelineId || item.timelineKey || item.id;
          p.api.call(item ? "taskTimelines.update" : "taskTimelines.create", args).then(result).then(function(r) {
            p.onSaved(r.timeline);
          }).catch(function(e) {
            pending.current = false;
            setError(String(e.message || e));
            setBusy(false);
          });
        }
        return h(
          EditorOverlay,
          { onClose: p.onClose, closeOnEscape: !busy, closeOnMask: false, autoFocus: false },
          h("div", { className: "wbt-modal-head" }, h("h3", null, item ? tr("\u7F16\u8F91\u65F6\u95F4\u7EBF") : tr("\u65B0\u5EFA\u65F6\u95F4\u7EBF"))),
          h("label", { className: "wbt-field" }, tr("\u65F6\u95F4\u7EBF\u6807\u9898"), h("input", { className: "wbt-input", autoFocus: true, value: title, placeholder: tr("\u672A\u547D\u540D\u65F6\u95F4\u7EBF"), onChange: function(e) {
            setTitle(e.target.value);
          } })),
          h("label", { className: "wbt-field" }, tr("\u65F6\u95F4\u7EBF\u63CF\u8FF0"), h("textarea", { className: "wbt-textarea", value: description, onChange: function(e) {
            setDescription(e.target.value);
          } })),
          error ? h("p", { role: "alert", className: "wbt-err" }, error) : null,
          h("div", { className: "wbt-modal-foot" }, h("button", { className: "wbt-btn", disabled: busy, onClick: p.onClose }, tr("\u53D6\u6D88")), h("button", { className: "wbt-btn primary", disabled: busy, onClick: save }, busy ? tr("\u4FDD\u5B58\u4E2D\u2026") : tr("\u4FDD\u5B58\u65F6\u95F4\u7EBF")))
        );
      }
      return { Picker, Editor, result };
    };
  }
});

// packages/addons/tasks/client/workspace/workspace-select.cjs
var require_workspace_select = __commonJS({
  "packages/addons/tasks/client/workspace/workspace-select.cjs"(exports2, module2) {
    module2.exports = function createWorkspaceSelect(React) {
      var h = React.createElement;
      var COPY = {
        zh: { label: "\u5DE5\u4F5C\u533A", empty: "\u672A\u5173\u8054\u5DE5\u4F5C\u533A", search: "\u641C\u7D22\u5DE5\u4F5C\u533A", none: "\u6CA1\u6709\u5339\u914D\u7684\u5DE5\u4F5C\u533A", createHint: "\u65B0\u5EFA\u5DE5\u4F5C\u533A", title: "\u6807\u9898", dir: "\u76EE\u5F55\uFF08\u672C\u673A\u7EDD\u5BF9\u8DEF\u5F84\uFF0C\u53EF\u7A7A\uFF09", desc: "\u63CF\u8FF0\uFF08\u53EF\u7A7A\uFF09", create: "\u521B\u5EFA\u5E76\u5173\u8054", cancel: "\u53D6\u6D88", loading: "\u52A0\u8F7D\u4E2D\u2026", fail: "\u5DE5\u4F5C\u533A\u5217\u8868\u52A0\u8F7D\u5931\u8D25", remove: "\u79FB\u9664", dirInvalid: "\u76EE\u5F55\u5FC5\u987B\u662F\u672C\u673A\u7EDD\u5BF9\u8DEF\u5F84\uFF08/ \u6216 X:\\\uFF09" },
        en: { label: "Workspaces", empty: "No workspace", search: "Search workspaces", none: "No matching workspace", createHint: "New workspace", title: "Title", dir: "Directory (absolute local path, optional)", desc: "Description (optional)", create: "Create and link", cancel: "Cancel", loading: "Loading\u2026", fail: "Failed to load workspaces", remove: "Remove", dirInvalid: "Directory must be an absolute local path (/ or X:\\)" }
      };
      function text(lang, key) {
        return (COPY[lang] || COPY.zh)[key];
      }
      function useWorkspaces(api) {
        var state = React.useState({ list: [], loading: true, error: "" });
        var snap = state[0], set = state[1];
        function reload() {
          set(function(prev) {
            return Object.assign({}, prev, { loading: true, error: "" });
          });
          api.call("taskWorkspaces.list", { pageSize: 100 }).then(function(r) {
            if (!r || !r.ok) {
              set({ list: [], loading: false, error: r && r.error || "list failed" });
              return;
            }
            set({ list: r.result && r.result.records || [], loading: false, error: "" });
          }, function(e) {
            set({ list: [], loading: false, error: e && e.message || "list failed" });
          });
        }
        React.useEffect(reload, []);
        return { list: snap.list, loading: snap.loading, error: snap.error, reload };
      }
      function WorkspaceSelect(props) {
        var lang = props.lang === "en" ? "en" : "zh";
        var t = function(key) {
          return text(lang, key);
        };
        var ws = useWorkspaces(props.api);
        var qs = React.useState("");
        var query = qs[0], setQuery = qs[1];
        var cs = React.useState(false);
        var creating = cs[0], setCreating = cs[1];
        var ns = React.useState({ title: "", dir: "", description: "" });
        var draft = ns[0], setDraft = ns[1];
        var es = React.useState("");
        var err = es[0], setErr = es[1];
        var selected = Array.isArray(props.value) ? props.value.map(String) : [];
        var byId = {};
        ws.list.forEach(function(w) {
          byId[String(w.id)] = w;
        });
        var keyword = query.trim().toLowerCase();
        var candidates = ws.list.filter(function(w) {
          if (!keyword) return true;
          return [w.title, w.name, w.description].some(function(v) {
            return String(v || "").toLowerCase().indexOf(keyword) >= 0;
          });
        });
        function toggle(id) {
          var key = String(id);
          var next = selected.indexOf(key) >= 0 ? selected.filter(function(x) {
            return x !== key;
          }) : selected.concat([key]);
          if (props.onChange) props.onChange(next);
        }
        function submitCreate() {
          if (!String(draft.title).trim()) {
            setErr(t("title") + " *");
            return;
          }
          setErr("");
          props.api.call("taskWorkspaces.create", { title: String(draft.title).trim(), dir: String(draft.dir || "").trim() || null, description: String(draft.description || "") }).then(function(r) {
            if (!r || !r.ok) {
              setErr(r && r.error || "create failed");
              return;
            }
            var id = String(r.result.workspace.id);
            setCreating(false);
            setDraft({ title: "", dir: "", description: "" });
            ws.reload();
            if (props.onChange) props.onChange(selected.concat([id]));
          }, function(e) {
            setErr(e && e.message || "create failed");
          });
        }
        return h(
          "div",
          { className: "wbt-field full wbt-wspicker" },
          h("span", null, t("label")),
          h(
            "div",
            { className: "wbt-wschips" },
            selected.length ? selected.map(function(id) {
              var w = byId[id] || { id, title: id };
              return h(
                "span",
                { className: "wbt-wschip", key: id, title: w.dir || "" },
                h("span", null, w.title || id),
                h("button", { type: "button", className: "wbt-icon", "aria-label": t("remove") + " " + (w.title || id), onClick: function() {
                  toggle(id);
                } }, "\xD7")
              );
            }) : h("span", { className: "wbt-hint" }, t("empty"))
          ),
          h(
            "div",
            { className: "wbt-wsrow" },
            h("input", { className: "wbt-input", value: query, placeholder: t("search"), "aria-label": t("search"), onChange: function(e) {
              setQuery(e.target.value);
            } }),
            h("button", { type: "button", className: "wbt-btn ghost", onClick: function() {
              setCreating(!creating);
            } }, t("createHint"))
          ),
          ws.loading ? h("div", { className: "wbt-hint" }, t("loading")) : null,
          ws.error ? h("div", { className: "wbt-err" }, t("fail")) : null,
          h(
            "div",
            { className: "wbt-wslist", role: "listbox", "aria-multiselectable": "true" },
            !ws.loading && !candidates.length ? h("div", { className: "wbt-hint" }, t("none")) : null,
            candidates.map(function(w) {
              var id = String(w.id), on = selected.indexOf(id) >= 0;
              return h(
                "button",
                { type: "button", role: "option", key: id, "aria-selected": on, className: "wbt-wsopt" + (on ? " on" : ""), title: w.dir || "", onClick: function() {
                  toggle(id);
                } },
                h(
                  "span",
                  { className: "wbt-wsopt-title" },
                  h("span", { className: "wbt-wsopt-name" }, w.title || id),
                  on ? h("span", { className: "wbt-wsopt-check", "aria-hidden": true }, "\u2713") : null
                ),
                h(
                  "span",
                  { className: "wbt-wsopt-meta" },
                  h("span", { className: "wbt-wsopt-count" }, String(w.taskCount || 0)),
                  w.dir ? h("code", { title: w.dir }, w.dir) : h("span", null, "\u2014")
                )
              );
            })
          ),
          creating ? h(
            "div",
            { className: "wbt-wscreate" },
            h("input", { className: "wbt-input", value: draft.title, placeholder: t("title") + " *", onChange: function(e) {
              setDraft(Object.assign({}, draft, { title: e.target.value }));
            } }),
            h("input", { className: "wbt-input", value: draft.dir, placeholder: t("dir"), onChange: function(e) {
              setDraft(Object.assign({}, draft, { dir: e.target.value }));
            } }),
            h("input", { className: "wbt-input", value: draft.description, placeholder: t("desc"), onChange: function(e) {
              setDraft(Object.assign({}, draft, { description: e.target.value }));
            } }),
            err ? h("div", { className: "wbt-err" }, err) : null,
            h(
              "div",
              { className: "wbt-wsrow" },
              h("button", { type: "button", className: "wbt-btn primary", onClick: submitCreate }, t("create")),
              h("button", { type: "button", className: "wbt-btn ghost", onClick: function() {
                setCreating(false);
                setErr("");
              } }, t("cancel"))
            )
          ) : null
        );
      }
      function WorkspaceChips(props) {
        var list = Array.isArray(props.list) ? props.list : [];
        if (!list.length) return null;
        return h("div", { className: "wbt-wschips" }, list.map(function(w) {
          return h("span", { className: "wbt-wschip", key: String(w.id), title: w.dir || "" }, w.title || w.id);
        }));
      }
      return { WorkspaceSelect, WorkspaceChips, useWorkspaces, text };
    };
  }
});

// packages/addons/lib/disclosure.cjs
var require_disclosure = __commonJS({
  "packages/addons/lib/disclosure.cjs"(exports2, module2) {
    "use strict";
    var ChevronRight2 = (init_chevron_right(), __toCommonJS(chevron_right_exports)).default;
    function createDisclosure(React) {
      var h = React.createElement;
      function Disclosure(props) {
        var attrs = Object.assign({ className: ("wb-disc " + (props.className || "")).trim() }, props.attrs || {});
        if (props.open !== void 0) attrs.open = !!props.open;
        else if (props.defaultOpen !== void 0) attrs.open = !!props.defaultOpen;
        if (props.onToggle) attrs.onToggle = props.onToggle;
        return h(
          "details",
          attrs,
          h(
            "summary",
            null,
            h(ChevronRight2, { className: "wb-disc-chev", "aria-hidden": true, focusable: false }),
            h("span", { className: "wb-disc-title" }, props.title),
            props.meta != null && props.meta !== "" ? h("span", { className: "wb-disc-meta" }, props.meta) : null
          ),
          h("div", { className: "wb-disc-body" }, props.children)
        );
      }
      return { Disclosure, css: require_disclosure_styles() };
    }
    module2.exports = { createDisclosure, css: require_disclosure_styles() };
  }
});

// packages/addons/tasks/client/item/difficulty-field.cjs
var require_difficulty_field = __commonJS({
  "packages/addons/tasks/client/item/difficulty-field.cjs"(exports2, module2) {
    "use strict";
    var NF = require_number_field();
    module2.exports = function(React) {
      var h = React.createElement;
      var Disclosure = require_disclosure().createDisclosure(React).Disclosure;
      return function difficultyField(t, value, onChange, id, lang) {
        var n = Number(value) || 0, full = Math.floor(n), half = n - full >= 0.5;
        var stars = "\u2605".repeat(full) + (half ? "\u2BEA" : "") + "\u2606".repeat(Math.max(0, 5 - full - (half ? 1 : 0)));
        return h(
          "div",
          { className: "wbt-field full" },
          h("span", { className: "wbt-field-label" }, t.difficulty + " (0\u20135)"),
          h(
            "div",
            { className: "wbt-row" },
            h(NF.NumberField, {
              h,
              lang,
              value,
              min: 0,
              max: 5,
              step: 0.5,
              allowEmpty: true,
              ariaLabel: t.difficulty,
              placeholder: t.difficultyUnsetHint,
              hint: false,
              className: "wbt-difficulty-num",
              // 键入期同步草稿，让 ★ 预览即时更新；提交只在失焦/回车且合法时发生。
              onDraft: function(raw) {
                onChange(raw);
              },
              onCommit: function(next) {
                onChange(next === null ? "" : String(next));
              }
            }),
            h("span", { className: "wbt-stars", "aria-hidden": true }, n > 0 ? stars : t.difficultyUnset),
            h("b", null, n.toFixed(1))
          ),
          h("small", { id: id + "-hint" }, t.difficultyUnsetHint),
          h(Disclosure, { title: t.difficultyGuideTitle }, h("p", null, t.difficultyGuide))
        );
      };
    };
  }
});

// packages/addons/tasks/client/modals/ownership.cjs
var require_ownership = __commonJS({
  "packages/addons/tasks/client/modals/ownership.cjs"(exports2, module2) {
    "use strict";
    var limits = require_limits();
    function tables(nodes, parents) {
      var out = [], prefix = parents || [];
      (nodes || []).forEach(function(n) {
        if (n.deletedAt || n.deleted_at) return;
        var path = prefix.concat(String(n.name || ""));
        if (String(n.type) === "1") out.push({ id: String(n.id), name: n.name, path: path.join(" / "), description: n.description || "" });
        else out = out.concat(tables(n.children, path));
      });
      return out;
    }
    function preview(tree, path, descriptions) {
      var parts = String(path || "").split("/").map(function(s) {
        return s.trim();
      });
      if (!path || path.length > limits.PATH_LEN_MAX || parts.length > limits.PATH_MAX || parts.some(function(s) {
        return !s || s === "." || s === ".." || s.length > limits.NAME_MAX;
      })) return { error: "\u8BF7\u8F93\u5165\u76F8\u5BF9\u4E8E\u6839\u7684\u6709\u6548\u8DEF\u5F84\uFF1B\u6BCF\u6BB5 1\u2013" + limits.NAME_MAX + " \u5B57\u7B26\uFF0C\u6700\u591A " + limits.PATH_MAX + " \u6BB5\u3001\u603B\u957F " + limits.PATH_LEN_MAX + " \u5B57\u7B26\uFF0C\u4E0D\u542B\u9996\u5C3E\u659C\u6760\u3002", nodes: [] };
      var roots = (tree || []).filter(function(n) {
        return String(n.type) === "2" && !n.deletedAt && !n.deleted_at;
      });
      if (roots.length !== 1) return { error: "\u4EFB\u52A1\u6811\u7F3A\u5C11\u552F\u4E00\u6709\u6548\u6839\uFF0C\u8BF7\u5237\u65B0\u6216\u4FEE\u590D\u4EFB\u52A1\u6811\u540E\u91CD\u8BD5\u3002", nodes: [] };
      var level = roots[0].children || [], nodes = [], error = "";
      parts.forEach(function(name, i) {
        var matches = level.filter(function(n) {
          return n.name === name && !n.deletedAt && !n.deleted_at;
        });
        var type = i === parts.length - 1 ? "1" : "0", existing = matches[0];
        if (matches.length > 1) error = "\u540C\u7EA7\u540D\u79F0\u5B58\u5728\u6B67\u4E49\uFF0C\u8BF7\u9009\u62E9\u5DF2\u6709\u4EFB\u52A1\u8868\u6216\u4FEE\u6B63\u8DEF\u5F84\u3002";
        if (existing && String(existing.type) !== type) error = "\u8DEF\u5F84\u7C7B\u578B\u51B2\u7A81\uFF1A\u4E2D\u95F4\u8282\u70B9\u5FC5\u987B\u4E3A\u7EC4\uFF0C\u672B\u6BB5\u5FC5\u987B\u4E3A\u8868\uFF0C\u4E0D\u80FD\u5728\u8868\u4E0B\u5EFA\u8282\u70B9\u3002";
        if (!existing && !String(descriptions[i] || "").trim()) error = error || "\u8BF7\u586B\u5199\u6BCF\u4E2A\u65B0\u8282\u70B9\u7684\u804C\u8D23\u63CF\u8FF0\u3002";
        if (String(descriptions[i] || "").length > 2e3) error = "\u804C\u8D23\u63CF\u8FF0\u6700\u591A 2000 \u5B57\u3002";
        nodes.push({ name, type, existing: !!existing });
        level = existing ? existing.children || [] : [];
      });
      return { parts, nodes, error, path: (roots[0] ? roots[0].name + " / " : "") + parts.join(" / ") };
    }
    function receipt(result) {
      var task = result && (result.task || result) || {};
      var path = task.pathSegments;
      var text = Array.isArray(path) ? path.map(function(p) {
        return p.name || p;
      }).join(" / ") : "";
      if (!text) text = Array.isArray(task.tablePath) ? task.tablePath.join(" / ") : task.tablePath || task.tableName || "";
      return (task.deduped || result && result.deduped ? "\u5DF2\u5B58\u5728" : "\u5DF2\u4FDD\u5B58") + (text ? " \xB7 \u5DF2\u653E\u5165 " + text : "") + "\uFF1B\u53EF\u5728\u7F16\u8F91\u4E2D\u7EA0\u6B63\u5F52\u5C5E";
    }
    module2.exports = { tables, preview, receipt };
  }
});

// packages/addons/tasks/client/modals/table-picker.cjs
var require_table_picker = __commonJS({
  "packages/addons/tasks/client/modals/table-picker.cjs"(exports2, module2) {
    "use strict";
    function rows(tree, parents, out) {
      var result = out || [], prefix = parents || [];
      (tree || []).forEach(function(n) {
        if (n.deletedAt || n.deleted_at) return;
        var path = prefix.concat(String(n.name || ""));
        result.push({
          id: String(n.id),
          name: String(n.name || ""),
          type: String(n.type),
          depth: prefix.length,
          path: path.join(" / "),
          groupPath: prefix.join(" / "),
          description: n.description || ""
        });
        if (String(n.type) !== "1") rows(n.children, path, result);
      });
      return result;
    }
    function visible(tree, query, recommended) {
      var keyword = String(query || "").trim().toLowerCase();
      var all = rows(tree), rec = all.find(function(n) {
        return n.type === "1" && n.id === String(recommended);
      });
      var shown = all.filter(function(n) {
        return !keyword || n.path.toLowerCase().indexOf(keyword) >= 0;
      });
      if (rec && shown.indexOf(rec) >= 0) shown = [rec].concat(shown.filter(function(n) {
        return n !== rec;
      }));
      return shown;
    }
    module2.exports = function(React) {
      var h = React.createElement;
      return function TablePicker(props) {
        var qs = React.useState(""), query = qs[0], setQuery = qs[1];
        var activeState = React.useState(""), active = activeState[0], setActive = activeState[1];
        var input = React.useRef(null), list = React.useRef(null), uid = React.useId();
        var shown = visible(props.tree, query, props.recommended), options = shown.filter(function(n) {
          return n.type === "1";
        });
        var picked = rows(props.tree).find(function(n) {
          return n.type === "1" && n.id === String(props.value);
        });
        var current = options.find(function(n) {
          return n.id === active;
        }) || options.find(function(n) {
          return n.id === String(props.value);
        }) || options[0];
        function optionId(n) {
          return uid + "-table-" + n.id;
        }
        React.useEffect(function() {
          if (input.current) input.current.focus();
        }, []);
        React.useEffect(function() {
          if (!list.current || !current) return;
          var node = list.current.ownerDocument.getElementById(optionId(current));
          if (node && node.scrollIntoView) node.scrollIntoView({ block: "nearest" });
        }, [current && current.id, query]);
        function key(e) {
          if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            if (props.onClose) props.onClose();
            return;
          }
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            e.stopPropagation();
            var at = options.indexOf(current), delta = e.key === "ArrowDown" ? 1 : -1;
            if (options.length) setActive(options[(at + delta + options.length) % options.length].id);
          }
          if (e.key === "Enter" && current) {
            e.preventDefault();
            e.stopPropagation();
            props.onChange(current.id);
          }
        }
        return h(
          "div",
          { className: "wbt-table-picker", onKeyDown: key },
          h("input", {
            ref: input,
            className: "wbt-input",
            "aria-label": "\u641C\u7D22\u4EFB\u52A1\u8868\u540D\u79F0\u6216\u5B8C\u6574\u8DEF\u5F84",
            placeholder: "\u641C\u7D22\u4EFB\u52A1\u8868\u540D\u79F0\u6216\u5B8C\u6574\u8DEF\u5F84",
            value: query,
            role: "combobox",
            "aria-expanded": true,
            "aria-controls": uid,
            "aria-autocomplete": "list",
            "aria-activedescendant": current ? optionId(current) : void 0,
            onChange: function(e) {
              setQuery(e.target.value);
              setActive("");
            }
          }),
          h("div", { className: "wbt-batch" }, h(
            "div",
            {
              ref: list,
              id: uid,
              role: "listbox",
              "aria-label": "\u76EE\u6807\u4EFB\u52A1\u8868",
              tabIndex: 0,
              "aria-activedescendant": current ? optionId(current) : void 0,
              className: "wbt-batch-body"
            },
            shown.map(function(n) {
              var table = n.type === "1", selected = n.id === String(props.value);
              return h(
                "div",
                {
                  key: n.id,
                  title: n.path,
                  id: table ? optionId(n) : void 0,
                  role: table ? "option" : "presentation",
                  "aria-label": table ? n.name + "\uFF0C" + n.groupPath : void 0,
                  "aria-selected": table ? selected : void 0,
                  className: "wbt-bpick" + (!table ? " wbt-bgroup" : "") + (selected ? " on" : "") + (table && current && current.id === n.id ? " keyboard" : ""),
                  style: { paddingLeft: 2 + n.depth * 15 + "px", cursor: table ? "pointer" : "default" },
                  onClick: table ? function() {
                    setActive(n.id);
                    props.onChange(n.id);
                  } : void 0
                },
                !table ? h("span", { "aria-hidden": true }, "\u25B8") : null,
                h(
                  "span",
                  { className: "wbt-bpick-main" },
                  h("span", { className: "wbt-bpick-name" }, n.name),
                  table && n.id === String(props.recommended) ? h("span", { className: "wbt-mhint" }, "\u5F53\u524D\u4E0A\u4E0B\u6587\u5EFA\u8BAE") : null
                ),
                table ? h("span", { className: "wbt-bpick-check", "aria-hidden": true }, selected ? "\u2713" : "") : null
              );
            }),
            !shown.length ? h("div", { className: "wbt-batch-empty" }, "\u6CA1\u6709\u5339\u914D\u7684\u4EFB\u52A1\u8868") : null
          )),
          h("div", { className: "wbt-picker-detail", role: "status" }, picked ? h(
            React.Fragment,
            null,
            h("div", null, "\u76EE\u6807\u4EFB\u52A1\u8868\uFF1A" + picked.path),
            h("div", null, "\u804C\u8D23\uFF1A" + (picked.description || "\u6682\u65E0\u804C\u8D23\u63CF\u8FF0"))
          ) : "\u8BF7\u5148\u9009\u62E9\u76EE\u6807\u4EFB\u52A1\u8868\uFF0C\u518D\u786E\u8BA4\u63D0\u4EA4\u3002"),
          props.onClose ? h("button", { type: "button", className: "wbt-btn ghost", onClick: props.onClose }, "\u6536\u8D77\u9009\u62E9\u5668") : null
        );
      };
    };
    module2.exports.rows = rows;
    module2.exports.visible = visible;
  }
});

// packages/addons/tasks/client/modals/ownership-fields.cjs
var require_ownership_fields = __commonJS({
  "packages/addons/tasks/client/modals/ownership-fields.cjs"(exports2, module2) {
    "use strict";
    var limits = require_limits();
    var ownership = require_ownership();
    var SW = require_switch();
    module2.exports = function(React) {
      var h = React.createElement;
      var Picker = require_table_picker()(React);
      function Selection(props) {
        var chosen = ownership.tables(props.tree).find(function(x) {
          return x.id === props.form.tableId;
        });
        return h(
          "div",
          null,
          h("div", { className: "wbt-picker-detail" }, props.edit ? "\u5F53\u524D\u5F52\u5C5E\uFF1A" + props.current : "\u76EE\u6807\u4EFB\u52A1\u8868 *"),
          props.form.newPath ? null : h(Picker, {
            tree: props.tree,
            value: props.form.tableId,
            recommended: props.recommended,
            onClose: null,
            onChange: function(id) {
              props.set("tableId", props.edit && id === String(props.currentId) ? "" : id);
            }
          }),
          chosen ? h(
            "div",
            { className: "wbt-picker-detail", role: "status" },
            (props.edit ? "\u5C06\u79FB\u52A8\u5230\uFF1A" : "\u5DF2\u9009\u62E9\uFF1A") + chosen.path,
            props.edit ? h("button", { type: "button", className: "wbt-btn ghost", onClick: function() {
              props.set("tableId", "");
            } }, "\u64A4\u9500\uFF0C\u4FDD\u7559\u539F\u4F4D") : null
          ) : h("div", { className: "wbt-mhint" }, props.edit ? "\u672A\u66F4\u6362\uFF0C\u4FDD\u7559\u5F53\u524D\u5F52\u5C5E\u3002" : props.form.newPath ? "\u8BF7\u786E\u8BA4\u65B0\u5EFA\u8DEF\u5F84\u3002" : "\u8BF7\u5148\u9009\u62E9\u76EE\u6807\u4EFB\u52A1\u8868\uFF0C\u518D\u786E\u8BA4\u63D0\u4EA4\u3002")
        );
      }
      return function fields(props) {
        var form = props.form, set = props.set;
        var plan = ownership.preview(props.tree, form.tablePath, form.pathDescriptions || []);
        return h(
          "div",
          { className: "wbt-field full" },
          h(Selection, { form, set, tree: props.tree, recommended: props.recommended, edit: props.edit, current: props.current, currentId: props.currentId }),
          !props.edit ? h(SW.Switch, {
            h,
            checked: !!form.newPath,
            label: "\u6CA1\u6709\u5408\u9002\u7684\u8868\uFF1F\u65B0\u5EFA\u8282\u70B9",
            onChange: function(next) {
              props.setMany({ newPath: next, tableId: "", confirmed: false });
            }
          }) : null,
          form.newPath ? h(
            "div",
            null,
            h("label", { className: "wbt-field full" }, "\u65B0\u8DEF\u5F84\uFF08\u76F8\u5BF9\u4E8E\u6839\uFF1B\u4EE5 / \u5206\u9694\uFF09", h("input", {
              className: "wbt-input",
              "aria-label": "\u65B0\u8DEF\u5F84",
              value: form.tablePath,
              maxLength: limits.PATH_LEN_MAX,
              onChange: function(e) {
                props.setMany({ tablePath: e.target.value, pathDescriptions: [], confirmed: false });
              }
            })),
            h("div", { className: "wbt-mhint wbt-ownership-preview", title: plan.path }, "\u9884\u89C8\uFF1A" + (plan.path || "\u8BF7\u8F93\u5165\u8DEF\u5F84") + "\u3002\u5DF2\u6709\u8282\u70B9\u4F1A\u590D\u7528\uFF0C\u63D0\u4EA4\u524D\u4E0D\u4F1A\u5199\u5165\u3002"),
            plan.nodes.map(function(node, i) {
              return h(
                "label",
                { key: i, className: "wbt-field full" },
                h("span", { title: node.name }, (node.existing ? "\u590D\u7528" : "\u65B0\u5EFA") + (node.type === "1" ? "\u8868\uFF1A" : "\u7EC4\uFF1A") + node.name),
                !node.existing ? h("textarea", {
                  className: "wbt-textarea",
                  "aria-label": "\u8282\u70B9\u804C\u8D23 " + (i + 1),
                  maxLength: 2e3,
                  value: form.pathDescriptions[i] || "",
                  onChange: function(e) {
                    var values = form.pathDescriptions.slice();
                    values[i] = e.target.value;
                    props.setMany({ pathDescriptions: values, confirmed: false });
                  }
                }) : null
              );
            }),
            plan.error ? h("div", { className: "wbt-err", role: "alert" }, plan.error) : null,
            h(SW.Switch, {
              h,
              checked: !!form.confirmed,
              disabled: !!plan.error,
              label: "\u786E\u8BA4\u4EE5\u4E0A\u8DEF\u5F84\u4E0E\u804C\u8D23\uFF0C\u968F\u4EFB\u52A1\u4E00\u8D77\u63D0\u4EA4",
              onChange: function(next) {
                set("confirmed", next);
              }
            })
          ) : null
        );
      };
    };
  }
});

// packages/addons/tasks/client/modals/create-modal.cjs
var require_create_modal = __commonJS({
  "packages/addons/tasks/client/modals/create-modal.cjs"(exports2, module2) {
    var DS = require_dropdown_select();
    var NF = require_number_field();
    var staged = require_staged_dialog();
    var FilterChecklist = require_filter_checklist();
    function initialPriority(source, origin, fallback) {
      var original = Number(origin && origin.priority);
      if (source === "2" && Number.isInteger(original) && original >= 1 && original <= 10) return original;
      var n = Number(fallback);
      return Number.isFinite(n) ? Math.min(10, Math.max(1, Math.floor(n))) : 1;
    }
    function validatePriority(value, source, t) {
      var n = Number(value);
      return String(value).trim() !== "" && Number.isInteger(n) && n >= 1 && n <= 10 ? "" : source === "2" ? t.restartPriorityError : t.activePriorityError;
    }
    module2.exports = function createModal(deps) {
      var React = deps.React, h = React.createElement;
      var TimelinePicker = require_timeline_controls()(React).Picker;
      var WorkspaceSelect = require_workspace_select()(React).WorkspaceSelect;
      var difficultyField = require_difficulty_field()(React);
      var ownership = require_ownership(), fields = require_ownership_fields()(React);
      var DP = require_date_picker();
      var allTables = deps.allTables, tagNames = deps.tagNames, splitTags = deps.splitTags;
      var today = deps.today, addDays = deps.addDays, hostHasAddon = deps.hostHasAddon;
      var StagedDialog = staged.createStagedDialog({
        React,
        tag: "div",
        displayName: "TaskCreateDialog",
        maskClass: "wbt-modal-mask",
        dialogClass: "wbt-modal",
        header: function(p) {
          return h(
            "div",
            { className: "wbt-modal-head" },
            h("h3", null, p.title),
            h("button", { type: "button", className: "wbt-icon", disabled: !!p.submitting, onClick: p.onClose, "aria-label": p.closeLabel }, "\xD7")
          );
        },
        closeOnEscape: function(p) {
          return !p.submitting;
        },
        closeOnMask: function(p) {
          return !p.submitting;
        },
        // 表选择器内部自己用 Esc 收面板，别把它一起关掉。
        onKeyDown: function(e) {
          if (e.key === "Escape" && e.target && e.target.closest && e.target.closest(".wbt-table-picker")) {
            e.stopPropagation();
            return true;
          }
          return false;
        }
      });
      function CreateModal(props) {
        var t = props.t, tr = require_timeline_copy()(props.t);
        var source = String(props.source || "0");
        var origin = props.originTask || null;
        var tables = ownership.tables(props.tree);
        var initTags = origin ? tagNames(origin).join(", ") : "";
        var defaults = props.defaults || {};
        var initPriority = initialPriority(source, origin, defaults.priority);
        var initDifficulty = Math.max(0, Math.min(5, Number(defaults.difficulty) || 0));
        var initOffset = Math.floor(Number(defaults.targetOffset));
        if (!(initOffset >= 0)) initOffset = 0;
        var f = React.useState({
          title: "",
          description: "",
          timelineId: source === "1" && origin ? origin.timelineId || "" : "",
          tags: initTags,
          status: "0",
          priority: initPriority,
          difficulty: initDifficulty,
          publishDate: today(),
          targetDate: addDays(initOffset),
          doneDate: today(),
          shutdownDate: today(),
          tableId: "",
          newPath: false,
          tablePath: "",
          pathDescriptions: [],
          confirmed: false,
          workspaceIds: []
        });
        var form = f[0], setForm = f[1];
        var busy = React.useState(false);
        var isBusy = busy[0], setBusy = busy[1];
        var err = React.useState("");
        var error = err[0], setError = err[1];
        var submission = React.useState({ pending: false })[0];
        function requestClose() {
          if (!submission.pending) props.onClose();
        }
        var active = source === "2" || form.status === "0";
        var priorityError = active ? validatePriority(form.priority, source, t) : "";
        var difficultyCheck = NF.validateNumber(form.difficulty, { min: 0, max: 5, step: 0.5, allowEmpty: true, lang: props.lang });
        var plan = ownership.preview(props.tree, form.tablePath, form.pathDescriptions);
        var targetValid = form.newPath ? !plan.error && form.confirmed : tables.some(function(x) {
          return x.id === form.tableId;
        });
        React.useEffect(function() {
          if (form.tableId && !tables.some(function(x) {
            return x.id === form.tableId;
          })) {
            setForm(function(prev) {
              return Object.assign({}, prev, { tableId: "" });
            });
            setError("\u76EE\u6807\u4EFB\u52A1\u8868\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\uFF1B\u5DF2\u586B\u5199\u5185\u5BB9\u5DF2\u4FDD\u7559\u3002");
          }
        }, [props.tree, form.tableId]);
        function setMany(patch) {
          setForm(function(prev) {
            return Object.assign({}, prev, patch);
          });
        }
        function set(k, v) {
          var next = Object.assign({}, form);
          next[k] = v;
          setForm(next);
        }
        function failed(message) {
          var text = String(message || "create failed");
          if (/TABLE_NOT_FOUND|TARGET_NOT_TABLE|TREE_CORRUPT/.test(text)) setMany({ tableId: "" });
          setError(text);
          submission.pending = false;
          setBusy(false);
        }
        function capabilityError(message) {
          var reason = String(message || "\u5F52\u5C5E\u80FD\u529B\u68C0\u67E5\u5931\u8D25");
          var upgrade = /unknown.*action|action.*not.*found|未注册|不存在.*action|未知.*action/i.test(reason);
          return new Error((upgrade ? "\u5F52\u5C5E\u80FD\u529B\u4E0D\u53EF\u7528\uFF0C\u8BF7\u5B8C\u6574\u5347\u7EA7\u4EFB\u52A1\u63D2\u4EF6\u4E0E\u5BBF\u4E3B\u5E76\u91CD\u542F\uFF1B\u5DF2\u4FDD\u7559\u8868\u5355\u3002" : "\u5F52\u5C5E\u80FD\u529B\u68C0\u67E5\u5931\u8D25\uFF0C\u5DF2\u4FDD\u7559\u8868\u5355\uFF1A") + reason);
        }
        function submit() {
          if (priorityError || isBusy || submission.pending) return;
          if (!difficultyCheck.ok) {
            setError(difficultyCheck.error);
            return;
          }
          if (source === "2" && !(origin && origin.timelineId)) {
            setError(tr("\u8BF7\u5148\u624B\u52A8\u5EFA\u7ACB\u5E76\u5173\u8054\u65F6\u95F4\u7EBF\uFF0C\u518D\u91CD\u542F"));
            return;
          }
          if (source === "1" && !form.timelineId) {
            setError(tr("\u8BF7\u9009\u62E9\u5DF2\u6709\u65F6\u95F4\u7EBF"));
            return;
          }
          if (!String(form.title).trim()) {
            setError(t.needTitle);
            return;
          }
          if (!targetValid) {
            setError(form.newPath ? plan.error || "\u8BF7\u786E\u8BA4\u65B0\u5EFA\u8DEF\u5F84" : t.needTable);
            return;
          }
          if (!form.publishDate || !form.targetDate) {
            setError(t.needDate);
            return;
          }
          submission.pending = true;
          setBusy(true);
          setError("");
          var args = {
            title: String(form.title).trim(),
            description: String(form.description || ""),
            tags: splitTags(form.tags),
            status: source === "2" ? "0" : String(form.status),
            priority: active ? Number(form.priority) : 0,
            difficulty: difficultyCheck.value || 0,
            publishDate: form.publishDate,
            targetDate: form.targetDate,
            source: source === "2" ? "2" : form.timelineId ? "1" : "0"
          };
          if (form.workspaceIds && form.workspaceIds.length) args.workspaceIds = form.workspaceIds.slice();
          if (form.newPath) Object.assign(args, { tablePath: plan.parts, createMissing: true, pathDescriptions: plan.parts.map(function(_, i) {
            return form.pathDescriptions[i] || "";
          }) });
          else args.tableId = String(form.tableId);
          if (source === "2" && origin) args.restartKey = String(origin.id);
          else if (form.timelineId) args.timelineId = form.timelineId;
          if (args.status === "2") {
            args.doneDate = form.doneDate || today();
          }
          if (args.status === "1") args.shutdownDate = form.shutdownDate || today();
          props.api.call("tasks.capabilities", { limit: 1 }).then(function(cap) {
            if (!cap || !cap.ok) throw capabilityError(cap && cap.error);
            return props.api.call("tasks.create", args);
          }, function(e) {
            throw capabilityError(e && e.message || e);
          }).then(function(r) {
            if (!r || !r.ok) {
              failed(r && r.error);
              return;
            }
            props.onCreated(r.result);
          }).catch(function(e) {
            failed(e && e.message || e);
          });
        }
        var title = source === "2" ? t.restartTitle : source === "1" ? tr("\u5411\u5DF2\u6709\u65F6\u95F4\u7EBF\u6DFB\u52A0\u4EFB\u52A1") : t.newTask;
        var timelineSection = h(
          "div",
          { className: "wbt-create-tl full" },
          h(
            "div",
            { className: "wbt-create-tl-head" },
            h("span", null, t.timeline),
            source === "1" ? h("span", { className: "wbt-create-tl-hint" }, tr("\u5411\u5DF2\u6709\u65F6\u95F4\u7EBF\u6DFB\u52A0\u4EFB\u52A1")) : null
          ),
          h(TimelinePicker, { api: props.api, t, value: form.timelineId, onChange: function(value) {
            set("timelineId", value);
          }, disabled: isBusy })
        );
        function stepContent(h2) {
          return h2(
            "div",
            { className: "wbctl-form" },
            origin ? h2(
              "div",
              { className: "wbt-mhint full" },
              "\u6765\u6E90\uFF1A" + (origin.title || origin.id) + (source === "2" ? tr(" \xB7 \u81EA\u52A8\u7EE7\u627F\u539F\u65F6\u95F4\u7EBF") : "")
            ) : null,
            h2(
              "label",
              { className: "wbt-field full" },
              h2("span", null, t.titleField + " *"),
              h2("input", { className: "wbt-input", value: form.title, onChange: function(e) {
                set("title", e.target.value);
              } })
            ),
            h2(
              "label",
              { className: "wbt-field full" },
              h2("span", null, t.desc),
              h2("textarea", { className: "wbt-textarea", rows: 3, value: form.description, onChange: function(e) {
                set("description", e.target.value);
              } })
            ),
            source === "2" ? h2("div", { className: "wbt-mhint full" }, t.restartPriorityHint) : null,
            h2(
              "label",
              { className: "wbt-field" },
              h2("span", null, t.status),
              h2(
                DS.Select,
                { className: "wbt-select", value: source === "2" ? "0" : form.status, disabled: source === "2", onChange: function(e) {
                  set("status", e.target.value);
                } },
                h2("option", { value: "0" }, "\u5DF2\u5F00\u542F"),
                h2("option", { value: "2" }, "\u5DF2\u5B8C\u6210"),
                h2("option", { value: "1" }, "\u5DF2\u5173\u95ED")
              )
            ),
            h2(
              "div",
              { className: "wbt-field" },
              h2("span", { className: "wbt-field-label" }, t.priority + "\uFF081\u201310\uFF09"),
              h2(NF.NumberField, {
                h: h2,
                lang: props.lang,
                value: form.priority,
                min: 1,
                max: 10,
                integer: true,
                disabled: !active,
                hint: false,
                ariaLabel: t.priority,
                // 键入即写入草稿；合法性由下面的 priorityError 实时判定，绝不回写夹取后的值。
                onDraft: function(raw) {
                  set("priority", raw);
                },
                onCommit: function(next) {
                  set("priority", String(next));
                }
              })
            ),
            priorityError ? h2("div", { className: "wbt-err full", role: "alert" }, priorityError) : null,
            difficultyField(t, form.difficulty, function(value) {
              set("difficulty", value);
            }, "wbt-create-difficulty", props.lang),
            h2(
              "label",
              { className: "wbt-field" },
              h2("span", null, t.publishDate),
              h2(DP.DatePicker, { React, h: h2, prefix: "wbt", lang: props.lang, label: t.publishDate, value: form.publishDate, onChange: function(next) {
                set("publishDate", next);
              } })
            ),
            h2(
              "label",
              { className: "wbt-field" },
              h2("span", null, t.targetDate),
              h2(DP.DatePicker, { React, h: h2, prefix: "wbt", lang: props.lang, label: t.targetDate, value: form.targetDate, onChange: function(next) {
                set("targetDate", next);
              } })
            ),
            source !== "2" && form.status === "2" ? h2(
              "label",
              { className: "wbt-field" },
              h2("span", null, t.doneDate),
              h2(DP.DatePicker, { React, h: h2, prefix: "wbt", lang: props.lang, label: t.doneDate, value: form.doneDate, onChange: function(next) {
                set("doneDate", next);
              } })
            ) : null,
            source !== "2" && form.status === "1" ? h2(
              "label",
              { className: "wbt-field" },
              h2("span", null, t.shutdownDate),
              h2(DP.DatePicker, { React, h: h2, prefix: "wbt", lang: props.lang, label: t.shutdownDate, value: form.shutdownDate, onChange: function(next) {
                set("shutdownDate", next);
              } })
            ) : null
          );
        }
        function TagPicker(p2) {
          var h2 = p2.h;
          var names = splitTags(p2.value);
          var qs = React.useState(""), query = qs[0], setQuery = qs[1];
          var rs = React.useState([]), rows = rs[0], setRows = rs[1];
          var ts = React.useState(0), total = ts[0], setTotal = ts[1];
          var ps = React.useState(1), page = ps[0], setPage = ps[1];
          var hs = React.useState(false), hasMore = hs[0], setHasMore = hs[1];
          var ls = React.useState(false), loading = ls[0], setLoading = ls[1];
          var ds = React.useState(""), draft = ds[0], setDraft = ds[1];
          var seq = React.useRef(0);
          React.useEffect(function() {
            var mine = ++seq.current;
            setLoading(true);
            var timer = setTimeout(function() {
              p2.api.call("tasks.tagOptions", { query, pageNumber: 1, pageSize: 30 }).then(function(r) {
                if (mine !== seq.current) return;
                var out = r && r.ok ? r.result : {};
                var list = out.tags || [];
                setRows(list);
                setTotal(out.total || list.length);
                setPage(1);
                setHasMore(!!out.hasMore);
                setLoading(false);
              }).catch(function() {
                if (mine !== seq.current) return;
                setRows([]);
                setTotal(0);
                setHasMore(false);
                setLoading(false);
              });
            }, 200);
            return function() {
              clearTimeout(timer);
            };
          }, [p2.api, query]);
          function loadMore() {
            if (loading || !hasMore) return;
            var mine = seq.current, next = page + 1;
            setLoading(true);
            p2.api.call("tasks.tagOptions", { query, pageNumber: next, pageSize: 30 }).then(function(r) {
              if (mine !== seq.current) return;
              var out = r && r.ok ? r.result : {};
              setRows(rows.concat(out.tags || []));
              setPage(next);
              setHasMore(!!out.hasMore);
              setLoading(false);
            }).catch(function() {
              if (mine === seq.current) setLoading(false);
            });
          }
          function emit(next) {
            p2.onChange(next.join(", "));
          }
          function toggle(name) {
            emit(names.indexOf(name) >= 0 ? names.filter(function(x) {
              return x !== name;
            }) : names.concat([name]));
          }
          function toggleId(id) {
            var row = rows.filter(function(x) {
              return String(x.id) === String(id);
            })[0];
            if (row) toggle(String(row.name));
          }
          function addDraft() {
            var parts = splitTags(draft);
            if (!parts.length) return;
            var next = names.slice();
            parts.forEach(function(name2) {
              if (next.indexOf(name2) < 0) next.push(name2);
            });
            emit(next);
            setDraft("");
          }
          var selectedIds = rows.filter(function(x) {
            return names.indexOf(String(x.name)) >= 0;
          }).map(function(x) {
            return String(x.id);
          });
          return h2(
            "div",
            { className: "wbt-tagpick" },
            names.length ? h2("div", { className: "wbt-tagchips", role: "group", "aria-label": t.tagSelected }, names.map(function(name2) {
              return h2(
                "button",
                { key: name2, type: "button", className: "wbt-tagchip", title: t.tagRemove, onClick: function() {
                  toggle(name2);
                } },
                h2("span", null, name2),
                h2("span", { className: "wbt-tagchip-x", "aria-hidden": true }, "\xD7")
              );
            })) : h2("p", { className: "wbctl-note" }, t.tagNoPick),
            h2(FilterChecklist, {
              items: rows.map(function(x) {
                return { id: String(x.id), name: x.name, meta: x.total };
              }),
              selected: selectedIds,
              onToggle: toggleId,
              onClear: function() {
                emit([]);
              },
              query,
              onQuery: setQuery,
              loading,
              hasMore,
              onLoadMore: loadMore,
              total,
              title: t.allTags || "\u5168\u90E8\u6807\u7B7E",
              selectedText: t.tagSelected || "\u5DF2\u9009",
              clearText: t.clear || "\u6E05\u7A7A",
              searchPlaceholder: t.tagSearchExisting || "\u641C\u7D22\u5DF2\u6709\u6807\u7B7E",
              emptyText: t.noTags || "\u6682\u65E0\u6807\u7B7E",
              noMatchText: t.tagNoMatch || "\u6CA1\u6709\u5339\u914D\u7684\u6807\u7B7E",
              loadingText: t.loadingMore || "\u52A0\u8F7D\u4E2D\u2026",
              noMoreText: t.noMore || "\u6CA1\u6709\u66F4\u591A",
              autoFocus: false
            }),
            h2(
              "div",
              { className: "wbt-tagnew" },
              h2("input", {
                className: "wbt-input",
                value: draft,
                placeholder: t.tagNewPlaceholder,
                "aria-label": t.tagNewPlaceholder,
                onChange: function(e) {
                  setDraft(e.target.value);
                },
                onKeyDown: function(e) {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addDraft();
                  }
                }
              }),
              h2("button", { type: "button", className: "wbt-btn", disabled: !splitTags(draft).length, onClick: addDraft }, t.tagAdd || "\u6DFB\u52A0")
            )
          );
        }
        function stepTags(h2) {
          return h2(
            "div",
            { className: "wbctl-form" },
            h2("div", { className: "full" }, h2(TagPicker, { h: h2, api: props.api, t, value: form.tags, onChange: function(next) {
              set("tags", next);
            } }))
          );
        }
        function stepTable(h2) {
          return h2(
            "div",
            { className: "wbctl-form" },
            h2(
              "div",
              { className: "full" },
              fields({ form, set, setMany, tree: props.tree, recommended: props.defaultTableId || origin && origin.tableId })
            )
          );
        }
        function stepTimeline(h2) {
          if (source === "2") {
            return h2(
              "div",
              { className: "wbctl-form" },
              h2("p", { className: "wbt-mhint full" }, tr("\u7EE7\u627F\u6765\u6E90\u4EFB\u52A1\u7684\u65F6\u95F4\u7EBF")),
              !(origin && origin.timelineId) ? h2("p", { className: "wbt-err full", role: "alert" }, tr("\u8BF7\u5148\u624B\u52A8\u5EFA\u7ACB\u5E76\u5173\u8054\u65F6\u95F4\u7EBF\uFF0C\u518D\u91CD\u542F")) : null
            );
          }
          return h2("div", { className: "wbctl-form" }, timelineSection);
        }
        function stepWorkspace(h2) {
          return h2(
            "div",
            { className: "wbctl-form" },
            h2(WorkspaceSelect, { api: props.api, lang: props.lang, value: form.workspaceIds, onChange: function(ids) {
              set("workspaceIds", ids);
            } })
          );
        }
        var steps = [
          {
            key: "content",
            label: t.stepContent,
            hint: t.stepContentHint,
            render: stepContent,
            validate: function() {
              if (!String(form.title).trim()) return t.needTitle;
              if (priorityError) return priorityError;
              if (!difficultyCheck.ok) return difficultyCheck.error;
              if (!form.publishDate || !form.targetDate) return t.needDate;
              return "";
            }
          }
        ];
        if (hostHasAddon("wb-addon-tags")) {
          steps.push({ key: "tags", label: t.stepTags, hint: t.stepTagsHint, render: stepTags });
        }
        steps.push({
          key: "table",
          label: t.stepTable,
          hint: t.stepTableHint,
          render: stepTable,
          validate: function() {
            return targetValid ? "" : form.newPath ? plan.error || "\u8BF7\u786E\u8BA4\u65B0\u5EFA\u8DEF\u5F84" : t.needTable;
          }
        });
        steps.push({
          key: "timeline",
          label: t.stepTimeline,
          hint: t.stepTimelineHint,
          render: stepTimeline,
          validate: function() {
            if (source === "2" && !(origin && origin.timelineId)) return tr("\u8BF7\u5148\u624B\u52A8\u5EFA\u7ACB\u5E76\u5173\u8054\u65F6\u95F4\u7EBF\uFF0C\u518D\u91CD\u542F");
            if (source === "1" && !form.timelineId) return tr("\u8BF7\u9009\u62E9\u5DF2\u6709\u65F6\u95F4\u7EBF");
            return "";
          }
        });
        steps.push({ key: "workspace", label: t.stepWorkspace, hint: t.stepWorkspaceHint, render: stepWorkspace });
        return h(StagedDialog, {
          title,
          closeLabel: t.cancel,
          steps,
          submitting: isBusy,
          error,
          onClose: requestClose,
          onSubmit: submit,
          submitText: t.create,
          cancelText: t.cancel,
          nextText: t.nextStep || "\u4E0B\u4E00\u6B65",
          backText: t.prevStep || "\u4E0A\u4E00\u6B65",
          stepsLabel: t.createSteps || "\u521B\u5EFA\u6B65\u9AA4"
        });
      }
      return CreateModal;
    };
  }
});

// packages/addons/tasks/client/views/slot-task-from-message.cjs
var require_slot_task_from_message = __commonJS({
  "packages/addons/tasks/client/views/slot-task-from-message.cjs"(exports2, module2) {
    "use strict";
    var DS = require_dropdown_select();
    module2.exports = function(deps) {
      var React = deps.React;
      var h = React.createElement;
      var Icon2 = deps.Icon;
      var injectCss = deps.injectCss;
      var KIND = "mail.message";
      function flattenTables(nodes, out) {
        var list = out || [];
        (nodes || []).forEach(function(node) {
          if (!node) return;
          if (String(node.type) === "1") list.push({ id: String(node.id), name: String(node.name || node.path || node.id) });
          if (node.children && node.children.length) flattenTables(node.children, list);
        });
        return list;
      }
      function defaultTitle(item, en) {
        var subject = String(item && item.title || "").trim();
        if (subject) return subject;
        return en ? "Follow up: (no subject)" : "\u8DDF\u8FDB\uFF1A\uFF08\u65E0\u4E3B\u9898\uFF09";
      }
      function buildDescription(item, en) {
        var lines = [en ? "Created from a mail message." : "\u7531\u90AE\u4EF6\u521B\u5EFA\u3002"];
        if (item.subtitle) lines.push((en ? "From: " : "\u53D1\u4EF6\u4EBA\uFF1A") + item.subtitle);
        if (item.title) lines.push((en ? "Subject: " : "\u4E3B\u9898\uFF1A") + item.title);
        lines.push((en ? "Source mail: " : "\u6765\u6E90\u90AE\u4EF6\uFF1A") + "wb-mail:" + item.id);
        return lines.join("\n");
      }
      return function TaskFromMessage(props) {
        React.useEffect(function() {
          injectCss();
        }, []);
        var item = props.item;
        var en = props.lang === "en";
        var api = props.api;
        var open = React.useState(false);
        var tables = React.useState(null);
        var tableId = React.useState("");
        var title = React.useState("");
        var busy = React.useState(false);
        var error = React.useState("");
        var created = React.useState(null);
        if (!item || item.kind !== KIND || !item.id) return null;
        function loadTables() {
          if (tables[0] !== null) return;
          tables[1](void 0);
          api.call("taskNodes.tree").then(function(r) {
            if (!r || !r.ok) throw new Error(r && r.error || "tree load failed");
            var list = flattenTables(Array.isArray(r.result) ? r.result : []);
            tables[1](list);
            if (list.length === 1) tableId[1](list[0].id);
          }).catch(function(e) {
            tables[1]([]);
            error[1](String(e && e.message || e));
          });
        }
        function toggle() {
          if (!open[0]) {
            title[1](defaultTitle(item, en));
            loadTables();
          }
          open[1](!open[0]);
        }
        function submit() {
          if (busy[0]) return;
          var name = String(title[0] || "").trim();
          if (!name) {
            error[1](en ? "Title is required" : "\u6807\u9898\u4E0D\u80FD\u4E3A\u7A7A");
            return;
          }
          if (!tableId[0]) {
            error[1](en ? "Pick a target table" : "\u8BF7\u9009\u62E9\u76EE\u6807\u8868");
            return;
          }
          busy[1](true);
          error[1]("");
          api.call("tasks.create", {
            title: name,
            description: buildDescription(item, en),
            tableId: tableId[0],
            dedupeKey: KIND + ":" + item.id
          }).then(function(r) {
            if (!r || !r.ok) throw new Error(r && r.error || "create failed");
            created[1](r.result || {});
            open[1](false);
          }).catch(function(e) {
            error[1](String(e && e.message || e));
          }).finally(function() {
            busy[1](false);
          });
        }
        if (created[0]) {
          var task = created[0];
          var shortId = String(task.id || "").slice(0, 8);
          return h(
            "span",
            { className: "wbtx-slot-done" },
            h("span", { className: "wbtx-slot-note" }, (en ? "Task created" : "\u5DF2\u5EFA\u4EFB\u52A1") + (shortId ? " \xB7 " + shortId : "")),
            h("button", {
              type: "button",
              className: "wbtx-slot-link",
              onClick: function(e) {
                e.stopPropagation();
                props.onNavigate("tasks");
              }
            }, en ? "Open tasks" : "\u53BB\u4EFB\u52A1\u9875")
          );
        }
        var loading = tables[0] === void 0;
        var options = Array.isArray(tables[0]) ? tables[0] : [];
        return h(
          "span",
          { className: "wbtx-slot" },
          h("button", {
            type: "button",
            className: "wbt-btn wbtx-slot-btn",
            "aria-expanded": !!open[0],
            disabled: busy[0],
            title: en ? "Create a task from this message" : "\u628A\u8FD9\u5C01\u90AE\u4EF6\u53D8\u6210\u4EFB\u52A1",
            onClick: function(e) {
              e.stopPropagation();
              toggle();
            }
          }, h(Icon2, { name: "plus", size: 13 }), en ? "New task" : "\u5EFA\u4EFB\u52A1"),
          open[0] ? h(
            "span",
            { className: "wbtx-slot-panel" },
            h(
              "label",
              { className: "wbtx-slot-row" },
              h("span", null, en ? "Title" : "\u6807\u9898"),
              h("input", {
                className: "wbt-input wbtx-slot-input",
                value: title[0],
                autoFocus: true,
                onChange: function(e) {
                  title[1](e.target.value);
                },
                onKeyDown: function(e) {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    submit();
                  }
                  if (e.key === "Escape") open[1](false);
                }
              })
            ),
            h(
              "label",
              { className: "wbtx-slot-row" },
              h("span", null, en ? "Table" : "\u76EE\u6807\u8868"),
              loading ? h("span", { className: "wbtx-slot-muted" }, en ? "Loading\u2026" : "\u8BFB\u53D6\u4E2D\u2026") : options.length ? h(DS.Select, {
                className: "wbt-input wbtx-slot-input",
                value: tableId[0],
                onChange: function(e) {
                  tableId[1](e.target.value);
                }
              }, [h("option", { key: "", value: "" }, en ? "Pick a table" : "\u9009\u62E9\u76EE\u6807\u8868")].concat(
                options.map(function(o) {
                  return h("option", { key: o.id, value: o.id }, o.name);
                })
              )) : h("span", { className: "wbtx-slot-muted" }, en ? "No task table yet" : "\u8FD8\u6CA1\u6709\u4EFB\u52A1\u8868")
            ),
            error[0] ? h("span", { className: "wbt-err", role: "alert" }, error[0]) : null,
            h(
              "span",
              { className: "wbtx-slot-foot" },
              h("button", { type: "button", className: "wbt-btn ghost", onClick: function(e) {
                e.stopPropagation();
                open[1](false);
              } }, en ? "Cancel" : "\u53D6\u6D88"),
              h("button", {
                type: "button",
                className: "wbt-btn primary",
                disabled: busy[0] || loading || !options.length,
                onClick: function(e) {
                  e.stopPropagation();
                  submit();
                }
              }, busy[0] ? "\u2026" : en ? "Create" : "\u521B\u5EFA")
            )
          ) : null
        );
      };
    };
  }
});

// packages/addons/tasks/client/timeline/timeline-member-rows.cjs
var require_timeline_member_rows = __commonJS({
  "packages/addons/tasks/client/timeline/timeline-member-rows.cjs"(exports2, module2) {
    "use strict";
    module2.exports = function createMemberRows(React, statusInfo) {
      var h = React.createElement;
      return function MemberRows(props) {
        var lang = props.lang === "en" ? "en" : "zh";
        return h("ol", { className: "wbt-timeline-members" }, (props.rows || []).map(function(task) {
          var status = statusInfo(task.status), title = task.title || (lang === "en" ? "Untitled task" : "\u672A\u547D\u540D\u4EFB\u52A1");
          var remove = lang === "en" ? "Remove from timeline: " + title : "\u4ECE\u65F6\u95F4\u7EBF\u79FB\u51FA\uFF1A" + title;
          var open = lang === "en" ? "Click to preview task: " : "\u70B9\u51FB\u9884\u89C8\u4EFB\u52A1\uFF1A";
          return h(
            "li",
            { key: task.id, className: "wbt-timeline-member-row" },
            h("time", { className: "wbt-timeline-date", dateTime: task.publishDate || void 0 }, task.publishDate || "\u2014"),
            h("span", { className: "wbt-timeline-node", "aria-hidden": true }),
            h("button", { type: "button", className: "wbt-timeline-member", title, "aria-label": open + title + " \xB7 " + (task.publishDate || "") + " \xB7 " + status[lang], onClick: function(event) {
              if (props.onOpen) props.onOpen(task, event);
            } }, title),
            h("span", { className: "wbt-badge " + status.cls }, status[lang]),
            props.onRemove ? h("button", { type: "button", className: "wbt-timeline-remove", disabled: props.disabled, title: remove, "aria-label": remove, onClick: function(event) {
              props.onRemove(task, event);
            } }, h("svg", { width: 14, height: 14, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, "aria-hidden": true }, h("path", { d: "M5 12h14" }))) : null
          );
        }));
      };
    };
  }
});

// packages/addons/tasks/client/timeline/timeline-title.cjs
var require_timeline_title = __commonJS({
  "packages/addons/tasks/client/timeline/timeline-title.cjs"(exports2, module2) {
    "use strict";
    module2.exports = function splitTitle(value) {
      var text = String(value || "").trim(), at = Math.max(text.lastIndexOf("|"), text.lastIndexOf("\uFF5C"));
      return at > 0 && text.slice(at + 1).trim() ? { eyebrow: text.slice(0, at).trim(), title: text.slice(at + 1).trim() } : { eyebrow: "", title: text };
    };
  }
});

// packages/addons/tasks/client/timeline/timeline-members.cjs
var require_timeline_members = __commonJS({
  "packages/addons/tasks/client/timeline/timeline-members.cjs"(exports2, module2) {
    "use strict";
    module2.exports = function timelineMembers(api, task) {
      if (task.timelineId == null || task.timelineId === "") return Promise.resolve([]);
      return api.call("tasks.timeline", { timelineId: String(task.timelineId) }).then(function(r) {
        if (!r || !r.ok) throw new Error(r && r.error || "load failed");
        return Array.isArray(r.result) ? r.result : r.result.records || [];
      });
    };
  }
});

// packages/addons/tasks/client/timeline/task-timeline-modal.cjs
var require_task_timeline_modal = __commonJS({
  "packages/addons/tasks/client/timeline/task-timeline-modal.cjs"(exports2, module2) {
    "use strict";
    module2.exports = function(React, statusInfo) {
      var h = React.createElement, controls = require_timeline_controls()(React);
      var MemberRows = require_timeline_member_rows()(React, statusInfo);
      var splitTitle = require_timeline_title();
      return function TaskTimelineModal(p) {
        var tr = require_timeline_copy()(p.t), lang = p.t && p.t.timeline === "Timeline" ? "en" : "zh";
        var ts = React.useState(p.task), task = ts[0], setTask = ts[1];
        var ms = React.useState([]), members = ms[0], setMembers = ms[1];
        var es = React.useState(""), error = es[0], setError = es[1];
        var bs = React.useState(true), busy = bs[0], setBusy = bs[1];
        var vs = React.useState(""), value = vs[0], setValue = vs[1];
        var ls = React.useState(""), selectedTitle = ls[0], setSelectedTitle = ls[1];
        var ns = React.useState(false), creating = ns[0], setCreating = ns[1];
        var rs = React.useState(0), revision = rs[0], setRevision = rs[1];
        var ds = React.useState(false), expanded = ds[0], setExpanded = ds[1];
        var cs = React.useState(null), removing = cs[0], setRemoving = cs[1];
        var ps = React.useState(1), page = ps[0], setPage = ps[1];
        var ks = React.useState(false), picking = ks[0], setPicking = ks[1];
        var dialog = React.useRef(null), pending = React.useRef(false);
        React.useEffect(function() {
          var previous = typeof document !== "undefined" ? document.activeElement : null;
          if (dialog.current) dialog.current.focus();
          return function() {
            if (previous && previous.isConnected && previous.focus) previous.focus();
          };
        }, []);
        React.useEffect(function() {
          var cancelled = false;
          setBusy(true);
          setError("");
          p.api.call("tasks.get", { id: p.task.id }).then(controls.result).then(function(r) {
            var current = r.task;
            if (cancelled) return;
            setTask(current);
            return require_timeline_members()(p.api, current).then(function(rows) {
              if (!cancelled) {
                setMembers(rows);
                setPage(function(n) {
                  return Math.min(n, Math.max(1, Math.ceil(rows.length / 20)));
                });
                setBusy(false);
              }
            });
          }).catch(function(e) {
            if (!cancelled) {
              setError(String(e.message || e));
              setBusy(false);
            }
          });
          return function() {
            cancelled = true;
          };
        }, [p.api, p.task.id, revision]);
        React.useEffect(function() {
          if (p.refreshKey) setRevision(function(n) {
            return n + 1;
          });
        }, [p.refreshKey]);
        function change(action, args) {
          if (busy || pending.current) return;
          pending.current = true;
          setBusy(true);
          setError("");
          p.api.call(action, args).then(controls.result).then(function() {
            pending.current = false;
            setValue("");
            setSelectedTitle("");
            setRemoving(null);
            setPicking(false);
            setRevision(function(n) {
              return n + 1;
            });
            if (p.onChanged) p.onChanged();
          }).catch(function(e) {
            pending.current = false;
            setError(String(e.message || e));
            setBusy(false);
          });
        }
        function onKeyDown(e) {
          if (e.key === "Escape") {
            if (creating) return;
            e.stopPropagation();
            if (removing) setRemoving(null);
            else p.onClose();
          }
          if (e.key !== "Tab" || !dialog.current) return;
          var dialogs = dialog.current.parentElement.querySelectorAll('[role="dialog"]');
          var activeDialog = creating ? dialogs[dialogs.length - 1] : dialog.current;
          var nodes = Array.from(activeDialog.querySelectorAll('button:not(:disabled),input:not(:disabled),textarea:not(:disabled),[tabindex="0"]')).filter(function(node) {
            return node.getClientRects().length > 0;
          });
          var first = nodes[0], last = nodes[nodes.length - 1];
          if (!first) {
            e.preventDefault();
            dialog.current.focus();
          } else if (e.shiftKey && (document.activeElement === first || document.activeElement === dialog.current)) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
        var title = splitTitle(task.timelineTitle || tr("\u672A\u547D\u540D\u65F6\u95F4\u7EBF"));
        var pages = Math.max(1, Math.ceil(members.length / 20));
        var linked = !!task.timelineId;
        var showPicker = !linked || picking;
        var newButton = h("button", { type: "button", className: "wbt-btn", disabled: busy, onClick: function() {
          setCreating(true);
        } }, tr("\u65B0\u5EFA\u65F6\u95F4\u7EBF"));
        var summaryBlock = h(
          "header",
          { className: "wbt-timeline-summary" },
          title.eyebrow ? h("div", { className: "wbt-timeline-eyebrow" }, title.eyebrow) : null,
          h("h4", null, title.title),
          h("div", { className: "wbt-desc wbt-timeline-desc" + (expanded ? " expanded" : "") }, task.timelineDescription || tr("\u6682\u65E0\u63CF\u8FF0")),
          task.timelineDescription ? h("button", { type: "button", className: "wbt-btn ghost", "aria-expanded": expanded, onClick: function() {
            setExpanded(!expanded);
          } }, tr(expanded ? "\u6536\u8D77\u63CF\u8FF0" : "\u5C55\u5F00\u63CF\u8FF0")) : null
        );
        var membersBlock = h(
          "section",
          { className: "wbt-timeline-member-section", "aria-label": tr("\u6210\u5458") },
          h(
            "div",
            { className: "wbt-timeline-actions" },
            h("strong", null, tr("\u6210\u5458"), " ", members.length),
            h("button", { type: "button", className: "wbt-btn ghost", "aria-expanded": picking, disabled: busy, onClick: function() {
              setPicking(!picking);
            } }, tr(picking ? "\u6536\u8D77\u66F4\u6362" : "\u66F4\u6362\u65F6\u95F4\u7EBF")),
            h("button", { type: "button", className: "wbt-btn ghost", disabled: busy, onClick: function() {
              setRemoving(task);
            } }, tr("\u79FB\u51FA\u5F53\u524D\u4EFB\u52A1")),
            h("button", { type: "button", className: "wbt-btn", disabled: busy, onClick: function() {
              p.onCreateTimeline(task);
            } }, tr("\u6DFB\u52A0\u65B0\u4EFB\u52A1"))
          ),
          removing ? h(
            "div",
            { className: "wbt-timeline-confirm", role: "alert" },
            h("p", null, tr("\u786E\u8BA4\u79FB\u51FA\u4EFB\u52A1\uFF1F"), " ", removing.title, " \xB7 ", tr("\u4EC5\u89E3\u9664\u5173\u8054\uFF0C\u4EFB\u52A1\u4ECD\u4FDD\u7559\u3002")),
            h(
              "div",
              { className: "wbt-timeline-actions" },
              h("button", { type: "button", className: "wbt-btn", disabled: busy, onClick: function() {
                setRemoving(null);
              } }, tr("\u53D6\u6D88")),
              h("button", { type: "button", className: "wbt-btn wbt-act-del", disabled: busy, onClick: function() {
                change("taskTimelines.detach", { taskId: removing.id });
              } }, tr("\u786E\u8BA4\u79FB\u51FA"))
            )
          ) : null,
          h("div", { className: "wbt-timeline-member-scroll" }, members.length ? h(MemberRows, { rows: members.slice((page - 1) * 20, page * 20), lang, disabled: busy, onOpen: p.onOpen, onRemove: setRemoving }) : h("p", { className: "wbt-empty" }, tr("\u6682\u65E0\u53EF\u663E\u793A\u6210\u5458"))),
          h(
            "div",
            { className: "wbt-timeline-pager" },
            h("span", null, tr("\u6309\u53D1\u5E03\u65F6\u95F4\u6B63\u5E8F\u6392\u5217\uFF0C\u70B9\u51FB\u4EFB\u52A1\u6253\u5F00\u9884\u89C8")),
            h("button", { type: "button", className: "wbt-btn", disabled: busy || page <= 1, onClick: function() {
              setPage(page - 1);
            } }, tr("\u4E0A\u4E00\u9875")),
            h("span", null, page + " / " + pages),
            h("button", { type: "button", className: "wbt-btn", disabled: busy || page >= pages, onClick: function() {
              setPage(page + 1);
            } }, tr("\u4E0B\u4E00\u9875"))
          )
        );
        var linkedBody = h(React.Fragment, null, summaryBlock, membersBlock);
        var unlinkedBody = h("div", { className: "wbt-timeline-empty" }, h("strong", null, tr("\u5F53\u524D\u672A\u5173\u8054\u65F6\u95F4\u7EBF")), h("p", null, tr("\u9009\u62E9\u5DF2\u6709\u65F6\u95F4\u7EBF\uFF0C\u6216\u65B0\u5EFA\u4E00\u6761\uFF1B\u5173\u95ED\u5F39\u7A97\u4E0D\u4F1A\u81EA\u52A8\u5173\u8054\u3002")));
        var attachButton = h("button", { type: "button", className: "wbt-btn primary", disabled: busy || !value, title: busy ? tr("\u52A0\u8F7D\u4E2D\u2026") : !value ? tr("\u8BF7\u9009\u62E9\u5DF2\u6709\u65F6\u95F4\u7EBF\uFF1B\u65E0\u5339\u914D\u65F6\u53EF\u65B0\u5EFA") : selectedTitle, onClick: function() {
          change("taskTimelines.attach", { taskId: task.id, timelineId: value });
        } }, tr("\u5173\u8054\u6240\u9009\u65F6\u95F4\u7EBF"));
        return h(
          "div",
          { className: "wbt-modal-mask", onKeyDown },
          h(
            "div",
            { ref: dialog, tabIndex: -1, className: "wbt-modal wide wbt-timeline-modal", role: "dialog", "aria-modal": true, "aria-label": tr("\u4EFB\u52A1\u65F6\u95F4\u7EBF") },
            h("div", { className: "wbt-modal-head" }, h("h3", null, tr("\u4EFB\u52A1\u65F6\u95F4\u7EBF")), h("button", { type: "button", className: "wbt-icon", "aria-label": tr("\u5173\u95ED"), onClick: p.onClose }, "\xD7")),
            h(
              "div",
              { className: "wbt-timeline-modal-body", "aria-busy": busy },
              error ? h("p", { className: "wbt-err", role: "alert" }, error, h("button", { type: "button", className: "wbt-btn", onClick: function() {
                setRevision(revision + 1);
              } }, tr("\u91CD\u8BD5"))) : null,
              busy && !members.length ? h("p", { role: "status" }, tr("\u52A0\u8F7D\u4E2D\u2026")) : null,
              linked ? linkedBody : unlinkedBody,
              showPicker ? h(
                "section",
                { className: "wbt-timeline-pick", "aria-label": tr("\u9009\u62E9\u5DF2\u6709\u65F6\u95F4\u7EBF") },
                h(controls.Picker, { api: p.api, t: p.t, value, title: selectedTitle, onChange: function(id, label) {
                  setValue(id);
                  setSelectedTitle(label || "");
                }, disabled: busy })
              ) : null
            ),
            h(
              "div",
              { className: "wbt-modal-foot wbt-timeline-actions" },
              h("span", { className: "wbt-timeline-selected", role: "status" }, value ? tr("\u5DF2\u9009\u65F6\u95F4\u7EBF") + "\uFF1A" + (selectedTitle || value) : linked ? tr("\u66F4\u6362\u6216\u79FB\u51FA\u65F6\u95F4\u7EBF") : tr("\u5C1A\u672A\u9009\u62E9\u65F6\u95F4\u7EBF")),
              newButton,
              showPicker ? attachButton : null
            )
          ),
          creating ? h(controls.Editor, { api: p.api, t: p.t, onClose: function() {
            setCreating(false);
            if (dialog.current) dialog.current.focus();
          }, onSaved: function(line) {
            setCreating(false);
            setValue(line.timelineId || line.id || line.timelineKey);
            setSelectedTitle(line.title || "");
            if (dialog.current) dialog.current.focus();
          } }) : null
        );
      };
    };
  }
});

// packages/addons/tasks/client/modals/edit-modal.cjs
var require_edit_modal = __commonJS({
  "packages/addons/tasks/client/modals/edit-modal.cjs"(exports2, module2) {
    "use strict";
    var NF = require_number_field();
    module2.exports = function createEditModal(React, statusInfo, stars) {
      var h = React.createElement;
      var difficultyField = require_difficulty_field()(React);
      var WorkspaceSelect = require_workspace_select()(React).WorkspaceSelect;
      var ownership = require_ownership(), fields = require_ownership_fields()(React);
      var DP = require_date_picker();
      function EditModal(props) {
        var t = props.t;
        var task = props.task;
        var done = String(task.status) === "2";
        var canPriority = !done;
        var fs = React.useState({
          tableId: "",
          title: String(task.title || ""),
          description: String(task.description || ""),
          review: String(task.review || ""),
          priority: String(task.priority === null || task.priority === void 0 ? 0 : task.priority),
          difficulty: Number(task.difficulty || 0),
          targetDate: String(task.targetDate || ""),
          workspaceIds: (task.workspaces || []).map(function(w) {
            return String(w.id);
          })
        });
        var form = fs[0], setForm = fs[1];
        var bs = React.useState(false);
        var isBusy = bs[0], setBusy = bs[1];
        var es = React.useState("");
        var err = es[0], setErr = es[1];
        var submission = React.useState({ pending: false })[0];
        function requestClose() {
          if (!submission.pending) props.onClose();
        }
        function onModalKey(e) {
          if (e.key !== "Escape" || e.target && e.target.closest && e.target.closest(".wbt-table-picker")) return;
          e.preventDefault();
          e.stopPropagation();
          requestClose();
        }
        function failed(message) {
          var text = String(message || "update failed");
          if (/TABLE_NOT_FOUND|TARGET_NOT_TABLE|TREE_CORRUPT/.test(text)) set("tableId", "");
          submission.pending = false;
          setBusy(false);
          setErr(text);
        }
        React.useEffect(function() {
          if (form.tableId && !ownership.tables(props.tree).some(function(x) {
            return x.id === form.tableId;
          })) {
            setForm(function(prev) {
              return Object.assign({}, prev, { tableId: "" });
            });
            setErr("\u6240\u9009\u76EE\u6807\u5DF2\u5931\u6548\uFF0C\u5DF2\u6E05\u7A7A\uFF1B\u8BF7\u91CD\u65B0\u9009\u62E9\u7EA0\u6B63\u76EE\u6807\u3002");
          }
        }, [props.tree, form.tableId]);
        function set(k, v) {
          setForm(function(prev) {
            var next = Object.assign({}, prev);
            next[k] = v;
            return next;
          });
        }
        var titleOk = String(form.title).trim().length > 0;
        var priorityCheck = canPriority ? NF.validateNumber(form.priority, { min: String(task.status) === "1" ? 0 : 1, max: 10, integer: true, lang: props.lang }) : { ok: true, value: 0, error: "" };
        var difficultyCheck = NF.validateNumber(form.difficulty, { min: 0, max: 5, step: 0.5, allowEmpty: true, lang: props.lang });
        function submit() {
          if (isBusy || submission.pending) return;
          if (!titleOk) {
            setErr(t.needTitle);
            return;
          }
          if (!priorityCheck.ok) {
            setErr(priorityCheck.error);
            return;
          }
          if (!difficultyCheck.ok) {
            setErr(difficultyCheck.error);
            return;
          }
          var patch = { id: task.id, title: String(form.title).trim(), description: String(form.description || "") };
          if (form.tableId && form.tableId !== String(task.tableId || "")) {
            if (!ownership.tables(props.tree).some(function(x) {
              return x.id === form.tableId;
            })) {
              setErr("\u76EE\u6807\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9");
              return;
            }
            patch.tableId = form.tableId;
          }
          if (canPriority) {
            patch.priority = priorityCheck.value;
            if (String(form.targetDate || "").trim()) patch.targetDate = String(form.targetDate).trim();
          }
          patch.difficulty = difficultyCheck.value || 0;
          patch.workspaceIds = (form.workspaceIds || []).slice();
          if (String(form.review) !== String(task.review || "")) patch.review = String(form.review);
          submission.pending = true;
          setBusy(true);
          setErr("");
          props.api.call("tasks.update", patch).then(function(r) {
            setBusy(false);
            if (r && r.ok) props.onSaved(r.result);
            else failed(r && r.error);
          }).catch(function(e) {
            failed(e && e.message || e);
          });
        }
        var st = statusInfo(task.status);
        return h(
          "div",
          { className: "wbt-modal-mask", onKeyDownCapture: onModalKey, onMouseDown: function(e) {
            if (e.target === e.currentTarget) requestClose();
          } },
          h(
            "div",
            { className: "wbt-modal" },
            h(
              "div",
              { className: "wbt-modal-head" },
              h("h3", null, t.editTitle),
              h("span", { className: "wbt-badge " + st.cls }, props.lang === "en" ? st.en : st.zh),
              h("button", { className: "wbt-icon", disabled: isBusy, onClick: requestClose }, "\xD7")
            ),
            h("div", { className: "wbt-mhint" }, done ? t.editHintDone : t.editHintOpen),
            fields({ edit: true, form, set, tree: props.tree, currentId: task.tableId, current: (ownership.tables(props.tree).find(function(x) {
              return x.id === String(task.tableId);
            }) || {}).path || (Array.isArray(task.pathSegments) ? task.pathSegments.map(function(x) {
              return x.name || x;
            }).join(" / ") : task.tablePath || task.tableName || "\u539F\u4EFB\u52A1\u8868\u5DF2\u4E0D\u53EF\u7528") }),
            h(
              "label",
              { className: "wbt-field" },
              h("span", null, t.titleField + " *"),
              h("input", { className: "wbt-input", value: form.title, autoFocus: true, onChange: function(e) {
                set("title", e.target.value);
              } })
            ),
            h(
              "label",
              { className: "wbt-field" },
              h("span", null, t.desc),
              h("textarea", { className: "wbt-textarea", rows: 4, value: form.description, onChange: function(e) {
                set("description", e.target.value);
              } })
            ),
            h(
              "label",
              { className: "wbt-field" },
              h("span", null, t.review + " \xB7 " + t.reviewHint),
              h("textarea", { className: "wbt-textarea", rows: 3, placeholder: t.reviewPlaceholder, value: form.review, onChange: function(e) {
                set("review", e.target.value);
              } })
            ),
            canPriority ? h(
              "label",
              { className: "wbt-field" },
              h("span", null, t.targetDate),
              h(DP.DatePicker, { React, h, prefix: "wbt", lang: props.lang, label: t.targetDate, value: form.targetDate, onChange: function(next) {
                set("targetDate", next);
              } })
            ) : null,
            canPriority ? h(
              "div",
              { className: "wbt-field" },
              h("span", { className: "wbt-field-label" }, t.priority + "\uFF081\u201310\uFF09"),
              h(NF.NumberField, {
                h,
                lang: props.lang,
                value: form.priority,
                min: 1,
                max: 10,
                integer: true,
                hint: false,
                ariaLabel: t.priority,
                // 键入即写草稿，合法性交给 priorityCheck（保存按钮据此禁用），绝不夹取。
                onDraft: function(raw) {
                  set("priority", raw);
                },
                onCommit: function(next) {
                  set("priority", String(next));
                }
              })
            ) : null,
            difficultyField(t, form.difficulty, function(value) {
              set("difficulty", value);
            }, "wbt-edit-difficulty", props.lang),
            h(WorkspaceSelect, { api: props.api, lang: props.lang, value: form.workspaceIds, onChange: function(ids) {
              set("workspaceIds", ids);
            } }),
            err ? h("div", { className: "wbt-err" }, err) : null,
            h(
              "div",
              { className: "wbt-modal-foot" },
              h("button", { className: "wbt-btn ghost", disabled: isBusy, onClick: requestClose }, t.cancel),
              h("button", { className: "wbt-btn primary", disabled: isBusy || !titleOk || !priorityCheck.ok || !difficultyCheck.ok, onClick: submit }, isBusy ? "\u2026" : t.save)
            )
          )
        );
      }
      return EditModal;
    };
  }
});

// packages/addons/tasks/client/modals/batch-modal.cjs
var require_batch_modal = __commonJS({
  "packages/addons/tasks/client/modals/batch-modal.cjs"(exports2, module2) {
    "use strict";
    module2.exports = function(React, cx, Icon2) {
      var TimelinePicker = require_timeline_controls()(React).Picker;
      var h = React.createElement, Picker = require_table_picker()(React);
      function BatchModal(props) {
        var t = props.t, tr = require_timeline_copy()(props.t);
        var items = props.items || [];
        var mode = props.mode;
        var trigger = React.useRef(typeof document === "undefined" ? null : document.activeElement);
        React.useEffect(function() {
          return function() {
            if (trigger.current) trigger.current.focus();
          };
        }, []);
        var s = React.useState("");
        var value = s[0], setValue = s[1];
        var busy = React.useState(false);
        var isBusy = busy[0], setBusy = busy[1];
        var err = React.useState("");
        var error = err[0], setError = err[1];
        return h(
          "div",
          { className: "wbt-modal-mask", onMouseDown: function(e) {
            if (e.target === e.currentTarget) props.onClose();
          } },
          h(
            "div",
            { className: "wbt-modal batch" },
            h(
              "div",
              { className: "wbt-modal-head" },
              h("h3", null, mode === "timeline" ? t.batchTimeline : t.batchMigrate),
              h("span", { className: "wbt-badge" }, t.batchCount + " " + items.length),
              h("button", { className: "wbt-icon", onClick: props.onClose }, "\xD7")
            ),
            h("div", { className: "wbt-mhint" }, mode === "timeline" ? tr("\u9009\u62E9\u5DF2\u6709\u65F6\u95F4\u7EBF\uFF08\u542B\u7A7A\u7EBF\u548C\u5355\u6210\u5458\u7EBF\uFF09") : t.chooseTable),
            mode === "migrate" ? h(Picker, { tree: props.tree, value, onChange: setValue, onClose: props.onClose }) : h(TimelinePicker, { api: props.api, t, value, onChange: setValue, disabled: isBusy }),
            error ? h("div", { className: "wbt-err" }, error) : null,
            h(
              "div",
              { className: "wbt-modal-foot" },
              h("button", { className: "wbt-btn ghost", onClick: props.onClose }, t.cancel),
              h("button", { className: "wbt-btn primary", disabled: isBusy || !value || mode === "migrate" && !require_ownership().tables(props.tree).some(function(n) {
                return n.id === value;
              }), onClick: function() {
                if (!value) {
                  setError(mode === "timeline" ? t.needBase : t.needTable);
                  return;
                }
                setBusy(true);
                if (mode === "timeline") {
                  props.api.call("tasks.timelineRefactor", { ids: items.map(function(x) {
                    return x.id;
                  }), timelineId: value }).then(function(r) {
                    setBusy(false);
                    if (r && r.ok) props.onDone();
                    else setError(r && r.error || "failed");
                  });
                } else {
                  props.api.call("tasks.migrate", { ids: items.map(function(x) {
                    return x.id;
                  }), tableId: value }).then(function(r) {
                    setBusy(false);
                    if (r && r.ok) props.onDone();
                    else setError(r && r.error || "failed");
                  });
                }
              } }, isBusy ? "\u2026" : t.confirm)
            )
          )
        );
      }
      return BatchModal;
    };
  }
});

// packages/addons/tasks/client/ui/date-filter.cjs
var require_date_filter = __commonJS({
  "packages/addons/tasks/client/ui/date-filter.cjs"(exports2, module2) {
    var React = require("react");
    var h = React.createElement;
    var DP = require_date_picker();
    var NAMES = {
      zh: { publish: "\u53D1\u5E03", done: "\u5B8C\u6210", shutdown: "\u5173\u95ED", target: "\u76EE\u6807" },
      en: { publish: "Publication", done: "Completion", shutdown: "Closure", target: "Target" }
    };
    function DateFilter(props) {
      var en = props.lang === "en";
      var names = en ? NAMES.en : NAMES.zh;
      var name = names[props.kind] || names.publish;
      return h(DP.RangePicker, {
        React,
        h,
        prefix: "wbt",
        lang: props.lang,
        label: name + (en ? " date range" : "\u65F6\u95F4\u8303\u56F4"),
        placeholder: en ? "Choose date range" : "\u9009\u62E9\u65E5\u671F\u8303\u56F4",
        value: props.value || { from: "", to: "" },
        // swapped 必须一并透传：共享控件已经把起止排好序，下游再比较 from>to 永远为假，
        // 只有把「这次是交换来的」带出去，筛选面板才能提示「起始晚于终止，已交换」。
        onChange: function(next) {
          props.onChange({ from: next.from, to: next.to, swapped: next.swapped === true });
        }
      });
    }
    module2.exports = {
      DateFilter,
      normalize: DP.normalizeRange,
      validDate: DP.validDate,
      today: DP.todayISO,
      shift: DP.shiftDate
    };
  }
});

// packages/addons/tasks/client/views/task-filter-model.cjs
var require_task_filter_model = __commonJS({
  "packages/addons/tasks/client/views/task-filter-model.cjs"(exports2, module2) {
    var date = require_date_filter();
    var groups = ["publish", "done", "shutdown", "claimed"];
    var limits = { priority: { min: 0, max: 10, step: 1 }, difficulty: { min: 0, max: 5, step: 0.5 } };
    var STORE = "wbt.taskFilters.v3";
    function bounds(key) {
      return key === "difficulty" ? { min: "0", max: "5" } : key === "priority" ? { min: "0", max: "10" } : { min: "", max: "" };
    }
    function empty() {
      return { statuses: [], priority: bounds("priority"), difficulty: bounds("difficulty"), publish: { from: "", to: "" }, done: { from: "", to: "" }, shutdown: { from: "", to: "" }, claimed: { from: "", to: "" }, target: { from: "", to: "" }, workspaceIds: [], noWorkspace: false };
    }
    function toggleWorkspace(value, id) {
      var next = Object.assign({}, value, { workspaceIds: value.workspaceIds.slice(), noWorkspace: false });
      var index = next.workspaceIds.indexOf(id);
      if (index >= 0) next.workspaceIds.splice(index, 1);
      else next.workspaceIds.push(id);
      return next;
    }
    function toggleNoWorkspace(value) {
      var next = Object.assign({}, value, { noWorkspace: !value.noWorkspace });
      if (next.noWorkspace) next.workspaceIds = [];
      return next;
    }
    function statusFree(value) {
      return !value.statuses.length;
    }
    function fullLimits(key, box) {
      var spec = limits[key];
      return Number(box.min) === spec.min && Number(box.max) === spec.max;
    }
    function hasRange(value) {
      return groups.concat(["target"]).some(function(key) {
        return value[key].from || value[key].to;
      }) || !!(value.priority.min || value.priority.max) && !fullLimits("priority", value.priority) || !!(value.difficulty.min || value.difficulty.max) && !fullLimits("difficulty", value.difficulty) || !!(value.workspaceIds && value.workspaceIds.length) || value.noWorkspace === true;
    }
    function all(value) {
      return statusFree(value) && !hasRange(value);
    }
    var PRESETS = [
      { id: "urgent", statuses: ["0"], priority: { min: "8", max: "10" } },
      { id: "hard", statuses: ["0", "4"], difficulty: { min: "4", max: "5" } },
      { id: "overdue", statuses: ["0", "4"], target: "before" },
      { id: "dueToday", statuses: ["0", "4"], target: "today" },
      { id: "recentDone", statuses: ["2"], done: "week" },
      { id: "claimed", statuses: ["4"] }
    ];
    function presetValue(id) {
      var spec = null;
      PRESETS.forEach(function(item) {
        if (item.id === id) spec = item;
      });
      if (!spec) return null;
      var value = empty(), now = date.today();
      value.statuses = spec.statuses.slice();
      if (spec.priority) value.priority = { min: spec.priority.min, max: spec.priority.max };
      if (spec.difficulty) value.difficulty = { min: spec.difficulty.min, max: spec.difficulty.max };
      if (spec.target === "before") value.target = { from: "", to: date.shift(now, -1) };
      if (spec.target === "today") value.target = { from: now, to: now };
      if (spec.done === "week") value.done = { from: date.shift(now, -6), to: now };
      return value;
    }
    function signature(value) {
      return JSON.stringify({
        statuses: value.statuses.slice().sort(),
        priority: value.priority,
        difficulty: value.difficulty,
        publish: value.publish,
        done: value.done,
        shutdown: value.shutdown,
        claimed: value.claimed,
        target: value.target,
        workspaceIds: value.workspaceIds,
        noWorkspace: value.noWorkspace
      });
    }
    function activePreset(value) {
      var found = "", want = signature(value);
      PRESETS.forEach(function(spec) {
        if (!found && signature(presetValue(spec.id)) === want) found = spec.id;
      });
      return found;
    }
    function includes(value, status) {
      return statusFree(value) || value.statuses.indexOf(status) >= 0;
    }
    function toggle(value, key) {
      var next = Object.assign({}, value, { statuses: value.statuses.slice() });
      if (key === "all") return empty();
      else {
        var index = next.statuses.indexOf(key);
        if (index >= 0) next.statuses.splice(index, 1);
        else next.statuses.push(key);
      }
      if (key === "2" && value.statuses.indexOf("2") >= 0 || !includes(next, "2")) next.done = { from: "", to: "" };
      if (key === "1" && value.statuses.indexOf("1") >= 0 || !includes(next, "1")) next.shutdown = { from: "", to: "" };
      return next;
    }
    function enable(value, key) {
      var status = key === "done" ? "2" : "1";
      return Object.assign({}, value, { statuses: statusFree(value) ? [status] : Array.from(new Set(value.statuses.concat(status))) });
    }
    function range(value, key, input) {
      if (input && (input.from && !date.validDate(input.from) || input.to && !date.validDate(input.to))) return null;
      var normalized = date.normalize(input);
      if (!normalized) return null;
      var next = value;
      if (key !== "publish" && key !== "claimed" && key !== "target" && (normalized.from || normalized.to)) next = enable(value, key);
      next = Object.assign({}, next);
      next[key] = { from: normalized.from, to: normalized.to };
      return { value: next, swapped: normalized.swapped, autoSelected: key !== "publish" && key !== "claimed" && key !== "target" && value.statuses.indexOf(key === "done" ? "2" : "1") < 0 && !!(normalized.from || normalized.to) };
    }
    function parseLimit(key, input) {
      var text = String(input == null ? "" : input).trim(), spec = limits[key];
      if (!text) return "";
      if (!/^\d+(?:\.\d)?$/.test(text)) return null;
      var number = Number(text);
      if (!isFinite(number) || Math.abs(Math.round(number / spec.step) * spec.step - number) > 1e-9) return null;
      if (number < spec.min || number > spec.max) return null;
      return String(Number(number.toFixed(1)));
    }
    function limit(value, key, end, input) {
      var parsed = parseLimit(key, input), box = Object.assign({}, value[key]);
      if (parsed === null) return null;
      box[end] = parsed;
      var swapped = false;
      if (box.min && box.max && Number(box.min) > Number(box.max)) {
        var swap = box.min;
        box.min = box.max;
        box.max = swap;
        swapped = true;
      }
      var next = Object.assign({}, value);
      next[key] = box;
      return { value: next, swapped, clearsMissing: key === "difficulty" && !!(box.min || box.max) };
    }
    function clearDifficulty(value) {
      var next = Object.assign({}, value);
      next.difficulty = bounds("difficulty");
      return next;
    }
    function args(value) {
      var out = { statuses: value.statuses.map(Number) };
      groups.concat(["target"]).forEach(function(key) {
        out[key + "From"] = value[key].from || void 0;
        out[key + "To"] = value[key].to || void 0;
      });
      if (value.priority.min && !fullLimits("priority", value.priority)) out.priorityMin = Number(value.priority.min);
      if (value.priority.max && !fullLimits("priority", value.priority)) out.priorityMax = Number(value.priority.max);
      if (value.difficulty.min && !fullLimits("difficulty", value.difficulty)) out.difficultyMin = Number(value.difficulty.min);
      if (value.difficulty.max && !fullLimits("difficulty", value.difficulty)) out.difficultyMax = Number(value.difficulty.max);
      if (value.noWorkspace) out.noWorkspace = true;
      else if (value.workspaceIds && value.workspaceIds.length) out.workspaceIds = value.workspaceIds.slice();
      return out;
    }
    function readBounds(params, key, target) {
      var min = String(params[key + "Min"] == null ? "" : params[key + "Min"]), max = String(params[key + "Max"] == null ? "" : params[key + "Max"]);
      var result = limit(target, key, "min", min);
      if (!result && min) return null;
      var next = result ? result.value : target;
      result = limit(next, key, "max", max);
      if (!result && max) return null;
      return result ? result.value : next;
    }
    function taskNavigation(params) {
      if (!params || typeof params.taskId !== "string") return null;
      var id = params.taskId.trim();
      return /^[A-Za-z0-9_-]{1,64}$/.test(id) ? id : null;
    }
    function navigation(params) {
      if (!params) return null;
      var value;
      if (params.activityDate && date.validDate(params.activityDate)) {
        var type = groups.indexOf(params.activityType) >= 0 ? params.activityType : "done";
        value = range(empty(), type, { from: params.activityDate, to: params.activityDate }).value;
      } else if (params.filterRoot === true) {
        value = empty();
        groups.forEach(function(key) {
          var result = range(value, key, { from: params[key + "From"] || "", to: params[key + "To"] || "" });
          if (result) value = result.value;
        });
      } else if (params.priorityMin !== void 0 || params.priorityMax !== void 0 || params.difficultyMin !== void 0 || params.difficultyMax !== void 0 || params.targetFrom !== void 0 || params.targetTo !== void 0) {
        value = empty();
      } else if (params.noWorkspace === true || Array.isArray(params.workspaceIds) && params.workspaceIds.length) {
        value = empty();
        if (params.noWorkspace === true) value.noWorkspace = true;
        else value.workspaceIds = params.workspaceIds.map(String).filter(Boolean);
      } else return null;
      var withPriority = readBounds(params, "priority", value);
      var withDifficulty = withPriority ? readBounds(params, "difficulty", withPriority) : null;
      return withDifficulty || value;
    }
    function save(value, missing, params) {
      try {
        if (typeof sessionStorage === "undefined") return;
        sessionStorage.setItem(STORE, JSON.stringify(Object.assign({ missing: missing === true, navigation: JSON.stringify(params || {}) }, value)));
      } catch (e) {
      }
    }
    function load(params) {
      try {
        if (typeof sessionStorage === "undefined") return null;
        var raw = sessionStorage.getItem(STORE);
        if (!raw) return null;
        var parsed = JSON.parse(raw), value = empty();
        if (parsed.navigation !== JSON.stringify(params || {})) return null;
        if (Array.isArray(parsed.statuses)) value.statuses = parsed.statuses.map(String).filter(function(s) {
          return /^[0-4]$/.test(s);
        });
        groups.concat(["target"]).forEach(function(key) {
          var box = parsed[key] || {};
          if (typeof box.from === "string" && date.validDate(box.from)) value[key].from = box.from;
          if (typeof box.to === "string" && date.validDate(box.to)) value[key].to = box.to;
        });
        if (Array.isArray(parsed.workspaceIds)) value.workspaceIds = parsed.workspaceIds.map(String).filter(Boolean);
        value.noWorkspace = parsed.noWorkspace === true;
        ["priority", "difficulty"].forEach(function(key) {
          var box = parsed[key] || {}, min = limit(value, key, "min", box.min), max;
          if (min) {
            value = min.value;
            max = limit(value, key, "max", box.max);
            if (max) value = max.value;
          }
        });
        return { value, missing: parsed.missing === true && !value.difficulty.min && !value.difficulty.max };
      } catch (e) {
        return null;
      }
    }
    module2.exports = {
      groups,
      all,
      empty,
      includes,
      toggle,
      enable,
      range,
      limit,
      limits,
      clearDifficulty,
      args,
      toggleWorkspace,
      toggleNoWorkspace,
      presets: PRESETS.map(function(spec) {
        return spec.id;
      }),
      presetValue,
      activePreset,
      navigation,
      taskNavigation,
      save,
      load
    };
  }
});

// packages/addons/tasks/client/views/task-filter-panel.cjs
var require_task_filter_panel = __commonJS({
  "packages/addons/tasks/client/views/task-filter-panel.cjs"(exports2, module2) {
    var Icon2 = require_icons2().Icon;
    var model = require_task_filter_model();
    var DateFilter = require_date_filter().DateFilter;
    var WorkspaceFilter = require_workspacefilter();
    var NF = require_number_field();
    var disclosure = require_disclosure();
    var disclosureCache = null;
    function folds(React) {
      if (!disclosureCache) disclosureCache = disclosure.createDisclosure(React);
      return disclosureCache;
    }
    module2.exports = function renderFilterPanel(React, p) {
      var h = React.createElement, en = p.lang === "en", value = p.value;
      var D = folds(React);
      var title = en ? "Filters" : "\u7B5B\u9009";
      var labels = en ? { publish: "Publication range", done: "Completion range", shutdown: "Closure range", claimed: "Claim range", target: "Target range" } : { publish: "\u53D1\u5E03\u65F6\u95F4\u8303\u56F4", done: "\u5B8C\u6210\u65F6\u95F4\u8303\u56F4", shutdown: "\u5173\u95ED\u65F6\u95F4\u8303\u56F4", claimed: "\u63A5\u53D6\u65F6\u95F4\u8303\u56F4", target: "\u76EE\u6807\u65E5\u671F\u8303\u56F4" };
      var options = [["all", en ? "All" : "\u5168\u90E8"], ["0", en ? "Opened" : "\u5DF2\u5F00\u542F"], ["2", en ? "Completed" : "\u5DF2\u5B8C\u6210"], ["1", en ? "Closed" : "\u5DF2\u5173\u95ED"], ["3", en ? "Restarted" : "\u5DF2\u91CD\u542F"], ["4", en ? "Claimed" : "\u5DF2\u63A5\u53D6"]];
      var presetNames = module2.exports.presetNames(p.lang);
      var activePreset = model.activePreset(value);
      var unitId = p.id + "-unit";
      var units = en ? { priority: "0\u201310, higher is more urgent", difficulty: "0\u20135 in half steps, higher is harder" } : { priority: "0\u201310\uFF0C\u8D8A\u5927\u8D8A\u7D27\u6025", difficulty: "0\u20135\uFF0C\u534A\u6863\u9012\u589E\uFF0C\u8D8A\u5927\u8D8A\u96BE" };
      function change(next) {
        p.onChange(next);
      }
      function pickPreset(id) {
        p.onHint("");
        if (p.onMissingChange) p.onMissingChange(false);
        change(id === activePreset ? model.empty() : model.presetValue(id));
      }
      function setRange(key, input) {
        var result = model.range(value, key, input);
        if (!result) {
          p.onHint(en ? "Enter a valid date" : "\u8BF7\u8F93\u5165\u6709\u6548\u65E5\u671F");
          return;
        }
        var hints = [];
        if (result.swapped || input.swapped) hints.push(en ? "Start was after end; dates swapped" : "\u8D77\u59CB\u665A\u4E8E\u7EC8\u6B62\uFF0C\u5DF2\u4EA4\u6362");
        if (result.autoSelected) hints.push(en ? "Corresponding status selected automatically" : "\u5DF2\u81EA\u52A8\u52FE\u9009\u5BF9\u5E94\u72B6\u6001");
        p.onHint(hints.join(" \xB7 "));
        change(result.value);
      }
      function setLimit(key, end, next) {
        var text = next === null || next === void 0 ? "" : String(next);
        var result = model.limit(value, key, end, text);
        if (!result) {
          p.onHint(en ? key === "difficulty" ? "Difficulty takes 0.5 steps from 0 to 5" : "Priority takes whole numbers 0\u201310" : key === "difficulty" ? "\u96BE\u5EA6\u4EC5\u63A5\u53D7 0\u20135 \u4E4B\u95F4\u7684\u534A\u6863\u6570\u503C" : "\u4F18\u5148\u7EA7\u4EC5\u63A5\u53D7 0\u201310 \u7684\u6574\u6570");
          return;
        }
        var hints = [];
        if (result.swapped) hints.push(en ? "Start was above end; values swapped" : "\u8D77\u59CB\u5927\u4E8E\u7EC8\u6B62\uFF0C\u5DF2\u4EA4\u6362");
        if (result.clearsMissing && p.difficultyMissing) hints.push(en ? "Cleared \u201Cdifficulty unset only\u201D" : "\u5DF2\u53D6\u6D88\u300C\u4EC5\u672A\u586B\u96BE\u5EA6\u300D");
        p.onHint(hints.join(" \xB7 "));
        if (result.clearsMissing && p.onMissingChange) p.onMissingChange(false);
        change(result.value);
      }
      function limitRow(key, label) {
        var box = value[key], spec = model.limits[key];
        function field(end) {
          var labelText = en ? (end === "min" ? "Minimum " : "Maximum ") + label : (end === "min" ? "\u6700\u4F4E" : "\u6700\u9AD8") + label;
          return h(NF.NumberField, {
            h,
            lang: p.lang,
            value: box[end],
            min: spec.min,
            max: spec.max,
            step: spec.step,
            integer: spec.step === 1,
            allowEmpty: true,
            hint: false,
            className: "wbt-limit-field",
            ariaLabel: labelText,
            placeholder: String(end === "min" ? spec.min : spec.max),
            onCommit: function(next) {
              setLimit(key, end, next);
            }
          });
        }
        function clear() {
          p.onHint("");
          change(Object.assign({}, value, (function() {
            var next = {};
            next[key] = { min: String(spec.min), max: String(spec.max) };
            return next;
          })()));
        }
        return h(
          "div",
          { className: "wbt-limit-row", key },
          h(
            "div",
            { className: "wbt-limit-head" },
            h("strong", null, label),
            h("span", { className: "wbt-limit-unit", id: unitId + "-" + key }, units[key])
          ),
          h(
            "div",
            { className: "wbt-limit-fields", role: "group", "aria-label": label, "aria-describedby": unitId + "-" + key },
            field("min"),
            h("span", { className: "wbt-limit-join", "aria-hidden": true }, en ? "to" : "\u81F3"),
            field("max"),
            h("button", { type: "button", className: "wbt-btn ghost wbt-limit-clear", "aria-label": (en ? "Reset " : "\u91CD\u7F6E") + label, title: (en ? "Reset " : "\u91CD\u7F6E") + label, onClick: clear }, "\xD7")
          )
        );
      }
      return h(
        "aside",
        { className: "wbt-filter-panel" + (p.open ? " expanded" : ""), "aria-label": title },
        h("button", { type: "button", className: "wbt-btn wbt-filter-toggle", "aria-label": title, title, "aria-expanded": p.open, "aria-controls": p.id, onClick: p.onToggle }, h(Icon2, { name: "filter" })),
        h(
          "div",
          { className: "wbt-filter-content", id: p.id },
          h(
            "section",
            { className: "wbt-filter-group wbt-presets", role: "group", "aria-label": en ? "Quick filters" : "\u5FEB\u6377\u7B5B\u9009" },
            h("strong", null, en ? "Quick filters" : "\u5FEB\u6377\u7B5B\u9009"),
            h("div", { className: "wbt-preset-list" }, model.presets.map(function(id) {
              var on = id === activePreset;
              return h("button", { key: id, type: "button", className: "wbt-btn wbt-preset" + (on ? " active" : ""), "aria-pressed": on, "data-preset": id, onClick: function() {
                pickPreset(id);
              } }, presetNames[id]);
            }))
          ),
          h("fieldset", { className: "wbt-filter-group wbt-status-grid" }, h("legend", null, en ? "Status (match any)" : "\u72B6\u6001"), options.map(function(option) {
            var key = option[0], checked = key === "all" ? model.all(value) : value.statuses.indexOf(key) >= 0;
            return h("label", { key, className: "wbt-check" }, h("input", { type: "checkbox", checked, "data-status": key, onChange: function() {
              change(model.toggle(value, key));
              p.onHint("");
            } }), option[1]);
          })),
          p.search,
          // 工作区与标签同为下拉多选；「未关联工作区」收在菜单里，互斥由 model.toggle* 保证。
          p.api ? h("div", { className: "wbt-filter-group wbt-ws-group" }, h(WorkspaceFilter, {
            api: p.api,
            t: p.t,
            Icon: p.Icon,
            ids: value.workspaceIds,
            noWorkspace: value.noWorkspace === true,
            onToggle: function(id) {
              change(model.toggleWorkspace(value, id));
            },
            onToggleNoWorkspace: function() {
              change(model.toggleNoWorkspace(value));
            },
            onClear: function() {
              change(Object.assign({}, value, { workspaceIds: [], noWorkspace: false }));
            }
          })) : p.workspaces || null,
          h("div", { className: "wbt-filter-group" }, p.tags, p.missing),
          h(
            "section",
            { className: "wbt-filter-group wbt-limit-group", role: "group", "aria-label": en ? "Priority and difficulty" : "\u4F18\u5148\u7EA7\u4E0E\u96BE\u5EA6" },
            limitRow("priority", en ? "Priority" : "\u4F18\u5148\u7EA7"),
            limitRow("difficulty", en ? "Difficulty" : "\u96BE\u5EA6")
          ),
          h(
            "section",
            { className: "wbt-filter-group wbt-target-group", "aria-label": labels.target },
            h("strong", null, labels.target),
            h(DateFilter, { lang: p.lang, kind: "target", value: value.target, onChange: function(next) {
              setRange("target", next);
            } })
          ),
          // 发布时间/完成/关闭/接取四组默认折叠：它们很少同时用，全展开会把「状态 + 标签」
          // 挤出首屏（窄屏整屏 sheet 里尤其明显）。已经填过的组保持展开，别把生效条件藏起来。
          model.groups.map(function(key) {
            var filled = !!(value[key] && (value[key].from || value[key].to));
            return h(
              D.Disclosure,
              {
                key,
                className: "wbt-filter-group wbt-filter-fold",
                "data-filter-group": key,
                title: labels[key],
                defaultOpen: filled
              },
              h(DateFilter, { lang: p.lang, kind: key, value: value[key], onChange: function(next) {
                setRange(key, next);
              } })
            );
          }),
          (value.done.from || value.done.to) && (value.shutdown.from || value.shutdown.to) ? h("div", { className: "wbt-mhint", role: "status" }, en ? "Completion and closure ranges require different statuses; their intersection is empty." : "\u5B8C\u6210\u4E0E\u5173\u95ED\u8303\u56F4\u8981\u6C42\u4E0D\u540C\u72B6\u6001\uFF0C\u540C\u65F6\u586B\u5199\u65F6\u4EA4\u96C6\u4E3A\u7A7A\u3002") : null,
          p.hint ? h("div", { className: "wbt-mhint", role: "status" }, p.hint) : null
        )
      );
    };
    module2.exports.presetNames = function(lang) {
      return lang === "en" ? { urgent: "Urgent (P8\u201310)", hard: "Hard (D4\u20135)", overdue: "Overdue", dueToday: "Due today", recentDone: "Done in 7 days", claimed: "Claimed" } : { urgent: "\u7D27\u6025\u4EFB\u52A1 P8\u201310", hard: "\u9AD8\u96BE\u5EA6 D4\u20135", overdue: "\u5DF2\u903E\u671F", dueToday: "\u4ECA\u65E5\u5230\u671F", recentDone: "\u8FD1 7 \u5929\u5B8C\u6210", claimed: "\u5DF2\u63A5\u53D6" };
    };
  }
});

// packages/addons/tasks/client/views/claim-batch.cjs
var require_claim_batch = __commonJS({
  "packages/addons/tasks/client/views/claim-batch.cjs"(exports2, module2) {
    "use strict";
    module2.exports = function claimBatch(api, ids, t) {
      return api.call("tasks.claimBatch", { ids }).then(function(r) {
        var d = r && r.result ? r.result : r;
        if (!d) return { ok: [], message: "claim failed" };
        var ok = (d.claimed || []).map(function(x) {
          return String(x.id);
        });
        var c = d.counts || {};
        var already = Number(c.alreadyClaimed || 0), notClaimable = Number(c.notClaimable || 0);
        var missing = Number(c.notFound || 0) + Number(c.deleted || 0), busy = Number(c.busy || 0);
        if (!already && !notClaimable && !missing && !busy) return { ok, message: t.claimedCount.replace("{n}", String(ok.length)) };
        return { ok, message: t.claimSummary.replace("{ok}", String(ok.length)).replace("{fail}", String(already + notClaimable + missing + busy)).replace("{already}", String(already)).replace("{notClaimable}", String(notClaimable)).replace("{missing}", String(missing)) };
      }).catch(function(e) {
        return { ok: [], message: e && e.message || "claim failed" };
      });
    };
    module2.exports.makeClaimSelected = function makeClaimSelected(d) {
      return function claimSelected() {
        var ids = d.ids();
        if (!ids.length) return;
        module2.exports(d.api, ids, d.t).then(function(r) {
          var done = new Set(r.ok);
          var left = new Set(ids.filter(function(id) {
            return !done.has(String(id));
          }));
          d.setIds(left);
          d.refreshList();
          d.refreshTagNav();
          if (!left.size) d.clear();
          d.say(r.message);
        });
      };
    };
  }
});

// packages/addons/lib/client/query.cjs
var require_query = __commonJS({
  "packages/addons/lib/client/query.cjs"(exports2, module2) {
    "use strict";
    var React = require("react");
    var DEFAULT_STALE_TIME = 0;
    var DEFAULT_THROTTLE = 80;
    var DEFAULT_MAX_ENTRIES = 200;
    function stableStringify(value) {
      var seen = [];
      function walk(node) {
        if (node === void 0) return "undefined";
        if (node === null) return "null";
        var type = typeof node;
        if (type === "function") return "[function]";
        if (type === "number" || type === "boolean") return String(node);
        if (type === "bigint") return node.toString() + "n";
        if (type === "string") return JSON.stringify(node);
        if (type !== "object") return JSON.stringify(String(node));
        if (seen.indexOf(node) >= 0) return "[circular]";
        seen.push(node);
        var out;
        if (Array.isArray(node)) {
          out = "[" + node.map(walk).join(",") + "]";
        } else {
          var keys = Object.keys(node).sort();
          out = "{" + keys.map(function(k) {
            return JSON.stringify(k) + ":" + walk(node[k]);
          }).join(",") + "}";
        }
        seen.pop();
        return out;
      }
      return walk(value);
    }
    function makeKey(domain, action, args) {
      return String(domain || "-") + "::" + String(action || "-") + "::" + stableStringify(args || {});
    }
    function unwrapResult(response, domain, action) {
      if (response && response.ok === false) {
        var message = response.error || response.message || "\u670D\u52A1\u7AEF\u62D2\u7EDD\u4E86\u8FD9\u6B21\u8C03\u7528";
        var err = new Error("\u57DF " + domain + " \u7684 action " + action + " \u8C03\u7528\u5931\u8D25\uFF1A" + message);
        err.payload = response;
        if (response.code !== void 0) err.code = response.code;
        throw err;
      }
      return response && response.result !== void 0 ? response.result : response;
    }
    function matchKeyPattern(pattern, key) {
      if (!pattern) return true;
      var parts = String(pattern).split("*");
      if (parts.length === 1) return key.indexOf(parts[0]) >= 0;
      var rest = key;
      for (var i = 0; i < parts.length; i += 1) {
        var part = parts[i];
        if (!part) continue;
        var at = rest.indexOf(part);
        if (at < 0) return false;
        rest = rest.slice(at + part.length);
      }
      return true;
    }
    function normalizeRules(spec, options) {
      var rules = [].concat(spec && spec.invalidateOn ? spec.invalidateOn : []).concat(options && options.invalidateOn ? options.invalidateOn : []);
      return rules.map(function(rule) {
        if (!rule) return null;
        if (typeof rule === "string") return { event: rule };
        if (!rule.event) return null;
        return rule;
      }).filter(Boolean);
    }
    function createQueryLayer(config) {
      var cfg = config || {};
      var now = cfg.now || function() {
        return Date.now();
      };
      var setTimer = cfg.setTimeout || function(fn, ms) {
        return setTimeout(fn, ms);
      };
      var clearTimer = cfg.clearTimeout || function(id) {
        clearTimeout(id);
      };
      var throttleMs = cfg.throttleMs === void 0 ? DEFAULT_THROTTLE : cfg.throttleMs;
      var staleTime = cfg.staleTime === void 0 ? DEFAULT_STALE_TIME : cfg.staleTime;
      var maxEntries = cfg.maxEntries || DEFAULT_MAX_ENTRIES;
      var entries = /* @__PURE__ */ new Map();
      var eventIndex = /* @__PURE__ */ new Map();
      var pending = /* @__PURE__ */ new Set();
      var timer = null;
      var bound = null;
      var lastConnected = null;
      var stats = { requests: 0, rounds: 0, errors: 0, aborted: 0, releases: 0 };
      function emit(entry) {
        entry.listeners.forEach(function(fn) {
          try {
            fn(entry.snap);
          } catch (e) {
            console.error(e);
          }
        });
      }
      function setState(entry, patch) {
        var next = {};
        for (var k in entry.snap) next[k] = entry.snap[k];
        for (var j in patch) next[j] = patch[j];
        entry.snap = next;
        emit(entry);
      }
      function abortEntry(entry, reason) {
        if (!entry.controller) return;
        try {
          entry.controller.abort(reason || "released");
          stats.aborted += 1;
        } catch (e) {
        }
        entry.controller = null;
        entry.inflight = null;
      }
      function start(entry, force) {
        if (entry.inflight) return entry.inflight;
        var controller = typeof AbortController === "function" ? new AbortController() : null;
        entry.controller = controller;
        var seq = entry.seq + 1;
        entry.seq = seq;
        stats.requests += 1;
        setState(entry, { fetching: true, status: entry.snap.data === void 0 || force === "cold" ? "loading" : entry.snap.status, error: "" });
        var callArgs = [entry.action, entry.args];
        if (controller) callArgs.push({ signal: controller.signal });
        var started;
        try {
          if (!entry.api) throw new Error("\u67E5\u8BE2\u5C42\u672A\u7ED1\u5B9A\u5BBF\u4E3B\u7684 api\uFF0C\u65E0\u6CD5\u8C03\u7528 action " + entry.action);
          started = Promise.resolve(entry.api.call.apply(entry.api, callArgs));
        } catch (e) {
          started = Promise.reject(e);
        }
        var promise = started.then(function(response) {
          return unwrapResult(response, entry.domain, entry.action);
        }).then(function(data) {
          if (entry.seq !== seq) return void 0;
          entry.inflight = null;
          entry.controller = null;
          entry.stale = false;
          setState(entry, { status: "success", data, error: "", fetching: false, updatedAt: now() });
          return data;
        }).catch(function(e) {
          if (entry.seq !== seq) return void 0;
          entry.inflight = null;
          entry.controller = null;
          if (e && (e.name === "AbortError" || controller && controller.signal.aborted)) {
            setState(entry, { fetching: false, status: entry.snap.data === void 0 ? "idle" : "success" });
            return void 0;
          }
          stats.errors += 1;
          setState(entry, { status: "error", error: readableError(e), fetching: false });
          throw e;
        });
        entry.inflight = promise;
        promise.catch(function() {
        });
        return promise;
      }
      function readableError(e) {
        if (!e) return "\u67E5\u8BE2\u5931\u8D25";
        if (typeof e === "string") return e;
        return e.message || e.error || String(e);
      }
      function ensureRules(entry, rules) {
        entry.rules = rules;
        rules.forEach(function(rule) {
          var idxKey = entry.domain + "::" + rule.event;
          var set = eventIndex.get(idxKey);
          if (!set) {
            set = /* @__PURE__ */ new Set();
            eventIndex.set(idxKey, set);
          }
          set.add(entry);
        });
      }
      function rulesMatch(entry, event, data) {
        return entry.rules.some(function(rule) {
          if (rule.event !== event) return false;
          if (typeof rule.match === "function") {
            try {
              return Boolean(rule.match(data, entry.args));
            } catch (e) {
              return false;
            }
          }
          if (rule.keys) {
            var patterns = Array.isArray(rule.keys) ? rule.keys : [rule.keys];
            return patterns.some(function(pattern) {
              return matchKeyPattern(pattern, entry.key);
            });
          }
          return true;
        });
      }
      function evictIfNeeded() {
        if (entries.size <= maxEntries) return;
        var idle = [];
        entries.forEach(function(entry) {
          if (entry.users === 0 && !entry.inflight) idle.push(entry);
        });
        idle.sort(function(a, b) {
          return (a.snap.updatedAt || 0) - (b.snap.updatedAt || 0);
        });
        for (var i = 0; i < idle.length && entries.size > maxEntries; i += 1) drop(idle[i]);
      }
      function drop(entry) {
        entries.delete(entry.key);
        entry.rules.forEach(function(rule) {
          var set = eventIndex.get(entry.domain + "::" + rule.event);
          if (set) {
            set.delete(entry);
            if (!set.size) eventIndex.delete(entry.domain + "::" + rule.event);
          }
        });
      }
      function observe(spec, options) {
        var opts = options || {};
        var domainDefault = spec.domain || bound && bound.api && bound.api.domainId || "-";
        var key = spec.key || makeKey(domainDefault, spec.action, spec.args);
        var entry = entries.get(key);
        if (!entry) {
          entry = {
            key,
            domain: domainDefault,
            action: spec.action,
            args: spec.args || {},
            api: bound && bound.api,
            users: 0,
            listeners: /* @__PURE__ */ new Set(),
            inflight: null,
            controller: null,
            seq: 0,
            stale: true,
            rules: [],
            snap: { status: "idle", data: void 0, error: "", fetching: false, updatedAt: 0 }
          };
          entries.set(key, entry);
          evictIfNeeded();
        } else {
          entry.args = spec.args || entry.args;
          entry.action = spec.action || entry.action;
          entry.domain = domainDefault;
        }
        if (spec.api) entry.api = spec.api;
        ensureRules(entry, normalizeRules(spec, opts));
        if (!entry.api && bound) entry.api = bound.api;
        return {
          key,
          layer: layerApi,
          get snap() {
            return entry.snap;
          },
          get rules() {
            return entry.rules;
          },
          subscribe: function(fn) {
            entry.listeners.add(fn);
            return function() {
              entry.listeners.delete(fn);
            };
          },
          /** 标记还有人在看；首帧立刻取数（有新鲜缓存则直接命中）。 */
          retain: function(force) {
            entry.users += 1;
            if (!entry.api && bound) entry.api = bound.api;
            if (force || entry.stale || entry.snap.status === "idle" || entry.snap.status === "error") return start(entry);
            var ttl = spec.staleTime === void 0 ? opts.staleTime === void 0 ? staleTime : opts.staleTime : spec.staleTime;
            if (ttl <= 0 || now() - (entry.snap.updatedAt || 0) >= ttl) return start(entry);
            return entry.inflight;
          },
          release: function() {
            entry.users = Math.max(0, entry.users - 1);
            stats.releases += 1;
            if (entry.users === 0) abortEntry(entry, "unmounted");
          },
          refetch: function() {
            return start(entry);
          },
          invalidate: function(hard) {
            entry.stale = true;
            if (hard && !entry.inflight) entry.snap = { status: "idle", data: entry.snap.data, error: "", fetching: false, updatedAt: 0 };
            if (entry.users > 0) return start(entry);
            return Promise.resolve();
          },
          abort: function() {
            abortEntry(entry, "manual");
          },
          peek: function() {
            return entry;
          }
        };
      }
      function markStale(key) {
        var entry = entries.get(key);
        if (!entry) return;
        entry.stale = true;
      }
      function handleEvent(payload) {
        if (!payload || !payload.event) return 0;
        var domain = payload.domainId || payload.domain;
        var idxKey = String(domain) + "::" + String(payload.event);
        var set = eventIndex.get(idxKey);
        if (!set || !set.size) return 0;
        var hits = 0;
        set.forEach(function(entry) {
          if (!entries.has(entry.key)) return;
          if (!rulesMatch(entry, payload.event, payload.data)) return;
          pending.add(entry.key);
          hits += 1;
        });
        if (hits) scheduleFlush();
        return hits;
      }
      function scheduleFlush() {
        if (timer) return;
        timer = setTimer(function() {
          timer = null;
          flush();
        }, throttleMs);
      }
      function flush() {
        if (timer) {
          clearTimer(timer);
          timer = null;
        }
        if (!pending.size) return [];
        var keys = Array.from(pending);
        pending.clear();
        stats.rounds += 1;
        keys.forEach(function(key) {
          var entry = entries.get(key);
          if (!entry) return;
          entry.stale = true;
          if (entry.users > 0) start(entry);
        });
        return keys;
      }
      function invalidate(match) {
        var keys = [];
        entries.forEach(function(entry) {
          if (!match || match(entry)) keys.push(entry.key);
        });
        keys.forEach(function(key) {
          pending.add(key);
          markStale(key);
        });
        if (keys.length) scheduleFlush();
        return keys;
      }
      function refetchAll() {
        entries.forEach(function(entry) {
          entry.stale = true;
          if (entry.users > 0) pending.add(entry.key);
        });
        if (pending.size) scheduleFlush();
        return pending.size;
      }
      function onConnected(ok) {
        var was = lastConnected;
        lastConnected = Boolean(ok);
        if (was === false && ok === true) refetchAll();
      }
      var layerApi = {
        observe,
        handleEvent,
        flush,
        invalidate,
        refetchAll,
        setConnected: onConnected,
        stats: function() {
          return { entries: entries.size, inflight: countInflight(), pending: pending.size, requests: stats.requests, rounds: stats.rounds, errors: stats.errors, aborted: stats.aborted };
        },
        keys: function() {
          return Array.from(entries.keys());
        },
        reset: function() {
          entries.forEach(function(entry) {
            abortEntry(entry, "reset");
          });
          entries.clear();
          eventIndex.clear();
          pending.clear();
          if (timer) {
            clearTimer(timer);
            timer = null;
          }
          stats = { requests: 0, rounds: 0, errors: 0, aborted: 0, releases: 0 };
        },
        /** 绑定宿主能力：domain-event 订阅 + 连接状态；重复调用幂等。 */
        bind: function(api) {
          if (!api) return layerApi;
          if (bound && bound.api === api) return layerApi;
          layerApi.unbind();
          var offEvent = typeof api.subscribe === "function" ? api.subscribe(function(payload) {
            handleEvent(payload);
          }) : function() {
          };
          var offConn = typeof api.onConnection === "function" ? api.onConnection(function(ok) {
            onConnected(ok);
          }) : function() {
          };
          if (typeof api.isConnected === "function") lastConnected = Boolean(api.isConnected());
          bound = { api, offEvent: offEvent || function() {
          }, offConn: offConn || function() {
          } };
          return layerApi;
        },
        unbind: function() {
          if (!bound) return;
          try {
            bound.offEvent();
          } catch (e) {
          }
          try {
            bound.offConn();
          } catch (e) {
          }
          bound = null;
        },
        isBound: function() {
          return Boolean(bound);
        }
      };
      function countInflight() {
        var n = 0;
        entries.forEach(function(entry) {
          if (entry.inflight) n += 1;
        });
        return n;
      }
      return layerApi;
    }
    var sharedLayer = null;
    function defaultLayer() {
      if (!sharedLayer) sharedLayer = createQueryLayer();
      return sharedLayer;
    }
    function layerFor(api) {
      var layer = defaultLayer();
      if (api) layer.bind(api);
      return layer;
    }
    function useQuery(ReactImpl, api, spec, options) {
      var React2 = ReactImpl || require("react");
      var opts = options || {};
      var layer = layerFor(api);
      var handle = layer.observe(Object.assign({}, spec, { api }), opts);
      var initial = React2.useState(handle.snap);
      var snap = initial[0];
      var setSnap = initial[1];
      var enabled = opts.enabled === void 0 ? true : Boolean(opts.enabled);
      React2.useEffect(function() {
        var off = handle.subscribe(function(next) {
          setSnap(next);
        });
        setSnap(handle.snap);
        if (enabled) handle.retain();
        return function() {
          off();
          if (enabled) handle.release();
        };
      }, [handle.key, enabled]);
      return {
        key: handle.key,
        status: snap.status,
        // 首帧（还没 retain）也算 loading：页面不会先闪一下空态再变加载中。
        loading: (snap.status === "loading" || snap.status === "idle") && snap.data === void 0,
        fetching: Boolean(snap.fetching),
        data: snap.data,
        error: snap.error || "",
        updatedAt: snap.updatedAt || 0,
        refetch: function() {
          return handle.refetch();
        },
        invalidate: function(hard) {
          return handle.invalidate(hard);
        }
      };
    }
    function useAction(ReactImpl, api, action, options) {
      var React2 = ReactImpl || require("react");
      var opts = options || {};
      var state = React2.useState({ loading: false, error: "", data: null });
      var st = state[0];
      var setSt = state[1];
      var seq = React2.useRef(0);
      var mounted = React2.useRef(true);
      var controller = React2.useRef(null);
      React2.useEffect(function() {
        mounted.current = true;
        return function() {
          mounted.current = false;
          var ctl = controller.current;
          if (ctl && typeof ctl.abort === "function") {
            try {
              ctl.abort("unmounted");
            } catch (e) {
            }
          }
        };
      }, []);
      function run(args) {
        var my = seq.current + 1;
        seq.current = my;
        var ctl = typeof AbortController === "function" ? new AbortController() : null;
        controller.current = ctl;
        setSt({ loading: true, error: "", data: st.data });
        var callArgs = [action, args || {}];
        if (ctl) callArgs.push({ signal: ctl.signal });
        return Promise.resolve().then(function() {
          return api.call.apply(api, callArgs);
        }).then(function(response) {
          return unwrapResult(response, opts.domain || api.domainId || "-", action);
        }).then(function(data) {
          if (seq.current === my && mounted.current) setSt({ loading: false, error: "", data });
          return data;
        }).catch(function(e) {
          if (e && (e.name === "AbortError" || ctl && ctl.signal.aborted)) return void 0;
          var message = e && e.message ? e.message : String(e);
          if (seq.current === my && mounted.current) setSt({ loading: false, error: message, data: st.data });
          throw e;
        });
      }
      return {
        run,
        reset: function() {
          setSt({ loading: false, error: "", data: null });
        },
        loading: st.loading,
        error: st.error,
        data: st.data
      };
    }
    module2.exports = {
      useQuery,
      useAction,
      createQueryLayer,
      defaultLayer,
      makeKey,
      stableStringify,
      unwrapResult,
      matchKeyPattern,
      DEFAULT_STALE_TIME,
      DEFAULT_THROTTLE
    };
  }
});

// packages/addons/tasks/client/views/layouts/tasks-state.cjs
var require_tasks_state = __commonJS({
  "packages/addons/tasks/client/views/layouts/tasks-state.cjs"(exports2, module2) {
    function expandedByDepth(nodes, depth) {
      var out = /* @__PURE__ */ new Set();
      (function walk(list, d) {
        (list || []).forEach(function(n) {
          if (d >= depth || !n.children || !n.children.length) return;
          out.add(String(n.id));
          walk(n.children, d + 1);
        });
      })(nodes, 0);
      return out;
    }
    module2.exports = function useTasksState(ctx) {
      var React = ctx.React;
      var api = ctx.api;
      var cfg = ctx.cfg || {};
      var viewParams = ctx.viewParams;
      var lang = ctx.lang === "en" ? "en" : "zh";
      var compact = ctx.compact === true;
      var t = ctx.t;
      var allTables = ctx.allTables;
      var treeWalk = ctx.treeWalk;
      var cx = ctx.cx;
      var Icon2 = ctx.Icon;
      var TreeNode = ctx.TreeNode;
      var TagFilter = ctx.TagFilter;
      var injectCss = ctx.injectCss;
      var h = React.createElement;
      var filters = require_task_filter_model();
      var renderFilters = require_task_filter_panel();
      var claimBatch = require_claim_batch();
      var SW = require_switch();
      var Query = require_query();
      var activityNavigation = filters.navigation(viewParams);
      var taskNavigation = filters.taskNavigation(viewParams);
      var tableNavigation = !activityNavigation && viewParams && viewParams.tableId;
      var groupNavigation = !activityNavigation && !tableNavigation && viewParams && viewParams.groupId;
      var nodeNavigation = tableNavigation || groupNavigation;
      var cfgSize = Math.floor(Number(cfg["list.pageSize"]));
      if (!(cfgSize > 0)) cfgSize = 12;
      var cfgDepth = Math.floor(Number(cfg["ui.expandDepth"]));
      if (!(cfgDepth >= 0)) cfgDepth = 2;
      var cfgSort = typeof cfg["list.sort"] === "string" ? cfg["list.sort"] : "auto";
      var cfgConfirm = cfg["ui.confirmDelete"] !== false;
      var treeS = React.useState([]);
      var tree = treeS[0], setTree = treeS[1];
      var expS = React.useState(/* @__PURE__ */ new Set());
      var expanded = expS[0], setExpanded = expS[1];
      var expInitRef = React.useRef(false);
      var targetS = React.useState(taskNavigation ? { groupId: "1", tableId: null } : tableNavigation ? { tableId: String(tableNavigation), groupId: viewParams.groupId } : { groupId: groupNavigation ? String(groupNavigation) : "1", tableId: null });
      var target = targetS[0], setTarget = targetS[1];
      var pathS = React.useState([]);
      var currentPath = pathS[0], setCurrentPath = pathS[1];
      var storedFilters = taskNavigation ? null : filters.load(viewParams);
      var initialMissing = taskNavigation ? false : storedFilters ? storedFilters.missing : !activityNavigation && !nodeNavigation && !!(viewParams && viewParams.difficultyMissing === true);
      var missingS = React.useState(initialMissing);
      var difficultyMissing = missingS[0], setDifficultyMissing = missingS[1];
      var defaultPreset = filters.presetValue(cfg["ui.defaultPreset"]);
      var filterState = React.useState(taskNavigation ? filters.empty() : storedFilters && storedFilters.value || activityNavigation || defaultPreset || filters.empty());
      var filterValue = filterState[0], setFilterValue = filterState[1];
      React.useEffect(function() {
        filters.save(filterValue, difficultyMissing, viewParams);
      }, [filterValue, difficultyMissing, JSON.stringify(viewParams || {})]);
      var panelState = React.useState(false), panelOpen = panelState[0], setPanelOpen = panelState[1];
      var hintState = React.useState(""), filterHint = hintState[0], setFilterHint = hintState[1];
      var panelId = React.useId();
      var searchS = React.useState(taskNavigation || "");
      var searchDraft = searchS[0], setSearchDraft = searchS[1];
      var tqS = React.useState("");
      var treeQuery = tqS[0], setTreeQuery = tqS[1];
      var titleS = React.useState(taskNavigation || "");
      var titleKey = titleS[0], setTitleKey = titleS[1];
      var tagReloadS = React.useState(0);
      var tagReload = tagReloadS[0], setTagReload = tagReloadS[1];
      var filterTagIdsS = React.useState([]);
      var filterTagIds = filterTagIdsS[0], setFilterTagIds = filterTagIdsS[1];
      var pageS = React.useState(1);
      var pageNumber = pageS[0], setPageNumber = pageS[1];
      var sizeS = React.useState(cfgSize);
      var pageSize = sizeS[0], setPageSize = sizeS[1];
      var listQ = Query.useQuery(React, api, {
        action: "tasks.list",
        args: Object.assign({
          titleKey,
          tableId: target.tableId,
          groupId: target.tableId ? null : target.groupId,
          pageNumber,
          pageSize,
          tagIds: filterTagIds,
          difficultyMissing,
          sort: nodeNavigation || cfgSort === "auto" ? void 0 : cfgSort
        }, filters.args(filterValue)),
        invalidateOn: [{ event: "tasks-changed" }, { event: "task-workspaces-changed" }]
      });
      var data = listQ.data || { records: [], total: 0, current: 1, size: 0, pageable: false };
      var loading = listQ.loading;
      var treeErrorS = React.useState("");
      var error = listQ.error || treeErrorS[0];
      var setError = treeErrorS[1];
      var refreshList = function() {
        return listQ.refetch();
      };
      var drawerS = React.useState(false);
      var drawer = drawerS[0], setDrawer = drawerS[1];
      var managerS = React.useState(false);
      var manager = managerS[0], setManager = managerS[1];
      var selModeS = React.useState(false);
      var selectionMode = selModeS[0], setSelectionMode = selModeS[1];
      var selS = React.useState(/* @__PURE__ */ new Set());
      var selectedIds = selS[0], setSelectedIds = selS[1];
      var selItemsS = React.useState([]);
      var selectedItems = selItemsS[0], setSelectedItems = selItemsS[1];
      var selOpenS = React.useState(false);
      var selectedOpen = selOpenS[0], setSelectedOpen = selOpenS[1];
      var batchS = React.useState(null);
      var batchMode = batchS[0], setBatchMode = batchS[1];
      var createS = React.useState(null);
      var createState = createS[0], setCreateState = createS[1];
      var timelineS = React.useState(null);
      var timelineTask = timelineS[0], setTimelineTask = timelineS[1];
      var doneS = React.useState(null);
      var doneTask = doneS[0], setDoneTask = doneS[1];
      var editTaskS = React.useState(null);
      var editTask = editTaskS[0], setEditTask = editTaskS[1];
      var timelinePreviewS = React.useState(null);
      var timelinePreview = timelinePreviewS[0], setTimelinePreview = timelinePreviewS[1];
      var timelineTrigger = React.useRef(null);
      var timelineReloadS = React.useState(0);
      var timelineReload = timelineReloadS[0], setTimelineReload = timelineReloadS[1];
      var editS = React.useState(null);
      var edit = editS[0], setEdit = editS[1];
      var nodeModalS = React.useState(null);
      var nodeModal = nodeModalS[0], setNodeModal = nodeModalS[1];
      var editNameS = React.useState("");
      var editName = editNameS[0], setEditName = editNameS[1];
      var dragS = React.useState(null);
      var dragId = dragS[0], setDragId = dragS[1];
      var dropS = React.useState(null);
      var dropId = dropS[0], setDropId = dropS[1];
      var toastS = React.useState("");
      var toast = toastS[0], setToast = toastS[1];
      var refreshRef = React.useRef({}), initialNavigation = React.useRef(true);
      React.useEffect(function() {
        if (initialNavigation.current) {
          initialNavigation.current = false;
          if (storedFilters || taskNavigation) return;
        }
        if (taskNavigation) {
          setSearchDraft(taskNavigation);
          setTitleKey(taskNavigation);
          setFilterValue(filters.empty());
          setTarget({ groupId: "1", tableId: null });
          setDifficultyMissing(false);
          setFilterHint("");
          setFilterTagIds([]);
          setPageNumber(1);
          setSelectedIds(/* @__PURE__ */ new Set());
          setSelectionMode(false);
          return;
        }
        if (!activityNavigation && !nodeNavigation) return;
        setFilterValue(activityNavigation || defaultPreset || filters.empty());
        setTarget(tableNavigation ? { tableId: String(tableNavigation), groupId: viewParams.groupId } : { groupId: groupNavigation ? String(groupNavigation) : "1", tableId: null });
        setDifficultyMissing(false);
        setFilterHint("");
        setSearchDraft("");
        setTitleKey("");
        setFilterTagIds([]);
        setPageNumber(1);
        setSelectedIds(/* @__PURE__ */ new Set());
        setSelectionMode(false);
      }, [JSON.stringify(viewParams || {})]);
      function say(msg) {
        setToast(String(msg || ""));
      }
      React.useEffect(function() {
        if (!toast) return;
        var id = setTimeout(function() {
          setToast("");
        }, 3200);
        return function() {
          clearTimeout(id);
        };
      }, [toast]);
      var treeSearchRef = React.useRef(null);
      React.useEffect(function() {
        if (!drawer) return;
        var id = setTimeout(function() {
          if (treeSearchRef.current) treeSearchRef.current.focus();
        }, 40);
        function onKey(e) {
          if (e.key === "Escape") setDrawer(false);
        }
        window.addEventListener("keydown", onKey);
        return function() {
          clearTimeout(id);
          window.removeEventListener("keydown", onKey);
        };
      }, [drawer]);
      var refreshTree = React.useCallback(function() {
        return api.call("taskNodes.tree").then(function(r) {
          if (r && r.ok) {
            var nodes = Array.isArray(r.result) ? r.result : [];
            setTree(nodes);
            if (!expInitRef.current) {
              let reveal2 = function(list, parents) {
                (list || []).forEach(function(n) {
                  if (String(n.id) === String(nodeNavigation)) parents.forEach(function(id) {
                    open.add(id);
                  });
                  reveal2(n.children, parents.concat(String(n.id)));
                });
              };
              var reveal = reveal2;
              expInitRef.current = true;
              var open = expandedByDepth(nodes, cfgDepth);
              if (nodeNavigation) reveal2(nodes, []);
              setExpanded(open);
            }
          } else setError(r && r.error || "tree load failed");
        }).catch(function(e) {
          setError(String(e && e.message || e));
        });
      }, [api]);
      var refreshTagNav = React.useCallback(function() {
        setTagReload(function(n) {
          return n + 1;
        });
      }, []);
      var refreshPath = React.useCallback(function(id) {
        if (!id) {
          setCurrentPath([]);
          return Promise.resolve();
        }
        return api.call("taskNodes.path", { id }).then(function(r) {
          if (r && r.ok) setCurrentPath(Array.isArray(r.result) ? r.result : []);
        }).catch(function() {
        });
      }, [api]);
      refreshRef.current = { tree: refreshTree, list: refreshList, path: refreshPath, tags: refreshTagNav };
      React.useEffect(function() {
        injectCss();
        refreshTree();
        refreshTagNav();
        refreshPath("1");
      }, [refreshTree, refreshTagNav, refreshPath]);
      React.useEffect(function() {
        var off = api.subscribe(function(p) {
          if (!p) return;
          if (p.event === "tasks-changed") refreshRef.current.tags();
          if (p.event === "task-nodes-changed") {
            refreshRef.current.tree();
            refreshRef.current.path(target.tableId || target.groupId);
          }
        });
        return off;
      }, [api, target.tableId, target.groupId]);
      React.useEffect(function() {
        refreshPath(target.tableId || target.groupId);
      }, [target.tableId, target.groupId, refreshPath]);
      function update(task, patch) {
        var args = Object.assign({ id: task.id }, patch);
        api.call("tasks.update", args).then(function(r) {
          if (r && r.ok) refreshList();
          else say(r && r.error || "update failed");
        });
      }
      function pickNode(node) {
        if (String(node.type) === "1") setTarget({ groupId: String(node.parent || node.parentId || ""), tableId: String(node.id) });
        else setTarget({ groupId: String(node.id), tableId: null });
        setPageNumber(1);
        setDrawer(false);
      }
      function pickPath(p, i, path) {
        if (String(p.type) === "1") {
          var parent = i > 0 ? path[i - 1] : null;
          setTarget({ groupId: parent ? String(parent.id) : "", tableId: String(p.id) });
        } else {
          setTarget({ groupId: String(p.id), tableId: null });
        }
        setPageNumber(1);
      }
      function toggleExpanded(id) {
        var next = new Set(expanded);
        if (next.has(String(id))) next.delete(String(id));
        else next.add(String(id));
        setExpanded(next);
      }
      function expandIds(ids) {
        if (!ids || !ids.length) return;
        var next = new Set(expanded);
        var changed = false;
        ids.forEach(function(id) {
          var key = String(id);
          if (next.has(key)) return;
          next.add(key);
          changed = true;
        });
        if (changed) setExpanded(next);
      }
      function addNode(parentId, type) {
        setNodeModal({ parentId, type, node: null });
      }
      function nodeSaved(op) {
        var cur = nodeModal;
        setNodeModal(null);
        if (cur && cur.parentId) {
          var next = new Set(expanded);
          next.add(String(cur.parentId));
          setExpanded(next);
        }
        refreshTree();
        say(op === "create" ? t.created : t.saved);
      }
      function renameNode(id, name) {
        if (!edit || String(edit.id) !== String(id)) return;
        var v = String(name || "").trim();
        if (!v || v === String(edit.name || "")) {
          setEdit(null);
          return;
        }
        api.call("taskNodes.rename", { id, name: v }).then(function(r) {
          setEdit(null);
          if (r && r.ok) {
            refreshTree();
            say(t.saved);
          } else say(r && r.error || "rename failed");
        });
      }
      function deleteTask(task) {
        if (cfgConfirm && !window.confirm(t.deleteTaskConfirm)) return;
        api.call("tasks.delete", { id: task.id }).then(function(r) {
          if (r && r.ok) {
            refreshList();
            refreshTagNav();
            say(t.deleted);
          } else say(r && r.error || "delete failed");
        });
      }
      function openTimelinePreview(member, event) {
        timelineTrigger.current = event && event.currentTarget || timelineTrigger.current;
        api.call("tasks.get", { id: member.id }).then(function(r) {
          if (r && r.ok && r.result && r.result.task) return r.result.task;
          return member;
        }).catch(function() {
          return member;
        }).then(function(task) {
          if (task) setTimelinePreview(task);
        });
      }
      function closeTimelinePreview() {
        setTimelinePreview(null);
        var trigger = timelineTrigger.current;
        timelineTrigger.current = null;
        if (trigger && trigger.isConnected) trigger.focus({ preventScroll: true });
      }
      function bumpTimeline() {
        setTimelineReload(function(n) {
          return n + 1;
        });
      }
      function deletePreviewTask(task) {
        if (cfgConfirm && !window.confirm(t.deleteTaskConfirm)) return;
        api.call("tasks.delete", { id: task.id }).then(function(r) {
          if (r && r.ok) {
            closeTimelinePreview();
            refreshList();
            refreshTagNav();
            bumpTimeline();
            say(t.deleted);
          } else say(r && r.error || "delete failed");
        });
      }
      function batchDelete() {
        var ids = Array.from(selectedIds);
        if (!ids.length) return;
        if (cfgConfirm && !window.confirm(t.batchDeleteConfirm.replace("{n}", String(ids.length)))) return;
        var ok = 0, fail = 0;
        Promise.all(ids.map(function(id) {
          return api.call("tasks.delete", { id }).then(function(r) {
            if (r && r.ok) ok++;
            else fail++;
            return r;
          }).catch(function() {
            fail++;
            return null;
          });
        })).then(function() {
          clearSelection();
          refreshList();
          refreshTagNav();
          say(fail ? t.deleted + " " + ok + " \xB7 " + t.deletePartial + " " + fail : t.deleted + " " + ok);
        });
      }
      var claimSelected = claimBatch.makeClaimSelected({
        api,
        t,
        ids: function() {
          return Array.from(selectedIds);
        },
        setIds: setSelectedIds,
        clear: clearSelection,
        say,
        refreshList,
        refreshTagNav
      });
      function deleteNode(node) {
        if (cfgConfirm && !window.confirm(t.deleteConfirm)) return;
        api.call("taskNodes.delete", { id: node.id }).then(function(r) {
          if (r && r.ok) {
            refreshTree();
            setTarget({ groupId: "1", tableId: null });
            setPageNumber(1);
            say(t.deleted);
          } else say(r && r.error || "delete failed");
        });
      }
      function moveNode(sourceId, targetId, moveType) {
        setDropId(null);
        setDragId(null);
        api.call("taskNodes.move", { sourceId, targetId, moveType }).then(function(r) {
          if (r && r.ok) {
            if (String(moveType) === "0") {
              var next = new Set(expanded);
              next.add(String(targetId));
              setExpanded(next);
            }
            refreshTree();
            say(t.updated);
          } else say(r && r.error || "move failed");
        });
      }
      function toggleTagId(id) {
        var next = filterTagIds.slice();
        var idx = next.indexOf(String(id));
        if (idx >= 0) next.splice(idx, 1);
        else next.push(String(id));
        setFilterTagIds(next);
        setPageNumber(1);
      }
      function toggleSelect(id) {
        var next = new Set(selectedIds);
        if (next.has(String(id))) next.delete(String(id));
        else next.add(String(id));
        setSelectedIds(next);
      }
      function openSelected() {
        var ids = Array.from(selectedIds);
        if (!ids.length) {
          say("\u8BF7\u5148\u52FE\u9009\u4EFB\u52A1");
          return;
        }
        api.call("tasks.selected", { ids }).then(function(r) {
          if (r && r.ok) {
            setSelectedItems(Array.isArray(r.result) ? r.result : []);
            setSelectedOpen(true);
          } else say(r && r.error || "load failed");
        });
      }
      function clearSelection() {
        setSelectedIds(/* @__PURE__ */ new Set());
        setSelectedItems([]);
        setSelectedOpen(false);
        setBatchMode(null);
      }
      function batchDone() {
        setBatchMode(null);
        setSelectedOpen(false);
        clearSelection();
        refreshList();
        say(t.updated);
      }
      var tables = allTables(tree);
      var pageable = true;
      var totalPages = pageable && data.total ? Math.ceil(data.total / pageSize) : 1;
      var treeProps = {
        t,
        expanded,
        selectedTable: target.tableId,
        selectedGroup: target.groupId,
        manager,
        dragId,
        dropId,
        edit,
        editName,
        onToggle: toggleExpanded,
        onSelect: pickNode,
        onAdd: addNode,
        onEdit: function(node) {
          setNodeModal({ parentId: node.parent || node.parentId, type: node.type, node });
        },
        onEditName: setEditName,
        onCancelEdit: function() {
          setEdit(null);
        },
        onRename: renameNode,
        onDelete: deleteNode,
        onDragStart: function(id) {
          setDragId(String(id));
        },
        onDragOver: function(id) {
          setDropId(String(id));
        },
        onMove: moveNode
      };
      function flatTreeRow(item) {
        var node = item.node;
        var isTable = String(node.type) === "1";
        var selected = String(target.tableId || "") === String(node.id) || !target.tableId && String(target.groupId || "") === String(node.id);
        return h(
          "div",
          {
            key: node.id,
            className: cx("wbt-tree-row", selected && "sel"),
            style: { paddingLeft: 3 + item.depth * 15 + "px" }
          },
          h("span", { className: "wbt-tw void" }),
          h("span", { className: "wbt-ti" }, h(Icon2, { name: isTable ? "table" : "folder", size: 13 })),
          h(
            "div",
            { className: "wbt-tn", onClick: function() {
              pickNode(node);
            }, title: node.description ? node.name + "\n" + node.description : node.name },
            h("span", { className: "nm" }, node.name),
            node.description ? h("span", { className: "wbt-tdesc" }, String(node.description).replace(/\s+/g, " ")) : null,
            !isTable && node.children && node.children.length ? h("span", { className: "wbt-tcnt" }, node.children.length) : null
          )
        );
      }
      var flatNodes = treeWalk(tree);
      var rootId = tree.length ? String(tree[0].id) : "";
      var nodeById = {};
      flatNodes.forEach(function(x) {
        nodeById[String(x.node.id)] = x.node;
      });
      var curNode = nodeById[String(target.tableId || target.groupId || "")] || null;
      var footGroupId = curNode ? String(curNode.type) === "1" ? String(curNode.parent || curNode.parentId || rootId) : String(curNode.id) : rootId;
      var groupCount = 0;
      var tableCount = 0;
      flatNodes.forEach(function(x) {
        if (String(x.node.type) === "1") tableCount++;
        else groupCount++;
      });
      var tq = treeQuery.trim().toLowerCase();
      var treeHits = tq ? flatNodes.filter(function(x) {
        return String(x.node.name || "").toLowerCase().indexOf(tq) >= 0;
      }) : [];
      var treeBody = !tree.length ? h("div", { className: "wbt-empty" }, t.emptyTree) : tq ? treeHits.length ? treeHits.map(flatTreeRow) : h("div", { className: "wbt-empty" }, t.treeNoMatch) : tree.map(function(n) {
        return h(TreeNode, Object.assign({}, treeProps, { key: n.id, node: n, depth: 0 }));
      });
      var curDesc = curNode ? String(curNode.description || "") : "";
      var filterPanel = renderFilters(React, {
        lang,
        value: filterValue,
        open: panelOpen,
        id: panelId,
        hint: filterHint,
        onHint: setFilterHint,
        onToggle: function() {
          setPanelOpen(!panelOpen);
        },
        onChange: function(next) {
          setFilterValue(next);
          setPageNumber(1);
        },
        difficultyMissing,
        onMissingChange: function(next) {
          setDifficultyMissing(next);
          setPageNumber(1);
        },
        search: h(
          "form",
          { className: "wbt-filter-search", onSubmit: function(e) {
            e.preventDefault();
            setTitleKey(searchDraft);
            setPageNumber(1);
          } },
          h("input", { className: "wbt-input", placeholder: t.search, "aria-label": t.search, value: searchDraft, onChange: function(e) {
            setSearchDraft(e.target.value);
          } }),
          h("button", { type: "submit", className: "wbt-btn ghost", "aria-label": t.search }, h(Icon2, { name: "search", size: 14 }))
        ),
        tags: h(TagFilter, {
          api,
          t,
          Icon: Icon2,
          ids: filterTagIds,
          reloadKey: tagReload,
          onChange: function(next) {
            setFilterTagIds(next);
            setPageNumber(1);
          }
        }),
        // 与难度区间互斥：两者同时生效必然是空集，勾选「仅未填难度」时清掉难度区间。
        api,
        t,
        Icon: Icon2,
        missing: h(SW.Switch, {
          h,
          checked: !!difficultyMissing,
          label: t.difficultyMissing,
          onChange: function(next) {
            setDifficultyMissing(next);
            if (next) setFilterValue(filters.clearDifficulty(filterValue));
            setPageNumber(1);
          }
        })
      });
      return {
        t,
        api,
        lang,
        cfg,
        cfgConfirm,
        compact,
        tree,
        expanded,
        target,
        currentPath,
        difficultyMissing,
        filterValue,
        panelOpen,
        filterHint,
        panelId,
        searchDraft,
        treeQuery,
        titleKey,
        tagReload,
        filterTagIds,
        pageNumber,
        pageSize,
        data,
        loading,
        error,
        drawer,
        manager,
        selectionMode,
        selectedIds,
        selectedItems,
        selectedOpen,
        batchMode,
        createState,
        timelineTask,
        doneTask,
        editTask,
        timelinePreview,
        timelineReload,
        edit,
        nodeModal,
        editName,
        dragId,
        dropId,
        toast,
        treeSearchRef,
        refreshRef,
        refreshTree,
        refreshTagNav,
        refreshPath,
        update,
        pickNode,
        pickPath,
        toggleExpanded,
        expandIds,
        addNode,
        nodeSaved,
        renameNode,
        deleteTask,
        openTimelinePreview,
        closeTimelinePreview,
        bumpTimeline,
        deletePreviewTask,
        batchDelete,
        claimSelected,
        deleteNode,
        moveNode,
        toggleTagId,
        toggleSelect,
        openSelected,
        clearSelection,
        batchDone,
        say,
        refreshList,
        setTarget,
        setTree,
        setExpanded,
        setCurrentPath,
        setDifficultyMissing,
        setFilterValue,
        setPanelOpen,
        setFilterHint,
        setFilterTagIds,
        setPageNumber,
        setPageSize,
        setSearchDraft,
        setTreeQuery,
        setTitleKey,
        setTagReload,
        setError,
        setDrawer,
        setManager,
        setSelectionMode,
        setSelectedIds,
        setSelectedItems,
        setSelectedOpen,
        setBatchMode,
        setCreateState,
        setTimelineTask,
        setDoneTask,
        setEditTask,
        setTimelinePreview,
        setTimelineReload,
        setEdit,
        setNodeModal,
        setEditName,
        setDragId,
        setDropId,
        setToast,
        tables,
        pageable,
        totalPages,
        treeProps,
        treeBody,
        curDesc,
        groupCount,
        tableCount,
        footGroupId,
        filterPanel,
        flatTreeRow,
        treeHits
      };
    };
  }
});

// packages/addons/tasks/client/views/selection-bar.cjs
var require_selection_bar = __commonJS({
  "packages/addons/tasks/client/views/selection-bar.cjs"(exports2, module2) {
    "use strict";
    module2.exports = function renderSelectionBar(h, Icon2, p) {
      var t = p.t;
      return h(
        "div",
        { className: "wbt-selbar" },
        h("b", null, t.selected + " " + p.count),
        h("button", { className: "wbt-btn", onClick: p.openSelected }, t.selectedTasks),
        h("button", { className: "wbt-btn", onClick: p.batchTimeline }, t.batchTimeline),
        h("button", { className: "wbt-btn", onClick: p.batchMigrate }, t.batchMigrate),
        h("button", { className: "wbt-btn", onClick: p.claimSelected }, t.claimSelected),
        h("button", { className: "wbt-btn wbt-act-del", onClick: p.batchDelete }, h(Icon2, { name: "trash", size: 13 }), t.batchDelete),
        h("button", { className: "wbt-btn ghost", onClick: p.clear }, t.clear)
      );
    };
  }
});

// packages/addons/tasks/client/modals/task-preview.cjs
var require_task_preview = __commonJS({
  "packages/addons/tasks/client/modals/task-preview.cjs"(exports2, module2) {
    "use strict";
    var createOverlay = require_overlay();
    module2.exports = function createTaskPreview(React, TaskItem) {
      var h = React.createElement;
      var Overlay = createOverlay({
        maskClass: "wbt-modal-mask",
        dialogClass: "wbt-modal wide wbt-preview",
        ariaLabelledByOf: function() {
          return "wbt-preview-title";
        },
        // 关闭按钮自己带 autoFocus，外壳不要抢首焦点。
        autoFocusDialog: false
      });
      function TaskPreview(props) {
        var t = props.t, task = props.task;
        return h(
          Overlay,
          { onClose: props.onClose, autoFocus: false },
          h(
            "div",
            { className: "wbt-modal-head wbt-preview-head" },
            h("h3", { id: "wbt-preview-title" }, String(task.title || "").trim() || t.previewUntitled),
            h("button", { type: "button", className: "wbt-icon", title: t.close, "aria-label": t.close, autoFocus: true, onClick: props.onClose }, "\xD7")
          ),
          h("div", { className: "wbt-preview-body" }, h(TaskItem, props.cardProps))
        );
      }
      return TaskPreview;
    };
  }
});

// packages/addons/tasks/client/views/layouts/tasks-overlays.cjs
var require_tasks_overlays = __commonJS({
  "packages/addons/tasks/client/views/layouts/tasks-overlays.cjs"(exports2, module2) {
    module2.exports = function createOverlays(deps) {
      var React = deps.React;
      var h = React.createElement;
      var TaskItem = deps.TaskItem;
      var CreateModal = deps.CreateModal;
      var TimelineModal = deps.TimelineModal;
      var NodeModal = deps.NodeModal;
      var EditModal = deps.EditModal;
      var DoneModal = deps.DoneModal;
      var BatchModal = deps.BatchModal;
      var TaskPreview = require_task_preview()(React, TaskItem);
      var ownership = require_ownership();
      return function renderOverlays(m) {
        var t = m.t;
        var sheet = m.compact === true;
        var api = m.api;
        var lang = m.lang;
        return h("div", { className: "wbt-overlays", style: { display: "contents" } }, [
          m.createState ? h(CreateModal, {
            sheet,
            key: (m.createState.source || "0") + "-" + (m.createState.originTask && m.createState.originTask.id || ""),
            t,
            api,
            tree: m.tree,
            source: m.createState.source,
            originTask: m.createState.originTask,
            defaultTableId: m.createState.defaultTableId,
            defaults: {
              priority: m.cfg["form.defaultPriority"],
              difficulty: m.cfg["form.defaultDifficulty"],
              targetOffset: m.cfg["form.defaultTargetOffset"]
            },
            onClose: function() {
              m.setCreateState(null);
            },
            onCreated: function(result) {
              m.setCreateState(null);
              m.refreshList();
              m.refreshTree();
              m.bumpTimeline();
              m.say(ownership.receipt(result));
            }
          }) : null,
          m.timelineTask ? h(TimelineModal, {
            sheet,
            key: m.timelineTask.id,
            t,
            api,
            task: m.timelineTask,
            onChanged: m.refreshList,
            refreshKey: m.timelineReload,
            onClose: function() {
              m.setTimelineTask(null);
              m.setTimelinePreview(null);
            },
            // 成员行只开只读预览；预览里的「编辑」才进编辑面板。
            onOpen: m.openTimelinePreview,
            onCreateTimeline: function(originTask) {
              m.setTimelineTask(null);
              m.setTimelinePreview(null);
              m.setCreateState({ source: "1", originTask, defaultTableId: originTask.tableId });
            }
          }) : null,
          m.timelineTask && m.timelinePreview ? h(TaskPreview, {
            key: "preview-" + m.timelinePreview.id,
            t,
            task: m.timelinePreview,
            onClose: m.closeTimelinePreview,
            cardProps: {
              task: m.timelinePreview,
              t,
              lang,
              keyword: "",
              bodyMode: m.cfg["ui.bodyMode"],
              update: function(task, patch) {
                api.call("tasks.update", Object.assign({ id: task.id }, patch)).then(function(r) {
                  if (!r || !r.ok) {
                    m.say(r && r.error || "update failed");
                    return;
                  }
                  return api.call("tasks.get", { id: task.id }).then(function(next) {
                    if (next && next.ok && next.result && next.result.task) m.setTimelinePreview(next.result.task);
                    m.refreshList();
                    m.bumpTimeline();
                  });
                }).catch(function(e) {
                  m.say(String(e && e.message || e));
                });
              },
              onEdit: function(task) {
                m.closeTimelinePreview();
                m.setEditTask(task);
              },
              onDone: function(task) {
                m.closeTimelinePreview();
                m.setDoneTask(task);
              },
              onRestart: function(task) {
                m.closeTimelinePreview();
                m.setCreateState({ source: "2", originTask: task });
              },
              onTimeline: function(task) {
                m.closeTimelinePreview();
                m.setTimelineTask(task);
              },
              onDelete: m.deletePreviewTask
            }
          }) : null,
          m.nodeModal ? h(NodeModal, {
            sheet,
            key: "node-" + (m.nodeModal.node ? m.nodeModal.node.id : "new"),
            t,
            api,
            node: m.nodeModal.node,
            parentId: m.nodeModal.parentId,
            type: m.nodeModal.type,
            onClose: function() {
              m.setNodeModal(null);
            },
            onSaved: m.nodeSaved
          }) : null,
          m.editTask ? h(EditModal, {
            sheet,
            key: "edit-" + m.editTask.id,
            t,
            api,
            task: m.editTask,
            lang,
            tree: m.tree,
            onClose: function() {
              m.setEditTask(null);
            },
            onSaved: function(result) {
              m.setEditTask(null);
              m.refreshList();
              m.bumpTimeline();
              m.say(ownership.receipt(result));
            }
          }) : null,
          m.doneTask ? h(DoneModal, {
            sheet,
            key: m.doneTask.id,
            t,
            api,
            task: m.doneTask,
            lang,
            onClose: function() {
              m.setDoneTask(null);
            },
            onDone: function() {
              m.setDoneTask(null);
              m.refreshList();
              m.bumpTimeline();
              m.say(t.doneSuccess);
            },
            onError: function(e) {
              m.setDoneTask(null);
              m.say(e);
            }
          }) : null,
          m.selectedOpen && m.batchMode ? h(BatchModal, {
            sheet,
            key: m.batchMode,
            t,
            api,
            mode: m.batchMode,
            items: m.selectedItems,
            tables: m.tables,
            tree: m.tree,
            onClose: function() {
              m.setBatchMode(null);
            },
            onDone: m.batchDone
          }) : null,
          m.toast ? h("div", { className: "wbt-toast", key: "toast" }, m.toast) : null
        ]);
      };
    };
  }
});

// packages/addons/tasks/client/views/layouts/tasks-wide-layout.cjs
var require_tasks_wide_layout = __commonJS({
  "packages/addons/tasks/client/views/layouts/tasks-wide-layout.cjs"(exports2, module2) {
    var DS = require_dropdown_select();
    module2.exports = function createWideLayout(deps) {
      var React = deps.React;
      var h = React.createElement;
      var IT = require_icon_toggle();
      var renderSelectionBar = require_selection_bar();
      var TaskItem = deps.TaskItem;
      var PathCrumbs = deps.PathCrumbs;
      var Icon2 = deps.Icon;
      var renderOverlays = require_tasks_overlays()(deps);
      return function TasksWideLayout(props) {
        var m = props.model;
        var h2 = props.h || React.createElement;
        var IconToggle = IT.IconToggle;
        var t = m.t, lang = m.lang, cfg = m.cfg, tree = m.tree, target = m.target, currentPath = m.currentPath, treeQuery = m.treeQuery, titleKey = m.titleKey, pageNumber = m.pageNumber, pageSize = m.pageSize, data = m.data, loading = m.loading, error = m.error, drawer = m.drawer, manager = m.manager, selectionMode = m.selectionMode, selectedIds = m.selectedIds, toast = m.toast, treeSearchRef = m.treeSearchRef, refreshTree = m.refreshTree, refreshTagNav = m.refreshTagNav, update = m.update, pickPath = m.pickPath, addNode = m.addNode, deleteTask = m.deleteTask, batchDelete = m.batchDelete, claimSelected = m.claimSelected, toggleTagId = m.toggleTagId, toggleSelect = m.toggleSelect, openSelected = m.openSelected, clearSelection = m.clearSelection, say = m.say, refreshList = m.refreshList, setPageNumber = m.setPageNumber, setPageSize = m.setPageSize, setTreeQuery = m.setTreeQuery, setDrawer = m.setDrawer, setManager = m.setManager, setSelectionMode = m.setSelectionMode, setBatchMode = m.setBatchMode, setCreateState = m.setCreateState, setTimelineTask = m.setTimelineTask, setDoneTask = m.setDoneTask, setEditTask = m.setEditTask, tables = m.tables, pageable = m.pageable, totalPages = m.totalPages, treeBody = m.treeBody, curDesc = m.curDesc, groupCount = m.groupCount, tableCount = m.tableCount, footGroupId = m.footGroupId, filterPanel = m.filterPanel;
        var listBody = loading ? h2("div", { className: "wbt-empty" }, t.loading) : error ? h2("div", { className: "wbt-err" }, t.error + error) : data.records.length === 0 ? h2("div", { className: "wbt-empty" }, t.empty) : h2("div", { className: "wbt-list" }, data.records.map(function(task) {
          return h2(TaskItem, {
            key: task.id,
            task,
            t,
            lang,
            keyword: titleKey.trim(),
            bodyMode: cfg["ui.bodyMode"],
            selectionMode,
            checked: selectedIds.has(String(task.id)),
            onCheck: toggleSelect,
            update,
            toast: say,
            onEdit: function(x) {
              setEditTask(x);
            },
            onDone: function(x) {
              setDoneTask(x);
            },
            onRestart: function(x) {
              setCreateState({ source: "2", originTask: x });
            },
            onTimeline: function(x) {
              setTimelineTask(x);
            },
            onDelete: deleteTask,
            onPathPick: pickPath,
            onTagPick: toggleTagId
          });
        }));
        return h2(
          "div",
          { className: "wbt-root" },
          h2(
            "div",
            { className: "wbt-pathrow" },
            h2(
              "div",
              { className: "wbt-tree-slot" },
              h2("button", { className: "wbt-btn", onClick: function() {
                setDrawer(true);
                refreshTree();
              } }, h2(Icon2, { name: "tree", size: 13 }), t.tree)
            ),
            h2("span", { className: "wbt-sum", role: "status", "aria-live": "polite" }, t.total + " " + data.total + " " + t.items),
            h2(PathCrumbs, { path: currentPath, onPick: pickPath }),
            h2("div", { className: "wbt-grow" }),
            h2("button", {
              className: "wbt-btn ghost",
              title: t.refresh,
              "aria-label": t.refresh,
              disabled: loading,
              onClick: function() {
                refreshList();
                refreshTagNav();
              }
            }, h2(Icon2, { name: "refresh", size: 13 }), t.refresh),
            h2("button", { className: "wbt-btn " + (selectionMode ? "primary" : "ghost"), onClick: function() {
              if (selectionMode) {
                setSelectionMode(false);
                clearSelection();
              } else setSelectionMode(true);
            } }, h2(Icon2, { name: "select", size: 13 }), selectionMode ? t.cancelSelect : t.select),
            h2("button", { className: "wbt-btn primary", onClick: function() {
              setCreateState({ source: "0", originTask: null, defaultTableId: target.tableId });
            } }, h2(Icon2, { name: "plus", size: 14 }), t.newTask)
          ),
          curDesc ? h2("div", { className: "wbt-tabledesc", title: curDesc }, curDesc.length > 220 ? curDesc.slice(0, 220) + "\u2026" : curDesc) : null,
          h2(
            "div",
            { className: "wbt-body" },
            filterPanel,
            h2(
              "div",
              { className: "wbt-content" },
              h2("div", { className: "wbt-list-scroll", tabIndex: 0, role: "region", "aria-label": lang === "en" ? "Task list" : "\u4EFB\u52A1\u5217\u8868", key: pageNumber + ":" + pageSize }, listBody),
              pageable ? h2(
                "div",
                { className: "wbt-pager" },
                h2("button", { className: "wbt-btn ghost", disabled: pageNumber <= 1, onClick: function() {
                  setPageNumber(Math.max(1, pageNumber - 1));
                } }, h2(Icon2, { name: "left", size: 14 })),
                h2("span", null, t.page + " " + pageNumber + " / " + totalPages),
                h2(
                  DS.Select,
                  { className: "wbt-select", value: pageSize, onChange: function(e) {
                    setPageSize(Number(e.target.value));
                    setPageNumber(1);
                  } },
                  [6, 12, 24].map(function(n) {
                    return h2("option", { key: n, value: n }, n + " / " + t.page);
                  })
                ),
                h2("button", { className: "wbt-btn ghost", disabled: pageNumber >= totalPages, onClick: function() {
                  setPageNumber(Math.min(totalPages, pageNumber + 1));
                } }, h2(Icon2, { name: "right", size: 14 }))
              ) : null
            )
          ),
          selectionMode && selectedIds.size ? renderSelectionBar(h2, Icon2, {
            t,
            count: selectedIds.size,
            openSelected,
            batchDelete,
            claimSelected,
            clear: clearSelection,
            batchTimeline: function() {
              setBatchMode("timeline");
              openSelected();
            },
            batchMigrate: function() {
              setBatchMode("migrate");
              openSelected();
            }
          }) : null,
          drawer ? h2(
            "div",
            { className: "wbt-drawer-mask", onMouseDown: function(e) {
              if (e.target === e.currentTarget) setDrawer(false);
            } },
            h2(
              "div",
              { className: "wbt-drawer", role: "dialog", "aria-label": t.tree },
              h2(
                "div",
                { className: "wbt-drawer-head" },
                h2(Icon2, { name: "tree", size: 15 }),
                h2(
                  "div",
                  { className: "wbt-drawer-title" },
                  h2("b", null, t.tree),
                  h2("span", { className: "wbt-drawer-meta" }, groupCount + " " + t.groups + " \xB7 " + tableCount + " " + t.tables)
                ),
                h2(IT.IconToggle, {
                  h: h2,
                  on: manager,
                  icon: h2(Icon2, { name: "pencil", size: 14 }),
                  label: t.manager,
                  onClick: function(next) {
                    setManager(next);
                  }
                }),
                h2("button", { className: "wbt-icon", title: t.close, "aria-label": t.close, onClick: function() {
                  setDrawer(false);
                } }, h2(Icon2, { name: "close", size: 15 }))
              ),
              h2(
                "div",
                { className: "wbt-drawer-search" },
                h2("input", {
                  className: "wbt-input",
                  ref: treeSearchRef,
                  placeholder: t.treeSearch,
                  value: treeQuery,
                  onChange: function(e) {
                    setTreeQuery(e.target.value);
                  },
                  onKeyDown: function(e) {
                    if (e.key === "Escape") {
                      e.stopPropagation();
                      setTreeQuery("");
                      setDrawer(false);
                    }
                  }
                }),
                treeQuery ? h2("button", {
                  className: "wbt-search-clear",
                  title: t.clear,
                  "aria-label": t.clear,
                  onClick: function() {
                    setTreeQuery("");
                    if (treeSearchRef.current) treeSearchRef.current.focus();
                  }
                }, h2(Icon2, { name: "close", size: 13 })) : null
              ),
              h2("div", { className: "wbt-drawer-body" }, treeBody),
              h2(
                "div",
                { className: "wbt-drawer-foot" },
                h2(
                  "div",
                  { className: "wbt-drawer-acts" },
                  h2(
                    "button",
                    { className: "wbt-addbtn", title: t.addGroup, onClick: function() {
                      if (footGroupId) addNode(footGroupId, "0");
                    } },
                    h2(Icon2, { name: "folderPlus", size: 13 }),
                    t.addGroup
                  ),
                  h2(
                    "button",
                    { className: "wbt-addbtn", title: t.addTable, onClick: function() {
                      if (footGroupId) addNode(footGroupId, "1");
                    } },
                    h2(Icon2, { name: "filePlus", size: 13 }),
                    t.addTable
                  )
                ),
                h2("div", { className: "wbt-drawer-hint" }, t.treeHint)
              )
            )
          ) : null,
          renderOverlays(m)
        );
      };
    };
  }
});

// packages/addons/tasks/client/views/compact/bars.cjs
var require_bars = __commonJS({
  "packages/addons/tasks/client/views/compact/bars.cjs"(exports2, module2) {
    "use strict";
    var filters = require_task_filter_model();
    var renderFilterPanel = require_task_filter_panel();
    module2.exports = function createBars(deps) {
      var React = deps.React, h = React.createElement;
      var Icon2 = deps.Icon, statusInfo = deps.statusInfo, cx = deps.cx;
      var SS = require_scroll_strip();
      var STATUS_IDS = ["0", "2", "1", "4", "3"];
      function IconButton(props) {
        return h("button", {
          type: "button",
          className: "wbtc-icon" + (props.className ? " " + props.className : ""),
          title: props.label,
          "aria-label": props.label,
          "aria-pressed": props.pressed === void 0 ? void 0 : !!props.pressed,
          disabled: !!props.disabled,
          onClick: props.onClick
        }, h(Icon2, { name: props.name, size: props.size || 17 }), props.children || null);
      }
      function TopBar(props) {
        var t = props.t;
        if (props.selection) {
          var sel = props.selection;
          return h(
            "div",
            { className: "wbtc-top", role: "toolbar", "aria-label": t.select },
            h(IconButton, { name: "close", label: t.cancelSelect, onClick: sel.onCancel }),
            h(
              "div",
              { className: "wbtc-headtext" },
              h("div", { className: "wbtc-headtitle" }, t.selectedCount.replace("{n}", String(sel.count))),
              h("div", { className: "wbtc-headsub" }, t.all + " " + (props.total || 0))
            ),
            h("button", { type: "button", className: "wbtc-btn", onClick: sel.onSelectAll }, t.selectAll),
            // 右侧按 §4.6 收成「全选 / 取消」两个动作：取消退出选择模式，与左侧 ✕ 等价，
            // 留两份是因为单手拿手机时拇指更常落在右边。
            h("button", { type: "button", className: "wbtc-btn", onClick: sel.onCancel }, t.cancel)
          );
        }
        if (props.searchOpen) {
          return h(
            "div",
            { className: "wbtc-top" },
            h(IconButton, { name: "left", label: t.back, onClick: props.searchClose }),
            h(
              "form",
              {
                className: "wbtc-search",
                onSubmit: function(e) {
                  e.preventDefault();
                  props.searchSubmit();
                }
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
                onChange: function(e) {
                  props.searchInput(e.target.value);
                }
              }),
              h(IconButton, { name: "search", label: t.search, onClick: props.searchSubmit })
            )
          );
        }
        return h(
          "div",
          { className: "wbtc-top", role: "toolbar" },
          h(IconButton, { name: "left", label: t.back, onClick: props.onBack, disabled: props.backDisabled }),
          h(
            "button",
            {
              type: "button",
              className: "wbtc-headtext",
              onClick: props.onTitleClick || null,
              "aria-label": props.title + (props.sub ? " \xB7 " + props.sub : "")
            },
            h("div", { className: "wbtc-headtitle" }, props.title),
            props.sub ? h("div", { className: "wbtc-headsub" }, props.sub) : null
          ),
          h(IconButton, { name: "search", label: t.search, onClick: props.onSearch }),
          h(IconButton, { name: "more", label: t.more, onClick: props.onMore })
        );
      }
      function ScopeRow(props) {
        var t = props.t;
        var path = (props.path || []).slice(0, -1);
        var crumb = path.length ? h("div", { className: "wbt-path" }, path.map(function(p, i) {
          return h(
            React.Fragment,
            { key: String(p.id) + "-" + i },
            i > 0 ? h("span", { className: "sep", children: "\u203A" }) : null,
            h("button", {
              type: "button",
              title: p.name || p.id,
              onClick: function(e) {
                e.stopPropagation();
                props.onPick(p, i, props.path);
              }
            }, p.name || p.id)
          );
        })) : h("div", { className: "wbt-path" }, t.all);
        return h(
          "div",
          { className: "wbtc-scope" },
          crumb,
          h("span", { className: "wbtc-scope-count" }, props.count + " " + t.items),
          props.onFilter ? h(
            "span",
            { className: "wbtc-iconpos" },
            h(IconButton, { name: "filter", label: t.filter, size: 15, onClick: props.onFilter }),
            props.filterCount >= 2 ? h("span", { className: "wbtc-badge-dot", "aria-hidden": "true" }, String(props.filterCount)) : null
          ) : null,
          h(IconButton, { name: "layers", label: t.catalog, size: 15, onClick: props.onCatalog })
        );
      }
      function StatusChips(props) {
        var t = props.t, value = props.value;
        var all = !value.statuses.length;
        return h(
          SS.ScrollStrip,
          { h, React, label: t.status },
          h("button", {
            type: "button",
            className: "wbtc-chip",
            "aria-pressed": all,
            onClick: function() {
              props.onChange(filters.toggle(value, "all"));
            }
          }, t.all),
          STATUS_IDS.map(function(id) {
            var info = statusInfo(id);
            var on = !all && filters.includes(value, id);
            return h("button", {
              key: id,
              type: "button",
              className: "wbtc-chip",
              "aria-pressed": on,
              "data-status": id,
              onClick: function() {
                props.onChange(filters.toggle(value, id));
              }
            }, props.lang === "en" ? info.en : info.zh);
          })
        );
      }
      function PresetChips(props) {
        var t = props.t, value = props.value;
        var active = filters.activePreset(value);
        var openS = React.useState(false), open = openS[0], setOpen = openS[1];
        var names = renderFilterPanel.presetNames(props.lang);
        return h(
          "div",
          { className: "wbtc-chips wbtc-presets", "data-open": open ? "true" : "false" },
          h(
            SS.ScrollStrip,
            { h, React, label: t.filter },
            filters.presets.map(function(id) {
              var on = active === id;
              return h("button", {
                key: id,
                type: "button",
                className: "wbtc-chip is-preset",
                "data-preset": id,
                "aria-pressed": on,
                onClick: function() {
                  props.onChange(on ? filters.empty() : filters.presetValue(id));
                }
              }, names[id] || id);
            }),
            h("button", {
              type: "button",
              className: "wbtc-more",
              "aria-expanded": open,
              onClick: function() {
                setOpen(!open);
              }
            }, open ? t.hide : t.more, h(Icon2, { name: open ? "up" : "down", size: 12 }))
          )
        );
      }
      return { IconButton, TopBar, ScopeRow, StatusChips, PresetChips, STATUS_IDS };
    };
  }
});

// packages/addons/tasks/client/views/compact/panels.cjs
var require_panels = __commonJS({
  "packages/addons/tasks/client/views/compact/panels.cjs"(exports2, module2) {
    "use strict";
    var filters = require_task_filter_model();
    module2.exports = function createPanels(deps) {
      var React = deps.React, h = React.createElement;
      var Icon2 = deps.Icon;
      var SB = require_sticky_bar();
      function MenuRow(props) {
        return h("button", {
          type: "button",
          className: "wbtc-btn" + (props.danger ? " is-danger" : ""),
          onClick: props.onClick,
          "data-action": props.action
        }, props.icon ? h(Icon2, { name: props.icon, size: 15 }) : null, props.children);
      }
      function CatalogBody(props) {
        var m = props.m, t = m.t;
        var query = String(m.treeQuery || "").trim().toLowerCase();
        var expanded = m.expanded || /* @__PURE__ */ new Set();
        var tree = Array.isArray(m.tree) ? m.tree : [];
        var currentTable = String(m.target && m.target.tableId || "");
        var currentGroup = String(m.target && m.target.groupId || "");
        function isTable(node) {
          return String(node.type) === "1";
        }
        function isCurrent(node) {
          return isTable(node) ? String(node.id) === currentTable : !currentTable && String(node.id) === currentGroup;
        }
        function countOf(node) {
          return !isTable(node) && node.children && node.children.length ? node.children.length : 0;
        }
        function trailOf(nodes, id, trail) {
          for (var i = 0; i < (nodes || []).length; i += 1) {
            var node = nodes[i];
            var next = trail.concat([String(node.id)]);
            if (String(node.id) === id) return next;
            var hit = node.children ? trailOf(node.children, id, next) : null;
            if (hit) return hit;
          }
          return null;
        }
        var currentId = currentTable || currentGroup;
        React.useEffect(function() {
          if (!currentId || !m.expandIds) return;
          var trail = trailOf(tree, currentId, []);
          if (trail && trail.length > 1) m.expandIds(trail.slice(0, -1));
        }, [currentId, tree.length]);
        var rows = [];
        function walk(nodes, depth) {
          (nodes || []).forEach(function(node) {
            var name = String(node.name || "");
            var hit = !query || name.toLowerCase().indexOf(query) >= 0;
            if (hit) rows.push({ node, depth });
            var open = query ? true : expanded.has(String(node.id));
            if (!isTable(node) && open && node.children && node.children.length) walk(node.children, depth + 1);
          });
        }
        walk(tree, 0);
        function pick(node) {
          var id = String(node.id);
          if (!isTable(node)) {
            if (m.pickNode) m.pickNode(node);
            if (m.toggleExpanded && !expanded.has(id)) m.toggleExpanded(id);
            return;
          }
          if (m.pickNode) m.pickNode(node);
          props.close();
        }
        return h(
          "div",
          { className: "wbtc-sheet is-catalog" },
          h(
            "form",
            {
              className: "wbtc-tree-search",
              onSubmit: function(e) {
                e.preventDefault();
              }
            },
            h("input", {
              className: "wbt-input",
              // 面板打开时焦点落在搜索框：手机上「找目录」几乎总是从输入开始（§4.2）。
              "data-autofocus": true,
              ref: m.treeSearchRef,
              type: "search",
              placeholder: t.treeSearch,
              "aria-label": t.treeSearch,
              value: m.treeQuery,
              onChange: function(e) {
                m.setTreeQuery(e.target.value);
              }
            })
          ),
          h(
            "div",
            { className: "wbtc-tree", role: "tree", "aria-label": t.tree },
            rows.length ? rows.map(function(row) {
              var node = row.node, leaf = isTable(node), kids = countOf(node);
              var open = query ? true : expanded.has(String(node.id));
              var cur = isCurrent(node);
              return h(
                "div",
                {
                  key: String(node.id),
                  className: "wbtc-node" + (leaf ? " is-leaf" : "") + (cur ? " is-current" : ""),
                  role: "treeitem",
                  "aria-selected": cur,
                  "aria-expanded": leaf ? void 0 : !!open,
                  "data-node-id": String(node.id),
                  style: { paddingLeft: 6 + row.depth * 16 + "px" }
                },
                leaf ? h("span", { className: "wbtc-node-chev", "aria-hidden": true }) : h("button", {
                  type: "button",
                  className: "wbtc-node-chev",
                  "aria-label": open ? t.hide : t.appear,
                  onClick: function() {
                    if (m.toggleExpanded) m.toggleExpanded(String(node.id));
                  }
                }, h(Icon2, { name: open ? "down" : "right", size: 14 })),
                h(
                  "button",
                  {
                    type: "button",
                    className: "wbtc-node-main",
                    onClick: function() {
                      pick(node);
                    }
                  },
                  h(Icon2, { name: leaf ? "table" : "folder", size: 14 }),
                  h("span", { className: "wbtc-node-name" }, String(node.name || "")),
                  kids ? h("span", { className: "wbtc-node-count" }, String(kids)) : null
                ),
                cur ? h("span", { className: "wbtc-node-dot", "aria-hidden": true }) : null
              );
            }) : h("div", { className: "wbtc-empty", role: "status" }, h("div", { className: "wbtc-empty-title" }, t.treeNoMatch))
          ),
          h(
            "div",
            { className: "wbtc-tree-adds" },
            h(MenuRow, { icon: "folderPlus", action: "add-group", onClick: function() {
              m.setManager("add-group");
              props.close();
            } }, t.addGroup),
            h(MenuRow, { icon: "filePlus", action: "add-table", onClick: function() {
              m.setManager("add-table");
              props.close();
            } }, t.addTable),
            h(MenuRow, { icon: "settings", action: "manager", onClick: function() {
              m.setManager(true);
              props.close();
            } }, t.manager)
          )
        );
      }
      function FilterBody(props) {
        var m = props.m;
        return h("div", { className: "wbtc-sheet" }, m.filterPanel);
      }
      function FilterFooter(props) {
        var m = props.m, t = m.t;
        var total = m.data && typeof m.data.total === "number" ? m.data.total : 0;
        return h(
          SB.StickyBar,
          { h, flow: "inline", label: t.filter },
          m.filterHint ? h("div", { className: "wbbar-note", role: "status" }, m.filterHint) : null,
          h("button", {
            type: "button",
            className: "wbtc-primary",
            onClick: function() {
              props.close();
            }
          }, h(Icon2, { name: "filter", size: 16 }), t.results.replace("{n}", String(total))),
          h("button", {
            type: "button",
            className: "wbtc-btn",
            onClick: function() {
              m.setFilterValue(filters.empty());
              m.setFilterTagIds([]);
              m.setDifficultyMissing(false);
              m.setPageNumber(1);
            }
          }, t.reset)
        );
      }
      function ActionsBody(props) {
        var m = props.m, t = m.t, task = props.task;
        var confirmS = React.useState(""), confirm = confirmS[0], setConfirm = confirmS[1];
        var openLike = String(task.status) === "0" || String(task.status) === "4";
        if (confirm === "delete") {
          return h(
            "div",
            { className: "wbtc-sheet" },
            h("div", { className: "wbtc-note", role: "alert" }, t.deleteTaskConfirm),
            h(MenuRow, {
              danger: true,
              action: "delete-confirm",
              onClick: function() {
                m.deleteTask(task);
                props.close();
              }
            }, h(Icon2, { name: "trash", size: 15 }), t.del + " \xB7 " + task.title),
            h(MenuRow, { action: "delete-cancel", onClick: function() {
              setConfirm("");
            } }, t.cancel)
          );
        }
        return h(
          "div",
          { className: "wbtc-sheet" },
          h(MenuRow, { icon: "pencil", action: "edit", onClick: function() {
            props.onEdit(task);
            props.close();
          } }, t.edit),
          openLike ? h(MenuRow, { icon: "check", action: "done", onClick: function() {
            props.onDone(task);
            props.close();
          } }, t.complete) : h(MenuRow, { icon: "restart", action: "restart", onClick: function() {
            props.onRestart(task);
            props.close();
          } }, t.restart),
          openLike ? h(MenuRow, { icon: "stop", action: "shutdown", onClick: function() {
            m.update(task, { type: "STATUS", status: "1", date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10) });
            props.close();
          } }, t.shutdownOp) : null,
          h(MenuRow, { icon: "timeline", action: "timeline", onClick: function() {
            props.onTimeline(task);
            props.close();
          } }, t.timeline),
          h(MenuRow, {
            icon: "select",
            action: "select",
            onClick: function() {
              m.setSelectionMode(true);
              m.toggleSelect(task.id);
              props.close();
            }
          }, t.select),
          h(MenuRow, { danger: true, icon: "trash", action: "delete", onClick: function() {
            setConfirm("delete");
          } }, t.del)
        );
      }
      function MoreBody(props) {
        var m = props.m, t = m.t;
        function run(fn) {
          fn();
          props.close();
        }
        return h(
          "div",
          { className: "wbtc-sheet" },
          h(MenuRow, { icon: "plus", action: "new", onClick: function() {
            run(props.onNew);
          } }, t.newTask),
          h(MenuRow, { icon: "folderPlus", action: "add-group", onClick: function() {
            run(function() {
              m.setManager("add-group");
            });
          } }, t.addGroup),
          h(MenuRow, { icon: "filePlus", action: "add-table", onClick: function() {
            run(function() {
              m.setManager("add-table");
            });
          } }, t.addTable),
          h(MenuRow, { icon: "settings", action: "manager", onClick: function() {
            run(function() {
              m.setManager(true);
            });
          } }, t.manager),
          h(MenuRow, { icon: "refresh", action: "refresh", onClick: function() {
            run(m.refreshList);
          } }, t.refresh),
          h(MenuRow, {
            icon: "select",
            action: "select",
            onClick: function() {
              run(function() {
                m.setSelectionMode(true);
              });
            }
          }, t.select)
        );
      }
      return {
        MenuRow,
        CatalogBody,
        FilterBody,
        FilterFooter,
        ActionsBody,
        MoreBody
      };
    };
  }
});

// packages/addons/lib/quick-menu.cjs
var require_quick_menu = __commonJS({
  "packages/addons/lib/quick-menu.cjs"(exports2, module2) {
    "use strict";
    var STYLE_ID = "wb-quick-menu-css";
    var VIEWPORT_MARGIN = 8;
    var ROW_HEIGHT = 38;
    var styles = [
      ".wbqm{position:fixed;z-index:70;box-sizing:border-box;min-width:160px;max-width:240px;padding:4px;",
      "border:1px solid var(--wb-border);border-radius:12px;background:var(--wb-card);",
      "box-shadow:0 12px 32px color-mix(in oklab,var(--wb-line) 55%,transparent);",
      "display:flex;flex-direction:column;gap:2px;animation:wbqm-in .12s ease-out}",
      "@keyframes wbqm-in{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}",
      ".wbqm-item{display:flex;align-items:center;gap:8px;box-sizing:border-box;width:100%;min-height:36px;",
      "padding:0 10px;border:0;border-radius:8px;background:none;color:inherit;font:inherit;font-size:13px;",
      "text-align:left;cursor:pointer}",
      ".wbqm-item:hover,.wbqm-item:focus-visible{background:color-mix(in oklab,var(--wb-accent) 12%,transparent);outline:none}",
      ".wbqm-item[data-tone=danger]{color:var(--wb-danger)}",
      ".wbqm-item[data-tone=danger]:hover,.wbqm-item[data-tone=danger]:focus-visible{background:color-mix(in oklab,var(--wb-danger) 14%,transparent)}",
      ".wbqm-item svg{flex:none}",
      ".wbqm-note{padding:8px 10px 4px;font-size:12px;line-height:1.5;color:var(--wb-muted)}",
      ".wbqm-sep{height:1px;margin:2px 6px;background:var(--wb-line)}"
    ].join("");
    function ensureStyles(doc) {
      var d = doc || (typeof document === "undefined" ? null : document);
      if (!d || !d.head) return false;
      if (d.getElementById(STYLE_ID)) return true;
      var node = d.createElement("style");
      node.id = STYLE_ID;
      node.textContent = styles;
      d.head.appendChild(node);
      return true;
    }
    function positionOf(input) {
      var viewport = input && input.viewport || {};
      var vw = Number(viewport.width) > 0 ? Number(viewport.width) : 360;
      var vh = Number(viewport.height) > 0 ? Number(viewport.height) : 640;
      var width = Number(input && input.width) > 0 ? Number(input.width) : 200;
      var height = Number(input && input.height) > 0 ? Number(input.height) : ROW_HEIGHT;
      var margin = Number(input && input.margin) >= 0 ? Number(input.margin) : VIEWPORT_MARGIN;
      var rect = input && input.anchorRect;
      var left;
      var top;
      var placement = "below";
      if (rect && Number(rect.width) >= 0) {
        left = Number(rect.left) || 0;
        top = (Number(rect.bottom) || 0) + 2;
        if (top + height > vh - margin) {
          var above = (Number(rect.top) || 0) - height - 2;
          if (above >= margin) {
            top = above;
            placement = "above";
          }
        }
      } else {
        left = (Number(input && input.x) || 0) - 8;
        top = (Number(input && input.y) || 0) + 4;
      }
      left = Math.max(margin, Math.min(left, vw - width - margin));
      top = Math.max(margin, Math.min(top, vh - height - margin));
      return { left: Math.round(left), top: Math.round(top), placement };
    }
    function QuickMenu(props) {
      var h = props.h;
      var React = props.React;
      var items = (Array.isArray(props.items) ? props.items : []).filter(Boolean);
      var confirmState = React.useState("");
      var confirmKey = confirmState[0];
      var setConfirmKey = confirmState[1];
      var rootRef = React.useRef ? React.useRef(null) : { current: null };
      var restoreRef = React.useRef ? React.useRef(null) : { current: null };
      ensureStyles(props.document);
      React.useEffect(function() {
        restoreRef.current = typeof document !== "undefined" ? document.activeElement : null;
        var node = rootRef.current;
        var first = node && node.querySelector ? node.querySelector(".wbqm-item") : null;
        if (first && typeof first.focus === "function") first.focus();
        function onDown(event) {
          var target = event.target;
          if (rootRef.current && target && rootRef.current.contains && rootRef.current.contains(target)) return;
          if (typeof props.onClose === "function") props.onClose();
        }
        function onKey(event) {
          if (event.key === "Escape") {
            event.stopPropagation();
            if (typeof props.onClose === "function") props.onClose();
          }
        }
        if (typeof document !== "undefined" && document.addEventListener) {
          document.addEventListener("pointerdown", onDown, true);
          document.addEventListener("keydown", onKey, true);
        }
        return function() {
          if (typeof document !== "undefined" && document.removeEventListener) {
            document.removeEventListener("pointerdown", onDown, true);
            document.removeEventListener("keydown", onKey, true);
          }
          var restore = restoreRef.current;
          if (restore && typeof restore.focus === "function" && document.contains && document.contains(restore)) {
            restore.focus();
          }
        };
      }, []);
      function onKeyDown(event) {
        var node = rootRef.current;
        if (!node || !node.querySelectorAll) return;
        var rows2 = [].slice.call(node.querySelectorAll(".wbqm-item"));
        if (!rows2.length) return;
        var index = rows2.indexOf(document.activeElement);
        if (event.key === "ArrowDown") {
          event.preventDefault();
          rows2[(index + 1 + rows2.length) % rows2.length].focus();
        } else if (event.key === "ArrowUp") {
          event.preventDefault();
          rows2[(index - 1 + rows2.length) % rows2.length].focus();
        } else if (event.key === "Home") {
          event.preventDefault();
          rows2[0].focus();
        } else if (event.key === "End") {
          event.preventDefault();
          rows2[rows2.length - 1].focus();
        }
      }
      var width = Number(props.width) > 0 ? Number(props.width) : 200;
      var rows = confirmKey ? 2 : items.length;
      var height = rows * ROW_HEIGHT + 12;
      var box = positionOf({
        x: props.x,
        y: props.y,
        anchorRect: props.anchorRect,
        width,
        height,
        margin: props.margin
      });
      function row(item, index) {
        return h(
          "button",
          {
            key: item.key || String(index),
            type: "button",
            role: "menuitem",
            className: "wbqm-item",
            "data-tone": item.tone === "danger" ? "danger" : void 0,
            "data-action": item.key || void 0,
            onClick: function() {
              if (item.confirm) {
                setConfirmKey(item.key || String(index));
                return;
              }
              if (typeof props.onClose === "function") props.onClose();
              if (typeof item.onSelect === "function") item.onSelect();
            }
          },
          typeof item.icon === "function" ? item.icon() : null,
          h("span", null, item.label)
        );
      }
      var confirming = null;
      for (var i = 0; i < items.length; i += 1) {
        if (items[i] && (items[i].key || String(i)) === confirmKey) confirming = items[i];
      }
      var body;
      if (confirming) {
        body = [
          h("div", { className: "wbqm-note", key: "note", role: "alert" }, confirming.confirm && confirming.confirm.text || "\u786E\u5B9A\u8981\u8FD9\u6837\u505A\u5417\uFF1F"),
          h(
            "button",
            {
              key: "ok",
              type: "button",
              role: "menuitem",
              className: "wbqm-item",
              "data-tone": "danger",
              "data-action": "confirm",
              onClick: function() {
                if (typeof props.onClose === "function") props.onClose();
                if (typeof confirming.onSelect === "function") confirming.onSelect();
              }
            },
            confirming.confirm && confirming.confirm.label || "\u786E\u8BA4"
          ),
          h(
            "button",
            {
              key: "cancel",
              type: "button",
              role: "menuitem",
              className: "wbqm-item",
              "data-action": "cancel",
              onClick: function() {
                setConfirmKey("");
              }
            },
            "\u53D6\u6D88"
          )
        ];
      } else {
        body = items.map(row);
      }
      return h(
        "div",
        {
          className: "wbqm",
          role: "menu",
          ref: rootRef,
          tabIndex: -1,
          "aria-label": props.label || "\u5FEB\u6377\u64CD\u4F5C",
          "data-placement": box.placement,
          style: { left: box.left + "px", top: box.top + "px", width: width + "px" },
          onKeyDown
        },
        body
      );
    }
    module2.exports = {
      STYLE_ID,
      ROW_HEIGHT,
      styles,
      ensureStyles,
      positionOf,
      QuickMenu
    };
  }
});

// packages/addons/tasks/client/item/task-card-compact.cjs
var require_task_card_compact = __commonJS({
  "packages/addons/tasks/client/item/task-card-compact.cjs"(exports2, module2) {
    "use strict";
    module2.exports = function createTaskCardCompact(deps) {
      var React = deps.React;
      var h = React.createElement;
      var Highlight = require_highlight2()(React);
      var statusInfo = deps.statusInfo;
      var stars = deps.stars;
      var pClass = deps.pClass;
      var daysBetween = deps.daysBetween;
      var Icon2 = deps.Icon;
      function shortDate(text) {
        var v = String(text || "");
        return /^\d{4}-\d{2}-\d{2}$/.test(v) ? v.slice(5) : v;
      }
      function dueOf(task, t) {
        if (!task.targetDate) return { text: "", over: false };
        var label = t.target + " " + shortDate(task.targetDate);
        var openLike = String(task.status) === "0" || String(task.status) === "4";
        if (!openLike) return { text: label, over: false };
        var days = daysBetween(task.targetDate);
        if (days === null || days === void 0) return { text: label, over: false };
        if (days < 0) return { text: label + " \xB7 " + t.overdue.replace("{n}", String(-days)), over: true };
        if (days === 0) return { text: label + " \xB7 " + t.dueToday, over: true };
        if (days === 1) return { text: label + " \xB7 " + t.dueTomorrow, over: false };
        return { text: label + " \xB7 " + t.daysLeft.replace("{n}", String(days)), over: false };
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
        return h(
          "div",
          {
            className: "wbtc-card",
            role: "button",
            tabIndex: props.selectionMode ? -1 : 0,
            "aria-selected": props.selectionMode ? !!props.checked : void 0,
            "data-task-id": String(task.id),
            onKeyDown: function(e) {
              if (e.key !== "Enter" && e.key !== " ") return;
              e.preventDefault();
              if (props.onKeyboardOpen) props.onKeyboardOpen(task);
            }
          },
          props.selectionMode ? h("input", {
            type: "checkbox",
            className: "wbtc-check",
            checked: !!props.checked,
            "aria-label": task.title,
            onChange: function(e) {
              e.stopPropagation();
              props.onCheck(task);
            },
            onClick: function(e) {
              e.stopPropagation();
            }
          }) : null,
          h(
            "div",
            { className: "wbtc-card-inner" },
            h(
              "div",
              { className: "wbtc-card-body" },
              h(
                "div",
                { className: "wbtc-card-top" },
                h(
                  "span",
                  { className: "wbt-prio " + (openLike ? pClass(task.priority) : "low") },
                  openLike ? "P" + task.priority : "\u2014"
                ),
                h("span", { className: "wbt-badge " + st.cls }, stName),
                h("div", { className: "wbtc-card-title" }, h(Highlight, { text: task.title, keyword: props.keyword }))
              ),
              tags.length ? h("div", { className: "wbtc-card-tags" }, tags.map(function(tag) {
                return h("span", { key: String(tag.id), className: "wbt-tag", title: tag.name }, "#" + tag.name);
              }).concat(rest > 0 ? [h("span", { key: "rest", className: "wbt-tag" }, "+" + rest)] : [])) : null,
              due.text || Number(task.difficulty) > 0 || task.publishDate ? h(
                "div",
                { className: "wbtc-card-foot" },
                due.text ? h("span", { className: "wbtc-card-due" + (due.over ? " is-over" : "") }, due.text) : null,
                h(
                  "span",
                  { className: "wbtc-card-right" },
                  Number(task.difficulty) > 0 ? h("span", {
                    className: "wbtc-card-stars",
                    title: t.difficulty + " " + Number(task.difficulty).toFixed(1),
                    "aria-label": t.difficulty + " " + Number(task.difficulty).toFixed(1)
                  }, stars(task.difficulty)) : null,
                  task.publishDate ? h("span", { className: "wbtc-card-pub" }, shortDate(task.publishDate)) : null
                )
              ) : null
            )
          ),
          props.selectionMode ? null : h(
            "span",
            { className: "wbtc-card-go", "aria-hidden": "true" },
            h(Icon2, { name: "right", size: 15 })
          )
        );
      }
      return TaskCardCompact;
    };
  }
});

// packages/addons/tasks/client/views/compact/list-screen.cjs
var require_list_screen = __commonJS({
  "packages/addons/tasks/client/views/compact/list-screen.cjs"(exports2, module2) {
    "use strict";
    var DS = require_dropdown_select();
    var CL = require_card_list();
    var QM = require_quick_menu();
    var SB = require_sticky_bar();
    module2.exports = function createListScreen(deps) {
      var React = deps.React, h = React.createElement;
      var Icon2 = deps.Icon, cx = deps.cx;
      var TaskCardCompact = require_task_card_compact()(deps);
      var PER_PAGE = [12, 24, 48, 96];
      function activeCount(value, tagIds, missing) {
        var n = value.statuses.length ? 1 : 0;
        ["publish", "done", "shutdown", "claimed", "target"].forEach(function(key) {
          if (value[key] && (value[key].from || value[key].to)) n += 1;
        });
        if (value.priority.min && value.priority.min !== "0" || value.priority.max && value.priority.max !== "10") n += 1;
        if (value.difficulty.min && value.difficulty.min !== "0" || value.difficulty.max && value.difficulty.max !== "5") n += 1;
        if (value.workspaceIds && value.workspaceIds.length) n += 1;
        if (value.noWorkspace) n += 1;
        if (tagIds && tagIds.length) n += 1;
        if (missing) n += 1;
        return n;
      }
      function BottomBar(props) {
        var m = props.m, t = m.t;
        if (m.selectionMode) {
          var none = !m.selectedIds.size;
          return h(
            SB.StickyBar,
            { h, tone: "accent", flow: "inline", label: t.select },
            h("button", {
              type: "button",
              className: "wbtc-btn",
              disabled: none,
              onClick: function() {
                m.claimSelected();
              }
            }, h(Icon2, { name: "check", size: 15 }), t.claimSelected),
            h("button", {
              type: "button",
              className: "wbtc-btn is-danger",
              disabled: none,
              onClick: function() {
                m.batchDelete();
              }
            }, h(Icon2, { name: "trash", size: 15 }), t.batchDelete),
            h("button", {
              type: "button",
              className: "wbtc-btn",
              disabled: none,
              onClick: function() {
                m.openSelected();
              }
            }, h(Icon2, { name: "more", size: 15 }), t.more)
          );
        }
        var pages = m.totalPages || 1;
        return h(
          SB.StickyBar,
          { h, flow: "inline", label: t.title },
          h(
            "div",
            { className: "wbtc-pager" },
            h("button", {
              type: "button",
              className: "wbtc-icon",
              "aria-label": t.page,
              disabled: m.pageNumber <= 1,
              onClick: function() {
                m.setPageNumber(Math.max(1, m.pageNumber - 1));
              }
            }, h(Icon2, { name: "left", size: 17 })),
            h("span", { className: "wbtc-pageno", "aria-live": "polite" }, m.pageNumber + " / " + pages),
            h("button", {
              type: "button",
              className: "wbtc-icon",
              "aria-label": t.page,
              disabled: m.pageNumber >= pages,
              onClick: function() {
                m.setPageNumber(Math.min(pages, m.pageNumber + 1));
              }
            }, h(Icon2, { name: "right", size: 17 }))
          ),
          h(DS.Select, {
            className: "wbtc-perpage",
            "aria-label": t.perPage,
            value: String(m.pageSize),
            onChange: function(e) {
              m.setPageSize(Number(e.target.value));
              m.setPageNumber(1);
            }
          }, PER_PAGE.map(function(n) {
            return h("option", { key: n, value: String(n) }, String(n));
          })),
          h("button", {
            type: "button",
            className: "wbtc-primary",
            onClick: props.onNew
          }, h(Icon2, { name: "plus", size: 17 }), h("span", { className: "wbtc-primary-label" }, t.newTask))
        );
      }
      function rectOf(target) {
        if (!target || typeof target.getBoundingClientRect !== "function") return void 0;
        var rect = target.getBoundingClientRect();
        return rect && rect.width >= 0 ? rect : void 0;
      }
      function quickItems(model, viewProps, task) {
        var m = model;
        var t = m.t;
        var openLike = String(task.status) === "0" || String(task.status) === "4";
        var items = [
          { key: "edit", label: t.edit, icon: icon("pencil"), onSelect: function() {
            viewProps.onEdit(task);
          } },
          openLike ? { key: "done", label: t.complete, icon: icon("check"), onSelect: function() {
            viewProps.onDone(task);
          } } : { key: "restart", label: t.restart, icon: icon("restart"), onSelect: function() {
            viewProps.onRestart(task);
          } },
          { key: "timeline", label: t.timeline, icon: icon("timeline"), onSelect: function() {
            viewProps.onTimeline(task);
          } },
          {
            key: "select",
            label: t.select,
            icon: icon("select"),
            onSelect: function() {
              m.setSelectionMode(true);
              m.toggleSelect(task.id);
            }
          },
          {
            key: "delete",
            label: t.del,
            tone: "danger",
            icon: icon("trash"),
            confirm: { text: t.deleteTaskConfirm, label: t.del },
            onSelect: function() {
              m.deleteTask(task);
            }
          }
        ];
        return items;
      }
      function icon(name) {
        return function render() {
          return h(Icon2, { name, size: 15 });
        };
      }
      function ListScreen(props) {
        var m = props.m, t = m.t, bars = props.bars, view = props.view;
        var dense = props.dense === true;
        var records = m.data && m.data.records || [];
        var total = m.data && typeof m.data.total === "number" ? m.data.total : 0;
        var path = m.currentPath || [];
        var nodeName = path.length ? String(path[path.length - 1].name || "") : "";
        var listRef = React.useRef ? React.useRef(null) : { current: null };
        var menuS = React.useState(null), menu = menuS[0], setMenu = menuS[1];
        React.useEffect(function() {
          if (!view.needRestore || !view.needRestore.current) return void 0;
          if (!listRef.current || !records.length) return void 0;
          var target = view.scrollPos.current || 0;
          var timers = [];
          function apply() {
            var el = listRef.current;
            if (!el) return;
            if (Math.abs(el.scrollTop - target) > 1) el.scrollTop = target;
            if (!view.focusId) return;
            var card = el.querySelector('[data-task-id="' + view.focusId + '"]');
            if (card && card.focus && document.activeElement !== card) card.focus();
          }
          [16, 80, 200, 400].forEach(function(delay) {
            timers.push(setTimeout(apply, delay));
          });
          return function() {
            timers.forEach(function(id) {
              clearTimeout(id);
            });
            view.needRestore.current = false;
          };
        }, [records.length]);
        var sub = m.titleKey ? t.searchCount.replace("{n}", String(total)) : nodeName;
        var headProps = {
          t,
          selection: m.selectionMode ? {
            count: m.selectedIds.size,
            onCancel: function() {
              m.clearSelection();
              m.setSelectionMode(false);
            },
            onSelectAll: function() {
              var next = new Set(m.selectedIds);
              var allOn = records.length && records.every(function(r) {
                return next.has(String(r.id));
              });
              records.forEach(function(r) {
                if (allOn) next.delete(String(r.id));
                else next.add(String(r.id));
              });
              m.setSelectedIds(next);
            },
            onClear: function() {
              m.clearSelection();
            }
          } : null,
          total,
          title: t.records,
          sub,
          backDisabled: m.selectionMode ? false : path.length < 2,
          onBack: props.onBack,
          onTitleClick: function() {
            view.openCatalog();
          },
          searchOpen: view.searchOpen,
          searchValue: m.searchDraft,
          searchInput: function(v) {
            m.setSearchDraft(v);
          },
          searchSubmit: function() {
            m.setTitleKey(m.searchDraft);
            m.setPageNumber(1);
          },
          searchClose: function() {
            view.setSearchOpen(false);
            m.setSearchDraft("");
            m.setTitleKey("");
            m.setPageNumber(1);
          },
          onSearch: function() {
            view.setSearchOpen(!view.searchOpen);
          },
          onMore: function() {
            view.openMore();
          }
        };
        var emptyNode = h(
          "div",
          { className: "wbtc-empty" },
          h(Icon2, { name: "list", size: 26 }),
          h("div", null, m.titleKey ? t.emptySearch : t.emptyDir),
          m.titleKey ? h(
            "button",
            { type: "button", className: "wbtc-btn", onClick: function() {
              m.setSearchDraft("");
              m.setTitleKey("");
              m.setPageNumber(1);
            } },
            h(Icon2, { name: "close", size: 15 }),
            t.clear
          ) : h(
            "button",
            { type: "button", className: "wbtc-btn", onClick: props.onNew },
            h(Icon2, { name: "plus", size: 15 }),
            t.newTask
          )
        );
        var list = h(
          CL.PullRefresh,
          {
            h,
            React,
            className: "wbtc-list",
            scrollRef: listRef,
            onScroll: function(e) {
              view.scrollPos.current = e.currentTarget.scrollTop;
            },
            onRefresh: function() {
              return m.refreshList();
            },
            refreshingLabel: t.refreshing,
            releaseLabel: t.releaseRefresh,
            disabled: m.selectionMode || m.loading
          },
          h(CL.CardList, {
            h,
            React,
            items: records,
            keyOf: function(item) {
              return String(item.id);
            },
            loading: m.loading && !records.length,
            className: "wbtc-cards",
            empty: emptyNode,
            error: m.error ? t.error + m.error : null,
            onRetry: function() {
              m.refreshList();
            },
            retryLabel: t.refresh,
            onItemClick: function(item) {
              if (m.selectionMode) {
                m.toggleSelect(item.id);
                return;
              }
              props.onDetail(item, listRef.current ? listRef.current.scrollTop : 0);
            },
            // 长按就地弹快捷面板（贴着卡片，与手指位置同处）：编辑/完成/时间线/选择/删除一次到位，
            // 不用先进详情屏。单击仍由 CardRow 的 consume() 与长按分开，两者不互抢。
            onItemLongPress: function(item, point) {
              setMenu({ task: item, point: point || {} });
            },
            renderItem: function(item) {
              return h(TaskCardCompact, {
                t,
                lang: m.lang,
                task: item,
                keyword: m.titleKey,
                selectionMode: m.selectionMode,
                checked: m.selectedIds.has(String(item.id)),
                onCheck: function() {
                  m.toggleSelect(item.id);
                },
                onKeyboardOpen: function(x) {
                  if (m.selectionMode) {
                    m.toggleSelect(x.id);
                    return;
                  }
                  props.onDetail(x);
                }
              });
            }
          })
        );
        return h(
          "div",
          { className: "wbtc-screen", "data-dense": dense ? "true" : void 0 },
          h(bars.TopBar, headProps),
          m.selectionMode ? null : h(bars.ScopeRow, {
            t,
            path,
            title: t.title,
            count: total,
            onPick: function(p, i, arr) {
              m.pickPath(p, i, arr);
            },
            onCatalog: function() {
              view.openCatalog();
            },
            onFilter: function() {
              view.openFilter();
            },
            filterCount: activeCount(m.filterValue, m.filterTagIds, m.difficultyMissing)
          }),
          m.selectionMode ? null : h(
            "div",
            { className: "wbtc-chips" },
            h(bars.StatusChips, {
              t,
              lang: m.lang,
              value: m.filterValue,
              onChange: function(next) {
                m.setFilterValue(next);
                m.setPageNumber(1);
              }
            })
          ),
          m.selectionMode || dense ? null : h(bars.PresetChips, {
            t,
            lang: m.lang,
            value: m.filterValue,
            onChange: function(next) {
              m.setFilterValue(next);
              m.setPageNumber(1);
            }
          }),
          list,
          h(BottomBar, { m, onNew: props.onNew }),
          menu ? h(QM.QuickMenu, {
            h,
            React,
            x: menu.point.clientX || 0,
            y: menu.point.clientY || 0,
            // 有卡片矩形就贴卡片下沿（与卡片同位置）；拿不到时退回按下坐标。
            anchorRect: rectOf(menu.point.target),
            label: t.actions,
            width: 196,
            items: quickItems(m, props, menu.task),
            onClose: function() {
              setMenu(null);
            }
          }) : null
        );
      }
      return { ListScreen, BottomBar, activeCount, PER_PAGE };
    };
  }
});

// packages/addons/tasks/client/views/compact/detail-screen.cjs
var require_detail_screen = __commonJS({
  "packages/addons/tasks/client/views/compact/detail-screen.cjs"(exports2, module2) {
    "use strict";
    var SB = require_sticky_bar();
    module2.exports = function createDetailScreen(deps) {
      var React = deps.React, h = React.createElement;
      var Icon2 = deps.Icon;
      var TaskItem = deps.TaskItem;
      function openLike(task) {
        var s = String(task && task.status);
        return s === "0" || s === "4";
      }
      function DetailScreen(props) {
        var m = props.m, t = m.t, task = props.task, bars = props.bars, view = props.view;
        var primary = openLike(task) ? h("button", {
          type: "button",
          className: "wbtc-primary",
          onClick: function() {
            props.onDone(task);
          }
        }, h(Icon2, { name: "check", size: 17 }), t.complete) : h("button", {
          type: "button",
          className: "wbtc-primary",
          onClick: function() {
            props.onRestart(task);
          }
        }, h(Icon2, { name: "restart", size: 17 }), t.restart);
        return h(
          "div",
          { className: "wbtc-screen" },
          h(
            "div",
            { className: "wbtc-top", role: "toolbar" },
            h(bars.IconButton, { name: "left", label: t.back, onClick: props.onBack }),
            h(
              "div",
              { className: "wbtc-headtext" },
              h("div", { className: "wbtc-headtitle" }, t.detail),
              task.path && task.path.length ? h("div", { className: "wbtc-headsub" }, task.path[task.path.length - 1].name || "") : null
            ),
            h(bars.IconButton, { name: "more", label: t.more, onClick: function() {
              view.openActions(task);
            } })
          ),
          h(
            "div",
            { className: "wbtc-detail" },
            h(TaskItem, {
              task,
              t,
              lang: m.lang,
              bodyMode: m.cfg["ui.bodyMode"],
              update: m.update,
              onEdit: function(x) {
                props.onEdit(x);
              },
              onDone: function(x) {
                props.onDone(x);
              },
              onRestart: function(x) {
                props.onRestart(x);
              },
              onTimeline: function(x) {
                view.openTimeline(x);
              },
              onDelete: null,
              onPathPick: function(p, i, arr) {
                m.pickPath(p, i, arr);
              },
              onTagPick: function(id) {
                m.toggleTagId(id);
              }
            })
          ),
          h(
            SB.StickyBar,
            { h, flow: "inline", label: t.detail },
            primary,
            h("button", {
              type: "button",
              className: "wbtc-btn",
              onClick: function() {
                props.onEdit(task);
              }
            }, h(Icon2, { name: "pencil", size: 15 }), t.edit),
            openLike(task) ? h("button", {
              type: "button",
              className: "wbtc-btn",
              "aria-label": t.more,
              onClick: function() {
                view.openActions(task);
              }
            }, h(Icon2, { name: "more", size: 15 })) : null
          )
        );
      }
      return { DetailScreen, openLike };
    };
  }
});

// packages/addons/tasks/client/views/layouts/tasks-compact-view.cjs
var require_tasks_compact_view = __commonJS({
  "packages/addons/tasks/client/views/layouts/tasks-compact-view.cjs"(exports2, module2) {
    "use strict";
    module2.exports = function createCompactView(deps) {
      var React = deps.React;
      var h = React.createElement;
      var PS = require_panel_host();
      var G = require_gestures();
      var bars = require_bars()(deps);
      var panels = require_panels()(deps);
      var listScreen = require_list_screen()(deps);
      var detailScreen = require_detail_screen()(deps);
      var renderOverlays = require_tasks_overlays()(deps);
      function CompactView(props) {
        var m = props.model;
        var actions = {
          newTask: function() {
            m.setCreateState({ source: "0", originTask: null, defaultTableId: m.target ? m.target.tableId : "" });
          },
          edit: function(task2) {
            m.setEditTask(task2);
          },
          done: function(task2) {
            m.setDoneTask(task2);
          },
          restart: function(task2) {
            m.setCreateState({ source: "2", originTask: task2 });
          },
          timeline: function(task2) {
            m.setTimelineTask(task2);
          }
        };
        var store = React.useMemo(function() {
          return PS.createStore();
        }, []);
        var modelRef = React.useRef(m);
        modelRef.current = m;
        function panelModel() {
          return modelRef.current;
        }
        var searchS = React.useState(false), searchOpen = searchS[0], setSearchOpen = searchS[1];
        var screensS = React.useState([]), screens = screensS[0], setScreens = screensS[1];
        var scrollPos = React.useRef(0);
        var needRestore = React.useRef(false);
        var focusS = React.useState(""), focusId = focusS[0], setFocusId = focusS[1];
        function topScreen() {
          return screens.length ? screens[screens.length - 1] : null;
        }
        function goBack() {
          if (store.depth()) {
            store.pop();
            return;
          }
          if (screens.length) {
            var leaving = topScreen();
            setFocusId(leaving && leaving.id ? leaving.id : "");
            needRestore.current = true;
            setScreens(screens.slice(0, -1));
            return;
          }
          var path = m.currentPath || [];
          if (path.length > 1) {
            m.pickPath(path[path.length - 2], path.length - 2, path);
            return;
          }
          if (props.onExit) props.onExit();
        }
        function openDetail(task2, top) {
          if (typeof top === "number") scrollPos.current = top;
          setFocusId("");
          setScreens(screens.concat([{ kind: "detail", id: String(task2.id) }]));
        }
        function currentTask() {
          var screen2 = topScreen();
          if (!screen2 || screen2.kind !== "detail") return null;
          var records = m.data && m.data.records || [];
          for (var i = 0; i < records.length; i += 1) {
            if (String(records[i].id) === screen2.id) return records[i];
          }
          return null;
        }
        function openPanel(spec) {
          if (store.find(spec.id)) return;
          store.push(spec);
        }
        var view = {
          searchOpen,
          setSearchOpen,
          scrollPos,
          needRestore,
          focusId,
          openCatalog: function() {
            openPanel({
              id: "catalog",
              // 目录是「选完就走」的导航，不是来回翻的上下文：打开即占满整个视图（整屏面板），
              // 选叶子直接回到列表。底 sheet 只露一半时手机上既看不清层级、又挡住列表。
              kind: "full",
              title: m.t.catalog,
              render: function(arg) {
                return h(panels.CatalogBody, { m: panelModel(), close: arg.close });
              }
            });
            m.refreshTree();
          },
          openFilter: function() {
            if (!m.panelOpen) m.setPanelOpen(true);
            openPanel({
              id: "filter",
              kind: "full",
              title: m.t.filter,
              render: function() {
                return h(panels.FilterBody, { m: panelModel() });
              },
              footer: function(arg) {
                return h(panels.FilterFooter, { m: panelModel(), close: arg.close });
              }
            });
          },
          openMore: function() {
            openPanel({
              id: "more",
              kind: "bottom",
              title: m.t.more,
              render: function(arg) {
                return h(panels.MoreBody, { m: panelModel(), close: arg.close, onNew: actions.newTask });
              }
            });
          },
          openActions: function(task2) {
            if (!task2) return;
            openPanel({
              id: "actions-" + String(task2.id),
              kind: "bottom",
              title: task2.title,
              render: function(arg) {
                return h(panels.ActionsBody, {
                  m: panelModel(),
                  task: task2,
                  close: arg.close,
                  onEdit: actions.edit,
                  onDone: actions.done,
                  onRestart: actions.restart,
                  onTimeline: actions.timeline
                });
              }
            });
          },
          openTimeline: function(task2) {
            actions.timeline(task2);
            if (store.depth()) store.closeAll();
            setScreens([]);
          }
        };
        var task = currentTask();
        var swipe = G.useEdgeSwipeBack(React, {
          enabled: !!task,
          onBack: goBack,
          ignoreSelector: "[data-no-swipe-back],.wbtc-chips,.wbt-nav,.wbtc-scroll-x"
        });
        var swipeStyle = swipe.offset > 0 ? { transform: "translateX(" + swipe.offset + "px)" } : void 0;
        var base = task ? h(detailScreen.DetailScreen, {
          m,
          task,
          bars,
          view,
          onBack: goBack,
          onEdit: actions.edit,
          onDone: actions.done,
          onRestart: actions.restart
        }) : h(listScreen.ListScreen, {
          m,
          bars,
          view,
          dense: props.variant === "short",
          onBack: goBack,
          onNew: actions.newTask,
          onDetail: openDetail,
          onEdit: actions.edit,
          onDone: actions.done,
          onRestart: actions.restart,
          onTimeline: actions.timeline,
          onSelect: function(item) {
            var next = new Set(m.selectedIds);
            next.add(String(item.id));
            m.setSelectedIds(next);
            m.setSelectionMode(true);
          }
        });
        var screen = h("div", Object.assign({
          className: "wbtc-swipe",
          "data-swiping": swipe.offset > 0 ? "true" : void 0,
          style: swipeStyle
        }, swipe.handlers), base);
        return h(
          "div",
          { className: "wbt-root wbtc" },
          h(PS.PanelHost, { h, React, store }, screen),
          renderOverlays(m)
        );
      }
      return CompactView;
    };
  }
});

// packages/addons/tasks/client/views/tasks-view.cjs
var require_tasks_view = __commonJS({
  "packages/addons/tasks/client/views/tasks-view.cjs"(exports2, module2) {
    module2.exports = function createTasksView(deps) {
      var React = deps.React, configClient = deps.configClient, CFG_FALLBACK = deps.CFG_FALLBACK, COPY = deps.COPY;
      var h = React.createElement;
      var useTasksState = require_tasks_state();
      var TasksWideLayout = require_tasks_wide_layout()(deps);
      var TasksCompactView = require_tasks_compact_view()(deps);
      var COMPACT_VARIANTS = { compact: 1, short: 1, "org-compact": 1 };
      function TasksView(props) {
        var lang = props.lang === "en" ? "en" : "zh";
        var cfg = configClient.useConfig(props.api, "tasks", CFG_FALLBACK);
        if (!cfg.ready) {
          return h("div", { style: { padding: "48px", textAlign: "center", fontSize: "12.5px", opacity: 0.6 } }, lang === "en" ? "Loading\u2026" : "\u8F7D\u5165\u4E2D\u2026");
        }
        return h(TasksViewBody, Object.assign({}, props, { cfg: cfg.values }));
      }
      function TasksViewBody(props) {
        var lang = props.lang === "en" ? "en" : "zh";
        var t = COPY[lang];
        var compact = !!COMPACT_VARIANTS[String(props.variant || "")];
        var model = useTasksState({
          React,
          api: props.api,
          cfg: props.cfg || {},
          viewParams: props.viewParams,
          lang,
          t,
          allTables: deps.allTables,
          treeWalk: deps.treeWalk,
          cx: deps.cx,
          Icon: deps.Icon,
          TreeNode: deps.TreeNode,
          TagFilter: deps.TagFilter,
          injectCss: deps.injectCss,
          compact
        });
        return compact ? h(TasksCompactView, { model, h, variant: props.variant }) : TasksWideLayout({ model, h });
      }
      return TasksView;
    };
  }
});

// packages/addons/tasks/client/timeline/timeline-add-members.cjs
var require_timeline_add_members = __commonJS({
  "packages/addons/tasks/client/timeline/timeline-add-members.cjs"(exports2, module2) {
    "use strict";
    var createOverlay = require_overlay();
    module2.exports = function(React) {
      var h = React.createElement, result = require_timeline_controls()(React).result;
      var Overlay = createOverlay({
        maskClass: "wbt-modal-mask",
        dialogClass: "wbt-modal",
        ariaLabelOf: function(props) {
          return require_timeline_copy()(props.t)("\u6DFB\u52A0\u5DF2\u6709\u4EFB\u52A1");
        },
        closeOnMask: false
      });
      return function AddMembers(p) {
        var tr = require_timeline_copy()(p.t);
        var qs = React.useState(""), query = qs[0], setQuery = qs[1];
        var ds = React.useState({ records: [], total: 0 }), data = ds[0], setData = ds[1];
        var ps = React.useState(1), page = ps[0], setPage = ps[1];
        var ss = React.useState([]), selected = ss[0], setSelected = ss[1];
        var es = React.useState(""), error = es[0], setError = es[1];
        var bs = React.useState(false), busy = bs[0], setBusy = bs[1];
        React.useEffect(function() {
          var cancelled = false;
          setError("");
          p.api.call("tasks.list", { titleKey: query, pageNumber: page, pageSize: 20, statuses: [] }).then(result).then(function(r) {
            if (!cancelled) setData(r);
          }).catch(function(e) {
            if (!cancelled) setError(String(e.message || e));
          });
          return function() {
            cancelled = true;
          };
        }, [p.api, query, page]);
        function submit() {
          if (busy || !selected.length) return;
          setBusy(true);
          p.api.call("tasks.timelineRefactor", { ids: selected, timelineId: p.timelineId }).then(result).then(p.onSaved).catch(function(e) {
            setError(String(e.message || e));
            setBusy(false);
          });
        }
        return h(
          Overlay,
          { onClose: p.onClose, closeOnEscape: !busy, closeOnMask: false },
          h("h3", null, tr("\u6DFB\u52A0\u5DF2\u6709\u4EFB\u52A1")),
          h("p", null, tr("\u9009\u4E2D\u7684\u4EFB\u52A1\u5C06\u5173\u8054\u5230\u6B64\u65F6\u95F4\u7EBF\uFF1B\u539F\u6709\u5173\u8054\u4F1A\u88AB\u66FF\u6362\u3002")),
          h("input", { className: "wbt-input", "aria-label": tr("\u641C\u7D22\u5DF2\u6709\u4EFB\u52A1"), value: query, onChange: function(e) {
            setQuery(e.target.value);
            setPage(1);
          } }),
          h("div", { style: { maxHeight: "40vh", overflow: "auto" } }, (data.records || []).map(function(x) {
            return h("label", { key: x.id, className: "wbt-bpick" }, h("input", { type: "checkbox", checked: selected.indexOf(x.id) >= 0, onChange: function(e) {
              setSelected(e.target.checked ? selected.concat(x.id) : selected.filter(function(id) {
                return id !== x.id;
              }));
            } }), x.title);
          })),
          h("div", { className: "wbt-timeline-pager" }, h("button", { disabled: page <= 1, onClick: function() {
            setPage(page - 1);
          } }, tr("\u4E0A\u4E00\u9875")), h("span", null, page), h("button", { disabled: page * 20 >= data.total, onClick: function() {
            setPage(page + 1);
          } }, tr("\u4E0B\u4E00\u9875"))),
          error ? h("p", { role: "alert" }, error) : null,
          h("div", { className: "wbt-modal-foot" }, h("button", { className: "wbt-btn", disabled: busy, onClick: p.onClose }, tr("\u53D6\u6D88")), h("button", { className: "wbt-btn primary", disabled: busy || !selected.length, onClick: submit }, tr("\u5173\u8054\u4EFB\u52A1 (") + selected.length + ")"))
        );
      };
    };
  }
});

// packages/addons/tasks/client/timeline/timeline-merge.cjs
var require_timeline_merge = __commonJS({
  "packages/addons/tasks/client/timeline/timeline-merge.cjs"(exports2, module2) {
    "use strict";
    var DS = require_dropdown_select();
    var createOverlay = require_overlay();
    module2.exports = function(React) {
      var h = React.createElement;
      var Overlay = createOverlay({
        maskClass: "wbt-modal-mask",
        dialogClass: "wbt-modal",
        ariaLabelOf: function(p) {
          return p.t.timelineMerge;
        },
        // 合并是不可逆操作，点遮罩不关闭；保存中 Esc 也不关闭。
        closeOnMask: false
      });
      return function Merge(props) {
        var t = props.t, targetS = React.useState(props.items[0].timelineKey), target = targetS[0], setTarget = targetS[1];
        var previewS = React.useState(null), preview = previewS[0], setPreview = previewS[1];
        var busyS = React.useState(false), busy = busyS[0], setBusy = busyS[1];
        var errorS = React.useState(""), error = errorS[0], setError = errorS[1];
        var pending = React.useRef(false);
        function submit(dryRun) {
          if (pending.current || !dryRun && preview === null) return;
          pending.current = true;
          setBusy(true);
          setError("");
          props.api.call("tasks.timelineRefactor", { timelineKeys: props.items.map(function(x) {
            return x.timelineKey;
          }), timelineKey: target, dryRun }).then(function(r) {
            if (!r || !r.ok) throw new Error(r && r.error || "Request failed");
            if (dryRun) setPreview(r.result);
            else props.onMerged();
          }).catch(function(e) {
            setError(String(e.message || e));
            setPreview(null);
          }).finally(function() {
            pending.current = false;
            setBusy(false);
          });
        }
        return h(
          Overlay,
          { onClose: props.onClose, closeOnEscape: !busy, closeOnMask: false, autoFocus: false },
          h("h3", null, t.timelineMerge),
          h("p", null, t.timelineMergeHint),
          h(
            "label",
            { className: "wbt-field" },
            h("span", null, t.timelineTarget),
            h(DS.Select, { className: "wbt-input", autoFocus: true, disabled: busy, value: target, onChange: function(e) {
              setTarget(e.target.value);
              setPreview(null);
            } }, props.items.map(function(x) {
              return h("option", { key: x.timelineKey, value: x.timelineKey }, x.title || x.timelineKey);
            }))
          ),
          preview !== null ? h("p", { role: "status" }, t.timelinePreviewCount.replace("{n}", preview.wouldUpdate)) : null,
          error ? h("p", { role: "alert", className: "wbt-err" }, t.error + error) : null,
          h(
            "div",
            { className: "wbt-modal-foot" },
            h("button", { className: "wbt-btn", disabled: busy, onClick: props.onClose }, t.cancel),
            h("button", { className: "wbt-btn primary", disabled: busy, onClick: function() {
              submit(preview === null);
            } }, busy ? t.loading : preview === null ? t.timelinePreview : t.timelineConfirm)
          )
        );
      };
    };
  }
});

// packages/addons/tasks/client/views/timeline-view.cjs
var require_timeline_view = __commonJS({
  "packages/addons/tasks/client/views/timeline-view.cjs"(exports2, module2) {
    "use strict";
    module2.exports = function(deps) {
      var React = deps.React, h = React.createElement, COPY = deps.COPY;
      var controls = require_timeline_controls()(React), AddMembers = require_timeline_add_members()(React);
      var DV = require_display_variants();
      var Merge = require_timeline_merge()(React);
      var MemberRows = require_timeline_member_rows()(React, deps.statusInfo);
      var TaskPreview = require_task_preview()(React, deps.TaskItem);
      var receipts = require_ownership();
      var splitTitle = require_timeline_title();
      var Highlight = require_highlight2()(React);
      var SW = require_switch();
      function result(r) {
        if (!r || !r.ok) throw new Error(r && r.error || "Request failed");
        return r.result;
      }
      function pageData(r) {
        return { records: r.records || [], total: Number(r.total) || 0 };
      }
      function Pager(p) {
        return h(
          "nav",
          { className: "wbt-timeline-pager", "aria-label": p.label },
          h("button", { className: "wbt-btn", disabled: p.busy || p.page <= 1, onClick: function() {
            p.set(p.page - 1);
          }, "aria-label": p.t.timelinePrevious }, "\u2039"),
          h("span", null, p.t.page + " " + p.page + " / " + Math.max(1, Math.ceil(p.total / 20)) + " \xB7 " + p.t.total + " " + p.total),
          h("button", { className: "wbt-btn", disabled: p.busy || p.page * 20 >= p.total, onClick: function() {
            p.set(p.page + 1);
          }, "aria-label": p.t.timelineNext }, "\u203A")
        );
      }
      function TimelineView(props) {
        var lang = props.lang === "en" ? "en" : "zh", t = COPY[lang], api = props.api;
        var compact = DV.isCompact(props.display);
        var tr = require_timeline_copy()(t);
        var queryS = React.useState(""), query = queryS[0], setQuery = queryS[1];
        var draftS = React.useState(""), draft = draftS[0], setDraft = draftS[1];
        var singleS = React.useState(true), single = singleS[0], setSingle = singleS[1];
        var pageS = React.useState(1), page = pageS[0], setPage = pageS[1];
        var dataS = React.useState({ records: [], total: 0 }), data = dataS[0], setData = dataS[1];
        var busyS = React.useState(true), busy = busyS[0], setBusy = busyS[1];
        var errorS = React.useState(""), error = errorS[0], setError = errorS[1];
        var activeS = React.useState(null), active = activeS[0], setActive = activeS[1];
        var membersS = React.useState(null), loaded = membersS[0], setMembers = membersS[1];
        var memberBusyS = React.useState(false), memberBusy = memberBusyS[0], setMemberBusy = memberBusyS[1];
        var memberErrorS = React.useState(""), memberError = memberErrorS[0], setMemberError = memberErrorS[1];
        var refreshS = React.useState(0), refresh = refreshS[0], setRefresh = refreshS[1];
        var multiS = React.useState(false), multi = multiS[0], setMulti = multiS[1];
        var selectedS = React.useState([]), selected = selectedS[0], setSelected = selectedS[1];
        var mergeS = React.useState(false), merge = mergeS[0], setMerge = mergeS[1];
        var detailS = React.useState(null), detail = detailS[0], setDetail = detailS[1];
        var treeS = React.useState([]), tree = treeS[0], setTree = treeS[1];
        var listRef = React.useRef(null), mergeButton = React.useRef(null), detailTrigger = React.useRef(null);
        var createdRef = React.useRef(null);
        var activeKey = active && active.timelineKey;
        var members = loaded && loaded.key === activeKey ? loaded.rows : [];
        var heading = splitTitle(active && active.title);
        var editorS = React.useState(null), editor = editorS[0], setEditor = editorS[1];
        var addS = React.useState(false), adding = addS[0], setAdding = addS[1];
        var deleteS = React.useState(false), deleting = deleteS[0], setDeleting = deleteS[1];
        var writeS = React.useState(false), writing = writeS[0], setWriting = writeS[1];
        var editS = React.useState(null), editTask = editS[0], setEditTask = editS[1];
        var doneS = React.useState(null), doneTask = doneS[0], setDoneTask = doneS[1];
        var timelineS = React.useState(null), timelineTask = timelineS[0], setTimelineTask = timelineS[1];
        var createS = React.useState(null), createState = createS[0], setCreateState = createS[1];
        var toastS = React.useState(""), toast = toastS[0], setToast = toastS[1];
        var cfg = deps.configClient.useConfig(api, "tasks", deps.CFG_FALLBACK).values;
        React.useEffect(function() {
          deps.injectCss();
        }, []);
        React.useEffect(function() {
          var cancelled = false;
          setBusy(true);
          setError("");
          api.call("tasks.timelines", { titleKey: query, includeSingletons: single, pageNumber: page, pageSize: 20 }).then(result).then(function(r) {
            if (cancelled) return;
            var next = pageData(r);
            setData(next);
            setBusy(false);
            if (page > 1 && !next.records.length) {
              setPage(Math.max(1, Math.ceil(next.total / 20)));
              return;
            }
            setActive(function(old) {
              var created = createdRef.current;
              createdRef.current = null;
              return next.records.find(function(x) {
                return (created || old) && x.timelineKey === (created || old).timelineKey;
              }) || created || next.records[0] || null;
            });
          }).catch(function(e) {
            if (!cancelled) {
              setBusy(false);
              setError(String(e.message || e));
            }
          });
          return function() {
            cancelled = true;
          };
        }, [api, query, single, page, refresh]);
        React.useEffect(function() {
          var cancelled = false;
          setMemberError("");
          setMembers(null);
          if (!activeKey) {
            setMemberBusy(false);
            return;
          }
          setMemberBusy(true);
          api.call("tasks.timeline", { timelineKey: activeKey }).then(result).then(function(rows) {
            if (!cancelled) {
              setMembers({ key: activeKey, rows });
              setMemberBusy(false);
            }
          }).catch(function(e) {
            if (!cancelled) {
              setMemberBusy(false);
              setMemberError(String(e.message || e));
            }
          });
          return function() {
            cancelled = true;
          };
        }, [api, activeKey, refresh]);
        React.useEffect(function() {
          if (!editTask && !createState) return;
          var cancelled = false;
          api.call("taskNodes.tree", {}).then(result).then(function(r) {
            if (!cancelled) setTree(Array.isArray(r) ? r : []);
          }).catch(function() {
          });
          return function() {
            cancelled = true;
          };
        }, [api, !!editTask, !!createState]);
        React.useEffect(function() {
          if (!toast) return;
          var timer = setTimeout(function() {
            setToast("");
          }, 2600);
          return function() {
            clearTimeout(timer);
          };
        }, [toast]);
        function reload() {
          setRefresh(function(n) {
            return n + 1;
          });
        }
        function choose(item, toggle) {
          if (busy) return;
          setActive(item);
          if (toggle && item.taskCount > 0) setSelected(function(old) {
            return old.some(function(x) {
              return x.timelineKey === item.timelineKey;
            }) ? old.filter(function(x) {
              return x.timelineKey !== item.timelineKey;
            }) : old.concat(item);
          });
        }
        function keyboard(e, index) {
          if (e.target.type === "checkbox") return;
          var next = index;
          if (e.key === "ArrowDown") next = Math.min(data.records.length - 1, index + 1);
          else if (e.key === "ArrowUp") next = Math.max(0, index - 1);
          else if (e.key === "Home") next = 0;
          else if (e.key === "End") next = data.records.length - 1;
          else if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            choose(data.records[index], multi);
            return;
          } else return;
          e.preventDefault();
          choose(data.records[next], false);
          var node = listRef.current && listRef.current.querySelectorAll('[role="option"]')[next];
          if (node) {
            node.focus({ preventScroll: true });
            node.scrollIntoView({ block: "nearest" });
          }
        }
        function closeDetail() {
          setDetail(null);
          if (detailTrigger.current) detailTrigger.current.focus({ preventScroll: true });
        }
        function openPreview(member) {
          api.call("tasks.get", { id: member.id }).then(function(r) {
            setDetail(r && r.ok && r.result && r.result.task ? r.result.task : member);
          }).catch(function() {
            setDetail(member);
          });
        }
        function say(message) {
          setToast(String(message || ""));
        }
        function refreshDetail(id) {
          api.call("tasks.get", { id }).then(result).then(function(r) {
            setDetail(function(old) {
              return old && String(old.id) === String(id) ? r.task : old;
            });
          }).catch(function() {
          });
        }
        function updateTask(task, patch) {
          api.call("tasks.update", Object.assign({ id: task.id }, patch)).then(result).then(function() {
            refreshDetail(task.id);
            createdRef.current = active;
            reload();
          }).catch(function(e) {
            say(String(e && e.message || e));
          });
        }
        function removeTask(task) {
          if (cfg["ui.confirmDelete"] !== false && !window.confirm(t.deleteTaskConfirm)) return;
          api.call("tasks.delete", { id: task.id }).then(result).then(function() {
            setDetail(null);
            say(t.deleted);
            createdRef.current = active;
            reload();
          }).catch(function(e) {
            say(String(e && e.message || e));
          });
        }
        function savedTask(result2) {
          if (result2) say(receipts.receipt(result2));
        }
        function closeMerge() {
          setMerge(false);
          if (mergeButton.current) mergeButton.current.focus({ preventScroll: true });
        }
        return h(
          "div",
          { className: "wbt-root wbt-timeline-view" + (compact ? " wbt-compact" : ""), "data-wb-layout": compact ? "compact" : "wide" },
          h(
            "div",
            { className: "wbt-timeline-toolbar" },
            h(
              "div",
              { className: "wbt-timeline-toolbar-main" },
              h(
                "form",
                { className: "wbt-timeline-search", onSubmit: function(e) {
                  e.preventDefault();
                  setPage(1);
                  setQuery(draft.trim());
                } },
                h("input", { className: "wbt-input", value: draft, "aria-label": t.timelineSearch, placeholder: t.timelineSearch, onChange: function(e) {
                  setDraft(e.target.value);
                } }),
                h("button", { className: "wbt-btn", type: "submit" }, t.timelineSearchButton)
              ),
              h(SW.Switch, { h, checked: !!single, label: t.timelineSingletons, onChange: function(next) {
                setSingle(next);
                setPage(1);
              } })
            ),
            h(
              "div",
              { className: "wbt-timeline-toolbar-actions" },
              h("button", { className: "wbt-btn primary", onClick: function() {
                setEditor({});
              } }, tr("\u65B0\u5EFA\u65F6\u95F4\u7EBF")),
              h("button", { className: "wbt-btn", onClick: function() {
                setMulti(!multi);
                setSelected([]);
              }, "aria-pressed": multi }, multi ? t.cancelSelect : t.select),
              multi ? h("button", { ref: mergeButton, className: "wbt-btn", disabled: selected.length < 2 || busy, onClick: function() {
                setMerge(true);
              } }, t.timelineMerge + " (" + selected.length + ")") : null,
              h("button", { className: "wbt-btn", disabled: busy, onClick: reload }, t.refresh)
            )
          ),
          h(
            "div",
            { className: "wbt-timeline-columns" },
            h(
              "section",
              { className: "wbt-timeline-left", "aria-label": t.timeline },
              error ? h("p", { role: "alert", className: "wbt-err" }, t.error + error) : null,
              h("div", { ref: listRef, className: "wbt-timeline-list", role: "listbox", "aria-label": t.timeline, "aria-multiselectable": multi, "aria-busy": busy }, data.records.map(function(item, i) {
                var excerpt = String(item.description || "").trim().split(/\r?\n/)[0];
                var isActive = activeKey === item.timelineKey, checked = selected.some(function(x) {
                  return x.timelineKey === item.timelineKey;
                });
                return h(
                  "div",
                  {
                    key: item.timelineKey,
                    role: "option",
                    tabIndex: isActive || !activeKey && i === 0 ? 0 : -1,
                    "aria-selected": multi ? checked : isActive,
                    "aria-current": isActive ? "true" : void 0,
                    className: "wbt-timeline-option" + (isActive ? " current" : ""),
                    onClick: function() {
                      choose(item, multi);
                      setDeleting(false);
                    },
                    onKeyDown: function(e) {
                      keyboard(e, i);
                    }
                  },
                  h("div", { className: "wbt-timeline-option-title" }, multi ? h("input", { type: "checkbox", checked, disabled: busy || !item.taskCount, "aria-label": item.title || tr("\u672A\u547D\u540D\u65F6\u95F4\u7EBF"), onClick: function(e) {
                    e.stopPropagation();
                  }, onChange: function() {
                    choose(item, true);
                  } }) : null, h("strong", null, h(Highlight, { text: item.title || tr("\u672A\u547D\u540D\u65F6\u95F4\u7EBF"), keyword: query }))),
                  excerpt ? h("span", { className: "wbt-timeline-excerpt", title: item.description }, h(Highlight, { text: Array.from(excerpt).slice(0, 90).join(""), keyword: query })) : null,
                  h("span", null, t.timelineTasks + " " + item.taskCount + " \xB7 " + t.timelineOpen + " " + item.openCount + " \xB7 " + t.timelineDone + " " + item.doneCount + " \xB7 " + t.timelineActivity + " " + (item.lastActivityDate || "\u2014"))
                );
              })),
              busy ? h("p", { role: "status" }, t.loading) : !error && !data.records.length ? h("p", { className: "wbt-empty", role: "status" }, query ? t.timelineSearchEmpty.replace("{query}", function() {
                return query;
              }) : t.timelineEmpty) : null,
              h(Pager, { t, label: t.timeline, busy, page, total: data.total, set: setPage })
            ),
            h(
              "section",
              { className: "wbt-timeline-right", "aria-label": t.timelineMembers, "aria-busy": memberBusy },
              heading.eyebrow ? h("div", { className: "wbt-timeline-eyebrow" }, heading.eyebrow) : null,
              h("h3", null, active ? heading.title || tr("\u672A\u547D\u540D\u65F6\u95F4\u7EBF") : t.timelineMembers),
              active ? h(
                "div",
                { className: "wbt-timeline-summary" },
                h("div", { className: "wbt-desc wbt-timeline-desc" }, active.description || tr("\u6682\u65E0\u63CF\u8FF0")),
                h(
                  "div",
                  { className: "wbt-timeline-actions" },
                  h("button", { className: "wbt-btn primary", onClick: function() {
                    setEditor(active);
                  } }, tr("\u7F16\u8F91\u65F6\u95F4\u7EBF")),
                  h("button", { className: "wbt-btn", onClick: function() {
                    setAdding(true);
                  } }, tr("\u6DFB\u52A0\u5DF2\u6709\u4EFB\u52A1")),
                  h("button", { className: "wbt-timeline-id", title: tr("\u590D\u5236 ID") + " \xB7 " + activeKey, "aria-label": tr("\u590D\u5236 ID"), onClick: function() {
                    navigator.clipboard.writeText(activeKey).catch(function(e) {
                      setMemberError(String(e));
                    });
                  } }, h("code", null, activeKey), h("span", { "aria-hidden": true }, "\u29C9")),
                  h("button", { className: "wbt-btn wbt-act-del", onClick: function() {
                    setDeleting(true);
                  } }, tr("\u5220\u9664\u65F6\u95F4\u7EBF"))
                ),
                deleting ? h(
                  "div",
                  { role: "alert", className: "wbt-timeline-confirm" },
                  tr("\u5220\u9664\u65F6\u95F4\u7EBF\u5C06\u79FB\u51FA\u5168\u90E8\u6210\u5458\uFF0C\u4FDD\u7559\u4EFB\u52A1\u53CA\u91CD\u542F\u94FE\u3002"),
                  h("button", { className: "wbt-btn", disabled: writing, onClick: function() {
                    setDeleting(false);
                  } }, tr("\u53D6\u6D88\u5220\u9664")),
                  h("button", { className: "wbt-btn", disabled: writing, onClick: function() {
                    setWriting(true);
                    api.call("taskTimelines.delete", { timelineId: activeKey }).then(result).then(function() {
                      setDeleting(false);
                      setSelected([]);
                      reload();
                    }).catch(function(e) {
                      setMemberError(String(e.message || e));
                    }).finally(function() {
                      setWriting(false);
                    });
                  } }, tr("\u786E\u8BA4\u5220\u9664\u65F6\u95F4\u7EBF"))
                ) : null
              ) : null,
              memberError ? h("p", { role: "alert", className: "wbt-err" }, t.error + memberError) : null,
              memberBusy ? h("p", { role: "status" }, t.loading) : h(MemberRows, {
                rows: members,
                lang,
                disabled: writing,
                onOpen: function(task, e) {
                  detailTrigger.current = e.currentTarget;
                  setDetail(task);
                },
                onRemove: function(task) {
                  setWriting(true);
                  api.call("taskTimelines.detach", { taskId: task.id }).then(result).then(function() {
                    createdRef.current = active;
                    reload();
                  }).catch(function(e) {
                    setMemberError(String(e.message || e));
                  }).finally(function() {
                    setWriting(false);
                  });
                }
              }),
              !memberBusy && !memberError && !members.length ? h("p", { className: "wbt-empty" }, active ? tr("\u6682\u65E0\u53EF\u663E\u793A\u6210\u5458") : t.timelineEmpty) : null,
              active ? h("div", { className: "wbt-timeline-member-footer" }, h("span", null, t.timelineOrder), loaded && loaded.key === activeKey ? h("span", null, t.total + " " + members.length) : null) : null
            )
          ),
          editor ? h(controls.Editor, { api, t, item: editor.timelineKey ? editor : null, onClose: function() {
            setEditor(null);
          }, onSaved: function(line) {
            setEditor(null);
            setSingle(true);
            setDraft("");
            setQuery("");
            setPage(1);
            createdRef.current = Object.assign({}, line, { timelineKey: line.timelineId || line.timelineKey || line.id });
            setActive(createdRef.current);
            reload();
          } }) : null,
          adding && active ? h(AddMembers, { api, t, timelineId: activeKey, onClose: function() {
            setAdding(false);
          }, onSaved: function() {
            setAdding(false);
            createdRef.current = active;
            reload();
          } }) : null,
          merge ? h(Merge, { api, t, items: selected, onClose: closeMerge, onMerged: function() {
            closeMerge();
            setSelected([]);
            setMulti(false);
            reload();
          } }) : null,
          editTask ? h(deps.EditModal, {
            key: "edit-" + editTask.id,
            api,
            t,
            lang,
            task: editTask,
            tree,
            onClose: function() {
              setEditTask(null);
            },
            onSaved: function(result2) {
              var id = editTask.id;
              setEditTask(null);
              savedTask(result2);
              refreshDetail(id);
              createdRef.current = active;
              reload();
            }
          }) : null,
          doneTask ? h(deps.DoneModal, {
            key: "done-" + doneTask.id,
            t,
            api,
            task: doneTask,
            onClose: function() {
              setDoneTask(null);
            },
            onDone: function() {
              setDoneTask(null);
              closeDetail();
              say(t.doneSuccess);
              createdRef.current = active;
              reload();
            },
            onError: function(e) {
              setDoneTask(null);
              say(String(e));
            }
          }) : null,
          timelineTask ? h(deps.TimelineModal, {
            key: "tl-" + timelineTask.id,
            t,
            api,
            task: timelineTask,
            onChanged: reload,
            refreshKey: refresh,
            onClose: function() {
              setTimelineTask(null);
              setDetail(null);
            },
            // 弹窗里的成员行同样只开预览：弹窗保持挂载，页码与滚动不丢。
            onOpen: function(member, e) {
              detailTrigger.current = e && e.currentTarget;
              openPreview(member);
            },
            onCreateTimeline: function(originTask) {
              setTimelineTask(null);
              setDetail(null);
              setCreateState({ source: "1", originTask, defaultTableId: originTask.tableId });
            }
          }) : null,
          // 预览渲染在时间线弹窗之后，叠在它上面：Esc 只关预览，弹窗与分页原样保留。
          detail && !editTask ? h(TaskPreview, {
            key: "preview-" + detail.id,
            t,
            task: detail,
            onClose: closeDetail,
            cardProps: {
              task: detail,
              t,
              lang,
              keyword: "",
              bodyMode: cfg["ui.bodyMode"],
              update: updateTask,
              onEdit: function(task) {
                closeDetail();
                setEditTask(task);
              },
              onDone: function(task) {
                closeDetail();
                setDoneTask(task);
              },
              onRestart: function(task) {
                closeDetail();
                setCreateState({ source: "2", originTask: task });
              },
              onTimeline: function(task) {
                closeDetail();
                setTimelineTask(task);
              },
              onDelete: removeTask
            }
          }) : null,
          createState ? h(deps.CreateModal, {
            key: (createState.source || "0") + "-" + (createState.originTask && createState.originTask.id || ""),
            t,
            api,
            tree,
            source: createState.source,
            originTask: createState.originTask,
            defaultTableId: createState.defaultTableId,
            defaults: { priority: cfg["form.defaultPriority"], difficulty: cfg["form.defaultDifficulty"], targetOffset: cfg["form.defaultTargetOffset"] },
            onClose: function() {
              setCreateState(null);
            },
            onCreated: function(result2) {
              setCreateState(null);
              savedTask(result2);
              createdRef.current = active;
              reload();
            }
          }) : null,
          toast ? h("div", { className: "wbt-toast" }, toast) : null
        );
      }
      return TimelineView;
    };
  }
});

// packages/addons/tasks/client/client.src.cjs
(function() {
  "use strict";
  var host = window.__WB_HOST__;
  if (!host) {
    console.error("[wb-addon-tasks] \u5BBF\u4E3B\u6865 window.__WB_HOST__ \u4E0D\u5B58\u5728\uFF0C\u89C6\u56FE\u672A\u6CE8\u518C");
    module.exports = { name: "dsh-workbench-tasks", inject: [], apply: function() {
    } };
    return;
  }
  var limits = require_limits();
  var React = require("react");
  var h = React.createElement;
  var TagFilter = require_tagfilter();
  var WorkspaceFilter = require_workspacefilter();
  var statsView = require_stats();
  var configClient = require_config_client();
  var COPY = require_copy();
  function hostHasAddon(id) {
    var list = host.addons;
    if (!Array.isArray(list)) return true;
    return list.some(function(a) {
      return a && a.id === id && a.enabled !== false;
    });
  }
  var STATUS = {
    "0": { zh: "\u5DF2\u5F00\u542F", en: "Active", cls: "active" },
    "1": { zh: "\u5DF2\u5173\u95ED", en: "Closed", cls: "shutdown" },
    "2": { zh: "\u5DF2\u5B8C\u6210", en: "Done", cls: "done" },
    "3": { zh: "\u5DF2\u91CD\u542F", en: "Restarted", cls: "restarted" },
    "4": { zh: "\u5DF2\u63A5\u53D6", en: "Claimed", cls: "claimed" }
  };
  var icons = require_icons2(), ICONS = icons.ICONS, Icon2 = icons.Icon;
  var createOverlay = require_overlay();
  var workspaceView = require_workspace_view()({ React, Icon: Icon2, createOverlay });
  function tabIcon(name) {
    return function TasksTabIcon() {
      return React.createElement(Icon2, { name, size: 14 });
    };
  }
  function Countdown(props) {
    var s = React.useState(Date.now());
    var now = s[0];
    var setNow = s[1];
    React.useEffect(function() {
      var id = setInterval(function() {
        setNow(Date.now());
      }, 1e3);
      return function() {
        clearInterval(id);
      };
    }, []);
    var diff = props.target - now;
    var over = diff < 0;
    var total = Math.floor(Math.abs(diff) / 1e3);
    var pad = function(n) {
      return (n < 10 ? "0" : "") + n;
    };
    var text = (over ? "\u903E\u671F " : "") + pad(Math.floor(total / 3600)) + ":" + pad(Math.floor(total % 3600 / 60)) + ":" + pad(total % 60);
    return h("span", {
      className: "wbt-countdown" + (over ? " overdue" : diff < 36e5 ? " soon" : ""),
      title: over ? "\u5DF2\u8D85\u8FC7\u8BA1\u5212\u5B8C\u6210\u65F6\u95F4" : "\u8DDD\u8BA1\u5212\u5B8C\u6210"
    }, h(Icon2, { name: "clock", size: 11 }), h("span", { className: "wbt-cd-num" }, text));
  }
  var injectCss = require_inject_css();
  function cx() {
    return Array.prototype.filter.call(arguments, Boolean).join(" ");
  }
  function addDays(n) {
    var d = /* @__PURE__ */ new Date();
    d.setDate(d.getDate() + Number(n || 0));
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function today() {
    var d = /* @__PURE__ */ new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function daysBetween(dateText) {
    if (!dateText) return null;
    var d = /* @__PURE__ */ new Date(String(dateText) + "T00:00:00");
    if (Number.isNaN(d.getTime())) return null;
    var n = /* @__PURE__ */ new Date();
    n.setHours(0, 0, 0, 0);
    return Math.round((d.getTime() - n.getTime()) / 864e5);
  }
  function splitTags(text) {
    var out = [];
    String(text || "").split(/[,，]/).forEach(function(x) {
      var v = String(x).trim();
      if (v && out.indexOf(v) < 0) out.push(v);
    });
    return out;
  }
  function tagNames(task) {
    return (task && task.tags ? task.tags : []).map(function(x) {
      return String(x.name || "");
    }).filter(Boolean);
  }
  function statusInfo(id) {
    return STATUS[String(id)] || STATUS["0"];
  }
  function treeFlat(nodes, depth, out) {
    var arr = out || [];
    for (var i = 0; i < (nodes || []).length; i++) {
      var n = nodes[i];
      arr.push({ id: String(n.id), name: n.name, type: String(n.type), depth: depth || 0 });
      if (n.children && n.children.length) treeFlat(n.children, (depth || 0) + 1, arr);
    }
    return arr;
  }
  function treeWalk(nodes, depth, out) {
    var arr = out || [];
    for (var i = 0; i < (nodes || []).length; i++) {
      var n = nodes[i];
      arr.push({ node: n, depth: depth || 0 });
      if (n.children && n.children.length) treeWalk(n.children, (depth || 0) + 1, arr);
    }
    return arr;
  }
  function findFirstTable(nodes) {
    for (var i = 0; i < (nodes || []).length; i++) {
      var n = nodes[i];
      if (String(n.type) === "1") return n;
      var found = findFirstTable(n.children || []);
      if (found) return found;
    }
    return null;
  }
  function findNode(nodes, id) {
    for (var i = 0; i < (nodes || []).length; i++) {
      var n = nodes[i];
      if (String(n.id) === String(id)) return n;
      var found = findNode(n.children || [], id);
      if (found) return found;
    }
    return null;
  }
  function allTables(nodes) {
    return treeFlat(nodes).filter(function(n) {
      return n.type === "1";
    });
  }
  function pClass(n) {
    return n >= 6 ? "high" : n >= 3 ? "mid" : "low";
  }
  function stars(n) {
    var v = Number(n || 0);
    var full = Math.floor(v);
    var half = v - full >= 0.5;
    var out = "";
    for (var i = 0; i < full; i++) out += "\u2605";
    if (half) out += "\u2BEA";
    for (var j = full + (half ? 1 : 0); j < 5; j++) out += "\u2606";
    return out;
  }
  function pathIcon(type) {
    var code = String(type);
    return code === "1" ? "table" : code === "2" ? "house" : "folder";
  }
  function PathCrumbs(props) {
    var path = props.path || [];
    if (!path.length) return null;
    return h("div", { className: "wbt-path" }, path.map(function(p, i) {
      return h(
        React.Fragment,
        { key: p.id + "-" + i },
        i > 0 ? h("span", { className: "sep", children: "\u203A" }) : null,
        h("button", {
          type: "button",
          title: p.name || p.id,
          onClick: function(e) {
            e.stopPropagation();
            if (props.onPick) props.onPick(p, i, path);
          }
        }, h(Icon2, { name: pathIcon(p.type), size: 11 }), h("span", null, p.name || p.id))
      );
    }));
  }
  var TaskItem = require_task_item()({
    React,
    statusInfo,
    stars,
    pClass,
    today,
    daysBetween,
    cx,
    Icon: Icon2,
    Countdown,
    PathCrumbs,
    // 任务详情也开 item.actions 落点：来源插件把「回到原处」挂进来。
    Slot: host.Slot
  });
  function TreeNode(props) {
    var node = props.node;
    var t = props.t;
    var expanded = props.expanded;
    var isExpanded = expanded.has(String(node.id));
    var hasKids = node.children && node.children.length > 0;
    var selected = props.selectedTable === String(node.id) || !props.selectedTable && props.selectedGroup === String(node.id);
    var isTable = String(node.type) === "1";
    var isRoot = String(node.parent) === "0" || String(node.parentId) === "0";
    var pad = 3 + (props.depth || 0) * 15;
    var editing = props.edit && String(props.edit.id) === String(node.id);
    var kids = node.children ? node.children.length : 0;
    function toggle(e) {
      e.stopPropagation();
      props.onToggle(node.id);
    }
    function select() {
      props.onSelect(node);
    }
    function stop(fn) {
      return function(e) {
        e.stopPropagation();
        fn();
      };
    }
    function drop(e) {
      e.preventDefault();
      e.stopPropagation();
      var src = props.dragId;
      if (!src || String(src) === String(node.id)) return;
      var asChild = !isTable;
      props.onMove(src, node.id, asChild ? 0 : 2);
    }
    return h(
      "div",
      null,
      h(
        "div",
        {
          className: cx("wbt-tree-row", selected && "sel", props.dropId === String(node.id) && "drop"),
          style: { paddingLeft: pad + "px" },
          draggable: props.manager && !isRoot,
          onDragStart: function(e) {
            props.onDragStart(node.id);
          },
          onDragOver: function(e) {
            e.preventDefault();
            props.onDragOver(node.id);
          },
          onDrop: drop
        },
        isTable || !hasKids ? h("span", { className: "wbt-tw void" }) : h("button", { className: "wbt-tw", "aria-label": node.name, "aria-expanded": !!isExpanded, onClick: toggle }, h(Icon2, { name: isExpanded ? "down" : "right", size: 12 })),
        h("span", { className: "wbt-ti" }, h(Icon2, { name: isRoot ? "house" : isTable ? "table" : isExpanded ? "folderOpen" : "folder", size: 13 })),
        h(
          "div",
          { className: "wbt-tn", onClick: select, title: node.description ? node.name + "\n" + node.description : node.name },
          editing ? h("input", {
            className: "wbt-input",
            style: { padding: "2px 6px", fontSize: "12px", width: "150px" },
            value: props.editName,
            maxLength: limits.NAME_MAX,
            autoFocus: true,
            onClick: function(e) {
              e.stopPropagation();
            },
            onChange: function(e) {
              props.onEditName(e.target.value);
            },
            onKeyDown: function(e) {
              if (e.key === "Enter") {
                e.preventDefault();
                props.onRename(node.id, props.editName);
              }
              if (e.key === "Escape") props.onCancelEdit();
            },
            onBlur: function() {
              props.onRename(node.id, props.editName);
            }
          }) : h("span", { className: "nm" }, node.name),
          !editing && node.description ? h("span", { className: "wbt-tdesc" }, String(node.description).replace(/\s+/g, " ")) : null,
          !isTable && hasKids && !editing ? h("span", { className: "wbt-tcnt" }, kids) : null
        ),
        h(
          "div",
          { className: "wbt-tacts" },
          !isTable ? h("button", { title: t.addGroup, "aria-label": t.addGroup, onClick: stop(function() {
            props.onAdd(node.id, "0");
          }) }, h(Icon2, { name: "folderPlus", size: 12 })) : null,
          !isTable ? h("button", { title: t.addTable, "aria-label": t.addTable, onClick: stop(function() {
            props.onAdd(node.id, "1");
          }) }, h(Icon2, { name: "filePlus", size: 12 })) : null,
          !isRoot ? h("button", { title: t.rename, "aria-label": t.rename, onClick: stop(function() {
            props.onEdit(node);
          }) }, h(Icon2, { name: "pencil", size: 12 })) : null,
          props.manager && !isRoot ? h("button", { title: t.del, "aria-label": t.del, className: "wbt-danger", onClick: stop(function() {
            props.onDelete(node);
          }) }, h(Icon2, { name: "trash", size: 12 })) : null
        )
      ),
      isExpanded && hasKids ? h("div", null, node.children.map(function(kid) {
        return h(TreeNode, Object.assign({}, props, { key: kid.id, node: kid, depth: (props.depth || 0) + 1 }));
      })) : null
    );
  }
  function NodeModal(props) {
    var t = props.t;
    var node = props.node || null;
    var editing = !!node;
    var f = React.useState({
      name: node ? String(node.name || "") : "",
      description: node ? String(node.description || "") : ""
    });
    var form = f[0], setForm = f[1];
    var err = React.useState("");
    var error = err[0], setError = err[1];
    var busy = React.useState(false);
    var isBusy = busy[0], setBusy = busy[1];
    function set(k, v) {
      var next = Object.assign({}, form);
      next[k] = v;
      setForm(next);
    }
    function submit() {
      var name = String(form.name || "").trim();
      if (!name) {
        setError(t.needName);
        return;
      }
      if (name.length > limits.NAME_MAX) {
        setError(t === COPY.en ? "Name cannot exceed " + limits.NAME_MAX + " characters" : "\u540D\u79F0\u4E0D\u80FD\u8D85\u8FC7 " + limits.NAME_MAX + " \u4E2A\u5B57\u7B26");
        return;
      }
      setBusy(true);
      setError("");
      var desc = String(form.description || "");
      var req = editing ? props.api.call("taskNodes.update", { id: node.id, name, description: desc }) : props.api.call("taskNodes.create", { parentId: props.parentId, type: props.type, name, description: desc });
      req.then(function(r) {
        if (!r || !r.ok) {
          setError(r && r.error || "failed");
          setBusy(false);
          return;
        }
        props.onSaved(editing ? "update" : "create");
      }).catch(function(e) {
        setError(String(e && e.message || e));
        setBusy(false);
      });
    }
    var isTable = String(node ? node.type : props.type) === "1";
    var title = editing ? isTable ? t.editTable : t.editGroup : isTable ? t.addTable : t.addGroup;
    return h(
      "div",
      { className: "wbt-modal-mask", onMouseDown: function(e) {
        if (e.target === e.currentTarget) props.onClose();
      } },
      h(
        "div",
        { className: "wbt-modal" },
        h("div", { className: "wbt-modal-head" }, h("h3", null, title), h("button", { className: "wbt-icon", onClick: props.onClose }, "\xD7")),
        h(
          "div",
          { className: "wbt-form" },
          h(
            "label",
            { className: "wbt-field full" },
            h("span", null, t.nodeName + " *"),
            h("input", { className: "wbt-input", "aria-label": t.nodeName, value: form.name, maxLength: limits.NAME_MAX, autoFocus: true, onChange: function(e) {
              set("name", e.target.value);
            } })
          ),
          h(
            "label",
            { className: "wbt-field full" },
            h("span", null, t.nodeDesc),
            h("textarea", { className: "wbt-textarea", rows: 3, value: form.description, placeholder: t.nodeDescPh, onChange: function(e) {
              set("description", e.target.value);
            } })
          )
        ),
        error ? h("div", { className: "wbt-err", role: "alert" }, error) : null,
        h(
          "div",
          { className: "wbt-modal-foot" },
          h("button", { className: "wbt-btn ghost", onClick: props.onClose }, t.cancel),
          h("button", { className: "wbt-btn primary", disabled: isBusy, onClick: submit }, isBusy ? "\u2026" : editing ? t.save : t.create)
        )
      )
    );
  }
  var CreateModal = require_create_modal()({ React, allTables, tagNames, splitTags, today, addDays, hostHasAddon });
  var slotTaskFromMessage = require_slot_task_from_message()({ React, Icon: Icon2, injectCss });
  var TimelineModal = require_task_timeline_modal()(React, statusInfo);
  function DoneModal(props) {
    var t = props.t;
    var s = React.useState(Number(props.task.difficulty) || 0);
    var value = s[0], setValue = s[1];
    var rs = React.useState(String(props.task.review || ""));
    var review = rs[0], setReview = rs[1];
    var busy = React.useState(false);
    var isBusy = busy[0], setBusy = busy[1];
    return h(
      "div",
      { className: "wbt-modal-mask", onMouseDown: function(e) {
        if (e.target === e.currentTarget) props.onClose();
      } },
      h(
        "div",
        { className: "wbt-modal", style: { width: "420px" } },
        h("div", { className: "wbt-modal-head" }, h("h3", null, t.complete + " \xB7 " + props.task.title), h("button", { className: "wbt-icon", onClick: props.onClose }, "\xD7")),
        h("div", { className: "wbt-mhint" }, t.difficultyHint),
        require_difficulty_field()(React)(t, value, setValue, "wbt-done-difficulty", props.lang),
        h(
          "label",
          { className: "wbt-field", style: { marginTop: "12px" } },
          h("span", null, t.review + " \xB7 " + t.reviewHint),
          h("textarea", { className: "wbt-textarea", rows: 3, placeholder: t.reviewPlaceholder, value: review, onChange: function(e) {
            setReview(e.target.value);
          } })
        ),
        h(
          "div",
          { className: "wbt-modal-foot" },
          h("button", { className: "wbt-btn ghost", onClick: props.onClose }, t.cancel),
          h("button", { className: "wbt-btn primary", disabled: isBusy, onClick: function() {
            var difficulty = Number(value) || 0;
            setBusy(true);
            props.api.call("tasks.update", { id: props.task.id, type: "STATUS", status: "2", date: today(), difficulty, review: String(review || "") }).then(function(r) {
              setBusy(false);
              if (r && r.ok) props.onDone();
              else props.onError(r && r.error || "update failed");
            });
          } }, isBusy ? "\u2026" : t.confirm)
        )
      )
    );
  }
  var EditModal = require_edit_modal()(React, statusInfo, stars);
  var BatchModal = require_batch_modal()(React, cx, Icon2);
  var CFG_FALLBACK = {
    "ui.expandDepth": 2,
    "ui.confirmDelete": true,
    "ui.defaultPreset": "",
    "list.pageSize": 12,
    "list.sort": "auto",
    "form.defaultPriority": 1,
    "form.defaultDifficulty": 0,
    "form.defaultTargetOffset": 0,
    "stats.range": "30d",
    "stats.top": 10,
    "stats.showKpi": true,
    "stats.recentPublishLimit": 10,
    "stats.recentDoneLimit": 10,
    "stats.recentShutdownLimit": 10,
    "stats.recentClaimedLimit": 10,
    "stats.sections": ["eventTrend", "trend", "status", "priority", "difficulty", "aging", "overdue", "tables", "groups", "workspaces", "recent"]
  };
  var tasksViewDeps = { React, statusInfo, stars, pClass, daysBetween, configClient, CFG_FALLBACK, COPY, injectCss, allTables, findFirstTable, treeWalk, treeFlat, cx, Icon: Icon2, TaskItem, PathCrumbs, TagFilter, WorkspaceFilter, TreeNode, CreateModal, TimelineModal, NodeModal, EditModal, DoneModal, BatchModal };
  var TasksView = require_tasks_view()(tasksViewDeps);
  var TimelineView = require_timeline_view()({ React, COPY, injectCss, statusInfo, configClient, CFG_FALLBACK, TaskItem, EditModal, DoneModal, TimelineModal, CreateModal });
  host.registerAddon({
    id: "wb-addon-tasks",
    version: "5.17.0",
    icon: ICONS["list-checks"],
    // 贡献声明写在 registerAddon 里：卸载任务插件时宿主按 addonId 一起撤销，
    // 不会在邮件里留一个渲染即报错的孤儿按钮。
    slots: [{ slot: "item.actions", id: "tasks.create-from-mail", order: 100, component: slotTaskFromMessage }],
    views: [
      {
        id: "stats",
        icon: tabIcon("chart"),
        title: { zh: "\u7EDF\u8BA1", en: "Stats" },
        component: statsView.TasksStatsView,
        keepAlive: true,
        display: [{ id: "compact", when: { maxWidth: 759 }, component: statsView.TasksStatsView }]
      },
      {
        id: "tasks",
        icon: tabIcon("list"),
        title: { zh: "\u8BB0\u5F55", en: "Records" },
        component: TasksView,
        // 形态声明：命中的变体用同一个窄档壳，靠谓词区分「手机/横屏矮窗/触摸设备」三种成因。
        // 声明顺序即同分优先级（后写者胜），所以 maxWidth 放在最后，与设备矩阵的预期一致。
        // 三条窄档声明都指向同一个入口组件：入口按宿主解析出的 variant 自行挑壳。
        // 变体组件收到的是宿主透传的 viewProps（含 variant），拿不到状态模型，
        // 所以不能把窄档壳本身当 component 声明（2026-12-06 白屏事故就是这么来的）。
        display: [
          { id: "org-compact", when: { pointer: "coarse" }, component: TasksView },
          { id: "short", when: { maxHeight: 560 }, component: TasksView },
          { id: "compact", when: { maxWidth: 759 }, component: TasksView }
        ]
      },
      // 统计/时间线/工作区：组件内部早就按 DV.isCompact 准备了窄档分支，但此前一条变体都没声明，
      // 宿主 resolveVariant 永远返回空，那几个分支是死代码。规格 §6 要求先只声明 compact。
      {
        id: "timeline",
        icon: tabIcon("timeline"),
        title: { zh: "\u65F6\u95F4\u7EBF", en: "Timeline" },
        component: TimelineView,
        display: [{ id: "compact", when: { maxWidth: 759 }, component: TimelineView }]
      },
      {
        id: "workspace",
        icon: tabIcon("folder"),
        title: { zh: "\u5DE5\u4F5C\u533A", en: "Workspaces" },
        component: workspaceView.WorkspaceView,
        display: [{ id: "compact", when: { maxWidth: 759 }, component: workspaceView.WorkspaceView }]
      }
    ]
  });
  module.exports = { name: "dsh-workbench-tasks", inject: [], apply: function() {
  } };
})();
    return module.exports;
  },
});
